/* ============================================================
   Neural Pulse — DATA BERITA  (satu-satunya file yang diedit harian)
   ============================================================
   Semua konten berita di halaman dibaca dari file ini:
   hero, ticker, Sorotan Utama, Berita AI Terbaru, Dari Laboratorium
   Mana?, Kronologi, statistik, dan teks "Diperbarui" di footer.
   index.html dan app.js TIDAK perlu disentuh untuk update harian.
   Panduan lengkap: DATA-UPDATE.md

   ATURAN UMUM
   - Semua teks ditulis polos (plain text). Jangan pakai tag HTML dan
     jangan tulis &amp; — tulis saja "&". app.js yang meng-escape.
     Satu-satunya markup: di TICKER.text, **tebal** dan ^^hijau^^.
   - Tanggal WAJIB ISO lengkap dengan jam dan zona waktu, contoh
     '2026-12-14T06:00:00+08:00'. Pakai jam terbit sebenarnya dari
     sumber resmi (WITA = +08:00). Jangan ditebak: kalau jam tidak
     diketahui, pakai 00:00:00 di hari terbit. Tanggal polos
     'YYYY-MM-DD' masih tampil di halaman tetapi ditolak
     scripts/validate-data.js. Tanggal di masa depan (>1 jam) juga ditolak.
   - JANGAN menulis "x hari lalu" / "kemarin". Label waktu dihitung
     browser dari date. Format tanggal Indonesia juga dibuat app.js.
   - url = tautan ke artikel resmi (hanya https:// yang dipakai; http:// dibuang). Jika kosong, kartu
     berita memakai SOURCES[src].url (halaman berita lab).
   - Sumber hanya kanal resmi lab. Jangan menulis fakta yang tidak ada
     di sumber.
   - Urutan di file TIDAK penting untuk NEWS, TICKER, TIMELINE
     (diurutkan tanggal terbaru dulu oleh app.js). Untuk HERO dan
     FEATURED, urutan = pilihan redaksi.

   SEBELUM PUSH: jalankan  node scripts/validate-data.js
   Harus keluar tanpa ERROR (exit code 0). Lihat DATA-UPDATE.md.

   LAST_UPDATED  (string ISO + zona, wajib diubah tiap update)
     '2026-12-14T09:00:00+08:00' -> footer: "Diperbarui 14 Des 2026, 09.00 WITA"

   SOURCES  (objek, kunci = id lab)
     name   nama tampilan            dot   warna hex lab (#rgb atau #rrggbb)
     url    halaman berita resmi lab  count jumlah artikel dipantau (angka)
     Kunci yang dipakai: openai, anthropic, deepmind, deepseek, moonshot,
     meta, xai, mistral, nvidia. Lab baru: tambahkan satu baris di sini.

   HERO_STATS  (tepat 3 item): { num, label }

   HERO  (tepat 2 kartu "sorotan" di hero, urutan = urutan tampil)
     label  teks kecil di atas. Pakai label netral yang tidak terikat
            waktu (mis. 'Sorotan Utama', 'Riset Terbesar'); jangan
            'Hari Ini' karena kartu tidak otomatis diganti tiap hari.
     title, desc, date (wajib), url (opsional)
     Tampil sebagai "12 Desember 2026 · 2 hari lalu".

   TICKER  (maks 12 item, ~10 ideal)
     src, date, text (satu kalimat pendek; boleh **tebal**, ^^angka naik^^)

   FEATURED  (tepat 3 item: [0] = headline besar, [1] dan [2] = kartu samping)
     src, title, sum, date, read (menit baca, angka), url (opsional)
     tag (opsional, hanya headline, default 'Headline')

   NEWS  (simpan 18-24 terbaru; maks 24 tampil; hapus yang paling lama)
     src   salah satu kunci SOURCES
     cat   model | riset | produk | policy
     tag   label kecil di pill (opsional; default sesuai cat).
           Contoh: Baru, Model, Riset, Sains, Produk, Policy, Infrastruktur
     title, sum (1-2 kalimat), date (wajib), url (opsional)
     hot   true = pill berwarna menyala (pakai untuk berita besar saja)

   TIMELINE  (simpan 7 terbaru; maks 7 tampil)
     date, title, desc (1 kalimat), url (opsional)

   SOURCE_LATEST  (objek, kunci = id lab; satu baris berita terakhir lab)
   ============================================================ */

