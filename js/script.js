/* ==========================================================================
   Rishana & Hadi — wedding invitation
   GSAP + ScrollTrigger (local). No build step.
   ========================================================================== */
(function () {
'use strict';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const rand = (a, b) => a + Math.random() * (b - a);

const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

const WEDDING = Date.parse('2027-01-15T18:00:00+05:30');     // 6:00 PM IST
const WEDDING_END = Date.parse('2027-01-15T21:00:00+05:30'); // 9:00 PM IST, end of the event (matches the .ics)

/* ------------------------------------------------------------------ */
/* Ambient golden sparkles                                             */
/* ------------------------------------------------------------------ */
function makeSparkles(field, n) {
  const frag = document.createDocumentFragment();
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i');
    s.className = 'sp';
    s.style.setProperty('--x', rand(4, 94).toFixed(1) + '%');
    s.style.setProperty('--y', rand(3, 96).toFixed(1) + '%');
    s.style.setProperty('--s', rand(6, 13).toFixed(1) + 'px');
    s.style.setProperty('--d', rand(3.4, 6.4).toFixed(2) + 's');
    s.style.setProperty('--t', '-' + rand(0, 6).toFixed(2) + 's');
    frag.appendChild(s);
  }
  field.appendChild(frag);
}
function initSparkles() {
  if (reduce) return;
  $$('[data-sparkles]').forEach((f) => makeSparkles(f, parseInt(f.dataset.sparkles, 10) || 8));
}

/* ------------------------------------------------------------------ */
/* Music                                                               */
/* ------------------------------------------------------------------ */
const bgm = $('#bgm');
const musicBtn = $('#musicBtn');
const MUSIC_VOL = 0.7;
let musicWanted = false;

function setMusicUi(on) {
  musicBtn.setAttribute('aria-pressed', String(on));
  musicBtn.setAttribute('aria-label', on ? 'Turn the music off' : 'Turn the music on');
}
function playMusic() {
  musicWanted = true;
  setMusicUi(true);
  bgm.volume = 0;
  const p = bgm.play(); // must run inside the tap handler for iOS / Android
  const fade = () => gsap.to(bgm, { volume: MUSIC_VOL, duration: 2.5, ease: 'power1.out' });
  if (p && p.then) p.then(fade).catch(() => { musicWanted = false; setMusicUi(false); });
  else fade();
}
function pauseMusic() {
  musicWanted = false;
  setMusicUi(false);
  gsap.to(bgm, { volume: 0, duration: 0.5, onComplete: () => bgm.pause() });
}
musicBtn.addEventListener('click', () => (musicWanted ? pauseMusic() : playMusic()));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) bgm.pause();
  else if (musicWanted) bgm.play().catch(() => {});
});
// Quietly warm the audio file once the page has loaded, so it starts instantly on tap
window.addEventListener('load', () => setTimeout(() => {
  if (!musicWanted && bgm.preload !== 'auto') { bgm.preload = 'auto'; try { bgm.load(); } catch (e) {} }
}, 2500));

