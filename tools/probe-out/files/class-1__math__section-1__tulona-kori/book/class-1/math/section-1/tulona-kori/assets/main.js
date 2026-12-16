// Class 1 Math · Section 1 · তুলনা করি — interactions ("টুটুর খেলনা-বাক্স", first শিশু-band lesson)
import { toBn, reducedMotion, progressBar, reveal, whenVisible, store, icon } from '../../../../../../shared/js/lesson-kit.js';
// New kit functions via the namespace: an old cached lesson-kit.js then only means no progress saving, not a dead page.
import * as kit from '../../../../../../shared/js/lesson-kit.js';
import { draw, pic, picFromData, tickMark, ringMark, C, INK } from './pics.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
// Lessons are split into separate pages: each block runs only when its part is on this page.
const part = (sel, fn) => { if ($(sel)) fn(); };
const RM = reducedMotion();
const bn = toBn;
const CDN = { gsap: 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js' };
const loaded = {};
const loadScript = (src) => (loaded[src] ||= new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = res; s.onerror = rej; document.head.append(s); }));
const F = 'font-family="Noto Serif Bengali, serif"';
const T = (x, y, txt, size = 24, fill = INK, anchor = 'middle', weight = 800, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}" ${F} ${extra}>${txt}</text>`;
const say = (el, html, cls = '') => { if (!el) return; el.innerHTML = html; el.className = `msg ${cls}`.trim(); };
const PRAISE = ['খুব ভালো!', 'ঠিক হয়েছে!', 'শাবাশ!', 'দারুণ!', 'বাহ্‌, পেরেছ!'];
let praiseI = 0;
const praise = () => PRAISE[praiseI++ % PRAISE.length];
const retrigger = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
const tween = (dur, fn, done) => {
  if (RM || dur <= 0) { fn(1); done?.(); return; }
  const t0 = performance.now();
  const step = (t) => { const k = Math.min(1, (t - t0) / dur); fn(k); if (k < 1) requestAnimationFrame(step); else done?.(); };
  requestAnimationFrame(step);
};
const springEase = (k) => 1 - Math.cos(k * Math.PI * 2.5) * Math.exp(-5 * k); // overshoots, then settles at 1

progressBar(C.coral);

/* ---------- pictures + mascot ---------- */
$$('.pic-slot[data-pic]').forEach((el) => { el.innerHTML = picFromData(el); });
$$('button.pick[data-pic]').forEach((b) => {
  b.insertAdjacentHTML('afterbegin', `<span class="pic-slot">${picFromData(b)}</span>`);
  if (b.dataset.label) b.setAttribute('aria-label', b.dataset.label);
});
$$('.tutu-slot').forEach((el) => { el.innerHTML = pic('tutu', { mood: el.dataset.mood || 'happy' }); });
const cheer = (scope) => { const t = scope && $('.tutu-slot', scope); if (t) retrigger(t, 'cheer'); };
reveal();

/* ---------- sound cues (Web Audio, muted by default, shared by all শিশু lessons) ---------- */
const SND_KEY = 'shishu-sound';
let soundOn = !!store.get(SND_KEY, false);
let actx = null;
function beep(notes, { dur = .14, type = 'sine', gap = .09 } = {}) {
  if (!soundOn) return;
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const t0 = actx.currentTime + .01, master = actx.createGain();
    master.gain.value = .18; master.connect(actx.destination);
    notes.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain(), t = t0 + i * gap;
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(g).connect(master); o.start(t); o.stop(t + dur + .03);
    });
  } catch { /* no audio: silent */ }
}
const sfx = {
  yay: () => beep([523, 659, 784]),
  soft: () => beep([392, 330], { type: 'triangle', dur: .18, gap: .13 }),
  pop: () => beep([660], { dur: .08 }),
  drip: () => beep([880, 620], { dur: .07, gap: .05 }),
  star: () => beep([784, 988, 1175, 1568], { gap: .08, dur: .16 }),
};
part('#snd', function soundToggle() {
  const b = $('#snd'), t = $('#snd-txt');
  const paint = () => { b.setAttribute('aria-pressed', soundOn); t.textContent = soundOn ? 'শব্দ চালু' : 'শব্দ বন্ধ'; };
  paint();
  b.addEventListener('click', () => { soundOn = !soundOn; store.set(SND_KEY, soundOn); paint(); sfx.pop(); });
});

