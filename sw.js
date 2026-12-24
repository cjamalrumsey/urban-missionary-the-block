// Keeps the game on the player's device after the first visit, so it opens fast and survives a bad connection.
// The big files in assets/ are kept until the name below changes. If you ever replace a file in assets/, change the number.
const BIG = 'block-big-1', PAGE = 'block-page-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(K => Promise.all(K.filter(k => k.startsWith('block-') && k !== BIG && k !== PAGE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET') return; const here = u.origin === location.origin, big = here && u.pathname.includes('/assets/') || u.host === 'cdn.jsdelivr.net' || u.host === 'fonts.gstatic.com'; if (!here && !big) return;
  if (big) e.respondWith(caches.open(BIG).then(async c => { const hit = await c.match(q.url); if (hit) return hit; const r = await fetch(q); if (r.ok && r.status === 200) c.put(q.url, r.clone()).catch(() => { }); return r; }));
  else e.respondWith(caches.open(PAGE).then(async c => { try { const r = await fetch(q.url, { cache: 'no-cache', credentials: 'same-origin' }); if (r.ok) c.put(u.origin + u.pathname, r.clone()).catch(() => { }); return r; } catch (x) { const hit = await c.match(u.origin + u.pathname); if (hit) return hit; throw x; } }));
});
