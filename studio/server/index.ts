#!/usr/bin/env bun
/**
 * MCP App Server for 3D Stickman Naskah Studio.
 * Works inside Antigravity (side pane `aux_pane`, full-page `global`, inline)
 * AND as a standard Stdio MCP Server in OpenCode, Codex, Claude Code, etc.
 */

import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerAppResource, registerAppTool, RESOURCE_MIME_TYPE } from "@modelcontextprotocol/ext-apps/server";
import { z } from "zod";
import {
  createStudioStore,
  DEFAULT_MUSIC_DIR,
  resolveDefaultDataDir,
  type PersistedState,
  type TtsConfig,
} from "./store.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const STUDIO_ROOT = resolve(__dirname, "..");
const APP_URI = "ui://stickman-naskah/studio.html";

const store = createStudioStore(resolveDefaultDataDir(STUDIO_ROOT), STUDIO_ROOT);

const server = new McpServer({
  name: "3d-stickman-naskah-studio",
  version: "3.0.0",
});

// 1. Register the self-contained MCP App HTML resource
registerAppResource(
  server,
  "3D Stickman Naskah Studio UI",
  APP_URI,
  {
    description:
      "Interactive GUI for generating, editing, QA-checking, and synthesizing Gemini TTS VO for 3D Stickman scripts",
    mimeType: RESOURCE_MIME_TYPE,
    _meta: {
      ui: {
        prefersBorder: false,
      },
    },
  },
  async () => ({
    contents: [
      {
        uri: APP_URI,
        mimeType: RESOURCE_MIME_TYPE,
        text: store.readUiHtml(),
        _meta: {
          ui: {
            prefersBorder: false,
          },
        },
      },
    ],
  })
);

// 2. Main visible tool with BOTH side-pane (`aux_pane`) and full-page sidebar (`global`) entrypoints
const STUDIO_META = {
  ui: { resourceUri: APP_URI },
  "com.google.antigravity/ui": {
    entrypoints: [
      { type: "aux_pane", title: "3D Stickman Studio", hideFloatingComposer: true },
      { type: "global", title: "3D Stickman Studio" },
    ],
  },
};

registerAppTool(
  server,
  "open_studio",
  {
    title: "3D Stickman Studio",
    description:
      "Buka atau perbarui GUI interaktif 3D Stickman Naskah Studio (form generator + kalkulator pacing, editor SCRIPT.md + dashboard QA 8-beat live, generator VO AI pakai Gemini TTS + pemutar audio & teleprompter, serta katalog visual/audio mesin).",
    inputSchema: {
      projectDir: z.string().optional().describe("Path folder proyek yang berisi SCRIPT.md dan VO_SHEET.md (opsional)."),
      tab: z
        .enum(["generator", "editor", "teleprompter", "catalog"])
        .optional()
        .describe("Tab awal yang ingin ditampilkan di GUI (opsional)."),
      notice: z.string().optional().describe("Pesan singkat untuk ditampilkan di header GUI (opsional)."),
    },
    _meta: STUDIO_META,
  },
  async (args) => {
    const { activeProject, projects, snapshot } = store.openStudioSnapshot(args);
    const summaryText = activeProject
      ? `3D Stickman Studio terbuka untuk proyek "${activeProject.analysis?.title ?? activeProject.slug}" (${activeProject.analysis?.status ?? "OK"}, ${activeProject.analysis?.totalWords ?? 0} kata, ~${activeProject.analysis?.durationSec.ideal_3_0_wps ?? 0} dtk${activeProject.voiceInfo.exists ? `, VO WAV: ${activeProject.voiceInfo.durationSec} dtk` : ""}).`
      : `3D Stickman Studio terbuka (${projects.length} proyek ditemukan). Siap membuat naskah baru.`;

    return {
      content: [{ type: "text", text: summaryText }],
      structuredContent: snapshot,
    };
  }
);

