const M = 'moves-1', V = 'xvii-__V__', F = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png', /*FILES*/];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => (x.startsWith('xvii-') || x.startsWith('moves-')) && x !== V && x !== M).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => caches.match('./'))); else e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(n => {
    // the 3D parts are kept once seen, so a workout works without signal
    const at = u.pathname.includes('/3d/') ? M : u.pathname.includes('/assets/') ? V : ''; if (at && n.ok) { const c = n.clone(); e.waitUntil(caches.open(at).then(k => k.put(e.request, c)).catch(() => {})); } return n; }))); });
