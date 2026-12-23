# Katalog Mesin `3d-stickman` v2.0 — Panduan Visual Heboh & Karakter Anti-Monoton

Gunakan referensi ini agar `SCRIPT.md` memaksimalkan seluruh daya sinematik mesin `templates/film/`
dan `templates/audio/` milik skill `3d-stickman` — **bukan** cuma adegan indoor sepi dengan
stickman seragam!

---

## 1. Format & Framing Kamera

| Format | Resolusi Final | Kapan Dipakai | Aturan Framing Naskah |
| :--- | :---: | :--- | :--- |
| **`9:16` (Default)** | `1080×1920` (1080p) / `1440×2560` (2K) | Shorts, Reels, TikTok (default) | Sisi kiri-kanan sempit (`fov` vertikal 50–60 untuk wide). **Susun subjek bertumpuk vertikal** (tokoh/kerumunan di bawah, objek raksasa/ledakan/langit di atas/belakang). |
| **`16:9`** | `1920×1080` (1080p) / `2560×1440` (2K) | Hanya bila user meminta ("landscape", "YouTube", "16:9") | `fov` vertikal 30–44. Leluasa untuk panorama megah, jembatan panjang, parade, atau duel kiri-kanan. |

---

## 2. Pencahayaan (`light`), Skala Dunia & Staging 3-Lapis

| Preset | Tampilan | Cocok Untuk |
| :--- | :--- | :--- |
| **`day`** | Langit biru cerah (`#3373cc` → `#b8d0ec`), matahari hangat (`az 128`, `el 42`), bayangan biru-ungu, awan 3D, kabut atmosfer. | Hook megah, outdoor/kota/laut, eskalasi siang hari, analogi mainan, ending cerah. |
| **`golden`** | Matahari rendah (`el 7–16`), cahaya oranye emas, bayangan violet, piringan matahari + bloom emissive, rim emas di tokoh. | Sidang/akibat, ketegangan sore, misi rahasia, refleksi sejarah, variasi antar-babak. |

### Aturan Staging 3-Lapis (Wajib untuk Visual "Wah"!)
Jangan biarkan shot terlihat seperti ruangan kotak kosong! Di tiap shot penting, susun **3 kedalaman**:
1. **Foreground (`FOREGROUND` / objek dekat lensa ~1/3 shot):** pilar, pagar, siluet kerumunan, bingkai jendela, dedaunan, tumpukan peti/karung — menciptakan efek *parallax* 3D saat kamera bergerak.
2. **Midground (Hero + Aksi Kinetik):** properti hero prosedural yang **aktif bergerak (`pose(state)`)** + tokoh berekspresi + efek 2D berlapis (`fx*`).
3. **Background Hidup:** langit + awan, horizon kota (`build.ts` `house`, pohon `prop`, bukit), permukaan air ber-shader (`y = 0`), atau **kerumunan 20–100 stickman** yang ikut bereaksi serentak!

---

## 3. Koreografi Kamera Sinematik (`story.ts`)

Target kepadatan ala *Kapal Vasa* (90 detik = 21 shot + 29 perpindahan kamera + 8 `KICKS`):
**ada pergantian shot atau gerak kamera baru setiap ~3–4,5 detik!**

