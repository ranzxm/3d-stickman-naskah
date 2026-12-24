# Katalog Mesin `3d-stickman` v3.0 — Dual Visual Style, Kartun 2D Modern & Stickman Klasik

Gunakan referensi ini agar `SCRIPT.md` memaksimalkan seluruh daya sinematik mesin **`templates/engine/`**
dan **`templates/audio/`** milik skill **`3d-stickman` v3.0** — baik **Dual Style `stylized3d` (Default v3.0: Dunia 3D Stylized PBR tanpa Blender + Karakter Kartun 2D Vektor Modern `cartoon.ts`)** maupun **`toon2d` (Klasik Vasa / Stickman Kepala Kacang)** serta **aset/rig `.glb`**!

---

## 0. Dual Visual Style & Sistem Kartun 2D Modern (`cartoon.ts` — Default v3.0!)

- **`STYLE = "stylized3d"` (Default v3.0):** Dunia 3D Stylized PBR ala Blender EEVEE (`buildTerrainMesh` 5 bioma + `snapToTerrain`, air *Anisotropic Fresnel* `createStylizedWater`, pohon *leaf-cluster* + bayangan bercak daun `FoliageBuilder`, `buildBananaPlant`, `buildGrassTufts`, cuaca deterministik `WeatherSystem` `rain`/`snow`/`leaves`/`fireflies`, `CutawayRoom`, lampu `PointLight`/`SpotLight` fisik + HDR Bloom + ACES Filmic), dipasangkan dengan karakter **`cartoonPerson()` (`engine/toon/cartoon.ts`)** dan/atau aset `.glb` (`loadGLBKit` + `RiggedCharacter`).
- **`STYLE = "toon2d"` (Klasik Kapal Vasa):** Dunia bergaris tinta `InkPass`, `TWO_TONE` + 8 lampu lokal toon, dan kartu stickman kepala kacang `person()` (`engine/toon/core.ts`).

### Karakter Kartun 2D Vektor Modern (`cartoon.ts` · `CartoonOutfit` & `CartoonOpts`)
Menggunakan **2-Pass Union Silhouette** (bahu/lengan & pinggul/celana menyatu 100% tanpa garis potongan), **2-Bone IK (`ik2D`)**, tangan 5 jari (`open`/`fist`/`relaxed`/`chin`), sneakers / kaus kaki tidur (`barefoot: true`), dan bayangan siluet nyata:
- **11 Gaya Rambut / Topi / Helm (`hairStyle`):** `space_buns`, `cap_backwards`, `spiky_side`, `wavy_curly`, `wavy_part`, `cap_front`, `hijab` (+ `brooch`), `ponytail`, `bob`, `neat`, **`helmet`** (helm skuter/motor dengan garis balap & visor kaca transparan *flip-up*).
- **7 Atasan (`topStyle`):** `tee`, `open_jacket`, `striped_tee`, `sweater`, `hoodie`, `gamis`, `plaid` (`sleeves: "short" | "long"`).
- **4 Bawahan (`bottomStyle`):** `shorts_denim`, `shorts_sport`, `pants`, `skirt` (ikut menekuk/menjuntai natural saat berlari, duduk, maupun berkendara!).
- **13 Pose Deterministik (`pose`):** `idle`, `walk`, `walk_wave`, **`sprint`** (siklus lari 2-Bone IK langkah & ayunan tangan bergantian 180° + *flight bounce*), **`jump_joy`** (antisipasi jongkok → lompat), `shock_talk`, `think`, `cross_grumpy`, `talk`, `wave`, **`sit`** (duduk di bangku/kursi), **`drive`** (berkendara skuter/motor/mobil 3D), **`sleep`** (otomatis rebah horizontal 1:1 di `cartoonPerson()` — cocok untuk kasur berselimut 3D maupun sofa/bangku!).
- **Ekspresi Modern & Lip-Sync (`expr` + `visemeAt`):** `smile`, `happy_open`, `joy`, `grin`, `determined`, `shock`, `curious`, `pout`, `angry`, `neutral`, **`sleep`** (mata terpejam tenang `◡ ◡`), **`snore`** (mulut ngorok `o` berdenyut), ditambah `visemeAt(t, speaker, timeline)` + `talkTiltAt()` + `barefoot: true`.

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
| **`overcast`** | Langit abu-biru mendung (`#657792` → `#c4cddb`), cahaya difus lembut (`term: 0.36`), bayangan lembut, air biru-slate. | Badai, ketegangan pra-bencana, adegan industri/cuaca suram, kontras sebelum klimaks. |
| **`night`** | Langit biru dongker dalam (`#0b142d` → `#273a66`), cahaya bulan dingin (`az 136`, `el 34`), piringan bulan + halo, lampu jalan/taman `PointLight` + bloom emissive menonjol. | Misi malam, eksperimen rahasia, peluncuran/antariksa, pencurian, panggung sorot dramatis. |
| **`space`** | Langit antariksa pekat berbintang (`stars: 1`), pencahayaan orbital kontras tinggi + bloom emissive terang. | Roket, satelit, planet, sci-fi luar angkasa, misi orbit. |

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

