'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');

const root = path.resolve(__dirname, '..');
const out = path.join(root, 'dist');
const site = 'https://www.neural-pulse.my.id';
const brand = 'Neural Pulse';
const categories = { model: 'Model AI', riset: 'Riset', produk: 'Produk', policy: 'Kebijakan' };
const html = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
const dateLabel = iso => new Intl.DateTimeFormat('id-ID', {day:'numeric', month:'long', year:'numeric', timeZone:'Asia/Makassar'}).format(new Date(iso));
const analyticsHead = '<link rel="stylesheet" href="/analytics.css"><script src="/analytics.js" defer></script>';
const analyticsBody = `<div class="analytics-controls" style="text-align:center;padding:0 16px 20px">
<button type="button" class="np-analytics-preferences" data-analytics-preferences aria-controls="analytics-choice" aria-expanded="false" hidden>Preferensi analitik</button>
</div>
<aside id="analytics-choice" class="np-analytics" aria-label="Pilihan analitik" hidden>
<h2>Analitik situs</h2>
<p>Izinkan Google Analytics untuk membantu kami memahami kunjungan dan artikel yang dibaca. Ini opsional. Pilihan dapat diubah di bagian bawah halaman.</p>
<div class="np-analytics-actions"><button type="button" data-analytics-deny>Tolak</button><button type="button" data-analytics-allow>Izinkan analitik</button></div>
</aside>`;
const clipping = s => s.length <= 158 ? s : s.slice(0, 155).replace(/\s+\S*$/, '') + '…';

function sourceUrl(input) {
  try {
    const u = new URL(input);
    if (u.protocol !== 'https:' || u.username || u.password) return null;
    u.hash = '';
    return u;
  } catch { return null; }
}

function storyPath(u) {
  // Sebagian sumber mengubah judul. URL tetap meski editor mengubah judul di data.js.
  let last = u.pathname.split('/').filter(Boolean).at(-1) || u.hostname;
  try { last = decodeURIComponent(last); } catch {}
  const slug = last.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '').slice(0, 70).replace(/-+$/, '') || 'berita-ai';
  const id = createHash('sha256').update(u.href).digest('hex').slice(0, 12);
  return '/berita/' + slug + '-' + id;
}