/* ------------------------------------------------------------------ */
/* Floating rose petals (single lightweight canvas)                    */
/* ------------------------------------------------------------------ */
const Petals = (function () {
  const canvas = $('#petals');
  if (!canvas || reduce) return { start() {} };
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, running = false, last = 0, list = [];
  const COUNT = () => (window.innerWidth < 600 ? 11 : 15);

  const gRed = ctx.createLinearGradient(0, -1, 0, 1);
  gRed.addColorStop(0, '#A12439'); gRed.addColorStop(0.55, '#7B1426'); gRed.addColorStop(1, '#4F0A18');
  const gIvory = ctx.createLinearGradient(0, -1, 0, 1);
  gIvory.addColorStop(0, '#FFFBF1'); gIvory.addColorStop(0.6, '#F3E6CF'); gIvory.addColorStop(1, '#DCC7A2');

  function size() {
    const r = canvas.getBoundingClientRect();
    W = r.width; H = r.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function make(initial) {
    return {
      x: rand(0, W), y: initial ? rand(-H * 0.1, H) : rand(-50, -12),
      s: rand(7, 13), vy: rand(20, 42), vx: rand(-6, 9),
      sw: rand(10, 30), sf: rand(0.5, 1.1), ph: rand(0, 6.28),
      r: rand(0, 6.28), vr: rand(-1.1, 1.1), fl: rand(0, 6.28), vf: rand(1.2, 2.6),
      red: Math.random() < 0.55, a: rand(0.6, 0.88),
    };
  }
  function draw(p) {
    ctx.save();
    ctx.translate(p.x + Math.sin(p.ph) * p.sw, p.y);
    ctx.rotate(p.r);
    ctx.scale(p.s * 0.78, p.s * (0.32 + 0.68 * Math.abs(Math.cos(p.fl))));
    ctx.globalAlpha = p.a;
    ctx.fillStyle = p.red ? gRed : gIvory;
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.bezierCurveTo(0.95, -0.7, 0.85, 0.55, 0, 1);
    ctx.bezierCurveTo(-0.85, 0.55, -0.95, -0.7, 0, -1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  function frame(t) {
    if (!running) return;
    const dt = Math.min((t - last) / 1000 || 0.016, 0.05); last = t;
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      p.y += p.vy * dt; p.x += p.vx * dt; p.ph += p.sf * dt; p.r += p.vr * dt; p.fl += p.vf * dt;
      if (p.y > H + 24 || p.x < -60 || p.x > W + 60) list[i] = make(false);
      draw(list[i]);
    }
    requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', () => {
    if (!running) return;
    if (!document.hidden) { last = performance.now(); requestAnimationFrame(frame); }
  });
  let rz;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (running) size(); }, 150); });
  return {
    start() {
      if (running) return;
      size();
      list = Array.from({ length: COUNT() }, () => make(true));
      running = true; last = performance.now();
      gsap.to(canvas, { opacity: 1, duration: 2.4, ease: 'power1.out' });
      requestAnimationFrame(frame);
    },
  };
})();

/* ------------------------------------------------------------------ */
/* Opening gate                                                        */
/* ------------------------------------------------------------------ */
const gate = $('#gate');
const openBtn = $('#openBtn');
const main = $('#top');
let opened = false;

function gateIntro() {
  const items = $$('[data-in]', gate);
  const names = $$('[data-name]', gate);
  if (reduce) { gsap.set([items, names], { opacity: 1, clipPath: 'none' }); return; }
  const tl = gsap.timeline({ defaults: { ease: 'power2.out' }, delay: 0.15 });
  tl.fromTo('.gate-mono', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 1.6 }, 0)
    .fromTo('.gate-kicker', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 1.4 }, 0.5)
    .fromTo(names[0], { opacity: 0, clipPath: 'inset(-40% 100% -40% -12%)' }, { opacity: 1, clipPath: 'inset(-40% -12% -40% -12%)', duration: 2.1, ease: 'power2.inOut' }, 0.9)
    .fromTo('.gn-amp', { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 1.2 }, 1.9)
    .fromTo(names[1], { opacity: 0, clipPath: 'inset(-40% 100% -40% -12%)' }, { opacity: 1, clipPath: 'inset(-40% -12% -40% -12%)', duration: 1.7, ease: 'power2.inOut' }, 2.15)
    .fromTo('.gate-date', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 1.4 }, 3.0)
    .fromTo('.open-btn', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 1.3 }, 3.5);
}

function heroIn() {
  const sec = $('#invite');
  const bis = $('.bismillah', sec), q = $('.quote', sec), nm = $$('[data-name]', sec), amp = $('.amp-gold', sec);
  const orn = $('.orn', sec), date = $('.date-line', sec), hint = $('.scroll-ind', sec);
  if (reduce) { gsap.set([bis, q, amp, orn, date, hint], { opacity: 1 }); return; }
  const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
  tl.fromTo(bis, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 1.4 }, 0)
    .fromTo(q, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1.6 }, 0.3)
    .fromTo(nm[0], { opacity: 0, clipPath: 'inset(-40% 100% -40% -12%)' }, { opacity: 1, clipPath: 'inset(-40% -12% -40% -12%)', duration: 2.2, ease: 'power2.inOut' }, 0.45)
    .fromTo(amp, { autoAlpha: 0, scale: 0.85 }, { autoAlpha: 1, scale: 1, duration: 1.2 }, 1.5)
    .fromTo(nm[1], { opacity: 0, clipPath: 'inset(-40% 100% -40% -12%)' }, { opacity: 1, clipPath: 'inset(-40% -12% -40% -12%)', duration: 1.8, ease: 'power2.inOut' }, 1.75)
    .fromTo(orn, { autoAlpha: 0, scaleX: 0.5 }, { autoAlpha: 1, scaleX: 1, duration: 1.3 }, 2.6)
    .fromTo(date, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 1.4 }, 2.9)
    .fromTo(hint, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.4 }, 3.8);
}

