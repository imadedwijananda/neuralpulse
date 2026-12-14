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
const NAMES = ['LAST_UPDATED', 'SOURCES', 'HERO_STATS', 'HERO', 'TICKER', 'FEATURED', 'NEWS', 'TIMELINE', 'SOURCE_LATEST'];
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
const url = (where, o, k, required) => {
  const v = o[k];
  if (v === undefined || v === null || v === '') { if (required) err(where + '.' + k, 'wajib diisi'); return; }
  if (typeof v !== 'string' || !/^https:\/\/[^\s/]+\.[^\s/]+/i.test(v)) { err(where + '.' + k, 'harus URL https:// yang valid (ditemukan ' + JSON.stringify(v) + ')'); return; }
  try { new URL(v); } catch (e) { err(where + '.' + k, 'URL tidak valid'); }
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
if (!isObj(D.SOURCES)) err('SOURCES', 'harus objek { id: {name, dot, url, count} }');
else {
  Object.keys(D.SOURCES).forEach(k => {
    const s = D.SOURCES[k], w = 'SOURCES.' + k;
    if (!/^[a-z0-9_-]+$/.test(k)) err(w, 'id lab hanya huruf kecil/angka/_/-');
    if (!isObj(s)) { err(w, 'harus objek'); return; }
    srcKeys.push(k);
    str(w, s, 'name', { max: 40 });
    if (typeof s.dot !== 'string' || !HEX.test(s.dot)) err(w + '.dot', 'harus warna hex #rgb atau #rrggbb, ditemukan ' + JSON.stringify(s.dot));
    url(w, s, 'url', true);
    if (!Number.isInteger(s.count) || s.count < 0) err(w + '.count', 'harus bilangan bulat >= 0');
    known(w, s, ['name', 'dot', 'url', 'count']);
  });
  if (srcKeys.length === 0) err('SOURCES', 'kosong');
}
const srcOk = (where, o) => {
  if (typeof o.src !== 'string' || o.src === '') { err(where + '.src', 'wajib diisi'); return; }
  if (!srcKeys.includes(o.src)) err(where + '.src', 'kunci "' + o.src + '" tidak ada di SOURCES (' + srcKeys.join(', ') + ')');
};

/* ---------- SOURCE_LATEST ---------- */
if (!isObj(D.SOURCE_LATEST)) err('SOURCE_LATEST', 'harus objek { id_lab: "teks" }');
else {
  Object.keys(D.SOURCE_LATEST).forEach(k => {
    if (!srcKeys.includes(k)) err('SOURCE_LATEST.' + k, 'kunci tidak ada di SOURCES');
    str('SOURCE_LATEST', D.SOURCE_LATEST, k, { max: 200 });
  });
  srcKeys.forEach(k => { if (!(k in D.SOURCE_LATEST)) warn('SOURCE_LATEST.' + k, 'belum ada baris terbaru untuk lab ini'); });
}

/* ---------- HERO_STATS / HERO ---------- */
arr('HERO_STATS', { exact: 3 }).forEach((s, i) => { const w = 'HERO_STATS[' + i + ']'; str(w, s, 'num', { max: 12 }); str(w, s, 'label', { max: 40 }); known(w, s, ['num', 'label']); });
arr('HERO', { exact: 2 }).forEach((h, i) => {
  const w = 'HERO[' + i + ']';
  str(w, h, 'label', { max: 30 }); str(w, h, 'title', { max: 90 }); str(w, h, 'desc', { max: 160 });
  iso(w, h, 'date'); url(w, h, 'url', false);
  if (/hari ini/i.test(h.label || '')) warn(w + '.label', 'label terikat waktu ("Hari Ini") akan basi; pakai label netral');
  known(w, h, ['label', 'title', 'desc', 'date', 'url']);
});

/* ---------- TICKER ---------- */
arr('TICKER', { min: 1, max: 12 }).forEach((t, i) => {
  const w = 'TICKER[' + i + ']';
  srcOk(w, t); str(w, t, 'text', { max: 160 }); iso(w, t, 'date');
  if ((String(t.text).match(/\*\*/g) || []).length % 2) err(w + '.text', 'penanda ** tidak berpasangan');
  if ((String(t.text).match(/\^\^/g) || []).length % 2) err(w + '.text', 'penanda ^^ tidak berpasangan');
  known(w, t, ['src', 'date', 'text']);
});

/* ---------- FEATURED ---------- */
arr('FEATURED', { exact: 3 }).forEach((f, i) => {
  const w = 'FEATURED[' + i + ']';
  srcOk(w, f); str(w, f, 'title', { max: 140 }); str(w, f, 'sum', { max: 340 });
  iso(w, f, 'date'); url(w, f, 'url', false);
  if (!Number.isInteger(f.read) || f.read < 1 || f.read > 30) err(w + '.read', 'menit baca harus bilangan bulat 1-30');
  if (f.tag !== undefined) str(w, f, 'tag', { max: 20, required: false });
  known(w, f, ['src', 'tag', 'date', 'read', 'title', 'sum', 'url']);
});

/* ---------- NEWS ---------- */
const newsItems = arr('NEWS', { min: 1, max: 24 });
newsItems.forEach((n, i) => {
  const w = 'NEWS[' + i + ']';
  srcOk(w, n);
  if (!ALLOWED_CAT.includes(n.cat)) err(w + '.cat', 'harus salah satu: ' + ALLOWED_CAT.join(', ') + '; ditemukan ' + JSON.stringify(n.cat));
  str(w, n, 'tag', { max: 20, required: false });
  str(w, n, 'title', { max: 140 }); str(w, n, 'sum', { max: 340 });
  iso(w, n, 'date'); url(w, n, 'url', false);
  if (n.hot !== undefined && typeof n.hot !== 'boolean') err(w + '.hot', 'harus true atau false');
  known(w, n, ['src', 'cat', 'tag', 'date', 'title', 'sum', 'url', 'hot']);
});
if (Array.isArray(D.NEWS) && D.NEWS.length < 18) warn('NEWS', 'hanya ' + D.NEWS.length + ' item; simpan 18-24 terbaru');
const seen = new Map();
newsItems.forEach((n, i) => { const k = String(n.title || '').trim().toLowerCase(); if (!k) return; if (seen.has(k)) warn('NEWS[' + i + '].title', 'judul sama dengan NEWS[' + seen.get(k) + ']'); else seen.set(k, i); });

/* ---------- TIMELINE ---------- */
arr('TIMELINE', { min: 1, max: 7 }).forEach((t, i) => {
  const w = 'TIMELINE[' + i + ']';
  str(w, t, 'title', { max: 140 }); str(w, t, 'desc', { max: 220 });
  iso(w, t, 'date'); url(w, t, 'url', false);
  known(w, t, ['date', 'title', 'desc', 'url']);
});
if (Array.isArray(D.TIMELINE) && D.TIMELINE.length < 7) warn('TIMELINE', 'hanya ' + D.TIMELINE.length + ' item; simpan 7 terbaru');

/* ---------- laporan ---------- */
const rel = path.relative(process.cwd(), file) || file;
warns.forEach(w => console.log('WARN  ' + w));
errors.forEach(e => console.log('ERROR ' + e));
console.log('\n' + rel + ': ' + errors.length + ' error, ' + warns.length + ' warning' + (strict ? ' (mode --strict)' : ''));
if (errors.length || (strict && warns.length)) { console.log('GAGAL — perbaiki dulu sebelum push.'); process.exit(1); }
console.log('OK — data.js lolos validasi.');
