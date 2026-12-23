# Template Baku: `SCRIPT.md` dan `VO_SHEET.md`

Ikuti struktur markdown di bawah ini persis agar:
1. Langsung kompatibel dengan Langkah 1 skill **`3d-stickman`**.
2. Bisa diparse dan divalidasi secara akurat oleh **`scripts/analyze_script.ts`** (khususnya
   blok kutipan `> ...` untuk teks VO lisan, heading `### Beat N: ...`, dan kolom tabel fakta).

---

## Template A: `SCRIPT.md`

```markdown
# Naskah 3D Stickman: <Judul Film>

- **Slug Proyek:** `<slug-film>`
- **Format:** `9:16` <!-- atau `16:9` jika diminta user -->
- **Target Durasi:** `90 detik` <!-- maks mutlak 600 detik / 10 menit -->
- **Bahasa VO:** `Indonesia`
- **Struktur:** `1 Babak (8 Beat)` <!-- atau `4 Babak (Video Panjang)` -->

---

## 1. Tabel Fakta & Sumber

| No | Fakta / Klaim / Lelucon Nyata | Tahun / Angka | Sumber Terverifikasi | Dipakai di Beat |
| :---: | :--- | :--- | :--- | :---: |
| 1 | <Fakta hook yang mengejutkan> | <Tahun / angka> | <Nama sumber + URL> | Beat 1 |
| 2 | <Fakta latar & ambisi> | <Tahun / angka> | <Nama sumber + URL> | Beat 2 |
| 3 | <Fakta eskalasi 1–3> | <Tahun / angka> | <Nama sumber + URL> | Beat 3 |
| 4 | <Fakta momen gagal/kronologi> | <Tahun / angka> | <Nama sumber + URL> | Beat 4 |
| 5 | <Fakta ironis/lucu NYATA untuk deadpan> | <Tahun / angka> | <Nama sumber + URL> | Beat 5 |
| 6 | <Fakta penyebab fisika/teknis> | <Angka/konsep> | <Nama sumber + URL> | Beat 6 |
| 7 | <Fakta akibat/dampak/aturan baru> | <Tahun / angka> | <Nama sumber + URL> | Beat 7 |
| 8 | <Fakta penutup/twist masa kini> | <Tahun / angka> | <Nama sumber + URL> | Beat 8 |

---

## 2. Blueprint Produksi (Ramah Mesin `3d-stickman`)

### Set 3D Reusable (maks 1–3 set utama untuk Short)
1. **Set A (`<nama_set>`):** <deskripsi singkat + preset `day`/`golden`>.
2. **Set B (`<nama_set_analogi>`):** <set mini untuk Beat 6>.
3. **Set C (`<nama_set_akibat>`):** <set untuk Beat 7/8>.

### Properti Hero Prosedural (`templates/film/` pattern)
- **<Nama Properti Hero>:** <bentuk geometris utama + parameter gerak `pose(state)` per frame>.
- **Properti Analogi (Beat 6):** <benda sehari-hari sederhana yang menjelaskan sebab-akibat>.

### Daftar Tokoh Stickman (`toon.ts`)
| Tokoh | Build | Topi & Outfit Native | Peran |
| :--- | :--- | :--- | :--- |
| `<Tokoh Utama>` | `stout` | `crown` / `brim`, jas `#2c4a96`, selempang `#f2c445` | <peran singkat> |
| `<Insinyur/Ahli>` | `adult` | `tophat` / `cap`, jas `#b36d38` | <peran singkat> |
| `<Anak Analogi>` | `kid` | `cap` merah `#e2453c`, jaket `#f08a2c` | Peraga analogi Beat 6 |
| `<Kerumunan>` | `adult` | variasi `townsfolk` / `beanie` / `bonnet` | Penonton / pekerja |

### Konsep Musik & Audio (`instruments.py` & `sfx_gen.py`)
- **Tema Utama (8 birama):** <tangga nada, tempo BPM, instrumen utama mis. `brass` horn + `tuba` + `snare`>.
- **Peta Suasana Musik:** Hook/Latar (fanfare) → Eskalasi (`pluck` pizzicato + `timpani`) → Gagal (`pad` tremolo → kromatik `tuba` + `snare_roll`) → Punchline (**`HENING 1.2s`**) → Analogi (`musicbox` + `pluck`) → Akibat (`golden` pompous `brass`) → Penutup (reprise hangat).
- **SFX Kunci:** <daftar fungsi `sfx_gen.py` yang dipakai>.

---

## 3. Naskah Per Beat

