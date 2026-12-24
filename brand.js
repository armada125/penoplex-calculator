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
var nodes=document.querySelectorAll('th,label,div,span,td');
for(var j=0;j<nodes.length;j++){
var n=nodes[j];
var t=n.textContent||'';
var vol=t.indexOf('Объём')!==-1||t.indexOf('Объем')!==-1||t.indexOf('объём')!==-1;
if(!vol)continue;
if(n.children.length){
var h=n.innerHTML;
if(h.indexOf('м²')!==-1||h.indexOf('м2')!==-1)n.innerHTML=h.replace(/м²/g,'м³').replace(/м2/g,'м³');
}else if(t.indexOf('м²')!==-1||t.indexOf('м2')!==-1){
n.textContent=t.replace(/м²/g,'м³').replace(/м2/g,'м³');
}
}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
setInterval(run,1200);

if(!window.__csv1cPatch){
window.__csv1cPatch=1;
var OrigBlob=window.Blob;
window.Blob=function(parts,opts){
if(opts&&opts.type&&String(opts.type).indexOf('text/csv')!==-1&&parts&&parts.length){
var txt=String(parts[0]||'');
var rows=txt.split(/\r?\n/);
if(rows.length&&/Номенклатура;/.test(rows[0])){
rows[0]='Номенклатура;Количество;Ед.изм.;Толщина';
for(var i=1;i<rows.length;i++){
var c=rows[i].split(';');
if(c.length<3)continue;
var name=c[0]||'';
var unit=String(c[2]||'').replace(/м³/g,'м3').replace(/м²/g,'м2');
if(/рейк|профил|планк/i.test(name))unit='пог.м';
else if(/шт/i.test(unit))unit='шт';
else if(unit==='уп.')unit='шт';
c[2]=unit;
rows[i]=c.join(';');
}
txt=rows.join('\r\n');
}
parts=[txt];
}
return new OrigBlob(parts,opts);
};
window.Blob.prototype=OrigBlob.prototype;
}
})();
