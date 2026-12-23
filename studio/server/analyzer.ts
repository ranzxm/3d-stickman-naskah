/**
 * Core analyzer & template generator for 3D Stickman Naskah Studio.
 * Shared by the MCP server for instant sub-millisecond QA & project scaffolding.
 */

export const FPS = 30;
export const MAX_DURATION_SEC = 600;
export const MAX_FRAMES = MAX_DURATION_SEC * FPS; // 18,000 frames

export interface BeatDef {
  key: string;
  num: number;
  shortName: string;
  label: string;
  pattern: RegExp;
}

export const BEAT_PATTERNS: BeatDef[] = [
  { key: "hook", num: 1, shortName: "Hook", label: "Beat 1: Hook", pattern: /\b(beat\s*1\b|hook)\b/i },
  { key: "latar", num: 2, shortName: "Latar", label: "Beat 2: Latar", pattern: /\b(beat\s*2\b|latar|setting|konteks)\b/i },
  { key: "eskalasi", num: 3, shortName: "Eskalasi", label: "Beat 3: Eskalasi", pattern: /\b(beat\s*3\b|eskalasi|ketegangan)\b/i },
  { key: "gagal", num: 4, shortName: "Gagal/Patah", label: "Beat 4: Momen Gagal", pattern: /\b(beat\s*4\b|momen\s*gagal|gagal|patah|klimaks|bencana)\b/i },
  { key: "lelucon", num: 5, shortName: "Ironi/Hening", label: "Beat 5: Lelucon/Ironi", pattern: /\b(beat\s*5\b|lelucon|ironi|deadpan|punchline)\b/i },
  { key: "analogi", num: 6, shortName: "Analogi", label: "Beat 6: Penjelasan Analogi", pattern: /\b(beat\s*6\b|penjelasan|analogi)\b/i },
  { key: "akibat", num: 7, shortName: "Akibat", label: "Beat 7: Akibat", pattern: /\b(beat\s*7\b|akibat|dampak|sidang|pengadilan)\b/i },
  { key: "penutup", num: 8, shortName: "Penutup", label: "Beat 8: Penutup", pattern: /\b(beat\s*8\b|penutup|twist|callback|ending)\b/i },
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

export interface BeatStat {
  heading: string;
  beatKey: string | null;
  words: number;
  pausesSec: number;
  estSecIdeal: number;
  cueWords: number;
  voPreview: string;
}

export interface SpectacleMetrics {
  score: number;
  grade: "SINEMATIK" | "CUKUP" | "MINIM";
  shotCount: number;
  recommendedMinShots: number;
  kicksCount: number;
  uniqueFx: string[];
  cinematicCues: string[];
  characterVarietyCues: string[];
  hasOutdoorScale: boolean;
  hasCrowd: boolean;
  hasProductionContract: boolean;
}

export interface AnalysisResult {
  title: string;
  mode: "SCRIPT" | "VO_SHEET";
  status: "PASS" | "PASS_WITH_WARNINGS" | "FAIL";
  format: "9:16" | "16:9";
  targetSec: number | null;
  babakCount: number;
  totalWords: number;
  totalPausesSec: number;
  totalCueWords: number;
  durationSec: {
    fast_3_7_wps: number;
    ideal_3_0_wps: number;
    slow_2_5_wps: number;
  };
  frames30fps: {
    ideal: number;
    slow: number;
    limit: number;
  };
  checks: {
    hasFlashAt: boolean;
    hasHening: boolean;
    hasGoldenLight: boolean;
    noScreenText: boolean;
    under10Min: boolean;
    factsVerified: boolean;
  };
  spectacle: SpectacleMetrics;
  facts: {
    present: boolean;
    total: number;
    verified: number;
    unsourced: string[];
    hasBeat5Fact: boolean;
  };
  beatChecklist: Array<{
    key: string;
    num: number;
    shortName: string;
    label: string;
    present: boolean;
    words: number;
    estSecIdeal: number;
  }>;
  beats: BeatStat[];
  missingBeats: string[];
  errors: string[];
  warnings: string[];
  sttHint: string;
  sttCommand: string;
  extractedVo: string;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function stripMarkdownToWords(text: string): string[] {
  let cleaned = text.replace(/<!--[\s\S]*?-->/g, " ");
  cleaned = cleaned.replace(PAUSE_RE, " ");
  cleaned = cleaned.replace(/\[[^\]]+\]/g, " ");
  cleaned = cleaned.replace(/[*_`~>#]/g, " ");
  return cleaned.match(/[A-Za-zÀ-ÖØ-öø-ÿ0-9]+/g) ?? [];
}

function extractPauses(text: string): number {
  let total = 0;
  for (const m of text.matchAll(PAUSE_RE)) {
    total += parseFloat(m[1].replace(",", "."));
  }
  return total;
}

function parseMetadata(content: string) {
  let title = "Tanpa Judul";
  const h1 = content.match(/^#\s+(?:Naskah\s+3D\s+Stickman:\s*|Lembar\s+Rekam\s+VO:\s*)?(.+)$/im);
  if (h1) title = h1[1].trim();

  let format: "9:16" | "16:9" | null = null;
  const fmtM = content.match(/\*\*Format:\*\*\s*`?(9:16|16:9)`?/i);
  if (fmtM) format = fmtM[1] as "9:16" | "16:9";

  let targetSec: number | null = null;
  const durM = content.match(
    /\*\*Target\s+Durasi:\*\*\s*`?([0-9]+(?:[.,][0-9]+)?)\s*(detik|dtk|s|menit|mnt|min)`?/i
  );
  if (durM) {
    const num = parseFloat(durM[1].replace(",", "."));
    targetSec = durM[2].toLowerCase().startsWith("m") ? num * 60 : num;
  }

  return { title, format, targetSec };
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
    if (inFactSection && /^#{1,2}\s+/.test(stripped)) break;
    if (inFactSection && stripped.startsWith("|") && stripped.endsWith("|")) {
      const cells = stripped
        .slice(1, -1)
        .split("|")
        .map((c) => c.trim());
      if (cells.filter(Boolean).every((c) => /^:?-{2,}:?$/.test(c))) continue;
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

function parseBeatsAndVo(content: string) {
  const lines = content.split(/\r?\n/);
  let babakCount = 0;
  const sections: Array<{ heading: string; beatKey: string | null; voLines: string[] }> = [];
  let current: { heading: string; beatKey: string | null; voLines: string[] } | null = null;
  let inScriptBody = false;
  const isVoSheet = /^#\s+Lembar\s+Rekam\s+VO/im.test(content);

  for (const line of lines) {
    const stripped = line.trim();

    if (/^##\s+.*(naskah|teks\s+vo)/i.test(stripped)) {
      inScriptBody = true;
      continue;
    }
    if (inScriptBody && /^##\s+.*(ringkasan|daftar\s+shot|catatan\s+akhir)/i.test(stripped)) {
      inScriptBody = false;
      current = null;
      continue;
    }

    if (/^#{2,4}\s+.*babak\s*\d+/i.test(stripped)) {
      babakCount += 1;
    }

    if (/^#{2,4}\s+/.test(stripped)) {
      const headingText = stripped.replace(/^#{2,4}\s+/, "");
      const matched = BEAT_PATTERNS.find((b) => b.pattern.test(headingText));
      if (matched || (inScriptBody && /\b(beat|shot|adegan|babak)\b/i.test(headingText))) {
        current = { heading: headingText, beatKey: matched ? matched.key : null, voLines: [] };
        sections.push(current);
        inScriptBody = true;
        continue;
      }
    }

    if (!current) continue;
    if (/^>\s*\*\*Konvensi:/i.test(stripped)) continue;

    if (stripped.startsWith(">")) {
      const voPart = stripped.replace(/^>+/, "").trim();
      if (voPart) current.voLines.push(voPart);
    } else if (isVoSheet && stripped && !/^(-|\*|\||#|```)/.test(stripped)) {
      current.voLines.push(stripped);
    }
  }

  return { sections, babakCount, isVoSheet };
}

