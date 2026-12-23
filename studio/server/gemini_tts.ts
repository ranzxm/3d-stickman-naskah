/**
 * Gemini Native Text-to-Speech (TTS) engine for 3D Stickman Naskah.
 * - Keeps `parts[0].text` strictly verbatim (never speaks style instructions aloud)
 * - Passes locked narrator style via `parts[0].speechMetadata.style` (with clean fallback on 2.5)
 * - Uses `Math.max` for adjacent `[jeda]` markers (never stacks Beat 4 + Beat 5 pauses into 2s+)
 * - Trims leading/trailing dead silence per chunk before inserting exact mathematical pauses
 * - Batches up to 260 words per call (only splitting on dramatic pauses >= 1.0s like HENING)
 *   with RMS loudness matching across chunks for consistent timbre & presence
 * - Optional pitch-preserving `ffmpeg` `atempo` speed polish applied to speech BEFORE pause insertion
 */

import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

export const GEMINI_TTS_MODELS = [
  { id: "gemini-3.8-flash-tts", label: "Gemini 3.8 Flash TTS (Rekomendasi — Kualitas Studio)" },
  { id: "gemini-3.8-flash-lite-tts", label: "Gemini 3.8 Flash-Lite TTS (Cepat & Hemat)" },
  { id: "gemini-2.5-flash-preview-tts", label: "Gemini 2.5 Flash Preview TTS (Alternatif)" },
  { id: "gemini-2.5-pro-preview-tts", label: "Gemini 2.5 Pro Preview TTS (Alternatif Pro)" },
] as const;

export const GEMINI_VOICES = [
  { name: "Charon", desc: "Pria · Informatif & tenang (cocok narator dokumenter / deadpan)" },
  { name: "Kore", desc: "Wanita · Tegas & jernih (cocok storytelling faktual)" },
  { name: "Puck", desc: "Pria · Lincah & upbeat (sangat cocok Shorts 9:16 cepat)" },
  { name: "Orus", desc: "Pria · Mantap & berwibawa" },
  { name: "Aoede", desc: "Wanita · Santai & mengalir" },
  { name: "Fenrir", desc: "Pria · Ekspresif & dramatis" },
  { name: "Zephyr", desc: "Wanita · Cerah & segar" },
  { name: "Leda", desc: "Wanita · Muda & ramah" },
  { name: "Alnilam", desc: "Pria · Tegas & solid" },
  { name: "Achird", desc: "Pria · Ramah & komunikatif" },
  { name: "Gacrux", desc: "Wanita · Dewasa & tenang" },
  { name: "Iapetus", desc: "Pria · Jernih & artikulatif" },
  { name: "Umbriel", desc: "Pria · Santai & mengalir" },
  { name: "Vindemiatrix", desc: "Wanita · Lembut & hangat" },
  { name: "Sulafat", desc: "Wanita · Hangat & meyakinkan" },
  { name: "Sadaltager", desc: "Pria · Cerdas & berwawasan" },
  { name: "Callirrhoe", desc: "Wanita · Rileks & natural" },
  { name: "Enceladus", desc: "Pria · Halus & atmosferik" },
  { name: "Rasalgethi", desc: "Pria · Informatif & klasik" },
  { name: "Schedar", desc: "Pria · Stabil & merata" },
] as const;

export const DEFAULT_STYLE_INSTRUCTION =
  "natural, lively Indonesian storyteller, clear articulation, steady calm volume, tight conversational flow, dry deadpan delivery on irony, no theatrical word-stretching";

export type TtsSpeedMode = "1.0" | "1.08" | "1.15";
export type TtsSynthMode = "precise_pauses" | "single_pass";

const PAUSE_SPLIT_RE = /\[jeda\s+([0-9]+(?:[.,][0-9]+)?)\s*(?:s|dtk|detik)[^\]]*\]/gi;

export interface VoSegment {
  text: string;
  pauseAfterSec: number;
  beatHint: string;
  isExplicitPause: boolean;
}

/**
 * Extracts clean spoken segments & explicit pause durations from VO_SHEET.md or SCRIPT.md.
 * Adjacent pauses (e.g. Beat 4 ending `[jeda 0.6s]` + Beat 5 opening `[jeda 1.2s — HENING]`)
 * take `Math.max` instead of summing so silences stay crisp and accurate.
 */
