# Formula Cerita & Pacing — 3D Stickman

Panduan ini menurunkan langsung pola terbukti dari film *Kapal Vasa (1628)* (90 detik, 21 shot,
QA 0 masalah) dan `references/kamera-cerita.md` milik skill `3d-stickman`.

---

## 1. Anatomi Formula 8-Beat (Video 60–120 Detik)

Untuk durasi standar **90 detik** (~260–290 kata pada ~3,0 kata/detik + jeda):

| Beat | Nama | Porsi Waktu | Target Kata (90 dtk) | Tujuan Cerita | Pola Visual, Kamera & Audio |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **1** | **Hook** | 5–8% (4–7 dtk) | 12–25 kata | Fakta paling absurd / kontras ekstrem dalam 1–2 kalimat pendek. | Close-up properti hero → cut ke wide megah. **Wajib `FLASH_AT` (kilat putih 4 frame) + crash simbal tepat di akhir Hook.** |
| **2** | **Latar** | 10–15% (9–14 dtk) | 25–42 kata | Tahun, lokasi, ambisi besar, dan rasa bangga/sombong yang membangun ketinggian sebelum jatuh. | Aerial establishing → detail angka visual (mis. 64 meriam keluar, 500 ukiran). Musik tema fanfare megah (`brass` + `glock`). |
| **3** | **Eskalasi** | 25–32% (22–30 dtk) | 65–95 kata | 3–4 tangga kenaikan: peringatan awal, tes yang hampir gagal, keputusan nekat mengabaikan tanda bahaya. | `XFADE` ke adegan tes/persiapan. Musik berubah tegang (pizzicato `pluck` bergoyang + `timpani` per beat). Roll kamera ±4° bergantian. |
| **4** | **Momen Gagal / Patah** | 15–20% (14–18 dtk) | 40–55 kata | Puncak klimaks dalam 2 gelombang: tanda goyah pertama (sempat selamat/lega) → hantaman kedua yang fatal. | `tremolo pad` → chord lega singkat (`relief`) → `tremolo` lagi → turunan kromatik `tuba` + `snare_roll` + **`KICKS`** benturan + `fxSplash`/`fxBurst`. |
| **5** | **Lelucon Datar / Ironi** | 5–8% (4–8 dtk) | 12–24 kata | Deadpan ganda ("Untungnya… / Sayangnya…") atau fakta ironis nyata yang sangat kering. | **WAJIB `HENING` 1,0–1,5 detik** (musik diputus total). Ekspresi `neutral` / `dazed` / `shrug`, zoom/push pelan yang canggung. **Harus fakta nyata bersumber!** |
| **6** | **Penjelasan (Analogi)** | 12–18% (11–16 dtk) | 32–50 kata | Satu ide fisika/sebab tunggal yang diterjemahkan ke analogi benda sehari-hari yang digambar. | `XFADE` ke set mini (mis. anak `kid` + 2 perahu mainan di bak air). Musik berubah ringan (`musicbox` + `pluck`), SFX `plop`/`glock`. |
| **7** | **Akibat** | 10–14% (9–13 dtk) | 25–40 kata | Sidang, aturan baru, perubahan desain, atau dampak langsung setelah bencana. | `XFADE` + ganti cahaya ke **`golden`** (senja/ruang sidang hangat). Musik akord pompous/resmi. |
| **8** | **Penutup (Callback/Twist)** | 8–12% (7–11 dtk) | 20–35 kata | Twist ironis yang membalik tragedi jadi kejutan penutup yang memuaskan. | `XFADE` ke masa kini / hasil akhir (`day` cerah). Reprise tema utama versi hangat + fade-out 1,2 s. |

---

## 2. Bedah Referensi: Mengapa *Kapal Vasa (1628)* Berhasil

1. **Hook ekstrem:** Kapal perang paling megah abad ke-17 → tenggelam hanya 1.300 meter dari pelabuhan di pelayaran perdananya. *(Langsung `FLASH_AT`.)*
2. **Angka yang bisa dilihat, bukan dibacakan di teks layar:** "64 meriam" → pintu meriam terbuka & laras terdorong keluar. "500 patung ukiran" → buritan berukir emas berkilau (`glock`).
3. **Eskalasi fisik yang ritmis:** Tes stabilitas 30 pelaut berlari kiri-kanan di dek → kapal miring makin dalam tiap lari → laksamana panik berteriak berhenti (`stab` + `cymbal`) → tapi raja tetap memaksa berlayar!
4. **Klimaks 2 gelombang (harapan palsu lalu hancur):** Hembusan angin #1 (miring parah) → kapal tegak kembali, penonton bernapas lega (`relief`) → hembusan angin #2 → air masuk lewat lubang meriam bawah → tenggelam di depan ribuan warga.
5. **Deadpan hening:** Setelah bunyi tenggelam selesai, musik berhenti 1,4 detik untuk menyodorkan fakta ironis datar (seluruh kota sedang menonton perayaan itu).
6. **Analogi visual 1 ide:** Tidak memakai diagram titik pusat gravitasi/metacentrum! Cukup **seorang anak dengan bak air & 2 perahu mainan**: batu di dasar = stabil; batu di puncak tiang = sekali sentil langsung terbalik.
7. **Akibat (`golden`):** Persidangan penuh jari menunjuk (`point`, `shrug`) — ternyata semua menyalahkan orang yang sudah meninggal, dan tidak ada yang berani menyalahkan sang raja.
8. **Twist penutup:** Diangkat hampir utuh tahun 1961 → kapal perang paling gagal sedunia berubah menjadi museum kapal paling sukses yang dikunjungi jutaan orang.

