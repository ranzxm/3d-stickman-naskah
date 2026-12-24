import { App, applyDocumentTheme, applyHostStyleVariables } from "@modelcontextprotocol/ext-apps";
import { z } from "zod/v4";
import { ENGINE_CATALOG, NICHE_OPTIONS, STORY_GENRE_OPTIONS, STORY_PRESETS, TOPIC_PRESETS } from "./catalog.ts";

type ScriptStyle = "dokumenter" | "cerita_dialog";

interface ProjectSummary {
  dir: string;
  slug: string;
  title: string;
  format: "9:16" | "16:9";
  scriptStyle?: ScriptStyle;
  speakerCount?: number;
  status: "PASS" | "PASS_WITH_WARNINGS" | "FAIL";
  words: number;
  estSecIdeal: number;
  hasVoSheet: boolean;
  hasVoiceWav?: boolean;
  updatedAt: number;
  scriptUri: string;
  voUri: string | null;
}

interface SpeakerStat {
  name: string;
  lines: number;
  words: number;
  suggestedVoice: string;
  isNarrator: boolean;
}

interface DialogueMetrics {
  isMultiSpeaker: boolean;
  speakers: SpeakerStat[];
  totalDialogueLines: number;
  narratorLines: number;
  characterLines: number;
  speakerVoiceMap: Record<string, string>;
}

interface SpectacleMetrics {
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

interface AnalysisResult {
  title: string;
  mode: "SCRIPT" | "VO_SHEET";
  scriptStyle?: ScriptStyle;
  status: "PASS" | "PASS_WITH_WARNINGS" | "FAIL";
  format: "9:16" | "16:9";
  targetSec: number | null;
  babakCount: number;
  totalWords: number;
  totalPausesSec: number;
  totalCueWords: number;
  durationSec: { fast_3_7_wps: number; ideal_3_0_wps: number; slow_2_5_wps: number };
  frames30fps: { ideal: number; slow: number; limit: number };
  checks: {
    hasFlashAt: boolean;
    hasHening: boolean;
    hasGoldenLight: boolean;
    noScreenText: boolean;
    under10Min: boolean;
    factsVerified: boolean;
  };
  spectacle?: SpectacleMetrics;
  dialogue?: DialogueMetrics;
  facts: { present: boolean; total: number; verified: number; unsourced: string[]; hasBeat5Fact: boolean };
  beatChecklist: Array<{
    key: string;
    num: number;
    shortName: string;
    label: string;
    present: boolean;
    words: number;
    estSecIdeal: number;
  }>;
  beats: Array<{ heading: string; beatKey: string | null; words: number; pausesSec: number; estSecIdeal: number; cueWords: number }>;
  missingBeats: string[];
  errors: string[];
  warnings: string[];
  sttHint: string;
  sttCommand: string;
  extractedVo: string;
}

interface VoiceInfo {
  exists: boolean;
  wavPath: string;
  wavUri: string | null;
  bytes: number;
  durationSec: number;
  frames30fps: number;
  sampleRate: number;
  updatedAt: number;
}

interface ActiveProject {
  dir: string;
  slug: string;
  scriptPath: string;
  voPath: string;
  scriptUri: string | null;
  voUri: string | null;
  scriptContent: string;
  voContent: string;
  analysis: AnalysisResult | null;
  voiceInfo?: VoiceInfo;
}

interface DraftForm {
  mode: "generate" | "ide" | "bedah";
  scriptStyle: ScriptStyle;
  storyGenre: string;
  charactersText: string;
  topic: string;
  format: "9:16" | "16:9";
  targetSec: number;
  language: string;
  tone: string;
  folderBase: string;
  niche: string;
  customNiche: string;
  ideaCount: number;
  draftText: string;
  voLocked: boolean;
}

interface TtsConfig {
  model: string;
  customModel: string;
  voiceName: string;
  mode: "precise_pauses" | "single_pass";
  speedMode: "1.0" | "1.08" | "1.15";
  styleInstruction: string;
  speakerVoices: Record<string, string>;
  speakerStyles: Record<string, string>;
}

interface ApiKeyStatus {
  hasApiKey: boolean;
  source: "env" | "saved" | "none";
  maskedKey: string;
}

type TabId = "generator" | "editor" | "teleprompter" | "catalog";

const DEFAULT_TTS_MODELS = [
  { id: "gemini-3.8-flash-tts", label: "Gemini 3.8 Flash TTS (Rekomendasi — Kualitas Studio)" },
  { id: "gemini-3.8-flash-lite-tts", label: "Gemini 3.8 Flash-Lite TTS (Cepat & Hemat)" },
  { id: "gemini-2.5-flash-preview-tts", label: "Gemini 2.5 Flash Preview TTS (Alternatif)" },
  { id: "gemini-2.5-pro-preview-tts", label: "Gemini 2.5 Pro Preview TTS (Alternatif Pro)" },
];

const DEFAULT_TTS_VOICES = [
  { name: "Charon", desc: "Pria · Informatif & tenang (cocok narator dokumenter / deadpan)" },
  { name: "Kore", desc: "Wanita · Tegas & jernih (cocok storytelling faktual)" },
  { name: "Puck", desc: "Pria · Lincah & upbeat (cocok Shorts 9:16 cepat)" },
  { name: "Orus", desc: "Pria · Mantap & berwibawa" },
  { name: "Aoede", desc: "Wanita · Santai & mengalir" },
  { name: "Fenrir", desc: "Pria · Ekspresif & dramatis" },
  { name: "Zephyr", desc: "Wanita · Cerah & segar" },
  { name: "Leda", desc: "Wanita · Muda & ramah" },
];

const state = {
  tab: "generator" as TabId,
  editorFile: "script" as "script" | "vo",
  notice: null as string | null,
  projects: [] as ProjectSummary[],
  activeProject: null as ActiveProject | null,
  liveAnalysis: null as AnalysisResult | null,
  draftForm: {
    mode: "generate",
    scriptStyle: "dokumenter",
    storyGenre: "Komedi & Slapstick",
    charactersText: "",
    topic: "",
    format: "9:16",
    targetSec: 90,
    language: "Indonesia",
    tone: "Gaya Kapal Vasa (megah → tegang → deadpan ironis)",
    folderBase: "",
    niche: "Sejarah & Kegagalan Teknik",
    customNiche: "",
    ideaCount: 5,
    draftText: "",
    voLocked: false,
  } as DraftForm,
  ttsConfig: {
    model: "gemini-3.8-flash-tts",
    customModel: "",
    voiceName: "Charon",
    mode: "precise_pauses",
    speedMode: "1.0",
    styleInstruction:
      "natural, lively Indonesian storyteller, clear articulation, steady calm volume, tight conversational flow, dry deadpan delivery on irony, no theatrical word-stretching",
    speakerVoices: {},
    speakerStyles: {},
  } as TtsConfig,
  apiKeyStatus: { hasApiKey: false, source: "none", maskedKey: "" } as ApiKeyStatus,
  apiKeyInput: "",
  ttsModels: DEFAULT_TTS_MODELS as Array<{ id: string; label: string }>,
  ttsVoices: DEFAULT_TTS_VOICES as Array<{ name: string; desc: string }>,
  ttsBusy: false,
  ttsBusyText: "",
  ttsError: null as string | null,
  sampleAudioUrl: null as string | null,
  sampleDurationSec: 0,
  sampleVoiceLabel: "",
  projectAudioUrl: null as string | null,
  projectAudioDir: null as string | null,
  audioLoading: false,
  defaultProjectsDir: "",
  defaultMusicDir: "",
  saveStatus: "Siap",
  canMessage: false,
  canAttachContext: false,
  canServerTools: false,
  canOpenLinks: false,
  standaloneWeb: false,
  localTheme: "dark" as "dark" | "light",
  catalogQuery: "",
  prompterFontSize: 18,
  prompterWps: 3.0,
  prompterPlaying: false,
  prompterElapsed: 0,
  customFolderInput: "",
  showLoadFolderBar: false,
};

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let formSaveTimer: ReturnType<typeof setTimeout> | null = null;
let prompterRaf: number | null = null;
let prompterLastTs = 0;

const app = new App({ name: "3D Stickman Naskah Studio", version: "3.0.0" }, {});

const IS_STANDALONE_WEB = (() => {
  try {
    return window.self === window.top && /^https?:$/i.test(window.location.protocol);
  } catch {
    return false;
  }
})();

async function callBackendTool(name: string, args: Record<string, unknown> = {}) {
  if (IS_STANDALONE_WEB) {
    const resp = await fetch("/api/tool", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, arguments: args }),
    });
    return (await resp.json()) as {
      isError?: boolean;
      content?: Array<{ text?: string }>;
      structuredContent?: Record<string, unknown>;
    };
  }
  return app.callServerTool({ name, arguments: args });
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function toast(msg: string) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout((toast as unknown as { t?: ReturnType<typeof setTimeout> }).t);
  (toast as unknown as { t?: ReturnType<typeof setTimeout> }).t = setTimeout(() => {
    el.classList.remove("show");
  }, 2600);
}

async function copyText(text: string, label = "Disalin ke clipboard") {
  try {
    await navigator.clipboard.writeText(text);
    toast(label);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    toast(label);
  }
}