| Teknik Kamera | Kode / Pola `story.ts` | Efek Visual & Kapan Dipakai |
| :--- | :--- | :--- |
| **Worm's-Eye Hero Reveal** | Kamera rendah (`y = 1,5 m`) mendongak ke objek tinggi + `roll ±0.035` | Membuat objek hero (kapal, roket, jembatan, gedung, rudal) terasa RAKSASA di Hook! |
| **Aerial Crane Sweep** | `zoom([60, 30, 60], target)` (`DOF: 0`) | Membuka skala kota/laut/arena secara megah di Beat 2 atau transisi babak. |
| **High-Speed Tracking Dolly** | Kamera ikut bergerak sejajar benda/aksi (`onShipLevel` / `shipMid`) | Saat bom meluncur, kereta melaju, jembatan bergoyang, atau meriam terbuka beruntun. |
| **Flash-Forward Teaser** | `cut` mendadak ke puncak kehancuran lalu mundur ke masa persiapan | Memicu rasa penasaran tinggi di akhir Beat 2 / awal Beat 3 (seperti Shot 6 *Vasa*). |
| **Punch Cut + Roll Bergantian** | `cut: true` + `pushK(..., 0.006, 30)` + `roll: +0.04 ↔ -0.04` | Jatuh **0–3 frame sebelum kata pemicu** untuk aksen komedi, kaget, atau eskalasi cepat. |
| **Multi-Hit `KICKS` Chain** | `KICKS` beruntun (3–8 titik per 90 dtk, masing-masing 7 frame) | Dentuman beruntun, ledakan, langkah massal, hantaman angin, gebrak meja, jatuh keras. |
| **Deadpan Flat Hold** | Medium shot datar, `roll: 0`, `pushK` super pelan (`0.0015`) | Kontras sunyi sebelum & saat punchline Beat 5 (`HENING 1.2s`). |
| **Grand Finale Crane Pull-Out** | `glide` panjang `dur: 90–110` frame naik menjauh dari kerumunan ke panorama | Penutup epik yang memuaskan di Beat 8 (seperti Shot 21 *Vasa*). |

- **Transisi:** `FLASH_AT` (kilat putih 4 frame tepat setelah Hook), `XFADE 10–12f` (pindah lokasi/era).
- **DOF:** `close-up` (`12–16 px`), `medium` (`10–12 px`), `wide/aerial` (`0 px` tajam total).
- **Wajib:** tidak boleh ada hold statis ≥ 12 frame (`pushK` wajib aktif di setiap hold).

---

## 4. Sistem Karakter Anti-Monoton (`toon.ts` + Ekstensi Wajib!)

**JANGAN** bikin semua tokoh memakai jas polos dan topi yang sama! `toon.ts` menggambar tokoh
secara prosedural memakai `Pen` API (`hatOn`, `faceFront`, `bodyFront` dengan `p.clip(tp)`),
sehingga menambahkan cabang gaya rambut, pakaian, dan aksesoris baru hanya butuh 5–12 baris
Canvas2D per item!

### A. Proporsi & Warna Kulit (Wajib Bervariasi!)
- **`Build`:** `adult` (standar), `stout` (gempal/berwibawa), `kid` (anak).
- **`scale` (variasi tinggi di `person()`):** `0.86–0.94` (mungil/pendek), `1.0` (standar),
  `1.06–1.14` (jangkung/tinggi besar).
- **`SKINS`:** variasi 4+ warna kulit (`#ffe2c2`, `#f5c9a0`, `#ecd0b6`, `#c99067`, `#9c6b49`).

### B. Rambut & Tutup Kepala — Native + Resep Kustom `hatOn` (`toon.ts`)
- **Native siap pakai:** `crown`, `brim` (+ `feather`), `beanie`, `cap`, `tophat`, `bonnet`,
  `shako`, `shako_tall`, `hair`.
- **Resep Kustom `hatOn` (tandai `[ext: hatOn]` di `SCRIPT.md` agar `3d-stickman` menggambarnya!):**
  - **Gaya Rambut:** `hair_spiky` (rambut jabrik/enerjik), `hair_curly` (keriting/kribo),
    `hair_bun` (cepol rapi), `hair_ponytail` (kuncir kuda), `hair_bob` (rambut bob sebahu),
    `hair_bald_tuft` (botak tengah + rambut samping ala ilmuwan tua), `hair_pompadour` (jambul
    klasik/1950an), `hair_messy` (rambut acak-acakan ala penemu gila).
  - **Tutup Kepala Modern/Profesi:** `hijab` (kerudung rapi), `hardhat` (helm proyek kuning),
    `pilot_goggles` (helm kulit + kacamata penerbang), `astronaut_helmet` (helm kaca bulat),
    `chef_hat` (topi koki tinggi), `beret` (topi baret seniman/militer), `headphones` (headset
    operator/gamer), `headband` (ikat kepala olahraga/pekerja), `fedora` (topi detektif/1940an),
    `mortarboard` (topi toga akademisi), `turban` / `peci` (khas Nusantara/historis).

