'use strict';
/* Service worker : coquille de l'app en cache (démarrage instantané, ouverture hors ligne).
   Les API (horaires, Coran, radio, TV) passent toujours par le réseau. */
const CACHE = 'riamo-v1';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'i18n.js', 'adhkar.js', 'adhkar-i18n.js', 'mushaf.js', 'tv.js', 'ads.js', 'background.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;       // API externes : réseau direct
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