function base64ToUint8Array(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function formatDurationLabel(sec: number): string {
  if (sec < 60) return `${Math.round(sec * 10) / 10} detik`;
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return s === 0 ? `${m} menit` : `${m}m ${s}d`;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function computePacingEstimate(sec: number, format: "9:16" | "16:9") {
  const wordsMin = Math.round(sec * 2.5);
  const wordsIdeal = Math.round(sec * 3.0);
  const wordsMax = Math.round(sec * 3.7);
  const frames = Math.round(sec * 30);
  const isLong = sec > 150;
  const chapters = !isLong ? 1 : sec <= 240 ? 3 : sec <= 390 ? 4 : sec <= 510 ? 5 : 6;
  const estShots = Math.max(12, Math.round(sec / 4.5));
  const formatWarn =
    format === "9:16" && sec > 180
      ? "Durasi > 3 menit dengan format 9:16 — pertimbangkan 16:9 bila untuk YouTube."
      : null;
  return { wordsMin, wordsIdeal, wordsMax, frames, isLong, chapters, estShots, formatWarn };
}

function effectiveTtsModel(): string {
  return state.ttsConfig.model === "__custom__"
    ? state.ttsConfig.customModel.trim() || "gemini-3.8-flash-tts"
    : state.ttsConfig.model;
}

function getEffectiveSpeakerVoice(speakerName: string): string {
  const key = speakerName.trim().toUpperCase();
  const explicit = state.ttsConfig.speakerVoices?.[key];
  if (explicit) return explicit;
  const fromAnalysis = state.liveAnalysis?.dialogue?.speakerVoiceMap?.[key];
  if (fromAnalysis) return fromAnalysis;
  if (key === "NARATOR" || key === "NARRATOR") return state.ttsConfig.voiceName || "Charon";
  return "Puck";
}

function getActiveSpeakerVoiceMap(): Record<string, string> {
  const map: Record<string, string> = { ...(state.ttsConfig.speakerVoices || {}) };
  const speakers = state.liveAnalysis?.dialogue?.speakers ?? [];
  for (const sp of speakers) {
    map[sp.name] = getEffectiveSpeakerVoice(sp.name);
  }
  return map;
}

function buildGeneratedPrompt(): string {
  const f = state.draftForm;
  const isStory = f.scriptStyle === "cerita_dialog";

  if (f.mode === "ide") {
    if (isStory) {
      return [
        `Gunakan skill ide-topik (v3.0 — Mode Cerita & Dialog) dari plugin 3d-stickman-naskah.`,
        `Carikan ${f.ideaCount} ide cerita orisinal / dramatisasi dengan **Narator + Dialog Antar-Tokoh** yang seru, kocak/dramatis, dan eksplosif secara visual di dunia 3D Stickman.`,
        `- Genre cerita: ${f.storyGenre || "Komedi & Slapstick"}`,
        `- Format target: ${f.format} (${f.format === "9:16" ? "Shorts/Reels/TikTok, ~60-90 detik" : "YouTube landscape, 3-10 menit"})`,
        `Untuk setiap ide, tampilkan: Judul & Premis, 2–3 Tokoh Utama (watak + siluet berbeda + saran suara Gemini TTS), Draf Hook + 2–3 baris contoh dialog seru, Momen "WAH" 3D & Panggung Outdoor, Klimaks Kombo fx*, dan Twist Penutup.`,
      ].join("\n");
    }
    const activeNiche =
      f.niche.startsWith("Kustom") && f.customNiche.trim() ? f.customNiche.trim() : f.niche;
    return [
      `Gunakan skill ide-topik (v3.0) dari plugin 3d-stickman-naskah.`,
      `Carikan ${f.ideaCount} ide cerita nyata yang eksplosif secara visual (outdoor megah, aksi kinetik 3D, karakter beragam) untuk video 3D Stickman.`,
      `- Niche/kategori: ${activeNiche}`,
      `- Format target: ${f.format} (${f.format === "9:16" ? "Shorts/Reels/TikTok, ~60-90 detik" : "YouTube landscape, 3-10 menit"})`,
      `Verifikasi setiap fakta lewat riset web (tanpa mengarang fakta lucu), lalu tampilkan Hook, Momen "WAH" 3D & Panggung Outdoor, Cast Beragam, Fakta Ironis Beat 5, Analogi Kinetik Beat 6, dan Twist Penutup untuk setiap ide.`,
    ].join("\n");
  }

  if (f.mode === "bedah") {
    const modeLabel = f.voLocked
      ? "Mode A — VO SUDAH DIREKAM (JANGAN mengubah satu kata pun dari teks VO/dialog, hanya upgrade ke storyboard Shot-by-Shot v3.0 Dual Style stylized3d/toon2d, skala outdoor, desain karakter anti-monoton cartoon.ts/core.ts, kombo fx* & KICKS, dan Kontrak Produksi 3d-stickman v3.0 di SCRIPT.md)"
      : "Mode B — Draft naskah boleh dipoles dan di-upgrade penuh ke standar v3.0 (Shot-by-Shot 18+ shot, Dual Style stylized3d + Kartun 2D Modern cartoon.ts 13 pose sit/drive/sleep + helm atau toon2d klasik, kombo fx* termasuk fxZzz & KICKS, mendukung 1 Narator maupun Cerita & Dialog multi-speaker `[NARATOR]:` / `[TOKOH]:`, dan Kontrak Produksi) ke SCRIPT.md & VO_SHEET.md";
    return [
      `Gunakan skill bedah-naskah (v3.0) dari plugin 3d-stickman-naskah.`,
      `- Mode: ${modeLabel}`,
      `- Format target: ${f.format}`,
      f.folderBase ? `- Folder proyek: ${f.folderBase}` : "",
      `Pastikan lolos analyze_script.ts dengan Skor Visual ≥ 75/100, lalu panggil tool open_studio dengan projectDir proyek tersebut agar hasilnya langsung muncul di 3D Stickman Studio.`,
      ``,
      `Berikut naskah/transkrip VO saya:`,
      `"""`,
      f.draftText.trim() || "(Tempel naskah atau transkrip VO Anda di sini)",
      `"""`,
    ]
      .filter(Boolean)
      .join("\n");
  }

  const est = computePacingEstimate(f.targetSec, f.format);
  const targetDirNote = f.folderBase.trim()
    ? `Simpan SCRIPT.md dan VO_SHEET.md di subfolder proyek di dalam "${f.folderBase.trim()}".`
    : `Simpan SCRIPT.md dan VO_SHEET.md di folder proyek baru yang rapi.`;

  if (isStory) {
    const storyTopic = f.topic.trim() || STORY_PRESETS[0];
    const isHistoricalDrama = /kisah\s+nyata/i.test(f.storyGenre || "");
    return [
      `Gunakan skill generate-naskah (Mode Cerita & Dialog — Narator + Multi-Tokoh) dari plugin 3d-stickman-naskah.`,
      `Buatkan naskah cerita kartun 3D Stickman lengkap (SCRIPT.md Shot-by-Shot + VO_SHEET.md Multi-Speaker) untuk premis: "${storyTopic}".`,
      `- Jenis Naskah: Cerita & Dialog (Narator + Dialog Antar-Tokoh)`,
      `- Genre: ${f.storyGenre || "Komedi & Slapstick"}`,
      f.charactersText.trim() ? `- Daftar tokoh yang diinginkan: ${f.charactersText.trim()}` : `- Tokoh: rancang 2–4 karakter unik berkontras watak & siluet (+ Narator)`,
      `- Format: ${f.format}`,
      `- Target durasi: ${Math.round(f.targetSec)} detik (~${est.wordsIdeal} kata, minimal ${est.estShots} shot bernomor, ${est.chapters > 1 ? `${est.chapters} babak untuk bab1..bab${est.chapters}.ts` : "5 Adegan alur cerita: Pembuka/Hook → Perkenalan → Konflik/Eskalasi → Klimaks → Resolusi/Twist"})`,
      `- Bahasa VO & Dialog: ${f.language}`,
      `- Gaya & nuansa: ${f.tone}`,
      `- Format Dialog Wajib: tulis metadata \`- **Jenis Naskah:** \`Cerita & Dialog\`\`, sertakan Tabel Pengisi Suara (Pembicara + Peran + Suara Gemini TTS berbeda seperti Charon, Puck, Kore, Fenrir, Aoede), dan tulis setiap baris lisan dalam blockquote dengan tag pembicara \`> **[NARATOR]:** ...\` serta \`> **[NAMA_TOKOH]:** (emosi opsional) ...\` agar langsung bisa di-generate Multi-Speaker Gemini TTS beserta \`voice/dialogue_timeline.json\`.`,
      `- Standar Visual v3.0: cantumkan Gaya Visual (\`stylized3d\` default v3.0 dengan Kartun 2D Modern \`cartoonPerson()\` — 11 \`hairStyle\` termasuk \`helmet\`, 13 \`pose\` termasuk \`sprint\` 2-Bone IK, \`sit\`, \`drive\`, \`sleep\` + \`barefoot\`, lip-sync \`visemeAt()\` — atau \`toon2d\` klasik), kombinasi set outdoor megah + 3-lapis depth, reaction shot bolak-balik saat tokoh berdialog, kombo 5+ efek \`fx*\` (termasuk \`fxZzz\`), 4+ \`KICKS\`, \`FLASH_AT\`, \`HENING 1.2s\`, serta bagian "## 5. Kontrak Produksi untuk 3d-stickman".`,
      isHistoricalDrama
        ? `- Karena bergenre Kisah Nyata Berdialog, verifikasi fakta historisnya lewat riset web dan cantumkan di Tabel Fakta.`
        : `- Cerita fiksi/orisinal: tidak perlu memaksakan Tabel Fakta sejarah, fokus pada alur cerita, dialog tajam/natural, dan aksi visual heboh.`,
      `- ${targetDirNote}`,
      `Validasi dengan analyze_script.ts hingga PASS + Skor Visual ≥ 75/100, lalu panggil tool open_studio dengan projectDir proyek tersebut.`,
    ].join("\n");
  }

  const topicText = f.topic.trim() || "Kegagalan Jembatan Tacoma Narrows 1940";
  return [
    `Gunakan skill generate-naskah (v3.0 Dual Style — Dokumenter 1 Narator) dari plugin 3d-stickman-naskah.`,
    `Buatkan naskah 3D Stickman lengkap (SCRIPT.md Shot-by-Shot Director's Blueprint + VO_SHEET.md) untuk topik: "${topicText}".`,
    `- Format: ${f.format}`,
    `- Target durasi: ${Math.round(f.targetSec)} detik (~${est.wordsIdeal} kata, minimal ${est.estShots} shot bernomor, ${est.chapters > 1 ? `${est.chapters} babak untuk bab1..bab${est.chapters}.ts` : "1 babak penuh 8 beat"})`,
    `- Bahasa VO: ${f.language}`,
    `- Gaya & nuansa: ${f.tone}`,
    `- Standar Visual v3.0: cantumkan Gaya Visual (\`stylized3d\` default v3.0 dengan Kartun 2D Modern \`cartoon.ts\` 11 rambut/helm & 13 pose termasuk \`sprint\`/\`sit\`/\`drive\`/\`sleep\`, atau \`toon2d\` klasik), kombinasi set outdoor megah + 3-lapis depth (FOREGROUND + Hero kinetik + terrain/air Fresnel/foliage/kerumunan \`diverseFolk\`), kombo 5+ efek \`fx*\` & 4+ \`KICKS\`, 5 preset cahaya (\`day\`/\`golden\`/\`overcast\`/\`night\`/\`space\`), serta bagian "## 5. Kontrak Produksi untuk 3d-stickman".`,
    `- ${targetDirNote}`,
    `Pastikan semua fakta & lelucon Beat 5 diverifikasi lewat riset web, validasi dengan analyze_script.ts hingga PASS + Skor Visual ≥ 75/100, lalu panggil tool open_studio dengan projectDir proyek tersebut.`,
  ].join("\n");
}

function applyPayload(data: Record<string, unknown> | undefined) {
  if (!data) return;
  if (Array.isArray(data.projects)) state.projects = data.projects as ProjectSummary[];
  if ("activeProject" in data) {
    const nextProj = (data.activeProject as ActiveProject | null) ?? null;
    if (nextProj?.dir !== state.projectAudioDir) {
      if (state.projectAudioUrl) {
        URL.revokeObjectURL(state.projectAudioUrl);
        state.projectAudioUrl = null;
        state.projectAudioDir = null;
      }
    }
    state.activeProject = nextProj;
    state.liveAnalysis = state.activeProject?.analysis ?? null;
  }
  if (data.draftForm && typeof data.draftForm === "object") {
    state.draftForm = { ...state.draftForm, ...(data.draftForm as Partial<DraftForm>) };
  }
  if (data.ttsConfig && typeof data.ttsConfig === "object") {
    const incoming = data.ttsConfig as Partial<TtsConfig>;
    state.ttsConfig = {
      ...state.ttsConfig,
      ...incoming,
      speakerVoices: {
        ...(state.ttsConfig.speakerVoices || {}),
        ...(incoming.speakerVoices || {}),
      },
      speakerStyles: {
        ...(state.ttsConfig.speakerStyles || {}),
        ...(incoming.speakerStyles || {}),
      },
    };
  }
  if (data.apiKeyStatus && typeof data.apiKeyStatus === "object") {
    state.apiKeyStatus = data.apiKeyStatus as ApiKeyStatus;
  }
  if (Array.isArray(data.ttsModels) && data.ttsModels.length > 0) {
    state.ttsModels = data.ttsModels as Array<{ id: string; label: string }>;
  }
  if (Array.isArray(data.ttsVoices) && data.ttsVoices.length > 0) {
    state.ttsVoices = data.ttsVoices as Array<{ name: string; desc: string }>;
  }
  if (typeof data.defaultProjectsDir === "string") state.defaultProjectsDir = data.defaultProjectsDir;
  if (typeof data.defaultMusicDir === "string") state.defaultMusicDir = data.defaultMusicDir;
  if (typeof data.notice === "string" || data.notice === null) state.notice = data.notice as string | null;
  if (
    data.initialTab === "generator" ||
    data.initialTab === "editor" ||
    data.initialTab === "teleprompter" ||
    data.initialTab === "catalog"
  ) {
    state.tab = data.initialTab;
  }
  if (!state.draftForm.folderBase && state.defaultMusicDir) {
    state.draftForm.folderBase = state.defaultMusicDir;
  }
  render();
}

function scheduleFormSave() {
  if (!state.canServerTools) return;
  if (formSaveTimer) clearTimeout(formSaveTimer);
  formSaveTimer = setTimeout(async () => {
    try {
      await callBackendTool("app_save_draft_form", { draftForm: state.draftForm, ttsConfig: state.ttsConfig });
    } catch {
      // ignore transient errors
    }
  }, 450);
}

async function refreshProjects() {
  if (!state.canServerTools) return;
  try {
    const res = await callBackendTool("app_list_projects", {});
    applyPayload(res.structuredContent as Record<string, unknown>);
    toast("Daftar proyek diperbarui");
  } catch (err) {
    toast(`Gagal memuat daftar: ${String(err)}`);
  }
}

async function loadProject(projectDir: string) {
  if (!state.canServerTools || !projectDir) return;
  try {
    const res = await callBackendTool("app_load_project", { projectDir });
    applyPayload(res.structuredContent as Record<string, unknown>);
    state.saveStatus = "Tersimpan";
    render();
  } catch (err) {
    toast(`Gagal membuka proyek: ${String(err)}`);
  }
}

async function saveActiveProject(syncVoFromScript = false) {
  if (!state.canServerTools || !state.activeProject) return;
  state.saveStatus = "Menyimpan...";
  updateSaveBadge();
  try {
    const res = await callBackendTool("app_save_files", {
      projectDir: state.activeProject.dir,
      scriptContent: state.activeProject.scriptContent,
      voContent: state.activeProject.voContent,
      syncVoFromScript,
    });
    const sc = res.structuredContent as Record<string, unknown>;
    if (sc?.activeProject) {
      state.activeProject = sc.activeProject as ActiveProject;
      state.liveAnalysis = state.activeProject.analysis;
    }
    if (Array.isArray(sc?.projects)) state.projects = sc.projects as ProjectSummary[];
    state.saveStatus = "Tersimpan";
    if (syncVoFromScript) {
      toast("SCRIPT.md disimpan & VO_SHEET.md disinkronkan");
      render();
    } else {
      updateSaveBadge();
      renderQaPanelOnly();
    }
  } catch (err) {
    state.saveStatus = "Gagal simpan";
    updateSaveBadge();
    toast(`Gagal menyimpan: ${String(err)}`);
  }
}

function scheduleAutoSave() {
  state.saveStatus = "Belum disimpan...";
  updateSaveBadge();
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    void saveActiveProject(false);
  }, 650);
}

function updatePromptPreviewOnly() {
  const el = document.getElementById("prompt-preview-box");
  if (el) el.textContent = buildGeneratedPrompt();
}

function updateSaveBadge() {
  const el = document.getElementById("save-status-badge");
  if (el) el.textContent = state.saveStatus;
}

async function saveApiKey(value: string) {
  if (!state.canServerTools) return;
  try {
    const res = await callBackendTool("app_save_api_key", { apiKey: value });
    const sc = res.structuredContent as { apiKeyStatus?: ApiKeyStatus } | undefined;
    if (sc?.apiKeyStatus) state.apiKeyStatus = sc.apiKeyStatus;
    state.apiKeyInput = "";
    state.ttsError = null;
    toast(value.trim() ? "Gemini API Key tersimpan lokal!" : "API Key lokal dihapus");
    render();
  } catch (err) {
    toast(`Gagal menyimpan API key: ${String(err)}`);
  }
}

async function loadProjectWavBlob(projectDir: string) {
  if (!state.canServerTools) return;
  if (IS_STANDALONE_WEB) {
    if (state.projectAudioUrl && state.projectAudioUrl.startsWith("blob:")) {
      URL.revokeObjectURL(state.projectAudioUrl);
    }
    state.projectAudioUrl = `/api/voice?dir=${encodeURIComponent(projectDir)}&t=${Date.now()}`;
    state.projectAudioDir = projectDir;
    toast("Audio voice/voice.wav siap diputar!");
    render();
    return;
  }
  state.audioLoading = true;
  render();
  try {
    const chunks: Uint8Array[] = [];
    let offset = 0;
    const chunkLen = 393216; // ~384 KB binary -> ~512 KB base64 (safely under 1 MiB)
    while (true) {
      const res = await callBackendTool("app_read_audio_chunk", { projectDir, offset, length: chunkLen });
      if (res.isError) {
        const msg = (res.content as Array<{ text?: string }>)?.[0]?.text || "Gagal memuat audio";
        throw new Error(msg);
      }
      const sc = res.structuredContent as {
        chunkBase64: string;
        nextOffset: number;
        done: boolean;
      };
      if (sc.chunkBase64) chunks.push(base64ToUint8Array(sc.chunkBase64));
      offset = sc.nextOffset;
      if (sc.done) break;
    }
    if (state.projectAudioUrl && state.projectAudioUrl.startsWith("blob:")) URL.revokeObjectURL(state.projectAudioUrl);
    const blob = new Blob(chunks, { type: "audio/wav" });
    state.projectAudioUrl = URL.createObjectURL(blob);
    state.projectAudioDir = projectDir;
    toast("Audio voice/voice.wav siap diputar!");
  } catch (err) {
    toast(`Gagal memuat audio: ${String(err)}`);
  } finally {
    state.audioLoading = false;
    render();
  }
}

