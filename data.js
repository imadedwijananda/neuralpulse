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

const LAST_UPDATED = '2026-12-16T06:36:52+08:00';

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
    "src": "deepmind",
    "date": "2026-12-16T05:00:00+08:00",
    "url": "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-decision-2/",
    "text": "Google rilis **Gemini Decision 2**, naik ^^13 poin^^ di Artificial Analysis Decision Index"
  },
  {
    "src": "deepmind",
    "date": "2026-12-16T02:00:00+08:00",
    "url": "https://blog.google/innovation-and-ai/models-and-research/google-deepmind/lyria-4/",
    "text": "Google perkenalkan **Lyria 4** untuk ko-produksi musik"
  },
  {
    "src": "openai",
    "date": "2026-12-16T02:00:00+08:00",
    "url": "https://openai.com/index/dynamic-weird-machine-programming",
    "text": "OpenAI: **GPT-6 Cyber** capai eksekusi kode di setiap uji pada celah NGINX"
  },
  {
    "src": "openai",
    "date": "2026-12-15T03:34:00+08:00",
    "url": "https://openai.com/index/meet-skydive/",
    "text": "OpenAI **Skydive** jalankan komputer lewat suara, ^^10x^^ lebih cepat dari computer use lama"
  },
  {
    "src": "meta",
    "date": "2026-12-15T02:11:24+08:00",
    "url": "https://www.gov.uk/government/news/cma-orders-meta-to-allow-rival-ai-agents-access-to-whatsapp",
    "text": "Regulator Inggris wajibkan Meta buka WhatsApp untuk agen AI pesaing"
  },
  {
    "src": "deepmind",
    "date": "2026-12-15T01:00:00+08:00",
    "url": "https://blog.google/innovation-and-ai/products/gemini-app/new-gemini-agent/",
    "text": "Google luncurkan **Gemini agent** proaktif di tab Agent"
  },
  {
    "src": "anthropic",
    "date": "2026-12-15T00:00:00+08:00",
    "url": "https://www.anthropic.com/institute/scaling-agents",
    "text": "Anthropic ukur pengaruh ukuran tim agen terhadap kecepatan riset."
  },
  {
    "src": "meta",
    "date": "2026-12-15T00:00:00+08:00",
    "url": "https://about.fb.com/ko/news/2026/12/muse-partners-with-kakao-pay/",
    "text": "Meta siapkan pembayaran KakaoPay di Muse Korea Selatan."
  },
  {
    "src": "openai",
    "date": "2026-12-15T00:00:00+08:00",
    "url": "https://openai.com/index/enterprise-ai-in-2027/",
    "text": "OpenAI laporkan penggunaan AI perusahaan median naik lebih dari dua kali lipat."
  },
  {
    "src": "deepseek",
    "date": "2026-12-14T00:00:00+08:00",
    "url": "https://api-docs.deepseek.com/news/news261214/",
    "text": "DeepSeek V4.1 Flash diperbarui untuk tugas bertahap dan penggunaan alat paralel."
  },
  {
    "src": "nvidia",
    "date": "2026-12-14T00:00:00+08:00",
    "url": "https://blogs.nvidia.com/blog/investing-when-models-keep-getting-better/",
    "text": "NVIDIA soroti evaluasi model AI berdasarkan pekerjaan nyata."
  },
  {
    "src": "openai",
    "date": "2026-12-12T03:00:00+08:00",
    "url": "https://openai.com/index/introducing-gpt-6-3-astra/",
    "text": "**GPT-6.3 Astra** kini memahami audio dan video secara langsung"
  }
];

