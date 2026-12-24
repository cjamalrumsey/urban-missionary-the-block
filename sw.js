// Keeps the game on the player's device after the first visit, so it opens fast and survives a bad connection.
// The big files in assets/ are kept until the name below changes. If you ever replace a file in assets/, change the number.
const BIG = 'block-big-1', PAGE = 'block-page-1', GONE = ['kit_town.json'], PATIENCE = 1500;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('block-') && k !== BIG && k !== PAGE) await caches.delete(k);
  const c = await caches.open(BIG); for (const q of await c.keys()) if (GONE.some(n => q.url.endsWith(n))) await c.delete(q);
  await self.clients.claim();
})()));

const kind = u => u.origin === location.origin ? (u.pathname.includes('/assets/') ? BIG : PAGE) : ['cdn.jsdelivr.net', 'fonts.gstatic.com', 'fonts.googleapis.com'].includes(u.host) ? BIG : null;
const weak = new Set(); // visits that began on a weak signal: they run on the saved copy from start to finish, so old and new files never mix

async function big(url) {
  const c = await caches.open(BIG), hit = await c.match(url); if (hit) return hit;
  const r = await fetch(url, { credentials: 'omit' }); if (r.status === 200) c.put(url, r.clone()).catch(() => { }); return r;
}
/* the newest version when the signal is good, the saved one when it isn't */
async function page(e, u) {
  const c = await caches.open(PAGE), key = u.origin + u.pathname, hit = await c.match(key), first = e.request.mode === 'navigate', id = first ? e.resultingClientId : e.clientId;
  if (hit && weak.has(id)) return hit;
  const net = fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { if (r.ok && !weak.has(id)) c.put(key, r.clone()).catch(() => { }); return r; });
  if (!hit) return net;
  if (!first) return net.catch(() => hit);
  const r = await Promise.race([net.catch(() => null), new Promise(ok => setTimeout(ok, PATIENCE, null))]); if (r && r.status < 500) return r;
  weak.add(id); net.catch(() => 0); return hit;
}
self.addEventListener('fetch', e => { if (e.request.method !== 'GET') return; const u = new URL(e.request.url), k = kind(u); if (k) e.respondWith(k === BIG ? big(u.href) : page(e, u)); });

/* the first visit loads before this file is running, so the page sends a list of what it already has */
self.addEventListener('message', e => { if (Array.isArray(e.data)) e.waitUntil(Promise.all(e.data.map(async h => { try { const u = new URL(h), k = kind(u); if (!k) return; const c = await caches.open(k), key = k === BIG ? u.href : u.origin + u.pathname; if (await c.match(key)) return; const r = await fetch(u.href, { cache: 'force-cache', credentials: k === BIG ? 'omit' : 'same-origin' }); if (r.status === 200) await c.put(key, r); } catch { } }))); });
