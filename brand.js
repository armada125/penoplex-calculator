(function(){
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
var nodes=document.querySelectorAll('th,label,div,span');
for(var j=0;j<nodes.length;j++){
var n=nodes[j];
if(n.children.length)continue;
var t=n.textContent||'';
if(t.indexOf('Объём к заказу')!==-1&&(t.indexOf('м²')!==-1||t.indexOf('м2')!==-1)){
var nt=t.replace(/м²/g,'м³').replace(/м2/g,'м³');
if(n.textContent!==nt)n.textContent=nt;
}
}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
setInterval(run,1200);
})();
