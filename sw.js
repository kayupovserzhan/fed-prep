// Service worker: всё приложение кэшируется при установке и работает офлайн.
// При изменении любого файла увеличь VERSION, чтобы телефоны получили обновление.
const VERSION = 'fedprep-v1';
const FILES = [
  './', './index.html', './manifest.webmanifest', './css/app.css',
  './js/store.js', './js/viz.js', './js/quiz.js', './js/app.js',
  './data/matrix.js', './data/js.js', './data/ts.js', './data/vue.js', './data/web.js', './data/tools.js',
  './data/backend.js', './data/arch.js', './data/ai.js', './data/mono.js', './data/testing.js', './data/extra.js',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Network-first: есть сеть → свежая версия (и обновляем кэш); нет сети или ответ дольше 3 с → кэш.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (cache) => {
    const network = fetch(e.request).then((res) => {
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    });
    network.catch(() => {}); // не оставлять unhandled rejection, если победил таймаут
    const timeout = new Promise((resolve) => setTimeout(resolve, 3000));
    try {
      const res = await Promise.race([network, timeout]);
      if (res) return res;
    } catch { /* офлайн */ }
    const cached = await cache.match(e.request, { ignoreSearch: true });
    return cached || network;
  }));
});
