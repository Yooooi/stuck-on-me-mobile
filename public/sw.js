const CACHE_NAME = 'stuck-on-me-3d-v26';
const ASSETS = [
  '/',
  '/index.html',
  '/style.css?v=25',
  '/vendor/three.min.js',
  '/vendor/card-shapes.js?v=13',
  '/three-kingdoms-art.js?v=19',
  '/dish-art.js?v=23',
  '/pet-art.js?v=24',
  '/skin-art.js?v=26',
  '/card-art.js?v=25',
  '/puppets.js?v=13',
  '/portraits.webp',
  '/scene3d.js?v=16',
  '/app.js?v=25',
  '/manifest.json',
  '/icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.pathname.startsWith('/ws') || url.pathname.startsWith('/api')) {
    return;
  }
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