const LAST_UPDATED = '2026-12-14T09:00:00+08:00';

const SOURCES = {
  openai:    { name: 'OpenAI',          dot: '#10a37f', url: 'https://openai.com/news/',        count: 142 },
  anthropic: { name: 'Anthropic',       dot: '#d97757', url: 'https://www.anthropic.com/news',   count: 98 },
  deepmind:  { name: 'Google DeepMind', dot: '#4285f4', url: 'https://deepmind.google/discover/blog/', count: 131 },
  deepseek:  { name: 'DeepSeek',        dot: '#4d6bfe', url: 'https://www.deepseek.com/',        count: 76 },
  moonshot:  { name: 'Moonshot AI',     dot: '#6d5efc', url: 'https://www.moonshot.cn/',         count: 54 },
  meta:      { name: 'Meta AI',         dot: '#5b8def', url: 'https://ai.meta.com/blog/',       count: 63 },
  xai:       { name: 'xAI',             dot: '#8e8e93', url: 'https://x.ai/news',               count: 41 },
  mistral:   { name: 'Mistral AI',      dot: '#fa5209', url: 'https://mistral.ai/news/',        count: 37 },
  nvidia:    { name: 'NVIDIA AI',       dot: '#76b900', url: 'https://nvidianews.nvidia.com/news', count: 88 }
};

const HERO_STATS = [
  { num: '8+',   label: 'Laboratorium AI' },
  { num: '24/7', label: 'Monitoring' },
  { num: '100%', label: 'Sumber Resmi' }
];

const HERO = [
  {
    label: 'Sorotan Utama',
    title: 'OpenAI Luncurkan GPT-6.3 Astra',
    desc: 'Model flagship baru dengan pemahaman audio dan video secara native.',
    date: '2026-12-12T00:00:00+08:00'
  },
  {
    label: 'Riset Terbesar',
    title: 'Claude Buktikan Konjektur Matematika',
    desc: 'Anthropic mempublikasikan paper Lean 4 formal yang ditinjau matematikawan.',
    date: '2026-12-03T00:00:00+08:00'
  }
];

const TICKER = [
  { src: 'openai',    date: '2026-12-12T00:00:00+08:00', text: '**GPT-6.3 Astra** resmi diluncurkan dengan pemahaman audio & video native' },
  { src: 'anthropic', date: '2026-12-05T00:00:00+08:00', text: 'OpenAI & **Anthropic** terbitkan statement bersama soal keamanan kriptografi' },
  { src: 'deepmind',  date: '2026-12-07T00:00:00+08:00', text: 'Gemini 4 Live & **Live Translate** kini tersedia untuk publik' },
  { src: 'deepseek',  date: '2026-12-02T00:00:00+08:00', text: '**DeepInfer** open source untuk chip Huawei Ascend, lisensi Apache 2.0' },
  { src: 'anthropic', date: '2026-11-09T00:00:00+08:00', text: 'Claude Fable 5.2 ^^+30%^^ kecepatan output, 1.000+ sub-agent' },
  { src: 'anthropic', date: '2026-12-04T00:00:00+08:00', text: 'Anthropic membuka **kurva loss** prapelatihan Claude ke publik' },
  { src: 'moonshot',  date: '2026-10-24T00:00:00+08:00', text: 'Kimi K3.1 Pro punya konteks ^^1 juta token^^' },
  { src: 'deepmind',  date: '2026-12-11T00:00:00+08:00', text: 'AlphaFold Kinome memetakan **sirkuit internal sel**' },
  { src: 'deepmind',  date: '2026-12-08T00:00:00+08:00', text: 'Nano Banana 3 hadirkan kontrol kreatif presisi untuk edit gambar' },
  { src: 'deepseek',  date: '2026-12-03T00:00:00+08:00', text: 'DeepSeek terbitkan **kebijakan risiko sistemik** bertingkat L1-L3' },
  { src: 'nvidia',    date: '2026-12-09T00:00:00+08:00', text: 'GPU center AI infra hadapi tekanan utang, Musk: "krisis sudah datang"' }
];

