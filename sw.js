// Minimal service worker: makes the app installable and keeps the shell available offline.
// shortcut: cache-first on the shell only, switch to versioned caching when real assets arrive.
const C='pixel-pet-v1',F=['./','index.html','manifest.webmanifest','icons/icon-192.png'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));
