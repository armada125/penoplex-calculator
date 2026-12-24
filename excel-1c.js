(function(){
if(window.__excel1cPatch)return;
window.__excel1cPatch=1;
function unitFor(name,fallback){
var n=String(name||'').toLowerCase().replace(/ё/g,'е');
if(/ferroplast|пвх\s*металл/.test(n))return 'шт';
if(/plastfoil|мембран/.test(n))return 'м2';
if(/соединительн.*лент|лента.*plastguard/.test(n))return 'пог.м';
if(/рейк|профил|планк/.test(n))return 'пог.м';
if(/саморез|дюбель|анкер|шайб|винт|шуруп|креп|насадк|подставк|стяжк|удлинит|фиксатор|воронк|аэратор|трап|огражд|клей|пена|герметик|очистител|скотч|активатор|комплект|лента/.test(n))return 'шт';
if(/геотекст|пароизоляц|пленк|стеклохолст|ткань|подложк|ацпл|цсп|плита|полотно/.test(n))return 'м2';
if(/пеноплэкс|теплекс|утеплител/.test(n))return 'м3';
var u=String(fallback||'').replace(/м³/g,'м3').replace(/м²/g,'м2').replace(/уп\.?/g,'шт');
if(u==='м3'||u==='м2'||u==='шт'||u==='пог.м')return u;
return 'м3';
}
var OB=window.Blob;
window.Blob=function(parts,opts){
if(opts&&opts.type&&String(opts.type).indexOf('text/csv')!==-1&&parts&&parts.length){
var txt=String(parts[0]||'');
var bom=txt.charCodeAt(0)===65279?'\ufeff':'';
if(bom)txt=txt.slice(1);
var rows=txt.split(/\r?\n/);
if(rows.length&&/Номенклатура;/.test(rows[0])){
rows[0]='Номенклатура;Количество;Ед.изм.;Толщина';
for(var i=1;i<rows.length;i++){
var c=rows[i].split(';');
if(c.length<3)continue;
c[2]=unitFor(c[0],c[2]);
rows[i]=c.join(';');
}
txt=rows.join('\r\n');
}
parts=[bom+txt];
}
return new OB(parts,opts);
};
window.Blob.prototype=OB.prototype;
})();
