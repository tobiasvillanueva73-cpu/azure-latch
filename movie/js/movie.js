/* ═══════════════════════════════════════════════════════════════════
   MUNDIAL DE LIGAS — Motor de interacciones
   Cursor magnético · transiciones de paneles · grano · dot grid
   slider · bandas arrastrables · modales · reveals.
   ═══════════════════════════════════════════════════════════════════ */

(() => {
  'use strict';

  const D = window.MundialData;
  const U = window.MundialUtils;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const escA = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  document.addEventListener('error', e => {
    const t = e.target;
    if (t && t.tagName === 'IMG' && (t.classList.contains('club-logo') || t.classList.contains('modal-crest'))) {
      t.outerHTML = `<span>${escA(t.dataset.fallback || 'AL')}</span>`;
    }
  }, true);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSP = () => window.innerWidth < 768;

  /* ───────────────────────── Preloader ───────────────────────── */
  function initPreloader() {
    const pre = $('#preloader'), num = $('#preloader-num');
    if (!pre) return;
    let value = 0;
    const tick = () => {
      value += Math.random() * 9 + 3;
      if (value >= 100) {
        value = 100;
        if (num) num.textContent = '100';
        setTimeout(() => {
          pre.classList.add('done');
          setTimeout(() => pre.remove(), 600);
        }, 240);
        return;
      }
      if (num) num.textContent = String(Math.floor(value)).padStart(2, '0');
      setTimeout(tick, 55 + Math.random() * 75);
    };
    setTimeout(tick, 180);
  }

  /* ───────────────────────── Dot grid canvas ─────────────────── */
  function initDotGrid() {
    const canvas = $('#c');
    if (!canvas || reduced) return;
    const ctx = canvas.getContext('2d');
    const spacing = 92, radius = 1.35;
    let w = 0, h = 0, cols = 0, rows = 0;
    const events = [];

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      cols = Math.ceil(w / spacing) + 4;
      rows = Math.ceil(h / spacing) + 8;
    };
    resize();
    window.addEventListener('resize', resize);

    const ease = {
      io: t => t < .5 ? (1 - Math.sqrt(1 - Math.pow(2 * t, 2))) / 2 : (Math.sqrt(1 - Math.pow(-2 * t + 2, 2)) + 1) / 2,
      oc: t => 1 - Math.pow(1 - t, 3)
    };

    function spawn() {
      if (events.length > 14 || Math.random() > .5) return;
      const gx = Math.floor(Math.random() * cols);
      const gy = Math.floor(Math.random() * rows);
      const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
      const d = dirs[Math.floor(Math.random() * dirs.length)];
      const len = 2 + Math.floor(Math.random() * 6);
      events.push({
        type: Math.random() < .32 ? 'circle' : 'line',
        gx, gy, dx: d[0], dy: d[1], len,
        dur: 600 + Math.random() * 900,
        start: performance.now(),
        dashed: Math.random() < .35,
        partial: Math.random()
      });
    }

    const pt = (gx, gy, parallax) => ({
      x: (gx - 2) * spacing + (gx % 2 ? spacing * .12 : 0),
      y: (gy - 4) * spacing - parallax
    });

    function frame(now) {
      ctx.clearRect(0, 0, w, h);
      const parallax = window.scrollY * .26;
      const t = now * .0012;

      for (let gx = 0; gx < cols; gx++) {
        for (let gy = 0; gy < rows; gy++) {
          const p = pt(gx, gy, parallax);
          if (p.y < -20 || p.y > h + 20) continue;
          const tw = .13 + .07 * Math.sin(t + gx * 1.7 + gy * 2.3);
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,255,33,${tw})`;
          ctx.fill();
        }
      }

      for (let i = events.length - 1; i >= 0; i--) {
        const ev = events[i];
        const p = clamp((now - ev.start) / ev.dur, 0, 1);
        if (p >= 1) { events.splice(i, 1); continue; }
        const k = ease.oc(p);
        const a = pt(ev.gx, ev.gy, parallax);
        const alpha = .28 * Math.sin(p * Math.PI);
        ctx.strokeStyle = `rgba(255,255,33,${alpha})`;
        ctx.lineWidth = .7;
        ctx.setLineDash(ev.dashed ? [4, 6] : []);
        ctx.beginPath();
        if (ev.type === 'line') {
          const b = pt(ev.gx + ev.dx * ev.len * k, ev.gy + ev.dy * ev.len * k, parallax);
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
        } else {
          const r = spacing * (.6 + k * 2.4);
          const start = ev.partial * Math.PI * 2;
          const end = start + k * Math.PI * (ev.partial < .33 ? 1 : ev.partial < .66 ? 1.5 : 2);
          ctx.arc(a.x, a.y, r, start, end);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (Math.random() < .06) spawn();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ───────────────────────── Film grain ──────────────────────── */
  function initFilmGrain() {
    const canvas = $('#c-noise');
    if (!canvas || reduced) return;
    const ctx = canvas.getContext('2d');
    const size = 128, opacity = .055, interval = 1000 / 30;
    let w = 0, h = 0, pattern = null, last = 0;

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const tmp = document.createElement('canvas');
      tmp.width = tmp.height = size;
      const tctx = tmp.getContext('2d');
      const img = tctx.createImageData(size, size);
      const data = img.data;
      const alpha = Math.floor(255 * opacity);
      for (let i = 0; i < data.length; i += 4) {
        const v = Math.floor(Math.random() * 255);
        data[i] = data[i + 1] = data[i + 2] = v;
        data[i + 3] = alpha;
      }
      tctx.putImageData(img, 0, 0);
      pattern = ctx.createPattern(tmp, 'repeat');
    };
    resize();
    window.addEventListener('resize', resize);

    const frame = now => {
      if (now - last >= interval) {
        last = now;
        ctx.clearRect(0, 0, w, h);
        if (pattern) {
          ctx.save();
          const ox = Math.random() * size, oy = Math.random() * size;
          ctx.translate(ox, oy);
          ctx.fillStyle = pattern;
          ctx.fillRect(-ox, -oy, w, h);
          ctx.restore();
        }
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  /* ───────────────────────── Cyber cursor + magnet ───────────── */
  function initCursor() {
    if (isSP() || matchMedia('(hover: none)').matches) return;
    const SVG = (cls, path) =>
      `<svg class="${cls}" viewBox="0 0 100 100" width="200" height="200">
         <g class="glitch-cyan-group"><circle cx="50" cy="50" r="49.6"/><path d="${path}"/></g>
         <g class="glitch-red-group"><circle cx="50" cy="50" r="49.6"/><path d="${path}"/></g>
         <g class="glitch-main-group"><circle cx="50" cy="50" r="49.6"/><path d="${path}"/></g>
       </svg>`;

    const dot = document.createElement('div');
    dot.className = 'cyber-cursor-dot';
    const ring = document.createElement('div');
    ring.className = 'cyber-cursor-ring';
    ring.innerHTML =
      SVG('cyber-cursor-play', 'M40 32 L70 50 L40 68 Z') +
      SVG('cyber-cursor-prev', 'M58 32 L38 50 L58 68') +
      SVG('cyber-cursor-next', 'M42 32 L62 50 L42 68');
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    let mx = -100, my = -100, rx = -100, ry = -100, running = true;
    let magnetEl = null, magnetRAF = 0;

    window.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.left = `${mx}px`;
      dot.style.top = `${my}px`;
      if (magnetEl) {
        const r = magnetEl.getBoundingClientRect();
        const dx = clamp((mx - (r.left + r.width / 2)) * .28, -16, 16);
        const dy = clamp((my - (r.top + r.height / 2)) * .28, -12, 12);
        magnetEl.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      }
    }, { passive: true });

    const loop = () => {
      if (!running) return;
      rx += (mx - rx) * .22;
      ry += (my - ry) * .22;
      ring.style.left = `${rx}px`;
      ring.style.top = `${ry}px`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    const bind = () => {
      $$('a, button, [data-magnetic], .club-card, .player-card, .ep-card, .match-card, .award-grid article')
        .forEach(el => {
          if (el.dataset.cursorBound) return;
          el.dataset.cursorBound = '1';
          el.addEventListener('mouseenter', () => {
            if (el.hasAttribute('data-video')) {
              ring.classList.add('is-hover-video');
              dot.classList.add('is-hover-video');
            } else {
              ring.classList.add('is-hover-link');
              dot.classList.add('is-hover-link');
            }
            if (el.hasAttribute('data-magnetic')) {
              magnetEl = el;
              el.style.transition = 'transform .18s ease-out, background .25s, color .25s, border-color .25s, box-shadow .25s';
            }
          });
          el.addEventListener('mousemove', e => {
            if (!el.hasAttribute('data-video') || !ring.classList.contains('is-hover-video')) return;
            const r = el.getBoundingClientRect();
            const rel = (e.clientX - r.left) / r.width;
            ring.classList.toggle('is-hover-video-prev', rel < .34);
            ring.classList.toggle('is-hover-video-next', rel > .66);
          });
          el.addEventListener('mouseleave', () => {
            ring.classList.remove('is-hover-link', 'is-hover-video', 'is-hover-video-prev', 'is-hover-video-next');
            dot.classList.remove('is-hover-link', 'is-hover-video');
            if (magnetEl === el) { el.style.transform = ''; magnetEl = null; }
          });
          el.addEventListener('mousedown', () => {
            if (magnetEl === el) el.style.transform += ' scale(.94)';
          });
          el.addEventListener('mouseup', () => {
            if (magnetEl === el) el.style.transform = el.style.transform.replace(' scale(.94)', '');
          });
        });
    };
    bind();
    new MutationObserver(bind).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('beforeunload', () => { running = false; cancelAnimationFrame(magnetRAF); });
  }

  /* ───────────────────────── Transición de paneles ───────────── */
  let transitioning = false;
  function transitionTo(label, callback) {
    const container = $('#transition-bg');
    const panels = $$('.transition-bg-item');
    const labels = $$('.transition-bg-item__label');
    if (transitioning || !container || reduced) { callback(); return; }
    transitioning = true;
    labels.forEach(l => { l.textContent = label || 'AZURE LATCH'; });
    container.classList.add('is-active');

    const anims = [];
    panels.forEach((p, i) => {
      p.style.transform = 'translateX(100%)';
      anims.push(p.animate(
        [{ transform: 'translateX(100%)' }, { transform: 'translateX(0)' }],
        { duration: 440, delay: i * 100, easing: 'cubic-bezier(.7,0,.25,1)', fill: 'forwards' }
      ));
      if (labels[i]) anims.push(labels[i].animate(
        [{ transform: 'translateX(40%)', opacity: 0 }, { transform: 'translateX(0)', opacity: .13 }],
        { duration: 440, delay: i * 100, easing: 'cubic-bezier(.7,0,.25,1)', fill: 'forwards' }
      ));
    });

    setTimeout(() => {
      if (typeof callback === 'function') callback();
      panels.forEach((p, i) => anims.push(p.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-100%)' }],
        { duration: 400, delay: i * 80, easing: 'cubic-bezier(.7,0,.25,1)', fill: 'forwards' }
      )));
    }, 660);

    setTimeout(() => {
      anims.forEach(a => { try { a.cancel(); } catch (e) {} });
      panels.forEach(p => { p.style.transform = 'translateX(100%)'; });
      labels.forEach(l => { l.style.opacity = '0'; l.style.transform = 'translateX(40%)'; });
      container.classList.remove('is-active');
      transitioning = false;
    }, 1200);
  }

  /* ───────────────────────── Drawer ──────────────────────────── */
  function initDrawer() {
    const btn = $('#drawer-btn'), nav = $('#nav');
    if (!btn || !nav) return;
    const set = open => {
      nav.classList.toggle('is-open', open);
      btn.classList.toggle('is-active', open);
      btn.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('is-locked', open);
    };
    btn.addEventListener('click', () => set(!nav.classList.contains('is-open')));
    nav.addEventListener('click', e => {
      if (e.target.closest('a') && !e.target.closest('[target="_blank"]')) set(false);
    });
    window.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }

  /* ───────────────────────── Render: nav / hero ──────────────── */
  function renderNav() {
    const groups = {};
    D.nav.forEach(n => { (groups[n.group] = groups[n.group] || []).push(n); });
    $('#nav-groups').innerHTML = Object.keys(groups).map(g => `
      <div class="g-nav-group">
        <h3>${g}</h3>
        <ul class="g-nav-list">
          ${groups[g].map(n => n.admin
            ? `<li><a href="#" data-admin-open><span class="dot">●</span>${n.label}</a></li>`
            : `<li><a href="${n.href}" data-transition data-label="${n.label}"><span class="dot">●</span>${n.label}</a></li>`).join('')}
        </ul>
      </div>`).join('');
    $('#nav-socials').innerHTML = D.socials.map(s =>
      `<a href="${s.href}" target="_blank" rel="noopener">${s.label} ↗</a>`).join('');
    $('#credits-social').innerHTML = D.socials.map(s =>
      `<a href="${s.href}" target="_blank" rel="noopener">${s.label}</a>`).join('');
  }

  function renderHero() {
    $('#hero-eyebrow').textContent = D.eyebrow;
    $('#hero-title').innerHTML = D.title;
    $('#hero-tagline').textContent = D.tagline;
    $('#hero-meta').innerHTML = D.counters.map(c =>
      `<span><b data-count="${c.value}">0</b>${c.label}</span>`).join('');
  }

  function animateCounters() {
    $$('[data-count]').forEach(el => {
      const target = +el.dataset.count;
      const start = performance.now();
      const dur = 1100;
      const tick = now => {
        const p = clamp((now - start) / dur, 0, 1);
        el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3)))).padStart(2, '0');
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  /* ───────────────────────── Hero slider ─────────────────────── */
  let slideIndex = 0, slideTimer = null;
  const SLIDE_DUR = 5200;

  function renderSlider() {
    const box = $('#visual-container');
    box.innerHTML = `
      <div class="visual-slider">
        ${D.slides.map((s, i) => `
          <div class="visual-box ${i === 0 ? 'is-active' : ''}" data-slide="${i}">
            <div class="visual-frame">
              <div class="visual-art" style="--slide-color:${s.color}">
                <span class="ring"></span><span class="ring"></span>
                <span class="glyph">${s.num}</span><span class="ball"></span>
              </div>
              <span class="visual-badge">${s.badge}</span>
              <div class="visual-ttl">
                <p class="visual-num">${s.num}</p>
                <p class="visual-name">${s.name}</p>
              </div>
              <p class="visual-caption">${s.sub}<br>${s.line}</p>
            </div>
          </div>`).join('')}
        <ul class="visual-pagination">
          ${D.slides.map((s, i) => `
            <li class="visual-pagination__item">
              <button class="visual-pagination__btn" data-goto="${i}" aria-label="Ir a ${s.name}">
                <svg class="visual-pagination__ring" viewBox="0 0 30 30">
                  <circle class="visual-pagination__track" cx="15" cy="15" r="13"></circle>
                  <circle class="visual-pagination__progress" cx="15" cy="15" r="13"></circle>
                </svg>
                <span class="visual-pagination__idx">0${i + 1}</span>
              </button>
            </li>`).join('')}
        </ul>
      </div>`;

    $$('[data-goto]', box).forEach(b => b.addEventListener('click', () => goSlide(+b.dataset.goto)));
    slideTimer = performance.now();
    const C = 2 * Math.PI * 13;
    $$('.visual-pagination__progress', box).forEach(c => {
      c.style.strokeDasharray = C;
      c.style.strokeDashoffset = C;
    });
    let raf;
    const progress = now => {
      const el = $$('.visual-pagination__progress', box)[slideIndex];
      const start = slideTimer || performance.now();
      const p = clamp((now - start) / SLIDE_DUR, 0, 1);
      if (el) el.style.strokeDashoffset = C * (1 - p);
      raf = requestAnimationFrame(progress);
    };
    raf = requestAnimationFrame(progress);

    function goSlide(i) {
      slideIndex = (i + D.slides.length) % D.slides.length;
      $$('.visual-box', box).forEach((el, n) => el.classList.toggle('is-active', n === slideIndex));
      slideTimer = performance.now();
      clearTimeout(autoTimer);
      autoTimer = setTimeout(() => goSlide(slideIndex + 1), SLIDE_DUR);
    }
    let autoTimer = setTimeout(() => goSlide(slideIndex + 1), SLIDE_DUR);
    window.__goSlide = goSlide;
    window.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') goSlide(slideIndex + 1);
      if (e.key === 'ArrowLeft') goSlide(slideIndex - 1);
    });
  }

  /* ───────────────────────── Marquee bands ───────────────────── */
  function makeBands() {
    const wrap = $('#bands');
    const colors = [
      { c: 'yellow', t: D.marquee, dir: -1, speed: .06 },
      { c: 'pink', t: D.marquee, dir: 1, speed: .05 },
      { c: 'blue', t: 'EL MUNDO NECESITA UN GANADOR · ', dir: -1, speed: .045 },
      { c: 'green', t: '5 VS 5 · PIERDES, QUEDAS FUERA · ', dir: 1, speed: .055 }
    ];
    wrap.innerHTML = colors.map((b, i) => `
      <div class="band band--${'abcd'[i]}" data-dir="${b.dir}" data-speed="${b.speed}">
        <div class="band__ticker">${b.t.repeat(6).split('·').map(x => `<span>${x} ·</span>`).join('')}</div>
      </div>`).join('');

    const inBands = $('#intro-bands');
    inBands.innerHTML = [
      { c: 'pink', t: 'UN SOLO CAMPEÓN · ', dir: -1 },
      { c: 'blue', t: '8 LIGAS · 16 CLUBES · ', dir: 1 },
      { c: 'green', t: 'LA CORONA ESPERA · ', dir: -1 }
    ].map((b, i) => `
      <div class="intro-band intro-band--${'abc'[i]}" data-dir="${b.dir}" data-speed=".04">
        <div class="intro-band__ticker">${b.t.repeat(8).split('·').map(x => `<span>${x} ·</span>`).join('')}</div>
      </div>`).join('');

    const items = [...$$('#bands .band'), ...$$('#intro-bands .intro-band')];
    const widths = new Map();
    const measure = () => items.forEach(el => {
      const ticker = $('.band__ticker, .intro-band__ticker', el);
      widths.set(el, ticker ? ticker.scrollWidth / 2 : 0);
    });
    measure();
    window.addEventListener('resize', measure);

    const offsets = new Map(items.map(el => [el, 0]));
    const frame = () => {
      items.forEach(el => {
        const ticker = $('.band__ticker, .intro-band__ticker', el);
        const w = widths.get(el);
        if (!ticker || !w) return;
        let x = offsets.get(el) + (+el.dataset.dir) * (+el.dataset.speed) * 16;
        if (x <= -w) x += w;
        if (x >= 0) x -= w;
        offsets.set(el, x);
        ticker.style.transform = `translateX(${x}px)`;
      });
      requestAnimationFrame(frame);
    };
    if (!reduced) requestAnimationFrame(frame);

    /* Arrastre vertical con el mouse (pointer events) */
    items.forEach(el => {
      let startY = 0, startTop = 0, dragging = false;
      el.addEventListener('pointerdown', e => {
        dragging = true;
        startY = e.clientY;
        startTop = parseFloat(getComputedStyle(el).top) || 0;
        el.setPointerCapture(e.pointerId);
      });
      el.addEventListener('pointermove', e => {
        if (!dragging || !el.hasPointerCapture(e.pointerId)) return;
        el.style.top = (startTop + e.clientY - startY) + 'px';
      });
      const end = () => { dragging = false; };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
    });
  }

  /* ───────────────────────── Formato ─────────────────────────── */
  function renderFormat() {
    $('#format-chips').innerHTML = D.format.chips.map(c =>
      `<span>${c.replace(/\d+/g, '<b>$&</b>')}</span>`).join('');
    $('#format-steps').innerHTML = D.format.steps.map(s => `
      <li class="step reveal">
        <span class="step-n">${s.n}</span>
        <div><h3>${s.t}</h3><p>${s.d}</p></div>
      </li>`).join('');
  }

  /* ───────────────────────── Ligas ───────────────────────────── */
  function renderLeagues() {
    const list = D.leagues || [];
    const confirmed = list.filter(l => l.invite).length;
    $('#leagues-sub').textContent = `${confirmed} de 8 ligas confirmadas. Las comunidades que compiten por una sola corona.`;
    $('#league-grid').innerHTML = list.map((l, i) => `
      <a class="league-card reveal ${l.invite ? '' : 'is-pending'}" ${l.invite ? `href="${escA(l.invite)}" target="_blank" rel="noopener"` : 'href="javascript:void(0)"'}>
        <span class="league-n">${String(i + 1).padStart(2, '0')}</span>
        <span class="league-name">${escA(l.name || 'LIGA ' + String(i + 1).padStart(2, '0'))}</span>
        <span class="league-action">${l.invite ? 'UNIRSE A DISCORD ↗' : 'POR CONFIRMAR'}</span>
      </a>`).join('');
    observeReveals();
  }

  /* ───────────────────────── Clubes ──────────────────────────── */
  function renderClubs() {
    const host = $('#club-grid');
    const byPts = c => D.standings.find(s => s.club === c.name);
    const draw = filter => {
      const list = filter === 'REST' ? D.clubs.slice(8) : D.clubs.slice(0, 8);
      host.innerHTML = list.map((c, i) => {
        const st = byPts(c) || { pts: 0 };
        return `
          <article class="club-card reveal" data-club="${c.id}" style="--club-color:${c.color}" data-magnetic>
            <span class="pts">VALOR<b>${st.pts}</b></span>
            <span class="crest">${c.logo_url ? `<img class="club-logo" src="${escA(c.logo_url)}" data-fallback="${escA(c.short.slice(0, 2).toUpperCase())}" alt="">` : c.short.slice(0, 2).toUpperCase()}</span>
            <span class="seed">${String(c.seed).padStart(2, '0')}</span>
            <h3>${c.short}</h3>
            <p class="meta">CLUB ${String(c.seed).padStart(2, '0')} / 16</p>
            <span class="detail">DETAIL →</span>
          </article>`;
      }).join('');
      $$('.club-card', host).forEach(el => el.addEventListener('click', () => {
        const c = D.clubs.find(x => x.id === el.dataset.club);
        if (c) openClub(c);
      }));
      observeReveals();
    };
    $('#club-filters').innerHTML = ['TODOS', 'CABECERA 8', 'RESTO 8'].map((x, i) =>
      `<button class="${i === 0 ? 'active' : ''}" data-filter="${x}">${x}</button>`).join('');
    $$('#club-filters button').forEach(b => b.addEventListener('click', () => {
      $$('#club-filters button').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      draw(b.dataset.filter === 'TODOS' ? 'TODOS' : b.dataset.filter === 'CABECERA 8' ? 'TOP' : 'REST');
    }));
    draw('TODOS');
  }

  /* ───────────────────────── Fases / bracket ─────────────────── */
  function renderFases() {
    const colors = ['var(--blue)', 'var(--pink)', 'var(--green)'];
    $('#ep-grid').innerHTML = D.episodes.map((e, i) => `
      <article class="ep-card reveal" data-ep="${i}" data-video style="--ep-color:${colors[i]}">
        <div class="ep-art" data-num="${e.num}"><span class="num">${e.num}</span></div>
        <div class="ep-body">
          <span class="tag">${e.tag}</span>
          <h3>${e.name}</h3>
          <p>${e.desc}</p>
          <span class="more">DETAIL →</span>
        </div>
      </article>`).join('');
    $$('#ep-grid .ep-card').forEach(el => el.addEventListener('click', () => openEpisode(+el.dataset.ep)));

    const clubTeam = idx => {
      const c = idx == null ? null : D.clubs[idx];
      return c
        ? `<div class="bk-team"><i class="club-dot" style="--c:${escA(c.color || 'var(--yellow)')}"></i><span>${escA(c.short)}</span><b>${String(c.seed).padStart(2, '0')}</b></div>`
        : `<div class="bk-team tbd"><i class="club-dot"></i><span>POR DEF.</span></div>`;
    };
    const bkMatch = pair => `<div class="bk-match">${clubTeam(pair[0])}${clubTeam(pair[1])}</div>`;
    const bkCol = (title, pairs, mod) => `
      <div class="bk-col bk-col--${mod}">
        <span class="bk-col-title">${title}</span>
        <div class="bk-col-body">${pairs.map(bkMatch).join('')}</div>
      </div>`;
    const rawRounds = D.bracket || [];
    const hasRealPair = rawRounds.some(r => (r.pairs || []).some(p => p && (p[0] != null || p[1] != null)));
    const rounds = hasRealPair ? rawRounds : (() => {
      const seedAt = i => (i < D.clubs.length ? i : null);
      const r16 = [[0, 15], [7, 8], [4, 11], [3, 12], [1, 14], [6, 9], [5, 10], [2, 13]]
        .map(p => [seedAt(p[0]), seedAt(p[1])]);
      const empty = n => Array.from({ length: n }, () => [null, null]);
      return [
        { round: 'OCTAVOS', pairs: r16 },
        { round: 'CUARTOS', pairs: empty(4) },
        { round: 'SEMIFINALES', pairs: empty(2) },
        { round: 'FINAL', pairs: empty(1) }
      ];
    })();
    const pairsOf = i => (rounds[i] && rounds[i].pairs) || [];
    const left = [
      bkCol('OCTAVOS', pairsOf(0).slice(0, 4), 'r16'),
      bkCol('CUARTOS', pairsOf(1).slice(0, 2), 'qf'),
      bkCol('SEMIFINAL', pairsOf(2).slice(0, 1), 'sf')
    ].join('');
    const right = [
      bkCol('SEMIFINAL', pairsOf(2).slice(1), 'sf'),
      bkCol('CUARTOS', pairsOf(1).slice(2), 'qf'),
      bkCol('OCTAVOS', pairsOf(0).slice(4), 'r16')
    ].join('');
    const finalPair = pairsOf(3)[0] || [null, null];
    $('#bracket').innerHTML = `
      <div class="bracket-stage">
        <div class="bk-side bk-side--left">${left}</div>
        <div class="bk-center">
          <span class="bk-col-title">FINAL</span>
          <div class="bk-final-card">${bkMatch(finalPair)}</div>
          <span class="bk-final-note">UN SOLO CAMPEÓN</span>
        </div>
        <div class="bk-side bk-side--right">${right}</div>
      </div>`;

    /* En pantallas angostas el cuadro se desliza: arrancamos centrados en la final. */
    const bracketEl = $('#bracket');
    const centerBracket = () => {
      const max = bracketEl.scrollWidth - bracketEl.clientWidth;
      bracketEl.scrollLeft = max > 0 ? max / 2 : 0;
    };
    requestAnimationFrame(centerBracket);
    if (!bracketEl.dataset.centerBound) {
      bracketEl.dataset.centerBound = '1';
      window.addEventListener('resize', () => requestAnimationFrame(centerBracket));
    }
  }

  /* ───────────────────────── Noticias ────────────────────────── */
  function renderNews() {
    $('#news-list').innerHTML = D.news.map((n, i) => `
      <a class="news-item reveal" data-news="${i}" href="javascript:void(0)">
        <span class="date">${n.date}</span>
        <span class="title">${n.title}</span>
        <span class="tag">${n.tag} →</span>
      </a>`).join('');
    $$('#news-list .news-item').forEach(el => el.addEventListener('click', () => openNews(+el.dataset.news)));
  }

  /* ───────────────────────── Intro ───────────────────────────── */
  function renderIntro() {
    $('#intro-lead').innerHTML = D.intro.lead.replace('Una sola corona', '<b>Una sola corona</b>');
    $('#intro-logos').innerHTML = D.slides.map(s => `<span>${s.num} | ${s.name}</span>`).join('');
    $('#intro-cols').innerHTML = D.intro.cols.map(t => `<p>${t}</p>`).join('');
  }

  /* ───────────────────────── Tabla ───────────────────────────── */
  function renderTable() {
    $('#ranking-body').innerHTML = D.standings.map(s => `
      <tr>
        <td><span class="rank-n">${String(s.rank).padStart(2, '0')}</span></td>
        <td><span class="club-cell"><i class="club-dot" style="--c:${s.color}"></i>${s.club}</span></td>
        <td class="val">${s.pts}</td><td>${s.goles}</td><td>${s.asist}</td><td>${s.def}</td><td>${s.ata}</td>
        <td class="val">${s.pts}</td>
      </tr>`).join('');
  }

  /* ───────────────────────── Partidos ────────────────────────── */
  function renderMatches() {
    const cls = { 'FINALIZADO': 'done', 'EN JUEGO': 'live', 'PROGRAMADO': 'next', 'POR DEFINIR': '' };
    $('#match-grid').innerHTML = D.matches.map((m, i) => {
      const ca = m.a === null ? null : D.clubs[m.a];
      const cb = m.b === null ? null : D.clubs[m.b];
      const winA = m.status === 'FINALIZADO' && m.sa > m.sb;
      const winB = m.status === 'FINALIZADO' && m.sb > m.sa;
      return `
        <article class="match-card reveal" data-match="${i}" data-video>
          <div class="match-head"><span class="match-stage">${m.stage}</span><span class="badge ${cls[m.status]}">${m.status}</span></div>
          <div class="match-team ${winA ? 'win' : ''}"><span>${ca ? ca.short : 'POR DEFINIR'}</span><b>${m.status === 'FINALIZADO' || m.status === 'EN JUEGO' ? m.sa : '–'}</b></div>
          <div class="match-team ${winB ? 'win' : ''}"><span>${cb ? cb.short : 'POR DEFINIR'}</span><b>${m.status === 'FINALIZADO' || m.status === 'EN JUEGO' ? m.sb : '–'}</b></div>
          <div class="match-foot"><span>${m.date}</span><span>${m.venue}</span></div>
        </article>`;
    }).join('');
    $$('#match-grid .match-card').forEach(el => el.addEventListener('click', () => openMatch(+el.dataset.match)));
  }

  /* ───────────────────────── Jugadores ───────────────────────── */
  let statKey = 'pts', search = '';
  function renderPlayerFilters() {
    const stats = [
      ['pts', 'VALOR'], ['goles', 'GOLES'], ['asist', 'ASIST'], ['defensa', 'DEF'], ['atajadas', 'ATA']
    ];
    $('#stat-filter').innerHTML = stats.map(([k, l], i) =>
      `<button class="${i === 0 ? 'active' : ''}" data-stat="${k}">${l}</button>`).join('');
    $$('#stat-filter button').forEach(b => b.addEventListener('click', () => {
      $$('#stat-filter button').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      statKey = b.dataset.stat;
      renderPlayers();
    }));
    $('#player-search').addEventListener('input', e => { search = e.target.value.trim().toLowerCase(); renderPlayers(); });
  }
  function renderPlayers() {
    const list = D.players
      .filter(p => !search || p.name.toLowerCase().includes(search) || p.clubName.toLowerCase().includes(search))
      .sort((a, b) => (b[statKey] || 0) - (a[statKey] || 0));
    $('#player-grid').innerHTML = list.length ? list.map((p, i) => `
      <article class="player-card reveal" data-player="${p.id}" style="--pc:${p.clubColor}" data-magnetic>
        <span class="value">VALOR<b>${p.pts}</b></span>
        <span class="avatar">${p.name.split(' ').map(x => x[0]).slice(0, 2).join('')}</span>
        <h3>${p.name}</h3>
        <p class="role">${p.pos} / ${p.clubName.replace('Azure Latch ', '')}</p>
        <div class="stats">
          <span>G<b>${p.goles}</b></span><span>A<b>${p.asist}</b></span>
          <span>DEF<b>${p.defensa}</b></span><span>ATA<b>${p.atajadas}</b></span>
        </div>
      </article>`).join('') : `<p class="hint">No se encontraron jugadores.</p>`;
    $$('#player-grid .player-card').forEach(el => el.addEventListener('click', () => {
      const p = D.players.find(x => x.id === el.dataset.player);
      openPlayer(p);
    }));
    observeReveals();
  }

  /* ───────────────────────── Premios / reglas ────────────────── */
  function renderAwards() {
    const best = key => D.players.slice().sort((a, b) => (b[key] || 0) - (a[key] || 0))[0];
    $('#award-grid').innerHTML = D.awards.map(a => {
      const p = best(a.key);
      return `
        <article class="reveal" data-award="${a.key}" data-magnetic>
          <span>${a.n} / ${a.tag}</span>
          <h3>${a.t}</h3>
          <p>${a.d}</p>
          <b class="winner">${p ? p.name : 'Por definir'}</b>
        </article>`;
    }).join('');
    $$('#award-grid article').forEach(el => el.addEventListener('click', () => {
      const a = D.awards.find(x => x.key === el.dataset.award);
      const p = D.players.slice().sort((x, y) => (y[a.key] || 0) - (x[a.key] || 0))[0];
      openModal({
        color: 'var(--yellow)', kicker: `${a.n} / ${a.tag}`, title: a.t,
        body: `<p>${a.d}</p><p>El ganador actual de este reconocimiento es <b>${p ? p.name : 'Por definir'}</b>, de ${p ? p.clubName : '—'}, con <b>${p ? p[a.key] : 0}</b> en la categoría.</p>`
      });
    }));
    if (!D.rules.length) {
      $('#rules-hint').innerHTML = `<b>REGLAS EN DEFINICIÓN.</b> ${D.rulesNote.text}`;
      $('#rules-grid').innerHTML = `
        <article class="reveal rules-pending" id="rules-pending" data-magnetic>
          <span>REGLAMENTO / PRÓXIMAMENTE</span>
          <h3>${D.rulesNote.title}</h3>
          <p>${D.rulesNote.text}</p>
          <div class="draft-grid">${D.rulesNote.draft.map(d => `<div><b>${d.v}</b><span>${d.k}</span></div>`).join('')}</div>
        </article>`;
      $('#rules-pending').addEventListener('click', () => openRule(-1));
    } else {
      $('#rules-hint').innerHTML = '<b>8 LIGAS. 16 CLUBES. 5 VS 5. UN SOLO CAMPEÓN.</b> Reglamento oficial traducido del documento AZLL. ' +
        (D.rulesLink ? `<a href="${escA(D.rulesLink)}" target="_blank" rel="noopener">VER REGLAMENTO COMPLETO ↗</a>` : '');
      $('#rules-grid').innerHTML = D.rules.map(r => `
        <article class="reveal" data-rule="${+r.n - 1}" data-magnetic>
          <span>REGLA ${r.n}</span><h3>${r.t}</h3><p>${r.d}</p>
        </article>`).join('');
      $$('#rules-grid article').forEach(el => el.addEventListener('click', () => openRule(+el.dataset.rule)));
    }
  }

  /* ───────────────────────── Modal ───────────────────────────── */
  const modal = $('#modal'), modalBox = $('#modal-box'), modalNav = $('#modal-nav');
  let modalCollection = null, modalIndex = 0, modalBuilder = null;

  function openModal(cfg) {
    $('#modal-content').innerHTML = `
      <div class="modal-hero" style="--m-color:${cfg.color || 'var(--blue)'}">
        ${cfg.logo ? `<img class="modal-crest" src="${escA(cfg.logo)}" data-fallback="AL" alt="">` : ''}
        <span class="kicker">${cfg.kicker || ''}</span>
        <h3>${cfg.title || ''}</h3>
      </div>
      <div class="modal-body">${cfg.body || ''}
        ${cfg.stats ? `<div class="mini-grid">${cfg.stats.map(s => `<div><b>${s.v}</b>${s.k}</div>`).join('')}</div>` : ''}
      </div>`;
    modalCollection = cfg.collection || null;
    modalIndex = cfg.index || 0;
    modalBuilder = cfg.builder || null;
    modalNav.innerHTML = modalCollection ? `
      <button data-move="-1">← ANTERIOR</button><button data-move="1">SIGUIENTE →</button>` : '';
    $$('[data-move]', modalNav).forEach(b => b.addEventListener('click', () => {
      modalIndex = (modalIndex + (+b.dataset.move) + modalCollection.length) % modalCollection.length;
      const next = modalBuilder(modalCollection[modalIndex], modalIndex);
      openModal({ ...next, collection: modalCollection, index: modalIndex, builder: modalBuilder });
    }));
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    modalBox.scrollTop = 0;
  }
  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
  }
  $('#modal-close').addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  window.addEventListener('keydown', e => {
    if (!modal.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowRight') { const b = $('[data-move="1"]', modalNav); if (b) b.click(); }
    if (e.key === 'ArrowLeft') { const b = $('[data-move="-1"]', modalNav); if (b) b.click(); }
  });

  const buildEpisode = (e, i) => ({
    color: ['var(--blue)', 'var(--pink)', 'var(--green)'][i],
    kicker: `${e.tag} / ${e.num}`, title: e.name,
    body: `<h4>SINOPSIS</h4><p>${e.story}</p><h4>ESCENAS</h4><p>${e.scenes.join(' · ')}</p>`,
    stats: e.stats
  });
  const buildClub = (c, i) => {
    const st = D.standings.find(s => s.club === c.name) || { pts: 0, goles: 0, asist: 0, def: 0, ata: 0 };
    const roster = D.players.filter(p => p.club === c.id);
    return {
      color: c.color, kicker: `CLUB ${String(c.seed).padStart(2, '0')} / 16`, title: c.short,
      logo: c.logo_url || '',
      body: `<h4>LIGA</h4><p>${c.liga ? escA(c.liga) : 'Sin liga asignada.'}</p>
             <h4>PLANTILLA (${roster.length} JUGADORES REGISTRADOS)</h4><p>${roster.map(p => p.name).join(' · ') || 'Por confirmar.'}</p>
             <h4>RENDIMIENTO</h4><p>Valor de club calculado con goles, asistencias, acciones defensivas y atajadas.</p>`,
      stats: [{ k: 'VALOR', v: st.pts }, { k: 'GOLES', v: st.goles }, { k: 'ASIST', v: st.asist }, { k: 'ATAJADAS', v: st.ata }]
    };
  };
  const buildPlayer = (p, i) => ({
    color: p.clubColor, kicker: `${p.pos} / ${p.clubName}`, title: p.name,
    body: `<h4>DECLARACIÓN</h4><p>“${p.msg}”</p><h4>CLUB</h4><p>${p.clubName}</p>`,
    stats: [{ k: 'VALOR', v: p.pts }, { k: 'GOLES', v: p.goles }, { k: 'ASIST', v: p.asist }, { k: 'DEF', v: p.defensa }, { k: 'ATA', v: p.atajadas }]
  });

  function openEpisode(i) { openModal({ ...buildEpisode(D.episodes[i], i), collection: D.episodes, index: i, builder: buildEpisode }); }
  function openClub(c) { const i = D.clubs.indexOf(c); openModal({ ...buildClub(c, i), collection: D.clubs, index: i, builder: buildClub }); }
  function openPlayer(p) { const i = D.players.indexOf(p); openModal({ ...buildPlayer(p, i), collection: D.players, index: i, builder: buildPlayer }); }
  function openMatch(i) {
    const m = D.matches[i];
    const ca = m.a !== null ? D.clubs[m.a] : null, cb = m.b !== null ? D.clubs[m.b] : null;
    openModal({
      color: 'var(--yellow)', kicker: `${m.stage} / ${m.status}`, title: ca && cb ? `${ca.short} vs ${cb.short}` : 'LA FINAL',
      body: `<h4>RESULTADO</h4><p>${m.sa} – ${m.sb}</p><h4>FECHA Y SEDE</h4><p>${m.date} · ${m.venue}</p>`,
      stats: [{ k: 'FASE', v: m.stage.split(' ')[0] }, { k: 'ESTADO', v: m.status.split(' ')[0] }],
      collection: D.matches, index: i,
      builder: (mm, ii) => {
        const a = mm.a !== null ? D.clubs[mm.a] : null, b = mm.b !== null ? D.clubs[mm.b] : null;
        return { color: 'var(--yellow)', kicker: `${mm.stage} / ${mm.status}`, title: a && b ? `${a.short} vs ${b.short}` : 'LA FINAL',
          body: `<h4>RESULTADO</h4><p>${mm.sa} – ${mm.sb}</p><h4>FECHA Y SEDE</h4><p>${mm.date} · ${mm.venue}</p>` };
      }
    });
  }
  function openNews(i) {
    const n = D.news[i];
    openModal({ color: 'var(--pink)', kicker: `${n.tag} / ${n.date}`, title: n.title,
      body: `<h4>NOTICIA</h4><p>${n.title}</p><p>Comunicado oficial del Mundial de Ligas Azure Latch.</p>`,
      collection: D.news, index: i,
      builder: (x, ii) => ({ color: 'var(--pink)', kicker: `${x.tag} / ${x.date}`, title: x.title,
        body: `<h4>NOTICIA</h4><p>${x.title}</p><p>Comunicado oficial del Mundial de Ligas Azure Latch.</p>` }) });
  }
  function openRule(i) {
    if (i < 0 || !D.rules.length) {
      openModal({
        color: 'var(--blue)', kicker: 'REGLAMENTO / PRÓXIMAMENTE', title: D.rulesNote.title,
        body: `<h4>ESTADO</h4><p>${D.rulesNote.text}</p>
               <div class="mini-grid">${D.rulesNote.draft.map(d => `<div><b>${d.v}</b>${d.k}</div>`).join('')}</div>`
      });
      return;
    }
    const r = D.rules[i];
    openModal({ color: 'var(--blue)', kicker: `REGLA ${r.n}`, title: r.t,
      body: `<h4>DETALLE</h4><p>${r.d}</p>`, collection: D.rules, index: i,
      builder: (x, ii) => ({ color: 'var(--blue)', kicker: `REGLA ${x.n}`, title: x.t,
        body: `<h4>DETALLE</h4><p>${x.d}</p>` }) });
  }

  /* ───────────────────────── Formulario ──────────────────────── */
  function initForm() {
    const form = $('#part-form'), btn = $('#p-btn'), out = $('#p-result');
    if (!form) return;
    const show = (cls, msg) => { out.className = cls; out.textContent = msg; };
    form.addEventListener('submit', async ev => {
      ev.preventDefault();
      const liga = $('#p-liga').value.trim();
      const link = $('#p-link').value.trim();
      const contacto = $('#p-contacto').value.trim();
      if (!liga || !link) return show('no', 'Completa el nombre de la liga y el link de Discord.');
      if (!/^https:\/\/(www\.)?(discord\.gg\/|discord\.com\/invite\/)[\w-]+\/?$/i.test(link))
        return show('no', 'El link debe ser una invitación de Discord (discord.gg/...).');
      btn.disabled = true;
      show('', 'Analizando tu liga...');
      try {
        const r = await fetch('https://szgzwzmkopjabvymhzvo.supabase.co/functions/v1/participar', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ liga, link, contacto })
        });
        const d = await r.json();
        if (!r.ok) show('no', d.error || 'No se pudo analizar el link.');
        else if (d.estado === 'duplicada') show('warn', d.mensaje);
        else if (d.cumple) show('ok', `✅ ${d.miembros} miembros. ¡Tu liga cumple el mínimo! Solicitud enviada.`);
        else show('no', `❌ Tu liga tiene ${d.miembros} miembros. Necesitas al menos 200.`);
      } catch (e) {
        show('warn', 'No se pudo verificar en línea. Intenta de nuevo más tarde.');
      } finally { btn.disabled = false; }
    });
  }

  /* ───────────────────────── Reveals + anclas ────────────────── */
  let observer;
  function observeReveals() {
    if (!observer) {
      observer = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) { e.target.classList.add('is-inview'); observer.unobserve(e.target); }
        });
      }, { threshold: .1, rootMargin: '0px 0px -40px 0px' });
    }
    $$('.reveal:not(.is-inview)').forEach(el => observer.observe(el));
  }
  function initAnchors() {
    document.addEventListener('click', e => {
      const a = e.target.closest('a[data-transition]');
      if (!a) return;
      const href = a.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      const target = $(href);
      if (!target) return;
      e.preventDefault();
      const pos = target.getBoundingClientRect().top + window.scrollY - 20;
      transitionTo(a.dataset.label || a.textContent.trim(), () => {
        const root = document.documentElement;
        const prev = root.style.scrollBehavior;
        root.style.scrollBehavior = 'auto';
        window.scrollTo(0, pos);
        requestAnimationFrame(() => { root.style.scrollBehavior = prev; });
      });
    });
  }

  /* ───────────────────────── Boot ────────────────────────────── */
  function boot() {
    initPreloader();
    initDotGrid();
    initFilmGrain();
    initCursor();
    initDrawer();
    renderNav();
    renderHero();
    renderSlider();
    makeBands();
    renderFormat();
    renderLeagues();
    renderClubs();
    renderFases();
    renderNews();
    renderIntro();
    renderTable();
    renderMatches();
    renderPlayerFilters();
    renderPlayers();
    renderAwards();
    initForm();
    initAnchors();
    observeReveals();
    setTimeout(animateCounters, 500);

    /* Permite que la capa de datos públicos vuelva a pintar la página */
    window.MundialReload = () => {
      renderNav();
      renderHero();
      renderLeagues();
      renderClubs();
      renderFases();
      renderNews();
      renderTable();
      renderMatches();
      renderPlayers();
      renderAwards();
      observeReveals();
      setTimeout(animateCounters, 60);
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
