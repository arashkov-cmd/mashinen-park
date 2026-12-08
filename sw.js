/* Машинен парк — работа без интернет.
   Пази копие на страницата на телефона: с интернет винаги взима най-новата версия,
   без интернет отваря запазената. Заявките към сървъра (Google) не минават оттук. */
const CACHE = 'mashinen-park-v1';
const FILES = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(r => {
      if (r && r.ok) {
        const copy = r.clone(), key = req.mode === 'navigate' ? 'index.html' : u.pathname.replace(/^.*\//, '') || 'index.html';
        caches.open(CACHE).then(c => c.put(key === '' ? 'index.html' : key, copy));
      }
      return r;
    }).catch(() => caches.match(req, { ignoreSearch: true })
      .then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : undefined))
      .then(r => r || new Response('Няма интернет', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })))
  );
});