## 4. Sistem Karakter Anti-Monoton (`toon.ts` v2.0 — 100% Built-In!)

**JANGAN** bikin semua tokoh memakai jas polos dan topi yang sama! Pada repo pendamping
**`ranzxm/3d-stickman` v2.0**, seluruh gaya rambut, tutup kepala, pakaian, aksesoris wajah,
properti tangan, dan generator kerumunan di bawah ini sudah **built-in siap pakai** di `toon.ts`
(tergambar otomatis di tampilan depan `bodyFront` maupun samping `bodySide`!).

### A. Proporsi & Warna Kulit (Wajib Bervariasi!)
- **`Build`:** `adult` (standar), `stout` (gempal/berwibawa), `kid` (anak).
- **`scale` (variasi tinggi di `person()`):** `0.86–0.94` (mungil/pendek), `1.0` (standar),
  `1.06–1.14` (jangkung/tinggi besar).
- **`SKINS` (6 warna kulit built-in):** `#ffe2c2`, `#f5c9a0`, `#ecd0b6`, `#c99067`, `#9c6b49`, `#744b32`.

### B. 39 Rambut & Tutup Kepala Built-In (`Outfit.hat` · `HatKind`)
- **Klasik (9):** `crown`, `brim` (+ `feather`), `beanie`, `cap`, `tophat`, `bonnet`, `shako`, `shako_tall`, `hair`.
- **Gaya Rambut v2.0+v2.1 Built-In (12):** `hair_spiky` (rambut jabrik/enerjik), `hair_curly` (keriting/kribo),
  `hair_bun` (cepol rapi), `hair_ponytail` (kuncir kuda), `hair_bob` (rambut bob sebahu),
  `hair_bald_tuft` (botak tengah + rambut samping ala ilmuwan tua), `hair_pompadour` (jambul klasik),
  `hair_messy` (rambut acak-acakan ala penemu gila), **`hair_afro`** (afro bulat tebal), **`hair_pigtails`**
  (kuncir dua ceria), **`hair_sidepart`** (belah pinggir rapi), **`hair_long`** (rambut panjang tergerai).
- **Tutup Kepala Modern/Profesi/Budaya/Tema v2.0+v2.1 Built-In (18):** `hijab`, `hardhat`, `pilot_goggles`,
  `astronaut_helmet`, `chef_hat`, `beret`, `headphones`, `headband`, `fedora`, `mortarboard`, `turban`, `peci`,
  **`blangkon`** (Jawa/Nusantara), **`caping`** (anyaman bambu), **`cowboy`**, **`pirate_hat`**, **`wizard_hat`**,
  **`party_hat`**.

### C. 20 Gaya Pakaian Built-In (`Outfit.style` · `OutfitStyle` + `cape`, `accent`, `shirt`)
- **Dasar:** `jacket`, `pants`, `boots`, `dress`, `belt`, `buttons`, `sash`, `sword`, `rifle`.
- **Gaya Pakaian v2.0+v2.1 Built-In (`o.style`):**
  - `lab_coat`, `suit_tie`, `bowtie`, `vest`, `overalls`, `apron`, `uniform_medals`, `hoodie`,
    `striped_shirt`, `suspenders`, `cape` (atau `o.cape: "#hex"`), `sarung_batik`, `kebaya`,
  - **v2.1 baru:** **`tshirt_star`** (kaus emblem bintang), **`kimono`** (kerah Y + obi), **`armor`** (baju zirah baja),
    **`tracksuit`** (jaket olahraga bergaris), **`doctor_scrubs`** (seragam medis + stetoskop), **`police_uniform`**
    (seragam polisi + lencana), **`chef_double`** (jaket koki double-breasted + syal).
