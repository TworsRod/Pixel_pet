// Network first so updates show up straight away, cache as the offline fallback.
const C = 'pixel-pet-v72';
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'index.html', 'style.css', 'fonts/nunito-latin.woff2', 'fonts/press-start-2p-latin.woff2', 'fonts/vt323-latin.woff2', 'fonts/jersey-15-latin-400-normal.woff2', 'fonts/pixelify-sans-latin-wght-normal.woff2', 'fonts/jersey-10-latin-400-normal.woff2', 'logic.js', 'life.js', 'lifeui.js', 'world.js', 'tour.js', 'news.js', 'react.js', 'outing.js', 'garden.js', 'sprites.js', 'catalog.js', 'catalog2.js', 'catalog3.js', 'petpx.js', 'micro.js', 'sfx.js', 'net.js', 'push.js', 'config.js', 'core.js', 'play.js', 'arcade.js', 'fishing.js', 'hub.js', 'shop.js', 'social.js', 'extras.js', 'says.js', 'more1.js', 'more2.js', 'more3.js', 'more4.js', 'more5.js', 'main.js', 'manifest.webmanifest', 'icons/icon-192.png']))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url), same = u.origin === location.origin; if (!same) return; // backend and push calls go straight through
  const stat = /\.(woff2|png|svg|webmanifest)$/.test(u.pathname);
  const net = () => fetch(e.request).then(r => { if (r.ok && same) { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); } return r; });
  if (stat) { e.respondWith(caches.match(e.request).then(h => h || net())); return; } // fonts and icons change only with a new cache name, so no refetch on every launch
  // code: network first so updates show straight away, but a slow connection falls back to the cache after 2.5s
  e.respondWith(Promise.race([net(), new Promise((_, no) => setTimeout(no, 2500))]).catch(() => caches.match(e.request).then(h => h || net())));
});
