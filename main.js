// Cueue landing — sticky nav, film dialog and micro-interactions.
// Motion follows the launch film: things rise and fade in, and the halftone C builds dot by dot.
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Halftone C, drawn as separate dots so each can animate ---------- */
  const DOTS = [
    [55,11,7],[77,11,11],[99,11,11],[33,33,7],[55,33,11],[77,33,11],[99,33,11],
    [11,55,7],[33,55,11],[55,55,11],[77,55,11],[99,55,11],[11,77,7],[33,77,11],[55,77,11],
    [11,99,11],[33,99,11],[55,99,11],[11,121,7],[33,121,11],[55,121,11],
    [11,143,7],[33,143,11],[55,143,11],[77,143,11],[99,143,11],
    [33,165,7],[55,165,11],[77,165,11],[99,165,11],[55,187,7],[77,187,11],[99,187,11]
  ];
  // Small dots first, then large ones, top to bottom — the same order as scene 04 of the film.
  const order = DOTS.map((d, i) => i).sort((a, b) => (DOTS[a][2] - DOTS[b][2]) || (DOTS[a][1] - DOTS[b][1]));
  const NS = 'http://www.w3.org/2000/svg';
  document.querySelectorAll('svg[data-dots]').forEach(svg => {
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('fill', 'currentColor');
    DOTS.forEach(([cx, cy, r], i) => {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', r);
      c.style.setProperty('--d', order.indexOf(i));
      g.appendChild(c);
    });
    svg.appendChild(g);
  });
  // The nav mark builds on load; the closing C builds when it scrolls into view.
  requestAnimationFrame(() => document.querySelectorAll('svg[data-dots]:not([data-dots-on-view])')
    .forEach(s => s.classList.add('is-built')));

  /* ---------- Hero intro ---------- */
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('is-ready')));

  /* ---------- Sticky nav: solid glass once you leave the top ---------- */
  const bar = document.querySelector('.topbar');
  const onScroll = () => {
    const y = window.scrollY;
    bar.classList.toggle('is-scrolled', y > 12);
    if (y < 400) document.querySelectorAll('.nav__links a.is-active').forEach(l => l.classList.remove('is-active'));
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Highlight the nav link for the section on screen.
  const links = [...document.querySelectorAll('.nav__links a')];
  const targets = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && targets.length) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    targets.forEach(t => spy.observe(t));
  }

  /* ---------- Scroll reveals ---------- */
  const countUp = el => {
    const to = Number(el.dataset.count);
    if (reduce || !to) return;
    const start = performance.now(), dur = 700;
    const tick = now => {
      const p = Math.min(1, (now - start) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    el.textContent = '0';
    requestAnimationFrame(tick);
  };

  const reveal = el => {
    el.classList.add('is-in');
    el.querySelectorAll('[data-count]').forEach(countUp);
    if (el.matches('[data-dots-on-view]')) el.classList.add('is-built');
  };

  const items = [
    ...document.querySelectorAll('[data-reveal], [data-reveal-group], [data-dots-on-view], [data-reveal-banner]')
  ];
  document.querySelectorAll('[data-reveal-group]').forEach(g =>
    [...g.children].forEach((c, i) => c.style.setProperty('--i', i)));

  if (!('IntersectionObserver' in window) || reduce) {
    items.forEach(reveal);
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    items.forEach(el => io.observe(el));
  }

  /* ---------- Halftone tiles drift slowly as you scroll ---------- */
  const drifters = [...document.querySelectorAll('[data-drift]')];
  if (!reduce && drifters.length) {
    let ticking = false;
    const drift = () => {
      const vh = window.innerHeight;
      drifters.forEach(el => {
        const r = el.getBoundingClientRect();
        const raw = (r.top + r.height / 2 - vh / 2) * Number(el.dataset.drift);
        const offset = Math.max(-36, Math.min(36, raw));
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
      ticking = false;
    };
    drift();
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(drift); } }, { passive: true });
    window.addEventListener('resize', drift);
  }

  /* ---------- Product shot leans gently toward the pointer ---------- */
  const tilt = document.querySelector('[data-tilt]');
  if (tilt && fine && !reduce) {
    const screen = tilt.querySelector('.product__screen');
    tilt.addEventListener('pointermove', e => {
      const r = tilt.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      screen.style.transform = `perspective(1600px) rotateY(${(x * 3).toFixed(2)}deg) rotateX(${(-y * 3).toFixed(2)}deg) translateY(-4px)`;
    });
    tilt.addEventListener('pointerleave', () => { screen.style.transform = ''; });
  }

  /* ---------- Step carousel: arrows, dots, drag, keys, gentle autoplay ---------- */
  const track = document.querySelector('.carousel__track');
  if (track) {
    const slides = [...track.querySelectorAll('[data-slide]')];
    const dots = [...document.querySelectorAll('.carousel__dots i')];
    const prev = document.querySelector('[data-carousel="prev"]');
    const next = document.querySelector('[data-carousel="next"]');
    const pad = () => parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0;
    const current = () => {
      let best = 0, dist = Infinity;
      slides.forEach((s, i) => { const d = Math.abs(s.offsetLeft - pad() - track.scrollLeft); if (d < dist) { dist = d; best = i; } });
      return best;
    };
    const atEnd = () => track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    const go = i => { const s = slides[Math.max(0, Math.min(slides.length - 1, i))]; track.scrollTo({ left: s.offsetLeft - pad(), behavior: reduce ? 'auto' : 'smooth' }); };
    const sync = () => {
      const i = atEnd() ? slides.length - 1 : current();
      dots.forEach((d, k) => d.classList.toggle('is-on', k === i));
      prev.disabled = track.scrollLeft <= 4; next.disabled = atEnd();
    };
    prev.addEventListener('click', () => { stop(); go(current() - 1); });
    next.addEventListener('click', () => { stop(); go(current() + 1); });
    track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
    track.closest('.carousel').addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); stop(); go(current() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); stop(); go(current() - 1); }
    });
    // Drag to scroll with a mouse; touch uses native swipe
    let down = null;
    track.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = { x: e.clientX, left: track.scrollLeft, moved: false }; });
    window.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - down.x;
      if (Math.abs(dx) > 4) { down.moved = true; track.classList.add('is-dragging'); stop(); }
      if (down.moved) track.scrollLeft = down.left - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!down) return;
      const moved = down.moved; down = null; track.classList.remove('is-dragging');
      if (moved) go(current());
    });
    // Autoplay: advance every 4.5 s while on screen; pauses on hover/focus; stops once the visitor takes over
    let timer = null, stopped = reduce, visible = false;
    const tick = () => go(atEnd() ? 0 : current() + 1);
    const play = () => { if (!stopped && visible && !timer) timer = setInterval(tick, 4500); };
    const pause = () => { clearInterval(timer); timer = null; };
    function stop() { stopped = true; pause(); }
    const box = track.closest('.carousel');
    box.addEventListener('mouseenter', pause); box.addEventListener('mouseleave', play);
    box.addEventListener('focusin', pause); box.addEventListener('focusout', play);
    track.addEventListener('touchstart', stop, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? play() : pause(); }, { threshold: 0.5 }).observe(box);
    }
    sync(); window.addEventListener('resize', sync);
  }

  /* ---------- Pricing: selectable plans + billing toggle ---------- */
  const plans = [...document.querySelectorAll('[data-plan]')];
  const select = (card, focus) => {
    plans.forEach(p => {
      const on = p === card;
      p.toggleAttribute('data-selected', on);
      p.setAttribute('aria-checked', on);
      p.tabIndex = on ? 0 : -1;
    });
    if (focus) card.focus();
  };
  plans.forEach((card, i) => {
    card.addEventListener('click', e => { if (!e.target.closest('a')) select(card); });
    card.addEventListener('keydown', e => {
      if (e.key === ' ' || e.key === 'Enter') { if (!e.target.closest('a')) { e.preventDefault(); select(card); } }
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (step) { e.preventDefault(); select(plans[(i + step + plans.length) % plans.length], true); }
    });
  });

  const billing = [...document.querySelectorAll('[data-billing]')];
  const setBilling = mode => {
    billing.forEach(b => b.setAttribute('aria-checked', b.dataset.billing === mode));
    document.querySelectorAll('[data-yearly]').forEach(el => {
      const v = el.dataset[mode];
      if (el.textContent === v) return;
      el.textContent = v; el.dataset.count = v;
      if (!reduce) { el.classList.remove('is-changing'); void el.offsetWidth; el.classList.add('is-changing'); }
    });
    document.querySelectorAll('[data-yearly-text]').forEach(el => { el.textContent = el.dataset[mode + 'Text']; });
  };
  billing.forEach(b => b.addEventListener('click', () => setBilling(b.dataset.billing)));

  /* ---------- Film dialog ---------- */
  const dlg = document.getElementById('film');
  const vid = dlg.querySelector('video');
  document.querySelectorAll('[data-film]').forEach(b => b.addEventListener('click', () => {
    dlg.showModal(); vid.currentTime = 0; vid.play().catch(() => {});
  }));
  const close = () => { vid.pause(); dlg.close(); };
  dlg.querySelector('.film__close').addEventListener('click', close);
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  dlg.addEventListener('close', () => vid.pause());
})();
