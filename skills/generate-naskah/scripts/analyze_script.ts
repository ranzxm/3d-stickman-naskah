#!/usr/bin/env bun
/**
 * Validator & Pacing Analyzer untuk naskah 3D Stickman (SCRIPT.md / VO_SHEET.md).
 * Memeriksa kompatibilitas naskah terhadap aturan mesin skill `3d-stickman`:
 * - Jumlah kata lisan VO (dari blok kutipan `> ...` di SCRIPT.md) & jeda `[jeda Xs]`
 * - Estimasi durasi pada 2.5 / 3.0 (ideal) / 3.7 kata per detik & jumlah frame (30 fps)
 * - Batas keras 10 menit (18.000 frame) & deviasi terhadap target durasi
 * - Kelengkapan 8 beat formula Kapal Vasa (Hook, Latar, Eskalasi, Momen Gagal,
 *   Lelucon/Ironi, Penjelasan/Analogi, Akibat, Penutup)
 * - Keberadaan tabel fakta + sumber terverifikasi (termasuk sumber lelucon)
 * - Deteksi larangan teks/caption/label di layar
 * - Deteksi cue kunci: FLASH_AT, HENING, kata pemicu (**bold**), multi-babak & golden light
 * - Ekstraksi kata sulit / nama diri untuk hint `scripts/stt.py`
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const FPS = 30;
const MAX_DURATION_SEC = 600;
const MAX_FRAMES = MAX_DURATION_SEC * FPS; // 18,000 frames

interface BeatDef {
  key: string;
  label: string;
  pattern: RegExp;
}

const BEAT_PATTERNS: BeatDef[] = [
  { key: "hook", label: "Beat 1: Hook", pattern: /\b(beat\s*1\b|hook)\b/i },
  { key: "latar", label: "Beat 2: Latar", pattern: /\b(beat\s*2\b|latar|setting|konteks)\b/i },
  { key: "eskalasi", label: "Beat 3: Eskalasi", pattern: /\b(beat\s*3\b|eskalasi|ketegangan)\b/i },
  { key: "gagal", label: "Beat 4: Momen Gagal", pattern: /\b(beat\s*4\b|momen\s*gagal|gagal|patah|klimaks|bencana)\b/i },
  { key: "lelucon", label: "Beat 5: Lelucon/Ironi", pattern: /\b(beat\s*5\b|lelucon|ironi|deadpan|punchline)\b/i },
  { key: "analogi", label: "Beat 6: Penjelasan Analogi", pattern: /\b(beat\s*6\b|penjelasan|analogi)\b/i },
  { key: "akibat", label: "Beat 7: Akibat", pattern: /\b(beat\s*7\b|akibat|dampak|sidang|pengadilan)\b/i },
  { key: "penutup", label: "Beat 8: Penutup", pattern: /\b(beat\s*8\b|penutup|twist|callback|ending)\b/i },
];

const FORBIDDEN_SCREEN_TEXT_RE =
  /(tampilkan\s+teks|muncul(?:kan)?\s+(?:teks|tulisan|judul|label|angka)|teks\s+di\s+layar|caption\s+di\s+layar|pakai\s+caption|tambah(?:kan)?\s+subtitle|lower[\s-]?third|teks\s+besar\s+di\s+layar|label\s+teks\s+di\s+layar)/i;

const PLACEHOLDER_SOURCE_RE =
  /^(\s*[-–—]?\s*|tbd|todo|n\/?a|perlu\s+verifikasi|belum\s+ada|isi\s+sumber|<.*>|\?+)$/i;

const PAUSE_RE = /\[jeda\s+([0-9]+(?:[.,][0-9]+)?)\s*(?:s|dtk|detik)[^\]]*\]/gi;
const BOLD_CUE_RE = /\*\*([^*]+)\*\*/g;

