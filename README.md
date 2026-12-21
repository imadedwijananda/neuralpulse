# Neural Pulse

Portal berita AI berbahasa Indonesia dengan desain ala Apple — dark theme, glassmorphism, dan tipografi bersih. Tujuannya sederhana: membantu orang awam mengikuti perkembangan AI yang bergerak sangat cepat, tanpa perlu jadi *data scientist*.

![Hero](shots/01-hero.png)

## Kenapa portal ini ada

Rilis model baru datang hampir tiap minggu dari lab yang berbeda-beda. Bagi orang di luar industri, hasilnya sering terasa seperti kebisingan: nama model berlapis versi, istilah teknis, dan pengumuman yang saling bertumpuk.

Neural Pulse merapikan itu jadi tiga lapis:

1. **Apa yang terjadi** — berita ringkas dengan sumber dan kategori. Neural Pulse adalah kurator: setiap kartu membuka artikel Neural Pulse, dengan tautan asli di akhir artikel.
2. **Kenapa penting** — konteks singkat di tiap kartu.
3. **Apa artinya buat kamu** — penjelasan awam, bebas jargon.

## Fitur

- **Hero glassmorphism** yang berputar otomatis dari berita terbaru, tiap kartu menaut ke artikel sumber.
- **Kurasi dengan atribusi** — tiap kartu, item ticker, dan entri timeline membuka artikel aslinya di tab baru dan menampilkan "Sumber: <penerbit> ↗".
- **Ticker berjalan** untuk headline terbaru, berhenti saat kursor diarahkan.
- **Sorotan utama** — satu berita besar plus dua pendamping.
- **Grid berita** dengan filter kategori (Model, Riset, Produk, Policy).
- **Dari laboratorium** — 9 kartu sumber dengan warna khas tiap lab; jumlah berita dan judul terbaru dihitung dari NEWS.
- **Explainer awam** — dua blok "apa artinya buat kamu".
- **Timeline** kronologi kejadian terbaru.
- **Newsletter** dan footer empat kolom.
- **Responsif** dari 375px sampai desktop lebar, dengan menu mobile yang solid.

## Sumber yang dipantau

OpenAI · Anthropic · Google DeepMind · DeepSeek · Moonshot AI · Meta AI · xAI · Mistral · NVIDIA

## Struktur

```
.
├── index.html            # Kerangka halaman (kontainer kosong) + explainer statis
├── styles.css            # Design tokens, glassmorphism, layout, media queries
├── data.js               # Semua data berita (hero otomatis dari NEWS + FEATURED): FEATURED, NEWS, TICKER, TIMELINE, SOURCES
├── app.js                # Render dari data.js, waktu relatif, filter, nav mobile, daftar service worker
├── scripts/
│   └── validate-data.js  # Validator data.js (node, tanpa dependensi)
├── sw.js                 # Service worker (PWA, offline)
├── manifest.webmanifest  # Manifest PWA
├── favicon.ico           # Favicon di root
├── icons/                # Ikon PWA dan favicon; logo.svg = sumber desain ikon, tidak dirujuk halaman
├── vercel.json           # Header Cache-Control, sw.js, dan manifest
├── DATA-UPDATE.md        # Panduan update harian
├── assets/
│   └── hero-orb.png
└── shots/                # Screenshot verifikasi
```

## PWA

Situs bisa dipasang ke layar utama dan halaman tetap terbuka saat offline. `sw.js` memakai network-first untuk halaman, `data.js`, `app.js`, `styles.css`, dan manifest, jadi update data harian langsung tampil tanpa menunggu cache. Ikon dan `/assets` memakai cache-first: kalau salah satunya diganti, naikkan `VERSION` di `sw.js`. Detail ada di [DATA-UPDATE.md](DATA-UPDATE.md).

Data sengaja dipisah dari tampilan. Hero, ticker, sorotan utama, grid berita, kartu lab, kronologi, dan teks "Diperbarui" di footer semuanya di-render dari `data.js`. Label waktu seperti "2 hari lalu" dihitung di browser dari tanggal ISO tiap item, jadi tidak pernah basi.

Untuk menambah berita, tambahkan objek ke array `NEWS` di `data.js`:

```js
{
  src: 'openai',
  cat: 'model',
  tag: 'Baru',
  date: '2026-12-14T06:00:00+08:00',
  title: 'Judul berita',
  sum: 'Ringkasan satu sampai dua kalimat.',
  url: 'https://openai.com/...',   // wajib: artikel spesifik di situs sumber
  outlet: 'Reuters'                 // opsional: nama penerbit di label "Sumber"; kosong = nama lab
}
```

`src` harus cocok dengan key di `SOURCES`. Skema semua array ada di komentar atas `data.js` dan di [DATA-UPDATE.md](DATA-UPDATE.md). `url` wajib diisi dengan artikel spesifik yang sudah dibuka dan dicocokkan, bukan beranda lab. Sebelum push, jalankan `node scripts/validate-data.js --strict`; di mode ini `url` kosong atau bukan https di NEWS/FEATURED adalah ERROR.

## Menjalankan lokal

Tidak ada build step dan tidak ada dependensi. Cukup buka `index.html`, atau jalankan server statis:

```bash
python3 -m http.server 8899
```

Lalu buka <http://127.0.0.1:8899>.

## Desain

- Palet gelap hampir hitam dengan radial gradient halus (biru, ungu, hijau).
- Glassmorphism sungguhan: `backdrop-filter: saturate(180%) blur(22px)` plus border putih transparan dan gradient sheen.
- Headline gradient, spacing lega, animasi masuk yang tenang.
- Prinsip Apple: satu ide per layar, tipografi yang mengatur ritme, dan ruang kosong yang tidak takut.

## Catatan

Konten berita di `data.js` adalah kurasi manual: ringkasan ditulis sendiri dalam bahasa Indonesia, dan setiap item menaut ke artikel asli di situs lab atau media yang memberitakannya. Untuk produksi, bagian ini sebaiknya diganti feed otomatis (RSS atau API) agar tetap segar.

## Lisensi

MIT — lihat [LICENSE](LICENSE).

## Halaman artikel dan SEO

`node scripts/build-site.js` menyiapkan `dist/` dengan beranda, arsip, artikel HTML, robots.txt, dan sitemap.xml. Vercel menjalankannya pada tiap deploy; folder build tidak di-commit. Fungsi `/api/newsletter-feed` tetap terpisah. Simpan entri NEWS lama agar URL yang sudah dibagikan tidak hilang.