- **Aturan Warna Anti-Monoton:** Setiap tokoh utama dalam 1 adegan **WAJIB memakai warna
  dominan kontras berbeda** (jangan dua tokoh utama sama-sama pakai jas biru tua/cokelat!).
  Gunakan warna hangat & jenuh (`#c4482c`, `#2f4f9a`, `#e8bc4c`, `#2e7d5b`, `#d97724`, `#7b4fa3`,
  `#e8e2d5` jas lab, `#a63a50`).

### D. 14 Aksesoris Wajah & 30 Properti Tangan Built-In!
- **Wajah (`Outfit.glasses`, `faceAcc`, `moustache`, `beard`, `goatee`, `bushyBrows`, `bandaid`, `blush`, `freckles`, `scar`, `eyepatch`, `faceMask`, `earrings`):**
  `moustache`, `beard`, `goatee`, `eyebrows_bushy`, `glasses_round`, `glasses_square`, `sunglasses`, `monocle`,
  `bandaid`, + **v2.1:** `blush`, `freckles`, `scar`, `eyepatch`, `face_mask`, `earrings`.
- **30 Properti Tangan Built-In (`FrontOpts.prop`):**
  `icecream`, `shako`, `["hammer", k]`, `clipboard`, `blueprint`, `megaphone`, `wrench`,
  `magnifying_glass`, `briefcase`, `gavel`, `["gavel", k]`, `coffee_mug`, `telescope`, `flag`,
  `trophy`, `walkie_talkie`, `folder_red`, `remote`, `camera`, `torch`, `money`, + **v2.1:**
  `phone`, `mic`, `umbrella`, `sword_prop`, `pan`, `book`, `gift`, `balloon`, `kite_spool`, `bowl`.

### E. 24 Ekspresi Wajah (`Expr`), Lip-Sync (`talk`) & 13 Gestur (`arms`)
- **Ekspresi (24):** `neutral`, `stern`, `grin`, `laugh`, `whistle`, `nervous`, `shock`, `relief`,
  `relief_open`, `dazed`, `pained`, `smile`, `smile_closed`, `lick`, + **v2.1:** `angry`, `furious`,
  `sad`, `cry`, `confused`, `smug`, `excited`, `love`, `sleepy`, `wink`.
- **Lip-Sync Dialog (v2.1):** `FrontOpts.talk` / `SideOpts.talk` (`0..1`) + `talkAt(t, speaker, timeline, words)` & `talkTiltAt()` di `cast.ts`.
- **Mode Pose:** depan (`stand`, `stroll`, `march`, `sit`, `fall`) · samping (`stand`, `march`,
  `swing`, `push`).
- **Gestur (`arms`, 13):** `up`, `cheer`, `point`, `shrug`, `fist`, `hold`, + **v2.1:** `cross` (bersedekap),
  `hips` (berkacak pinggang), `facepalm` (tepuk jidat), `think` (pegang dagu), `pray` (mohon/salam),
  `wave_both` (melambai panik), `talk` (menjelaskan saat bicara).

### F. Aturan Kerumunan Anti-Kloning (`diverseFolk(v, era)`)
Jika sebuah shot memakai kerumunan (`20–100` stickman), **DILARANG** memakai satu outfit sama —
gunakan helper built-in **`diverseFolk(v, era)`** (`era`: `"modern" | "historic" | "worker" | "scientist" | "nusantara"`):
- Otomatis menghasilkan **10 palet warna jaket/gaun jenuh berbeda**,
- Beragam rambut/topi & gaya pakaian + **6 warna kulit `SKINS`**,
- Variasi tinggi (`scale 0.72–1.08`), sebagian berkacamata/kumis/jenggot,
- Koreografi serentak bereaksi ke peristiwa: melompat `cheer`, mundur `shock`, tangan ke atas `up`,
  atau berlari massal (`march`/`fall`)!

---

## 5. 37 Efek 2D Built-In High-Impact (`engine/toon/core.ts` v3.0)

Semua fungsi `fx*` di bawah ini sudah **built-in di `engine/toon`** (tinggal import langsung di `cast.ts` — wajib padukan 4–8 efek per film!):
- **Klasik:** `fxBurst`, `fxSplash`, `fxPuff`, `fxStars`, `fxCreak`, `fxRing`, `fxNote`, `fxCloud`, `fxSign`, `fxPlank`, `fxDrum`.
- **Benturan & Ledakan:** `fxExplosion` (awan api oranye-kuning + cincin asap), `fxShockwave`
  (gelombang kejut melebar cepat), `fxDebris` (serpihan kayu/logam/bata melayang berputar),
  `fxFire` (lidah api kartun berkedip), `fxSmoke` (gumpalan asap tebal membesar & memudar),
  `fxGlassShatter` (pecahan kaca berkilau).
