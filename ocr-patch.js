(function(){
function initInvoice(){
if(document.getElementById('invBox'))return;
var card=document.querySelector('.card');if(!card)return;
var g=function(id){return document.getElementById(id)};
var el=function(t,c,x,i){var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;if(i)e.id=i;return e};
var s3=document.createElement('style');
s3.textContent='.inv{background:#fff;border:1px solid #e1e1e1;border-radius:16px;padding:14px;margin-bottom:14px}.inv h3{font-size:15px;color:#111;margin:0 0 10px;border-left:4px solid #D05F1E;padding-left:9px}.inv-warn{background:#fff4e5;border:1px solid #f0c48a;color:#8a4b00;border-radius:10px;padding:10px 12px;font-size:12px;line-height:1.5;margin-bottom:10px;font-weight:600}.inv-info{font-size:12px;line-height:1.5;color:#555;margin-bottom:10px}.inv-drop{border:2px dashed #d9d9d9;border-radius:12px;padding:20px 14px;text-align:center;font-size:13px;color:#777;background:#fafafa;line-height:1.6;cursor:pointer}.inv-drop.over{border-color:#D05F1E;background:#fff7ef;color:#8f3f0e}.inv-status{font-size:12px;color:#8f3f0e;margin-top:8px;min-height:16px;line-height:1.5}.inv-unrec{margin-top:10px;font-size:12px;line-height:1.5}.inv-unrec b{display:block;margin-bottom:4px;color:#111}.inv-unrec div{padding:3px 0;border-bottom:1px solid #eee}';
document.head.appendChild(s3);
var box=el('div','inv',null,'invBox');
box.appendChild(el('h3',null,'Загрузить счёт или заказ покупателя (PDF)'));
box.appendChild(el('div','inv-warn','Альфа-тестирование: инструмент работает некорректно. Обязательно проверяйте результат после загрузки.'));
box.appendChild(el('div','inv-info','Инструмент нужен для загрузки заказа покупателя или счёта: программа найдёт таблицу, возьмёт номенклатуру, количество и единицы измерения и внесёт их в таблицу ниже для расчёта ЭТрН. Номенклатура подставляется по нашему справочнику, толщина определяется по названию из 1С.'));
var drop=el('div','inv-drop',null,'invDrop');
drop.innerHTML='Нажмите сюда или перетащите файл PDF<br>Программа прочитает столбцы «Товар (Услуга)», «Количество» и «Ед.» и заполнит таблицу логистики';
var fi=document.createElement('input');fi.type='file';fi.accept='application/pdf,.pdf';fi.style.display='none';fi.id='invFile';
var stt=el('div','inv-status',null,'invStatus');
var unr=el('div','inv-unrec',null,'invUnrec');
box.appendChild(drop);box.appendChild(fi);box.appendChild(stt);box.appendChild(unr);
card.parentNode.insertBefore(box,card);
var LK={a:'а',c:'с',e:'е',o:'о',p:'р',x:'х',k:'к',m:'м',t:'т',b:'в',h:'н',y:'у'};
var STOP={};'для и с по на из мм шт уп упак св тип лист листов рул м2 м3 пог'.split(' ').forEach(function(w){STOP[w]=1});
var BR={'пеноплекс':1,'пеноплэкс':1};
function nz(s){s=String(s||'').toLowerCase().replace(/ё/g,'е');s=s.replace(/(\d)\s*[×xх]\s*(?=\d)/g,'$1x');s=s.replace(/(^|[^\d.,])15x(?=\d)/g,'$1');s=s.replace(/([a-zа-я])-(?=\d)/g,'$1');return s.replace(/[a-z]/g,function(c){return LK[c]||c})}
function toks(s){return nz(s).split(/[^a-zа-я0-9]+/).filter(Boolean)}
function matchP(text){
var set={};toks(text).forEach(function(w){set[w]=1});
var best=null,bs=0,bn=0;
P.forEach(function(p){
var pt=toks(p.name).filter(function(w){return !STOP[w]&&!BR[w]});
if(!pt.length)return;
var tw=0,mw=0,n=0,numOk=true;
pt.forEach(function(w){var num=/\d/.test(w);var wt=num?2:1;tw+=wt;if(set[w]){mw+=wt;n++}else if(num)numOk=false});
if(!numOk)return;
var sc=mw/tw;if(sc<0.6)return;
if(sc>bs+1e-9||(Math.abs(sc-bs)<1e-9&&n>bn)){bs=sc;bn=n;best=p}
});
return best}
function thIdx(p,text){
if(p.th.length===1)return 0;
var nums=(String(text).replace(/(\d)\s*[×xх]\s*(?=\d)/g,'$1x').match(/\d+(?:[.,]\d+)?/g)||[]).map(function(x){return parseFloat(x.replace(',','.'))});
var tv=p.th.map(function(t){var m=String(t.t).match(/\d+(?:[.,]\d+)?/);return m?parseFloat(m[0].replace(',','.')):NaN});
for(var i=0;i<nums.length;i++){for(var j=0;j<tv.length;j++){if(Math.abs(nums[i]-tv[j])<1e-6)return j}}
return -1}
var QR=/(\d{1,3}(?:[\s\u00a0]\d{3})+(?:[.,]\d+)?|\d+(?:[.,]\d+)?)\s*(м3|м³|м2|м²|шт|упак|уп|рул|компл|пог\.?\s?м|м\.?\s?п)(?![a-zа-я0-9²³])/gi;
function qtyOf(t){
var ms=[],m;QR.lastIndex=0;
while((m=QR.exec(t)))ms.push({i:m.index,len:m[0].length,q:m[1],u:m[2]});
if(!ms.length)return null;
var pick=null;
for(var k=ms.length-1;k>=0;k--){var after=t.slice(ms[k].i+ms[k].len);if(/\d[\d\s\u00a0]*[.,]\d{2}(?!\d)/.test(after)){pick=ms[k];break}}
if(!pick)pick=ms[ms.length-1];
var q=parseFloat(pick.q.replace(/[\s\u00a0]/g,'').replace(',','.'));
if(!isFinite(q)||q<=0)return null;
return {name:t.slice(0,pick.i).trim(),qty:q,unit:pick.u}}
function parseItems(lines){
var start=0;
for(var i=0;i<lines.length;i++){if(/товар|наименование/i.test(lines[i])&&/кол/i.test(lines[i])){start=i+1;break}}
var items=[],cur=null,exp=1;
for(var j=start;j<lines.length;j++){
var l=String(lines[j]).trim();if(!l)continue;
if(/^(итого|всего\s+наименований|всего\s+к\s+оплате|сумма\s+прописью|в\s+том\s+числе)/i.test(l))break;
if(/товар/i.test(l)&&/кол/i.test(l))continue;
var m=l.match(/^(\d{1,3})\s+(.+)$/);
if(m&&parseInt(m[1],10)===exp){cur={t:m[2]};items.push(cur);exp++}
else if(cur){cur.t+=' '+l}
}
return items}
function loadScript(src,gl){return new Promise(function(res,rej){if(window[gl]){res();return}var s=document.createElement('script');s.src=src;s.onload=function(){res()};s.onerror=function(){rej(new Error('Не удалось загрузить библиотеку (нужен интернет)'))};document.head.appendChild(s)})}
async function readLines(file){
await loadScript('https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js','pdfjsLib');
pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
var pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;
var out=[];
for(var n=1;n<=pdf.numPages;n++){
var page=await pdf.getPage(n);
var tc=await page.getTextContent();
var its=tc.items.filter(function(it){return it.str&&it.str.trim()});
if(its.length>5){
its.sort(function(a,b){return (b.transform[5]-a.transform[5])||(a.transform[4]-b.transform[4])});
var rows=[],cur=null;
its.forEach(function(it){var y=it.transform[5];if(cur&&Math.abs(cur.y-y)<=3)cur.a.push(it);else{cur={y:y,a:[it]};rows.push(cur)}});
rows.forEach(function(r){r.a.sort(function(a,b){return a.transform[4]-b.transform[4]});out.push(r.a.map(function(it){return it.str.trim()}).join(' '))});
}else{
stt.textContent='Распознавание скана…';
await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js','Tesseract');
var vp=page.getViewport({scale:2.5});
var cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;
await page.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;
var rs=await Tesseract.recognize(cv,'rus+eng');
rs.data.text.split('\n').forEach(function(l){out.push(l)});
}
}
return out}
function fillRow(p,ti,qty,unit){
var inputs=document.querySelectorAll('#rows .prod'),i=-1;
for(var k=0;k<inputs.length;k++){if(!inputs[k].value.trim()){i=+inputs[k].id.slice(1);break}}
if(i<0)i=addRow();
g('p'+i).value=p.name;fillThicknesses(i);g('t'+i).value=String(ti);
var item=p.th[ti];
var un=String(unit).toLowerCase().replace(/[\s.]/g,'');
if(/^(уп|упак)$/.test(un)||(un==='рул'&&p.kind==='roll')){g('k'+i).value=Math.round(qty);fromPacks(i)}
else{
var v=qty;
if(!p.kind&&/^м[2²]$/.test(un)){var tv=parseFloat(String(item.t).replace(',','.'));if(isFinite(tv))v=qty*tv/1000}
else if(!p.kind&&un==='шт'&&item.v&&item.p){v=qty*item.v/item.p}
else if(p.kind==='pcs'&&(un==='погм'||un==='мп')&&item.dims){v=qty/item.dims[0]}
g('v'+i).value=Math.round(v*10000)/10000;fromQty(i)}
return i}
async function handle(file){
unr.innerHTML='';
if(!file)return;
if(file.type!=='application/pdf'&&!/\.pdf$/i.test(file.name)){stt.textContent='Нужен файл в формате PDF';return}
try{
stt.textContent='Чтение PDF…';
var lines=await readLines(file);
var items=parseItems(lines);
if(!items.length){stt.textContent='Таблица с товарами не найдена. Проверьте, что в PDF есть столбцы «Товар (Услуга)» и «Количество».';return}
var added=0,bad=[],noth=[];
items.forEach(function(it){
var q=qtyOf(it.t);
if(!q){bad.push({n:it.t,q:'',u:''});return}
var p=matchP(q.name);
if(!p){bad.push({n:q.name,q:q.qty,u:q.unit});return}
var ti=thIdx(p,q.name);
if(ti<0){noth.push(p.name);ti=0}
fillRow(p,ti,q.qty,q.unit);added++;
});
calculate();
stt.textContent='Готово: добавлено '+added+' поз.'+(bad.length?', не распознано: '+bad.length:'')+(noth.length?'. Толщина не определена, проверьте: '+noth.join('; '):'')+'. Альфа-версия — проверьте результат.';
if(bad.length){
unr.appendChild(el('b',null,'Не удалось распознать (внесите вручную):'));
bad.forEach(function(b){unr.appendChild(el('div',null,b.n+(b.q?' — '+b.q+' '+b.u:'')))});
}
}catch(e){stt.textContent='Ошибка: '+(e&&e.message?e.message:e)}
}
drop.onclick=function(){fi.click()};
fi.onchange=function(){var f=fi.files[0];fi.value='';handle(f)};
drop.ondragover=function(e){e.preventDefault();drop.classList.add('over')};
drop.ondragleave=function(){drop.classList.remove('over')};
drop.ondrop=function(e){e.preventDefault();drop.classList.remove('over');var f=e.dataTransfer.files[0];if(f)handle(f)};
}
if(location.pathname.indexOf('logistics')!==-1){
var st=document.createElement('style');
st.textContent='table{table-layout:auto!important;width:100%!important}col{width:auto!important}th,td{text-align:center!important;white-space:normal!important;word-break:break-word;vertical-align:middle!important}.out{text-align:center!important;white-space:normal!important}.packout{text-align:center!important}select,input{text-align:center!important}th:first-child,td:first-child{width:36px!important}th:nth-child(2),td:nth-child(2){width:40px!important}th:nth-child(3),td:nth-child(3){min-width:150px!important}th:nth-child(4),td:nth-child(4){min-width:110px!important}';
document.head.appendChild(st);
var st2=document.createElement('style');
st2.textContent='@media(max-width:820px){.scroll{overflow-x:auto!important;-webkit-overflow-scrolling:touch}table{width:auto!important;min-width:1250px!important;table-layout:auto!important}th{white-space:nowrap!important;word-break:normal!important;padding:9px 8px!important;font-size:11px!important}td{word-break:normal!important;padding:6px 6px!important}td.out,td.packout{white-space:nowrap!important}th:nth-child(3),td:nth-child(3){min-width:260px!important}th:nth-child(4),td:nth-child(4){min-width:110px!important}th:nth-child(5),td:nth-child(5),th:nth-child(6),td:nth-child(6){min-width:90px!important}input,select{font-size:14px!important}}';
document.head.appendChild(st2);
try{initInvoice()}catch(e){}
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
function addNews(mk,t){if(!nl||nl.textContent.indexOf(mk)!==-1)return;var nd=document.createElement('div');nd.className='news-item';var dt=document.createElement('span');dt.className='news-date';dt.textContent='24.12.2026';var tx=document.createElement('span');tx.className='news-text';tx.textContent=t;nd.appendChild(dt);nd.appendChild(tx);nl.insertBefore(nd,nl.firstChild)}
addNews('Обновление: в расчёте для 1С','Обновление: в расчёте для 1С убрано предупреждение о бета-тестировании PDF — инструмент в целом работает, возможны мелкие недочёты, поэтому распознанные строки стоит проверять перед заказом. Распознавание PDF: убрано ложное добавление «ПЕНОПЛЭКС Гео С». Логистика: таблица теперь отрисовывается по-разному в зависимости от устройства и ориентации экрана — на компьютере и при горизонтальном экране она занимает всю ширину, на телефоне в вертикальном положении становится шире экрана и прокручивается вбок, а названия столбцов читаются в одну строку. Также исправлено определение дюбелей PROPLUG 8×40 и алюминиевых реек');
addNews('Загрузка счёта или заказа покупателя в логистике','Загрузка счёта или заказа покупателя в логистике (альфа-тестирование): добавлена загрузка PDF со счётом или заказом покупателя. Инструмент работает некорректно, поэтому результат нужно обязательно проверять. Программа находит таблицу, переносит номенклатуру, количество и единицы измерения в таблицу логистики, а толщина определяется по названию из 1С');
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