const COMMON_CAPS = new Set([
  "Di", "Ke", "Dari", "Pada", "Saat", "Ketika", "Lalu", "Kemudian", "Namun", "Tapi",
  "Tetapi", "Karena", "Sebab", "Untuk", "Dengan", "Tanpa", "Dalam", "Atas", "Bawah",
  "Ini", "Itu", "Mereka", "Dia", "Ia", "Kami", "Kita", "Anda", "Saya", "Semua",
  "Setiap", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh", "Delapan",
  "Sembilan", "Sepuluh", "Seratus", "Seribu", "Juta", "Miliar", "Tahun", "Bulan",
  "Hari", "Detik", "Menit", "Jam", "Abad", "Untungnya", "Sayangnya", "Ironisnya",
  "Anehnya", "Lucunya", "Masalahnya", "Hasilnya", "Akibatnya", "Akhirnya", "Bahkan",
  "Bukan", "Tidak", "Jangan", "Baru", "Sudah", "Belum", "Masih", "Akan", "Harus",
  "Bisa", "Dapat", "Mulai", "Sampai", "Hingga", "Selama", "Setelah", "Sebelum",
  "Begitu", "Jadi", "Maka", "Kalau", "Jika", "Bila", "Meski", "Meskipun", "Walaupun",
  "Bayangkan", "Coba", "Lihat", "Dengar", "Padahal", "Rupanya", "Ternyata", "Faktanya",
  "Raja", "Kapal", "Kota", "Orang", "Anak", "Air", "Angin", "Batu", "Laut", "Dunia",
  "Negara", "Pemerintah", "Warga", "Penonton", "Pekerja", "Tentara", "Pelaut", "Hakim",
  "Sejarah", "Ilmuwan", "Insinyur", "Perusahaan", "Museum", "Jembatan", "Menara",
  "Kereta", "Pesawat", "Gedung", "Bendungan", "Roket", "Mesin", "Perahu", "Hanya",
  "Justru", "Alih", "Sementara", "Sedangkan", "Lagipula", "Saking", "Begitulah",
  "Sayang", "Untung", "Para", "Sang", "Si", "Kini", "Tanggal", "Kenapa", "Sidang",
  "Lari", "Lubang", "Meriam",
]);

