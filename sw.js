// Guarda la pantalla de fichar en el móvil para que se abra aunque no haya cobertura.
const CACHE = 'fichajes-v1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const clave = u.origin + u.pathname;
    try {
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), 6000);
      const r = await fetch(u.href, { signal: ctl.signal, cache: 'no-store' });
      clearTimeout(t);
      if (r.ok) cache.put(clave, r.clone());
      return r;
    } catch (err) {
      return (await cache.match(clave)) || (await cache.match(e.request, { ignoreSearch: true })) ||
        (await cache.match('./')) || Response.error();
    }
  })());
});