const FEATURED = [
  {
    src: 'openai', tag: 'Headline', date: '2026-12-12T00:00:00+08:00', read: 4,
    title: 'OpenAI Luncurkan GPT-6.3 Astra, Beralih ke Pemahaman Audio & Video Native',
    sum: 'Flagship baru OpenAI membawa kemampuan multimodal secara native — memahami suara dan video langsung, bukan lewat pipeline bertingkat. Rilis hanya berselang sebulan dari GPT-6.2 Astra, menandakan iterasi yang sangat agresif.'
  },
  {
    src: 'anthropic', date: '2026-12-05T00:00:00+08:00', read: 3,
    title: 'OpenAI & Anthropic Terbitkan Statement Bersama soal Kriptografi',
    sum: 'Kedua perusahaan mengonfirmasi model yang belum dipublikasikan menemukan kelemahan matematis pada sebagian teknik enkripsi internet. Resmi dinyatakan tidak menjadi ancaman langsung dan tidak memengaruhi standar post-quantum NIST.'
  },
  {
    src: 'deepmind', date: '2026-12-10T00:00:00+08:00', read: 2,
    title: 'Gemini Transcribe 1 Dukung Audio hingga 8 Jam',
    sum: 'Dua model suara baru: Transcribe 1 untuk batch hingga 8 jam dengan 1.000 kosakata kustom, dan Live 1 untuk streaming dengan tingkat kesalahan kata 2,58% di 88 bahasa.'
  }
];