function stripMarkdownToWords(text: string): string[] {
  let cleaned = text.replace(/<!--[\s\S]*?-->/g, " ");
  cleaned = cleaned.replace(PAUSE_RE, " ");
  cleaned = cleaned.replace(/\[[^\]]+\]/g, " ");
  cleaned = cleaned.replace(/[*_`~>#]/g, " ");
  const tokens = cleaned.match(/[A-Za-zÀ-ÖØ-öø-ÿ0-9]+/g);
  return tokens ?? [];
}

function extractPauses(text: string): number {
  let total = 0;
  for (const m of text.matchAll(PAUSE_RE)) {
    total += parseFloat(m[1].replace(",", "."));
  }
  return total;
}

function parseMetadata(content: string) {
  let format: "9:16" | "16:9" | null = null;
  let targetSec: number | null = null;

  const fmtM = content.match(/\*\*Format:\*\*\s*`?(9:16|16:9)`?/i);
  if (fmtM) format = fmtM[1] as "9:16" | "16:9";

  const durM = content.match(
    /\*\*Target\s+Durasi:\*\*\s*`?([0-9]+(?:[.,][0-9]+)?)\s*(detik|dtk|s|menit|mnt|min)`?/i
  );
  if (durM) {
    const num = parseFloat(durM[1].replace(",", "."));
    targetSec = durM[2].toLowerCase().startsWith("m") ? num * 60 : num;
  }

  return { format, targetSec };
}

function parseFactTable(content: string) {
  const lines = content.split(/\r?\n/);
  let inFactSection = false;
  const rows: string[][] = [];

  for (const line of lines) {
    const stripped = line.trim();
    if (/^#{1,3}\s+.*(fakta|sumber)/i.test(stripped)) {
      inFactSection = true;
      continue;
    }
    if (inFactSection && /^#{1,2}\s+/.test(stripped)) {
      break;
    }
    if (inFactSection && stripped.startsWith("|") && stripped.endsWith("|")) {
      const cells = stripped
        .slice(1, -1)
        .split("|")
        .map((c) => c.trim());
      if (cells.filter(Boolean).every((c) => /^:?-{2,}:?$/.test(c))) {
        continue;
      }
      rows.push(cells);
    }
  }

  if (rows.length <= 1) {
    return { present: false, total: 0, verified: 0, unsourced: [] as string[], hasBeat5Fact: false };
  }

  const header = rows[0].map((h) => h.toLowerCase());
  const sourceIdx = header.findIndex((h) => h.includes("sumber") || h.includes("source"));
  const beatIdx = header.findIndex((h) => h.includes("beat"));
  const claimIdx = (() => {
    const i = header.findIndex((h) => h.includes("fakta") || h.includes("klaim"));
    return i >= 0 ? i : header.length > 1 ? 1 : 0;
  })();

  const dataRows = rows.slice(1);
  let verified = 0;
  const unsourced: string[] = [];
  let hasBeat5Fact = false;

  dataRows.forEach((row, idx) => {
    const claim = row[claimIdx] ?? `Baris ${idx + 1}`;
    const src = sourceIdx >= 0 ? (row[sourceIdx] ?? "") : "";
    const beatCell = beatIdx >= 0 ? (row[beatIdx] ?? "") : "";

    if (PLACEHOLDER_SOURCE_RE.test(src) || src.length < 4) {
      unsourced.push(claim.slice(0, 60));
    } else {
      verified += 1;
      if (/(beat\s*5|lelucon|ironi|punchline|deadpan)/i.test(`${beatCell} ${claim}`)) {
        hasBeat5Fact = true;
      }
    }
  });

  return { present: true, total: dataRows.length, verified, unsourced, hasBeat5Fact };
}

interface BeatSection {
  heading: string;
  beatKey: string | null;
  line: number;
  voLines: string[];
}

function parseBeatsAndVo(content: string) {
  const lines = content.split(/\r?\n/);
  let babakCount = 0;
  const sections: BeatSection[] = [];
  let current: BeatSection | null = null;
  let inScriptBody = false;
  const isVoSheet = /^#\s+Lembar\s+Rekam\s+VO/im.test(content);

  lines.forEach((line, i) => {
    const stripped = line.trim();
    const lineNo = i + 1;

    if (/^##\s+.*(naskah|teks\s+vo)/i.test(stripped)) {
      inScriptBody = true;
      return;
    }
    if (inScriptBody && /^##\s+.*(ringkasan|daftar\s+shot|catatan\s+akhir)/i.test(stripped)) {
      inScriptBody = false;
      current = null;
      return;
    }

    if (/^#{2,4}\s+.*babak\s*\d+/i.test(stripped)) {
      babakCount += 1;
    }

    if (/^#{2,4}\s+/.test(stripped)) {
      const headingText = stripped.replace(/^#{2,4}\s+/, "");
      const matched = BEAT_PATTERNS.find((b) => b.pattern.test(headingText));
      if (matched || (inScriptBody && /\b(beat|shot|adegan|babak)\b/i.test(headingText))) {
        current = {
          heading: headingText,
          beatKey: matched ? matched.key : null,
          line: lineNo,
          voLines: [],
        };
        sections.push(current);
        inScriptBody = true;
        return;
      }
    }

    if (!current) return;
    if (/^>\s*\*\*Konvensi:/i.test(stripped)) return;

    if (stripped.startsWith(">")) {
      const voPart = stripped.replace(/^>+/, "").trim();
      if (voPart) current.voLines.push(voPart);
    } else if (isVoSheet && stripped && !/^(-|\*|\||#|```)/.test(stripped)) {
      current.voLines.push(stripped);
    }
  });

  return { sections, babakCount, isVoSheet };
}