function page({ title, description, route, main, article }) {
  const canonical = site + route;
  const structured = article ? {
    '@context':'https://schema.org', '@type':'NewsArticle',
    headline: article.title, description, inLanguage:'id-ID',
    mainEntityOfPage: { '@type':'WebPage', '@id':canonical },
    publisher: { '@type':'Organization', name:brand, url:site + '/' },
    citation:article.source.href
  } : null;
  if (structured && article.publishedAt && Number.isFinite(Date.parse(article.publishedAt))) {
    structured.datePublished = new Date(article.publishedAt).toISOString();
  }
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${html(title)} | Neural Pulse</title>
<meta name="description" content="${html(description)}">
<link rel="canonical" href="${html(canonical)}">
<meta property="og:type" content="${article ? 'article' : 'website'}">
<meta property="og:title" content="${html(title)}">
<meta property="og:description" content="${html(description)}">
<meta property="og:url" content="${html(canonical)}">
<meta property="og:site_name" content="Neural Pulse">
<meta property="og:locale" content="id_ID">
<link rel="icon" href="/icons/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="Neural Pulse · Ringkasan Berita AI" href="/api/newsletter-feed">
<link rel="stylesheet" href="/styles.css">
<link rel="stylesheet" href="/article.css">
${analyticsHead}
${structured ? '<script type="application/ld+json">' + json(structured) + '</script>' : ''}
</head>
<body class="reading-page">
<header class="reading-header"><div class="reading-wrap reading-nav">
<a class="brand" href="/" aria-label="Beranda Neural Pulse"><span class="brand-mark"></span>Neural Pulse</a>
<nav aria-label="Menu"><a href="/radar">AI Radar</a><a href="/ai-tools">AI Tools</a><a href="/leaderboard">Leaderboard</a><a href="/berita">Semua berita</a><a class="language-switch" lang="en" hreflang="en" aria-label="Read in English (machine translation)" href="https://translate.google.com/translate?sl=id&amp;tl=en&amp;u=${html(encodeURIComponent(canonical))}">🌐 EN</a><a href="/#berlangganan">Newsletter</a></nav>
</div></header>
<main class="reading-wrap reading-main">${main}</main>
<footer class="reading-footer"><div class="reading-wrap"><a href="/">Neural Pulse</a><span>Portal berita AI dalam bahasa Indonesia.</span></div></footer>
${analyticsBody}
</body></html>`;
}

const data = fs.readFileSync(path.join(root,'data.js'),'utf8');
const {NEWS,FEATURED,TIMELINE,TICKER,SOURCES} = vm.runInNewContext(
  data + '\n;({NEWS,FEATURED,TIMELINE,TICKER,SOURCES})', {}, {timeout:2000}
);
const entries = new Map();
const routes = new Set();
for (const item of [...NEWS,...FEATURED,...TIMELINE]) {
  const source = sourceUrl(item.url);
  if (!source || entries.has(source.href)) continue;
  const summary = String(item.sum || item.desc || '').trim();
  if (!item.title?.trim() || !summary || !Number.isFinite(Date.parse(item.date))) continue;
  const route = storyPath(source);
  if (routes.has(route)) throw new Error('Rute berita duplikat: ' + route);
  routes.add(route);
  const outlet = (item.outlet || SOURCES[item.src]?.name || source.hostname.replace(/^www\./,'')).trim();
  const paragraphs = Array.isArray(item.body) ? item.body.filter(p => typeof p === 'string' && p.trim()).map(p => p.trim()) : [];
  entries.set(source.href, {...item, summary, paragraphs, source, route, outlet, category:categories[item.cat] || 'Berita AI'});
}
for (const item of [...NEWS,...FEATURED,...TIMELINE,...TICKER]) {
  const source = sourceUrl(item.url);
  if (source && !entries.has(source.href)) {
    throw new Error('Tautan berita tidak memiliki halaman. Tambahkan judul dan ringkasan di NEWS: ' + source.href);
  }
}
if (!entries.size) throw new Error('Tidak ada artikel untuk dibangun.');
const articles = [...entries.values()].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date) || a.route.localeCompare(b.route));
function articleBody(a) {
  const pending = new Map();
  for (const entry of a.bodyLinks || []) {
    const href = entry.story ? entries.get(sourceUrl(entry.story)?.href)?.route : sourceUrl(entry.url)?.href;
    if (!href || href === a.route || href === a.source.href) throw new Error('Tautan isi tidak valid: ' + entry.text);
    pending.set(entry.text, href);
  }
  function inline(text) {
    let result = '';
    for (let at = 0; at < text.length;) {
      let next = null;
      for (const [label, href] of pending) {
        const position = text.indexOf(label, at);
        if (position >= 0 && (!next || position < next.position || position === next.position && label.length > next.label.length)) next = {position, label, href};
      }
      if (!next) return result + html(text.slice(at));
      result += html(text.slice(at, next.position)) + '<a class="reading-inline-link" href="' + html(next.href) + '">' + html(next.label) + '</a>';
      pending.delete(next.label);
      at = next.position + next.label.length;
    }
    return result;
  }
  const lead = '<p class="reading-lead">' + inline(a.summary) + '</p>';
  const body = a.paragraphs.map((p,i) => (a.subheads?.[i] ? '<h2>' + html(a.subheads[i]) + '</h2>' : '') + '<p>' + inline(p) + '</p>').join('');
  if (pending.size) throw new Error('Anchor tidak ditemukan di teks: ' + [...pending.keys()].join(', '));
  return lead + body;
}
const link = a => `<li><a href="${html(a.route)}">${html(a.title)}</a><span>${html(a.category)} · ${html(dateLabel(a.date))}</span></li>`;

const {ACCOUNTS,readCache,mediaUrl}=require('./radar-cache');
const radarCache=readCache();
const radarDescription = "Satu postingan publik terbaru dari 10 perusahaan AI di X, diperbarui setiap hari pukul 07.00 WITA.";
const localDate = iso => new Intl.DateTimeFormat('id-ID',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Makassar'}).format(new Date(iso))+' WITA';
const safeTime = iso => Number.isFinite(Date.parse(iso));
const synced = Object.values(radarCache.posts).filter(p=>safeTime(p.checkedAt)).map(p=>p.checkedAt).sort().at(-1);
const radarIntro = '<p class="radar-lead">Pantau unggahan resmi 10 perusahaan AI dalam satu halaman. Snapshot harian pukul 07.00 WITA; bukan linimasa real-time.</p><p class="radar-status" role="status">'+(synced?'Sinkron berhasil terakhir: '+html(localDate(synced)) : 'Menunggu sinkronisasi pertama dari X.')+(radarCache.status!=='ok'?' · Sumber sementara terbatas; data terakhir yang tersedia dipertahankan.':'')+'</p>';
function xCard([name,handle]) {
  const p=radarCache.posts[handle.toLowerCase()];
  const valid=p && /^\d{5,25}$/.test(p.id) && safeTime(p.publishedAt) && typeof p.text==='string';
  const avatar=valid&&mediaUrl(p.avatar) || (fs.existsSync(path.join(root,'assets/radar',handle.toLowerCase()+'.png'))?'/assets/radar/'+handle.toLowerCase()+'.png':null);
  const logo=avatar?'<img class="radar-logo" src="'+html(avatar)+'" alt="" width="48" height="48" loading="lazy" referrerpolicy="no-referrer">':'<span class="radar-logo radar-initial" aria-hidden="true">'+html(name.slice(0,2).toUpperCase())+'</span>';
  const source='https://x.com/'+handle;
  const media=valid&&Array.isArray(p.media)?p.media.slice(0,4).map(m=>{
    const v=mediaUrl(m.video), i=mediaUrl(m.image);
    // Raw CDN playback can be denied for third-party pages, especially mobile Safari.
    // Use X's official video-only widget, loaded on demand without a Weir API request.
    const postUrl=source+'/status/'+p.id;
    return v?'<div class="radar-video" data-radar-video><button type="button" class="radar-video-trigger" data-video-trigger data-post-url="'+postUrl+'" data-company-name="'+html(name)+'" aria-label="Putar video X dari '+html(name)+'" aria-haspopup="dialog" hidden>'+(i?'<img class="radar-video-poster" loading="lazy" decoding="async" referrerpolicy="no-referrer" src="'+html(i)+'" alt="">':'')+'<span class="radar-video-play" aria-hidden="true">▶</span><span class="radar-video-label">Putar video</span><span class="radar-video-provider">Video dari X</span></button><a class="radar-video-fallback" href="'+postUrl+'" target="_blank" rel="noopener noreferrer">Tonton langsung di X ↗</a></div>':i?'<img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="'+html(i)+'" alt="Media postingan '+html(name)+'">':'';
  }).join(''):'';
  return '<article class="radar-card radar-x-card" data-account="'+html(handle)+'"><div class="radar-brand">'+logo+'<div><h3>'+html(name)+'</h3><a href="'+source+'" target="_blank" rel="noopener noreferrer">@'+html(handle)+'</a></div><span class="radar-x-mark" aria-label="X">𝕏</span></div>'+
  (valid?'<time class="radar-post-date" datetime="'+html(p.publishedAt)+'">'+html(localDate(p.publishedAt))+'</time><p class="radar-post-text">'+html(p.text)+'</p>'+(media?'<div class="radar-media">'+media+'</div>':'')+'<div class="radar-actions"><a href="'+source+'/status/'+html(p.id)+'" target="_blank" rel="noopener noreferrer">Buka postingan asli ↗</a></div>':'<p class="radar-summary">Postingan belum tersedia dari sinkronisasi X.</p><div class="radar-actions"><a href="'+source+'" target="_blank" rel="noopener noreferrer">Lihat profil resmi ↗</a></div>')+'</article>';
}
const xFeed = radarIntro+'<div class="radar-grid radar-x-grid">'+ACCOUNTS.map(xCard).join('')+'</div>';
const radarHome = `<div class="wrap"><div class="radar-panel"><div class="radar-heading"><div><div class="eyebrow">SOCIAL MEDIA · X</div><h2 id="radar-home-title">AI Radar — Updates on X</h2></div><a href="/radar" class="radar-more">Buka AI Radar →</a></div>${xFeed}</div></div><script src="/radar-player.js" defer></script>`;
const radarMain = `<section class="reading-card" aria-labelledby="radar-page-title"><div class="eyebrow">AI RADAR V2 · SOCIAL MEDIA</div><h1 id="radar-page-title">AI Radar — Updates on X</h1>${xFeed}</section><script src="/radar-player.js" defer></script>`;

fs.rmSync(out,{recursive:true,force:true});
fs.mkdirSync(path.join(out,'berita'),{recursive:true});
for (const file of ['styles.css','article.css','tools-directory.css','tools-directory.js','leaderboard.css','leaderboard.js','analytics.css','analytics.js','radar.js','radar-video.js','radar-player.js','data.js','app.js','manifest.webmanifest','sw.js','favicon.ico','assets','icons']) {
  fs.cpSync(path.join(root,file),path.join(out,file),{recursive:true});
}
for (const a of articles) {
  const main = `
<nav class="reading-crumb" aria-label="Lokasi"><a href="/">Beranda</a><span aria-hidden="true">/</span><a href="/berita">Berita AI</a></nav>
<article class="reading-card">
<header><p class="reading-category">${html(a.category)}</p><h1>${html(a.title)}</h1>
<p class="reading-meta">Tanggal sumber: <time datetime="${html(a.date)}">${html(dateLabel(a.date))}</time></p></header>
<div class="reading-body">${articleBody(a)}</div>
<footer class="reading-source">
<h2>Sumber asli</h2><p>Artikel ini dirangkum oleh Neural Pulse. Baca laporan atau pengumuman lengkap di situs sumber.</p>
<a class="reading-cta" href="${html(a.source.href)}" target="_blank" rel="noopener noreferrer">Baca sumber asli: ${html(a.outlet)} <span aria-hidden="true">↗</span></a>
</footer>
</article>`;
  fs.writeFileSync(path.join(out,a.route.slice(1)+'.html'), page({title:a.title,description:clipping(a.summary),route:a.route,main,article:a}));
}
fs.writeFileSync(path.join(out,'berita.html'),page({title:'Arsip Berita AI',description:'Baca berita AI dari berbagai laboratorium dan perusahaan teknologi, dirangkum dalam bahasa Indonesia.',route:'/berita',
  main:`<section class="reading-card"><p class="reading-category">Neural Pulse</p><h1>Arsip Berita AI</h1><ul class="reading-list">${articles.map(link).join('')}</ul></section>`}));
fs.writeFileSync(path.join(out,'radar.html'),page({title:'AI Radar',description:clipping(radarDescription),route:'/radar',main:radarMain}));
const linkmap = Object.fromEntries([...entries].map(([key,a])=>[key,a.route]));
const directory = require('./build-tools')({root,out,page,html,json,site});
const leaderboard = require('./build-leaderboard')({root,out,page,html,json,site});
const sourceIndex = fs.readFileSync(path.join(root,'index.html'),'utf8');
function replaceExact(s, token, replacement) {
  if (!s.includes(token)) throw new Error('Penanda build tidak ditemukan: '+token);
  return s.replace(token, () => replacement);
}
let home = replaceExact(sourceIndex,'<!-- ARTICLE_LIST -->', `<ul class="reading-list">${articles.slice(0,12).map(link).join('')}</ul>`);
home = replaceExact(home,'<!-- RADAR_PREVIEW -->',radarHome);
home = replaceExact(home,'<!-- LEADERBOARD_PREVIEW -->',leaderboard.home);
home = replaceExact(home,'<!-- TOOLS_COUNT -->',String(directory.count));
home = replaceExact(home,'<!-- TOOLS_CATEGORIES -->',String(directory.categories));
home = replaceExact(home,'<!-- ARTICLE_ROUTE_MAP -->',`<script>window.NP_ARTICLE_ROUTES = Object.freeze(${json(linkmap)});</script>`);
home = replaceExact(home,'<!-- ANALYTICS_HEAD -->',analyticsHead);
home = replaceExact(home,'<!-- ANALYTICS_BODY -->',analyticsBody);
fs.writeFileSync(path.join(out,'index.html'),home);
const paths = ['/','/berita','/radar',...articles.map(a=>a.route),...directory.routes,...leaderboard.routes];
console.log(directory.count+' AI tools dalam '+directory.categories+' kategori.');
fs.writeFileSync(path.join(out,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
  paths.map(route=>'<url><loc>'+html(site+route)+'</loc></url>').join('\n')+'\n</urlset>\n');
fs.writeFileSync(path.join(out,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml\n');
console.log(articles.length+' halaman berita dibuat; '+paths.length+' URL masuk sitemap.');