async function testTtsVoice(voiceOverride?: string, speakerLabel?: string, styleOverride?: string) {
  if (!state.canServerTools || state.ttsBusy) return;
  const targetVoice = voiceOverride || state.ttsConfig.voiceName;
  const targetStyle = styleOverride?.trim() || state.ttsConfig.styleInstruction;
  const label = speakerLabel ? `${speakerLabel} (${targetVoice})` : targetVoice;
  const sampleText = speakerLabel && speakerLabel !== "NARATOR"
    ? `Halo! Aku ${speakerLabel}. Tenang saja, rencanaku kali ini pasti berhasil seratus persen!`
    : undefined;
  state.ttsBusy = true;
  state.ttsBusyText = `Menguji suara ${label} (${effectiveTtsModel()})...`;
  state.ttsError = null;
  render();
  try {
    const res = await callBackendTool("app_test_tts_voice", {
      model: effectiveTtsModel(),
      voiceName: targetVoice,
      sampleText,
      styleInstruction: targetStyle,
    });
    if (res.isError) {
      const msg = (res.content as Array<{ text?: string }>)?.[0]?.text || "Gagal tes suara Gemini TTS";
      throw new Error(msg);
    }
    const sc = res.structuredContent as { wavBase64: string; durationSec: number; model?: string; fallbackFrom?: string };
    if (state.sampleAudioUrl) URL.revokeObjectURL(state.sampleAudioUrl);
    const blob = new Blob([base64ToUint8Array(sc.wavBase64)], { type: "audio/wav" });
    state.sampleAudioUrl = URL.createObjectURL(blob);
    state.sampleDurationSec = sc.durationSec;
    state.sampleVoiceLabel = label;
    toast(
      sc.fallbackFrom
        ? `Sampel siap (${sc.durationSec} dtk · fallback ke ${sc.model})`
        : `Sampel ${label} siap (${sc.durationSec} dtk)!`
    );
  } catch (err) {
    state.ttsError = err instanceof Error ? err.message : String(err);
    toast("Tes suara gagal — lihat pesan error di panel");
  } finally {
    state.ttsBusy = false;
    state.ttsBusyText = "";
    render();
  }
}

async function generateFullVo() {
  if (!state.canServerTools || state.ttsBusy || !state.activeProject) return;
  const isMulti = Boolean(state.liveAnalysis?.dialogue?.isMultiSpeaker);
  const speakerVoices = getActiveSpeakerVoiceMap();
  const speakerCount = state.liveAnalysis?.dialogue?.speakers?.length ?? 0;
  state.ttsBusy = true;
  state.ttsBusyText = isMulti
    ? `Menghasilkan voice/voice.wav Multi-Speaker (${speakerCount} pembicara) dengan ${effectiveTtsModel()}...`
    : `Menghasilkan voice/voice.wav dengan ${effectiveTtsModel()} (${state.ttsConfig.voiceName})...`;
  state.ttsError = null;
  render();
  try {
    const res = await callBackendTool("app_generate_vo", {
      projectDir: state.activeProject.dir,
      model: effectiveTtsModel(),
      voiceName: state.ttsConfig.voiceName,
      mode: state.ttsConfig.mode,
      speedMode: state.ttsConfig.speedMode || "1.0",
      styleInstruction: state.ttsConfig.styleInstruction,
      speakerVoices,
      speakerStyles: state.ttsConfig.speakerStyles || {},
    });
    if (res.isError) {
      const msg = (res.content as Array<{ text?: string }>)?.[0]?.text || "Gagal generate VO Gemini TTS";
      throw new Error(msg);
    }
    const sc = res.structuredContent as {
      result?: {
        durationSec: number;
        frames30fps: number;
        segmentsCount: number;
        model?: string;
        fallbackFrom?: string;
        isMultiSpeaker?: boolean;
        speakersUsed?: Array<{ speaker: string; voiceName: string; lines: number }>;
      };
      activeProject?: ActiveProject;
      projects?: ProjectSummary[];
    };
    if (sc.activeProject) {
      state.activeProject = sc.activeProject;
      state.liveAnalysis = sc.activeProject.analysis;
    }
    if (sc.projects) state.projects = sc.projects;
    const dur = sc.result?.durationSec ?? 0;
    const fb = sc.result?.fallbackFrom ? ` (fallback ke ${sc.result.model})` : "";
    const multiTxt = sc.result?.isMultiSpeaker
      ? ` · ${sc.result.speakersUsed?.length ?? speakerCount} pembicara + timeline`
      : "";
    toast(`VO AI selesai (${dur} detik${multiTxt}${fb}) → voice/voice.wav!`);
    state.ttsBusy = false;
    state.ttsBusyText = "";
    render();
    if (state.activeProject) {
      await loadProjectWavBlob(state.activeProject.dir);
    }
  } catch (err) {
    state.ttsError = err instanceof Error ? err.message : String(err);
    state.ttsBusy = false;
    state.ttsBusyText = "";
    render();
  }
}

async function sendPromptToChat(text: string, label = "Perintah dikirim ke chat Antigravity!") {
  if (!state.canMessage) {
    await copyText(text, "Prompt disalin! Tempel ke chat Antigravity / OpenCode.");
    return;
  }
  try {
    await app.sendMessage({
      role: "user",
      content: [{ type: "text", text }],
    });
    toast(label);
  } catch {
    await copyText(text, "Tidak bisa kirim langsung — prompt disalin ke clipboard");
  }
}

async function attachActiveScriptToContext() {
  if (!state.canAttachContext || !state.activeProject) return;
  try {
    await app.updateModelContext({
      content: [
        {
          type: "text",
          text: `Proyek 3D Stickman aktif: ${state.activeProject.dir}\n\n=== SCRIPT.md ===\n${state.activeProject.scriptContent}`,
          _meta: {
            "com.google.antigravity/ui": {
              label: `SCRIPT.md (${state.activeProject.slug})`,
            },
          },
        } as unknown as { type: "text"; text: string },
      ],
    });
    toast("SCRIPT.md dilampirkan ke pesan chat berikutnya!");
  } catch (err) {
    toast(`Gagal melampirkan konteks: ${String(err)}`);
  }
}

