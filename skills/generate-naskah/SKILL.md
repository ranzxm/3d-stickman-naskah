---
name: generate-naskah
description: >-
  Riset fakta bersumber dan tulis naskah cerita video kartun lengkap (SCRIPT.md + VO_SHEET.md)
  yang dirancang khusus untuk skill 3d-stickman (gaya Kapal Vasa 1628: tokoh stickman 2D di
  dunia 3D berwarna, Remotion + three.js). Gunakan skill ini setiap kali pengguna meminta
  membuat, meng-generate, atau menulis naskah/skrip/VO untuk video 3D Stickman — baik format
  9:16 (default, 60–120 detik) maupun 16:9 (YouTube, 3–10 menit multi-babak).
---

# Generate Naskah — 3D Stickman

Skill ini mengubah topik cerita (sejarah, sains, teknik, tokoh, atau kejadian nyata) menjadi
paket naskah siap rekam dan siap produksi untuk skill **`3d-stickman`**:

1. **`SCRIPT.md`** — Tabel fakta & sumber, blueprint set/tokoh/audio ramah mesin `3d-stickman`,
   serta naskah 8-beat (atau multi-babak untuk video 3–10 menit) lengkap dengan kata pemicu,
   ekspresi, kamera, dan SFX.
2. **`VO_SHEET.md`** — Lembar baca bersih khusus pengisi suara (tanpa catatan teknis) plus
   panduan pelafalan dan perintah `scripts/stt.py` siap salin.

Komunikasi dengan pengguna selalu memakai **Bahasa Indonesia**. Bahasa VO mengikuti permintaan
pengguna (default Bahasa Indonesia).

## Langkah 1: Tentukan parameter & riset fakta (wajib)

1. Tentukan parameter produksi dari permintaan pengguna (jangan tunda dengan pertanyaan dasar
   bila sudah cukup jelas):
   - **Format:** default **`9:16`** (Shorts/Reels/TikTok). Gunakan **`16:9`** hanya bila
     pengguna menyebut "landscape", "YouTube", atau "16:9".
   - **Durasi target:** default **90 detik** (~250–290 kata) untuk `9:16`; untuk `16:9` panjang
     sesuaikan permintaan hingga **maksimal mutlak 10 menit** (18.000 frame @ 30 fps). Jika
     materi pengguna melampaui 10 menit, tawarkan pemecahan menjadi beberapa episode.
   - **Struktur:** `≤ 2 menit` → **1 babak** (8 beat penuh, ~15–25 shot). `3–10 menit` →
     **3–6 babak** (`bab1.ts` .. `babN.ts`), masing-masing membawa mini-hook dan jembatan ke
     babak berikutnya.
2. **Riset fakta nyata dengan pencarian web** sebelum menulis satu baris naskah pun:
   - Kumpulkan tahun, lokasi, tokoh kunci, angka konkret yang bisa divisualkan, kronologi
     eskalasi, akar sebab teknis/fisika, serta akibat sejarahnya.
   - Cari minimal **1–2 fakta ironis atau lucu yang benar-benar terjadi** untuk Beat 5
     (*Lelucon datar ganda / Ironi fakta*). **Dilarang keras mengarang fakta lucu.**
   - Catat sumber terverifikasi (nama lembaga/buku/artikel + URL atau rujukan jelas) untuk
     setiap klaim di Tabel Fakta paling atas `SCRIPT.md`.

## Langkah 2: Rancang blueprint ramah mesin `3d-stickman`

Baca [katalog-mesin.md](./references/katalog-mesin.md) agar naskah tidak meminta hal yang
berlawanan dengan mesin Remotion + Three.js di `3d-stickman`:

- **Set & Properti Prosedural:** Rancang maksimal **1–3 set 3D utama yang dipakai ulang** dan
  **1–2 properti hero prosedural** (kapal, jembatan, menara, kereta, pesawat, bendungan,
  roket, mesin, gedung) yang bentuknya kuat secara geometris.
- **Analogi Sehari-hari (Beat 6):** Terjemahkan 1 konsep sebab-akibat/fisika inti ke adegan
  mainan atau benda rumah tangga sederhana (seperti anak dengan bak air & 2 perahu mainan di
  *Kapal Vasa*) yang tetap mudah terbaca di format target (`9:16` atau `16:9`).
- **Tokoh Stickman (`toon.ts`):** Pilih maksimal 3–5 tokoh utama + kerumunan dengan pembeda
  visual instan (`build`: `adult`/`stout`/`kid`, topi native: `crown`, `brim`, `beanie`,
  `cap`, `tophat`, `bonnet`, `shako`, `shako_tall`, `hair`, warna jas hangat/jenuh).
- **Cahaya & Audio:** Rencanakan variasi `day` ↔ `golden` antar-babak/adegan, 1 tema musik
  orisinal 8 birama + variasi emosi, palet SFX dari `sfx_gen.py`, dan minimal satu momen
  **`HENING 1.2s`** untuk punchline datar.

## Langkah 3: Tulis `SCRIPT.md` dan `VO_SHEET.md`