const FEATURED = [
  {
    "src": "deepmind",
    "title": "Google Rilis Gemini Decision 2, Model Keputusan Multimodal yang Lebih Cepat",
    "sum": "Gemini Decision 2 disebut berada di level frontier pada Artificial Analysis Decision Index, naik 13 poin, dan mendukung teks, gambar, audio, video, dan PDF. Harganya tetap $0,10 per 1 juta token input, tersedia di Google AI Studio dan Gemini for business.",
    "date": "2026-12-16T05:00:00+08:00",
    "url": "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-decision-2/",
    "outlet": "Google",
    "tag": "Headline"
  },
  {
    "src": "deepmind",
    "title": "Google Perkenalkan Lyria 4, Model Musik untuk Ko-Produksi dengan Musisi",
    "sum": "Lyria 4 merencanakan lagu sebelum menghasilkannya, bisa membangun lagu dari rekaman sendiri, serta mengubah satu bagian atau instrumen tanpa mengulang dari awal. Tersedia di Google Flow Music, Google AI Studio, Gemini API, dan aplikasi Gemini.",
    "date": "2026-12-16T02:00:00+08:00",
    "url": "https://blog.google/innovation-and-ai/models-and-research/google-deepmind/lyria-4/",
    "outlet": "Google"
  },
  {
    "src": "openai",
    "title": "OpenAI Tunjukkan Teknik Eksploitasi Baru dengan GPT-6 Cyber pada Celah NGINX",
    "sum": "Dalam uji terhadap celah HTTP/2 di NGINX, GPT-6 Cyber mencapai eksekusi kode di setiap percobaan pada kondisi saat exploit konvensional terus gagal. OpenAI menyarankan tim keamanan meninjau ulang cara menilai tingkat eksploitasi celah.",
    "date": "2026-12-16T02:00:00+08:00",
    "url": "https://openai.com/index/dynamic-weird-machine-programming",
    "outlet": "OpenAI"
  }
];

