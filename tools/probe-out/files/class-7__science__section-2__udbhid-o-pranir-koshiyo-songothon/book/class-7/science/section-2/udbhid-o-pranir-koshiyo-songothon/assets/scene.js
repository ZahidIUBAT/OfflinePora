// "মশা কামড়ালে দেহে কী ঘটে?" — GSAP scene. Characters are sprite icons (no emoji).
import { toBn, ICON_SPRITE, icon } from '../../../../../../shared/js/lesson-kit.js';

const NS = 'http://www.w3.org/2000/svg';
const $ = (s) => document.querySelector(s);
const INK = '#1d2433';

const CHAPTERS = [
  { id: 'title', name: 'শুরু', cap: 'চলো দেখি, মশা কামড়ালে দেহের ভেতরে কী কী ঘটে — এটাই স্নায়ুটিস্যুর কাজ।' },
  { id: 'bite', name: 'কামড়', cap: 'একটি মশা হাতে বসে কামড় দিল। ত্বকের সংবেদন গ্রহণকারী অংশ এই উদ্দীপনা টের পেল।' },
  { id: 'neuron', name: 'নিউরন', cap: 'উদ্দীপনা চলে স্নায়ুকোষ বা নিউরনের ভেতর দিয়ে: ডেনড্রন থেকে কোষদেহ, তারপর লম্বা অ্যাক্সন বেয়ে সামনে।' },
  { id: 'brain', name: 'মস্তিষ্ক', cap: 'স্নায়ুটিস্যু অনুভূতিটি মস্তিষ্কে পৌঁছে দিল। মস্তিষ্ক অসংখ্য নিউরন দিয়ে তৈরি — সে বুঝল, “মশা কামড়াচ্ছে!”' },
  { id: 'act', name: 'সাড়া', cap: 'মস্তিষ্ক হাতকে নির্দেশ পাঠাল — হাত মশা মারার চেষ্টা করল! দেহের কার্যকর অংশ এভাবে উদ্দীপনায় সাড়া দেয়।' },
  { id: 'memory', name: 'স্মৃতি', cap: 'স্নায়ুটিস্যু ঘটনাটি স্মৃতিতে ধরে রাখে, আর দেহের নানা কাজের মধ্যে সমন্বয় করে।' },
  { id: 'end', name: 'সারকথা', cap: 'স্নায়ুটিস্যুর কাজ: উদ্দীপনা মস্তিষ্কে পাঠানো, সাড়া দেওয়া, স্মৃতিতে ধারণ, আর শারীরবৃত্তীয় কাজের সমন্বয়।' },
];