const NEWS = [
  {
    src: 'openai', cat: 'model', tag: 'Baru', date: '2026-12-12T00:00:00+08:00',
    title: 'OpenAI Luncurkan GPT-6.3 Astra, Beralih ke Pemahaman Audio & Video Native',
    sum: 'Flagship baru ini memahami suara dan video secara langsung, bukan lewat pipeline bertingkat. Rilis hanya berselang sebulan dari GPT-6.2 Astra.',
    hot: true
  },
  {
    src: 'anthropic', cat: 'policy', tag: 'Policy', date: '2026-12-05T00:00:00+08:00',
    title: 'OpenAI & Anthropic Terbitkan Statement Bersama soal Kelemahan Kriptografi',
    sum: 'Model yang belum dipublikasikan menemukan kelemahan matematis pada sebagian teknik enkripsi internet. Resmi dinyatakan bukan ancaman langsung dan tidak memengaruhi standar post-quantum NIST.',
    hot: true
  },
  {
    src: 'deepmind', cat: 'model', tag: 'Baru', date: '2026-12-10T00:00:00+08:00',
    title: 'Gemini Transcribe 1 Rilis dengan Dukungan Audio hingga 8 Jam',
    sum: 'Dua model suara: Transcribe 1 untuk batch panjang dengan 1.000 kosakata kustom, dan Live 1 untuk streaming dengan tingkat kesalahan kata 2,58% di 88 bahasa.',
    hot: true
  },
  {
    src: 'deepseek', cat: 'produk', tag: 'Produk', date: '2026-12-02T00:00:00+08:00',
    title: 'DeepSeek Rilis DeepInfer, Mesin Inferensi Open Source untuk Chip Huawei Ascend',
    sum: 'DeepInfer dibangun di atas vLLM dengan rujukan SGLang dan TensorRT-LLM. DeepSeek melaporkan latensi token pertama 277 ms pada input rata-rata 98,44K token.',
    hot: true
  },
  {
    src: 'anthropic', cat: 'riset', tag: 'Riset', date: '2026-12-04T00:00:00+08:00',
    title: 'Anthropic Membuka Kurva Loss Prapelatihan Claude ke Publik',
    sum: 'Kaplan merespons perdebatan tentang pre-training loss sebagai batas keamanan. Ia Simone.edu bahwa reinforcement learning besar bisa meningkatkan kemampuan tanpa mengubah loss prapelatihan.',
    hot: true
  },
  {
    src: 'anthropic', cat: 'riset', tag: 'Riset', date: '2026-12-03T00:00:00+08:00',
    title: 'Claude Buktikan Sebuah Masalah Matematika dengan Bukti Formal Lean 4',
    sum: 'Anthropic mempublikasikan paper yang diklaim Claude hasilkan secara mandiri pada 14 November 2026, lengkap dengan bukti formal Lean 4 yang sudah ditinjau tim riset.',
    hot: true
  },
  {
    src: 'deepseek', cat: 'policy', tag: 'Policy', date: '2026-12-03T00:00:00+08:00',
    title: 'DeepSeek Terbitkan Kebijakan Risiko Sistemik AI 12 Halaman',
    sum: 'Sistem tier L1, L2, L3 menentukan model mana yang boleh bobotnya dibuka. Model yang mencapai level frontier di satu bidang risiko akan tertahan di balik API.',
    hot: true
  },
  {
    src: 'moonshot', cat: 'model', tag: 'Model', date: '2026-10-24T00:00:00+08:00',
    title: 'Kimi K3.1 Pro Rilis dengan 3 Triliun Parameter dan Konteks 1 Juta Token',
    sum: 'Dirancang untuk beban kerja panjang: pemrograman jarak jauh, pembuatan konten 3D, riset keuangan, dan tugas agentik kompleks. Mendukung agent swarm paralel.'
  },
  {
    src: 'deepmind', cat: 'riset', tag: 'Sains', date: '2026-12-11T00:00:00+08:00',
    title: 'AlphaFold Kinome Memetakan Wiring Internal Sel',
    sum: 'DeepMind memetakan jaringan interaksi protein di dalam sel, langkah penting untuk memahami mekanismenya dan mempercepat riset kanker.'
  },
  {
    src: 'deepmind', cat: 'produk', tag: 'Produk', date: '2026-12-08T00:00:00+08:00',
    title: 'Nano Banana 3 Bawa Kontrol Kreatif Presisi untuk Edit Gambar',
    sum: 'Pembaruan model generasi gambar dari Google DeepMind yang memberi kendali edit jauh lebih halus dan spesifik bagi pengguna.'
  },
  {
    src: 'deepmind', cat: 'produk', tag: 'Produk', date: '2026-12-07T00:00:00+08:00',
    title: 'Gemini 4 Live & Gemini 4 Live Translate Resmi Diluncurkan',
    sum: 'Model Gemini 4 Live untuk interaksi suara real-time, ditambah varian Translate untuk percakapan lintas bahasa secara langsung.'
  },
  {
    src: 'deepmind', cat: 'riset', tag: 'Riset', date: '2026-12-06T00:00:00+08:00',
    title: 'DeepMind Bantu Ringankan Kemacetan Jaringan Listrik Nasional',
    sum: 'Riset CANOS-PST dan CANOS-Switch untuk memprediksi dan mengelola kepadatan grid, membuka jalan bagi AI yang mengelola energi secara lebih baik.'
  },
  {
    src: 'anthropic', cat: 'model', tag: 'Model', date: '2026-11-09T00:00:00+08:00',
    title: 'Anthropic Luncurkan Claude Fable 5.2 dan Mythos 5.2',
    sum: 'Output 30% lebih cepat dari generasi sebelumnya dengan fast mode hingga 2,5x. Fable 5.2 membangun sistem operasi dari nol dengan 1.000+ sub-agent selama 8 hari.'
  },
  {
    src: 'deepmind', cat: 'riset', tag: 'Sains', date: '2026-12-05T00:00:00+08:00',
    title: 'CellGemma: Memprediksi Respons Sel untuk Mempercepat Riset Kanker',
    sum: 'Model khusus yang dilatih untuk memperkirakan bagaimana sel merespons berbagai perlakuan, dengan harapan dapat memangkas waktu riset laboratorium.'
  },
  {
    src: 'deepmind', cat: 'produk', tag: 'Produk', date: '2026-12-04T00:00:00+08:00',
    title: 'Google Antigravity untuk Kurasi Data Ilmiah & Verifikasi Sitasi',
    sum: 'Alat baru untuk membersihkan dataset ilmiah dan memverifikasi rujukan, dipakai sendiri oleh tim data dan ilmuwan Google.'
  },
  {
    src: 'nvidia', cat: 'policy', tag: 'Infrastruktur', date: '2026-12-09T00:00:00+08:00',
    title: 'Ekosistem AI Infra Hadapi Tekanan Utang, GPU Center Rampungkan Proyek Miliar Dolar',
    sum: 'Investor menilai pusat data AI menanggung beban pembiayaan yang berat, sementara Musk menyebut "krisis utang sudah datang" untuk perusahaan tanpa arus kas stabil.'
  },
  {
    src: 'deepmind', cat: 'model', tag: 'Model', date: '2026-11-18T00:00:00+08:00',
    title: 'Gemini 4 Neon: Frontier Model Terbaru DeepMind',
    sum: 'Model dengan kemampuan reasoning tinggi yang punya posisi di Artificial Analysis, beradu langsung dengan Claude Fable 5.2 dan GPT-6.3 Astra.'
  },
  {
    src: 'moonshot', cat: 'produk', tag: 'Produk', date: '2026-10-24T00:00:00+08:00',
    title: 'Moonshot AI Luncurkan PerceptionBench untuk Menguji Persepsi Model',
    sum: 'Benchmark komprehensif persepsi yang menguji kemampuan model memahami dunia nyata, menjadi filter untuk menyaring jawaban yang tidak akurat.'
  }
];

