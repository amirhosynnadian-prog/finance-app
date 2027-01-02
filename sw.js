const CACHE = 'fin-assistant-v11';
const FILES = ['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
const scope = self.registration.scope;
const known = new Set(FILES.map(path => new URL(path, scope).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll([...known].map(url => new Request(url, {cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (!name.startsWith('fin-assistant-') || name === CACHE) continue;
      const cache = await caches.open(name);
      for (const req of await cache.keys()) {
        if (known.has(req.url.split('?')[0])) await cache.delete(req);
      }
      if (!(await cache.keys()).length) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = request.url.split('?')[0];
  if (request.method !== 'GET' || !known.has(url)) return;
  event.respondWith((async () => {
    let response;
    try {
      response = await fetch(request, {cache:'no-cache'});
      if (response.ok) {
        try {
          const cache = await caches.open(CACHE);
          await cache.put(url, response.clone());
        } catch (_) { /* A full cache must not break online use. */ }
        return response;
      }
    } catch (_) { /* offline */ }
    const cached = await caches.match(url,{cacheName:CACHE});
    return cached || response || Response.error();
  })());
});
