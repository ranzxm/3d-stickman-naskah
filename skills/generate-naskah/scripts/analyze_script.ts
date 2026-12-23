#!/usr/bin/env bun
/**
 * CLI Validator & Spectacle QA Analyzer untuk naskah 3D Stickman (SCRIPT.md / VO_SHEET.md).
 * Memakai engine bersama `studio/server/analyzer.ts` agar hasil QA di CLI dan Studio GUI 100% identik.
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { analyzeMarkdown, type AnalysisResult } from "../../../studio/server/analyzer.ts";

function printReport(filePath: string, res: AnalysisResult) {
  const d = res.durationSec;
  const f = res.frames30fps;
  const sp = res.spectacle;
  const dlg = res.dialogue;
  console.log(`=== QA Naskah 3D Stickman v2.1 [${res.status}] ===`);
  console.log(`Berkas        : ${filePath} (${res.mode} · ${res.scriptStyle === "cerita_dialog" ? "Cerita & Dialog" : "Dokumenter 1 Narator"})`);
  console.log(`Format        : ${res.format}${res.targetSec ? ` | Target: ${Math.round(res.targetSec)} dtk` : ""}`);
  console.log(`Kata VO       : ${res.totalWords} kata | Jeda: ${res.totalPausesSec} dtk | Kata Pemicu: ${res.totalCueWords}`);
  console.log(`Estimasi      : ${d.fast_3_7_wps} dtk (cepat) | ${d.ideal_3_0_wps} dtk (ideal @3.0 kata/dtk) | ${d.slow_2_5_wps} dtk (lambat)`);
  console.log(`Frame (30fps) : ~${f.ideal} frame ideal (batas keras: ${f.limit} frame / 10 menit)`);
  if (dlg.speakers.length > 0) {
    const spkSummary = dlg.speakers
      .map((s) => `${s.name} (${s.lines} baris/${s.words}k → ${s.suggestedVoice})`)
      .join(", ");
    console.log(`Pembicara     : ${dlg.speakers.length} suara [${spkSummary}]`);
  }
  if (res.mode === "SCRIPT") {
    if (res.scriptStyle === "dokumenter" || res.facts.present) {
      console.log(`Fakta & Sumber: ${res.facts.verified}/${res.facts.total} terverifikasi | Babak: ${res.babakCount || 1}`);
    } else {
      console.log(`Mode Cerita   : Fiksi/Dialog (${dlg.narratorLines} narasi, ${dlg.characterLines} dialog tokoh) | Babak: ${res.babakCount || 1}`);
    }
    console.log(
      `Skor Visual   : ${sp.score}/100 [${sp.grade}] | Shot: ${sp.shotCount} (min ${sp.recommendedMinShots}) | KICKS: ${sp.kicksCount} | Efek fx*: ${sp.uniqueFx.length} | Karakter: ${sp.characterVarietyCues.length}/6`
    );
    if (sp.cinematicCues.length > 0) console.log(`  Kamera/Skala: ${sp.cinematicCues.join(", ")}`);
    if (sp.characterVarietyCues.length > 0) console.log(`  Keragaman   : ${sp.characterVarietyCues.join(", ")}`);
  }

  if (res.beats.length > 0) {
    console.log("\nRincian per Beat:");
    for (const b of res.beats) {
      console.log(`  - ${b.heading}: ${b.words} kata, jeda ${b.pausesSec}s, ~${b.estSecIdeal}s, ${b.cueWords} kata pemicu`);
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

const args = process.argv.slice(2);
let scriptPath: string | null = null;
let fmtOverride: "9:16" | "16:9" | undefined;
let targetOverride: number | undefined;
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

const content = readFileSync(resolved, "utf-8");
const result = analyzeMarkdown(content, { format: fmtOverride, targetSec: targetOverride });

if (jsonMode) {
  console.log(JSON.stringify({ file: resolved, ...result }, null, 2));
} else {
  printReport(resolved, result);
}

if (result.errors.length > 0) process.exit(1);
if (strictMode && result.warnings.length > 0) process.exit(1);
process.exit(0);
