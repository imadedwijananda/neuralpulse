/* ============================================================
   Neural Pulse — DATA BERITA  (satu-satunya file yang diedit harian)
   ============================================================
   Neural Pulse adalah kurator berita AI. Setiap berita menaut langsung
   ke artikel sumbernya (post resmi lab, paper, atau media tepercaya).
   Semua konten di halaman dibaca dari file ini: hero (headline otomatis),
   ticker, Sorotan Utama, Berita AI Terbaru, Dari Laboratorium Mana?,
   Kronologi, statistik, dan teks "Diperbarui" di footer.
   index.html dan app.js TIDAK perlu disentuh untuk update harian.
   Panduan lengkap: DATA-UPDATE.md

   ATURAN UMUM
   - Semua teks ditulis polos (plain text). Jangan pakai tag HTML dan
     jangan tulis & — tulis saja "&". app.js yang meng-escape.
     Satu-satunya markup: di TICKER.text, **tebal** dan ^^hijau^^.
   - date = waktu terbit artikel di sumbernya, ISO lengkap dengan zona
     WITA, contoh '2026-12-14T06:00:00+08:00'. Ambil dari halaman sumber
     (atau dari stempel waktu media yang memberitakannya) lalu konversi
     ke +08:00. Kalau sumber hanya menulis tanggal, pakai T00:00:00+08:00
     di tanggal itu; jangan menebak jam. Tanggal polos 'YYYY-MM-DD' ditolak
     scripts/validate-data.js. Tanggal di masa depan (>1 jam) juga ditolak.
   - url (WAJIB untuk NEWS, FEATURED, TICKER, TIMELINE) = alamat artikel
     atau pengumuman yang spesifik, bukan beranda lab atau halaman indeks
     berita. Hanya https:// yang dipakai. Buka URL-nya dan pastikan isinya
     memang mendukung judul dan ringkasan. Kalau tidak bisa diverifikasi,
     jangan dimasukkan.
   - outlet (opsional) = nama penerbit artikel yang tampil di "Sumber:".
     Kosong = memakai nama lab dari SOURCES[src].name. Isi kalau artikelnya
     dari pihak lain, misalnya 'Reuters' atau 'Caixin Global'.
   - JANGAN menulis "x hari lalu" / "kemarin". Label waktu dihitung
     browser dari date.
   - Tulis hanya fakta yang ada di sumber. Klaim yang belum diverifikasi
     pihak luar ditulis sebagai klaim ("mengklaim", "menurut ...").
   - Urutan di file TIDAK penting untuk NEWS, TICKER, TIMELINE
     (diurutkan tanggal terbaru dulu oleh app.js). Untuk FEATURED,
     urutan = pilihan redaksi. Hero otomatis mengikuti date.

   SEBELUM PUSH: jalankan  node scripts/validate-data.js --strict
   Harus keluar tanpa ERROR (exit code 0). Lihat DATA-UPDATE.md.

   LAST_UPDATED  (string ISO + zona, wajib diubah tiap update)
     '2026-12-14T09:00:00+08:00' -> footer: "Diperbarui 14 Des 2026, 09.00 WITA"

   SOURCES  (objek, kunci = id lab)
     name   nama tampilan            dot   warna hex lab (#rgb atau #rrggbb)
     url    halaman berita resmi lab (dipakai di kartu "Dari Laboratorium Mana?")
     Jumlah berita per lab dan berita terbarunya dihitung otomatis dari NEWS.
     Kunci yang dipakai: openai, anthropic, deepmind, deepseek, moonshot,
     meta, xai, mistral, nvidia. Lab baru: tambahkan satu baris di sini.

   HERO_STATS  (tepat 3 item): { num, label }
     Hanya angka yang bisa dibuktikan dari isi situs ini sendiri.
     '9' harus sama dengan jumlah lab di SOURCES (dicek validator).

   HERO  (TIDAK ADA LAGI)
     Kartu di hero dibuat otomatis dari berita terbaru di NEWS dan
     FEATURED: maksimal 6 headline terbaru (menurut date), duplikat
     digabung, tampil 2 kartu sekaligus dan berganti tiap ~6,5 detik.
     Kartu terbaru berlabel "Headline Terbaru", sisanya memakai cat.
     Tiap kartu menaut ke url artikelnya.

   TICKER  (maks 12 item, ~10 ideal)
     src, date, text (satu kalimat pendek; boleh **tebal**, ^^angka naik^^), url

   FEATURED  (tepat 3 item: [0] = headline besar, [1] dan [2] kartu samping)
     src, title, sum, date, url, outlet (opsional)
     tag (opsional, hanya headline, default 'Headline')
     read (opsional, menit baca artikel sumber; isi hanya kalau diketahui)

   NEWS  (simpan 18-24 terbaru; maks 24 tampil; hapus yang paling lama)
     src   salah satu kunci SOURCES (lab yang jadi topik berita)
     cat   model | riset | produk | policy
     tag   label kecil di pill (opsional; default sesuai cat).
           Contoh: Baru, Model, Riset, Sains, Produk, Policy, Infrastruktur
     title, sum (1-2 kalimat), date, url (wajib), outlet (opsional)
     hot   true = pill berwarna menyala (pakai untuk berita besar saja)

   TIMELINE  (simpan 7 terbaru; maks 7 tampil)
     date, title, desc (1 kalimat), url (wajib), outlet (opsional)
   ============================================================ */

