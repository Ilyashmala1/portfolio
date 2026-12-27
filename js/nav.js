/* ==========================================================================
   NAVIGATION : navbar, menu mobile, scrollspy, progression, timeline, to-top
   ========================================================================== */

(() => {
  const nav = document.getElementById('nav');
  const links = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
  const toggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const bar = document.getElementById('scrollBar');
  const toTop = document.getElementById('toTop');
  const timelines = Array.from(document.querySelectorAll('[data-timeline]'));
  const yearEl = document.getElementById('year');

  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Menu mobile ---------- */
  const closeMenu = () => {
    if (!navLinks || !toggle) return;
    navLinks.classList.remove('open');
    toggle.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Ouvrir le menu');
  };

  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      toggle.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu');
    });

    navLinks.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (e) => {
      if (!navLinks.classList.contains('open')) return;
      if (!navLinks.contains(e.target) && !toggle.contains(e.target)) closeMenu();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });

    window.addEventListener('resize', () => {
      if (innerWidth > 860) closeMenu();
    });
  }

  /* ---------- Scrollspy ---------- */
  const sections = links
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  const setActive = () => {
    const anchor = innerHeight * 0.38;
    let current = null;
    sections.forEach((sec) => {
      const r = sec.getBoundingClientRect();
      if (r.top <= anchor && r.bottom > anchor) current = sec.id;
    });
    links.forEach((a) => {
      const on = current && a.getAttribute('href') === '#' + current;
      a.classList.toggle('active', !!on);
      if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  };

  /* ---------- Timeline : remplissage de la ligne ---------- */
  const updateTimelines = () => {
    const anchor = innerHeight * 0.58;
    timelines.forEach((tl) => {
      const fill = tl.querySelector('.timeline-fill');
      if (!fill) return;
      const r = tl.getBoundingClientRect();
      if (!r.height) return;
      const p = Math.max(0, Math.min(1, (anchor - r.top) / r.height));
      fill.style.height = (p * 100).toFixed(1) + '%';
    });
  };

  /* ---------- Scroll global (throttlé via rAF) ---------- */
  let ticking = false;
  const update = () => {
    ticking = false;
    const y = window.scrollY || document.documentElement.scrollTop;

    if (nav) nav.classList.toggle('scrolled', y > 24);

    const doc = document.documentElement;
    const max = doc.scrollHeight - innerHeight;
    if (bar) bar.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0).toFixed(2) + '%';

    if (toTop) toTop.classList.toggle('show', y > 620);

    setActive();
    updateTimelines();
  };

  const requestUpdate = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  window.addEventListener('load', requestUpdate);
  update();

  /* ---------- Retour en haut ---------- */
  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: PF.reduced ? 'auto' : 'smooth' });
    });
  }
})();