const TIMELINE = [
  {
    date: '2026-12-12T00:00:00+08:00',
    title: 'OpenAI Luncurkan GPT-6.3 Astra',
    desc: 'Flagship multimodal native. OpenAI merayakan 11 tahun berdirinya dengan reset kuota sekaligus.'
  },
  {
    date: '2026-12-10T00:00:00+08:00',
    title: 'Google DeepMind Rilis Gemini Transcribe 1 & Live 1',
    desc: 'Transkripsi audio hingga 8 jam, streaming dengan tingkat kesalahan kata 2,58% di 88 bahasa.'
  },
  {
    date: '2026-12-05T00:00:00+08:00',
    title: 'OpenAI & Anthropic Terbitkan Statement Bersama soal Kriptografi',
    desc: 'Model yang belum dipublikasikan menemukan kelemahan matematis pada sebagian teknik enkripsi internet.'
  },
  {
    date: '2026-12-04T00:00:00+08:00',
    title: 'Anthropic Membuka Kurva Loss Prapelatihan Claude',
    desc: 'Kaplan menyorot bahwa pre-training loss saja belum cukup untuk mengendalikan frontier risk.'
  },
  {
    date: '2026-12-03T00:00:00+08:00',
    title: 'DeepSeek Terbitkan Kebijakan Risiko Sistemik AI',
    desc: 'Dokumen 12 halaman dengan sistem tier L1, L2, L3 yang menentukan model mana yang boleh bobotnya dibuka.'
  },
  {
    date: '2026-12-02T00:00:00+08:00',
    title: 'DeepSeek Rilis DeepInfer untuk Chip Huawei Ascend',
    desc: 'Mesin inferensi open source dengan lisensi Apache 2.0, langkah untuk mengurangi ketergantungan pada CUDA.'
  },
  {
    date: '2026-11-09T00:00:00+08:00',
    title: 'Anthropic Luncurkan Claude Fable 5.2 & Mythos 5.2',
    desc: 'Output 30% lebih cepat. Fable 5.2 membangun sistem operasi dari nol dengan 1.000+ sub-agent selama 8 hari.'
  }
];

const SOURCE_LATEST = {
  openai:    'GPT-6.3 Astra — model flagship multimodal native, rilis 11 Desember 2026.',
  anthropic: 'Claude Fable 5.2 & Mythos 5.2 — output 30% lebih cepat, 1.000+ sub-agent.',
  deepmind:  'Gemini Transcribe 1 — transkripsi audio hingga 8 jam di 88 bahasa.',
  deepseek:  'DeepInfer open source — mesin inferensi Apache 2.0 untuk chip Ascend.',
  moonshot:  'Kimi K3.1 Pro — 3 triliun parameter, konteks 1 juta token.',
  meta:      'Llama 4.x — model open-weight andalan untuk riset dan edge.',
  xai:       'Grok 5 — real-time search dan integrasi X secara native.',
  mistral:   'Mistral Large 3 — model frontier asal Eropa dengan APIrase tinggi.',
  nvidia:    'Rubin Ultra — arsitektur GPU generasi berikutnya untuk AI factory.'
};
