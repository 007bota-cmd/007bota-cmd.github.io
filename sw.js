// Сначала сеть, чтобы новая версия приходила сразу. Без интернета берём последнюю сохранённую.
const C = 'shinzaki-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.status === 200) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(u.pathname, k))); }
    return r;
  }).catch(() => caches.open(C).then(c => c.match(u.pathname)).then(r => r || Response.error())));
});