async function openFileInSidePane(uri: string | null) {
  if (!uri) {
    toast("File belum tersedia di disk");
    return;
  }
  if (IS_STANDALONE_WEB) {
    await copyText(uri.replace(/^file:\/\/\//, ""), "Path file disalin ke clipboard");
    return;
  }
  try {
    const res = await app.request(
      {
        method: "com.google.antigravity/toggle-aux-pane",
        params: { tabType: "fileView", uri },
      },
      z.object({ isError: z.boolean().optional() }).passthrough()
    );
    if (res?.isError) {
      await copyText(uri.replace(/^file:\/\/\//, ""), "Side pane tidak tersedia — path file disalin");
    } else {
      toast("File dibuka di side pane");
    }
  } catch {
    await copyText(uri.replace(/^file:\/\/\//, ""), "Path file disalin");
  }
}

// ---------------- Render helpers ----------------

function renderQaDashboardHtml(qa: AnalysisResult | null): string {
  if (!qa) {
    return `<div class="card"><div class="muted">Belum ada naskah aktif. Pilih proyek di atas atau buat kerangka baru dari tab <b>Buat Naskah</b>.</div></div>`;
  }

  const badgeClass = qa.status === "PASS" ? "ok" : qa.status === "PASS_WITH_WARNINGS" ? "warn" : "err";
  const statusLabel =
    qa.status === "PASS" ? "PASS — Siap Generate VO" : qa.status === "PASS_WITH_WARNINGS" ? "PASS (Ada Catatan)" : "FAIL — Perlu Perbaikan";
  const pct = Math.min(100, Math.round((qa.frames30fps.ideal / qa.frames30fps.limit) * 100));
  const pctClass = pct > 100 ? "err" : pct > 85 ? "warn" : "";
  const maxBeatWords = Math.max(1, ...qa.beats.map((b) => b.words));

  const hasVoice = Boolean(state.activeProject?.voiceInfo?.exists);
  const voiceLockNote = hasVoice
    ? `\nCATATAN PENTING: File voice/voice.wav sudah ada di proyek ini. Pertahankan teks VO kata per kata (Mode A / jangan ubah isi VO kecuali diminta), dan fokuskan upgrade pada arahan visual Shot-by-Shot, skala outdoor 3D, desain karakter anti-monoton, kombo fx*, KICKS, serta Kontrak Produksi 3d-stickman.`
    : "";

  const fixPrompt = `Perbaiki masalah QA dan tingkatkan intensitas visual & variasi karakter (v3.0 Dual Style) pada SCRIPT.md di folder "${state.activeProject?.dir ?? ""}" sesuai aturan 3d-stickman-naskah:\n${[
    ...qa.errors.map((e) => `- ERROR: ${e}`),
    ...qa.warnings.map((w) => `- WARNING: ${w}`),
  ].join("\n")}\nPastikan SCRIPT.md berbentuk storyboard Shot-by-Shot (≥ ${qa.spectacle?.recommendedMinShots ?? 18} shot), punya panggung outdoor megah, desain karakter ANTI-MONOTON (cartoonPerson/hairStyle/topStyle/pose sit/drive/sleep/sprint atau core.ts HatKind/Outfit.style + kerumunan diverseFolk), kombo efek fx* (37 fx* termasuk fxZzz), KICKS beruntun, dan "## 5. Kontrak Produksi untuk 3d-stickman".${voiceLockNote}\nValidasi ulang dengan analyze_script.ts hingga Skor Visual ≥ 80/100 lalu panggil open_studio.`;

  const sp = qa.spectacle;
  const spBadge = sp ? (sp.grade === "SINEMATIK" ? "ok" : sp.grade === "CUKUP" ? "warn" : "err") : "info";
  const spFill = sp ? (sp.score >= 80 ? "" : sp.score >= 55 ? "warn" : "err") : "";
  const isSpectacleUpgrade = Boolean(sp && sp.score < 80);
  const needsUpgradeOrFix = qa.errors.length > 0 || qa.warnings.length > 0 || isSpectacleUpgrade;
  const aiFixBtnLabel = state.canMessage
    ? isSpectacleUpgrade
      ? "⚡ Upgrade Visual & QA di Chat"
      : "Minta AI Perbaiki QA"
    : isSpectacleUpgrade
    ? "⚡ Salin Prompt Upgrade Visual & QA"
    : "📋 Salin Prompt Perbaikan QA";

  const isStoryStyle = qa.scriptStyle === "cerita_dialog";
  const dlg = qa.dialogue;

  return `
    <div class="card">
      <div class="card-header">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="badge ${badgeClass}">${statusLabel}</span>
          <span class="badge info">${esc(qa.format)}</span>
          <span class="badge ${isStoryStyle ? "ok" : "info"}">${isStoryStyle ? `🎭 Cerita & Dialog${dlg && dlg.speakers.length > 0 ? ` (${dlg.speakers.length} suara)` : ""}` : "🎙 Dokumenter (1 Narator)"}</span>
          <span class="muted">${qa.babakCount > 1 ? `${qa.babakCount} Babak` : "1 Babak"}</span>
        </div>
        <div class="actions">
          ${
            needsUpgradeOrFix
              ? `<button class="btn btn-sm" id="btn-ai-fix" style="${isSpectacleUpgrade ? "border-color:var(--accent);color:var(--accent);" : ""}" title="${state.canMessage ? "Kirim perintah upgrade langsung ke chat aktif" : "Salin prompt upgrade untuk ditempel di chat Antigravity atau OpenCode"}">${aiFixBtnLabel}</button>`
              : ""
          }
          <button class="btn btn-primary btn-sm" id="btn-go-tts">Generate VO (Gemini TTS) →</button>
          ${
            state.canAttachContext
              ? `<button class="btn btn-sm" id="btn-attach-ctx">Lampirkan ke Chat</button>`
              : ""
          }
        </div>
      </div>

      <div class="grid-4">
        <div class="kpi-box">
          <div class="kpi-label">Kata VO / Dialog</div>
          <div class="kpi-value">${qa.totalWords} <span class="muted">kata</span></div>
          <div class="kpi-sub">Jeda ${qa.totalPausesSec}s · ${qa.totalCueWords} kata pemicu</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Durasi Ideal (3.0 wps)</div>
          <div class="kpi-value">${formatDurationLabel(qa.durationSec.ideal_3_0_wps)}</div>
          <div class="kpi-sub">${qa.durationSec.fast_3_7_wps}s – ${qa.durationSec.slow_2_5_wps}s</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Frame 30 FPS (Maks 18k)</div>
          <div class="kpi-value">${qa.frames30fps.ideal.toLocaleString("id-ID")} <span class="muted">f</span></div>
          <div class="progress-track"><div class="progress-fill ${pctClass}" style="width:${Math.max(3, pct)}%"></div></div>
        </div>
        ${
          isStoryStyle && !qa.facts.present
            ? `<div class="kpi-box">
                <div class="kpi-label">Pembicara & Dialog</div>
                <div class="kpi-value">${dlg?.speakers.length ?? 0} <span class="muted">suara</span></div>
                <div class="kpi-sub">${dlg?.narratorLines ?? 0} narasi · ${dlg?.characterLines ?? 0} dialog tokoh</div>
              </div>`
            : `<div class="kpi-box">
                <div class="kpi-label">Fakta & Sumber</div>
                <div class="kpi-value">${qa.facts.verified}/${qa.facts.total}</div>
                <div class="kpi-sub">${qa.facts.hasBeat5Fact ? "Sumber Beat 5 ada" : "Cek sumber Beat 5"}</div>
              </div>`
        }
      </div>

      ${
        dlg && dlg.speakers.length > 0
          ? `<div style="margin-top:9px;">
              <div class="kpi-label" style="margin-bottom:5px;">Cast Pembicara Terdeteksi (Multi-Speaker)</div>
              <div class="chips">
                ${dlg.speakers
                  .map(
                    (s, i) =>
                      `<span class="speaker-tag ${s.isNarrator ? "narrator" : `char-${(i % 3) + 1}`}">${esc(s.name)} · ${s.lines} baris (${s.words}k) → ${esc(getEffectiveSpeakerVoice(s.name))}</span>`
                  )
                  .join("")}
              </div>
            </div>`
          : ""
      }

      <div style="margin-top:11px;">
        <div class="kpi-label" style="margin-bottom:6px;">${qa.beatChecklist.length === 5 ? "Checklist Alur Cerita (5 Adegan)" : "Checklist Formula 8-Beat"}</div>
        <div class="beat-grid">
          ${qa.beatChecklist
            .map(
              (b) => `
              <div class="beat-pill ${b.present ? "present" : "missing"}">
                <div class="beat-pill-top">
                  <span>${b.num}. ${esc(b.shortName)}</span>
                  <span>${b.present ? "✓" : "✕"}</span>
                </div>
                <div class="beat-pill-meta">${b.present ? `${b.words} kata · ~${b.estSecIdeal}s` : "Belum ada"}</div>
              </div>`
            )
            .join("")}
        </div>
      </div>

      ${
        sp && qa.mode === "SCRIPT"
          ? `<div class="tts-status-box" style="margin-top:11px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <div>
                  <span class="kpi-label" style="display:inline;margin-right:6px;">Skor Intensitas Visual & Karakter (Spectacle QA)</span>
                  <span class="badge ${spBadge}">${sp.score}/100 · ${sp.grade}</span>
                </div>
                <span class="muted">Shot: <b>${sp.shotCount}</b>/${sp.recommendedMinShots} · KICKS: <b>${sp.kicksCount}</b> · Efek fx*: <b>${sp.uniqueFx.length}</b> · Karakter: <b>${sp.characterVarietyCues.length}/6</b></span>
              </div>
              <div class="progress-track"><div class="progress-fill ${spFill}" style="width:${Math.max(4, sp.score)}%"></div></div>
              <div class="chips" style="margin-top:7px;">
                <span class="badge ${sp.hasOutdoorScale ? "ok" : "warn"}">${sp.hasOutdoorScale ? "✓" : "!"} Skala Outdoor 3D</span>
                <span class="badge ${sp.hasCrowd ? "ok" : "warn"}">${sp.hasCrowd ? "✓" : "!"} Kerumunan Ramai</span>
                <span class="badge ${sp.characterVarietyCues.length >= 3 ? "ok" : "warn"}">${sp.characterVarietyCues.length >= 3 ? "✓" : "!"} Karakter Anti-Monoton (${sp.characterVarietyCues.length}/6)</span>
                <span class="badge ${sp.hasProductionContract ? "ok" : "warn"}">${sp.hasProductionContract ? "✓" : "!"} Kontrak Produksi 3d-stickman</span>
              </div>
            </div>`
          : ""
      }

      <div class="chips" style="margin-top:10px;">
        <span class="badge ${qa.checks.hasFlashAt ? "ok" : "warn"}">${qa.checks.hasFlashAt ? "✓" : "!"} FLASH_AT</span>
        <span class="badge ${qa.checks.hasHening ? "ok" : "warn"}">${qa.checks.hasHening ? "✓" : "!"} HENING Punchline</span>
        <span class="badge ${qa.checks.noScreenText ? "ok" : "err"}">${qa.checks.noScreenText ? "✓" : "✕"} Bebas Teks Layar</span>
        <span class="badge ${qa.checks.under10Min ? "ok" : "err"}">${qa.checks.under10Min ? "✓" : "✕"} ≤ 10 Menit</span>
        <span class="badge ${qa.checks.hasGoldenLight ? "ok" : "info"}">${qa.checks.hasGoldenLight ? "✓" : "•"} Variasi Golden Light</span>
      </div>

      ${
        qa.beats.length > 0
          ? `<div class="beat-bars">
              ${qa.beats
                .map((b) => {
                  const w = Math.max(4, Math.round((b.words / maxBeatWords) * 100));
                  return `<div class="beat-bar-row">
                    <div class="beat-bar-label" title="${esc(b.heading)}">${esc(b.heading)}</div>
                    <div class="beat-bar-track"><div class="beat-bar-fill" style="width:${w}%"></div></div>
                    <div class="beat-bar-val">${b.words}k · ${b.estSecIdeal}s</div>
                  </div>`;
                })
                .join("")}
            </div>`
          : ""
      }

      ${
        qa.errors.length > 0 || qa.warnings.length > 0
          ? `<ul class="issue-list">
              ${qa.errors.map((e) => `<li class="issue-item err"><b>ERROR:</b> ${esc(e)}</li>`).join("")}
              ${qa.warnings.map((w) => `<li class="issue-item warn"><b>WARNING:</b> ${esc(w)}</li>`).join("")}
            </ul>`
          : ""
      }
      <input type="hidden" id="hidden-fix-prompt" value="${esc(fixPrompt)}" />
    </div>
  `;
}

function renderQaPanelOnly() {
  const container = document.getElementById("qa-panel-host");
  if (!container) return;
  container.innerHTML = renderQaDashboardHtml(state.liveAnalysis);
  wireQaButtons();
  const dot = document.getElementById("editor-tab-dot");
  if (dot && state.liveAnalysis) {
    dot.className = `dot ${state.liveAnalysis.status === "PASS" ? "ok" : state.liveAnalysis.status === "PASS_WITH_WARNINGS" ? "warn" : "err"}`;
  }
}

function wireQaButtons() {
  document.getElementById("btn-go-tts")?.addEventListener("click", () => {
    state.tab = "teleprompter";
    render();
  });
  document.getElementById("btn-ai-fix")?.addEventListener("click", () => {
    const promptEl = document.getElementById("hidden-fix-prompt") as HTMLInputElement | null;
    if (promptEl?.value) void sendPromptToChat(promptEl.value, "Permintaan perbaikan QA dikirim ke chat!");
  });
  document.getElementById("btn-attach-ctx")?.addEventListener("click", () => {
    void attachActiveScriptToContext();
  });
}

function renderGeneratorTab(): string {
  const f = state.draftForm;
  const est = computePacingEstimate(f.targetSec, f.format);
  const promptPreview = buildGeneratedPrompt();
  const isStory = f.scriptStyle === "cerita_dialog";
  const activePresets = isStory ? STORY_PRESETS : TOPIC_PRESETS;

  return `
    <div class="mode-grid">
      <button class="mode-card ${f.mode === "generate" ? "active" : ""}" data-mode="generate">
        <div class="mode-card-title">1. Buat Naskah Baru</div>
        <div class="mode-card-desc">Dokumenter 1 Narator atau Cerita & Dialog Multi-Tokoh</div>
      </button>
      <button class="mode-card ${f.mode === "ide" ? "active" : ""}" data-mode="ide">
        <div class="mode-card-title">2. Cari Ide Topik</div>
        <div class="mode-card-desc">Pitch 3–5 kisah nyata atau cerita fiksi berdialog</div>
      </button>
      <button class="mode-card ${f.mode === "bedah" ? "active" : ""}" data-mode="bedah">
        <div class="mode-card-title">3. Bedah / Tandai VO</div>
        <div class="mode-card-desc">Audit draft, dialog, atau tandai beat transkrip VO jadi</div>
      </button>
    </div>

    <div class="card">
      ${
        f.mode === "generate"
          ? `
          <div class="field">
            <label>Jenis Naskah <span class="muted">Pilih gaya penceritaan & suara</span></label>
            <div class="format-grid">
              <button class="format-btn ${!isStory ? "active" : ""}" data-style="dokumenter">
                <div style="font-size:18px;line-height:1;">🎙</div>
                <div>
                  <div style="font-weight:700;font-size:12px;">Dokumenter (1 Narator)</div>
                  <div class="muted" style="font-size:10.5px;">Fakta nyata bersumber · 8-Beat ala Kapal Vasa</div>
                </div>
              </button>
              <button class="format-btn ${isStory ? "active" : ""}" data-style="cerita_dialog">
                <div style="font-size:18px;line-height:1;">🎭</div>
                <div>
                  <div style="font-weight:700;font-size:12px;">Cerita & Dialog (Narator + Tokoh)</div>
                  <div class="muted" style="font-size:10.5px;">Narator + percakapan tokoh · Multi-Speaker TTS</div>
                </div>
              </button>
            </div>
          </div>

          <div class="field">
            <label>${isStory ? "Premis / Ide Cerita" : "Topik / Kejadian Nyata"} <span class="muted">${isStory ? "Fiksi, komedi, petualangan, atau dramatisasi" : "Riset fakta otomatis"}</span></label>
            <input class="input" id="f-topic" placeholder="${isStory ? "Contoh: Roket bambu buatan Budi salah meluncur ke warung Pak RT..." : "Contoh: Kegagalan Jembatan Tacoma Narrows 1940..."}" value="${esc(f.topic)}" />
            <div class="chips" style="margin-top:7px;">
              ${activePresets.map((p) => `<button class="chip" data-preset="${esc(p)}">${esc(p)}</button>`).join("")}
            </div>
          </div>

          ${
            isStory
              ? `
              <div class="grid-2">
                <div class="field">
                  <label>Genre Cerita</label>
                  <select class="select" id="f-story-genre">
                    ${STORY_GENRE_OPTIONS.map((g) => `<option value="${esc(g)}" ${(f.storyGenre || STORY_GENRE_OPTIONS[0]) === g ? "selected" : ""}>${esc(g)}</option>`).join("")}
                  </select>
                </div>
                <div class="field">
                  <label>Daftar Tokoh & Watak <span class="muted">Opsional · pisahkan koma</span></label>
                  <input class="input" id="f-characters" placeholder="Contoh: Budi (nekat), Siti (pintar), Pak RT (galak)" value="${esc(f.charactersText || "")}" />
                </div>
              </div>
              `
              : ""
          }

          <div class="grid-2">
            <div class="field">
              <label>Format Video</label>
              <div class="format-grid">
                <button class="format-btn ${f.format === "9:16" ? "active" : ""}" data-fmt="9:16">
                  <div class="ratio-box r916"></div>
                  <div>
                    <div style="font-weight:700;font-size:12px;">9:16 Vertikal</div>
                    <div class="muted" style="font-size:10.5px;">Default · Shorts/Reels</div>
                  </div>
                </button>
                <button class="format-btn ${f.format === "16:9" ? "active" : ""}" data-fmt="16:9">
                  <div class="ratio-box r169"></div>
                  <div>
                    <div style="font-weight:700;font-size:12px;">16:9 Landscape</div>
                    <div class="muted" style="font-size:10.5px;">YouTube · 3–10 mnt</div>
                  </div>
                </button>
              </div>
            </div>

            <div class="field">
              <label>Target Durasi <b>${formatDurationLabel(f.targetSec)}</b></label>
              <div class="range-row">
                <input type="range" id="f-dur" min="60" max="600" step="15" value="${f.targetSec}" />
              </div>
              <div class="chips" style="margin-top:6px;">
                ${[60, 90, 120, 300, 480, 600]
                  .map(
                    (s) =>
                      `<button class="chip ${f.targetSec === s ? "active" : ""}" data-dur="${s}">${s < 120 ? `${s}d` : `${s / 60}m`}</button>`
                  )
                  .join("")}
              </div>
            </div>
          </div>

          <div class="grid-3" style="margin-bottom:11px;">
            <div class="kpi-box">
              <div class="kpi-label">Target Kata VO</div>
              <div class="kpi-value">~${est.wordsIdeal} kata</div>
              <div class="kpi-sub">Rentang ${est.wordsMin}–${est.wordsMax} kata</div>
            </div>
            <div class="kpi-box">
              <div class="kpi-label">Estimasi Frame (30fps)</div>
              <div class="kpi-value">${est.frames.toLocaleString("id-ID")} <span class="muted">/ 18.000</span></div>
              <div class="kpi-sub">Batas keras mesin: 10 menit</div>
            </div>
            <div class="kpi-box">
              <div class="kpi-label">Struktur Otomatis</div>
              <div class="kpi-value">${est.chapters === 1 ? (isStory ? "5 Adegan (Dialog)" : "1 Babak (8 Beat)") : `${est.chapters} Babak`}</div>
              <div class="kpi-sub">~${est.estShots} shot${est.chapters > 1 ? ` · bab1..bab${est.chapters}.ts` : isStory ? " · Multi-Speaker" : ""}</div>
            </div>
          </div>

          ${est.formatWarn ? `<div class="issue-item warn" style="margin-bottom:11px;">${esc(est.formatWarn)}</div>` : ""}

          <div class="grid-2">
            <div class="field">
              <label>Bahasa VO</label>
              <select class="select" id="f-lang">
                ${["Indonesia", "English", "Indonesia (Santai Gen-Z)"].map((l) => `<option value="${esc(l)}" ${f.language === l ? "selected" : ""}>${esc(l)}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label>Gaya & Nada Cerita</label>
              <input class="input" id="f-tone" value="${esc(f.tone)}" />
            </div>
          </div>

          <div class="field">
            <label>Folder Induk Proyek <span class="muted">Default ~/Music (selaras 3d-stickman)</span></label>
            <input class="input" id="f-folder" value="${esc(f.folderBase)}" placeholder="${esc(state.defaultMusicDir)}" />
          </div>
          `
          : f.mode === "ide"
          ? `
          <div class="field">
            <label>Jenis Ide yang Dicari</label>
            <div class="format-grid">
              <button class="format-btn ${!isStory ? "active" : ""}" data-style="dokumenter">
                <div style="font-size:18px;line-height:1;">🎙</div>
                <div>
                  <div style="font-weight:700;font-size:12px;">Kisah Nyata (1 Narator)</div>
                  <div class="muted" style="font-size:10.5px;">18 niche sejarah, sains, bisnis, teknik</div>
                </div>
              </button>
              <button class="format-btn ${isStory ? "active" : ""}" data-style="cerita_dialog">
                <div style="font-size:18px;line-height:1;">🎭</div>
                <div>
                  <div style="font-weight:700;font-size:12px;">Cerita & Dialog (Narator + Tokoh)</div>
                  <div class="muted" style="font-size:10.5px;">Fiksi komedi, petualangan, fabel, drama</div>
                </div>
              </button>
            </div>
          </div>

          ${
            isStory
              ? `
              <div class="grid-2">
                <div class="field">
                  <label>Genre Cerita</label>
                  <select class="select" id="f-story-genre">
                    ${STORY_GENRE_OPTIONS.map((g) => `<option value="${esc(g)}" ${(f.storyGenre || STORY_GENRE_OPTIONS[0]) === g ? "selected" : ""}>${esc(g)}</option>`).join("")}
                  </select>
                </div>
                <div class="field">
                  <label>Jumlah Ide</label>
                  <select class="select" id="f-ideacount">
                    ${[3, 4, 5].map((n) => `<option value="${n}" ${f.ideaCount === n ? "selected" : ""}>${n} ide cerita & dialog</option>`).join("")}
                  </select>
                </div>
              </div>
              `
              : `
              <div class="grid-2">
                <div class="field">
                  <label>Niche / Kategori Cerita <span class="muted">18 kategori + kustom</span></label>
                  <select class="select" id="f-niche">
                    ${NICHE_OPTIONS.map((n) => `<option value="${esc(n)}" ${f.niche === n ? "selected" : ""}>${esc(n)}</option>`).join("")}
                  </select>
                </div>
                <div class="field">
                  <label>Jumlah Ide</label>
                  <select class="select" id="f-ideacount">
                    ${[3, 4, 5].map((n) => `<option value="${n}" ${f.ideaCount === n ? "selected" : ""}>${n} ide terverifikasi</option>`).join("")}
                  </select>
                </div>
              </div>
              ${
                f.niche.startsWith("Kustom")
                  ? `<div class="field">
                      <label>Tulis Niche / Tema Kustom Anda</label>
                      <input class="input" id="f-custom-niche" placeholder="Contoh: Sejarah kereta api kolonial, blunder game AAA, kisah mata-mata Perang Dingin..." value="${esc(f.customNiche || "")}" />
                    </div>`
                  : ""
              }
              <div class="field">
                <label>Pilih Cepat Niche Populer</label>
                <div class="chips">
                  ${[
                    "Sejarah & Kegagalan Teknik",
                    "Bisnis, Ekonomi & Blunder Korporasi",
                    "Luar Angkasa & Misi Antariksa",
                    "Olahraga & Insiden Kompetisi Kocak",
                    "Kriminal Unik, Pencurian & Penipuan Sejarah",
                    "Sejarah Nusantara & Indonesia",
                    "Teknologi, Komputer & Bug Legendaris",
                    "Kuliner, Makanan & Asal-Usul Unik",
                  ]
                    .map(
                      (n) =>
                        `<button class="chip ${f.niche === n ? "active" : ""}" data-quick-niche="${esc(n)}">${esc(n)}</button>`
                    )
                    .join("")}
                </div>
              </div>
              `
          }
          <div class="field">
            <label>Format Target</label>
            <div class="format-grid">
              <button class="format-btn ${f.format === "9:16" ? "active" : ""}" data-fmt="9:16">
                <div class="ratio-box r916"></div>
                <div><div style="font-weight:700;font-size:12px;">9:16 Shorts / Reels</div><div class="muted" style="font-size:10.5px;">60–120 detik</div></div>
              </button>
              <button class="format-btn ${f.format === "16:9" ? "active" : ""}" data-fmt="16:9">
                <div class="ratio-box r169"></div>
                <div><div style="font-weight:700;font-size:12px;">16:9 YouTube</div><div class="muted" style="font-size:10.5px;">3–10 menit multi-babak</div></div>
              </button>
            </div>
          </div>
          `
          : `
          <div class="field">
            <label>Tempel Draft Naskah atau Transkrip VO Existing</label>
            <textarea class="textarea" id="f-draft" rows="7" placeholder="Tempel teks naskah atau transkrip VO yang sudah Anda miliki di sini...">${esc(f.draftText)}</textarea>
          </div>
          <div class="grid-2" style="margin-bottom:11px;">
            <label class="checkbox-row">
              <input type="checkbox" id="f-volocked" ${f.voLocked ? "checked" : ""} />
              <span><b>VO Sudah Jadi</b> (kunci kata 1:1, hanya tandai beat & visual)</span>
            </label>
            <div class="format-grid">
              <button class="format-btn ${f.format === "9:16" ? "active" : ""}" data-fmt="9:16"><div class="ratio-box r916"></div><b>9:16</b></button>
              <button class="format-btn ${f.format === "16:9" ? "active" : ""}" data-fmt="16:9"><div class="ratio-box r169"></div><b>16:9</b></button>
            </div>
          </div>
          `
      }

      <div class="actions" style="margin-top:6px;">
        ${
          state.canMessage
            ? `<button class="btn btn-primary" id="btn-run-chat">
                ${f.mode === "generate" ? "Generate Naskah di Chat" : f.mode === "ide" ? "Cari Ide di Chat" : "Bedah Naskah di Chat"}
               </button>`
            : `<button class="btn btn-primary" id="btn-copy-prompt-main">Salin Prompt untuk Chat</button>`
        }
        ${
          f.mode === "generate" && state.canServerTools
            ? `<button class="btn" id="btn-scaffold-local">Buat Kerangka SCRIPT.md Kosong</button>`
            : ""
        }
        ${state.canMessage ? `<button class="btn btn-ghost" id="btn-copy-prompt">Salin Prompt</button>` : ""}
      </div>
      ${
        !state.canMessage
          ? `<div class="muted" style="margin-top:7px;">Mode Full-Page Sidebar tidak terhubung ke chat aktif — klik <b>Salin Prompt</b> lalu tempel di chat, atau buka 3D Stickman Studio dari tombol <b>"+"</b> di side pane chat.</div>`
          : ""
      }
    </div>

    <details class="card">
      <summary style="cursor:pointer;font-weight:600;font-size:12px;">Pratinjau Prompt yang Dikirim</summary>
      <div class="code-box" id="prompt-preview-box" style="margin-top:8px;">${esc(promptPreview)}</div>
    </details>
  `;
}

function renderEditorTab(): string {
  const proj = state.activeProject;
  const activeText = proj ? (state.editorFile === "script" ? proj.scriptContent : proj.voContent) : "";

  return `
    <div id="qa-panel-host">${renderQaDashboardHtml(state.liveAnalysis)}</div>

    ${
      proj
        ? `
        <div class="card">
          <div class="toolbar">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <div class="subtabs">
                <button class="subtab ${state.editorFile === "script" ? "active" : ""}" data-edfile="script">SCRIPT.md</button>
                <button class="subtab ${state.editorFile === "vo" ? "active" : ""}" data-edfile="vo">VO_SHEET.md</button>
              </div>
              <span class="muted" id="save-status-badge">${esc(state.saveStatus)}</span>
            </div>
            <div class="actions">
              <button class="btn btn-sm" id="btn-open-file">Buka di Editor</button>
              <button class="btn btn-sm" id="btn-sync-vo" title="Ekstrak blok VO dari SCRIPT.md ke VO_SHEET.md">Sinkron → VO_SHEET</button>
              <button class="btn btn-primary btn-sm" id="btn-save-now">Simpan</button>
            </div>
          </div>

          <div class="chips" style="margin-bottom:8px;">
            <span class="muted" style="align-self:center;font-size:11px;">Sisip cepat:</span>
            <button class="chip" data-insert="\n> **[NARATOR]:** ">+ [NARATOR]:</button>
            <button class="chip" data-insert="\n> **[TOKOH]:** ">+ [TOKOH]:</button>
            <button class="chip" data-insert="[jeda 0.5s]">+ [jeda 0.5s]</button>
            <button class="chip" data-insert="[jeda 1.2s — HENING]">+ HENING 1.2s</button>
            <button class="chip" data-insert="**kata**">+ **kata pemicu**</button>
            <button class="chip" data-insert="FLASH_AT (kilat putih 4 frame)">+ FLASH_AT</button>
            <button class="chip" data-insert="XFADE 10f">+ XFADE 10f</button>
            <button class="chip" data-insert="KICKS">+ KICKS</button>
            <button class="chip" data-insert="light: golden">+ golden</button>
          </div>

          <textarea class="textarea code" id="main-editor" spellcheck="false">${esc(activeText)}</textarea>
          <div class="muted" style="margin-top:6px;font-family:var(--mono);font-size:11px;word-break:break-all;">
            ${esc(state.editorFile === "script" ? proj.scriptPath : proj.voPath)}
          </div>
        </div>
        `
        : ""
    }
  `;
}

function renderPrompterContentHtml(): string {
  const proj = state.activeProject;
  const qa = state.liveAnalysis;
  const rawSource = proj?.voContent?.trim() ? proj.voContent : qa?.extractedVo || "";

  if (!rawSource) {
    return `<div class="muted">Belum ada teks VO. Buka proyek yang memiliki <code>SCRIPT.md</code> atau <code>VO_SHEET.md</code>.</div>`;
  }

  const splitIdx = rawSource.search(/^##\s+.*Teks\s+VO/im);
  const body = splitIdx >= 0 ? rawSource.slice(splitIdx).replace(/^##[^\n]*\n?/, "") : rawSource;

  const lines = body.split(/\r?\n/);
  const htmlParts: string[] = [];
  const speakerColorOrder: string[] = [];
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("```") || line === "---") continue;
    if (/^#{2,4}\s+/.test(line)) {
      htmlParts.push(`<div class="prompter-heading">${esc(line.replace(/^#{2,4}\s+/, ""))}</div>`);
      continue;
    }
    if (line.startsWith("|") || line.startsWith("- **")) continue;
    let cleanLine = line.replace(/^>+\s*/, "");
    let speakerBadge = "";
    const spkMatch = cleanLine.match(/^\*{0,2}\[([A-Za-zÀ-ÖØ-öø-ÿ0-9 _.-]{1,24})\](?:\s*\(([^)]{1,40})\))?\*{0,2}\s*:?\*{0,2}\s*(.*)$/);
    if (spkMatch && !/^jeda/i.test(spkMatch[1])) {
      const spkName = spkMatch[1].trim().toUpperCase();
      const cue = spkMatch[2]?.trim();
      const isNarr = spkName === "NARATOR" || spkName === "NARRATOR";
      if (!isNarr && !speakerColorOrder.includes(spkName)) speakerColorOrder.push(spkName);
      const cls = isNarr ? "narrator" : `char-${(speakerColorOrder.indexOf(spkName) % 3) + 1}`;
      speakerBadge = `<span class="speaker-tag ${cls}">${esc(spkName)}${cue ? ` (${esc(cue)})` : ""}</span>`;
      cleanLine = spkMatch[3] || "";
    }
    const formatted = esc(cleanLine)
      .replace(/\[jeda[^\]]*\]/gi, (m) => {
        const isHening = /hening/i.test(m);
        return `<span class="pause-tag ${isHening ? "hening" : ""}">${m}</span>`;
      })
      .replace(/\*\*([^*]+)\*\*/g, `<span class="cue-word">$1</span>`);
    htmlParts.push(`<p class="prompter-p">${speakerBadge}${formatted}</p>`);
  }

  return htmlParts.join("") || `<div class="muted">Belum ada baris teks VO terbaca.</div>`;
}

function buildAiStudioTranscript(): string {
  const proj = state.activeProject;
  const qa = state.liveAnalysis;
  const rawSource = proj?.voContent?.trim() ? proj.voContent : qa?.extractedVo || "";
  if (!rawSource.trim()) return "";

  const isVoSheet = /^#\s+Lembar\s+Rekam\s+VO/im.test(rawSource);
  const pauseRe = /\[jeda\s+([0-9]+(?:[.,][0-9]+)?)\s*(?:s|dtk|detik)[^\]]*\]/gi;
  const bracketSpkRe = /^\*{0,2}\[([A-Za-zÀ-ÖØ-öø-ÿ0-9 _.-]{1,24})\](?:\s*\([^)]{1,40}\))?\*{0,2}\s*:?\*{0,2}\s*(.*)$/;

  type Seg = { speaker?: string; text: string; pauseAfter: number };
  const segs: Seg[] = [];

  const pushClean = (rawText: string, speaker?: string) => {
    const cleaned = rawText
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/^\([^)]{1,40}\)\s*/, "")
      .replace(/\*\*/g, "")
      .replace(/[*_`~]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!cleaned) return;

    let lastIdx = 0;
    let m: RegExpExecArray | null;
    pauseRe.lastIndex = 0;
    while ((m = pauseRe.exec(cleaned)) !== null) {
      const before = cleaned.slice(lastIdx, m.index).replace(/\[[^\]]+\]/g, "").trim();
      const pauseSec = parseFloat(m[1].replace(",", "."));
      if (before) {
        segs.push({ speaker, text: before, pauseAfter: pauseSec });
      } else if (segs.length > 0) {
        segs[segs.length - 1].pauseAfter = Math.max(segs[segs.length - 1].pauseAfter, pauseSec);
      }
      lastIdx = m.index + m[0].length;
    }
    const tail = cleaned.slice(lastIdx).replace(/\[[^\]]+\]/g, "").trim();
    if (tail) segs.push({ speaker, text: tail, pauseAfter: 0 });
  };

  const processRawLines = (lines: string[]) => {
    let activeSpeaker: string | undefined;
    let buf: string[] = [];
    const flush = () => {
      if (buf.length > 0) {
        pushClean(buf.join(" "), activeSpeaker);
        buf = [];
      }
    };
    for (const raw of lines) {
      const bm = raw.match(bracketSpkRe);
      if (bm && !/^jeda/i.test(bm[1])) {
        flush();
        activeSpeaker = bm[1].trim().toUpperCase();
        if (bm[2]?.trim()) buf.push(bm[2].trim());
      } else {
        buf.push(raw);
      }
    }
    flush();
  };

  if (isVoSheet) {
    const splitIdx = rawSource.search(/^##\s+.*Teks\s+(?:VO|Naskah|Dialog)/im);
    const body = splitIdx >= 0 ? rawSource.slice(splitIdx).replace(/^##[^\n]*\n?/, "") : rawSource;
    let buf: string[] = [];
    const flush = () => {
      if (buf.length > 0) {
        processRawLines(buf);
        buf = [];
      }
    };
    for (const rawLine of body.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line === "---" || line.startsWith("```") || line.startsWith("|") || line.startsWith("- **")) continue;
      if (/^#{2,4}\s+/.test(line)) {
        flush();
        continue;
      }
      buf.push(line.replace(/^>+\s*/, ""));
    }
    flush();
  } else {
    let buf: string[] = [];
    const flush = () => {
      if (buf.length > 0) {
        processRawLines(buf);
        buf = [];
      }
    };
    for (const rawLine of rawSource.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (/^#{2,4}\s+/.test(line)) {
        flush();
        continue;
      }
      if (/^>\s*\*\*Konvensi:/i.test(line)) continue;
      if (line.startsWith(">")) {
        buf.push(line.replace(/^>+/, "").trim());
      } else if (line && !/^(-|\*|\||#|```)/.test(line) && !rawSource.includes("\n>")) {
        buf.push(line);
      }
    }
    flush();
  }

  const hasMulti = new Set(segs.map((s) => s.speaker).filter(Boolean)).size >= 2;

  return segs
    .map((s, idx) => {
      const isLast = idx === segs.length - 1;
      const prefix = hasMulti && s.speaker ? `${s.speaker}: ` : "";
      if (isLast) return `${prefix}${s.text}`;
      if (s.pauseAfter >= 0.9) return `${prefix}${s.text} <short pause> <short pause>`;
      if (s.pauseAfter >= 0.35) return `${prefix}${s.text} <short pause>`;
      return `${prefix}${s.text}`;
    })
    .join(hasMulti ? "\n" : "\n\n");
}

function renderVoiceAndTtsTab(): string {
  const qa = state.liveAnalysis;
  const proj = state.activeProject;
  const vInfo = proj?.voiceInfo;
  const keySt = state.apiKeyStatus;
  const cfg = state.ttsConfig;
  const knownModel = state.ttsModels.some((m) => m.id === cfg.model);
  const selectedModelVal = knownModel ? cfg.model : "__custom__";
  const sttCmd = qa?.sttCommand || 'python scripts/stt.py voice/voice.wav voice/words.json id ""';
  const aiStudioText = buildAiStudioTranscript();
  const estForSpeed = qa ? Math.round((qa.totalWords / state.prompterWps + qa.totalPausesSec) * 10) / 10 : 0;
  const detectedSpeakers = qa?.dialogue?.speakers ?? [];
  const isMultiSpeaker = Boolean(qa?.dialogue?.isMultiSpeaker && detectedSpeakers.length >= 2);

  return `
    <!-- Card 1: Gemini API Key -->
    <div class="card">
      <div class="card-header" style="margin-bottom:7px;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <h3 class="card-title">Gemini API Key (untuk TTS)</h3>
          ${
            keySt.hasApiKey
              ? `<span class="badge ok">✓ Aktif (${keySt.source === "env" ? "Env Var" : "Tersimpan Lokal"} · ${esc(keySt.maskedKey)})</span>`
              : `<span class="badge warn">! Belum Diatur</span>`
          }
        </div>
        ${
          state.canOpenLinks
            ? `<button class="link-btn" id="btn-open-aistudio">Ambil API Key di Google AI Studio ↗</button>`
            : `<span class="muted">aistudio.google.com/apikey</span>`
        }
      </div>
      <div class="api-row">
        <input class="input" type="password" id="tts-api-key" placeholder="${keySt.hasApiKey ? "Masukkan key baru untuk mengganti..." : "Tempel GEMINI_API_KEY Anda (disimpan lokal, tidak dikirim ke model)"}" value="${esc(state.apiKeyInput)}" />
        <button class="btn btn-primary btn-sm" id="btn-save-apikey">Simpan Key</button>
        ${keySt.source === "saved" ? `<button class="btn btn-sm" id="btn-clear-apikey">Hapus</button>` : ""}
      </div>
    </div>

    <!-- Card 2: Gemini Native TTS Generator -->
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Generate VO AI — Gemini Native TTS</h3>
          <div class="muted">Otomatis menghasilkan <code>voice/voice.wav</code> (PCM WAV 24 kHz) siap pakai untuk <code>3d-stickman</code> & <code>stt.py</code>.</div>
        </div>
        ${proj ? `<span class="badge info">${esc(proj.slug)}</span>` : `<span class="badge warn">Pilih proyek dulu</span>`}
      </div>

      <div class="grid-2">
        <div class="field">
          <label>Model Gemini TTS</label>
          <select class="select" id="tts-model">
            ${state.ttsModels.map((m) => `<option value="${esc(m.id)}" ${selectedModelVal === m.id ? "selected" : ""}>${esc(m.label)}</option>`).join("")}
            <option value="__custom__" ${selectedModelVal === "__custom__" ? "selected" : ""}>Model Kustom…</option>
          </select>
          ${
            selectedModelVal === "__custom__"
              ? `<input class="input" id="tts-custom-model" style="margin-top:6px;" placeholder="Mis. gemini-3.8-flash-tts" value="${esc(cfg.customModel || cfg.model)}" />`
              : ""
          }
        </div>

        <div class="field">
          <label>${isMultiSpeaker ? "Suara Default Narator (Prebuilt Gemini)" : "Suara Narator (Prebuilt Gemini)"}</label>
          <select class="select" id="tts-voice">
            ${state.ttsVoices
              .map(
                (v) =>
                  `<option value="${esc(v.name)}" ${cfg.voiceName === v.name ? "selected" : ""}>${esc(v.name)} — ${esc(v.desc)}</option>`
              )
              .join("")}
          </select>
        </div>
      </div>

      ${
        isMultiSpeaker
          ? `<div class="tts-status-box" style="margin-top:0;margin-bottom:11px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <div>
                  <span class="badge ok">🎭 Mode Multi-Speaker Aktif (${detectedSpeakers.length} Pembicara)</span>
                  <span class="muted" style="margin-left:6px;">Otomatis menghasilkan <code>voice/voice.wav</code> + <code>voice/dialogue_timeline.json</code></span>
                </div>
              </div>
              <div class="speaker-map-list">
                ${detectedSpeakers
                  .map((sp, idx) => {
                    const selVoice = getEffectiveSpeakerVoice(sp.name);
                    const spStyle = cfg.speakerStyles?.[sp.name] || "";
                    const cls = sp.isNarrator ? "narrator" : `char-${(idx % 3) + 1}`;
                    return `
                      <div class="speaker-map-row">
                        <div>
                          <span class="speaker-tag ${cls}">${esc(sp.name)}</span>
                          <div class="muted" style="font-size:10.5px;margin-top:2px;">${sp.lines} baris · ${sp.words} kata</div>
                        </div>
                        <select class="select" data-spk-voice="${esc(sp.name)}" style="padding:5px 8px;font-size:12px;">
                          ${state.ttsVoices
                            .map(
                              (v) =>
                                `<option value="${esc(v.name)}" ${selVoice === v.name ? "selected" : ""}>${esc(v.name)} — ${esc(v.desc.split("·")[0].trim())}</option>`
                            )
                            .join("")}
                        </select>
                        <input class="input" data-spk-style="${esc(sp.name)}" style="padding:5px 8px;font-size:11.5px;" placeholder="Gaya khusus (opsional)..." value="${esc(spStyle)}" />
                        <button class="btn btn-sm" data-test-spk="${esc(sp.name)}" ${state.ttsBusy || !keySt.hasApiKey ? "disabled" : ""}>▶ Tes</button>
                      </div>
                    `;
                  })
                  .join("")}
              </div>
            </div>`
          : ""
      }

      <div class="field">
        <label>Mode Sintesis & Jeda</label>
        <div class="format-grid">
          <button class="format-btn ${cfg.mode === "precise_pauses" ? "active" : ""}" data-ttsmode="precise_pauses">
            <div>
              <div style="font-weight:700;font-size:12px;">Konsisten + Jeda Hening Presisi</div>
              <div class="muted" style="font-size:10.5px;">Gabung hingga 260 kata/segmen (RMS seragam), hanya pecah di HENING ≥ 1s</div>
            </div>
          </button>
          <button class="format-btn ${cfg.mode === "single_pass" ? "active" : ""}" data-ttsmode="single_pass">
            <div>
              <div style="font-weight:700;font-size:12px;">Sekali Jalan Utuh (1 Call)</div>
              <div class="muted" style="font-size:10.5px;">1 panggilan penuh tanpa sambungan (paling natural untuk Shorts 60–90 dtk)</div>
            </div>
          </button>
        </div>
      </div>

      <div class="field">
        <label>Tempo Bicara <span class="muted">Default 1.0× alami (tanpa time-stretch)</span></label>
        <div class="chips">
          ${[
            { id: "1.0", label: "1.0× Alami (Rekomendasi)" },
            { id: "1.08", label: "1.08× Sedikit Sigap" },
            { id: "1.15", label: "1.15× Lebih Cepat" },
          ]
            .map(
              (s) =>
                `<button class="chip ${(cfg.speedMode || "1.0") === s.id ? "active" : ""}" data-ttsspeed="${s.id}">${s.label}</button>`
            )
            .join("")}
        </div>
      </div>

      <div class="field">
        <label>Gaya Penyampaian (<code>speechMetadata.style</code>) <span class="muted">Terpisah dari teks — tidak ikut dibacakan</span></label>
        <textarea class="textarea" id="tts-style" rows="2" style="min-height:52px;" placeholder="Kosongkan untuk nada alami standar, atau isi singkat mis: calm documentary narrator, dry deadpan irony">${esc(cfg.styleInstruction)}</textarea>
      </div>

      <div class="actions">
        <button class="btn" id="btn-test-voice" ${state.ttsBusy || !keySt.hasApiKey ? "disabled" : ""}>
          ▶ Tes Suara (1 Kalimat)
        </button>
        <button class="btn btn-primary" id="btn-gen-vo" ${state.ttsBusy || !keySt.hasApiKey || !proj ? "disabled" : ""}>
          ⚡ Generate voice/voice.wav Penuh
        </button>
      </div>

      ${
        state.ttsBusy
          ? `<div class="tts-status-box"><span class="badge info">⏳ Sedang memproses…</span> <span style="margin-left:6px;">${esc(state.ttsBusyText)}</span></div>`
          : ""
      }

      ${
        state.ttsError
          ? `<div class="issue-item err" style="margin-top:10px;"><b>Error Gemini TTS:</b> ${esc(state.ttsError)}</div>`
          : ""
      }

      ${
        state.sampleAudioUrl
          ? `<div class="tts-status-box">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <b>Sampel Audisi: ${esc(state.sampleVoiceLabel || cfg.voiceName)}</b>
                <span class="muted">${state.sampleDurationSec} detik</span>
              </div>
              <audio class="audio-player" controls autoplay src="${state.sampleAudioUrl}"></audio>
            </div>`
          : ""
      }

      ${
        vInfo?.exists
          ? `<div class="tts-status-box">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <div>
                  <span class="badge ${vInfo.durationSec > 600 ? "err" : "ok"}">✓ voice/voice.wav Tersedia</span>
                  <span class="muted" style="margin-left:6px;">${formatDurationLabel(vInfo.durationSec)} · ~${vInfo.frames30fps.toLocaleString("id-ID")} frame (30fps) · ${vInfo.sampleRate} Hz · ${formatBytes(vInfo.bytes)}</span>
                </div>
                <button class="btn btn-sm" id="btn-load-wav" ${state.audioLoading ? "disabled" : ""}>
                  ${state.audioLoading ? "Memuat audio…" : state.projectAudioUrl ? "↻ Muat Ulang Player" : "▶ Muat & Putar Audio"}
                </button>
              </div>
              ${
                vInfo.durationSec > 600
                  ? `<div class="issue-item err" style="margin-top:8px;">Durasi VO (${vInfo.durationSec} dtk) melebihi batas keras 10 menit (18.000 frame) skill 3d-stickman!</div>`
                  : ""
              }
              ${state.projectAudioUrl ? `<audio class="audio-player" controls src="${state.projectAudioUrl}"></audio>` : ""}
              <div class="muted" style="margin-top:6px;font-family:var(--mono);font-size:11px;word-break:break-all;">${esc(vInfo.wavPath)}</div>
            </div>`
          : ""
      }
    </div>

    <!-- Card 2B: Ekspor 1-Klik ke Google AI Studio -->
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Generate Manual di Google AI Studio (Tanpa Kuota API)</h3>
          <div class="muted">${
            isMultiSpeaker
              ? `Mode <b>Multi-Speaker</b> terdeteksi! Di Google AI Studio pilih <b>Multi-speaker audio</b> lalu isi pembicara: ${detectedSpeakers.map((s) => `<code>${esc(s.name)}</code>→${esc(getEffectiveSpeakerVoice(s.name))}`).join(", ")}.`
              : `Otomatis membersihkan markdown, judul beat, & mengubah <code>[jeda]</code> → <code>&lt;short pause&gt;</code> siap tempel.`
          }</div>
        </div>
        ${
          state.canOpenLinks
            ? `<button class="btn btn-sm" id="btn-open-aistudio-speech">Buka AI Studio Speech ↗</button>`
            : `<span class="muted">aistudio.google.com/generate-speech</span>`
        }
      </div>

      <div class="actions">
        <button class="btn btn-primary btn-sm" id="btn-copy-aistudio-text" ${!aiStudioText ? "disabled" : ""}>
          📋 Salin Teks Siap AI Studio
        </button>
        <button class="btn btn-sm" id="btn-copy-aistudio-style">
          📋 Salin Style Instructions
        </button>
        <button class="btn btn-ghost btn-sm" id="btn-copy-ffmpeg-conv" title="Salin perintah konversi MP3/WEBM ke voice/voice.wav">
          Salin Konversi ffmpeg
        </button>
      </div>

      <details style="margin-top:9px;">
        <summary style="cursor:pointer;font-size:11.5px;font-weight:600;color:var(--fg-2);">Pratinjau Teks Bersih untuk Kotak Text AI Studio</summary>
        <div class="code-box" style="margin-top:7px;max-height:220px;overflow-y:auto;">${esc(aiStudioText || "(Belum ada proyek/naskah aktif)")}</div>
      </details>

      <div class="muted" style="margin-top:7px;">
        Simpan hasil unduhan sebagai <code>${esc(proj ? `${proj.dir}\\voice\\voice.wav` : "voice\\voice.wav")}</code> lalu klik <b>↻</b> di atas untuk memuat pemutarnya.
      </div>
    </div>

    <!-- Card 3: stt.py Command -->
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Langkah Berikutnya: Timing Kata (<code>stt.py</code>) untuk <code>3d-stickman</code></h3>
        <button class="btn btn-sm" id="btn-copy-stt">Salin Perintah</button>
      </div>
      <div class="code-box">${esc(sttCmd)}</div>
    </div>

    <!-- Card 4: Collapsible Teleprompter / Teks VO Preview -->
    <details class="card">
      <summary style="cursor:pointer;font-weight:700;font-size:12.5px;">Pratinjau Teks VO & Teleprompter Manual (${qa ? `${qa.totalWords} kata · ~${estForSpeed} dtk` : "kosong"})</summary>
      <div style="margin-top:10px;">
        <div class="toolbar">
          <div class="actions">
            <button class="btn btn-sm" id="btn-prompter-play">${state.prompterPlaying ? "⏸ Jeda Scroll" : "▶ Auto-Scroll"}</button>
            <button class="btn btn-sm" id="btn-prompter-reset">↺ Ulang</button>
            <span class="badge info" id="prompter-timer">00:00 / ${formatDurationLabel(estForSpeed)}</span>
          </div>
          <div class="actions">
            ${[2.5, 3.0, 3.7]
              .map((w) => `<button class="chip ${state.prompterWps === w ? "active" : ""}" data-wps="${w}">${w} k/dtk</button>`)
              .join("")}
            <input type="range" id="prompter-size" min="15" max="28" value="${state.prompterFontSize}" style="width:72px;accent-color:var(--accent);" />
          </div>
        </div>
        <div class="prompter-box" id="prompter-box" style="font-size:${state.prompterFontSize}px;">
          ${renderPrompterContentHtml()}
        </div>
      </div>
    </details>
  `;
}

function renderCatalogTab(): string {
  const q = state.catalogQuery.trim().toLowerCase();
  const groups = ENGINE_CATALOG.map((g) => ({
    ...g,
    items: g.items.filter(
      (it) => !q || it.code.toLowerCase().includes(q) || it.desc.toLowerCase().includes(q)
    ),
  })).filter((g) => g.items.length > 0);

  return `
    <div class="card">
      <div class="field" style="margin-bottom:0;">
        <label>Cari Token Mesin <code>3d-stickman</code> <span class="muted">Klik kartu untuk menyalin</span></label>
        <input class="input" id="cat-search" placeholder="Cari ekspresi, topi, efek fx, kamera, instrumen, SFX..." value="${esc(state.catalogQuery)}" />
      </div>
    </div>

    ${groups
      .map(
        (g) => `
      <div class="card">
        <div class="card-header" style="margin-bottom:8px;">
          <div>
            <h3 class="card-title">${esc(g.title)}</h3>
            <div class="muted">${esc(g.subtitle)}</div>
          </div>
        </div>
        <div class="catalog-grid">
          ${g.items
            .map(
              (it) => `
            <button class="token-card" data-copy-token="${esc(it.code)}">
              <div class="token-code">${esc(it.code)}</div>
              <div class="token-desc">${esc(it.desc)}</div>
            </button>`
            )
            .join("")}
        </div>
      </div>`
      )
      .join("")}
  `;
}

function render() {
  const root = document.getElementById("app");
  if (!root) return;

  const qaStatus = state.liveAnalysis?.status;
  const dotCls = qaStatus === "PASS" ? "ok" : qaStatus === "PASS_WITH_WARNINGS" ? "warn" : qaStatus === "FAIL" ? "err" : "";
  const hasWav = Boolean(state.activeProject?.voiceInfo?.exists);

  root.innerHTML = `
    <div class="app-shell">
      <header class="topbar">
        <div class="topbar-row">
          <div class="brand">
            <svg class="brand-icon" viewBox="0 0 128 128" fill="none">
              <rect x="46" y="18" width="62" height="82" rx="10" transform="rotate(6 77 59)" fill="#FAF4E6" stroke="#241726" stroke-width="5"/>
              <rect x="54" y="28" width="46" height="11" rx="4" transform="rotate(6 77 59)" fill="#E8BC4C"/>
              <path d="M24 68 C22 52 50 52 50 69 C50 84 46 95 37 95 C28 95 25 84 24 68 Z" fill="#C4482C" stroke="#241726" stroke-width="5"/>
              <path d="M21 41 C20 28 31 23 39 24 C48 25 55 32 54 42 C53 52 45 57 36 57 C27 57 22 51 21 41 Z" fill="#FFE2C2" stroke="#241726" stroke-width="5"/>
              <path d="M26 26 L24 14 L32 20 L37 12 L42 20 L50 14 L48 26 Z" fill="#E8BC4C" stroke="#241726" stroke-width="3.5" stroke-linejoin="round"/>
            </svg>
            <div>
              <div class="brand-title">3D Stickman Naskah Studio</div>
              <div class="brand-sub">${state.standaloneWeb ? "Standalone Web (OpenCode / Codex)" : state.canMessage ? "Terhubung ke Chat" : "Full-Page Studio"} · Gemini TTS + QA</div>
            </div>
          </div>

          <div class="project-controls">
            <select class="select-project" id="project-select" title="Pilih proyek naskah">
              ${
                state.projects.length === 0
                  ? `<option value="">(Belum ada proyek)</option>`
                  : state.projects
                      .map(
                        (p) =>
                          `<option value="${esc(p.dir)}" ${state.activeProject?.dir === p.dir ? "selected" : ""}>[${p.format}] ${p.hasVoiceWav ? "🔊 " : ""}${esc(p.title.slice(0, 30))}</option>`
                      )
                      .join("")
              }
            </select>
            <button class="btn btn-sm" id="btn-toggle-load" title="Buka folder proyek dari path disk">Folder…</button>
            <button class="btn btn-sm" id="btn-refresh" title="Segarkan daftar proyek">↻</button>
            ${
              state.standaloneWeb
                ? `<button class="btn btn-sm" id="btn-toggle-theme" title="Ganti tema Gelap / Terang">${state.localTheme === "dark" ? "☀" : "☾"}</button>`
                : ""
            }
          </div>
        </div>

        ${
          state.showLoadFolderBar
            ? `<div style="display:flex;gap:6px;margin-bottom:9px;">
                <input class="input" id="custom-folder-input" placeholder="Tempel path folder yang berisi SCRIPT.md (mis. C:\\Users\\...\\Music\\tacoma)" value="${esc(state.customFolderInput)}" />
                <button class="btn btn-primary btn-sm" id="btn-load-custom-folder">Buka</button>
              </div>`
            : ""
        }

        <nav class="tabs">
          <button class="tab-btn ${state.tab === "generator" ? "active" : ""}" data-tab="generator">Buat Naskah</button>
          <button class="tab-btn ${state.tab === "editor" ? "active" : ""}" data-tab="editor">
            Editor & QA ${dotCls ? `<span id="editor-tab-dot" class="dot ${dotCls}"></span>` : ""}
          </button>
          <button class="tab-btn ${state.tab === "teleprompter" ? "active" : ""}" data-tab="teleprompter">
            VO & Gemini TTS ${hasWav ? `<span class="dot ok"></span>` : ""}
          </button>
          <button class="tab-btn ${state.tab === "catalog" ? "active" : ""}" data-tab="catalog">Katalog Mesin</button>
        </nav>
      </header>

      <main class="main">
        ${
          state.notice
            ? `<div class="notice-bar">
                <span>${esc(state.notice)}</span>
                <button class="btn btn-ghost btn-sm" id="btn-dismiss-notice">✕</button>
              </div>`
            : ""
        }

        ${
          state.tab === "generator"
            ? renderGeneratorTab()
            : state.tab === "editor"
            ? renderEditorTab()
            : state.tab === "teleprompter"
            ? renderVoiceAndTtsTab()
            : renderCatalogTab()
        }
      </main>
    </div>
    <div class="toast" id="toast"></div>
  `;

  wireEvents();
}

function wireEvents() {
  // Header controls
  document.getElementById("project-select")?.addEventListener("change", (e) => {
    const dir = (e.target as HTMLSelectElement).value;
    if (dir) void loadProject(dir);
  });

  document.getElementById("btn-refresh")?.addEventListener("click", () => void refreshProjects());
  document.getElementById("btn-toggle-theme")?.addEventListener("click", () => {
    state.localTheme = state.localTheme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", state.localTheme);
    render();
  });
  document.getElementById("btn-toggle-load")?.addEventListener("click", () => {
    state.showLoadFolderBar = !state.showLoadFolderBar;
    render();
  });

  document.getElementById("custom-folder-input")?.addEventListener("input", (e) => {
    state.customFolderInput = (e.target as HTMLInputElement).value;
  });

  document.getElementById("btn-load-custom-folder")?.addEventListener("click", () => {
    if (state.customFolderInput.trim()) {
      state.showLoadFolderBar = false;
      state.tab = "editor";
      void loadProject(state.customFolderInput.trim());
    }
  });

  document.getElementById("btn-dismiss-notice")?.addEventListener("click", () => {
    state.notice = null;
    render();
  });

  // Tabs
  document.querySelectorAll<HTMLButtonElement>("[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      stopPrompter();
      state.tab = btn.dataset.tab as TabId;
      render();
    });
  });

  // Generator events
  document.querySelectorAll<HTMLButtonElement>("[data-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.draftForm.mode = btn.dataset.mode as DraftForm["mode"];
      scheduleFormSave();
      render();
    });
  });

  document.querySelectorAll<HTMLButtonElement>("[data-style]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextStyle = btn.dataset.style as ScriptStyle;
      state.draftForm.scriptStyle = nextStyle;
      if (
        nextStyle === "cerita_dialog" &&
        state.draftForm.tone.startsWith("Gaya Kapal Vasa")
      ) {
        state.draftForm.tone = "Komedi ekspresif & dialog lincah (narator hangat + percakapan tokoh kocak)";
      } else if (
        nextStyle === "dokumenter" &&
        state.draftForm.tone.startsWith("Komedi ekspresif")
      ) {
        state.draftForm.tone = "Gaya Kapal Vasa (megah → tegang → deadpan ironis)";
      }
      scheduleFormSave();
      render();
    });
  });

  document.getElementById("f-story-genre")?.addEventListener("change", (e) => {
    state.draftForm.storyGenre = (e.target as HTMLSelectElement).value;
    updatePromptPreviewOnly();
    scheduleFormSave();
  });

  document.getElementById("f-characters")?.addEventListener("input", (e) => {
    state.draftForm.charactersText = (e.target as HTMLInputElement).value;
    updatePromptPreviewOnly();
    scheduleFormSave();
  });

  document.querySelectorAll<HTMLButtonElement>("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.draftForm.topic = btn.dataset.preset || "";
      scheduleFormSave();
      render();
    });
  });

  document.querySelectorAll<HTMLButtonElement>("[data-fmt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const fmt = btn.dataset.fmt as "9:16" | "16:9";
      state.draftForm.format = fmt;
      if (fmt === "16:9" && state.draftForm.targetSec < 180) state.draftForm.targetSec = 300;
      if (fmt === "9:16" && state.draftForm.targetSec > 180) state.draftForm.targetSec = 90;
      scheduleFormSave();
      render();
    });
  });

  document.querySelectorAll<HTMLButtonElement>("[data-dur]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.draftForm.targetSec = Number(btn.dataset.dur);
      scheduleFormSave();
      render();
    });
  });

  document.getElementById("f-topic")?.addEventListener("input", (e) => {
    state.draftForm.topic = (e.target as HTMLInputElement).value;
    updatePromptPreviewOnly();
    scheduleFormSave();
  });
  document.getElementById("f-dur")?.addEventListener("input", (e) => {
    state.draftForm.targetSec = Number((e.target as HTMLInputElement).value);
    scheduleFormSave();
    render();
  });
  document.getElementById("f-lang")?.addEventListener("change", (e) => {
    state.draftForm.language = (e.target as HTMLSelectElement).value;
    updatePromptPreviewOnly();
    scheduleFormSave();
  });
  document.getElementById("f-tone")?.addEventListener("input", (e) => {
    state.draftForm.tone = (e.target as HTMLInputElement).value;
    updatePromptPreviewOnly();
    scheduleFormSave();
  });
  document.getElementById("f-folder")?.addEventListener("input", (e) => {
    state.draftForm.folderBase = (e.target as HTMLInputElement).value;
    updatePromptPreviewOnly();
    scheduleFormSave();
  });
  document.getElementById("f-niche")?.addEventListener("change", (e) => {
    state.draftForm.niche = (e.target as HTMLSelectElement).value;
    scheduleFormSave();
    render();
  });
  document.getElementById("f-custom-niche")?.addEventListener("input", (e) => {
    state.draftForm.customNiche = (e.target as HTMLInputElement).value;
    updatePromptPreviewOnly();
    scheduleFormSave();
  });
  document.querySelectorAll<HTMLButtonElement>("[data-quick-niche]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.draftForm.niche = btn.dataset.quickNiche || NICHE_OPTIONS[0];
      scheduleFormSave();
      render();
    });
  });
  document.getElementById("f-ideacount")?.addEventListener("change", (e) => {
    state.draftForm.ideaCount = Number((e.target as HTMLSelectElement).value);
    updatePromptPreviewOnly();
    scheduleFormSave();
  });
  document.getElementById("f-draft")?.addEventListener("input", (e) => {
    state.draftForm.draftText = (e.target as HTMLTextAreaElement).value;
    updatePromptPreviewOnly();
    scheduleFormSave();
  });
  document.getElementById("f-volocked")?.addEventListener("change", (e) => {
    state.draftForm.voLocked = (e.target as HTMLInputElement).checked;
    updatePromptPreviewOnly();
    scheduleFormSave();
  });

  document.getElementById("btn-run-chat")?.addEventListener("click", () => {
    void sendPromptToChat(buildGeneratedPrompt());
  });
  document.getElementById("btn-copy-prompt")?.addEventListener("click", () => {
    void copyText(buildGeneratedPrompt(), "Prompt disalin ke clipboard!");
  });
  document.getElementById("btn-copy-prompt-main")?.addEventListener("click", () => {
    void copyText(buildGeneratedPrompt(), "Prompt disalin! Tempel ke chat Antigravity.");
  });

  document.getElementById("btn-scaffold-local")?.addEventListener("click", async () => {
    if (!state.canServerTools) return;
    const title =
      state.draftForm.topic.trim() ||
      (state.draftForm.scriptStyle === "cerita_dialog" ? "Cerita Baru 3D Stickman" : "Proyek Baru 3D Stickman");
    try {
      const res = await callBackendTool("app_create_project", {
        title,
        format: state.draftForm.format,
        targetSec: state.draftForm.targetSec,
        language: state.draftForm.language,
        baseDir: state.draftForm.folderBase || state.defaultProjectsDir,
        scriptStyle: state.draftForm.scriptStyle,
        storyGenre: state.draftForm.storyGenre,
        charactersText: state.draftForm.charactersText,
      });
      applyPayload({ ...(res.structuredContent as Record<string, unknown>), initialTab: "editor" });
      toast(`Kerangka proyek "${title}" dibuat!`);
    } catch (err) {
      toast(`Gagal membuat kerangka: ${String(err)}`);
    }
  });

  // Editor events
  wireQaButtons();

  document.querySelectorAll<HTMLButtonElement>("[data-edfile]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.editorFile = btn.dataset.edfile as "script" | "vo";
      render();
    });
  });

  const editorEl = document.getElementById("main-editor") as HTMLTextAreaElement | null;
  editorEl?.addEventListener("input", () => {
    if (!state.activeProject) return;
    if (state.editorFile === "script") state.activeProject.scriptContent = editorEl.value;
    else state.activeProject.voContent = editorEl.value;
    scheduleAutoSave();
  });

  document.querySelectorAll<HTMLButtonElement>("[data-insert]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tok = btn.dataset.insert || "";
      if (!editorEl || !state.activeProject) return;
      const start = editorEl.selectionStart ?? editorEl.value.length;
      const end = editorEl.selectionEnd ?? editorEl.value.length;
      editorEl.value = editorEl.value.slice(0, start) + tok + editorEl.value.slice(end);
      editorEl.focus();
      editorEl.selectionStart = editorEl.selectionEnd = start + tok.length;
      if (state.editorFile === "script") state.activeProject.scriptContent = editorEl.value;
      else state.activeProject.voContent = editorEl.value;
      scheduleAutoSave();
    });
  });

  document.getElementById("btn-save-now")?.addEventListener("click", () => void saveActiveProject(false));
  document.getElementById("btn-sync-vo")?.addEventListener("click", () => void saveActiveProject(true));
  document.getElementById("btn-open-file")?.addEventListener("click", () => {
    const uri = state.editorFile === "script" ? state.activeProject?.scriptUri : state.activeProject?.voUri;
    void openFileInSidePane(uri ?? null);
  });

  // VO & Gemini TTS events
  document.getElementById("btn-open-aistudio")?.addEventListener("click", () => {
    if (IS_STANDALONE_WEB) window.open("https://aistudio.google.com/apikey", "_blank", "noopener");
    else void app.openLink({ url: "https://aistudio.google.com/apikey" });
  });
  document.getElementById("btn-open-aistudio-speech")?.addEventListener("click", () => {
    if (IS_STANDALONE_WEB) window.open("https://aistudio.google.com/generate-speech", "_blank", "noopener");
    else void app.openLink({ url: "https://aistudio.google.com/generate-speech" });
  });
  document.getElementById("btn-copy-aistudio-text")?.addEventListener("click", () => {
    const txt = buildAiStudioTranscript();
    if (txt) void copyText(txt, "Teks bersih siap paste ke Google AI Studio disalin!");
  });
  document.getElementById("btn-copy-aistudio-style")?.addEventListener("click", () => {
    const style = state.ttsConfig.styleInstruction.trim();
    void copyText(style, "Style Instructions untuk Google AI Studio disalin!");
  });
  document.getElementById("btn-copy-ffmpeg-conv")?.addEventListener("click", () => {
    void copyText('ffmpeg -y -i "hasil_aistudio.wav" -ac 1 -ar 24000 -c:a pcm_s16le "voice\\voice.wav"', "Perintah konversi ffmpeg disalin!");
  });
  document.getElementById("tts-api-key")?.addEventListener("input", (e) => {
    state.apiKeyInput = (e.target as HTMLInputElement).value;
  });
  document.getElementById("btn-save-apikey")?.addEventListener("click", () => {
    if (state.apiKeyInput.trim()) void saveApiKey(state.apiKeyInput.trim());
    else toast("Masukkan API key dulu");
  });
  document.getElementById("btn-clear-apikey")?.addEventListener("click", () => {
    void saveApiKey("");
  });

  document.getElementById("tts-model")?.addEventListener("change", (e) => {
    const val = (e.target as HTMLSelectElement).value;
    state.ttsConfig.model = val;
    scheduleFormSave();
    render();
  });
  document.getElementById("tts-custom-model")?.addEventListener("input", (e) => {
    state.ttsConfig.customModel = (e.target as HTMLInputElement).value;
    scheduleFormSave();
  });
  document.getElementById("tts-voice")?.addEventListener("change", (e) => {
    state.ttsConfig.voiceName = (e.target as HTMLSelectElement).value;
    scheduleFormSave();
  });
  document.querySelectorAll<HTMLSelectElement>("[data-spk-voice]").forEach((sel) => {
    sel.addEventListener("change", () => {
      const spk = sel.dataset.spkVoice || "";
      if (!spk) return;
      state.ttsConfig.speakerVoices = { ...(state.ttsConfig.speakerVoices || {}), [spk]: sel.value };
      scheduleFormSave();
    });
  });
  document.querySelectorAll<HTMLInputElement>("[data-spk-style]").forEach((inp) => {
    inp.addEventListener("input", () => {
      const spk = inp.dataset.spkStyle || "";
      if (!spk) return;
      state.ttsConfig.speakerStyles = { ...(state.ttsConfig.speakerStyles || {}), [spk]: inp.value };
      scheduleFormSave();
    });
  });
  document.querySelectorAll<HTMLButtonElement>("[data-test-spk]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const spk = btn.dataset.testSpk || "";
      if (!spk) return;
      const v = getEffectiveSpeakerVoice(spk);
      const st = state.ttsConfig.speakerStyles?.[spk] || "";
      void testTtsVoice(v, spk, st);
    });
  });
  document.querySelectorAll<HTMLButtonElement>("[data-ttsmode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.ttsConfig.mode = btn.dataset.ttsmode as TtsConfig["mode"];
      scheduleFormSave();
      render();
    });
  });
  document.querySelectorAll<HTMLButtonElement>("[data-ttsspeed]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.ttsConfig.speedMode = btn.dataset.ttsspeed as TtsConfig["speedMode"];
      scheduleFormSave();
      render();
    });
  });
  document.getElementById("tts-style")?.addEventListener("input", (e) => {
    state.ttsConfig.styleInstruction = (e.target as HTMLTextAreaElement).value;
    scheduleFormSave();
  });

  document.getElementById("btn-test-voice")?.addEventListener("click", () => void testTtsVoice());
  document.getElementById("btn-gen-vo")?.addEventListener("click", () => void generateFullVo());
  document.getElementById("btn-load-wav")?.addEventListener("click", () => {
    if (state.activeProject) void loadProjectWavBlob(state.activeProject.dir);
  });

  // Teleprompter controls
  document.getElementById("btn-prompter-play")?.addEventListener("click", () => {
    if (state.prompterPlaying) stopPrompter();
    else startPrompter();
    render();
  });
  document.getElementById("btn-prompter-reset")?.addEventListener("click", () => {
    stopPrompter();
    state.prompterElapsed = 0;
    const box = document.getElementById("prompter-box");
    if (box) box.scrollTop = 0;
    render();
  });
  document.querySelectorAll<HTMLButtonElement>("[data-wps]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.prompterWps = Number(btn.dataset.wps);
      render();
    });
  });
  document.getElementById("prompter-size")?.addEventListener("input", (e) => {
    state.prompterFontSize = Number((e.target as HTMLInputElement).value);
    const box = document.getElementById("prompter-box");
    if (box) box.style.fontSize = `${state.prompterFontSize}px`;
  });
  document.getElementById("btn-copy-stt")?.addEventListener("click", () => {
    const cmd = state.liveAnalysis?.sttCommand || 'python scripts/stt.py voice/voice.wav voice/words.json id ""';
    void copyText(cmd, "Perintah stt.py disalin!");
  });

  // Catalog events
  const catInput = document.getElementById("cat-search") as HTMLInputElement | null;
  catInput?.addEventListener("input", () => {
    const pos = catInput.selectionStart ?? catInput.value.length;
    state.catalogQuery = catInput.value;
    render();
    const next = document.getElementById("cat-search") as HTMLInputElement | null;
    if (next) {
      next.focus();
      next.selectionStart = next.selectionEnd = pos;
    }
  });
  document.querySelectorAll<HTMLButtonElement>("[data-copy-token]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tok = btn.dataset.copyToken || "";
      void copyText(tok, `Disalin: ${tok}`);
    });
  });
}