### C. Pakaian & Pola Badan — Native + Resep Kustom `p.clip(tp)` (`toon.ts`)
- **Native:** `jacket`, `pants`, `boots`, `dress`, `belt`, `buttons`, `sash`, `sword`, `rifle`.
- **Resep Kustom `bodyFront` (tandai `[ext: outfit]` di `SCRIPT.md`!):**
  - `lab_coat` (jas lab putih terbuka + dasi/kemeja dalam + saku pena),
  - `suit_tie` / `bowtie` (setelan jas + kerah V + dasi panjang atau dasi kupu-kupu),
  - `vest` (rompi kontras + lengan kemeja putih),
  - `overalls` (baju terusan mekanik/petani dengan tali & kancing kuningan),
  - `apron` (celemek koki/tukang/pekerja pabrik),
  - `uniform_medals` (seragam perwira + barisan pita medali warna-warni & epolete bahu),
  - `hoodie` (jaket bertudung + tali leher),
  - `striped_shirt` (kaus garis-garis pelaut/kasual),
  - `suspenders` (bretel Y di atas kemeja),
  - `cape` (jubah belakang berkibar untuk raja/pahlawan/komandan),
  - `sarung_batik` / `kebaya` (corak garis/geometris hangat khas Nusantara).
- **Aturan Warna Anti-Monoton:** Setiap tokoh utama dalam 1 adegan **WAJIB memakai warna
  dominan kontras berbeda** (jangan dua tokoh utama sama-sama pakai jas biru tua/cokelat!).
  Gunakan warna hangat & jenuh (`#c4482c`, `#2f4f9a`, `#e8bc4c`, `#2e7d5b`, `#d97724`, `#7b4fa3`,
  `#e8e2d5` jas lab, `#a63a50`).

### D. Aksesoris Wajah & Properti Tangan — Pembeda Instan!
- **Wajah (`faceFront` — tandai `[ext: face]` bila kustom):**
  - Native: `moustache`, `beard`.
  - Kustom: `glasses_round` (kacamata bulat ilmuwan), `glasses_square` (kacamata kotak eksekutif),
    `sunglasses` (kacamata hitam keren), `monocle` (monokel bangsawan), `goatee` (janggut runcing),
    `eyebrows_bushy` (alis tebal khas kakek/jenderal), `bandaid` (plester luka komik).
- **Properti Tangan (`prop` di `bodyFront` — tandai `[ext: prop]` bila kustom):**
  - Native: `icecream`, `shako`, `["hammer", k]`.
  - Kustom: `clipboard` (papan catatan + kertas), `blueprint` (gulungan cetak biru),
    `megaphone` (toa/pengeras suara), `wrench` (kunci pas), `magnifying_glass` (kaca pembesar),
    `briefcase` (koper kulit), `gavel` (palu sidang), `coffee_mug` (gelas kopi berasap),
    `telescope` (teropong), `flag` (bendera berkibar), `trophy` (piala emas), `walkie_talkie`,
    `folder_red` (map rahasia merah), `remote` (tombol merah pemicu!).

### E. 14 Ekspresi Wajah (`Expr`) & 6 Gestur (`arms`)
- **Ekspresi:** `neutral`, `stern`, `grin`, `laugh`, `whistle`, `nervous`, `shock`, `relief`,
  `relief_open`, `dazed`, `pained`, `smile`, `smile_closed`, `lick`.
- **Mode Pose:** depan (`stand`, `stroll`, `march`, `sit`, `fall`) · samping (`stand`, `march`,
  `swing`, `push`).
- **Gestur (`arms`):** `up`, `cheer`, `point`, `shrug`, `fist`, `hold`.

### F. Aturan Kerumunan Anti-Kloning (`Crowd Diversity`)
Jika sebuah shot memakai kerumunan (`20–100` stickman), **DILARANG** memakai satu outfit sama:
- Minimal **6–10 palet warna jaket/gaun berbeda**,
- Minimal **3–4 jenis rambut/topi berbeda** (campuran pria, wanita, anak `scale 0.72`),
- Variasi tinggi (`scale 0.88–1.08`), warna kulit `SKINS`, dan sebagian berkacamata/kumis,
- Koreografi serentak bereaksi ke peristiwa: melompat `cheer`, mundur `shock`, tangan ke atas `up`,
  atau berlari massal (`march`/`fall`)!

