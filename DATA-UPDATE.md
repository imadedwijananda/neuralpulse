# Panduan Update Data Harian

Seluruh isi berita Neural Pulse dibaca dari satu file: `data.js`. Update harian cukup mengedit file itu, lalu menjalankan validator. `index.html`, `app.js`, `styles.css`, dan `sw.js` tidak perlu disentuh.

Skema lengkap dan batas jumlah ada di komentar paling atas `data.js`. Ringkasannya di sini.

## Isi data.js

| Nama | Fungsi | Jumlah |
|---|---|---|
| `LAST_UPDATED` | Waktu update terakhir, tampil di footer | 1 string ISO dengan zona |
| `SOURCES` | Daftar lab (nama, warna hex, URL berita resmi, jumlah artikel dipantau) | 9 lab |
| `HERO_STATS` | 3 angka di hero | tepat 3 |
| `HERO` | 2 kartu sorotan di hero | tepat 2 |
| `TICKER` | Teks berjalan di bawah hero | 1 sampai 12 |
| `FEATURED` | Sorotan Utama: [0] headline, [1] dan [2] kartu samping | tepat 3 |
| `NEWS` | Grid Berita AI Terbaru | simpan 18-24 terbaru |
| `TIMELINE` | Kronologi | simpan 7 terbaru |
| `SOURCE_LATEST` | Satu baris berita terakhir per lab | 1 per lab |

NEWS, TICKER, dan TIMELINE diurutkan otomatis dari tanggal terbaru, jadi posisi di file tidak masalah. HERO dan FEATURED mengikuti urutan di file karena itu pilihan redaksi. Halaman hanya menampilkan jumlah maksimal di atas; item berlebih dipotong diam-diam, jadi validator yang menjaga jumlahnya.

## Format field

- `date`: wajib date-time lengkap dengan zona waktu, misalnya `'2026-12-14T06:00:00+08:00'` (WITA = `+08:00`). Pakai jam terbit asli dari sumber resmi. Kalau jam tidak diketahui, pakai `T00:00:00` di hari terbit dan jangan menebak jam. Tanggal polos `'2026-12-14'` masih bisa ditampilkan, tapi ditolak validator. Tanggal lebih dari 1 jam di masa depan juga ditolak.
- `src`: salah satu kunci `SOURCES` (openai, anthropic, deepmind, deepseek, moonshot, meta, xai, mistral, nvidia).
- `cat` (NEWS): `model`, `riset`, `produk`, atau `policy`.
- `tag`: label kecil di kartu, misalnya Baru, Model, Riset, Sains, Produk, Policy, Infrastruktur.
- `hot: true`: pill menyala, hanya untuk berita besar.
- `read` (FEATURED): menit baca, bilangan bulat 1-30.
- `url`: tautan artikel resmi, hanya `https://`. Link `http://`, `javascript:`, dan sejenisnya dibuang oleh halaman dan ditolak validator. Untuk NEWS, kalau kosong, kartu menaut ke halaman berita lab di `SOURCES`.
- `dot` (SOURCES): warna hex `#rgb` atau `#rrggbb`. Nilai lain diganti abu-abu.
- `label` (HERO): label netral yang tidak terikat waktu, misalnya "Sorotan Utama" atau "Riset Terbesar". Jangan "Hari Ini", karena kartu tidak otomatis ganti tiap hari.
- Teks ditulis polos. Tulis `&`, bukan `&amp;`, dan jangan pakai tag HTML. Satu-satunya markup ada di `TICKER.text`: `**tebal**` dan `^^angka naik^^`.
- Jangan menulis "2 hari lalu", "kemarin", atau semacamnya. Browser menghitungnya dari `date`.

## Menambah satu berita

1. Cari beritanya di kanal resmi lab (blog, newsroom, atau RSS mereka). Salin URL artikelnya.
2. Tambahkan objek ke `NEWS`:

```js
{
  src: 'openai', cat: 'model', tag: 'Baru', date: '2026-12-15T06:00:00+08:00',
  title: 'Judul singkat dalam bahasa Indonesia',
  sum: 'Satu atau dua kalimat yang menjelaskan apa yang dirilis dan kenapa itu penting.',
  url: 'https://openai.com/index/slug-artikel/',
  hot: true
}
```

