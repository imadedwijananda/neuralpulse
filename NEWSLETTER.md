# Neural Pulse Newsletter

Endpoint: https://www.neural-pulse.my.id/api/newsletter-feed (setelah deploy).
RSS mengikuti `NEWS` di `data.js`, paling banyak 10 entri, dengan URL dan atribusi sumber asli. Tidak menyimpan email; pendaftaran dan pengiriman dikelola layanan newsletter.

## Aktivasi

1. Di akun newsletter milik pemilik, buat daftar khusus Neural Pulse. Jangan impor kontak lama atau email orang yang belum menyetujui newsletter.
2. Siapkan form dengan konfirmasi via email (double opt-in). Jelaskan jenis email, frekuensi, kebijakan privasi, dan cara berhenti. Verifikasi pengirim yang memang dimiliki; jangan ubah MX atau timpa DMARC yang sudah ada.
3. Setelah form diuji, ganti CTA sementara di bagian `#berlangganan` dengan URL form resmi, dari pengaturan layanan. Jangan pernah menyimpan API key atau email uji di repo.
4. Hubungkan RSS ke kampanye. Saran awal: sekali per minggu, 3–5 berita baru, tidak kirim jika tidak ada berita baru. Mulai dari daftar uji saja atau mode draft; periksa waktu WITA di dasbor dan lihat bahwa tautan sumber dan berhenti berlangganan berfungsi.
5. Verifikasi pendaftaran, konfirmasi, satu email uji, dan berhenti berlangganan sebelum mengaktifkan pengiriman untuk pembaca.

Teks CTA yang disarankan: “Daftar newsletter”. Petunjuk: “Konfirmasi lewat email untuk mulai menerima ringkasan pilihan berita AI. Kamu bisa berhenti kapan saja.”
