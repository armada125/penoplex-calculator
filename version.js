/* Версия страницы и быстрое обновление приложения */
(function(){
  var VER = '2.8';
  function stamp(){
    var el = document.querySelector('.footer .ver');
    if (el) el.textContent = 'ver. ' + VER;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', stamp);
  else stamp();

  var reloading = false;
  function reloadOnce(){
    if (reloading) return;
    reloading = true;
    location.reload();
  }

  window.updateApp = function(){
    try {
      if (!('caches' in window)) { reloadOnce(); return; }
      caches.keys().then(function(keys){
        return Promise.all(keys.map(function(k){ return caches.delete(k); }));
      }).then(function(){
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
