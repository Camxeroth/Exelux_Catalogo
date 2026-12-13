// ═══════════════════════════════════════════════════════════════════════════
//  EXELUX STORE — Catálogo interactivo
//  Render del grid, filtros, ficha de producto, carrusel de fotos y video.
// ═══════════════════════════════════════════════════════════════════════════

import { STORE, CATEGORIES, WIDTHS, PRODUCTS } from './data.js';

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const scrollBehavior = () => (reduceMotion.matches ? 'auto' : 'smooth');
const money = (value) => `$${value}`;

const esc = (value) =>
  String(value).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));

const waLink = (text) =>
  `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`;

function formatPhone(raw) {
  const digits = String(raw).replace(/\D/g, '');
  if (digits.startsWith('593') && digits.length === 12) {
    const rest = digits.slice(3);
    return `+593 ${rest.slice(0, 2)} ${rest.slice(2, 5)} ${rest.slice(5)}`;
  }
  if (digits.startsWith('0') && digits.length === 10) {
    return `+593 ${digits.slice(1, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }
  return `+${digits}`;
}

// ── Medios ────────────────────────────────────────────────────────────────

const widthsFor = (base) =>
  WIDTHS[base] || (base.startsWith('v') ? [480, 576] : [480, 960]);

const srcset = (base, ext) =>
  widthsFor(base).map((w) => `assets/img/${base}-${w}.${ext} ${w}w`).join(', ');

const largest = (base, ext = 'webp') => {
  const widths = widthsFor(base);
  return `assets/img/${base}-${widths[widths.length - 1]}.${ext}`;
};

const thumbSrc = (base) => `assets/img/${base}-${widthsFor(base)[0]}.webp`;

function picture(base, alt, sizes, { eager = false } = {}) {
  return `<picture>
      <source type="image/avif" srcset="${srcset(base, 'avif')}" sizes="${sizes}">
      <source type="image/webp" srcset="${srcset(base, 'webp')}" sizes="${sizes}">
      <img class="img-fade" src="${largest(base)}" alt="${esc(alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async"${eager ? ' fetchpriority="high"' : ''}>
    </picture>`;
}

const imageFrameSelector = '.card-media, .slide, .thumb';

function markImageLoaded(img) {
  if (!(img instanceof HTMLImageElement)) return;
  img.classList.add('is-loaded');
  const frame = img.closest(imageFrameSelector);
  if (frame) frame.classList.remove('is-loading');
}

document.addEventListener('load', (event) => markImageLoaded(event.target), true);
document.addEventListener('error', (event) => markImageLoaded(event.target), true);

function markLoadedImages(root = document) {
  $$('img.img-fade', root).forEach((img) => {
    if (img.complete && img.naturalWidth > 0) markImageLoaded(img);
  });
}

const PLAY_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
const ARROW_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';

const PANTS_ART = `<svg viewBox="0 0 120 160" aria-hidden="true">
  <path d="M40 16h40l5 20 4 108H68l-6-76-8 76H31l4-108z"/>
  <path d="M40 16c9 6 31 6 40 0"/>
  <path d="M46 34h28"/>
</svg>`;

// ── Estado global ─────────────────────────────────────────────────────────

const grid = $('#product-grid');
const filterButtons = $$('.filter');
const filtersEl = $('.filters');

let currentFilter = 'all';
let statusEl = null;

// ── Render del catálogo ───────────────────────────────────────────────────

function colorsMarkup(product) {
  return product.colors
    .slice(0, 4)
    .map((color) => `<span class="color-dot" style="background:${color.hex}" title="${esc(color.name)}"></span>`)
    .join('');
}

function cardMarkup(product, index) {
  const order = String(index + 1).padStart(2, '0');
  const hasVideo = product.media.some((item) => item.type === 'video');
  const badge = product.badge
    ? `<span class="badge ${product.badgeTone || ''}">${esc(product.badge)}</span>`
    : '';
  const coverMedia = product.cover
    ? product.media.find((item) => item.base === product.cover)
    : null;
  const coverAlt = coverMedia?.alt || `${product.name} — ${product.catLabel}`;

  let media;
  if (product.soon || !product.cover) {
    media = `<div class="soon-media">
        ${badge}
        <span class="card-index">${order}</span>
        <div class="soon-art">${PANTS_ART}<span>Próximamente</span></div>
        <span class="card-cta">Avísame ${ARROW_ICON}</span>
      </div>`;
  } else {
    media = `<div class="card-media is-loading">
        ${badge}
        <span class="card-index">${order}</span>
        ${hasVideo ? `<span class="video-pill">${PLAY_ICON}Video</span>` : ''}
        ${picture(product.cover, coverAlt, '(max-width: 999px) 47vw, 32vw')}
        <span class="card-cta">Ver ficha ${ARROW_ICON}</span>
      </div>`;
  }

  return `<article class="product-card" data-category="${product.category}" style="--i:${index}">
    <a class="card-link" href="#pieza-${product.id}" data-product="${product.id}">
      ${media}
      <div class="card-body">
        <p class="card-cat">${esc(product.catLabel)} <i>·</i> ${product.sizes.length === 1 ? 'Talla' : 'Tallas'} ${esc(product.sizes.join(' · '))}</p>
        <h3 class="card-title">${esc(product.name)}</h3>
        <div class="card-meta">
          <span class="price">${money(product.price)} <small>USD</small></span>
          <span class="card-colors" aria-hidden="true">${colorsMarkup(product)}</span>
        </div>
        <span class="card-open">Ver ficha ${ARROW_ICON}</span>
      </div>
    </a>
  </article>`;
}

function renderGrid() {
  grid.innerHTML = PRODUCTS.map(cardMarkup).join('');
  markLoadedImages(grid);

  statusEl = document.createElement('p');
  statusEl.className = 'sr-only';
  statusEl.id = 'grid-status';
  statusEl.setAttribute('aria-live', 'polite');
  $('.catalog .container').appendChild(statusEl);
}

function fillCounts() {
  const counts = { all: PRODUCTS.length };
  CATEGORIES.forEach((cat) => {
    if (cat.id !== 'all') {
      counts[cat.id] = PRODUCTS.filter((p) => p.category === cat.id).length;
    }
  });
  $$('[data-count]').forEach((el) => {
    el.textContent = counts[el.dataset.count] ?? 0;
  });
}

// ── Filtros ───────────────────────────────────────────────────────────────

function applyFilter(filter = 'all', { announce = true } = {}) {
  if (!CATEGORIES.some((cat) => cat.id === filter)) filter = 'all';
  currentFilter = filter;

  filterButtons.forEach((button) => {
    const active = button.dataset.filter === filter;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
  });

  let visible = 0;
  $$('.product-card', grid).forEach((card) => {
    const match = filter === 'all' || card.dataset.category === filter;
    card.hidden = !match;
    if (match) visible += 1;
  });

  const visibleEl = $('#visible-count');
  if (visibleEl) visibleEl.textContent = visible;

  if (announce && statusEl) {
    statusEl.textContent = `Mostrando ${visible} ${visible === 1 ? 'pieza' : 'piezas'}.`;
  }
}

function bindFilters() {
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => applyFilter(button.dataset.filter));
  });

  filtersEl.addEventListener('keydown', (event) => {
    const index = filterButtons.indexOf(document.activeElement);
    if (index < 0) return;

    let next = null;
    if (event.key === 'ArrowRight') next = (index + 1) % filterButtons.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + filterButtons.length) % filterButtons.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = filterButtons.length - 1;
    else return;

    event.preventDefault();
    filterButtons[next].focus();
    applyFilter(filterButtons[next].dataset.filter);
  });

  $$('[data-filter-link]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      applyFilter(link.dataset.filterLink, { announce: false });
      const section = $('#coleccion');
      if (!section) return;
      section.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
      history.replaceState(null, '', '#coleccion');
    });
  });
}

// ── WhatsApp genérico ─────────────────────────────────────────────────────

function bindWhatsApp() {
  const message = '¡Hola EXELUX STORE! Quiero conocer más sobre las piezas disponibles.';
  $$('[data-wa-generic]').forEach((link) => {
    link.href = waLink(message);
  });

  const pretty = formatPhone(STORE.whatsapp);
  const footerPhone = $('.footer-phone');
  if (footerPhone) footerPhone.textContent = pretty;

  const waSocial = $('.social-row[href*="wa.me"] .social-text strong');
  if (waSocial) waSocial.textContent = pretty;

  $$('[data-email]').forEach((link) => {
    link.href = `mailto:${STORE.email}`;
    if (link.classList.contains('footer-email')) link.textContent = STORE.email;
    const label = $('.social-text strong', link);
    if (label) label.textContent = STORE.email;
  });
}

// ── Reveal + header ───────────────────────────────────────────────────────

function bindReveal() {
  const elements = $$('.reveal');
  if (!('IntersectionObserver' in window) || reduceMotion.matches) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
  );
  elements.forEach((el) => observer.observe(el));
}

function bindHeader() {
  const header = $('.site-header');
  let ticking = false;
  const update = () => {
    ticking = false;
    header.classList.toggle('is-scrolled', window.scrollY > 18);
  };
  update();
  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    },
    { passive: true },
  );
}

// ── Modal + carrusel ──────────────────────────────────────────────────────

const modal = $('#product-modal');
const track = $('#carousel-track');
const dotsEl = $('#carousel-dots');
const thumbsEl = $('#carousel-thumbs');
const prevBtn = $('#carousel-prev');
const nextBtn = $('#carousel-next');
const hintEl = $('#carousel-hint');
const carouselEl = $('.carousel');
const closeBtn = $('.modal-close');
const sizeChips = $('#size-chips');
const colorChips = $('#color-chips');
const cta = $('#modal-cta');
const ctaText = $('#modal-cta-text');
const noteEl = $('#modal-note');

const state = {
  product: null,
  size: null,
  colorIndex: null,
  index: 0,
  slides: [],
  lastFocus: null,
  hashBefore: '',
};

let closeTimer = null;

function availableColorIndices(product, size) {
  return product.colors
    .map((color, index) => ({ color, index }))
    .filter(({ color }) => !color.sizes || color.sizes.includes(size))
    .map(({ index }) => index);
}

function currentColor() {
  if (!state.product || state.colorIndex === null) return null;
  return state.product.colors[state.colorIndex] || null;
}

function updateCta() {
  if (!state.product) return;
  const product = state.product;
  const color = currentColor();
  const parts = [`Me interesa: ${product.name}`, `${money(product.price)} USD`];
  if (state.size) parts.push(`talla ${state.size}`);
  if (color) parts.push(`color ${color.name}`);

  let message;
  if (product.soon) {
    const details = [];
    if (state.size) details.push(`talla ${state.size}`);
    if (color) details.push(`color ${color.name}`);
    message = `¡Hola EXELUX STORE! Quiero que me avisen cuando llegue ${product.name}${details.length ? ` (${details.join(', ')})` : ''}.`;
    ctaText.textContent = 'Avísame por WhatsApp';
    noteEl.textContent = 'Te avisamos en cuanto llegue. Escríbenos y reserva tu talla.';
  } else {
    message = `¡Hola EXELUX STORE! ${parts.join(' · ')}. ¿Está disponible?`;
    ctaText.textContent = 'Pedir por WhatsApp';
    noteEl.textContent = 'Te confirmamos disponibilidad, talla y envío al instante.';
  }
  cta.href = waLink(message);
}

function renderSizeChips() {
  const product = state.product;
  sizeChips.innerHTML = product.sizes
    .map((size) => {
      const active = size === state.size;
      return `<button class="chip${active ? ' is-active' : ''}" type="button" data-size="${esc(size)}" aria-pressed="${active}">${esc(size)}</button>`;
    })
    .join('');
}

function renderColorChips() {
  const product = state.product;
  let indices = availableColorIndices(product, state.size);
  if (!indices.includes(state.colorIndex)) state.colorIndex = indices[0] ?? null;

  colorChips.innerHTML = indices
    .map((index) => {
      const color = product.colors[index];
      const active = index === state.colorIndex;
      return `<button class="chip${active ? ' is-active' : ''}" type="button" data-color="${index}" aria-pressed="${active}">
          <span class="swatch" style="background:${color.hex}"></span>${esc(color.name)}
        </button>`;
    })
    .join('');

  const label = $('#color-label');
  if (label) {
    const color = currentColor();
    label.textContent = color ? color.name : 'Sin stock en esta talla';
  }
}

function selectSize(size) {
  state.size = size;
  renderSizeChips();
  renderColorChips();
  updateCta();
}

function selectColor(index) {
  state.colorIndex = Number(index);
  renderColorChips();
  updateCta();
}

function bindOptions() {
  sizeChips.addEventListener('click', (event) => {
    const button = event.target.closest('[data-size]');
    if (!button) return;
    selectSize(button.dataset.size);
  });

  colorChips.addEventListener('click', (event) => {
    const button = event.target.closest('[data-color]');
    if (!button) return;
    selectColor(button.dataset.color);
  });
}

function slideMarkup(media, index) {
  const sizes = '(max-width: 900px) 100vw, 560px';
  if (media.type === 'video') {
    return `<div class="slide slide-video is-loading" data-index="${index}">
        ${picture(media.base, media.alt, sizes, { eager: index === 0 })}
        <video src="assets/video/${media.base}.mp4" poster="${largest(media.base)}" preload="none" playsinline muted loop aria-label="${esc(media.alt)}"></video>
        <button class="video-play" type="button" aria-label="Reproducir video: ${esc(media.alt)}">
          <span>${PLAY_ICON}</span>
        </button>
        <span class="video-tag">Video</span>
      </div>`;
  }
  return `<figure class="slide is-loading" data-index="${index}">
      ${picture(media.base, media.alt, sizes, { eager: index === 0 })}
    </figure>`;
}

function renderSlides(product) {
  const slides = product.soon ? [] : product.media;
  const placeholder = slides.length === 0;

  carouselEl.classList.toggle('is-placeholder', placeholder);
  thumbsEl.style.display = placeholder ? 'none' : '';
  track.innerHTML = '';
  dotsEl.innerHTML = '';
  thumbsEl.innerHTML = '';
  hintEl.classList.remove('is-hidden');
  hintEl.style.display = '';

  if (placeholder) {
    track.innerHTML = `<div class="slide is-active">
        <div class="slide-soon">${PANTS_ART}<span>Próximamente</span></div>
      </div>`;
    state.slides = [];
    state.index = 0;
    $('#slide-current').textContent = '1';
    $('#slide-total').textContent = '1';
    prevBtn.disabled = true;
    nextBtn.disabled = true;
    return;
  }

  track.innerHTML = slides.map(slideMarkup).join('');
  dotsEl.innerHTML = slides
    .map((media, index) => `<button class="dot${index === 0 ? ' is-active' : ''}" type="button" role="tab" aria-selected="${index === 0}" aria-label="Ver medio ${index + 1} de ${slides.length}" data-slide="${index}"></button>`)
    .join('');
  thumbsEl.innerHTML = slides
    .map((media, index) => `<button class="thumb is-loading${index === 0 ? ' is-active' : ''}" type="button" data-slide="${index}" aria-label="Ver medio ${index + 1} de ${slides.length}">
        <img class="img-fade" src="${thumbSrc(media.base)}" alt="" loading="lazy" decoding="async">
        ${media.type === 'video' ? `<span class="thumb-play">${PLAY_ICON}</span>` : ''}
      </button>`)
    .join('');

  markLoadedImages(track);
  markLoadedImages(thumbsEl);

  state.slides = $$('.slide', track);
  state.index = 0;
  $('#slide-current').textContent = '1';
  $('#slide-total').textContent = slides.length;
  prevBtn.disabled = true;
  nextBtn.disabled = slides.length <= 1;
}

function pauseOthers(except) {
  state.slides.forEach((slide) => {
    if (slide === except) return;
    const video = slide.querySelector('video');
    if (video && !video.paused) video.pause();
    slide.classList.remove('is-playing');
  });
}

function goTo(index, { scroll = true } = {}) {
  const total = state.slides.length;
  if (!total) return;
  const next = Math.max(0, Math.min(total - 1, index));
  state.index = next;

  state.slides.forEach((slide, i) => slide.classList.toggle('is-active', i === next));
  $$('.dot', dotsEl).forEach((dot, i) => {
    const active = i === next;
    dot.classList.toggle('is-active', active);
    dot.setAttribute('aria-selected', String(active));
  });
  $$('.thumb', thumbsEl).forEach((thumb, i) => {
    thumb.classList.toggle('is-active', i === next);
  });

  const activeVideoSlide = state.slides[next];
  pauseOthers(activeVideoSlide);

  $('#slide-current').textContent = next + 1;
  prevBtn.disabled = next === 0;
  nextBtn.disabled = next === total - 1;

  if (scroll) {
    track.scrollTo({ left: next * track.clientWidth, behavior: scrollBehavior() });
  }

  const activeThumb = $$('.thumb', thumbsEl)[next];
  if (activeThumb) {
    const target = activeThumb.offsetLeft - thumbsEl.clientWidth / 2 + activeThumb.clientWidth / 2;
    thumbsEl.scrollTo({ left: Math.max(0, target), behavior: scrollBehavior() });
  }
}

function bindCarousel() {
  prevBtn.addEventListener('click', () => goTo(state.index - 1));
  nextBtn.addEventListener('click', () => goTo(state.index + 1));

  dotsEl.addEventListener('click', (event) => {
    const dot = event.target.closest('[data-slide]');
    if (!dot) return;
    goTo(Number(dot.dataset.slide));
    hintEl.classList.add('is-hidden');
  });

  thumbsEl.addEventListener('click', (event) => {
    const thumb = event.target.closest('[data-slide]');
    if (!thumb) return;
    goTo(Number(thumb.dataset.slide));
    hintEl.classList.add('is-hidden');
  });

  track.addEventListener('click', (event) => {
    const button = event.target.closest('.video-play');
    if (!button) return;
    const slide = button.closest('.slide-video');
    if (!slide) return;
    const video = slide.querySelector('video');
    if (!video) return;

    pauseOthers(slide);
    slide.classList.add('is-playing');
    video.controls = true;
    hintEl.classList.add('is-hidden');
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => slide.classList.remove('is-playing'));
    }
  });

  let ticking = false;
  track.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        const width = track.clientWidth || 1;
        const index = Math.round(track.scrollLeft / width);
        if (index !== state.index) goTo(index, { scroll: false });
        if (Math.abs(track.scrollLeft) > 8) hintEl.classList.add('is-hidden');
      });
    },
    { passive: true },
  );

  let resizeFrame = 0;
  window.addEventListener('resize', () => {
    if (modal.hidden || !state.slides.length) return;
    window.cancelAnimationFrame(resizeFrame);
    resizeFrame = window.requestAnimationFrame(() => {
      track.scrollLeft = state.index * track.clientWidth;
    });
  });
}

function renderProduct(product) {
  $('#modal-cat').textContent = product.soon
    ? `${product.catLabel} · Próximamente`
    : `${product.catLabel} · ${product.sizes.join(' / ')}`;
  $('#modal-title').textContent = product.name;
  $('#modal-price').innerHTML = `${money(product.price)}<small>USD</small>`;
  $('#modal-desc').textContent = product.desc;

  state.size = product.sizes[0] ?? null;
  state.colorIndex = null;

  const infoScroll = $('.modal-scroll');
  if (infoScroll) infoScroll.scrollTop = 0;

  renderSizeChips();
  renderColorChips();
  renderSlides(product);
  updateCta();

  const hint = $('#size-hint');
  if (hint) {
    hint.textContent = product.sizes.length === 1
      ? 'Talla única'
      : `Disponible: ${product.sizes.join(' · ')}`;
  }
}

function openProduct(id, { fromHash = false } = {}) {
  const product = PRODUCTS.find((item) => item.id === id);
  if (!product) return;

  window.clearTimeout(closeTimer);

  if (modal.hidden) {
    state.lastFocus = document.activeElement;
    state.hashBefore = fromHash
      ? '#coleccion'
      : (location.hash.startsWith('#pieza-') ? '#coleccion' : location.hash);
  }

  state.product = product;
  renderProduct(product);

  if (modal.hidden) {
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    document.addEventListener('keydown', onModalKeydown);
  }

  window.requestAnimationFrame(() => {
    modal.classList.add('is-open');
    track.scrollLeft = 0;
    goTo(0, { scroll: false });
    closeBtn.focus({ preventScroll: true });
  });

  if (!fromHash) history.replaceState(null, '', `#pieza-${product.id}`);
}

function closeModal({ restoreHash = true } = {}) {
  if (modal.hidden) return;

  modal.classList.remove('is-open');
  pauseOthers(null);
  document.removeEventListener('keydown', onModalKeydown);

  window.clearTimeout(closeTimer);
  closeTimer = window.setTimeout(() => {
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');

    if (restoreHash) {
      const previous = state.hashBefore && !state.hashBefore.startsWith('#pieza-')
        ? state.hashBefore
        : `${location.pathname}${location.search}`;
      history.replaceState(null, '', previous);
    }

    if (state.lastFocus && typeof state.lastFocus.focus === 'function') {
      state.lastFocus.focus({ preventScroll: true });
    }
  }, reduceMotion.matches ? 0 : 380);
}

function onModalKeydown(event) {
  if (event.key === 'Escape') {
    event.preventDefault();
    closeModal();
    return;
  }

  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    const tag = event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    event.preventDefault();
    goTo(state.index + (event.key === 'ArrowRight' ? 1 : -1));
    return;
  }

  if (event.key !== 'Tab') return;

  const focusable = $$(
    'a[href], button:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])',
    modal,
  ).filter((el) => el.offsetParent !== null || el === document.activeElement);

  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function bindModal() {
  modal.addEventListener('click', (event) => {
    if (event.target.closest('[data-close]')) closeModal();
  });

  grid.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-product]');
    if (!link) return;
    event.preventDefault();
    openProduct(link.dataset.product);
  });

  const deepLink = location.hash.match(/^#pieza-([\w-]+)$/);
  if (deepLink) openProduct(deepLink[1], { fromHash: true });

  window.addEventListener('hashchange', () => {
    const match = location.hash.match(/^#pieza-([\w-]+)$/);
    if (match) {
      openProduct(match[1], { fromHash: true });
    } else if (!modal.hidden) {
      closeModal({ restoreHash: false });
    }
  });
}

// ── Arranque ──────────────────────────────────────────────────────────────

renderGrid();
fillCounts();
applyFilter('all', { announce: false });
bindFilters();
bindWhatsApp();
bindReveal();
bindHeader();
bindCarousel();
bindOptions();
bindModal();
