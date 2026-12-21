#!/usr/bin/env node
/* Neural Pulse — validator data.js (tanpa dependensi).
   Pakai:  node scripts/validate-data.js [path/ke/data.js] [--strict] [--max-age-hours N] [--now ISO]
   Exit 0 = lolos, 1 = ada ERROR (atau WARN kalau --strict), 2 = file tidak bisa dimuat.
   Jalankan sebelum setiap push update harian. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const args = process.argv.slice(2);
const flag = n => args.includes(n);
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const file = path.resolve(args.find((a, i) => !a.startsWith('--') && (i === 0 || !['--max-age-hours', '--now'].includes(args[i - 1]))) || path.join(__dirname, '..', 'data.js'));
const strict = flag('--strict');
const maxAgeHours = Number(opt('--max-age-hours') || 36);
const now = opt('--now') ? Date.parse(opt('--now')) : Date.now();
if (isNaN(now) || isNaN(maxAgeHours)) { console.error('Argumen --now / --max-age-hours tidak valid.'); process.exit(2); }

const errors = [];
const warns = [];
const err = (where, msg) => errors.push(where + ': ' + msg);
const warn = (where, msg) => warns.push(where + ': ' + msg);

/* ---------- muat data.js di sandbox ---------- */
const NAMES = ['LAST_UPDATED', 'SOURCES', 'HERO_STATS', 'HERO', 'TICKER', 'FEATURED', 'NEWS', 'TIMELINE', 'SOURCE_LATEST'];  // HERO / SOURCE_LATEST hanya untuk memberi peringatan
let code;
try { code = fs.readFileSync(file, 'utf8'); } catch (e) { console.error('Tidak bisa membaca ' + file + ': ' + e.message); process.exit(2); }
const ctx = vm.createContext({});
let D = {};
try {
  vm.runInContext(code, ctx, { filename: 'data.js', timeout: 2000 });
  D = JSON.parse(vm.runInContext('JSON.stringify({' + NAMES.map(n => '"' + n + '": (typeof ' + n + ' === "undefined" ? undefined : ' + n + ')').join(',') + '})', ctx));
} catch (e) {
  console.error('ERROR data.js tidak bisa dijalankan: ' + e.message);
  process.exit(2);
}

