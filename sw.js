const CACHE = 'penoplex-v76';
const PRECACHE = ['./','./index.html','./penoplex.html','./convert.html','./instruction.html','./logistics.html','./nomenclature.html','./ocr-patch.js','./spec-ocr.js','./spec-parser.js','./version.js','./brand.js','./geo-fix.js','./excel-1c.js'];

function freshRequest(u){
  return new Request(u, { cache: 'reload' });
}

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(PRECACHE.map(function (u) { return c.add(freshRequest(u)).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }).then(function () {
    return self.clients.matchAll({ type: 'window' }).then(function (list) {
      list.forEach(function (c) { try { c.postMessage('APP_UPDATED'); } catch (err) {} });
    });
  }));
});

self.addEventListener('message', function (e) {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
  if (e.data === 'CLEAR_CACHE') {
    e.waitUntil(caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return caches.delete(k); }));
    }));
  }
});

function addBeforeEnd(html, src) {
  var i = html.lastIndexOf('</body>');
  if (i === -1) return html;
  return html.slice(0, i) + '<script src="' + src + '"></script>' + html.slice(i);
}

function injectPatches(html, withTransfer, isRegistry, isConvert) {
  if (withTransfer && html.indexOf('src="transfer.js') === -1) html = addBeforeEnd(html, 'transfer.js?v=2');
  if (!isRegistry && html.indexOf('src="ocr-patch.js') === -1) html = addBeforeEnd(html, 'ocr-patch.js?v=10');
  if (isConvert) {
    html = html.replace(/spec-ocr\.js\?v=\d+/g, 'spec-ocr.js?v=10');
    if (html.indexOf('src="spec-ocr.js') === -1) html = addBeforeEnd(html, 'spec-ocr.js?v=10');
  }
  html = html.replace(/version\.js\?v=\d+/g, 'version.js?v=9');
  if (html.indexOf('src="version.js') === -1) html = addBeforeEnd(html, 'version.js?v=9');
  if (html.indexOf('src="brand.js') === -1) html = addBeforeEnd(html, 'brand.js?v=12');
  if (!isRegistry && html.indexOf('src="geo-fix.js') === -1) html = addBeforeEnd(html, 'geo-fix.js?v=1');
  if (!isRegistry && html.indexOf('src="excel-1c.js') === -1) html = addBeforeEnd(html, 'excel-1c.js?v=5');
  return html;
}

function htmlHeaders(res) {
  var h = new Headers(res.headers);
  h.set('Content-Type', 'text/html; charset=utf-8');
  h.set('Cache-Control', 'no-store');
  h.set('Pragma', 'no-cache');
  return h;
}

function fresh(req) {
  try { return fetch(new Request(req.url, { cache: 'reload', credentials: req.credentials, mode: req.mode, headers: req.headers })); }
  catch (e) { return fetch(req); }
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  if (req.url.indexOf('googletagmanager') !== -1 || req.url.indexOf('google-analytics') !== -1) return;

  if (req.mode === 'navigate') {
    var isConvert = /convert\.html(\?|$)/.test(req.url);
    var isHome = /\/(\?|$)|index\.html(\?|$)/.test(req.url);
    var isRegistry = /nomenclature\.html(\?|$)/.test(req.url);
    e.respondWith(fresh(req).then(function (res) {
      if (!res || !res.ok) return res;
      return res.arrayBuffer().then(function (buf) {
        var html = new TextDecoder('utf-8').decode(buf);
        return new Response(injectPatches(html, isConvert || isHome, isRegistry, isConvert), { status: res.status, statusText: res.statusText, headers: htmlHeaders(res) });
      });
    }).catch(function () { return caches.match(req).then(function (r) { return r || caches.match('./index.html'); }); }));
    return;
  }

  if (/\.html(\?|$)/.test(req.url)) {
    e.respondWith(fresh(req).catch(function () { return caches.match(req); }));
    return;
  }

  if (/\.js(\?|$)/.test(req.url) || /\.css(\?|$)/.test(req.url)) {
    e.respondWith(fresh(req).then(function (res) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); return res; }).catch(function () { return caches.match(req); }));
    return;
  }

  e.respondWith(caches.match(req).then(function (cached) {
    if (cached) return cached;
    return fetch(req).then(function (res) { if (res && (res.status === 200 || res.status === 304 || res.type === 'opaque')) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); } return res; }).catch(function () { return cached; });
  }));
});
