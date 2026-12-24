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
var oldH=head.querySelectorAll('.unit-head');
for(var a=0;a<oldH.length;a++)oldH[a].parentNode.removeChild(oldH[a]);
var oldC=tbl.querySelectorAll('.unit-cell');
for(var b=0;b<oldC.length;b++)oldC[b].parentNode.removeChild(oldC[b]);
var th=document.createElement('th');th.className='unit-head';th.textContent='Ед. изм.';
head.appendChild(th);
var rows=tbl.querySelectorAll('tbody tr');
for(var i=0;i<rows.length;i++){
var tr=rows[i];
var inp=tr.querySelector('.prodtxt')||tr.querySelector('.prod');
var td=document.createElement('td');td.className='out unit-cell';
td.textContent=convUnit(inp?inp.value:'');
tr.appendChild(td);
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
var tr=rows[j];if(tr.querySelector('.unit-cell'))continue;
var inp=tr.querySelector('.prod');
var td=document.createElement('td');td.className='unit-cell';
td.textContent=logiUnit(inp?inp.value:'');
var ref=tr.children[3]||null;
tr.insertBefore(td,ref);
}
for(var q=0;q<rows.length;q++){
var rr=rows[q],cc=rr.querySelector('.unit-cell');if(!cc)continue;
var nn=rr.querySelector('.prod');
var vv=logiUnit(nn?nn.value:'');
if(cc.textContent!==vv)cc.textContent=vv;
}
}
function tick(){style();brand();addConv();addLogi()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tick);else tick();
setInterval(tick,700);
if(window.MutationObserver){new MutationObserver(tick).observe(document.body,{childList:true,subtree:true})}
})();