---

## 3. Struktur Multi-Babak untuk Video Panjang (3–10 Menit, 16:9)

Batas mutlak mesin `3d-stickman`: **10 menit = 18.000 frame @ 30 fps** (~1.500–2.100 kata).
Jika durasi 3–10 menit, **jangan melar-melarkan 1 babak jadi 10 menit** — penonton akan bosan.
Pecah menjadi **3–6 babak** (nantinya dipetakan ke `bab1.ts`, `bab2.ts`, ... di `3d-stickman`):

| Target Durasi | Jumlah Babak | Estimasi Kata Total | Estimasi Shot | Rekomendasi Set Unik |
| :--- | :---: | :---: | :---: | :---: |
| **3–4 menit** | 3 babak | 540–780 kata | 45–65 shot | 2–3 set reusable |
| **5–6 menit** | 4 babak | 900–1.150 kata | 75–95 shot | 3–4 set reusable |
| **7–10 menit** | 5–6 babak | 1.250–1.950 kata | 100–150 shot | 3–5 set reusable |

**Aturan emas multi-babak:**
- **Setiap babak memiliki mini-formula sendiri:**
  - *Mini-Hook* (2–4 detik) atau *Jembatan/Callback* dari babak sebelumnya.
  - *Konflik / Eskalasi babak* (2–3 tangga).
  - *Puncak mini + Ironi/Analogi*.
  - *Kait penutup babak* ("Masalahnya, itu baru percobaan pertama...").
- **Ganti suasana cahaya (`day` ↔ `golden`) antar-babak** agar mata penonton selalu segar.
- **Reuse set dan tokoh secara cerdas:** ubah sudut kamera, tinggi kamera, dan kerumunan — jangan
  menuntut dunia 3D baru di setiap shot (menjaga waktu bangun dunia & render tetap realistis).
- **Hook utama** tetap di detik 0–7 Babak 1 (dengan `FLASH_AT`), dan **Penutup Callback/Twist
  besar** menutup Babak terakhir.

---

## 4. Kaidah Penulisan VO (Show, Don't Tell & Timing Kata)

### A. Show, Don't Tell
- **SALAH (mengulang visual):** *"Raja terlihat sangat marah sambil mengepalkan tangan dan
  berteriak ke para insinyur di dermaga."*
- **BENAR (VO bawa ironi, visual bawa aksi):** *"Raja ingin kapal ini siap musim panas.
  Tidak peduli fisika setuju atau **tidak**."* *(Visual: raja ekspresi `stern`, gestur `fist`,
  insinyur ekspresi `nervous`.)*

### B. Tanpa Teks/Caption di Layar
- **SALAH:** *"Tampilkan teks besar '10 AGUSTUS 1628' dan grafik perbandingan berat 64 meriam."*
- **BENAR:** Sebutkan tanggal di VO bila penting, dan ubah angka menjadi **objek visual**
  (deretan meriam keluar dari lambung, tumpukan batu di perahu mainan, antrean panjang penonton).

### C. Kata Pemicu (`**kata**`)
Di `3d-stickman`, potongan kamera (`cut`), guncangan (`KICKS`), dan perubahan ekspresi (`cue()`)
ditempel **0–3 frame sebelum kata penting** dari `words.json`.
- Tandai kata pemicu dengan **tebal (`**kata**`)** di dalam blok VO (`> ...`), 1–3 kata per
  kalimat penting (jangan menebalkan seluruh kalimat).
- Contoh:
  > Baru berlayar seribu tiga ratus meter, angin sepoi-sepoi **datang**, kapal **miring**, dan
  > air langsung **menyerbu** masuk lewat lubang meriam yang lupa ditutup.

### D. Ritme Lisan Bahasa Indonesia
- **Kecepatan target:** 2,5–3,7 kata/detik. Gunakan **3,0 kata/detik** sebagai patokan hitung,
  lalu tambahkan waktu jeda eksplisit (`[jeda 0.5s]`, `[jeda 1.2s]`).
- Pecah kalimat panjang (> 22 kata) menjadi 2 kalimat berirama agar tidak kehabisan napas saat
  rekam VO.
- Gunakan angka dalam bentuk kata/mudah dibaca di `VO_SHEET.md` (mis. `1.300` → `seribu tiga
  ratus` atau beri catatan baca) agar tidak terbata-bata saat rekaman dan akurat saat `stt.py`.
- **Ejaan ramah Gemini TTS di `VO_SHEET.md`:** singkatan yang dibaca sebagai **satu kata**
  (mis. `ORCON`, `NASA`, `UNESCO`) tulis dengan kapital awal saja di bagian *Teks VO Siap Baca*
  (`Orcon`, `Nasa`, `Unesco`) agar model TTS tidak mengejanya per huruf (*"O-R-C-O-N"*);
  pertahankan huruf kapital penuh hanya untuk singkatan yang memang dieja per huruf (mis. `AS`,
  `B.F.`, `FBI`).
- Hindari suara karakter berdialog panjang berganti-ganti — `3d-stickman` memakai **satu suara
  narator VO**; reaksi tokoh disampaikan lewat ekspresi, gestur, dan SFX kerumunan (`whoa`,
  `oof`, `babble`, `hurrah`).
