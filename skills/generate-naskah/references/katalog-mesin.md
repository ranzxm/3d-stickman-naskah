# Katalog Mesin `3d-stickman` untuk Penulis Naskah

Gunakan referensi ini agar setiap catatan visual, tokoh, kamera, dan audio di `SCRIPT.md`
**100% selaras** dengan kemampuan nyata mesin `templates/film/` dan `templates/audio/` milik
skill `3d-stickman`.

---

## 1. Format & Framing Kamera

| Format | Resolusi Final 2K | Kapan Dipakai | Aturan Framing Naskah |
| :--- | :---: | :--- | :--- |
| **`9:16` (Default)** | `1440×2560` | Shorts, Reels, TikTok (default bila user tidak meminta lain) | Sisi kiri-kanan sempit (`fov` vertikal 50–60 untuk wide). **Susun subjek bertumpuk vertikal** (mis. tokoh di bawah, kapal/menara/jembatan di atas/belakang). Close-up lebih ketat; hindari 2 benda penting berjauhan di kiri-kanan frame. |
| **`16:9`** | `2560×1440` | Hanya bila user meminta ("landscape", "YouTube", "16:9") | `fov` vertikal 30–44. Leluasa untuk panorama kota, jembatan panjang, parade, atau perbandingan kiri-kanan. |

---

## 2. Pencahayaan (`light`) & Suasana

| Preset | Tampilan | Cocok Untuk Beat / Adegan |
| :--- | :--- | :--- |
| **`day`** | Langit biru cerah (`#3373cc` → `#b8d0ec`), matahari hangat dari belakang-samping (`az 128`, `el 42`), bayangan biru-ungu, kabut halus. | Hook, latar megah, eskalasi siang hari, analogi mainan, penutup cerah. |
| **`golden`** | Matahari rendah (`el 7–16`), cahaya kunci oranye emas, bayangan violet, piringan matahari + bloom, rim emas di tokoh. | Pengadilan/sidang, akibat/refleksi sejarah, ketegangan sore hari, variasi visual antar-babak di video panjang. |

> **Catatan mesin:** Preset malam penuh belum tersedia di template standar `lights.ts`. Jika
> cerita berlatar malam, ubah waktu adegan ke **senja (`golden`)** atau catat eksplisit di
> Blueprint bahwa `lights.ts` perlu preset kustom tambahan.

---

## 3. Tata Bahasa Kamera & Transisi (`story.ts`)

Gunakan istilah berikut pada catatan **Kamera & Transisi** di `SCRIPT.md`:

- **`FLASH_AT`** — Kilat putih 4 frame tepat setelah kalimat Hook.
- **`XFADE` (10–12 frame)** — Crossfade halus saat berpindah tempat atau melompat waktu/era.
- **`cut`** — Potong keras untuk perubahan sudut besar atau zoom > 40% (jatuh 0–3 frame sebelum
  kata pemicu).
- **`glide` (18–40 frame)** — Gerakan kamera meluncur halus (*smootherstep*) dalam satu set.
- **`pushK` (slow push-in)** — Setiap hold kamera **wajib pelan maju** (hold diam ≥ 12 frame
  terdeteksi beku di QA). Di kata penting pakai **punch push-in** (~30 frame lebih cepat).
- **`roll` (±4–5°)** — Miring kamera ringan bergantian kiri/kanan pada beat penekanan.
- **`KICKS`** — Guncangan benturan tajam (habis dalam 7 frame, bukan goyang handheld!). Pasang
  pada dentuman, tabrakan, runtuh, ledakan, atau tepukan meja keras.
- **DOF (blur latar):** `close-up` (blur kuat 12–16 px), `medium` (10–12 px), `wide/aerial`
  (0 px — semua tajam).
- **Foreground framing:** sisipkan elemen latar depan yang bentuknya jelas terbaca di ~1/3 shot.

---

## 4. Katalog Tokoh Stickman (`toon.ts`)

Tokoh adalah kartu billboard 2D bergaris tinta ungu tua (`#241726`) berkepala kacang, badan
bean, tungkai garis, tangan titik tinta, tanpa blush, dengan kedip alami.

### A. Tubuh (`Build`)
- `adult` (dewasa standar) · `stout` (gempal/berwibawa — raja, laksamana, pejabat) · `kid` (anak)

### B. Topi & Pakaian Native (`Outfit`)
- **Topi siap pakai:** `crown` (mahkota), `brim` (topi lebar abad 17 + opsional bulu `feather`),
  `beanie` (kupluk pelaut/pekerja), `cap` (topi pet), `tophat` (topi tinggi), `bonnet`
  (topi wanita historis), `shako` / `shako_tall` (topi militer/perwira), `hair` (rambut).
- **Aksesori pakaian:** `jacket`, `pants`, `boots`, `dress`, `belt`, `buttons`, `sash`
  (selempang), `moustache`, `beard`, `sword`, `rifle`.
- **Palet warna aman:** warna hangat dan jenuh (kayu `#b36d38`, merah `#c4482c`, biru `#2f4f9a`,
  emas `#e8bc4c`, oker/terakota). Hindari warna cokelat/abu pucat karena cenderung tampak ungu
  di bayangan.
- *(Jika cerita butuh topi khusus seperti helm proyek, helm astronot, atau toga, beri tanda
  `[topi kustom di toon.ts]` pada Blueprint Cast.)*