/* ---------- confetti burst (skipped with reduced motion) ---------- */
function burst(el) {
  if (RM || !el || !el.animate) return;
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const cols = [C.coral, C.sun, C.mint, C.grape, C.sky];
  for (let i = 0; i < 14; i++) {
    const d = document.createElement('i');
    d.className = 'confetti';
    d.style.left = `${cx}px`; d.style.top = `${cy}px`; d.style.background = cols[i % cols.length];
    document.body.append(d);
    const a = (i / 14) * Math.PI * 2, dist = 70 + (i % 3) * 30;
    d.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * dist}px, ${Math.sin(a) * dist + 40}px) rotate(${i * 50}deg) scale(.6)`, opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => d.remove();
  }
}

/* ---------- star jar badge ---------- */
const JAR_KEY = 'c1-math-1-stars';
const STAR_KEYS = 8;
const stamped = new Set(store.get(JAR_KEY, []));
let armed = false;
const starPath = (cx, cy, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`; } return `${d}Z`; };
const drawJar = () => {
  const t = $('#jar-txt'), g = $('#jar-stars');
  if (t) t.textContent = `তারা: ${bn(stamped.size)}`;
  if (!g) return;
  const pos = [[12, 32], [20, 32], [28, 32], [16, 25], [24, 25], [12, 18], [20, 18], [28, 18]];
  g.innerHTML = pos.slice(0, Math.min(STAR_KEYS, stamped.size)).map(([x, y], i) => `<path d="${starPath(x, y, 4.2)}" fill="${[C.sun, C.coral, C.mint, C.grape][i % 4]}" stroke="${INK}" stroke-width="1"/>`).join('');
};
drawJar();
// lesson completion (lesson-kit): report awarded points
const stamp = (key, ...rest) => { const r = stampBase(key, ...rest); if (armed) kit.point?.(key); return r; };
const stampBase = (key) => {
  if (!armed || stamped.has(key)) return;
  stamped.add(key); store.set(JAR_KEY, [...stamped]);
  drawJar(); sfx.star();
  const b = $('.star-jar'); if (b) retrigger(b, 'pop');
};

/* ---------- hero: Tutu's toy box ---------- */
part('#hero-svg', function hero() {
  const svg = $('#hero-svg');
  const at = (x, y, s, inner, cls = '', delay = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}" style="animation-delay:${delay}s">${inner}</g></g>`;
  let o = `<ellipse cx="280" cy="392" rx="260" ry="22" fill="#ffe08a"/>`;
  // floating word pills
  [['কম-বেশি', 70, 46, C.coral], ['ছোট-বড়ো', 240, 30, C.sun], ['খাটো-লম্বা', 430, 52, C.mint]].forEach(([w, x, y, c], i) => {
    o += `<g class="hero-pop" style="animation-delay:${i * .5 + .2}s"><rect x="${x - 70}" y="${y - 28}" width="140" height="44" rx="22" fill="${c}" stroke="${INK}" stroke-width="3"/>${T(x, y + 4, w, 22, c === C.sun ? INK : '#fff')}</g>`;
  });
  // the toy box (open)
  o += `<path d="M40 250 L210 250 L200 390 L50 390 Z" fill="${C.coral}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M40 250 L14 214 L184 196 L210 250 Z" fill="${C.sun}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="90" cy="320" r="16" fill="${C.sun}" stroke="${INK}" stroke-width="3"/><path d="M150 300 l12 22 h-24 z" fill="${C.mint}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="104" y="346" width="34" height="22" rx="5" fill="${C.sky}" stroke="${INK}" stroke-width="3"/>`;
  // toys popping out
  o += at(46, 168, .55, draw('ball'), 'hero-pop', 0);
  o += at(104, 110, .95, draw('ball'), 'hero-pop', .4);
  o += at(172, 150, .8, draw('pencil', { len: 1 }), 'hero-pop', .8);
  o += at(196, 196, .8, draw('pencil', { len: .45, color: C.sky }), 'hero-pop', 1.1);
  // Tutu
  o += at(286, 132, 2.2, draw('tutu', { mood: 'wow' }), 'hero-tutu');
  svg.innerHTML = o;
});

/* ---------- book "tick" tasks (wrong taps only wiggle — never punished) ---------- */
part('.tasks', function tasks() {
  $$('.tasks').forEach((group) => {
    const key = group.dataset.group, cards = $$('.task', group);
    cards.forEach((card) => {
      const msg = $('.msg', card);
      $$('.pick', card).forEach((b) => b.addEventListener('click', () => {
        if (card.dataset.done) return;
        if (b.hasAttribute('data-ok')) {
          card.dataset.done = '1';
          b.classList.add('is-ok'); b.setAttribute('aria-pressed', 'true');
          b.insertAdjacentHTML('beforeend', tickMark());
          say(msg, praise(), 'yay'); sfx.yay(); burst(b);
          if (cards.every((c) => c.dataset.done)) { stamp(key); cheer(group.closest('section')); }
        } else {
          retrigger(b, 'is-no');
          say(msg, 'আরেকবার দেখো!', 'oops'); sfx.soft();
        }
      }));
    });
  });
});

