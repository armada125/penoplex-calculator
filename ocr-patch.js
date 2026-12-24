(function(){
try{
if(typeof PRODUCTS!=='undefined'&&PRODUCTS.length){
var R1='Рейка прижимная алюминиевая, 2,0 м (уп. 25 шт/50 м)',R2='Рейка краевая алюминиевая, 2,0 м (уп. 25 шт/50 м)';
for(var rp=PRODUCTS.length-1;rp>=0;rp--){
var rn=String((PRODUCTS[rp]&&PRODUCTS[rp].name)||'');
if(/рейк/i.test(rn)&&/алюмин/i.test(rn)&&rn!==R1&&rn!==R2)PRODUCTS.splice(rp,1);
}
var hasR=function(n){for(var z=0;z<PRODUCTS.length;z++){if(PRODUCTS[z].name===n)return true}return false};
if(!hasR(R1))PRODUCTS.push({name:R1,unit:'пог.м',len:50,lab:'уп.',th:[{t:'—'}],p:true});
if(!hasR(R2))PRODUCTS.push({name:R2,unit:'пог.м',len:50,lab:'уп.',th:[{t:'—'}],p:true});
}
}catch(e){}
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
if(location.pathname.indexOf('logistics')!==-1){
try{if(typeof P!=='undefined'){var hp=function(n){for(var z=0;z<P.length;z++){if(P[z].name===n)return true}return false};if(!hp('Соединительная лента PLASTGUARD двусторонняя'))P.push({name:'Соединительная лента PLASTGUARD двусторонняя',kind:'pcs',unit:'шт',th:[{t:'1 пог.м',pack:1,dims:[0.10,0.10,0.02]}]});if(!hp('ПВХ металл PLASTFOIL FERROPLAST серый 1×2 м'))P.push({name:'ПВХ металл PLASTFOIL FERROPLAST серый 1×2 м',kind:'pcs',unit:'шт',th:[{t:'1 шт',pack:1,dims:[1.00,0.10,0.10]}]})}}catch(e){}
try{if(typeof P!=='undefined'){for(var vz=P.length-1;vz>=0;vz--){if(/пароизоляц/i.test(P[vz].name||''))P.splice(vz,1)}P.push({name:'Пленка полимерная пароизоляционная ПЛАСТФОИЛ полурукав, 200 мкм, (1,5х2)х100 м',kind:'roll',unit:'м²',th:[{t:'300 м²',area:300,rw:57,rd:0.45,len:1.5}]})}}catch(e){}
try{if(typeof P!=='undefined'){for(var rz=P.length-1;rz>=0;rz--){if(/рейк/i.test(P[rz].name||'')&&/алюмин/i.test(P[rz].name||''))P.splice(rz,1)}P.push({name:'Рейка прижимная алюминиевая, 2,0 м (уп. 25 шт/50 м)',kind:'pcs',unit:'шт',th:[{t:'25 шт/уп (50 м)',pack:25,dims:[2.05,0.10,0.10]}]});P.push({name:'Рейка краевая алюминиевая, 2,0 м (уп. 25 шт/50 м)',kind:'pcs',unit:'шт',th:[{t:'25 шт/уп (50 м)',pack:25,dims:[2.05,0.10,0.10]}]})}}catch(e){}
var ofp=window.findProduct;
if(typeof ofp==='function'){
window.findProduct=function(name){
var s=String(name||'').toLowerCase().replace(/[х×]/g,'x').replace(/\s+/g,' ');
if(/пароизоляц|полурукав/.test(s))return ofp('Пленка полимерная пароизоляционная ПЛАСТФОИЛ полурукав, 200 мкм, (1,5х2)х100 м');
if(/рейк/.test(s)&&/прижим/.test(s))return ofp('Рейка прижимная алюминиевая, 2,0 м (уп. 25 шт/50 м)');
if(/рейк/.test(s)&&/краев/.test(s))return ofp('Рейка краевая алюминиевая, 2,0 м (уп. 25 шт/50 м)');
if(/прижимн/.test(s)&&/рейк/.test(s))return ofp('Рейка прижимная алюминиевая, 2,0 м (уп. 25 шт/50 м)');
if(/краев/.test(s)&&/рейк/.test(s))return ofp('Рейка краевая алюминиевая, 2,0 м (уп. 25 шт/50 м)');
return ofp(name);
};
}
}
})();