function showChrome() {
  musicBtn.hidden = false;
  if (!reduce) {
    gsap.fromTo(musicBtn, { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 1, delay: 0.3, ease: 'back.out(1.6)' });
  }
}

function finishOpen() {
  gate.hidden = true;
  gate.setAttribute('aria-hidden', 'true');
  main.inert = false;
  root.classList.remove('is-locked');
  ScrollTrigger.refresh();
}

function openInvitation() {
  if (opened) return;
  opened = true;
  openBtn.disabled = true;
  playMusic(); // synchronous inside the user gesture → audio is allowed on iOS/Android
  main.inert = false;

  if (reduce) {
    root.classList.remove('is-locked');
    gsap.to(gate, { autoAlpha: 0, duration: 0.5, onComplete: finishOpen });
    showChrome(); heroIn();
    return;
  }

  gate.classList.add('is-opening');
  // Double doors part from the centre, revealing the champagne invitation behind them
  const tl = gsap.timeline({ onComplete: finishOpen });
  tl.to('.gate-in', { autoAlpha: 0, y: -12, duration: 0.9, ease: 'power2.in' }, 0)
    .to('.seam', { autoAlpha: 1, duration: 0.5 }, 0.3)
    .to('.seam', { autoAlpha: 0, duration: 0.8 }, 1.0)
    .to('.door--l', { xPercent: -100, duration: 2.5, ease: 'power3.inOut' }, 0.75)
    .to('.door--r', { xPercent: 100, duration: 2.5, ease: 'power3.inOut' }, 0.75)
    .fromTo('#invite .sec-bg', { scale: 1.1 }, { scale: 1, duration: 3.4, ease: 'power2.out' }, 0.75)
    .add(() => { showChrome(); Petals.start(); heroIn(); }, 2.0)
    .add(() => { root.classList.remove('is-locked'); }, 2.6)
    .to(gate, { autoAlpha: 0, duration: 0.2 }, 3.3);
}
openBtn.addEventListener('click', openInvitation);

