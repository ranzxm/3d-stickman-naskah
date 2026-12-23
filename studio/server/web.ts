#!/usr/bin/env bun
/**
 * Standalone Local Web Server for 3D Stickman Naskah Studio!
 * Lets you open the exact same 4-tab Studio GUI in any browser at http://127.0.0.1:3456
 * alongside OpenCode, Codex, Claude Code, or any other CLI/editor.
 *
 * Security:
 * - Binds strictly to 127.0.0.1 (loopback only)
 * - Blocks cross-origin POST requests
 * - Never sends raw API keys to the browser
 *
 * Usage:
 *   bun run web                     # default port 3456
 *   bun run web -- --port 4000      # custom port
 *   bun run web -- --open           # auto-open default browser
 */

import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  createStudioStore,
  DEFAULT_MUSIC_DIR,
  resolveDefaultDataDir,
  type PersistedState,
  type TtsConfig,
} from "./store.ts";
import { resolveDefaultVoiceWavPath } from "./gemini_tts.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const STUDIO_ROOT = resolve(__dirname, "..");

function parseCliOpts() {
  const args = process.argv.slice(2);
  let port = Number(process.env.PORT || 3456);
  let autoOpen = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--port" && args[i + 1]) port = Number(args[++i]);
    else if (args[i].startsWith("--port=")) port = Number(args[i].slice("--port=".length));
    else if (args[i] === "--open") autoOpen = true;
  }
  return { port: Number.isFinite(port) && port > 0 ? port : 3456, autoOpen };
}

const { port, autoOpen } = parseCliOpts();
const store = createStudioStore(resolveDefaultDataDir(STUDIO_ROOT), STUDIO_ROOT);

async function dispatchTool(name: string, args: Record<string, any>) {
  switch (name) {
    case "open_studio": {
      const { snapshot } = store.openStudioSnapshot(args);
      return { structuredContent: snapshot };
    }
    case "app_list_projects": {
      const state = store.loadState();
      return {
        structuredContent: {
          projects: store.listAllProjects(),
          draftForm: state.draftForm,
          ttsConfig: state.ttsConfig,
          apiKeyStatus: store.getApiKeyStatus(),
          defaultProjectsDir: store.PROJECTS_DIR,
          defaultMusicDir: DEFAULT_MUSIC_DIR,
        },
      };
    }
    case "app_load_project": {
      return { structuredContent: store.registerAndLoadProject(String(args.projectDir || "")) };
    }
    case "app_create_project": {
      const res = store.createStarterProject({
        title: String(args.title || "Proyek Baru"),
        format: args.format === "16:9" ? "16:9" : "9:16",
        targetSec: Number(args.targetSec) || 90,
        language: String(args.language || "Indonesia"),
        baseDir: typeof args.baseDir === "string" ? args.baseDir : undefined,
        scriptStyle: args.scriptStyle === "cerita_dialog" ? "cerita_dialog" : "dokumenter",
        storyGenre: typeof args.storyGenre === "string" ? args.storyGenre : undefined,
        charactersText: typeof args.charactersText === "string" ? args.charactersText : undefined,
      });
      return { structuredContent: { activeProject: res.activeProject, projects: res.projects } };
    }
    case "app_save_files": {
      return {
        structuredContent: store.saveProjectFiles({
          projectDir: String(args.projectDir || ""),
          scriptContent: typeof args.scriptContent === "string" ? args.scriptContent : undefined,
          voContent: typeof args.voContent === "string" ? args.voContent : undefined,
          syncVoFromScript: Boolean(args.syncVoFromScript),
        }),
      };
    }
    case "app_analyze_content": {
      const analysis = store.analyzeMarkdown(String(args.content || ""), {
        format: args.format === "16:9" || args.format === "9:16" ? args.format : undefined,
        targetSec: typeof args.targetSec === "number" ? args.targetSec : undefined,
      });
      return { structuredContent: { analysis } };
    }
    case "app_save_draft_form": {
      const state = store.loadState();
      if (args.draftForm && typeof args.draftForm === "object") {
        state.draftForm = { ...state.draftForm, ...(args.draftForm as Partial<PersistedState["draftForm"]>) };
      }
      if (args.ttsConfig && typeof args.ttsConfig === "object") {
        state.ttsConfig = { ...state.ttsConfig, ...(args.ttsConfig as Partial<TtsConfig>) };
      }
      store.saveState(state);
      return { structuredContent: { ok: true } };
    }
    case "app_save_api_key": {
      store.saveApiKeyLocal(String(args.apiKey || ""));
      return { structuredContent: { apiKeyStatus: store.getApiKeyStatus() } };
    }
    case "app_test_tts_voice": {
      const preview = await store.runTestTtsVoice({
        model: String(args.model || "gemini-3.8-flash-tts"),
        voiceName: String(args.voiceName || "Charon"),
        sampleText: typeof args.sampleText === "string" ? args.sampleText : undefined,
        styleInstruction: typeof args.styleInstruction === "string" ? args.styleInstruction : undefined,
      });
      return { structuredContent: preview };
    }
    case "app_generate_vo": {
      const { result, activeProject, projects } = await store.runGenerateVo({
        projectDir: String(args.projectDir || ""),
        model: typeof args.model === "string" ? args.model : undefined,
        voiceName: typeof args.voiceName === "string" ? args.voiceName : undefined,
        mode: args.mode === "single_pass" ? "single_pass" : "precise_pauses",
        speedMode: args.speedMode === "1.08" || args.speedMode === "1.15" ? args.speedMode : "1.0",
        styleInstruction: typeof args.styleInstruction === "string" ? args.styleInstruction : undefined,
        overrideText: typeof args.overrideText === "string" ? args.overrideText : undefined,
        speakerVoices:
          args.speakerVoices && typeof args.speakerVoices === "object"
            ? (args.speakerVoices as Record<string, string>)
            : undefined,
        speakerStyles:
          args.speakerStyles && typeof args.speakerStyles === "object"
            ? (args.speakerStyles as Record<string, string>)
            : undefined,
      });
      return { structuredContent: { result, activeProject, projects } };
    }
    case "app_read_audio_chunk": {
      const chunk = store.readAudioChunk(
        String(args.projectDir || ""),
        Number(args.offset) || 0,
        Number(args.length) || 393216
      );
      return { structuredContent: chunk };
    }
    default:
      return { isError: true, content: [{ type: "text", text: `Unknown tool: ${name}` }] };
  }
}

