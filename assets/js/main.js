const header = document.querySelector('[data-header]');
const menuToggle = document.querySelector('[data-menu-toggle]');
const nav = document.querySelector('[data-nav]');
const navLinks = [...document.querySelectorAll('.main-nav a')];
const contactsToggle = document.querySelector('[data-contacts-toggle]');
const contactsPanel = document.querySelector('[data-contacts-panel]');
const productFilters = [...document.querySelectorAll('[data-filter]')];
const productGrid = document.querySelector('[data-product-grid]');
const productCards = [...document.querySelectorAll('[data-product-category]')];
const filterStatus = document.querySelector('[data-filter-status]');
const mobileMenu = window.matchMedia('(max-width: 1080px)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const menuBackground = [...document.querySelectorAll('main, footer')];

const setMenuOpen = (open, restoreFocus = false) => {
  const isOpen = open && mobileMenu.matches;
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
  nav.classList.toggle('is-open', isOpen);
  document.body.classList.toggle('menu-open', isOpen);
  nav.inert = mobileMenu.matches && !isOpen;
  menuBackground.forEach((element) => { element.inert = isOpen; });
  if (restoreFocus) menuToggle.focus({ preventScroll: true });
};

menuToggle.addEventListener('click', () => {
  const willOpen = menuToggle.getAttribute('aria-expanded') !== 'true';
  setMenuOpen(willOpen);
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', () => {
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    setMenuOpen(false);
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
});

header.addEventListener('keydown', (event) => {
  if (menuToggle.getAttribute('aria-expanded') !== 'true') return;
  if (event.key === 'Escape') {
    event.preventDefault();
    setMenuOpen(false, true);
  }
  if (event.key !== 'Tab') return;
  const focusable = [...header.querySelectorAll('a[href], button')];
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

mobileMenu.addEventListener('change', () => setMenuOpen(false));
setMenuOpen(false);

contactsToggle.addEventListener('click', () => {
  const willOpen = contactsToggle.getAttribute('aria-expanded') !== 'true';
  contactsToggle.setAttribute('aria-expanded', String(willOpen));
  contactsToggle.textContent = willOpen ? 'Ocultar contatos regionais' : 'Ver contatos regionais';
  contactsPanel.hidden = !willOpen;
  if (willOpen) contactsPanel.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'nearest' });
});

productFilters.forEach((button) => {
  button.addEventListener('click', () => {
    const selectedFilter = button.dataset.filter;

    productFilters.forEach((filterButton) => {
      const isSelected = filterButton === button;
      filterButton.classList.toggle('is-active', isSelected);
      filterButton.setAttribute('aria-pressed', String(isSelected));
    });

    let visibleProducts = 0;
    productCards.forEach((card) => {
      const shouldShow = selectedFilter === 'todos' || card.dataset.productCategory === selectedFilter;
      card.hidden = !shouldShow;
      if (shouldShow) visibleProducts += 1;
    });

    productGrid.classList.toggle('is-filtered', selectedFilter !== 'todos');
    filterStatus.textContent = `${visibleProducts} ${visibleProducts === 1 ? 'produto exibido' : 'produtos exibidos'}.`;
  });
});

const sections = [...document.querySelectorAll('main section[id]')];
let activeSectionId;
const syncPageNavigation = () => {
  // Separate thresholds keep the compact header stable near the top of the page.
  const isCompact = header.classList.contains('is-scrolled');
  header.classList.toggle('is-scrolled', window.scrollY > (isCompact ? 24 : 80));

  const readingLine = header.getBoundingClientRect().height + 140;
  const atPageEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const activeSection = atPageEnd ? sections[sections.length - 1] : sections.reduce((current, section) => (
    section.getBoundingClientRect().top <= readingLine ? section : current
  ), sections[0]);
  if (activeSectionId === activeSection.id) return;
  activeSectionId = activeSection.id;
  navLinks.forEach((link) => {
    const isActive = link.hash === `#${activeSectionId}`;
    link.classList.toggle('is-active', isActive);
    if (isActive) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
};

let navigationFrame;
const scheduleNavigationSync = () => {
  if (navigationFrame) return;
  navigationFrame = requestAnimationFrame(() => {
    syncPageNavigation();
    navigationFrame = null;
  });
};
syncPageNavigation();
window.addEventListener('scroll', scheduleNavigationSync, { passive: true });
window.addEventListener('resize', scheduleNavigationSync);
window.addEventListener('pageshow', scheduleNavigationSync);
window.addEventListener('load', scheduleNavigationSync);
