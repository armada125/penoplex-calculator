(function(){
if(typeof matchProductOcr!=='function')return;
var ACCESSORY_HEAD=/^(активатор|очиститель|клей|герметик|скотч|лента|праймер|растворитель|обезжириватель)/;
var SKIP=['для','с','и','по','на','из','тип','шт','уп'];
function headToken(name){var t=canon(name).split(' ').map(unify).filter(function(w){return w&&!BRAND.has(w)&&SKIP.indexOf(w)===-1});return t[0]||''}
window.matchProductOcr=function(text){
var L=unify(text);if(L.length<3)return null;var best=null,bestScore=0;
PRODUCTS.forEach(function(p){
var toksAll=canon(p.name).split(' ').map(unify).filter(Boolean);
var toks=toksAll.filter(function(t){return !BRAND.has(t)});if(!toks.length)toks=toksAll;
var brandPresent=toksAll.some(function(t){return BRAND.has(t)&&L.indexOf(t)!==-1});
var head=headToken(p.name);
if(head&&ACCESSORY_HEAD.test(head)&&L.indexOf(head)===-1)return;
var matched=0,totalLen=0,cnt=0;
toks.forEach(function(t){totalLen+=t.length;if(L.indexOf(t)!==-1){matched+=t.length;cnt++}});
if(cnt===0)return;
var frac=matched/Math.max(totalLen,1);
var allShort=toks.every(function(t){return t.length<4});
if(allShort&&!brandPresent)return;
if(frac>=0.5){
var score=frac+cnt*0.01+((head&&L.indexOf(head)!==-1)?0.4:0);
if(score>bestScore){bestScore=score;best=p.name}
}
});
return best
};
})();
