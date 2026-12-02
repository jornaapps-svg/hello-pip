// Service worker: red primero, caché como respaldo (funciona sin conexión tras la primera visita).
const CACHE = 'hellopip-v4';
const SHELL = [
  './', './index.html', './styles.css', './games.css', './app.js', './manifest.webmanifest', './icon.svg',
  './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png',
  './js/core.js', './js/content.js', './js/catalog.js', './js/instructions.js',
  ...['common', 'quiz', 'truefalse', 'memory', 'match', 'sort', 'sequence', 'spell', 'hangman', 'walkers', 'puzzle', 'arcade', 'snake', 'maze', 'count', 'simon']
    .map(g => `./js/games/${g}.js`),
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
