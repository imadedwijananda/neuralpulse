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

const LAST_UPDATED = '2026-12-21T06:36:28+08:00';

const SOURCES = {
  "openai": {
    "name": "OpenAI",
    "dot": "#10a37f",
    "url": "https://openai.com/news/"
  },
  "anthropic": {
    "name": "Anthropic",
    "dot": "#d97757",
    "url": "https://www.anthropic.com/news"
  },
  "deepmind": {
    "name": "Google DeepMind",
    "dot": "#4285f4",
    "url": "https://deepmind.google/blog/"
  },
  "deepseek": {
    "name": "DeepSeek",
    "dot": "#4d6bfe",
    "url": "https://api-docs.deepseek.com/updates/"
  },
  "moonshot": {
    "name": "Moonshot AI",
    "dot": "#6d5efc",
    "url": "https://www.kimi.ai/blog"
  },
  "meta": {
    "name": "Meta AI",
    "dot": "#5b8def",
    "url": "https://research.meta.ai/blog"
  },
  "xai": {
    "name": "xAI",
    "dot": "#8e8e93",
    "url": "https://grok.com/news"
  },
  "mistral": {
    "name": "Mistral AI",
    "dot": "#fa5209",
    "url": "https://mistral.ai/news/"
  },
  "nvidia": {
    "name": "NVIDIA AI",
    "dot": "#76b900",
    "url": "https://nvidianews.nvidia.com/news"
  }
};

const HERO_STATS = [
  {
    "num": "9",
    "label": "Lab AI yang dipantau"
  },
  {
    "num": "Harian",
    "label": "Diperbarui tiap pagi"
  },
  {
    "num": "100%",
    "label": "Berita menaut ke sumber asli"
  }
];

const TICKER = [
  {
    "src": "openai",
    "date": "2026-12-20T09:19:35+08:00",
    "url": "https://github.com/openai/math/blob/main/history.md",
    "text": "OpenAI merilis manuskrip yang **mengklaim bukti** kasus rank konjektur Birch dan Swinnerton-Dyer"
  },
  {
    "src": "deepmind",
    "date": "2026-12-19T13:34:03+08:00",
    "url": "https://cloud.google.com/blog/products/databases/cut-ai-coding-agent-token-costs-with-code-graphs-on-spanner",
    "text": "Google Cloud kenalkan **SpannerCG**, diklaim memangkas token agen coding hingga ^^50%^^"
  },
  {
    "src": "meta",
    "date": "2026-12-19T05:05:38+08:00",
    "url": "https://research.meta.ai/blog/muse-glimmer-1-5",
    "text": "Meta rilis **Muse Glimmer 1.5**, model terbuka 30 miliar parameter untuk perangkat lokal"
  },
  {
    "src": "meta",
    "date": "2026-12-19T04:00:47+08:00",
    "url": "https://about.fb.com/news/2026/12/meta-2026-highlights-ai-glasses-data-centers-muse-youth-well-being/",
    "text": "Meta rangkum sorotan 2026, termasuk **Muse** dan kacamata AI"
  },
  {
    "src": "deepmind",
    "date": "2026-12-19T00:00:00+08:00",
    "url": "https://blog.google/innovation-and-ai/technology/ai/2026-google-year-in-review/",
    "text": "Google terbitkan tinjauan riset AI 2026 untuk era agen"
  },
  {
    "src": "anthropic",
    "date": "2026-12-18T17:59:28+08:00",
    "url": "https://www.anthropic.com/news/expanding-safeguards-ai-research",
    "text": "Anthropic perluas pembatasan Claude untuk riset **pretraining** model bahasa"
  },
  {
    "src": "nvidia",
    "date": "2026-12-18T16:00:00+08:00",
    "url": "https://research.nvidia.com/labs/nemotron/nemotron-cascade-3/",
    "text": "NVIDIA perkenalkan **Nemotron-Labs Cascade-3** untuk coding agentik"
  },
  {
    "src": "deepseek",
    "date": "2026-12-18T15:26:55+08:00",
    "url": "https://github.com/deepseek-ai/3FS/tree/vnext",
    "text": "DeepSeek buka cabang **vnext** 3FS dengan erasure coding dan klien KV cache"
  },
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
  }
];

