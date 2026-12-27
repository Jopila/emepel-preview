import { filterProducts, paginate } from './catalog-state.js?v=20261227';

const grid = document.querySelector('[data-product-grid]');
if (grid) {
  const cards = [...grid.querySelectorAll('[data-product-category]')];
  const products = cards.map((element) => ({ element, category: element.dataset.productCategory, search: element.dataset.productSearch }));
  const filters = [...document.querySelectorAll('[data-filter]')];
  const select = document.querySelector('[data-category-select]');
  const search = document.querySelector('#product-search');
  const clear = document.querySelector('[data-search-clear]');
  const status = document.querySelector('[data-filter-status]');
  const empty = document.querySelector('[data-products-empty]');
  const pager = document.querySelector('[data-pagination]');
  const previous = document.querySelector('[data-page-previous]');
  const next = document.querySelector('[data-page-next]');
  const pageStatus = document.querySelector('[data-page-status]');
  const shortcuts = document.querySelector('[data-shortcuts]');
  const jump = shortcuts.querySelector('[data-go-to-page]');
  let category = 'todos';
  let page = 1;

  function render(updateUrl = true) {
    const result = paginate(filterProducts(products, { category, query: search.value }), page);
    page = result.page;
    const visible = new Set(result.items.map((product) => product.element));
    cards.forEach((card) => { card.hidden = !visible.has(card); });
    select.value = category;
    filters.forEach((button) => {
      const selected = button.dataset.filter === category;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    status.textContent = result.total === 0 ? 'Nenhum produto encontrado.' : `${result.total} ${result.total === 1 ? 'produto encontrado' : 'produtos encontrados'}${result.pageCount > 1 ? ` · mostrando ${result.items.length} nesta página` : ''}.`;
    empty.hidden = result.total !== 0;
    pager.hidden = result.pageCount <= 1;
    shortcuts.hidden = result.total <= 3;
    jump.closest('label').hidden = pager.hidden;
    if (jump.options.length !== result.pageCount) {
      jump.replaceChildren(...Array.from({ length: result.pageCount }, (_, i) =>
        new Option(`Página ${i + 1} de ${result.pageCount}`, String(i + 1))));
    }
    jump.value = String(page);
    previous.disabled = page === 1;
    next.disabled = page === result.pageCount;
    pageStatus.textContent = `Página ${page} de ${result.pageCount}`;
    clear.hidden = !search.value && category === 'todos';
    if (updateUrl) {
      const url = new URL(location.href);
      for (const [key, value] of [['q', search.value.trim()], ['categoria', category === 'todos' ? '' : category], ['pagina', page > 1 ? String(page) : '']]) {
        if (value) url.searchParams.set(key, value); else url.searchParams.delete(key);
      }
      history.replaceState(null, '', url);
    }
  }
  function fromUrl() {
    const params = new URL(location.href).searchParams;
    search.value = params.get('q') || '';
    const candidate = params.get('categoria');
    category = filters.some((button) => button.dataset.filter === candidate) ? candidate : 'todos';
    page = Number(params.get('pagina')) || 1;
    render(false);
  }
  function selectCategory(value) {
    category = value;
    page = 1;
    render();
  }
  search.addEventListener('input', () => { page = 1; render(); });
  select.addEventListener('change', () => selectCategory(select.value));
  filters.forEach((button) => button.addEventListener('click', () => selectCategory(button.dataset.filter)));
  clear.addEventListener('click', () => { search.value = ''; category = 'todos'; page = 1; render(); search.focus(); });
  function goToPage(number) {
    page = number;
    render();
    const first = grid.querySelector('.product-card:not([hidden])');
    first?.querySelector('h3 a')?.focus({ preventScroll: true });
    grid.parentElement.scrollIntoView({ block: 'start' });
  }
  previous.addEventListener('click', () => goToPage(page - 1));
  next.addEventListener('click', () => goToPage(page + 1));
  jump.addEventListener('change', () => goToPage(Number(jump.value)));
  shortcuts.querySelector('[data-edit-search]').addEventListener('click', () => {
    search.focus({ preventScroll: true });
    search.closest('.catalog-search').scrollIntoView({ block: 'start' });
  });
  search.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.isComposing) return;
    search.blur();
    status.scrollIntoView({ block: 'start' });
  });
  window.addEventListener('popstate', fromUrl);
  fromUrl();
  document.querySelectorAll('[data-filter-control]').forEach((control) => { control.hidden = false; });
}