Baca [formula-cerita.md](./references/formula-cerita.md) dan
[template-script.md](./references/template-script.md), lalu tulis kedua berkas ke folder
proyek film (gunakan folder yang diminta pengguna, atau buat folder baru di
`C:\Users\<user>\Music\<slug-film>\` bila belum ditentukan).

Terapkan aturan penulisan berikut tanpa kompromi:

1. **Formula 8-Beat utuh:** Hook → Latar → Eskalasi (3–4 tangga) → Momen Gagal/Patah →
   Lelucon Datar/Ironi → Penjelasan Analogi → Akibat → Penutup (Callback/Twist).
2. **Kecepatan & ritme VO:** Hitung pada **2,5–3,7 kata/detik** (target ideal **3,0 kata/detik**
   ditambah jeda `[jeda Xs]`). Kalimat pendek, enak diucapkan lantang dalam satu tarikan napas.
3. **Show, don't tell:** Jangan mendeskripsikan di VO apa yang sudah jelas terlihat di gambar.
   VO membawa konteks, angka, ironi, dan ritme; gambar membawa aksi, ekspresi, dan komedi fisik.
4. **Tanpa teks/caption/label di layar** kecuali pengguna memintanya secara eksplisit.
5. **Tandai kata pemicu (`**kata**`)** di dalam blok VO (`> ...`) pada momen cut kamera,
   perubahan ekspresi `cue()`, `KICKS` benturan, atau aksen SFX — karena di `3d-stickman`
   reaksi visual jatuh **0–3 frame sebelum kata tersebut**.
6. **Tandai transisi kunci:** `FLASH_AT` (kilat putih 4 frame tepat setelah kalimat Hook),
   `XFADE` (10–12 frame saat pindah lokasi/era), dan `HENING 1–1.5s` pada punchline datar.
7. **Framing sadar format:** Untuk `9:16`, susun subjek bertumpuk vertikal (tokoh + benda di
   atas/bawah) dan hindari staging melebar kiri-kanan yang rawan terpotong.
8. **Tulis `VO_SHEET.md`** berisi teks VO bersih siap TTS/rekam (salinan 1:1 kata per kata dari
   blok VO di `SCRIPT.md`, hanya menyisakan tanda jeda & penekanan baca; tulis singkatan yang
   dibaca sebagai kata dalam *Title Case* seperti `Orcon` agar Gemini TTS tidak mengejanya per
   huruf), panduan pelafalan nama/istilah asing, dan perintah `scripts/stt.py` siap salin.

## Langkah 4: Validasi otomatis dengan `analyze_script.ts`

Jalankan validator (memakai `bun`) pada `SCRIPT.md` yang baru dibuat:

```powershell
bun "<folder-skill>/scripts/analyze_script.ts" "<path-ke-SCRIPT.md>"
```

Periksa laporan validator:
- Status harus **PASS** (0 error).
- Jika ada **ERROR** (melebihi 10 menit / 18.000 frame, ada beat wajib yang terlewat, tabel
  fakta kosong atau belum bersumber, atau ada instruksi teks/caption layar terlarang),
  **perbaiki dulu `SCRIPT.md` dan `VO_SHEET.md`** lalu jalankan ulang validator sampai lolos.
- Periksa juga warning (mis. Hook terlalu panjang > 35 kata, belum ada `FLASH_AT` atau
  `HENING`, deviasi durasi > 25% dari target) dan rapikan bila perlu.
- Pastikan string `"<nama sulit>"` untuk `scripts/stt.py` di `VO_SHEET.md` sudah memuat
  semua nama asing/istilah teknis yang terdeteksi validator.

## Langkah 5: Buka Studio GUI, minta persetujuan & Generate VO (Gemini TTS)

- Jika tool MCP `open_studio` dari server plugin `3d-stickman-naskah` tersedia, panggil
  `open_studio({ projectDir: "<folder-proyek>", tab: "editor", notice: "Naskah selesai & lolos QA — siap generate VO dengan Gemini TTS!" })`
  agar pratinjau visual 8-beat, dashboard QA, dan panel **VO & Gemini TTS** langsung terbuka di side pane.
- Laporkan secara ringkas dalam Bahasa Indonesia:
  - Tautan file `SCRIPT.md` dan `VO_SHEET.md`.
  - Ringkasan alur cerita (hook, analogi visual Beat 6, dan twist penutup).
  - Ringkasan metrik dari `analyze_script.ts` (jumlah kata, estimasi durasi & frame 30 fps,
    format, jumlah shot/babak, dan status QA).
  - Perintah `scripts/stt.py` siap pakai.
- Minta persetujuan pengguna atas naskah tersebut. Begitu disetujui (atau bila pengguna
  meminta VO langsung digenerate):
  - Jalankan tool MCP **`generate_vo_gemini`** (atau biarkan pengguna mengklik **"Generate `voice/voice.wav` Penuh"** di tab **VO & Gemini TTS** pada Studio GUI, setelah memilih suara seperti `Charon`/`Kore`/`Puck` dan model `gemini-3.8-flash-tts`), yang otomatis menulis `voice/voice.wav` lengkap dengan jeda presisi untuk `[jeda 1.2s — HENING]`.
  - Atau jalankan CLI: `bun "<folder-skill>/scripts/generate_vo_gemini.ts" "<folder-proyek>" --voice Charon --model gemini-3.8-flash-tts`.
  - Setelah `voice/voice.wav` jadi dan disetujui, proyek siap langsung masuk ke skill **`3d-stickman`**.