function isLocalOrigin(req: Request, expectedPort: number): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  return origin === `http://127.0.0.1:${expectedPort}` || origin === `http://localhost:${expectedPort}`;
}

const server = Bun.serve({
  hostname: "127.0.0.1",
  port,
  async fetch(req) {
    const url = new URL(req.url);

    if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
      return new Response(store.readUiHtml(), {
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
      });
    }

    if (req.method === "GET" && url.pathname === "/api/health") {
      return Response.json({ ok: true, dataDir: store.DATA_DIR, port });
    }

    if (req.method === "GET" && url.pathname === "/api/voice") {
      const dir = url.searchParams.get("dir");
      if (!dir) return new Response("Missing dir", { status: 400 });
      const wavPath = resolveDefaultVoiceWavPath(resolve(dir));
      if (!existsSync(wavPath)) return new Response("voice.wav not found", { status: 404 });
      return new Response(Bun.file(wavPath), {
        headers: { "Content-Type": "audio/wav", "Cache-Control": "no-store" },
      });
    }

    if (req.method === "POST" && url.pathname === "/api/tool") {
      if (!isLocalOrigin(req, port)) {
        return Response.json({ isError: true, content: [{ type: "text", text: "Forbidden cross-origin request" }] }, { status: 403 });
      }
      try {
        const body = (await req.json()) as { name?: string; arguments?: Record<string, any> };
        if (!body?.name) {
          return Response.json({ isError: true, content: [{ type: "text", text: "Missing tool name" }] }, { status: 400 });
        }
        const result = await dispatchTool(body.name, body.arguments || {});
        return Response.json(result);
      } catch (err) {
        return Response.json(
          { isError: true, content: [{ type: "text", text: err instanceof Error ? err.message : String(err) }] },
          { status: 500 }
        );
      }
    }

    return new Response("Not Found", { status: 404 });
  },
});

const studioUrl = `http://127.0.0.1:${server.port}`;
console.log(`3D Stickman Naskah Studio (Standalone Web GUI) berjalan di ${studioUrl}`);
console.log(`Data Dir: ${store.DATA_DIR}`);
console.log(`Tekan Ctrl+C untuk menghentikan.`);

if (autoOpen) {
  try {
    if (process.platform === "win32") Bun.spawn(["cmd", "/c", "start", "", studioUrl]);
    else if (process.platform === "darwin") Bun.spawn(["open", studioUrl]);
    else Bun.spawn(["xdg-open", studioUrl]);
  } catch {
    // ignore open failures
  }
}