// 3. Model-callable tool for generating AI VO directly with Gemini TTS
registerAppTool(
  server,
  "generate_vo_gemini",
  {
    title: "Generate VO dengan Gemini TTS",
    description:
      "Generate file audio Voice-Over `voice/voice.wav` secara otomatis dari VO_SHEET.md / SCRIPT.md menggunakan model TTS native Gemini (default `gemini-3.8-flash-tts`, auto-fallback ke `gemini-3.8-flash-lite-tts` pada HTTP 429), lengkap dengan sisipan jeda presisi untuk `[jeda Xs]` / `HENING`.",
    inputSchema: {
      projectDir: z.string().describe("Path folder proyek yang berisi VO_SHEET.md atau SCRIPT.md."),
      model: z
        .string()
        .optional()
        .describe("ID model Gemini TTS (default `gemini-3.8-flash-tts`, atau `gemini-3.8-flash-lite-tts`)."),
      voiceName: z
        .string()
        .optional()
        .describe("Nama suara prebuilt Gemini (contoh: Charon, Kore, Puck, Orus, Aoede, Fenrir, Zephyr, Leda, Iapetus)."),
      mode: z
        .enum(["precise_pauses", "single_pass"])
        .optional()
        .describe("`precise_pauses` memotong hanya di HENING >= 1s (maks 260 kata/segmen, RMS seragam); `single_pass` sekali jalan utuh."),
      speedMode: z
        .enum(["1.0", "1.08", "1.15"])
        .optional()
        .describe("Kecepatan bicara (default `1.0` alami tanpa time-stretch; opsional `1.08` atau `1.15`)."),
      styleInstruction: z
        .string()
        .optional()
        .describe("Arahan gaya baca untuk narator / pengisi suara Gemini TTS (opsional)."),
      speakerVoices: z
        .record(z.string())
        .optional()
        .describe("Pemetaan suara per pembicara untuk naskah Cerita & Dialog multi-speaker (mis. { NARATOR: 'Charon', BUDI: 'Puck', SITI: 'Kore' })."),
      speakerStyles: z
        .record(z.string())
        .optional()
        .describe("Arahan gaya baca opsional per pembicara (mis. { BUDI: 'energetic enthusiastic young man' })."),
    },
    _meta: {
      ui: { resourceUri: APP_URI },
    },
  },
  async ({ projectDir, model, voiceName, mode, speedMode, styleInstruction, speakerVoices, speakerStyles }) => {
    const { key } = store.resolveApiKey();
    const resolvedDir = resolve(projectDir);

    if (!key) {
      const state = store.loadState();
      const activeProject = existsSync(join(resolvedDir, "SCRIPT.md")) ? store.loadProjectFull(resolvedDir) : null;
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: "GEMINI_API_KEY belum tersedia. Simpan di tab 'VO & Gemini TTS' pada 3D Stickman Studio atau atur environment variable GEMINI_API_KEY.",
          },
        ],
        structuredContent: store.buildStudioSnapshot({
          activeProject,
          projects: store.listAllProjects(),
          state,
          initialTab: "teleprompter",
          notice: "Masukkan Gemini API Key di bawah ini terlebih dahulu untuk mengaktifkan Generate VO AI.",
        }),
      };
    }

    const { result, activeProject, projects, state } = await store.runGenerateVo({
      projectDir: resolvedDir,
      model,
      voiceName,
      mode,
      speedMode,
      styleInstruction,
      speakerVoices,
      speakerStyles,
    });

    const warn10m = result.exceeds10Min
      ? " PERINGATAN: durasi melebihi batas keras 10 menit (18.000 frame) skill 3d-stickman!"
      : "";
    const fbNote = result.fallbackFrom
      ? ` (auto-fallback dari ${result.fallbackFrom} karena limit 429)`
      : "";
    const multiNote = result.isMultiSpeaker
      ? ` | Multi-Speaker (${result.speakersUsed.map((s) => `${s.speaker}=${s.voiceName}`).join(", ")}) + timeline di ${result.timelinePath}`
      : ` (suara ${result.voiceName})`;

    return {
      content: [
        {
          type: "text",
          text: `VO berhasil digenerate dengan ${result.model}${fbNote}${multiNote} ke ${result.wavPath}. Durasi: ${result.durationSec} detik (~${result.frames30fps} frame @ 30 fps, ${result.wordsPerSec} kata/dtk, tempo ${result.appliedTempo}x, ${result.segmentsCount} segmen).${warn10m}`,
        },
      ],
      structuredContent: {
        ...store.buildStudioSnapshot({
          activeProject,
          projects,
          state,
          initialTab: "teleprompter",
          notice: `VO AI selesai (${result.durationSec} detik · ${result.isMultiSpeaker ? `${result.speakersUsed.length} pembicara` : result.voiceName} · ${result.model}${fbNote}). Klik putar di bawah!`,
        }),
        lastTtsResult: result,
      },
    };
  }
);

