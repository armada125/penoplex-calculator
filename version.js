/* Версия, сортировка новостей и обычный цвет записей */
(function(){
  var VER = '2.8';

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
    if (sorted.every(function(n, i){ return n === items[i]; })) return;
    sorted.forEach(function(n){ L.appendChild(n); });
  }

  function plainNews(){
    if (document.getElementById('newsPlain') || !document.head) return;
    var s = document.createElement('style');
    s.id = 'newsPlain';
    s.textContent = '.news-item .news-text,.news-item.news-red .news-text{color:#222!important}';
    document.head.appendChild(s);
  }

  function tidy(){ plainNews(); sortNews(); }

  function boot(){
    stamp();
    tidy();
    setInterval(tidy, 700);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.addEventListener('pageshow', function(ev){ if (ev.persisted) tidy(); });

  document.addEventListener('visibilitychange', function(){
    if (document.visibilityState === 'visible') tidy();
  });
})();
