(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const WA = '923293433000', MAIL = 'support@zutalix.com';
  const on = (el, ev, fn, o) => el && el.addEventListener(ev, fn, o);

  /* Strip control chars and angle brackets; collapse whitespace; cap length */
  const clean = (v, max = 200) => String(v == null ? '' : v)
    .replace(/[\u0000-\u001F\u007F<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

  $('#yr').textContent = new Date().getFullYear();

  /* ---------- Nav ---------- */
  const nav = $('#nav'), links = $('#links'), burger = $('#burger');
  function setMenu(open) {
    burger.classList.toggle('open', open);
    links.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  on(burger, 'click', () => setMenu(!links.classList.contains('open')));
  $$('a', links).forEach(a => on(a, 'click', () => setMenu(false)));
  on(document, 'keydown', e => { if (e.key === 'Escape' && links.classList.contains('open')) { setMenu(false); burger.focus(); } });
  on(window, 'resize', () => { if (innerWidth > 820) setMenu(false); });

  /* ---------- Scroll (single rAF-throttled handler) ---------- */
  const progress = $('#progress'), steps = $('#steps'), threadFill = $('#threadFill'), toTop = $('#toTop');
  const parallax = $$('.hero-visual');
  let ticking = false;
  function onScroll() {
    ticking = false;
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('scrolled', y > 40);
    progress.style.transform = `scaleX(${h > 0 ? Math.min(1, y / h) : 0})`;
    toTop.classList.toggle('show', y > 900);
    const r = steps.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) {
      threadFill.style.transform = `scaleY(${Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height))})`;
    }
    if (!reduce && y < innerHeight * 1.2) parallax.forEach(v => { v.style.translate = `0 ${y * -.07}px`; });
  }
  on(window, 'scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  on(toTop, 'click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
  onScroll();

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$('.reveal');
  reveals.forEach(el => { if (el.dataset.d) el.style.setProperty('--d', el.dataset.d + 'ms'); });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: .12, rootMargin: '0px 0px -5% 0px' });
    reveals.forEach(el => io.observe(el));
  } else reveals.forEach(el => el.classList.add('in'));

  /* ---------- Scroll-spy ---------- */
  const spy = $$('a[href^="#"]', links);
  if ('IntersectionObserver' in window) {
    const map = new Map(spy.map(a => [a.getAttribute('href').slice(1), a]));
    const so = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) spy.forEach(a => a.setAttribute('aria-current', String(a === map.get(e.target.id))));
    }), { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) so.observe(s); });
  }

  /* ---------- Hero counters ---------- */
  function countUp(el) {
    const target = +el.dataset.count, suffix = el.dataset.suffix || '';
    if (reduce) { el.textContent = target + suffix; return; }
    const t0 = performance.now(), dur = 1800;
    (function tick(t) {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 4))) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }
  setTimeout(() => $$('[data-count]').forEach(countUp), 700);

  /* ---------- Hero canvas: floating tissue sheets ---------- */
  const hero = $('#home'), cv = $('#bg'), ctx = cv.getContext('2d');
  if (typeof ctx.roundRect !== 'function') ctx.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
  let W = 0, H = 0, DPR = 1, sheets = [], mouse = { x: -999, y: -999 }, running = false, heroVisible = true;
  const makeSheet = init => {
    const s = 40 + Math.random() * 90;
    return {
      x: Math.random() * W, y: init ? Math.random() * H : H + s, s, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .006,
      vy: .15 + Math.random() * .4, ph: Math.random() * 6.28, sw: .5 + Math.random() * 1.2, a: .25 + Math.random() * .4, gold: Math.random() < .12
    };
  };
  function resize() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    const r = hero.getBoundingClientRect(); W = r.width; H = r.height;
    cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    sheets = Array.from({ length: Math.round(Math.min(24, Math.max(8, W / 65))) }, () => makeSheet(true));
    if (reduce) { ctx.clearRect(0, 0, W, H); sheets.forEach(s => drawSheet(s, 0)); }
  }
  function drawSheet(s, t) {
    const w = s.s, flap = Math.sin(t * .0015 + s.ph) * .35;
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot); ctx.scale(1, 1 - Math.abs(flap) * .5); ctx.globalAlpha = s.a;
    const r = w * .12, g = ctx.createLinearGradient(-w / 2, -w / 2, w / 2, w / 2);
    if (s.gold) { g.addColorStop(0, 'rgba(201,162,75,.55)'); g.addColorStop(1, 'rgba(201,162,75,.15)'); }
    else { g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,.35)'); }
    ctx.beginPath(); ctx.roundRect(-w / 2, -w / 2, w, w, r); ctx.fillStyle = g;
    ctx.shadowColor = 'rgba(33,45,74,.12)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8; ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.setLineDash([2, 5]); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(33,45,74,.18)';
    ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -w / 2 + 8, w - 16, w - 16, r * .6); ctx.stroke(); ctx.restore();
  }
  function loop(t) {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);
    for (const s of sheets) {
      s.y -= s.vy; s.x += Math.sin(t * .0006 * s.sw + s.ph) * .6; s.rot += s.vr;
      const dx = s.x - mouse.x, dy = s.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 170 && d > 0) { const f = (170 - d) / 170; s.x += dx / d * f * 3.2; s.y += dy / d * f * 3.2; s.rot += f * .02; }
      if (s.y < -s.s) Object.assign(s, makeSheet(false), { x: Math.random() * W });
      drawSheet(s, t);
    }
    requestAnimationFrame(loop);
  }
  function syncCanvas() {
    const should = !reduce && heroVisible && !document.hidden;
    if (should && !running) { running = true; requestAnimationFrame(loop); } else if (!should) running = false;
  }
  let rz; on(window, 'resize', () => { clearTimeout(rz); rz = setTimeout(resize, 150); });
  resize();
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { heroVisible = e[0].isIntersecting; syncCanvas(); }).observe(hero);
  on(document, 'visibilitychange', syncCanvas);
  syncCanvas();

  /* ---------- Hero slider + tilt ---------- */
  const slides = $$('.hslide'), dots = $$('#hDots button'), cards = $$('.hero-card'), badges = $$('.float-badge');
  let cur = 0, timer = null;
  function go(i) {
    cur = (i + slides.length) % slides.length;
    slides.forEach((s, n) => s.classList.toggle('active', n === cur));
    dots.forEach((d, n) => { d.classList.toggle('on', n === cur); d.setAttribute('aria-current', String(n === cur)); });
  }
  const stop = () => { clearInterval(timer); timer = null; };
  const auto = () => { stop(); if (!reduce && !document.hidden) timer = setInterval(() => go(cur + 1), 6500); };
  on($('#hNext'), 'click', () => { go(cur + 1); auto(); });
  on($('#hPrev'), 'click', () => { go(cur - 1); auto(); });
  dots.forEach((d, n) => on(d, 'click', () => { go(n); auto(); }));
  on(hero, 'mouseenter', stop);
  on(hero, 'focusin', stop);
  on(hero, 'mouseleave', () => { mouse.x = mouse.y = -999; cards.forEach(c => { c.style.transform = ''; }); badges.forEach(b => { b.style.translate = ''; }); auto(); });
  on(document, 'visibilitychange', auto);
  let tx = 0, ty = 0;
  on(hero, 'touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  on(hero, 'touchend', e => {
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { go(cur + (dx < 0 ? 1 : -1)); auto(); }
  }, { passive: true });
  on(hero, 'mousemove', e => {
    const r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    if (reduce || !finePointer) return;
    const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
    cards.forEach(c => { c.style.transform = `rotate(2deg) rotateY(${nx * 10}deg) rotateX(${-ny * 10}deg)`; });
    badges.forEach((b, i) => { b.style.translate = `${nx * (i ? -30 : 30)}px 0`; });
  });
  auto();

  /* ---------- Custom cursor (rAF only while moving) ---------- */
  if (finePointer) {
    const c = $('#cursor'), d = $('#cursorDot');
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0;
    const follow = () => {
      cx += (x - cx) * .18; cy += (y - cy) * .18;
      c.style.transform = `translate(${cx}px,${cy}px)`;
      raf = (Math.abs(x - cx) + Math.abs(y - cy) > .3) ? requestAnimationFrame(follow) : 0;
    };
    on(window, 'mousemove', e => {
      x = e.clientX; y = e.clientY; c.classList.add('on'); d.classList.add('on');
      d.style.transform = `translate(${x}px,${y}px)`; if (!raf) raf = requestAnimationFrame(follow);
    }, { passive: true });
    on(document, 'mouseover', e => c.classList.toggle('hover', !!e.target.closest('a,button,input,select,textarea,.slide')));
    on(document.documentElement, 'mouseleave', () => { c.classList.remove('on'); d.classList.remove('on'); });
  }

  /* ---------- Magnetic buttons + tilt cards ---------- */
  if (finePointer && !reduce) {
    $$('.magnetic').forEach(el => {
      on(el, 'mousemove', e => { const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .32}px)`; });
      on(el, 'mouseleave', () => { el.style.transform = ''; });
    });
    $$('.tilt').forEach(el => {
      on(el, 'mousemove', e => {
        const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', px * 100 + '%'); el.style.setProperty('--my', py * 100 + '%');
        el.style.transform = `perspective(800px) rotateY(${(px - .5) * 10}deg) rotateX(${(.5 - py) * 10}deg) translateY(-6px)`;
      });
      on(el, 'mouseleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- Product slider + drag ---------- */
  const slider = $('#slider'), bar = $('#sliderBar');
  const stepW = () => $('.slide', slider).offsetWidth + 24;
  const smooth = reduce ? 'auto' : 'smooth';
  on($('#next'), 'click', () => slider.scrollBy({ left: stepW(), behavior: smooth }));
  on($('#prev'), 'click', () => slider.scrollBy({ left: -stepW(), behavior: smooth }));
  on(slider, 'keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); slider.scrollBy({ left: stepW(), behavior: smooth }); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); slider.scrollBy({ left: -stepW(), behavior: smooth }); }
  });
  function updateBar() {
    const max = slider.scrollWidth - slider.clientWidth, w = Math.max(15, slider.clientWidth / slider.scrollWidth * 100);
    bar.style.width = w + '%'; bar.style.marginLeft = (max > 0 ? slider.scrollLeft / max * (100 - w) : 0) + '%';
  }
  on(slider, 'scroll', updateBar, { passive: true }); on(window, 'resize', updateBar); updateBar();
  let down = false, sx = 0, sl = 0, moved = false;
  on(slider, 'pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; down = true; moved = false; sx = e.clientX; sl = slider.scrollLeft; });
  on(window, 'pointermove', e => {
    if (!down) return; const dx = e.clientX - sx;
    if (Math.abs(dx) > 5) { moved = true; slider.classList.add('drag'); }
    if (moved) slider.scrollLeft = sl - dx;
  });
  on(window, 'pointerup', () => { if (!down) return; down = false; slider.classList.remove('drag'); });

  /* ---------- Lightbox ---------- */
  const lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap'), items = $$('.ph', slider);
  let li = 0;
  function show(i) {
    li = (i + items.length) % items.length;
    const b = items[li];
    lbImg.src = b.dataset.src; lbImg.alt = $('img', b).alt; lbCap.textContent = b.dataset.cap || '';
  }
  items.forEach((b, i) => on(b, 'click', () => {
    if (moved) { moved = false; return; }
    show(i); if (typeof lb.showModal === 'function') { lb.showModal(); document.body.style.overflow = 'hidden'; }
  }));
  const closeLb = () => { lb.close(); };
  on(lb, 'close', () => { document.body.style.overflow = ''; });
  on($('#lbX'), 'click', closeLb);
  on($('#lbPrev'), 'click', () => show(li - 1));
  on($('#lbNext'), 'click', () => show(li + 1));
  on(lb, 'click', e => { if (e.target === lb) closeLb(); });
  on(lb, 'keydown', e => { if (e.key === 'ArrowLeft') show(li - 1); if (e.key === 'ArrowRight') show(li + 1); });

  /* ---------- Bulk calculator ---------- */
  const qty = $('#qty'), digits = $('#digits'), discNum = $('#discNum'), tierEls = $$('#tiers span');
  const tiers = tierEls.map(t => ({ min: +t.dataset.min, pct: +t.dataset.pct }));
  let cols = [], discShown = 0, lastPct = -1, calcSeen = false;
  const fmt = n => n.toLocaleString('en-US');
  function buildDigits(str) {
    digits.textContent = ''; cols = [];
    [...str].forEach(ch => {
      const wrap = document.createElement('span'); wrap.className = 'digit' + (ch === ',' ? ' comma' : '');
      const col = document.createElement('span'); col.className = 'col';
      if (ch === ',') { const s = document.createElement('span'); s.textContent = ','; col.appendChild(s); cols.push(null); }
      else { for (let n = 0; n < 10; n++) { const s = document.createElement('span'); s.textContent = n; col.appendChild(s); } cols.push(col); }
      wrap.appendChild(col); digits.appendChild(wrap);
    });
  }
  function setDigits(n) {
    const str = fmt(n);
    if (cols.length !== str.length) buildDigits(str);
    [...str].forEach((ch, i) => { if (cols[i]) cols[i].style.transform = `translateY(${-(+ch) * 1.1}em)`; });
  }
  function animateDisc(to) {
    const from = discShown, t0 = performance.now();
    if (reduce) { discShown = to; discNum.textContent = to; return; }
    (function tick(t) {
      const p = Math.min(1, (t - t0) / 600);
      discShown = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))); discNum.textContent = discShown;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }
  function update() {
    const v = +qty.value;
    qty.style.setProperty('--p', ((v - qty.min) / (qty.max - qty.min) * 10) + '%');
    setDigits(v);
    let pct = 0, idx = -1; tiers.forEach((t, i) => { if (v >= t.min) { pct = t.pct; idx = i; } });
    tierEls.forEach((el, i) => el.classList.toggle('active', i === idx));
    if (pct !== lastPct) { animateDisc(pct); lastPct = pct; }
    qty.setAttribute('aria-valuetext', `${fmt(v)} cartons, ${pct}% discount`);
    const msg = `Hello Zutalix, I want a bulk order quote for ${fmt(v)} cartons.` + (pct ? ` (${pct}% bulk discount)` : '');
    $('#quoteBtn').href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
  }
  const step = d => { qty.value = Math.min(+qty.max, Math.max(+qty.min, +qty.value + d)); update(); };
  on(qty, 'input', update); on($('#plus'), 'click', () => step(10)); on($('#minus'), 'click', () => step(-10));
  buildDigits(fmt(+qty.value)); setDigits(0);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { calcSeen = true; setTimeout(update, 250); o.disconnect(); } }, { threshold: .35 }).observe($('#calc'));
  } else update();

  /* ---------- Countdown (auto-rolls to next month end) ---------- */
  const monthEnd = () => { const d = new Date(); d.setMonth(d.getMonth() + 1, 1); d.setHours(0, 0, 0, 0); return d; };
  let end = monthEnd();
  const pad = n => String(n).padStart(2, '0'), cd = { d: $('#cd-d'), h: $('#cd-h'), m: $('#cd-m'), s: $('#cd-s') };
  function tick() {
    let s = Math.floor((end - Date.now()) / 1000);
    if (s <= 0) { end = monthEnd(); s = Math.floor((end - Date.now()) / 1000); }
    cd.d.textContent = pad(Math.floor(s / 86400)); s %= 86400;
    cd.h.textContent = pad(Math.floor(s / 3600)); s %= 3600;
    cd.m.textContent = pad(Math.floor(s / 60)); cd.s.textContent = pad(s % 60);
  }
  tick(); setInterval(() => { if (!document.hidden) tick(); }, 1000);

  /* ---------- Quote form (validated, sanitised, WhatsApp / email) ---------- */
  const form = $('#form'), status = $('#status');
  let lastSend = 0;
  const say = (msg, ok) => { status.textContent = msg; status.className = 'status ' + (ok ? 'ok' : 'bad'); };
  function collect() {
    const f = new FormData(form);
    return {
      hp: clean(f.get('website')),
      name: clean(f.get('name'), 60), phone: clean(f.get('phone'), 20), city: clean(f.get('city'), 40),
      email: clean(f.get('email'), 80), product: clean(f.get('product'), 30), ply: clean(f.get('ply'), 20),
      emboss: clean(f.get('emboss'), 30), pack: clean(f.get('pack'), 30), qty: clean(f.get('qty'), 9), msg: clean(f.get('msg'), 500)
    };
  }
  function validate(d) {
    const bad = [];
    if (d.name.length < 2) bad.push('name');
    if (!/^\+?[0-9 ()\-]{7,20}$/.test(d.phone) || d.phone.replace(/\D/g, '').length < 7) bad.push('phone');
    if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) bad.push('email');
    if (d.qty && !/^[1-9][0-9]{0,6}$/.test(d.qty)) bad.push('qty');
    ['name', 'phone', 'email', 'qty'].forEach(k => form.elements[k].setAttribute('aria-invalid', String(bad.includes(k))));
    if (bad.length) { form.elements[bad[0]].focus(); say('Please check the highlighted field' + (bad.length > 1 ? 's' : '') + '.', false); }
    return !bad.length;
  }
  function body(d) {
    return [
      'Hello Zutalix, I would like a quote.',
      `Name: ${d.name}`, `Phone: ${d.phone}`,
      d.city && `City: ${d.city}`, d.email && `Email: ${d.email}`,
      d.product && `Product: ${d.product}`, d.ply && `Ply: ${d.ply}`,
      d.emboss && `Embossing: ${d.emboss}`, d.pack && `Packaging: ${d.pack}`,
      d.qty && `Quantity: ${fmt(+d.qty)} cartons`, d.msg && `Message: ${d.msg}`
    ].filter(Boolean).join('\n');
  }
  function submit(kind) {
    const d = collect();
    if (d.hp) { say('Thank you! We will respond within 24 hours.', true); form.reset(); return; } // honeypot: silently drop bots
    if (!validate(d)) return;
    if (Date.now() - lastSend < 8000) { say('Please wait a few seconds before sending again.', false); return; }
    lastSend = Date.now();
    const url = kind === 'mail'
      ? `mailto:${MAIL}?subject=${encodeURIComponent('Quote request from ' + d.name)}&body=${encodeURIComponent(body(d))}`
      : `https://wa.me/${WA}?text=${encodeURIComponent(body(d))}`;
    if (kind === 'mail') location.href = url; else window.open(url, '_blank', 'noopener,noreferrer');
    say(kind === 'mail' ? 'Opening your email app…' : 'Opening WhatsApp… we will respond within 24 hours.', true);
  }
  on(form, 'submit', e => { e.preventDefault(); submit('wa'); });
  on($('#mailBtn'), 'click', () => submit('mail'));
  on(form, 'input', e => { if (e.target.getAttribute('aria-invalid') === 'true') e.target.setAttribute('aria-invalid', 'false'); });

  /* Product tiles prefill the quote form */
  $$('.tile').forEach(t => on(t, 'click', () => {
    const sel = form.elements.product, v = t.dataset.product;
    const map = { 'Napkins': 'Napkins', 'Kitchen Towel': 'Kitchen Towel', 'Toilet Roll': 'Toilet Roll' };
    if (map[v]) sel.value = map[v];
  }));
})();
