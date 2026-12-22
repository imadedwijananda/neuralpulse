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
<nav aria-label="Menu"><a href="/radar">AI Radar</a><a href="/berita">Semua berita</a><a class="language-switch" lang="en" hreflang="en" aria-label="Read in English (machine translation)" href="https://translate.google.com/translate?sl=id&amp;tl=en&amp;u=${html(encodeURIComponent(canonical))}">🌐 EN</a><a href="/#berlangganan">Newsletter</a></nav>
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

const radarArticles = [];
const radarSeen = new Set();
for (const item of NEWS) {
  const key = sourceUrl(item.url)?.href;
  const article = entries.get(key);
  if (!article || !SOURCES[article.src] || radarSeen.has(key)) continue;
  radarSeen.add(key);
  radarArticles.push(article);
}
radarArticles.sort((a,b) => Date.parse(b.date) - Date.parse(a.date) || a.route.localeCompare(b.route));
const radarRecent = radarArticles.slice(0,60);
const radarDescription = `Pantau ${Object.keys(SOURCES).length} lab AI dalam satu halaman. Ringkasan pilihan redaksi dari sumber resmi dan rujukan yang telah dikurasi, bukan linimasa media sosial langsung.`;
function radarCard(a, heading) {
  return `<article class="radar-card" data-radar-card data-company="${html(a.src)}" data-category="${html(a.cat)}">
    <p class="radar-meta"><strong>${html(SOURCES[a.src].name)}</strong><span>${html(a.category)}</span><time datetime="${html(a.date)}">${html(dateLabel(a.date))}</time></p>
    <${heading}><a href="${html(a.route)}">${html(a.title)}</a></${heading}>
    <p class="radar-summary">${html(a.summary)}</p>
    <div class="radar-actions"><a href="${html(a.route)}">Baca penjelasan</a><a href="${html(a.source.href)}">Sumber: ${html(a.outlet)}</a></div>
  </article>`;
}
const options = (list) => list.map(([id,label])=>`<option value="${html(id)}">${html(label)}</option>`).join('');
const radarHome = `<div class="wrap"><div class="radar-panel">
  <div class="radar-heading"><div><div class="eyebrow">Pantau rilis AI</div><h2 id="radar-home-title">AI Radar</h2>
  <p>Pindai pembaruan pilihan dari ${Object.keys(SOURCES).length} lab AI, lalu baca yang paling relevan buatmu.</p></div>
  <a href="/radar" class="radar-more">Buka AI Radar →</a></div>
  <div class="radar-grid">${radarRecent.slice(0,3).map(a=>radarCard(a,'h3')).join('')}</div>
</div></div>`;
const radarMain = `<nav class="reading-crumb" aria-label="Lokasi"><a href="/">Beranda</a><span aria-hidden="true">/</span><span>AI Radar</span></nav>
<section class="reading-card" data-radar aria-labelledby="radar-page-title">
<p class="reading-category">Pantau rilis AI</p><h1 id="radar-page-title">AI Radar</h1>
<p class="radar-lead">${html(radarDescription)} Lihat hingga 60 update terbaru atau buka <a href="/berita">arsip berita</a>.</p>
<div class="radar-filters" data-radar-filters hidden>
<label for="radar-company">Perusahaan atau lab<select id="radar-company"><option value="">Semua lab</option>${options(Object.entries(SOURCES).map(([id,s])=>[id,s.name]))}</select></label>
<label for="radar-category">Jenis update<select id="radar-category"><option value="">Semua jenis</option>${options(Object.entries(categories))}</select></label>
<button type="button" data-radar-reset>Reset filter</button></div>
<p class="radar-status" data-radar-status role="status">${radarRecent.length} update</p>
<p class="radar-empty" data-radar-empty hidden>Tidak ada update yang cocok dengan filter ini.</p>
<div class="radar-grid">${radarRecent.map(a=>radarCard(a,'h2')).join('')}</div>
</section><script src="/radar.js" defer></script>`;

fs.rmSync(out,{recursive:true,force:true});
fs.mkdirSync(path.join(out,'berita'),{recursive:true});
for (const file of ['styles.css','article.css','analytics.css','analytics.js','radar.js','data.js','app.js','manifest.webmanifest','sw.js','favicon.ico','assets','icons']) {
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
const sourceIndex = fs.readFileSync(path.join(root,'index.html'),'utf8');
function replaceExact(s, token, replacement) {
  if (!s.includes(token)) throw new Error('Penanda build tidak ditemukan: '+token);
  return s.replace(token, () => replacement);
}
let home = replaceExact(sourceIndex,'<!-- ARTICLE_LIST -->', `<ul class="reading-list">${articles.slice(0,12).map(link).join('')}</ul>`);
home = replaceExact(home,'<!-- RADAR_PREVIEW -->',radarHome);
home = replaceExact(home,'<!-- ARTICLE_ROUTE_MAP -->',`<script>window.NP_ARTICLE_ROUTES = Object.freeze(${json(linkmap)});</script>`);
home = replaceExact(home,'<!-- ANALYTICS_HEAD -->',analyticsHead);
home = replaceExact(home,'<!-- ANALYTICS_BODY -->',analyticsBody);
fs.writeFileSync(path.join(out,'index.html'),home);
const paths = ['/','/berita','/radar',...articles.map(a=>a.route)];
fs.writeFileSync(path.join(out,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
  paths.map(route=>'<url><loc>'+html(site+route)+'</loc></url>').join('\n')+'\n</urlset>\n');
fs.writeFileSync(path.join(out,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml\n');
console.log(articles.length+' halaman berita dibuat; '+paths.length+' URL masuk sitemap.');