/* ---------- কম-বেশি: pour water ---------- */
part('#pour', function pour() {
  const btns = $$('.glass-btn'), lv = [0, 0], msg = $('#pour-msg');
  const paint = () => {
    btns.forEach((b, i) => { $('.pic-slot', b).innerHTML = pic('glass', { level: lv[i] / 5 * .95 }, `গ্লাসে ${bn(lv[i])} ভাগ পানি`); });
    const tags = btns.map((b) => $('.tag', b));
    tags.forEach((t) => { t.textContent = ''; t.className = 'tag tag-live'; });
    if (lv[0] === 0 && lv[1] === 0) { say(msg, 'কোন গ্লাসে বেশি হবে?'); return; }
    if (lv[0] === lv[1]) { say(msg, 'দুটিতে এক রকম পানি। আরও ঢালো!'); return; }
    const more = lv[0] > lv[1] ? 0 : 1;
    tags[more].textContent = 'বেশি'; tags[more].classList.add('t-mint');
    tags[1 - more].textContent = 'কম'; tags[1 - more].classList.add('t-coral');
    say(msg, `${more ? 'ডান' : 'বাঁ'} গ্লাসে <b>বেশি</b>, ${more ? 'বাঁ' : 'ডান'} গ্লাসে <b>কম</b>।`, 'yay');
  };
  btns.forEach((b, i) => b.addEventListener('click', () => {
    if (lv[i] >= 5) { say(msg, 'গ্লাস ভরে গেছে!', 'oops'); sfx.soft(); return; }
    lv[i]++; sfx.drip(); paint(); retrigger($('.pic-slot', b), 'grow-anim');
  }));
  $('#pour-reset').addEventListener('click', () => { lv[0] = lv[1] = 0; paint(); });
  paint();
});

/* ---------- ছোট-বড়ো and খাটো-লম্বা: two-step "grow" toys ---------- */
const growToy = ({ root, a, b, ta, tb, go, reset, msg, name, opt, fixed, steps, small, big, smallC, bigC, lines, label }) => part(root, () => {
  let i = 0;
  const paint = (anim) => {
    $(a).innerHTML = pic(name, { [opt]: fixed }, label(fixed));
    $(b).innerHTML = pic(name, { [opt]: steps[i] }, label(steps[i]));
    if (anim) retrigger($(b), 'grow-anim');
    const bigger = steps[i] > fixed;
    $(ta).textContent = bigger ? small : big; $(ta).className = `tag tag-live ${bigger ? smallC : bigC}`;
    $(tb).textContent = bigger ? big : small; $(tb).className = `tag tag-live ${bigger ? bigC : smallC}`;
    say($(msg), bigger ? lines.big : lines.small, bigger ? 'yay' : '');
    $(go).disabled = i >= steps.length - 1;
  };
  $(go).addEventListener('click', () => {
    if (i >= steps.length - 1) return;
    const was = steps[i] > fixed; i++; sfx.pop(); paint(true);
    if (!was && steps[i] > fixed) { burst($(b)); sfx.yay(); }
  });
  $(reset).addEventListener('click', () => { i = 0; paint(true); });
  paint(false);
});
growToy({ root: '#pump', a: '#pump-a', b: '#pump-b', ta: '#pump-ta', tb: '#pump-tb', go: '#pump-go', reset: '#pump-reset', msg: '#pump-msg', name: 'ball', opt: 's', fixed: .6,
  steps: [.25, .4, .55, .7, .85, 1], small: 'ছোট', big: 'বড়ো', smallC: 't-sun', bigC: 't-grape', label: (s) => (s > .6 ? 'বড়ো বল' : 'ছোট বল'),
  lines: { small: 'টুটুর বল এখন <b>ছোট</b>।', big: 'এখন টুটুর বল <b>বড়ো</b>!' } });
growToy({ root: '#grow', a: '#grow-a', b: '#grow-b', ta: '#grow-ta', tb: '#grow-tb', go: '#grow-go', reset: '#grow-reset', msg: '#grow-msg', name: 'palm', opt: 'h', fixed: .6,
  steps: [.25, .4, .55, .7, .85, 1], small: 'খাটো', big: 'লম্বা', smallC: 't-coral', bigC: 't-mint', label: (h) => (h > .6 ? 'লম্বা গাছ' : 'খাটো গাছ'),
  lines: { small: 'টুটুর গাছ এখন <b>খাটো</b>।', big: 'এখন টুটুর গাছ <b>লম্বা</b>!' } });

