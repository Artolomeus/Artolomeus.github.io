/* =========================================================================
   Andres Rocha Tapia — portfolio interactions
   Progressive enhancement: content is fully usable without JS.
   ========================================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------- nav */
  var nav = document.querySelector('[data-nav]');
  var toggle = document.querySelector('[data-nav-toggle]');
  var links = document.querySelector('[data-nav-links]');

  function onScroll() {
    if (!nav) return;
    nav.classList.toggle('is-solid', window.scrollY > 40);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if (toggle && links) {
    function setMenu(open) {
      links.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    }
    function closeMenu(returnFocus) {
      if (!links.classList.contains('is-open')) return;
      setMenu(false);
      if (returnFocus) toggle.focus();
    }
    toggle.addEventListener('click', function () {
      setMenu(!links.classList.contains('is-open'));
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') closeMenu(false);
    });
    // Esc closes the menu and returns focus to the toggle
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.key === 'Esc') closeMenu(true);
    });
    // a tap/click outside the open menu dismisses it
    document.addEventListener('click', function (e) {
      if (!links.classList.contains('is-open')) return;
      if (links.contains(e.target) || toggle.contains(e.target)) return;
      closeMenu(false);
    });
  }

  /* ------------------------------------------------ active section link */
  var navAnchors = Array.prototype.slice.call(
    document.querySelectorAll('[data-nav-links] a[href^="#"]')
  );
  var sections = navAnchors
    .map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var id = en.target.id;
          navAnchors.forEach(function (a) {
            a.classList.toggle('is-active', a.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* --------------------------------------------------------- reveals */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  function revealEl(el) {
    el.classList.add('is-in');
    // Drop the compositor hint once the entrance has played, so we don't
    // leave dozens of elements permanently promoted to their own layer.
    el.addEventListener('transitionend', function te() {
      el.style.willChange = 'auto';
      el.removeEventListener('transitionend', te);
    });
  }
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(revealEl);
  } else {
    var revObs = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var el = en.target;
          var group = el.parentElement ? el.parentElement.querySelectorAll(':scope > .reveal[data-stagger]') : [];
          if (el.hasAttribute('data-stagger') && group.length) {
            Array.prototype.forEach.call(group, function (g, i) {
              g.style.setProperty('--reveal-delay', (i * 80) + 'ms');
            });
          }
          revealEl(el);
          obs.unobserve(el);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    var vh = window.innerHeight || document.documentElement.clientHeight;
    var pending = [];
    reveals.forEach(function (el) {
      // anything already in the first screen shows immediately — never gated behind scroll
      if (el.getBoundingClientRect().top < vh * 0.92) revealEl(el);
      else { pending.push(el); revObs.observe(el); }
    });
    // safety net: never leave content hidden if an observer never fires
    // (fast programmatic jumps, background tabs, headless renderers)
    setTimeout(function () {
      pending.forEach(function (el) {
        if (!el.classList.contains('is-in')) { revObs.unobserve(el); revealEl(el); }
      });
    }, 4000);
  }

  /* --------------------------------- instant reveal on in-page nav */
  // Jumping to a below-fold section via a nav anchor should land on
  // visible content, not a section mid-fade. Reveal the target at once,
  // with the transition suppressed so proof is instant, never blank.
  function revealInstant(el) {
    if (el.classList.contains('is-in')) return;
    var prev = el.style.transition;
    el.style.transition = 'none';
    revealEl(el);
    void el.offsetHeight;        // commit the no-transition final state, then...
    el.style.transition = prev;  // ...restore so hover/other transitions still animate
  }
  function revealTarget(hash) {
    if (!hash || hash.charAt(0) !== '#' || hash.length < 2) return;
    var target = null;
    try { target = document.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) { return; }
    if (!target) return;
    if (target.classList.contains('reveal')) revealInstant(target);
    Array.prototype.forEach.call(target.querySelectorAll('.reveal'), revealInstant);
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (a && a.getAttribute('href').length > 1) revealTarget(a.getAttribute('href'));
  });
  window.addEventListener('hashchange', function () { revealTarget(location.hash); });
  if (location.hash) revealTarget(location.hash);

  /* ------------------------------------------------------- count-up */
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var decimals = (el.getAttribute('data-decimals') | 0);
    var prefix = el.getAttribute('data-prefix') || '';
    var dur = 1400, start = null;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 4);
      var val = (target * eased).toFixed(decimals);
      el.textContent = prefix + val;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = prefix + target.toFixed(decimals);
    }
    requestAnimationFrame(step);
  }
  if (counters.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      counters.forEach(function (el) {
        var t = parseFloat(el.getAttribute('data-count'));
        el.textContent = (el.getAttribute('data-prefix') || '') + t.toFixed(el.getAttribute('data-decimals') | 0);
      });
    } else {
      var cObs = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { animateCount(en.target); obs.unobserve(en.target); }
        });
      }, { threshold: 0.4 });
      counters.forEach(function (el) { cObs.observe(el); });
    }
  }

  /* ------------------------------------------- hero data-motif canvas */
  var canvas = document.querySelector('[data-hero-canvas]');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);

    // sigmoid amplification curves, staggered like a qPCR readout
    var curves = [
      { mid: 0.34, k: 11, amp: 0.62, hue: 'rgba(67,176,241,', w: 2.4 },
      { mid: 0.46, k: 10, amp: 0.70, hue: 'rgba(5,125,205,',  w: 2.0 },
      { mid: 0.58, k: 12, amp: 0.55, hue: 'rgba(124,199,245,', w: 1.7 },
      { mid: 0.70, k: 9,  amp: 0.66, hue: 'rgba(67,176,241,', w: 1.5 }
    ];
    var points = [];

    function resize() {
      var r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedPoints();
    }
    function seedPoints() {
      points = [];
      var n = Math.max(14, Math.round(W / 70));
      for (var i = 0; i < n; i++) {
        points.push({
          x: Math.random(), y: Math.random(),
          r: Math.random() * 1.6 + 0.6,
          vx: (Math.random() - 0.5) * 0.00018,
          vy: (Math.random() - 0.5) * 0.00018,
          a: Math.random() * 0.4 + 0.15
        });
      }
    }
    function sigmoid(x, c) {
      return c.amp / (1 + Math.exp(-c.k * (x - c.mid)));
    }
    function drawGrid() {
      ctx.strokeStyle = 'rgba(120,170,210,0.09)';
      ctx.lineWidth = 1;
      var cols = 12, rows = 7;
      for (var i = 1; i < cols; i++) {
        var x = (W / cols) * i;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (var j = 1; j < rows; j++) {
        var y = (H / rows) * j;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
    }
    function drawCurve(c, prog) {
      var baseY = H * 0.9;
      var span = H * 0.78;
      ctx.beginPath();
      var started = false, headX = 0, headY = 0;
      for (var px = 0; px <= W * prog; px += 3) {
        var t = px / W;
        var y = baseY - sigmoid(t, c) * span;
        if (!started) { ctx.moveTo(px, y); started = true; }
        else ctx.lineTo(px, y);
        headX = px; headY = y;
      }
      ctx.strokeStyle = c.hue + '0.85)';
      ctx.lineWidth = c.w;
      ctx.shadowColor = c.hue + '0.6)';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.shadowBlur = 0;
      // leading glow point
      if (prog < 1) {
        ctx.beginPath();
        ctx.arc(headX, headY, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = c.hue + '1)';
        ctx.shadowColor = c.hue + '0.9)';
        ctx.shadowBlur = 14;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }
    function drawPoints() {
      for (var i = 0; i < points.length; i++) {
        var p = points[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > 1) p.vx *= -1;
        if (p.y < 0 || p.y > 1) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x * W, p.y * H, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(120,190,240,' + p.a + ')';
        ctx.fill();
      }
    }

    var progress = 0, running = true, raf;
    function frame() {
      ctx.clearRect(0, 0, W, H);
      drawGrid();
      drawPoints();
      progress = Math.min(progress + 0.006, 1);
      for (var i = 0; i < curves.length; i++) {
        var cp = Math.max(0, Math.min(1, progress * 1.15 - i * 0.12));
        if (cp > 0) drawCurve(curves[i], cp);
      }
      if (running && (progress < 1 || true)) raf = requestAnimationFrame(frame);
    }
    function drawStatic() {
      ctx.clearRect(0, 0, W, H);
      drawGrid();
      drawPoints();
      curves.forEach(function (c) { drawCurve(c, 1); });
    }

    resize();
    var rz;
    window.addEventListener('resize', function () {
      clearTimeout(rz);
      rz = setTimeout(function () { resize(); if (reduceMotion) drawStatic(); }, 150);
    });

    if (reduceMotion) {
      drawStatic();
    } else {
      frame();
      // pause when hero off-screen (perf + battery)
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) { if (!running) { running = true; frame(); } }
            else { running = false; cancelAnimationFrame(raf); }
          });
        }, { threshold: 0 }).observe(canvas);
      }
    }
  }

  /* --------------------------------------------- click-to-copy email */
  // The mailto CTA still works; this gives a reliable fallback for anyone
  // without a configured mail client. The address stays visible either way.
  var copyBtn = document.querySelector('[data-copy-email]');
  if (copyBtn) {
    var copyLabel = copyBtn.querySelector('[data-copy-label]');
    var copyEmail = copyBtn.getAttribute('data-copy-email');
    var copyOriginal = copyLabel ? copyLabel.textContent : copyEmail;
    var copyTimer;
    function copyFlash() {
      if (!copyLabel) return;
      copyLabel.textContent = 'Copied to clipboard';
      copyBtn.classList.add('is-copied');
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () {
        copyLabel.textContent = copyOriginal;
        copyBtn.classList.remove('is-copied');
      }, 1900);
    }
    function legacyCopy() {
      try {
        var ta = document.createElement('textarea');
        ta.value = copyEmail;
        ta.setAttribute('readonly', '');
        ta.style.position = 'absolute';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        copyFlash();
      } catch (e) { /* address is still visible for manual copy */ }
    }
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(copyEmail).then(copyFlash, legacyCopy);
      } else {
        legacyCopy();
      }
    });
  }

  /* ------------------------- project switch deep-link (droplets page) */
  // The OpenCV/Thermal switch is pure-CSS so it works with no JS. When JS is
  // present we sync it to the URL hash so a specific project is shareable and
  // survives a refresh (e.g. .../droplets.html#thermal).
  var projectRadios = Array.prototype.slice.call(
    document.querySelectorAll('.project-tabs__radio')
  );
  if (projectRadios.length) {
    var viewToRadio = {};
    projectRadios.forEach(function (r) {
      viewToRadio[r.id.replace('project-step-', '')] = r;
      r.addEventListener('change', function () {
        if (r.checked) {
          var view = r.id.replace('project-step-', '');
          history.replaceState(null, '', '#' + view);
        }
      });
    });
    function applyProjectHash() {
      var view = (location.hash || '').replace(/^#/, '');
      if (viewToRadio[view] && !viewToRadio[view].checked) {
        viewToRadio[view].checked = true;
      }
    }
    applyProjectHash();
    window.addEventListener('hashchange', applyProjectHash);
  }

  /* ------------------------------------------------------ footer year */
  var yearEl = document.querySelector('[data-year]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
