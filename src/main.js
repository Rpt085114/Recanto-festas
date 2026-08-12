import defaultContent from '../content/default-content.json';
import { resolveImg } from './img-utils.js';

const ICONS = {
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  car: '<path d="M5 17h14M5 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm14 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z"/><path d="M3 17V11l2-5h10l4 5v6"/>',
  snowflake: '<path d="M12 2v20M4.2 6.5l15.6 11M4.2 17.5l15.6-11"/>',
  utensils: '<path d="M4 2v9a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V2M6 13v9M18 2c-2 2-3 4-3 7 0 2 1 3 3 3v9"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  waves: '<path d="M2 12c1.5 1.5 3.5 1.5 5 0s3.5-1.5 5 0 3.5 1.5 5 0 3.5-1.5 5 0"/><path d="M2 18c1.5 1.5 3.5 1.5 5 0s3.5-1.5 5 0 3.5 1.5 5 0 3.5-1.5 5 0"/>',
  sparkles: '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M5.5 5.5l3 3M15.5 15.5l3 3M5.5 18.5l3-3M15.5 8.5l3-3"/>',
  accessibility: '<circle cx="12" cy="4" r="1.6"/><path d="M5 9h14M12 9v6l4 6M12 15l-4 6"/>',
  default: '<circle cx="12" cy="12" r="9"/>',
};