const LAST_UPDATED = '2026-12-20T06:34:24+08:00';

const SOURCES = {
  openai:    { name: 'OpenAI',          dot: '#10a37f', url: 'https://openai.com/news/' },
  anthropic: { name: 'Anthropic',       dot: '#d97757', url: 'https://www.anthropic.com/news' },
  deepmind:  { name: 'Google DeepMind', dot: '#4285f4', url: 'https://deepmind.google/blog/' },
  deepseek:  { name: 'DeepSeek',        dot: '#4d6bfe', url: 'https://api-docs.deepseek.com/updates/' },
  moonshot:  { name: 'Moonshot AI',     dot: '#6d5efc', url: 'https://www.kimi.ai/blog' },
  meta:      { name: 'Meta AI',         dot: '#5b8def', url: 'https://research.meta.ai/blog' },
  xai:       { name: 'xAI',             dot: '#8e8e93', url: 'https://grok.com/news' },
  mistral:   { name: 'Mistral AI',      dot: '#fa5209', url: 'https://mistral.ai/news/' },
  nvidia:    { name: 'NVIDIA AI',       dot: '#76b900', url: 'https://nvidianews.nvidia.com/news' }
};

const HERO_STATS = [
  { num: '9',    label: 'Lab AI yang dipantau' },
  { num: 'Harian', label: 'Diperbarui tiap pagi' },
  { num: '100%', label: 'Berita menaut ke sumber asli' }
];

const TICKER = [
  {
    "src": "meta",
    "date": "2026-12-18T02:00:31+08:00",
    "url": "https://research.meta.ai/blog/muse-realtime-voice",
    "text": "Meta buka **Muse Realtime Voice** untuk pengembang"
  },
  {
    "src": "anthropic",
    "date": "2026-12-18T02:00:08+08:00",
    "url": "https://claude.com/resources/articles/talk-instead-of-type",
    "text": "Claude dapat **Quick Write** untuk dikte di aplikasi lain"
  },
  {
    "src": "anthropic",
    "date": "2026-12-18T01:00:00+08:00",
    "url": "https://www.anthropic.com/conjectures",
    "text": "Anthropic luncurkan **Claude Conjectures** dengan hibah hingga $100 juta untuk uji temuan biologi"
  },
  {
    "src": "deepmind",
    "date": "2026-12-18T01:00:00+08:00",
    "url": "https://blog.google/innovation-and-ai/technology/health/embeddinggemma-biomed/",
    "text": "Google DeepMind rilis EmbeddingGemma for Biomedicine untuk data medis"
  },
  {
    "src": "deepmind",
    "date": "2026-12-18T00:00:00+08:00",
    "url": "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/",
    "text": "Google perkenalkan Gemini Helium untuk tugas AI bervolume tinggi"
  },
  {
    "src": "openai",
    "date": "2026-12-18T00:00:00+08:00",
    "url": "https://openai.com/index/how-we-built-intelligent-ui/",
    "text": "OpenAI jelaskan cara ChatGPT membuat tampilan interaktif"
  },
  {
    "src": "openai",
    "date": "2026-12-18T00:00:00+08:00",
    "text": "**GPT-Live-1.2** membawa video langsung ke percakapan suara ChatGPT.",
    "url": "https://openai.com/index/introducing-gpt-live-1-2/"
  },
  {
    "src": "openai",
    "date": "2026-12-18T00:00:00+08:00",
    "text": "**ChatGPT for Marketing** memakai panduan merek dan riset pelanggan untuk membantu kerja kampanye.",
    "url": "https://openai.com/index/market-beyond-your-means/"
  },
  {
    "src": "mistral",
    "date": "2026-12-17T20:00:06+08:00",
    "url": "https://mistral.ai/news/mistral-5/",
    "text": "Mistral rilis pratinjau **Mistral 5 Nano dan Flash**, model open-weight bersama NVIDIA"
  },
  {
    "src": "deepmind",
    "date": "2026-12-17T04:00:00+08:00",
    "url": "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-live-duplex-1/",
    "text": "Google kenalkan Gemini Live 1 dan Gemini Live Duplex 1"
  },
  {
    "src": "moonshot",
    "date": "2026-12-17T00:00:00+08:00",
    "text": "**Kimi Build** menambahkan dukungan perangkat ponsel dan penyimpanan cloud.",
    "url": "https://www.kimi.ai/academy/kimi-build-new-capabilities"
  },
  {
    "src": "xai",
    "date": "2026-12-17T00:00:00+08:00",
    "text": "**Grok Build** menambah mesin virtual macOS beta dan emulator Android.",
    "url": "https://grok.com/news/grok-build-adds-mac-vms"
  }
];

