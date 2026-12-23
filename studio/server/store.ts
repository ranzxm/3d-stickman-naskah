/**
 * Shared project, state, secrets, and Gemini TTS operations for BOTH:
 * - MCP Stdio Server (`server/index.ts` — Antigravity, Codex, OpenCode)
 * - Standalone Local Web Server (`server/web.ts` — http://127.0.0.1:3456)
 */

import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readdirSync,
  readFileSync,
  readSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { analyzeMarkdown, buildStarterScript, buildStarterVoSheet, slugify, type ScriptStyle } from "./analyzer.ts";
import {
  DEFAULT_STYLE_INSTRUCTION,
  GEMINI_TTS_MODELS,
  GEMINI_VOICES,
  generateProjectVoWav,
  generateVoicePreviewWav,
  resolveDefaultVoiceWavPath,
  type TtsSpeedMode,
  type TtsSynthMode,
} from "./gemini_tts.ts";

export const DEFAULT_MUSIC_DIR = join(homedir(), "Music");

export interface TtsConfig {
  model: string;
  customModel: string;
  voiceName: string;
  mode: TtsSynthMode;
  speedMode: TtsSpeedMode;
  styleInstruction: string;
  speakerVoices: Record<string, string>;
  speakerStyles: Record<string, string>;
}

export interface PersistedState {
  customFolders: string[];
  lastProjectDir: string | null;
  draftForm: {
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
  };
  ttsConfig: TtsConfig;
}

export interface ProjectSummary {
  dir: string;
  slug: string;
  title: string;
  format: "9:16" | "16:9";
  scriptStyle: ScriptStyle;
  speakerCount: number;
  status: "PASS" | "PASS_WITH_WARNINGS" | "FAIL";
  words: number;
  estSecIdeal: number;
  hasVoSheet: boolean;
  hasVoiceWav: boolean;
  updatedAt: number;
  scriptUri: string;
  voUri: string | null;
}

export function resolveDefaultDataDir(studioRoot: string): string {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--data-dir" && args[i + 1]) return resolve(args[i + 1]);
    if (args[i].startsWith("--data-dir=")) return resolve(args[i].slice("--data-dir=".length));
  }
  if (process.env.STICKMAN_STUDIO_DATA_DIR?.trim()) {
    return resolve(process.env.STICKMAN_STUDIO_DATA_DIR.trim());
  }
  // Share Antigravity's persistent plugin_data dir automatically when present
  const agyData = join(homedir(), ".gemini", "antigravity", "plugin_data", "3d-stickman-naskah");
  if (existsSync(agyData)) return agyData;
  return resolve(studioRoot, "data");
}