function extractHardWords(voText: string): string[] {
  const cleaned = voText.replace(PAUSE_RE, " ").replace(/[*_`~]/g, "");
  const candidates: string[] = [];
  const seen = new Set<string>();

  for (const m of cleaned.matchAll(/\b([A-ZÀ-Ö][a-zà-öø-ÿ]+(?:\s+(?:[A-ZÀ-Ö][a-zà-öø-ÿ]+|[IVX]{2,5}))+)\b/g)) {
    const words = m[1].trim().split(/\s+/);
    while (words.length > 1 && COMMON_CAPS.has(words[0])) words.shift();
    const phrase = words.join(" ");
    if (phrase && !COMMON_CAPS.has(phrase) && !seen.has(phrase.toLowerCase())) {
      seen.add(phrase.toLowerCase());
      candidates.push(phrase);
    }
  }

  for (const m of cleaned.matchAll(/(?<=[a-z0-9,;:\-\s])\b([A-ZÀ-Ö][A-Za-zÀ-ÖØ-öø-ÿ0-9-]{2,})\b/g)) {
    const word = m[1];
    if (COMMON_CAPS.has(word)) continue;
    const lw = word.toLowerCase();
    if (seen.has(lw) || candidates.some((c) => c.toLowerCase().split(/\s+/).includes(lw))) continue;
    seen.add(lw);
    candidates.push(word);
  }

  for (const m of cleaned.matchAll(/\b(1[0-9]{3}|20[0-9]{2})\b/g)) {
    const yr = m[1];
    if (!seen.has(yr)) {
      seen.add(yr);
      candidates.push(yr);
    }
  }

  return candidates.slice(0, 20);
}

function evaluateSpectacle(content: string, durIdeal: number): SpectacleMetrics {
  // Count individual shot bullets in Naskah/Storyboard (e.g. "- **Shot 1 ...**" or "### Shot 1"),
  // fallback to unique Shot N mentions if not bulleted (capped at half credit so summary-only tables don't inflate score)
  const detailedShots = new Set<number>();
  for (const m of content.matchAll(/^(?:[-*]|\d+\.|#{2,4})\s*\*{0,2}Shot\s+(\d+)\b/gim)) {
    detailedShots.add(parseInt(m[1], 10));
  }
  const allShotNums = new Set<number>();
  for (const m of content.matchAll(/\bShot\s+(\d+)(?:\s*[–-]\s*(\d+))?/gi)) {
    const a = parseInt(m[1], 10);
    const b = m[2] ? parseInt(m[2], 10) : a;
    if (Number.isFinite(a) && Number.isFinite(b) && b >= a && b - a <= 40) {
      for (let n = a; n <= b; n++) allShotNums.add(n);
    }
  }
  const hasShotByShot = detailedShots.size >= 8;
  const shotCount = hasShotByShot ? detailedShots.size : Math.round(allShotNums.size * 0.5);
  const recommendedMinShots = Math.max(12, Math.ceil(Math.max(60, durIdeal) / 5.5));

  const kicksCount = (content.match(/\bKICKS\b/g) ?? []).length;

  const fxSet = new Set<string>();
  for (const m of content.matchAll(/\bfx[A-Z][A-Za-z0-9_]*\b/g)) {
    fxSet.add(m[0]);
  }
  const uniqueFx = [...fxSet];

  const cinematicChecks: Array<[string, RegExp]> = [
    ["Aerial/Crane", /\b(aerial|crane|pull[\s-]?out|panorama)\b/i],
    ["Worm's-Eye/Low-Angle", /\b(worm'?s[\s-]?eye|low[\s-]?angle)\b/i],
    ["Tracking/Dolly", /\b(tracking|dolly)\b/i],
    ["Foreground Parallax", /\b(FOREGROUND|foreground|latar\s+depan)\b/i],
    ["Camera Roll", /\broll\b/i],
    ["Flash-Forward", /\bflash[\s-]?forward\b/i],
    ["InstancedMesh/Massal", /\b(InstancedMesh|serentak|massal|armada)\b/i],
  ];
  const cinematicCues = cinematicChecks.filter(([, re]) => re.test(content)).map(([label]) => label);

  const charChecks: Array<[string, RegExp]> = [
    ["Rambut/Topi v2.0", /\b(hair_spiky|hair_curly|hair_bun|hair_ponytail|hair_bob|hair_bald_tuft|hair_pompadour|hair_messy|hijab|hardhat|pilot_goggles|astronaut_helmet|chef_hat|beret|headphones|headband|fedora|mortarboard|turban|peci|hatOn)\b/i],
    ["Pakaian Beragam", /\b(lab_coat|suit_tie|bowtie|vest|overalls|apron|uniform_medals|hoodie|striped_shirt|suspenders|cape|sarung_batik|kebaya)\b/i],
    ["Kacamata/Aksesoris Wajah", /\b(glasses_round|glasses_square|sunglasses|monocle|beard|goatee|eyebrows_bushy|bushyBrows|bandaid|kacamata)\b/i],
    ["Properti Tangan v2.0", /\b(clipboard|blueprint|megaphone|wrench|magnifying_glass|briefcase|gavel|coffee_mug|telescope|flag|trophy|walkie_talkie|folder_red|remote|camera|torch|money)\b/i],
    ["Variasi Scale/SKINS", /\b(scale|0\.\d{2}|1\.0[5-9]|1\.1\d|SKINS|diverseFolk)\b/i],
    ["API v2.0 / Kontrak Karakter", /\b(diverseFolk|faceAcc|HatKind|OutfitStyle)\b|\[ext:\s*(hatOn|outfit|face|prop)|style:\s*`?[a-z_]+/i],
  ];
  const characterVarietyCues = charChecks.filter(([, re]) => re.test(content)).map(([label]) => label);

  const hasOutdoorScale = /\b(outdoor|aerial|crane|horizon|pelabuhan|lautan|skyline|lapangan\s+terbuka|halaman\s+terbuka)\b/i.test(content);
  const hasCrowd = /\b(kerumunan\s+\d+|crowd|\d{2,}\+\s*(orang|penonton|pengunjung|pekerja|warga)|ribuan)\b/i.test(content);
  const hasProductionContract = /^#{1,3}\s+.*kontrak\s+produksi/im.test(content);

  let score = 0;
  score += Math.round(Math.min(1, shotCount / recommendedMinShots) * 20);
  score += Math.round(Math.min(1, kicksCount / 4) * 10);
  score += Math.round(Math.min(1, uniqueFx.length / 6) * 15);
  score += Math.round(Math.min(1, cinematicCues.length / 4) * 15);
  score += Math.round(Math.min(1, characterVarietyCues.length / 4) * 20);
  score += (hasOutdoorScale ? 6 : 0) + (hasCrowd ? 6 : 0) + (hasProductionContract ? 8 : 0);

  const grade: SpectacleMetrics["grade"] = score >= 80 ? "SINEMATIK" : score >= 55 ? "CUKUP" : "MINIM";
  return {
    score,
    grade,
    shotCount,
    recommendedMinShots,
    kicksCount,
    uniqueFx,
    cinematicCues,
    characterVarietyCues,
    hasOutdoorScale,
    hasCrowd,
    hasProductionContract,
  };
}