const FEATURED = [
  {
    "src": "openai",
    "title": "OpenAI merilis manuskrip yang mengklaim bukti kasus rank konjektur Birch dan Swinnerton-Dyer",
    "sum": "OpenAI menambahkan empat manuskrip matematika bertanggal 19 Desember 2026. Menurut catatan repositorinya, manuskrip itu memberi bukti konjektur rank untuk setiap kurva eliptik atas bilangan rasional. Hasil rank itu tidak menentukan koefisien utama secara umum.",
    "date": "2026-12-20T09:19:35+08:00",
    "url": "https://github.com/openai/math/blob/main/history.md",
    "outlet": "GitHub",
    "tag": "Headline"
  },
  {
    "src": "anthropic",
    "title": "Anthropic perluas pembatasan Claude untuk riset pretraining model bahasa",
    "sum": "Mulai model Opus berikutnya, Anthropic akan memblokir riset pretraining model bahasa besar. Anthropic juga mengubah pelatihan model publik agar kemampuan riset dan pengembangan LLM tidak maju jauh melampaui Claude Opus 5.5 di bidang itu.",
    "date": "2026-12-18T17:59:28+08:00",
    "url": "https://www.anthropic.com/news/expanding-safeguards-ai-research"
  },
  {
    "src": "meta",
    "title": "Meta rilis Muse Glimmer 1.5, model terbuka 30 miliar parameter untuk dijalankan secara lokal",
    "sum": "Model ini ditujukan untuk tugas agen dan coding di Mac atau PC dengan satu GPU konsumen. Meta menyebutnya lompatan besar pada kemampuan agen dan coding dibanding Muse Glimmer 1.0, dengan penalaran yang memakai lebih sedikit panggilan alat.",
    "date": "2026-12-19T05:05:38+08:00",
    "url": "https://research.meta.ai/blog/muse-glimmer-1-5"
  }
];

const NEWS = [
  {
    "src": "openai",
    "cat": "riset",
    "tag": "Riset",
    "hot": true,
    "date": "2026-12-20T09:19:35+08:00",
    "title": "OpenAI merilis manuskrip yang mengklaim bukti kasus rank konjektur Birch dan Swinnerton-Dyer",
    "sum": "Repositori matematika OpenAI mencatat empat manuskrip bertanggal 19 Desember 2026. Catatan itu menyatakan manuskrip tersebut memberi bukti konjektur rank untuk setiap kurva eliptik atas bilangan rasional, serta hasil terkait hipotesis Riemann untuk kurva itu dan keterhinggaan grup Tate-Shafarevich.",
    "url": "https://github.com/openai/math/blob/main/history.md",
    "outlet": "GitHub"
  },
  {
    "src": "deepmind",
    "cat": "produk",
    "tag": "Produk",
    "date": "2026-12-19T13:34:03+08:00",
    "title": "Google Cloud perkenalkan SpannerCG untuk menekan pemakaian token agen coding",
    "sum": "SpannerCG adalah pengindeks graf kode open-source dan alat MCP. Google mengatakan, berdasarkan benchmark pada repositori besar dengan banyak berkas, agen coding yang memakainya dapat memakai hingga 50% lebih sedikit token dan melakukan hingga 65% lebih sedikit panggilan alat.",
    "url": "https://cloud.google.com/blog/products/databases/cut-ai-coding-agent-token-costs-with-code-graphs-on-spanner",
    "outlet": "Google Cloud"
  },
  {
    "src": "meta",
    "cat": "model",
    "tag": "Model",
    "hot": true,
    "date": "2026-12-19T05:05:38+08:00",
    "title": "Meta rilis Muse Glimmer 1.5, model terbuka 30 miliar parameter untuk dijalankan secara lokal",
    "sum": "Muse Glimmer 1.5 adalah model bahasa multimodal padat berukuran 30 miliar parameter yang dirancang untuk tugas agen dan coding di Mac atau PC dengan satu GPU konsumen. Meta menyediakannya di dev.meta.ai dan Hugging Face, termasuk varian terkuantisasi.",
    "url": "https://research.meta.ai/blog/muse-glimmer-1-5"
  },
  {
    "src": "meta",
    "cat": "produk",
    "tag": "Produk",
    "date": "2026-12-19T04:00:47+08:00",
    "title": "Meta rangkum sorotan 2026, termasuk Muse dan kacamata AI",
    "sum": "Meta menyebut pada 2026 mereka meluncurkan Muse, yang mereka sebut agen AI pribadi pertama di dunia, memperkenalkan kacamata AI dan kemampuan baru, serta terus mengembangkan infrastruktur AI.",
    "url": "https://about.fb.com/news/2026/12/meta-2026-highlights-ai-glasses-data-centers-muse-youth-well-being/"
  },
  {
    "src": "deepmind",
    "cat": "riset",
    "tag": "Riset",
    "date": "2026-12-19T00:00:00+08:00",
    "title": "Google terbitkan tinjauan riset AI 2026 untuk era agen",
    "sum": "Google merangkum tonggak riset di model Gemini, perangkat keras khusus, dan alat ilmiah. Mereka menulis kemajuan itu membantu peneliti mempercepat penemuan medis, memperbaiki peringatan bencana, dan menghadirkan alat yang lebih aman dalam alur kerja sehari-hari.",
    "url": "https://blog.google/innovation-and-ai/technology/ai/2026-google-year-in-review/",
    "outlet": "Google"
  },
  {
    "src": "anthropic",
    "cat": "policy",
    "tag": "Policy",
    "hot": true,
    "date": "2026-12-18T17:59:28+08:00",
    "title": "Anthropic perluas pembatasan Claude untuk riset pretraining model bahasa",
    "sum": "Mulai model Opus berikutnya, Anthropic akan memblokir riset pretraining, tahap awal pembuatan model bahasa besar. Jika pemblokiran diterapkan, pengguna dapat melanjutkan pekerjaan yang diblokir pada model Claude yang lebih lama.",
    "url": "https://www.anthropic.com/news/expanding-safeguards-ai-research"
  },
  {
    "src": "nvidia",
    "cat": "model",
    "tag": "Model",
    "date": "2026-12-18T16:00:00+08:00",
    "title": "NVIDIA perkenalkan Nemotron-Labs Cascade-3 untuk coding agentik",
    "sum": "Cascade-3 adalah model Mixture-of-Experts terbuka berukuran 30 miliar parameter dengan 3 miliar parameter aktif. NVIDIA membangun hampir 1 juta lingkungan dan tugas di rekayasa perangkat lunak, penggunaan terminal, coding front-end, keamanan siber, dan kreasi 3D.",
    "url": "https://research.nvidia.com/labs/nemotron/nemotron-cascade-3/"
  },
  {
    "src": "deepseek",
    "cat": "produk",
    "tag": "Infrastruktur",
    "date": "2026-12-18T15:26:55+08:00",
    "title": "DeepSeek buka cabang vnext 3FS dengan erasure coding dan klien KV cache",
    "sum": "Dibanding cabang main, cabang vnext menambahkan dukungan erasure coding dan klien KVCache khusus. Klien baru mengakses layanan penyimpanan langsung lewat chunk API, bukan menyimpan KVCache sebagai berkas biasa.",
    "url": "https://github.com/deepseek-ai/3FS/tree/vnext",
    "outlet": "GitHub"
  },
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
  }
];

