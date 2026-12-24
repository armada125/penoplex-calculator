# trigger
import sys

P = 'convert.html'
src = open(P, encoding='utf-8').read()
if 'unknownThickness' in src:
    print('already patched')
    sys.exit(0)

pairs = [
    ('<script src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"></script>',
     '<script defer src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"></script>'),
    ('<script src="https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js"></script>',
     '<script defer src="https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js"></script>'),
    ("function fillThicknesses(i){const p=findProduct($('p'+i).value),s=$('t'+i),inp=$('v'+i);if(!p){s.innerHTML='<option value=\"\">Нет совпадений</option>';calculate();return}const prev=s.value;s.innerHTML=p.th.map((x,k)=>'<option value=\"'+k+'\">'+x.t+'</option>').join('');",
     "function fillThicknesses(i){const p=findProduct($('p'+i).value),s=$('t'+i),inp=$('v'+i);if(!p){s.innerHTML='<option value=\"\">Нет совпадений</option>';calculate();return}const prev=s.value;s.innerHTML=(p.th.length>1?'<option value=\"\">Выберите толщину</option>':'')+p.th.map((x,k)=>'<option value=\"'+k+'\">'+x.t+'</option>').join('');"),
    ('function pickThickness(nums,prodName){',
     "const ALL_TH=new Set();PRODUCTS.forEach(p=>p.th.forEach(x=>{const n=parseFloat(String(x.t).replace(/[^\\d.,-]/g,''));if(isFinite(n)&&n>=10&&n<=300)ALL_TH.add(n)}));\nfunction explicitMm(line){return (String(line||'').match(/(\\d+(?:[.,]\\d+)?)\\s*мм/g)||[]).map(x=>parseFloat(x.replace(',','.')))}\nfunction unknownThickness(line,prodName){const p=findProduct(prodName);if(!p||p.unit!=='м³')return null;const own=p.th.map(x=>parseFloat(String(x.t).replace(/[^\\d.,-]/g,''))).filter(n=>isFinite(n));const q=pickQty(numsIn(line),prodName);const mm=explicitMm(line);const cand=mm.concat(numsIn(line).filter(n=>!(q!=null&&n===q)));for(const n of cand){if(own.includes(n))continue;if(ALL_TH.has(n)||mm.includes(n))return n}return null}\nfunction pickThickness(nums,prodName){"),
    ('collected.push({prod:s.prod,nums})}}',
     'const bad=unknownThickness(s.line,s.prod);if(bad!=null){collected.push({prod:s.prod,nums,bad})}else{collected.push({prod:s.prod,nums})}}}'),
    ('collected.forEach(c=>{const th=pickThickness(c.nums,c.prod);const qty=pickQty(c.nums,c.prod);if(qty!=null&&qty>0){',
     "collected.forEach(c=>{const th=pickThickness(c.nums,c.prod);const qty=pickQty(c.nums,c.prod);if(c.bad!=null){unrec.push({nameGuess:c.prod+' — толщина '+String(c.bad).replace('.',',')+' мм не найдена в справочнике',unit:'',qty:qty});return}if(qty!=null&&qty>0){"),
    ('<div class="ver">ver. 2.3</div>', '<div class="ver">ver. 2.4</div>'),
]

for old, new in pairs:
    if old not in src:
        print('NOT FOUND: ' + old[:70])
        sys.exit(1)
    src = src.replace(old, new)

open(P, 'w', encoding='utf-8', newline='\n').write(src)
print('patched, size', len(src))
