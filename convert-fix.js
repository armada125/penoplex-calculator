(function(){
try{
if(!/convert\.html/.test(location.pathname))return;
var fi=document.getElementById('ocrFile');if(!fi)return;
var st0=document.getElementById('ocrStatus');
if(st0&&!document.getElementById('cfixBadge')){var b=document.createElement('div');b.id='cfixBadge';b.style.cssText='margin-top:6px;font-size:11px;color:#2e7d32;font-weight:700';b.textContent='Проверка толщины плит: включена';st0.parentNode.insertBefore(b,st0.nextSibling)}
var lines=[];
function norm(s){return String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[х×]/g,' ').replace(/[–—]/g,'-')}
function grab(f){
window.__cnvText='';lines=[];
if(typeof pdfjsLib==='undefined')return;
var fr=new FileReader();
fr.onload=function(){
pdfjsLib.getDocument({data:new Uint8Array(fr.result)}).promise.then(function(pdf){
var ps=[];
for(var n=1;n<=pdf.numPages;n++){(function(n){ps.push(pdf.getPage(n).then(function(pg){return pg.getTextContent()}).then(function(tc){return tc.items.map(function(i){return i.str}).join(' ')}))})(n)}
return Promise.all(ps)
}).then(function(arr){window.__cnvText=norm(arr.join(' '));build()}).catch(function(){});
};
fr.readAsArrayBuffer(f);
}
fi.addEventListener('change',function(e){var f=e.target.files&&e.target.files[0];if(f)grab(f)},true);
function build(){
lines=[];
var t=window.__cnvText||'',re=/(\d{2,3})\s+(\d{3,4})\s+(\d{3,4})/g,m;
while((m=re.exec(t))){
var back=t.slice(Math.max(0,m.index-80),m.index);
var ahead=t.slice(m.index+m[0].length,m.index+m[0].length+260);
var qm=ahead.match(/^[^а-яa-z]{0,40}?(\d[\d\s]*[.,]\d{1,2}|\d+)\s*м3/);
lines.push({th:m[1],back:back,q:qm?parseFloat(qm[1].replace(/\s/g,'').replace(',','.')):null});
}
}
function prodOf(tr){
var ins=tr.querySelectorAll('input');
for(var i=0;i<ins.length;i++){var v=String(ins[i].value||'');if(/пенопл[эе]кс|теплекс/i.test(v))return ins[i]}
return null}
function famOf(v){var s=v.replace(/пенопл[эе]кс/ig,' ').replace(/теплекс/ig,' ').trim();var w=s.split(/[^а-яa-z]+/i).filter(Boolean)[0]||'';return w.toLowerCase().replace(/ё/g,'е')}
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
var chosen=parseFloat(m[0].replace(',','.'));
var fam=famOf(v);if(!fam||!lines.length)return;
var nums=[],ins=tr.querySelectorAll('input');
for(var i=0;i<ins.length;i++){if(ins[i]===p)continue;var x=parseFloat(String(ins[i].value||'').replace(',','.'));if(isFinite(x)&&x>0)nums.push({n:x,raw:ins[i].value})}
var hit=null;
for(var j=0;j<lines.length;j++){
var L=lines[j];
if(!L.q||L.back.indexOf(fam.slice(0,6))<0)continue;
for(var k=0;k<nums.length;k++){if(Math.abs(nums[k].n-L.q)<0.02){hit=L;break}}
if(hit)break;
}
if(!hit)return;
if(parseFloat(hit.th)===chosen)return;
unrec(v+' — '+hit.th+' мм',nums.length?nums[0].raw:'');
tr.parentNode.removeChild(tr);
try{if(typeof calculate==='function')calculate()}catch(e){}
var st=document.getElementById('ocrStatus');
if(st)st.textContent='Толщина '+hit.th+' мм не найдена в справочнике — позиция перенесена в «Не удалось распознать».';
}
function scan(){document.querySelectorAll('#rows tr').forEach(function(tr){checkRow(tr)})}
var rows=document.getElementById('rows');
if(rows){
var mo=new MutationObserver(function(muts){
muts.forEach(function(m){m.addedNodes.forEach(function(nd){if(nd.nodeType===1&&nd.tagName==='TR'){setTimeout(function(){checkRow(nd)},0)}})});
});
mo.observe(rows,{childList:true});
}
document.addEventListener('change',function(e){if(e.target&&e.target.id==='ocrFile')setTimeout(scan,4000)},true);
}catch(e){}
})();
