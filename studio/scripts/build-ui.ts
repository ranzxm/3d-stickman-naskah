#!/usr/bin/env bun
/**
 * Bundles ui/app.ts + ui/styles.css into a single self-contained HTML file
 * (`dist/studio.html`) with zero external network requests (100% CSP-clean).
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const STUDIO_ROOT = resolve(__dirname, "..");
const DIST_DIR = join(STUDIO_ROOT, "dist");

mkdirSync(DIST_DIR, { recursive: true });

const buildResult = await Bun.build({
  entrypoints: [join(STUDIO_ROOT, "ui", "app.ts")],
  target: "browser",
  format: "iife",
  minify: true,
});

if (!buildResult.success) {
  console.error("UI bundle failed:");
  for (const log of buildResult.logs) console.error(log);
  process.exit(1);
}

const jsBundle = (await buildResult.outputs[0].text()).replace(/<\/script/gi, "<\\/script");
const cssText = readFileSync(join(STUDIO_ROOT, "ui", "styles.css"), "utf-8").replace(/<\/style/gi, "<\\/style");

const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>3D Stickman Naskah Studio</title>
  <style>${cssText}</style>
</head>
<body>
  <div id="app"></div>
  <script>${jsBundle}</script>
</body>
</html>
`;

const outPath = join(DIST_DIR, "studio.html");
writeFileSync(outPath, html, "utf-8");
const kb = (Buffer.byteLength(html, "utf-8") / 1024).toFixed(1);
console.log(`Built ${outPath} (${kb} KiB)`);
