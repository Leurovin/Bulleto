/* Bulleto — service worker (application hors ligne). Version 2.1.1 du 22/11/2026 10:19.
   Met en cache la coquille de l'application ; les échanges avec le serveur (API) ne passent jamais par le cache.
   À chaque nouvelle version : changez le numéro ci-dessous pour renouveler le cache. */
var VERSION = 'bulleto-3.8.0-021226-0950';
var COQUILLE = ['./', 'index.html', 'config.js', 'manifest.json', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(COQUILLE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (cles) {
    return Promise.all(cles.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;               // API et autres sites : réseau direct
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
    var reseau = fetch(req).then(function (r) {
      if (r && r.ok) { var copie = r.clone(); caches.open(VERSION).then(function (c) { c.put(req, copie); }); }
      return r;
    }).catch(function () { return hit || caches.match('index.html'); });
    return hit || reseau;                                    // réponse immédiate depuis le cache, mise à jour en arrière-plan
  }));
});
