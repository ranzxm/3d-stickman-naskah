/**
 * Core analyzer & template generator for 3D Stickman Naskah Studio.
 * Shared by the MCP server for instant sub-millisecond QA & project scaffolding.
 * Supports BOTH:
 * - `dokumenter`: 1 Narator dokumenter fakta nyata (Formula 8-Beat ala Kapal Vasa)
 * - `cerita_dialog`: Cerita & Dialog (Narator + Multi-Tokoh, fiksi maupun kisah nyata berdialog)
 */

import {
  normalizeSpeakerName,
  parseSpeakerLine,
  parseSpeakerVoiceTable,
  resolveSpeakerVoiceMap,
} from "./gemini_tts.ts";

export const FPS = 30;
export const MAX_DURATION_SEC = 600;
export const MAX_FRAMES = MAX_DURATION_SEC * FPS; // 18,000 frames

export type ScriptStyle = "dokumenter" | "cerita_dialog";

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

export const STORY_ARC_PATTERNS: BeatDef[] = [
  { key: "pembuka", num: 1, shortName: "Pembuka/Hook", label: "Adegan 1: Pembuka & Hook", pattern: /\b(adegan\s*1\b|scene\s*1\b|beat\s*1\b|pembuka|hook|prolog)\b/i },
  { key: "perkenalan", num: 2, shortName: "Tokoh & Latar", label: "Adegan 2: Perkenalan & Latar", pattern: /\b(adegan\s*2\b|scene\s*2\b|beat\s*2\b|perkenalan|latar|pemicu)\b/i },
  { key: "konflik", num: 3, shortName: "Konflik/Eskalasi", label: "Adegan 3: Konflik & Eskalasi", pattern: /\b(adegan\s*3\b|scene\s*3\b|beat\s*3\b|konflik|eskalasi|masalah|kekacauan)\b/i },
  { key: "klimaks", num: 4, shortName: "Klimaks", label: "Adegan 4: Klimaks & Puncak", pattern: /\b(adegan\s*4\b|scene\s*4\b|beat\s*4\b|klimaks|puncak|gagal|ledakan|bencana)\b/i },
  { key: "resolusi", num: 5, shortName: "Resolusi/Twist", label: "Adegan 5: Resolusi & Penutup", pattern: /\b(adegan\s*5\b|scene\s*5\b|beat\s*[58]\b|resolusi|penutup|twist|ending|epilog|punchline)\b/i },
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

export interface SpeakerStat {
  name: string;
  lines: number;
  words: number;
  suggestedVoice: string;
  isNarrator: boolean;
}

export interface DialogueMetrics {
  isMultiSpeaker: boolean;
  speakers: SpeakerStat[];
  totalDialogueLines: number;
  narratorLines: number;
  characterLines: number;
  speakerVoiceMap: Record<string, string>;
}

export interface AnalysisResult {
  title: string;
  mode: "SCRIPT" | "VO_SHEET";
  scriptStyle: ScriptStyle;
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
  dialogue: DialogueMetrics;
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

function stripSpeakerPrefixFromLine(line: string): string {
  const parsed = parseSpeakerLine(line);
  return parsed.text;
}

function stripMarkdownToWords(text: string): string[] {
  const withoutSpeakers = text
    .split(/\r?\n/)
    .map((l) => stripSpeakerPrefixFromLine(l))
    .join(" ");
  let cleaned = withoutSpeakers.replace(/<!--[\s\S]*?-->/g, " ");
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

  let explicitStyle: ScriptStyle | null = null;
  const styleM = content.match(/\*\*(?:Jenis\s+Naskah|Mode\s+Cerita|Gaya\s+Naskah):\*\*\s*`?([^`\n]+)`?/i);
  if (styleM) {
    if (/cerita|dialog|fiksi|drama|multi[\s-]?speaker|komedi/i.test(styleM[1])) {
      explicitStyle = "cerita_dialog";
    } else if (/dokumenter|1\s+narator|faktual/i.test(styleM[1])) {
      explicitStyle = "dokumenter";
    }
  }

  return { title, format, targetSec, explicitStyle };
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
  const sections: Array<{ heading: string; beatKey: string | null; storyKey: string | null; voLines: string[] }> = [];
  let current: { heading: string; beatKey: string | null; storyKey: string | null; voLines: string[] } | null = null;
  let inScriptBody = false;
  const isVoSheet = /^#\s+Lembar\s+Rekam\s+VO/im.test(content);

  for (const line of lines) {
    const stripped = line.trim();

    if (/^##\s+.*(naskah|storyboard|teks\s+(?:vo|dialog|naskah))/i.test(stripped)) {
      inScriptBody = true;
      continue;
    }
    if (inScriptBody && /^##\s+.*(ringkasan|daftar\s+shot|catatan\s+akhir|kontrak\s+produksi)/i.test(stripped)) {
      inScriptBody = false;
      current = null;
      continue;
    }

    if (/^#{2,4}\s+.*babak\s*\d+/i.test(stripped)) {
      babakCount += 1;
    }

    if (/^#{2,4}\s+/.test(stripped)) {
      const headingText = stripped.replace(/^#{2,4}\s+/, "");
      const matchedBeat = BEAT_PATTERNS.find((b) => b.pattern.test(headingText));
      const matchedStory = STORY_ARC_PATTERNS.find((b) => b.pattern.test(headingText));
      if (
        matchedBeat ||
        matchedStory ||
        (inScriptBody && /\b(beat|shot|adegan|scene|babak|pembuka|konflik|klimaks|resolusi)\b/i.test(headingText))
      ) {
        current = {
          heading: headingText,
          beatKey: matchedBeat ? matchedBeat.key : null,
          storyKey: matchedStory ? matchedStory.key : null,
          voLines: [],
        };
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

function extractDialogueMetrics(
  content: string,
  sections: Array<{ voLines: string[] }>
): DialogueMetrics {
  const tableMap = parseSpeakerVoiceTable(content);
  const stats = new Map<string, { lines: number; words: number }>();
  let totalDialogueLines = 0;
  let narratorLines = 0;
  let characterLines = 0;

  for (const sec of sections) {
    let lastSpeaker: string | null = null;
    for (const rawLine of sec.voLines) {
      const parsed = parseSpeakerLine(rawLine);
      const spk = parsed.speaker ?? lastSpeaker;
      if (parsed.speaker) lastSpeaker = parsed.speaker;
      if (!spk) continue;

      const words = stripMarkdownToWords(parsed.text).length;
      const prev = stats.get(spk) ?? { lines: 0, words: 0 };
      prev.lines += 1;
      prev.words += words;
      stats.set(spk, prev);
      totalDialogueLines += 1;
      if (/^(NARATOR|NARRATOR)$/.test(spk)) narratorLines += 1;
      else characterLines += 1;
    }
  }

  const speakerNames = [...stats.keys()];
  const resolvedVoiceMap = resolveSpeakerVoiceMap(speakerNames, { tableMap });
  const speakers: SpeakerStat[] = speakerNames.map((name) => {
    const st = stats.get(name)!;
    return {
      name,
      lines: st.lines,
      words: st.words,
      suggestedVoice: resolvedVoiceMap[name] || "Charon",
      isNarrator: /^(NARATOR|NARRATOR)$/.test(name),
    };
  });

  return {
    isMultiSpeaker: speakers.length >= 2 || characterLines > 0,
    speakers,
    totalDialogueLines,
    narratorLines,
    characterLines,
    speakerVoiceMap: resolvedVoiceMap,
  };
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
    ["InstancedMesh/Sets v3.0", /\b(InstancedMesh|serentak|massal|armada|buildTerrainMesh|createStylizedWater|FoliageBuilder|WeatherSystem|CutawayRoom|RiggedCharacter|stylized3d)\b/i],
  ];
  const cinematicCues = cinematicChecks.filter(([, re]) => re.test(content)).map(([label]) => label);

  const charChecks: Array<[string, RegExp]> = [
    ["Rambut/Topi/Helm v3.0", /\b(space_buns|cap_backwards|spiky_side|wavy_curly|wavy_part|cap_front|helmet|ponytail|bob|neat|hair_spiky|hair_curly|hair_bun|hair_ponytail|hair_bob|hair_bald_tuft|hair_pompadour|hair_messy|hair_afro|hair_pigtails|hair_sidepart|hair_long|hijab|hardhat|pilot_goggles|astronaut_helmet|chef_hat|beret|headphones|headband|fedora|mortarboard|turban|peci|blangkon|caping|cowboy|pirate_hat|wizard_hat|party_hat|hatOn)\b/i],
    ["Pakaian Beragam v3.0", /\b(open_jacket|striped_tee|sweater|gamis|plaid|shorts_denim|shorts_sport|skirt|lab_coat|suit_tie|bowtie|vest|overalls|apron|uniform_medals|hoodie|striped_shirt|suspenders|cape|sarung_batik|kebaya|tshirt_star|kimono|armor|tracksuit|doctor_scrubs|police_uniform|chef_double)\b/i],
    ["Kacamata/Aksesoris Wajah", /\b(glasses_round|glasses_square|sunglasses|monocle|beard|goatee|eyebrows_bushy|bushyBrows|bandaid|blush|freckles|scar|eyepatch|face_mask|faceMask|earrings|brooch|lashes|barefoot|kacamata)\b/i],
    ["Pose/Properti v3.0", /\b(sprint|jump_joy|walk_wave|shock_talk|cross_grumpy|sit|drive|sleep|snore|clipboard|blueprint|megaphone|wrench|magnifying_glass|briefcase|gavel|coffee_mug|telescope|flag|trophy|walkie_talkie|folder_red|remote|camera|torch|money|phone|mic|umbrella|sword_prop|pan|book|gift|balloon|kite_spool|bowl|basket|spatula)\b/i],
    ["Variasi Scale/SKINS", /\b(scale|0\.\d{2}|1\.0[5-9]|1\.1\d|SKINS|diverseFolk)\b/i],
    ["API v3.0 / Kontrak Karakter", /\b(cartoonPerson|stylized3d|toon2d|visemeAt|diverseFolk|faceAcc|HatKind|OutfitStyle|CartoonOutfit|talkAt|dialogue_timeline|drawAnimal|RiggedCharacter)\b|\[ext:\s*(hatOn|outfit|face|prop)|(?:style|topStyle|hairStyle|pose):\s*`?[a-z_]+/i],
  ];
  const characterVarietyCues = charChecks.filter(([, re]) => re.test(content)).map(([label]) => label);

  const hasOutdoorScale = /\b(outdoor|aerial|crane|horizon|pelabuhan|lautan|sungai|danau|bukit|terrain|skyline|lapangan\s+terbuka|halaman\s+terbuka|stylized3d)\b/i.test(content);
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
  const dialogue = extractDialogueMetrics(content, sections);

  const hasStoryHeadings = sections.some((s) => /\b(adegan|scene|konflik|resolusi|pembuka)\b/i.test(s.heading));
  const scriptStyle: ScriptStyle =
    meta.explicitStyle ??
    (dialogue.isMultiSpeaker || (hasStoryHeadings && !facts.present) ? "cerita_dialog" : "dokumenter");

  const foundBeats = new Set<string>();
  const foundStoryArc = new Set<string>();
  const allVoChunks: string[] = [];
  let totalWords = 0;
  let totalPauses = 0;
  let totalCueWords = 0;

  const beatStats: BeatStat[] = sections.map((sec) => {
    const hasTaggedLines = sec.voLines.some((l) => Boolean(parseSpeakerLine(l).speaker));
    const voJoinedForExtract = hasTaggedLines
      ? sec.voLines.map((l) => l.replace(/\*\*/g, "")).join("\n")
      : sec.voLines.join(" ").replace(/\*\*/g, "");
    const voJoinedRaw = sec.voLines.join("\n");
    const words = stripMarkdownToWords(voJoinedRaw);
    const pauses = extractPauses(voJoinedRaw);
    // Don't count bold speaker tags like `**[NARATOR]:**` as visual cue words
    const spokenOnlyRaw = sec.voLines.map((l) => stripSpeakerPrefixFromLine(l)).join(" ");
    const cues = [...spokenOnlyRaw.matchAll(BOLD_CUE_RE)];
    if (sec.beatKey) foundBeats.add(sec.beatKey);
    if (sec.storyKey) foundStoryArc.add(sec.storyKey);
    if (voJoinedForExtract.trim()) allVoChunks.push(`### ${sec.heading}\n${voJoinedForExtract}`);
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
      voPreview: sec.voLines.join(" ").slice(0, 140),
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
    errors.push("Belum ada teks VO/dialog lisan (pastikan kalimat VO & dialog di SCRIPT.md memakai blockquote `> ...`).");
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

  // Choose checklist: 8-Beat for dokumenter (or cerita_dialog that uses 8-Beat), 5-Stage Story Arc for cerita_dialog scenes
  const useStoryArcChecklist = scriptStyle === "cerita_dialog" && foundBeats.size < 6;
  const activePatterns = useStoryArcChecklist ? STORY_ARC_PATTERNS : BEAT_PATTERNS;
  const activeFoundSet = useStoryArcChecklist ? foundStoryArc : foundBeats;

  const missingBeats = activePatterns.filter((b) => !activeFoundSet.has(b.key)).map((b) => b.label);
  if (missingBeats.length > 0) {
    if (useStoryArcChecklist) {
      if (sections.length < 3) {
        errors.push(`Alur cerita masih terlalu pendek (${sections.length} adegan; minimal 3 adegan: Pembuka, Konflik/Klimaks, Resolusi).`);
      } else if (missingBeats.length >= 3) {
        warnings.push(`Tahap alur cerita disarankan dilengkapi: ${missingBeats.join(", ")}.`);
      }
    } else if (missingBeats.length >= 4) {
      errors.push(`Struktur 8-beat belum lengkap. Beat belum ada: ${missingBeats.join(", ")}.`);
    } else {
      warnings.push(`Beat formula belum lengkap: ${missingBeats.join(", ")}.`);
    }
  }

  const hookBeat = beatStats.find((b) => b.beatKey === "hook");
  if (scriptStyle === "dokumenter" && hookBeat && hookBeat.words > 38) {
    warnings.push(`Beat 1 (Hook) berisi ${hookBeat.words} kata (target 12–30 kata agar langsung menggigit).`);
  }

  if (scriptStyle === "cerita_dialog" && dialogue.characterLines === 0 && totalWords > 0) {
    warnings.push(
      "Mode Cerita & Dialog aktif, tetapi belum ada baris dialog tokoh (pakai format `> **[NARATOR]:** ...` dan `> **[NAMA_TOKOH]:** ...`)."
    );
  }

  const hasFlashAt = /\bFLASH_AT\b|kilat\s+putih/i.test(content);
  const hasHening = /\bHENING\b/i.test(content);
  const hasGoldenLight = /\b(golden|overcast|night)\b/i.test(content);
  let noScreenText = true;
  const spectacle = evaluateSpectacle(content, durIdeal);

  if (!isVoSheet) {
    if (scriptStyle === "dokumenter") {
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
    } else if (facts.present && facts.unsourced.length > 0) {
      // Optional fact table in Cerita & Dialog (e.g. historical drama): validate if provided
      warnings.push(`Ada ${facts.unsourced.length} baris di Tabel Fakta tanpa sumber valid: ${facts.unsourced.slice(0, 3).join("; ")}`);
    }

    if (!hasFlashAt) warnings.push("Cue `FLASH_AT` (kilat putih 4 frame setelah Hook/Pembuka) belum ditandai.");
    if (!hasHening) warnings.push("Cue `HENING` (musik mati 1–1,5 dtk sebelum punchline/twist) belum ditandai.");

    if (totalWords > 0 && totalCueWords < Math.max(3, Math.floor(beatStats.length / 2))) {
      warnings.push(
        `Kata pemicu (\`**kata**\`) di VO/dialog masih sedikit (${totalCueWords}). Tandai kata kunci untuk cut/ekspresi/KICKS.`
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
        `Desain karakter belum beragam (terdeteksi ${spectacle.characterVarietyCues.length}/6 indikator). Gunakan fitur built-in 3d-stickman v3.0: cartoonPerson() (hairStyle/topStyle/bottomStyle/pose sit/drive/sleep/sprint) atau toon/core.ts (HatKind, Outfit.style, prop, diverseFolk) agar tokoh tidak monoton.`
      );
    }
    if (!spectacle.hasProductionContract) {
      warnings.push("Tambahkan bagian `## 5. Kontrak Produksi untuk 3d-stickman` agar agen render menerapkan ekstensi karakter, efek kustom, dan skala dunia secara penuh.");
    }
  }

  const rawVoOnly = sections
    .map((s) => s.voLines.map((l) => stripSpeakerPrefixFromLine(l)).join(" "))
    .join(" ");
  const hardWords = extractHardWords(rawVoOnly);
  const sttHint = hardWords.join(", ");
  const sttCommand = `python scripts/stt.py voice/voice.wav voice/words.json id "${sttHint}"`;
  const status: AnalysisResult["status"] =
    errors.length > 0 ? "FAIL" : warnings.length > 0 ? "PASS_WITH_WARNINGS" : "PASS";

  const beatChecklist = activePatterns.map((def) => {
    const matched = sections
      .map((sec, idx) => ({ sec, stat: beatStats[idx] }))
      .filter(({ sec }) => (useStoryArcChecklist ? sec.storyKey === def.key : sec.beatKey === def.key));
    return {
      key: def.key,
      num: def.num,
      shortName: def.shortName,
      label: def.label,
      present: matched.length > 0,
      words: matched.reduce((acc, m) => acc + m.stat.words, 0),
      estSecIdeal: round1(matched.reduce((acc, m) => acc + m.stat.estSecIdeal, 0)),
    };
  });

  return {
    title: meta.title,
    mode: isVoSheet ? "VO_SHEET" : "SCRIPT",
    scriptStyle,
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
      factsVerified:
        scriptStyle === "cerita_dialog"
          ? !facts.present || (facts.verified > 0 && facts.unsourced.length === 0)
          : facts.present && facts.verified > 0 && facts.unsourced.length === 0,
    },
    spectacle,
    dialogue,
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
  scriptStyle?: ScriptStyle;
  storyGenre?: string;
  charactersText?: string;
}): string {
  const lang = opts.language || "Indonesia";
  const isLong = opts.targetSec > 150;
  const style: ScriptStyle = opts.scriptStyle || "dokumenter";

  if (style === "cerita_dialog") {
    const genre = opts.storyGenre?.trim() || "Komedi / Petualangan";
    const parsedChars = (opts.charactersText || "")
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((entry) => {
        const m = entry.match(/^([^(–-]+)(?:\(([^)]+)\))?/);
        return {
          name: normalizeSpeakerName(m?.[1] || entry).slice(0, 18) || "TOKOH",
          note: m?.[2]?.trim() || "Karakter ekspresif",
        };
      });
    const char1 = parsedChars[0]?.name || "BUDI";
    const char1Note = parsedChars[0]?.note || "Antusias, nekat, cepat bicara";
    const char2 = parsedChars[1]?.name || "SITI";
    const char2Note = parsedChars[1]?.note || "Cerdas, skeptis, jernih";
    const struktur = isLong ? "3 Babak (Cerita Panjang · Multi-Speaker)" : "5 Adegan (Cerita & Dialog)";

    return `# Naskah 3D Stickman: ${opts.title}

- **Slug Proyek:** \`${opts.slug}\`
- **Gaya Visual:** \`stylized3d\`
- **Jenis Naskah:** \`Cerita & Dialog\`
- **Genre:** \`${genre}\`
- **Format:** \`${opts.format}\`
- **Target Durasi:** \`${Math.round(opts.targetSec)} detik\`
- **Bahasa VO:** \`${lang}\`
- **Struktur:** \`${struktur}\`

---

## 1. Premis & Daftar Pengisi Suara (Multi-Speaker Gemini TTS)

| Pembicara | Peran & Gaya Bicara | Suara Gemini TTS |
| :--- | :--- | :--- |
| \`NARATOR\` | Pencerita hangat, ritmis, deadpan saat punchline | \`Charon\` |
| \`${char1}\` | ${char1Note} | \`Puck\` |
| \`${char2}\` | ${char2Note} | \`Kore\` |

---

## 2. Blueprint Produksi & Desain Karakter Anti-Monoton

### A. Set 3D & Skala Dunia
1. **Set A (\`lapangan_utama\` — Outdoor Skala Megah, \`day\`):** Langit biru + awan + horizon kampung/kota + \`FOREGROUND\` pagar/meja dekat lensa + area kerumunan 40+ warga (\`diverseFolk\`).
2. **Set B (\`lokasi_konflik\` — Arena Eskalasi & Klimaks, \`day\`/\`golden\`):** Properti hero kinetik besar dengan bukaan ke langit luas.

### B. Daftar Tokoh (\`cartoon.ts\` v3.0 Default / \`core.ts\` Klasik)
| Tokoh | Build & Scale | Rambut / Topi (\`hairStyle\`) | Pakaian (\`topStyle\` / \`bottomStyle\`) | Pose & Aksesoris |
| :--- | :--- | :--- | :--- | :--- |
| \`${char1}\` | \`adult\` · \`1.02\` | \`spiky_side\` / \`helmet\` cokelat tua | \`open_jacket\` oranye \`#ee823c\` + \`pants\` | \`sprint\` / \`drive\` / \`talk\`, pegang \`remote\` |
| \`${char2}\` | \`adult\` · \`0.95\` | \`space_buns\` / \`hijab\` | \`sweater\` / \`gamis\` + \`skirt\` / \`shorts_denim\` | \`sit\` / \`think\` / \`sleep\`, \`glasses_round\` |
| \`Kerumunan (40+ orang)\` | \`diverseFolk(v, "modern")\` | Acak beragam | 10 warna kontras + \`SKINS\` | Bereaksi \`cheer\`/\`shock\` |

---

## 3. Naskah Cerita, Dialog & Storyboard Shot-by-Shot

> **Konvensi:** Gunakan \`> **[NARATOR]:** ...\` untuk narasi dan \`> **[NAMA_TOKOH]:** ...\` untuk dialog karakter. Kata **tebal** adalah kata pemicu cut/ekspresi/\`KICKS\`.

### Adegan 1: Pembuka & Hook
> **[NARATOR]:** Pagi itu langit masih biru cerah... sampai sebuah **percobaan nekat** menyala di tengah lapangan. [jeda 0.4s]
> **[${char1}]:** Mundur semua! Hitunganku kali ini **seratus persen** akurat!

- **Shot 1 (0–4 s · \`day\` · Worm's-Eye Close-Up):** \`DOF: 14 px\`, \`pushK\`, \`roll: -0.035\`, objek \`FOREGROUND\` → properti hero bergetar dengan \`fxSmoke\`.
- **Shot 2 (4–8 s · \`day\` · Wide Reveal + \`FLASH_AT\`):** \`cut\` ke \`${char1}\` berekspresi \`grin\` mengangkat \`remote\` + \`fxSpeedLines\` + **\`FLASH_AT\`** (kilat putih 4 frame).

### Adegan 2: Perkenalan & Latar
> **[${char2}]:** (${char2Note}) Kemarin kamu juga bilang begitu sebelum atap warung **terbang** ke sebelah!
> **[${char1}]:** Itu cuma salah baut! Sekarang sudah kuikat pakai **tiga lapis** lakban! [jeda 0.3s]

- **Shot 3 (8–14 s · \`day\` · Aerial Crane Sweep):** \`DOF: 0\` menampilkan lapangan luas & kerumunan 40+ warga (\`diverseFolk\`) menonton dari kejauhan.
- **Shot 4 (14–20 s · \`day\` · Two-Shot Dialog):** \`cut\` bolak-balik \`${char2}\` (\`stern\`, menunjuk \`clipboard\`) ↔ \`${char1}\` (\`grin\`, \`arms: point\`).

### Adegan 3: Konflik & Eskalasi
> **[NARATOR]:** Tombol merah ditekan, dan mesin pun berputar makin **kencang** tak terkendali! [jeda 0.4s]
> **[${char2}]:** Tunggu—kenapa asapnya warna **ungu**?!
> **[${char1}]:** Eee... mungkin itu fitur **bonus**?!

- **Shot 5 (20–28 s · \`day\` · Tracking Dolly + \`KICKS\`):** \`cut\` + **\`KICKS\`**, \`fxSmoke\` + \`fxSpeedLines\` + \`fxSweat\`, properti hero berputar liar.
- **Shot 6 (28–36 s · \`day\` · Punch Cut Reaksi):** \`roll: +0.04\`, kerumunan \`nervous\`, \`${char1}\` tersenyum canggung (\`whistle\`).

### Adegan 4: Klimaks & Puncak
> **[NARATOR]:** Dalam tiga detik, semua rencana rapi berubah menjadi **kembang api** raksasa! [jeda 0.5s]
> **[${char1}]:** LARI! SELAMATKAN **SANDAL** MASING-MASING! [jeda 0.6s]

- **Shot 7 (36–46 s · \`golden\` · \`XFADE 10f\` Multi-Hit \`KICKS\`):** Ledakan komedi dengan kombo \`fxExplosion\` + \`fxDebris\` + \`fxHatFly\` + \`fxPaperFly\`, semua tokoh \`shock\` / \`fall\`, \`tuba\` fall + \`cymbal\`.

### Adegan 5: Resolusi & Penutup
> **[NARATOR]:** [jeda 1.2s — HENING] Hebatnya, tidak ada satu pun yang terluka. [jeda 0.4s]
> **[${char2}]:** Jadi... besok kita bikin **versi duanya**?
> **[${char1}]:** Tentu saja! Kali ini pakai **lima lapis** lakban! [jeda 0.8s]

- **Shot 8 (46–56 s · \`golden\` · Deadpan Flat Hold):** \`HENING 1.2s\` total, semua tokoh \`dazed\` + \`fxStars\` + \`shrug\`.
- **Shot 9 (56–70 s · \`day\` · Grand Crane Pull-Out):** \`XFADE 12f\` ke \`day\` cerah, kerumunan bersorak (\`cheer\`, \`fxConfetti\`), kamera \`glide\` crane naik menjauh ke langit luas.

---

## 5. Kontrak Produksi untuk \`3d-stickman\` v3.0
- **Dual Visual Style & Dunia 3D:** Gunakan \`STYLE = "stylized3d"\` (default v3.0: \`buildTerrainMesh\`, \`createStylizedWater\`, \`FoliageBuilder\`, \`WeatherSystem\`) atau \`"toon2d"\` klasik sesuai kebutuhan cerita.
- **Multi-Speaker & Lip-Sync Viseme:** Gunakan \`voice/voice.wav\` + \`voice/dialogue_timeline.json\` dengan \`visemeAt()\` / \`talkAt()\` / \`talkTiltAt()\` untuk mengarahkan cut kamera & animasi mulut tokoh yang berbicara.
- **Karakter Anti-Monoton:** Terapkan \`cartoonPerson()\` (\`cartoon.ts\` v3.0: 11 \`hairStyle\` termasuk \`helmet\`, 7 \`topStyle\`, 4 \`bottomStyle\`, 13 \`pose\` termasuk \`sprint\` 2-Bone IK, \`sit\`, \`drive\`, \`sleep\` + \`barefoot\`) dan/atau \`diverseFolk()\` dari \`core.ts\`.
- **Efek & Kamera:** Pakai kombo \`fxSmoke\`, \`fxSpeedLines\`, \`fxSweat\`, \`fxExplosion\`, \`fxDebris\`, \`fxHatFly\`, \`fxConfetti\`, \`fxZzz\`, \`FLASH_AT\`, \`XFADE\`, \`KICKS\`, dan \`HENING 1.2s\`.
`;
  }

  const struktur = isLong ? "3 Babak (Video Panjang)" : "1 Babak (8 Beat)";
  return `# Naskah 3D Stickman: ${opts.title}

- **Slug Proyek:** \`${opts.slug}\`
- **Gaya Visual:** \`stylized3d\`
- **Jenis Naskah:** \`Dokumenter (1 Narator)\`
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

export function buildStarterVoSheet(opts: {
  title: string;
  targetSec: number;
  extractedVo?: string;
  sttCommand?: string;
  scriptStyle?: ScriptStyle;
  speakerVoiceMap?: Record<string, string>;
}): string {
  const wordsTarget = Math.round(opts.targetSec * 3.0);
  const isDialogue =
    opts.scriptStyle === "cerita_dialog" ||
    (opts.speakerVoiceMap && Object.keys(opts.speakerVoiceMap).length >= 2);

  const speakerTable =
    isDialogue && opts.speakerVoiceMap && Object.keys(opts.speakerVoiceMap).length > 0
      ? `\n## Daftar Pengisi Suara (Multi-Speaker)\n| Pembicara | Suara Gemini TTS |\n| :--- | :--- |\n${Object.entries(
          opts.speakerVoiceMap
        )
          .map(([spk, v]) => `| \`${spk}\` | \`${v}\` |`)
          .join("\n")}\n`
      : "";

  const gayaBaca = isDialogue
    ? "Multi-speaker (Narator + Dialog Tokoh). Setiap baris memakai tag `[NAMA_PEMBICARA]:` agar Gemini TTS otomatis memakai suara berbeda & menghasilkan `voice/dialogue_timeline.json`."
    : "Satu nada bercerita yang jernih, ritmis, sedikit datar saat punchline. Simpan sebagai `voice/voice.wav`.";

  return `# Lembar Rekam VO: ${opts.title}

- **Jenis Naskah:** \`${isDialogue ? "Cerita & Dialog" : "Dokumenter (1 Narator)"}\`
- **Target Durasi:** \`${Math.round(opts.targetSec)} detik\` (~\`${wordsTarget}\` kata @ 3,0 kata/detik)
- **Gaya Baca:** ${gayaBaca}
${speakerTable}
## Perintah \`stt.py\` Siap Pakai
\`\`\`bash
${opts.sttCommand || 'python scripts/stt.py voice/voice.wav voice/words.json id ""'}
\`\`\`

---

## Teks VO Siap Baca

${opts.extractedVo || (isDialogue ? "### [Adegan 1 — Pembuka]\n[NARATOR]: Tulis narasi di sini.\n[BUDI]: Tulis dialog tokoh di sini!" : "### [Beat 1 — Hook]\nTulis teks VO bersih di sini.")}
`;
}
