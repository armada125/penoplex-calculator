/* Номер версии страницы конвертера: меняется вместе с изменением поведения */
(function(){
  var VER = '2.5';
  function stamp(){
    var el = document.querySelector('.footer .ver');
    if (el) el.textContent = 'ver. ' + VER;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', stamp);
  else stamp();
})();
