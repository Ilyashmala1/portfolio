/* ==========================================================================
   EFFECTS : préchargeur, curseur, canvas réseau de fond
   ========================================================================== */

const PF = (window.PF = {
  reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  finePointer: window.matchMedia('(hover: hover) and (pointer: fine)').matches,
  esc(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  },
  toast(message) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(PF._toastTimer);
    PF._toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }
});

/* ---------- Préchargeur terminal ---------- */
(() => {
  const pre = document.getElementById('preloader');
  if (!pre) return;

  const linesEl = document.getElementById('preLines');
  const bar = document.getElementById('preBar');
  const pct = document.getElementById('prePct');
  const status = document.getElementById('preStatus');

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearInterval(progressTimer);
    clearTimeout(failsafe);
    if (bar) bar.style.width = '100%';
    if (pct) pct.textContent = '100%';
    pre.classList.add('done');
    setTimeout(() => pre.remove(), 750);
  };

  if (PF.reduced) { finish(); return; }

  const lines = [
    ['<span class="tag">[ boot ]</span> initialisation du terminal sécurisé…', 'Initialisation'],
    ['<span class="ok">[  ok  ]</span> profil chargé <span class="dim">→</span> ilyas_hmala', 'Chargement du profil'],
    ['<span class="ok">[  ok  ]</span> compétences <span class="dim">→</span> pentest · soc · réseaux', 'Montage des compétences'],
    ['<span class="ok">[  ok  ]</span> certifications <span class="dim">→</span> 10+ vérifiées', 'Vérification des certificats'],
    ['<span class="ok">[  ok  ]</span> accès autorisé — bienvenue', 'Lancement du portfolio']
  ];

  let i = 0;
  const nextLine = () => {
    if (i >= lines.length) {
      setTimeout(finish, 420);
      return;
    }
    const row = document.createElement('div');
    row.className = 'pl';
    row.innerHTML = lines[i][0];
    if (linesEl) linesEl.appendChild(row);
    if (status) status.textContent = lines[i][1];
    i++;
    setTimeout(nextLine, 240);
  };
  setTimeout(nextLine, 140);

  let p = 0;
  const progressTimer = setInterval(() => {
    p = Math.min(96, p + 5 + Math.random() * 9);
    if (bar) bar.style.width = p + '%';
    if (pct) pct.textContent = Math.round(p) + '%';
  }, 110);

  const failsafe = setTimeout(finish, 6000);
})();

/* ---------- Curseur personnalisé ---------- */
(() => {
  if (!PF.finePointer || PF.reduced) return;
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring) return;

  let mx = innerWidth / 2, my = innerHeight / 2;
  let rx = mx, ry = my;
  let shown = false;

  document.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    if (!shown) {
      shown = true;
      rx = mx; ry = my;
      document.body.classList.add('cursor-on');
    }
    dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    shown = false;
    document.body.classList.remove('cursor-on');
  });

  const loop = () => {
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    ring.style.transform = 'translate3d(' + rx.toFixed(2) + 'px,' + ry.toFixed(2) + 'px,0)';
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  const hoverSel = 'a, button, input, textarea, .stat, .interest, .social-btn';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest && e.target.closest(hoverSel)) ring.classList.add('is-hover');
  });
  document.addEventListener('mouseout', (e) => {
    const from = e.target.closest && e.target.closest(hoverSel);
    const to = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(hoverSel);
    if (from && !to) ring.classList.remove('is-hover');
  });
})();

/* ---------- Canvas : réseau de particules ---------- */
(() => {
  const canvas = document.getElementById('bgCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0, h = 0, raf = null;
  let nodes = [];
  const mouse = { x: -9999, y: -9999 };
  const LINK = 140;

  const count = () => Math.min(115, Math.max(38, Math.round(innerWidth / 16)));

  function build() {
    const n = count();
    nodes = [];
    for (let i = 0; i < n; i++) {
      const roll = Math.random();
      const color = roll < 0.22 ? '139,92,246' : (roll < 0.42 ? '52,211,153' : '34,211,238');
      nodes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.34,
        r: Math.random() * 1.5 + 0.6,
        c: color
      });
    }
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = innerWidth;
    h = innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
    draw(true);
  }

  function draw(isStatic) {
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < LINK * LINK) {
          const alpha = (1 - Math.sqrt(d2) / LINK) * 0.32;
          ctx.strokeStyle = 'rgba(125,211,252,' + alpha.toFixed(3) + ')';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      const mdx = a.x - mouse.x, mdy = a.y - mouse.y;
      const md2 = mdx * mdx + mdy * mdy;
      if (md2 < 200 * 200 && md2 > 40) {
        const alpha = (1 - Math.sqrt(md2) / 200) * 0.5;
        ctx.strokeStyle = 'rgba(34,211,238,' + alpha.toFixed(3) + ')';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.fillStyle = 'rgba(' + a.c + ',.85)';
      ctx.shadowColor = 'rgba(' + a.c + ',.9)';
      ctx.shadowBlur = 7;
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      if (!isStatic) {
        if (md2 < 130 * 130 && md2 > 1) {
          const dist = Math.sqrt(md2);
          const push = ((130 - dist) / 130) * 0.5;
          a.x += (mdx / dist) * push;
          a.y += (mdy / dist) * push;
        }
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < -24) a.x = w + 24;
        if (a.x > w + 24) a.x = -24;
        if (a.y < -24) a.y = h + 24;
        if (a.y > h + 24) a.y = -24;
      }
    }
  }

  function loop() {
    draw(false);
    raf = requestAnimationFrame(loop);
  }

  resize();
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 180);
  });
  window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  document.addEventListener('mouseleave', () => { mouse.x = -9999; mouse.y = -9999; });

  if (PF.reduced) {
    draw(true);
  } else {
    loop();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (raf) { cancelAnimationFrame(raf); raf = null; }
      } else if (!raf) {
        loop();
      }
    });
  }
})();
