/* Версия страницы, сортировка новостей и проверка кэша при каждом переходе */
(function(){
  var VER = '2.8';
  var KEY = 'px_cache_ver';
  var reloading = false;

  function stamp(){
    var el = document.querySelector('.footer .ver');
    if (el) el.textContent = 'ver. ' + VER;
  }

  function dv(s){
    var m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(String(s||'').trim());
    return m ? (+m[3])*10000 + (+m[2])*100 + (+m[1]) : 0;
  }

  function sortNews(){
    var L = document.getElementById('newsList');
    if (!L) return;
    var items = [].slice.call(L.children).filter(function(n){
      return n.nodeType === 1 && String(n.className).indexOf('news-item') !== -1;
    });
    if (items.length < 2) return;
    var sorted = items.slice().sort(function(a, b){
      var da = a.querySelector('.news-date'), db = b.querySelector('.news-date');
      return dv(db ? db.textContent : '') - dv(da ? da.textContent : '');
    });
    var same = sorted.every(function(n, i){ return n === items[i]; });
    if (same) return;
    sorted.forEach(function(n){ L.appendChild(n); });
  }

  function plainNews(){
    var s = document.getElementById('newsPlain');
    if (s || !document.head) return;
    s = document.createElement('style');
    s.id = 'newsPlain';
    s.textContent = '.news-item .news-text,.news-item.news-red .news-text{color:#222!important}';
    document.head.appendChild(s);
  }

  function tidy(){
    plainNews();
    sortNews();
  }

  function reloadOnce(){
    if (reloading) return;
    reloading = true;
    location.reload();
  }

  function clearAll(){
    if (!('caches' in window)) return Promise.resolve();
    return caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ return caches.delete(k); }));
    });
  }

  function currentCacheName(){
    return fetch('sw.js?ts=' + Date.now(), { cache: 'no-store' })
      .then(function(r){ return r.text(); })
      .then(function(txt){
        var m = /CACHE\s*=\s*'([^']+)'/.exec(txt);
        return m ? m[1] : null;
      })
      .catch(function(){ return null; });
  }

  function checkCacheVersion(){
    return currentCacheName().then(function(name){
      if (!name) return null;
      var stored = null;
      try { stored = localStorage.getItem(KEY); } catch (e) {}
      if (stored && stored !== name) {
        try { localStorage.setItem(KEY, name); } catch (e) {}
        return clearAll().then(function(){
          if ('serviceWorker' in navigator) {
            return navigator.serviceWorker.getRegistrations().then(function(rs){
              return Promise.all(rs.map(function(r){ return r.unregister(); }));
            }).catch(function(){});
          }
        }).then(function(){ reloadOnce(); return 'reloaded'; });
      }
      try { localStorage.setItem(KEY, name); } catch (e) {}
      return null;
    });
  }

  function boot(){
    stamp();
    tidy();
    setInterval(tidy, 700);
    checkCacheVersion();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.addEventListener('pageshow', function(ev){
    if (ev.persisted) { tidy(); checkCacheVersion(); }
  });

  window.addEventListener('focus', function(){ checkCacheVersion(); });

  document.addEventListener('visibilitychange', function(){
    if (document.visibilityState === 'visible') checkCacheVersion();
  });

  window.updateApp = function(){
    try {
      if (!('caches' in window)) { reloadOnce(); return; }
      clearAll().then(function(){
        if ('serviceWorker' in navigator) {
          return navigator.serviceWorker.getRegistrations().then(function(rs){
            return Promise.all(rs.map(function(r){ return r.unregister(); }));
          });
        }
      }).then(function(){ reloadOnce(); }).catch(function(){ reloadOnce(); });
    } catch (e) { reloadOnce(); }
  };

  if (!('serviceWorker' in navigator)) return;

  navigator.serviceWorker.addEventListener('controllerchange', reloadOnce);
  navigator.serviceWorker.addEventListener('message', function(e){
    if (e && e.data === 'APP_UPDATED') reloadOnce();
  });

  function check(reg){
    if (!reg) return;
    try { reg.update(); } catch (e) {}
  }

  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(function(reg){
    check(reg);
    reg.addEventListener('updatefound', function(){
      var nw = reg.installing;
      if (!nw) return;
      nw.addEventListener('statechange', function(){
        if (nw.state === 'installed') {
          try { nw.postMessage('SKIP_WAITING'); } catch (e) {}
        }
      });
    });
    document.addEventListener('visibilitychange', function(){
      if (document.visibilityState === 'visible') check(reg);
    });
    window.addEventListener('online', function(){ check(reg); });
    window.addEventListener('focus', function(){ check(reg); });
    window.addEventListener('pageshow', function(ev){ check(reg); if (ev.persisted) check(reg); });
    window.addEventListener('click', function(){ check(reg); }, true);
    window.addEventListener('change', function(){ check(reg); }, true);
    setInterval(function(){ if (document.visibilityState === 'visible') check(reg); }, 60000);
  }).catch(function(){});
})();
