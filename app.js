/* ============================================================
   Neural Pulse — App Logic
   Semua isi berita dibaca dari data.js. File ini hanya me-render.
   Data yang rusak tidak boleh mematikan halaman: tiap bagian punya
   try/catch sendiri dan menampilkan pesan kosong kalau datanya tidak ada.
   ============================================================ */

(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Data dari data.js (aman kalau ada yang hilang/rusak) ---------- */
  // Satu getter per nama: typeof menangkap variabel yang tidak ada, try/catch
  // menangkap variabel yang belum terinisialisasi (data.js error di tengah file).
  const isPlain = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const list = v => (Array.isArray(v) ? v.filter(isPlain) : []);
  const dict = v => {
    const out = {};
    if (isPlain(v)) Object.keys(v).forEach(k => { if (isPlain(v[k])) out[k] = v[k]; });
    return out;
  };
  const read = fn => { try { return fn(); } catch (e) { return undefined; } };
  const D = {
    SOURCES: dict(read(() => (typeof SOURCES !== 'undefined' ? SOURCES : window.SOURCES))),
    HERO_STATS: list(read(() => (typeof HERO_STATS !== 'undefined' ? HERO_STATS : window.HERO_STATS))),
    TICKER: list(read(() => (typeof TICKER !== 'undefined' ? TICKER : window.TICKER))),
    FEATURED: list(read(() => (typeof FEATURED !== 'undefined' ? FEATURED : window.FEATURED))),
    NEWS: list(read(() => (typeof NEWS !== 'undefined' ? NEWS : window.NEWS))),
    TIMELINE: list(read(() => (typeof TIMELINE !== 'undefined' ? TIMELINE : window.TIMELINE))),
    LAST_UPDATED: read(() => (typeof LAST_UPDATED !== 'undefined' ? LAST_UPDATED : window.LAST_UPDATED))
  };
  const MAX = { news: 24, ticker: 12, timeline: 7 };
  const CAT_LABEL = { model: 'Model', riset: 'Riset', produk: 'Produk', policy: 'Policy' };

  /* ---------- Helper: escape, warna, tanggal, waktu relatif ---------- */
  // Teks di data.js ditulis polos; di-escape di sini sebelum masuk HTML.
  // Hanya string/angka/boolean yang dipakai; objek atau array jadi kosong.
  const esc = v => {
    const t = typeof v;
    if (t !== 'string' && t !== 'number' && t !== 'boolean') return '';
    return String(v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };
  // Markup mini khusus ticker: **tebal** dan ^^angka naik^^
  const inline = v => esc(v)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\^\^(.+?)\^\^/g, '<span class="tick-up">$1</span>');
  // Hanya https. Selain itu (http, javascript:, data:, //host) dibuang.
  const safeUrl = u => (typeof u === 'string' && /^https:\/\//i.test(u.trim())) ? u.trim() : '';
  const DEFAULT_DOT = '#8e8e93';
  const safeDot = c => (typeof c === 'string' && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(c.trim())) ? c.trim() : DEFAULT_DOT;

  const MON_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const MON_LONG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const WITA_MS = 8 * 3600 * 1000; // Asia/Makassar = UTC+8, tanpa DST
  const DAY_MS = 86400000;
  const pad2 = n => String(n).padStart(2, '0');

  // 'YYYY-MM-DDTHH:mm[:ss][zona]' (atau 'YYYY-MM-DD') -> { ms, hasTime }. Tanpa zona = WITA.
  function parseISO(str) {
    if (typeof str !== 'string') return null;
    const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?(Z|[+-]\d{2}:?\d{2})?)?$/.exec(str.trim());
    if (!m) return null;
    const hasTime = m[4] !== undefined;
    let zone = m[7] || '+08:00';
    if (/^[+-]\d{4}$/.test(zone)) zone = zone.slice(0, 3) + ':' + zone.slice(3);
    const time = hasTime ? m[4] + ':' + m[5] + ':' + (m[6] || '00') : '00:00:00';
    const ms = Date.parse(m[1] + '-' + m[2] + '-' + m[3] + 'T' + time + zone);
    return isNaN(ms) ? null : { ms, hasTime };
  }
  // Komponen kalender dalam WITA
  function witaParts(ms) {
    const d = new Date(ms + WITA_MS);
    return { y: d.getUTCFullYear(), mo: d.getUTCMonth(), d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes() };
  }
  const dayNum = ms => Math.floor((ms + WITA_MS) / DAY_MS);

  // 'short' -> '05 Des 2026', 'long' -> '5 Desember 2026'
  function fmtDate(str, style) {
    const p = parseISO(str);
    if (!p) return '';
    const t = witaParts(p.ms);
    return style === 'long'
      ? t.d + ' ' + MON_LONG[t.mo] + ' ' + t.y
      : pad2(t.d) + ' ' + MON_SHORT[t.mo] + ' ' + t.y;
  }
  // 'baru saja', '14 jam lalu', 'kemarin', '4 hari lalu', '2 minggu lalu', '1 bulan lalu'
  // Tanggal di masa depan (salah ketik, beda jam) ditampilkan sebagai 'baru saja'.
  function relTime(str) {
    const p = parseISO(str);
    if (!p) return '';
    const now = Date.now();
    const diff = now - p.ms;
    if (p.hasTime) {
      if (diff < 5 * 60000) return 'baru saja';
      if (diff < 3600000) return Math.floor(diff / 60000) + ' menit lalu';
      if (diff < DAY_MS) return Math.floor(diff / 3600000) + ' jam lalu';
    }
    const days = dayNum(now) - dayNum(p.ms);
    if (days < 0) return 'baru saja';
    if (days === 0) return 'hari ini';
    if (days === 1) return 'kemarin';
    if (days < 14) return days + ' hari lalu';
    if (days < 30) return Math.floor(days / 7) + ' minggu lalu';
    if (days < 365) return Math.floor(days / 30) + ' bulan lalu';
    return Math.floor(days / 365) + ' tahun lalu';
  }

  // Urut tanggal terbaru dulu; tanggal sama atau rusak = urutan di file (rusak di akhir).
  function byDateDesc(items) {
    return items
      .map((item, i) => ({ item, i, t: (parseISO(item.date) || { ms: -Infinity }).ms }))
      .sort((a, b) => (a.t === b.t ? a.i - b.i : (b.t > a.t ? 1 : -1)))
      .map(x => x.item);
  }
  const FALLBACK_SRC = { name: '', dot: DEFAULT_DOT, url: '', count: 0 };
  const srcOf = key => (typeof key === 'string' && Object.prototype.hasOwnProperty.call(D.SOURCES, key)) ? D.SOURCES[key] : FALLBACK_SRC;
  const linkWrap = (url, html) => {
    const u = safeUrl(url);
    return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + html + '</a>' : html;
  };
  // Nama penerbit untuk "Sumber: ...": outlet > nama lab > nama host dari url.
  const outletOf = it => {
    if (typeof it.outlet === 'string' && it.outlet.trim()) return it.outlet.trim();
    const n = srcOf(it.src).name;
    if (n) return n;
    try { return new URL(safeUrl(it.url)).hostname.replace(/^www\./, ''); } catch (e) { return ''; }
  };
  const srcLine = it => { const n = outletOf(it); return n ? 'Sumber: ' + n : 'Sumber'; };
  const srcAttr = it => safeUrl(it.url)
    ? '<span class="meta-item src-line">' + esc(srcLine(it)) + ' <span aria-hidden="true">&#8599;</span></span>' : '';
  const empty = msg => '<p class="small empty-state">' + esc(msg) + '</p>';

  // Render satu bagian. Error atau data kosong -> pesan kecil, bagian lain tetap jalan.
  function section(name, el, emptyMsg, build) {
    if (!el) return;
    try {
      const html = build();
      el.innerHTML = html || empty(emptyMsg);
    } catch (e) {
      try { console.warn('[Neural Pulse] bagian "' + name + '" gagal dirender:', e); } catch (_) {}
      try { el.innerHTML = empty(emptyMsg); } catch (_) {}
    }
  }

  /* ---------- Nav mobile toggle ---------- */
  const navToggle = $('#navToggle');
  const navLinks = $('#navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.innerHTML = open ? '&times;' : '&#9776;';
    });
    // close menu when a link is clicked
    $$('#navLinks a').forEach(a =>
      a.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.innerHTML = '&#9776;';
      })
    );
  }

  /* ---------- Hero: headline AI terbaru (otomatis dari NEWS + FEATURED) ----------
     Tidak ada daftar hero tulisan tangan. Item terbaru dari NEWS dan FEATURED
     digabung, duplikat dibuang, lalu ditampilkan 2 kartu sekaligus dan berganti
     otomatis. Tiap kartu menaut ke artikel sumbernya. */
  const HERO_MAX = 6;          // jumlah headline yang diputar
  const HERO_PER_PAGE = 2;     // kartu per tampilan
  const HERO_INTERVAL = 6500;  // ms antar pergantian
  const HERO_FADE = 320;       // ms fade keluar sebelum isi diganti
  const HERO_SAME_WINDOW = 36 * 3600000;

  const wordSet = t => new Set(String(t || '').toLowerCase().split(/[^a-z0-9\u00c0-\uffff]+/).filter(Boolean));
  function sameStory(a, b) {
    if (a.url && b.url && a.url === b.url) return true;
    const ta = a.title.trim().toLowerCase();
    if (ta === b.title.trim().toLowerCase()) return true;
    if (a.src !== b.src) return false;
    if (isFinite(a.ms) && isFinite(b.ms) && Math.abs(a.ms - b.ms) > HERO_SAME_WINDOW) return false;
    const wa = wordSet(a.title), wb = wordSet(b.title);
    if (!wa.size || !wb.size) return false;
    let inter = 0;
    wa.forEach(w => { if (wb.has(w)) inter++; });
    return inter / (wa.size + wb.size - inter) >= 0.5;
  }
  function heroItems() {
    const pool = [];
    D.NEWS.concat(D.FEATURED).forEach((raw, i) => {
      if (typeof raw.title !== 'string' || !raw.title.trim()) return;
      const p = parseISO(raw.date);
      pool.push({
        i, src: raw.src, title: raw.title, sum: raw.sum, date: raw.date,
        ms: p ? p.ms : -Infinity, url: safeUrl(raw.url), cat: raw.cat, tag: raw.tag, outlet: raw.outlet
      });
    });
    pool.sort((a, b) => (a.ms === b.ms ? a.i - b.i : (b.ms > a.ms ? 1 : -1)));
    const kept = [];
    pool.forEach(it => {
      const dup = kept.find(k => sameStory(k, it));
      if (dup) {
        if (!dup.url && it.url) dup.url = it.url;
        if (!dup.cat && it.cat) dup.cat = it.cat;
        if (!dup.sum && it.sum) dup.sum = it.sum;
      } else if (kept.length < HERO_MAX) {
        kept.push(it);
      }
    });
    // Halaman penuh berisi 2 kartu; ganjil (>1) dibuang satu supaya tidak ada halaman setengah kosong.
    if (kept.length > 1 && kept.length % HERO_PER_PAGE) kept.pop();
    return kept;
  }

  function heroLabel(it, idx) {
    if (idx === 0) return 'Headline Terbaru';
    if (CAT_LABEL[it.cat]) return CAT_LABEL[it.cat];
    if (typeof it.tag === 'string' && it.tag && it.tag !== 'Headline') return it.tag;
    return 'Sorotan';
  }
  function heroCard(it, idx) {
    const href = it.url;
    const when = [fmtDate(it.date, 'long'), relTime(it.date)].filter(Boolean).join(' \u00b7 ');
    const body =
      '<div class="hn-label">' + esc(heroLabel(it, idx)) + '</div>' +
      '<div class="hn-title">' + esc(it.title) + '</div>' +
      (it.sum ? '<div class="hn-desc">' + esc(it.sum) + '</div>' : '') +
      '<div class="hn-foot"><span class="hn-time">' + esc(when) + '</span>' +
      (href ? '<span class="hn-hint">' + esc(srcLine(it)) + ' <span aria-hidden="true">&#8599;</span></span>' : '') +
      '</div>';
    if (!href) return '<div class="glass hero-note hero-card">' + body + '</div>';
    const aria = it.title + ' \u2014 ' + srcLine(it).toLowerCase() + ', terbuka di tab baru';
    return '<a class="glass hero-note hero-card hover-lift" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer"' +
      ' aria-label="' + esc(aria) + '">' + body + '</a>';
  }

  function initHeroCarousel(root, items) {
    const stage = $('.hero-stage', root);
    const dotsEl = $('.hero-dots', root);
    const pages = [];
    for (let i = 0; i < items.length; i += HERO_PER_PAGE) pages.push(items.slice(i, i + HERO_PER_PAGE));
    if (!stage || !dotsEl || pages.length < 2) return;

    const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const reduced = () => !!(mq && mq.matches);
    const dots = $$('button', dotsEl);
    let cur = 0, timer = 0, swapTimer = 0, hovering = false, focusing = false;

    const paint = n => {
      stage.innerHTML = pages[n].map((it, k) => heroCard(it, n * HERO_PER_PAGE + k)).join('');
      stage.classList.remove('is-out');
    };
    const mark = n => dots.forEach((d, k) => {
      if (k === n) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
    });
    function show(n, animate) {
      clearTimeout(swapTimer);
      cur = n;
      mark(n);
      if (!animate || reduced()) { paint(n); return; }
      stage.classList.add('is-out');
      swapTimer = setTimeout(() => paint(n), HERO_FADE);
    }
    function stop() { clearTimeout(timer); timer = 0; }
    function schedule() {
      stop();
      if (hovering || focusing || reduced() || document.hidden) return;
      timer = setTimeout(() => {
        stage.setAttribute('aria-live', 'off');
        show((cur + 1) % pages.length, true);
        schedule();
      }, HERO_INTERVAL);
    }

    dots.forEach((d, k) => d.addEventListener('click', () => {
      stage.setAttribute('aria-live', 'polite');
      show(k, true);
      schedule();
    }));
    const mouseLike = e => e.pointerType === 'mouse' || e.pointerType === 'pen';
    root.addEventListener('pointerenter', e => { if (mouseLike(e)) { hovering = true; stop(); } });
    root.addEventListener('pointerleave', e => { if (mouseLike(e)) { hovering = false; schedule(); } });
    root.addEventListener('focusin', () => { focusing = true; stop(); });
    root.addEventListener('focusout', e => {
      if (e.relatedTarget && root.contains(e.relatedTarget)) return;
      focusing = false; schedule();
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else schedule(); });
    if (mq) {
      const onMq = () => { if (reduced()) stop(); else schedule(); };
      if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
    }
    mark(0);
    schedule();
  }

  let heroList = [];
  section('hero', $('#heroSide'), 'Headline belum tersedia.', () => {
    heroList = heroItems();
    if (!heroList.length) return '';
    const first = heroList.slice(0, HERO_PER_PAGE).map((it, k) => heroCard(it, k)).join('');
    const pageCount = Math.ceil(heroList.length / HERO_PER_PAGE);
    let dots = '';
    if (pageCount > 1) {
      dots = '<div class="hero-dots" role="group" aria-label="Pilih headline">';
      for (let n = 0; n < pageCount; n++) {
        const from = n * HERO_PER_PAGE + 1, to = Math.min((n + 1) * HERO_PER_PAGE, heroList.length);
        dots += '<button type="button" aria-label="Tampilkan headline ' + from + (to > from ? ' dan ' + to : '') + ' dari ' + heroList.length + '"></button>';
      }
      dots += '</div>';
    }
    return '<div class="hero-carousel" role="region" aria-roledescription="carousel" aria-label="Headline AI terbaru">' +
      '<div class="hero-stage" aria-live="off">' + first + '</div>' + dots + '</div>';
  });
  if (heroList.length > HERO_PER_PAGE) {
    try { initHeroCarousel($('#heroSide .hero-carousel'), heroList); }
    catch (e) { try { console.warn('[Neural Pulse] carousel hero gagal dijalankan:', e); } catch (_) {} }
  }

  section('stats', $('#heroStats'), 'Statistik belum tersedia.', () =>
    D.HERO_STATS.slice(0, 3).map(s =>
      `<div class="stat"><div class="stat-num">${esc(s.num)}</div><div class="stat-label">${esc(s.label)}</div></div>`
    ).join(''));

  /* ---------- Ticker ---------- */
  section('ticker', $('#tickerTrack'), 'Berita terbaru belum tersedia.', () => {
    const items = byDateDesc(D.TICKER).slice(0, MAX.ticker);
    const build = copy => items.map(t => {
      const dot = safeDot(srcOf(t.src).dot);
      const u = safeUrl(t.url);
      const inner = '<span class="tick-dot" style="background:' + dot + ';box-shadow:0 0 8px ' + dot + '"></span><span>' + inline(t.text) + '</span>';
      const hide = copy ? ' aria-hidden="true"' : '';
      return u
        ? '<a class="tick-item tick-link" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer" title="' + esc(srcLine(t)) + '"' + (copy ? ' tabindex="-1"' : '') + hide + '>' + inner + '</a>'
        : '<div class="tick-item"' + hide + '>' + inner + '</div>';
    }).join('');
    // duplikasi untuk loop seamless (salinan kedua disembunyikan dari pembaca layar)
    return items.length ? build(false) + build(true) : '';
  });

  /* ---------- Sorotan Utama: [0] headline, [1..2] kartu samping ---------- */
  section('featured', $('#featuredGrid'), 'Sorotan utama belum tersedia.', () => {
    const [main, ...side] = D.FEATURED.slice(0, 3);
    const readMeta = f => (typeof f.read === 'number' || (typeof f.read === 'string' && f.read.trim() !== ''))
      ? `<span class="meta-item">&middot;</span><span class="meta-item">${esc(f.read)} menit baca</span>`
      : '';
    let html = '';
    if (main) {
      const s = srcOf(main.src);
      html += `
      <article class="glass featured-main hover-lift">
        <div class="featured-tag">${esc(main.tag || 'Headline')}</div>
        <h3>${linkWrap(main.url, esc(main.title))}</h3>
        <p>${esc(main.sum)}</p>
        <div class="meta">
          <span class="src-badge"><i style="--dot:${safeDot(s.dot)}"></i>${esc(s.name)}</span>
          <span class="meta-item">${esc(fmtDate(main.date, 'short'))}</span>
          ${readMeta(main)}
          ${srcAttr(main)}
        </div>
      </article>`;
    }
    if (side.length) {
      html += '<div class="side-stack">' + side.map(f => {
        const s = srcOf(f.src);
        return `
        <article class="glass side-card hover-lift">
          <div>
            <div class="src-badge"><i style="--dot:${safeDot(s.dot)}"></i>${esc(s.name)}</div>
            <h3>${linkWrap(f.url, esc(f.title))}</h3>
            <p>${esc(f.sum)}</p>
          </div>
          <div class="meta"><span class="meta-item">${esc(fmtDate(f.date, 'short'))}</span>${readMeta(f)}${srcAttr(f)}</div>
        </article>`;
      }).join('') + '</div>';
    }
    return html;
  });

  /* ---------- News grid ---------- */
  const grid = $('#newsGrid');

  function catPill(cat, tag, hot) {
    let cls = 'cat-pill';
    if (hot === true) cls += ' hot';
    else if (cat === 'produk') cls += ' tech';
    else if (cat === 'riset') cls += ' new';
    const label = (typeof tag === 'string' && tag) ? tag : (CAT_LABEL[cat] || '');
    return `<span class="${cls}">${esc(label)}</span>`;
  }

  function renderNews(filter) {
    const all = byDateDesc(D.NEWS).slice(0, MAX.news);
    const items = filter === 'all' ? all : all.filter(n => n.cat === filter);
    section('news', grid, all.length ? 'Tidak ada berita pada kategori ini.' : 'Berita belum tersedia.', () =>
      items.map(n => {
        const s = srcOf(n.src);
        const url = safeUrl(n.url);
        return `
      <article class="glass news-card hover-lift">
        <div class="nc-top">
          <span class="src-badge"><i style="--dot:${safeDot(s.dot)}"></i>${esc(s.name)}</span>
          ${catPill(n.cat, n.tag, n.hot)}
        </div>
        <h4 class="nc-title">${linkWrap(url, esc(n.title))}</h4>
        <p class="nc-sum">${esc(n.sum)}</p>
        <div class="nc-foot">
          <span class="nc-time">${esc(relTime(n.date))}</span>
          ${url ? '<span class="read-more src-line">' + esc(srcLine(n)) + ' <span aria-hidden="true">&#8599;</span></span>' : ''}
        </div>
      </article>`;
      }).join(''));
  }

  renderNews('all');

  const filterRow = $('#filterRow');
  if (filterRow) {
    filterRow.addEventListener('click', e => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      $$('.filter-btn', filterRow).forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderNews(btn.dataset.filter);
    });
  }

  /* ---------- Source chips ---------- */
  section('sources', $('#sourceGrid'), 'Daftar sumber belum tersedia.', () =>
    Object.keys(D.SOURCES).map(key => {
      const s = D.SOURCES[key];
      const mine = byDateDesc(D.NEWS.filter(n => n.src === key));
      const chipUrl = safeUrl(s.url);
      return `
      <${chipUrl ? 'a href="' + esc(chipUrl) + '" target="_blank" rel="noopener noreferrer"' : 'div'} class="source-chip" style="--dot:${safeDot(s.dot)}">
        <div class="sc-head">
          <span class="sc-dot"></span>
          <span class="sc-name">${esc(s.name)}</span>
        </div>
        <div class="sc-meta">${mine.length ? mine.length + ' berita di sini' : 'Belum ada berita di sini'}</div>
        <div class="sc-latest">${esc(mine.length ? mine[0].title : '')}</div>
      </${chipUrl ? 'a' : 'div'}>`;
    }).join(''));

  /* ---------- Kronologi ---------- */
  section('timeline', $('#timelineList'), 'Kronologi belum tersedia.', () =>
    byDateDesc(D.TIMELINE).slice(0, MAX.timeline).map(t => `
      <div class="tl-item">
        <div class="tl-date">${esc(fmtDate(t.date, 'short'))}</div>
        <div class="tl-title">${linkWrap(t.url, esc(t.title))}</div>
        <div class="tl-desc">${esc(t.desc)}</div>
        ${safeUrl(t.url) ? '<div class="tl-src">' + esc(srcLine(t)) + ' <span aria-hidden="true">&#8599;</span></div>' : ''}
      </div>`).join(''));

  /* ---------- Footer: terakhir diperbarui ---------- */
  try {
    const updatedEl = $('#lastUpdated');
    const upd = parseISO(D.LAST_UPDATED);
    if (updatedEl && upd) {
      const t = witaParts(upd.ms);
      updatedEl.textContent = 'Diperbarui ' + t.d + ' ' + MON_SHORT[t.mo] + ' ' + t.y + ', ' + pad2(t.h) + '.' + pad2(t.mi) + ' WITA';
      updatedEl.setAttribute('datetime', new Date(upd.ms).toISOString());
      updatedEl.hidden = false;
    }
  } catch (e) { /* footer opsional */ }

  /* ---------- Newsletter form ---------- */
  const form = $('#subForm');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const input = form.querySelector('input');
      const btn = form.querySelector('button');
      if (!input.value.trim()) return;
      btn.textContent = 'Terima kasih!';
      btn.style.background = '#30d158';
      btn.disabled = true;
      input.value = '';
      input.placeholder = 'Email tercatat — cek inbox kamu';
      setTimeout(() => {
        btn.textContent = 'Berlangganan';
        btn.style.background = '';
        btn.disabled = false;
        input.placeholder = 'email@kamu.com';
      }, 3200);
    });
  }

  /* ---------- Scroll reveal ---------- */
  const revealTargets = $$('.news-card, .source-chip, .tl-item, .side-card');
  if ('IntersectionObserver' in window && revealTargets.length) {
    revealTargets.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(18px)';
      el.style.transition = 'opacity .6s cubic-bezier(.4,0,.2,1), transform .6s cubic-bezier(.4,0,.2,1)';
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          setTimeout(() => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
          }, Math.min(i * 45, 320));
          io.unobserve(el);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    revealTargets.forEach(el => io.observe(el));
  }

  /* ---------- Nav shadow on scroll ---------- */
  const nav = $('.nav');
  if (nav) {
    const onScroll = () => {
      nav.style.borderBottomColor = window.scrollY > 20
        ? 'rgba(255,255,255,.12)'
        : 'rgba(255,255,255,.06)';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
})();

/* ---------- PWA: service worker (hanya kalau browser mendukung) ---------- */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function () {});
  });
}