export function createStudioStore(dataDir: string, studioRoot: string) {
  const DATA_DIR = resolve(dataDir);
  const PROJECTS_DIR = join(DATA_DIR, "projects");
  const STATE_FILE = join(DATA_DIR, "state.json");
  const SECRETS_FILE = join(DATA_DIR, "secrets.json");

  function ensureDirs() {
    if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
    if (!existsSync(PROJECTS_DIR)) mkdirSync(PROJECTS_DIR, { recursive: true });
  }

  function defaultState(): PersistedState {
    return {
      customFolders: [],
      lastProjectDir: null,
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
        folderBase: DEFAULT_MUSIC_DIR,
        niche: "Sejarah & Kegagalan Teknik",
        customNiche: "",
        ideaCount: 5,
        draftText: "",
        voLocked: false,
      },
      ttsConfig: {
        model: "gemini-3.8-flash-tts",
        customModel: "",
        voiceName: "Charon",
        mode: "precise_pauses",
        speedMode: "1.0",
        styleInstruction: DEFAULT_STYLE_INSTRUCTION,
        speakerVoices: {},
        speakerStyles: {},
      },
    };
  }

  function loadState(): PersistedState {
    ensureDirs();
    if (!existsSync(STATE_FILE)) return defaultState();
    try {
      const raw = JSON.parse(readFileSync(STATE_FILE, "utf-8"));
      const def = defaultState();
      const mergedTts: TtsConfig = {
        ...def.ttsConfig,
        ...(raw.ttsConfig || {}),
        speakerVoices: {
          ...def.ttsConfig.speakerVoices,
          ...((raw.ttsConfig && typeof raw.ttsConfig.speakerVoices === "object" ? raw.ttsConfig.speakerVoices : {}) as Record<string, string>),
        },
        speakerStyles: {
          ...def.ttsConfig.speakerStyles,
          ...((raw.ttsConfig && typeof raw.ttsConfig.speakerStyles === "object" ? raw.ttsConfig.speakerStyles : {}) as Record<string, string>),
        },
      };
      if (
        typeof mergedTts.styleInstruction === "string" &&
        (mergedTts.styleInstruction.startsWith("Bacakan naskah berikut") ||
          mergedTts.styleInstruction.startsWith("clear, natural, rhythmic Indonesian documentary narrator") ||
          mergedTts.styleInstruction.startsWith("brisk, lively Indonesian YouTube storyteller"))
      ) {
        mergedTts.styleInstruction = DEFAULT_STYLE_INSTRUCTION;
      }
      if ((mergedTts.speedMode as string) === "auto" || (mergedTts.speedMode as string) === "1.25") {
        mergedTts.speedMode = "1.0";
      }
      return {
        customFolders: Array.isArray(raw.customFolders) ? raw.customFolders : [],
        lastProjectDir: typeof raw.lastProjectDir === "string" ? raw.lastProjectDir : null,
        draftForm: { ...def.draftForm, ...(raw.draftForm || {}) },
        ttsConfig: mergedTts,
      };
    } catch {
      return defaultState();
    }
  }

  function saveState(state: PersistedState) {
    ensureDirs();
    writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), "utf-8");
  }

  function readSavedApiKey(): string {
    if (!existsSync(SECRETS_FILE)) return "";
    try {
      const raw = JSON.parse(readFileSync(SECRETS_FILE, "utf-8")) as { geminiApiKey?: string };
      return typeof raw.geminiApiKey === "string" ? raw.geminiApiKey.trim() : "";
    } catch {
      return "";
    }
  }

  function saveApiKeyLocal(apiKey: string) {
    ensureDirs();
    writeFileSync(SECRETS_FILE, JSON.stringify({ geminiApiKey: apiKey.trim() }, null, 2), {
      encoding: "utf-8",
      mode: 0o600,
    });
  }

  function resolveApiKey(): { key: string; source: "env" | "saved" | "none" } {
    const envKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "").trim();
    if (envKey) return { key: envKey, source: "env" };
    const savedKey = readSavedApiKey();
    if (savedKey) return { key: savedKey, source: "saved" };
    return { key: "", source: "none" };
  }

  function getApiKeyStatus() {
    const { key, source } = resolveApiKey();
    const masked = key.length > 10 ? `${key.slice(0, 4)}…${key.slice(-4)}` : key ? "••••" : "";
    return { hasApiKey: Boolean(key), source, maskedKey: masked };
  }

  function inspectWavInfo(wavPath: string) {
    if (!existsSync(wavPath)) {
      return {
        exists: false,
        wavPath,
        wavUri: null as string | null,
        bytes: 0,
        durationSec: 0,
        frames30fps: 0,
        sampleRate: 24000,
        updatedAt: 0,
      };
    }
    try {
      const st = statSync(wavPath);
      const header = Buffer.alloc(44);
      const fd = openSync(wavPath, "r");
      try {
        readSync(fd, header, 0, 44, 0);
      } finally {
        closeSync(fd);
      }
      const sampleRate = header.length >= 28 ? header.readUInt32LE(24) || 24000 : 24000;
      const channels = header.length >= 24 ? header.readUInt16LE(22) || 1 : 1;
      const bits = header.length >= 36 ? header.readUInt16LE(34) || 16 : 16;
      const bytesPerSec = sampleRate * channels * (bits / 8);
      const dataBytes = Math.max(0, st.size - 44);
      const durationSec = bytesPerSec > 0 ? Math.round((dataBytes / bytesPerSec) * 100) / 100 : 0;
      return {
        exists: true,
        wavPath,
        wavUri: pathToFileURL(wavPath).href,
        bytes: st.size,
        durationSec,
        frames30fps: Math.round(durationSec * 30),
        sampleRate,
        updatedAt: st.mtimeMs,
      };
    } catch {
      return {
        exists: true,
        wavPath,
        wavUri: pathToFileURL(wavPath).href,
        bytes: 0,
        durationSec: 0,
        frames30fps: 0,
        sampleRate: 24000,
        updatedAt: 0,
      };
    }
  }

  function inspectProjectDir(dirPath: string): ProjectSummary | null {
    const scriptPath = join(dirPath, "SCRIPT.md");
    if (!existsSync(scriptPath)) return null;
    try {
      const content = readFileSync(scriptPath, "utf-8");
      const st = statSync(scriptPath);
      const qa = analyzeMarkdown(content);
      const voPath = join(dirPath, "VO_SHEET.md");
      const hasVo = existsSync(voPath);
      const hasVoiceWav = existsSync(resolveDefaultVoiceWavPath(dirPath));
      return {
        dir: dirPath,
        slug: basename(dirPath),
        title: qa.title,
        format: qa.format,
        scriptStyle: qa.scriptStyle,
        speakerCount: qa.dialogue.speakers.length,
        status: qa.status,
        words: qa.totalWords,
        estSecIdeal: qa.durationSec.ideal_3_0_wps,
        hasVoSheet: hasVo,
        hasVoiceWav,
        updatedAt: st.mtimeMs,
        scriptUri: pathToFileURL(scriptPath).href,
        voUri: hasVo ? pathToFileURL(voPath).href : null,
      };
    } catch {
      return null;
    }
  }

  function listAllProjects(): ProjectSummary[] {
    ensureDirs();
    const state = loadState();
    const candidateDirs = new Set<string>();

    const scanRoot = (root: string) => {
      if (!existsSync(root)) return;
      try {
        for (const entry of readdirSync(root, { withFileTypes: true })) {
          if (!entry.isDirectory()) continue;
          const full = join(root, entry.name);
          if (existsSync(join(full, "SCRIPT.md"))) {
            candidateDirs.add(resolve(full));
          }
        }
      } catch {
        // ignore permission errors
      }
    };

    scanRoot(PROJECTS_DIR);
    scanRoot(DEFAULT_MUSIC_DIR);
    for (const folder of state.customFolders) {
      if (existsSync(join(folder, "SCRIPT.md"))) {
        candidateDirs.add(resolve(folder));
      }
    }

    const projects: ProjectSummary[] = [];
    for (const dir of candidateDirs) {
      const summary = inspectProjectDir(dir);
      if (summary) projects.push(summary);
    }
    projects.sort((a, b) => b.updatedAt - a.updatedAt);
    return projects;
  }

  function loadProjectFull(dirPath: string) {
    const resolvedDir = resolve(dirPath);
    const scriptPath = join(resolvedDir, "SCRIPT.md");
    const voPath = join(resolvedDir, "VO_SHEET.md");
    const scriptContent = existsSync(scriptPath) ? readFileSync(scriptPath, "utf-8") : "";
    const voContent = existsSync(voPath) ? readFileSync(voPath, "utf-8") : "";
    const analysis = scriptContent ? analyzeMarkdown(scriptContent) : null;
    const voiceInfo = inspectWavInfo(resolveDefaultVoiceWavPath(resolvedDir));
    return {
      dir: resolvedDir,
      slug: basename(resolvedDir),
      scriptPath,
      voPath,
      scriptUri: existsSync(scriptPath) ? pathToFileURL(scriptPath).href : null,
      voUri: existsSync(voPath) ? pathToFileURL(voPath).href : null,
      scriptContent,
      voContent,
      analysis,
      voiceInfo,
    };
  }

  function readUiHtml(): string {
    const htmlPath = process.env.STICKMAN_STUDIO_HTML || join(studioRoot, "dist", "studio.html");
    if (!existsSync(htmlPath)) {
      return `<!doctype html><html><body style="font-family:system-ui;padding:24px;"><h2>3D Stickman Studio belum dibuild</h2><p>Jalankan <code>bun run build:ui</code> di folder studio.</p></body></html>`;
    }
    return readFileSync(htmlPath, "utf-8");
  }

  function buildStudioSnapshot(opts: {
    activeProject: ReturnType<typeof loadProjectFull> | null;
    projects: ProjectSummary[];
    state: PersistedState;
    initialTab: "generator" | "editor" | "teleprompter" | "catalog";
    notice?: string | null;
  }) {
    return {
      initialTab: opts.initialTab,
      notice: opts.notice ?? null,
      projects: opts.projects,
      activeProject: opts.activeProject,
      draftForm: opts.state.draftForm,
      ttsConfig: opts.state.ttsConfig,
      apiKeyStatus: getApiKeyStatus(),
      ttsModels: GEMINI_TTS_MODELS,
      ttsVoices: GEMINI_VOICES,
      defaultProjectsDir: PROJECTS_DIR,
      defaultMusicDir: DEFAULT_MUSIC_DIR,
    };
  }

  function openStudioSnapshot(args?: {
    projectDir?: string;
    tab?: "generator" | "editor" | "teleprompter" | "catalog";
    notice?: string;
  }) {
    const state = loadState();
    let targetDir = args?.projectDir ? resolve(args.projectDir) : state.lastProjectDir;

    if (args?.projectDir && existsSync(join(resolve(args.projectDir), "SCRIPT.md"))) {
      const norm = resolve(args.projectDir);
      if (!state.customFolders.includes(norm)) {
        state.customFolders = [norm, ...state.customFolders].slice(0, 30);
      }
      state.lastProjectDir = norm;
      saveState(state);
      targetDir = norm;
    }

    const projects = listAllProjects();
    if (!targetDir || !existsSync(join(targetDir, "SCRIPT.md"))) {
      targetDir = projects[0]?.dir ?? null;
    }

    const activeProject = targetDir ? loadProjectFull(targetDir) : null;
    const initialTab = args?.tab ?? (activeProject ? "editor" : "generator");

    return {
      activeProject,
      projects,
      snapshot: buildStudioSnapshot({
        activeProject,
        projects,
        state,
        initialTab,
        notice: args?.notice ?? null,
      }),
    };
  }

  function registerAndLoadProject(projectDir: string) {
    const norm = resolve(projectDir);
    const state = loadState();
    if (existsSync(join(norm, "SCRIPT.md")) && !state.customFolders.includes(norm)) {
      state.customFolders = [norm, ...state.customFolders].slice(0, 30);
    }
    state.lastProjectDir = norm;
    saveState(state);
    return { activeProject: loadProjectFull(norm), projects: listAllProjects(), apiKeyStatus: getApiKeyStatus() };
  }

  function createStarterProject(opts: {
    title: string;
    format: "9:16" | "16:9";
    targetSec: number;
    language: string;
    baseDir?: string;
    scriptStyle?: ScriptStyle;
    storyGenre?: string;
    charactersText?: string;
  }) {
    ensureDirs();
    const slug = slugify(opts.title);
    const root = opts.baseDir && opts.baseDir.trim() ? resolve(opts.baseDir.trim()) : PROJECTS_DIR;
    const projectDir = join(root, slug);
    mkdirSync(projectDir, { recursive: true });

    const scriptPath = join(projectDir, "SCRIPT.md");
    const voPath = join(projectDir, "VO_SHEET.md");

    if (!existsSync(scriptPath)) {
      const starterScript = buildStarterScript({
        title: opts.title,
        slug,
        format: opts.format,
        targetSec: opts.targetSec,
        language: opts.language,
        scriptStyle: opts.scriptStyle,
        storyGenre: opts.storyGenre,
        charactersText: opts.charactersText,
      });
      writeFileSync(scriptPath, starterScript, "utf-8");
      const qa = analyzeMarkdown(starterScript);
      writeFileSync(
        voPath,
        buildStarterVoSheet({
          title: opts.title,
          targetSec: opts.targetSec,
          extractedVo: qa.extractedVo,
          sttCommand: qa.sttCommand,
          scriptStyle: qa.scriptStyle,
          speakerVoiceMap: qa.dialogue.speakerVoiceMap,
        }),
        "utf-8"
      );
    }

    const state = loadState();
    if (!state.customFolders.includes(projectDir)) {
      state.customFolders = [projectDir, ...state.customFolders].slice(0, 30);
    }
    state.lastProjectDir = projectDir;
    saveState(state);

    return { activeProject: loadProjectFull(projectDir), projects: listAllProjects(), projectDir };
  }

  function saveProjectFiles(opts: {
    projectDir: string;
    scriptContent?: string;
    voContent?: string;
    syncVoFromScript?: boolean;
  }) {
    const resolvedDir = resolve(opts.projectDir);
    if (!existsSync(resolvedDir)) mkdirSync(resolvedDir, { recursive: true });

    const scriptPath = join(resolvedDir, "SCRIPT.md");
    const voPath = join(resolvedDir, "VO_SHEET.md");

    if (typeof opts.scriptContent === "string") {
      writeFileSync(scriptPath, opts.scriptContent, "utf-8");
    }

    if (opts.syncVoFromScript && typeof opts.scriptContent === "string") {
      const qa = analyzeMarkdown(opts.scriptContent);
      const regeneratedVo = buildStarterVoSheet({
        title: qa.title,
        targetSec: qa.targetSec ?? Math.round(qa.durationSec.ideal_3_0_wps || 90),
        extractedVo: qa.extractedVo,
        sttCommand: qa.sttCommand,
        scriptStyle: qa.scriptStyle,
        speakerVoiceMap: qa.dialogue.speakerVoiceMap,
      });
      writeFileSync(voPath, regeneratedVo, "utf-8");
    } else if (typeof opts.voContent === "string") {
      writeFileSync(voPath, opts.voContent, "utf-8");
    }

    return {
      activeProject: loadProjectFull(resolvedDir),
      projects: listAllProjects(),
      savedAt: Date.now(),
    };
  }

  function readAudioChunk(projectDir: string, offset: number, length: number) {
    const wavPath = resolveDefaultVoiceWavPath(resolve(projectDir));
    if (!existsSync(wavPath)) {
      throw new Error("File voice/voice.wav belum ada.");
    }
    const st = statSync(wavPath);
    const totalBytes = st.size;
    const clampedLen = Math.max(1024, Math.min(524288, length));
    const toRead = Math.max(0, Math.min(clampedLen, totalBytes - offset));
    const buf = Buffer.alloc(toRead);
    if (toRead > 0) {
      const fd = openSync(wavPath, "r");
      try {
        readSync(fd, buf, 0, toRead, offset);
      } finally {
        closeSync(fd);
      }
    }
    const nextOffset = offset + toRead;
    return {
      chunkBase64: buf.toString("base64"),
      offset,
      nextOffset,
      totalBytes,
      done: nextOffset >= totalBytes,
    };
  }

  async function runTestTtsVoice(opts: {
    model: string;
    voiceName: string;
    sampleText?: string;
    styleInstruction?: string;
  }) {
    const { key } = resolveApiKey();
    if (!key) throw new Error("Gemini API Key belum diatur.");
    return generateVoicePreviewWav({
      apiKey: key,
      model: opts.model,
      voiceName: opts.voiceName,
      sampleText: opts.sampleText,
      styleInstruction: opts.styleInstruction,
    });
  }

  async function runGenerateVo(opts: {
    projectDir: string;
    model?: string;
    voiceName?: string;
    mode?: TtsSynthMode;
    speedMode?: TtsSpeedMode;
    styleInstruction?: string;
    overrideText?: string;
    speakerVoices?: Record<string, string>;
    speakerStyles?: Record<string, string>;
  }) {
    const { key } = resolveApiKey();
    if (!key) {
      throw new Error(
        "GEMINI_API_KEY belum tersedia. Simpan di tab 'VO & Gemini TTS' pada 3D Stickman Studio atau atur environment variable GEMINI_API_KEY."
      );
    }

    const state = loadState();
    const resolvedDir = resolve(opts.projectDir);
    const voPath = join(resolvedDir, "VO_SHEET.md");
    const scriptPath = join(resolvedDir, "SCRIPT.md");
    const markdown =
      opts.overrideText?.trim() ||
      (existsSync(voPath)
        ? readFileSync(voPath, "utf-8")
        : existsSync(scriptPath)
        ? readFileSync(scriptPath, "utf-8")
        : "");

    if (!markdown.trim()) {
      throw new Error(`Tidak ditemukan VO_SHEET.md maupun SCRIPT.md di ${resolvedDir}`);
    }

    const effectiveModel =
      opts.model?.trim() || state.ttsConfig.customModel.trim() || state.ttsConfig.model || "gemini-3.8-flash-tts";
    const effectiveVoice = opts.voiceName?.trim() || state.ttsConfig.voiceName || "Charon";
    const effectiveMode = opts.mode ?? state.ttsConfig.mode ?? "precise_pauses";
    const effectiveSpeed = opts.speedMode ?? state.ttsConfig.speedMode ?? "1.0";
    const effectiveStyle = opts.styleInstruction?.trim() || state.ttsConfig.styleInstruction || DEFAULT_STYLE_INSTRUCTION;
    const effectiveSpeakerVoices = {
      ...(state.ttsConfig.speakerVoices || {}),
      ...(opts.speakerVoices || {}),
    };
    const effectiveSpeakerStyles = {
      ...(state.ttsConfig.speakerStyles || {}),
      ...(opts.speakerStyles || {}),
    };

    const result = await generateProjectVoWav({
      apiKey: key,
      markdown,
      outputWavPath: resolveDefaultVoiceWavPath(resolvedDir),
      model: effectiveModel,
      voiceName: effectiveVoice,
      styleInstruction: effectiveStyle,
      mode: effectiveMode,
      speedMode: effectiveSpeed,
      speakerVoices: effectiveSpeakerVoices,
      speakerStyles: effectiveSpeakerStyles,
    });

    state.ttsConfig = {
      ...state.ttsConfig,
      model: effectiveModel,
      voiceName: effectiveVoice,
      mode: effectiveMode,
      speedMode: effectiveSpeed,
      styleInstruction: effectiveStyle,
      speakerVoices: effectiveSpeakerVoices,
      speakerStyles: effectiveSpeakerStyles,
    };
    if (!state.customFolders.includes(resolvedDir)) {
      state.customFolders = [resolvedDir, ...state.customFolders].slice(0, 30);
    }
    state.lastProjectDir = resolvedDir;
    saveState(state);

    return {
      result,
      activeProject: loadProjectFull(resolvedDir),
      projects: listAllProjects(),
      state,
    };
  }

  return {
    DATA_DIR,
    PROJECTS_DIR,
    loadState,
    saveState,
    saveApiKeyLocal,
    resolveApiKey,
    getApiKeyStatus,
    listAllProjects,
    loadProjectFull,
    readUiHtml,
    buildStudioSnapshot,
    openStudioSnapshot,
    registerAndLoadProject,
    createStarterProject,
    saveProjectFiles,
    readAudioChunk,
    runTestTtsVoice,
    runGenerateVo,
    analyzeMarkdown,
  };
}

export type StudioStore = ReturnType<typeof createStudioStore>;
