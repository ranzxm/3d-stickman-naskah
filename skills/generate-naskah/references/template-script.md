# Template Baku v3.0: `SCRIPT.md` (*Director's Spectacle Blueprint*) dan `VO_SHEET.md`

Ikuti struktur markdown ini agar:
1. Memberikan instruksi visual, kamera, karakter, dan efek yang **padat, heboh, dan konkret**
   untuk skill **`3d-stickman`** (setara standar *Kapal Vasa*).
2. Lolos penuh validasi 8-Beat + **Skor Intensitas Visual & Variasi Karakter** di `analyze_script.ts`
   dan **3D Stickman Studio**.

---

## Template A: `SCRIPT.md`

```markdown
# Naskah 3D Stickman: <Judul Film>

- **Slug Proyek:** `<slug-film>`
- **Gaya Visual:** `stylized3d` <!-- default v3.0: Dunia 3D PBR + Kartun 2D Modern cartoon.ts; atau `toon2d` klasik Vasa -->
- **Format:** `9:16` <!-- atau `16:9` jika diminta user -->
- **Target Durasi:** `90 detik` <!-- maks mutlak 600 detik / 10 menit -->
- **Bahasa VO:** `Indonesia`
- **Struktur:** `1 Babak (8 Beat · 20 Shot)` <!-- atau `4 Babak (Video Panjang)` -->

---

## 1. Tabel Fakta & Sumber

| No | Fakta / Klaim / Lelucon Nyata | Tahun / Angka | Sumber Terverifikasi | Dipakai di Beat |
| :---: | :--- | :--- | :--- | :---: |
| 1 | <Fakta hook mengejutkan> | <Tahun / angka> | <Nama sumber + URL> | Beat 1 |
| 2 | <Fakta latar & ambisi> | <Tahun / angka> | <Nama sumber + URL> | Beat 2 |
| 3 | <Fakta eskalasi 1–3> | <Tahun / angka> | <Nama sumber + URL> | Beat 3 |
| 4 | <Fakta momen gagal/kronologi> | <Tahun / angka> | <Nama sumber + URL> | Beat 4 |
| 5 | <Fakta ironis/lucu NYATA untuk deadpan> | <Tahun / angka> | <Nama sumber + URL> | Beat 5 |
| 6 | <Fakta penyebab fisika/teknis> | <Angka/konsep> | <Nama sumber + URL> | Beat 6 |
| 7 | <Fakta akibat/dampak/aturan baru> | <Tahun / angka> | <Nama sumber + URL> | Beat 7 |
| 8 | <Fakta penutup/twist masa kini> | <Tahun / angka> | <Nama sumber + URL> | Beat 8 |

---

## 2. Blueprint Produksi & Desain Karakter Anti-Monoton

### A. Set 3D & Skala Dunia (Wajib Kombinasi Outdoor Megah + 3-Lapis Depth!)
1. **Set A (`<nama_set_outdoor>` — Outdoor Skala Megah, `day`):** <langit luas + awan + horizon kota/laut/gunung + objek `FOREGROUND` dekat lensa + area kerumunan 40–80 stickman>.
2. **Set B (`<nama_set_aksi>` — Set Eskalasi/Klimaks, `day`/`golden`):** <properti bergerak besar + bukaan/jendela ke langit atau arena luas, bukan ruangan kotak polos>.
3. **Set C (`<nama_set_analogi>` — Set Analogi Beat 6, `day`):** <halaman/meja terbuka cerah berlatar pohon & awan dengan mainan kinetik>.

### B. Properti Hero Prosedural & Animasi `pose(state)`
- **<Properti Hero 1>:** <bentuk geometris + minimal 3–5 bagian bergerak di `pose(state)`: pintu terbuka, sirip berbelok, miring/retak/meledak/tenggelam, emissive glow>.
- **Skala Massal (`InstancedMesh`):** <objek berjumlah banyak mis. 30+ pekerja/tentara/bom/meriam/puing/kendaraan bergerak serentak>.
- **Properti Analogi (Beat 6):** <benda rumah tangga/mainan yang punya gerakan fisik jelas & lucu>.

### C. Daftar Tokoh & Variasi Visual (Anti-Monoton — Built-In `toon.ts` v2.0!)
| Tokoh | Build & Scale | Rambut / Tutup Kepala (`Outfit.hat`) | Pakaian & Warna Kontras (`Outfit.style`) | Aksesoris Wajah & Properti Tangan (`prop`) |
| :--- | :--- | :--- | :--- | :--- |
| `<Tokoh 1>` | `adult` · `1.04` | `hair_messy` cokelat tua | `style: lab_coat` putih `#ece6da` + `accent` dasi merah `#c4482c` | `glasses_round`, pegang `blueprint` |
| `<Tokoh 2>` | `stout` · `1.08` | `tophat` / `fedora` gelap | `style: suit_tie` biru tua `#2f4f9a` + `accent` emas `#e8bc4c` | `moustache` + `eyebrows_bushy` + `monocle`, pegang `gavel` / `folder_red` |
| `<Tokoh 3>` | `adult` · `0.95` | `hair_bun` / `hardhat` kuning | `style: overalls` / `apron` terakota `#d97724` + kemeja krem | `glasses_square`, pegang `wrench` / `megaphone` |
| `<Anak Analogi>` | `kid` · `0.76` | `cap` merah `#e2453c` / `hair_spiky` | `style: hoodie` oranye cerah `#f08a2c` + celana biru | `bandaid` pipi, pegang properti analogi |
| `<Kerumunan (50+ orang)>` | `diverseFolk(v, era)` (`0.72–1.08`) | Otomatis 6–12 gaya acak (`hair_bob`, `hair_curly`, `cap`, `beanie`, `hijab`, `fedora`, dll.) | 10 warna jaket/gaun jenuh berbeda + 6 warna kulit `SKINS` | ~25% berkacamata/kumis/jenggot, sebagian bawa `flag` / melambai |

