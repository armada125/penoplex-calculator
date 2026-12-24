/* Перенос в «Логистику для ЭТрН», выгрузка файла для 1С, кнопки удаления, нумерация строк */
(function(){
  /* исправление написания: PLASTIFOIL -> PLASTFOIL */
  if(typeof PRODUCTS!=='undefined'&&PRODUCTS.length){
    for(var pi=0;pi<PRODUCTS.length;pi++){
      if(PRODUCTS[pi]&&PRODUCTS[pi].name&&PRODUCTS[pi].name.indexOf('PLASTIFOIL')!==-1){
        PRODUCTS[pi].name=PRODUCTS[pi].name.split('PLASTIFOIL').join('PLASTFOIL');
      }
    }
  }

  /* Геотекстиль TERRAISOL: в 1С только пять актуальных позиций.
     Плотность берём из спецификации, площадь рулона — 100 или 200 м2. */
  var GEO_CATALOG=[
    {d:150,eco:false,area:200,name:'Геотекстиль TERRAISOL 150 гр/м2 (200 м2), 2х100 м'},
    {d:300,eco:false,area:100,name:'Геотекстиль TERRAISOL 300 гр/м2 (100 м2), 2х50 м'},
    {d:150,eco:true,area:100,name:'Геотекстиль TERRAISOL ЭКО 150 гр/м2 (100 м2), 2х50 м'},
    {d:500,eco:true,area:100,name:'Геотекстиль TERRAISOL ЭКО 500 гр/м2 (100 м2), 2х50 м'},
    {d:150,eco:false,area:100,name:'Геотекстиль TERRAISOL 150 гр/м2 (100 м2), 2х50 м'}
  ];

  /* Пароизоляция: в 1С только одна актуальная позиция. */
  var VAPOR_NAME='Пленка полимерная пароизоляционная ПЛАСТФОИЛ полурукав, 200 мкм, (1,5х2)х100 м';

  function isGeoName(n){
    return /геотекстиль|геотек|полотно нетканое/i.test(String(n||''));
  }

  if(typeof PRODUCTS!=='undefined'&&PRODUCTS.length){
    for(var gi=PRODUCTS.length-1;gi>=0;gi--){
      if(PRODUCTS[gi]&&isGeoName(PRODUCTS[gi].name))PRODUCTS.splice(gi,1);
    }
    for(var gj=0;gj<GEO_CATALOG.length;gj++){
      var e=GEO_CATALOG[gj];
      PRODUCTS.push({name:e.name,unit:'м²',th:[{t:'—',area:e.area}],p:true});
    }
    for(var vi=PRODUCTS.length-1;vi>=0;vi--){
      if(PRODUCTS[vi]&&/пароизоляц/i.test(PRODUCTS[vi].name||''))PRODUCTS.splice(vi,1);
    }
    PRODUCTS.push({name:VAPOR_NAME,unit:'м²',th:[{t:'—',area:300}],p:true});
  }

  var SHOW_MAP_BUTTON=false;
  var MAP_KEY='penoplexMap1c';
  var BTN_STYLE='flex:1 1 0;min-width:0;border:0;border-radius:13px;padding:14px 10px;font-size:15px;font-weight:750;font-family:inherit;line-height:1.25;background:#D05F1E;color:#fff;cursor:pointer;white-space:normal';
  var NUM_STYLE='text-align:center;padding:4px 2px;color:#999;font-size:12px;font-weight:700';

  /* точные названия мембран из справочника 1С: с форматом рулона */
  var CATALOG_1C=[
    'PLASTFOIL Art 1.5 (2.0\u044510 м=20 м2/рул)',
    'PLASTFOIL Art 1.8 (2.0\u044510 м=20 м2/рул)',
    'PLASTFOIL Classic 1.2 (2,1\u044525=52,5 м2/рул.)',
    'PLASTFOIL Classic 1.5 (2.1\u044520 м=42.0 м2/рул)',
    'PLASTFOIL Classic 1.8 (2.1\u044515 м=31,5 м2/рул)',
    'PLASTFOIL Classic 2.0 (2.1\u044515 м=31.5 м2/рул)',
    'PLASTFOIL COVER P 1.5 (2.0\u044520=40 м2/рул.)',
    'PLASTFOIL Eco 1.2 (2.1\u044525 м=52.5 м2/рул)',
    'PLASTFOIL Eco 1.5 (2.1\u044520 м=42 м2/рул)',
    'PLASTFOIL Eco 2.0 (2.1\u044515 м=31.5 м2/рул)',
    'PLASTFOIL Geo 1.5 (2.0\u044520 м=40 м2/рул)',
    'PLASTFOIL Geo 2.0 (2.0\u044520 м=40 м2/рул)',
    'PLASTFOIL Polar 1.2 (2.1\u044525 м=52.5 м2/рул)',
    'PLASTFOIL Polar 1.2, RAL 5015 (2.1\u044525 м=52.5 м2/рул)',
    'PLASTFOIL Polar 1.5 (2.1\u044520 м=42 м2/рул)',
    'PLASTFOIL Polar 2.0 (2.1\u044515 м=31.5 м2/рул)'
  ];

  function ready(fn){
    if(document.readyState!=='loading')fn();
    else document.addEventListener('DOMContentLoaded',fn);
  }

  function setGeoProduct(tr,sel,name){
    if(sel.value===name)return;
    sel.value=name;
    var i=+String(sel.id).slice(1);
    if(typeof fillThicknesses==='function'){
      try{fillThicknesses(i)}catch(e){}
    }
    var txt=document.getElementById('pt'+i);
    if(txt)txt.value=name;
  }

  /* Старая строка «TERRAISOL плотность 150» без площади рулона
     заменяется на позицию 150 гр/м2 (100 м2), 2х50 м. */
  function normalizeGeoRows(){
    if(location.pathname.indexOf('convert')===-1)return;
    var body=document.getElementById('rows');
    if(!body)return;
    var target=GEO_CATALOG[4].name;
    var rows=[].slice.call(body.querySelectorAll('tr'));
    var hasTarget=false;
    rows.forEach(function(tr){
      var sel=tr.querySelector('.prod');
      if(sel&&sel.value===target)hasTarget=true;
    });
    rows.forEach(function(tr){
      var sel=tr.querySelector('.prod');
      if(!sel)return;
      var v=String(sel.value||'');
      var low=v.toLowerCase().replace(/ё/g,'е');
      if(low.indexOf('terraisol')<0)return;
      var explicitArea=/\(\s*100\s*м2|\(\s*200\s*м2|2\s*[xх]\s*50|2\s*[xх]\s*100/.test(low);
      if(explicitArea)return;
      if(!/плотность/.test(low)&&!/\b150\b/.test(low))return;
      if(hasTarget&&v!==target){
        var b=tr.querySelector('.delbtn');
        if(b)b.click();else tr.remove();
        return;
      }
      setGeoProduct(tr,sel,target);
    });
  }

  /* Любая строка пароизоляции приводится к единственной позиции 1С. */
  function normalizeVaporRows(){
    if(location.pathname.indexOf('convert')===-1)return;
    var body=document.getElementById('rows');
    if(!body)return;
    [].slice.call(body.querySelectorAll('tr')).forEach(function(tr){
      var sel=tr.querySelector('.prod');
      if(!sel)return;
      var v=String(sel.value||'');
      if(!/пароизоляц/i.test(v)||v===VAPOR_NAME)return;
      setGeoProduct(tr,sel,VAPOR_NAME);
    });
  }

  /* Автовыбор рулона для TERRAISOL 150: площадь кратна 100 — 2х100 (200 м2),
     иначе кратна 50 — 2х50 (100 м2). */
  function autoGeoArea(){
    if(location.pathname.indexOf('convert')===-1)return;
    var body=document.getElementById('rows');
    if(!body)return;
    var rows=[].slice.call(body.querySelectorAll('tr'));
    rows.forEach(function(tr){
      var sel=tr.querySelector('.prod');
      if(!sel)return;
      var low=String(sel.value||'').toLowerCase().replace(/ё/g,'е');
      if(low.indexOf('terraisol')<0)return;
      if(/эко/.test(low))return;
      if(!/\b150\b/.test(low))return;
      var u=tr.querySelector('select[id^="u"]');
      var qEl=tr.querySelector('.num');
      if(!u||u.value!=='m2'||!qEl)return;
      var qv=parseFloat(String(qEl.value).replace(',','.'));
      if(!isFinite(qv)||qv<=0)return;
      var sig='m2:'+qv;
      if(tr.getAttribute('data-geosig')===sig)return;
      tr.setAttribute('data-geosig',sig);
      var want=(Math.abs(qv%100)<1e-9)?GEO_CATALOG[0].name:GEO_CATALOG[4].name;
      setGeoProduct(tr,sel,want);
    });
  }

  function loadMap(){
    try{return JSON.parse(localStorage.getItem(MAP_KEY)||'{}')||{}}catch(e){return {}}
  }
  function saveMap(m){
    try{localStorage.setItem(MAP_KEY,JSON.stringify(m))}catch(e){}
  }

  function makeButton(text,handler,id,style){
    var btn=document.createElement('button');
    btn.id=id;
    btn.type='button';
    btn.textContent=text;
    btn.style.cssText=style||BTN_STYLE;
    btn.onclick=handler;
    return btn;
  }

  function buildButtons(){
    if(document.getElementById('toLogisticsBtn'))return;
    var card=document.querySelector('.card');
    if(!card)return;
    var bar=document.createElement('div');
    bar.style.cssText='display:flex;gap:10px;margin-top:10px;align-items:stretch';
    bar.appendChild(makeButton('Перенос данных в раздел Логистика для ЭТрН',transfer,'toLogisticsBtn'));
    bar.appendChild(makeButton('Выгрузка файла для 1С',exportCsv,'toCsvBtn'));
    card.appendChild(bar);

    if(SHOW_MAP_BUTTON){
      var mapBtn=makeButton('Сопоставить названия с 1С',openMapper,'toMapBtn','width:100%;margin-top:10px;border:1.5px solid #D05F1E;border-radius:13px;padding:12px;font-size:14px;font-weight:750;font-family:inherit;background:#fff7ef;color:#8f3f0e;cursor:pointer');
      card.appendChild(mapBtn);
    }
  }

  /* версия страницы расчёта — чтобы было видно, что код обновился */
  function bumpVersion(){
    if(location.pathname.indexOf('convert')===-1)return;
    var v=document.querySelector('.footer .ver');
    if(v)v.textContent='ver. 2.8';
  }

  function recalc(){
    var names=['calc','calculate','updateTotals','recalc','refreshTotals','update'];
    for(var i=0;i<names.length;i++){
      if(typeof window[names[i]]==='function'){
        try{window[names[i]]();}catch(e){}
        return;
      }
    }
    var inp=document.querySelector('#rows .num');
    if(inp)inp.dispatchEvent(new Event('input',{bubbles:true}));
  }

  function removeRow(btn){
    var tr=btn.closest('tr');
    if(tr)tr.remove();
    if(!document.querySelector('#rows tr')){
      if(typeof window.addRow==='function')window.addRow();
    }
    renumber();
    recalc();
  }

  function renumber(){
    var rows=document.querySelectorAll('#rows tr');
    for(var i=0;i<rows.length;i++){
      var cell=rows[i].querySelector('.rownum');
      if(cell)cell.textContent=(i+1);
    }
  }

  function addRowCells(){
    var table=document.querySelector('.card table');
    var body=document.getElementById('rows');
    if(!table||!body)return;
    var head=table.querySelector('thead tr');
    if(head&&!head.querySelector('.numhead')){
      var th=document.createElement('th');
      th.className='numhead';
      th.style.cssText='width:26px';
      head.insertBefore(th,head.firstChild);
      }
    if(head&&!head.querySelector('.delhead')){
      var th2=document.createElement('th');
      th2.className='delhead';
      th2.style.cssText='width:34px';
      head.insertBefore(th2,head.children[1]||null);
    }
    var rows=body.querySelectorAll('tr');
    for(var i=0;i<rows.length;i++){
      var tr=rows[i];
      if(!tr.querySelector('.rownum')){
        var num=document.createElement('td');
        num.className='rownum';
        num.style.cssText=NUM_STYLE;
        num.textContent=(i+1);
        tr.insertBefore(num,tr.firstChild);
      }
      if(!tr.querySelector('.delbtn')){
        var td=document.createElement('td');
        td.style.cssText='text-align:center;padding:4px 2px';
        var b=document.createElement('button');
        b.type='button';
        b.className='delbtn';
        b.title='Удалить строку';
        b.textContent='✕';
        b.style.cssText='border:0;background:#fff1e6;color:#c0392b;border-radius:9px;width:28px;height:28px;font-size:14px;font-weight:700;cursor:pointer;line-height:1';
        b.onclick=function(){removeRow(this)};
        td.appendChild(b);
        var numCell=tr.querySelector('.rownum');
        tr.insertBefore(td,numCell?numCell.nextSibling:tr.firstChild);
      }
    }
    renumber();
  }

  function watchRows(){
    var body=document.getElementById('rows');
    if(!body)return;
    addRowCells();
    if(window.MutationObserver){
      new MutationObserver(function(){addRowCells();normalizeGeoRows();normalizeVaporRows();autoGeoArea()}).observe(body,{childList:true});
    }
    setInterval(function(){normalizeGeoRows();normalizeVaporRows();autoGeoArea()},1200);
  }

  /* значение из колонки «Кратно упаковкам»: именно оно уходит в логистику и в 1С */
  function packQty(tr){
    var table=tr.closest('table');
    if(!table)return null;
    var head=table.querySelector('thead tr');
    if(!head)return null;
    var ths=head.children,idx=-1;
    for(var i=0;i<ths.length;i++){
      if(/кратн/i.test(ths[i].textContent||'')){idx=i;break}
    }
    if(idx<0)return null;
    var td=tr.children[idx];
    if(!td)return null;
    var inp=td.querySelector('input,select');
    var raw=inp?inp.value:td.textContent;
    var s=String(raw==null?'':raw).replace(/[\s\u00a0]/g,'').replace(/,/g,'.').replace(/[^\d.]/g,'');
    var v=parseFloat(s);
    return isFinite(v)&&v>0?v:null;
  }

  function rowData(){
    var out=[];
    var rows=document.querySelectorAll('#rows tr');
    for(var k=0;k<rows.length;k++){
      var tr=rows[k];
      var nameInput=tr.querySelector('.prodtxt')||tr.querySelector('.prod');
      if(!nameInput)continue;
      var name=(nameInput.value||'').trim();
      if(!name)continue;
      var thickSel=tr.querySelector('.thick');
      var thick=null;
      if(thickSel&&thickSel.selectedIndex>=0){
        var txt=thickSel.options[thickSel.selectedIndex].text||'';
        var m=txt.match(/\d+([.,]\d+)?/);
        if(m)thick=parseFloat(m[0].replace(',','.'));
      }
      var qtyInput=tr.querySelector('.num');
      var qty=qtyInput?parseFloat(String(qtyInput.value).replace(',','.')):NaN;
      var rounded=packQty(tr);
      if(rounded!=null)qty=rounded;
      if(!isFinite(qty)||qty<=0)continue;
      var unitSel=tr.querySelector('select[id^="u"]');
      var unit=unitSel?unitSel.value:'m3';
      out.push({name:name,thick:thick,qty:qty,unit:unit});
    }
    return out;
  }

  function transfer(){
    var data=rowData();
    var btn=document.getElementById('toLogisticsBtn');
    if(!data.length){
      if(btn)btn.textContent='Нет заполненных строк';
      setTimeout(function(){if(btn)btn.textContent='Перенос данных в раздел Логистика для ЭТрН'},2200);
      return;
    }
    data=data.map(function(d){
      var n=d.name;
      if(/^PLASTFOIL /.test(n))n='ПЕНОПЛЭКС '+n;
      return {name:n,thick:d.thick,qty:d.qty,unit:d.unit};
    });
    try{localStorage.setItem('penoplexTransfer',JSON.stringify(data))}
    catch(e){alert('Не удалось сохранить данные для переноса.');return}
    window.location.href='logistics.html';
  }

  function unitLabel(u){
    if(u==='m2')return 'м²';
    if(u==='pack')return 'уп.';
    return 'м³';
  }

  function cell(v){
    var s=String(v==null?'':v);
    if(/[";\n\r]/.test(s))s='"'+s.replace(/"/g,'""')+'"';
    return s;
  }

  /* ---------- подбор имени под 1С: название + толщина ---------- */
  function plainName(s){
    return String(s||'').toLowerCase()
      .replace(/ё/g,'е')
      .replace(/[х×]/g,'x')
      .replace(/plastifoil/g,'plastfoil')
      .replace(/\s+/g,' ')
      .trim();
  }
  function numbersIn(s){
    var out=[];
    var m=String(s||'').match(/\d+(?:[.,]\d+)?/g)||[];
    for(var i=0;i<m.length;i++)out.push(parseFloat(m[i].replace(',','.')));
    return out;
  }
  function hasThick(name,thick){
    if(thick==null)return false;
    var nums=numbersIn(name);
    for(var i=0;i<nums.length;i++){
      if(Math.abs(nums[i]-thick)<0.001)return true;
    }
    return false;
  }
  function fmtNum(v){
    if(v==null)return '';
    var s=String(Number(v));
    if(s.indexOf('e')!==-1)s=Number(v).toFixed(4);
    if(s.indexOf('.')!==-1)s=s.replace(/0+$/,'').replace(/\.$/,'');
    return s.replace('.',',');
  }
  function pluralSheets(n){
    var a=Math.abs(n)%100,b=a%10;
    if(a>10&&a<20)return 'листов';
    if(b===1)return 'лист';
    if(b>=2&&b<=4)return 'листа';
    return 'листов';
  }
  function pickFromList(list,base,thick){
    var best=null;
    for(var i=0;i<list.length;i++){
      var nm=plainName(list[i]);
      if(nm.indexOf(base)!==0)continue;
      if(!hasThick(list[i],thick))continue;
      if(!best||list[i].length<best.length)best=list[i];
    }
    return best;
  }

  /* имя плиты по образцу 1С: ПЕНОПЛЭКС ОСНОВА (40х585х1185) 0,277 м3, 10 листов */
  function boardName(ourName,thick){
    if(typeof PRODUCTS==='undefined'||!PRODUCTS)return null;
    var base=plainName(ourName);
    for(var i=0;i<PRODUCTS.length;i++){
      var p=PRODUCTS[i];
      if(!p||!p.name||!p.th)continue;
      if(plainName(p.name)!==base)continue;
      for(var j=0;j<p.th.length;j++){
        var e=p.th[j];
        var t=e.t;
        if(typeof t!=='number')continue;
        if(Math.abs(t-thick)>0.001)continue;
        var h=p.h||585,w=p.w||1185;
        var parts=[];
        if(e.vol)parts.push(fmtNum(e.vol)+' м3');
        if(e.packs)parts.push(e.packs+' '+pluralSheets(e.packs));
        var tail=parts.length?', '+parts.join(', '):'';
        return p.name.toUpperCase()+' ('+t+'\u0445'+h+'\u0445'+w+')'+tail;
      }
    }
    return null;
  }

  /* мембраны: точное имя из списка 1С */
  function membraneName(ourName,thick){
    var base=plainName(ourName);
    for(var i=0;i<CATALOG_1C.length;i++){
      var nm=plainName(CATALOG_1C[i]);
      if(nm.indexOf(base)!==0)continue;
      if(!hasThick(CATALOG_1C[i],thick))continue;
      return CATALOG_1C[i];
    }
    return null;
  }

  /* геотекстиль: плотность из спецификации + площадь рулона 100/200 м2 */
  function textileName(ourName){
    var n=plainName(ourName);
    if(n.indexOf('terraisol')<0)return null;
    var eco=/эко/.test(n);
    var dens=null,m=n.match(/(\d{2,3})\s*гр/);
    if(m)dens=parseInt(m[1],10);
    if(dens==null){m=n.match(/плотность\s*(\d{2,3})/);if(m)dens=parseInt(m[1],10)}
    if(dens==null)dens=150;
    if(eco&&dens!==150&&dens!==500)dens=500;
    if(!eco&&dens!==150&&dens!==300)dens=150;
    var area=(/\(200 м2\)|2x100/.test(n))?200:100;
    var best=null;
    for(var i=0;i<GEO_CATALOG.length;i++){
      var e=GEO_CATALOG[i];
      if(e.d===dens&&e.eco===eco){
        if(e.area===area)return e.name;
        if(!best)best=e.name;
      }
    }
    return best;
  }

  function resolveName(ourName,thick){
    if(/пароизоляц/i.test(String(ourName||'')))return VAPOR_NAME;
    var geo=textileName(ourName);
    if(geo)return geo;
    if(thick==null)return null;
    var base=plainName(ourName);
    if(!base)return null;
    var hit=boardName(ourName,thick);
    if(hit)return hit;
    hit=membraneName(ourName,thick);
    if(hit)return hit;
    if(typeof PRODUCTS!=='undefined'&&PRODUCTS&&PRODUCTS.length){
      var names=[];
      for(var i=0;i<PRODUCTS.length;i++){
        if(PRODUCTS[i]&&PRODUCTS[i].name)names.push(PRODUCTS[i].name);
      }
      hit=pickFromList(names,base,thick);
      if(hit)return hit;
    }
    return null;
  }

  function exportCsv(){
    var btn=document.getElementById('toCsvBtn');
    var data=rowData();
    if(!data.length){
      if(btn)btn.textContent='Нет строк для выгрузки';
      setTimeout(function(){if(btn)btn.textContent='Выгрузка файла для 1С'},2200);
      return;
    }
    var map=loadMap();
    var lines=['Номенклатура;Количество;Ед.;Толщина'];
    var missing=0,resolved=0;
    data.forEach(function(d){
      var auto=resolveName(d.name,d.thick);
      var nm=auto||map[d.name]||d.name;
      if(nm!==d.name)resolved++;
      else missing++;
      lines.push([cell(nm),cell(String(d.qty).replace('.',',')),cell(unitLabel(d.unit)),cell(d.thick==null?'':d.thick)].join(';'));
    });
    var csv='\ufeff'+lines.join('\r\n');
    var blob=new Blob([csv],{type:'text/csv;charset=utf-8'});
    var url=URL.createObjectURL(blob);
    var a=document.createElement('a');
    var now=new Date();
    var stamp=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
    a.href=url;
    a.download='raschet-1c-'+stamp+'.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function(){URL.revokeObjectURL(url)},1500);
    if(btn){
      btn.textContent=missing?'Сохранено: '+resolved+', без толщины: '+missing:'Сохранено: '+data.length+' строк';
      setTimeout(function(){btn.textContent='Выгрузка файла для 1С'},3200);
    }
  }

  /* ---------- сопоставление (скрыто, код сохранён) ---------- */
  function norm(s){
    return String(s).toLowerCase()
      .replace(/ё/g,'е')
      .replace(/[х×]/g,'x')
      .replace(/[,\.]/g,'.')
      .replace(/\s+/g,' ')
      .trim();
  }
  function tokens(s){
    return (norm(s).match(/[a-zа-я]+|\d+(\.\d+)?/g)||[]);
  }
  function numsOf(s){
    return tokens(s).filter(function(t){return /^\d/.test(t)});
  }
  function score(our,c1){
    var a=tokens(our),b=tokens(c1);
    var sa={},sb={};
    a.forEach(function(t){sa[t]=(sa[t]||0)+1});
    b.forEach(function(t){sb[t]=(sb[t]||0)+1});
    var hit=0,weight=0;
    Object.keys(sa).forEach(function(t){
      var w=/^\d/.test(t)?2:1;
      weight+=w*sa[t];
      if(sb[t])hit+=w*Math.min(sa[t],sb[t]);
    });
    var numA=numsOf(our),numB=numsOf(c1);
    if(numA.length&&numB.length){
      var common=numA.filter(function(t){return numB.indexOf(t)>=0});
      if(!common.length)hit=hit*0.35;
    }
    return weight?hit/weight:0;
  }
  function bestMatch(our,list){
    var best=null,bs=0;
    for(var i=0;i<list.length;i++){
      var s=score(our,list[i]);
      if(s>bs){bs=s;best=list[i]}
    }
    return {name:best,score:bs};
  }

  function openMapper(){
    if(document.getElementById('mapOverlay'))return;
    var ov=document.createElement('div');
    ov.id='mapOverlay';
    ov.style.cssText='position:fixed;inset:0;background:#000000a6;z-index:10000;display:flex;align-items:flex-start;justify-content:center;padding:16px;overflow:auto';
    var box=document.createElement('div');
    box.style.cssText='background:#fff;border-radius:16px;padding:16px;max-width:760px;width:100%;font-family:inherit;box-shadow:0 20px 50px #0004';
    box.innerHTML='<div style="font-weight:800;font-size:17px;margin-bottom:6px">Сопоставление названий с 1С</div>'+
      '<div style="font-size:13px;color:#777;line-height:1.5;margin-bottom:10px">Скопируйте столбец с названиями номенклатуры из 1С и вставьте ниже — по одному в строке. Программа сама подберёт пары.</div>'+
      '<textarea id="mapInput" style="width:100%;min-height:130px;border:1.5px solid #ddd;border-radius:11px;padding:10px;font-size:13px;font-family:inherit;resize:vertical"></textarea>'+
      '<div style="display:flex;gap:8px;margin:10px 0">'+
      '<button id="mapRun" style="flex:1;border:0;border-radius:11px;padding:12px;font-weight:750;font-size:14px;background:#D05F1E;color:#fff;cursor:pointer">Подобрать пары</button>'+
      '<button id="mapClose" style="border:1.5px solid #ddd;border-radius:11px;padding:12px 16px;font-weight:700;font-size:14px;background:#fff;color:#555;cursor:pointer">Закрыть</button>'+
      '</div>'+
      '<div id="mapResult" style="font-size:13px;color:#666"></div>';
    ov.appendChild(box);
    document.body.appendChild(ov);
    document.getElementById('mapClose').onclick=function(){document.body.removeChild(ov)};
    document.getElementById('mapRun').onclick=function(){runMatch()};
  }

  var pendingMap={};

  function runMatch(){
    var raw=(document.getElementById('mapInput').value||'').split(/\r?\n/);
    var list=raw.map(function(s){return s.trim()}).filter(function(s){return s.length>2});
    var res=document.getElementById('mapResult');
    if(!list.length){res.textContent='Сначала вставьте список названий из 1С.';return}
    if(typeof PRODUCTS==='undefined'){res.textContent='Список номенклатуры не загрузился.';return}
    var existing=loadMap();
    pendingMap={};
    var pairs=[];
    PRODUCTS.forEach(function(p){
      if(existing[p.name]){pendingMap[p.name]=existing[p.name];pairs.push({our:p.name,c1:existing[p.name],sc:1,saved:true});return}
      var b=bestMatch(p.name,list);
      if(b.name&&b.score>=0.55){pendingMap[p.name]=b.name;pairs.push({our:p.name,c1:b.name,sc:b.score,saved:false})}
    });
    pairs.sort(function(a,b){return b.sc-a.sc});
    res.innerHTML='';
    var head=document.createElement('div');
    head.style.cssText='font-weight:700;color:#111;margin:10px 0 8px';
    head.textContent='Найдено пар: '+pairs.length+' из '+PRODUCTS.length+' позиций';
    res.appendChild(head);
    var wrap=document.createElement('div');
    wrap.style.cssText='max-height:44vh;overflow:auto;border:1px solid #eee;border-radius:11px;padding:6px';
    pairs.forEach(function(pr){
      var row=document.createElement('div');
      row.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:6px 4px;border-bottom:1px solid #f2f2f2;align-items:center';
      var left=document.createElement('div');
      left.style.cssText='font-size:12px;color:#333;line-height:1.4';
      left.textContent=pr.our;
      var sel=document.createElement('select');
      sel.style.cssText='width:100%;border:1px solid #ddd;border-radius:8px;padding:6px;font-size:11px;font-family:inherit';
      var opt0=document.createElement('option');
      opt0.value='';opt0.textContent='— не сопоставлено —';
      sel.appendChild(opt0);
      [pr.c1].concat(list.filter(function(x){return x!==pr.c1})).forEach(function(nm){
        var o=document.createElement('option');
        o.value=nm;o.textContent=nm;
        sel.appendChild(o);
      });
      sel.value=pr.c1;
      sel.onchange=function(){
        if(sel.value)pendingMap[pr.our]=sel.value;
        else delete pendingMap[pr.our];
      };
      row.appendChild(left);row.appendChild(sel);
      wrap.appendChild(row);
    });
    res.appendChild(wrap);
    var save=document.createElement('button');
    save.textContent='Сохранить сопоставление';
    save.style.cssText='width:100%;margin-top:10px;border:0;border-radius:11px;padding:13px;font-weight:750;font-size:14px;background:#111;color:#fff;cursor:pointer';
    save.onclick=function(){
      saveMap(pendingMap);
      save.textContent='Сохранено пар: '+Object.keys(pendingMap).length;
      setTimeout(function(){save.textContent='Сохранить сопоставление'},2400);
    };
    res.appendChild(save);
  }

  ready(function(){
    buildButtons();
    watchRows();
    try{normalizeGeoRows();normalizeVaporRows();autoGeoArea()}catch(e){}
    bumpVersion();
  });
})();