/* ------------------------------------------------------------------ */
/* Scroll reveals, parallax                                            */
/* ------------------------------------------------------------------ */
function initScroll() {
  if (reduce) return;

  $$('[data-group]').forEach((group) => {
    const items = $$('.rv', group);
    if (!items.length) return;
    const dur = parseFloat(group.dataset.dur) || 1.5;
    const stagger = parseFloat(group.dataset.stagger) || 0.3;
    gsap.fromTo(items, { autoAlpha: 0, y: 20 }, {
      autoAlpha: 1, y: 0, duration: dur, stagger, ease: 'power2.out',
      scrollTrigger: { trigger: group, start: group.dataset.start || 'top 80%', once: true },
    });
  });

  // gold dividers on the section seams open out as they come into view
  $$('.join').forEach((join) => {
    const orn = $('.orn', join);
    gsap.timeline({ scrollTrigger: { trigger: join, start: 'top 92%', once: true } })
      .fromTo(join, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2, ease: 'power1.out' }, 0)
      .fromTo(orn, { scaleX: 0.5 }, { scaleX: 1, duration: 1.4, ease: 'power2.out' }, 0);
  });

  // slow floral parallax (backgrounds + rose cut-outs)
  $$('.sec-bg').forEach((bg) => {
    gsap.fromTo(bg, { yPercent: -3 }, {
      yPercent: 3, ease: 'none',
      scrollTrigger: { trigger: bg.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
  $$('.rose[data-speed]').forEach((rose) => {
    const sp = parseFloat(rose.dataset.speed) || 10;
    gsap.fromTo(rose, { y: -sp }, {
      y: sp, ease: 'none',
      scrollTrigger: { trigger: rose.closest('.sec'), start: 'top bottom', end: 'bottom top', scrub: 0.8 },
    });
  });
}

function initScrollHint() {
  const hint = $('.scroll-ind');
  if (!hint) return;
  hint.addEventListener('click', (e) => {
    e.preventDefault();
    const t = document.getElementById('couple');
    if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });
}

/* ------------------------------------------------------------------ */
/* Countdown — real time, Asia/Kolkata (UTC+05:30), never negative     */
/* ------------------------------------------------------------------ */
(function countdown() {
  const el = { d: $('#cd-d'), h: $('#cd-h'), m: $('#cd-m'), s: $('#cd-s') };
  const box = $('#count'), done = $('#countDone'), foot = $('.count-foot'), bridge = $('#countBridge');
  const pad = (n) => String(n).padStart(2, '0');
  const TEXT_DAY = 'Today is the day!';
  const TEXT_AFTER = 'Thank you for celebrating with us';
  let timer = null;

  // Gentle tick on the seconds tile: the new number settles in from just above.
  // Reduced-motion visitors keep a static number.
  const canTick = !reduce && typeof el.s.animate === 'function';
  function tick() {
    if (!canTick || document.hidden) return;
    el.s.animate(
      [{ opacity: 0.25, transform: 'translateY(-0.2em)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 520, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)' }
    );
  }

  function showEnd(after) {
    el.d.textContent = el.h.textContent = el.m.textContent = el.s.textContent = '00';
    box.classList.add('is-done');
    const text = after ? TEXT_AFTER : TEXT_DAY;
    if (done.textContent !== text) done.textContent = text;
    done.classList.toggle('is-after', after);
    done.hidden = false;
    if (bridge) bridge.hidden = true;
    if (foot) foot.hidden = true;
  }

  function render() {
    const now = Date.now();
    const diff = WEDDING - now;
    if (diff <= 0) { showEnd(now >= WEDDING_END); return false; }
    const t = Math.floor(diff / 1000);
    el.d.textContent = pad(Math.floor(t / 86400));
    el.h.textContent = pad(Math.floor((t % 86400) / 3600));
    el.m.textContent = pad(Math.floor((t % 3600) / 60));
    const s = pad(t % 60);
    if (el.s.textContent !== s) {
      const first = el.s.dataset.ready !== '1';
      el.s.textContent = s;
      el.s.dataset.ready = '1';
      if (!first) tick();
    }
    return true;
  }
  function loop() {
    clearTimeout(timer);
    if (render()) {
      timer = setTimeout(loop, 1000 - (Date.now() % 1000) + 8); // stay aligned to real seconds
    } else if (Date.now() < WEDDING_END) {
      // during the celebration: switch to the thank-you line once the event ends
      timer = setTimeout(loop, Math.min(WEDDING_END - Date.now() + 50, 2147483000));
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { clearTimeout(timer); }
    else { clearTimeout(timer); loop(); }
  });
  loop();
})();

/* ------------------------------------------------------------------ */
/* Scratch-to-reveal date card (canvas + pointer events)               */
/* ------------------------------------------------------------------ */
(function scratch() {
  const card = $('#scratchCard');
  const canvas = $('#scratchCanvas');
  const revealBtn = $('#revealBtn');
  const status = $('#scratchStatus');
  const burst = $('#burst');
  if (!card || !canvas) return;
  const ctx = canvas.getContext('2d');

  const CELL = 12, THRESHOLD = 0.46;
  let w = 0, h = 0, cols = 0, rows = 0, cells, touched = 0, total = 1;
  let drawing = false, last = null, done = false, brush = 24;

  function rrect(x, y, ww, hh, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + ww, y, x + ww, y + hh, r); ctx.arcTo(x + ww, y + hh, x, y + hh, r);
    ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + ww, y, r); ctx.closePath();
  }
  function star(cx, cy, R, r) {
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI / 8) * i - Math.PI / 2, rad = i % 2 ? r : R;
      ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
    }
    ctx.closePath();
  }

  function paintSurface() {
    ctx.globalCompositeOperation = 'source-over';
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#C9AD73'); g.addColorStop(0.2, '#EADBB0'); g.addColorStop(0.42, '#BFA165');
    g.addColorStop(0.66, '#E9D6A5'); g.addColorStop(0.85, '#C4A66B'); g.addColorStop(1, '#B3945A');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

    // brushed-metal fibres
    ctx.lineWidth = 1;
    for (let i = 0; i < 90; i++) {
      const y = rand(0, h);
      ctx.strokeStyle = Math.random() < 0.5 ? 'rgba(255,248,226,0.10)' : 'rgba(110,80,30,0.07)';
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y + rand(-8, 8)); ctx.stroke();
    }
    // fine grain
    const n = Math.floor((w * h) / 55);
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.17)' : 'rgba(86,58,20,0.15)';
      ctx.fillRect(rand(0, w), rand(0, h), 1.2, 1.2);
    }
    // inset frame
    ctx.strokeStyle = 'rgba(112,82,34,0.5)'; ctx.lineWidth = 1;
    rrect(14.5, 14.5, w - 29, h - 29, 12); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,248,226,0.5)';
    rrect(17.5, 17.5, w - 35, h - 35, 10); ctx.stroke();

    // ornament + wording
    const cx = w / 2, cy = h / 2;
    ctx.fillStyle = 'rgba(255,250,235,0.55)'; star(cx, cy - h * 0.2 + 1, 13, 5.5); ctx.fill();
    ctx.fillStyle = 'rgba(112,82,34,0.85)'; star(cx, cy - h * 0.2, 13, 5.5); ctx.fill();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const script = Math.round(Math.min(w * 0.22, 64));
    ctx.font = script + 'px "Great Vibes", cursive';
    ctx.fillStyle = 'rgba(255,250,235,0.6)'; ctx.fillText('Scratch', cx, cy + 1.5);
    ctx.fillStyle = 'rgba(101,14,28,0.82)'; ctx.fillText('Scratch', cx, cy);
    ctx.font = 'italic ' + Math.round(Math.min(w * 0.062, 19)) + 'px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = 'rgba(86,58,20,0.9)'; ctx.fillText('to reveal the date', cx, cy + script * 0.78);
    ctx.strokeStyle = 'rgba(112,82,34,0.55)';
    ctx.beginPath(); ctx.moveTo(cx - w * 0.16, cy + h * 0.2); ctx.lineTo(cx + w * 0.16, cy + h * 0.2); ctx.stroke();
  }

  function init() {
    if (done) return;
    w = card.clientWidth; h = card.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    brush = Math.max(18, w * 0.075);
    cols = Math.ceil(w / CELL); rows = Math.ceil(h / CELL);
    cells = new Uint8Array(cols * rows); total = cols * rows; touched = 0;
    paintSurface();
  }

  function pos(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (w / r.width), y: (e.clientY - r.top) * (h / r.height) };
  }
  function mark(x, y) {
    const r = brush * 0.85, r2 = r * r;
    const c0 = Math.max(0, Math.floor((x - r) / CELL)), c1 = Math.min(cols - 1, Math.floor((x + r) / CELL));
    const r0 = Math.max(0, Math.floor((y - r) / CELL)), r1 = Math.min(rows - 1, Math.floor((y + r) / CELL));
    for (let ry = r0; ry <= r1; ry++) {
      for (let cx = c0; cx <= c1; cx++) {
        const i = ry * cols + cx;
        if (cells[i]) continue;
        const dx = cx * CELL + CELL / 2 - x, dy = ry * CELL + CELL / 2 - y;
        if (dx * dx + dy * dy <= r2) { cells[i] = 1; touched++; }
      }
    }
  }
  function scratchTo(a, b) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = brush * 2;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    const dist = Math.hypot(b.x - a.x, b.y - a.y), steps = Math.max(1, Math.ceil(dist / (CELL / 2)));
    for (let i = 0; i <= steps; i++) mark(a.x + ((b.x - a.x) * i) / steps, a.y + ((b.y - a.y) * i) / steps);
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (done) return;
    e.preventDefault();
    drawing = true; last = pos(e);
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    card.classList.add('is-touched');
    scratchTo(last, last);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drawing || done) return;
    e.preventDefault();
    const p = pos(e);
    scratchTo(last, p); last = p;
    if (touched / total >= THRESHOLD) reveal(false);
  });
  const end = () => { drawing = false; if (!done && touched / total >= THRESHOLD) reveal(false); };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('lostpointercapture', () => { drawing = false; });

  function sparkleBurst() {
    if (reduce) return;
    const n = 26;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      s.className = 'sp';
      const size = rand(7, 16);
      s.style.setProperty('--s', size + 'px');
      s.style.left = rand(-4, 100) + '%';
      s.style.top = rand(-4, 100) + '%';
      burst.appendChild(s);
      gsap.fromTo(s, { opacity: 0, scale: 0, rotation: 0 }, {
        keyframes: [{ opacity: 1, scale: rand(0.9, 1.5), rotation: 45, duration: rand(0.5, 0.9) }, { opacity: 0, scale: 0.2, rotation: 110, duration: rand(0.8, 1.4) }],
        delay: rand(0, 1.3), ease: 'sine.inOut', onComplete: () => { if (i >= 8) s.remove(); else { s.removeAttribute('style'); s.className = 'sp amb'; placeAmbient(s); } },
      });
    }
  }
  function placeAmbient(s) {
    s.style.setProperty('--x', rand(4, 92).toFixed(1) + '%');
    s.style.setProperty('--y', rand(4, 92).toFixed(1) + '%');
    s.style.setProperty('--s', rand(7, 13).toFixed(1) + 'px');
    s.style.setProperty('--d', rand(3.2, 5.6).toFixed(2) + 's');
    s.style.setProperty('--t', '-' + rand(0, 4).toFixed(2) + 's');
  }

  function reveal(viaButton) {
    if (done) return;
    done = true; drawing = false;
    card.classList.add('is-revealed');
    canvas.classList.add('is-done');
    setTimeout(() => { canvas.style.display = 'none'; }, reduce ? 0 : 1100);
    if (status) status.textContent = 'Date revealed: Friday, 15 January 2027.';
    if (viaButton) { const cal = $('#calBtn'); if (cal) cal.focus({ preventScroll: true }); }
    sparkleBurst();
    showCountdown();
  }
  // The countdown lives under the scratch card and opens out once the date is revealed
  function showCountdown() {
    const wrap = $('#countWrap');
    if (!wrap || !wrap.hidden) return;
    wrap.hidden = false;
    if (reduce) { ScrollTrigger.refresh(); return; }
    const cells = $$('.c-cell, .count-done, .count-bridge, .count-foot', wrap);
    gsap.timeline({ delay: 0.5, onComplete: () => { gsap.set(wrap, { clearProps: 'height' }); ScrollTrigger.refresh(); } })
      .fromTo(wrap, { height: 0 }, { height: 'auto', duration: 1.1, ease: 'power2.inOut' }, 0)
      .fromTo(cells, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.12, ease: 'power2.out' }, 0.35);
  }
  if (revealBtn) revealBtn.addEventListener('click', () => reveal(true));

  // Draw once fonts are ready (the surface uses Great Vibes + Cormorant); re-draw only if untouched
  const ready = (document.fonts && document.fonts.load)
    ? Promise.race([
        Promise.all([document.fonts.load('48px "Great Vibes"'), document.fonts.load('italic 18px "Cormorant Garamond"')]),
        new Promise((r) => setTimeout(r, 1500)),
      ])
    : Promise.resolve();
  ready.then(init);
  if ('ResizeObserver' in window) {
    let lw = 0;
    new ResizeObserver(() => {
      const nw = card.clientWidth;
      if (Math.abs(nw - lw) > 2 && touched === 0 && !done) { lw = nw; init(); } else if (!lw) lw = nw;
    }).observe(card);
  }
})();

/* ------------------------------------------------------------------ */
/* Boot                                                                */
/* ------------------------------------------------------------------ */
function boot() {
  main.inert = true;           // keep the page behind the gate out of the tab order until it opens
  setMusicUi(false);
  initSparkles();
  initScroll();
  initScrollHint();
  const start = () => gateIntro();
  if (document.fonts && document.fonts.ready) {
    let fired = false;
    const go = () => { if (!fired) { fired = true; start(); } };
    document.fonts.ready.then(go); setTimeout(go, 1200);
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  } else start();
  window.addEventListener('load', () => ScrollTrigger.refresh());
}
boot();

})();