function extractHardWords(voText: string): string[] {
  const cleaned = voText.replace(PAUSE_RE, " ").replace(/[*_`~]/g, "");
  const candidates: string[] = [];
  const seen = new Set<string>();

  // 1) Frasa nama diri multi-kata (mis. "Gustav II Adolf", "Tacoma Narrows")
  for (const m of cleaned.matchAll(/\b([A-ZÀ-Ö][a-zà-öø-ÿ]+(?:\s+(?:[A-ZÀ-Ö][a-zà-öø-ÿ]+|[IVX]{2,5}))+)\b/g)) {
    const words = m[1].trim().split(/\s+/);
    while (words.length > 1 && COMMON_CAPS.has(words[0])) {
      words.shift();
    }
    const phrase = words.join(" ");
    if (phrase && !COMMON_CAPS.has(phrase) && !seen.has(phrase.toLowerCase())) {
      seen.add(phrase.toLowerCase());
      candidates.push(phrase);
    }
  }

  // 2) Kata berhuruf kapital di tengah kalimat atau nama tunggal
  for (const m of cleaned.matchAll(/(?<=[a-z0-9,;:\-\s])\b([A-ZÀ-Ö][A-Za-zÀ-ÖØ-öø-ÿ0-9-]{2,})\b/g)) {
    const word = m[1];
    if (COMMON_CAPS.has(word)) continue;
    const lw = word.toLowerCase();
    if (seen.has(lw) || candidates.some((c) => c.toLowerCase().split(/\s+/).includes(lw))) continue;
    seen.add(lw);
    candidates.push(word);
  }

  // 3) Tahun 4 digit
  for (const m of cleaned.matchAll(/\b(1[0-9]{3}|20[0-9]{2})\b/g)) {
    const yr = m[1];
    if (!seen.has(yr)) {
      seen.add(yr);
      candidates.push(yr);
    }
  }

  return candidates.slice(0, 20);
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function analyze(filePath: string, fmtOverride: "9:16" | "16:9" | null, targetOverride: number | null) {
  const content = readFileSync(filePath, "utf-8");
  const meta = parseMetadata(content);
  const format = fmtOverride ?? meta.format ?? "9:16";
  const targetSec = targetOverride ?? meta.targetSec;

  const facts = parseFactTable(content);
  const { sections, babakCount, isVoSheet } = parseBeatsAndVo(content);

  const foundBeats = new Set<string>();
  const allVoChunks: string[] = [];
  let totalWords = 0;
  let totalPauses = 0;
  let totalCueWords = 0;

  const beatStats = sections.map((sec) => {
    const voJoined = sec.voLines.join(" ");
    const words = stripMarkdownToWords(voJoined);
    const pauses = extractPauses(voJoined);
    const cues = [...voJoined.matchAll(BOLD_CUE_RE)];
    if (sec.beatKey) foundBeats.add(sec.beatKey);
    allVoChunks.push(voJoined);
    totalWords += words.length;
    totalPauses += pauses;
    totalCueWords += cues.length;

    return {
      heading: sec.heading,
      beatKey: sec.beatKey,
      words: words.length,
      pausesSec: round2(pauses),
      estSecIdeal: round1(words.length / 3.0 + pauses),
      cueWords: cues.length,
    };
  });

  const durFast = round1(totalWords / 3.7 + totalPauses);
  const durIdeal = round1(totalWords / 3.0 + totalPauses);
  const durSlow = round1(totalWords / 2.5 + totalPauses);
  const framesIdeal = Math.round(durIdeal * FPS);
  const framesSlow = Math.round(durSlow * FPS);

  const errors: string[] = [];
  const warnings: string[] = [];

  if (totalWords === 0) {
    errors.push("Tidak ditemukan teks VO lisan (pastikan teks VO di SCRIPT.md memakai blockquote `> ...`).");
  }

  if (durIdeal > MAX_DURATION_SEC) {
    errors.push(
      `Estimasi durasi ideal (${durIdeal} dtk / ${framesIdeal} frame) melampaui batas keras 3d-stickman 10 menit (600 dtk / ${MAX_FRAMES} frame). Pangkas atau pecah menjadi beberapa episode.`
    );
  } else if (durSlow > MAX_DURATION_SEC) {
    warnings.push(
      `Pada tempo lambat 2,5 kata/detik, durasi (${durSlow} dtk / ${framesSlow} frame) berisiko melebihi 10 menit. Pertimbangkan sedikit pemangkasan.`
    );
  }

  if (targetSec && totalWords > 0) {
    const ratio = durIdeal / targetSec;
    if (ratio < 0.72 || ratio > 1.28) {
      warnings.push(
        `Estimasi durasi ideal (${durIdeal} dtk) menyimpang cukup jauh dari Target Durasi (${Math.round(targetSec)} dtk; idealnya ±25%).`
      );
    }
  }

  const missingBeats = BEAT_PATTERNS.filter((b) => !foundBeats.has(b.key)).map((b) => b.label);
  if (missingBeats.length > 0) {
    if (missingBeats.length >= 4) {
      errors.push(`Struktur 8-beat tidak lengkap. Beat belum ditemukan: ${missingBeats.join(", ")}.`);
    } else {
      warnings.push(`Beat formula belum lengkap: ${missingBeats.join(", ")}.`);
    }
  }

  const hookBeat = beatStats.find((b) => b.beatKey === "hook");
  if (hookBeat && hookBeat.words > 38) {
    warnings.push(
      `Beat 1 (Hook) berisi ${hookBeat.words} kata (target 12–30 kata / 4–10 detik agar langsung menggigit).`
    );
  }

  if (!isVoSheet) {
    if (!facts.present) {
      errors.push("Tabel Fakta & Sumber tidak ditemukan (wajib ada di bagian atas SCRIPT.md).");
    } else {
      if (facts.verified === 0) {
        errors.push("Tabel Fakta tidak memiliki satu pun sumber terverifikasi.");
      }
      if (facts.unsourced.length > 0) {
        errors.push(
          `Ada ${facts.unsourced.length} baris fakta tanpa sumber valid: ${facts.unsourced.slice(0, 3).join("; ")}`
        );
      }
      if (!facts.hasBeat5Fact) {
        warnings.push(
          "Belum tampak sumber khusus untuk Beat 5 (Lelucon/Ironi) di Tabel Fakta — pastikan lelucon adalah fakta nyata bersumber."
        );
      }
    }

    if (!/\bFLASH_AT\b|kilat\s+putih/i.test(content)) {
      warnings.push("Cue `FLASH_AT` (kilat putih 4 frame setelah Hook) belum ditandai.");
    }
    if (!/\bHENING\b/i.test(content)) {
      warnings.push("Cue `HENING` (musik mati 1–1,5 dtk pada punchline Beat 5) belum ditandai.");
    }

    if (totalWords > 0 && totalCueWords < Math.max(3, Math.floor(beatStats.length / 2))) {
      warnings.push(
        `Kata pemicu (\`**kata**\`) di VO terlalu sedikit (${totalCueWords}). Tandai kata kunci untuk sinkronisasi cut/ekspresi/KICKS 0–3 frame sebelum kata.`
      );
    }

    const forbiddenHits: string[] = [];
    content.split(/\r?\n/).forEach((line, idx) => {
      if (FORBIDDEN_SCREEN_TEXT_RE.test(line)) {
        if (/\b(tanpa|jangan|hindari|tidak\s+ada|dilarang)\b/i.test(line)) return;
        forbiddenHits.push(`L${idx + 1}: ${line.trim().slice(0, 70)}`);
      }
    });
    if (forbiddenHits.length > 0) {
      errors.push(
        `Terdeteksi instruksi teks/caption di layar (melanggar aturan 'gambar yang bercerita' kecuali diminta user): ${forbiddenHits.slice(0, 3).join(" | ")}`
      );
    }

    if (durIdeal > 150) {
      if (babakCount < 2) {
        warnings.push(
          `Video berdurasi panjang (${durIdeal} dtk > 2,5 menit), tetapi belum dipecah ke format multi-babak (\`### Babak 1\`, \`### Babak 2\`, ... untuk bab1.ts, bab2.ts).`
        );
      }
      if (!/\bgolden\b/i.test(content)) {
        warnings.push("Video panjang sebaiknya memadukan variasi cahaya `day` ↔ `golden` antar-babak.");
      }
    }

    if (format === "9:16" && durIdeal > 180) {
      warnings.push(
        `Format tercatat \`9:16\` tetapi durasi ${durIdeal} dtk (> 3 menit). Pastikan memang diminta vertikal panjang atau ubah ke \`16:9\` jika untuk YouTube.`
      );
    }
  }

  const hardWords = extractHardWords(allVoChunks.join(" "));
  const sttHint = hardWords.join(", ");
  const sttCommand = `python scripts/stt.py voice/voice.wav voice/words.json id "${sttHint}"`;
  const status = errors.length > 0 ? "FAIL" : warnings.length > 0 ? "PASS_WITH_WARNINGS" : "PASS";

  return {
    file: filePath,
    mode: isVoSheet ? "VO_SHEET" : "SCRIPT",
    status,
    format,
    targetSec,
    babakCount,
    totalWords,
    totalPausesSec: round2(totalPauses),
    totalCueWords,
    durationSec: { fast_3_7_wps: durFast, ideal_3_0_wps: durIdeal, slow_2_5_wps: durSlow },
    frames30fps: { ideal: framesIdeal, slow: framesSlow, limit: MAX_FRAMES },
    facts,
    beats: beatStats,
    missingBeats,
    errors,
    warnings,
    sttHint,
    sttCommand,
  };
}

