// Only carry public catalogue filters. A product URL remains shareable on its own.
export function returnURL(base, source) {
  const url = new URL(base);
  let from;
  try { from = new URL(source); } catch { return null; }
  if (from.origin !== url.origin || from.pathname !== url.pathname) return null;
  for (const key of ['q', 'categoria', 'pagina']) {
    const value = from.searchParams.get(key);
    if (value) url.searchParams.set(key, value);
  }
  url.hash = 'produtos';
  return url.href;
}

export function setupCatalogReturn() {
  const grid = document.querySelector('[data-product-grid]');
  const back = document.querySelector('.back-catalog');
  const key = 'emepel:catalogo';
  const read = () => {
    try { return JSON.parse(sessionStorage.getItem(key)); } catch { return null; }
  };
  const save = (value) => {
    try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* Private mode */ }
  };
  const from = document.referrer && new URL(document.referrer);
  if (grid) {
    grid.addEventListener('click', (event) => {
      const link = event.target.closest('a');
      if (!link || link.origin !== location.origin || event.defaultPrevented) return;
      const card = link.closest('.product-card');
      const base = new URL(location.pathname, location.origin);
      save({ origin: returnURL(base, location.href), destination: link.pathname, offset: card.getBoundingClientRect().top });
    });
    window.addEventListener('pageshow', (event) => {
      if (event.persisted || location.hash !== '#produtos') return;
      const entry = read();
      if (!entry?.returning || entry.returning !== location.href) return;
      save(null);
      const card = [...grid.querySelectorAll('.product-card:not([hidden])')].find((item) =>
        item.querySelector('.product-link').pathname === entry.destination);
      if (!card) return;
      // WebKit finishes scrolling to the fragment after pageshow. Wait until
      // that layout and the site's font metrics have settled before restoring.
      document.fonts.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(() => {
        if (location.href !== entry.returning || card.hidden) return;
        const style = getComputedStyle(document.documentElement);
        const headerHeight = parseFloat(style.getPropertyValue('--header-compact-h'));
        const toolsHeight = document.querySelector('.catalog-shortcuts').offsetHeight;
        const top = Math.max(headerHeight + toolsHeight + 12, Math.min(entry.offset, innerHeight - card.offsetHeight - 16));
        card.querySelector('.product-link').focus({ preventScroll: true });
        window.scrollBy({ top: card.getBoundingClientRect().top - top, behavior: 'instant' });
      })));
    });
  } else if (back) {
    const entry = read();
    let context = history.state?.catalog;
    if (!context && from && from.origin === location.origin) {
      const origin = returnURL(back.href, from);
      if (origin) context = entry?.destination === location.pathname && entry.origin === origin ? entry : { origin };
      else if (entry?.next === location.pathname && entry.via === from.pathname) context = entry;
    }
    if (!context) return;
    const original = back.href;
    const url = returnURL(original, context.origin);
    if (!url) return;
    history.replaceState({ ...history.state, catalog: context }, '');
    document.querySelectorAll('a[href]').forEach((link) => {
      if (link.href !== original) return;
      link.href = url;
      link.addEventListener('click', () => {
        if (Number.isFinite(context.offset)) save({ ...context, returning: url });
      });
    });
    // Keep the first result as the return target when comparing related items.
    const products = new URL('produtos/', original).pathname;
    document.querySelector('main').addEventListener('click', (event) => {
      const link = event.target.closest('a');
      if (link?.origin === location.origin && link.pathname.startsWith(products)) {
        save({ ...context, via: location.pathname, next: link.pathname });
      }
    });
  }
}
