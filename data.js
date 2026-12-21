/* ============================================================
   Neural Pulse — DATA BERITA  (satu-satunya file yang diedit harian)
   ============================================================
   Neural Pulse adalah kurator berita AI. Setiap kartu membuka artikel lokal
   dengan tautan ke sumber asli di akhir artikel.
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

   NEWS  (arsip permanen; maksimal 24 tampil di beranda; jangan hapus entri lama)
     src   salah satu kunci SOURCES (lab yang jadi topik berita)
     cat   model | riset | produk | policy
     tag   label kecil di pill (opsional; default sesuai cat).
           Contoh: Baru, Model, Riset, Sains, Produk, Policy, Infrastruktur
     title, sum (1-2 kalimat), date, url (wajib), outlet (opsional)
     hot   true = pill berwarna menyala (pakai untuk berita besar saja)

   TIMELINE  (simpan 7 terbaru; maks 7 tampil)
     date, title, desc (1 kalimat), url (wajib), outlet (opsional)
   ============================================================ */

const LAST_UPDATED = '2026-12-22T06:33:35+08:00';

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
    "src": "mistral",
    "cat": "model",
    "tag": "Model",
    "date": "2026-12-21T00:00:00+08:00",
    "title": "Mistral Buka Pratinjau Voxtral 3.1: Empat Model untuk Transkripsi dan Suara AI",
    "sum": "Mistral mengumumkan pratinjau publik Voxtral 3.1 pada 21 Desember 2026 melalui API dan AI Studio. Tiga model mengubah ucapan menjadi teks, satu lagi membaca teks menjadi suara. Perbedaan itu menentukan model mana yang masuk akal untuk notulen, subtitle, atau asisten telepon.",
    "url": "https://docs.mistral.ai/resources/release-notes/2026-12-21-voxtral-3-1-audio-family",
    "subheads": [
      "Pilih berdasarkan bahan yang masuk",
      "Kapan transkripsi langsung berguna?",
      "Apa yang dikerjakan model pembaca teks?",
      "Hitung biaya sesuai satuannya",
      "Saat percakapan memakai lebih dari satu bahasa",
      "Uji dengan rekaman Indonesia yang nyata",
      "Jangan langsung mengganti alur produksi"
    ],
    "body": [
      "Kalau bahan awalnya rekaman rapat, wawancara, atau podcast, pilih salah satu dari dua model transkripsi berkas: Voxtral Mini Transcribe 3.1 atau Small Transcribe 3.1. Di sini, transkripsi berkas berarti audio sudah tersedia sebelum diproses, bukan berarti modelnya berjalan tanpa internet. Keduanya mendukung 54 bahasa menurut Mistral dan bisa menandai pergantian pembicara. Ini berguna ketika editor perlu membedakan suara pewawancara dari narasumber. Mistral memosisikan varian Small sebagai pilihan dengan akurasi tertinggi dalam jajaran ini, tetapi hasilnya tetap perlu dicek pada jenis rekaman yang biasa dipakai tim.",
      "Untuk teks yang harus muncul selagi orang berbicara, ada Voxtral Mini Transcribe Realtime 3.1. Contohnya, operator telepon bisa membaca teks sementara pelanggan menjelaskan masalahnya. Mistral mencantumkan dukungan untuk 46 bahasa dan dialek serta latensi model di bawah 500 milidetik. Angka itu bukan jaminan bahwa seluruh aplikasi merespons dalam setengah detik: mikrofon, koneksi, dan langkah yang dijalankan aplikasi setelah menerima teks juga ikut menentukan. Model ini punya deteksi akhir giliran bicara, fitur yang penting agar sistem tidak memotong orang yang hanya berhenti sejenak untuk berpikir.",
      "Voxtral Mini TTS 3.1 bergerak ke arah sebaliknya. Masukannya teks, keluarannya audio. Mistral mencatat 39 bahasa, lebih dari 50 dialek, dan 43 suara bawaan. Untuk media lokal, skenario sederhananya adalah membuat versi audio sebuah artikel, bukan menyalin suara narasumber. Editor bisa mulai dari suara bawaan, lalu memeriksa pelafalan nama orang, nama tempat, dan singkatan sebelum audio ditayangkan. Bila sebuah produk juga perlu menyimak dan menjawab, TTS hanya menangani bagian berbicara; ia tidak dengan sendirinya memahami percakapan. Itu bedanya dengan rancangan percakapan dua arah yang dibahas dalam liputan Gemini Live Duplex 1.",
      "Tarif pratinjau yang diumumkan Mistral untuk transkripsi adalah US$0,0035 per menit untuk Mini, US$0,004 per menit untuk Small, dan US$0,008 per menit untuk Realtime. Sebagai ilustrasi, 10 jam audio setara 600 menit: sekitar US$2,10 dengan Mini, US$2,40 dengan Small, atau US$4,80 dengan Realtime, sebelum biaya lain. Untuk pembaca teks, satuannya berbeda: US$13 per satu juta karakter. Jadi jangan membandingkan angka TTS langsung dengan harga per menit rekaman. Dalam anggaran nyata, masukkan juga waktu staf untuk mengoreksi naskah, penyimpanan audio, dan kemungkinan pemrosesan ulang.",
      "Satu perubahan yang bisa membantu tim di Indonesia adalah pilihan untuk memberi model daftar dua sampai lima bahasa yang mungkin terdengar. Misalnya, siapkan daftar Indonesia dan Inggris untuk percakapan yang sering mencampur keduanya, jika keduanya didukung oleh varian yang dipilih. Jangan mengunci daftar itu untuk semua panggilan: tamu bisa memakai bahasa lain, dan masukan yang terlalu sempit bisa menyulitkan penilaian. Bandingkan hasil dengan dan tanpa daftar bahasa sebelum menjadikannya pengaturan bawaan.",
      "Jangan menilai model hanya dari satu contoh suara jernih. Ambil, misalnya, lima rekaman dengan izin yang mewakili pekerjaan sehari-hari: obrolan di ruangan tenang, panggilan dengan sinyal buruk, diskusi banyak orang, percakapan beraksen daerah, dan rapat yang berganti antara bahasa Indonesia dan Inggris. Buat teks acuan singkat untuk tiap contoh. Saat membandingkan Mini dan Small, catat bukan hanya kata yang salah, tetapi juga nama, angka, tanggal, dan siapa yang mengucapkannya. Satu nomor pesanan yang keliru bisa lebih mahal daripada beberapa kata pengisi yang terlewat.",
      "Untuk tim yang sudah punya alur subtitle atau notulen, pendekatan yang masuk akal adalah menjalankan uji berdampingan tanpa menyalurkan hasil otomatis ke pelanggan. Mulai dengan Mini untuk pekerjaan berkas, lalu bandingkan Small pada bagian yang paling banyak dikoreksi. Jika kebutuhan sebenarnya adalah caption langsung, ukur waktu dari ucapan sampai teks terlihat, bukan sekadar angka pada halaman model. Pastikan juga rekaman yang dikirim ke layanan boleh diproses sesuai kebijakan tim. Pada tahap pratinjau ini, keputusan yang paling berguna bukan memilih model dengan nama terbesar, tetapi memilih alat yang mengurangi waktu koreksi tanpa membuat kesalahan penting lebih sulit ditemukan."
    ],
    "bodyLinks": [
      {
        "text": "Voxtral Mini Transcribe 3.1",
        "url": "https://docs.mistral.ai/models/voxtral-mini-transcribe-3-1"
      },
      {
        "text": "Small Transcribe 3.1",
        "url": "https://docs.mistral.ai/models/voxtral-small-transcribe-3-1"
      },
      {
        "text": "Voxtral Mini Transcribe Realtime 3.1",
        "url": "https://docs.mistral.ai/models/voxtral-mini-transcribe-realtime-3-1"
      },
      {
        "text": "liputan Gemini Live Duplex 1",
        "story": "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-live-duplex-1/"
      }
    ],
    "publishedAt": "2026-12-22T06:33:35+08:00"
  },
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
    "outlet": "Google Cloud",
    "body": [
      "Bayangkan tim ingin mengubah satu kolom pada halaman pembayaran. Sebelum menyentuh kode, agen perlu menemukan tempat nilai itu dibaca, komponen mana yang menampilkannya, dan pengujian apa yang harus dijalankan. Pada proyek kecil, pencarian teks mungkin cukup. Pada repositori besar, nama yang sama bisa muncul di banyak berkas dengan fungsi berbeda. Agen lalu membuka berkas satu per satu, membawa potongan yang belum tentu relevan ke percakapan, dan mengulang proses ketika petunjuk pertama tidak mengarah ke jawaban.",
      "SpannerCG memberi agen pilihan lain: menelusuri hubungan antarbagiannya, bukan hanya mencari kecocokan kata. Bayangkan sebuah peta yang menunjukkan fungsi mana yang memanggil fungsi lain. Saat satu fungsi hendak diubah, agen bisa menggunakan peta untuk memilih berkas yang patut diperiksa lebih dulu. Fondasinya adalah Spanner Graph. Menurut Google, berkas kode tetap berada di lingkungan pengguna, sedangkan metadata hubungan kode disimpan pada instans Spanner privat. Itu bukan berarti penggunaan model dan kebijakan pengiriman konteks tidak perlu diperiksa.",
      "Perbedaan berikutnya ada pada cara agen menerima informasi. Melalui Model Context Protocol, atau MCP, agen meminta alat yang terhubung untuk menjawab pertanyaan tertentu. Ini bukan model AI baru dan tidak otomatis membuat jawaban akhir lebih akurat. Agen tetap harus membaca implementasi yang relevan, memahami maksud perubahan, dan menjalankan pengujian. Bahasan Neural Pulse soal dukungan skills di Claude Code memberi contoh lain dari ekosistem MCP: satu integrasi membantu menemukan konteks, sementara integrasi lain dapat menyediakan instruksi kerja.",
      "Dalam pengujian yang dijelaskan Google, pemakaian token turun hingga 50 persen dan jumlah panggilan alat turun hingga 65 persen untuk repositori besar dengan banyak berkas. Kata “hingga” penting: angka itu tidak menunjukkan rata-rata seluruh jenis tugas dan tidak menjanjikan hasil yang sama pada repositori lain. Lebih sedikit panggilan alat juga tidak otomatis berarti tagihan turun dengan persentase yang sama. Perhitungan biaya tetap bergantung pada layanan model, cara harga token diterapkan, serta biaya menjalankan dan memelihara indeks.",
      "Ada juga perbedaan antara mengurangi pencarian dan mengurangi kesalahan. Jika peta membantu agen segera menemukan modul yang tepat, waktu yang dihemat bisa berarti. Namun sebuah indeks tidak menggantikan pengujian terhadap perilaku aplikasi. Misalnya, perubahan pada format harga bisa lolos ketika hanya dilihat dari hubungan di kode, tetapi masih menghasilkan format yang salah untuk wilayah tertentu. Ukur keberhasilan dari perubahan yang benar, bukan dari jumlah berkas yang dibaca atau panjang jawaban agen.",
      "Mulailah dari satu pekerjaan yang berulang: misalnya melacak siapa yang membaca sebuah konfigurasi, atau mencari bagian aplikasi yang ikut terdampak jika satu fungsi diubah. Pilih beberapa tugas sejenis, jalankan dengan model dan repositori yang sama, lalu bandingkan alur dengan dan tanpa indeks. Gunakan kondisi pengujian yang setara. Catat token, durasi, jumlah berkas yang diperiksa, serta apakah tes yang relevan lulus. Dengan begitu, penghematan tidak tertukar dengan efek agen yang kebetulan mendapat tugas lebih sederhana.",
      "Sebelum memperluas pemakaian, tentukan juga siapa yang merawat indeks dan kapan ia perlu disegarkan. Peta yang tertinggal dari perubahan kode bisa membuat hasil pencarian tidak lengkap. Untuk tim kecil, waktu menyiapkan layanan baru bisa melebihi manfaat yang didapat dari beberapa pencarian cepat. Untuk tim yang sering mengubah bagian kode lintas modul, percobaan terukur lebih masuk akal. Nilai tambahnya bukan karena agen bisa membuka lebih banyak berkas, melainkan karena ia lebih cepat tahu berkas mana yang layak dibuka. Sebagai contoh, tim yang menangani beberapa aplikasi bisa memulai dari repositori yang paling sering membutuhkan penelusuran lintas modul, bukan yang ukurannya paling besar di penyimpanan. Banyaknya data belum tentu menunjukkan banyaknya waktu yang terbuang. Sebaliknya, satu modul yang dipakai berulang di berbagai bagian produk bisa memberi contoh lebih baik untuk menilai apakah peta tersebut menemukan hubungan yang sebelumnya sering terlewat oleh tim.",
      "Pertanyaan praktisnya: seberapa sering agen menghabiskan waktu sebelum mulai bekerja? Jika hambatan terbesar ada pada pencarian, alat ini layak dibandingkan dengan pencarian biasa. Jika yang lambat adalah desain, peninjauan, atau pengujian, peta kode mungkin tidak menyelesaikan masalah utama. Ukur dulu bagian mana yang mahal; baru putuskan apakah indeks tambahan sepadan dengan waktu dan ongkosnya."
    ],
    "subheads": [
      "Saat agen lebih sibuk mencari daripada menulis",
      "Apa yang ditambahkan oleh SpannerCG",
      "",
      "Cara membaca klaim penghematan token",
      "",
      "Kapan masuk akal untuk dicoba?",
      "",
      ""
    ],
    "bodyLinks": [
      {
        "text": "Spanner Graph",
        "url": "https://cloud.google.com/spanner/docs/graph/overview"
      },
      {
        "text": "Model Context Protocol",
        "url": "https://modelcontextprotocol.io/docs/getting-started/intro"
      },
      {
        "text": "dukungan skills di Claude Code",
        "story": "https://github.com/anthropics/claude-code/releases/tag/v2.1.353"
      }
    ]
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
    "src": "anthropic",
    "cat": "produk",
    "tag": "Produk",
    "date": "2026-12-19T04:34:55+08:00",
    "title": "Claude Code 2.1.353 Resmikan Dukungan Skills dari Server MCP",
    "sum": "Anthropic membuka dukungan skills dari server MCP untuk penggunaan umum. Versi ini juga memperbaiki regresi pada pengaturan sandbox terkelola yang bisa memblokir seluruh situs di macOS.",
    "url": "https://github.com/anthropics/claude-code/releases/tag/v2.1.353",
    "outlet": "GitHub",
    "body": [
      "Jika tim sudah memakai Claude Code, bayangkan ada dua kebutuhan yang berbeda. Pertama, agen perlu mengikuti cara kerja tim, misalnya urutan memeriksa perubahan sebelum membuka pull request. Kedua, agen mungkin perlu mengambil informasi dari layanan lain, seperti daftar tiket atau dokumentasi internal. Sebuah skill dapat menjelaskan cara mengerjakan tugas. Sebuah alat yang terhubung bisa menyediakan data atau tindakan untuk tugas tersebut. Dalam praktiknya keduanya dapat dipakai bersama, tetapi adanya salah satu tidak otomatis memberi agen kemampuan yang lain.",
      "Pada Claude Code 2.1.353, dukungan untuk skills yang disediakan server MCP tersedia secara umum, menurut catatan rilis Anthropic. Model Context Protocol sendiri adalah cara sebuah aplikasi AI berkomunikasi dengan sistem atau alat lain melalui antarmuka yang disepakati. Dalam konteks ini, server juga bisa menjadi tempat asal sebuah skill. Pembaruan itu berguna bagi tim yang sudah punya alasan untuk membagikan cara kerja dari satu sumber, alih-alih mengandalkan setiap anggota untuk menyalin instruksi yang sama ke proyeknya.",
      "Bayangkan tim memelihara situs berita, halaman pendaftaran, dan dashboard internal. Ketiganya punya pengujian yang berbeda, tetapi tim ingin laporan review mengikuti pola yang sama: ringkas apa yang berubah, sebutkan pengujian yang benar-benar dijalankan, dan tulis apa yang belum bisa dipastikan. Jika pola itu dikelola sebagai sebuah skill bersama, tim punya satu acuan untuk cara menulis hasil review. Detail seperti perintah tes atau aturan rilis per proyek tetap bisa mengikuti dokumentasi masing-masing.",
      "Bandingkan dengan graf kode SpannerCG, yang membantu agen mencari hubungan antarfungsi dan memilih berkas yang perlu diperiksa. Graf kode memberi petunjuk tentang letak konteks. Skill review memberi petunjuk tentang bagaimana konteks itu ditinjau. Jika tim belum punya masalah dengan pencarian kode, memasang alat baru belum tentu perlu. Sebaliknya, jika setiap orang meninjau perubahan dengan aturan berbeda, menyepakati checklist yang ringkas mungkin memberi manfaat lebih besar daripada menambah kemampuan pencarian.",
      "Periksa siapa yang mengelola server dan instruksi apa yang sebenarnya dibagikan. Pertimbangkan apakah sebuah skill cukup membaca informasi, atau juga mengarahkan agen memakai alat yang dapat menulis data. Mulailah dengan skenario terbatas tanpa melibatkan produksi. Pakai perubahan latihan dengan hasil yang sudah diketahui, lalu lihat apakah Claude Code mengikuti alur yang diharapkan, menyebutkan batas pemeriksaannya, dan meminta persetujuan saat diperlukan. Panduan koneksi MCP dan panduan skills resmi membantu membedakan konfigurasi server dari isi instruksi.",
      "Jangan menganggap label “tersedia secara umum” berarti semua server punya skill, setiap workspace sudah mengizinkannya, atau setiap anggota tim mendapat bagian yang sama secara otomatis. Itu bergantung pada pengaturan yang dipakai. Mulai dari satu server dan satu tugas yang mudah ditinjau. Jika hasilnya tidak sesuai, pisahkan apakah masalahnya ada pada koneksi server, isi skill, atau kebiasaan kerja yang sejak awal belum disepakati. Dengan begitu, tim bisa memperbaiki penyebabnya tanpa memperluas akses yang belum diperlukan.",
      "Rilis ini juga mencatat perbaikan untuk regresi pada pengaturan sandbox terkelola di macOS yang dapat menyebabkan semua situs terblokir. Ini berbeda dari dukungan skills MCP. Jika gejala yang dialami adalah koneksi yang tiba-tiba terhambat, cek versi dan kebijakan sandbox yang berlaku sebelum menganggap server MCP rusak. Perbaikan tersebut bukan alasan untuk melonggarkan aturan akses. Uji kembali alur yang terdampak setelah pembaruan, dan pastikan batas akses yang memang dibutuhkan tim tetap berlaku.",
      "Langkah pertama yang paling masuk akal: pilih satu proses yang sudah dipahami tim, dokumentasikan hasil yang diharapkan, lalu bandingkan cara kerja sebelum dan sesudah memakai skill bersama. Kalau manfaatnya hanya memindahkan instruksi ke tempat lain, perubahan tersebut belum tentu layak. Kalau review jadi lebih konsisten dan anggota baru tidak perlu menebak cara kerja tim, barulah ada alasan kuat untuk menerapkannya ke proyek lain. Contoh tanda keberhasilan yang bisa dilihat: dua orang menguji perubahan sederhana yang sama, lalu menerima laporan dengan susunan yang seragam. Lebih penting lagi, keduanya masih bisa membedakan pemeriksaan yang benar-benar dijalankan dari saran pemeriksaan yang belum dilakukan. Bila laporan menyebut pengujian yang tidak pernah dijalankan, cek ulang instruksinya. Itu temuan yang lebih berguna daripada sekadar melihat apakah nama skill muncul saat agen mulai bekerja. Dokumentasikan hasilnya sebagai acuan sebelum memasang di tempat lain pula."
    ],
    "subheads": [
      "Bedakan skills dan alat sebelum memasangnya",
      "",
      "Contoh: standar review untuk beberapa proyek",
      "",
      "Yang perlu dicek sebelum memakai server MCP",
      "",
      "Perbaikan lain di versi yang sama",
      ""
    ],
    "bodyLinks": [
      {
        "text": "Model Context Protocol",
        "url": "https://modelcontextprotocol.io/docs/getting-started/intro"
      },
      {
        "text": "graf kode SpannerCG",
        "story": "https://cloud.google.com/blog/products/databases/cut-ai-coding-agent-token-costs-with-code-graphs-on-spanner"
      },
      {
        "text": "Panduan koneksi MCP",
        "url": "https://code.claude.com/docs/en/mcp"
      },
      {
        "text": "panduan skills resmi",
        "url": "https://code.claude.com/docs/en/skills"
      }
    ]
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
