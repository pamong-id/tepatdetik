const CACHE = 'titis-p12';
const FILES = ['./', './index.html', './ruang.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './font.woff2', './voice8.json', './voice8.bin'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => (k.startsWith('titis-') || k.startsWith('tepatdetik-')) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // suara dan huruf jarang berubah: ambil dari simpanan dulu supaya langsung siap
  if (/\/(voice\d*\.(bin|json)|font\.woff2)$/.test(u.pathname)) { e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, {ignoreSearch: true})).then((m) => m || fetch(e.request))); return; }
  e.respondWith(fetch(e.request, {cache: 'no-cache'}).then((r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then((ca) => ca.put(e.request, c)); } return r; }).catch(() => caches.open(CACHE).then((c) => c.match(e.request, {ignoreSearch: true}).then((m) => m || c.match('./index.html')))));
});
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then((l) => { const w = l.find((c) => c.url.startsWith(self.registration.scope)); return w ? w.focus() : self.clients.openWindow('./'); })); });
