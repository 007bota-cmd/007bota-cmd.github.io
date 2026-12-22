// Страница: сначала сеть, чтобы новая версия приходила сразу. Без интернета берём последнюю сохранённую.
// Песни и кадры (songs/, pov/): сначала сохранённое, у новой версии файла новое имя. Список подставляет build.py.
const C = 'shinzaki-1', A = 'shinzaki-files', LIST = ["pov/bridge.ae3f7ada.json", "pov/chase.a3627876.json", "pov/coin1.43606c11.json", "pov/coin2.745e1fff.json", "pov/desk.049de072.json", "pov/end.1a03db00.json", "pov/fists.caa7648c.json", "pov/hero.090352e9.json", "pov/hero0.9c8a6232.json", "pov/hero1.ea2a106f.json", "pov/hero2.abd582d8.json", "pov/hero3.a844c3fc.json", "pov/meet.c1c328ad.json", "pov/phone.04ff7c00.json", "pov/roof.2b321eb2.json", "pov/roofn.88bde823.json", "pov/thugs.8d1918f3.json", "pov/walk.e29db91c.json", "songs/asphalt.a7f7a1bc.mp3", "songs/fonar.9486f7c8.mp3", "songs/gimn.5b66ac49.mp3", "songs/neon.04e42889.mp3"];
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(A), ok = new Set(LIST.map(f => new URL(f, self.registration.scope).href));
  for (const r of await c.keys()) if (!ok.has(r.url)) await c.delete(r);
  const old = await caches.open(C);
  for (const r of await old.keys()) if (/\/(songs|pov)\//.test(r.url)) await old.delete(r);
  await self.clients.claim();
})()));
// страница через 20 секунд просит докачать всё остальное, по одному файлу, чтобы игра работала без интернета
self.addEventListener('message', e => {
  if (e.data !== 'assets') return;
  e.waitUntil((async () => {
    const c = await caches.open(A);
    for (const f of LIST) try {
      const u = new URL(f, self.registration.scope).href;
      if (!await c.match(u)) { const r = await fetch(u); if (r.status !== 200) return; await c.put(u, r); }
    } catch (x) { return; }
  })());
});
const asset = async e => {
  const c = await caches.open(A), hit = await c.match(e.request.url);
  if (hit) return hit;
  const r = await fetch(e.request);
  if (r.status === 200) { const k = r.clone(); e.waitUntil(c.put(e.request.url, k)); }
  return r;
};
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/^\/(songs|pov)\//.test(u.pathname) && !e.request.headers.has('range')) {
    e.respondWith(asset(e));
    return;
  }
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.status === 200) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(u.pathname, k))); }
    return r;
  }).catch(() => caches.open(C).then(c => c.match(u.pathname)).then(r => r || Response.error())));
});
