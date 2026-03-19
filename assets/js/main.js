/**
 * ═══════════════════════════════════════════════════════════════════
 *  CO3ER DEVELOPMENT  ·  main.js  ·  v4.0
 *  Modules:
 *    Nav       — mobile menu, dropdowns, sticky, active links
 *    Bar       — announce bar dismiss
 *    Reveal    — IntersectionObserver scroll animations
 *    Form      — contact form validation + submission
 *    Tilt      — subtle card perspective tilt on mouse
 *    A11y      — skip link, focus trap for mobile menu
 *    Perf      — link prefetch on hover
 * ═══════════════════════════════════════════════════════════════════
 */

(function () {
  'use strict';

  /* ─────────────────────────────────────────────────
     HELPERS
  ───────────────────────────────────────────────── */
  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];
  const on = (el, ev, fn, opts) => el?.addEventListener(ev, fn, opts);
  const off = (el, ev, fn) => el?.removeEventListener(ev, fn);

  function raf(fn) { requestAnimationFrame(fn); }

  /* ─────────────────────────────────────────────────
     ANNOUNCE BAR
  ───────────────────────────────────────────────── */
  const Bar = (() => {
    function init() {
      const bar   = $('#announce-bar');
      const close = $('#barClose');
      if (!bar || !close) return;

      if (sessionStorage.getItem('bar-dismissed')) {
        bar.classList.add('gone');
        return;
      }

      on(close, 'click', () => {
        bar.classList.add('gone');
        sessionStorage.setItem('bar-dismissed', '1');
      });
    }
    return { init };
  })();

  /* ─────────────────────────────────────────────────
     NAVIGATION
  ───────────────────────────────────────────────── */
  const Nav = (() => {
    let menuOpen = false;

    /* ── Smooth anchor scroll ── */
    function scrollTo(hash) {
      const target = $(hash);
      if (!target) return;
      const navbar = $('#navbar');
      const offset = navbar ? navbar.offsetHeight + 8 : 68;
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - offset,
        behavior: 'smooth',
      });
    }

    function setupAnchors() {
      $$('a[href^="#"]').forEach(a => {
        on(a, 'click', e => {
          const href = a.getAttribute('href');
          if (!href || href === '#') return;
          e.preventDefault();
          scrollTo(href);
          if (menuOpen) closeMenu();
        });
      });
    }

    /* ── Mobile menu ── */
    function openMenu() {
      menuOpen = true;
      const menu = $('#mobMenu');
      const ham  = $('#navHam');
      menu?.classList.add('open');
      ham?.classList.add('open');
      ham?.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      const firstLink = $('a.mob-link, button', menu);
      firstLink?.focus();
    }

    function closeMenu() {
      menuOpen = false;
      const menu = $('#mobMenu');
      const ham  = $('#navHam');
      menu?.classList.remove('open');
      ham?.classList.remove('open');
      ham?.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }

    /* ── Active link on scroll ── */
    let activeRaf = false;
    function updateActive() {
      if (activeRaf) return;
      activeRaf = true;
      raf(() => {
        const sy = window.scrollY;
        const nh = $('#navbar')?.offsetHeight || 60;
        let id = '';
        $$('section[id]').forEach(s => {
          if (sy + nh + 20 >= s.offsetTop) id = s.id;
        });
        $$('.nav-btn[data-href]').forEach(b => {
          b.classList.toggle('nav-btn--active', b.dataset.href === `#${id}`);
        });
        activeRaf = false;
      });
    }

    /* ── Dropdown keyboard accessibility ── */
    function setupDropdowns() {
      $$('.nav-item').forEach(item => {
        const trigger  = $('button.nav-btn', item);
        const dropdown = $('.nav-drop', item);
        if (!trigger || !dropdown) return;

        on(trigger, 'keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const showing = dropdown.style.opacity === '1';
            if (!showing) {
              Object.assign(dropdown.style, { opacity: '1', visibility: 'visible', transform: 'translateX(-50%) translateY(0)', pointerEvents: 'auto' });
              trigger.setAttribute('aria-expanded', 'true');
              $('a', dropdown)?.focus();
            }
          }
          if (e.key === 'Escape') {
            Object.assign(dropdown.style, { opacity: '', visibility: '', transform: '', pointerEvents: '' });
            trigger.setAttribute('aria-expanded', 'false');
            trigger.focus();
          }
        });

        // Close on outside click
        on(document, 'click', e => {
          if (!item.contains(e.target)) {
            Object.assign(dropdown.style, { opacity: '', visibility: '', transform: '', pointerEvents: '' });
          }
        });
      });
    }

    /* ── Outside click closes mobile menu ── */
    function setupOutsideClick() {
      on(document, 'click', e => {
        const menu = $('#mobMenu');
        const ham  = $('#navHam');
        if (menuOpen && !menu?.contains(e.target) && !ham?.contains(e.target)) {
          closeMenu();
        }
      });
    }

    function init() {
      on($('#navHam'),   'click',   () => menuOpen ? closeMenu() : openMenu());
      on(document,       'keydown', e  => { if (e.key === 'Escape' && menuOpen) closeMenu(); });
      on(window,         'scroll',  updateActive, { passive: true });

      // Assign data-href to nav buttons for active tracking
      $$('.nav-btn').forEach(b => {
        const href = b.getAttribute('href') || b.dataset.href || '';
        if (href.startsWith('#')) b.dataset.href = href;
      });

      setupAnchors();
      setupDropdowns();
      setupOutsideClick();
      updateActive();

      // Close mobile menu when its links are clicked
      $$('.mob-link, .mob-actions a').forEach(a => on(a, 'click', closeMenu));
    }

    return { init };
  })();

  /* ─────────────────────────────────────────────────
     SCROLL REVEAL
  ───────────────────────────────────────────────── */
  const Reveal = (() => {
    function init() {
      const els = $$('.reveal');
      if (!els.length) return;

      if (!('IntersectionObserver' in window)) {
        els.forEach(el => el.classList.add('in'));
        return;
      }

      const io = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (!e.isIntersecting) return;
          e.target.classList.add('in');
          io.unobserve(e.target);
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -48px 0px' });

      els.forEach(el => io.observe(el));
    }
    return { init };
  })();

  /* ─────────────────────────────────────────────────
     FORM VALIDATION & SUBMISSION
  ───────────────────────────────────────────────── */
  const Form = (() => {
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function showError(input, msg) {
      clearError(input);
      input.style.borderColor = '#ef4444';
      const err = document.createElement('div');
      err.className  = 'form-error';
      err.id         = `${input.id}-err`;
      err.textContent = msg;
      input.parentNode.appendChild(err);
      input.setAttribute('aria-describedby', err.id);
      input.setAttribute('aria-invalid', 'true');
    }

    function clearError(input) {
      input.style.borderColor = '';
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
      $(`#${input.id}-err`)?.remove();
    }

    function validate(form) {
      const name = $('#cf-name', form);
      const email = $('#cf-email', form);
      const msg = $('#cf-message', form);
      let ok = true;

      clearError(name); clearError(email); clearError(msg);

      if (!name.value.trim()) {
        showError(name, 'Please enter your name.');
        if (ok) { name.focus(); ok = false; }
      }
      if (!email.value.trim()) {
        showError(email, 'Please enter your email address.');
        if (ok) { email.focus(); ok = false; }
      } else if (!EMAIL_RE.test(email.value.trim())) {
        showError(email, 'Please enter a valid email address.');
        if (ok) { email.focus(); ok = false; }
      }
      if (!msg.value.trim() || msg.value.trim().length < 10) {
        showError(msg, 'Please describe your project (at least 10 characters).');
        if (ok) { msg.focus(); ok = false; }
      }

      return ok;
    }

    function setState(btn, state) {
      const map = {
        idle:    { text: 'Send message',       bg: '', border: '', disabled: false },
        loading: { text: 'Sending…',           bg: '', border: '', disabled: true  },
        success: { text: '✓ Message sent!',    bg: '#22c55e', border: '#22c55e', disabled: true  },
        error:   { text: '✕ Failed — retry',   bg: '#ef4444', border: '#ef4444', disabled: false },
      };
      const s = map[state];
      if (!s) return;
      btn.innerHTML  = s.text;
      btn.style.background   = s.bg;
      btn.style.borderColor  = s.border;
      btn.disabled   = s.disabled;
    }

    function init() {
      const form = $('#contactForm');
      const btn  = $('#formBtn');
      if (!form || !btn) return;

      // Live validation on blur
      $$('.form-control[required]', form).forEach(input => {
        on(input, 'input', () => clearError(input));
      });

      on(form, 'submit', async e => {
        e.preventDefault();
        if (!validate(form)) return;

        setState(btn, 'loading');

        const payload = {
          name:    $('#cf-name',    form)?.value.trim(),
          email:   $('#cf-email',   form)?.value.trim(),
          service: $('#cf-service', form)?.value,
          budget:  $('#cf-budget',  form)?.value,
          message: $('#cf-message', form)?.value.trim(),
        };

        try {
          const res = await fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });

          if (res.ok) {
            setState(btn, 'success');
            form.reset();
            setTimeout(() => setState(btn, 'idle'), 4000);
          } else {
            const data = await res.json().catch(() => ({}));
            console.error('[form] error', res.status, data);
            setState(btn, 'error');
            setTimeout(() => setState(btn, 'idle'), 4000);
          }
        } catch (err) {
          console.error('[form] network error', err);
          setState(btn, 'error');
          setTimeout(() => setState(btn, 'idle'), 4000);
        }
      });
    }

    return { init };
  })();

  /* ─────────────────────────────────────────────────
     CARD TILT
  ───────────────────────────────────────────────── */
  const Tilt = (() => {
    const SELECTORS = '.proj-card, .team-card, .testi-card, .svc-card';
    const MAX_TILT  = 2.5; // degrees

    function applyTilt(card, e) {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width  - 0.5;
      const y = (e.clientY - r.top)  / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${y * -MAX_TILT}deg) rotateY(${x * MAX_TILT}deg) translateY(-3px)`;
    }

    function removeTilt(card) {
      card.style.transition = 'transform 0.4s cubic-bezier(0.4,0,0.2,1)';
      card.style.transform  = '';
      setTimeout(() => { card.style.transition = ''; }, 400);
    }

    function init() {
      // Skip on touch/pointer devices with no hover
      if (window.matchMedia('(hover: none)').matches) return;

      $$(SELECTORS).forEach(card => {
        on(card, 'mouseenter', () => {
          card.style.transition = 'transform 0.12s linear';
        });
        on(card, 'mousemove', e => applyTilt(card, e));
        on(card, 'mouseleave', () => removeTilt(card));
      });
    }

    return { init };
  })();

  /* ─────────────────────────────────────────────────
     ACCESSIBILITY
  ───────────────────────────────────────────────── */
  const A11y = (() => {
    function injectSkipLink() {
      const skip = document.createElement('a');
      skip.href        = '#hero';
      skip.textContent = 'Skip to main content';
      skip.style.cssText = [
        'position:fixed', 'top:-60px', 'left:16px', 'z-index:9999',
        'padding:9px 18px', 'background:var(--accent)', 'color:#0a0a0a',
        'border-radius:0 0 8px 8px', 'font-size:13px', 'font-weight:700',
        'transition:top 0.2s', 'text-decoration:none',
      ].join(';');
      on(skip, 'focus',  () => { skip.style.top = '0'; });
      on(skip, 'blur',   () => { skip.style.top = '-60px'; });
      document.body.prepend(skip);
    }

    function trapFocus(el) {
      const focusable = $$([
        'a[href]', 'button:not([disabled])', 'input', 'select', 'textarea',
        '[tabindex]:not([tabindex="-1"])',
      ].join(','), el);
      if (!focusable.length) return;
      const first = focusable[0];
      const last  = focusable[focusable.length - 1];
      on(el, 'keydown', e => {
        if (e.key !== 'Tab') return;
        if (e.shiftKey) {
          if (document.activeElement === first) { e.preventDefault(); last.focus(); }
        } else {
          if (document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      });
    }

    function init() {
      injectSkipLink();
      const mobMenu = $('#mobMenu');
      if (mobMenu) trapFocus(mobMenu);
    }

    return { init };
  })();

  /* ─────────────────────────────────────────────────
     PERFORMANCE — Prefetch project URLs on hover
  ───────────────────────────────────────────────── */
  const Perf = (() => {
    const prefetched = new Set();

    function prefetch(url) {
      if (prefetched.has(url)) return;
      prefetched.add(url);
      const link = document.createElement('link');
      link.rel  = 'prefetch';
      link.href = url;
      document.head.appendChild(link);
    }

    function init() {
      const urls = [
        'https://ukfahdii.vercel.app/',
        'https://saad-ahmad-music.vercel.app/',
        'https://dropmail1.vercel.app/',
        'https://talhaavaan.vercel.app/',
      ];
      $$('.proj-card, [href*="vercel.app"]').forEach(el => {
        on(el, 'mouseenter', () => urls.forEach(prefetch), { once: true });
      });
    }

    return { init };
  })();

  /* ─────────────────────────────────────────────────
     COUNTER ANIMATION — for metric numbers
  ───────────────────────────────────────────────── */
  const Counter = (() => {
    function animateCount(el, target, duration = 1000) {
      const start = performance.now();
      const suffix = el.dataset.suffix || '';
      const isLt   = el.textContent.includes('<');

      if (isLt) return; // Skip non-numeric like "<24h"

      function step(now) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = Math.round(eased * target);
        el.textContent = val + (suffix || (target === 100 ? '%' : '+'));
        if (p < 1) raf(() => step(performance.now()));
      }
      raf(() => step(performance.now()));
    }

    function init() {
      if (!('IntersectionObserver' in window)) return;
      const io = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (!e.isIntersecting) return;
          const el  = e.target;
          const raw = el.textContent.trim().replace(/[^0-9]/g, '');
          const num = parseInt(raw, 10);
          if (!isNaN(num) && num > 0) animateCount(el, num);
          io.unobserve(el);
        });
      }, { threshold: 0.5 });

      $$('.acard-num').forEach(el => {
        if (!el.textContent.includes('<')) io.observe(el);
      });
    }

    return { init };
  })();

  /* ─────────────────────────────────────────────────
     BOOT
  ───────────────────────────────────────────────── */
  function boot() {
    Bar.init();
    Nav.init();
    Reveal.init();
    Form.init();
    Tilt.init();
    A11y.init();
    Perf.init();
    Counter.init();

    // Initial scroll event
    window.dispatchEvent(new Event('scroll'));

    if (location.protocol !== 'file:') {
      fetch('/api/projects').catch(() => {});
    }

    console.debug('[co3er] v4.0 — Areez · Fahad · Huzaifa · Talha');
  }

  if (document.readyState === 'loading') {
    on(document, 'DOMContentLoaded', boot);
  } else {
    boot();
  }

})();