export function parseVoSegments(markdown: string): VoSegment[] {
  const isVoSheet = /^#\s+Lembar\s+Rekam\s+VO/im.test(markdown);
  const segments: VoSegment[] = [];

  const pushTextWithPauses = (rawText: string, beatHint: string) => {
    const cleaned = rawText
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/\*\*/g, "")
      .replace(/[*_`~]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!cleaned) return;

    let lastIdx = 0;
    let m: RegExpExecArray | null;
    PAUSE_SPLIT_RE.lastIndex = 0;
    while ((m = PAUSE_SPLIT_RE.exec(cleaned)) !== null) {
      const before = cleaned.slice(lastIdx, m.index).replace(/\[[^\]]+\]/g, "").trim();
      const pauseSec = Math.min(2.5, Math.max(0.1, parseFloat(m[1].replace(",", "."))));
      if (before) {
        segments.push({ text: before, pauseAfterSec: pauseSec, beatHint, isExplicitPause: true });
      } else if (segments.length > 0) {
        // Adjacent pause (e.g., end of Beat 4 + start of Beat 5 HENING): use MAX, never SUM!
        const prev = segments[segments.length - 1];
        prev.pauseAfterSec = Math.max(prev.pauseAfterSec, pauseSec);
        prev.isExplicitPause = true;
      }
      lastIdx = m.index + m[0].length;
    }
    const tail = cleaned.slice(lastIdx).replace(/\[[^\]]+\]/g, "").trim();
    if (tail) {
      segments.push({ text: tail, pauseAfterSec: 0.22, beatHint, isExplicitPause: false });
    }
  };

  if (isVoSheet) {
    const splitIdx = markdown.search(/^##\s+.*Teks\s+VO/im);
    const body = splitIdx >= 0 ? markdown.slice(splitIdx).replace(/^##[^\n]*\n?/, "") : markdown;
    let currentBeat = "";
    let buf: string[] = [];
    const flush = () => {
      if (buf.length > 0) {
        pushTextWithPauses(buf.join(" "), currentBeat);
        buf = [];
      }
    };
    for (const rawLine of body.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line === "---" || line.startsWith("```") || line.startsWith("|")) continue;
      if (/^#{2,4}\s+/.test(line)) {
        flush();
        currentBeat = line.replace(/^#{2,4}\s+/, "").trim();
        continue;
      }
      if (line.startsWith("- **")) continue;
      buf.push(line.replace(/^>+\s*/, ""));
    }
    flush();
    return segments;
  }

  // Parse SCRIPT.md blockquotes (`> ...`)
  let currentBeat = "";
  let buf: string[] = [];
  let inBody = false;
  const flush = () => {
    if (buf.length > 0) {
      pushTextWithPauses(buf.join(" "), currentBeat);
      buf = [];
    }
  };

  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (/^##\s+.*(naskah|teks\s+vo)/i.test(line)) {
      inBody = true;
      continue;
    }
    if (inBody && /^##\s+.*(ringkasan|daftar\s+shot|catatan\s+akhir)/i.test(line)) {
      flush();
      inBody = false;
      continue;
    }
    if (/^#{2,4}\s+/.test(line)) {
      const h = line.replace(/^#{2,4}\s+/, "").trim();
      if (/\b(beat|hook|latar|eskalasi|gagal|lelucon|ironi|analogi|penjelasan|akibat|penutup|babak)\b/i.test(h)) {
        flush();
        currentBeat = h;
        inBody = true;
      }
      continue;
    }
    if (!inBody) continue;
    if (/^>\s*\*\*Konvensi:/i.test(line)) continue;
    if (line.startsWith(">")) {
      const vo = line.replace(/^>+/, "").trim();
      if (vo) buf.push(vo);
    }
  }
  flush();

  if (segments.length === 0 && markdown.trim()) {
    pushTextWithPauses(markdown, "Narasi");
  }
  return segments;
}

/**
 * Unwraps RIFF WAV if Gemini returns a wrapped WAV; otherwise parses raw L16 PCM metadata.
 */
export function extractRawPcm16Mono(
  rawBytes: Uint8Array,
  mimeType: string
): { pcm: Uint8Array; sampleRate: number } {
  if (
    rawBytes.length >= 44 &&
    rawBytes[0] === 0x52 &&
    rawBytes[1] === 0x49 &&
    rawBytes[2] === 0x46 &&
    rawBytes[3] === 0x46 &&
    rawBytes[8] === 0x57 &&
    rawBytes[9] === 0x41 &&
    rawBytes[10] === 0x56 &&
    rawBytes[11] === 0x45
  ) {
    const view = new DataView(rawBytes.buffer, rawBytes.byteOffset, rawBytes.byteLength);
    const sampleRate = view.getUint32(24, true) || 24000;
    let off = 12;
    while (off + 8 <= rawBytes.length) {
      const id = String.fromCharCode(rawBytes[off], rawBytes[off + 1], rawBytes[off + 2], rawBytes[off + 3]);
      const size = view.getUint32(off + 4, true);
      if (id === "data") {
        const end = Math.min(rawBytes.length, off + 8 + size);
        return { pcm: rawBytes.slice(off + 8, end), sampleRate };
      }
      off += 8 + size + (size % 2);
    }
    return { pcm: rawBytes.slice(44), sampleRate };
  }

  const rateMatch = mimeType.match(/rate=(\d+)/i);
  const sampleRate = rateMatch ? parseInt(rateMatch[1], 10) : 24000;
  const evenLen = rawBytes.length - (rawBytes.length % 2);
  return { pcm: evenLen === rawBytes.length ? rawBytes : rawBytes.slice(0, evenLen), sampleRate };
}

/**
 * Trims leading & trailing near-silence (< -42 dBFS) down to a tiny natural pad (25 ms)
 * so TTS tail silence never stacks uncontrollably with explicit `[jeda Xs]` pauses.
 */
export function trimSilencePcm16(
  pcm: Uint8Array,
  sampleRate: number,
  thresholdDb = -42,
  padMs = 25
): Uint8Array {
  const totalSamples = Math.floor(pcm.length / 2);
  if (totalSamples < 100) return pcm;

  const view = new DataView(pcm.buffer, pcm.byteOffset, pcm.byteLength);
  const thresholdAmp = Math.round(32767 * Math.pow(10, thresholdDb / 20));
  const padSamples = Math.round((sampleRate * padMs) / 1000);

  let firstActive = 0;
  for (let i = 0; i < totalSamples; i++) {
    if (Math.abs(view.getInt16(i * 2, true)) > thresholdAmp) {
      firstActive = i;
      break;
    }
  }

  let lastActive = totalSamples - 1;
  for (let i = totalSamples - 1; i >= firstActive; i--) {
    if (Math.abs(view.getInt16(i * 2, true)) > thresholdAmp) {
      lastActive = i;
      break;
    }
  }

  const start = Math.max(0, firstActive - padSamples);
  const end = Math.min(totalSamples, lastActive + padSamples + 1);
  return pcm.slice(start * 2, end * 2);
}

/**
 * Measures active-speech RMS amplitude (ignoring silent frames) for consistent chunk matching.
 */
function measureActiveRms(pcm: Uint8Array): number {
  const view = new DataView(pcm.buffer, pcm.byteOffset, pcm.byteLength);
  const n = Math.floor(pcm.length / 2);
  let sumSq = 0;
  let count = 0;
  const gate = 220; // ~ -43 dBFS
  for (let i = 0; i < n; i++) {
    const s = view.getInt16(i * 2, true);
    if (Math.abs(s) > gate) {
      sumSq += s * s;
      count += 1;
    }
  }
  return count > 0 ? Math.sqrt(sumSq / count) : 0;
}

/**
 * Gently scales `pcm` loudness to match `targetRms` (clamped to ±4 dB, true-peak safe at -1.2 dBFS)
 * so stitched chunks share identical vocal weight and presence.
 */
export function matchRmsPcm16(pcm: Uint8Array, targetRms: number): Uint8Array {
  if (targetRms <= 0) return pcm;
  const curRms = measureActiveRms(pcm);
  if (curRms <= 0) return pcm;

  let gain = targetRms / curRms;
  // Clamp gain to ±4 dB (0.63x .. 1.58x)
  gain = Math.max(0.63, Math.min(1.58, gain));
  if (Math.abs(gain - 1.0) < 0.03) return pcm;

  const out = new Uint8Array(pcm);
  const view = new DataView(out.buffer, out.byteOffset, out.byteLength);
  const n = Math.floor(out.length / 2);

  // Prevent peak clipping above -1.2 dBFS (~28500)
  let maxAbs = 0;
  for (let i = 0; i < n; i++) {
    const a = Math.abs(view.getInt16(i * 2, true));
    if (a > maxAbs) maxAbs = a;
  }
  if (maxAbs * gain > 28500) {
    gain = 28500 / maxAbs;
  }

  for (let i = 0; i < n; i++) {
    const scaled = Math.round(view.getInt16(i * 2, true) * gain);
    view.setInt16(i * 2, Math.max(-32768, Math.min(32767, scaled)), true);
  }
  return out;
}

/**
 * Applies a tiny 6 ms fade-in / fade-out ramp to prevent pops/clicks between stitched segments.
 */
export function applyEdgeFadePcm16(pcm: Uint8Array, sampleRate: number, fadeMs = 6): Uint8Array {
  const out = new Uint8Array(pcm);
  const view = new DataView(out.buffer, out.byteOffset, out.byteLength);
  const totalSamples = Math.floor(out.length / 2);
  const fadeSamples = Math.min(Math.floor(totalSamples / 4), Math.round((sampleRate * fadeMs) / 1000));

  for (let i = 0; i < fadeSamples; i++) {
    const gain = i / fadeSamples;
    const sStart = view.getInt16(i * 2, true);
    view.setInt16(i * 2, Math.round(sStart * gain), true);

    const endIdx = totalSamples - 1 - i;
    const sEnd = view.getInt16(endIdx * 2, true);
    view.setInt16(endIdx * 2, Math.round(sEnd * gain), true);
  }
  return out;
}

/**
 * Encodes 16-bit signed little-endian mono PCM into a standard RIFF WAV buffer.
 */
export function encodeWavPcm16Mono(pcm: Uint8Array, sampleRate = 24000): Uint8Array {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcm.length;

  const buf = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buf);
  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  new Uint8Array(buf, 44).set(pcm);
  return new Uint8Array(buf);
}