/* ---------- helper ---------- */
const ALLOWED_CAT = ['model', 'riset', 'produk', 'policy'];
const ISO_TZ = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const str = (where, o, k, { max = 400, required = true } = {}) => {
  const v = o[k];
  if (v === undefined || v === null || v === '') { if (required) err(where + '.' + k, 'wajib diisi'); return; }
  if (typeof v !== 'string') { err(where + '.' + k, 'harus string, ditemukan ' + typeof v); return; }
  if (v.trim() !== v) warn(where + '.' + k, 'ada spasi di awal/akhir');
  if (v.length > max) err(where + '.' + k, 'terlalu panjang (' + v.length + ' > ' + max + ' karakter)');
  if (/<[a-z\/!][^>]*>/i.test(v)) err(where + '.' + k, 'jangan pakai tag HTML (teks ditulis polos)');
  if (/&(amp|lt|gt|quot|#\d+|nbsp);/i.test(v)) err(where + '.' + k, 'jangan pakai entity HTML (tulis "&" langsung)');
  if (/\b(\d+ (jam|hari|minggu|bulan) lalu|kemarin|baru saja)\b/i.test(v) && k !== 'text') warn(where + '.' + k, 'jangan menulis waktu relatif; dihitung otomatis dari date');
};
// level: 'article' (NEWS/FEATURED) = url wajib; kosong = ERROR di --strict, WARN di mode biasa.
//        'extra' (TICKER/TIMELINE)  = url kosong selalu WARN (item tampil sebagai non-link).
// URL yang bukan https://, mengandung spasi/karakter kontrol/backslash, tidak bisa di-parse, memuat user:password@,
// atau menunjuk ke beranda/indeks lab selalu ERROR (semua mode).
const idxUrls = () => new Set(Object.values(isObj(D.SOURCES) ? D.SOURCES : {}).map(s => String(isObj(s) ? s.url : '').replace(/\/+$/, '').toLowerCase()));
const url = (where, o, k, level) => {
  const v = o[k];
  if (v === undefined || v === null || v === '') {
    const msg = 'url artikel sumber belum diisi; item tampil sebagai non-link (Neural Pulse adalah kurator, setiap berita harus menaut ke artikel aslinya)';
    if (level === true) err(where + '.' + k, 'wajib diisi');
    else if (level === 'article' && strict) err(where + '.' + k, msg); else warn(where + '.' + k, msg);
    return;
  }
  if (typeof v !== 'string' || !/^https:\/\//i.test(v)) { err(where + '.' + k, 'harus URL https:// yang valid (ditemukan ' + JSON.stringify(v) + ')'); return; }
  // Parsing ketat: spasi, karakter kontrol, dan backslash ditolak apa adanya (new URL() diam-diam membuang atau mengubahnya).
  if (/[\s\u0000-\u001f\u007f-\u009f\u00a0\u2028\u2029\ufeff\\]/.test(v)) { err(where + '.' + k, 'URL tidak boleh mengandung spasi, karakter kontrol, atau backslash (tulis %20 untuk spasi): ' + JSON.stringify(v)); return; }
  let u;
  try { u = new URL(v); } catch (e) { err(where + '.' + k, 'URL tidak valid (tidak bisa di-parse): ' + JSON.stringify(v)); return; }
  if (u.protocol !== 'https:' || !u.hostname.includes('.') || u.hostname.startsWith('.') || u.hostname.endsWith('.')) { err(where + '.' + k, 'URL harus https:// dengan nama host lengkap: ' + JSON.stringify(v)); return; }
  if (u.username || u.password) { err(where + '.' + k, 'URL tidak boleh memuat user:password@: ' + JSON.stringify(v)); return; }
  if ((level === 'article' || level === 'extra') && (u.pathname.replace(/\/+$/, '') === '' || idxUrls().has(v.replace(/\/+$/, '').toLowerCase()))) err(where + '.' + k, 'harus artikel spesifik, bukan beranda/indeks lab: ' + v);
};
const iso = (where, o, k, { required = true, allowFuture = false } = {}) => {
  const v = o[k];
  if (v === undefined || v === null || v === '') { if (required) err(where + '.' + k, 'wajib diisi'); return NaN; }
  if (typeof v !== 'string') { err(where + '.' + k, 'harus string ISO, ditemukan ' + typeof v); return NaN; }
  const m = ISO_TZ.exec(v);
  if (!m) { err(where + '.' + k, 'format harus YYYY-MM-DDTHH:mm:ss+08:00 (jam dan zona waktu wajib), ditemukan ' + JSON.stringify(v)); return NaN; }
  const ms = Date.parse(v);
  const [, y, mo, d, h, mi] = m;
  const back = new Date(Date.UTC(+y, +mo - 1, +d));
  if (isNaN(ms) || back.getUTCMonth() !== +mo - 1 || back.getUTCDate() !== +d || +h > 23 || +mi > 59) { err(where + '.' + k, 'tanggal/jam tidak valid: ' + v); return NaN; }
  if (!allowFuture && ms > now + 3600000) err(where + '.' + k, 'tanggal di masa depan (>1 jam dari sekarang): ' + v);
  return ms;
};
const arr = (name, { min, max, exact }) => {
  const a = D[name];
  if (a === undefined) { err(name, 'tidak ditemukan di data.js'); return []; }
  if (!Array.isArray(a)) { err(name, 'harus array'); return []; }
  const bad = a.findIndex(x => !isObj(x));
  if (bad >= 0) { err(name + '[' + bad + ']', 'harus objek'); }
  const items = a.filter(isObj);
  if (exact !== undefined && a.length !== exact) err(name, 'harus tepat ' + exact + ' item, ditemukan ' + a.length);
  if (max !== undefined && a.length > max) err(name, 'maksimal ' + max + ' item, ditemukan ' + a.length + ' (hapus yang paling lama)');
  if (min !== undefined && a.length < min) err(name, 'minimal ' + min + ' item, ditemukan ' + a.length);
  return items;
};
const known = (where, o, allowed) => Object.keys(o).forEach(k => { if (!allowed.includes(k)) warn(where, 'field tidak dikenal "' + k + '" (akan diabaikan)'); });

/* ---------- LAST_UPDATED ---------- */
if (D.LAST_UPDATED === undefined) err('LAST_UPDATED', 'tidak ditemukan di data.js');
else {
  const ms = iso('LAST_UPDATED', D, 'LAST_UPDATED');
  if (!isNaN(ms)) {
    const ageH = (now - ms) / 3600000;
    if (ageH > maxAgeHours) err('LAST_UPDATED', 'sudah ' + ageH.toFixed(1) + ' jam lalu (batas ' + maxAgeHours + ' jam); ubah ke waktu update sekarang');
  }
}

/* ---------- SOURCES ---------- */
const srcKeys = [];
if (!isObj(D.SOURCES)) err('SOURCES', 'harus objek { id: {name, dot, url} }');
else {
  Object.keys(D.SOURCES).forEach(k => {
    const s = D.SOURCES[k], w = 'SOURCES.' + k;
    if (!/^[a-z0-9_-]+$/.test(k)) err(w, 'id lab hanya huruf kecil/angka/_/-');
    if (!isObj(s)) { err(w, 'harus objek'); return; }
    srcKeys.push(k);
    str(w, s, 'name', { max: 40 });
    if (typeof s.dot !== 'string' || !HEX.test(s.dot)) err(w + '.dot', 'harus warna hex #rgb atau #rrggbb, ditemukan ' + JSON.stringify(s.dot));
    url(w, s, 'url', true);
    if (s.count !== undefined) warn(w + '.count', 'tidak dipakai lagi; jumlah berita per lab dihitung otomatis dari NEWS. Hapus field ini');
    known(w, s, ['name', 'dot', 'url', 'count']);
  });
  if (srcKeys.length === 0) err('SOURCES', 'kosong');
}
const srcOk = (where, o) => {
  if (typeof o.src !== 'string' || o.src === '') { err(where + '.src', 'wajib diisi'); return; }
  if (!srcKeys.includes(o.src)) err(where + '.src', 'kunci "' + o.src + '" tidak ada di SOURCES (' + srcKeys.join(', ') + ')');
};

/* ---------- SOURCE_LATEST (dihapus) ---------- */
if (D.SOURCE_LATEST !== undefined) warn('SOURCE_LATEST', 'tidak dipakai lagi; berita terbaru per lab diambil otomatis dari NEWS. Hapus blok ini dari data.js');

/* ---------- HERO_STATS ---------- */
const heroStats = arr('HERO_STATS', { exact: 3 });
heroStats.forEach((s, i) => { const w = 'HERO_STATS[' + i + ']'; str(w, s, 'num', { max: 12 }); str(w, s, 'label', { max: 40 }); known(w, s, ['num', 'label']); });
// Angka di hero tidak boleh klaim yang tidak bisa dibuktikan dari data.js sendiri.
if (heroStats[0] && srcKeys.length && String(heroStats[0].num) !== String(srcKeys.length)) err('HERO_STATS[0].num', 'harus sama dengan jumlah lab di SOURCES (' + srcKeys.length + '), ditemukan ' + JSON.stringify(heroStats[0].num));
heroStats.forEach((s, i) => {
  if (/100\s*%/.test(String(s.num)) && /sumber|tautan|menaut/i.test(String(s.label)) &&
      [].concat(D.NEWS || [], D.FEATURED || [], D.TICKER || [], D.TIMELINE || []).some(x => !isObj(x) || typeof x.url !== 'string' || !/^https:\/\//i.test(x.url)))
    err('HERO_STATS[' + i + ']', 'klaim "100% menaut ke sumber" tapi ada item tanpa url https');
});
if (D.HERO !== undefined) warn('HERO', 'tidak dipakai lagi; hero dibuat otomatis dari NEWS + FEATURED. Hapus blok HERO dari data.js');

/* ---------- TICKER ---------- */
arr('TICKER', { min: 1, max: 12 }).forEach((t, i) => {
  const w = 'TICKER[' + i + ']';
  srcOk(w, t); str(w, t, 'text', { max: 160 }); iso(w, t, 'date'); url(w, t, 'url', 'extra'); str(w, t, 'outlet', { max: 40, required: false });
  if ((String(t.text).match(/\*\*/g) || []).length % 2) err(w + '.text', 'penanda ** tidak berpasangan');
  if ((String(t.text).match(/\^\^/g) || []).length % 2) err(w + '.text', 'penanda ^^ tidak berpasangan');
  known(w, t, ['src', 'date', 'text', 'url', 'outlet']);
});

/* ---------- FEATURED ---------- */
arr('FEATURED', { exact: 3 }).forEach((f, i) => {
  const w = 'FEATURED[' + i + ']';
  srcOk(w, f); str(w, f, 'title', { max: 140 }); str(w, f, 'sum', { max: 340 });
  iso(w, f, 'date'); url(w, f, 'url', 'article'); str(w, f, 'outlet', { max: 40, required: false });
  if (f.read !== undefined && (!Number.isInteger(f.read) || f.read < 1 || f.read > 30)) err(w + '.read', 'opsional; kalau diisi harus bilangan bulat 1-30 (hanya jika benar-benar diukur dari artikel sumber)');
  if (f.tag !== undefined) str(w, f, 'tag', { max: 20, required: false });
  known(w, f, ['src', 'tag', 'date', 'read', 'title', 'sum', 'url', 'outlet']);
});

/* ---------- NEWS ---------- */
const newsItems = arr('NEWS', { min: 1 });
newsItems.forEach((n, i) => {
  const w = 'NEWS[' + i + ']';
  srcOk(w, n);
  if (!ALLOWED_CAT.includes(n.cat)) err(w + '.cat', 'harus salah satu: ' + ALLOWED_CAT.join(', ') + '; ditemukan ' + JSON.stringify(n.cat));
  str(w, n, 'tag', { max: 20, required: false });
  str(w, n, 'title', { max: 140 }); str(w, n, 'sum', { max: 340 });
  iso(w, n, 'date'); url(w, n, 'url', 'article'); str(w, n, 'outlet', { max: 40, required: false });
  if (n.hot !== undefined && typeof n.hot !== 'boolean') err(w + '.hot', 'harus true atau false');
  if (n.body !== undefined) {
    if (!Array.isArray(n.body) || !n.body.length || n.body.length > 8) err(w + '.body', 'isi 1–8 paragraf polos');
    else n.body.forEach((paragraph, j) => str(w + '.body[' + j + ']', { paragraph }, 'paragraph', { max: 1200 }));
  }
  if (n.subheads !== undefined) {
    if (!Array.isArray(n.subheads) || !Array.isArray(n.body) || n.subheads.length !== n.body.length) err(w + '.subheads', 'samakan jumlah posisi dengan body');
    else n.subheads.forEach((heading,j) => { if (heading !== '') str(w + '.subheads[' + j + ']', {heading}, 'heading', {max:100}); });
  }
  if (n.bodyLinks !== undefined) {
    if (!Array.isArray(n.bodyLinks) || n.bodyLinks.length > 12) err(w + '.bodyLinks', 'harus array dengan maksimal 12 tautan');
    else {
      const used = new Set();
      const prose = [n.sum, ...(Array.isArray(n.body) ? n.body : [])];
      n.bodyLinks.forEach((l,j) => {
        const p = w + '.bodyLinks[' + j + ']';
        if (!isObj(l)) { err(p, 'harus objek'); return; }
        str(p, l, 'text', {max:100});
        if (typeof l.text !== 'string' || !l.text.trim() || !prose.some(part => typeof part === 'string' && part.includes(l.text)) || used.has(l.text)) err(p, 'anchor harus unik, tidak kosong, dan cocok persis dengan teks');
        used.add(l.text);
        if ((l.url !== undefined) === (l.story !== undefined)) err(p, 'pilih tepat satu: url eksternal atau story internal');
        else if (l.story !== undefined) {
          url(p,l,'story','article');
          if (l.story === n.url || !newsItems.some(item => item.url === l.story)) err(p, 'story harus menunjuk URL sumber dari entri NEWS lain');
        } else {
          url(p,l,'url','article');
          if (l.url === n.url) err(p, 'tautan sumber utama sudah tampil di akhir artikel');
        }
        known(p,l,['text','url','story']);
      });
    }
  }
  if (n.publishedAt !== undefined) iso(w, n, 'publishedAt');
  known(w, n, ['src', 'cat', 'tag', 'date', 'title', 'sum', 'url', 'hot', 'outlet', 'body', 'subheads', 'bodyLinks', 'publishedAt']);
});
if (Array.isArray(D.NEWS) && D.NEWS.length < 18) warn('NEWS', 'hanya ' + D.NEWS.length + ' item; simpan 18-24 terbaru');
const seen = new Map();
newsItems.forEach((n, i) => { const k = String(n.title || '').trim().toLowerCase(); if (!k) return; if (seen.has(k)) warn('NEWS[' + i + '].title', 'judul sama dengan NEWS[' + seen.get(k) + ']'); else seen.set(k, i); });

/* ---------- Hero otomatis (NEWS + FEATURED) ---------- */
// Logika yang sama dengan heroItems() di app.js: gabung, urut date terbaru, buang duplikat, maks 6.
{
  const wset = t => new Set(String(t || '').toLowerCase().split(/[^a-z0-9\u00c0-\uffff]+/).filter(Boolean));
  const same = (a, b) => {
    if (a.url && b.url && a.url === b.url) return true;
    if (a.title.trim().toLowerCase() === b.title.trim().toLowerCase()) return true;
    if (a.src !== b.src) return false;
    if (isFinite(a.ms) && isFinite(b.ms) && Math.abs(a.ms - b.ms) > 36 * 3600000) return false;
    const wa = wset(a.title), wb = wset(b.title);
    if (!wa.size || !wb.size) return false;
    let i = 0; wa.forEach(w => { if (wb.has(w)) i++; });
    return i / (wa.size + wb.size - i) >= 0.5;
  };
  const pool = [];
  [].concat(Array.isArray(D.NEWS) ? D.NEWS : [], Array.isArray(D.FEATURED) ? D.FEATURED : []).forEach((r, i) => {
    if (!isObj(r) || typeof r.title !== 'string' || !r.title.trim()) return;
    const ms = ISO_TZ.test(r.date || '') ? Date.parse(r.date) : -Infinity;
    pool.push({ i, src: r.src, title: r.title, ms: isNaN(ms) ? -Infinity : ms, url: typeof r.url === 'string' && /^https:\/\//i.test(r.url) ? r.url : '' });
  });
  pool.sort((a, b) => (a.ms === b.ms ? a.i - b.i : (b.ms > a.ms ? 1 : -1)));
  const kept = [];
  pool.forEach(it => {
    const d = kept.find(k => same(k, it));
    if (d) { if (!d.url && it.url) d.url = it.url; } else if (kept.length < 6) kept.push(it);
  });
  if (kept.length > 1 && kept.length % 2) kept.pop();
  if (kept.length < 4) warn('HERO(otomatis)', 'hanya ' + kept.length + ' headline unik dari NEWS + FEATURED; target 4-6 supaya hero bisa berputar');
  kept.forEach((k, n) => { if (!k.url) warn('HERO(otomatis)[' + n + ']', 'headline "' + k.title.slice(0, 50) + '" tidak punya url artikel; kartu hero tampil sebagai non-link. Isi url di NEWS/FEATURED'); });
  if (kept.length && kept[0].ms > -Infinity) {
    const ageH = (now - kept[0].ms) / 3600000;
    if (ageH > 72) warn('HERO(otomatis)', 'headline terbaru sudah ' + (ageH / 24).toFixed(1) + ' hari; hero tampak basi, cek apakah ada berita baru');
  }
}

/* ---------- TIMELINE ---------- */
arr('TIMELINE', { min: 1, max: 7 }).forEach((t, i) => {
  const w = 'TIMELINE[' + i + ']';
  str(w, t, 'title', { max: 140 }); str(w, t, 'desc', { max: 220 });
  iso(w, t, 'date'); url(w, t, 'url', 'extra'); str(w, t, 'outlet', { max: 40, required: false });
  if (t.src !== undefined) srcOk(w, t);
  known(w, t, ['date', 'title', 'desc', 'url', 'outlet', 'src']);
});
if (Array.isArray(D.TIMELINE) && D.TIMELINE.length < 7) warn('TIMELINE', 'hanya ' + D.TIMELINE.length + ' item; simpan 7 terbaru');

/* ---------- laporan ---------- */
const rel = path.relative(process.cwd(), file) || file;
warns.forEach(w => console.log('WARN  ' + w));
errors.forEach(e => console.log('ERROR ' + e));
console.log('\n' + rel + ': ' + errors.length + ' error, ' + warns.length + ' warning' + (strict ? ' (mode --strict)' : ''));
if (errors.length || (strict && warns.length)) { console.log('GAGAL — perbaiki dulu sebelum push.'); process.exit(1); }
console.log('OK — data.js lolos validasi.');
