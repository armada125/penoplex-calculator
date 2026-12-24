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
const MM_RE = /^мм\.?$/i;

/** Строка «наименование … шт 12» — единица и количество в одной строке. */
const INLINE_RE = /^(.*?[A-Za-zА-Яа-яЁё].*?)\s+(шт\.?|м\s*2|м²|м\s*3|м³|рул\.?|уп\.?|пог\.?\s*м\.?|л\.?)\s+([\d\s.,]+)$/i;

/** Максимум строк, просматриваемых после наименования (пирог, единица, числа по секциям). */
const SCAN_LIMIT = 16;

export function normalizeLines(input){
  const raw = Array.isArray(input) ? input : String(input == null ? '' : input).split(/\r?\n/);
  return raw.map(l => String(l).replace(/\u00a0/g, ' ').trim());
}

export function parseUnit(line){
  const s = String(line || '').trim();
  for (const [re, unit] of UNIT_MAP) if (re.test(s)) return unit;
  return null;
}

/** Индекс строки-заголовка «Спецификация». Сравнение по началу строки, без регулярок с \b (кириллица). */
export function findSpecStart(lines){
  const HEAD = 'спецификация';
  for (let i = 0; i < lines.length; i++) {
    const s = lines[i].toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
    if (!s) continue;
    if (s.indexOf(HEAD) === 0) return i;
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
  if (SKIP_LINE.some(re => re.test(s))) return false;
  if (STOP_LINE.some(re => re.test(s))) return false;
  if (/^[-–—\d\s.,]+$/.test(s)) return false;
  return true;
}

function inlineRow(line){
  const m = INLINE_RE.exec(String(line || '').trim());
  if (!m) return null;
  const name = m[1].replace(/\s+/g, ' ').trim();
  if (!isNameLike(name)) return null;
  const unit = parseUnit(m[2]);
  if (!unit) return null;
  const ns = numbersOf(m[3]);
  if (!ns.length) return null;
  return { name, unit, qty: ns[ns.length - 1] };
}

/**
 * Возвращает массив строк заказа: {name, unit, qty}.
 * Читается только таблица после «Спецификация»; количество — последнее число строки,
 * то есть столбец «Всего» (значения по секциям идут раньше и отбрасываются).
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

    const inl = inlineRow(line);
    if (inl) {
      rows.push(inl);
      continue;
    }

    let name = line;
    let unit = null;
    const collected = [];
    let j = i + 1;

    for (; j < lines.length && j <= i + SCAN_LIMIT; j++) {
      const next = lines[j];
      if (!next) continue;
      if (STOP_LINE.some(re => re.test(next))) break;

      const u = parseUnit(next);
      if (u) { if (!unit) unit = u; continue; }

      if (MM_RE.test(next)) continue;

      if (isNameLike(next)) {
        if (!unit && !collected.length) { name += ' ' + next; continue; }
        break;
      }

      const ns = numbersOf(next);
      if (ns.length) collected.push(...ns);
    }

    if (!unit || !collected.length) continue;

    const qty = collected[collected.length - 1];
    if (!isFinite(qty) || qty <= 0) continue;

    rows.push({
      name: name.replace(/\s+/g, ' ').trim(),
      unit,
      qty,
      numbers: collected
    });
    i = j - 1;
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
