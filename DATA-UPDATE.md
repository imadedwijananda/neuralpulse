# Panduan Update Data Harian

Neural Pulse adalah kurator berita AI: setiap kartu menaut ke halaman artikel di Neural Pulse; tautan asli tampil di akhir artikel. Karena itu setiap item wajib punya `url` artikel yang spesifik (bukan beranda atau indeks lab).

Seluruh isi berita Neural Pulse dibaca dari satu file: `data.js`. Update harian cukup mengedit file itu, lalu menjalankan validator. `index.html`, `app.js`, `styles.css`, dan `sw.js` tidak perlu disentuh.

Skema lengkap dan batas jumlah ada di komentar paling atas `data.js`. Ringkasannya di sini.

## Isi data.js

| Nama | Fungsi | Jumlah |
|---|---|---|
| `LAST_UPDATED` | Waktu update terakhir, tampil di footer | 1 string ISO dengan zona |
| `SOURCES` | Daftar lab (nama, warna hex, URL halaman berita lab untuk chip "Dari Laboratorium Mana?"). Jumlah berita dan judul terbaru per lab dihitung otomatis dari NEWS | 9 lab |
| `HERO_STATS` | 3 angka di hero. Angka pertama harus sama dengan jumlah lab di `SOURCES`; klaim "100%" hanya boleh selama semua item punya url | tepat 3 |
| `TICKER` | Teks berjalan di bawah hero; tiap item menaut ke artikel | 1 sampai 12 |
| `FEATURED` | Sorotan Utama: [0] headline, [1] dan [2] kartu samping | tepat 3 |
| `NEWS` | Arsip artikel; beranda menampilkan maksimal 24 terbaru | simpan semua |
| `TIMELINE` | Kronologi; tiap entri menaut ke artikel | simpan 7 terbaru |

`SOURCE_LATEST`, `count` di SOURCES, dan blok `HERO` sudah dihapus (hitungan dan berita terbaru per lab sekarang diturunkan dari NEWS). Kalau masih ada di data.js, validator memberi WARN dan isinya diabaikan.

NEWS, TICKER, dan TIMELINE diurutkan otomatis dari tanggal terbaru, jadi posisi di file tidak masalah. FEATURED mengikuti urutan di file karena itu pilihan redaksi. Beranda membatasi jumlah yang tampil, bukan jumlah artikel yang disimpan. Jangan hapus berita lama dari NEWS: halaman dan URL-nya tetap dipakai di arsip serta sitemap.

## AI Radar

Halaman `/radar` memakai `NEWS` dan `SOURCES` dari sumber data yang sama dengan beranda. Tiga entri terbaru tampil di beranda, dan halaman Radar memuat hingga 60 entri terbaru. URL sumber yang sama ditampilkan sekali; jangan buat entri kedua untuk rilis yang sama hanya karena tersedia juga di kanal sosial. Tidak ada otomatisasi atau scraping media sosial tambahan.

## Format field