### D. Katalog Efek 2D Built-In (`toon.ts` v2.0) & Audio Multi-Layer
- **Efek `fx*` Dipakai (Built-In `toon.ts` v2.0):** `fxSmoke`, `fxSpeedLines`, `fxExplosion`, `fxDebris`, `fxPaperFly`, `fxSweat`, `fxHatFly`, `fxConfetti`, `fxExclaim` *(sesuaikan cerita — minimal 4–6 efek!)*.
- **Tema Musik Utama (8 birama):** <tangga nada, BPM, instrumen `instruments.py`>.
- **Multi-Layer SFX (`sfx_gen.py`):** <lapisan benturan + ambient + reaksi kerumunan `crowd`/`gasp`/`whoa`/`cheer` + **`HENING 1.2s`** total di Beat 5>.

---

## 3. Naskah & Storyboard Shot-by-Shot (Target: 1 Shot Tiap 3–4,5 Detik)

> **Konvensi:** Teks di dalam blockquote (`> ...`) adalah **teks VO lisan**. Kata **tebal** adalah kata pemicu (cut kamera / ekspresi / `KICKS` jatuh 0–3 frame sebelum kata). Penanda jeda memakai `[jeda 0.4s]` atau `[jeda 1.2s — HENING]`.

### Beat 1: Hook
> <1–2 kalimat hook paling absurd dengan **kata pemicu** tajam.> [jeda 0.4s]

