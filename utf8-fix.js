(function(){
if(window.__utf8Fix)return;
window.__utf8Fix=1;
var orig=window.Response&&Response.prototype&&Response.prototype.text;
if(!orig)return;
Response.prototype.text=function(){
try{
return this.clone().arrayBuffer().then(function(buf){
return new TextDecoder('utf-8').decode(buf);
});
}catch(e){return orig.call(this)}
};
})();
