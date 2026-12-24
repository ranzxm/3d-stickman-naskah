# 3D Stickman Naskah (`3d-stickman-naskah` v3.0)

Plugin Antigravity khusus **Praproduksi** (*3D Skenario Studio*) untuk meriset, merancang, menulis, dan mengaudit naskah cerita video kartun yang 100% sinkron dengan repo produksi pendamping **[`ranzxm/3d-stickman` v3.0](https://github.com/ranzxm/3d-stickman)** (Dual Visual Style: **`stylized3d`** Dunia 3D Stylized PBR tanpa Blender + Karakter Kartun 2D Vektor Modern `cartoon.ts` 13 pose termasuk `sit`/`drive`/`sleep` + `helmet`, maupun **`toon2d`** klasik ala *Kapal Vasa 1628* + aset `.glb`).

> **Arsitektur 2 Repo Terpisah & Sinkron (v3.0):**
> - **`ranzxm/3d-stickman-naskah`** *(repo ini)* — Praproduksi: riset ide 18 niche + 8 genre cerita, `SCRIPT.md` v3.0, `VO_SHEET.md`, Studio GUI (Katalog Mesin 8 Kategori), QA Analyzer v3.0, & Gemini TTS Multi-Speaker (ringan, hanya butuh Bun).
> - **[`ranzxm/3d-stickman`](https://github.com/ranzxm/3d-stickman)** — Produksi & Render 3D: mesin Three.js + Remotion v3.0 (`cartoon.ts` 2-Pass Union + 2-Bone IK + 11 rambut/helm + 13 pose `sit`/`drive`/`sleep` + `barefoot`, `core.ts` klasik 40 rambut/topi + 23 pakaian + 32 prop + `diverseFolk()` + 37 `fx*` termasuk `fxZzz`, 5 preset cahaya `day`/`golden`/`overcast`/`night`/`space`, `sets/` terrain/water/foliage/weather, `.glb`, & `mixer.py` 5 genre musik).

## Apa yang Tersedia di Plugin Ini?

| Komponen | Nama | Fungsi |
| :--- | :--- | :--- |
| **MCP App & Web GUI** | `3D Stickman Studio` (`open_studio` / `bun run web`) | Antarmuka 4 tab di **side pane (`+`)**, **sidebar kiri**, & **browser (`localhost:3456`)**: Form Generator (**Dokumenter 1 Narator** + **Cerita & Dialog Narator + Tokoh**, 18 niche + 8 genre cerita) & Kalkulator Pacing, Editor `SCRIPT.md`/`VO_SHEET.md` + **Spectacle & Character Diversity QA v3.0**, **VO & Gemini TTS (Single & Multi-Speaker + Pemetaan Suara Per Tokoh)** + Ekspor 1-Klik Google AI Studio, serta **Katalog Mesin 8 Kategori v3.0** (termasuk Kartun 2D Modern `cartoon.ts`). |
| **MCP Tool TTS** | `generate_vo_gemini` | Generate audio Voice-Over AI (`voice/voice.wav`, 24 kHz PCM WAV) memakai Gemini Native TTS (`gemini-3.8-flash-tts`, auto-fallback ke `flash-lite` pada 429) dengan jeda presisi untuk `[jeda Xs]` & `HENING` — otomatis mendukung **Multi-Speaker** (suara berbeda per tokoh + `voice/dialogue_timeline.json`) bila ada tag `[NARATOR]:` / `[TOKOH]:`. |
| **Skill** | `generate-naskah` | Tulis `SCRIPT.md` v3.0 (*Shot-by-Shot Director's Blueprint*, Dual Style `stylized3d`/`toon2d`, karakter anti-monoton, Kontrak Produksi `3d-stickman` v3.0) + `VO_SHEET.md` — baik **Mode Dokumenter (1 Narator, fakta bersumber)** maupun **Mode Cerita & Dialog (Narator + Multi-Tokoh)**. |
| **Skill** | `bedah-naskah` | Audit, upgrade visual/karakter, atau tandai beat naskah draft / transkrip VO / naskah dialog existing agar memenuhi standar sinematik `3d-stickman`. |
| **Skill** | `ide-topik` | Riset & pitch 3–5 ide kisah nyata (18 niche + kustom) atau ide **Cerita & Dialog** (8 genre fiksi/komedi/petualangan) berintensitas visual tinggi. |
| **Validator** | `analyze_script.ts` | Validasi durasi/frame (30 fps), 8 beat, fakta bersumber, bebas teks layar, **Skor Intensitas Visual & Variasi Karakter (0–100)**, serta generator perintah `stt.py`. |
| **Rule** | `rules/AGENTS.md` | Menjaga konsistensi aturan emas `3d-stickman` setiap kali mengerjakan naskah. |

## Output yang Dihasilkan

Setiap pembuatan naskah menghasilkan dua berkas utama di folder proyek film:

1. **`SCRIPT.md`** — Langsung kompatibel dengan Langkah 1 di skill `3d-stickman`:
   - Tabel fakta & sumber terverifikasi
   - Blueprint produksi (format 9:16/16:9, set 3D reusable, properti hero prosedural, daftar tokoh dengan `Outfit`/`Build`/topi native `toon.ts`, palet musik & SFX native `instruments.py`/`sfx_gen.py`)
   - Naskah lengkap per beat (dan per babak untuk video 3–10 menit) beserta penanda **kata pemicu (`**kata**`)**, `FLASH_AT`, `XFADE`, `KICKS`, ekspresi native `toon.ts`, dan momen **HENING** punchline
2. **`VO_SHEET.md`** — Lembar baca bersih khusus untuk rekaman Voice-Over (tanpa anotasi teknis yang mengganggu bacaan), dilengkapi tanda jeda, panduan pelafalan kata sulit, dan perintah `scripts/stt.py` siap salin.

## Contoh Prompt

- *"Buatkan naskah 3D Stickman 9:16 (90 detik) tentang kegagalan Jembatan Tacoma Narrows 1940."*
- *"Buat naskah YouTube 16:9 durasi 5 menit (3 babak) tentang Great Emu War Australia 1932."*
- *"Carikan 5 ide cerita sejarah gagal yang kocak dan cocok dibuat video 3D Stickman."*
- *"Ini transkrip VO saya yang sudah direkam — tolong tandai beat-nya ke SCRIPT.md untuk 3d-stickman."*

---

## Instalasi dari GitHub (Antigravity)

Pastikan [**Bun**](https://bun.sh) sudah terpasang, lalu clone langsung ke folder plugin global Antigravity dan pasang dependensi Studio-nya:

```powershell
git clone https://github.com/ranzxm/3d-stickman-naskah.git "$env:USERPROFILE\.gemini\config\plugins\3d-stickman-naskah"
cd "$env:USERPROFILE\.gemini\config\plugins\3d-stickman-naskah\studio"
bun install
bun run build:ui
```

*(macOS / Linux: ganti tujuan clone menjadi `~/.gemini/config/plugins/3d-stickman-naskah`.)*

---

## Pemakaian di Luar Antigravity (Standalone Web GUI + OpenCode / Codex)

### 1. Buka GUI Standalone di Browser (`http://127.0.0.1:3456`)
Jalankan dari folder `studio/` (otomatis berbagi `GEMINI_API_KEY`, daftar proyek, dan pengaturan dengan Antigravity):
```powershell
cd "$env:USERPROFILE\.gemini\config\plugins\3d-stickman-naskah\studio"
bun run web:open
```

### 2. Pasang Skill & Konfigurasi MCP untuk Codex / OpenCode
- **Pasang langsung ke Codex** (`~/.codex/skills` + cetak snipet `config.toml`):
  ```powershell
  bun run install:codex
  ```
- **Pasang langsung ke OpenCode** (`~/.config/opencode/skills` + cetak snipet `opencode.json`):
  ```powershell
  bun run install:opencode
  ```
- **Ekspor paket portabel lengkap** (berisi `skills/`, `AGENTS.md`, `configs/codex.config.toml`, `configs/opencode.json`, dan launcher `start-studio-web.ps1`):
  ```powershell
  bun run export:portable
  ```
