// Service Worker for My Safety Island — enables offline classroom/home use
var CACHE_NAME = 'msi-offline-v9';
var FALLBACK_CORE = [
  './',
  'test-mini13.html',
  'manifest.webmanifest',
  'new-ui.css',
  'css/app.css',
  'games.js',
  'crumbs.js',
  'icons.js',
  'offline-assets.json'
];

function toUrl(rel) {
  return encodeURI(rel);
}

self.addEventListener('install', function(event) {
  event.waitUntil(
    fetch('offline-assets.json')
      .then(function(res) { return res.ok ? res.json() : null; })
      .catch(function() { return null; })
      .then(function(manifest) {
        var list = FALLBACK_CORE.slice();
        if (manifest && Array.isArray(manifest.core)) {
          list = ['./'].concat(manifest.core);
        }
        return caches.open(CACHE_NAME).then(function(cache) {
          var failures = 0;
          return Promise.all(list.map(function(rel) {
            return cache.add(toUrl(rel)).catch(function() { failures++; return null; });
          })).then(function() {
            if (failures > 0) {
              return caches.delete(CACHE_NAME).then(function() {
                throw new Error('Core offline cache incomplete');
              });
            }
          });
        });
      })
      .then(function() { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(keys.map(function(k) {
        if (k.indexOf('msi-offline-') === 0 && k !== CACHE_NAME) {
          return caches.delete(k);
        }
      }));
    }).then(function() { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/api/') !== -1 || /\/team(?:\.html)?$/.test(url.pathname)) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(function(res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function(c) { c.put(req, copy); }).catch(function() {});
        }
        return res;
      }).catch(function() {
        return caches.match(req).then(function(hit) {
          return hit || caches.match('./') || caches.match('test-mini13.html');
        });
      })
    );
    return;
  }

  // Network-first with cache fallback: live code updates load fresh; cache serves when offline
  event.respondWith(
    fetch(req).then(function(res) {
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function(c) { c.put(req, copy); }).catch(function() {});
      }
      return res;
    }).catch(function() {
      return caches.match(req, { ignoreSearch: false });
    })
  );
});
