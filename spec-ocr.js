/* Разбор PDF для конвертера: правила docs/spec-rules.md, парсер spec-parser.js */
(function(){
if(!document.getElementById('ocrFile'))return;

var MATCH_THRESHOLD=0.6;
var statusEl=document.getElementById('ocrStatus');
var unrec=document.getElementById('ocrUnrec');
var unrecList=document.getElementById('ocrUnrecList');
var tbody=document.getElementById('rows');

function say(t){if(statusEl)statusEl.textContent=t}

function detach(el){var c=el.cloneNode(true);el.parentNode.replaceChild(c,el);return c}
var fileInput=detach(document.getElementById('ocrFile'));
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
function nz(s){s=String(s||'').toLowerCase().replace(/ё/g,'е');return s.replace(/[a-z]/g,function(c){return LK[c]||c})}
function toks(s){return nz(s).split(/[^a-zа-я0-9]+/).filter(Boolean)}
function numList(s){var m=String(s||'').replace(/(\d)\s*[×xх]\s*(?=\d)/g,'$1x').match(/\d+(?:[.,]\d+)?/g)||[];return m.map(function(x){return parseFloat(x.replace(',','.'))})}

/* Индекс справочника строится один раз и только при первом разборе:
   brand.js подгружается позже и может дополнять PRODUCTS. */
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
      var w=words[j];
      var isNum=/\d/.test(w);
      var wt=isNum?2:1;
      total+=wt;
      items.push({w:w,wt:wt,num:isNum,re:isNum?new RegExp('(^|[^0-9])'+w+'([^0-9]|$)'):null});
    }
    INDEX.push({p:p,items:items,total:total});
  }
  return INDEX;
}

function findProduct(name){
  if(typeof window.findProduct==='function'){try{var r=window.findProduct(name);if(r)return r}catch(e){}}
  var idx=buildIndex();
  if(!idx.length)return null;
  var t=nz(name);
  var set={};toks(name).forEach(function(w){set[w]=1});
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
  var opts=p.th.map(function(x){var m=String(x.t).match(/\d+(?:[.,]\d+)?/);return m?parseFloat(m[0].replace(',','.')):NaN});
  for(var i=nums.length-1;i>=0;i--){for(var j=0;j<opts.length;j++){if(Math.abs(nums[i]-opts[j])<1e-6)return j}}
  return -1;
}

function typelessMembrane(name){
  var s=String(name||'').toLowerCase();
  return /мембран/.test(s)&&/plastfoil/.test(s)&&!/classic|geo|art|test|ferroplast|canvas/.test(s);
}

function emptyIndex(){
  var ins=tbody?tbody.querySelectorAll('input.prod, input[id^="p"]'):[];
  for(var k=0;k<ins.length;k++){if(!String(ins[k].value||'').trim())return parseInt(String(ins[k].id).replace('p',''),10)||k}
  return -1;
}

function fire(el,types){for(var i=0;i<types.length;i++){try{el.dispatchEvent(new Event(types[i],{bubbles:true}))}catch(e){}}}

function fillRow(p,ti,qty){
  var i=emptyIndex();
  if(i<0&&typeof window.addRow==='function')i=window.addRow();
  var pi=document.getElementById('p'+i);
  if(!pi)return -1;
  pi.value=p.name;fire(pi,['input','change']);
  if(typeof window.fillThicknesses==='function'){try{window.fillThicknesses(i)}catch(e){}}
  var sel=document.getElementById('t'+i);
  if(sel){sel.value=ti>=0?String(ti):'';fire(sel,['change'])}
  var v=document.getElementById('v'+i);
  if(v){v.value=qty;fire(v,['input','change'])}
  if(typeof window.fromQty==='function'){try{window.fromQty(i)}catch(e){}}
  return i;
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
      var cells2=[];
      for(var c=0;c<cells.length;c++)cells2.push(cells[c].str.trim());
      out.push(cells2.join(' '));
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
    var mod=await import('./spec-parser.js?v=4');
    var items=mod.parseSpecification(lines);
    if(!items.length){say('Таблица «Спецификация» не найдена. Проверьте, что в PDF есть эта таблица.');return}
    var added=0,bad=[];
    for(var k=0;k<items.length;k++){
      var it=items[k];
      if(typelessMembrane(it.name)){
        bad.push({name:it.name,unit:it.unit,qty:it.qty,reason:'не указан тип мембраны (Classic, Geo, Art)'});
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