// 4. App-only tools (visibility: ["app"])
const APP_ONLY_META = { ui: { visibility: ["app"] } };

server.registerTool(
  "app_list_projects",
  { title: "List Studio Projects", description: "List discovered 3D Stickman script projects.", inputSchema: {}, _meta: APP_ONLY_META },
  async () => {
    const state = store.loadState();
    const projects = store.listAllProjects();
    return {
      content: [{ type: "text", text: `${projects.length} proyek ditemukan.` }],
      structuredContent: {
        projects,
        draftForm: state.draftForm,
        ttsConfig: state.ttsConfig,
        apiKeyStatus: store.getApiKeyStatus(),
        defaultProjectsDir: store.PROJECTS_DIR,
        defaultMusicDir: DEFAULT_MUSIC_DIR,
      },
    };
  }
);

server.registerTool(
  "app_load_project",
  { title: "Load Studio Project", description: "Load SCRIPT.md, VO_SHEET.md, voice/voice.wav metadata, and live QA.", inputSchema: { projectDir: z.string() }, _meta: APP_ONLY_META },
  async ({ projectDir }) => {
    const res = store.registerAndLoadProject(projectDir);
    return { content: [{ type: "text", text: `Loaded ${projectDir}` }], structuredContent: res };
  }
);

server.registerTool(
  "app_create_project",
  {
    title: "Create Starter Script Project",
    description: "Scaffold a new SCRIPT.md + VO_SHEET.md project folder on disk.",
    inputSchema: {
      title: z.string().min(1),
      format: z.enum(["9:16", "16:9"]).default("9:16"),
      targetSec: z.number().min(30).max(600).default(90),
      language: z.string().default("Indonesia"),
      baseDir: z.string().optional(),
      scriptStyle: z.enum(["dokumenter", "cerita_dialog"]).optional(),
      storyGenre: z.string().optional(),
      charactersText: z.string().optional(),
    },
    _meta: APP_ONLY_META,
  },
  async (opts) => {
    const res = store.createStarterProject(opts);
    return {
      content: [{ type: "text", text: `Proyek dibuat di ${res.projectDir}` }],
      structuredContent: { activeProject: res.activeProject, projects: res.projects },
    };
  }
);

server.registerTool(
  "app_save_files",
  {
    title: "Save Script & VO Files",
    description: "Save SCRIPT.md and/or VO_SHEET.md eagerly to disk and return fresh QA analysis.",
    inputSchema: {
      projectDir: z.string(),
      scriptContent: z.string().optional(),
      voContent: z.string().optional(),
      syncVoFromScript: z.boolean().optional(),
    },
    _meta: APP_ONLY_META,
  },
  async (opts) => {
    const res = store.saveProjectFiles(opts);
    return { content: [{ type: "text", text: `Disimpan ke ${opts.projectDir}` }], structuredContent: res };
  }
);

server.registerTool(
  "app_analyze_content",
  {
    title: "Analyze Script Markdown Live",
    description: "Run instant in-memory QA analysis without modifying files on disk.",
    inputSchema: { content: z.string(), format: z.enum(["9:16", "16:9"]).optional(), targetSec: z.number().optional() },
    _meta: APP_ONLY_META,
  },
  async ({ content, format, targetSec }) => {
    const analysis = store.analyzeMarkdown(content, { format, targetSec });
    return { content: [{ type: "text", text: `QA ${analysis.status}: ${analysis.totalWords} kata` }], structuredContent: { analysis } };
  }
);

