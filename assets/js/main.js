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

const closeMenu = () => {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Abrir menu');
  nav.classList.remove('is-open');
  document.body.classList.remove('menu-open');
};

menuToggle.addEventListener('click', () => {
  const willOpen = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(willOpen));
  menuToggle.setAttribute('aria-label', willOpen ? 'Fechar menu' : 'Abrir menu');
  nav.classList.toggle('is-open', willOpen);
  document.body.classList.toggle('menu-open', willOpen);
});

navLinks.forEach((link) => link.addEventListener('click', closeMenu));

contactsToggle.addEventListener('click', () => {
  const willOpen = contactsToggle.getAttribute('aria-expanded') !== 'true';
  contactsToggle.setAttribute('aria-expanded', String(willOpen));
  contactsToggle.textContent = willOpen ? 'Ocultar contatos regionais' : 'Ver contatos regionais';
  contactsPanel.hidden = !willOpen;
  if (willOpen) contactsPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-visible');
    observer.unobserve(entry.target);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px' });

document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`);
    });
  });
}, { rootMargin: '-32% 0px -60%', threshold: 0 });

document.querySelectorAll('main section[id]').forEach((section) => sectionObserver.observe(section));

const syncHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 20);
syncHeader();
window.addEventListener('scroll', syncHeader, { passive: true });

window.addEventListener('resize', () => {
  if (window.innerWidth > 860) closeMenu();
});
