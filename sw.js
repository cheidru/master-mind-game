// Bump the release when the app shell changes. Keep open rounds on the same release.
const scope = self.registration.scope;
const prefix = 'master-mind:' + scope + ':';
const cacheName = prefix + '12';
const files = [
  './', './index.html', './style.css', './manifest.webmanifest',
  './js/index.js', './js/engine.mjs', './js/studio.js', './js/wand.js',
  './assets/fonts/Forum-Regular.ttf', './assets/fonts/Inter-Regular.ttf', './assets/audio/tap.ogg',
  ...['app-180.png', 'app-192.png', 'app-512.png', 'wordmark.png', 'walnut.webp',
      'metals.webp', 'stones.webp', 'crystal.webp', 'organic.webp', 'wand.png', 'red-granite.svg', 'aztec-reliefs.webp', 'aztec-frieze.webp'].map(name => './assets/img/' + name),
];
const urls = new Set(files.map(file => new URL(file, scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll([...urls].map(url => new Request(url, { cache: 'reload' })))));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  url.search = '';
  if (request.method !== 'GET' || !urls.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(url.href);
    return cached || fetch(request);
  })());
});