const NEWS = [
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
    "src": "openai",
    "cat": "produk",
    "tag": "Baru",
    "date": "2026-12-15T03:34:00+08:00",
    "url": "https://openai.com/index/meet-skydive/",
    "title": "OpenAI Luncurkan Skydive, Antarmuka yang Menjalankan Komputer Lewat Suara dan Teks",
    "sum": "Skydive terbuka lewat aplikasi desktop ChatGPT untuk macOS dan, menurut OpenAI, lebih dari 10 kali lebih cepat dari fitur computer use ChatGPT sebelumnya. Tersedia untuk pengguna Pro di luar EEA, Inggris, dan Swiss, serta semua pengguna Business Premium.",
    "hot": true
  },
  {
    "src": "meta",
    "cat": "policy",
    "tag": "Policy",
    "date": "2026-12-15T02:11:24+08:00",
    "title": "Regulator Inggris Wajibkan Meta Biarkan Agen AI Pesaing Beroperasi di WhatsApp",
    "sum": "CMA menjatuhkan langkah sementara selama penyelidikan atas dugaan Meta menghalangi agen AI pihak ketiga di WhatsApp. Meta harus mengizinkan agen lain beroperasi dengan syarat yang sama seperti sebelum penyelidikan dibuka pada 9 Desember.",
    "url": "https://www.gov.uk/government/news/cma-orders-meta-to-allow-rival-ai-agents-access-to-whatsapp",
    "outlet": "CMA (GOV.UK)"
  },
  {
    "src": "deepmind",
    "cat": "produk",
    "tag": "Produk",
    "date": "2026-12-15T01:00:00+08:00",
    "outlet": "Google",
    "url": "https://blog.google/innovation-and-ai/products/gemini-app/new-gemini-agent/",
    "title": "Google Perkenalkan Gemini Agent yang Proaktif dalam Satu Percakapan Berkelanjutan",
    "sum": "Gemini agent mengatur jadwal di Google Calendar, menyusun balasan Gmail, membandingkan harga, dan menelepon bisnis. Mulai hari ini di AS, Kanada, Australia, dan Korea Selatan, sementara kemampuan agentik baru Gemini Live hadir global."
  },
  {
    "src": "anthropic",
    "cat": "riset",
    "tag": "Riset",
    "date": "2026-12-15T00:00:00+08:00",
    "title": "Anthropic Uji Cara Tim Agen Claude Mempercepat Riset",
    "sum": "Dalam eksperimen internal, tim agen yang lebih besar mencapai tingkat hasil yang sama lebih cepat daripada tim kecil. Anthropic mencatat bahwa tim kecil dapat menyamai hasilnya jika diberi lebih banyak waktu.",
    "url": "https://www.anthropic.com/institute/scaling-agents",
    "hot": true
  },
  {
    "src": "meta",
    "cat": "produk",
    "tag": "Produk",
    "date": "2026-12-15T00:00:00+08:00",
    "title": "Meta Siapkan Integrasi KakaoPay untuk Agen AI Muse di Korea Selatan",
    "sum": "Integrasi ini akan memungkinkan pengguna membayar di merchant KakaoPay setelah menemukan produk lewat Muse. Meta mengatakan pengguna tetap harus memeriksa pesanan dan mengotorisasi pembayaran sendiri.",
    "url": "https://about.fb.com/ko/news/2026/12/muse-partners-with-kakao-pay/"
  },
  {
    "src": "openai",
    "cat": "riset",
    "tag": "Adopsi",
    "date": "2026-12-15T00:00:00+08:00",
    "title": "OpenAI Laporkan Kesenjangan Pemakaian AI Antarperusahaan Melebar",
    "sum": "Dalam data pelanggan enterprise OpenAI, penggunaan AI perusahaan median naik lebih dari dua kali lipat dalam setahun. Namun, jarak pemakaian antara 10% perusahaan teratas dan perusahaan median tumbuh dari 4,9 kali pada Mei menjadi 8,1 kali pada November.",
    "url": "https://openai.com/index/enterprise-ai-in-2027/"
  },
  {
    "src": "openai",
    "cat": "policy",
    "tag": "Policy",
    "date": "2026-12-14T20:00:00+08:00",
    "title": "OpenAI Jelaskan Rencana Menjaga Pemahaman Manusia di Era Superintelligence",
    "sum": "OpenAI menguraikan cara menjaga riset AI tetap di bawah arahan manusia dan menyatakan tidak akan mengejar peningkatan diri rekursif sepenuhnya.",
    "url": "https://openai.com/index/preserving-human-understanding/",
    "outlet": "OpenAI"
  },
  {
    "src": "deepseek",
    "cat": "model",
    "tag": "Pembaruan",
    "date": "2026-12-14T00:00:00+08:00",
    "title": "DeepSeek Perbarui V4.1 Flash untuk Tugas AI Bertahap",
    "sum": "DeepSeek mengatakan versi 1214 bisa menjalankan beberapa panggilan alat sekaligus dan lebih baik menangani tugas panjang. Versi baru tersedia lewat web, aplikasi, dan API, dengan bobot model yang juga bisa diunduh.",
    "url": "https://api-docs.deepseek.com/news/news261214/",
    "hot": true
  },
  {
    "src": "nvidia",
    "cat": "riset",
    "tag": "Analisis",
    "date": "2026-12-14T00:00:00+08:00",
    "title": "NVIDIA Dorong Perusahaan Menguji Model AI dengan Tugas Kerja Nyata",
    "sum": "Dalam tulisan Nemotron Labs, NVIDIA menyarankan tim memulai dari satu pekerjaan berulang, mengukur hasilnya, lalu menguji apakah model terbuka yang disesuaikan memberi kualitas atau biaya yang lebih baik.",
    "url": "https://blogs.nvidia.com/blog/investing-when-models-keep-getting-better/",
    "outlet": "NVIDIA Blog"
  },
  {
    "src": "openai",
    "cat": "model",
    "tag": "Baru",
    "date": "2026-12-12T03:00:00+08:00",
    "url": "https://openai.com/index/introducing-gpt-6-3-astra/",
    "title": "OpenAI Luncurkan GPT-6.3 Astra, Model Flagship yang Memahami Audio dan Video Secara Langsung",
    "sum": "OpenAI menyebut Astra kini bisa menangkap gerak dan suara secara langsung, tanpa lebih dulu memecahnya menjadi gambar diam dan transkrip. Di Terminal-Bench 4.1, skornya mengungguli Gemini 4 Neon dan Claude Fable 5.2.",
    "hot": true
  },
  {
    "src": "deepmind",
    "cat": "riset",
    "tag": "Sains",
    "date": "2026-12-11T23:00:00+08:00",
    "url": "https://deepmind.google/blog/canos-pst-and-canos-switch-easing-power-grid-congestion/",
    "title": "DeepMind Rilis CANOS-PST dan CANOS-Switch untuk Meredakan Kemacetan Jaringan Listrik",
    "sum": "Dua model pembelajaran mesin ini membantu operator jaringan meredakan kongesti transmisi jauh lebih cepat dari metode konvensional. Dalam simulasi jaringan realistis, keduanya menemukan opsi rute dalam milidetik."
  },
  {
    "src": "deepmind",
    "cat": "model",
    "tag": "Baru",
    "date": "2026-12-11T01:00:00+08:00",
    "url": "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-transcribe-1/",
    "title": "Google Rilis Gemini Transcribe 1 dan Transcribe Live 1, Model Speech-to-Text Baru",
    "sum": "Transcribe 1 memproses rekaman hingga delapan jam dengan penanda waktu dan pemisahan pembicara. Transcribe Live 1 menangani streaming real-time di 88 bahasa. Keduanya menerima hingga 1.000 istilah khusus.",
    "outlet": "Google"
  },
  {
    "src": "deepmind",
    "cat": "riset",
    "tag": "Sains",
    "date": "2026-12-10T22:00:00+08:00",
    "url": "https://deepmind.google/blog/alphafold-kinome-mapping-the-internal-wiring-of-the-cell/",
    "title": "AlphaFold Kinome Petakan Jalur Sinyal Internal Sel",
    "sum": "Model berbasis AlphaFold 3 ini memprediksi bagaimana kinase, enzim penyinyal sel, menyalakan dan mematikan protein lain. Bersama EMBL-EBI, DeepMind merilis lebih dari 150 juta prediksi sinyal kinase di AlphaFold Database."
  },
  {
    "src": "anthropic",
    "cat": "produk",
    "tag": "Produk",
    "date": "2026-12-10T00:00:00+08:00",
    "url": "https://claude.com/changelog/claude-duet-out-of-research-preview",
    "title": "Claude Duet Keluar dari Riset Pratinjau, Tanpa Daftar Tunggu",
    "sum": "Duet adalah agen proaktif yang memeriksa email dan kalender yang terhubung, lalu mengambil tugas tanpa diminta. Tersedia untuk pelanggan Pro, Max, Ultra, dan Team, kecuali di EEA, Inggris, dan Swiss.",
    "outlet": "Claude"
  },
  {
    "src": "deepmind",
    "cat": "produk",
    "tag": "Produk",
    "date": "2026-12-09T01:00:00+08:00",
    "url": "https://blog.google/innovation-and-ai/models-and-research/gemini-models/nano-banana-3/",
    "title": "Nano Banana 3 Hadir dengan Kontrol Editing Gambar yang Lebih Presisi",
    "sum": "Model gambar terbaru Google ini bisa mengisolasi objek, memecah gambar menjadi layer yang bisa diedit, dan membuat latar transparan. Tersedia di aplikasi Gemini, Google AI Studio, serta alat kreatif seperti Adobe dan Figma.",
    "outlet": "Google"
  },
  {
    "src": "meta",
    "cat": "model",
    "tag": "Model",
    "date": "2026-12-08T00:00:00+08:00",
    "url": "https://research.meta.ai/blog/muse-ember-1-1",
    "title": "Meta Rilis Muse Ember 1.1, Model Efisien dengan Biaya per Tugas Sekitar Separuhnya",
    "sum": "Meta menyebut Muse Ember 1.1 lebih cerdas untuk agen, coding, dan tugas multimodal, dengan biaya per tugas sekitar setengah dari versi sebelumnya."
  },
  {
    "src": "openai",
    "cat": "policy",
    "tag": "Policy",
    "date": "2026-12-05T00:00:00+08:00",
    "outlet": "OpenAI & Anthropic",
    "url": "https://openai.com/index/joint-statement-recent-advances-cryptography/",
    "title": "OpenAI dan Anthropic Umumkan Temuan Kelemahan pada Sebagian Kriptografi Internet",
    "sum": "Peneliti kedua lab menemukan kelemahan di matematika dasar sebagian kriptografi saat menguji model yang belum dirilis. Keduanya menyatakan temuan ini tidak memengaruhi standar post-quantum NIST dan bukan ancaman langsung bagi publik.",
    "hot": true
  },
  {
    "src": "anthropic",
    "cat": "riset",
    "tag": "Riset",
    "date": "2026-12-04T00:00:00+08:00",
    "url": "https://www.anthropic.com/research/measuring-capabilities-pacing-frontier",
    "title": "Anthropic Buka Kurva Loss Prapelatihannya dan Bahas Cara Mengukur Laju Kemajuan AI",
    "sum": "Jared Kaplan menanggapi usulan OpenAI soal loss prapelatihan sebagai pengukur laju AI. Menurutnya loss melewatkan banyak hal tentang kemampuan model, mudah dimanipulasi, dan pembatasannya bisa mendorong lab menambah porsi RL."
  },
  {
    "src": "anthropic",
    "cat": "riset",
    "tag": "Riset",
    "date": "2026-12-03T02:10:00+08:00",
    "outlet": "Anthropic (GitHub)",
    "url": "https://github.com/anthropics/formal-math/tree/main/isp-hilbert-spaces",
    "title": "Anthropic Unggah Paper atas Nama Claude yang Mengklaim Contoh Tandingan Masalah Subruang Invarian",
    "sum": "Paper lima halaman itu disertai bukti Lean 4 di repositori GitHub Anthropic. Menurut MACCUS, per 4 Desember belum ada verifikasi independen yang dipublikasikan, jadi hasilnya masih berstatus klaim."
  }
];

