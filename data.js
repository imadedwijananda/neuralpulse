/* ============================================================
   Neural Pulse — Data Berita
   Sumber: kanal resmi OpenAI, Anthropic, Google DeepMind,
   DeepSeek, Moonshot AI, Meta, xAI, Mistral, NVIDIA.
   ============================================================ */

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

const TICKER = [
  { src: 'openai',    text: '<b>GPT-6.3 Astra</b> resmi diluncurkan dengan pemahaman audio &amp; video native' },
  { src: 'anthropic', text: 'OpenAI &amp; <b>Anthropic</b> terbitkan statement bersama soal keamanan kriptografi' },
  { src: 'deepmind',  text: 'Gemini 4 Live &amp; <b>Live Translate</b> kini tersedia untuk publik' },
  { src: 'deepseek',  text: '<b>DeepInfer</b> open source untuk chip Huawei Ascend, lisensi Apache 2.0' },
  { src: 'anthropic', text: 'Claude Fable 5.2 <span class="tick-up">+30%</span> kecepatan output, 1.000+ sub-agent' },
  { src: 'anthropic', text: 'Anthropic membuka <b>kurva loss</b> prapelatihan Claude ke publik' },
  { src: 'moonshot',  text: 'Kimi K3.1 Pro punya konteks <span class="tick-up">1 juta token</span>' },
  { src: 'deepmind',  text: 'AlphaFold Kinome memetakan <b>sirkuit internal sel</b>' },
  { src: 'deepmind',  text: 'Nano Banana 3 hadirkan kontrol kreatif presisi untuk edit gambar' },
  { src: 'deepseek',  text: 'DeepSeek terbitkan <b>kebijakan risiko sistemik</b> bertingkat L1-L3' },
  { src: 'nvidia',    text: 'GPU center AI infra hadapi tekanan utang, Musk: "krisis sudah datang"' }
];