3. Kalau beritanya besar, tambahkan juga ke `TICKER` (satu kalimat pendek dengan `date` yang sama) dan `TIMELINE` (date, title, desc satu kalimat).
4. Ganti isi `HERO` dan `FEATURED` kalau ada berita yang lebih layak jadi sorotan. Kartu lama boleh dibuang, beritanya tetap ada di NEWS.
5. Perbarui `SOURCE_LATEST` untuk lab yang baru punya berita.
6. Pangkas supaya sesuai batas: NEWS maksimal 24 (hapus yang paling lama), TIMELINE 7, TICKER maksimal 12.
7. Ubah `LAST_UPDATED` ke waktu sekarang, misalnya `'2026-12-15T06:00:00+08:00'`.

## Aturan isi

- Hanya sumber resmi: blog, newsroom, atau RSS milik lab itu sendiri. Bukan media pihak ketiga atau rumor.
- Setiap berita punya `url` ke artikel resmi.
- Bahasa Indonesia yang sederhana, bisa dipahami orang awam. Istilah teknis dijelaskan singkat atau dibiarkan dalam bahasa Inggris kalau memang istilah bakunya.
- Tulis hanya yang ada di sumber. Jangan menambah angka, tanggal, kutipan, atau klaim yang tidak tertulis di sana. Kalau ragu, jangan dimasukkan.
- Satu berita satu entri. Jangan menulis ulang berita yang sudah ada di NEWS.
- Jangan menyentuh struktur file, nama array, atau nama field.

## Validasi sebelum push (wajib)

```bash
node --check data.js
node scripts/validate-data.js
```

`scripts/validate-data.js` tidak butuh dependensi. Ia memuat `data.js` di sandbox dan memeriksa:

- skema tiap array dan field wajibnya, jumlah item (HERO 2, HERO_STATS 3, FEATURED 3, TICKER 1-12, NEWS 1-24, TIMELINE 1-7)
- `src` ada di `SOURCES`, `cat` termasuk model/riset/produk/policy
- semua `url` berupa https, `dot` berupa warna hex
- semua `date` berupa ISO date-time dengan zona, valid, dan tidak lebih dari 1 jam di masa depan
- tidak ada tag HTML, entity, atau teks waktu relatif di dalam teks
- `LAST_UPDATED` ada, valid, dan tidak lebih tua dari 36 jam (ubah dengan `--max-age-hours N`)

Hasilnya `ERROR` (exit code 1, jangan push) atau `WARN` (boleh lanjut, tapi baca). Pakai `--strict` supaya WARN juga menggagalkan. Kalau `data.js` bahkan tidak bisa dijalankan (salah sintaks), exit code 2.

Halaman sendiri tahan terhadap data rusak: bagian yang datanya hilang menampilkan pesan kecil dan bagian lain tetap tampil. Itu jaring pengaman, bukan pengganti validator.

## PWA, service worker, dan cache

Situs bisa dipasang ke layar utama dan tetap terbuka saat offline. File yang terkait: `manifest.webmanifest`, `sw.js`, `favicon.ico`, dan folder `icons/`. Editor harian tidak menyentuh satu pun dari file ini.

- `sw.js` memakai network-first untuk halaman, `data.js`, `app.js`, `styles.css`, dan manifest. Browser selalu mencoba jaringan lebih dulu, jadi update `data.js` langsung tampil setelah deploy. Cache hanya dipakai kalau offline atau jaringan lebih lambat dari 6 detik.
- Ikon dan isi `/assets` memakai cache-first. Kalau salah satunya diganti, naikkan `VERSION` di `sw.js` (misalnya `'v2'` ke `'v3'`), kalau tidak pengunjung lama tetap melihat versi lama.
- Kunci cache tidak memakai query string, jadi `data.js?v=123` dan `data.js` memakai entri yang sama.
- `vercel.json` memasang `Cache-Control: public, max-age=0, must-revalidate` untuk halaman dan file utama, plus header khusus untuk `sw.js` dan manifest.
