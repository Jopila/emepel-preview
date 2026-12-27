export const normalizeSearch = (value) => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').trim();

// Include public attributes only. Box totals and examples in descriptions are
// deliberately excluded: a carton of 12 rolls is not necessarily a 12R pack.
export function productSearchText(product, categoryTitle = '') {
  const sheet = product.specifications?.find(({ label }) => /^(tipo de )?folha$/i.test(label));
  return [product.title, product.code, product.brand, product.summary, categoryTitle,
    product.category === 'toalhas' ? 'papel-toalha' : '', sheet?.value].filter(Boolean).join(' ');
}

const ignored = new Set('a o as os e de da do das dos em na no nas nos p para por com cod codigo'.split(' '));
const aliases = new Map(Object.entries({
  papeis: 'papel', dispensador: 'dispenser', dispensadores: 'dispenser', refis: 'refil',
  interfolhado: 'interfoliado', interfolhada: 'interfoliado', interfoliada: 'interfoliado',
  mililitro: 'ml', mls: 'ml', litro: 'l', lt: 'l', lts: 'l', metro: 'm', mt: 'm', mts: 'm',
  milimetro: 'mm', centimetro: 'cm',
  fl: 'folha', fls: 'folha', r: 'rolo', rolinho: 'rolo',
}));
const units = new Set(['ml', 'l', 'm', 'mm', 'cm', 'folha', 'rolo']);

function words(value) {
  const text = normalizeSearch(value)
    .replace(/\bfs\b/g, 'folha simples').replace(/\bfd\b/g, 'folha dupla')
    .replace(/\bsaboneteiras?\b/g, 'dispenser sabonete')
    .replace(/\bwyp\s+all\b/g, 'wypall')
    .replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1') // 1.000 ml
    .replace(/(\d(?:\s*(?:cm|mm|m|ml|l))?)\s*[x×]\s*(?=\d)/g, '$1 ') // 6x800ml, 200 mm x 160 m
    .replace(/\bx\s+(?=\d)/g, 'x'); // WypAll X 60
  return (text.match(/[a-z]+\d*|\d+(?:[,.]\d+)?/g) || []).map((word) => {
    const singular = word.length > 3 && word !== 'simples' ? word.replace(/s$/, '') : word;
    return aliases.get(word) || aliases.get(singular) || singular;
  });
}

function tokens(value, indexing = false) {
  const parts = words(value);
  const result = new Set();
  const towelDispenser = parts.includes('dispenser') && parts.includes('toalha');
  for (let i = 0; i < parts.length; i++) {
    const word = parts[i];
    if (ignored.has(word) || (towelDispenser && word === 'papel')) continue;
    const unit = parts[i + 1];
    if (/^\d/.test(word) && units.has(unit)) {
      const number = Number(word.replace(',', '.'));
      result.add(unit === 'l' ? (number * 1000) + 'ml' : number + unit);
      if (!indexing) { i++; continue; }
    }
    result.add(word);
  }
  return [...result];
}

// Allow one insertion, deletion, substitution or adjacent transposition.
// Never guess a short name, a pack size, a model or a product code.
function nearMatch(a, b) {
  if (Math.abs(a.length - b.length) > 1 || !/^[a-z]{5,}$/.test(a) || !/^[a-z]{5,}$/.test(b)) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length > b.length) return a.slice(i + 1) === b.slice(i);
  if (a.length < b.length) return a.slice(i) === b.slice(i + 1);
  return a.slice(i + 1) === b.slice(i + 1)
    || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

const searchIndex = new WeakMap();
function indexedTerms(product) {
  const text = product.search ?? productSearchText(product);
  let record = searchIndex.get(product);
  if (record?.text !== text) {
    record = { text, terms: tokens(text, true) };
    searchIndex.set(product, record);
  }
  return record.terms;
}

export function filterProducts(products, { category = 'todos', query = '' } = {}) {
  const terms = tokens(query);
  const candidates = products.filter((product) => category === 'todos' || product.category === category);
  if (!terms.length) return candidates;
  const find = (fuzzy) => candidates.filter((product) => {
    const index = indexedTerms(product);
    return terms.every((term) => index.some((word) => word === term
      || (word.startsWith(term) && (/^[a-z]{2,}$/.test(term) || (/^\d{3,}$/.test(term) && /^\d{8}$/.test(word))))
      || (fuzzy && nearMatch(term, word))));
  });
  const exact = find(false);
  return exact.length ? exact : find(true);
}

export function paginate(products, requestedPage = 1, pageSize = 12) {
  if (!Number.isSafeInteger(pageSize) || pageSize < 1) throw new Error('Tamanho de página inválido');
  const pageCount = Math.max(1, Math.ceil(products.length / pageSize));
  const page = Math.max(1, Math.min(pageCount, Number.isFinite(Number(requestedPage)) ? Math.floor(Number(requestedPage)) : 1));
  return { items: products.slice((page - 1) * pageSize, page * pageSize), page, pageCount, total: products.length };
}
