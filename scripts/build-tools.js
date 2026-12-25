'use strict';
const fs = require('node:fs');
const path = require('node:path');
const groups = {
 chatbot:'Chatbot & Asisten AI',image:'Gambar & Desain',video:'Video AI',audio:'Audio & Suara',coding:'Coding & Developer',
 automation:'Otomasi & AI Agent',marketing:'Marketing & SEO',productivity:'Produktivitas',research:'Riset & Edukasi',website:'Website & App Builder'
};
const pricing = {free:'Gratis',freemium:'Freemium',paid:'Berbayar','open-source':'Open source',varies:'Bervariasi'};
const free = t => ['free','freemium','open-source'].includes(t.price);
const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const base='/ai-tools';
const priceNotes={
 free:'Akses dasar dapat tersedia tanpa biaya; batas pemakaian bisa berlaku.',
 freemium:'Akses dasar atau kredit terbatas dapat tersedia gratis. Fitur tambahan memerlukan paket berbayar.',
 paid:'Umumnya menggunakan langganan atau kredit berbayar. Cek opsi percobaan pada situs resmi.',
 'open-source':'Perangkat lunak terbuka; biaya model/API, hosting atau perangkat tetap mungkin berlaku.',
 varies:'Biaya bergantung pada model, paket, wilayah, atau cara penggunaan. Cek situs resmi.'
};
function buildTools({root,out,page,html,json,site}){
 const seen=new Set();
 const tools=fs.readFileSync(path.join(root,'tools-data.tsv'),'utf8').trim().split(/\r?\n/).map((line,i)=>{
  const [category,name,url,price,desc,audience,added='2026-12-25',...extra]=line.split('|');
  const u=new URL(url);const id=slug(name);
  if(!groups[category]||!pricing[price]||!desc||!audience||!id||seen.has(id)||u.protocol!=='https:'||u.username||u.password||extra.length||!/^\d{4}-\d{2}-\d{2}$/.test(added)||!Number.isFinite(Date.parse(added)))throw Error('Invalid tool row: '+(i+1));
  seen.add(id);
  // Prefer bundled brand marks; fetch an official-domain favicon only when no local mark exists.
  const localLogo=fs.existsSync(path.join(root,'assets/tools',id+'.svg'));
  const logo=localLogo?'/assets/tools/'+id+'.svg':'https://www.google.com/s2/favicons?sz=128&domain='+encodeURIComponent(u.hostname);
  const initials=name.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  return {category,name,url:u.href,price,desc,audience,id,added,logo,initials,logoSource:localLogo?'local':'favicon'};
 });
 const routes=[];
 const detail=t=>base+'/tool/'+t.id;
 const esc=html;
 const chips=(active='')=>'<nav class="td-chips" aria-label="Kategori AI Tools">'+[['', 'Semua tools'],...Object.entries(groups)].map(([id,label])=>'<a '+(active===id?'aria-current="page" ':'')+'href="'+base+(id?'/category/'+id:'')+'">'+esc(label)+'</a>').join('')+'</nav>';
 const official=t=>'<a class="td-external" href="'+esc(t.url)+'" target="_blank" rel="noopener noreferrer">Situs resmi ↗</a>';
 const initial=t=>'<span class="td-icon" data-category="'+t.category+'" aria-hidden="true"><span class="td-initial">'+esc(t.initials)+'</span><img class="td-logo" src="'+esc(t.logo)+'" alt="" width="50" height="50" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-tool-logo data-logo-source="'+t.logoSource+'"></span>';
 const badge=t=>'<span class="td-price" data-price="'+t.price+'">'+pricing[t.price]+'</span>';
 function card(t){return '<article class="td-card" data-tool="'+t.id+'" data-category="'+t.category+'" data-price="'+t.price+'" data-added="'+t.added+'" data-search="'+esc([t.name,t.desc,t.audience,groups[t.category]].join(' ').toLowerCase())+'"><div class="td-card-head">'+initial(t)+'<div>'+badge(t)+'<h2><a href="'+detail(t)+'">'+esc(t.name)+'</a></h2></div><button type="button" class="td-fav" data-fav="'+t.id+'" aria-label="Simpan '+esc(t.name)+'" aria-pressed="false" hidden>☆</button></div><p>'+esc(t.desc)+'</p><small>'+esc(groups[t.category])+' · '+esc(t.audience)+'</small><div class="td-card-actions"><a href="'+detail(t)+'">Lihat detail →</a>'+official(t)+'</div></article>';}
 const crumb=label=>'<nav class="reading-crumb" aria-label="Lokasi"><a href="/">Beranda</a> / <a href="'+base+'">AI Tools</a>'+ (label?' / '+esc(label):'')+'</nav>';
 const subnav=()=>'<nav class="td-subnav" aria-label="Jelajahi direktori"><a href="'+base+'/free">AI Tools gratis</a><a href="'+base+'/latest">Terbaru ditambahkan</a><a href="'+base+'/compare">Bandingkan tools</a><a href="'+base+'/submit">Ajukan tool</a></nav>';
 const note='<p class="td-note">Kategori harga indikatif, bukan harga real-time. Paket, kuota gratis, lisensi, dan akses menurut negara dapat berubah; periksa situs resmi. Open source tidak selalu berarti tanpa biaya operasional. Logo ditampilkan untuk identifikasi, bukan tanda dukungan atau afiliasi.</p>';
 const intro=(title,desc)=>'<div class="td-hero"><div class="eyebrow">NEURAL PULSE · AI TOOLS</div><h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p>'+subnav()+'</div>';
 function emit(route,title,description,main,structured){
  const filename=path.join(out,route.slice(1)+'.html');fs.mkdirSync(path.dirname(filename),{recursive:true});
  const rendered=page({title,description,route,main:'<div class="td">'+main+'</div>'}).replace('</head>','<link rel="stylesheet" href="/tools-directory.css?v=2"><script defer src="/tools-directory.js?v=2"></script>'+(structured?'<script type="application/ld+json">'+json(structured)+'</script>':'')+'</head>').replace('body class="reading-page"','body class="reading-page td-page"');
  fs.writeFileSync(filename,rendered);routes.push(route);
 }
 function listing(route,title,desc,items,active){
  const controls='<div class="td-controls" data-controls hidden><label>Cari AI tools<input type="search" data-query placeholder="Contoh: video, coding, ChatGPT" autocomplete="off"></label><label>Harga<select data-price-filter><option value="">Semua harga</option>'+Object.entries(pricing).map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join('')+'</select></label><label>Urutkan<select data-sort><option value="default">Kurasi Neural Pulse</option><option value="az">Nama A–Z</option><option value="new">Terbaru ditambahkan</option></select></label><label class="td-check"><input type="checkbox" data-only-fav> Favorit saja</label></div>';
  const data={'@context':'https://schema.org','@type':'ItemList',name:title,itemListElement:items.map((t,i)=>({'@type':'ListItem',position:i+1,url:site+detail(t),name:t.name}))};
  emit(route,title,desc,crumb(route===base?'':title)+intro(title,desc)+chips(active)+controls+'<p class="td-count" role="status" data-count>'+items.length+' tools</p><div class="td-grid" data-grid>'+items.map(card).join('')+'</div><p data-empty hidden>Tidak ada tool yang cocok. Ubah pencarian atau filter.</p>'+note,data);
 }
 listing(base,'AI Tools Directory',tools.length+' AI tools dalam '+Object.keys(groups).length+' kategori. Temukan alat yang tepat untuk belajar, bekerja dan membangun bisnis.',tools,'');
 for(const [id,label] of Object.entries(groups))listing(base+'/category/'+id,label,'Temukan AI tools untuk '+label.toLowerCase()+', beserta fungsi dan tautan resminya.',tools.filter(t=>t.category===id),id);
 listing(base+'/free','AI Tools Gratis & Freemium','Jelajahi alat yang memiliki opsi gratis, freemium atau open source. Kuota dan biaya tambahan dapat berlaku.',tools.filter(free));
 listing(base+'/latest','AI Tools Terbaru Ditambahkan','Daftar berdasarkan tanggal penambahan ke direktori, bukan tanggal peluncuran produk.',[...tools].sort((a,b)=>b.added.localeCompare(a.added)));
 for(const t of tools){
  const related=tools.filter(x=>x.category===t.category&&x.id!==t.id).slice(0,3);
  emit(detail(t),t.name+' — AI Tool',t.desc,crumb(t.name)+'<section class="td-detail"><div class="td-card-head">'+initial(t)+'<div><div class="eyebrow">'+esc(groups[t.category])+'</div><h1>'+esc(t.name)+'</h1></div><button class="td-fav" type="button" data-fav="'+t.id+'" aria-label="Simpan '+esc(t.name)+'" aria-pressed="false" hidden>☆</button></div><p class="td-lead">'+esc(t.desc)+'</p>'+badge(t)+'<h2>Untuk siapa?</h2><p>'+esc(t.audience)+'</p><h2>Harga dan akses</h2><p>'+esc(priceNotes[t.price])+'</p><h2>Cara mulai</h2><ol><li>Buka situs resmi dan periksa ketersediaan serta ketentuan akun.</li><li>Mulai dengan tugas sederhana sesuai fungsi di atas.</li><li>Periksa hasil AI sebelum digunakan; jangan kirim informasi sensitif tanpa memahami kebijakan privasi.</li></ol><div class="td-detail-actions">'+official(t)+'<a href="'+base+'/compare?tools='+t.id+'">Bandingkan tool →</a></div><p class="td-note">Ditambahkan ke direktori: <time datetime="'+t.added+'">'+t.added+'</time>. Keterangan bukan hasil pengujian langsung semua fitur.</p></section><h2 class="td-section-title">Alternatif dalam kategori yang sama</h2><div class="td-grid">'+related.map(card).join('')+'</div>'+note,{'@context':'https://schema.org','@type':'WebPage',name:t.name,description:t.desc,url:site+detail(t),about:{'@type':'Thing',name:t.name,url:t.url}});
 }
 const options='<option value="">Pilih AI tool</option>'+tools.map(t=>'<option value="'+t.id+'">'+esc(t.name)+'</option>').join('');
 emit(base+'/compare','Bandingkan AI Tools','Pilih hingga tiga alat untuk membandingkan fungsi, kategori, target pengguna dan model harga.',crumb('Perbandingan')+intro('Bandingkan AI Tools','Pilih hingga tiga alat untuk melihat perbedaan fungsi dan model harga secara berdampingan.')+'<div class="td-compare" data-compare><div class="td-controls" hidden data-compare-controls>'+[1,2,3].map(i=>'<label>Tool '+i+'<select data-compare-select>'+options+'</select></label>').join('')+'</div><p data-compare-empty>Pilih minimal satu AI tool untuk melihat perbandingan.</p><div data-compare-output class="td-grid"></div><noscript>Aktifkan JavaScript untuk menggunakan perbandingan interaktif.</noscript></div>'+note);
 emit(base+'/submit','Ajukan AI Tool','Usulkan tool AI untuk ditinjau redaksi Neural Pulse.',crumb('Ajukan tool')+intro('Ajukan AI Tool','Bantu kami menemukan tool yang bermanfaat untuk pembaca Neural Pulse.')+'<section class="td-detail"><h2>Kirim rekomendasi ke redaksi</h2><p>Sertakan nama, website resmi, kategori, kegunaan, informasi paket dan alasan rekomendasi. Pengajuan menggunakan GitHub Issues publik; diperlukan akun GitHub. Jangan sertakan data pribadi, kredensial atau informasi rahasia.</p><p><a class="td-external" href="https://github.com/imadedwijananda/neuralpulse/issues/new?title=AI%20Tools%20Directory%20-%20Rekomendasi%20tool&amp;body=Nama%3A%0ASitus%20resmi%3A%0AKategori%3A%0AKegunaan%3A%0AModel%20harga%3A%0AAlasan%3A" target="_blank" rel="noopener noreferrer">Ajukan via GitHub ↗</a></p><p class="td-note">Pengajuan tidak langsung terbit. Redaksi meninjau dan memperbarui direktori secara manual.</p></section>');
 fs.writeFileSync(path.join(out,'tools-directory-data.json'),JSON.stringify(tools.map(t=>({...t,categoryLabel:groups[t.category],priceLabel:pricing[t.price],detail:detail(t)}))));
 return {routes,count:tools.length,categories:Object.keys(groups).length};
}
module.exports=buildTools;