const FEATURED = [
  {
    "src": "deepmind",
    "title": "Google perkenalkan Gemini Helium untuk tugas AI bervolume tinggi",
    "sum": "Google merancang Helium untuk menangani banyak tugas dan menjalankan beberapa agen AI secara paralel. Menurut pengujian internal Google, pada pengaturan penalaran bawaan Helium menyamai skor tertinggi Gemini Hydrogen dengan lebih dari 40% lebih sedikit token keluaran.",
    "date": "2026-12-18T00:00:00+08:00",
    "url": "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/"
  },
  {
    "src": "openai",
    "title": "GPT-Live-1.2 bisa melihat, mendengar, dan berbicara bersamaan",
    "sum": "OpenAI memperkenalkan model suara yang juga memproses video langsung. Pengguna di paket yang mendukung bisa menunjukkan kamera atau layar ponsel saat mengobrol; pengembang juga dapat mengakses modelnya lewat API.",
    "date": "2026-12-18T00:00:00+08:00",
    "url": "https://openai.com/index/introducing-gpt-live-1-2/"
  },
  {
    "src": "openai",
    "title": "OpenAI perkenalkan ChatGPT for Marketing",
    "sum": "Plugin Marketing menghubungkan ChatGPT dengan alat kerja tim dan memakai konteks seperti panduan merek, riset pelanggan, dan kampanye lama. OpenAI menawarkannya untuk membantu tim merencanakan, membuat, dan mengukur kampanye.",
    "date": "2026-12-18T00:00:00+08:00",
    "url": "https://openai.com/index/market-beyond-your-means/"
  }
];

