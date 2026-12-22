export const normalizeSearch = (value) => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').trim();

export function filterProducts(products, { category = 'todos', query = '' } = {}) {
  const terms = normalizeSearch(query).split(/[\s-]+/).filter(Boolean);
  return products.filter((product) => (category === 'todos' || product.category === category)
    && terms.every((term) => normalizeSearch(product.search ?? `${product.title} ${product.code} ${product.brand || ''} ${product.summary || ''}`).includes(term)));
}

export function paginate(products, requestedPage = 1, pageSize = 12) {
  if (!Number.isSafeInteger(pageSize) || pageSize < 1) throw new Error('Tamanho de página inválido');
  const pageCount = Math.max(1, Math.ceil(products.length / pageSize));
  const page = Math.max(1, Math.min(pageCount, Number.isFinite(Number(requestedPage)) ? Math.floor(Number(requestedPage)) : 1));
  return { items: products.slice((page - 1) * pageSize, page * pageSize), page, pageCount, total: products.length };
}