/**
 * Applies pitch-preserving speed adjustment (via `ffmpeg` `atempo`) to one speech chunk
 * BEFORE pause insertion so explicit `HENING 1.2s` stays mathematically exact.
 * Gracefully falls back to original PCM if `ffmpeg` is unavailable.
 */
export async function applyTempoPcm16(
  pcm: Uint8Array,
  sampleRate: number,
  tempo: number
): Promise<Uint8Array> {
  if (Math.abs(tempo - 1.0) < 0.025) return pcm;
  const clamped = Math.max(0.75, Math.min(1.38, tempo));
  const stamp = `${process.pid}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const inFile = join(tmpdir(), `stickman_in_${stamp}.wav`);
  const outFile = join(tmpdir(), `stickman_out_${stamp}.wav`);

  try {
    writeFileSync(inFile, encodeWavPcm16Mono(pcm, sampleRate));
    const proc = Bun.spawn(
      [
        "ffmpeg",
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-i",
        inFile,
        "-filter:a",
        `atempo=${clamped.toFixed(4)}`,
        "-ar",
        String(sampleRate),
        "-ac",
        "1",
        "-c:a",
        "pcm_s16le",
        outFile,
      ],
      { stdout: "ignore", stderr: "pipe" }
    );
    const code = await proc.exited;
    if (code !== 0 || !existsSync(outFile)) return pcm;
    const outWav = new Uint8Array(readFileSync(outFile));
    const { pcm: processed } = extractRawPcm16Mono(outWav, "audio/wav");
    return processed;
  } catch {
    return pcm;
  } finally {
    try {
      if (existsSync(inFile)) unlinkSync(inFile);
    } catch {}
    try {
      if (existsSync(outFile)) unlinkSync(outFile);
    } catch {}
  }
}

/**
 * Concatenates multiple PCM buffers with trimmed tails, matched RMS loudness,
 * 6 ms anti-click edge fades, and exact silence buffers between them.
 */
export function concatPcmWithPauses(
  parts: Array<{ pcm: Uint8Array; pauseAfterSec: number }>,
  sampleRate: number
): Uint8Array {
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  let referenceRms = 0;

  parts.forEach((part, idx) => {
    let cleaned = trimSilencePcm16(part.pcm, sampleRate, -42, 25);
    if (idx === 0) {
      referenceRms = measureActiveRms(cleaned);
    } else if (referenceRms > 0) {
      cleaned = matchRmsPcm16(cleaned, referenceRms);
    }
    const smoothed = applyEdgeFadePcm16(cleaned, sampleRate, 6);
    chunks.push(smoothed);
    totalBytes += smoothed.length;

    // Subtract the 50 ms combined pad (25 ms tail + 25 ms next head) so acoustic silence matches exact target!
    const rawPause = idx === parts.length - 1 ? Math.max(0.08, Math.min(part.pauseAfterSec, 0.25)) : part.pauseAfterSec;
    const exactGapSec = idx === parts.length - 1 ? rawPause : Math.max(0, rawPause - 0.05);
    if (exactGapSec > 0) {
      const silenceSamples = Math.round(exactGapSec * sampleRate);
      const silenceBuf = new Uint8Array(silenceSamples * 2);
      chunks.push(silenceBuf);
      totalBytes += silenceBuf.length;
    }
  });

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.length;
  }
  return merged;
}

const MODEL_FALLBACK_MAP: Record<string, string> = {
  "gemini-3.8-flash-tts": "gemini-3.8-flash-lite-tts",
  "gemini-2.5-pro-preview-tts": "gemini-2.5-flash-preview-tts",
};

/**
 * Calls the Gemini API TTS endpoint (`v1beta/models/<model>:generateContent`) for one text chunk.
 * Keeps `parts[0].text` strictly verbatim (ONLY spoken words) and passes delivery direction via
 * `parts[0].speechMetadata.style` (with automatic clean fallback to pure verbatim text if a legacy
 * 2.5 preview endpoint rejects `speechMetadata`, so style instructions are NEVER spoken aloud).
 * When `autoFallback` is enabled (default true), automatically falls back to the paired lighter
 * model on the same API key if HTTP 429 rate/quota limit is returned.
 */
export async function callGeminiTtsOnce(opts: {
  apiKey: string;
  model: string;
  voiceName: string;
  text: string;
  styleInstruction?: string;
  autoFallback?: boolean;
}): Promise<{ pcm: Uint8Array; sampleRate: number; mimeType: string; resolvedModel: string; fallbackFrom?: string }> {
  const modelClean = opts.model.trim().replace(/^models\//, "");
  const styleClean = opts.styleInstruction?.trim() || "";
  const allowFallback = opts.autoFallback !== false;

  const invokeModel = async (targetModel: string) => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent`;
    const isLegacy25 = /^gemini-2\.5-/i.test(targetModel);

    const sendRequest = async (includeSpeechMetadata: boolean) => {
      const part: Record<string, unknown> = { text: opts.text.trim() };
      if (includeSpeechMetadata && styleClean) {
        part.speechMetadata = { style: styleClean };
      }
      const payload = {
        contents: [{ role: "user", parts: [part] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: opts.voiceName.trim() || "Charon",
              },
            },
          },
        },
      };

      return fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": opts.apiKey.trim(),
        },
        body: JSON.stringify(payload),
      });
    };

    let resp = await sendRequest(!isLegacy25 && Boolean(styleClean));

    if (!resp.ok && resp.status === 400 && !isLegacy25 && styleClean) {
      const errText = await resp.text();
      if (/speechMetadata|Unknown name/i.test(errText)) {
        resp = await sendRequest(false);
      } else {
        throw new Error(`Gemini TTS HTTP 400: ${errText.slice(0, 300)}`);
      }
    }

    return resp;
  };

  let activeModel = modelClean;
  let fallbackFrom: string | undefined;
  let resp = await invokeModel(activeModel);

  // Automatic single-key fallback to paired lighter TTS model on HTTP 429
  if (resp.status === 429 && allowFallback && MODEL_FALLBACK_MAP[activeModel]) {
    fallbackFrom = activeModel;
    activeModel = MODEL_FALLBACK_MAP[activeModel];
    resp = await invokeModel(activeModel);
  }

  if (!resp.ok) {
    let detail = "";
    try {
      const errJson = (await resp.json()) as { error?: { message?: string; status?: string } };
      detail = errJson?.error?.message || JSON.stringify(errJson).slice(0, 300);
    } catch {
      detail = (await resp.text()).slice(0, 300);
    }
    throw new Error(`Gemini TTS HTTP ${resp.status} (${activeModel}): ${detail}`);
  }

  const data = (await resp.json()) as {
    candidates?: Array<{
      content?: {
        parts?: Array<{
          inlineData?: { mimeType?: string; data?: string };
          inline_data?: { mime_type?: string; data?: string };
        }>;
      };
      finishReason?: string;
    }>;
  };

  const parts = data.candidates?.[0]?.content?.parts ?? [];
  const audioPart = parts.find((p) => p.inlineData?.data || p.inline_data?.data);
  const b64 = audioPart?.inlineData?.data || audioPart?.inline_data?.data;
  const mimeType = audioPart?.inlineData?.mimeType || audioPart?.inline_data?.mime_type || "audio/L16; rate=24000";

  if (!b64) {
    const reason = data.candidates?.[0]?.finishReason || "UNKNOWN";
    throw new Error(`Gemini TTS tidak mengembalikan data audio (finishReason: ${reason}).`);
  }

  const rawBytes = new Uint8Array(Buffer.from(b64, "base64"));
  const { pcm, sampleRate } = extractRawPcm16Mono(rawBytes, mimeType);
  return { pcm, sampleRate, mimeType, resolvedModel: activeModel, fallbackFrom };
}