function startPrompter() {
  state.prompterPlaying = true;
  prompterLastTs = performance.now();
  const tick = (now: number) => {
    if (!state.prompterPlaying) return;
    const dt = (now - prompterLastTs) / 1000;
    prompterLastTs = now;
    state.prompterElapsed += dt;

    const box = document.getElementById("prompter-box");
    if (box) {
      const pxPerSec = 14 * (state.prompterWps / 3.0) * (state.prompterFontSize / 18);
      box.scrollTop += pxPerSec * dt;
      if (box.scrollTop + box.clientHeight >= box.scrollHeight - 2) {
        stopPrompter();
        render();
        return;
      }
    }

    const timerEl = document.getElementById("prompter-timer");
    if (timerEl && state.liveAnalysis) {
      const m = Math.floor(state.prompterElapsed / 60).toString().padStart(2, "0");
      const s = Math.floor(state.prompterElapsed % 60).toString().padStart(2, "0");
      const target =
        Math.round((state.liveAnalysis.totalWords / state.prompterWps + state.liveAnalysis.totalPausesSec) * 10) / 10;
      timerEl.textContent = `${m}:${s} / ${formatDurationLabel(target)}`;
    }
    prompterRaf = requestAnimationFrame(tick);
  };
  prompterRaf = requestAnimationFrame(tick);
}