- **Kecepatan & Fisika:** `fxSpeedLines` (garis kecepatan komik/anime di tepi aksi!), `fxWind`
  (garis angin melengkung menyapu layar), `fxTrail` (jejak roket/peluru/pesawat), `fxPour`
  (semprotan air deras), `fxBubbles` (gelembung air naik), `fxLightning` (kilat/percikan listrik).
- **Komedi, Slapstick & Kehidupan Sehari-hari:** `fxHatFly` (topi/helm terpental ke udara!), `fxPaperFly` (kertas/map
  berhamburan ke langit!), `fxFeathers` (bulu beterbangan!), `fxMoneyRain` (uang/koin jatuh
  bertaburan!), `fxSweat` (tetesan keringat dingin komik di dekat kepala!), `fxConfetti`
  (konfeti perayaan), `fxRadarWave` (gelombang radar/sinyal memancar), `fxExclaim` (`"!"` / `"?"` / `"!?"`,
  plus alias `fxExclamation` & `fxQuestionMark`), `fxAnger` (urat marah komik berkedip), `fxHearts` (hati melayang naik), **`fxZzz`** (v3.0 · tiga huruf `Z` komik melayang lembut untuk adegan tidur `pose: "sleep"`!).

---

## 6. Properti Hero Prosedural & Skala Massal (`ship.ts` / `InstancedMesh`)

- **Objek Hero wajib punya minimal 3–5 bagian bergerak yang dikendalikan `pose(state)`** (bukan
  kotak diam!): mis. sayap/sirip berbelok, pintu/penutup terbuka, roda/baling-baling berputar,
  kabel putus & terayun, badan retak/miring/runtuh/tenggelam, cahaya emissive menyala.
- **Skala Massal (`InstancedMesh`):** mesin sangat ringan merender puluhan/ratusan objek sekaligus
  (64 meriam, 30 pekerja berlari, 20 bom jatuh, 50 kotak/karung, armada pesawat/kapal, hujan batu
  atau puing) — manfaatkan ini untuk menciptakan momen **"WAH"**!

---

## 7. Musik 5 Genre, 25 Instrumen & Multi-Layer SFX (`mixer.py`, `instruments.py` & `sfx_gen.py` v3.0)

- **5 Preset Genre (`mixer.py` v3.0):** `nusantara`, `komedi_dialog`, `sains_tech`, `tegang_misteri`, `dokumenter_sejarah` (vectorized 4× oversampled true-peak limiter −1,2 dBTP, auto-baca `shots.json` & `dialogue_timeline.json`).
- **Instrumen (25):** `brass` (`tuba`, `horn`, `stab`, `soft`, + `fall` melorot), `glock`, `vibes`,
  `musicbox`, `triangle`, `fife`, `whistle`, `pluck` (pizzicato), `pad` (`trem`), `snare`,
  `snare_roll`, `cymbal`, `timpani`, `brush`, + **v3.0 baru:** `gamelan`, `kendang`, `suling`, `piano`, `kick`, `synth_lead`, `marimba`, dll.
- **SFX:** `creak`, `clink`, `rattle`, `deck_flex`, `chain_groan`, `bolt_strain`, `bolt_snap`,
  `chain_whip`, `timber_tear`, `wood_crack`, `hammer_hit`, `swing_squeak`, `push_thump`, `thock`,
  `cannon`, `boot`, `column_stomp`, `stroll_step`, `whoosh`, `water_bed`, `splash_big`, `bubbles`,
  `plop`, `breeze`, `flag_flutter`, `bird_chirps`, `crickets`, `oof`, `whoa`, `babble`, `hurrah`,
  `applause`, `crowd`, `cheer`, `gasp`.
- **Resep Audio Heboh:** lapiskan **3 unsur** pada momen klimaks (mis. `cannon`/`wood_crack` +
  `snare_roll`/`cymbal` + reaksi `crowd`/`gasp`/`whoa`) — lalu potong ke **`HENING 1.2s` total**
  pada Beat 5 agar kontras komedinya meledak!