function iconSvg(name) {
  return `<svg viewBox="0 0 24 24">${ICONS[name] || ICONS.default}</svg>`;
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function waLink(number) {
  const digits = String(number || '').replace(/\D/g, '');
  return `https://wa.me/${digits}`;
}

function render(content) {
  const { hero, sobre, estrutura, galeria, videos, depoimentos, contato } = content;

  // Hero
  if (hero) {
    document.getElementById('hero-titulo').textContent = hero.titulo;
    document.getElementById('hero-frase').textContent = hero.frase;
    document.getElementById('hero-cta-whatsapp').textContent = hero.ctaWhatsapp;
    document.getElementById('hero-cta-galeria').textContent = hero.ctaGaleria;
    const heroImg = document.getElementById('hero-img');
    if (hero.imagem) heroImg.src = resolveImg(hero.imagem);
  }

  // Sobre
  if (sobre) {
    document.getElementById('sobre-titulo').textContent = sobre.titulo;
    document.getElementById('sobre-paragrafos').innerHTML = (sobre.paragrafos || [])
      .map((p) => `<p>${escapeHtml(p)}</p>`).join('');
    if (sobre.imagem) document.getElementById('sobre-img').src = resolveImg(sobre.imagem);
  }

  // Estrutura
  if (Array.isArray(estrutura)) {
    document.getElementById('estrutura-grid').innerHTML = estrutura.map((item) => `
      <div class="estrutura__item" data-reveal>
        <div class="estrutura__icone">${iconSvg(item.icone)}</div>
        <h3>${escapeHtml(item.titulo)}</h3>
        <p>${escapeHtml(item.texto)}</p>
      </div>
    `).join('');
  }

  // Galeria
  if (Array.isArray(galeria)) {
    document.getElementById('galeria-grid').innerHTML = galeria.map((item, i) => `
      <figure class="galeria__item" data-reveal data-lightbox-trigger data-index="${i}">
        <img src="${escapeHtml(resolveImg(item.src))}" alt="${escapeHtml(item.alt || 'Foto do Espaço Primavera')}" loading="lazy" />
      </figure>
    `).join('');
    initLightbox(galeria.map((item) => ({ src: resolveImg(item.src), alt: item.alt || 'Foto do Espaço Primavera' })));
  }

  // Vídeos
  const videosSection = document.getElementById('videos');
  if (Array.isArray(videos) && videos.length) {
    if (videosSection) videosSection.hidden = false;
    document.getElementById('videos-grid').innerHTML = videos.map((v, i) => `
      <div class="video-card" data-reveal>
        <button type="button" class="video-card__frame" data-play-video="${i}" aria-label="Reproduzir vídeo: ${escapeHtml(v.titulo || 'vídeo do Espaço Primavera')}">
          ${v.poster ? `<img class="video-card__poster" src="${escapeHtml(resolveImg(v.poster))}" alt="" loading="lazy" />` : ''}
          <span class="video-card__play-icon" aria-hidden="true">
            <svg viewBox="0 0 256 256"><path d="M232.4 114.49 88.32 26.35a16 16 0 0 0-16.2-.3A15.86 15.86 0 0 0 64 39.87v176.26a15.86 15.86 0 0 0 8.12 13.82A16.13 16.13 0 0 0 80 232a15.89 15.89 0 0 0 8.32-2.35l144.08-88.14a15.92 15.92 0 0 0 0-27.02Z"/></svg>
          </span>
        </button>
        ${v.titulo ? `<p class="video-card__title">${escapeHtml(v.titulo)}</p>` : ''}
      </div>
    `).join('');
    initVideoPlayers(videos.map((v) => ({ src: resolveImg(v.src), poster: v.poster ? resolveImg(v.poster) : '' })));
  } else if (videosSection) {
    videosSection.hidden = true;
  }

  // Depoimentos
  if (Array.isArray(depoimentos)) {
    document.getElementById('depoimentos-grid').innerHTML = depoimentos.map((d) => `
        <div class="depoimento" data-reveal>
          <p class="depoimento__texto">${escapeHtml(d.texto)}</p>
          <p class="depoimento__nome">${escapeHtml(d.nome)}</p>
          ${d.exemplo ? '<span class="depoimento__badge">Depoimento de exemplo — substituir por um real</span>' : ''}
        </div>
      `).join('');
  }

  // Contato
  if (contato) {
    const wa = waLink(contato.whatsapp);
    ['whatsapp-header', 'whatsapp-hero', 'whatsapp-footer', 'whatsapp-float'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.href = wa;
    });
    const instagramFloat = document.getElementById('instagram-float');
    if (instagramFloat) instagramFloat.href = contato.instagramUrl;
    document.getElementById('loc-endereco').textContent = contato.endereco;
    document.getElementById('footer-endereco').textContent = contato.endereco;
    document.getElementById('footer-telefone').textContent = contato.telefoneExibicao;
    document.getElementById('footer-telefone').href = wa;
    document.getElementById('footer-instagram').textContent = contato.instagramHandle;
    document.getElementById('footer-instagram').href = contato.instagramUrl;
    document.getElementById('footer-horario').textContent = contato.horario;
    const comoChegar = document.getElementById('como-chegar');
    if (comoChegar) {
      comoChegar.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(contato.endereco)}`;
    }
  }

  initReveal();
}

let galleryImages = [];
let lightboxIndex = 0;
let lightboxBound = false;

function initLightbox(images) {
  galleryImages = images;
  if (lightboxBound) return;
  lightboxBound = true;

  const overlay = document.getElementById('lightbox');
  const imgEl = document.getElementById('lightbox-img');
  const grid = document.getElementById('galeria-grid');
  if (!overlay || !imgEl || !grid) return;

  const show = (i) => {
    lightboxIndex = (i + galleryImages.length) % galleryImages.length;
    const item = galleryImages[lightboxIndex];
    imgEl.src = item.src;
    imgEl.alt = item.alt;
  };

  const open = (i) => {
    show(i);
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add('is-visible'));
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    overlay.classList.remove('is-visible');
    document.body.style.overflow = '';
    setTimeout(() => { overlay.hidden = true; }, 200);
  };

  grid.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-lightbox-trigger]');
    if (!trigger) return;
    open(Number(trigger.dataset.index));
  });

  overlay.addEventListener('click', (e) => {
    if (e.target.closest('[data-lightbox-close]') || e.target === overlay) close();
  });

  document.getElementById('lightbox-prev')?.addEventListener('click', () => show(lightboxIndex - 1));
  document.getElementById('lightbox-next')?.addEventListener('click', () => show(lightboxIndex + 1));

  document.addEventListener('keydown', (e) => {
    if (overlay.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(lightboxIndex - 1);
    if (e.key === 'ArrowRight') show(lightboxIndex + 1);
  });
}

let videoSources = [];
let videosBound = false;

function initVideoPlayers(sources) {
  videoSources = sources;
  if (videosBound) return;
  videosBound = true;

  const grid = document.getElementById('videos-grid');
  if (!grid) return;

  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-play-video]');
    if (!btn) return;
    const index = Number(btn.dataset.playVideo);
    const item = videoSources[index];
    if (!item) return;

    const card = btn.closest('.video-card');
    const video = document.createElement('video');
    video.src = item.src;
    if (item.poster) video.poster = item.poster;
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    video.className = 'video-card__video';
    btn.replaceWith(video);
    card?.classList.add('is-playing');
    video.play().catch(() => {});
  });
}

function initHeaderScroll() {
  const header = document.getElementById('topo');
  if (!header) return;
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

function initBalloons() {
  const field = document.getElementById('balloon-field');
  if (!field) return;
  const balloons = Array.from(field.querySelectorAll('.balloon-item'));
  if (!balloons.length) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  let ticking = false;
  const update = () => {
    const y = window.scrollY;
    balloons.forEach((el) => {
      const speed = parseFloat(el.dataset.speed) || 0.25;
      // Move na direção contrária ao conteúdo: rolar pra baixo empurra os balões pra baixo.
      el.style.transform = `translateY(${y * speed}px)`;
    });
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });

  update();
}

function initHeroEntrance() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = document.querySelectorAll('[data-reveal-hero]');
  if (prefersReduced) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  items.forEach((el, i) => {
    setTimeout(() => el.classList.add('is-visible'), 120 + i * 130);
  });
}

function initReveal() {
  const items = document.querySelectorAll('[data-reveal]:not(.is-visible)');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  items.forEach((el) => observer.observe(el));
}

function initNav() {
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('nav');
  if (!hamburger || !nav) return;

  hamburger.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
    hamburger.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });
}

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (id.length <= 1) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

async function loadFreshContent() {
  try {
    const res = await fetch('/api/content', { cache: 'no-store' });
    if (!res.ok) return;
    const fresh = await res.json();
    render(fresh);
  } catch {
    // mantém o conteúdo padrão já renderizado
  }
}

document.getElementById('ano-atual').textContent = new Date().getFullYear();
render(defaultContent);
initNav();
initSmoothScroll();
initHeaderScroll();
initHeroEntrance();
initBalloons();
loadFreshContent();
