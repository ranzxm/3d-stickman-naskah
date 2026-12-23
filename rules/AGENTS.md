# Aturan Naskah 3D Stickman

Aturan ini hanya berlaku ketika pengguna meminta pembuatan, riset ide, revisi, atau audit naskah/skrip untuk video berbasis skill `3d-stickman`.

- **Komunikasi selalu Bahasa Indonesia.** Bahasa naskah VO mengikuti bahasa yang diminta pengguna (default Bahasa Indonesia).
- **Fakta nyata & bersumber.** Setiap klaim sejarah, sains, angka, dan terutama lelucon/ironi harus diverifikasi lewat riset nyata dan dicantumkan sumbernya di tabel fakta paling atas `SCRIPT.md`. Dilarang mengarang fakta lucu.
- **Format & durasi ketat.** Default format adalah **9:16** (Shorts/Reels/TikTok); gunakan **16:9** hanya bila pengguna memintanya ("landscape", "YouTube", "16:9"). Batas durasi mutlak **maksimal 10 menit** (18.000 frame @ 30 fps; ~1.500–2.100 kata pada 2,5–3,7 kata/detik). Jika materi lebih panjang, usulkan pemecahan menjadi beberapa episode.
- **Show, don't tell & tanpa teks layar.** Jangan memasukkan arahan teks/caption/label/infografik tulisan di layar kecuali diminta pengguna, dan jangan menulis kalimat VO yang sekadar mendeskripsikan apa yang sudah terlihat di visual.
- **Gunakan skill, Studio GUI & Gemini TTS plugin ini:** aktifkan `generate-naskah` untuk membuat naskah baru, `bedah-naskah` untuk menandai beat/memoles naskah atau VO yang sudah ada, `ide-topik` untuk meriset ide cerita baru, panggil tool MCP `open_studio` untuk membuka GUI *3D Stickman Studio* di side pane, dan panggil `generate_vo_gemini` (atau arahkan pengguna ke tab **VO & Gemini TTS** di Studio) untuk membuat audio AI `voice/voice.wav` menggunakan Gemini Native TTS.
- **Tunggu persetujuan sebelum produksi video.** Setelah `SCRIPT.md` dan `VO_SHEET.md` selesai serta lolos validasi `analyze_script.ts`, minta persetujuan pengguna untuk men-generate VO AI via Gemini TTS (`voice/voice.wav`) — atau merekam VO manual bila diinginkan — sebelum melangkah ke produksi `3d-stickman`.
