/* =====================================================================
   Ganesh Shivaya · script.js
   - El contenido es visible por defecto; todo efecto solo lo mejora.
   - Un único bucle rAF para los efectos ligados al scroll.
   ===================================================================== */

/* ---------- WhatsApp: UNA sola constante ---------- */
const WHATSAPP = '525546377907'; // formato wa.me: 52 + 10 dígitos. Si queda vacío, los botones de WhatsApp se ocultan.
const MSG_GENERAL = 'Hola Ganeshivaya 👋 Vi su página y me encantaría conocer sus prendas de la India. ¿Me ayudan a elegir?';
const wa = (texto) => (WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto || MSG_GENERAL)}` : '#contacto');

(function () {
  'use strict';

  const html = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fx = html.classList.contains('fx');
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const canHover = window.matchMedia('(hover: hover)').matches;

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let sy = window.scrollY;
  let dirty = true;
  let velSmooth = 0;
  let docH = document.documentElement.scrollHeight;

  /* ---------- Enlaces de WhatsApp ---------- */
  function wireWhatsApp() {
    $$('[data-wa]').forEach((a) => {
      if (!WHATSAPP) { a.hidden = true; return; }
      a.href = wa(a.dataset.wa);
      a.target = '_blank';
      a.rel = 'noopener';
    });
    if (!WHATSAPP) {
      const fl = $('#waFloat'); if (fl) fl.hidden = true;
      const bb = $('#waBubble'); if (bb) bb.hidden = true;
      const sb = $('#fSubmit'); if (sb) sb.hidden = true;
      const tl = $('#telLink'); if (tl) tl.closest('li').hidden = true;
      const note = $('#formNote'); if (note) note.textContent = 'Por ahora escríbenos por Instagram o correo.';
    }
  }

  /* ---------- Cargador (≤ 2.4 s) ---------- */
  function ready() {
    html.classList.add('ready');
  }
  function loader() {
    const L = $('#loader');
    if (!L) { ready(); return; }
    if (reduce) { L.style.display = 'none'; ready(); return; }
    const t0 = performance.now();
    const total = Math.max(350, 1500 - t0);
    const cnt = $('#loaderCount');
    const spark = $('#lspark');
    if (window.anime && $('#lpath') && spark) {
      try {
        const p = window.anime.path('#lpath');
        spark.style.opacity = 1;
        window.anime({ targets: '#lspark', translateX: p('x'), translateY: p('y'), easing: 'linear', duration: 1600, loop: true });
      } catch (e) { /* alternativa CSS: la chispa orbital ya gira */ }
    }
    const tick = () => {
      const p = clamp((performance.now() - t0) / total);
      if (cnt) cnt.textContent = String(Math.round(ease(p) * 100)).padStart(2, '0');
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    setTimeout(() => L.classList.add('is-out'), Math.max(350, 1600 - t0));
    setTimeout(() => { L.style.display = 'none'; ready(); }, Math.max(1050, 2300 - t0));
  }

  /* ---------- Menú móvil ---------- */
  function menu() {
    const burger = $('#burger'), m = $('#menu');
    if (!burger || !m) return;
    const set = (open) => {
      m.classList.toggle('open', open);
      m.setAttribute('aria-hidden', String(!open));
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      document.body.classList.toggle('no-scroll', open);
    };
    burger.addEventListener('click', () => set(!m.classList.contains('open')));
    $$('a', m).forEach((a) => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', () => { if (window.innerWidth >= 1000) set(false); });
  }

  /* ---------- Revelado al scroll con respaldo por geometría ---------- */
  let rv = [];
  let io = null;
  function revealEl(el) { el.classList.add('in'); if (io) io.unobserve(el); }
  function geoReveal() {
    for (let i = 0; i < rv.length; i++) {
      const el = rv[i];
      if (el.classList.contains('in')) continue;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.98 && r.bottom > 0) revealEl(el);
    }
  }
  function setupReveal() {
    $$('.step').forEach((s, i) => s.classList.add('rv', i % 2 ? 'rv--r' : 'rv--l'));
    rv = $$('.rv');
    if (reduce) { rv.forEach((el) => el.classList.add('in')); return; }
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) revealEl(e.target); }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
      rv.forEach((el) => io.observe(el));
    } else {
      rv.forEach((el) => el.classList.add('in'));
    }
    setTimeout(geoReveal, 2000);
    setTimeout(() => rv.forEach(revealEl), 4000 + 2500); // último respaldo: nada se queda oculto
  }

  /* ---------- Polvo de oro (canvas) ---------- */
  const dusts = [];
  function dust(canvas, opt) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const d = { visible: true };
    let w = 0, h = 0, ps = [];
    const n = window.innerWidth < 700 ? opt.mobile : opt.count;
    function size() {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.max(1, Math.floor(w * dpr)); canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function init() {
      ps = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2,
        vy: 0.012 + Math.random() * 0.03, ph: Math.random() * 6.28, fs: 0.0006 + Math.random() * 0.0012,
        amp: 8 + Math.random() * 22, a: 0.3 + Math.random() * 0.55,
      }));
    }
    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        const x = p.x + Math.sin(t * p.fs + p.ph) * p.amp;
        const a = p.a * (0.5 + 0.5 * Math.sin(t * p.fs * 3 + p.ph));
        ctx.fillStyle = `rgba(${opt.rgb},${a.toFixed(3)})`;
        ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.2832); ctx.fill();
      }
    }
    d.frame = (t, dt) => {
      if (!d.visible) return;
      for (const p of ps) { p.y -= p.vy * dt; if (p.y < -6) { p.y = h + 6; p.x = Math.random() * w; } }
      draw(t);
    };
    d.resize = () => { size(); init(); if (reduce) draw(0); };
    size(); init();
    if (reduce) draw(1000);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => es.forEach((e) => { d.visible = e.isIntersecting; })).observe(canvas);
    }
    dusts.push(d);
  }

  /* ---------- Hero: diapositivas, parallax 3D ---------- */
  const hero = { vis: true, paused: false, slideT: 0, si: 0, tx: 0, ty: 0, cx: 0, cy: 0, lastMove: -9999 };
  const SLIDE_MS = 4200;
  const SLIDE_NAMES = ['Mayuri', 'Kesari', 'Nila', 'Raatri', 'Sagar'];
  let slides = [], slideNum, slideName, slideBar, arcoTilt, depthEls = [];
  function goSlide(n) {
    if (!slides.length) return;
    const next = (n + slides.length) % slides.length;
    if (next === hero.si && slides[next].classList.contains('is-active')) return;
    slides.forEach((s, i) => {
      s.classList.toggle('is-prev', i === hero.si);
      s.classList.remove('is-active');
    });
    slides[next].classList.remove('is-prev');
    // un cuadro después, para que el wipe parta del estado oculto
    requestAnimationFrame(() => slides[next].classList.add('is-active'));
    hero.si = next; hero.slideT = 0;
    if (slideNum) slideNum.textContent = String(next + 1).padStart(2, '0');
    if (slideName) slideName.textContent = SLIDE_NAMES[next] || '';
  }
  function setupHero() {
    slides = $$('#slides .slide');
    slideNum = $('#slideNum'); slideName = $('#slideName'); slideBar = $('#slideBar');
    arcoTilt = $('#arcoTilt');
    depthEls = $$('[data-depth]', arcoTilt || document).map((el) => ({ el, k: parseFloat(el.dataset.depth) || 0 }));
    const heroEl = $('#inicio');
    if (heroEl && 'IntersectionObserver' in window) {
      new IntersectionObserver((es) => es.forEach((e) => { hero.vis = e.isIntersecting; })).observe(heroEl);
    }
    if (!fx) return;
    const arco = $('#arco');
    if (arco) {
      arco.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hero.paused = true; });
      arco.addEventListener('pointerleave', () => { hero.paused = false; });
      let x0 = null;
      arco.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; hero.paused = true; }, { passive: true });
      arco.addEventListener('touchend', (e) => {
        hero.paused = false;
        if (x0 === null) return;
        const dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 40) goSlide(hero.si + (dx < 0 ? 1 : -1));
        x0 = null;
      });
    }
    if (heroEl) {
      heroEl.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        hero.tx = (e.clientX / vw - 0.5) * 2; hero.ty = (e.clientY / vh - 0.5) * 2;
        hero.lastMove = performance.now();
      });
    }
    if ('DeviceOrientationEvent' in window && typeof window.DeviceOrientationEvent.requestPermission !== 'function') {
      window.addEventListener('deviceorientation', (e) => {
        if (e.gamma == null) return;
        hero.tx = clamp(e.gamma / 25, -1, 1); hero.ty = clamp((e.beta - 50) / 25, -1, 1);
        hero.lastMove = performance.now();
      });
    }
  }
  function heroFrame(t, dt) {
    if (!fx || !hero.vis) return;
    if (!hero.paused && !document.hidden) {
      hero.slideT += dt;
      if (hero.slideT >= SLIDE_MS) goSlide(hero.si + 1);
    }
    if (slideBar) slideBar.style.transform = `scaleX(${clamp(hero.slideT / SLIDE_MS).toFixed(3)})`;
    const idle = t - hero.lastMove > 3000;
    if (idle) { hero.tx = Math.sin(t / 2600) * 0.7; hero.ty = Math.cos(t / 3300) * 0.5; }
    hero.cx = lerp(hero.cx, hero.tx, 0.06); hero.cy = lerp(hero.cy, hero.ty, 0.06);
    if (arcoTilt) arcoTilt.style.transform = `rotateY(${(hero.cx * 6).toFixed(2)}deg) rotateX(${(-hero.cy * 6).toFixed(2)}deg)`;
    for (const d of depthEls) d.el.style.translate = `${(hero.cx * d.k).toFixed(1)}px ${(hero.cy * d.k * 0.7).toFixed(1)}px`;
  }

  /* ---------- Utilidad: progreso 0–1 de una sección alta ---------- */
  function prog(el) {
    const r = el.getBoundingClientRect();
    const den = r.height - vh;
    if (den <= 0) return 0;
    return clamp(-r.top / den);
  }
  const nearView = (el, pad = 200) => { const r = el.getBoundingClientRect(); return r.bottom > -pad && r.top < vh + pad; };

  /* ---------- S1 Manifiesto ---------- */
  const manif = { sec: null, words: [], seal: null };
  function setupManifiesto() {
    manif.sec = $('#manifiesto');
    manif.seal = $('#sealScrub');
    const mt = $('#manifText');
    if (!mt || !fx) return;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((ch) => {
        if (ch.nodeType === 3) {
          const frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach((tok) => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) frag.appendChild(document.createTextNode(tok));
            else {
              const s = document.createElement('span');
              s.className = 'w'; s.textContent = tok; s.style.setProperty('--v', 0); s._v = 0;
              manif.words.push(s); frag.appendChild(s);
            }
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1) walk(ch);
      });
    };
    walk(mt);
  }
  function updManifiesto() {
    if (!manif.sec || !fx || !nearView(manif.sec, 0)) return;
    const p = prog(manif.sec);
    const n = manif.words.length;
    const lit = clamp((p - 0.04) / 0.74) * n;
    for (let i = 0; i < n; i++) {
      const v = Math.round(clamp(lit - i) * 20) / 20;
      const w = manif.words[i];
      if (w._v !== v) { w._v = v; w.style.setProperty('--v', v); }
    }
    if (manif.seal) manif.seal.style.transform = `rotate(${(p * 360).toFixed(1)}deg)`;
  }

  /* ---------- S2 Marquee doble ---------- */
  const mq = { rows: [], wrap: null, sec: null };
  function setupMarquee() {
    mq.sec = $('#mq'); mq.wrap = $('#mqWrap');
    mq.rows = $$('.mq__row').map((row) => ({ track: $('.mq__track', row), dir: parseFloat(row.dataset.dir) || -1, x: 0, half: 0 }));
    measureMarquee();
  }
  function measureMarquee() {
    mq.rows.forEach((r) => {
      r.half = r.track.scrollWidth / 2;
      r.x = r.dir > 0 ? -r.half : 0;
    });
  }
  function mqFrame(dt) {
    if (!fx || !mq.sec || !nearView(mq.sec, 100)) return;
    const boost = Math.min(Math.abs(velSmooth) * 14, 700);
    const speed = (60 + boost) * dt / 1000;
    mq.rows.forEach((r) => {
      if (!r.half) return;
      r.x += r.dir * speed;
      if (r.x <= -r.half) r.x += r.half;
      if (r.x > 0) r.x -= r.half;
      r.track.style.transform = `translate3d(${r.x.toFixed(1)}px,0,0)`;
    });
    if (mq.wrap) mq.wrap.style.transform = `skewX(${clamp(-velSmooth * 0.22, -6, 6).toFixed(2)}deg)`;
  }

  /* ---------- S3 Mundos ---------- */
  function setupMundos() {
    const list = $$('.mundo');
    if (!list.length) return;
    let cur = 0, touched = false, visible = false;
    const set = (i) => { list.forEach((m, k) => m.classList.toggle('is-active', k === i)); cur = i; };
    list.forEach((m, i) => {
      m.tabIndex = 0;
      if (canHover) m.addEventListener('mouseenter', () => { if (window.innerWidth >= 900) { touched = true; set(i); } });
      m.addEventListener('focusin', () => { touched = true; set(i); });
      m.addEventListener('click', () => { touched = true; set(i); });
    });
    const box = $('#mundosList');
    if (box && 'IntersectionObserver' in window) new IntersectionObserver((es) => es.forEach((e) => { visible = e.isIntersecting; })).observe(box);
    if (fx) {
      setInterval(() => {
        if (!touched && visible && !document.hidden && window.innerWidth >= 900) set((cur + 1) % list.length);
      }, 3000);
    }
  }

  /* ---------- S4 Colección ---------- */
  const col = { sec: null, track: null, items: [], models: [], pinned: false, maxX: 0, word: null, fill: null, needle: null, num: null, dots: [], lastDot: -1 };
  function setupColeccion() {
    col.sec = $('#coleccion'); col.track = $('#colTrack');
    if (!col.sec || !col.track) return;
    col.items = $$('.col__item', col.track);
    col.models = $$('.card', col.track);
    col.word = $('#colWord'); col.fill = $('#colFill'); col.needle = $('#colNeedle'); col.num = $('#colNum');
    const dotsBox = $('#colDots');
    if (dotsBox) {
      dotsBox.innerHTML = '';
      col.dots = col.models.map(() => { const i = document.createElement('i'); dotsBox.appendChild(i); return i; });
    }
    col.track.addEventListener('scroll', () => {
      if (col.pinned) return;
      const mid = col.track.scrollLeft + col.track.clientWidth / 2;
      let best = 0, bd = Infinity;
      col.models.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
      setDot(best);
    }, { passive: true });
    layoutColeccion();
    setDot(0);
  }
  function setDot(i) {
    if (i === col.lastDot) return;
    col.lastDot = i;
    col.dots.forEach((d, k) => d.classList.toggle('on', k === i));
    if (col.num) col.num.textContent = String(i + 1).padStart(2, '0');
  }
  function layoutColeccion() {
    if (!col.sec || !col.track) return;
    const want = fx && window.innerWidth >= 900;
    if (want) {
      col.sec.classList.add('pin');
      col.track.style.transform = '';
      col.sec.style.height = '';
      const trackW = col.track.scrollWidth;
      col.maxX = Math.max(0, trackW - window.innerWidth);
      col.sec.style.height = `${col.maxX + window.innerHeight}px`;
      col.pinned = true;
    } else {
      col.sec.classList.remove('pin');
      col.sec.style.height = '';
      col.track.style.transform = '';
      col.items.forEach((c) => { c.style.transform = ''; const im = $('img', c); if (im) im.style.transform = ''; });
      if (col.word) col.word.style.translate = '';
      col.pinned = false;
    }
  }
  function updColeccion() {
    if (!col.sec || !col.pinned || !nearView(col.sec, 0)) return;
    const p = prog(col.sec);
    const x = -p * col.maxX;
    col.track.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    if (col.word) col.word.style.translate = `${(p * -12).toFixed(2)}vw -50%`;
    let best = 0, bd = Infinity;
    col.models.forEach((c, i) => {
      const cx = c.offsetLeft + c.offsetWidth / 2 + x;
      const d = clamp((cx - vw / 2) / (vw / 2), -1.3, 1.3);
      const ad = Math.abs(d);
      if (ad < bd) { bd = ad; best = i; }
      if (ad > 1.25) return;
      c.style.transform = `perspective(1300px) rotateY(${(-d * 14).toFixed(2)}deg) scale(${(1 - 0.08 * Math.min(ad, 1)).toFixed(3)})`;
      const im = c.firstElementChild && c.firstElementChild.firstElementChild;
      if (im) im.style.transform = `scale(1.15) translateX(${(d * -6).toFixed(2)}%)`;
    });
    if (col.fill) col.fill.style.transform = `scaleX(${p.toFixed(4)})`;
    if (col.needle) col.needle.style.left = `${(p * 100).toFixed(2)}%`;
    setDot(best);
  }

  /* ---------- S5 Mira de cerca ---------- */
  const det = { sec: null, win: null, zoom: null, legend: [], head: null, cta: null };
  const DET_STOPS = [[0, 0.5, 0.5, 1], [0.22, 0.41, 0.11, 2.1], [0.42, 0.41, 0.11, 2.1], [0.6, 0.5, 0.26, 2.1], [0.75, 0.5, 0.26, 2.1], [0.92, 0.5, 0.74, 2.1], [1, 0.5, 0.74, 2.1]];
  function detSample(z) {
    for (let i = 0; i < DET_STOPS.length - 1; i++) {
      const a = DET_STOPS[i], b = DET_STOPS[i + 1];
      if (z <= b[0]) {
        const t = ease(clamp((z - a[0]) / (b[0] - a[0])));
        return [lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)];
      }
    }
    const l = DET_STOPS[DET_STOPS.length - 1];
    return [l[1], l[2], l[3]];
  }
  function setupDetalle() {
    det.sec = $('#detalle'); det.win = $('#detWin'); det.zoom = $('#detZoom');
    det.legend = $$('#detLegend li'); det.head = $('#detHead'); det.cta = $('#detCta');
    if (!fx && det.sec) det.sec.style.setProperty('--open', 1);
  }
  function updDetalle() {
    if (!fx || !det.sec || !nearView(det.sec, 0)) return;
    const p = prog(det.sec);
    const open = clamp(p / 0.3);
    det.sec.style.setProperty('--open', open.toFixed(4));
    const z = clamp((p - 0.3) / 0.7);
    const [ox, oy, s] = detSample(z);
    const W = det.win.clientWidth, H = det.win.clientHeight;
    const tx = clamp((0.5 - ox * s) * W, W * (1 - s), 0);
    const ty = clamp((0.5 - oy * s) * H, H * (1 - s), 0);
    det.zoom.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${s.toFixed(3)})`;
    det.zoom.style.setProperty('--s', s.toFixed(3));
    const idx = z < 0.5 ? 0 : z < 0.82 ? 1 : 2;
    det.legend.forEach((li, i) => li.classList.toggle('is-on', i === idx));
    if (det.head) det.head.classList.toggle('is-on', open > 0.8);
    if (det.cta) det.cta.classList.toggle('is-on', p > 0.92);
  }

  /* ---------- S6 Colores ---------- */
  function setupColores() {
    const sec = $('#colores');
    if (!sec) return;
    const imgs = $$('.cimg', sec);
    const GROUPS = { azul: [0, 1], indigo: [2, 3], turquesa: [4], arena: [5], marfil: [6], rojo: [7, 8] };
    const MODELS = ['Mayuri', 'Sagar', 'Raatri', 'Nila', 'Pushpa', 'Kesari', 'Chandni', 'Lakshmi', 'Meera'];
    const btns = $$('.sw-btn', sec);
    const nameEl = $('#colName'), modelEl = $('#colModel'), thumbs = $('#thumbs'), cta = $('#colCta');
    let z = 2, curC = 'azul', curImg = 0, touched = false, visible = false;

    function show(i, animate) {
      const im = imgs[i]; if (!im) return;
      curImg = i; z += 1; im.style.zIndex = z;
      if (animate && !reduce) { im.classList.remove('is-new'); void im.offsetWidth; im.classList.add('is-new'); }
      if (modelEl) modelEl.textContent = `Modelo ${MODELS[i]}`;
      $$('button', thumbs).forEach((b) => b.classList.toggle('on', Number(b.dataset.i) === i));
      if (cta) { const btn = btns.find((b) => b.dataset.c === curC); cta.dataset.wa = `Hola Ganeshivaya, quiero este color: ${btn ? btn.dataset.name : ''}. Me gustó el modelo ${MODELS[i]}. ¿Me ayudan con talla y precio?`; if (WHATSAPP) cta.href = wa(cta.dataset.wa); }
    }
    function setColor(c, animate) {
      curC = c;
      const btn = btns.find((b) => b.dataset.c === c);
      btns.forEach((b) => { const on = b === btn; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
      if (btn) { sec.style.setProperty('--tint', btn.dataset.hex); if (nameEl) nameEl.textContent = btn.dataset.name; }
      thumbs.innerHTML = '';
      GROUPS[c].forEach((i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.dataset.i = i; b.setAttribute('aria-label', `Ver modelo ${MODELS[i]}`);
        const im = document.createElement('img'); im.src = imgs[i].getAttribute('src'); im.alt = ''; im.loading = 'lazy'; im.width = 58; im.height = 76;
        b.appendChild(im);
        b.addEventListener('click', () => { touched = true; show(i, true); });
        thumbs.appendChild(b);
      });
      show(GROUPS[c][0], animate);
    }
    btns.forEach((b) => b.addEventListener('click', () => { touched = true; setColor(b.dataset.c, true); }));
    setColor('azul', false);
    const arco = $('#colArco');
    if (arco && 'IntersectionObserver' in window) new IntersectionObserver((es) => es.forEach((e) => { visible = e.isIntersecting; })).observe(arco);
    if (fx) {
      const keys = Object.keys(GROUPS);
      setInterval(() => {
        if (touched || !visible || document.hidden) return;
        setColor(keys[(keys.indexOf(curC) + 1) % keys.length], true);
      }, 5000);
    }
  }

  /* ---------- S7 Bento: spotlight y chat ---------- */
  function setupBento() {
    $$('.bc').forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--mx', `${e.clientX - r.left}px`);
        c.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
    const chat = $('#chat'), b1 = $('#bub1'), b2 = $('#bub2'), bt = $('#bubT');
    if (!chat || !b1 || !b2 || !fx) return;
    const T1 = b1.textContent.trim(), T2 = b2.textContent.trim();
    let vis = false;
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => es.forEach((e) => { vis = e.isIntersecting; })).observe(chat);
    const untilVisible = async () => { while (!vis || document.hidden) await wait(300); };
    const type = async (el, text, ms) => { el.textContent = ''; for (const ch of text) { await untilVisible(); el.textContent += ch; await wait(ms); } };
    (async function loop() {
      for (;;) {
        await untilVisible();
        b1.classList.remove('show'); b2.classList.remove('show'); b1.textContent = ''; b2.textContent = ''; bt.hidden = true;
        await wait(700);
        b1.classList.add('show'); await type(b1, T1, 42);
        await wait(500); bt.hidden = false; await wait(1200); bt.hidden = true;
        b2.classList.add('show'); await type(b2, T2, 34);
        await wait(3400);
      }
    })();
  }

  /* ---------- S8 Cómo pedir: hilo SVG ---------- */
  const st = { box: null, svg: null, base: null, draw: null, needle: null, nodes: [], len: 0, nodeLen: [], built: false };
  function setupPasos() {
    st.box = $('#steps'); st.svg = $('#stepsSvg'); st.base = $('#stepsBase'); st.draw = $('#stepsDraw'); st.needle = $('#stepsNeedle');
    st.nodes = $$('.step__node');
    if (!st.box || !st.draw) return;
    if (!fx) { st.svg.style.display = 'none'; return; }
    buildPasos();
    if ('ResizeObserver' in window) new ResizeObserver(() => buildPasos()).observe(st.box);
  }
  function buildPasos() {
    if (!fx || !st.box) return;
    const R = st.box.getBoundingClientRect();
    if (R.width < 10) return;
    const desktop = window.innerWidth >= 900;
    const x0 = desktop ? R.width / 2 : 22;
    const pts = st.nodes.map((n) => { const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2 - R.left, y: r.top + r.height / 2 - R.top }; });
    st.svg.setAttribute('viewBox', `0 0 ${R.width.toFixed(1)} ${R.height.toFixed(1)}`);
    let d = `M${x0} 0`;
    let prev = { x: x0, y: 0 };
    pts.forEach((p, i) => {
      const sway = (i % 2 ? 1 : -1) * (desktop ? 70 : 16);
      const dy = p.y - prev.y;
      d += ` C${(prev.x + sway).toFixed(1)} ${(prev.y + dy * 0.35).toFixed(1)} ${(p.x - sway).toFixed(1)} ${(p.y - dy * 0.35).toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      prev = p;
    });
    st.base.setAttribute('d', d); st.draw.setAttribute('d', d);
    st.len = st.draw.getTotalLength();
    st.draw.style.strokeDasharray = st.len;
    // longitud del trazo en la que pasa por cada nodo
    st.nodeLen = [];
    let from = 0;
    pts.forEach((p) => {
      let best = from, bd = Infinity;
      for (let l = from; l <= st.len; l += st.len / 500) {
        const q = st.draw.getPointAtLength(l);
        const dd = (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
        if (dd < bd) { bd = dd; best = l; }
      }
      st.nodeLen.push(best); from = best;
    });
    st.built = true; dirty = true;
  }
  function updPasos() {
    if (!fx || !st.built || !nearView(st.box, 200)) return;
    const R = st.box.getBoundingClientRect();
    const p = clamp((vh * 0.62 - R.top) / R.height);
    const L = st.len * p;
    st.draw.style.strokeDashoffset = (st.len - L).toFixed(1);
    const pt = st.draw.getPointAtLength(L);
    st.needle.style.transform = `translate(${pt.x.toFixed(1)}px,${pt.y.toFixed(1)}px)`;
    st.nodes.forEach((n, i) => n.classList.toggle('lit', L >= st.nodeLen[i] - 4 && p > 0.001));
  }

  /* ---------- S9 Historia ---------- */
  function setupHistoria() {
    const wrap = $('.hist__logo'), tilt = $('#histTilt');
    if (wrap && tilt && fx) {
      wrap.addEventListener('pointermove', (e) => {
        const r = tilt.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        tilt.style.transform = `rotateY(${(x * 20).toFixed(1)}deg) rotateX(${(-y * 20).toFixed(1)}deg)`;
      });
      wrap.addEventListener('pointerleave', () => { tilt.style.transform = ''; });
    }
  }
  function updHistoria() {
    if (!fx) return;
    $$('#histWords li').forEach((li) => {
      const r = li.getBoundingClientRect();
      li.classList.toggle('is-lit', r.top + r.height / 2 < vh * 0.62);
    });
  }

  /* ---------- S10 Contacto: formulario y horario ---------- */
  function setupContacto() {
    const form = $('#form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const nombre = $('#fNombre').value.trim();
        const err = $('#errNombre');
        if (!nombre) {
          err.textContent = 'Cuéntame tu nombre para saludarte.';
          $('#fNombre').focus();
          return;
        }
        err.textContent = '';
        const interes = $('#fInteres').value;
        const talla = $('#fTalla').value.trim();
        const msg = $('#fMsg').value.trim();
        let texto = `Hola, soy ${nombre}. Me interesa: ${interes}.`;
        if (talla) texto += ` Mi talla: ${talla}.`;
        if (msg) texto += ` ${msg}`;
        texto += ' Los vi en su página de Ganeshivaya.';
        const note = $('#formNote');
        if (!WHATSAPP) { if (note) note.textContent = 'Por ahora escríbenos por Instagram o correo.'; return; }
        const a = document.createElement('a');
        a.href = wa(texto); a.target = '_blank'; a.rel = 'noopener';
        document.body.appendChild(a); a.click(); a.remove();
        if (note) note.textContent = '¡Listo! Se abrió WhatsApp con tu mensaje.';
      });
    }
    paintHours();
    setInterval(paintHours, 60000);
  }
  function paintHours() {
    const status = $('#status');
    let wd = 0, hr = 12;
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short', hour: 'numeric', hour12: false }).formatToParts(new Date());
      const map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      wd = map[parts.find((p) => p.type === 'weekday').value];
      hr = parseInt(parts.find((p) => p.type === 'hour').value, 10) % 24;
    } catch (e) { const n = new Date(); wd = n.getDay(); hr = n.getHours(); }
    const start = (wd === 1 || wd === 2 || wd === 6) ? 12 : 9;
    const open = hr >= start;
    $$('#hours tr').forEach((tr) => tr.classList.toggle('is-today', Number(tr.dataset.d) === wd));
    if (status) {
      status.classList.toggle('is-closed', !open);
      const s = $('span', status); if (s) s.textContent = open ? 'Atendiendo ahora' : 'Te respondemos al abrir';
    }
  }

  /* ---------- S11 FAQ animado ---------- */
  function setupFaq() {
    $$('#faqList details').forEach((d) => {
      const sum = $('summary', d);
      sum.addEventListener('click', (e) => {
        e.preventDefault();
        if (d.classList.contains('is-open')) {
          d.classList.remove('is-open');
          setTimeout(() => { if (!d.classList.contains('is-open')) d.removeAttribute('open'); }, 580);
        } else {
          d.setAttribute('open', '');
          requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-open')));
        }
      });
    });
  }

  /* ---------- Encabezado, progreso, scrollspy ---------- */
  const spy = { links: [], secs: [] };
  function setupSpy() {
    spy.links = $$('.nav a');
    spy.secs = spy.links.map((a) => $(a.getAttribute('href')));
  }
  function updHeader() {
    const hdr = $('#hdr');
    if (hdr) hdr.classList.toggle('is-scrolled', sy > 40);
    const pb = $('#progress');
    if (pb) pb.style.transform = `scaleX(${clamp(sy / Math.max(1, docH - vh)).toFixed(4)})`;
    let act = -1;
    spy.secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * 0.4) act = i; });
    spy.links.forEach((a, i) => a.classList.toggle('is-active', i === act));
  }

  /* ---------- Cursor y botones magnéticos ---------- */
  const cur = { el: null, label: null, x: 0, y: 0, tx: 0, ty: 0 };
  function setupCursor() {
    if (!finePointer || reduce) return;
    cur.el = $('#cursor'); cur.label = $('#cursorLabel');
    if (!cur.el) return;
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      cur.tx = e.clientX; cur.ty = e.clientY;
      cur.el.classList.add('on');
    });
    document.addEventListener('mouseleave', () => cur.el.classList.remove('on'));
    document.addEventListener('mouseover', (e) => {
      const t = e.target.closest ? e.target : null;
      if (!t) return;
      const v = t.closest('[data-cursor]');
      const b = t.closest('a, button, summary, .sw-btn');
      cur.el.classList.toggle('is-view', !!v && !b);
      cur.el.classList.toggle('is-big', !!b);
      if (cur.label) cur.label.textContent = v && !b ? v.dataset.cursor : '';
    });
    $$('.btn').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = btn.getBoundingClientRect();
        const dx = clamp((e.clientX - (r.left + r.width / 2)) * 0.2, -8, 8);
        const dy = clamp((e.clientY - (r.top + r.height / 2)) * 0.2, -8, 8);
        btn.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.translate = ''; });
    });
  }
  function cursorFrame() {
    if (!cur.el) return;
    cur.x = lerp(cur.x, cur.tx, 0.18); cur.y = lerp(cur.y, cur.ty, 0.18);
    cur.el.style.transform = `translate3d(${cur.x.toFixed(1)}px,${cur.y.toFixed(1)}px,0)`;
  }

  /* ---------- Botón flotante de WhatsApp: globo ---------- */
  function setupFloat() {
    const b = $('#waBubble');
    if (!b || !WHATSAPP) return;
    setTimeout(() => b.classList.add('is-on'), 6000);
    setTimeout(() => b.classList.remove('is-on'), 11000);
  }

  /* ---------- Bucle principal ---------- */
  let last = performance.now();
  let lastY = window.scrollY;
  function update() {
    updHeader();
    geoReveal();
    updManifiesto();
    updColeccion();
    updDetalle();
    updPasos();
    updHistoria();
  }
  function loop(t) {
    const dt = Math.min(64, t - last); last = t;
    const y = window.scrollY;
    velSmooth = lerp(velSmooth, y - lastY, 0.12); lastY = y;
    if (y !== sy) { sy = y; dirty = true; }
    if (dirty) { dirty = false; update(); }
    if (fx) {
      cursorFrame();
      heroFrame(t, dt);
      mqFrame(dt);
      dusts.forEach((d) => d.frame(t, dt));
    }
    requestAnimationFrame(loop);
  }

  /* ---------- Medidas y resize ---------- */
  let rzT = 0;
  function onResize() {
    clearTimeout(rzT);
    rzT = setTimeout(() => {
      vw = window.innerWidth; vh = window.innerHeight;
      docH = document.documentElement.scrollHeight;
      layoutColeccion(); measureMarquee(); buildPasos();
      dusts.forEach((d) => d.resize());
      dirty = true;
    }, 120);
  }

  /* ---------- Inicio ---------- */
  function init() {
    wireWhatsApp();
    menu();
    setupReveal();
    setupHero();
    setupManifiesto();
    setupMarquee();
    setupMundos();
    setupColeccion();
    setupDetalle();
    setupColores();
    setupBento();
    setupPasos();
    setupHistoria();
    setupContacto();
    setupFaq();
    setupSpy();
    setupCursor();
    setupFloat();
    dust($('#dust1'), { count: 70, mobile: 28, rgb: '185,128,45' });
    dust($('#dust2'), { count: 70, mobile: 28, rgb: '240,200,110' });
    window.addEventListener('scroll', () => { dirty = true; }, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('load', () => { docH = document.documentElement.scrollHeight; layoutColeccion(); measureMarquee(); buildPasos(); dirty = true; });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layoutColeccion(); measureMarquee(); buildPasos(); dirty = true; });
    if (fx && 'ResizeObserver' in window && col.track) new ResizeObserver(() => { layoutColeccion(); dirty = true; }).observe(col.track);
    requestAnimationFrame(loop);
  }

  loader();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
