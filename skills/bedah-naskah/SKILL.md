---
name: bedah-naskah
description: >-
  Audit, poles, tingkatkan intensitas visual/karakter, atau tandai beat pada naskah draft maupun
  transkrip VO yang sudah dimiliki pengguna agar langsung kompatibel dengan alur produksi skill
  3d-stickman v2.0. Gunakan skill ini saat pengguna melampirkan naskah atau transkrip VO yang
  sudah jadi dan meminta review, upgrade agar lebih "wah/heboh", perbaikan karakter monoton,
  adaptasi 9:16 <-> 16:9, atau pemetaan shot-by-shot ke SCRIPT.md.
---

# Bedah & Upgrade Naskah — 3D Stickman v2.0

Skill ini mengaudit dan meng-upgrade naskah draft atau transkrip VO existing agar memenuhi
standar **Cinematic Spectacle & Character Diversity** milik `3d-stickman`.

Komunikasi dengan pengguna selalu memakai **Bahasa Indonesia**.

## Langkah 1: Identifikasi mode (VO Terkunci vs Draft Boleh Diedit)

- **Mode A — VO Sudah Direkam / Teks Terkunci:**
  - **JANGAN mengubah satu kata pun** dari teks VO pengguna agar tetap cocok 1:1 dengan audio
    `voice/voice.wav` dan `words.json`.
  - Fokus penuh meng-upgrade **lapisan visualnya**: pecah ke **Shot-by-Shot** (1 shot tiap
    3–4,5 dtk), ubah ruangan indoor sepi menjadi panggung outdoor/3-lapis dinamis, rancang
    desain **karakter anti-monoton** (rambut, pakaian, kacamata, properti tangan berbeda +
    kerumunan beragam), tambahkan kombo efek `fx*` kustom & `KICKS`, verifikasi tabel fakta,
    dan tulis `## 5. Kontrak Produksi untuk 3d-stickman`.
  - Jika durasi VO > 10 menit (18.000 frame @ 30 fps), usulkan pemecahan episode.

- **Mode B — Draft Naskah (Boleh Dipoles / Ditulis Ulang):**
  - Mendukung baik **Mode Dokumenter (1 Narator, 8-Beat)** maupun **Mode Cerita & Dialog (Narator + Multi-Tokoh memakai tag `> **[NARATOR]:**` / `> **[TOKOH]:**` + Tabel Pengisi Suara)**.
  - Upgrade keduanya: ketajaman teks VO/dialog + seluruh lapisan visual, kamera (*Two-Shot / Reaction Cut* bila berdialog), karakter, efek, dan audio ke standar v2.1.

## Langkah 2: Audit 12 Poin (Cerita + Spectacle + Karakter)

Baca referensi di skill saudara:
- `../generate-naskah/references/formula-cerita.md`
- `../generate-naskah/references/katalog-mesin.md`
- `../generate-naskah/references/template-script.md`

Jika berkas sudah berbentuk `SCRIPT.md`, jalankan dulu validator:
```powershell
bun "<folder-plugin>/skills/generate-naskah/scripts/analyze_script.ts" "<path-berkas>"
```

Audit 12 aspek berikut:
1. **Durasi & Kecepatan VO:** 2,5–3,7 kata/dtk, ≤ 10 menit (multi-babak jika > 2,5 mnt).
2. **Hook & `FLASH_AT`:** 1–2 kalimat tajam + reveal visual megah + `FLASH_AT`.
3. **Tangga Eskalasi + *Visual Gag* (Beat 3):** 3–4 peningkatan + aksi fisik/slapstick nyata.
4. **Momen Gagal 2 Gelombang + Multi-Hit `KICKS` (Beat 4):** harapan palsu (`relief`) → puncak
   klimaks berkombo 3+ efek `fx*` & `KICKS`.
5. **Lelucon Nyata & `HENING 1.2s` (Beat 5):** terverifikasi sumber nyata + musik mati total.
6. **Analogi Kinetik (Beat 6):** benda sehari-hari yang benar-benar bergerak/terbalik/memantul.
7. **Show, Don't Tell & Bebas Teks Layar:** tanpa caption/infografik tulisan kecuali diminta.
8. **Kepadatan Shot & Kamera Sinematik:** minimal `ceil(durasi / 5)` shot (90 dtk ≥ 18 shot),
   ada *Worm's-Eye*, *Aerial Crane*, *Tracking Dolly*, *FOREGROUND*, dan *Grand Crane Pull-Out*.
9. **Anti-Indoor Statis:** ada adegan outdoor luas (langit + awan + horizon/air/kota) dan
   kerumunan ramai bila cocok cerita.
10. **Desain Karakter Anti-Monoton (`toon.ts` v2.0 Built-In):** setiap tokoh utama beda rambut/topi (`Outfit.hat`),
    warna & potongan baju (`Outfit.style` + `cape`), aksesoris wajah/tangan (`glasses`/`beard`/`prop`),
    dan kerumunan memakai `diverseFolk(v, era)`.
11. **Kombo Efek 2D Built-In (`toon.ts` v2.0):** minimal 4–6 efek `fx*` unik dan relevan cerita + variasi cahaya `day`/`golden`/`overcast`/`night`.
12. **Kontrak Produksi `3d-stickman`:** bagian `## 5` tertulis tegas agar agen render tidak
    menyederhanakan visual saat menulis kode.

## Langkah 3: Sajikan hasil upgrade & validasi

1. Tampilkan **Ringkasan Temuan Audit** (masalah → perbaikan visual/karakter/pacing).
2. Tulis atau perbarui **`SCRIPT.md`** (dan **`VO_SHEET.md`** untuk Mode B, memperhatikan ejaan
   singkatan *Title Case* ramah Gemini TTS).
3. Jalankan ulang `analyze_script.ts` hingga **PASS** dan **Skor Intensitas Visual ≥ 75/100**,
   lalu panggil `open_studio({ projectDir: "<folder-proyek>", tab: "editor" })` bila tersedia.
