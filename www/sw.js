const CACHE = 'fit-tracker-v15-training-diet-update';
const FILES = [
  './', './index.html', './styles.css', './app.js', './manifest.json',
  './assets/themes/energy-training.png', './assets/themes/energy-weight.png', './assets/themes/energy-nutrition.png', './assets/themes/energy-water.png',
  './assets/themes/hunter-training.png', './assets/themes/hunter-weight.png', './assets/themes/hunter-nutrition.png', './assets/themes/hunter-water.png',
  './assets/themes/afri-training.png', './assets/themes/afri-weight.png', './assets/themes/afri-nutrition.png', './assets/themes/afri-water.png'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
      const copy = response.clone();
      if (new URL(event.request.url).origin === location.origin) caches.open(CACHE).then(cache => cache.put(event.request, copy));
      return response;
    }).catch(() => caches.match('./index.html')))
  );
});
