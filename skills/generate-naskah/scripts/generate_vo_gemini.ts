#!/usr/bin/env bun
/**
 * CLI generator Voice-Over menggunakan Gemini Native TTS untuk proyek 3D Stickman.
 * Membaca VO_SHEET.md (atau SCRIPT.md) dari folder proyek dan menghasilkan `voice/voice.wav`
 * siap pakai untuk langkah `stt.py` dan produksi skill `3d-stickman`.
 *
 * Pemakaian:
 *   bun generate_vo_gemini.ts <folder-proyek> [--voice Charon] [--model gemini-3.8-flash-tts] [--mode precise_pauses|single_pass] [--speaker-voice BUDI=Puck]
 */

import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  DEFAULT_STYLE_INSTRUCTION,
  generateProjectVoWav,
  resolveDefaultVoiceWavPath,
  type TtsSpeedMode,
} from "../../../studio/server/gemini_tts.ts";

const args = process.argv.slice(2);
let projectDir: string | null = null;
let voice = "Charon";
let model = "gemini-3.8-flash-tts";
let mode: "precise_pauses" | "single_pass" = "precise_pauses";
let speedMode: TtsSpeedMode = "1.0";
let style = DEFAULT_STYLE_INSTRUCTION;
const speakerVoices: Record<string, string> = {};

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--voice" && args[i + 1]) voice = args[++i];
  else if (a === "--model" && args[i + 1]) model = args[++i];
  else if (a === "--mode" && args[i + 1]) mode = args[++i] as "precise_pauses" | "single_pass";
  else if (a === "--speed" && args[i + 1]) speedMode = args[++i] as TtsSpeedMode;
  else if (a === "--style" && args[i + 1]) style = args[++i];
  else if (a === "--speaker-voice" && args[i + 1]) {
    const pair = args[++i];
    const eq = pair.indexOf("=");
    if (eq > 0) {
      speakerVoices[pair.slice(0, eq).trim().toUpperCase()] = pair.slice(eq + 1).trim();
    }
  } else if (!a.startsWith("-")) projectDir = a;
}

if (!projectDir) {
  console.error(
    "Pemakaian: bun generate_vo_gemini.ts <folder-proyek> [--voice Charon] [--model gemini-3.8-flash-tts] [--mode precise_pauses|single_pass]"
  );
  process.exit(2);
}

const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "";
if (!apiKey) {
  console.error("GEMINI_API_KEY belum diset di environment variable (atau simpan lewat GUI 3D Stickman Studio).");
  process.exit(1);
}

const dir = resolve(projectDir);
const voPath = join(dir, "VO_SHEET.md");
const scriptPath = join(dir, "SCRIPT.md");
const srcPath = existsSync(voPath) ? voPath : scriptPath;

if (!existsSync(srcPath)) {
  console.error(`Tidak ditemukan VO_SHEET.md maupun SCRIPT.md di ${dir}`);
  process.exit(2);
}

const markdown = readFileSync(srcPath, "utf-8");
const outPath = resolveDefaultVoiceWavPath(dir);

console.log(`Menghasilkan VO dengan ${model} (suara: ${voice}, mode: ${mode})...`);
const res = await generateProjectVoWav({
  apiKey,
  markdown,
  outputWavPath: outPath,
  model,
  voiceName: voice,
  styleInstruction: style,
  mode,
  speedMode,
  speakerVoices,
});

console.log(`Selesai! Tersimpan di: ${res.wavPath}`);
if (res.isMultiSpeaker) {
  console.log(
    `Mode Multi-Speaker: ${res.speakersUsed.map((s) => `${s.speaker}=${s.voiceName} (${s.lines} baris)`).join(", ")}`
  );
  if (res.timelinePath) console.log(`Timeline Dialog : ${res.timelinePath}`);
}
console.log(`Durasi: ${res.durationSec} detik (~${res.frames30fps} frame @ 30 fps) | Kecepatan: ${res.wordsPerSec} kata/dtk (tempo ${res.appliedTempo}x) | Sample rate: ${res.sampleRate} Hz | Segmen: ${res.segmentsCount}`);
if (res.exceeds10Min) {
  console.warn("PERINGATAN: Durasi VO melebihi batas 10 menit (18.000 frame) skill 3d-stickman!");
}