export function analyzeMarkdown(
  content: string,
  opts?: { format?: "9:16" | "16:9"; targetSec?: number }
): AnalysisResult {
  const meta = parseMetadata(content);
  const format = opts?.format ?? meta.format ?? "9:16";
  const targetSec = opts?.targetSec ?? meta.targetSec;

  const facts = parseFactTable(content);
  const { sections, babakCount, isVoSheet } = parseBeatsAndVo(content);

  const foundBeats = new Set<string>();
  const allVoChunks: string[] = [];
  let totalWords = 0;
  let totalPauses = 0;
  let totalCueWords = 0;

  const beatStats: BeatStat[] = sections.map((sec) => {
    const voJoined = sec.voLines.join(" ");
    const words = stripMarkdownToWords(voJoined);
    const pauses = extractPauses(voJoined);
    const cues = [...voJoined.matchAll(BOLD_CUE_RE)];
    if (sec.beatKey) foundBeats.add(sec.beatKey);
    if (voJoined) allVoChunks.push(`### ${sec.heading}\n${voJoined.replace(/\*\*/g, "")}`);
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
      voPreview: voJoined.slice(0, 140),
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
    errors.push("Belum ada teks VO lisan (pastikan kalimat VO di SCRIPT.md memakai blockquote `> ...`).");
  }

  if (durIdeal > MAX_DURATION_SEC) {
    errors.push(
      `Estimasi durasi ideal (${durIdeal} dtk / ${framesIdeal} frame) melampaui batas keras 10 menit (600 dtk / ${MAX_FRAMES} frame).`
    );
  } else if (durSlow > MAX_DURATION_SEC) {
    warnings.push(
      `Pada tempo lambat 2,5 kata/dtk, durasi (${durSlow} dtk / ${framesSlow} frame) berisiko melewati 10 menit.`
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
      errors.push(`Struktur 8-beat belum lengkap. Beat belum ada: ${missingBeats.join(", ")}.`);
    } else {
      warnings.push(`Beat formula belum lengkap: ${missingBeats.join(", ")}.`);
    }
  }

  const hookBeat = beatStats.find((b) => b.beatKey === "hook");
  if (hookBeat && hookBeat.words > 38) {
    warnings.push(`Beat 1 (Hook) berisi ${hookBeat.words} kata (target 12–30 kata agar langsung menggigit).`);
  }

  const hasFlashAt = /\bFLASH_AT\b|kilat\s+putih/i.test(content);
  const hasHening = /\bHENING\b/i.test(content);
  const hasGoldenLight = /\b(golden|overcast|night)\b/i.test(content);
  let noScreenText = true;
  const spectacle = evaluateSpectacle(content, durIdeal);

  if (!isVoSheet) {
    if (!facts.present) {
      errors.push("Tabel Fakta & Sumber tidak ditemukan di bagian atas SCRIPT.md.");
    } else {
      if (facts.verified === 0) {
        errors.push("Tabel Fakta belum memiliki sumber terverifikasi.");
      }
      if (facts.unsourced.length > 0) {
        errors.push(`Ada ${facts.unsourced.length} fakta tanpa sumber valid: ${facts.unsourced.slice(0, 3).join("; ")}`);
      }
      if (!facts.hasBeat5Fact) {
        warnings.push("Belum tampak sumber khusus untuk Beat 5 (Lelucon/Ironi) — pastikan lelucon adalah fakta nyata.");
      }
    }

    if (!hasFlashAt) warnings.push("Cue `FLASH_AT` (kilat putih 4 frame setelah Hook) belum ditandai.");
    if (!hasHening) warnings.push("Cue `HENING` (musik mati 1–1,5 dtk pada punchline Beat 5) belum ditandai.");

    if (totalWords > 0 && totalCueWords < Math.max(3, Math.floor(beatStats.length / 2))) {
      warnings.push(
        `Kata pemicu (\`**kata**\`) di VO masih sedikit (${totalCueWords}). Tandai kata kunci untuk cut/ekspresi/KICKS.`
      );
    }

    const forbiddenHits: string[] = [];
    content.split(/\r?\n/).forEach((line, idx) => {
      if (FORBIDDEN_SCREEN_TEXT_RE.test(line)) {
        if (/\b(tanpa|jangan|hindari|tidak\s+ada|dilarang)\b/i.test(line)) return;
        forbiddenHits.push(`L${idx + 1}: ${line.trim().slice(0, 65)}`);
      }
    });
    if (forbiddenHits.length > 0) {
      noScreenText = false;
      errors.push(
        `Terdeteksi instruksi teks/caption di layar (melanggar aturan 'gambar yang bercerita'): ${forbiddenHits.slice(0, 3).join(" | ")}`
      );
    }

    if (durIdeal > 150) {
      if (babakCount < 2) {
        warnings.push(
          `Video berdurasi panjang (${durIdeal} dtk > 2,5 menit), sebaiknya dipecah ke multi-babak (\`### Babak 1\`, \`### Babak 2\`, ...).`
        );
      }
      if (!hasGoldenLight) {
        warnings.push("Video panjang disarankan memakai variasi cahaya `day` ↔ `golden` / `overcast` / `night` antar-babak.");
      }
    }

    if (format === "9:16" && durIdeal > 180) {
      warnings.push(`Format \`9:16\` tetapi durasi ${durIdeal} dtk (> 3 menit). Pertimbangkan \`16:9\` bila untuk YouTube.`);
    }

    // Spectacle & Character Diversity QA warnings
    if (spectacle.shotCount < Math.floor(spectacle.recommendedMinShots * 0.75)) {
      warnings.push(
        `Kepadatan shot masih minim (${spectacle.shotCount} shot; disarankan ≥ ${spectacle.recommendedMinShots} shot bernomor agar animasi dinamis tiap 3–4,5 dtk).`
      );
    }
    if (spectacle.kicksCount < 2) {
      warnings.push(`Titik benturan \`KICKS\` terlalu sedikit (${spectacle.kicksCount}; disarankan ≥ 3 untuk momen klimaks/eskalasi yang terasa heboh).`);
    }
    if (spectacle.uniqueFx.length < 4) {
      warnings.push(
        `Variasi efek 2D \`fx*\` masih sedikit (${spectacle.uniqueFx.length}; disarankan ≥ 5 efek termasuk custom fx* seperti fxSpeedLines, fxSmoke, fxPaperFly, fxDebris).`
      );
    }
    if (spectacle.characterVarietyCues.length < 3) {
      warnings.push(
        `Desain karakter belum beragam (terdeteksi ${spectacle.characterVarietyCues.length}/6 indikator). Gunakan fitur built-in toon.ts v2.0: variasi rambut/topi (HatKind), gaya pakaian (Outfit.style), kacamata/jenggot, properti tangan, dan diverseFolk() agar tokoh tidak monoton.`
      );
    }
    if (!spectacle.hasProductionContract) {
      warnings.push("Tambahkan bagian `## 5. Kontrak Produksi untuk 3d-stickman` agar agen render menerapkan ekstensi karakter, efek kustom, dan skala dunia secara penuh.");
    }
  }

  const rawVoOnly = sections.map((s) => s.voLines.join(" ")).join(" ");
  const hardWords = extractHardWords(rawVoOnly);
  const sttHint = hardWords.join(", ");
  const sttCommand = `python scripts/stt.py voice/voice.wav voice/words.json id "${sttHint}"`;
  const status: AnalysisResult["status"] =
    errors.length > 0 ? "FAIL" : warnings.length > 0 ? "PASS_WITH_WARNINGS" : "PASS";

  const beatChecklist = BEAT_PATTERNS.map((def) => {
    const matched = beatStats.filter((b) => b.beatKey === def.key);
    return {
      key: def.key,
      num: def.num,
      shortName: def.shortName,
      label: def.label,
      present: matched.length > 0,
      words: matched.reduce((acc, b) => acc + b.words, 0),
      estSecIdeal: round1(matched.reduce((acc, b) => acc + b.estSecIdeal, 0)),
    };
  });

  return {
    title: meta.title,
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
    checks: {
      hasFlashAt,
      hasHening,
      hasGoldenLight,
      noScreenText,
      under10Min: durIdeal <= MAX_DURATION_SEC,
      factsVerified: facts.present && facts.verified > 0 && facts.unsourced.length === 0,
    },
    spectacle,
    facts,
    beatChecklist,
    beats: beatStats,
    missingBeats,
    errors,
    warnings,
    sttHint,
    sttCommand,
    extractedVo: allVoChunks.join("\n\n"),
  };
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "proyek-stickman"
  );
}

