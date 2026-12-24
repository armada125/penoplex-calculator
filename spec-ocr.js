/* Разбор PDF для конвертера: правила docs/spec-rules.md, парсер spec-parser.js */
(function(){
if(!document.getElementById('ocrFile'))return;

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
function nz(s){s=String(s||'').toLowerCase().replace(/ё/g,'е');var m=LK;return s.replace(/[a-z]/g,function(c){return m[c]||c})}
function toks(s){return nz(s).split(/[^a-zа-я0-9]+/).filter(Boolean)}
function numList(s){var m=String(s||'').replace(/(\d)\s*[×xх]\s*(?=\d)/g,'$1x').match(/\d+(?:[.,]\d+)?/g)||[];return m.map(function(x){return parseFloat(x.replace(',','.'))})}

function findProduct(name){
  var t=nz(name);
  if(typeof window.findProduct==='function'){try{var r=window.findProduct(name);if(r)return r}catch(e){}}
  if(typeof PRODUCTS==='undefined')return null;
  var set={};toks(name).forEach(function(w){set[w]=1});
  var best=null,bs=0;
  PRODUCTS.forEach(function(p){
    var pt=toks(String(p.name||'')).filter(function(w){return !STOP[w]&&!BR[w]&&w.length>1});
    if(!pt.length)return;
    var tw=0,mw=0;
    pt.forEach(function(w){var num=/\d/.test(w);var wt=num?2:1;tw+=wt;if(num?(new RegExp('(^|[^0-9])'+w+'([^0-9]|$)').test(t)):set[w])mw+=wt});
    var sc=mw/tw;
    if(sc>bs){bs=sc;best=p}
  });
  return bs>=0.6?best:null;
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

function fire(el,types){types.forEach(function(t){try{el.dispatchEvent(new Event(t,{bubbles:true}))}catch(e){}})}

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
  items.forEach(function(it){
    var row=document.createElement('div');row.className='unrec-row';
    var n=document.createElement('input');n.value=it.name||'';
    var u=document.createElement('input');u.value=it.unit||'';
    var q=document.createElement('input');q.value=it.qty==null?'':it.qty;
    var c=document.createElement('input');c.value=it.reason||'';c.title=it.reason||'';
    row.appendChild(n);row.appendChild(u);row.appendChild(q);row.appendChild(c);
    unrecList.appendChild(row);
  });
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
    its.forEach(function(it){var y=it.transform[5];if(cur&&Math.abs(cur.y-y)<=3)cur.a.push(it);else{cur={y:y,a:[it]};rows.push(cur)}});
    rows.forEach(function(r){r.a.sort(function(a,b){return a.transform[4]-b.transform[4]});out.push(r.a.map(function(i){return i.str.trim()}).join(' '))});
  }
  return out;
}

async function handle(file){
  if(!file)return;
  if(!/\.pdf$/i.test(file.name)&&file.type!=='application/pdf'){say('Нужен файл в формате PDF');return}
  try{
    say('Чтение PDF…');
    var lines=await readLines(file);
    var mod=await import('./spec-parser.js?v=3');
    var items=mod.parseSpecification(lines);
    if(!items.length){say('Таблица «Спецификация» не найдена. Проверьте, что в PDF есть эта таблица.');return}
    var added=0,bad=[];
    items.forEach(function(it){
      if(typelessMembrane(it.name)){
        bad.push({name:it.name,unit:it.unit,qty:it.qty,reason:'не указан тип мембраны (Classic, Geo, Art)'});
        return;
      }
      var p=findProduct(it.name);
      if(!p){bad.push({name:it.name,unit:it.unit,qty:it.qty,reason:'нет подходящей позиции в справочнике'});return}
      var ti=thicknessIndex(p,it.name);
      if(ti<0){
        fillRow(p,-1,it.qty);
        bad.push({name:p.name,unit:it.unit,qty:it.qty,reason:'в спецификации не указана толщина либо её нет у позиции — толщина не заполнена'});
        added++;
        return;
      }
      var idx=fillRow(p,ti,it.qty);
      if(idx>=0)added++;else bad.push({name:it.name,unit:it.unit,qty:it.qty,reason:'не удалось заполнить строку в таблице'});
    });
    if(typeof window.calculate==='function'){try{window.calculate()}catch(e){}}
    showUnrec(bad);
    say('Готово: заполнено '+added+' поз.'+(bad.length?', требуют проверки: '+bad.length:'')+'. Номенклатура подставлена, толщину без данных не ставим.');
  }catch(e){say('Ошибка: '+(e&&e.message?e.message:e))}
}
})();