> **Konvensi:** Semua teks di dalam blockquote (`> ...`) adalah **teks VO lisan**. Kata **tebal** adalah kata pemicu cut kamera / ekspresi / `KICKS` (visual jatuh 0–3 frame sebelum kata). Penanda jeda memakai `[jeda 0.5s]` atau `[jeda 1.2s]`.

<!-- Untuk video panjang 3–10 menit, tambahkan heading `### Babak 1: <Judul Babak>` sebelum beat-beat di dalam babak tersebut. -->

### Beat 1: Hook
> <Kalimat hook 1–2 kalimat tajam dengan **kata pemicu** di akhir.> [jeda 0.4s]

- **Shot & Cahaya:** Shot 1–2 (`day`), `crowd: none` → `<hero>`.
- **Kamera & Transisi:** Close-up hero → `cut` ke wide megah pada **kata pemicu**, `pushK`, `roll: -0.03 → +0.035`. **`FLASH_AT` (kilat putih 4 frame) tepat di akhir kalimat Hook.** Framing `9:16`: subjek bertumpuk vertikal.
- **Visual & Ekspresi:** <aksi visual konkret tanpa teks layar>.
- **Audio & SFX:** Tema fanfare mulai + `cymbal` crash di `FLASH_AT`.

### Beat 2: Latar
> <Teks VO latar tahun, tempat, dan kebanggaan dengan **kata pemicu**.>

- **Shot & Cahaya:** Shot 3–5 (`day`).
- **Kamera & Transisi:** Aerial establishing (`DOF: 0`) → `glide` 28f ke detail angka visual (`pushK` + punch).
- **Visual & Ekspresi:** <tokoh utama ekspresi `grin`, gestur `up`/`point`, properti menunjukkan skala>.
- **Audio & SFX:** Tema fanfare lanjut + `glock` kilau + SFX `<nama_sfx>`.

### Beat 3: Eskalasi
> <Tangga 1–3/4 kenaikan ketegangan dan tanda bahaya dengan **kata pemicu**.> [jeda 0.5s]

- **Shot & Cahaya:** Shot 6–10 (`day`).
- **Kamera & Transisi:** `XFADE` 10f ke set tes/persiapan → serangkaian `cut` & `glide` makin rapat, `roll` bergantian ±0.04.
- **Visual & Ekspresi:** <transisi ekspresi `grin` → `nervous` → `stern`, gestur `fist`/`point`, efek `fxCreak`>.
- **Audio & SFX:** Musik pindah ke `pluck` pizzicato + `timpani` per beat + `stab` + `cymbal` di puncak eskalasi.

### Beat 4: Momen Gagal / Patah
> <Gelombang 1 (sempat lega) lalu gelombang 2 (puncak kegagalan) dengan **kata pemicu**.> [jeda 0.6s]

- **Shot & Cahaya:** Shot 11–16 (`day`).
- **Kamera & Transisi:** `XFADE` 10f → `cut` + **`KICKS`** tepat di kata benturan/patah!
- **Visual & Ekspresi:** <kerumunan `cheer` → `shock` → `relief` (gelombang 1) → `shock` + `fxSplash`/`fxBurst`/`fxWind`>.
- **Audio & SFX:** `pad` tremolo → chord lega singkat → `pad` tremolo → turunan kromatik `tuba` + `snare_roll` + `cymbal` + SFX bencana.

### Beat 5: Lelucon Datar / Ironi
> [jeda 1.2s] <Satu atau dua kalimat deadpan ("Untungnya… / Sayangnya…") dari **fakta nyata** bersumber.> [jeda 0.5s]

- **Shot & Cahaya:** Shot 17 (`day`).
- **Kamera & Transisi:** `cut` ke medium shot datar, `pushK` pelan, tanpa `roll` heboh.
- **Visual & Ekspresi:** <tokoh/kerumunan ekspresi `neutral` → `dazed`, gestur `shrug`, efek `fxStars` atau `fxBubbles` kecil>.
- **Audio & SFX:** **`HENING 1.2s`** (musik diputus total sebelum dan saat punchline!), hanya ambient tipis / satu bunyi `plop` kering.

### Beat 6: Penjelasan Analogi
> <Penjelasan satu prinsip fisika/sebab melalui analogi mainan/benda sehari-hari dengan **kata pemicu**.>

