// Офлайн-кеш застосунку. Змініть VERSION після оновлення файлів.
const VERSION = 'trenlog-v8';
const FILES = ['./', 'index.html', 'styles.css', 'data.js', 'figures.js', 'app.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];

// cache: 'reload' — брати файли з мережі, а не зі старого кешу браузера.
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Спершу мережа (щоб завжди була свіжа версія), без інтернету — кеш.
// Якщо мережа не відповідає 4 секунди, одразу показуємо кеш.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const net = fetch(req, { cache: 'no-cache' }).then(r => {
      if (r.ok) cache.put(req, r.clone());
      return r;
    });
    net.catch(() => {});
    const timeout = new Promise(res => setTimeout(res, 4000));
    try {
      const r = await Promise.race([net, timeout]);
      if (r) return r;
    } catch (_) { /* немає мережі */ }
    const cached = await cache.match(req, { ignoreSearch: true });
    return cached || net;
  })());
});
