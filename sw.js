const CACHE = 'dailyhuat-v24-2026-12-24-blessing-digital2';
const CORE = [
  './',
  'index.html',
  'blessing/',
  'ch1/blessing/',
  'ch2/blessing/',
  'manifest.webmanifest',
  'assets/app-icon-192.png',
  'assets/app-icon-512.png',
  'assets/icon-maskable-512.png',
  'assets/lockup.jpg',
  'assets/mascot-hero.jpg',
  'assets/blessing-paid-sample.jpg',
  'assets/social-cover.jpg',
  'assets/feel-cat.jpg',
  'assets/feel-koi.jpg',
  'assets/feel-pig.jpg',
  'assets/feel-wish.jpg'
];
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.allSettled(CORE.map((u) => cache.add(u))))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('index.html')))
    );
    return;
  }
  event.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
