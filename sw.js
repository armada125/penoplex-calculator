const CACHE = 'penoplex-v49';
const PRECACHE = ['./','./index.html','./penoplex.html','./convert.html','./instruction.html','./logistics.html','./nomenclature.html','./ocr-patch.js','./brand.js','./excel-1c.js','./utf8-fix.js','./more-vody.mp3'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return Promise.all(PRECACHE.map(function (u) { return c.add(u).catch(function () {}); })); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) { return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});

function injectPatches(html, withTransfer) {
  if (withTransfer && html.indexOf('transfer.js') === -1 && html.indexOf('</body>') !== -1) html = html.replace('</body>', '<script src="transfer.js?v=2"></script></body>');
  if (html.indexOf('ocr-patch.js') === -1 && html.indexOf('</body>') !== -1) html = html.replace('</body>', '<script src="ocr-patch.js?v=7"></script></body>');
  if (html.indexOf('brand.js') === -1 && html.indexOf('</body>') !== -1) html = html.replace('</body>', '<script src="brand.js?v=6"></script></body>');
  if (html.indexOf('excel-1c.js') === -1 && html.indexOf('</body>') !== -1) html = html.replace('</body>', '<script src="excel-1c.js?v=4"></script></body>');
  if (html.indexOf('utf8-fix.js') === -1 && html.indexOf('</body>') !== -1) html = html.replace('<head>', '<head><script src="utf8-fix.js?v=1"></script>');
  return html;
}

function htmlHeaders(res) {
  var h = new Headers(res.headers);
  h.set('Content-Type', 'text/html; charset=utf-8');
  return h;
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  if (req.url.indexOf('googletagmanager') !== -1 || req.url.indexOf('google-analytics') !== -1) return;

  if (req.mode === 'navigate') {
    var isConvert = /convert\.html(\?|$)/.test(req.url);
    var isHome = /\/(\?|$)|index\.html(\?|$)/.test(req.url);
    e.respondWith(fetch(req).then(function (res) {
      if (!res || !res.ok) return res;
      return res.text().then(function (html) { return new Response(injectPatches(html, isConvert || isHome), { status: res.status, statusText: res.statusText, headers: htmlHeaders(res) }); });
    }).catch(function () { return caches.match(req).then(function (r) { return r || caches.match('./index.html'); }); }));
    return;
  }

  if (/\.html(\?|$)/.test(req.url)) {
    e.respondWith(fetch(req).then(function (res) {
      return res.arrayBuffer().then(function (buf) {
        var html = new TextDecoder('utf-8').decode(buf);
        var out = new Response(html, { status: res.status, statusText: res.statusText, headers: htmlHeaders(res) });
        caches.open(CACHE).then(function (c) { c.put(req, out.clone()); });
        return out;
      });
    }).catch(function () { return caches.match(req); }));
    return;
  }

  if (/transfer\.js(\?|$)/.test(req.url) || /ocr-patch\.js(\?|$)/.test(req.url) || /brand\.js(\?|$)/.test(req.url) || /excel-1c\.js(\?|$)/.test(req.url) || /utf8-fix\.js(\?|$)/.test(req.url)) {
    e.respondWith(fetch(req).then(function (res) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); return res; }).catch(function () { return caches.match(req); }));
    return;
  }

  e.respondWith(caches.match(req).then(function (cached) {
    if (cached) return cached;
    return fetch(req).then(function (res) { if (res && (res.status === 200 || res.status === 304 || res.type === 'opaque')) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); } return res; }).catch(function () { return cached; });
  }));
});
