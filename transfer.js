/* Перенос расчёта из «1С» в «Логистику для ЭТрН» и выгрузка файла для 1С */
(function(){
  function ready(fn){
    if(document.readyState!=='loading')fn();
    else document.addEventListener('DOMContentLoaded',fn);
  }

  var BTN_STYLE='flex:1 1 0;min-width:0;border:0;border-radius:13px;padding:14px 10px;font-size:15px;font-weight:750;font-family:inherit;line-height:1.25;background:#D05F1E;color:#fff;cursor:pointer;white-space:normal';

  function makeButton(text,handler,id){
    var btn=document.createElement('button');
    btn.id=id;
    btn.type='button';
    btn.textContent=text;
    btn.style.cssText=BTN_STYLE;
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
    try{
      localStorage.setItem('penoplexTransfer',JSON.stringify(data));
    }catch(e){
      alert('Не удалось сохранить данные для переноса.');
      return;
    }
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

  function exportCsv(){
    var btn=document.getElementById('toCsvBtn');
    var data=rowData();
    if(!data.length){
      if(btn)btn.textContent='Нет строк для выгрузки';
      setTimeout(function(){if(btn)btn.textContent='Выгрузка файла для 1С'},2200);
      return;
    }
    var lines=['Номенклатура;Количество;Ед.;Толщина'];
    data.forEach(function(d){
      lines.push([cell(d.name),cell(String(d.qty).replace('.',',')),cell(unitLabel(d.unit)),cell(d.thick==null?'':d.thick)].join(';'));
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
      btn.textContent='Сохранено: '+data.length+' строк';
      setTimeout(function(){btn.textContent='Выгрузка файла для 1С'},2600);
    }
  }

  ready(buildButtons);
})();
