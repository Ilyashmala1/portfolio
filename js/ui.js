/* ==========================================================================
   UI : machine à écrire, mini-terminal, révélations, compteurs, scramble,
        tilt 3D, boutons magnétiques
   ========================================================================== */

/* ---------- Machine à écrire (rôles) ---------- */
(() => {
  const el = document.getElementById('typewriter');
  if (!el) return;

  const roles = [
    'Cybersécurité & sécurité réseau',
    'Pentest web & réseau',
    'Analyste SOC & threat hunting',
    'Étudiant en génie informatique — 5e année',
    'Toujours en train d’apprendre, de tester, de sécuriser.'
  ];

  if (PF.reduced) { el.textContent = roles[0]; return; }

  let ri = 0, ci = 0, deleting = false;
  let timer = null;

  const step = () => {
    const word = roles[ri];
    if (!deleting) {
      ci++;
      el.textContent = word.slice(0, ci);
      if (ci === word.length) {
        deleting = true;
        timer = setTimeout(step, 2100);
        return;
      }
      timer = setTimeout(step, 42 + Math.random() * 55);
    } else {
      ci--;
      el.textContent = word.slice(0, ci);
      if (ci === 0) {
        deleting = false;
        ri = (ri + 1) % roles.length;
        timer = setTimeout(step, 320);
        return;
      }
      timer = setTimeout(step, 22);
    }
  };
  timer = setTimeout(step, 700);
})();

/* ---------- Mini terminal du hero ---------- */
(() => {
  const el = document.getElementById('miniTerm');
  if (!el) return;

  const seq = [
    'whoami',
    'ilyas_hmala · cybersec student',
    'cat focus.txt',
    'pentest · soc · réseaux',
    './status --now',
    '● stage / alternance'
  ];

  const render = (cmdTyped, outText, withOut) => {
    let html = '<span class="t-prompt">$</span> <span class="t-cmd">' + PF.esc(cmdTyped) + '</span>';
    if (withOut) {
      const ok = outText.indexOf('●') === 0;
      html += '\n<span class="' + (ok ? 't-ok' : 't-out') + '">' + PF.esc(outText) + '</span>';
    }
    el.innerHTML = html;
  };

  if (PF.reduced) {
    render('whoami', seq[1], true);
    return;
  }

  let idx = 0;
  let pos = 0;
  let phase = 'cmd'; // cmd → pause → out → hold

  render('', '', false);

  const tick = () => {
    const cmd = seq[idx];
    const out = seq[idx + 1];

    if (phase === 'cmd') {
      pos++;
      render(cmd.slice(0, pos), '', false);
      if (pos >= cmd.length) {
        phase = 'pause';
        setTimeout(tick, 280);
        return;
      }
      setTimeout(tick, 52 + Math.random() * 60);
      return;
    }

    if (phase === 'pause') {
      phase = 'out';
      pos = 0;
      setTimeout(tick, 60);
      return;
    }

    if (phase === 'out') {
      pos = Math.min(out.length, pos + 2);
      render(cmd, out.slice(0, pos), true);
      if (pos >= out.length) {
        phase = 'hold';
        setTimeout(tick, 1700);
        return;
      }
      setTimeout(tick, 26);
      return;
    }

    // hold → next pair
    phase = 'cmd';
    pos = 0;
    idx += 2;
    if (idx >= seq.length) idx = 0;
    render('', '', false);
    setTimeout(tick, 260);
  };

  setTimeout(tick, 900);
})();

/* ---------- Révélation au scroll ---------- */
(() => {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (PF.reduced || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('in'));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  items.forEach((el) => io.observe(el));
})();

/* ---------- Compteurs animés ---------- */
(() => {
  const nums = document.querySelectorAll('.stat-num[data-count]');
  if (!nums.length) return;

  const animate = (el) => {
    const target = parseInt(el.dataset.count, 10) || 0;
    const suffix = el.dataset.suffix || '';
    if (PF.reduced) { el.textContent = target + suffix; return; }
    const dur = 1400;
    const start = performance.now();
    const frame = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (t < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };

  if (!('IntersectionObserver' in window)) {
    nums.forEach(animate);
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animate(entry.target);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  nums.forEach((el) => io.observe(el));
})();

/* ---------- Effet scramble sur les titres ---------- */
(() => {
  const els = document.querySelectorAll('[data-scramble]');
  if (!els.length || PF.reduced) return;

  const glyphs = '!<>-_\\/[]{}—=+*^?#________';

  const scramble = (el) => {
    const finalText = el.dataset.scramble || el.textContent;
    const length = finalText.length;
    const duration = Math.min(900, 380 + length * 28);
    const start = performance.now();
    const previous = el.textContent;
    const reduce = PF.reduced;

    if (reduce) { el.textContent = finalText; return; }

    let rafId = null;

    const frame = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const revealed = Math.floor(t * length);
      let out = '';
      for (let i = 0; i < length; i++) {
        if (i < revealed) {
          out += finalText[i];
        } else if (finalText[i] === ' ') {
          out += ' ';
        } else {
          out += glyphs[Math.floor(Math.random() * glyphs.length)];
        }
      }
      el.textContent = out;
      if (t < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        el.textContent = finalText;
      }
    };
    rafId = requestAnimationFrame(frame);
    el._scrambleRaf = () => { if (rafId) cancelAnimationFrame(rafId); el.textContent = finalText; };
    el.dataset.scramble = finalText;
    void previous;
  };

  if (!('IntersectionObserver' in window)) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        scramble(entry.target);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.25 });

  els.forEach((el) => {
    el.dataset.scramble = el.textContent.trim();
    io.observe(el);
  });
})();

/* ---------- Tilt 3D (cartes compétences + certifications) ---------- */
(() => {
  if (!PF.finePointer || PF.reduced) return;
  const cards = document.querySelectorAll('.tilt');
  if (!cards.length) return;

  const MAX = 5.5;

  cards.forEach((card) => {
    let raf = null;
    let tx = 0, ty = 0, hovering = false;

    const apply = () => {
      raf = null;
      if (!hovering) {
        card.style.transform = '';
        return;
      }
      card.style.transform =
        'perspective(950px) rotateX(' + (-ty * MAX).toFixed(2) + 'deg) rotateY(' +
        (tx * MAX).toFixed(2) + 'deg) translateY(-4px)';
    };

    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      if (!r.width || !r.height) return;
      hovering = true;
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      if (!raf) raf = requestAnimationFrame(apply);
    });

    card.addEventListener('mouseleave', () => {
      hovering = false;
      if (!raf) raf = requestAnimationFrame(apply);
    });
  });
})();

/* ---------- Boutons magnétiques ---------- */
(() => {
  if (!PF.finePointer || PF.reduced) return;
  const els = document.querySelectorAll('.magnetic');
  if (!els.length) return;

  els.forEach((el) => {
    const STRENGTH = 0.22;
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * STRENGTH;
      const y = (e.clientY - (r.top + r.height / 2)) * STRENGTH;
      el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  });
})();