export interface GenerateVoResult {
  wavPath: string;
  durationSec: number;
  frames30fps: number;
  sampleRate: number;
  bytes: number;
  segmentsCount: number;
  wordsPerSec: number;
  appliedTempo: number;
  model: string;
  fallbackFrom?: string;
  voiceName: string;
  mode: TtsSynthMode;
  speedMode: TtsSpeedMode;
  exceeds10Min: boolean;
}

/**
 * Generates `voice/voice.wav` from markdown (VO_SHEET.md or SCRIPT.md) using Gemini TTS.
 */
export async function generateProjectVoWav(opts: {
  apiKey: string;
  markdown: string;
  outputWavPath: string;
  model?: string;
  voiceName?: string;
  styleInstruction?: string;
  mode?: TtsSynthMode;
  speedMode?: TtsSpeedMode;
}): Promise<GenerateVoResult> {
  const model = opts.model?.trim() || "gemini-3.8-flash-tts";
  const voiceName = opts.voiceName?.trim() || "Charon";
  const styleInstruction = opts.styleInstruction ?? DEFAULT_STYLE_INSTRUCTION;
  const mode = opts.mode ?? "precise_pauses";
  const speedMode: TtsSpeedMode = opts.speedMode ?? "1.0";

  const segments = parseVoSegments(opts.markdown);
  if (segments.length === 0) {
    throw new Error("Tidak ada teks VO yang bisa disintesis dari naskah.");
  }

  const totalWordCount = segments
    .map((s) => s.text.match(/[A-Za-zÀ-ÖØ-öø-ÿ0-9]+/g)?.length ?? 0)
    .reduce((a, b) => a + b, 0);

  let rawParts: Array<{ pcm: Uint8Array; pauseAfterSec: number }> = [];
  let sampleRate = 24000;
  let synthCount = 0;
  let usedModel = model;
  let fallbackFrom: string | undefined;

  if (mode === "single_pass") {
    const combinedText = segments
      .map((s) => (s.pauseAfterSec >= 0.9 ? `${s.text}\n\n...` : s.text))
      .join("\n\n");
    const res = await callGeminiTtsOnce({
      apiKey: opts.apiKey,
      model: usedModel,
      voiceName,
      text: combinedText,
      styleInstruction,
    });
    sampleRate = res.sampleRate;
    usedModel = res.resolvedModel;
    if (res.fallbackFrom) fallbackFrom = res.fallbackFrom;
    rawParts = [{ pcm: res.pcm, pauseAfterSec: 0.1 }];
    synthCount = 1;
  } else {
    // Smart consistent batching:
    // Keep up to 260 words in ONE continuous API call so voice timbre stays rock-steady,
    // splitting ONLY at dramatic pauses >= 1.0s (e.g. Beat 5 HENING 1.2s) or long-form 260-word bounds!
    const batches: VoSegment[] = [];
    for (const seg of segments) {
      const prev = batches[batches.length - 1];
      const prevWords = prev ? (prev.text.match(/[A-Za-zÀ-ÖØ-öø-ÿ0-9]+/g)?.length ?? 0) : 0;
      const segWords = seg.text.match(/[A-Za-zÀ-ÖØ-öø-ÿ0-9]+/g)?.length ?? 0;
      const shouldKeepMerged = prev && prev.pauseAfterSec < 0.95 && prevWords + segWords <= 260;
      if (shouldKeepMerged) {
        prev.text = `${prev.text}\n${seg.text}`;
        prev.pauseAfterSec = seg.pauseAfterSec;
        prev.isExplicitPause = seg.isExplicitPause;
      } else {
        batches.push({ ...seg });
      }
    }

    // Use ONE locked style across all chunks (prevents vocal proximity/timbre jumps between chunks!)
    const lockedStyle = styleInstruction.trim();
    for (const batch of batches) {
      const res = await callGeminiTtsOnce({
        apiKey: opts.apiKey,
        model: usedModel,
        voiceName,
        text: batch.text,
        styleInstruction: lockedStyle,
      });
      sampleRate = res.sampleRate;
      usedModel = res.resolvedModel;
      if (res.fallbackFrom) fallbackFrom = res.fallbackFrom;
      rawParts.push({ pcm: res.pcm, pauseAfterSec: batch.pauseAfterSec });
      synthCount += 1;
    }
  }

  // Trim silences cleanly; keep speech at 1.0x natural speed unless user explicitly picks a manual speed boost
  const trimmedParts = rawParts.map((p) => ({
    pcm: trimSilencePcm16(p.pcm, sampleRate, -42, 25),
    pauseAfterSec: p.pauseAfterSec,
  }));

  const parsedSpeed = parseFloat(speedMode);
  const appliedTempo = Number.isFinite(parsedSpeed) && parsedSpeed > 1.01 ? Math.min(1.2, parsedSpeed) : 1.0;

  // Apply pitch-preserving atempo per speech chunk BEFORE inserting exact HENING silences
  const tempoAdjustedParts =
    Math.abs(appliedTempo - 1.0) >= 0.025
      ? await Promise.all(
          trimmedParts.map(async (p) => ({
            pcm: await applyTempoPcm16(p.pcm, sampleRate, appliedTempo),
            pauseAfterSec: p.pauseAfterSec,
          }))
        )
      : trimmedParts;

  const finalPcm = concatPcmWithPauses(tempoAdjustedParts, sampleRate);
  const wavBytes = encodeWavPcm16Mono(finalPcm, sampleRate);
  const outDir = dirname(opts.outputWavPath);
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
  writeFileSync(opts.outputWavPath, wavBytes);

  const durationSec = Math.round((finalPcm.length / 2 / sampleRate) * 100) / 100;
  const frames30fps = Math.round(durationSec * 30);
  const wordsPerSec = durationSec > 0 ? Math.round((totalWordCount / durationSec) * 100) / 100 : 0;

  return {
    wavPath: opts.outputWavPath,
    durationSec,
    frames30fps,
    sampleRate,
    bytes: wavBytes.length,
    segmentsCount: synthCount,
    wordsPerSec,
    appliedTempo: Math.round(appliedTempo * 100) / 100,
    model: usedModel,
    fallbackFrom,
    voiceName,
    mode,
    speedMode,
    exceeds10Min: durationSec > 600,
  };
}

