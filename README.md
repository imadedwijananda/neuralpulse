# Neural Pulse

Portal berita AI berbahasa Indonesia dengan desain ala Apple — dark theme, glassmorphism, dan tipografi bersih. Tujuannya sederhana: membantu orang awam mengikuti perkembangan AI yang bergerak sangat cepat, tanpa perlu jadi *data scientist*.

![Hero](shots/01-hero.png)

## Kenapa portal ini ada

Rilis model baru datang hampir tiap minggu dari lab yang berbeda-beda. Bagi orang di luar industri, hasilnya sering terasa seperti kebisingan: nama model berlapis versi, istilah teknis, dan pengumuman yang saling bertumpuk.

Neural Pulse merapikan itu jadi tiga lapis:

1. **Apa yang terjadi** — berita ringkas dengan sumber dan kategori.
2. **Kenapa penting** — konteks singkat di tiap kartu.
3. **Apa artinya buat kamu** — penjelasan awam, bebas jargon.

## Fitur

- **Hero glassmorphism** dengan kartu sorotan dan statistik ringkas.
- **Ticker berjalan** untuk headline terbaru, berhenti saat kursor diarahkan.
- **Sorotan utama** — satu berita besar plus dua pendamping.
- **Grid berita** dengan filter kategori (Model, Riset, Produk, Policy).
- **Dari laboratorium** — 9 kartu sumber dengan warna khas tiap lab dan artikel terbarunya.
- **Explainer awam** — dua blok "apa artinya buat kamu".
- **Timeline** kronologi kejadian terbaru.
- **Newsletter** dan footer empat kolom.
- **Responsif** dari 375px sampai desktop lebar, dengan menu mobile yang solid.

## Sumber yang dipantau

OpenAI · Anthropic · Google DeepMind · DeepSeek · Moonshot AI · Meta AI · xAI · Mistral · NVIDIA

## Struktur

```
.
├── index.html      # Markup + konten statis (hero, featured, explainer, timeline)
├── styles.css      # Design tokens, glassmorphism, layout, media queries
├── data.js         # SOURCES, NEWS, TICKER — semua data berita
├── app.js          # Render grid, filter, ticker, nav mobile
├── assets/
│   └── hero-orb.png
└── shots/          # Screenshot verifikasi
```

Data sengaja dipisah dari tampilan. Untuk menambah berita, cukup tambahkan objek ke array `NEWS` di `data.js`:

```js
{
  id: 19,
  src: 'openai',
  cat: 'model',
  title: 'Judul berita',
  sum: 'Ringkasan satu sampai dua kalimat.',
  date: '2026-12-14',
  read: 4
}
```

`src` harus cocok dengan key di `SOURCES` supaya badge warna dan nama lab muncul benar.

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

Konten berita di `data.js` adalah kurasi manual dari kanal resmi masing-masing lab. Untuk produksi, bagian ini sebaiknya diganti feed otomatis (RSS atau API) agar tetap segar.

## Lisensi

MIT — lihat [LICENSE](LICENSE).