export function buildStarterScript(opts: {
  title: string;
  slug: string;
  format: "9:16" | "16:9";
  targetSec: number;
  language?: string;
}): string {
  const lang = opts.language || "Indonesia";
  const isLong = opts.targetSec > 150;
  const struktur = isLong ? "3 Babak (Video Panjang)" : "1 Babak (8 Beat)";
  return `# Naskah 3D Stickman: ${opts.title}

- **Slug Proyek:** \`${opts.slug}\`
- **Format:** \`${opts.format}\`
- **Target Durasi:** \`${Math.round(opts.targetSec)} detik\`
- **Bahasa VO:** \`${lang}\`
- **Struktur:** \`${struktur}\`

---

## 1. Tabel Fakta & Sumber

| No | Fakta / Klaim / Lelucon Nyata | Tahun / Angka | Sumber Terverifikasi | Dipakai di Beat |
| :---: | :--- | :--- | :--- | :---: |
| 1 | Isi fakta hook terverifikasi | - | TBD | Beat 1 |
| 2 | Isi fakta ironi nyata untuk deadpan | - | TBD | Beat 5 |

---

## 2. Blueprint Produksi (Ramah Mesin \`3d-stickman\`)

- **Set Reusable:** Set A (utama), Set B (analogi Beat 6), Set C (akibat/penutup).
- **Properti Hero Prosedural:** (Tentukan 1–2 objek geometris utama).
- **Cast Stickman (\`toon.ts\`):** Tokoh utama (\`stout\`/\`adult\`), anak analogi (\`kid\`), kerumunan.
- **Audio (\`instruments.py\` / \`sfx_gen.py\`):** Tema 8 birama + \`HENING 1.2s\` di Beat 5.

---

## 3. Naskah Per Beat

### Beat 1: Hook
> Tulis 1–2 kalimat fakta paling **absurd** di sini. [jeda 0.4s]

- **Kamera & Transisi:** Close-up hero → cut wide, \`FLASH_AT\` di akhir kalimat Hook.

### Beat 2: Latar
> Tulis tahun, lokasi, dan rasa **bangga** awal cerita.

### Beat 3: Eskalasi
> Tulis 3–4 tangga kenaikan ketegangan hingga tanda bahaya **diabaikan**. [jeda 0.5s]

### Beat 4: Momen Gagal / Patah
> Tulis gelombang pertama, sempat lega, lalu puncak **kegagalan**. [jeda 0.6s]

- **Kamera & Transisi:** \`KICKS\` pada kata benturan utama.

### Beat 5: Lelucon Datar / Ironi
> [jeda 1.2s] Untungnya..., sayangnya **fakta ironis nyata**. [jeda 0.5s]

- **Audio & SFX:** \`HENING 1.2s\` sebelum punchline, ekspresi \`neutral\` → \`dazed\` + \`shrug\`.

### Beat 6: Penjelasan Analogi
> Jelaskan 1 sebab fisika lewat analogi **mainan** sehari-hari.

### Beat 7: Akibat
> Ceritakan sidang, aturan baru, atau **dampak** langsungnya.

- **Shot & Cahaya:** \`XFADE\` 12f ke preset \`golden\`.

### Beat 8: Penutup (Callback / Twist)
> Tutup dengan twist ironis yang membalikkan cerita ke **masa kini**. [jeda 0.8s]
`;
}

export function buildStarterVoSheet(opts: { title: string; targetSec: number; extractedVo?: string; sttCommand?: string }): string {
  const wordsTarget = Math.round(opts.targetSec * 3.0);
  return `# Lembar Rekam VO: ${opts.title}

- **Target Durasi:** \`${Math.round(opts.targetSec)} detik\` (~\`${wordsTarget}\` kata @ 3,0 kata/detik)
- **Gaya Baca:** Satu nada bercerita yang jernih, ritmis, sedikit datar saat punchline. Simpan sebagai \`voice/voice.wav\`.

## Perintah \`stt.py\` Siap Pakai
\`\`\`bash
${opts.sttCommand || 'python scripts/stt.py voice/voice.wav voice/words.json id ""'}
\`\`\`

---

## Teks VO Siap Baca

${opts.extractedVo || "### [Beat 1 — Hook]\nTulis teks VO bersih di sini."}
`;
}
