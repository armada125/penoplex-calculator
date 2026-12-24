(function(){
function initHomeBtn(){
var nw=document.querySelector('.menu .news');
if(!nw||document.getElementById('nomBtn'))return;
var a=document.createElement('a');a.id='nomBtn';a.className='menu-btn';a.href='nomenclature.html';a.textContent='Реестр номенклатуры для корректировки ЭТрН';
nw.parentNode.insertBefore(a,nw.nextSibling)}
function initSticky(){
var st=document.createElement('style');
st.textContent='@media(min-width:821px){.scroll{overflow:visible!important}}table thead th{position:sticky!important;top:0!important;z-index:30!important;background:#f5f5f5}table thead{position:relative;z-index:30}';
document.head.appendChild(st);
}
function initPdfReset(){
function clearRows(){var b=document.getElementById('rows');if(!b)return;while(b.firstChild)b.removeChild(b.firstChild);if(typeof window.addRow==='function'){try{window.addRow()}catch(e){}}}
document.addEventListener('change',function(e){if(e.target&&(e.target.id==='ocrFile'||e.target.id==='invFile')&&e.target.files&&e.target.files[0])clearRows()},true);
document.addEventListener('drop',function(e){if(e.target&&e.target.closest&&(e.target.closest('#ocrDrop')||e.target.closest('#invDrop')))clearRows()},true);
}
function initGeoGuard(){
if(!document.getElementById('ocrFile'))return;
var geoRe=/пеноплэкс[^а-яa-z0-9]{0,4}гео(?![а-я])/;
var state={noGeo:false,until:0};
function low(s){return String(s||'').toLowerCase().replace(/ё/g,'е').replace(/пеноплекс/g,'пеноплэкс')}
async function check(file){
state.noGeo=false;state.until=Date.now()+90000;
try{
if(typeof pdfjsLib==='undefined')return;
var pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;
var t='';
for(var n=1;n<=pdf.numPages;n++){var pg=await pdf.getPage(n);var tc=await pg.getTextContent();t+=tc.items.map(function(i){return i.str}).join(' ')+' '}
t=low(t);
state.noGeo=t.length>200&&!geoRe.test(t);
}catch(e){}
}
document.addEventListener('change',function(e){if(e.target&&e.target.id==='ocrFile'&&e.target.files&&e.target.files[0])check(e.target.files[0])},true);
document.addEventListener('drop',function(e){var f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(f&&e.target&&e.target.closest&&e.target.closest('#ocrDrop'))check(f)},true);
setInterval(function(){
if(!state.noGeo||Date.now()>state.until)return;
document.querySelectorAll('#rows tr').forEach(function(tr){
var inp=tr.querySelector('.prodtxt')||tr.querySelector('.prod');if(!inp)return;
if(/^ПЕНОПЛ[ЭЕ]КС Гео( С)?$/i.test(String(inp.value||'').trim())){var b=tr.querySelector('.delbtn');if(b)b.click();else tr.remove()}
});
},400);
}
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
function byName(n){for(var z=0;z<P.length;z++){if(P[z].name===n)return P[z]}return null}
function haveFam(name,text){var fam=String(name).replace(/^ПЕНОПЛЭКС\s+/,'').split(' ')[0].toLowerCase().replace(/ё/g,'е');var s=String(text||'').toLowerCase().replace(/ё/g,'е');return new RegExp('(^|[^а-яa-z])'+fam+'([^а-яa-z]|$)').test(s)}
function matchP(text){
var lo=String(text||'').toLowerCase().replace(/[х×]/g,'x').replace(/ё/g,'е');
if(/дюбель/.test(lo)&&/proplug/.test(lo)&&/8\s*x\s*40/.test(lo))return byName('Дюбель распорный PROPLUG 8×40 (1000 шт/уп)');
if(/прижимн/.test(lo)&&/рейк/.test(lo))return byName('Прижимная алюминиевая рейка 2000×1,8×25 мм');
if(/краев/.test(lo)&&/рейк/.test(lo))return byName('Краевая алюминиевая рейка 2000×1,8×25 мм');
if(/шайб/.test(lo))return byName('Шайба кровельная D=50 мм, толщина 0,65 мм (800 шт/уп)');
if(/воронк/.test(lo)&&/110/.test(lo))return byName('Воронка кровельная PLASTFOIL VORTEX D=110 мм, длина 350-450 мм');
if(/очистител/.test(lo)&&/пвх/.test(lo))return byName('Очиститель для ПВХ мембран, 1 л (6 шт/уп)');
if(/клей/.test(lo)&&/герметик/.test(lo))return byName('Клей-герметик полиуретановый 600 мл (20 шт/уп)');
if(/стеклохолст/.test(lo)&&/canvas/.test(lo))return byName('Стеклохолст PLASTFOIL CANVAS 100');
if(/лента/.test(lo)&&/plastguard/.test(lo))return byName('Соединительная лента PLASTGUARD двусторонняя');
if(/ferroplast/.test(lo))return byName('ПВХ металл PLASTFOIL FERROPLAST серый 1×2 м');
var set={};toks(text).forEach(function(w){set[w]=1});
var inv=nz(text);
function numHas(w){return set[w]||new RegExp('(^|[^0-9])'+w+'([^0-9]|$)').test(inv)}
var best=null,bs=0,bn=0;
P.forEach(function(p){
var nm=String(p.name).replace(/\([^)]*\)/g,' ');
var pt=toks(nm).filter(function(w){return !STOP[w]&&!BR[w]});
if(!pt.length)return;
var tw=0,mw=0,n=0,numOk=true;
pt.forEach(function(w){var num=/\d/.test(w);var wt=num?2:1;tw+=wt;if(num?numHas(w):set[w]){mw+=wt;n++}else if(num)numOk=false});
if(!numOk)return;
var sc=mw/tw;if(sc<0.6)return;
if(sc>bs+1e-9||(Math.abs(sc-bs)<1e-9&&n>bn)){bs=sc;bn=n;best=p}
});
if(best&&/^ПЕНОПЛЭКС\s+(Основа|Фасад|Гео|Кровля|Комфорт|Фундамент|Стена|Уклон)/.test(best.name)){if(!haveFam(best.name,text))best=null}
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
}