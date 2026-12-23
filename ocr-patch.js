(function(){
var NL=document.getElementById('newsList');
if(NL){
var txt='Распознавание: короткие названия вроде «Гео» больше не путаются с геотекстилем и словом «ГЕОТЕК»';
var head=NL.firstElementChild;
if(!head||head.textContent.indexOf('геотекстил')===-1){
var d=document.createElement('div');d.className='news-item';
var a=document.createElement('span');a.className='news-date';a.textContent='23.12.2026';
var b=document.createElement('span');b.className='news-text';b.textContent=txt;
d.appendChild(a);d.appendChild(b);NL.insertBefore(d,NL.firstChild);
}
}
if(typeof matchProductOcr!=='function')return;
var ACCESSORY_HEAD=/^(активатор|очиститель|клей|герметик|скотч|лента|праймер|растворитель|обезжириватель)/;
var SKIP=['для','с','и','по','на','из','тип','шт','уп'];
function headToken(name){var t=canon(name).split(' ').map(unify).filter(function(w){return w&&!BRAND.has(w)&&SKIP.indexOf(w)===-1});return t[0]||''}
window.matchProductOcr=function(text){
var L=unify(text);if(L.length<3)return null;
var words=canon(text).split(' ').map(unify).filter(function(w){return w.length>1});
function present(h){if(!h)return false;return h.length<4?words.indexOf(h)!==-1:L.indexOf(h)!==-1}
var best=null,bestScore=0;
PRODUCTS.forEach(function(p){
var toksAll=canon(p.name).split(' ').map(unify).filter(function(w){return w&&w.length>1});
var toks=toksAll.filter(function(t){return !BRAND.has(t)});if(!toks.length)toks=toksAll;
var brandPresent=toksAll.some(function(t){return BRAND.has(t)&&L.indexOf(t)!==-1});
var h=headToken(p.name);
if(h&&ACCESSORY_HEAD.test(h)&&!present(h))return;
var matched=0,totalLen=0,cnt=0;
toks.forEach(function(t){totalLen+=t.length;if(present(t)){matched+=t.length;cnt++}});
if(cnt===0)return;
var frac=matched/Math.max(totalLen,1);
var allShort=toks.every(function(t){return t.length<4});
if(allShort&&!brandPresent)return;
if(frac>=0.5){
var score=frac+cnt*0.01+(present(h)?0.4:0);
if(score>bestScore){bestScore=score;best=p.name}
}
});
return best
};
})();