---

## 5. Efek 2D Native & Resep Custom High-Impact (`toon.ts` & `cast.ts`)

- **Native `toon.ts`:** `fxBurst`, `fxSplash`, `fxPuff`, `fxStars`, `fxCreak`, `fxRing`,
  `fxNote`, `fxCloud`, `fxSign`, `fxPlank`, `fxDrum`.
- **Resep Custom High-Impact `cast.ts` (`Pen` API — wajib rancang 4–8 per film!):**
  - **Benturan & Ledakan:** `fxExplosion` (awan api oranye-kuning + cincin ledakan), `fxShockwave`
    (gelombang kejut melebar cepat), `fxDebris` (serpihan kayu/logam/bata melayang berputar),
    `fxFire` (lidah api kartun berkedip), `fxSmoke` (gumpalan asap tebal membesar & memudar),
    `fxGlassShatter` (pecahan kaca berkilau).
  - **Kecepatan & Fisika:** `fxSpeedLines` (garis kecepatan komik/anime di tepi aksi!), `fxWind`
    (garis angin melengkung menyapu layar), `fxTrail` (jejak roket/peluru/pesawat), `fxPour`
    (semprotan air deras), `fxBubbles` (gelembung air naik), `fxLightning` (kilat/percikan listrik).
  - **Komedi & Slapstick:** `fxHatFly` (topi/helm terpental ke udara!), `fxPaperFly` (kertas/map
    berhamburan ke langit!), `fxFeathers` (bulu beterbangan!), `fxMoneyRain` (uang/koin jatuh
    bertaburan!), `fxSweat` (tetesan keringat dingin komik di dekat kepala!), `fxConfetti`
    (konfeti perayaan), `fxRadarWave` (gelombang radar/sinyal memancar), `fxQuestionMark` /
    `fxExclamation` (tanda `?` / `!` kartun kecil di atas kepala saat kaget/bingung).

---

## 6. Properti Hero Prosedural & Skala Massal (`ship.ts` / `InstancedMesh`)

- **Objek Hero wajib punya minimal 3–5 bagian bergerak yang dikendalikan `pose(state)`** (bukan
  kotak diam!): mis. sayap/sirip berbelok, pintu/penutup terbuka, roda/baling-baling berputar,
  kabel putus & terayun, badan retak/miring/runtuh/tenggelam, cahaya emissive menyala.
- **Skala Massal (`InstancedMesh`):** mesin sangat ringan merender puluhan/ratusan objek sekaligus
  (64 meriam, 30 pekerja berlari, 20 bom jatuh, 50 kotak/karung, armada pesawat/kapal, hujan batu
  atau puing) — manfaatkan ini untuk menciptakan momen **"WAH"**!

---

## 7. Musik & Multi-Layer SFX (`instruments.py` & `sfx_gen.py`)

- **Instrumen:** `brass` (`tuba`, `horn`, `stab`, `soft`, + `fall` melorot), `glock`, `vibes`,
  `musicbox`, `triangle`, `fife`, `whistle`, `pluck` (pizzicato), `pad` (`trem`), `snare`,
  `snare_roll`, `cymbal`, `timpani`, `brush`.
- **SFX:** `creak`, `clink`, `rattle`, `deck_flex`, `chain_groan`, `bolt_strain`, `bolt_snap`,
  `chain_whip`, `timber_tear`, `wood_crack`, `hammer_hit`, `swing_squeak`, `push_thump`, `thock`,
  `cannon`, `boot`, `column_stomp`, `stroll_step`, `whoosh`, `water_bed`, `splash_big`, `bubbles`,
  `plop`, `breeze`, `flag_flutter`, `bird_chirps`, `crickets`, `oof`, `whoa`, `babble`, `hurrah`,
  `applause`, `crowd`, `cheer`, `gasp`.
- **Resep Audio Heboh:** lapiskan **3 unsur** pada momen klimaks (mis. `cannon`/`wood_crack` +
  `snare_roll`/`cymbal` + reaksi `crowd`/`gasp`/`whoa`) — lalu potong ke **`HENING 1.2s` total**
  pada Beat 5 agar kontras komedinya meledak!
