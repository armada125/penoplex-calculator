(function(){
var ALIAS='Герметик краевой мл для наружных работ';
var TARGET='Клей-герметик универсальный FASTFIX серый, 600 мл';
var TESTD='Материал рулонный электропроводящий PLASTFOIL TEST D (100м2), 1Х100 м';
function patchProducts(){
if(typeof PRODUCTS==='undefined'||!PRODUCTS||!PRODUCTS.length)return;
var hasAlias=false,hasTest=false;
for(var i=0;i<PRODUCTS.length;i++){
var p=PRODUCTS[i];if(!p)continue;
if(p.name===ALIAS)hasAlias=true;
if(/электропроводящий\s+PLASTFOIL\s+TEST\s+D/i.test(String(p.name||''))){
hasTest=true;
p.name=TESTD;
p.unit='м²';
p.kind='roll';
p.p=true;
p.th=[{t:'—',area:100}];
}
}
if(!hasAlias)PRODUCTS.push({name:ALIAS,unit:'шт',th:[{t:'—'}],p:true});
if(!hasTest)PRODUCTS.push({name:TESTD,unit:'м²',kind:'roll',th:[{t:'—',area:100}],p:true});
}
function fixHerbetic(){
var ins=document.querySelectorAll('#rows .prod');
for(var i=0;i<ins.length;i++){
var v=String(ins[i].value||'');
if(/герметик/i.test(v)&&/краев/i.test(v)&&/наруж/i.test(v)){
ins[i].value=TARGET;
ins[i].dispatchEvent(new Event('input',{bubbles:true}));
ins[i].dispatchEvent(new Event('change',{bubbles:true}));
}
if(/электропроводящий\s+PLASTFOIL\s+TEST\s+D/i.test(v)){
ins[i].value=TESTD;
ins[i].dispatchEvent(new Event('input',{bubbles:true}));
ins[i].dispatchEvent(new Event('change',{bubbles:true}));
}
}
}
function run(){
var s=document.getElementById('brandStyle');
if(!s){s=document.createElement('style');s.id='brandStyle';s.textContent='.calc-sub{font-size:12px;font-weight:500;color:#8f3f0e;letter-spacing:.02em;margin-top:4px}@media(max-width:620px){.calc-sub{font-size:11px}}';document.head.appendChild(s)}
var els=document.querySelectorAll('.calc-title');
for(var i=0;i<els.length;i++){
var el=els[i];
if(el.getAttribute('data-brand')==='1')continue;
el.innerHTML='Рабочее место<div class="calc-sub">расчёт · логистика · спецификации</div>';
el.setAttribute('data-brand','1');
}
if(document.title&&/калькулятор/i.test(document.title))document.title=document.title.replace(/калькулятор/ig,'Рабочее место');
var nodes=document.querySelectorAll('th,label');
for(var j=0;j<nodes.length;j++){
var n=nodes[j];
var t=n.textContent||'';
if(t.indexOf('Объём')===-1&&t.indexOf('Объем')===-1&&t.indexOf('объём')===-1)continue;
if(t.indexOf('м²')!==-1||t.indexOf('м2')!==-1)n.textContent=t.replace(/м²/g,'м³').replace(/м2/g,'м³');
}
patchProducts();
fixHerbetic();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
setInterval(run,1200);
})();
