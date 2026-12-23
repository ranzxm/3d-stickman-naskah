---
name: generate-naskah
description: >-
  Riset fakta bersumber dan tulis naskah cerita video kartun sinematik lengkap (SCRIPT.md
  Shot-by-Shot Director's Blueprint + VO_SHEET.md) yang dirancang khusus untuk skill 3d-stickman
  (tokoh stickman 2D beragam di dunia 3D berwarna, Remotion + three.js). Gunakan skill ini setiap
  kali pengguna meminta membuat, meng-generate, atau menulis naskah/skrip/VO untuk video 3D
  Stickman — baik format 9:16 (default, 60–120 detik) maupun 16:9 (YouTube, 3–10 menit multi-babak).
---

# Generate Naskah — 3D Stickman v2.1 (*Cinematic Spectacle · Dokumenter & Cerita Berdialog*)

Skill ini mengubah topik menjadi paket praproduksi **padat aksi, heboh, dan berkarakter beragam**
yang siap masuk ke Gemini TTS (Single & Multi-Speaker) / Google AI Studio dan skill **`3d-stickman`**.
Tersedia **2 Mode Penceritaan**:

- **Mode 1 — Dokumenter (1 Narator, Fakta Nyata):** Untuk topik sejarah, sains, teknik, bisnis,
  olahraga, luar angkasa, Nusantara, kriminal unik, dll. Wajib riset fakta web + Tabel Fakta & Sumber +
  Formula 8-Beat ala *Kapal Vasa 1628*.
- **Mode 2 — Cerita & Dialog (Narator + Multi-Tokoh):** Untuk cerita fiksi, komedi, petualangan,
  fabel, misteri, drama kehidupan, atau dramatisasi kisah nyata yang memiliki **narator dan dialog
  antar-tokoh**. Memakai alur **5 Adegan** (Pembuka/Hook → Perkenalan & Latar → Konflik & Eskalasi →
  Klimaks & Puncak → Resolusi & Twist) atau 8-Beat, dilengkapi **Tabel Pengisi Suara Multi-Speaker**
  dan baris dialog `> **[NARATOR]:** ...` + `> **[NAMA_TOKOH]:** (emosi opsional) ...`.

Output yang dihasilkan:
1. **`SCRIPT.md`** — Tabel Fakta (untuk Dokumenter / dramatisasi nyata) atau Premis & Tabel Pengisi
   Suara (untuk Cerita & Dialog), blueprint skala dunia + desain karakter **anti-monoton**,
   storyboard **Shot-by-Shot** (1 shot tiap 3–4,5 detik), dan **Kontrak Produksi** untuk `3d-stickman`.
2. **`VO_SHEET.md`** — Lembar teks VO/dialog bersih ramah Gemini TTS & Google AI Studio (singkatan
   dibaca kata ditulis *Title Case*; mode dialog mempertahankan tag `[NARATOR]:` / `[TOKOH]:`
   serta Tabel Pengisi Suara), panduan pelafalan, dan perintah `scripts/stt.py`.

Komunikasi dengan pengguna selalu memakai **Bahasa Indonesia**.

## Langkah 1: Tentukan mode, parameter & riset

1. Tentukan mode dari permintaan pengguna (jangan bertele-tele bila sudah jelas):
   - **Jenis Naskah:** **`Dokumenter (1 Narator)`** (bila topik sejarah/fakta/edukasi) atau
     **`Cerita & Dialog`** (bila pengguna meminta cerita fiksi, komedi, drama, fabel, atau secara
     eksplisit meminta **narator + dialog tokoh**).
   - **Format:** default **`9:16`** (Shorts/Reels/TikTok). Gunakan **`16:9`** hanya bila pengguna
     meminta "landscape", "YouTube", atau "16:9".
   - **Durasi target:** default **90 detik** (~250–280 kata) untuk `9:16`; untuk `16:9` panjang
     hingga **maksimal mutlak 10 menit** (18.000 frame @ 30 fps). Jika materi melebihi 10 menit,
     tawarkan pemecahan menjadi beberapa episode.
   - **Struktur:** `≤ 2 menit` → **1 babak** (8 beat untuk Dokumenter, atau 5 Adegan untuk Cerita &
     Dialog; **18–25 shot**). `3–10 menit` → **3–6 babak** (`bab1.ts` .. `babN.ts`, 45–150 shot).
2. **Riset fakta (wajib untuk Mode Dokumenter & Dramatisasi Kisah Nyata):**
   - Kumpulkan tahun, lokasi, tokoh kunci, angka konkret yang bisa divisualkan, kronologi
     eskalasi, akar sebab teknis/fisika, akibat sejarah, dan minimal **1–2 fakta ironis/lucu
     nyata** untuk Beat 5. **Dilarang keras mengarang fakta lucu.**
   - Catat sumber terverifikasi untuk setiap klaim di Tabel Fakta paling atas `SCRIPT.md`.
   - *(Untuk **Mode Cerita & Dialog fiksi/orisinal**, Tabel Fakta tidak wajib — fokus pada premis
     kuat, karakter kontras, dialog tajam/natural, dan aksi visual slapstick/sinematik.)*

## Langkah 2: Rancang Blueprint Sinematik & Karakter Anti-Monoton

Baca [katalog-mesin.md](./references/katalog-mesin.md) — **JANGAN** membuat naskah yang datar,
sepi, atau terjebak di ruangan indoor statis!

- **Skala Dunia & Aturan Anti-Indoor Statis:** Rancang minimal **1–2 set outdoor berskala besar**
  (langit luas, awan, kota/pelabuhan/laut/gunung, *Aerial Crane Sweep*, *Grand Crane Pull-Out*),
  staging **3-lapis** (*Foreground parallax* + Hero + Background), serta **kerumunan 30–100
  stickman** di momen ramai.
- **Properti Hero Kinetik & `InstancedMesh`:** Properti hero wajib punya **3–5 bagian bergerak**
  di `pose(state)` (terbuka, miring, berbelok, meledak, runtuh, terbakar, tenggelam), ditambah
  objek massal (`InstancedMesh`: puluhan bom/meriam/pekerja/kendaraan/puing) untuk momen "WAH".
- **Desain Karakter Anti-Monoton (WAJIB — 100% Built-In `toon.ts` v2.0!):**
  - Setiap tokoh utama harus punya **siluet kepala/rambut berbeda** (`Outfit.hat`: `hair_spiky`,
    `hair_curly`, `hair_bun`, `hair_ponytail`, `hair_bald_tuft`, `hair_pompadour`, `hair_messy`,
    `hijab`, `hardhat`, `pilot_goggles`, `astronaut_helmet`, `fedora`, `peci`, dll.), **potongan &
    warna baju kontras berbeda** (`Outfit.style`: `lab_coat`, `suit_tie`, `bowtie`, `vest`,
    `overalls`, `apron`, `uniform_medals`, `hoodie`, `striped_shirt`, `suspenders`, `cape`,
    `sarung_batik`, `kebaya`), **aksesoris wajah/tangan** (`glasses_round`, `glasses_square`,
    `sunglasses`, `monocle`, `beard`, `goatee`, `eyebrows_bushy`, `bandaid`, `blueprint`,
    `megaphone`, `gavel`, `wrench`, `coffee_mug`, `camera`, `torch`, `money`, dll.), serta variasi
    `build` & `scale` (`0.86–1.14`).
  - Kerumunan wajib memakai helper built-in **`diverseFolk(v, era)`** (10 warna jaket jenuh,
    beragam rambut/topi, 6 warna kulit `SKINS`, dan variasi tinggi — dilarang kloning!).
- **Kombo Efek 2D Built-In (`toon.ts` v2.0):** Padukan **4–8 efek `fx*`** (`fxExplosion`,
  `fxShockwave`, `fxDebris`, `fxSpeedLines`, `fxPaperFly`, `fxHatFly`, `fxSweat`, `fxMoneyRain`,
  `fxConfetti`, `fxFire`, `fxLightning`, `fxExclaim`, `fxSmoke`, `fxWind`, dll.) bersama **`KICKS`**,
  **`roll ±0.04`**, serta 4 preset cahaya (`day`, `golden`, `overcast`, `night`).

## Langkah 3: Tulis `SCRIPT.md` (Shot-by-Shot) & `VO_SHEET.md`

Baca [formula-cerita.md](./references/formula-cerita.md) dan
[template-script.md](./references/template-script.md), lalu tulis kedua berkas ke folder proyek
pengguna (atau buat folder baru di `C:\Users\<user>\Music\<slug-film>\` / folder yang diminta).

Pastikan semua aturan terpenuhi:
1. **Struktur Utuh + Storyboard Shot-by-Shot:** Rinci **tiap shot secara bernomor (`Shot 1`,
   `Shot 2`, ..., minimal `ceil(durasi / 5)` shot — mis. 90 dtk wajib ≥ 18 shot!)** dengan gerak
   kamera sinematik (*Worm's-Eye*, *Aerial Crane*, *Tracking Dolly*, *Flash-Forward*, *Punch Cut*,
   *Over-the-Shoulder / Two-Shot Reaction* untuk dialog, *Grand Crane Pull-Out*), aksi fisik, kombo
   `fx*`, dan `KICKS` (minimal 3–8 titik untuk 90 dtk).
   - Untuk **Mode Cerita & Dialog**: cantumkan `- **Jenis Naskah:** \`Cerita & Dialog\``, buat
     **Tabel Pengisi Suara** (`Pembicara | Peran & Gaya | Suara Gemini TTS` memakai nama suara
     berbeda seperti `Charon`, `Puck`, `Kore`, `Fenrir`, `Aoede`), dan tulis setiap baris lisan
     dengan format `> **[NARATOR]:** ...` dan `> **[NAMA_TOKOH]:** (emosi opsional) ...`.
     Jaga dialog tetap ringkas, natural, penuh tektokan, dan diselingi reaksi visual!
2. **Show, don't tell & tanpa teks layar:** VO tidak mendeskripsikan ulang gambar; larang
   instruksi teks/caption/label di layar kecuali diminta eksplisit.
3. **Kata pemicu (`**kata**`) & jeda:** Tandai 1–3 kata pemicu per kalimat penting di blockquote
   `> ...`, `FLASH_AT` tepat setelah Hook, `XFADE` di pindah tempat/era, dan **`[jeda 1.2s — HENING]`**
   sebelum punchline Beat 5.
4. **Sertakan `## 5. Kontrak Produksi untuk 3d-stickman`** di akhir `SCRIPT.md` yang mencantumkan
   secara eksplisit ekstensi `toon.ts` (rambut/pakaian/aksesoris anti-monoton), efek `fx*` kustom
   `cast.ts`, `pose(state)` hero, jumlah kerumunan, dan larangan membuat adegan ruangan polos.
5. **Tulis `VO_SHEET.md`** bersih ramah Gemini TTS & Google AI Studio (singkatan yang dibaca
   sebagai kata ditulis *Title Case* seperti `Orcon`, bukan `ORCON`), dilengkapi panduan pelafalan
   dan perintah `scripts/stt.py`.

## Langkah 4: Validasi otomatis dengan `analyze_script.ts`

```powershell
bun "<folder-skill>/scripts/analyze_script.ts" "<path-ke-SCRIPT.md>"
```

- Status wajib **PASS** (0 error) dan **Skor Intensitas Visual & Karakter ≥ 75/100**!
- Jika ada ERROR atau Skor Visual rendah (shot terlalu sedikit, `KICKS` kurang, variasi `fx*`
  minim, karakter belum beragam, atau belum ada Kontrak Produksi), **perkaya `SCRIPT.md`** lalu
  validasi ulang sampai hijau.

## Langkah 5: Buka Studio GUI, minta persetujuan & siapkan VO

- Panggil tool MCP `open_studio({ projectDir: "<folder-proyek>", tab: "editor", notice: "Naskah v2.0 siap & lolos Spectacle QA — lanjut ke tab VO & Gemini TTS atau Google AI Studio!" })` bila tersedia.
- Laporkan ringkasan naskah, metrik durasi/frame, **Skor Visual & Karakter**, dan perintah `stt.py`.
- Setelah pengguna setuju, bantu generate `voice/voice.wav` lewat **`generate_vo_gemini`** atau
  arahkan pengguna memakai tombol **Salin Teks Siap AI Studio** di tab **VO & Gemini TTS**.
