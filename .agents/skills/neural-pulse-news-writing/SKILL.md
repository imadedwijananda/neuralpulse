---
name: neural-pulse-news-writing
description: Tulis, sunting, dan periksa berita AI berbahasa Indonesia untuk Neural Pulse. Gunakan saat menyiapkan kurasi harian, membuat artikel baru, atau memperluas artikel yang sudah tayang.
---

# Penulisan berita Neural Pulse

Buat pembaca awam paham apa yang berubah, siapa yang terdampak, dan mengapa penting. Gunakan panduan [Google Search Central tentang people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) dan `DATA-UPDATE.md` di root repo sebagai acuan.

1. **Pilih topik yang berguna.** Periksa arsip agar tidak membuat halaman ganda. Saat memperbarui berita lama, pertahankan URL dan jangan mengubah tanggal hanya agar tampak segar.
2. **Verifikasi sebelum menulis.** Buka sumber primer dan periksa judul, tanggal, versi, angka, dan ketersediaan bila disebut. Atribusikan benchmark dan klaim perusahaan. Nyatakan yang belum diketahui. Jangan mengaku sudah mencoba, meninjau, atau memiliki keahlian bila itu tidak benar.
3. **Tulis isi yang bermanfaat.** Buka dengan inti berita, gunakan judul faktual tanpa clickbait dan subjudul deskriptif. Jelaskan jargon. Tambahkan konteks, contoh penggunaan, atau analisis orisinal yang dibedakan dari fakta. Target sekitar **700 kata** (650–750 termasuk ringkasan dan subjudul). Pilih cerita lain jika bahan kurang; jangan menambah pengisi dan jangan menjejalkan kata kunci.
4. **Pilih tautan yang membantu.** Gunakan frasa yang deskriptif untuk tautan eksternal HTTPS ke referensi yang terverifikasi. Tautkan artikel Neural Pulse lain jika relevan. Jangan menautkan setiap kemunculan, membuat backlink palsu, atau memindahkan sumber utama dari bagian bawah artikel.
5. **Cek sebelum terbit.** Bacakan lagi dari awal: apakah pembaca sudah mendapat jawaban yang mereka butuhkan? Periksa akurasi, tautan, bahasa, dan keterbacaan. Kreditkan penulis atau redaksi secara akurat bila digunakan; jelaskan bantuan AI bila penting untuk menilai isi. Ikuti izin publikasi yang sudah berlaku untuk pekerjaan ini.

## Untuk website

Gunakan `sum`, `body`, `subheads`, dan `bodyLinks` sesuai `DATA-UPDATE.md`. Pada `bodyLinks`, pakai `url` untuk sumber eksternal dan `story` untuk referensi internal. Jangan masukkan HTML mentah. Sebelum push, jalankan:

```bash
node --check data.js
node scripts/validate-data.js --strict
node scripts/build-site.js
```

Periksa halaman yang dirender dan tes artikel, tautan, sitemap, serta RSS setelah rilis yang disetujui.
