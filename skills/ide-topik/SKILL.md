---
name: ide-topik
description: >-
  Riset dan pitch 3–5 ide cerita nyata (sejarah, sains, kegagalan teknik, tokoh, atau insiden
  unik) yang paling cocok untuk dijadikan video kartun 3D Stickman (gaya Kapal Vasa 1628).
  Gunakan skill ini saat pengguna meminta ide topik, brainstorming tema konten 9:16 Shorts/Reels
  atau 16:9 YouTube, atau mencari kisah nyata yang kuat secara visual prosedural dan ironi
  sebelum menulis naskah dengan generate-naskah.
---

# Riset & Pitch Ide Topik — 3D Stickman

Skill ini menemukan dan menyaring ide cerita nyata yang **paling cocok** dengan kekuatan unik
mesin **`3d-stickman`** (dunia 3D prosedural warna cerah + tokoh stickman 2D berkepala kacang +
formula 8-beat gaya *Kapal Vasa 1628*).

Komunikasi dengan pengguna selalu memakai **Bahasa Indonesia**.

## Kriteria Seleksi 4 Pilar `3d-stickman`

Setiap ide yang diajukan **WAJIB** lolos keempat pilar berikut (verifikasi faktanya dulu lewat
pencarian web — jangan pernah mengarang cerita atau fakta lucu!):

1. **Properti Hero Prosedural Kuat:** Ada 1–2 objek fisik ikonik yang mudah dibangun dari
   geometri bersih di Three.js dan bisa dianimasikan dengan dramatis (mis. jembatan, kapal,
   menara, kereta, pesawat, bendungan, balon udara, roket, meriam, mesin, gedung, jam raksasa).
2. **Eskalasi Nyata 3–4 Tangga:** Kisahnya punya urutan ambisi, peringatan yang diabaikan, atau
   kesalahan beruntun yang makin besar sebelum puncaknya meledak/runtuh/gagal.
3. **Fakta Ironis / Deadpan Nyata:** Ada minimal satu fakta sejarah/sains sungguhan yang kering,
   tak terduga, dan langsung memicu tawa datar setelah jeda `HENING 1,2s`.
4. **Analogi Sehari-hari yang Visual (Beat 6):** Akar penyebab kejadian bisa dijelaskan dalam
   10–15 detik lewat peragaan mainan atau benda rumah tangga oleh stickman `kid` / `adult`
   (mis. ayunan untuk resonansi, tumpukan buku untuk fondasi miring, perahu mainan untuk titik
   berat).

## Alur Kerja

1. **Tangkap preferensi pengguna** (niche: sejarah, teknik, sains, militer, olahraga, bisnis,
   Indonesia/Nusantara, dunia; format: default `9:16` 60–90 dtk, atau `16:9` 3–10 menit bila
   diminta; jumlah ide default **5 ide**).
2. **Riset web & verifikasi fakta nyata** untuk setiap kandidat. Pastikan tidak ada mitos urban
   yang disajikan sebagai fakta (atau jika memang mitos populer, jangan dipilih kecuali sudut
   ceritanya jelas faktual).
3. **Sajikan 3–5 Pitch Terstruktur** dalam tabel ringkas + kartu ringkasan per ide berisi:
   - **Judul Kerja & Era/Tahun**
   - **Draf Hook 1 Kalimat** (siap pakai sebelum `FLASH_AT`)
   - **Hero Visual 3D & Set Reusable** (memastikan ramah `build.ts`/`world.ts`)
   - **Fakta Ironis Nyata (Beat 5)** + sumber singkat
   - **Ide Analogi Visual Sehari-hari (Beat 6)**
   - **Twist Penutup (Beat 8)**
   - **Rekomendasi Format & Durasi** (`9:16` 90 dtk vs `16:9` multi-babak)
4. **Tawarkan langkah berikutnya:** minta pengguna memilih nomor ide favoritnya (atau
   menggabungkan catatan khusus) agar bisa langsung ditulis menjadi `SCRIPT.md` + `VO_SHEET.md`
   menggunakan skill **`generate-naskah`**.