const NEWS = [
  {
    src: 'openai', cat: 'model', tag: 'Baru', time: '14 jam lalu', date: '2026-12-12',
    title: 'OpenAI Luncurkan GPT-6.3 Astra, Beralih ke Pemahaman Audio &amp; Video Native',
    sum: 'Flagship baru ini memahami suara dan video secara langsung, bukan lewat pipeline bertingkat. Rilis hanya berselang sebulan dari GPT-6.2 Astra.',
    hot: true
  },
  {
    src: 'anthropic', cat: 'policy', tag: 'Policy', time: '9 hari lalu', date: '2026-12-05',
    title: 'OpenAI &amp; Anthropic Terbitkan Statement Bersama soal Kelemahan Kriptografi',
    sum: 'Model yang belum dipublikasikan menemukan kelemahan matematis pada sebagian teknik enkripsi internet. Resmi dinyatakan bukan ancaman langsung dan tidak memengaruhi standar post-quantum NIST.',
    hot: true
  },
  {
    src: 'deepmind', cat: 'model', tag: 'Baru', time: '4 hari lalu', date: '2026-12-10',
    title: 'Gemini Transcribe 1 Rilis dengan Dukungan Audio hingga 8 Jam',
    sum: 'Dua model suara: Transcribe 1 untuk batch panjang dengan 1.000 kosakata kustom, dan Live 1 untuk streaming dengan tingkat kesalahan kata 2,58% di 88 bahasa.',
    hot: true
  },
  {
    src: 'deepseek', cat: 'produk', tag: 'Produk', time: '12 hari lalu', date: '2026-12-02',
    title: 'DeepSeek Rilis DeepInfer, Mesin Inferensi Open Source untuk Chip Huawei Ascend',
    sum: 'DeepInfer dibangun di atas vLLM dengan rujukan SGLang dan TensorRT-LLM. DeepSeek melaporkan latensi token pertama 277 ms pada input rata-rata 98,44K token.',
    hot: true
  },
  {
    src: 'anthropic', cat: 'riset', tag: 'Riset', time: '11 hari lalu', date: '2026-12-04',
    title: 'Anthropic Membuka Kurva Loss Prapelatihan Claude ke Publik',
    sum: 'Kaplan merespons perdebatan tentang pre-training loss sebagai batas keamanan. Ia Simone.edu bahwa reinforcement learning besar bisa meningkatkan kemampuan tanpa mengubah loss prapelatihan.',
    hot: true
  },
  {
    src: 'anthropic', cat: 'riset', tag: 'Riset', time: '11 hari lalu', date: '2026-12-03',
    title: 'Claude Buktikan Sebuah Masalah Matematika dengan Bukti Formal Lean 4',
    sum: 'Anthropic mempublikasikan paper yang diklaim Claude hasilkan secara mandiri pada 14 November 2026, lengkap dengan bukti formal Lean 4 yang sudah ditinjau tim riset.',
    hot: true
  },
  {
    src: 'deepseek', cat: 'policy', tag: 'Policy', time: '11 hari lalu', date: '2026-12-03',
    title: 'DeepSeek Terbitkan Kebijakan Risiko Sistemik AI 12 Halaman',
    sum: 'Sistem tier L1, L2, L3 menentukan model mana yang boleh bobotnya dibuka. Model yang mencapai level frontier di satu bidang risiko akan tertahan di balik API.',
    hot: true
  },
  {
    src: 'moonshot', cat: 'model', tag: 'Model', time: '2 bulan lalu', date: '2026-10-24',
    title: 'Kimi K3.1 Pro Rilis dengan 3 Triliun Parameter dan Konteks 1 Juta Token',
    sum: 'Dirancang untuk beban kerja panjang: pemrograman jarak jauh, pembuatan konten 3D, riset keuangan, dan tugas agentik kompleks. Mendukung agent swarm paralel.',
    hot: false
  },
  {
    src: 'deepmind', cat: 'riset', tag: 'Sains', time: '3 hari lalu', date: '2026-12-11',
    title: 'AlphaFold Kinome Memetakan Wiring Internal Sel',
    sum: 'DeepMind memetakan jaringan interaksi protein di dalam sel, langkah penting untuk memahami mekanismenya dan mempercepat riset kanker.',
    hot: false
  },
  {
    src: 'deepmind', cat: 'produk', tag: 'Produk', time: '6 hari lalu', date: '2026-12-08',
    title: 'Nano Banana 3 Bawa Kontrol Kreatif Presisi untuk Edit Gambar',
    sum: 'Pembaruan model generasi gambar dari Google DeepMind yang memberi kendali edit jauh lebih halus dan spesifik bagi pengguna.',
    hot: false
  },
  {
    src: 'deepmind', cat: 'produk', tag: 'Produk', time: '7 hari lalu', date: '2026-12-07',
    title: 'Gemini 4 Live &amp; Gemini 4 Live Translate Resmi Diluncurkan',
    sum: 'Model Gemini 4 Live untuk interaksi suara real-time, ditambah varian Translate untuk percakapan lintas bahasa secara langsung.',
    hot: false
  },
  {
    src: 'deepmind', cat: 'riset', tag: 'Riset', time: '8 hari lalu', date: '2026-12-06',
    title: 'DeepMind Bantu Ringankan Kemacetan Jaringan Listrik Nasional',
    sum: 'Riset CANOS-PST dan CANOS-Switch untuk memprediksi dan mengelola kepadatan grid, membuka jalan bagi AI yang mengelola energi secara lebih baik.',
    hot: false
  },
  {
    src: 'anthropic', cat: 'model', tag: 'Model', time: '1 bulan lalu', date: '2026-11-09',
    title: 'Anthropic Luncurkan Claude Fable 5.2 dan Mythos 5.2',
    sum: 'Output 30% lebih cepat dari generasi sebelumnya dengan fast mode hingga 2,5x. Fable 5.2 membangun sistem operasi dari nol dengan 1.000+ sub-agent selama 8 hari.',
    hot: false
  },
  {
    src: 'deepmind', cat: 'riset', tag: 'Sains', time: '9 hari lalu', date: '2026-12-05',
    title: 'CellGemma: Memprediksi Respons Sel untuk Mempercepat Riset Kanker',
    sum: 'Model khusus yang dilatih untuk memperkirakan bagaimana sel merespons berbagai perlakuan, dengan harapan dapat memangkas waktu riset laboratorium.'
  },
  {
    src: 'deepmind', cat: 'produk', tag: 'Produk', time: '10 hari lalu', date: '2026-12-04',
    title: 'Google Antigravity untuk Kurasi Data Ilmiah &amp; Verifikasi Sitasi',
    sum: 'Alat baru untuk membersihkan dataset ilmiah dan memverifikasi rujukan, dipakai sendiri oleh tim data dan ilmuwan Google.'
  },
  {
    src: 'nvidia', cat: 'policy', tag: 'Infrastruktur', time: '5 hari lalu', date: '2026-12-09',
    title: 'Ekosistem AI Infra Hadapi Tekanan Utang, GPU Center Rampungkan Proyek Miliar Dolar',
    sum: 'Investor menilai pusat data AI menanggung beban pembiayaan yang berat, sementara Musk menyebut "krisis utang sudah datang" untuk perusahaan tanpa arus kas stabil.'
  },
  {
    src: 'deepmind', cat: 'model', tag: 'Model', time: '1 bulan lalu', date: '2026-11-18',
    title: 'Gemini 4 Neon: Frontier Model Terbaru DeepMind',
    sum: 'Model dengan kemampuan reasoning tinggi yang punya posisi di Artificial Analysis, beradu langsung dengan Claude Fable 5.2 dan GPT-6.3 Astra.'
  },
  {
    src: 'moonshot', cat: 'produk', tag: 'Produk', time: '2 bulan lalu', date: '2026-10-24',
    title: 'Moonshot AI Luncurkan PerceptionBench untuk Menguji Persepsi Model',
    sum: 'Benchmark komprehensif persepsi yang menguji kemampuan model memahami dunia nyata, menjadi filter untuk menyaring jawaban yang tidak akurat.',
    hot: false
  }
];

const SOURCE_LATEST = {
  openai:    'GPT-6.3 Astra — model flagship multimodal native, rilis 11 Desember 2026.',
  anthropic: 'Claude Fable 5.2 &amp; Mythos 5.2 — output 30% lebih cepat, 1.000+ sub-agent.',
  deepmind:  'Gemini Transcribe 1 — transkripsi audio hingga 8 jam di 88 bahasa.',
  deepseek:  'DeepInfer open source — mesin inferensi Apache 2.0 untuk chip Ascend.',
  moonshot:  'Kimi K3.1 Pro — 3 triliun parameter, konteks 1 juta token.',
  meta:      'Llama 4.x — model open-weight andalan untuk riset dan edge.',
  xai:       'Grok 5 — real-time search dan integrasi X secara native.',
  mistral:   'Mistral Large 3 — model frontier asal Eropa dengan APIrase tinggi.',
  nvidia:    'Rubin Ultra — arsitektur GPU generasi berikutnya untuk AI factory.'
};