const TIMELINE = [
  {
    "date": "2026-12-20T09:19:35+08:00",
    "title": "OpenAI Rilis Manuskrip Klaim Bukti Birch dan Swinnerton-Dyer",
    "url": "https://github.com/openai/math/blob/main/history.md",
    "outlet": "GitHub",
    "desc": "Empat manuskrip bertanggal 19 Desember 2026 mencakup kasus rank konjektur itu untuk kurva eliptik atas bilangan rasional."
  },
  {
    "date": "2026-12-19T13:34:03+08:00",
    "title": "Google Cloud Perkenalkan SpannerCG",
    "url": "https://cloud.google.com/blog/products/databases/cut-ai-coding-agent-token-costs-with-code-graphs-on-spanner",
    "outlet": "Google Cloud",
    "desc": "Alat graf kode open-source ini ditujukan agar agen coding memakai lebih sedikit token."
  },
  {
    "date": "2026-12-19T05:05:38+08:00",
    "title": "Meta Rilis Muse Glimmer 1.5",
    "url": "https://research.meta.ai/blog/muse-glimmer-1-5",
    "desc": "Model terbuka 30 miliar parameter untuk tugas agen dan coding di perangkat lokal."
  },
  {
    "date": "2026-12-19T04:00:47+08:00",
    "title": "Meta Rangkum Sorotan 2026",
    "url": "https://about.fb.com/news/2026/12/meta-2026-highlights-ai-glasses-data-centers-muse-youth-well-being/",
    "desc": "Ringkasan mencakup peluncuran Muse dan kacamata AI."
  },
  {
    "date": "2026-12-18T17:59:28+08:00",
    "title": "Anthropic Perluas Pembatasan Claude untuk Riset Pretraining",
    "url": "https://www.anthropic.com/news/expanding-safeguards-ai-research",
    "desc": "Mulai model Opus berikutnya, riset pretraining model bahasa besar akan diblokir."
  },
  {
    "date": "2026-12-18T16:00:00+08:00",
    "title": "NVIDIA Perkenalkan Nemotron-Labs Cascade-3",
    "url": "https://research.nvidia.com/labs/nemotron/nemotron-cascade-3/",
    "desc": "Model Mixture-of-Experts terbuka 30 miliar parameter untuk coding agentik."
  },
  {
    "date": "2026-12-18T15:26:55+08:00",
    "title": "DeepSeek Buka Cabang vnext 3FS",
    "url": "https://github.com/deepseek-ai/3FS/tree/vnext",
    "outlet": "GitHub",
    "desc": "Cabang vnext menambah erasure coding dan klien KVCache khusus."
  }
];
