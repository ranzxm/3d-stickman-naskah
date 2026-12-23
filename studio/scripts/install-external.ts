#!/usr/bin/env bun
/**
 * Installer & Portable Exporter for 3D Stickman Naskah Studio.
 * Installs the 3 skills (`generate-naskah`, `bedah-naskah`, `ide-topik`) into
 * Codex (`~/.codex/skills`), OpenCode (`~/.config/opencode/skills`), or exports a
 * ready-to-use portable bundle with MCP config snippets & Web GUI launcher scripts.
 *
 * Usage:
 *   bun run scripts/install-external.ts --target codex
 *   bun run scripts/install-external.ts --target opencode
 *   bun run scripts/install-external.ts --target all
 *   bun run scripts/install-external.ts --target portable [--dest <dir>]
 *   (add --dry-run to preview without writing)
 */

import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const STUDIO_ROOT = resolve(__dirname, "..");
const PLUGIN_ROOT = resolve(STUDIO_ROOT, "..");
const SKILLS_SRC = join(PLUGIN_ROOT, "skills");
const RULES_SRC = join(PLUGIN_ROOT, "rules", "AGENTS.md");

const SKILL_NAMES = ["generate-naskah", "bedah-naskah", "ide-topik"];

function toPosix(p: string): string {
  return p.replace(/\\/g, "/");
}

function defaultSharedDataDir(): string {
  const agy = join(homedir(), ".gemini", "antigravity", "plugin_data", "3d-stickman-naskah");
  return existsSync(agy) ? agy : join(STUDIO_ROOT, "data");
}

function buildCodexSnippet(): string {
  const serverPath = toPosix(join(STUDIO_ROOT, "server", "index.ts"));
  const dataPath = toPosix(defaultSharedDataDir());
  return `# Tambahkan blok berikut ke ~/.codex/config.toml
[mcp_servers.stickman_studio]
command = "bun"
args = [
  "${serverPath}",
  "--data-dir",
  "${dataPath}"
]
`;
}

function buildOpenCodeSnippet(): string {
  const serverPath = toPosix(join(STUDIO_ROOT, "server", "index.ts"));
  const dataPath = toPosix(defaultSharedDataDir());
  return JSON.stringify(
    {
      mcp: {
        servers: {
          "3d-stickman-naskah": {
            type: "local",
            command: ["bun", serverPath, "--data-dir", dataPath],
          },
        },
      },
    },
    null,
    2
  );
}

function copySkillsTo(targetSkillsDir: string, dryRun: boolean) {
  console.log(`\n-> Menyalin 3 skill ke: ${targetSkillsDir}`);
  for (const name of SKILL_NAMES) {
    const src = join(SKILLS_SRC, name);
    const dst = join(targetSkillsDir, name);
    if (!existsSync(src)) {
      console.warn(`   [!] Dilewati (tidak ditemukan): ${src}`);
      continue;
    }
    console.log(`   ${dryRun ? "[DRY-RUN]" : "[COPY]"} ${name} -> ${dst}`);
    if (!dryRun) {
      mkdirSync(targetSkillsDir, { recursive: true });
      cpSync(src, dst, { recursive: true, force: true });
      // Patch relative imports inside scripts so they resolve cleanly from external skill dirs!
      const cliPath = join(dst, "scripts", "generate_vo_gemini.ts");
      if (existsSync(cliPath)) {
        const ttsAbs = toPosix(join(STUDIO_ROOT, "server", "gemini_tts.ts"));
        const raw = readFileSync(cliPath, "utf-8").replace(
          /from\s+"[^"]*gemini_tts\.ts"/,
          `from "${ttsAbs}"`
        );
        writeFileSync(cliPath, raw, "utf-8");
      }
      const analyzerCliPath = join(dst, "scripts", "analyze_script.ts");
      if (existsSync(analyzerCliPath)) {
        const analyzerAbs = toPosix(join(STUDIO_ROOT, "server", "analyzer.ts"));
        const raw = readFileSync(analyzerCliPath, "utf-8").replace(
          /from\s+"[^"]*analyzer\.ts"/,
          `from "${analyzerAbs}"`
        );
        writeFileSync(analyzerCliPath, raw, "utf-8");
      }
    }
  }
}