const TIMELINE = [
  {
    "date": "2026-12-16T05:00:00+08:00",
    "title": "Google Rilis Gemini Decision 2",
    "desc": "Model keputusan multimodal yang lebih cepat dengan harga input tetap $0,10 per 1 juta token.",
    "url": "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-decision-2/",
    "outlet": "Google"
  },
  {
    "date": "2026-12-16T02:00:00+08:00",
    "title": "Google Perkenalkan Lyria 4",
    "desc": "Model musik yang dirancang bekerja bersama musisi, kini di Flow Music dan Gemini API.",
    "url": "https://blog.google/innovation-and-ai/models-and-research/google-deepmind/lyria-4/",
    "outlet": "Google"
  },
  {
    "date": "2026-12-15T03:34:00+08:00",
    "outlet": "OpenAI",
    "url": "https://openai.com/index/meet-skydive/",
    "title": "OpenAI Luncurkan Skydive",
    "desc": "Antarmuka yang menjalankan komputer lewat suara atau teks, tersedia di aplikasi ChatGPT untuk macOS."
  },
  {
    "date": "2026-12-15T02:11:24+08:00",
    "title": "CMA Wajibkan Meta Buka WhatsApp untuk Agen AI Pesaing",
    "desc": "Langkah sementara selama penyelidikan dugaan penyalahgunaan posisi dominan.",
    "url": "https://www.gov.uk/government/news/cma-orders-meta-to-allow-rival-ai-agents-access-to-whatsapp",
    "outlet": "CMA (GOV.UK)"
  },
  {
    "date": "2026-12-15T01:00:00+08:00",
    "outlet": "Google",
    "url": "https://blog.google/innovation-and-ai/products/gemini-app/new-gemini-agent/",
    "title": "Google Perkenalkan Gemini Agent",
    "desc": "Asisten proaktif dalam satu percakapan berkelanjutan, mulai di AS, Kanada, Australia, dan Korea Selatan."
  },
  {
    "date": "2026-12-15T00:00:00+08:00",
    "outlet": "Anthropic",
    "url": "https://www.anthropic.com/institute/scaling-agents",
    "title": "Anthropic Uji Cara Tim Agen Claude Mempercepat Riset",
    "desc": "Anthropic ukur pengaruh ukuran tim agen terhadap kecepatan riset."
  },
  {
    "date": "2026-12-15T00:00:00+08:00",
    "outlet": "Meta",
    "url": "https://about.fb.com/ko/news/2026/12/muse-partners-with-kakao-pay/",
    "title": "Meta Siapkan Integrasi KakaoPay untuk Agen AI Muse di Korea Selatan",
    "desc": "Meta siapkan pembayaran KakaoPay di Muse Korea Selatan."
  }
];
