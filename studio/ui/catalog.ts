export interface CatalogGroup {
  id: string;
  title: string;
  subtitle: string;
  items: Array<{ code: string; desc: string }>;
}

export const TOPIC_PRESETS = [
  "Kegagalan Jembatan Tacoma Narrows 1940",
  "Great Emu War Australia 1932",
  "Kenapa Menara Pisa Bisa Miring tapi Tidak Roboh",
  "Kesalahan Satelit Mars Climate Orbiter NASA 1999",
  "Insiden Kapal Perang Vasa Swedia 1628",
];

export const NICHE_OPTIONS = [
  "Sejarah & Kegagalan Teknik",
  "Sains & Eksperimen Nyeleneh",
  "Sejarah Nusantara & Indonesia",
  "Militer & Strategi Absurd",
  "Arsitektur, Kapal & Transportasi",
  "Tokoh & Penemuan Tak Terduga",
];

export const ENGINE_CATALOG: CatalogGroup[] = [
  {
    id: "expr",
    title: "14 Ekspresi Wajah Native (toon.ts)",
    subtitle: "Klik chip untuk menyalin token `Expr` ke clipboard / menyisipkan ke editor.",
    items: [
      { code: "neutral", desc: "Datar, deadpan, jeda canggung sebelum punchline" },
      { code: "stern", desc: "Tegas, ngotot, marah terkendali, memerintah" },
      { code: "grin", desc: "Menyeringai bangga, terlalu percaya diri" },
      { code: "laugh", desc: "Tertawa lepas, euforia, mengejek" },
      { code: "whistle", desc: "Pura-pura santai saat situasi mulai gawat" },
      { code: "nervous", desc: "Cemas, ragu, takut membantah atasan" },
      { code: "shock", desc: "Kaget berat, mata melotot saat momen patah" },
      { code: "relief", desc: "Lega singkat (momen harapan palsu gelombang #1)" },
      { code: "relief_open", desc: "Lega lebar menghela napas panjang" },
      { code: "dazed", desc: "Pusing, bengong pasca-bencana (+ fxStars)" },
      { code: "pained", desc: "Meringis kesakitan / menahan beban" },
      { code: "smile", desc: "Senyum ramah, puas, penutup hangat" },
      { code: "smile_closed", desc: "Senyum mata terpejam, bangga tenang" },
      { code: "lick", desc: "Ekspresi usil anak kecil (mis. es krim)" },
    ],
  },
  {
    id: "gestures",
    title: "Gestur, Pose, Build & Topi (toon.ts)",
    subtitle: "Kombinasi native yang langsung dirender tanpa menggambar aset baru.",
    items: [
      { code: "arms: up", desc: "Angkat tangan / menyerah / panik" },
      { code: "arms: cheer", desc: "Sorak gembira di kerumunan" },
      { code: "arms: point", desc: "Menunjuk / menyalahkan (sidang Beat 7)" },
      { code: "arms: shrug", desc: "Angkat bahu deadpan (Beat 5)" },
      { code: "arms: fist", desc: "Mengepal tegas / ngotot" },
      { code: "arms: hold", desc: "Memegang properti" },
      { code: "build: stout", desc: "Tubuh gempal/berwibawa (raja, pejabat)" },
      { code: "build: adult", desc: "Tubuh dewasa standar" },
      { code: "build: kid", desc: "Tubuh anak (peraga analogi Beat 6)" },
      { code: "hat: crown", desc: "Mahkota emas" },
      { code: "hat: brim", desc: "Topi lebar abad 17 (+ feather)" },
      { code: "hat: beanie", desc: "Kupluk pelaut / pekerja" },
      { code: "hat: cap", desc: "Topi pet (anak / pekerja)" },
      { code: "hat: tophat", desc: "Topi tinggi bangsawan / insinyur" },
      { code: "hat: bonnet", desc: "Topi wanita historis" },
      { code: "hat: shako", desc: "Topi militer (atau shako_tall perwira)" },
    ],
  },
  {
    id: "camera",
    title: "Kamera, Cahaya & Transisi (story.ts)",
    subtitle: "Istilah standar yang dibaca langsung saat memetakan SCRIPT.md ke story.ts.",
    items: [
      { code: "FLASH_AT", desc: "Kilat putih 4 frame tepat setelah kalimat Hook" },
      { code: "XFADE 10f", desc: "Crossfade pindah tempat/waktu (10–12 frame)" },
      { code: "KICKS", desc: "Guncangan benturan 7 frame (bukan handheld)" },
      { code: "pushK", desc: "Dorong pelan maju wajib di tiap hold (cegah beku)" },
      { code: "glide 28f", desc: "Kamera meluncur halus smootherstep (18–40f)" },
      { code: "cut", desc: "Potong keras 0–3 frame sebelum kata pemicu" },
      { code: "roll: ±0.04", desc: "Miring 4–5° bergantian pada beat penekanan" },
      { code: "light: day", desc: "Langit biru cerah, bayangan biru-ungu (az 128)" },
      { code: "light: golden", desc: "Senja hangat + rim emas (sidang/akibat/babak)" },
      { code: "DOF: 14px", desc: "Blur latar close-up (medium 10–12, wide 0)" },
    ],
  },
  {
    id: "fx",
    title: "Efek 2D (toon.ts & cast.ts)",
    subtitle: "Kartu efek unlit di layer NOINK tanpa garis tinta dunia.",
    items: [
      { code: "fxBurst", desc: "Kilatan/ledakan kartun saat benturan" },
      { code: "fxSplash", desc: "Cipratan air dramatis" },
      { code: "fxPuff", desc: "Kepulan asap/debu kecil" },
      { code: "fxStars", desc: "Bintang pusing berputar di atas kepala" },
      { code: "fxCreak", desc: "Garis derit/retak struktur kayu/logam" },
      { code: "fxRing", desc: "Riak air melingkar" },
      { code: "fxNote", desc: "Not musik melayang" },
      { code: "fxSmoke", desc: "Asap tebal meriam/mesin (pola cast.ts)" },
      { code: "fxWind", desc: "Garis hembusan angin" },
      { code: "fxBubbles", desc: "Gelembung udara saat tenggelam" },
    ],
  },
  {
    id: "audio",
    title: "Musik & SFX Sintesis (instruments.py & sfx_gen.py)",
    subtitle: "Semua audio disintesis Python: VO tetap, musik −8 LU, SFX −14 LU.",
    items: [
      { code: "HENING 1.2s", desc: "Matikan musik total sebelum/saat punchline Beat 5!" },
      { code: "brass (horn/tuba)", desc: "Fanfare megah atau tuba fall melorot sedih" },
      { code: "pluck", desc: "Pizzicato bergoyang untuk ketegangan Beat 3" },
      { code: "pad (trem)", desc: "Tremolo pad ancaman untuk gelombang bencana" },
      { code: "musicbox", desc: "Kotak musik ringan untuk analogi Beat 6" },
      { code: "glock", desc: "Kilau emas / keajaiban / momen flip" },
      { code: "timpani + snare_roll", desc: "Ketukan eskalasi & puncak klimaks" },
      { code: "creak / wood_crack", desc: "Derit dan retakan kayu/struktur" },
      { code: "bolt_strain / bolt_snap", desc: "Baut/kabel logam tegang lalu putus" },
      { code: "splash_big / bubbles", desc: "Ceburan besar & gelembung air" },
      { code: "column_stomp / boot", desc: "Barisan langkah lari atau derap sepatu" },
      { code: "whoa / oof / gasp", desc: "Reaksi kerumunan sintetis tanpa dialog" },
      { code: "hurrah / applause", desc: "Sorak sorai & tepuk tangan penutup" },
    ],
  },
];
