/* Santosh TechWorks – StudySpace celestial layer */
(() => {
  'use strict';
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const mainCanvas = document.getElementById('celestial');
  if (!mainCanvas) return;
  const isDark = () => root.dataset.theme === 'dark';
  let mx = 0, my = 0, tx = 0, ty = 0, raf = 0, running = false;

  function makeSky(cv, o) {
    const ctx = cv.getContext('2d');
    let W = 1, H = 1, dpr = 1, stars = [], shooters = [];
    const sky = { visible: true };
    const colors = ['#ffffff', '#cfd8ff', '#ffe9b8', '#e0c8ff'];

    sky.resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = o.host ? o.host.clientWidth : innerWidth;
      const h = o.host ? o.host.offsetHeight : innerHeight;
      cv.width = W = Math.max(1, Math.floor(w * dpr));
      cv.height = H = Math.max(1, Math.floor(h * dpr));
      const n = Math.min(w < 700 ? 90 : 220, Math.floor(w * h / 7000));
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        r: (Math.random() * 1.4 + 0.3) * dpr, z: Math.random() * 0.9 + 0.1,
        p: Math.random() * 6.28, s: Math.random() * 1.5 + 0.5,
        c: colors[(Math.random() * colors.length) | 0]
      }));
    };

    const nebula = (x, y, r, col) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    };
    const ringHalf = (x, y, r, front) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(-0.4); ctx.scale(1, 0.3);
      ctx.strokeStyle = 'rgba(255,220,160,.55)'; ctx.lineWidth = r * 0.18;
      ctx.beginPath(); ctx.arc(0, 0, r * 1.7, front ? 0 : Math.PI, front ? Math.PI : 0);
      ctx.stroke(); ctx.restore();
    };
    const planet = (x, y, r, c1, c2, ring) => {
      if (ring) ringHalf(x, y, r, false);
      const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
      g.addColorStop(0, c1); g.addColorStop(1, c2);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.28); ctx.fill();
      if (ring) ringHalf(x, y, r, true);
    };

    sky.draw = (t) => {
      const d = o.dark();
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      for (const nb of o.nebulae) nebula(W * nb.x + mx * nb.px * dpr, H * nb.y, W * nb.r, d ? nb.dark : nb.light);

      for (const s of stars) {
        const a = 0.4 + 0.6 * Math.abs(Math.sin(t / 1000 * s.s + s.p));
        const x = ((s.x + mx * 30 * s.z * dpr) % W + W) % W;
        const y = ((s.y + my * 30 * s.z * dpr) % H + H) % H;
        ctx.globalAlpha = d ? a : a * 0.6;
        ctx.fillStyle = d ? s.c : '#b45309';
        ctx.beginPath(); ctx.arc(x, y, s.r, 0, 6.28); ctx.fill();
        if (s.r > 1.3 * dpr) {
          ctx.globalAlpha *= 0.35;
          ctx.fillRect(x - s.r * 3, y - 0.4, s.r * 6, 0.8);
          ctx.fillRect(x - 0.4, y - s.r * 3, 0.8, s.r * 6);
        }
      }

      ctx.globalAlpha = d ? 1 : 0.55;
      for (const p of o.planets)
        planet(W * p.x + mx * p.px * dpr, H * p.y + Math.sin(t / p.f) * p.a * dpr, p.r * dpr, p.c1, p.c2, p.ring);
      ctx.globalAlpha = 1;

      if (!reduce) {
        if (Math.random() < 0.006 && shooters.length < 3)
          shooters.push({ x: Math.random() * W * 0.8, y: Math.random() * H * 0.4,
            vx: (6 + Math.random() * 5) * dpr, vy: (3 + Math.random() * 3) * dpr, life: 1 });
        shooters = shooters.filter(s => s.life > 0 && s.x < W + 200 && s.y < H + 200);
        for (const s of shooters) {
          const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 12, s.y - s.vy * 12);
          g.addColorStop(0, (d ? 'rgba(255,255,255,' : 'rgba(217,119,6,') + s.life + ')');
          g.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.strokeStyle = g; ctx.lineWidth = 2 * dpr;
          ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 12, s.y - s.vy * 12); ctx.stroke();
          s.x += s.vx; s.y += s.vy; s.life -= 0.014;
        }
      }
    };
    sky.resize();
    return sky;
  }

  const skies = [];
  skies.push(makeSky(mainCanvas, {
    dark: isDark,
    nebulae: [
      { x: .15, y: .2, r: .45, px: 20, dark: 'rgba(80,70,220,.20)', light: 'rgba(245,158,11,.14)' },
      { x: .85, y: .75, r: .5, px: -20, dark: 'rgba(236,72,153,.12)', light: 'rgba(129,140,248,.18)' }
    ],
    planets: [
      { x: .90, y: .22, r: 44, px: 40, a: 8, f: 4000, c1: '#ffd9a0', c2: '#c0733a', ring: true },
      { x: .07, y: .80, r: 22, px: 25, a: 6, f: 5000, c1: '#bfe3ff', c2: '#3b5bb5', ring: false }
    ]
  }));

  const hero = document.querySelector('.hero');
  if (hero) {
    const hc = document.createElement('canvas');
    hc.className = 'hero-sky'; hc.setAttribute('aria-hidden', 'true');
    hero.prepend(hc);
    const hs = makeSky(hc, {
      host: hero, dark: () => true,
      nebulae: [
        { x: .2, y: .3, r: .5, px: 15, dark: 'rgba(99,102,241,.22)', light: '' },
        { x: .85, y: .7, r: .45, px: -15, dark: 'rgba(245,158,11,.12)', light: '' }
      ],
      planets: [{ x: .5, y: .12, r: 20, px: 20, a: 5, f: 4500, c1: '#e2e8f0', c2: '#64748b', ring: false }]
    });
    skies.push(hs);
    if ('IntersectionObserver' in window)
      new IntersectionObserver(e => { hs.visible = e[0].isIntersecting; }).observe(hero);
    if ('ResizeObserver' in window) new ResizeObserver(() => { hs.resize(); renderOnce(); }).observe(hero);
  }

  const renderOnce = () => skies.forEach(s => s.draw(performance.now()));
  function loop(t) {
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    skies.forEach(s => { if (s.visible) s.draw(t); });
    raf = requestAnimationFrame(loop);
  }
  const start = () => { if (!running && !reduce) { running = true; raf = requestAnimationFrame(loop); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { skies.forEach(s => s.resize()); if (!running) renderOnce(); }, 120); });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  new MutationObserver(() => { if (!running) renderOnce(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  renderOnce(); start();

  /* Picker step completion (landing.js sets values without change events) */
  const mark = () => document.querySelectorAll('.picker-step').forEach(step => {
    const sel = step.querySelector('select');
    step.classList.toggle('done', !!(sel && !sel.disabled && sel.value));
  });
  document.querySelectorAll('.picker-step select').forEach(sel => {
    new MutationObserver(mark).observe(sel, { childList: true, attributes: true, attributeFilter: ['disabled'] });
    sel.addEventListener('change', () => setTimeout(mark, 0));
  });
  mark();

  /* Chapter card pulse when the chapter changes */
  const card = document.querySelector('.chapter-card');
  const title = document.getElementById('selected-chapter');
  if (card && title && !reduce) {
    new MutationObserver(() => {
      card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop'); mark();
    }).observe(title, { childList: true, characterData: true, subtree: true });
  }

  if (reduce) return;

  /* Pointer effects */
  const glow = document.querySelector('.cursor-glow');
  const heroArt = document.querySelector('.hero-illustration');
  if (finePointer) {
    root.classList.add('has-fine-pointer');
    addEventListener('pointermove', e => {
      tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5;
      if (glow) { glow.style.opacity = 1; glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }
      if (heroArt) heroArt.style.transform = `perspective(900px) rotate(3deg) rotateY(${tx * 12}deg) rotateX(${-ty * 12}deg)`;
    }, { passive: true });
    document.querySelectorAll('.picker-card,.chapter-card,.promise-strip>div,.quiz-set-choice').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }
  addEventListener('deviceorientation', e => {
    if (e.gamma == null) return;
    tx = Math.max(-0.5, Math.min(0.5, e.gamma / 90));
    ty = Math.max(-0.5, Math.min(0.5, (e.beta - 45) / 90));
  }, { passive: true });

  /* Scroll reveal */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add('in'); io.unobserve(el);
      setTimeout(() => { el.classList.remove('reveal', 'in'); el.style.transitionDelay = ''; }, 900);
    }), { threshold: 0.12 });
    document.querySelectorAll('.hero-copy,.section-heading,.picker-card,.chapter-card,.promise-strip>div')
      .forEach((el, i) => { el.classList.add('reveal'); el.style.transitionDelay = (i % 3) * 80 + 'ms'; io.observe(el); });
  }

  /* Button ripple */
  document.addEventListener('click', e => {
    const b = e.target.closest('.button,.quiz-set-choice');
    if (!b || b.disabled) return;
    const r = b.getBoundingClientRect(), size = Math.max(r.width, r.height);
    const s = document.createElement('span');
    s.className = 'ripple';
    s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    b.appendChild(s); setTimeout(() => s.remove(), 600);
  });
})();