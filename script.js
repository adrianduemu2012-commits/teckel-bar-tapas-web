// Teckel Bar & Tapas - small interactions
(() => {
  // Year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile menu
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('navLinks');
  if (toggle && nav) {
    const closeMenu = () => {
      toggle.classList.remove('active');
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menú');
    };
    const openMenu = () => {
      toggle.classList.add('active');
      nav.classList.add('open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Cerrar menú');
    };

    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.contains('open');
      if (isOpen) closeMenu(); else openMenu();
    });

    // Close when clicking a nav link
    nav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', closeMenu);
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        closeMenu();
        toggle.focus();
      }
    });

    // Reset on resize to desktop
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (window.innerWidth > 860) {
          closeMenu();
        }
      }, 100);
    });
  }

  // Menu tabs
  const tabs = Array.from(document.querySelectorAll('.tab[data-tab]'));
  const panels = Array.from(document.querySelectorAll('.menu-panel[data-panel]'));

  function activateTab(tab) {
    const target = tab.getAttribute('data-tab');
    tabs.forEach(t => {
      const isActive = t === tab;
      t.classList.toggle('active', isActive);
      t.setAttribute('aria-selected', String(isActive));
      t.setAttribute('tabindex', isActive ? '0' : '-1');
    });
    panels.forEach(p => {
      const isMatch = p.getAttribute('data-panel') === target;
      p.toggleAttribute('hidden', !isMatch);
      p.classList.toggle('active', isMatch);
    });
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (e) => {
      const idx = tabs.indexOf(tab);
      let nextIdx = null;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
      if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') nextIdx = 0;
      if (e.key === 'End') nextIdx = tabs.length - 1;
      if (nextIdx !== null) {
        e.preventDefault();
        tabs[nextIdx].focus();
        activateTab(tabs[nextIdx]);
      }
    });
  });

  // Gallery lightbox
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item[data-full]'));
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCount = document.getElementById('lightboxCount');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  let currentPhoto = -1;
  let lastFocused = null;

  function showPhoto(index) {
    if (!lightbox || !galleryItems.length) return;
    currentPhoto = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[currentPhoto];
    lightboxImg.src = item.getAttribute('data-full');
    lightboxImg.alt = item.getAttribute('data-alt') || 'Foto de Teckel Bar y Tapas';
    if (lightboxCount) lightboxCount.textContent = `${currentPhoto + 1} / ${galleryItems.length}`;
  }
  function openLightbox(index) {
    if (!lightbox) return;
    lastFocused = document.activeElement;
    showPhoto(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  }
  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  }

  galleryItems.forEach((item, index) => {
    item.addEventListener('click', () => openLightbox(index));
  });
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', () => showPhoto(currentPhoto - 1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => showPhoto(currentPhoto + 1));
  if (lightbox) {
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  }
  document.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPhoto(currentPhoto - 1);
    if (e.key === 'ArrowRight') showPhoto(currentPhoto + 1);
  });

  // ==========================================
  // Animaciones al bajar y al subir (ligeras)
  // ==========================================
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('.site-header');
  const progressBar = document.getElementById('scrollProgressBar');
  const dishCards = Array.from(document.querySelectorAll('.dish-card'));

  if (!reducedMotion) {
    document.documentElement.classList.add('js-reveal');

    const revealSelector = [
      '.hero-copy', '.hero-visual',
      '.section-head',
      '.feature-card',
      '.dish-3d-grid',
      '.gallery-grid', '.gallery-footer',
      '.menu-tabs', '.menu-panel.active .menu-item',
      '.reserve-copy', '.reserve-card',
      '.info-block', '.site-footer .footer-inner'
    ].join(',');

    const revealEls = Array.from(document.querySelectorAll(revealSelector));
    revealEls.forEach(el => {
      el.setAttribute('data-reveal', '');
      const siblings = Array.from(el.parentElement.children).filter(
        c => c.hasAttribute('data-reveal')
      );
      const idx = siblings.indexOf(el);
      if (idx > 0) {
        el.style.setProperty('--reveal-delay', `${Math.min(idx * 70, 280)}ms`);
      }
    });

    let scrollDir = 'down';
    let lastScrollY = window.scrollY;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const el = entry.target;
        if (entry.isIntersecting) {
          el.classList.toggle('from-up', scrollDir === 'up');
          el.classList.add('is-visible');
        } else {
          // Se reinicia al salir de pantalla para volver a animar al regresar
          el.classList.remove('is-visible');
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    revealEls.forEach(el => observer.observe(el));

    // Animación suave al cambiar de pestaña de la carta
    if (typeof activateTab === 'function') {
      const originalActivateTab = activateTab;
      activateTab = function (tab) {
        originalActivateTab(tab);
        const activeItems = document.querySelectorAll('.menu-panel.active .menu-item');
        activeItems.forEach((item, i) => {
          item.setAttribute('data-reveal', '');
          item.style.setProperty('--reveal-delay', `${Math.min(i * 45, 220)}ms`);
          item.classList.remove('is-visible', 'from-up');
          requestAnimationFrame(() => item.classList.add('is-visible'));
        });
      };
    }

    let ticking = false;
    const updateScroll = () => {
      ticking = false;
      const y = window.scrollY;
      const vh = window.innerHeight || 1;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);

      // Dirección del scroll
      if (Math.abs(y - lastScrollY) > 3) {
        scrollDir = y > lastScrollY ? 'down' : 'up';
        lastScrollY = y;
      }

      // Barra de progreso
      if (progressBar) {
        progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max))})`;
      }

      // Cabecera: se esconde al bajar, reaparece al subir
      if (header) {
        const menuOpen = nav && nav.classList.contains('open');
        const lightboxOpen = lightbox && !lightbox.hidden;
        if (y > 220 && scrollDir === 'down' && !menuOpen && !lightboxOpen) {
          header.classList.add('is-hidden');
        } else {
          header.classList.remove('is-hidden');
        }
        header.style.boxShadow = y > 10 ? '0 4px 20px rgba(74,63,53,0.06)' : 'none';
      }

      // Paralaje 3D sutil de los platos (solo escritorio)
      if (window.innerWidth > 700 && dishCards.length) {
        dishCards.forEach(card => {
          const rect = card.getBoundingClientRect();
          if (rect.bottom < -200 || rect.top > vh + 200) return;
          const rel = ((rect.top + rect.height / 2) - vh / 2) / vh;
          const shift = Math.max(-16, Math.min(16, rel * -26));
          card.style.setProperty('--parallax-y', `${shift.toFixed(1)}px`);
        });
      } else {
        dishCards.forEach(card => card.style.removeProperty('--parallax-y'));
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScroll);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateScroll();
  }
})();