### C. 14 Ekspresi Wajah Native (`Expr`)
| Ekspresi | Nuansa / Kapan Dipakai |
| :--- | :--- |
| `neutral` | Datar, deadpan, mendengarkan, jeda canggung sebelum/saat punchline. |
| `stern` | Tegas, ngotot, marah terkendali, memerintah, menuduh. |
| `grin` | Menyeringai bangga, terlalu percaya diri, sombong. |
| `laugh` | Tertawa lepas, euforia, mengejek. |
| `whistle` | Bersikap santai/pura-pura tidak tahu saat situasi mulai gawat. |
| `nervous` | Cemas, keringat dingin, ragu tapi takut membantah atasan. |
| `shock` | Kaget berat, mata melotot, momen bencana/patah/terbalik. |
| `relief` | Lega singkat (sempurna untuk momen harapan palsu sebelum gelombang #2). |
| `relief_open` | Lega lebar menghela napas. |
| `dazed` | Pusing, linglung, bengong pasca-bencana (cocok dipasangkan dengan `fxStars`). |
| `pained` | Meringis kesakitan/terguncang/menahan beban. |
| `smile` | Senyum ramah, puas, penutup hangat. |
| `smile_closed` | Senyum mata terpejam, bangga tenang / menikmati hasil. |
| `lick` | Menjilat / ekspresi usil anak kecil (mis. saat makan es krim). |

### D. Pose & Gestur Tangan Native (`FrontOpts` / `SideOpts`)
- **Mode depan (`bodyFront`):** `stand`, `stroll`, `march`, `sit`, `fall`.
- **Mode samping (`bodySide`):** `stand`, `march`, `swing`, `push`.
- **Gestur lengan (`arms`):** `up` (angkat tangan / menyerah / kaget), `cheer` (sorak),
  `point` (menunjuk / menyalahkan), `shrug` (angkat bahu deadpan), `fist` (mengepal / ngotot),
  `hold` (memegang benda).
- **Properti tangan native:** `icecream`, `shako`, `["hammer", k]` (memalu).

---

## 5. Efek 2D Siap Pakai (`toon.ts` & `cast.ts`)

- **Bawaan `toon.ts`:** `fxBurst` (kilatan/ledakan kartun), `fxSplash` (cipratan air),
  `fxPuff` (kepulan debu/asap kecil), `fxStars` (bintang pusing di atas kepala), `fxCreak`
  (garis derit/retak), `fxRing` (riak air), `fxNote` (not musik), `fxCloud` (awan kartun),
  `fxSign`, `fxPlank`, `fxDrum`.
- **Pola efek kustom ringan (sudah ada contoh di `cast.ts`):** `fxSmoke` (asap tebal meriam/mesin),
  `fxWind` (garis hembusan angin), `fxHat`/`fxCap` (topi terbang), `fxStone` (batu jatuh),
  `fxPour` (air mengucur), `fxBubbles` (gelembung tenggelam).

---

## 6. Set & Properti Prosedural Ramah Mesin

Mesin membangun seluruh dunia 3D secara **prosedural** (geometri Three.js + tekstur Canvas2D,
tanpa aset 3D luar). Agar naskah cepat dan mulus dibangun:

- **Siap pakai (`build.ts` / `world.ts`):** bangunan rumah/kota (`house`), pohon/semak kartun
  (`prop`), permukaan air ber-shader (`y = 0`), dermaga/tanah/bukit, meja/kursi, bak air.
- **Properti Hero Prosedural yang sangat kuat:** kapal, jembatan, menara, kereta api, pesawat,
  balon udara, bendungan, roket, meriam, mesin uap, gedung ikonik, perahu/mobil mainan.
- **Hindari di naskah:** adegan yang menuntut detail wajah fotorealistis, anatomi binatang rumit
  close-up tanpa gaya kartun, atau puluhan lokasi baru yang masing-masing hanya muncul 2 detik.

---

## 7. Katalog Audio Sintesis (`instruments.py` & `sfx_gen.py`)

Semua musik dan SFX disintesis sendiri dengan Python (`numpy`/`scipy`).

### A. Instrumen (`instruments.py`)
- **Melodi & harmoni:** `brass` (`tuba`, `horn`, `stab`, `soft`, mendukung `fall` melorot untuk
  momen gagal/komedi sedih), `glock` (kilau/ajaib), `vibes`, `musicbox` (analogi mainan/anak),
  `triangle`, `fife` (suling militer/baris), `whistle`, `pluck` (pizzicato tegang/lucu),
  `pad` (dengan opsi `trem` untuk ketegangan/ancaman).
- **Perkusi:** `snare`, `snare_roll`, `cymbal`, `timpani`, `brush`.

### B. SFX (`sfx_gen.py` + contoh `film_audio.py`)
- **Struktur & kayu/logam:** `creak`, `clink`, `rattle`, `deck_flex`, `chain_groan`,
  `bolt_strain`, `bolt_snap`, `chain_whip`, `timber_tear`, `wood_crack`, `hammer_hit`,
  `swing_squeak`, `push_thump`, `thock` (ketukan), `cannon` (dentuman).
- **Langkah & gerak:** `boot`, `column_stomp` (barisan lari/langkah), `stroll_step`, `whoosh`.
- **Air & alam:** `water_bed`, `splash_big`, `bubbles`, `plop`, `breeze`, `flag_flutter`,
  `bird_chirps`, `crickets`.
- **Suara kerumunan sintetis (bukan dialog kata):** `oof`, `whoa`, `babble`, `hurrah`,
  `applause`, `crowd`, `cheer`, `gasp`.

### C. Aturan Mix & Hening
- **VO tidak diubah gainnya.** Musik di −8 LU di bawah VO (ducking −3 dB saat bicara), SFX di
  −14 LU, limiter −1,2 dBTP.
- **`HENING` (1,0–1,5 detik):** selalu rencanakan jeda musik mati total pada Beat 5 (*Lelucon
  datar ganda / Ironi fakta*) agar punchline jatuh dengan timing komedi maksimal.
