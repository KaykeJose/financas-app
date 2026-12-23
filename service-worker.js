const CACHE_NAME = 'financas-cache-v3';
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './three.min.js', './sortable.min.js'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

// Busca sempre a versão mais nova; usa a cópia salva só sem internet.
// Os dados do Supabase nunca passam pelo cache: uma cópia velha poderia ser salva por cima da atual.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).hostname.endsWith('supabase.co')) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        const clone = response.clone();
        event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, clone)).catch(() => {}));
        return response;
      })
      .catch(() => caches.match(request))
  );
});
