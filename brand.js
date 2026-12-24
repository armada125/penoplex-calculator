(function(){
var ALIAS='Герметик краевой мл для наружных работ';
var TARGET='Клей-герметик универсальный FASTFIX серый, 600 мл';
var TESTD='Материал рулонный электропроводящий PLASTFOIL TEST D (100м2), 1Х100 м';
var SLOPES=[
{c:/A.?1/i,n:'ПЕНОПЛЭКС КРОВЛЯ УКЛОН А-1 (10/30х585х1185) 0,278 м3, 20 шт.',t:'10/30',packs:20,vol:0.278},
{c:/A.?2/i,n:'ПЕНОПЛЭКС КРОВЛЯ УКЛОН А-2 (30/50х585х1185) 0,277 м3, 10 шт.',t:'30/50',packs:10,vol:0.277},
{c:/B.?1/i,n:'ПЕНОПЛЭКС КРОВЛЯ УКЛОН В-1 (10/30х585х1185) 0,278 м3, 20 шт.',t:'10/30',packs:20,vol:0.278},
{c:/B.?2/i,n:'ПЕНОПЛЭКС КРОВЛЯ УКЛОН В-2 (30/50х585х1185) 0,277 м3, 10 шт.',t:'30/50',packs:10,vol:0.277}
];
function patchProducts(){
if(typeof PRODUCTS==='undefined'||!PRODUCTS||!PRODUCTS.length)return;
var hasAlias=false,hasTest=false;
for(var i=0;i<PRODUCTS.length;i++){
var p=PRODUCTS[i];if(!p)continue;
if(p.name===ALIAS)hasAlias=true;
if(/электропроводящий\s+PLASTFOIL\s+TEST\s+D/i.test(String(p.name||''))){
hasTest=true;p.name=TESTD;p.unit='м²';p.kind='roll';p.p=true;p.th=[{t:'—',area:100}];
}
if(/Уклон/i.test(String(p.name||''))){
for(var s=0;s<SLOPES.length;s++){var S=SLOPES[s];if(S.c.test(p.name)){
p.name=S.n;p.unit='м³';p.th=[{t:S.t,packs:S.packs,vol:S.vol}];p.p=true;break}}
}
}
if(!hasAlias)PRODUCTS.push({name:ALIAS,unit:'шт',th:[{t:'—'}],p:true});
if(!hasTest)PRODUCTS.push({name:TESTD,unit:'м²',kind:'roll',th:[{t:'—',area:100}],p:true});
}
function fixRows(){
var ins=document.querySelectorAll('#rows .prod');
for(var i=0;i<ins.length;i++){
var v=String(ins[i].value||''),nv=null;
if(/герметик/i.test(v)&&/краев/i.test(v)&&/наруж/i.test(v))nv=TARGET;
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
var s=document.getElementById('brandStyle');
if(!s){s=document.createElement('style');s.id='brandStyle';s.textContent='.calc-sub{font-size:12px;font-weight:500;color:#8f3f0e;letter-spacing:.02em;margin-top:4px}@media(max-width:620px){.calc-sub{font-size:11px}}';document.head.appendChild(s)}
var els=document.querySelectorAll('.calc-title');
for(var i=0;i<els.length;i++){var el=els[i];if(el.getAttribute('data-brand')==='1')continue;el.innerHTML='Рабочее место<div class="calc-sub">расчёт · логистика · спецификации</div>';el.setAttribute('data-brand','1');}
if(document.title&&/калькулятор/i.test(document.title))document.title=document.title.replace(/калькулятор/ig,'Рабочее место');
var nodes=document.querySelectorAll('th,label');
for(var j=0;j<nodes.length;j++){var n=nodes[j],t=n.textContent||'';if(t.indexOf('Объём')===-1&&t.indexOf('Объем')===-1&&t.indexOf('объём')===-1)continue;if(t.indexOf('м²')!==-1||t.indexOf('м2')!==-1)n.textContent=t.replace(/м²/g,'м³').replace(/м2/g,'м³');}
patchProducts();fixRows();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
setInterval(run,1200);
})();
