(function(){
var ALIAS='Герметик краевой мл для наружных работ';
var TARGET='Клей-герметик универсальный FASTFIX серый, 600 мл';
var TESTD='Материал рулонный электропроводящий PLASTFOIL TEST D (100м2), 1Х100 м';
var VAPALIAS='Пароизоляционная пленка, рукав,1500 мм, 200 мкм';
var RAILP='Рейка прижимная алюминиевая, 2,0 м (уп. 25 шт/50 м)';
var RAILK='Рейка краевая алюминиевая, 2,0 м (уп. 25 шт/50 м)';
var RAILS=[
[/Краев\w*\s+алюминиев\w*\s+рейк\w*\s*2000\s*[хx]\s*1[.,]8\s*[хx]\s*25\s*мм/gi,RAILK],
[/Прижимн\w*\s+алюминиев\w*\s+рейк\w*\s*2000\s*[хx]\s*1[.,]8\s*[хx]\s*25\s*мм/gi,RAILP],
[/Краев\w*\s+рейк\w*\s*1[.,]8\s*[хx]\s*25\s*мм/gi,RAILK],
[/Прижимн\w*\s+рейк\w*\s*1[.,]8\s*[хx]\s*25\s*мм/gi,RAILP]
];
var SLOPES=[
{c:/[AА].?1/i,n:'ПЕНОПЛЭКС КРОВЛЯ УКЛОН А-1 (10/30х585х1185) 0,278 м3, 20 шт.',t:'10/30',packs:20,vol:0.278},
{c:/[AА].?2/i,n:'ПЕНОПЛЭКС КРОВЛЯ УКЛОН А-2 (30/50х585х1185) 0,277 м3, 10 шт.',t:'30/50',packs:10,vol:0.277},
{c:/[BВ].?1/i,n:'ПЕНОПЛЭКС КРОВЛЯ УКЛОН В-1 (10/30х585х1185) 0,278 м3, 20 шт.',t:'10/30',packs:20,vol:0.278},
{c:/[BВ].?2/i,n:'ПЕНОПЛЭКС КРОВЛЯ УКЛОН В-2 (30/50х585х1185) 0,277 м3, 10 шт.',t:'30/50',packs:10,vol:0.277}
];
var NEWS=[
['Старые названия реек','Распознавание спецификации: «Прижимные алюминиевые рейки 2000х1,8х25мм» и «Краевые алюминиевые рейки 2000х1,8х25мм» теперь приводятся к новой номенклатуре — «Рейка прижимная алюминиевая, 2,0 м» и «Рейка краевая алюминиевая, 2,0 м». В нераспознанные такие строки больше не попадают'],
['Наборная толщина утеплителя','Наборная толщина утеплителя: слои выбираются вручную, от 2 до 7 слоёв, соседние слои не меняются сами. Если сумма не совпадает с нужной толщиной, слои подсвечиваются красным. Экономическое обоснование перечисляет варианты сборки'],
['Геотекстиль TERRAISOL: пять позиций','Геотекстиль TERRAISOL: оставлены только пять актуальных позиций из 1С — 150 г/м² (100 м² и 200 м²), 300 г/м², ЭКО 150 и ЭКО 500 г/м². Для TERRAISOL 150 рулон выбирается по количеству: кратно 100 м² — 2х100 м, кратно 50 м² — 2х50 м'],
['Пароизоляция: одна позиция','Пароизоляция: оставлена единственная позиция из 1С — «Пароизоляционная пленка 200 мкм (рукав 1500 мм) 300 м2». Старые названия приводятся к ней автоматически'],
['Столбец «Объём к заказу, м³»','Столбец конвертера переименован в «Объём к заказу, м³» с пометкой «кратно упаковкам». Единица объёма заменена на м³ в конвертере, реестре и инструкции'],
['Новая шапка «Рабочее место»','Новая шапка «Рабочее место» с подписью «расчёт · логистика · спецификации» на всех страницах, включая реестр и инструкцию'],
['Выгрузка для 1С: столбец Ед.изм.','Выгрузка файла для 1С: единица измерения вынесена в отдельный столбец «Ед.изм.». Количество идёт числом, единицы как в 1С — м3, м2, пог.м, шт. Рейки и ленты в пог.м, крепёж, воронки, скотч, комплекты, очиститель — в шт.'],
['Единицы: мембраны, ПВХ металл, лента','Уточнены единицы для 1С: мембраны PLASTFOIL — м2, ПВХ металл PLASTFOIL FERROPLAST — шт, двусторонняя лента PLASTGUARD — пог.м, а скотч TEST FIX, комплект контактного электрода TEST Contact, воронка кровельная с обогревом D=110 и очиститель для ПВХ мембран — шт'],
['Герметик краевой распознаётся','Распознавание спецификации: «Герметик краевой мл для наружных работ» теперь подставляется как «Клей-герметик универсальный FASTFIX серый, 600 мл»'],
['PLASTFOIL TEST D: кратно 100 м²','Материал рулонный электропроводящий PLASTFOIL TEST D (100м2), 1Х100 м: единица м2, расчёт кратно рулону 100 м². Если в спецификации 90 — ставится 100, если 110 — 200'],
['ПЕНОПЛЭКС КРОВЛЯ УКЛОН: названия как в 1С','Уклоны ПЕНОПЛЭКС КРОВЛЯ УКЛОН А-1, А-2, В-1, В-2 заносятся в 1С строго с названиями из справочника (с размерами, объёмом и количеством листов), единица — м3'],
['Диаметр больше не путается с количеством','При чтении PDF ячейка с диаметром или размером (например «100 мм» после названия воронки) больше не принимается за количество. Количество берётся из столбца «Кол.»'],
['Суффиксы «Т-15» и «С» в названиях плит','В спецификации плиты ПЕНОПЛЭКС ОСНОВА и ОСНОВА УКЛОН могут иметь в конце названия дополнительные буквы — «Т-15» у ОСНОВЫ и «С» у уклонов. Теперь программа их игнорирует и распознаёт плиту как обычную такой же толщины'],
['Исправления в работе сайта','Исправлено: окно выбора PDF в конвертере и логистике, отображение реестра номенклатуры, возвращены галочки «Номенклатура по прайсу» и «Номенклатура 1С». Если страница ведёт себя по-старому, закройте все вкладки сайта и откройте его заново, чтобы обновился кэш']
];
var SUF1=/(1185)\s*(?:[TТ]\s*-?\s*15|[CС])(?![A-Za-zА-Яа-яЁё0-9])/g;
var SUF2=/^(?:[TТ]\s*-?\s*15|[CС])$/;
function fixRailNames(t){
try{for(var i=0;i<RAILS.length;i++)t=String(t).replace(RAILS[i][0],RAILS[i][1])}catch(e){}
return t}
function cleanTC(tc){
try{
var its=tc.items||[],rows=[];
its.forEach(function(it){
if(typeof it.str==='string')it.str=fixRailNames(it.str);
if(typeof it.str==='string'&&it.str.indexOf('1185')!==-1)it.str=it.str.replace(SUF1,'$1');
if(!it.transform)return;
var y=it.transform[5],r=null;
for(var k=0;k<rows.length;k++){if(Math.abs(rows[k].y-y)<=3){r=rows[k];break}}
if(!r){r={y:y,a:[]};rows.push(r)}
r.a.push(it);
});
var drop=new Set();
rows.forEach(function(r){
var txt=r.a.map(function(i){return i.str}).join(' ');
var s=r.a.slice().sort(function(a,b){return a.transform[4]-b.transform[4]});
if(/1185/.test(txt)){
for(var q=1;q<s.length;q++){if(SUF2.test(String(s[q].str||'').trim())&&/1185\s*$/.test(String(s[q-1].str||'').trim()))drop.add(s[q])}
}
if(!/воронк|аэратор|очистител|скотч|электрод/i.test(txt))return;
var x0=s[0].transform[4];
for(var i=1;i<s.length;i++){
var t=String(s[i].str||'').trim();
if(s[i].transform[4]-x0<250)continue;
if(/^\d+([.,]\d+)?\s*мм$/i.test(t))drop.add(s[i]);
else if(/^\d+([.,]\d+)?$/.test(t)&&s[i+1]&&/^мм$/i.test(String(s[i+1].str||'').trim())){drop.add(s[i]);drop.add(s[i+1])}
}
});
if(drop.size)tc.items=its.filter(function(i){return !drop.has(i)});
}catch(e){}
return tc}
function patchPdf(){
try{
var L=window.pdfjsLib;
if(!L||L.__bp||typeof L.getDocument!=='function')return;
var og=L.getDocument;
var W=Object.create(L);
W.__bp=1;
W.getDocument=function(){
var t=og.apply(L,arguments);
var np=t.promise.then(function(pdf){
var gp=pdf.getPage.bind(pdf);
pdf.getPage=function(n){return gp(n).then(function(pg){
var gt=pg.getTextContent.bind(pg);
pg.getTextContent=function(){return gt.apply(null,arguments).then(cleanTC)};
return pg})};
return pdf});
return {promise:np,destroy:function(){return t.destroy()}};
};
window.pdfjsLib=W;
}catch(e){}
}
function dbgShow(text){
var st=document.getElementById('ocrStatus');
if(!st)return;
var all=String(text||'').split('\n').map(function(s){return s.trim()}).filter(function(s){return s.length>1});
var si=-1;for(var a=0;a<all.length;a++){if(/спецификац|specification/i.test(all[a])){si=a;break}}
var lines=si>=0?all.slice(si+1):all;
var box=document.getElementById('dbgBox');
if(box&&box.parentNode)box.parentNode.removeChild(box);
box=document.createElement('details');box.id='dbgBox';box.style.cssText='margin-top:8px;font-size:11px;color:#555';
var sm=document.createElement('summary');sm.textContent='Разбор PDF (для проверки)';sm.style.cssText='cursor:pointer;font-weight:700;color:#8f3f0e';box.appendChild(sm);
var tb=document.createElement('table');tb.style.cssText='border-collapse:collapse;width:100%;margin-top:6px;min-width:0';
var hd=document.createElement('tr');['Строка из PDF','Номенклатура','Толщ.','Кол.'].forEach(function(h){var th=document.createElement('th');th.textContent=h;th.style.cssText='text-align:left;padding:3px 4px;border-bottom:1px solid #ddd;font-size:10px;text-transform:none';hd.appendChild(th)});tb.appendChild(hd);
var cnt=0;
lines.forEach(function(l){
try{
var p=(typeof matchProductOcr==='function')?matchProductOcr(l):null;
var nums=(typeof numsIn==='function')?numsIn(l):[];
if(!p&&!nums.length)return;
var th=p&&typeof pickThickness==='function'?pickThickness(nums,p):null;
var q=p&&typeof pickQty==='function'?pickQty(nums,p):null;
var tr=document.createElement('tr');
[l.length>110?l.slice(0,110)+'…':l,p||'— не найдено',th==null?'':th,q==null?'':q].forEach(function(v,ix){var td=document.createElement('td');td.textContent=v;td.style.cssText='padding:3px 4px;border-bottom:1px solid #eee;vertical-align:top;'+(ix===1&&!p?'color:#c0392b;':'');tr.appendChild(td)});
tb.appendChild(tr);cnt++;
}catch(e){}
});
box.appendChild(tb);
st.parentNode.insertBefore(box,st.nextSibling);
}
function hookOcr(){
try{
if(typeof window.processOcrText!=='function'||window.processOcrText.__dbg)return;
var orig=window.processOcrText;
var f=function(text){try{dbgShow(text)}catch(e){}var a=[].slice.call(arguments);try{a[0]=fixRailNames(text==null?'':String(text))}catch(e){}return orig.apply(this,a)};
f.__dbg=1;
window.processOcrText=f;
}catch(e){}
}
function dateVal(s){var m=/^(\d{2})\.(\d{2})\.(\d{4})$/.exec(String(s||'').trim());return m?(+m[3])*10000+(+m[2])*100+(+m[1]):0}
function addNewsAll(){
var nl=document.getElementById('newsList');
if(!nl)return;
for(var i=0;i<NEWS.length;i++){
var mk=NEWS[i][0];
if(nl.textContent.indexOf(mk)!==-1)continue;
var nd=document.createElement('div');nd.className='news-item';
var dt=document.createElement('span');dt.className='news-date';dt.textContent='24.12.2026';
var tx=document.createElement('span');tx.className='news-text';tx.textContent=mk+'. '+NEWS[i][1];
nd.appendChild(dt);nd.appendChild(tx);
var dv=20261224,ref=null;
for(var c=nl.firstChild;c;c=c.nextSibling){
if(c.nodeType!==1)continue;
var dd=c.querySelector?c.querySelector('.news-date'):null;
if(dd&&dateVal(dd.textContent)<dv){ref=c;break}
}
nl.insertBefore(nd,ref||null);
}
}
function patchProducts(){
if(typeof PRODUCTS==='undefined'||!PRODUCTS||!PRODUCTS.length)return;
var hasAlias=false,hasTest=false,hasVap=false;
var have={};
for(var i=0;i<PRODUCTS.length;i++){var pp=PRODUCTS[i];if(pp&&pp.name)have[pp.name]=1}
var add=[];
for(var i=0;i<PRODUCTS.length;i++){
var p=PRODUCTS[i];if(!p)continue;
if(p.name===ALIAS)hasAlias=true;
if(p.name===VAPALIAS)hasVap=true;
if(/электропроводящий\s+PLASTFOIL\s+TEST\s+D/i.test(String(p.name||''))){
hasTest=true;p.name=TESTD;p.unit='м²';p.kind='roll';p.p=true;p.th=[{t:'—',area:100}];
}
}
for(var s=0;s<SLOPES.length;s++){if(!have[SLOPES[s].n]){add.push({name:SLOPES[s].n,unit:'м³',th:[{t:SLOPES[s].t,packs:SLOPES[s].packs,vol:SLOPES[s].vol}],p:true});have[SLOPES[s].n]=1}}
if(!hasAlias)add.push({name:ALIAS,unit:'шт',th:[{t:'—'}],p:true});
if(!hasTest)add.push({name:TESTD,unit:'м²',kind:'roll',th:[{t:'—',area:100}],p:true});
if(!hasVap)add.push({name:VAPALIAS,unit:'м²',th:[{t:'—',area:300}],p:true});
for(var k=0;k<add.length;k++)PRODUCTS.push(add[k]);
}
function fixRows(){
var ins=document.querySelectorAll('#rows .prod');
for(var i=0;i<ins.length;i++){
var v=String(ins[i].value||''),nv=null;
if(/рейк/i.test(v)&&/алюминиев/i.test(v)&&/1[.,]8/i.test(v)){
if(/краев/i.test(v))nv=RAILK;
else if(/прижимн/i.test(v))nv=RAILP;
}
else if(/герметик/i.test(v)&&/краев/i.test(v)&&/наружн/i.test(v))nv=TARGET;
else if(/электропроводящий\s+PLASTFOIL\s+TEST\s+D/i.test(v))nv=TESTD;
else if(/Уклон/i.test(v)){for(var s=0;s<SLOPES.length;s++){if(SLOPES[s].c.test(v)&&v!==SLOPES[s].n){nv=SLOPES[s].n;break}}}
if(nv&&v!==nv){
ins[i].value=nv;
ins[i].dispatchEvent(new Event('input',{bubbles:true}));
ins[i].dispatchEvent(new Event('change',{bubbles:true}));
}
}
}
function run(){
patchPdf();hookOcr();
var s=document.getElementById('brandStyle');
if(!s){s=document.createElement('style');s.id='brandStyle';s.textContent='.calc-sub{font-size:12px;font-weight:500;color:#8f3f0e;letter-spacing:.02em;margin-top:4px}@media(max-width:620px){.calc-sub{font-size:11px}}';document.head.appendChild(s)}
var els=document.querySelectorAll('.calc-title');
for(var i=0;i<els.length;i++){var el=els[i];if(el.getAttribute('data-brand')==='1')continue;el.innerHTML='Рабочее место<div class="calc-sub">расчёт · логистика · спецификации</div>';el.setAttribute('data-brand','1');}
if(document.title&&/калькулятор/i.test(document.title))document.title=document.title.replace(/калькулятор/ig,'Рабочее место');
var nodes=document.querySelectorAll('th,label');
for(var j=0;j<nodes.length;j++){var n=nodes[j],t=n.textContent||'';if(t.indexOf('Объём')===-1&&t.indexOf('Объем')===-1&&t.indexOf('объём')===-1)continue;if(t.indexOf('м²')!==-1||t.indexOf('м2')!==-1)n.textContent=t.replace(/м²/g,'м³').replace(/м2/g,'м³');}
patchProducts();fixRows();addNewsAll();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
setInterval(run,1200);
})();