- `date`: wajib date-time lengkap dengan zona waktu, misalnya `'2026-12-14T06:00:00+08:00'` (WITA = `+08:00`). Pakai jam terbit asli dari sumber resmi. Kalau jam tidak diketahui, pakai `T00:00:00` di hari terbit dan jangan menebak jam. Tanggal polos `'2026-12-14'` masih bisa ditampilkan, tapi ditolak validator. Tanggal lebih dari 1 jam di masa depan juga ditolak.
- `src`: salah satu kunci `SOURCES` (openai, anthropic, deepmind, deepseek, moonshot, meta, xai, mistral, nvidia).
- `body` (NEWS): artikel baru ditargetkan **sekitar 700 kata** (650–750 kata termasuk `sum` dan subjudul), dalam 1–8 paragraf polos, maksimal 1.200 karakter per paragraf. Tambahkan nilai guna dengan konteks, contoh praktis, batas klaim, dan implikasi bagi pembaca. Ini standar redaksi, bukan syarat ranking Google. Jika sumber tidak mendukung pembahasan yang bermanfaat, jangan mengarang atau mengulur isi; pilih berita lain. Entri arsip yang belum punya `body` tetap tampil dengan `sum`.
- `subheads` (NEWS, opsional): array teks polos dengan panjang sama seperti `body`. Isi judul bila perlu di atas paragraf pada posisi yang sama, gunakan string kosong pada posisi lain.
- `bodyLinks` (NEWS, opsional): array `{text, url}` untuk referensi eksternal resmi atau `{text, story}` untuk artikel terkait Neural Pulse. `text` harus cocok persis dengan frasa di `sum` atau `body`; cukup tautkan kemunculan pertama. `url` harus HTTPS ke referensi yang spesifik dan diketahui valid. Untuk `story` masukkan URL sumber persis dari entri lain di NEWS agar build mengubahnya menjadi permalink Neural Pulse. Gunakan anchor deskriptif dan hanya tautkan yang membantu pembaca. Tautan sumber utama tetap tampil di akhir artikel; jangan ulangi di isi.
- `publishedAt` (NEWS, opsional): waktu terbit di Neural Pulse bila diketahui, bukan waktu terbit sumber.
- `cat` (NEWS): `model`, `riset`, `produk`, atau `policy`.
- `tag`: label kecil di kartu, misalnya Baru, Model, Riset, Sains, Produk, Policy, Infrastruktur.
- `hot: true`: pill menyala, hanya untuk berita besar.
- `read` (FEATURED, opsional): menit baca, bilangan bulat 1-30. Isi hanya kalau benar-benar dihitung dari artikel sumber; kalau tidak, hapus.
- `url` (wajib di NEWS, FEATURED, TICKER, TIMELINE): artikel spesifik di situs sumber, hanya `https://`. Beranda atau indeks lab (misalnya `https://openai.com/news/`) ditolak validator. Buka dulu URL-nya dan pastikan isinya cocok dengan judul dan ringkasan. Item tanpa `url` yang aman tampil sebagai teks biasa (non-link) tanpa label "Sumber"; tidak ada lagi fallback ke halaman lab. Link `http://`, `javascript:`, dan sejenisnya dibuang halaman dan ditolak validator.
- `outlet` (opsional, maks 40 karakter): nama penerbit untuk label "Sumber: ...". Kosong = nama lab dari `src` (untuk TIMELINE tanpa `src`, nama host dari url). Isi kalau artikelnya dari media lain, misalnya `outlet: 'Reuters'`, atau kalau nama situsnya berbeda dari nama lab.
- `src` tetap menentukan warna titik dan lab di chip sumber, meskipun artikelnya dari media lain.
- `dot` (SOURCES): warna hex `#rgb` atau `#rrggbb`. Nilai lain diganti abu-abu.
- Teks ditulis polos. Tulis `&`, bukan `&amp;`, dan jangan pakai tag HTML. Satu-satunya markup ada di `TICKER.text`: `**tebal**` dan `^^angka naik^^`.
- Jangan menulis "2 hari lalu", "kemarin", atau semacamnya. Browser menghitungnya dari `date`.

## Menambah satu berita

1. Cari beritanya di kanal resmi lab (blog, newsroom, atau RSS mereka). Salin URL artikelnya dan buka untuk memastikan memuat dan cocok dengan klaim yang akan ditulis.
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
4. Ganti isi `FEATURED` kalau ada berita yang lebih layak jadi sorotan. Hero tidak perlu disentuh, lihat bagian "Hero otomatis".
5. Pertahankan semua NEWS lama. Saat memperluas artikel lama, pertahankan URL, tanggal sumber, dan identitas beritanya. Pangkas TIMELINE ke 7 dan TICKER ke 12; keduanya harus merujuk menggunakan URL sumber yang sama dengan item berita.
6. Ubah `LAST_UPDATED` ke waktu sekarang, misalnya `'2026-12-15T06:00:00+08:00'`.

## Aturan isi

- Utamakan sumber resmi: blog, newsroom, atau RSS milik lab itu sendiri. Media pihak ketiga yang kredibel (misalnya Reuters) boleh dipakai kalau dokumen resminya tidak tersedia atau beritanya memang liputan; isi `outlet`. Bukan rumor.
- Setiap berita punya `url` ke artikel yang benar-benar ada. Jangan menebak atau merakit URL; kalau tidak bisa dibuka, jangan masukkan beritanya.
- Bahasa Indonesia yang sederhana, bisa dipahami orang awam. Istilah teknis dijelaskan singkat atau dibiarkan dalam bahasa Inggris kalau memang istilah bakunya.
- Tulis hanya yang ada di sumber. Jangan menambah angka, tanggal, kutipan, atau klaim yang tidak tertulis di sana. Kalau ragu, jangan dimasukkan.
- Satu berita satu entri. Jangan menulis ulang berita yang sudah ada di NEWS.
- Jangan menyentuh struktur file, nama array, atau nama field.

