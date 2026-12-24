/**
 * Общие правила распознавания для конвертера и логистики.
 * Чистые функции: не зависят от DOM и от справочника напрямую,
 * позиция передаётся аргументом.
 */

export function thicknessOptions(product){
  if(!product||!Array.isArray(product.th))return [];
  return product.th.map(x=>toNumber(x&&x.t)).filter(n=>isFinite(n));
}

export function toNumber(v){
  if(typeof v==='number')return v;
  if(v==null)return NaN;
  const m=String(v).replace(',','.').match(/-?\d+(\.\d+)?/);
  return m?parseFloat(m[0]):NaN;
}

/**
 * Возвращает {value, unknown, reason}.
 * unknown === true — толщину из документа сопоставить нельзя,
 * позицию нужно отправить в «Не удалось распознать».
 */
export function resolveThickness(nums, product){
  const ths=thicknessOptions(product);
  const list=(nums||[]).filter(n=>isFinite(n));
  if(!ths.length)return {value:null,unknown:false,reason:'no-options'};
  if(ths.length===1){
    const hit=list.find(n=>ths.includes(n));
    return {value:hit!=null?hit:ths[0],unknown:false,reason:'single-option'};
  }
  const hit=list.find(n=>ths.includes(n));
  if(hit!=null)return {value:hit,unknown:false,reason:'exact'};
  return {value:null,unknown:true,reason:'no-match'};
}

export function pickQuantity(nums, product){
  const list=(nums||[]).filter(n=>isFinite(n));
  if(!list.length)return null;
  const ths=thicknessOptions(product);
  const pool=list.filter(n=>!ths.includes(n));
  const src=pool.length?pool:list;
  return src[src.length-1];
}

export function describeUnrecognized(productName, nums, product){
  const th=resolveThickness(nums, product);
  if(!th.unknown)return null;
  const found=(nums||[]).filter(n=>isFinite(n)).filter(n=>!thicknessOptions(product).includes(n));
  return {nameGuess:productName,unit:'',qty:found.length?found[found.length-1]:null,thickness:null};
}
