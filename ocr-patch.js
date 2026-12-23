(function(){
if(location.pathname.indexOf('logistics')!==-1){
var st=document.createElement('style');
st.textContent='table{table-layout:auto!important;width:100%!important}col{width:auto!important}th,td{text-align:center!important;white-space:normal!important;word-break:break-word;vertical-align:middle!important}.out{text-align:center!important;white-space:normal!important}.packout{text-align:center!important}select,input{text-align:center!important}th:first-child,td:first-child{width:36px!important}th:nth-child(2),td:nth-child(2){width:40px!important}th:nth-child(3),td:nth-child(3){min-width:150px!important}th:nth-child(4),td:nth-child(4){min-width:110px!important}';
document.head.appendChild(st);
var st2=document.createElement('style');
st2.textContent='@media(max-width:820px){.scroll{overflow-x:auto!important;-webkit-overflow-scrolling:touch}table{width:auto!important;min-width:1250px!important;table-layout:auto!important}th{white-space:nowrap!important;word-break:normal!important;padding:9px 8px!important;font-size:11px!important}td{word-break:normal!important;padding:6px 6px!important}td.out,td.packout{white-space:nowrap!important}th:nth-child(3),td:nth-child(3){min-width:260px!important}th:nth-child(4),td:nth-child(4){min-width:110px!important}th:nth-child(5),td:nth-child(5),th:nth-child(6),td:nth-child(6){min-width:90px!important}input,select{font-size:14px!important}}';
document.head.appendChild(st2);
var ofp=window.findProduct;
if(typeof ofp==='function'){
window.findProduct=function(name){
var s=String(name||'').toLowerCase().replace(/[х×]/g,'x').replace(/\s+/g,' ');
if(/дюбель/.test(s)&&/proplug/.test(s)&&/8\s*x\s*40/.test(s))return ofp('Дюбель распорный PROPLUG 8×40 (1000 шт/уп)');
if(/прижимн/.test(s)&&/алюминиев/.test(s)&&/рейк/.test(s)&&/2000/.test(s))return ofp('Прижимная алюминиевая рейка 2000×1,8×25 мм');
if(/краев/.test(s)&&/алюминиев/.test(s)&&/рейк/.test(s)&&/2000/.test(s))return ofp('Краевая алюминиевая рейка 2000×1,8×25 мм');
return ofp(name);
};
}
}
var bw=document.querySelectorAll('.ocr-warn');
for(var i=0;i<bw.length;i++){if(/бета-тестирования/i.test(bw[i].textContent))bw[i].parentNode.removeChild(bw[i]);}
var nl=document.getElementById('newsList');
if(nl&&!/Обновление: в расчёте для 1С/.test(nl.textContent)){
var nd=document.createElement('div');nd.className='news-item';
var dt=document.createElement('span');dt.className='news-date';dt.textContent='24.12.2026';
var tx=document.createElement('span');tx.className='news-text';tx.textContent='Обновление: в расчёте для 1С убрано предупреждение о бета-тестировании PDF — инструмент в целом работает, возможны мелкие недочёты, поэтому распознанные строки стоит проверять перед заказом. Распознавание PDF: убрано ложное добавление «ПЕНОПЛЭКС Гео С». Логистика: таблица теперь отрисовывается по-разному в зависимости от устройства и ориентации экрана — на компьютере и при горизонтальном экране она занимает всю ширину, на телефоне в вертикальном положении становится шире экрана и прокручивается вбок, а названия столбцов читаются в одну строку. Также исправлено определение дюбелей PROPLUG 8×40 и алюминиевых реек';
nd.appendChild(dt);nd.appendChild(tx);nl.insertBefore(nd,nl.firstChild);
}
if(typeof matchProductOcr!=='function')return;
var ACCESSORY_HEAD=/^(активатор|очиститель|клей|герметик|скотч|лента|праймер|растворитель|обезжириватель)/;
var SKIP=['для','с','и','по','на','из','тип','шт','уп'];
var OTHER_BRANDS=/plastguard|plastfoil|terraisol|мембран|геотекстил|геотек|профилирован|пленк/;
function headToken(name){var t=canon(name).split(' ').map(unify).filter(function(w){return w&&!BRAND.has(w)&&SKIP.indexOf(w)===-1});return t[0]||''}
window.matchProductOcr=function(text){
var L=unify(text);if(L.length<3)return null;
var words=canon(text).split(' ').map(unify).filter(function(w){return w.length>1});
function present(h){if(!h)return false;return h.length<4?words.indexOf(h)!==-1:L.indexOf(h)!==-1}
var best=null,bestScore=0;
PRODUCTS.forEach(function(p){
var toksAll=canon(p.name).split(' ').map(unify).filter(function(w){return w&&w.length>1});
var toks=toksAll.filter(function(t){return !BRAND.has(t)});if(!toks.length)toks=toksAll;
var brandPresent=toksAll.some(function(t){return BRAND.has(t)&&L.indexOf(t)!==-1});
var h=headToken(p.name);
if(h&&ACCESSORY_HEAD.test(h)&&!present(h))return;
var matched=0,totalLen=0,cnt=0;
toks.forEach(function(t){totalLen+=t.length;if(present(t)){matched+=t.length;cnt++}});
if(cnt===0)return;
var frac=matched/Math.max(totalLen,1);
var allShort=toks.every(function(t){return t.length<4});
if(allShort&&!brandPresent)return;
if(frac>=0.5){
var score=frac+cnt*0.01+(present(h)?0.4:0);
if(score>bestScore){bestScore=score;best=p.name}
}
});
if(!best)return null;
if(/^пеноплекс/.test(unify(best))&&OTHER_BRANDS.test(L))return null;
return best
};
var baseMatch=window.matchProductOcr;
window.matchProductOcr=function(text){
var r=baseMatch(text);
if(r&&/гео\s*с$/.test(String(r).toLowerCase().replace(/ё/g,'е'))){
var s=String(text||'').toLowerCase().replace(/ё/g,'е');
if(!/(^|[^а-яa-z])(гео|geo)[\s-]*(с|c)($|[^а-яa-z])/.test(s))return null;
}
return r;
};
})();