/**
 * Generates a short 1-sentence voice preview in memory (for auditioning voices in Studio GUI).
 */
export async function generateVoicePreviewWav(opts: {
  apiKey: string;
  model?: string;
  voiceName?: string;
  sampleText?: string;
  styleInstruction?: string;
}): Promise<{ wavBase64: string; durationSec: number; sampleRate: number; model: string; fallbackFrom?: string }> {
  const sampleText =
    opts.sampleText?.trim() ||
    "Tahun 1628, Swedia membangun kapal perang paling megah di dunia. Sayangnya, kapal itu tenggelam sebelum sempat keluar dari pelabuhan.";
  const res = await callGeminiTtsOnce({
    apiKey: opts.apiKey,
    model: opts.model?.trim() || "gemini-3.8-flash-tts",
    voiceName: opts.voiceName?.trim() || "Charon",
    text: sampleText,
    styleInstruction: opts.styleInstruction ?? DEFAULT_STYLE_INSTRUCTION,
  });
  const trimmed = trimSilencePcm16(res.pcm, res.sampleRate, -42, 25);
  const wavBytes = encodeWavPcm16Mono(applyEdgeFadePcm16(trimmed, res.sampleRate, 6), res.sampleRate);
  const durationSec = Math.round((trimmed.length / 2 / res.sampleRate) * 100) / 100;
  return {
    wavBase64: Buffer.from(wavBytes).toString("base64"),
    durationSec,
    sampleRate: res.sampleRate,
    model: res.resolvedModel,
    fallbackFrom: res.fallbackFrom,
  };
}

export function resolveDefaultVoiceWavPath(projectDir: string): string {
  return join(projectDir, "voice", "voice.wav");
}