function exportPortableBundle(destDir: string, dryRun: boolean) {
  console.log(`\n-> Mengekspor paket portabel ke: ${destDir}`);
  const skillsDest = join(destDir, "skills");
  const configsDest = join(destDir, "configs");

  copySkillsTo(skillsDest, dryRun);

  const webScriptPath = toPosix(join(STUDIO_ROOT, "server", "web.ts"));
  const psLauncher = `# Jalankan Standalone Web GUI 3D Stickman Studio (http://127.0.0.1:3456)\nbun "${webScriptPath}" --open\n`;
  const shLauncher = `#!/usr/bin/env bash\nbun "${webScriptPath}" --open\n`;

  const guide = `# 3D Stickman Naskah Studio — Paket OpenCode / Codex

## 1. Jalankan Standalone Web GUI (Browser)
- Windows PowerShell: \`./start-studio-web.ps1\`
- macOS / Linux: \`bash ./start-studio-web.sh\`
- Atau langsung: \`bun "${webScriptPath}" --open\`
Lalu buka \`http://127.0.0.1:3456\` di browser (otomatis berbagi API key, proyek, dan pengaturan dengan Antigravity).

## 2. Pasang di Codex
1. Salin folder \`skills/*\` ke \`~/.codex/skills/\` (atau \`.agents/skills/\` di root proyek).
2. Gabungkan \`AGENTS.md\` ke \`AGENTS.md\` proyek Anda.
3. Tempel isi \`configs/codex.config.toml\` ke \`~/.codex/config.toml\`.

## 3. Pasang di OpenCode
1. Salin folder \`skills/*\` ke \`~/.config/opencode/skills/\` (atau \`.opencode/skills/\`).
2. Gabungkan \`AGENTS.md\` ke \`AGENTS.md\` proyek Anda.
3. Gabungkan blok \`mcp\` di \`configs/opencode.json\` ke \`opencode.json\` Anda.
`;

  if (dryRun) {
    console.log(`   [DRY-RUN] write ${join(destDir, "AGENTS.md")}`);
    console.log(`   [DRY-RUN] write ${join(configsDest, "codex.config.toml")}`);
    console.log(`   [DRY-RUN] write ${join(configsDest, "opencode.json")}`);
    console.log(`   [DRY-RUN] write ${join(destDir, "start-studio-web.ps1")}`);
    console.log(`   [DRY-RUN] write ${join(destDir, "README_PORTABLE.md")}`);
    return;
  }

  mkdirSync(configsDest, { recursive: true });
  if (existsSync(RULES_SRC)) {
    cpSync(RULES_SRC, join(destDir, "AGENTS.md"), { force: true });
  }
  writeFileSync(join(configsDest, "codex.config.toml"), buildCodexSnippet(), "utf-8");
  writeFileSync(join(configsDest, "opencode.json"), buildOpenCodeSnippet(), "utf-8");
  writeFileSync(join(destDir, "start-studio-web.ps1"), psLauncher, "utf-8");
  writeFileSync(join(destDir, "start-studio-web.sh"), shLauncher, "utf-8");
  writeFileSync(join(destDir, "README_PORTABLE.md"), guide, "utf-8");
  console.log("   [OK] Paket portabel selesai dibuat!");
}

// Parse CLI args
const args = process.argv.slice(2);
let target: "codex" | "opencode" | "all" | "portable" = "portable";
let destOverride: string | null = null;
let dryRun = false;

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--target" && args[i + 1]) target = args[++i] as typeof target;
  else if (a.startsWith("--target=")) target = a.slice("--target=".length) as typeof target;
  else if (a === "--dest" && args[i + 1]) destOverride = resolve(args[++i]);
  else if (a.startsWith("--dest=")) destOverride = resolve(a.slice("--dest=".length));
  else if (a === "--dry-run") dryRun = true;
}

if (target === "codex" || target === "all") {
  const codexSkills = destOverride && target === "codex" ? destOverride : join(homedir(), ".codex", "skills");
  copySkillsTo(codexSkills, dryRun);
  console.log("\n--- Snipet MCP untuk Codex (~/.codex/config.toml) ---\n" + buildCodexSnippet());
}

if (target === "opencode" || target === "all") {
  const ocSkills =
    destOverride && target === "opencode" ? destOverride : join(homedir(), ".config", "opencode", "skills");
  copySkillsTo(ocSkills, dryRun);
  console.log("\n--- Snipet MCP untuk OpenCode (opencode.json) ---\n" + buildOpenCodeSnippet());
}

if (target === "portable") {
  const outDir = destOverride ?? join(STUDIO_ROOT, "dist", "portable-bundle");
  exportPortableBundle(outDir, dryRun);
}

console.log("\nUntuk menjalankan GUI Standalone di browser (http://127.0.0.1:3456):");
console.log(`  bun "${toPosix(join(STUDIO_ROOT, "server", "web.ts"))}" --open`);
