/* Önce ağ, çevrimdışıyken önbellek */
const CACHE = 'izsayfa-1';
const SHELL = ['./', 'manifest.webmanifest', 'icon-192.png', 'gizlilik.html'];
const CDN = ['https://cdnjs.cloudflare.com/ajax/libs/Sortable/1.15.6/Sortable.min.js', 'https://www.gstatic.com/firebasejs/12.19.0/firebase-app-compat.js', 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth-compat.js', 'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore-compat.js'];
const HOSTS = ['www.gstatic.com', 'cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(SHELL);
    await Promise.all(CDN.map(u => fetch(u, { mode: 'no-cors' }).then(r => c.put(u, r)).catch(() => {})));
  }));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const own = url.origin === location.origin && url.pathname.startsWith(new URL('./', location).pathname);
  if (e.request.method !== 'GET' || !(own || HOSTS.includes(url.hostname))) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok || r.type === 'opaque') {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: own })) || Response.error()));
});
