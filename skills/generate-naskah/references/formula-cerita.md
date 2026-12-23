# Formula Cerita, Pacing & Intensitas Visual — 3D Stickman v2.0

Panduan ini menurunkan pola sukses *Kapal Vasa (1628)* (**90 detik · 21 shot · 29 perpindahan
kamera · 8 titik `KICKS` · 96 kerumunan · 7 efek `fx*` kustom**) agar setiap video yang lahir
dari `SCRIPT.md` terasa **hidup, heboh, sinematik, dan tidak pernah sepi atau monoton**.

---

## 1. Anatomi Formula 8-Beat + Standar "Spectacle" (60–120 Detik)

| Beat | Nama | Porsi & Shot (90 dtk) | Target Aksi Visual Wajib (Anti-Sepi!) | Pola Kamera & Audio |
| :--- | :--- | :---: | :--- | :--- |
| **1** | **Hook** | 5–8% · **2–3 shot** | **Reveal dramatis objek hero!** Mulai dari close-up misterius/ekstrem → potong ke *Worm's-Eye* megah atau kekacauan sekilas. | `cut` + `roll ±0.035` + **`FLASH_AT`** (kilat putih 4 frame) + `cymbal` crash. |
| **2** | **Latar** | 10–15% · **3–4 shot** | **Skala dunia luas!** Wajib ada shot *outdoor/aerial* (langit + horizon/kota/laut + aksi skala besar) + perkenalan tokoh utama berkarakter kuat. | **Aerial Crane Sweep** (`DOF: 0`) → `glide` ke detail angka visual (bukan teks layar!). Fanfare `brass` + `glock`. |
| **3** | **Eskalasi** | 25–32% · **4–6 shot** | **3–4 tangga aksi kinetik + *Visual Gag*!** Makin cepat, makin ramai, makin nekat (mis. tes massal, efek `fxSpeedLines`/`fxMoneyRain`/`fxSweat`, reaksi kerumunan/pekerja). Boleh sisipkan **Flash-Forward Teaser** singkat! | `XFADE 10f` → potongan `cut` makin rapat tiap 2,5–3,5 dtk, `roll ±0.04` bergantian, `KICKS` ringan, `pluck` pizzicato + `timpani` menanjak. |
| **4** | **Momen Gagal / Patah** | 15–20% · **4–6 shot** | **Klimaks 2 Gelombang + Kombo Efek!** Gelombang #1 (nyaris celaka → sempat `relief`) → Gelombang #2 (puncak patah/ledakan/runtuh dengan kombo 3+ efek: `fxExplosion`/`fxDebris`/`fxPaperFly`/`fxHatFly` + kerumunan `shock`/`fall`!). | **Multi-Hit `KICKS` (2–4 benturan)** + *Tracking Dolly* + `pad` tremolo → chord lega singkat → kromatik `tuba` *fall* + `snare_roll` + `cymbal` + `gasp`. |
| **5** | **Lelucon Datar / Ironi** | 5–8% · **1–2 shot** | **Kontras Total!** Setelah heboh di Beat 4, mendadak hening & datar. Ekspresi `neutral` / `dazed` + `shrug` + 1 detail komik kecil (`fxStars`, `fxSweat`, `fxFeathers` jatuh satu helai). **Wajib fakta nyata bersumber!** | **Deadpan Flat Hold** (`roll: 0`, `pushK` pelan) + **`HENING 1.2s`** (musik mati total!). |
| **6** | **Penjelasan (Analogi)** | 12–18% · **2–3 shot** | **Peragaan Fisik Benda Sehari-hari yang Kinetik!** Tokoh `kid` (bertopi/baju cerah khas) memperagakan mainan/benda rumah tangga yang benar-benar jatuh/terbalik/memantul/terbang (`fxBurst`/`fxRing`/`fxSpeedLines`), lalu transisi cocok ke properti hero! | `XFADE 10f` ke set analogi (`DOF: 12 px`), `KICKS` kecil saat terbalik, musik `musicbox` + `pluck` + `glock`. |
| **7** | **Akibat** | 10–14% · **2–3 shot** | **Suasana Senja (`golden`) + Drama Karakter Beragam!** Sidang saling tunjuk (`point`), rapat rahasia mengendap, atau kerumunan/pejabat panik dengan `fxPaperFly` / ketukan `gavel`. | `XFADE 12f` ke **`golden`** + rim emas, `cut` cepat bolak-balik antar-tokoh berbeda siluet, `brass` pompous + `babble`. |
| **8** | **Penutup (Callback/Twist)** | 8–12% · **2–3 shot** | **Callback Megah + Grand Finale!** Kembalikan properti dari Hook dalam kondisi ironis masa kini dikelilingi **kerumunan besar bersorak (`cheer`, `applause`, `fxConfetti`/`fxNote`)** + **Grand Crane Pull-Out** menjauh ke langit luas! | `XFADE 12f` ke `day` cerah → `glide` crane naik (`dur: 90–100f`), reprise tema utama hangat + `applause` + fade-out 1,2 s. |

---

## 2. 5 Aturan Emas "Anti-Minim / Anti-Sepi"

1. **Kepadatan Shot Wajib Tinggi:** Target **1 shot setiap 3–4,5 detik** (90 detik = **18–24 shot**
   eksplisit dengan `Shot 1`, `Shot 2`, dst.). Jangan pernah membiarkan 1 shot statis berjalan
   8–12 detik tanpa perubahan aksi/kamera!
