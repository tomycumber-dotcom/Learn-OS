/* LEARN OS — Offline-First Service Worker (Cloudflare Pages / GitHub Ready) */
const CACHE_NAME = 'learn-os-paper-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/icons/icon.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/apple-touch-icon.png',
  './css/01-base.css',
  './css/02-layout.css',
  './css/03-components.css',
  './css/04-table-charts.css',
  './css/05-modals.css',
  './js/01-core.js',
  './js/02-state-storage.js',
  './js/03-render-ui.js',
  './js/04-modals-features.js',
  './js/05-media-scene.js',
  './js/06-tools-advanced.js',
  './js/07-events-boot.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
