// Kurvenkönig, Webapp-Fassung: legt das Spiel auf dem Gerät ab, damit es ohne Netz startet.
// Programmdateien werden beim Einrichten abgelegt, Fotos beim ersten Ansehen (oder über „Alle Fotos offline speichern“).
const STAND = '9ad200404f42bb40';
const ABLAGE = 'kurvenkoenig-' + STAND, BILDER = 'kurvenkoenig-bilder';
const DATEIEN = ['./', 'manifest.webmanifest', 'symbol-180.png', 'symbol-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(ABLAGE).then((c) => c.addAll(DATEIEN.map((d) => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('kurvenkoenig-') && k !== ABLAGE && k !== BILDER).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.includes('/bilder/')) {
    e.respondWith(caches.open(BILDER).then((c) => c.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request).then((n) => { if (n.ok) c.put(e.request, n.clone()); return n; }))));
    return;
  }
  const ziel = e.request.mode === 'navigate' || u.pathname.endsWith('/index.html') ? './' : e.request;
  e.respondWith(caches.open(ABLAGE).then((c) => c.match(ziel, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
