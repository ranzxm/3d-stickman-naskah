---
name: ide-topik
description: >-
  Riset dan pitch 3–5 ide cerita nyata dari berbagai niche (sejarah, teknik, sains, bisnis,
  teknologi, luar angkasa, olahraga, kuliner, medis, hukum, kriminal unik, alam/hewan, budaya
  pop, bencana & penyelamatan, Nusantara, atau niche kustom) yang paling cocok untuk video kartun
  3D Stickman berintensitas visual tinggi. Gunakan skill ini saat pengguna meminta ide topik atau
  brainstorming tema konten 9:16 Shorts/Reels maupun 16:9 YouTube.
---

# Riset & Pitch Ide Topik — 3D Stickman v2.0

Skill ini menyaring kisah nyata dari beragam kategori yang **paling eksplosif secara visual**
di mesin **`3d-stickman`** (dunia 3D outdoor megah + objek hero bergerak + kerumunan ramai +
karakter stickman beragam + formula 8-beat).

Komunikasi dengan pengguna selalu memakai **Bahasa Indonesia**.

## Daftar Niche / Kategori Cerita yang Didukung

1. **Sejarah & Kegagalan Teknik** (jembatan runtuh, kapal tenggelam, menara miring, proyek gagal)
2. **Sains & Eksperimen Nyeleneh** (eksperimen fisik/kimia/psikologi tak terduga)
3. **Sejarah Nusantara & Indonesia** (kerajaan, teknologi tradisional, insiden & tokoh lokal)
4. **Militer & Strategi Absurd** (senjata aneh, taktik kocak nyata, kesalahan logistik perang)
5. **Arsitektur, Kapal & Transportasi** (kereta, pesawat, kapal, gedung ikonik, terowongan)
6. **Tokoh & Penemuan Tak Terduga** (penemuan tak sengaja, rivalitas ilmuwan/penemu)
7. **Bisnis, Ekonomi & Blunder Korporasi** (promo gagal total, kesalahan harga, perang merek)
8. **Teknologi, Komputer & Bug Legendaris** (bug Y2K/Ariane 5/satelit, kesalahan kode jutaan dolar)
9. **Luar Angkasa & Misi Antariksa** (roket, satelit, blunder satuan metrik, drama astronot)
10. **Olahraga & Insiden Kompetisi Kocak** (maraton paling kacau 1904, gol bunuh diri, aturan aneh)
11. **Kuliner, Makanan & Asal-Usul Unik** (sejarah makanan tak sengaja, bencana pabrik makanan)
12. **Kedokteran & Sejarah Medis Aneh** (terapi zaman dulu yang absurd, penemuan obat tak sengaja)
13. **Hukum, Aturan & Kasus Pengadilan Absurd** (sidang lucu nyata, celah hukum aneh)
14. **Kriminal Unik, Pencurian & Penipuan Sejarah** (penjual Menara Eiffel, perampokan paling aneh)
15. **Alam, Hewan & Fenomena Geologi** (perang burung emu, hewan memicu insiden besar, geologi unik)
16. **Seni, Musik, Film & Budaya Pop** (karya palsu mengecoh dunia, produksi film paling kacau)
17. **Bencana Alam & Aksi Penyelamatan Epik** (evakuasi heroik, rekayasa teknik melawan alam)
18. **Niche Kustom** — ikuti topik bebas apa pun yang diminta pengguna!

## Kriteria Seleksi 5 Pilar `3d-stickman` v2.0

Setiap ide yang diajukan **WAJIB diverifikasi faktanya lewat pencarian web** dan lolos 5 pilar:

1. **Panggung Outdoor / Skala Megah:** Punya potensi *Aerial Crane Sweep* atau *Grand Pull-Out*
   (bukan cuma ngobrol di dalam ruangan kecil).
2. **Properti Hero Kinetik + Momen "WAH":** Ada 1–2 objek geometris yang bisa meledak, miring,
   terbang, runtuh, atau beraksi massal (`InstancedMesh` + kombo `fx*` & `KICKS`).
3. **Eskalasi Absurd + *Visual Gag* Nyata:** Ada 3–4 tahap kecerobohan/kepedean yang lucu saat
   diperagakan secara fisik oleh karakter stickman beragam siluet.
4. **Fakta Ironis Nyata (Beat 5):** Minimal satu fakta kering sungguhan (bersumber) yang langsung
   memicu tawa datar setelah `HENING 1.2s`.
5. **Analogi Sehari-hari yang Kinetik (Beat 6):** Akar penyebab bisa diperagakan dalam 10–15 detik
   pakai mainan/benda rumah tangga yang bergerak/jatuh/terbalik.

## Alur Kerja

1. Tangkap niche (atau tawarkan kombinasi lintas-niche bila pengguna belum memilih), format target
   (default `9:16` 90 dtk, atau `16:9` 3–10 mnt), dan jumlah ide (default **5 ide**).
2. Riset web & verifikasi fakta nyata untuk setiap kandidat (hindari mitos urban).
3. Sajikan **3–5 Pitch Terstruktur** berisi:
   - **Judul Kerja, Niche & Tahun**
   - **Draf Hook 1 Kalimat** (siap sebelum `FLASH_AT`)
   - **Momen "WAH" 3D & Panggung Outdoor** (apa yang bergerak/meledak/ramai di layar!)
   - **Cast Beragam** (2–3 tokoh berkontras siluet + potensi kerumunan)
   - **Fakta Ironis Nyata (Beat 5)** + sumber singkat
   - **Ide Analogi Kinetik (Beat 6)** & **Twist Penutup (Beat 8)**
   - **Rekomendasi Format & Durasi**
4. Minta pengguna memilih nomor ide favoritnya untuk langsung ditulis menjadi `SCRIPT.md` v2.0 +
   `VO_SHEET.md` lewat skill **`generate-naskah`**.