function printReport(res: ReturnType<typeof analyze>) {
  const d = res.durationSec;
  const f = res.frames30fps;
  console.log(`=== QA Naskah 3D Stickman [${res.status}] ===`);
  console.log(`Berkas        : ${res.file} (${res.mode})`);
  console.log(`Format        : ${res.format}${res.targetSec ? ` | Target: ${Math.round(res.targetSec)} dtk` : ""}`);
  console.log(`Kata VO       : ${res.totalWords} kata | Jeda: ${res.totalPausesSec} dtk | Kata Pemicu: ${res.totalCueWords}`);
  console.log(`Estimasi      : ${d.fast_3_7_wps} dtk (cepat) | ${d.ideal_3_0_wps} dtk (ideal @3.0 kata/dtk) | ${d.slow_2_5_wps} dtk (lambat)`);
  console.log(`Frame (30fps) : ~${f.ideal} frame ideal (batas keras: ${f.limit} frame / 10 menit)`);
  if (res.mode === "SCRIPT") {
    console.log(`Fakta & Sumber: ${res.facts.verified}/${res.facts.total} terverifikasi | Babak: ${res.babakCount || 1}`);
  }

  if (res.beats.length > 0) {
    console.log("\nRincian per Beat:");
    for (const b of res.beats) {
      console.log(
        `  - ${b.heading}: ${b.words} kata, jeda ${b.pausesSec}s, ~${b.estSecIdeal}s, ${b.cueWords} kata pemicu`
      );
    }
  }

  if (res.errors.length > 0) {
    console.log("\nERROR (wajib diperbaiki):");
    for (const e of res.errors) console.log(`  [X] ${e}`);
  }

  if (res.warnings.length > 0) {
    console.log("\nWARNING (disarankan diperbaiki):");
    for (const w of res.warnings) console.log(`  [!] ${w}`);
  }

  console.log("\nPerintah stt.py siap salin:");
  console.log(`  ${res.sttCommand}`);
}

