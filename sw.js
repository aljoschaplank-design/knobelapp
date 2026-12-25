// Macht das Knobelheft offline spielbar. Mit Netz kommt immer die neueste Fassung, ohne Netz die zuletzt geladene
const LAGER = 'knobelheft', DATEIEN = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(LAGER).then(c => c.addAll(DATEIEN))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || !q.url.startsWith(self.registration.scope)) return;
  const ziel = q.mode === 'navigate' ? './' : q;
  e.respondWith((async () => {
    const c = await caches.open(LAGER), alt = await c.match(ziel, { ignoreSearch: true });
    const netz = fetch(q.url, { cache: 'no-cache' }).then(r => { if (r.ok) e.waitUntil(c.put(ziel, r.clone())); return r; });
    // Bei schlechtem Netz nach 3 Sekunden mit der gespeicherten Fassung starten
    if (!alt) return netz; netz.catch(() => {}); return Promise.race([netz, new Promise(ok => setTimeout(ok, 3000, alt))]).then(r => r.ok ? r.clone() : alt, () => alt);
  })());
});
