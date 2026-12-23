---
name: bedah-naskah
description: >-
  Audit, poles, konversi, atau tandai beat pada naskah draft maupun transkrip VO yang sudah
  dimiliki pengguna agar langsung kompatibel dengan alur produksi skill 3d-stickman. Gunakan
  skill ini saat pengguna melampirkan naskah atau transkrip VO yang sudah jadi dan meminta
  review, perbaikan pacing, adaptasi format 9:16 <-> 16:9, pemangkasan agar di bawah 10 menit,
  atau pemetaan beat/visual/ekspresi ke SCRIPT.md.
---

# Bedah & Tandai Naskah — 3D Stickman

Skill ini membawa naskah atau transkrip VO yang sudah ada milik pengguna ke standar produksi
**`3d-stickman`** dengan tetap menghormati apakah audio VO sudah direkam atau masih berupa draft.

Komunikasi dengan pengguna selalu memakai **Bahasa Indonesia**.

## Langkah 1: Identifikasi mode (VO Terkunci vs Draft Boleh Diedit)

Periksa konteks pengguna (jika tidak jelas dari pesan, tanyakan singkat):

- **Mode A — VO Sudah Direkam (Teks Terkunci):**
  - **JANGAN mengubah satu kata pun** dari teks VO pengguna agar tetap cocok 1:1 dengan rekaman
    audio (`voice/voice.wav`) dan `words.json`.
  - Tugas utama: petakan teks ke 8 beat (atau multi-babak), tambahkan penanda kata pemicu
    (`**kata**`), verifikasi fakta & catat sumber di Tabel Fakta, rancang Blueprint set/tokoh/
    audio ramah mesin `3d-stickman`, dan siapkan string `"<nama sulit>"` untuk `scripts/stt.py`.
  - Jika estimasi/durasi VO > 10 menit (18.000 frame @ 30 fps), beri tahu pengguna secara jelas
    bahwa batas mesin `3d-stickman` adalah 10 menit dan usulkan titik potong alami untuk memecah
    menjadi beberapa episode.

- **Mode B — Draft Naskah (Boleh Dipoles / Ditulis Ulang):**
  - Evaluasi teks pengguna secara objektif, perbaiki struktur 8-beat, ketajaman hook, show-don't-tell,
    fakta bersumber, analogi visual Beat 6, dan kesesuaian format (`9:16` default atau `16:9`).

## Langkah 2: Audit 10 Poin terhadap Standar `3d-stickman`

Baca referensi di skill saudara:
- `../generate-naskah/references/formula-cerita.md`
- `../generate-naskah/references/katalog-mesin.md`
- `../generate-naskah/references/template-script.md`

Jika berkas sudah berbentuk `SCRIPT.md`, jalankan dulu validator:
```powershell
bun "<folder-plugin>/skills/generate-naskah/scripts/analyze_script.ts" "<path-berkas>"
```

Lalu audit 10 aspek berikut:
1. **Durasi & Kecepatan VO:** Cek jumlah kata pada 2,5–3,7 kata/detik (ideal 3,0) + jeda.
   Pastikan ≤ 10 menit (18.000 frame). Jika > 2,5 menit, pastikan terpecah ke 3–6 babak.
2. **Hook & `FLASH_AT`:** Apakah 1–2 kalimat pertama langsung menyodorkan kontras/fakta absurd
   dan punya titik `FLASH_AT` (kilat putih 4 frame)?
3. **Tangga Eskalasi (Beat 3):** Apakah ada 3–4 peningkatan ketegangan yang makin besar/nekat?
4. **Momen Gagal (Beat 4):** Apakah klimaks punya ritme (ideal 2 gelombang + titik `KICKS`)?
5. **Lelucon Nyata & `HENING` (Beat 5):** Verifikasi lewat pencarian web bahwa lelucon/ironi
   adalah fakta nyata bersumber (ganti bila fiktif!) dan pasang jeda **`HENING 1–1,5 detik`**.
6. **Analogi Visual (Beat 6):** Apakah penjelasan sebab-akibat diterjemahkan ke analogi benda
   sehari-hari konkret, bukan ceramah teori atau grafik tulisan?
7. **Show, Don't Tell:** Buang kalimat VO yang hanya menceritakan ulang aksi yang sudah jelas
   terlihat di visual.
8. **Bebas Teks/Caption Layar:** Hapus arahan "tampilkan teks/caption/label/infografik" kecuali
   diminta eksplisit oleh pengguna; ganti menjadi aksi properti 3D.
9. **Kesesuaian Format (`9:16` vs `16:9`):** Pastikan komposisi visual tidak meletakkan dua
   subjek penting jauh di kiri-kanan bila format `9:16` (gunakan susunan bertumpuk vertikal).
10. **Efisiensi Mesin `3d-stickman`:** Pastikan set dibatasi 1–3 lokasi reusable, tokoh memakai
    `Build`/`Outfit`/`Expr`/`arms` native `toon.ts`, dan audio memakai katalog `instruments.py`
    & `sfx_gen.py`.

## Langkah 3: Sajikan hasil bedah & berkas siap produksi

1. Tampilkan **Ringkasan Temuan Audit** (maksimal 5–8 poin paling berdampak: masalah → solusi).
2. Tulis atau perbarui **`SCRIPT.md`** (format baku lengkap dengan Tabel Fakta & Sumber,
   Blueprint Mesin, dan Naskah Per Beat).
3. Untuk Mode B (draft yang diedit), perbarui juga **`VO_SHEET.md`** siap rekam. Untuk Mode A
   (VO terkunci), cukup sertakan perintah `scripts/stt.py` dengan daftar kata sulitnya.
4. Jalankan ulang `analyze_script.ts` pada `SCRIPT.md` hasil akhir hingga status **PASS** (0 error),
   lalu panggil `open_studio({ projectDir: "<folder-proyek>", tab: "editor" })` bila tersedia agar
   dashboard QA dan editornya langsung tampil di side pane sebelum melaporkan ringkasan ke pengguna.
