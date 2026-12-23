# 3D Stickman Naskah (`3d-stickman-naskah`)

Plugin Antigravity khusus untuk meriset, merancang, menulis, dan mengaudit naskah cerita video kartun yang siap langsung masuk ke alur produksi skill **`3d-stickman`** (gaya film *Kapal Vasa 1628* — tokoh stickman 2D berkepala kacang di dunia 3D berwarna, Remotion + Three.js).

## Apa yang Tersedia di Plugin Ini?

| Komponen | Nama | Fungsi |
| :--- | :--- | :--- |
| **MCP App GUI** | `3D Stickman Studio` (`open_studio`) | Antarmuka visual interaktif di **side pane (`+`)** & **full-page sidebar kiri** berisi 4 tab: Form Generator + Kalkulator Pacing, Editor `SCRIPT.md`/`VO_SHEET.md` + Dashboard QA 8-Beat live, **VO & Gemini TTS** (generate `voice/voice.wav` AI + tes suara + pemutar audio + teleprompter), dan Katalog Visual/Audio Mesin. |
| **MCP Tool TTS** | `generate_vo_gemini` | Generate audio Voice-Over AI (`voice/voice.wav`, 24 kHz PCM WAV) memakai Gemini Native TTS (`gemini-3.8-flash-tts` / `gemini-3.8-flash-lite-tts` / kustom) dengan sisipan jeda presisi untuk `[jeda Xs]` & `HENING`. |
| **Skill** | `generate-naskah` | Riset fakta bersumber + tulis `SCRIPT.md` (format 8-beat & multi-babak) + `VO_SHEET.md` siap TTS/rekam + blueprint set/cast/audio mesin `3d-stickman`. |
| **Skill** | `bedah-naskah` | Audit, tandai beat, poles, atau adaptasi naskah draft / transkrip VO yang sudah dimiliki pengguna agar siap masuk `3d-stickman`. |
| **Skill** | `ide-topik` | Riset dan pitch 3–5 ide cerita nyata (sejarah, sains, teknik, tokoh) yang paling cocok dengan visual prosedural dan formula 8-beat `3d-stickman`. |
| **Validator** | `analyze_script.ts` | Skrip Bun/TypeScript otomatis untuk menghitung jumlah kata, estimasi durasi & frame (30 fps), cek kelengkapan 8 beat, batas 10 menit, sumber fakta, larangan teks layar, cue `FLASH_AT`/`HENING`, serta menghasilkan daftar kata sulit untuk `stt.py`. |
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
