/* ============================================================
   Neural Pulse — App Logic
   ============================================================ */

(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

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

  /* ---------- Ticker ---------- */
  const tickerTrack = $('#tickerTrack');
  if (tickerTrack) {
    const html = TICKER.map(t => {
      const s = SOURCES[t.src] || { dot: '#0a84ff', name: '' };
      return `<div class="tick-item"><span class="tick-dot" style="background:${s.dot};box-shadow:0 0 8px ${s.dot}"></span><span>${t.text}</span></div>`;
    }).join('');
    // duplikasi untuk loop seamless
    tickerTrack.innerHTML = html + html;
  }

  /* ---------- News grid ---------- */
  const grid = $('#newsGrid');
  const CAT_LABEL = { model: 'Model', riset: 'Riset', produk: 'Produk', policy: 'Policy' };

  function catPill(cat, tag, hot) {
    let cls = 'cat-pill';
    if (hot) cls += ' hot';
    else if (cat === 'produk') cls += ' tech';
    else if (cat === 'riset') cls += ' new';
    return `<span class="${cls}">${tag || CAT_LABEL[cat]}</span>`;
  }

  function renderNews(filter) {
    if (!grid) return;
    const list = filter === 'all' ? NEWS : NEWS.filter(n => n.cat === filter);
    if (!list.length) {
      grid.innerHTML = `<p class="small">Tidak ada berita pada kategori ini.</p>`;
      return;
    }
    grid.innerHTML = list.map(n => {
      const s = SOURCES[n.src];
      return `
      <article class="glass news-card hover-lift">
        <div class="nc-top">
          <span class="src-badge"><i style="--dot:${s.dot}"></i>${s.name}</span>
          ${catPill(n.cat, n.tag, n.hot)}
        </div>
        <h4 class="nc-title"><a href="${s.url}" target="_blank" rel="noopener">${n.title}</a></h4>
        <p class="nc-sum">${n.sum}</p>
        <div class="nc-foot">
          <span class="nc-time">${n.time}</span>
          <a href="${s.url}" target="_blank" rel="noopener" class="read-more">Sumber &rarr;</a>
        </div>
      </article>`;
    }).join('');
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
  const sourceGrid = $('#sourceGrid');
  if (sourceGrid) {
    sourceGrid.innerHTML = Object.entries(SOURCES).map(([key, s]) => `
      <a class="source-chip" href="${s.url}" target="_blank" rel="noopener" style="--dot:${s.dot}">
        <div class="sc-head">
          <span class="sc-dot"></span>
          <span class="sc-name">${s.name}</span>
        </div>
        <div class="sc-meta">${s.count} artikel dipantau</div>
        <div class="sc-latest">${SOURCE_LATEST[key] || ''}</div>
      </a>`).join('');
  }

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
