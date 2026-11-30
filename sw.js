const CACHE_NAME = 'italian-house-v4';
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/css/main.css',
  './assets/css/story.css',
  './assets/js/main.js',
  './assets/js/pwa.js',
  './site/brand/favicon.ico',
  './site/brand/icon-32.png',
  './site/brand/icon-180.png',
  './site/brand/italian-logo-240.webp',
  './site/brand/italian-logo-360.webp',
  './site/brand/italian-mark-200.webp',
  './site/brand/italian-mark-navy-120.webp',
  './site/brand/italian-mark-navy-240.webp',
  './site/fonts/thmanyah-500.woff2',
  './site/fonts/thmanyah-400.woff2',
  './site/fonts/thmanyah-300.woff2',
  './site/fonts/thmanyah-700.woff2',
  './site/fonts/camel-400.woff2',
  './site/fonts/camel-300.woff2',
  './assets/companies/elsharkawy/logo.svg',
  './assets/companies/gizir/logo.svg',
  './assets/companies/lumberj/logo.svg',
  './assets/companies/citywood/logo.svg',
  './assets/companies/glomira/logo.svg',
  './assets/companies/crystalwood/logo.svg',
  './assets/companies/eurotouch/logo.svg',
  './storage/site-media/2026/09/339765f3812d639f8d74.1440.webp',
  './storage/site-media/2026/09/5773eeb7d23a147ad97f.1440.webp',
  './storage/site-media/2026/09/c1963db22f7f3fd77897.1440.webp',
  './storage/site-media/2026/09/a63fc627054dd12d685b.1440.webp',
  './storage/site-media/2026/09/d3160ba89d3012d61565.1440.webp',
  './storage/site-media/2026/09/917ac9f11820442d8852.jpg',
  './storage/site-media/2026/09/d7d9bb20edd23f925ef8.1440.webp',
  './storage/site-media/2026/09/efbc3e935bf416bee352.1440.webp',
  './storage/site-media/2026/09/d59b3608b6335cfe11d2.1440.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Pre-caching static assets');
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.warn('[SW] Pre-cache non-fatal warning:', err);
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('[SW] Deleting old cache:', key);
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200) {
          return networkResponse;
        }
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(req, responseToCache);
        });
        return networkResponse;
      }).catch(() => {
        if (req.headers.get('accept')?.includes('text/html')) {
          return caches.match('./index.html');
        }
      });
    })
  );
});
