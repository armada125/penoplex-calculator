/* Разбор PDF для конвертера: правила docs/spec-rules.md, парсер spec-parser.js */
(function(){
if(!document.getElementById('ocrFile'))return;

var MATCH_THRESHOLD=0.6;
var statusEl=document.getElementById('ocrStatus');
var unrec=document.getElementById('ocrUnrec');
var unrecList=document.getElementById('ocrUnrecList');
var tbody=document.getElementById('rows');

function say(t){if(statusEl)statusEl.textContent=t}

var fileInput=document.getElementById('ocrFile');
var drop=document.getElementById('ocrDrop');
if(drop){drop.addEventListener('click',function(){fileInput.click()});
drop.addEventListener('dragover',function(e){e.preventDefault();drop.classList.add('over')});
drop.addEventListener('dragleave',function(){drop.classList.remove('over')});
drop.addEventListener('drop',function(e){e.preventDefault();drop.classList.remove('over');var f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(f)handle(f)});}
fileInput.addEventListener('change',function(){var f=fileInput.files&&fileInput.files[0];fileInput.value='';if(f)handle(f)});

var LK={a:'а',c:'с',e:'е',o:'о',p:'р',x:'х',k:'к',m:'м',t:'т',b:'в',h:'н',y:'у'};
var STOP={};
'для и с по на из мм шт уп упак св тип лист листов рул м2 м3 пог'.split(' ').forEach(function(w){STOP[w]=1});
var BR={'пеноплекс':1,'пеноплэкс':1};
function nz(s){s=String(s||'').toLowerCase().replace(/ё/g,'е').replace(/plastifoil/g,'plastfoil');return s.replace(/[a-z]/g,function(c){return LK[c]||c})}
function toks(s){return nz(s).split(/[^a-zа-я0-9]+/).filter(Boolean)}
function numList(s){var m=String(s||'').replace(/(\d)\s*[×xх]\s*(?=\d)/g,'$1x').match(/\d+(?:[.,]\d+)?/g)||[];return m.map(function(x){return parseFloat(x.replace(',','.'))})}

function renameNom(){
  if(typeof PRODUCTS==='undefined'||!PRODUCTS)return;
  for(var i=0;i<PRODUCTS.length;i++){
    var p=PRODUCTS[i];
    if(p&&typeof p.name==='string')p.name=p.name.replace(/PLASTIFOIL/g,'PLASTFOIL');
  }
}

var SLOPE_RE=/(?:уклон\w*)[^a-zа-я0-9]*([abав])[\s.\-–—]*([12])/i;
var SLOPE_RE2=/\b([abав])[\s.\-–—]*([12])\b/i;
function slopeKey(name){
  var s=String(name||'').toLowerCase().replace(/ё/g,'е');
  if(s.indexOf('уклон')===-1)return null;
  var m=SLOPE_RE.exec(s)||SLOPE_RE2.exec(s);
  if(!m)return null;
  var L=m[1],D=m[2];
  if(L==='a'||L==='а')L='а';else if(L==='b'||L==='в')L='в';else return null;
  return L+'-'+D;
}

function normalizeSlopes(){
  if(typeof PRODUCTS==='undefined'||!PRODUCTS)return;
  var seen={};
  for(var i=PRODUCTS.length-1;i>=0;i--){
    var p=PRODUCTS[i];
    if(!p)continue;
    var pn=String(p.name||'');
    if(pn.toLowerCase().replace(/ё/g,'е').indexOf('уклон')===-1)continue;
    var key=slopeKey(pn);
    if(/кровл/i.test(pn)){
      if(!key){PRODUCTS.splice(i,1);continue}
      p.name='ПЕНОПЛЭКС Основа Уклон '+(key.charAt(0)==='а'?'A':'B')+'-'+key.charAt(2);
    }
    if(!key)continue;
    if(seen[key]){PRODUCTS.splice(i,1);continue}
    seen[key]=1;
  }
}

renameNom();
normalizeSlopes();

var PRODUCT_HINT=/пеноплекс|пеноплэкс|plastfoil|plastifoil|plastguard|мембран|утеплител|геотекстил|стеклохолст|профил|воронк|аэратор|дюбел|саморез|рейк|лент|клей|герметик|пленк|праймер|очистител|трап|скотч|тест|test|плит[аы]|рулон/i;
var NOISE=[
  /жилой/i,
  /комплекс|ко\s*лекс/i,
  /объект/i,
  /местност/i,
  /ветров/i,
  /рекомендат/i,
  /технологическ/i,
  /учт[её]н/i,
  /спецификац/i,
  /расч[её]т/i,
  /секция/i,
  /ед\.?\s*изм/i,
  /примечан/i,
  /приложени/i,
  /находится/i,
  /городской\s+территор/i
];
function isNoise(name){
  var s=String(name||'').trim();
  if(!s)return true;
  if(PRODUCT_HINT.test(s))return false;
  for(var i=0;i<NOISE.length;i++){if(NOISE[i].test(s))return true}
  return false;
}

var INDEX=null;
function buildIndex(){
  if(INDEX)return INDEX;
  INDEX=[];
  if(typeof PRODUCTS==='undefined')return INDEX;
  for(var i=0;i<PRODUCTS.length;i++){
    var p=PRODUCTS[i];
    var words=toks(String(p.name||'')).filter(function(w){return !STOP[w]&&!BR[w]&&w.length>1});
    if(!words.length)continue;
    var total=0,items=[];
    for(var j=0;j<words.length;j++){
      var w=words[j],isNum=/\d/.test(w),wt=isNum?2:1;
      total+=wt;
      items.push({w:w,wt:wt,num:isNum,re:isNum?new RegExp('(^|[^0-9])'+w+'([^0-9]|$)'):null});
    }
    INDEX.push({p:p,items:items,total:total});
  }
  return INDEX;
}

function findProduct(name){
  if(typeof window.findProduct==='function'){try{var r=window.findProduct(name);if(r&&!/кровл/i.test(String(r.name||'')))return r}catch(e){}}
  var idx=buildIndex();
  if(!idx.length)return null;
  var t=nz(name),set={};
  toks(name).forEach(function(w){set[w]=1});
  var best=null,bs=0;
  for(var i=0;i<idx.length;i++){
    var e=idx[i],mw=0;
    for(var j=0;j<e.items.length;j++){
      var it=e.items[j];
      if(it.num?it.re.test(t):set[it.w])mw+=it.wt;
    }
    var sc=mw/e.total;
    if(sc>bs){bs=sc;best=e.p}
  }
  return bs>=MATCH_THRESHOLD?best:null;
}

function thicknessIndex(p,name){
  if(!p||!Array.isArray(p.th))return -1;
  if(p.th.length===1)return 0;
  var nums=numList(name).filter(function(n){return n>1});
  var opts=p.th.map(function(x){var m=String(x.t).match(/\d+(?:[.,]\d+)?/g);return m?m.map(function(v){return parseFloat(v.replace(',','.'))}):[]});
  for(var i=nums.length-1;i>=0;i--){
    for(var j=0;j<opts.length;j++){
      for(var q=0;q<opts[j].length;q++){if(Math.abs(nums[i]-opts[j][q])<1e-6)return j}
    }
  }
  return -1;
}

function findSlopeProduct(name){
  if(typeof PRODUCTS==='undefined')return null;
  var key=slopeKey(name);
  if(!key)return null;
  for(var i=0;i<PRODUCTS.length;i++){
    var p=PRODUCTS[i];
    if(!p)continue;
    var pn=String(p.name||'');
    if(/кровл/i.test(pn))continue;
    if(slopeKey(pn)===key)return p;
  }
  return null;
}

function typelessMembrane(name){
  var s=String(name||'').toLowerCase();
  return /мембран/.test(s)&&/plastfoil|plastifoil/.test(s)&&!/classic|geo|art|test|ferroplast|canvas/.test(s);
}

function lastRows(){return tbody?tbody.querySelectorAll('tr'):[]}
function rowFields(tr){
  return {
    prod:tr.querySelector('input.prod, input[id^="p"]'),
    sel:tr.querySelector('select'),
    qty:tr.querySelector('input.num, input[id^="v"]')
  };
}
function findEmptyRow(){
  var rs=lastRows();
  for(var i=0;i<rs.length;i++){
    var f=rowFields(rs[i]);
    if(f.prod&&!String(f.prod.value||'').trim())return rs[i];
  }
  return null;
}
function fire(el,types){for(var i=0;i<types.length;i++){try{el.dispatchEvent(new Event(types[i],{bubbles:true}))}catch(e){}}}

function fillRow(p,ti,qty){
  var tr=findEmptyRow();
  if(!tr&&typeof window.addRow==='function'){
    try{window.addRow()}catch(e){}
    var rs=lastRows();
    if(rs.length)tr=rs[rs.length-1];
  }
  if(!tr)return -1;
  var f=rowFields(tr);
  if(!f.prod)return -1;

  f.prod.value=p.name;
  fire(f.prod,['input','change']);
  if(f.sel){f.sel.value=ti>=0?String(ti):'';fire(f.sel,['change'])}
  if(f.qty){f.qty.value=qty;fire(f.qty,['input','change'])}
  if(typeof window.hideSuggest==='function'){try{window.hideSuggest()}catch(e){}}
  return 1;
}

function showUnrec(items){
  if(!unrec||!unrecList)return;
  unrecList.innerHTML='';
  if(!items.length){unrec.style.display='none';return}
  for(var k=0;k<items.length;k++){
    var it=items[k];
    var row=document.createElement('div');row.className='unrec-row';
    var n=document.createElement('input');n.value=it.name||'';
    var u=document.createElement('input');u.value=it.unit||'';
    var q=document.createElement('input');q.value=it.qty==null?'':it.qty;
    var c=document.createElement('input');c.value=it.reason||'';c.title=it.reason||'';
    row.appendChild(n);row.appendChild(u);row.appendChild(q);row.appendChild(c);
    unrecList.appendChild(row);
  }
  unrec.style.display='';
}

async function readLines(file){
  if(typeof pdfjsLib==='undefined'){await new Promise(function(res,rej){var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js';s.onload=res;s.onerror=function(){rej(new Error('Нет доступа к библиотеке PDF'))};document.head.appendChild(s)})}
  pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
  var pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;
  var out=[];
  for(var n=1;n<=pdf.numPages;n++){
    var page=await pdf.getPage(n);
    var tc=await page.getTextContent();
    var its=tc.items.filter(function(it){return it.str&&it.str.trim()});
    var rows=[],cur=null;
    for(var k=0;k<its.length;k++){
      var it=its[k],y=it.transform[5];
      if(cur&&Math.abs(cur.y-y)<=3)cur.a.push(it);else{cur={y:y,a:[it]};rows.push(cur)}
    }
    for(var r=0;r<rows.length;r++){
      var cells=rows[r].a.sort(function(a,b){return a.transform[4]-b.transform[4]});
      var parts=[];
      for(var c=0;c<cells.length;c++)parts.push(cells[c].str.trim());
      out.push(parts.join(' '));
    }
  }
  return out;
}

async function handle(file){
  if(!file)return;
  if(!/\.pdf$/i.test(file.name)&&file.type!=='application/pdf'){say('Нужен файл в формате PDF');return}
  try{
    say('Чтение PDF…');
    var lines=await readLines(file);
    renameNom();
    normalizeSlopes();
    INDEX=null;
    var mod=await import('./spec-parser.js?v=7');
    var items=mod.parseSpecification(lines);
    if(!items.length){say('Таблица «Спецификация» не найдена. Проверьте, что в PDF есть эта таблица.');return}
    var added=0,bad=[];
    for(var k=0;k<items.length;k++){
      var it=items[k];
      if(isNoise(it.name))continue;
      if(typelessMembrane(it.name)){
        bad.push({name:it.name,unit:it.unit,qty:it.qty,reason:'не указан тип мембраны (Classic, Geo, Art)'});
        continue;
      }
      var sp=findSlopeProduct(it.name);
      if(sp){
        var si=(typeof PRODUCTS!=='undefined')?PRODUCTS.indexOf(sp):-1;
        if(fillRow(sp,si,it.qty)>=0)added++;
        else bad.push({name:it.name,unit:it.unit,qty:it.qty,reason:'не удалось заполнить строку в таблице'});
        continue;
      }
      var p=findProduct(it.name);
      if(!p){bad.push({name:it.name,unit:it.unit,qty:it.qty,reason:'нет подходящей позиции в справочнике'});continue}
      var ti=thicknessIndex(p,it.name);
      if(ti<0){
        fillRow(p,-1,it.qty);
        bad.push({name:p.name,unit:it.unit,qty:it.qty,reason:'в спецификации не указана толщина либо её нет у позиции — толщина не заполнена'});
        added++;
        continue;
      }
      if(fillRow(p,ti,it.qty)>=0)added++;
      else bad.push({name:it.name,unit:it.unit,qty:it.qty,reason:'не удалось заполнить строку в таблице'});
    }
    if(typeof window.calculate==='function'){try{window.calculate()}catch(e){}}
    showUnrec(bad);
    say('Готово: заполнено '+added+' поз.'+(bad.length?', требуют проверки: '+bad.length:'')+'. Номенклатура подставлена, толщину без данных не ставим.');
  }catch(e){say('Ошибка: '+(e&&e.message?e.message:e))}
}
})();
