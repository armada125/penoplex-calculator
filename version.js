/* Версия страницы и быстрое обновление приложения */
(function(){
  var VER = '2.5';
  function stamp(){
    var el = document.querySelector('.footer .ver');
    if (el) el.textContent = 'ver. ' + VER;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', stamp);
  else stamp();

  if (!('serviceWorker' in navigator)) return;

  var reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', function(){
    if (reloading) return;
    reloading = true;
    location.reload();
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
        if (nw.state === 'installed' && navigator.serviceWorker.controller) {
          try { nw.postMessage('SKIP_WAITING'); } catch (e) {}
        }
      });
    });
    document.addEventListener('visibilitychange', function(){
      if (document.visibilityState === 'visible') check(reg);
    });
    window.addEventListener('online', function(){ check(reg); });
  }).catch(function(){});
})();