/* ---------- কাছে-দূরে: the book's village path picture ---------- */
part('#path-svg', function pathPicture() {
  const kid = (x, y, s, dress, boy) => `<g transform="translate(${x} ${y}) scale(${s})">
    ${boy ? `<rect x="-14" y="-62" width="28" height="34" rx="8" fill="${dress}" stroke="${INK}" stroke-width="3"/><rect x="-12" y="-30" width="10" height="28" fill="#3b4a8a" stroke="${INK}" stroke-width="3"/><rect x="2" y="-30" width="10" height="28" fill="#3b4a8a" stroke="${INK}" stroke-width="3"/>`
    : `<path d="M-20 -24 L-10 -62 H10 L20 -24 Z" fill="${dress}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-8 -24 V-2 M8 -24 V-2" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`}
    <circle cx="0" cy="-80" r="17" fill="#c98a5e" stroke="${INK}" stroke-width="3"/><path d="M-17 -84 Q0 -104 17 -84 Q8 -92 -17 -84 Z" fill="#2a1d16"/>
    <circle cx="-6" cy="-80" r="2.2" fill="${INK}"/><circle cx="6" cy="-80" r="2.2" fill="${INK}"/><path d="M-5 -72 Q0 -68 5 -72" stroke="${INK}" stroke-width="2" fill="none"/>
    <rect x="${boy ? -22 : 10}" y="-60" width="12" height="20" rx="4" fill="${C.sun}" stroke="${INK}" stroke-width="2.5"/></g>`;
  let o = `<rect width="640" height="340" fill="#cdeeff"/><circle cx="560" cy="60" r="30" fill="${C.sun}" stroke="${INK}" stroke-width="3"/>
    <path d="M0 150 Q160 130 320 146 T640 140 V340 H0 Z" fill="#ffe27a"/><path d="M0 190 Q200 170 400 186 T640 180 V340 H0 Z" fill="#b8e07a"/>
    <path d="M70 340 C200 300 330 250 600 172 L612 178 C380 250 260 310 190 340 Z" fill="#f2d9b0" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  for (let i = 0; i < 18; i++) o += `<path d="M${20 + i * 36} ${210 + (i % 3) * 6} q4 -16 8 0 q4 -14 8 0" stroke="${C.leafDark}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  o += `<g transform="translate(14 96) scale(1.85)">${draw("tree")}</g>`;
  o += kid(230, 300, 1.05, C.sky, false);
  o += kid(520, 196, .48, '#fff', true);
  // arrows from the tree, as in the book
  const arrow = (x2, y, word, col) => `<path d="M${x2} ${y} H108" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M108 ${y} l14 -9 v18 z" fill="${INK}"/>
    <rect x="${x2 + 6}" y="${y - 20}" width="${word.length * 15 + 26}" height="38" rx="19" fill="${col}" stroke="${INK}" stroke-width="3"/>${T(x2 + 19 + word.length * 7.5, y + 8, word, 22, '#fff')}`;
  o += `<rect x="96" y="304" width="420" height="34" fill="none"/>`;
  svg(o + arrow(230, 318, 'কাছে', C.sky) + arrow(520, 290, 'দূরে', C.grape));
  function svg(m) { $('#path-svg').innerHTML = m; }
});

/* ---------- কাছে-দূরে: drag two balls along the road ---------- */
part('#road-svg', function road() {
  const svg = $('#road-svg'), msg = $('#road-msg');
  const X0 = 150, X1 = 690, TX = 92;
  const pos = { r: 250, b: 560 };
  const base = `<rect width="720" height="220" rx="18" fill="#dcf0ff"/><rect x="0" y="168" width="720" height="52" fill="#9d93b8"/><path d="M0 194 H720" stroke="#fff" stroke-width="5" stroke-dasharray="26 18"/>
    <g transform="translate(18 62) scale(.95)">${draw('tutu')}</g>`;
  svg.innerHTML = `${base}<g id="rd-lines"></g><g id="rd-r" class="drag-ball" tabindex="-1"></g><g id="rd-b" class="drag-ball" tabindex="-1"></g>`;
  const ballSvg = (k) => `<circle cx="0" cy="140" r="30" fill="${k === 'r' ? C.coral : C.sky}" stroke="${INK}" stroke-width="4"/><path d="M-16 130 q10 -12 22 -8" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="0" cy="140" r="44" fill="transparent"/>`;
  $('#rd-r').innerHTML = ballSvg('r'); $('#rd-b').innerHTML = ballSvg('b');
  const paint = () => {
    const near = pos.r <= pos.b ? 'r' : 'b', far = near === 'r' ? 'b' : 'r', tie = Math.abs(pos.r - pos.b) < 40;
    let lines = '';
    ['r', 'b'].forEach((k) => {
      const x = pos[k], isNear = k === near, word = tie ? 'পাশাপাশি' : isNear ? 'কাছে' : 'দূরে', col = tie ? C.sun : isNear ? C.sky : C.grape;
      const y = k === 'r' ? 36 : 82;
      lines += `<path d="M${TX + 30} ${y + 14} H${x}" stroke="${k === 'r' ? C.coral : C.sky}" stroke-width="5" stroke-dasharray="2 10" stroke-linecap="round"/>`;
      lines += `<rect x="${x - 52}" y="${y - 6}" width="104" height="38" rx="19" fill="${col}" stroke="${INK}" stroke-width="3"/>${T(x, y + 22, word, 21, col === C.sun ? INK : '#fff')}`;
    });
    $('#rd-lines').innerHTML = lines;
    $('#rd-r').setAttribute('transform', `translate(${pos.r} 0)`); $('#rd-b').setAttribute('transform', `translate(${pos.b} 0)`);
    const nm = { r: 'লাল', b: 'নীল' };
    say(msg, tie ? 'দুটি বল পাশাপাশি!' : `${nm[near]} বল টুটুর <b>কাছে</b>, ${nm[far]} বল <b>দূরে</b>।`, tie ? '' : 'yay');
  };
  const toSvgX = (clientX) => { const p = svg.createSVGPoint(); p.x = clientX; p.y = 0; return p.matrixTransform(svg.getScreenCTM().inverse()).x; };
  let lastNear = 'r';
  const after = () => { const n = pos.r <= pos.b ? 'r' : 'b'; if (n !== lastNear) { lastNear = n; sfx.pop(); } };
  ['r', 'b'].forEach((k) => {
    const g = $(`#rd-${k}`); let id = null;
    g.addEventListener('pointerdown', (e) => { id = e.pointerId; try { g.setPointerCapture(id); } catch {} e.preventDefault(); });
    g.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; pos[k] = Math.max(X0, Math.min(X1, toSvgX(e.clientX))); paint(); });
    const end = (e) => { if (e.pointerId !== id) return; id = null; after(); };
    g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
  });
  $$('#road [data-move]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.move[0], d = +b.dataset.move.slice(1);
    pos[k] = Math.max(X0, Math.min(X1, pos[k] + d * 70)); paint(); after();
  }));
  paint();
});

