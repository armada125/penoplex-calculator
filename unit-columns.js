(function(){
function normUnit(u){
var s=String(u||'').toLowerCase().replace(/\s+/g,'');
if(/м3|м³/.test(s))return 'м3';
if(/м2|м²/.test(s))return 'м2';
if(/пог|м\.п|мп/.test(s))return 'м.п.';
if(/шт/.test(s))return 'шт';
if(/уп/.test(s))return 'уп.';
if(/рул/.test(s))return 'рул.';
return u?String(u):'—';
}
function convUnit(name){
if(/уклон/i.test(String(name||'')))return 'м3';
if(typeof PRODUCTS==='undefined')return '—';
for(var i=0;i<PRODUCTS.length;i++){
var p=PRODUCTS[i];
if(p&&p.name===String(name||'').trim())return normUnit(p.unit);
}
return '—';
}
function logiUnit(name){
if(/уклон/i.test(String(name||'')))return 'м3';
if(typeof P==='undefined')return '—';
for(var i=0;i<P.length;i++){
var p=P[i];
if(p&&p.name===String(name||'').trim()){
if(p.kind==='roll')return 'м2';
if(p.kind==='pcs')return 'шт';
return normUnit(p.unit);
}
}
return '—';
}
function style(){
if(document.getElementById('unitColStyle'))return;
var s=document.createElement('style');s.id='unitColStyle';
s.textContent='.unit-cell{text-align:center;font-weight:700;white-space:nowrap;color:#555}.unit-head{white-space:nowrap}header .brand-img{transform:translateX(-7px)}.calc-sub{font-size:12px;font-weight:500;color:#8f3f0e;letter-spacing:.02em;margin-top:4px}@media(max-width:620px){header .brand-img{transform:translateX(-4px)}.calc-sub{font-size:11px}}';
document.head.appendChild(s);
}
function brand(){
var els=document.querySelectorAll('.calc-title');
for(var i=0;i<els.length;i++){
var el=els[i];
if(el.getAttribute('data-brand')==='1')continue;
el.innerHTML='Рабочее место<div class="calc-sub">расчёт · логистика · спецификации</div>';
el.setAttribute('data-brand','1');
}
}
function convTable(){
var all=document.querySelectorAll('table');
for(var i=0;i<all.length;i++){
var h=all[i].querySelector('thead');
if(h&&/кратно\s+упаковкам/i.test(h.textContent||''))return all[i];
}
return null;
}
function addConv(){
var tbl=convTable();
if(!tbl)return;
var head=tbl.querySelector('thead tr');
if(!head)return;
if(!head.querySelector('.unit-head')){
var th=document.createElement('th');th.className='unit-head';th.textContent='Ед. изм.';
head.appendChild(th);
}
var rows=tbl.querySelectorAll('tbody tr');
for(var i=0;i<rows.length;i++){
var tr=rows[i];
var inp=tr.querySelector('.prodtxt')||tr.querySelector('.prod');
var v=convUnit(inp?inp.value:'');
var c=tr.querySelector('.unit-cell');
if(!c){c=document.createElement('td');c.className='out unit-cell';tr.appendChild(c)}
if(c.textContent!==v)c.textContent=v;
}
}
function addLogi(){
var tbl=document.querySelector('.card table');
if(!tbl||!document.getElementById('rows'))return;
var head=tbl.querySelector('thead tr');
if(head&&!head.querySelector('.unit-head')){
var ths=head.children;var at=2;
for(var i=0;i<ths.length;i++){if(/номенклатура/i.test(ths[i].textContent||'')){at=i;break}}
var th=document.createElement('th');th.className='unit-head';th.textContent='Ед. изм.';
head.insertBefore(th,ths[at+1]||null);
}
var rows=document.querySelectorAll('#rows tr');
for(var j=0;j<rows.length;j++){
var tr=rows[j];
var inp=tr.querySelector('.prod');
var vv=logiUnit(inp?inp.value:'');
var c=tr.querySelector('.unit-cell');
if(!c){c=document.createElement('td');c.className='unit-cell';tr.insertBefore(c,tr.children[3]||null)}
if(c.textContent!==vv)c.textContent=vv;
}
}
var busy=false;
function tick(){if(busy)return;busy=true;style();brand();addConv();addLogi();busy=false}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tick);else tick();
setInterval(tick,900);
if(window.MutationObserver){new MutationObserver(function(){setTimeout(tick,0)}).observe(document.body,{childList:true,subtree:true})}
})();
