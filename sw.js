/* Neural Pulse — service worker
   Konten (halaman, data.js, app.js, styles.css): network-first, jadi update harian langsung tampil.
   Cache hanya dipakai kalau offline atau jaringan terlalu lambat.
   Ikon, gambar, dan font: cache-first, jadi kalau ikon atau isi /assets diganti,
   naikkan VERSION di bawah (v3 -> v4) supaya cache lama dibuang.
   Kunci cache tidak memakai query string. */
const VERSION = 'v11';
const CACHE = 'neuralpulse-' + VERSION;
const NETWORK_TIMEOUT_MS = 6000;

const PRECACHE = [
  '/',
  '/index.html',
  '/styles.css',
  '/article.css',
  '/app.js',
  '/data.js',
  '/manifest.webmanifest',
  '/icons/favicon.svg',
  '/icons/favicon-32.png',
  '/icons/apple-touch-icon.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/assets/hero-orb.png'
];

// Berkas yang isinya berubah tiap hari atau tiap rilis: selalu coba jaringan dulu.
const NETWORK_FIRST_PATHS = new Set(['/', '/index.html', '/data.js', '/app.js', '/styles.css', '/article.css', '/radar.js', '/radar-video.js', '/radar-player.js', '/tools-directory.css', '/tools-directory.js', '/tools-directory-data.json', '/leaderboard.css', '/leaderboard.js', '/manifest.webmanifest']);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      // Satu berkas gagal tidak boleh menggagalkan install.
      Promise.all(PRECACHE.map((url) =>
        fetch(url, { cache: 'reload' })
          .then((res) => (res.ok ? cache.put(url, res) : null))
          .catch(() => null)
      ))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('neuralpulse-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Kunci cache tanpa query string, supaya data.js?v=1, ?v=2 tidak menambah entri baru.
function cacheKey(url) {
  return url.origin + url.pathname;
}

function isCacheable(res) {
  return res && res.ok && (res.type === 'basic' || res.type === 'cors');
}

function networkFirst(event, request, fallbackUrl) {
  const url = new URL(request.url);
  // Untuk berkas statis, lewati cache HTTP browser supaya data.js tidak pernah basi.
  const req = request.mode === 'navigate' ? request : new Request(request, { cache: 'no-cache' });
  const key = cacheKey(url);

  const fromNetwork = fetch(req).then((res) => {
    if (isCacheable(res)) {
      const copy = res.clone();
      event.waitUntil(caches.open(CACHE).then((c) => c.put(key, copy)));
    }
    return res;
  });
  // Kalau jaringan kalah di balapan timeout lalu gagal, jangan jadi unhandled rejection.
  fromNetwork.catch(() => {});

  const fromCache = () =>
    caches.match(key, { ignoreSearch: true }).then((hit) => hit || (fallbackUrl ? caches.match(fallbackUrl, { ignoreSearch: true }) : undefined));

  const timeout = new Promise((resolve) => setTimeout(() => resolve(null), NETWORK_TIMEOUT_MS));

  return Promise.race([fromNetwork, timeout.then(fromCache)])
    .then((res) => res || fromNetwork)
    .catch(() => fromCache().then((hit) => hit || Response.error()));
}

function cacheFirst(event, request) {
  const url = new URL(request.url);
  const key = url.origin === self.location.origin ? cacheKey(url) : request;
  return caches.match(key, { ignoreSearch: url.origin === self.location.origin }).then((hit) => {
    if (hit) return hit;
    return fetch(request).then((res) => {
      if (isCacheable(res)) {
        const copy = res.clone();
        event.waitUntil(caches.open(CACHE).then((c) => c.put(key, copy)));
      }
      return res;
    });
  });
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin) {
    if (url.pathname === '/sw.js') return; // biar browser yang urus update SW
    if (request.mode === 'navigate') {
      event.respondWith(networkFirst(event, request, ['/', '/index.html'].includes(url.pathname) ? '/index.html' : undefined));
      return;
    }
    if (NETWORK_FIRST_PATHS.has(url.pathname)) {
      event.respondWith(networkFirst(event, request));
      return;
    }
    if (url.pathname.startsWith('/icons/') || url.pathname.startsWith('/assets/')) {
      event.respondWith(cacheFirst(event, request));
      return;
    }
    return; // sisanya biarkan lewat jaringan biasa
  }

  // Font Google: cache-first, hanya respons CORS yang valid (bukan opaque).
  if (url.hostname === 'fonts.gstatic.com') {
    event.respondWith(cacheFirst(event, request));
  }
});