/* ---------- কাছে-দূরে: lamp-post task from the book (✓ near, ○ far) ---------- */
part('#lamp', function lamp() {
  const rick = $('#lamp-rick'), car = $('#lamp-car'), msg = $('#lamp-msg');
  let step = 0;
  rick.addEventListener('click', () => {
    if (step !== 0) return;
    step = 1; rick.classList.add('is-ok'); rick.insertAdjacentHTML('beforeend', tickMark());
    say(msg, `${praise()} এবার: <b>দূরে</b> যেটি, তাতে চাপ দাও।`, 'yay'); sfx.yay(); burst(rick);
  });
  car.addEventListener('click', () => {
    if (step === 0) { retrigger(car, 'is-no'); say(msg, 'গাড়িটি অনেক দূরে। আগে কাছেরটি!', 'oops'); sfx.soft(); return; }
    if (step !== 1) return;
    step = 2; car.classList.add('is-ok'); car.insertAdjacentHTML('beforeend', ringMark());
    say(msg, 'রিকশা <b>কাছে</b>, গাড়ি <b>দূরে</b>। শাবাশ!', 'yay'); sfx.yay(); burst(car);
    stamp('kache'); cheer($('#s-kache'));
  });
  $('#lamp-reset').addEventListener('click', () => {
    step = 0; [rick, car].forEach((b) => { b.classList.remove('is-ok'); $('.mark', b)?.remove(); });
    say(msg, 'আগে: <b>কাছে</b> যেটি, তাতে চাপ দাও।', 'step');
  });
});

/* ---------- generic drag-or-tap helper (pointer events, works with touch) ---------- */
function dragOrTap(el, { onTap, onDrop, onMove }) {
  let id = null, sx = 0, sy = 0, moved = false, justDragged = false;
  const under = (x, y) => { el.style.visibility = 'hidden'; const u = document.elementFromPoint(x, y); el.style.visibility = ''; return u; };
  el.addEventListener('pointerdown', (e) => { if (e.button > 0) return; id = e.pointerId; sx = e.clientX; sy = e.clientY; moved = false; try { el.setPointerCapture(id); } catch {} });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!moved && Math.hypot(dx, dy) > 10) { moved = true; el.classList.add('dragging'); }
    if (moved) { el.style.transform = `translate(${dx}px, ${dy}px) scale(1.08)`; onMove?.(under(e.clientX, e.clientY)); }
  });
  const finish = (e, drop) => {
    if (e.pointerId !== id) return;
    id = null; el.classList.remove('dragging'); el.style.transform = '';
    if (moved) { justDragged = true; setTimeout(() => { justDragged = false; }, 50); onMove?.(null); if (drop) onDrop(under(e.clientX, e.clientY)); }
  };
  el.addEventListener('pointerup', (e) => finish(e, true));
  el.addEventListener('pointercancel', (e) => finish(e, false));
  el.addEventListener('click', () => { if (justDragged) return; onTap(); });
}

