/**
 * Разбор таблицы «Спецификация» из PDF-спецификаций ПЕНОПЛЭКС.
 * Правила: docs/spec-rules.md
 * Чистые функции, без DOM. Используется конвертером и логистикой.
 */

const UNIT_MAP = [
  [/^м\s*3$|^м³$|^куб\.?\s*м$/i, 'м³'],
  [/^м\s*2$|^м²$|^кв\.?\s*м$/i, 'м²'],
  [/^шт\.?$/i, 'шт'],
  [/^рул\.?$/i, 'рул.'],
  [/^пог\.?\s*м\.?$|^м\.?\s*пог\.?$|^м\.?п\.?$/i, 'м.п.'],
  [/^л\.?$/i, 'л'],
  [/^уп\.?$/i, 'уп.']
];

const SKIP_LINE = [
  /^показатель$/i,
  /^ед\.?\s*изм\.?$/i,
  /^секция\s*\d/i,
  /^всего$/i,
  /^итого$/i,
  /^материалы$/i,
  /^комплектующие$/i,
  /^приложения$/i,
  /^примыкания$/i
];

const STOP_LINE = [
  /ООО\s*«?ПЕНОПЛЭКС/i,
  /Технический специалист/i,
  /^Комментарии/i,
  /^Приложения/i,
  /Расчёт носит рекомендательный/i,
  /@penoplex\.ru/i,
  /\+7\s*\(?\d{3}\)?\s*\d{3}-\d{2}-\d{2}/
];

const NUM_RE = /-?\d+(?:[\s\u00a0]?\d{3})*(?:[.,]\d+)?/g;

export function normalizeLines(input){
  const raw = Array.isArray(input) ? input : String(input == null ? '' : input).split(/\r?\n/);
  return raw.map(l => String(l).replace(/\u00a0/g, ' ').trim());
}

export function parseUnit(line){
  const s = String(line || '').trim();
  for (const [re, unit] of UNIT_MAP) if (re.test(s)) return unit;
  return null;
}

/** Индекс строки-заголовка «Спецификация». Заголовок в колонтитуле не мешает: берём первый. */
export function findSpecStart(lines){
  for (let i = 0; i < lines.length; i++) {
    const s = lines[i].toLowerCase().replace(/\s+/g, ' ').trim();
    if (s === 'спецификация') return i;
    if (/^спецификация\s+(ед\.?\s*изм|участок|всего)/.test(s)) return i;
  }
  return -1;
}

function numbersOf(line){
  const out = [];
  const m = String(line || '').match(NUM_RE);
  if (!m) return out;
  for (const part of m) {
    const v = parseFloat(part.replace(/[\s\u00a0]/g, '').replace(',', '.'));
    if (isFinite(v)) out.push(v);
  }
  return out;
}

function isNameLike(line){
  const s = String(line || '').trim();
  if (s.length < 6) return false;
  if (!/[A-Za-zА-Яа-яЁё]/.test(s)) return false;
  if (parseUnit(s)) return false;
  if (SKIP_LINE.some(re => re.test(s))) return false;
  if (STOP_LINE.some(re => re.test(s))) return false;
  if (/^[-–—\d\s.,]+$/.test(s)) return false;
  return true;
}

/**
 * Возвращает массив строк заказа: {name, unit, qty}.
 * Берётся только таблица после слова «Спецификация»; берётся последнее число строки (столбец «Всего»).
 */
export function parseSpecification(input, opts){
  const options = opts || {};
  const lines = normalizeLines(input);
  const start = findSpecStart(lines);
  if (start < 0) return [];

  const rows = [];
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;
    if (STOP_LINE.some(re => re.test(line))) break;
    if (!isNameLike(line)) continue;

    let unit = null;
    let nums = [];
    let j = i + 1;
    for (; j < lines.length && j <= i + 4; j++) {
      const next = lines[j];
      if (!next) continue;
      if (!unit) {
        const u = parseUnit(next);
        if (u) { unit = u; continue; }
      }
      const ns = numbersOf(next);
      if (ns.length) { nums = ns; break; }
      if (isNameLike(next)) break;
    }

    if (!unit || !nums.length) continue;

    const qty = nums[nums.length - 1];
    if (!isFinite(qty) || qty <= 0) continue;

    rows.push({
      name: line.replace(/\s+/g, ' ').trim(),
      unit,
      qty,
      numbers: nums
    });
    i = j;
  }

  return options.withNumbers ? rows : rows.map(r => ({ name: r.name, unit: r.unit, qty: r.qty }));
}

/** Толщина из наименования товара, если она там указана (ОСНОВА 150мм, PLASTFOIL 1,5 мм). */
export function thicknessFromName(name){
  const s = String(name || '');
  const m = s.match(/(\d+(?:[.,]\d+)?)\s*(?:мм|мм\.)?(?![\d])/g);
  if (!m) return null;
  const list = m.map(x => parseFloat(x.replace(/[^\d.,]/g, '').replace(',', '.'))).filter(isFinite);
  return list.length ? list[list.length - 1] : null;
}