const NEWS = [
  {
    "src": "meta",
    "cat": "model",
    "tag": "Model",
    "date": "2026-12-18T02:00:31+08:00",
    "title": "Meta Buka Muse Realtime Voice untuk Pengembang lewat Meta Model API",
    "sum": "Muse Realtime Voice adalah model speech-to-speech yang sudah dipakai untuk kemampuan suara di Muse dan kini tersedia bagi pengembang. Model ini bisa mendelegasikan pekerjaan ke model teks Muse atau agen milik pengembang sambil percakapan tetap berjalan, dan kepribadian, gaya bicara, serta suaranya dapat diatur.",
    "url": "https://research.meta.ai/blog/muse-realtime-voice"
  },
  {
    "src": "anthropic",
    "cat": "produk",
    "tag": "Produk",
    "date": "2026-12-18T02:00:08+08:00",
    "title": "Claude Dapat Quick Write untuk Dikte di Aplikasi Lain, Ditambah Terjemahan Langsung",
    "sum": "Quick write, yang dirilis dalam versi beta di aplikasi desktop Claude, memungkinkan pengguna berbicara untuk mengetik di hampir semua aplikasi atau situs di komputer. Anthropic juga meluncurkan terjemahan langsung dalam versi beta dan menambah jumlah bahasa untuk mode suara dan dikte.",
    "url": "https://claude.com/resources/articles/talk-instead-of-type",
    "outlet": "Claude"
  },
  {
    "src": "anthropic",
    "cat": "riset",
    "tag": "Sains",
    "date": "2026-12-18T01:00:00+08:00",
    "title": "Anthropic Luncurkan Claude Conjectures, Katalog Terbuka Dugaan Temuan Biologi dari Agen Claude",
    "sum": "Tim biologi molekuler Anthropic bekerja dengan tim agen Claude untuk menganalisis data genomik publik dan menghasilkan puluhan ribu kandidat temuan. Anthropic kini membagikan daftar terkurasi berisi beberapa ratus kandidat dan menyediakan hibah hingga $100 juta bagi ilmuwan yang ingin mengujinya.",
    "url": "https://www.anthropic.com/conjectures",
    "hot": true
  },
  {
    "src": "deepmind",
    "cat": "model",
    "tag": "Model",
    "date": "2026-12-18T01:00:00+08:00",
    "title": "Google DeepMind Rilis EmbeddingGemma for Biomedicine, Model Embedding Terbuka untuk Data Medis",
    "sum": "Model ringan ini memetakan citra medis, teks klinis, dan profil ekspresi gen sel tunggal ke satu ruang embedding bersama. Tujuannya membantu pengembang membangun pencarian, klasifikasi, dan aplikasi agen yang berjalan secara privat di perangkat lokal atau server rumah sakit.",
    "url": "https://blog.google/innovation-and-ai/technology/health/embeddinggemma-biomed/",
    "outlet": "Google"
  },
  {
    "src": "openai",
    "cat": "policy",
    "tag": "Policy",
    "date": "2026-12-18T01:00:00+08:00",
    "title": "OpenAI Terbitkan Laporan soal Pemilu Global 2026",
    "sum": "Laporan ini merangkum kerja OpenAI mendukung pemilih, melawan penyalahgunaan, dan membantu pihak yang menjaga integritas pemilu sepanjang 2026. Tiga sasarannya: jawaban ChatGPT yang akurat, netral secara politik, dan bisa ditelusuri; pengamanan sistem plus penegakan kebijakan; serta berbagi wawasan dengan para penjaga pemilu.",
    "url": "https://openai.com/index/global-post-election-report"
  },
  {
    "src": "deepmind",
    "cat": "model",
    "tag": "Model",
    "date": "2026-12-18T00:00:00+08:00",
    "title": "Google perkenalkan Gemini Helium untuk tugas AI bervolume tinggi",
    "sum": "Google merancang Helium untuk menangani banyak tugas dan menjalankan beberapa agen AI secara paralel. Menurut pengujian internal Google, pada pengaturan penalaran bawaan Helium menyamai skor tertinggi Gemini Hydrogen dengan lebih dari 40% lebih sedikit token keluaran.",
    "url": "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/"
  },
  {
    "src": "openai",
    "cat": "produk",
    "tag": "Produk",
    "date": "2026-12-18T00:00:00+08:00",
    "title": "OpenAI jelaskan cara ChatGPT membuat tampilan interaktif",
    "sum": "OpenAI menjelaskan bagaimana Intelligent UI menampilkan jawaban seperti diagram dan alat interaktif, bukan hanya teks. Sistemnya membangun tampilan sesuai kebutuhan jawaban dan menyesuaikannya dengan perangkat yang dipakai.",
    "url": "https://openai.com/index/how-we-built-intelligent-ui/"
  },
  {
    "src": "openai",
    "cat": "riset",
    "tag": "Riset",
    "date": "2026-12-18T00:00:00+08:00",
    "title": "OpenAI ukur seberapa baik peneliti memahami keputusan agen AI",
    "sum": "Dalam studi internal OpenAI, peneliti menjawab benar 51% dari pertanyaan yang mereka coba jawab tentang keputusan Codex yang dianggap paling penting. Hasil ini menggambarkan tantangan pengawasan manusia dalam alur riset internal, bukan ukuran untuk semua penggunaan agen AI.",
    "url": "https://openai.com/index/human-oversight-of-ai-research/"
  },
  {
    "src": "openai",
    "cat": "model",
    "tag": "Suara",
    "date": "2026-12-18T00:00:00+08:00",
    "title": "GPT-Live-1.2 bisa melihat, mendengar, dan berbicara bersamaan",
    "sum": "OpenAI memperkenalkan model suara yang juga memproses video langsung. Pengguna di paket yang mendukung bisa menunjukkan kamera atau layar ponsel saat mengobrol; pengembang juga dapat mengakses modelnya lewat API.",
    "url": "https://openai.com/index/introducing-gpt-live-1-2/",
    "hot": true
  },
  {
    "src": "openai",
    "cat": "produk",
    "tag": "Marketing",
    "date": "2026-12-18T00:00:00+08:00",
    "title": "OpenAI perkenalkan ChatGPT for Marketing",
    "sum": "Plugin Marketing menghubungkan ChatGPT dengan alat kerja tim dan memakai konteks seperti panduan merek, riset pelanggan, dan kampanye lama. OpenAI menawarkannya untuk membantu tim merencanakan, membuat, dan mengukur kampanye.",
    "url": "https://openai.com/index/market-beyond-your-means/"
  },
  {
    "src": "mistral",
    "cat": "model",
    "tag": "Model",
    "date": "2026-12-17T20:00:06+08:00",
    "title": "Mistral Rilis Pratinjau Mistral 5 Nano dan Flash, Dua Model Open-Weight Hasil Kerja Sama dengan NVIDIA",
    "sum": "Mistral 5 Nano berukuran 95 miliar parameter (7 miliar aktif) dan bisa dijalankan di satu GPU NVIDIA Hopper, sedangkan Mistral 5 Flash berukuran 422 miliar parameter (24 miliar aktif). Mistral menyebut keduanya dikembangkan bersama NVIDIA dan Nemotron Coalition, dan bobotnya tersedia di Hugging Face.",
    "url": "https://mistral.ai/news/mistral-5/",
    "hot": true
  },
  {
    "src": "deepmind",
    "cat": "model",
    "tag": "Model",
    "date": "2026-12-17T04:00:00+08:00",
    "title": "Google Perkenalkan Gemini Live Duplex, Bisa Bicara dan Mendengar Bersamaan",
    "sum": "Google memperkenalkan Gemini Live 1 untuk agen suara dan Gemini Live Duplex 1 yang dapat melihat, mendengar, dan berbicara pada saat yang sama. Keduanya tersedia di Google AI Studio; Gemini Live 1 juga mulai hadir di aplikasi Gemini di ponsel.",
    "url": "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-live-duplex-1/",
    "hot": true
  },
  {
    "src": "moonshot",
    "cat": "produk",
    "tag": "Build",
    "date": "2026-12-17T00:00:00+08:00",
    "title": "Kimi Build tambah dukungan kamera ponsel dan penyimpanan cloud",
    "sum": "Moonshot AI menambahkan dukungan untuk membuat aplikasi web yang memakai kamera dan mikrofon ponsel, menyimpan data di cloud, dan menghubungkan layanan pihak ketiga. Pengguna juga dapat memilih elemen di pratinjau lalu meminta perubahan.",
    "url": "https://www.kimi.ai/academy/kimi-build-new-capabilities"
  },
  {
    "src": "xai",
    "cat": "produk",
    "tag": "Coding",
    "date": "2026-12-17T00:00:00+08:00",
    "title": "Grok Build tambah mesin virtual Mac dan emulator Android",
    "sum": "Agen cloud Grok Build mendapat mesin virtual macOS versi beta dengan Xcode dan iOS Simulator. Agen Linux juga dapat menjalankan emulator Android, sehingga tim bisa meninjau hasil uji aplikasi seluler dari lingkungan cloud.",
    "url": "https://grok.com/news/grok-build-adds-mac-vms"
  },
  {
    "src": "anthropic",
    "cat": "produk",
    "tag": "Coding",
    "date": "2026-12-17T00:00:00+08:00",
    "title": "Claude Code bisa meninjau beberapa branch terkait dalam satu kali jalan",
    "sum": "Claude Code 2.1.352 menambah opsi code review untuk serangkaian branch yang saling bergantung. Temuan dipisah per branch agar tim lebih mudah meninjau perubahan yang akan digabung bertahap.",
    "url": "https://github.com/anthropics/claude-code/releases/tag/v2.1.352"
  },
  {
    "src": "meta",
    "cat": "model",
    "tag": "Model",
    "date": "2026-12-16T18:00:38+08:00",
    "title": "Meta Rilis Muse Image 2 dan Muse Video 2 untuk Kreasi Konten",
    "sum": "Menurut Meta, Muse Video 2 dapat membuat klip hingga 30 detik dengan audio yang selaras, lalu Muse bisa merangkai beberapa klip menjadi satu cerita. Muse Image 2 digunakan untuk membuat dan menyunting gambar di Muse dan Meta AI.",
    "url": "https://about.fb.com/news/2026/12/introducing-muse-image-2-muse-video-2-new-ai-features/",
    "hot": true
  },
  {
    "src": "meta",
    "cat": "produk",
    "tag": "Produk",
    "date": "2026-12-16T13:16:27+08:00",
    "title": "Agen AI Muse dari Meta Hadir di India Lewat iOS dan WhatsApp",
    "sum": "Meta membuka akses Muse di India melalui iOS dan WhatsApp untuk pengguna berusia 18 tahun ke atas. Meta menyebut Zomato, Swiggy, dan MakeMyTrip sebagai mitra peluncuran, serta mengatakan Android akan menyusul.",
    "url": "https://about.fb.com/news/2026/12/muse-is-now-available-in-india-the-worlds-first-personal-ai-agent-built-for-everyone/"
  },
  {
    "src": "deepmind",
    "cat": "model",
    "tag": "Model",
    "date": "2026-12-16T05:00:00+08:00",
    "title": "Google Rilis Gemini Decision 2, Model Keputusan Multimodal yang Lebih Cepat",
    "sum": "Gemini Decision 2 disebut berada di level frontier pada Artificial Analysis Decision Index, naik 13 poin, dan mendukung teks, gambar, audio, video, dan PDF. Harganya tetap $0,10 per 1 juta token input, tersedia di Google AI Studio dan Gemini for business.",
    "url": "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-decision-2/",
    "outlet": "Google",
    "hot": true
  },
  {
    "src": "deepmind",
    "cat": "model",
    "tag": "Model",
    "date": "2026-12-16T02:00:00+08:00",
    "title": "Google Perkenalkan Lyria 4, Model Musik untuk Ko-Produksi dengan Musisi",
    "sum": "Lyria 4 merencanakan lagu sebelum menghasilkannya, bisa membangun lagu dari rekaman sendiri, serta mengubah satu bagian atau instrumen tanpa mengulang dari awal. Tersedia di Google Flow Music, Google AI Studio, Gemini API, dan aplikasi Gemini.",
    "url": "https://blog.google/innovation-and-ai/models-and-research/google-deepmind/lyria-4/",
    "outlet": "Google"
  },
  {
    "src": "openai",
    "cat": "riset",
    "tag": "Riset",
    "date": "2026-12-16T02:00:00+08:00",
    "title": "OpenAI Tunjukkan Teknik Eksploitasi Baru dengan GPT-6 Cyber pada Celah NGINX",
    "sum": "Dalam uji terhadap celah HTTP/2 di NGINX, GPT-6 Cyber mencapai eksekusi kode di setiap percobaan pada kondisi saat exploit konvensional terus gagal. OpenAI menyarankan tim keamanan meninjau ulang cara menilai tingkat eksploitasi celah.",
    "url": "https://openai.com/index/dynamic-weird-machine-programming",
    "outlet": "OpenAI"
  },
  {
    "src": "deepmind",
    "cat": "produk",
    "tag": "Produk",
    "date": "2026-12-16T02:00:00+08:00",
    "title": "Google Flow Dapat Agen Kreatif Baru untuk Video Multi-Adegan",
    "sum": "Agen Flow yang didesain ulang membantu merencanakan, membuat, dan menyunting video multi-adegan hingga 60 detik dalam satu percakapan. Akses awal dibuka untuk pelanggan Google AI Ultra yang memenuhi syarat di web desktop.",
    "url": "https://blog.google/innovation-and-ai/models-and-research/google-labs/google-flow-agent-preview/",
    "outlet": "Google"
  },
  {
    "src": "deepmind",
    "cat": "riset",
    "tag": "Sains",
    "date": "2026-12-16T01:53:30+08:00",
    "title": "DeepMind Bagikan Studi Kasus Ilmuwan yang Memakai Gemini 4 di Antigravity",
    "sum": "Studi kasus mencakup fisika kuantum, rekayasa enzim, dan perangkat lunak simulasi, termasuk bukti kuantum yang diverifikasi secara formal. DeepMind juga membuka daftar tunggu program akses gratis.",
    "url": "https://deepmind.google/blog/how-gemini-4-is-helping-scientists-accelerate-their-research/",
    "outlet": "Google DeepMind"
  },
  {
    "src": "xai",
    "cat": "produk",
    "tag": "Produk",
    "date": "2026-12-16T00:00:00+08:00",
    "title": "Grok Build Tambah Agen Cloud Windows dan Izin Akses Khusus",
    "sum": "Grok Build membuka versi beta agen cloud di mesin virtual Windows untuk membangun dan menguji aplikasi Windows. Tim juga dapat mengatur hak akses tiap peran dan memakai pembaruan lingkungan yang tidak perlu mengulang proses build dari awal.",
    "url": "https://grok.com/news/grok-build-enterprise-updates",
    "outlet": "Grok"
  },
  {
    "src": "nvidia",
    "cat": "model",
    "tag": "Model",
    "date": "2026-12-16T00:00:00+08:00",
    "title": "NVIDIA Sediakan Nemotron 3.5 Decision untuk Keputusan Rutin Agen AI",
    "sum": "NVIDIA menyediakan model berbobot terbuka berukuran 8 miliar parameter ini untuk tugas seperti memilih alat atau memilah tiket bantuan. Model mengembalikan probabilitas untuk setiap pilihan, sehingga aplikasi bisa meneruskan kasus yang meragukan ke manusia atau model lain.",
    "url": "https://developer.nvidia.com/blog/nvidia-nemotron-3-5-decision-brings-fast-accurate-decisions-to-ai-agents/"
  }
];

