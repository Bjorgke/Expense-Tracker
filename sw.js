// Opens instantly from the phone's own copy, then quietly fetches any newer version for next time.
const CACHE = 'expenses-app', EXTRAS = ['manifest.webmanifest', 'app-icon-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => {
  await c.add('./');
  // A missing icon must not stop the app from working offline.
  await Promise.allSettled(EXTRAS.map(f => c.add(f)));
}).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const key = e.request.mode === 'navigate' ? './' : e.request;
    const hit = await c.match(key);
    const fresh = fetch(e.request, {cache: 'no-cache'}).then(async r => { if (r.ok) await c.put(key, r.clone()); return r; });
    if (!hit) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return hit;
  }));
});
