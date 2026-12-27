import { setupCatalogReturn } from './catalog-return.js?v=20261227';

setupCatalogReturn();
const header = document.querySelector('[data-header]');
const menuToggle = document.querySelector('[data-menu-toggle]');
const nav = document.querySelector('[data-nav]');
const navLinks = [...document.querySelectorAll('.main-nav a')];
const contactsToggle = document.querySelector('[data-contacts-toggle]');
const contactsPanel = document.querySelector('[data-contacts-panel]');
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
  if (willOpen && mobileMenu.matches) navLinks[0]?.focus({ preventScroll: true });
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

// The product name is also the link's accessible name. Escape only hides the label.
const spots = document.querySelectorAll('.product-spot');
if (spots.length) {
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    spots.forEach((spot) => {
      if (spot.matches(':hover, :focus-visible')) spot.classList.add('is-dismissed');
    });
  });
  spots.forEach((spot) => {
    const reset = () => spot.classList.remove('is-dismissed');
    spot.addEventListener('pointerenter', reset);
    spot.addEventListener('focus', reset);
  });
}

contactsToggle?.addEventListener('click', () => {
  const willOpen = contactsToggle.getAttribute('aria-expanded') !== 'true';
  contactsToggle.setAttribute('aria-expanded', String(willOpen));
  contactsToggle.textContent = willOpen ? 'Ocultar contatos regionais' : 'Ver contatos regionais';
  contactsPanel.hidden = !willOpen;
  if (willOpen) contactsPanel.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'nearest' });
});

const sections = [...document.querySelectorAll('main section[id]')];
let activeSectionId;
const syncPageNavigation = () => {
  // Separate thresholds keep the compact header stable near the top of the page.
  const isCompact = header.classList.contains('is-scrolled');
  header.classList.toggle('is-scrolled', window.scrollY > (isCompact ? 24 : 80));

  if (!sections.length) return;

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
