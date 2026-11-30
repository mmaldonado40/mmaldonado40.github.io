'use strict';
// Textos de interfase suministrados por cada documento (ES/EN), sin servicios externos.
const ui = {
  filterCount: document.documentElement.dataset.i18nFilterCount || '%n proyectos visibles',
  filterCountSingular: document.documentElement.dataset.i18nFilterCountSingular || '1 proyecto visible',
  zoomView: document.documentElement.dataset.i18nZoomView || 'Ver tamaño original',
  zoomFit: document.documentElement.dataset.i18nZoomFit || 'Ajustar imagen'
};
// El selector de idioma conserva el fragmento cuando el destino tiene el mismo identificador.
document.querySelectorAll('[data-lang-switch]').forEach(link => {
  link.addEventListener('click', () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const ids = (link.closest('[data-hash-ids]')?.dataset.hashIds || '').split(',');
    if (id && ids.includes(id) && !link.getAttribute('href').includes('#')) link.hash = id;
  });
});
// Manual gallery: inactive images receive their URLs only when selected.
document.querySelectorAll('.hero-gallery').forEach(gallery => {
  const slides = [...gallery.querySelectorAll('.hero-slide')];
  const controls = gallery.querySelector('.gallery-controls');
  let current = 0;
  const show = index => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, position) => {
      const active = position === current;
      slide.hidden = !active;
      slide.inert = !active;
      slide.setAttribute('aria-hidden', String(!active));
      if (active) slide.querySelectorAll('img[data-src]').forEach(image => {
        if (image.dataset.srcset) image.srcset = image.dataset.srcset;
        image.src = image.dataset.src;
        image.removeAttribute('data-src');
        image.removeAttribute('data-srcset');
      });
    });
    gallery.querySelector('.gallery-position').textContent = `${current + 1}/${slides.length}`;
  };
  controls.hidden = false;
  controls.querySelector('[data-gallery="previous"]').addEventListener('click', () => show(current - 1));
  controls.querySelector('[data-gallery="next"]').addEventListener('click', () => show(current + 1));
  gallery.addEventListener('keydown', event => {
    const steps = {ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: slides.length - 1};
    if (Object.hasOwn(steps, event.key)) { event.preventDefault(); show(steps[event.key]); }
  });
  show(0);
});
// Progressive enhancement: navigation and project links work without JavaScript.
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navegacion');
if (toggle && nav) {
  toggle.hidden = false;
  const closeMenu = () => { toggle.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); };
  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(expanded));
    nav.classList.toggle('open', expanded);
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { closeMenu(); toggle.focus(); } });
}
const filters = document.querySelector('.filters');
if (filters) {
  filters.hidden = false;
  filters.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
    filters.querySelectorAll('button').forEach(item => { item.classList.toggle('active', item === button); item.setAttribute('aria-pressed', String(item === button)); });
    let count = 0;
    document.querySelectorAll('.project-card').forEach(card => {
      const visible = button.dataset.filter === 'todos' || card.dataset.categories.split(' ').includes(button.dataset.filter);
      card.hidden = !visible; if (visible) count++;
    });
    const plantilla = count === 1 ? ui.filterCountSingular : ui.filterCount;
    document.querySelector('#filter-count').textContent = plantilla.replace('%n', String(count));
    document.querySelector('.projects-grid').dataset.visibleCount = String(count);
  }));
}
const lightbox = document.querySelector('.lightbox');
if (lightbox && typeof lightbox.showModal === 'function') {
  const zoomToggle = lightbox.querySelector('.zoom-toggle');
  const resetZoom = () => {
    lightbox.classList.remove('is-zoomed');
    if (zoomToggle) { zoomToggle.setAttribute('aria-pressed', 'false'); zoomToggle.textContent = ui.zoomView; }
  };
  if (zoomToggle) {
    zoomToggle.hidden = false;
    zoomToggle.addEventListener('click', () => {
      const zoomed = lightbox.classList.toggle('is-zoomed');
      zoomToggle.setAttribute('aria-pressed', String(zoomed));
      zoomToggle.textContent = zoomed ? ui.zoomFit : ui.zoomView;
      lightbox.querySelector('.lightbox-viewport').scrollTo(0, 0);
    });
  }
  lightbox.addEventListener('close', resetZoom);
  document.querySelectorAll('.zoom-image').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    lightbox.querySelector('img').src = link.href;
    lightbox.querySelector('img').alt = link.querySelector('img').alt;
    lightbox.querySelector('.lightbox-caption').textContent = link.dataset.caption;
    const fullImage = lightbox.querySelector('.lightbox-original');
    if (fullImage) { fullImage.href = link.href; fullImage.hidden = false; }
    resetZoom();
    lightbox.showModal();
  }));
  lightbox.querySelector('.close').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', event => { if (event.target === lightbox) { const r = lightbox.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) lightbox.close(); } });
}
