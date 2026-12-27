/* ==========================================================================
   INTERACTIONS : copie presse-papiers, formulaire mailto, modale certificat
   ========================================================================== */

/* ---------- Copier (email / téléphone) ---------- */
(() => {
  const buttons = document.querySelectorAll('.copy-btn[data-copy]');
  if (!buttons.length) return;

  const fallbackCopy = (text) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy || '';
      if (!text) return;

      let ok = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          ok = true;
        }
      } catch (_) { ok = false; }
      if (!ok) ok = fallbackCopy(text);

      if (ok) {
        btn.classList.add('copied');
        const label = text.indexOf('@') !== -1 ? 'Adresse e-mail copiée' : 'Numéro copié';
        PF.toast(label + ' 📋');
        clearTimeout(btn._copyTimer);
        btn._copyTimer = setTimeout(() => btn.classList.remove('copied'), 1800);
      } else {
        PF.toast('Copie impossible — sélectionnez le texte manuellement');
      }
    });
  });
})();

/* ---------- Formulaire de contact → mailto pré-rempli ---------- */
(() => {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const TO = 'hmala.ilyass1@gmail.com';
  const fields = {
    name: document.getElementById('fName'),
    email: document.getElementById('fEmail'),
    subject: document.getElementById('fSubject'),
    message: document.getElementById('fMessage')
  };

  const setInvalid = (input, invalid) => {
    if (!input) return;
    const field = input.closest('.field');
    if (field) field.classList.toggle('invalid', invalid);
    input.setAttribute('aria-invalid', invalid ? 'true' : 'false');
  };

  const validate = () => {
    let firstInvalid = null;
    const check = (input, isValid) => {
      const ok = isValid();
      setInvalid(input, !ok);
      if (!ok && !firstInvalid) firstInvalid = input;
      return ok;
    };

    const v = {
      name: check(fields.name, () => (fields.name.value || '').trim().length >= 2),
      email: check(fields.email, () => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((fields.email.value || '').trim())),
      subject: check(fields.subject, () => (fields.subject.value || '').trim().length >= 2),
      message: check(fields.message, () => (fields.message.value || '').trim().length >= 10)
    };

    return { valid: v.name && v.email && v.subject && v.message, firstInvalid };
  };

  Object.values(fields).forEach((input) => {
    if (!input) return;
    input.addEventListener('input', () => setInvalid(input, false));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { valid, firstInvalid } = validate();
    if (!valid) {
      PF.toast('Veuillez vérifier les champs en rouge.');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const name = fields.name.value.trim();
    const email = fields.email.value.trim();
    const subject = fields.subject.value.trim();
    const message = fields.message.value.trim();

    const body =
      'Bonjour Ilyas,\n\n' +
      message + '\n\n' +
      '—\n' +
      name + '\n' +
      'Email : ' + email + '\n';

    const href = 'mailto:' + TO +
      '?subject=' + encodeURIComponent('[Portfolio] ' + subject) +
      '&body=' + encodeURIComponent(body);

    window.location.href = href;
    PF.toast('Ouverture de votre client e-mail… ✉️');
  });
})();

/* ---------- Modale certificat ---------- */
(() => {
  const modal = document.getElementById('certModal');
  if (!modal) return;

  const img = document.getElementById('modalImg');
  const titleEl = document.getElementById('modalTitle');
  const issuerEl = document.getElementById('modalIssuer');
  const pdfLink = document.getElementById('modalPdf');

  let lastFocused = null;

  const open = (trigger) => {
    const data = trigger.dataset || {};
    let imgSrc = data.img || '';
    let pdfHref = data.pdf || '';
    let title = data.title || '';
    let issuer = data.issuer || '';

    // Clic sur la vignette : récupérer les infos depuis le bouton voisin / la carte
    const card = trigger.closest('.cert-card');
    if (card) {
      const btn = card.querySelector('button[data-cert-open]');
      if (btn && btn !== trigger) {
        imgSrc = imgSrc || btn.dataset.img || '';
        pdfHref = pdfHref || btn.dataset.pdf || '';
        title = title || btn.dataset.title || '';
        issuer = issuer || btn.dataset.issuer || '';
      }
      if (!imgSrc) {
        const thumbImg = card.querySelector('.cert-thumb img');
        if (thumbImg) imgSrc = thumbImg.getAttribute('src') || '';
      }
      if (!title) {
        const h3 = card.querySelector('.cert-body h3');
        if (h3) title = h3.textContent.trim();
      }
      if (!issuer) {
        const iss = card.querySelector('.cert-issuer');
        const yr = card.querySelector('.cert-year');
        if (iss) issuer = iss.textContent.trim() + (yr ? ' · ' + yr.textContent.trim() : '');
      }
    }

    if (!imgSrc) return;

    lastFocused = trigger;
    img.src = imgSrc;
    img.alt = 'Aperçu du certificat — ' + (title || 'certificat');
    titleEl.textContent = title;
    issuerEl.textContent = issuer;

    if (pdfHref) {
      pdfLink.href = pdfHref;
      pdfLink.style.display = '';
    } else {
      pdfLink.removeAttribute('href');
      pdfLink.style.display = 'none';
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    const closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) setTimeout(() => closeBtn.focus(), 60);
  };

  const close = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  };

  document.addEventListener('click', (e) => {
    const opener = e.target.closest && e.target.closest('[data-cert-open]');
    if (opener) {
      open(opener);
      return;
    }
    if (e.target.closest && e.target.closest('[data-modal-close]')) {
      close();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const focusables = modal.querySelectorAll('button, a[href]');
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
})();
