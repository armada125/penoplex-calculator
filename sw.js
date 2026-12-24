const CACHE = 'penoplex-v67';
const PRECACHE = ['./','./index.html','./penoplex.html','./convert.html','./instruction.html','./logistics.html','./nomenclature.html','./ocr-patch.js','./spec-ocr.js','./spec-parser.js','./version.js','./brand.js','./geo-fix.js','./excel-1c.js','./more-vody.mp3'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return Promise.all(PRECACHE.map(function (u) { return c.add(u).catch(function () {}); })); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) { return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});

function addBeforeEnd(html, src) {
  var i = html.lastIndexOf('</body>');
  if (i === -1) return html;
  return html.slice(0, i) + '<script src="' + src + '"></script>' + html.slice(i);
}

function injectPatches(html, withTransfer, isRegistry, isConvert) {
  if (withTransfer && html.indexOf('src="transfer.js') === -1) html = addBeforeEnd(html, 'transfer.js?v=2');
  if (!isRegistry && html.indexOf('src="ocr-patch.js') === -1) html = addBeforeEnd(html, 'ocr-patch.js?v=10');
  if (isConvert && html.indexOf('src="spec-ocr.js') === -1) html = addBeforeEnd(html, 'spec-ocr.js?v=2');
  if (isConvert && html.indexOf('src="version.js') === -1) html = addBeforeEnd(html, 'version.js?v=1');
  if (html.indexOf('src="brand.js') === -1) html = addBeforeEnd(html, 'brand.js?v=12');
  if (!isRegistry && html.indexOf('src="geo-fix.js') === -1) html = addBeforeEnd(html, 'geo-fix.js?v=1');
  if (!isRegistry && html.indexOf('src="excel-1c.js') === -1) html = addBeforeEnd(html, 'excel-1c.js?v=5');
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
    var isRegistry = /nomenclature\.html(\?|$)/.test(req.url);
    e.respondWith(fetch(req).then(function (res) {
      if (!res || !res.ok) return res;
      return res.arrayBuffer().then(function (buf) {
        var html = new TextDecoder('utf-8').decode(buf);
        return new Response(injectPatches(html, isConvert || isHome, isRegistry, isConvert), { status: res.status, statusText: res.statusText, headers: htmlHeaders(res) });
      });
    }).catch(function () { return caches.match(req).then(function (r) { return r || caches.match('./index.html'); }); }));
    return;
  }

  if (/\.html(\?|$)/.test(req.url)) {
    e.respondWith(fetch(req).catch(function () { return caches.match(req); }));
    return;
  }

  if (/transfer\.js(\?|$)/.test(req.url) || /ocr-patch\.js(\?|$)/.test(req.url) || /spec-ocr\.js(\?|$)/.test(req.url) || /spec-parser\.js(\?|$)/.test(req.url) || /version\.js(\?|$)/.test(req.url) || /brand\.js(\?|$)/.test(req.url) || /geo-fix\.js(\?|$)/.test(req.url) || /excel-1c\.js(\?|$)/.test(req.url)) {
    e.respondWith(fetch(req).then(function (res) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); return res; }).catch(function () { return caches.match(req); }));
    return;
  }

  e.respondWith(caches.match(req).then(function (cached) {
    if (cached) return cached;
    return fetch(req).then(function (res) { if (res && (res.status === 200 || res.status === 304 || res.type === 'opaque')) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); } return res; }).catch(function () { return cached; });
  }));
});
