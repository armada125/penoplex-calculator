/* Версия страницы, новости дня и быстрое обновление приложения */
(function(){
  var VER = '2.7';
  function stamp(){
    var el = document.querySelector('.footer .ver');
    if (el) el.textContent = 'ver. ' + VER;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', stamp);
  else stamp();

  function addNews(key, text){
    var nl = document.getElementById('newsList');
    if (!nl || nl.textContent.indexOf(key) !== -1) return;
    var d = document.createElement('div');
    d.className = 'news-item';
    var dt = document.createElement('span');
    dt.className = 'news-date';
    dt.textContent = '25.12.2026';
    var tx = document.createElement('span');
    tx.className = 'news-text';
    tx.textContent = text;
    d.appendChild(dt);
    d.appendChild(tx);
    nl.insertBefore(d, nl.firstChild);
  }
  function news(){
    addNews('Спецификации читаются по-новому',
      'Спецификации читаются по-новому: разбор идёт строго от слова «Спецификация», количество берётся из последнего столбца «Всего», а толщина в отдельной колонке понимается как общая толщина пирога. Текст после таблицы больше не попадает в расчёт');
    addNews('PDF сам заполняет конвертер',
      'Загрузка PDF сама заполняет таблицу конвертера: номенклатура, толщина, количество и пересчёт упаковок. Неизвестные позиции и мембраны без толщины попадают в блок «Не удалось распознать» с причиной, а не теряются');
    addNews('Обновления применяются сразу',
      'Версия сайта теперь обновляется с первого открытия: старая память браузера стирается, файлы скачиваются заново, открытые вкладки перезагружаются сами. Ждать по пять минут больше не нужно');
    addNews('Версия страницы 2.7',
      'Номер версии теперь меняется после каждой правки и виден внизу страницы: конвертер — 2.7, страница «Что нового» — 2.7');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', news);
  else news();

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
    window.addEventListener('pageshow', function(ev){ if (ev.persisted) check(reg); });
  }).catch(function(){});
})();
