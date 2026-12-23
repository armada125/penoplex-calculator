/* Перенос расчёта из «1С» в «Логистику для ЭТрН» */
(function(){
  function ready(fn){
    if(document.readyState!=='loading')fn();
    else document.addEventListener('DOMContentLoaded',fn);
  }

  function buildButton(){
    if(document.getElementById('toLogisticsBtn'))return;
    var card=document.querySelector('.card');
    if(!card)return;
    var btn=document.createElement('button');
    btn.id='toLogisticsBtn';
    btn.type='button';
    btn.textContent='Перенос данных в раздел Логистика для ЭТрН';
    btn.style.cssText='width:100%;margin-top:10px;border:0;border-radius:13px;padding:14px;font-size:15px;font-weight:750;background:#D05F1E;color:#fff;cursor:pointer';
    btn.onclick=transfer;
    card.appendChild(btn);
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
      if(btn)btn.textContent='Нет заполненных строк для переноса';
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

  ready(buildButton);
})();
