// Service Worker for My Safety Island — enables offline classroom/home use
var CACHE_NAME = 'msi-offline-v25';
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
    fetch(new Request('offline-assets.json', { cache: 'reload' }))
      .then(function(res) { return res.ok ? res.json() : null; })
      .catch(function() { return null; })
      .then(function(manifest) {
        var list = FALLBACK_CORE.slice();
        if (manifest && Array.isArray(manifest.core)) {
          list = ['./'].concat(manifest.core);
        }
        var fetched = [];
        return Promise.all(list.map(function(rel) {
          var u = toUrl(rel);
          return fetch(new Request(u, { cache: 'reload' })).then(function(res) {
            if (!res || !res.ok) throw new Error('Core offline cache incomplete');
            fetched.push({ url: u, response: res });
          });
        })).then(function() {
          return caches.open(CACHE_NAME).then(function(cache) {
            return Promise.all(fetched.map(function(item) {
              return cache.put(item.url, item.response);
            })).catch(function(err) {
              return caches.delete(CACHE_NAME).then(function() { throw err; });
            });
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
        if (res && res.ok && !url.search) {
          // Cache only query-less navigations so the cache does not grow with query strings
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function(c) { c.put(new Request(url.pathname), copy); }).catch(function() {});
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
      if (res && res.status === 200 && !url.search) {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function(c) { c.put(new Request(url.pathname), copy); }).catch(function() {});
      }
      return res;
    }).catch(function() {
      return caches.match(req, { ignoreSearch: false });
    })
  );
});
