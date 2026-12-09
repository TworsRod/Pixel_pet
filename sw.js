// Network first so updates show up straight away, cache as the offline fallback.
const C = 'pixel-pet-v40';
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'index.html', 'style.css', 'fonts/jersey-15-latin-400-normal.woff2', 'fonts/jersey-10-latin-400-normal.woff2', 'logic.js', 'life.js', 'lifeui.js', 'world.js', 'tour.js', 'react.js', 'outing.js', 'garden.js', 'sprites.js', 'catalog.js', 'catalog2.js', 'catalog3.js', 'petpx.js', 'micro.js', 'sfx.js', 'net.js', 'push.js', 'config.js', 'core.js', 'play.js', 'arcade.js', 'fishing.js', 'hub.js', 'shop.js', 'social.js', 'extras.js', 'main.js', 'manifest.webmanifest', 'icons/icon-192.png']))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