- **Shot & Cahaya:** Shot 18 (`day`), `crowd: kid` (set mini analogi).
- **Kamera & Transisi:** `XFADE` 10f ke set mini, `DOF: 12 px`, framing vertikal bersih (`9:16`: anak di atas, benda analogi di bawah).
- **Visual & Ekspresi:** <anak `kid` memperagakan versi stabil (`smile`) lalu versi salah → terbalik (`shock` + `fxRing`/`fxBurst`)>.
- **Audio & SFX:** Musik berubah ke `musicbox` + `pluck`, SFX `plop`/`wood_crack`, `glock` naik saat terbalik.

### Beat 7: Akibat
> <Dampak sejarah, persidangan, atau aturan baru yang lahir dengan **kata pemicu**.>

- **Shot & Cahaya:** Shot 19 (**`golden`**), `crowd: court` / set akibat.
- **Kamera & Transisi:** `XFADE` 12f pindah ke suasana senja emas, `glide` antar-tokoh saling menunjuk.
- **Visual & Ekspresi:** <tokoh-tokoh ekspresi `stern` & `nervous`, saling `point` lalu `shrug`>.
- **Audio & SFX:** Musik akord `brass` pompous/resmi + `thock` ketukan palu/meja + `babble`.

### Beat 8: Penutup (Callback / Twist)
> <Twist ironis penutup yang mengembalikan cerita ke masa kini / callback ke Hook dengan **kata pemicu**.> [jeda 0.8s]

- **Shot & Cahaya:** Shot 20–21 (`day`), set penutup.
- **Kamera & Transisi:** `XFADE` 12f → `glide` perlahan menjauh/megah (`pushK` halus hingga ekor).
- **Visual & Ekspresi:** <kerumunan `smile`/`cheer` + `fxNote`/kilau, callback visual ke objek Hook>.
- **Audio & SFX:** Reprise tema utama versi hangat (`brass` soft + `glock` + `applause`/`hurrah`), fade-out 1,2 s.

---

## 4. Ringkasan Shot & Estimasi Pacing

| Shot | Beat | Estimasi Detik | Cahaya | Set / Crowd | Fokus Utama |
| :---: | :--- | :---: | :---: | :--- | :--- |
| 1–2 | Beat 1 (Hook) | 0–6 s | `day` | `<Set A>` | <ringkas> |
| ... | ... | ... | ... | ... | ... |
```

---

## Template B: `VO_SHEET.md`

```markdown
# Lembar Rekam VO: <Judul Film>

- **Target Durasi:** `<X> detik` (~`<Y>` kata, kecepatan santai-tegas ~3,0 kata/detik)
- **Gaya Baca:** Satu nada bercerita yang jernih, ritmis, sedikit datar/ironis saat punchline.
  Jangan menaikkan volume berteriak (mix `3d-stickman` menjaga gain VO asli).
- **Simpan hasil rekaman sebagai:** `voice/voice.wav` (mono/stereo WAV, bersih tanpa musik).

## Panduan Pelafalan Kata Sulit
| Kata di Naskah | Cara Baca |
| :--- | :--- |
| `<Nama Asing 1>` | `<cara baca fonetis>` |
| `<Istilah 2>` | `<cara baca fonetis>` |

## Perintah `stt.py` Siap Pakai (Langkah 3 `3d-stickman`)
```bash
python scripts/stt.py voice/voice.wav voice/words.json id "<Nama Asing 1>, <Istilah 2>, <Tahun/Istilah Kunci>"
```

---

## Teks VO Siap Baca

### [Beat 1 — Hook] *(penuh energi, potong tegas di akhir)*
<Teks VO bersih persis sama kata-per-kata dengan SCRIPT.md> [jeda 0.4s]

### [Beat 2 — Latar] *(bangga, megah)*
<Teks VO bersih>

### [Beat 3 — Eskalasi] *(ritme sedikit naik, makin tegang)*
<Teks VO bersih> [jeda 0.5s]

### [Beat 4 — Momen Gagal] *(cepat di puncak, lega sebentar, lalu jatuh)*
<Teks VO bersih> [jeda 0.6s]

### [Beat 5 — Lelucon / Ironi] *(DATAR — biarkan hening dulu!)*
[jeda 1.2s — HENING] <Teks VO bersih> [jeda 0.5s]

### [Beat 6 — Penjelasan Analogi] *(santai, jelas, seperti bercerita ke teman)*
<Teks VO bersih>

### [Beat 7 — Akibat] *(sedikit sarkas/resmi)*
<Teks VO bersih>

### [Beat 8 — Penutup] *(hangat, senyum tipis di kalimat terakhir)*
<Teks VO bersih> [jeda 0.8s]
```