export function initScene({ gsap, reduced }) {
  const svg = $('#scene');
  const el = (tag, attrs = {}, parent = svg) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent.append(n); return n; };
  const ic = (name, x, y, size, parent) => el('use', { href: `${ICON_SPRITE}#i-${name}`, x: x - size / 2, y: y - size / 2, width: size, height: size }, parent);
  const label = (txt, x, y, size, parent, fill = INK, weight = 700) => { const t = el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill, 'font-weight': weight, 'font-family': 'Noto Serif Bengali, serif' }, parent); t.textContent = txt; return t; };

  el('rect', { width: 960, height: 540, fill: '#fff8e8' });
  for (let x = 0; x < 960; x += 40) el('line', { x1: x, y1: 0, x2: x, y2: 540, stroke: 'rgba(29,36,51,.05)' });
  for (let y = 0; y < 540; y += 40) el('line', { x1: 0, y1: y, x2: 960, y2: y, stroke: 'rgba(29,36,51,.05)' });

  const shots = {};
  ['title', 'body', 'neuron', 'memory', 'end'].forEach((k) => (shots[k] = el('g', { opacity: 0 })));

  /* --- title --- */
  label('মশা কামড়ালে', 480, 220, 60, shots.title);
  label('দেহে কী ঘটে?', 480, 300, 60, shots.title, '#7b5cff');
  const tMos = ic('mosquito', 200, 140, 100, shots.title);
  ic('brain', 760, 400, 110, shots.title);

  /* --- body (used by bite / brain / act / memory) --- */
  const B = shots.body;
  el('rect', { x: 110, y: 215, width: 120, height: 300, rx: 46, fill: '#38bdf8', stroke: INK, 'stroke-width': 4 }, B);
  el('rect', { x: 205, y: 248, width: 440, height: 48, rx: 24, fill: '#f6c48f', stroke: INK, 'stroke-width': 4 }, B);
  el('circle', { cx: 660, cy: 272, r: 30, fill: '#f6c48f', stroke: INK, 'stroke-width': 4 }, B);
  el('circle', { cx: 170, cy: 140, r: 78, fill: '#f6c48f', stroke: INK, 'stroke-width': 4 }, B);
  const brainGlow = el('circle', { cx: 170, cy: 128, r: 58, fill: '#ffd23f', opacity: 0 }, B);
  ic('brain', 170, 128, 92, B);
  const sensePath = el('path', { d: 'M520 262 C420 262 300 262 232 262 C196 262 178 228 172 176', fill: 'none', stroke: '#7b5cff', 'stroke-width': 5, 'stroke-dasharray': '10 8', opacity: 0.25 }, B);
  const motorPath = el('path', { d: 'M160 176 C140 250 150 340 250 400 C290 420 320 430 352 432', fill: 'none', stroke: '#ff8a3d', 'stroke-width': 5, 'stroke-dasharray': '10 8', opacity: 0.25 }, B);
  const hand = ic('hand', 380, 440, 100, B);
  const bite = el('circle', { cx: 520, cy: 262, r: 6, fill: '#ff5d8f', opacity: 0 }, B);
  const biteRing = el('circle', { cx: 520, cy: 262, r: 12, fill: 'none', stroke: '#ff5d8f', 'stroke-width': 4, opacity: 0 }, B);
  const mos = ic('mosquito', 860, 80, 90, B);
  const sensePulse = el('circle', { r: 12, fill: '#7b5cff', stroke: INK, 'stroke-width': 3, opacity: 0 }, B);
  const motorPulse = el('circle', { r: 12, fill: '#ff8a3d', stroke: INK, 'stroke-width': 3, opacity: 0 }, B);
  const slap = label('ঠাস!', 650, 175, 54, B, '#ff5d8f', 800); slap.setAttribute('opacity', 0);
  const think = label('মশা কামড়াচ্ছে!', 380, 70, 30, B, '#7b5cff'); think.setAttribute('opacity', 0);
  const thinkBox = el('rect', { x: 250, y: 30, width: 260, height: 58, rx: 20, fill: '#fff', stroke: INK, 'stroke-width': 3, opacity: 0 }, B);
  B.insertBefore(thinkBox, think);

  /* --- neuron close-up --- */
  const N = shots.neuron;
  label('স্নায়ুকোষ বা নিউরন', 480, 70, 36, N, '#7b5cff');
  const dend = 'M250 280 L170 200 M170 200 L140 205 M170 200 L165 165 M250 280 L150 300 M150 300 L120 285 M150 300 L125 330 M250 280 L180 370 M180 370 L150 385 M250 280 L235 175 M235 175 L210 160 M235 175 L250 150';
  el('path', { d: dend, stroke: INK, 'stroke-width': 11, fill: 'none', 'stroke-linecap': 'round' }, N);
  el('path', { d: dend, stroke: '#a98bea', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, N);
  el('circle', { cx: 270, cy: 280, r: 52, fill: '#d9cbff', stroke: INK, 'stroke-width': 4 }, N);
  el('circle', { cx: 270, cy: 280, r: 18, fill: '#5a3fbf' }, N);
  el('path', { d: 'M322 280 H780', stroke: INK, 'stroke-width': 22, 'stroke-linecap': 'round' }, N);
  el('path', { d: 'M322 280 H780', stroke: '#ffd23f', 'stroke-width': 13, 'stroke-linecap': 'round', 'stroke-dasharray': '60 10' }, N);
  const term = 'M780 280 L840 230 M780 280 L850 280 M780 280 L840 330';
  el('path', { d: term, stroke: INK, 'stroke-width': 11, fill: 'none', 'stroke-linecap': 'round' }, N);
  el('path', { d: term, stroke: '#a98bea', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, N);
  const nLabels = [label('ডেনড্রন', 150, 150, 30, N), label('কোষদেহ', 270, 380, 30, N), label('অ্যাক্সন', 560, 250, 30, N)];
  const nPath = el('path', { d: 'M140 205 L170 200 L250 280 L322 280 L780 280 L850 280', fill: 'none', stroke: 'none' }, N);
  const nPulse = el('circle', { r: 15, fill: '#ff5d8f', stroke: INK, 'stroke-width': 3, opacity: 0 }, N);
  label('উদ্দীপনা →', 560, 470, 30, N, '#ff5d8f');

  /* --- memory --- */
  const M = shots.memory;
  el('circle', { cx: 270, cy: 70, r: 10, fill: '#fff', stroke: INK, 'stroke-width': 3 }, M);
  el('circle', { cx: 300, cy: 46, r: 14, fill: '#fff', stroke: INK, 'stroke-width': 3 }, M);
  el('rect', { x: 330, y: 20, width: 380, height: 150, rx: 40, fill: '#fff', stroke: INK, 'stroke-width': 4 }, M);
  ic('mosquito', 400, 95, 80, M);
  label('মনে রাখব:', 560, 80, 30, M, '#7b5cff');
  label('মশা = চুলকানি!', 560, 125, 30, M);

  /* --- end: four functions --- */
  const E = shots.end;
  label('স্নায়ুটিস্যুর ৪টি কাজ', 480, 70, 40, E, '#7b5cff');
  const items = [['eye', 'উদ্দীপনা মস্তিষ্কে পাঠায়'], ['hand', 'উদ্দীপনায় সাড়া দেয়'], ['brain', 'স্মৃতিতে ধারণ করে'], ['neuron', 'কাজের সমন্বয় করে']];
  const endCards = items.map(([name, txt], i) => {
    const outer = el('g', { transform: `translate(${135 + i * 230} 290)` }, E);
    const card = el('g', { opacity: 0 }, outer);
    el('rect', { x: -100, y: -150, width: 200, height: 260, rx: 24, fill: '#fff', stroke: INK, 'stroke-width': 4 }, card);
    ic(name, 0, -60, 110, card);
    label(txt, 0, 70, 19, card);
    return card;
  });

  /* ================= timeline ================= */
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } });
  const starts = {};
  const mark = (id) => { starts[id] = tl.duration(); tl.addLabel(id); };
  const along = (path, dot, dur, pos) => {
    const len = path.getTotalLength(), p = { t: 0 };
    tl.set(dot, { opacity: 1 }, pos);
    tl.to(p, { t: 1, duration: dur, ease: 'none', onUpdate: () => { const pt = path.getPointAtLength(p.t * len); dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y); } }, pos === undefined ? '>' : '<');
    tl.set(dot, { opacity: 0 });
  };

  // title
  mark('title');
  tl.to(shots.title, { opacity: 1, duration: 0.5 });
  tl.from(shots.title.querySelectorAll('text'), { y: 30, opacity: 0, stagger: 0.3, duration: 0.7 }, '<');
  tl.to(tMos, { attr: { x: 330, y: 60 }, duration: 1.6, ease: 'sine.inOut' }, '<');
  tl.to({}, { duration: 1 });
  tl.to(shots.title, { opacity: 0, duration: 0.4 });

  // bite
  mark('bite');
  tl.to(shots.body, { opacity: 1, duration: 0.5 });
  tl.to(mos, { attr: { x: 600, y: 120 }, duration: 1.0, ease: 'sine.inOut' });
  tl.to(mos, { attr: { x: 476, y: 196 }, duration: 0.9, ease: 'sine.out' });
  tl.to(bite, { opacity: 1, duration: 0.2 });
  tl.fromTo(biteRing, { opacity: 1, attr: { r: 8 } }, { opacity: 0, attr: { r: 40 }, duration: 0.8, repeat: 1 });
  tl.to({}, { duration: 0.8 });
  tl.to(shots.body, { opacity: 0, duration: 0.4 });

  // neuron
  mark('neuron');
  tl.to(shots.neuron, { opacity: 1, duration: 0.5 });
  tl.from(nLabels, { opacity: 0, y: 20, stagger: 0.5, duration: 0.4 });
  along(nPath, nPulse, 3.2);
  tl.to({}, { duration: 0.6 });
  tl.to(shots.neuron, { opacity: 0, duration: 0.4 });

  // brain
  mark('brain');
  tl.to(shots.body, { opacity: 1, duration: 0.5 });
  tl.to(sensePath, { opacity: 1, duration: 0.3 });
  along(sensePath, sensePulse, 2.2);
  tl.to(brainGlow, { opacity: 0.9, duration: 0.3 });
  tl.to(brainGlow, { attr: { r: 70 }, duration: 0.4, yoyo: true, repeat: 3 });
  tl.to([thinkBox, think], { opacity: 1, duration: 0.4 }, '<');
  tl.to({}, { duration: 0.8 });

  // act
  mark('act');
  tl.to(motorPath, { opacity: 1, duration: 0.3 });
  along(motorPath, motorPulse, 1.8);
  tl.to(hand, { attr: { x: 470, y: 140 }, duration: 0.55, ease: 'back.in(2)' });
  tl.to(slap, { opacity: 1, duration: 0.1 });
  tl.to(mos, { attr: { x: 820, y: 30 }, duration: 0.6, ease: 'power2.out' }, '<');
  tl.to({}, { duration: 0.8 });
  tl.to(slap, { opacity: 0, duration: 0.3 });
  tl.to(hand, { attr: { x: 330, y: 390 }, duration: 0.6 }, '<');
  tl.to([thinkBox, think], { opacity: 0, duration: 0.3 }, '<');

  // memory
  mark('memory');
  tl.to(shots.memory, { opacity: 1, duration: 0.5 });
  tl.to(brainGlow, { opacity: 0.5, duration: 0.4, yoyo: true, repeat: 3 }, '<');
  tl.to({}, { duration: 2.2 });
  tl.to([shots.memory, shots.body], { opacity: 0, duration: 0.5 });

  // end
  mark('end');
  tl.to(shots.end, { opacity: 1, duration: 0.5 });
  endCards.forEach((c) => tl.fromTo(c, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.5, ease: 'back.out(1.6)' }));
  tl.to({}, { duration: 2.5 });

  /* ================= player UI ================= */
  const pp = $('#pp'), big = $('#big-play'), scrub = $('#scrub'), time = $('#time'), cap = $('#caption'), chapEl = $('#chapters'), replay = $('#replay');
  const fmt = (s) => `${toBn(Math.floor(s / 60))}:${toBn(String(Math.floor(s % 60)).padStart(2, '0'))}`;
  const chBtns = CHAPTERS.map((c) => {
    const li = document.createElement('li');
    const b = document.createElement('button'); b.type = 'button'; b.textContent = c.name;
    b.addEventListener('click', () => { tl.seek(starts[c.id] + 0.01); sync(); });
    li.append(b); chapEl.append(li); return b;
  });
  let cur = -1;
  function sync() {
    const t = tl.time();
    scrub.value = Math.round(tl.progress() * 1000);
    time.textContent = `${fmt(t)} / ${fmt(tl.duration())}`;
    let idx = 0; CHAPTERS.forEach((c, i) => { if (t >= starts[c.id]) idx = i; });
    if (idx !== cur) { cur = idx; cap.textContent = CHAPTERS[idx].cap; chBtns.forEach((b, i) => b.classList.toggle('on', i === idx)); }
  }
  const setPlaying = (on) => { pp.innerHTML = icon(on ? 'pause' : 'play'); pp.setAttribute('aria-label', on ? 'থামাও' : 'চালাও'); big.classList.toggle('hide', on || tl.progress() > 0.01); };
  tl.eventCallback('onUpdate', sync);
  tl.eventCallback('onComplete', () => { setPlaying(false); big.classList.remove('hide'); big.innerHTML = icon('replay'); });
  import('../../../../../../shared/js/narration.js').then(({ attachNarration }) => attachNarration({ gsap, tl, starts, chapters: CHAPTERS, base: new URL('./audio/', import.meta.url) })).catch(() => {});
  const toggle = () => {
    if (tl.progress() >= 1) tl.restart(); else tl.paused() ? tl.play() : tl.pause();
    setPlaying(!tl.paused()); big.innerHTML = icon('play');
  };
  pp.addEventListener('click', toggle);
  big.addEventListener('click', toggle);
  replay.addEventListener('click', () => { tl.restart(); setPlaying(true); });
  scrub.addEventListener('input', () => { tl.progress(scrub.value / 1000); sync(); });
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && !tl.paused()) { tl.pause(); setPlaying(false); } }, { threshold: 0.2 }).observe($('#player'));

  tl.seek(0.9).pause();
  sync();
  cap.textContent = reduced ? 'চালাও বোতামে চাপ দাও, অথবা নিচের অধ্যায়গুলোতে চাপ দিয়ে এক এক দৃশ্য দেখো।' : 'চালাও বোতামে চাপ দিয়ে দৃশ্যটি দেখো।';
  cur = -1;
}