const TIMELINE = [
  {
    "date": "2026-12-18T02:00:31+08:00",
    "title": "Meta Buka Muse Realtime Voice untuk Pengembang",
    "url": "https://research.meta.ai/blog/muse-realtime-voice",
    "desc": "Model speech-to-speech di balik suara Muse kini tersedia lewat Meta Model API."
  },
  {
    "date": "2026-12-18T02:00:08+08:00",
    "title": "Claude Dapat Quick Write dan Terjemahan Langsung",
    "url": "https://claude.com/resources/articles/talk-instead-of-type",
    "outlet": "Claude",
    "desc": "Quick write memungkinkan dikte di hampir semua aplikasi desktop."
  },
  {
    "date": "2026-12-18T01:00:00+08:00",
    "title": "Anthropic Luncurkan Claude Conjectures",
    "url": "https://www.anthropic.com/conjectures",
    "desc": "Katalog terbuka dugaan temuan biologi dari agen Claude, disertai hibah hingga $100 juta."
  },
  {
    "date": "2026-12-18T01:00:00+08:00",
    "title": "Google DeepMind Rilis EmbeddingGemma for Biomedicine",
    "url": "https://blog.google/innovation-and-ai/technology/health/embeddinggemma-biomed/",
    "outlet": "Google",
    "desc": "Model embedding terbuka yang menyatukan citra medis, teks klinis, dan data sel tunggal."
  },
  {
    "date": "2026-12-18T00:00:00+08:00",
    "title": "Google perkenalkan Gemini Helium untuk tugas AI bervolume tinggi",
    "url": "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/",
    "desc": "Google menargetkan pemrosesan tugas bervolume tinggi dengan latensi dan biaya yang lebih rendah."
  },
  {
    "date": "2026-12-18T00:00:00+08:00",
    "title": "GPT-Live-1.2 bisa melihat, mendengar, dan berbicara bersamaan",
    "desc": "OpenAI memperkenalkan model suara yang juga memproses video langsung.",
    "url": "https://openai.com/index/introducing-gpt-live-1-2/"
  },
  {
    "date": "2026-12-18T00:00:00+08:00",
    "title": "OpenAI perkenalkan ChatGPT for Marketing",
    "desc": "Plugin Marketing menghubungkan ChatGPT dengan alat kerja tim dan memakai konteks seperti panduan merek, riset pelanggan, dan kampanye lama.",
    "url": "https://openai.com/index/market-beyond-your-means/"
  }
];