// CLI arg parsing
const args = process.argv.slice(2);
let scriptPath: string | null = null;
let fmtOverride: "9:16" | "16:9" | null = null;
let targetOverride: number | null = null;
let jsonMode = false;
let strictMode = false;

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--json") jsonMode = true;
  else if (a === "--strict") strictMode = true;
  else if (a === "--format" && args[i + 1]) {
    const val = args[++i];
    if (val !== "9:16" && val !== "16:9") {
      console.error("Format harus 9:16 atau 16:9");
      process.exit(2);
    }
    fmtOverride = val;
  } else if (a === "--target-sec" && args[i + 1]) {
    targetOverride = parseFloat(args[++i]);
  } else if (!a.startsWith("-")) {
    scriptPath = a;
  }
}

if (!scriptPath) {
  console.error("Pemakaian: bun analyze_script.ts <path-ke-SCRIPT.md> [--format 9:16|16:9] [--target-sec N] [--json] [--strict]");
  process.exit(2);
}

const resolved = resolve(scriptPath);
if (!existsSync(resolved)) {
  console.error(`File tidak ditemukan: ${resolved}`);
  process.exit(2);
}

const result = analyze(resolved, fmtOverride, targetOverride);
if (jsonMode) {
  console.log(JSON.stringify(result, null, 2));
} else {
  printReport(result);
}

if (result.errors.length > 0) process.exit(1);
if (strictMode && result.warnings.length > 0) process.exit(1);
process.exit(0);