/* ---------- হালকা-ভারি: the balance (দাঁড়িপাল্লা) ---------- */
part('#scale-svg', function balance() {
  const svg = $('#scale-svg'), tray = $('#scale-tray'), msg = $('#scale-msg');
  // order only (lightest → heaviest); illustrative, not real weights
  const ITEMS = [
    { k: 'feather', n: 'পালক', w: 1, o: { s: .9 } }, { k: 'sunflower', n: 'ফুল', w: 2, o: {} }, { k: 'pencil', n: 'পেনসিল', w: 3, o: { len: .8, color: C.grape } },
    { k: 'mango', n: 'আম', w: 5, o: {} }, { k: 'eggplant', n: 'বেগুন', w: 6, o: { s: .9 } }, { k: 'book', n: 'বই', w: 8, o: {} }, { k: 'jackfruit', n: 'কাঁঠাল', w: 12, o: {} },
  ];
  const pans = [null, null];
  let ang = 0;
  const PX = 300, PY = 92, ARM = 200, STR = 78;
  const paint = () => {
    const a = ang * Math.PI / 180, ends = [[PX - ARM * Math.cos(a), PY - ARM * Math.sin(a)], [PX + ARM * Math.cos(a), PY + ARM * Math.sin(a)]];
    let o = `<rect width="600" height="330" rx="22" fill="#fff4e6"/>
      <path d="M300 ${PY} L262 300 H338 Z" fill="${C.wood}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><rect x="214" y="296" width="172" height="20" rx="8" fill="${C.clay}" stroke="${INK}" stroke-width="4"/>
      <line x1="${ends[0][0]}" y1="${ends[0][1]}" x2="${ends[1][0]}" y2="${ends[1][1]}" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>
      <line x1="${ends[0][0]}" y1="${ends[0][1]}" x2="${ends[1][0]}" y2="${ends[1][1]}" stroke="${C.sun}" stroke-width="9" stroke-linecap="round"/>
      <circle cx="${PX}" cy="${PY}" r="13" fill="${C.coral}" stroke="${INK}" stroke-width="4"/>`;
    const both = pans[0] && pans[1];
    ends.forEach(([x, y], i) => {
      const py = y + STR;
      o += `<path d="M${x} ${y} L${x - 58} ${py} M${x} ${y} L${x + 58} ${py}" stroke="${INK}" stroke-width="3"/>`;
      const it = pans[i];
      if (it) o += `<g class="pan-item" data-pan="${i}" style="cursor:pointer"><g transform="translate(${x - 44} ${py - 84}) scale(.74)">${draw(it.k, it.o)}</g></g>`;
      o += `<path d="M${x - 74} ${py} H${x + 74} Q${x + 64} ${py + 30} ${x} ${py + 30} Q${x - 64} ${py + 30} ${x - 74} ${py} Z" fill="${C.sky}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
      if (both && pans[0].w !== pans[1].w) {
        const heavy = pans[i].w > pans[1 - i].w, word = heavy ? 'ভারি' : 'হালকা', col = heavy ? C.coral : C.sky;
        o += `<rect x="${x - 50}" y="${py + 36}" width="100" height="38" rx="19" fill="${col}" stroke="${INK}" stroke-width="3"/>${T(x, py + 63, word, 22, '#fff')}`;
      } else if (!it) o += T(x, py + 58, i ? 'ডান পাল্লা' : 'বাঁ পাল্লা', 19, '#8a80a8', 'middle', 700);
    });
    svg.innerHTML = o;
  };
  const target = () => {
    const [L, R] = pans;
    if (L && R) return L.w === R.w ? 0 : (R.w > L.w ? 14 : -14);
    if (L) return -14; if (R) return 14; return 0;
  };
  const swing = () => {
    const from = ang, to = target();
    tween(1100, (k) => { ang = from + (to - from) * springEase(k); paint(); }, () => { ang = to; paint(); });
  };
  const report = () => {
    const [L, R] = pans;
    if (L && R) {
      const h = L.w > R.w ? L : R, l = h === L ? R : L;
      say(msg, `${h.n} <b>ভারি</b>, ${l.n} <b>হালকা</b>।`, 'yay'); sfx.yay();
    } else if (L || R) say(msg, 'এবার অন্য পাল্লায় আরেকটি রাখো।');
    else say(msg, 'দুই পাল্লায় দুটি জিনিস রাখো।');
  };
  const sync = () => $$('.tray-item', tray).forEach((b) => b.setAttribute('aria-pressed', pans.some((p) => p && p.k === b.dataset.k)));
  const place = (it, side) => {
    const other = pans.findIndex((p) => p && p.k === it.k);
    if (other >= 0) pans[other] = null;
    if (side == null) side = !pans[0] ? 0 : !pans[1] ? 1 : 1;
    pans[side] = it; sfx.pop(); sync(); swing(); report();
  };
  tray.innerHTML = ITEMS.map((it) => `<button type="button" class="tray-item" data-k="${it.k}" aria-pressed="false" aria-label="${it.n} পাল্লায় রাখো"><span class="pic-slot">${pic(it.k, it.o)}</span>${it.n}</button>`).join('');
  $$('.tray-item', tray).forEach((b) => {
    const it = ITEMS.find((x) => x.k === b.dataset.k);
    dragOrTap(b, {
      onTap: () => place(it),
      onDrop: (u) => {
        if (!u || !u.closest('#scale-svg')) return;
        const r = svg.getBoundingClientRect(), box = u.getBoundingClientRect();
        place(it, box.left + box.width / 2 < r.left + r.width / 2 ? 0 : 1);
      },
    });
  });
  // drop position fallback: use the pointer position (elementFromPoint gives the svg child under it)
  svg.addEventListener('click', (e) => { const g = e.target.closest('.pan-item'); if (!g) return; pans[+g.dataset.pan] = null; sync(); swing(); report(); });
  $('#scale-reset').addEventListener('click', () => { pans[0] = pans[1] = null; sync(); swing(); report(); });
  paint();
});

/* ---------- খেলি: match word pairs to pictures ---------- */
part('#match', function match() {
  const PAIRS = [
    { w: 'কম-বেশি', g: 'g-coral', p: [['bowl', { heap: .3, food: 'dal', color: '#ffd6dc' }], ['bowl', { heap: .9, food: 'dal', color: '#ffd6dc' }]] },
    { w: 'ছোট-বড়ো', g: 'g-sun', p: [['tree', { s: .55 }], ['tree', { s: 1 }]] },
    { w: 'খাটো-লম্বা', g: 'g-mint', p: [['ladder', { h: .5 }], ['ladder', { h: 1 }]] },
    { w: 'কাছে-দূরে', g: 'g-sky', p: [['tutu', {}], ['ball', { s: .5 }]], far: true },
    { w: 'হালকা-ভারি', g: 'g-grape', p: [['sunflower', { s: .9 }], ['jackfruit', { s: .95 }]] },
  ];
  const chips = $('#match-chips'), targets = $('#match-targets'), msg = $('#match-msg');
  let sel = null;
  const build = () => {
    sel = null;
    const order = [3, 0, 4, 1, 2];
    chips.innerHTML = order.map((i) => `<button type="button" class="chip" data-i="${i}" aria-pressed="false">${PAIRS[i].w}</button>`).join('');
    targets.innerHTML = PAIRS.map((p, i) => `<div class="target ${p.g}" data-i="${i}" role="button" tabindex="0" aria-label="ছবি ${bn(i + 1)}: এখানে শব্দ রাখো">
      <span class="pair">${p.far ? `<span class="pic-slot">${pic(p.p[0][0], p.p[0][1])}</span><span class="pic-slot far">${pic(p.p[1][0], p.p[1][1])}</span>` : p.p.map(([n, o]) => `<span class="pic-slot">${pic(n, o)}</span>`).join('')}</span>
      <span class="slot">?</span></div>`).join('');
    say(msg, 'পাঁচটি শব্দ, পাঁচটি ছবি।');
    $$('.chip', chips).forEach((c) => dragOrTap(c, {
      onTap: () => { $$('.chip', chips).forEach((x) => x.setAttribute('aria-pressed', x === c && sel !== c)); sel = sel === c ? null : c; if (sel) say(msg, 'এবার ঠিক ছবিতে চাপ দাও।'); sfx.pop(); },
      onMove: (u) => { $$('.target', targets).forEach((t) => t.classList.toggle('over', !!u && t.contains(u) && !t.classList.contains('done'))); },
      onDrop: (u) => { const t = u && u.closest('.target'); if (t) tryMatch(c, t); },
    }));
    $$('.target', targets).forEach((t) => {
      const go = () => { if (sel) tryMatch(sel, t); else say(msg, 'আগে একটি শব্দে চাপ দাও।'); };
      t.addEventListener('click', go);
      t.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
  };
  function tryMatch(chip, t) {
    if (t.classList.contains('done')) return;
    if (chip.dataset.i === t.dataset.i) {
      t.classList.add('done'); $('.slot', t).textContent = PAIRS[+t.dataset.i].w; t.setAttribute('aria-label', `ছবি ${bn(+t.dataset.i + 1)}: ${PAIRS[+t.dataset.i].w}`);
      chip.remove(); sel = null; sfx.yay(); burst(t);
      const left = $$('.chip', chips).length;
      say(msg, left ? `${praise()} আর ${bn(left)}টি বাকি।` : 'সবগুলো মিলেছে! শাবাশ!', 'yay');
      if (!left) stamp('kheli');
    } else {
      retrigger(chip, 'is-no'); chip.setAttribute('aria-pressed', 'false'); sel = null;
      say(msg, 'এটি না। ছবিটা আবার দেখো!', 'oops'); sfx.soft();
    }
  }
  $('#match-reset').addEventListener('click', build);
  build();
});

/* ---------- ঘরে খুঁজি ---------- */
part('#hunt', function hunt() {
  const cards = $$('.hunt-card');
  const KEY = 'c1m1-hunt', got = new Set(store.get(KEY, []));
  cards.forEach((c, i) => {
    c.setAttribute('aria-pressed', got.has(i));
    c.addEventListener('click', () => {
      const on = c.getAttribute('aria-pressed') !== 'true';
      c.setAttribute('aria-pressed', on);
      on ? got.add(i) : got.delete(i); store.set(KEY, [...got]);
      if (on) { sfx.yay(); burst(c); }
      if (got.size === cards.length) stamp('ghore');
    });
  });
});

/* ---------- picture quiz (tap the picture; retry allowed) ---------- */
part('#pq', function quiz() {
  const near = (far) => `<svg class="pic" viewBox="0 0 240 120" aria-hidden="true"><path d="M0 116 H240" stroke="${INK}" stroke-width="4"/><g transform="translate(0 20) scale(.8)">${draw('tutu')}</g><circle cx="${far ? 214 : 108}" cy="100" r="15" fill="${C.coral}" stroke="${INK}" stroke-width="3"/></svg>`;
  const Q = [
    { q: 'কোন গ্লাসে পানি <b>বেশি</b>?', o: [['glass', { level: .4 }, 'কম পানির গ্লাস'], ['glass', { level: .9 }, 'বেশি পানির গ্লাস']], a: 1, e: C.coral },
    { q: 'কোন বলটি <b>ছোট</b>?', o: [['ball', { s: 1 }, 'বড়ো বল'], ['ball', { s: .5 }, 'ছোট বল']], a: 1, e: C.sun },
    { q: 'কোন গাছটি <b>লম্বা</b>?', o: [['palm', { h: 1 }, 'লম্বা গাছ'], ['palm', { h: .5 }, 'খাটো গাছ']], a: 0, e: C.mint },
    { q: 'কোন ছবিতে বল টুটুর <b>কাছে</b>?', o: [['near', false, 'বল টুটুর কাছে'], ['near', true, 'বল টুটু থেকে দূরে']], a: 0, e: C.sky, wide: true },
    { q: 'কোনটি <b>ভারি</b>?', o: [['pencil', { len: .8 }, 'পেনসিল'], ['book', {}, 'বই']], a: 1, e: C.grape },
    { q: 'কোন বাটিতে ভাত <b>কম</b>?', o: [['bowl', { heap: .9 }, 'বেশি ভাতের বাটি'], ['bowl', { heap: .3 }, 'কম ভাতের বাটি']], a: 1, e: C.coral },
    { q: 'কোন মইটি <b>খাটো</b>?', o: [['ladder', { h: .5 }, 'খাটো মই'], ['ladder', { h: 1 }, 'লম্বা মই']], a: 0, e: C.mint },
    { q: 'কোনটি <b>হালকা</b>?', o: [['jackfruit', {}, 'কাঁঠাল'], ['feather', { s: .9 }, 'পালক']], a: 1, e: C.grape },
  ];
  // students: first tap of each question is saved on the device; sent once all are answered (lesson-kit)
  const track = kit.quizTracker ? kit.quizTracker(Q.length, { fresh: true }) : Promise.resolve(null);
  const rec = (qi, c) => track.then(async (t) => { if (t && t.answer(qi, { q: Q[qi].q, o: Q[qi].o.map((x) => x[2]), c, a: Q[qi].a })) kit.progressNote?.($('#pq'), await t.finish()); });
  const host = $('#pq'), pill = $('#score-pill');
  let first = 0, solved = 0;
  host.innerHTML = Q.map((it, qi) => `<div class="pq-card" role="group" aria-labelledby="pq-${qi}" style="--edge:${it.e}">
    <p class="pq-q" id="pq-${qi}"><span class="pq-n">${bn(qi + 1)}</span><span>${it.q}</span></p>
    <div class="pq-opts">${it.o.map(([n, o, label], oi) => `<button type="button" class="pick${it.wide ? ' wide' : ''}" data-q="${qi}" data-o="${oi}" aria-label="${label}"><span class="pic-slot">${n === 'near' ? near(o) : pic(n, o)}</span></button>`).join('')}</div>
    <p class="msg" role="status"></p></div>`).join('');
  pill.textContent = `তারা: ${bn(0)} / ${bn(Q.length)}`;
  $$('.pq-card', host).forEach((card, qi) => {
    let tries = 0;
    const msg = $('.msg', card);
    $$('.pick', card).forEach((b) => b.addEventListener('click', () => {
      if (card.dataset.done) return;
      if (!card.dataset.rec) { card.dataset.rec = '1'; rec(qi, +b.dataset.o); }
      tries++;
      if (+b.dataset.o === Q[qi].a) {
        card.dataset.done = '1'; solved++; if (tries === 1) first++;
        b.classList.add('is-ok'); b.insertAdjacentHTML('beforeend', tickMark());
        say(msg, praise(), 'yay'); sfx.yay(); burst(b);
        pill.textContent = `তারা: ${bn(first)} / ${bn(Q.length)}`;
        if (solved === Q.length) {
          stamp('quiz'); cheer($('#summary'));
          host.insertAdjacentHTML('beforeend', `<div class="pq-done remember"><span class="tutu-slot cheer">${pic('tutu', { mood: 'wow' })}</span><div><p class="rem-h">সব পেরেছ!</p><p>${first === Q.length ? 'প্রথমবারেই সবগুলো ঠিক!' : 'চেষ্টা করে সবগুলো পেরেছ!'}</p></div></div>`);
        }
      } else {
        retrigger(b, 'is-no'); say(msg, 'আবার দেখো, তুমি পারবে!', 'oops'); sfx.soft();
      }
    }));
  });
});

armed = true;

/* ---------- video scene (GSAP, lazy) ---------- */
whenVisible($('#player'), async () => {
  try { await loadScript(CDN.gsap); } catch { return; }
  const { initScene } = await import('./scene.js');
  initScene({ gsap: window.gsap, reduced: RM, icon });
});