2. **Aturan Anti-Indoor Statis:** Maksimal **50%** durasi video boleh di dalam ruangan tertutup.
   Sisanya wajib memanfaatkan **skala outdoor 3D** (langit, awan, kota/pelabuhan/gunung/lautan,
   cahaya `day`/`golden`, dan *aerial crane* atau *crane pull-out*). Bahkan saat adegan indoor,
   buka jendela besar/atap terbuka/foreground dramatis dan isi dengan aksi fisik + properti
   bergerak!
3. **Setiap Beat Wajib Ada Gerak Fisik & Kombo `fx*`:** Jangan hanya menulis *"tokoh berbicara
   sambil tersenyum"*. Harus selalu ada **benda yang bergerak/terbang/terbuka/jatuh/meledak** +
   kombo 2–3 efek (`fxSpeedLines` + `fxDebris` + `KICKS`, atau `fxPaperFly` + `fxSweat` + `roll`).
4. **Tokoh Wajib Anti-Monoton:** Setiap tokoh utama dalam cerita harus berbeda **siluet kepala
   (rambut/topi)**, **warna & potongan pakaian**, **aksesoris wajah/tangan** (kacamata, kumis,
   jas lab, dasi, clipboard, megafon, palu, dll.), dan **proporsi (`build` + `scale`)**. Kerumunan
   wajib bervariasi 6–10 outfit + 3–4 gaya rambut/topi (bukan kloning!).
5. **Tulis Kontrak Produksi Eksplisit untuk `3d-stickman`:** Selalu sertakan bagian akhir
   **`## 5. Kontrak Produksi untuk 3d-stickman`** berisi daftar fungsi kustom `hatOn`/outfit/prop
   di `toon.ts`, daftar efek `fx*` kustom di `cast.ts`, parameter `pose(state)` properti hero,
   jumlah kerumunan, dan daftar `KICKS` agar agen render tidak menyederhanakan adegan.

---

## 3. Struktur Multi-Babak untuk Video Panjang (3–10 Menit, 16:9)

Batas mutlak mesin `3d-stickman`: **10 menit = 18.000 frame @ 30 fps** (~1.500–2.100 kata).
Pecah menjadi **3–6 babak** (`bab1.ts`, `bab2.ts`, ...):

| Target Durasi | Jumlah Babak | Estimasi Kata Total | Target Shot Minimal | Set Utama |
| :--- | :---: | :---: | :---: | :---: |
| **3–4 menit** | 3 babak | 540–780 kata | 45–65 shot | 3–4 set (min 2 outdoor) |
| **5–6 menit** | 4 babak | 900–1.150 kata | 75–95 shot | 4–5 set (min 2 outdoor) |
| **7–10 menit** | 5–6 babak | 1.250–1.950 kata | 100–150 shot | 4–6 set (min 3 outdoor) |

Setiap babak punya mini-hook, eskalasi visual, klimaks mini (`KICKS` + kombo `fx*`), dan jembatan
ke babak berikutnya, sambil mengganti pencahayaan `day` ↔ `golden` antar-babak.

---

## 4. Kaidah Penulisan VO (Show, Don't Tell & Ramah Gemini TTS)

- **Show, Don't Tell:** VO membawa ironi, angka, konteks, dan ritme; visual membawa aksi heboh,
  ekspresi, dan komedi fisik. Jangan mengulang di VO apa yang sudah jelas terlihat di gambar.
- **Tanpa Teks/Caption di Layar** kecuali diminta eksplisit oleh pengguna.
- **Kata Pemicu (`**kata**`):** Tandai 1–3 kata kunci per kalimat penting (cut, `KICKS`, ekspresi
  jatuh **0–3 frame sebelum kata**).
- **Kecepatan VO:** 2,5–3,7 kata/detik (patokan hitung ~3,0 kata/detik + jeda `[jeda Xs]`).
- **Ejaan ramah Gemini TTS di `VO_SHEET.md`:** Singkatan yang dibaca sebagai **satu kata**
  (`ORCON`, `NASA`, `UNESCO`) ditulis *Title Case* (`Orcon`, `Nasa`, `Unesco`) pada bagian *Teks
  VO Siap Baca* agar TTS tidak mengejanya per huruf; singkatan yang memang dieja (`AS`, `B.F.`,
  `FBI`) tetap kapital/bertitik.
- **Pemilihan Mode Suara (1 Narator vs Multi-Speaker Dialog):**
  - **Mode Dokumenter (1 Narator):** Reaksi tokoh dan kerumunan disampaikan lewat ekspresi, gestur, `fx*`, dan SFX kerumunan (`whoa`, `oof`, `gasp`, `babble`, `hurrah`).
  - **Mode Cerita & Dialog (Narator + Multi-Tokoh):** Gunakan tag pembicara `**[NARATOR]:** ...` dan `**[NAMA_TOKOH]:** (emosi opsional) ...` untuk setiap pergantian suara. Alur dapat memakai **5 Adegan** (*Adegan 1: Pembuka & Hook* → *Adegan 2: Perkenalan & Latar* → *Adegan 3: Konflik & Eskalasi* → *Adegan 4: Klimaks & Puncak* → *Adegan 5: Resolusi & Penutup*), memadukan *Two-Shot* / *Shot-Reverse-Shot* reaksi tokoh dengan aksi outdoor skala 3D, `FLASH_AT`, `KICKS`, dan `HENING 1.2s` sebelum punchline/twist. Gemini TTS otomatis mensintesis setiap pembicara dengan suara berbeda + membuat `voice/dialogue_timeline.json` untuk lip-sync & cut kamera!