## Standar redaksi: utamakan pembaca

Acuan: [Google Search Central: Creating helpful, reliable, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content). Tulis untuk pembaca Indonesia yang ingin paham berita AI, bukan untuk memenuhi kuota kata atau mengejar kata kunci.

Checklist sebelum publikasi:

1. **Jawab pertanyaan pembaca.** Buka dengan apa yang berubah, siapa yang terdampak, dan mengapa penting. Jelaskan istilah teknis saat pertama muncul. Gunakan judul spesifik tanpa umpan klik.
2. **Tambahkan nilai asli.** Selain merangkum pengumuman, beri contoh penggunaan, jelaskan batas fitur atau klaim, atau bandingkan dengan konteks yang relevan. Tulis analisis sebagai analisis, bukan sebagai fakta dari sumber. Jangan mengaku sudah mencoba produk jika belum.
3. **Periksa fakta dan tautan.** Buka sumber primer dan cocokkan nama, versi, tanggal, angka, serta syarat akses bila dibahas. Atribusikan benchmark dan klaim vendor. Jelaskan apa yang belum diketahui. Gunakan tautan internal dan eksternal hanya jika membantu pembaca; pertahankan sumber utama di akhir.
4. **Jelaskan siapa, bagaimana, dan mengapa.** Sebutkan penulis atau pihak yang bertanggung jawab secara akurat bila artikel menampilkan kredit. Jika cara penyusunan atau penggunaan AI penting untuk menilai isi, jelaskan secara jujur. Jangan mengarang nama, kredensial, pengujian, atau peninjauan manusia.
5. **Utamakan mutu daripada panjang dan volume.** Sekitar 700 kata adalah sasaran redaksi, bukan syarat Google. Pilih berita lain bila bahan tidak cukup untuk memberi nilai tambah. Jangan mengulang paragraf, menjejalkan kata kunci, membuat banyak halaman serupa, atau mengganti tanggal hanya agar tampak baru.
6. **Cek hasil tayang.** Baca ulang dari awal hingga akhir, pastikan konteks cukup tanpa harus mencari penjelasan yang sama di situs lain, lalu verifikasi bahwa artikel, tautan, dan sumber berfungsi.

## Validasi sebelum push (wajib)

```bash
node --check data.js
node scripts/validate-data.js --strict
node scripts/build-site.js
```

Jalankan dengan `--strict` sebelum push. Aturan `url` persisnya:

- ERROR di semua mode: bukan `https://`, mengandung spasi, karakter kontrol, atau backslash (tulis `%20` untuk spasi), tidak bisa di-parse sebagai URL, memuat `user:password@`, nama host tanpa titik, atau menunjuk beranda/indeks lab (di NEWS, FEATURED, TICKER, TIMELINE).
- `url` kosong di NEWS atau FEATURED: ERROR di `--strict`, WARN di mode biasa. Di TICKER atau TIMELINE: WARN.
- Pengecualian: selama `HERO_STATS` memuat klaim "100% ... sumber", `url` kosong di item mana pun tetap ERROR (exit 1) di mode biasa juga. Hapus atau ubah klaim itu kalau memang ada item tanpa url.
- `--strict`: semua WARN juga menggagalkan (exit 1).

`scripts/validate-data.js` tidak butuh dependensi. Ia memuat `data.js` di sandbox dan memeriksa:

- skema tiap array dan field wajibnya, jumlah item (HERO_STATS 3, FEATURED 3, TICKER 1-12, NEWS minimum 1, tanpa batas 24, TIMELINE 1-7)
- `src` ada di `SOURCES`, `cat` termasuk model/riset/produk/policy
- semua `url` berupa https, lolos parsing ketat (tanpa spasi/karakter kontrol/backslash, tanpa `user:password@`), dan menunjuk artikel spesifik (bukan beranda/indeks lab); aturan `url` kosong ada di atas; `outlet` string maks 40; `dot` berupa warna hex
- `HERO_STATS[0].num` sama dengan jumlah lab di `SOURCES`, dan klaim "100%" ditolak kalau ada item tanpa url
- semua `date` berupa ISO date-time dengan zona, valid, dan tidak lebih dari 1 jam di masa depan
- tidak ada tag HTML, entity, atau teks waktu relatif di dalam teks
- hero otomatis: WARN kalau headline teratas tidak punya `url` artikel, kalau kurang dari 4 headline unik, atau kalau yang terbaru sudah lebih dari 3 hari; WARN juga kalau blok `HERO` lama masih ada
- `LAST_UPDATED` ada, valid, dan tidak lebih tua dari 36 jam (ubah dengan `--max-age-hours N`)

Hasilnya `ERROR` (exit code 1, jangan push) atau `WARN` (exit 0 dan boleh lanjut, tapi baca). Pakai `--strict` supaya WARN juga menggagalkan (exit 1). Kalau `data.js` bahkan tidak bisa dijalankan (salah sintaks), exit code 2.

Halaman sendiri tahan terhadap data rusak: bagian yang datanya hilang menampilkan pesan kecil dan bagian lain tetap tampil. Itu jaring pengaman, bukan pengganti validator.

## Hero otomatis

Dua kartu di hero tidak lagi ditulis tangan. `app.js` mengambil berita terbaru dari `NEWS` dan `FEATURED`, mengurutkannya menurut `date`, membuang duplikat, lalu memutar maksimal 6 headline teratas, 2 kartu sekaligus. Cukup menambah berita ke `NEWS` seperti biasa; hero ikut berganti setelah deploy.

- Berita yang sama di NEWS dan FEATURED dianggap satu (URL sama, judul sama, atau judul sangat mirip dari lab yang sama dalam 36 jam). Datanya digabung: `url` dan `cat` diambil dari salah satunya.
- Kartu paling baru berlabel "Headline Terbaru". Kartu lain memakai `cat` (Model, Riset, Produk, Policy).
- Seluruh kartu bisa diklik dan membuka `url` artikel sumber di tab baru, dengan label "Sumber: <penerbit> ↗". Kalau sebuah berita tidak punya `url`, kartunya tampil sebagai non-link (tidak lagi menaut ke halaman lab). Validator memberi WARN (ERROR di --strict untuk NEWS/FEATURED).
- Kalau jumlah headline unik ganjil, satu yang paling lama dibuang supaya tiap halaman berisi 2 kartu.
- Berputar tiap 6,5 detik dengan fade. Berhenti saat kursor di atas kartu, saat ada fokus keyboard di dalamnya, dan saat tab tidak terlihat. Pengguna dengan pengaturan "kurangi gerakan" tidak mendapat rotasi otomatis; mereka memakai titik penunjuk di bawah kartu.
- Blok `HERO` di `data.js` sudah dihapus. Kalau masih ada, isinya diabaikan.

## PWA, service worker, dan cache

Situs bisa dipasang ke layar utama dan tetap terbuka saat offline. File yang terkait: `manifest.webmanifest`, `sw.js`, `favicon.ico`, dan folder `icons/`. Editor harian tidak menyentuh satu pun dari file ini.

- `sw.js` memakai network-first untuk halaman, `data.js`, `app.js`, `styles.css`, dan manifest. Browser selalu mencoba jaringan lebih dulu, jadi update `data.js` langsung tampil setelah deploy. Cache hanya dipakai kalau offline atau jaringan lebih lambat dari 6 detik.
- Ikon dan isi `/assets` memakai cache-first. Kalau salah satunya diganti, naikkan `VERSION` di `sw.js` (misalnya `'v3'` ke `'v4'`), kalau tidak pengunjung lama tetap melihat versi lama.
- Kunci cache tidak memakai query string, jadi `data.js?v=123` dan `data.js` memakai entri yang sama.
- `vercel.json` memasang `Cache-Control: public, max-age=0, must-revalidate` untuk halaman dan file utama, plus header khusus untuk `sw.js` dan manifest.
