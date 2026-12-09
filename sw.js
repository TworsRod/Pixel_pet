// Network first so updates show up straight away, cache as the offline fallback.
const C = 'pixel-pet-v42';
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'index.html', 'style.css', 'fonts/nunito-latin-wght-normal.woff2', 'fonts/fredoka-latin-500-normal.woff2', 'fonts/fredoka-latin-600-normal.woff2', 'fonts/jersey-15-latin-400-normal.woff2', 'fonts/jersey-10-latin-400-normal.woff2', 'logic.js', 'life.js', 'lifeui.js', 'world.js', 'tour.js', 'react.js', 'outing.js', 'garden.js', 'sprites.js', 'catalog.js', 'catalog2.js', 'catalog3.js', 'petpx.js', 'micro.js', 'sfx.js', 'net.js', 'push.js', 'config.js', 'core.js', 'play.js', 'arcade.js', 'fishing.js', 'hub.js', 'shop.js', 'social.js', 'extras.js', 'main.js', 'manifest.webmanifest', 'icons/icon-192.png']))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url), same = u.origin === location.origin; if (!same) return; // backend and push calls go straight through
  const stat = /\.(woff2|png|svg|webmanifest)$/.test(u.pathname);
  const net = () => fetch(e.request).then(r => { if (r.ok && same) { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); } return r; });
  if (stat) { // fonts and icons never change: answer from the cache at once, refresh quietly
    e.respondWith(caches.match(e.request).then(h => h || net())); e.waitUntil(net().catch(() => {})); return;
  }
  // code: network first so updates show straight away, but a slow connection falls back to the cache after 2.5s
  e.respondWith(Promise.race([net(), new Promise((_, no) => setTimeout(no, 2500))]).catch(() => caches.match(e.request).then(h => h || net())));
});