server.registerTool(
  "app_save_draft_form",
  {
    title: "Persist Studio Form & TTS Config",
    description: "Persist user form & TTS settings on the server.",
    inputSchema: { draftForm: z.record(z.any()).optional(), ttsConfig: z.record(z.any()).optional() },
    _meta: APP_ONLY_META,
  },
  async ({ draftForm, ttsConfig }) => {
    const state = store.loadState();
    if (draftForm) state.draftForm = { ...state.draftForm, ...(draftForm as Partial<PersistedState["draftForm"]>) };
    if (ttsConfig) state.ttsConfig = { ...state.ttsConfig, ...(ttsConfig as Partial<TtsConfig>) };
    store.saveState(state);
    return { content: [{ type: "text", text: "State saved" }], structuredContent: { ok: true } };
  }
);

server.registerTool(
  "app_save_api_key",
  { title: "Save Gemini API Key Locally", description: "Save or clear GEMINI_API_KEY inside PLUGIN_DATA/secrets.json.", inputSchema: { apiKey: z.string() }, _meta: APP_ONLY_META },
  async ({ apiKey }) => {
    store.saveApiKeyLocal(apiKey);
    const status = store.getApiKeyStatus();
    return {
      content: [{ type: "text", text: status.hasApiKey ? "API key tersimpan." : "API key dihapus." }],
      structuredContent: { apiKeyStatus: status },
    };
  }
);

server.registerTool(
  "app_test_tts_voice",
  {
    title: "Audition Gemini TTS Voice",
    description: "Generate a short 1-sentence sample WAV in memory to audition a Gemini TTS voice.",
    inputSchema: { model: z.string(), voiceName: z.string(), sampleText: z.string().optional(), styleInstruction: z.string().optional() },
    _meta: APP_ONLY_META,
  },
  async (opts) => {
    try {
      const preview = await store.runTestTtsVoice(opts);
      return { content: [{ type: "text", text: `Sampel suara ${opts.voiceName} siap (${preview.durationSec} dtk).` }], structuredContent: preview };
    } catch (err) {
      return { isError: true, content: [{ type: "text", text: err instanceof Error ? err.message : String(err) }] };
    }
  }
);

server.registerTool(
  "app_generate_vo",
  {
    title: "Generate Full Project VO WAV",
    description: "Generate voice/voice.wav for the active project using Gemini TTS.",
    inputSchema: {
      projectDir: z.string(),
      model: z.string(),
      voiceName: z.string(),
      mode: z.enum(["precise_pauses", "single_pass"]).default("precise_pauses"),
      speedMode: z.enum(["1.0", "1.08", "1.15"]).default("1.0"),
      styleInstruction: z.string().optional(),
      overrideText: z.string().optional(),
      speakerVoices: z.record(z.string()).optional(),
      speakerStyles: z.record(z.string()).optional(),
    },
    _meta: APP_ONLY_META,
  },
  async (opts) => {
    try {
      const { result, activeProject, projects } = await store.runGenerateVo(opts);
      return {
        content: [{ type: "text", text: `VO tersimpan di ${result.wavPath} (${result.durationSec} dtk)` }],
        structuredContent: { result, activeProject, projects },
      };
    } catch (err) {
      return { isError: true, content: [{ type: "text", text: err instanceof Error ? err.message : String(err) }] };
    }
  }
);

server.registerTool(
  "app_read_audio_chunk",
  {
    title: "Stream Project Voice WAV Chunk",
    description: "Reads voice/voice.wav in safe <= 512 KB chunks for Blob playback in the GUI.",
    inputSchema: {
      projectDir: z.string(),
      offset: z.number().int().min(0).default(0),
      length: z.number().int().min(1024).max(524288).default(393216),
    },
    _meta: APP_ONLY_META,
  },
  async ({ projectDir, offset, length }) => {
    try {
      const res = store.readAudioChunk(projectDir, offset, length);
      return { content: [{ type: "text", text: `Chunk ${res.offset}..${res.nextOffset}/${res.totalBytes}` }], structuredContent: res };
    } catch (err) {
      return { isError: true, content: [{ type: "text", text: err instanceof Error ? err.message : String(err) }] };
    }
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