- **Shot 1 (0–3 s · `day` · Worm's-Eye Close-Up):** `DOF: 14 px`, `pushK`, `roll: -0.035`. Objek `FOREGROUND` siluet dekat lensa → kamera mendongak ke properti hero raksasa yang mulai bergerak (`pose(state)`). Musik fanfare `brass` + `snare` langsung menghentak.
- **Shot 2 (3–6 s · `day` · Wide Reveal + `FLASH_AT`):** `cut` pada **kata pemicu** + **`KICKS`** ringan + `roll: +0.035`. Penutup/aksi spektakuler terbuka dengan kombo `fxSpeedLines` + `fxBurst`, tokoh utama `grin` gestur `point`, latar langit cerah. **`FLASH_AT` (kilat putih 4 frame) + `cymbal` crash di akhir kalimat Hook.**

### Beat 2: Latar
> <Latar tahun, tempat, ambisi megah, dan pemicu ide dengan **kata pemicu**.>

- **Shot 3 (6–10 s · `day` · Aerial Crane Sweep):** `DOF: 0`, `zoom` aerial luas memperlihatkan kota/lautan/arena penuh objek bergerak (`InstancedMesh`) + awan melintas + efek `fxSplash`/`fxSmoke`.
- **Shot 4 (10–14 s · `day` · Medium Hero + Crowd):** `cut` ke tokoh utama (`glasses_round`, `lab_coat`) mendongak mendapat ilham (`neutral` → `grin`, `arms: up`) dengan `fxBurst` kecil di atas kepala; kerumunan latar bereaksi.
- **Shot 5 (14–18 s · `day` · Tracking Dolly):** `glide` 26f + punch `pushK` pada **kata pemicu** mengikuti properti hero berputar/beraksi + kilau `glock`.

### Beat 3: Eskalasi
> <3–4 tangga kenaikan ketegangan, skala makin besar, dan *visual gag* dengan **kata pemicu**.> [jeda 0.5s]

- **Shot 6 (18–22 s · `day` · `XFADE 10f` Wide Aksi Massal):** Kerumunan 30+ pekerja/warga beraneka rambut & baju bergerak cepat (`march` / `stroll`), `FOREGROUND` tumpukan properti, `pluck` pizzicato + `timpani` mulai menghentak.
- **Shot 7 (22–26 s · `day` · Punch Cut + `KICKS`):** `cut` pada **kata pemicu** + **`KICKS`**, hujan koin/dana (`fxMoneyRain` + `clink`) atau skala besar meledak masuk frame, `roll: -0.04`.
- **Shot 8 (26–30 s · `day` · High-Speed Action Close-Up):** `cut` cepat + `fxSpeedLines` + `fxSweat` + `roll: +0.04`, aksi cepat mekanik/slapstick (properti hero bergoyang/mematuk/meluncur cepat), rentetan SFX `thock`/`column_stomp`.
- **Shot 9 (30–34 s · `day` · Flash-Forward / Puncak Eskalasi):** `glide` 24f memperlihatkan seluruh mekanisme bekerja serempak dengan `stab` + `cymbal`, tokoh pendukung `nervous` sementara tokoh utama `grin` terlalu percaya diri.

### Beat 4: Momen Gagal / Patah
> <Gelombang #1 sempat selamat/lega, lalu Gelombang #2 puncak kegagalan dengan **kata pemicu**.> [jeda 0.6s]

- **Shot 10 (34–38 s · `day` · `XFADE 10f` Confrontation):** Panel/lawan berekspresi `stern` (`tophat`, `monocle`) berdiri mengelilingi arena dengan `pad` tremolo tegang.
- **Shot 11 (38–42 s · `day` · Gelombang #1 — Bahaya):** `cut` + **`KICKS`** + `fxWind`/`fxCreak`/`fxSweat`, gangguan besar terjadi, tokoh utama `nervous`.
- **Shot 12 (42–45 s · `day` · Harapan Palsu):** `cut` cepat ke momen nyaris berhasil (`relief_open`, `arms: up`, akord mayor cerah + `glock`), kerumunan sempat bersorak singkat (`cheer`).
- **Shot 13 (45–49 s · `day` · Gelombang #2 — Hantaman Fatal):** `cut` keras + **Multi-Hit `KICKS`** pada **kata pemicu**! Properti patah/meledak/map dibanting dengan kombo **`fxExplosion` / `fxBurst` + `fxPaperFly` + `fxHatFly` + `fxDebris`**, tokoh `shock`/`fall`, turunan kromatik `tuba` *fall* + `snare_roll` + `cymbal` + `gasp` kerumunan!

### Beat 5: Lelucon Datar / Ironi
> [jeda 1.2s — HENING] <1–2 kalimat deadpan kering dari **fakta nyata** bersumber.> [jeda 0.5s]

- **Shot 14 (49–55 s · `day` · Deadpan Flat Hold):** `cut` ke medium shot datar (`roll: 0`, `pushK` sangat pelan `0.0015`). **`HENING 1.2s` total (musik diputus mati!)**. Semua pejabat serempak `neutral` → `shrug`; tokoh utama `dazed` + `fxStars` kecil berputar pelan (atau 1 helai `fxFeathers` / `fxPaperFly` jatuh lambat + 1 bunyi `plop` kering).

### Beat 6: Penjelasan Analogi
> <Penjelasan 1 prinsip sebab-akibat lewat analogi benda sehari-hari yang kinetik dengan **kata pemicu**.>

- **Shot 15 (55–61 s · `day` · `XFADE 10f` Set Mini Analogi):** `DOF: 12 px`, `Anak Analogi` (`kid`, `cap` + `hair_spiky`, `hoodie` oranye) di halaman cerah berlatar pohon & awan, memperagakan versi stabil (`smile`) dengan musik `musicbox` + `pluck`.
- **Shot 16 (61–67 s · `day` · Aksi Flip/Kinetik + `KICKS`):** `glide` 24f mengikuti mainan/benda analogi melenceng/terbalik pada **kata pemicu** + **`KICKS`** ringan + `fxRing`/`fxSpeedLines` + `glock` kilau, anak `shock` lalu `smile_closed`.

### Beat 7: Akibat
> <Dampak sejarah, rahasia, persidangan, atau aturan baru dengan **kata pemicu**.>

- **Shot 17 (67–72 s · `golden` · `XFADE 12f` Senja Emas):** Cahaya berubah ke **`golden`** dengan piringan matahari & rim emas. Tokoh baru berbeda siluet (`uniform_medals` / `shako` / `glasses_square`) menyelinap atau berdebat saling `point` (`whistle` → `stern`) dengan `brass` pompous + `babble`.
- **Shot 18 (72–76 s · `golden` · Punch Cut Reaksi):** `cut` cepat + `roll: -0.04` pada **kata pemicu**, aksi *visual gag* (menggeleng, menutup peti, atau `fxPaperFly` aturan baru), `thock`/`clink`.

### Beat 8: Penutup (Callback / Twist)
> <Twist ironis masa kini yang mengembalikan objek Hook dengan **kata pemicu**.> [jeda 0.8s]

- **Shot 19 (76–81 s · `day` · `XFADE 12f` Callback Visual):** Objek dari Shot 1–2 tampil kembali dalam konteks tak terduga masa kini (museum/monumen/rekor), tokoh `smile_closed`, kilau `fxNote` & `glock`.
- **Shot 20 (81–90 s · `day` · Grand Finale Crane Pull-Out):** `cut` lalu **`glide` crane panjang `dur: 95f`** naik menjauh dari **kerumunan 50+ pengunjung beraneka warna/rambut** yang bersorak (`cheer`, `applause`, `fxConfetti`) menuju panorama langit luas. Reprise tema utama hangat + fade-out 1,2 s.

---

## 4. Ringkasan Shot & Pacing

| Shot | Beat | Detik | Cahaya | Gerak Kamera | Efek `fx*` & `KICKS` |
| :---: | :--- | :---: | :---: | :--- | :--- |
| 1–2 | Beat 1 (Hook) | 0–6 s | `day` | Worm's-Eye → Cut + `FLASH_AT` | `fxSpeedLines`, `fxBurst`, `KICKS` |
| ... | ... | ... | ... | ... | ... |

---

## 5. Kontrak Produksi untuk `3d-stickman` v3.0 (Wajib Diterapkan di Kode!)

Bagian ini menjadi checklist wajib bagi agen `3d-stickman` v3.0 saat menulis `format.ts`, `cast.ts`, `world.ts`, `story.ts`, dan `film_audio.py`:

- **Dual Visual Style & Dunia 3D (`format.ts` & `world.ts`):** Pilih `STYLE = "stylized3d"` (default v3.0: `buildTerrainMesh`, `createStylizedWater`, `FoliageBuilder`, `WeatherSystem`, `CutawayRoom`, lampu lokal HDR Bloom) atau `"toon2d"` klasik; animasikan minimal 3–5 bagian bergerak pada properti hero, gunakan `InstancedMesh` / aset `.glb` bila relevan, sertakan `FOREGROUND`, dan **jangan menyederhanakan adegan outdoor menjadi ruangan kotak polos**.
- **Karakter Anti-Monoton (`cartoon.ts` Default v3.0 / `core.ts` Klasik):** Terapkan variasi `hairStyle` (11 gaya termasuk `helmet`), `topStyle` (7), `bottomStyle` (4), 13 pose (`walk`, `sprint` 2-Bone IK, `jump_joy`, `sit`, `drive`, `sleep` auto-horizontal, dll.), ekspresi (`sleep`/`snore` + `visemeAt()` lip-sync), atau `Outfit.hat`/`Outfit.style`/`prop`/`diverseFolk(v, era)` pada mode klasik. Dilarang menyamakan rambut/baju antar-tokoh utama atau mengkloning kerumunan!
- **Efek 2D High-Impact (`engine/toon` v3.0 — 37 `fx*`):** Import dan pasang seluruh fungsi `fx*` yang terdaftar di Bagian 2D (`fxExplosion`, `fxSpeedLines`, `fxPaperFly`, `fxDebris`, `fxSweat`, `fxExclaim`, `fxZzz`, dll.) dengan waktu terkuantisasi `q(u, 30)`.
- **Kepadatan Kamera, Cahaya & Benturan di `story.ts`:** Pertahankan minimal **18–24 shot** (untuk 90 dtk), minimal **4–8 titik `KICKS`**, `FLASH_AT`, `XFADE`, variasi 5 preset cahaya (`day` / `golden` / `overcast` / `night` / `space`), *Aerial Crane Sweep* di awal, dan *Grand Crane Pull-Out* di akhir.
- **Audio Multi-Layer di `film_audio.py` (`mixer.py` v3.0):** Pilih genre musik sesuai niche (`nusantara`/`komedi_dialog`/`sains_tech`/`tegang_misteri`/`dokumenter_sejarah`), lapiskan SFX benturan + reaksi kerumunan + musik orisinal + **`HENING 1.2s` mutlak** sebelum Beat 5.
```

---

## Template B: `VO_SHEET.md`

```markdown
# Lembar Rekam VO: <Judul Film>

- **Target Durasi:** `<X> detik` (~`<Y>` kata, kecepatan alami ~2,5–3,2 kata/detik)
- **Gaya Baca (Gemini TTS / Google AI Studio):** `natural, lively Indonesian storyteller, clear articulation, steady calm volume, tight conversational flow, dry deadpan delivery on irony, no theatrical word-stretching`
- **Simpan audio hasil TTS / rekaman sebagai:** `voice/voice.wav`

## Panduan Pelafalan Kata Sulit
| Kata di Naskah | Cara Baca |
| :--- | :--- |
| `<Nama Asing 1>` | `<cara baca fonetis>` |
| `<Singkatan Dibaca Kata>` | Tulis *Title Case* di Teks VO di bawah (mis. `Orcon`, bukan `ORCON`) |

## Perintah `stt.py` Siap Pakai (Langkah 3 `3d-stickman`)
```bash
python scripts/stt.py voice/voice.wav voice/words.json id "<Nama Asing 1>, <Istilah 2>, <Tahun>"
```

---

## Teks VO Siap Baca

### [Beat 1 — Hook] *(penuh energi, potong tegas di akhir)*
<Teks VO bersih persis sama kata-per-kata dengan SCRIPT.md> [jeda 0.4s]

### [Beat 2 — Latar] *(megah, penuh rasa ingin tahu)*
<Teks VO bersih>

### [Beat 3 — Eskalasi] *(ritme lincah, makin seru)*
<Teks VO bersih> [jeda 0.5s]

### [Beat 4 — Momen Gagal] *(tegang, lega sekejap, lalu jatuh tegas)*
<Teks VO bersih> [jeda 0.6s]

### [Beat 5 — Lelucon / Ironi] *(DATAR — biarkan hening dulu!)*
[jeda 1.2s — HENING] <Teks VO bersih> [jeda 0.5s]

### [Beat 6 — Penjelasan Analogi] *(santai, jelas, seperti bercerita ke teman)*
<Teks VO bersih>

### [Beat 7 — Akibat] *(sedikit sarkas/usil)*
<Teks VO bersih>

### [Beat 8 — Penutup] *(hangat, senyum tipis di kalimat terakhir)*
<Teks VO bersih> [jeda 0.8s]
```

---

## Template C: `SCRIPT.md` Mode **Cerita & Dialog (Narator + Multi-Tokoh)**

Gunakan struktur ini ketika membuat cerita fiksi, komedi, petualangan, fabel, drama, atau dramatisasi
kisah nyata yang memiliki **narator dan dialog antar-tokoh** (otomatis kompatibel dengan Multi-Speaker
Gemini TTS + `voice/dialogue_timeline.json` + QA `analyze_script.ts`):

```markdown
# Naskah 3D Stickman: <Judul Cerita>

- **Slug Proyek:** `<slug-cerita>`
- **Jenis Naskah:** `Cerita & Dialog`
- **Genre:** `Komedi & Slapstick` <!-- atau Petualangan, Fabel, Misteri, Drama, Kisah Nyata Berdialog -->
- **Format:** `9:16`
- **Target Durasi:** `90 detik`
- **Bahasa VO:** `Indonesia`
- **Struktur:** `5 Adegan (Cerita & Dialog · 18 Shot)`

---

## 1. Premis & Daftar Pengisi Suara (Multi-Speaker Gemini TTS)

| Pembicara | Peran & Gaya Bicara | Suara Gemini TTS |
| :--- | :--- | :--- |
| `NARATOR` | Hangat, lincah, deadpan saat punchline | `Charon` |
| `BUDI` | Antusias, nekat, cepat bicara | `Puck` |
| `SITI` | Cerdas, skeptis, tegas & jernih | `Kore` |
| `PAK RT` | Berwibawa, mudah panik, suara berat | `Orus` |

---

## 2. Blueprint Produksi & Desain Karakter Anti-Monoton
*(Sertakan Set 3D Outdoor + Properti Hero Kinetik + Tabel Tokoh `Outfit.hat`/`Outfit.style`/`prop`/`diverseFolk` + Daftar `fx*` & Audio sama seperti Template A.)*

---

## 3. Naskah Cerita, Dialog & Storyboard Shot-by-Shot

> **Konvensi:** Gunakan `> **[NARATOR]:** ...` untuk narasi dan `> **[NAMA_TOKOH]:** (emosi opsional) ...` untuk dialog tokoh. Kata **tebal** adalah kata pemicu cut/ekspresi/`KICKS`.

### Adegan 1: Pembuka & Hook
> **[NARATOR]:** <Kalimat pembuka visual tajam dengan **kata pemicu**.> [jeda 0.4s]
> **[BUDI]:** (bersemangat) <Dialog hook pendek yang langsung memicu konflik **utama**!>

- **Shot 1 (0–4 s · `day` · Worm's-Eye Close-Up):** ...
- **Shot 2 (4–8 s · `day` · Wide Reveal + `FLASH_AT`):** ...

### Adegan 2: Perkenalan & Latar
> **[SITI]:** (skeptis) <Dialog menimpali sambil menunjukkan **risiko** nyata.>
> **[BUDI]:** (terlalu percaya diri) <Balasan kocak + aksi fisik **nekat**.> [jeda 0.3s]

- **Shot 3..5:** *Aerial Crane Sweep* + *Two-Shot* / *Reaction Cut* bolak-balik antar-tokoh.

### Adegan 3: Konflik & Eskalasi
> **[NARATOR]:** <Narasi mempercepat tempo kekacauan.>
> **[PAK RT]:** (kaget) <Dialog panik saat **properti hero** mulai lepas kendali!>

- **Shot 6..11:** *Tracking Dolly* + `KICKS` + kombo `fxSpeedLines` + `fxSweat` + kerumunan `diverseFolk`.

### Adegan 4: Klimaks & Puncak
> **[NARATOR]:** <Puncak ketegangan dua gelombang.>
> **[BUDI]:** (panik) <Teriakan klimaks tepat sebelum **ledakan/patah**!> [jeda 0.6s]

- **Shot 12..15 (`golden` · `XFADE 10f`):** Multi-Hit `KICKS` + `fxExplosion` + `fxDebris` + `fxHatFly` + `fxPaperFly`.

### Adegan 5: Resolusi & Penutup
> **[NARATOR]:** [jeda 1.2s — HENING] <Kalimat deadpan pendek pasca-kekacauan.> [jeda 0.4s]
> **[SITI]:** (datar) <Dialog punchline penutup.>
> **[BUDI]:** (nyengir) <Callback kocak yang memicu **twist akhir**!> [jeda 0.8s]

- **Shot 16..18:** Deadpan Hold (`HENING 1.2s`) → `XFADE 12f` ke `day` + *Grand Crane Pull-Out* + `fxConfetti`.

---

## 5. Kontrak Produksi untuk `3d-stickman`
*(Cantumkan penggunaan `voice/voice.wav` + `voice/dialogue_timeline.json` untuk lip-sync/cut pembicara, ekstensi karakter `toon.ts` v2.0, kombo `fx*`, skala outdoor, dan `HENING 1.2s`.)*
```
