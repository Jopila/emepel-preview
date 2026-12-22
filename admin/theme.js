import { parseProductSummary, productSections } from './presentation.js';

/**
 * Progressive presentation layer for the pinned Decap CMS 3.17.3.
 * Decap owns routing, authentication, fields, validation and persistence.
 * We only add our own nodes/attributes; never move, replace or remove React's
 * children. Without this module the native CMS remains fully usable.
 * Component-name selectors (not generated hashes) are checked in browser QA.
 */
const component = (name) => `[class*="-${name}"]`;
const categorySections = {
  title: { title: 'Informações da categoria', hint: 'Organize os filtros da vitrine para facilitar a busca.' },
  heading: { title: 'Guia de compra', hint: 'A página aparece no site quando a categoria está ativa e tem ao menos um produto publicado.' },
};

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  node.dataset.emepelOwned = '';
  if (text) node.textContent = text;
  return node;
}

function helpLinks(runtime) {
  const nav = element('nav', 'emepel-help-links');
  nav.setAttribute('aria-label', 'Ajuda e site');
  for (const [label, href] of [['Guia de uso', 'guia.html'], ['Ver site', runtime.basePath]]) {
    const link = element('a', 'emepel-help-link', label);
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener';
    link.setAttribute('aria-label', `${label} (abre em nova aba)`);
    nav.append(link);
  }
  return nav;
}

function decorateHeader(root, runtime) {
  const logo = root.querySelector(component('AppHeaderLogo'));
  if (logo && !logo.querySelector('.emepel-brand-caption')) {
    logo.querySelector('img')?.setAttribute('alt', 'EMEPEL');
    logo.append(element('span', 'emepel-brand-caption', 'Gestão do catálogo'));
  }
  const actions = root.querySelector(component('AppHeaderActions'));
  if (actions && !actions.querySelector('.emepel-help-links')) actions.prepend(helpLinks(runtime));
  const sidebar = root.querySelector(component('SidebarContainer'));
  if (sidebar && !sidebar.querySelector('.emepel-sidebar-help')) {
    const link = element('a', 'emepel-sidebar-help', 'Como atualizar a vitrine');
    link.href = 'guia.html';
    link.target = '_blank';
    link.rel = 'noopener';
    sidebar.append(link);
  }
  const search = root.querySelector(component('SearchInput'));
  if (search && !search.hasAttribute('aria-label')) search.setAttribute('aria-label', 'Buscar por nome ou código');
  for (const [name, label] of [['List view option', 'Exibir em lista'], ['Grid view option', 'Exibir com fotos'], ['Account options dropdown', 'Opções da conta']]) {
    const control = root.querySelector(`[aria-label="${name}"]`);
    if (control) {
      control.setAttribute('aria-label', label);
      control.setAttribute('title', label);
    }
  }
  const grid = root.querySelector('[aria-label="Exibir com fotos"], [aria-label="Exibir em blocos"]');
  if (grid) {
    const label = location.hash.startsWith('#/collections/categories') ? 'Exibir em blocos' : 'Exibir com fotos';
    grid.setAttribute('aria-label', label);
    grid.setAttribute('title', label);
  }
}

function decorateProducts(root) {
  for (const title of root.querySelectorAll(`${component('ListCardTitle')}, ${component('CardHeading')}`)) {
    // Use native text nodes only: custom labels and workflow icons aren't data.
    const source = Array.from(title.childNodes).filter(node => node.nodeType === Node.TEXT_NODE).map(node => node.textContent).join('');
    if (title.dataset.emepelSummary === source) continue;
    const product = parseProductSummary(source);
    const card = title.closest('a');
    if (!card) continue;
    let display = card.querySelector('.emepel-product-summary');
    if (!product) {
      delete title.dataset.emepelSummary;
      display?.remove(); // Only remove nodes owned by this module.
      continue;
    }
    title.dataset.emepelSummary = source;
    if (!display) {
      display = element('div', 'emepel-product-summary');
      // Keep the original Decap heading as the single accessible link name.
      display.setAttribute('aria-hidden', 'true');
      (card.querySelector(component('CardBody')) || card).append(display);
    }
    const name = element('span', 'emepel-product-name', product.title);
    const metadata = element('span', 'emepel-product-meta');
    metadata.append(element('span', 'emepel-product-code', `Código ${product.code}`));
    const status = element('span', 'emepel-product-status', product.statusLabel);
    status.dataset.status = product.status;
    metadata.append(status);
    display.replaceChildren(name, metadata);
  }
}

function decorateEditor(root, runtime) {
  const editor = root.querySelector(component('EditorContainer'));
  if (!editor) return;
  if (!editor.querySelector('.emepel-editor-brand')) {
    const header = element('header', 'emepel-editor-brand');
    const brand = element('div', 'emepel-editor-brand-name');
    const logo = element('img', 'emepel-logo');
    logo.src = `${runtime.basePath}assets/images/brands/emepel.jpeg`;
    logo.alt = 'EMEPEL';
    logo.width = 150;
    logo.height = 36;
    brand.append(logo, element('span', 'emepel-brand-caption', 'Gestão do catálogo'));
    header.append(brand, helpLinks(runtime));
    editor.prepend(header);
  }
  const productEditor = /^#\/collections\/products\/(entries\/|new)/.test(location.hash);
  const toolbar = editor.querySelector(component('ToolbarSectionMain'));
  if (toolbar) {
    const isNew = /\/new(?:\?|$)/.test(location.hash);
    const label = productEditor ? (isNew ? 'Novo produto' : 'Editar produto') : (isNew ? 'Nova categoria' : 'Editar categoria');
    let title = toolbar.querySelector('.emepel-editor-title');
    if (!title) { title = element('h1', 'emepel-editor-title'); toolbar.prepend(title); }
    if (title.textContent !== label) title.textContent = label;
  }
  const fields = editor.querySelectorAll(component('ControlContainer'));
  for (const field of fields) {
    const label = field.querySelector(':scope > div > label[for]');
    const name = label?.htmlFor.match(/^(.+)-field-\d+$/)?.[1];
    if (!name) continue;
    field.dataset.emepelField = name;
    const section = productEditor ? productSections[name] : categorySections[name];
    if (section && !field.querySelector(':scope > .emepel-form-section')) {
      const heading = element('div', 'emepel-form-section');
      heading.append(element('h2', '', section.title), element('p', '', section.hint));
      field.prepend(heading);
    }
    const hint = field.querySelector(component('ControlHint'));
    const control = document.getElementById(label.htmlFor);
    if (hint && control && !hint.id) {
      hint.id = `${label.htmlFor}-hint`;
      const describedBy = control.getAttribute('aria-describedby');
      control.setAttribute('aria-describedby', [describedBy, hint.id].filter(Boolean).join(' '));
    }
  }
}

export function installPanelTheme(runtime) {
  // CMS.init mounts asynchronously. Observe the mount point once it exists.
  let scheduled = false;
  const enhance = () => {
    scheduled = false;
    const root = document.getElementById('nc-root');
    if (!root) return;
    decorateHeader(root, runtime);
    decorateProducts(root);
    decorateEditor(root, runtime);
  };
  const observer = new MutationObserver((records) => {
    if (scheduled || records.every(record => record.target.parentElement?.closest('[data-emepel-owned]'))) return;
    scheduled = true;
    requestAnimationFrame(enhance);
  });
  observer.observe(document.body, { childList: true, characterData: true, subtree: true });
  enhance();
  // The document owns this observer; keep it alive across back/forward cache restores.
}