function stopPrompter() {
  state.prompterPlaying = false;
  if (prompterRaf !== null) {
    cancelAnimationFrame(prompterRaf);
    prompterRaf = null;
  }
}

// ---------------- MCP App Lifecycle ----------------
// Register ALL handlers BEFORE app.connect() so no notification is missed!

app.ontoolinput = () => {};

app.ontoolresult = (result) => {
  applyPayload(result.structuredContent as Record<string, unknown> | undefined);
};

app.onhostcontextchanged = (ctx) => {
  if (ctx.theme) {
    applyDocumentTheme(ctx.theme);
    document.documentElement.setAttribute("data-theme", ctx.theme);
  }
  if (ctx.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
};

async function init() {
  if (IS_STANDALONE_WEB) {
    state.standaloneWeb = true;
    state.canServerTools = true;
    state.canOpenLinks = true;
    state.canMessage = false;
    state.canAttachContext = false;
    document.documentElement.setAttribute("data-theme", state.localTheme);
    render();
    try {
      const res = await callBackendTool("open_studio", {});
      applyPayload(res.structuredContent as Record<string, unknown> | undefined);
    } catch (err) {
      console.error("Standalone Web init failed:", err);
      toast(`Gagal terhubung ke server lokal: ${String(err)}`);
    }
    return;
  }

  render();
  try {
    await app.connect();
    const ctx = app.getHostContext();
    if (ctx?.theme) {
      applyDocumentTheme(ctx.theme);
      document.documentElement.setAttribute("data-theme", ctx.theme);
    }
    if (ctx?.styles?.variables) applyHostStyleVariables(ctx.styles.variables);

    const caps = app.getHostCapabilities();
    state.canMessage = Boolean(caps?.message);
    state.canAttachContext = Boolean(caps?.updateModelContext);
    state.canServerTools = Boolean(caps?.serverTools);
    state.canOpenLinks = Boolean(caps?.openLinks);
    render();
  } catch (err) {
    console.error("MCP App connect failed:", err);
  }
}

void init();
