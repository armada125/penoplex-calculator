(function(){
var BASE='ПЕНОПЛЭКС Гео';
function has(n){try{for(var i=0;i<PRODUCTS.length;i++){if(PRODUCTS[i].name===n)return true}}catch(e){}return false}
function fix(){
try{
if(typeof PRODUCTS==='undefined'||!has(BASE))return;
var ins=document.querySelectorAll('#rows .prod');
for(var i=0;i<ins.length;i++){
var v=String(ins[i].value||'').trim();
if(v!==BASE&&/^ПЕНОПЛ[ЭЕ]КС\s+Гео\s+[СC]$/i.test(v)){
ins[i].value=BASE;
ins[i].dispatchEvent(new Event('input',{bubbles:true}));
ins[i].dispatchEvent(new Event('change',{bubbles:true}));
}
}
}catch(e){}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix);else fix();
setInterval(fix,1200);
})();
