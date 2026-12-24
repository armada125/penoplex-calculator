(function(){
try{
if(!/convert\.html/.test(location.pathname))return;
var fi=document.getElementById('ocrFile');if(!fi)return;
var st0=document.getElementById('ocrStatus');
if(st0){var b=document.createElement('div');b.id='cfixBadge';b.style.cssText='margin-top:6px;font-size:11px;color:#2e7d32;font-weight:700';b.textContent='Проверка толщины плит: включена';st0.parentNode.insertBefore(b,st0.nextSibling)}
function norm(s){return String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[х×]/g,' ').replace(/[–—]/g,'-')}
function grab(f){
window.__cnvText='';
if(typeof pdfjsLib==='undefined')return;
var fr=new FileReader();
fr.onload=function(){
pdfjsLib.getDocument({data:new Uint8Array(fr.result)}).promise.then(function(pdf){
var ps=[];
for(var n=1;n<=pdf.numPages;n++){(function(n){ps.push(pdf.getPage(n).then(function(pg){return pg.getTextContent()}).then(function(tc){return tc.items.map(function(i){return i.str}).join(' ')}))})(n)}
return Promise.all(ps)
}).then(function(arr){window.__cnvText=norm(arr.join(' '))}).catch(function(){});
};
fr.readAsArrayBuffer(f);
}
fi.addEventListener('change',function(e){var f=e.target.files&&e.target.files[0];if(f)grab(f)},true);
function hasNum(n){var t=window.__cnvText;if(!t)return true;var re=new RegExp('(^|[^0-9.,])'+n.replace('.','[.,]')+'([^0-9]|$)');return re.test(t)}
function prodOf(tr){
var ins=tr.querySelectorAll('input');
for(var i=0;i<ins.length;i++){var v=String(ins[i].value||'');if(/пенопл[эе]кс|теплекс/i.test(v))return ins[i]}
return null}
function unrec(name,qty){
var list=document.getElementById('ocrUnrecList');var box=document.getElementById('ocrUnrec');
if(!list)return;
if(box)box.style.display='';
var d=document.createElement('div');d.className='unrec-row';
var i1=document.createElement('input');i1.value=name;i1.placeholder='Номенклатура';
var i2=document.createElement('input');i2.value=qty||'';i2.placeholder='Кол-во';
var sp=document.createElement('span');
d.appendChild(i1);d.appendChild(i2);d.appendChild(sp);list.appendChild(d);
}
function checkRow(tr){
if(!tr||!tr.querySelector)return;
var p=prodOf(tr);if(!p)return;
var v=String(p.value||'');
var sel=tr.querySelector('select');if(!sel||!sel.options.length)return;
var tv=sel.options[sel.selectedIndex].text||'';
var m=tv.match(/\d+(?:[.,]\d+)?/);if(!m)return;
var n=m[0].replace(',','.');
if(hasNum(n))return;
var q='';var ins=tr.querySelectorAll('input');
for(var i=0;i<ins.length;i++){if(ins[i]!==p){q=ins[i].value;break}}
unrec(v,q);tr.parentNode.removeChild(tr);
try{if(typeof calculate==='function')calculate()}catch(e){}
var st=document.getElementById('ocrStatus');
if(st)st.textContent='Толщина не найдена в документе — позиция перенесена в «Не удалось распознать».';
}
function scan(){document.querySelectorAll('#rows tr').forEach(function(tr){checkRow(tr)})}
var rows=document.getElementById('rows');
if(rows){
var mo=new MutationObserver(function(muts){
muts.forEach(function(m){m.addedNodes.forEach(function(nd){if(nd.nodeType===1&&nd.tagName==='TR'){setTimeout(function(){checkRow(nd)},0)}})});
});
mo.observe(rows,{childList:true});
}
document.addEventListener('change',function(e){if(e.target&&e.target.id==='ocrFile')setTimeout(scan,2500)},true);
}catch(e){}
})();
