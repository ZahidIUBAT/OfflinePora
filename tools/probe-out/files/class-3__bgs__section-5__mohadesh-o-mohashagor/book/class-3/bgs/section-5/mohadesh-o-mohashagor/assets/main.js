// Class 3 BGS · Section 5 · মহাদেশ ও মহাসাগর — interactions ("কাছুর সাগর-পাড়ি পাসপোর্ট")
import { toBn, reducedMotion, progressBar, reveal, whenVisible, mcqQuiz, store } from '../../../../../../shared/js/lesson-kit.js';
// New kit functions via the namespace: an old cached lesson-kit.js then only means no progress saving, not a dead page.
import * as kit from '../../../../../../shared/js/lesson-kit.js';
import { WORLD, WORLD_OUTLINE, WORLD_GRAT, WORLD_LABEL, WORLD_PROJ, GLOBE, ASIA, ASIA_W, ASIA_H, ASIA_LABEL } from './geo.js';
import { SCENE, LANDFORM } from './pics.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
// Lessons are split into separate pages: each block runs only when its part is on this page.
const part = (sel, fn) => { if ($(sel)) fn(); };
const RM = reducedMotion();
const CDN = { chart: 'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js' };
const loaded = {};
const loadScript = (src) => (loaded[src] ||= new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = src; sc.async = true; sc.onload = res; sc.onerror = rej; document.head.append(sc); }));

const INK = '#14304f', CORAL = '#e4572e', SEA = '#3d8fd1', SAND = '#efe2c2', GOLD = '#e9b949';
const bn = toBn;
const F = 'font-family="Noto Serif Bengali, serif"';
const T = (x, y, txt, size = 16, fill = INK, anchor = 'middle', weight = 800, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}" ${F} stroke="#fff" stroke-width="${size / 4}" paint-order="stroke" stroke-linejoin="round" ${extra}>${txt}</text>`;
const say = (el, html, cls = '') => { if (!el) return; el.innerHTML = html; el.classList.toggle('ok', cls === 'ok'); el.classList.toggle('no', cls === 'no'); };
const shake = (el) => { if (!el) return; el.classList.remove('shake'); void el.getBoundingClientRect(); el.classList.add('shake'); };
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const TRY = 'আবার দেখো, তুমি পারবে!';
// map labels are SVG text; on phones the maps shrink to about half, so labels get a bit bigger there
const LS = window.innerWidth < 600 ? 1.35 : 1;

/* ---------- names and fixed colours ---------- */
const CK = ['asia', 'africa', 'namerica', 'samerica', 'antarctica', 'europe', 'oceania'];
const CN = { asia: 'এশিয়া', africa: 'আফ্রিকা', namerica: 'উত্তর আমেরিকা', samerica: 'দক্ষিণ আমেরিকা', antarctica: 'এন্টার্কটিকা', europe: 'ইউরোপ', oceania: 'অস্ট্রেলিয়া/ওশেনিয়া' };
const CC = { asia: '#86b86b', africa: '#f6c344', namerica: '#f2994a', samerica: '#2a9d8f', antarctica: '#d6ecf5', europe: '#b39ddb', oceania: '#e76f51' };
const OK = ['pacific', 'atlantic', 'indian', 'southern', 'arctic'];
const ON = { pacific: 'প্রশান্ত মহাসাগর', atlantic: 'আটলান্টিক মহাসাগর', indian: 'ভারত মহাসাগর', southern: 'দক্ষিণ মহাসাগর', arctic: 'আর্কটিক মহাসাগর' };
const OL = { pacific: ['pacific', 'pacificW'], atlantic: ['atlantic'], indian: ['indian'], southern: ['southern'], arctic: ['arctic'] };

$$('[data-scene]').forEach((el) => { el.innerHTML = SCENE[el.dataset.scene]?.() || ''; });
progressBar(INK);
reveal();

/* ---------- badge: passport stamps ---------- */
const BADGE_KEY = 'c3-bgs-5-stamps';
const stamped = new Set(store.get(BADGE_KEY, []));
let armed = false;
const drawBadge = () => {
  const t = $('#badge-txt'), g = $('#badge-stamps');
  if (t) t.textContent = `সিল: ${bn(stamped.size)}`;
  if (!g) return;
  const cols = [CORAL, SEA, '#2a9d8f'];
  g.innerHTML = [0, 1, 2].map((i) => {
    const on = stamped.size > i * 4;
    return `<g transform="translate(${10 + i * 21} 12) rotate(${[-12, 6, -4][i]})"><circle r="9" fill="${on ? cols[i] : 'none'}" stroke="${on ? INK : '#9aa'}" stroke-width="1.6" stroke-dasharray="${on ? '0' : '2 2'}"/><circle r="5.5" fill="none" stroke="${on ? '#fff' : '#9aa'}" stroke-width="1"/></g>`;
  }).join('');
};
drawBadge();
// lesson completion (lesson-kit): report awarded points
const stamp = (key, ...rest) => { const r = stampBase(key, ...rest); if (armed) kit.point?.(key); return r; };
const stampBase = (key) => {
  if (!armed || stamped.has(key)) return;
  stamped.add(key); store.set(BADGE_KEY, [...stamped]);
  drawBadge();
  const b = $('#badge-txt')?.parentElement; if (!b) return;
  b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
};

/* ---------- map helpers ---------- */
const { S: PS, W: PW, H: PH } = WORLD_PROJ;
const svgPoint = (svg, e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const m = svg.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 }; };
// inverse of the Natural Earth projection used in geo.js
const invProj = (x, y) => {
  const X = (x - PW / 2) / PS, Y = (PH / 2 - y) / PS;
  let p = Y;
  for (let i = 0; i < 20; i++) {
    const p2 = p * p, p4 = p2 * p2;
    const f = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4))) - Y;
    const d = 1.007226 + 3 * 0.015085 * p2 + 7 * -0.044475 * p4 * p2 + 9 * 0.028874 * p4 * p4 + 11 * -0.005916 * p4 * p4 * p2;
    p -= f / d;
  }
  if (!Number.isFinite(p) || Math.abs(p) > Math.PI / 2 + 1e-6) return null;
  const p2 = p * p, p4 = p2 * p2;
  const l = X / (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)));
  if (Math.abs(l) > Math.PI) return null;
  return [l * 180 / Math.PI, p * 180 / Math.PI];
};
// which ocean is at (lon, lat)? Simple boundaries good enough for a tap game on open water.
const oceanAt = (lon, lat) => {
  if (lat >= 66) return 'arctic';
  if (lat <= -60) return 'southern';
  if (lon >= 20 && lon <= 147) {
    if (lat < 30) return (lon < 100 || lat < -8) ? 'indian' : 'pacific';
    if (lon >= 100) return 'pacific';
    if (lon < 60 && !(lon > 46 && lon < 55.5 && lat > 36 && lat < 48)) return 'atlantic'; // Mediterranean / Black Sea, not the Caspian lake
    return null;
  }
  if (lon > 147) return 'pacific';
  const west = lat < 8 ? -70 : lat < 18 ? -77 - (lat - 8) * 1.8 : lat < 30 ? -97 : lat < 50 ? -100 : -110;
  return lon >= west ? 'atlantic' : 'pacific';
};
const landLabel = (k, size = 17) => { const [x, y] = WORLD_LABEL[k]; return T(x, y, CN[k], Math.round((k === 'oceania' ? size - 2 : size) * LS)); };
// one ocean name at a label anchor; the right-edge Pacific label is split in two lines so it stays inside the map
const oceanLabel = (k, p, size = 14) => { const [x, y] = WORLD_LABEL[p], it = 'font-style="italic"'; size = Math.round(size * LS);
  return p === 'pacificW' ? T(x, y - size * .55, 'প্রশান্ত', size, '#0d3a66', 'middle', 800, it) + T(x, y + size * .75, 'মহাসাগর', size, '#0d3a66', 'middle', 800, it) : T(x, y, ON[k], size, '#0d3a66', 'middle', 800, it); };
const oceanLabels = (size = 14) => OK.map((k) => OL[k].map((p) => oceanLabel(k, p, size)).join('')).join('');
const compass = (x, y) => `<g transform="translate(${x} ${y})"><circle r="15" fill="#fffcf3" stroke="${INK}" stroke-width="1.5"/><path d="M0 -13 L3 0 L0 13 L-3 0Z" fill="${CORAL}" stroke="${INK}" stroke-width="1"/><path d="M-13 0 L0 -3 L13 0 L0 3Z" fill="${INK}"/>${T(0, -18, 'উ', 11)}</g>`;
// draw a world map into an <svg>; fill(k) gives each continent's colour
const worldMap = (svg, { fill = (k) => CC[k], ocean = SEA, labels = false, oLabels = false, tap = false, extra = '' } = {}) => {
  svg.innerHTML = `<path class="ocean" d="${WORLD_OUTLINE}" fill="${ocean}" stroke="${INK}" stroke-width="2"/>
    <path d="${WORLD_GRAT}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width=".8" pointer-events="none"/>
    <g class="conts">${CK.map((k) => `<path class="cpath${tap ? ' tappable' : ''}" data-k="${k}" d="${WORLD[k]}" fill="${fill(k)}" stroke="${k === 'antarctica' ? '#9ab' : '#fff'}" stroke-width=".55"${tap ? ' tabindex="0" role="button" aria-label="একটি মহাদেশ"' : ''}/>`).join('')}</g>
    <g class="labels" pointer-events="none">${labels ? CK.map((k) => landLabel(k)).join('') : ''}${oLabels ? oceanLabels() : ''}</g>
    <g class="fx" pointer-events="none">${extra}</g>`;
  if (tap) $$('.cpath', svg).forEach((p) => p.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); p.dispatchEvent(new MouseEvent('click', { bubbles: true })); } }));
};
const fxAdd = (svg, html) => { const g = $('.fx', svg); if (g) g.insertAdjacentHTML('beforeend', html); };
const ripple = (svg, x, y, c = '#fff') => { if (RM) return; fxAdd(svg, `<circle class="ripple" cx="${x}" cy="${y}" r="14" fill="none" stroke="${c}" stroke-width="3"/>`); setTimeout(() => $('.fx .ripple', svg)?.remove(), 900); };
const sunMap = (host, title, keys, names) => {
  host.innerHTML = `<div class="core">${title}</div>${keys.map((k) => `<div class="ray" data-k="${k}">?</div>`).join('')}`;
  return (k) => { const r = $(`.ray[data-k="${k}"]`, host); if (r) { r.textContent = names[k]; r.classList.add('filled'); } };
};
const PAL = ['#f2994a', '#2a9d8f', '#b39ddb', '#f6c344', '#86b86b', '#e76f51', '#7ec8e3', '#e86fa8'];
const palette = (host, onPick) => {
  let cur = PAL[0];
  host.innerHTML = PAL.map((c, i) => `<button type="button" role="radio" aria-checked="${i ? 'false' : 'true'}" aria-label="রং ${bn(i + 1)}" data-c="${c}" style="background:${c}"></button>`).join('');
  $$('button', host).forEach((b) => b.addEventListener('click', () => { $$('button', host).forEach((x) => x.setAttribute('aria-checked', x === b ? 'true' : 'false')); cur = b.dataset.c; onPick?.(cur); }));
  return () => cur;
};
const fillSel = (sel, list) => { sel.innerHTML = `<option value="">— বেছে নাও —</option>${list.map((w) => `<option>${w}</option>`).join('')}`; };
const checkSel = (scope) => { let all = true; $$('select', scope).forEach((s) => { const g = s.dataset.a.split('|').includes(s.value); s.classList.toggle('right', g); s.classList.toggle('wrong', !g); all &&= g; }); return all; };
const chipPicker = (host, items, render = (it) => it.label) => {
  let sel = null;
  host.innerHTML = items.map((it) => `<button type="button" class="chip" aria-pressed="false" data-v="${it.v}">${render(it)}</button>`).join('');
  $$('button', host).forEach((b) => b.addEventListener('click', () => { sel = sel === b ? null : b; $$('button', host).forEach((x) => x.setAttribute('aria-pressed', x === sel ? 'true' : 'false')); }));
  return { get: () => sel, done: (b) => { b.classList.add('done'); b.setAttribute('aria-pressed', 'false'); b.disabled = true; sel = null; }, clear: () => { sel = null; $$('button', host).forEach((x) => x.setAttribute('aria-pressed', 'false')); } };
};

/* ---------- hero: continents pop in, কাছু swims through the oceans ---------- */
part('#hero-svg', function hero() {
  const svg = $('#hero-svg');
  // route in lon/lat through open water: বঙ্গোপসাগর → ভারত → দক্ষিণ আফ্রিকার নিচ → আটলান্টিক → আর্কটিক
  const toXY = (lon, lat) => { const l = lon * Math.PI / 180, p = lat * Math.PI / 180, p2 = p * p, p4 = p2 * p2;
    const x = l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)));
    const y = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)));
    return [PW / 2 + x * PS, PH / 2 - y * PS]; };
  const pts = [[89.5, 17], [84, -6], [64, -34], [22, -44], [-8, -28], [-28, 0], [-38, 28], [-32, 52], [-12, 68], [4, 78]].map(([a, b]) => toXY(a, b));
  let d = `M${pts[0].map((v) => v.toFixed(1)).join(' ')}`;
  for (let i = 0; i < pts.length - 1; i++) { // Catmull-Rom → cubic Bézier
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1.map((v) => v.toFixed(1)).join(' ')} ${c2.map((v) => v.toFixed(1)).join(' ')} ${p2.map((v) => v.toFixed(1)).join(' ')}`;
  }
  const draw = () => {
    worldMap(svg, { labels: false });
    $$('.cpath', svg).forEach((p, i) => { p.classList.add('pop-in'); p.style.animationDelay = `${0.2 + i * 0.35}s`; });
    $('.labels', svg).innerHTML = CK.map((k, i) => `<g class="fade-in" style="animation-delay:${0.5 + i * 0.35}s">${landLabel(k, 16)}</g>`).join('')
      + `<g class="fade-in" style="animation-delay:3s">${oceanLabels(13)}</g>`;
    const turtle = `<svg x="-22" y="-22" width="44" height="44" viewBox="0 0 100 100" overflow="visible"><use href="#ch-kachu"/></svg>`;
    fxAdd(svg, `<path d="${d}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round" opacity=".9"/>
      <g>${RM ? `<g transform="translate(${pts[0][0]} ${pts[0][1]})">${turtle}</g>` : `<g>${turtle}<animateMotion dur="14s" begin="1s" repeatCount="indefinite" rotate="auto" path="${d}"/></g>`}</g>
      ${compass(612, 32)}`);
  };
  draw();
  $('#hero-replay').addEventListener('click', draw);
});

/* ---------- ১: squashed ball ---------- */
part('#shape-svg', function shape() {
  const svg = $('#shape-svg'), r = $('#shape-range'), out = $('#shape-out');
  const draw = () => {
    const v = +r.value, ry = 80 * (1 - v * 0.03), ar = v * 2.4;
    svg.innerHTML = `<defs><clipPath id="ball-clip"><ellipse cx="150" cy="100" rx="80" ry="${ry}"/></clipPath></defs>
      <ellipse cx="150" cy="100" rx="80" ry="${ry}" fill="${SEA}" stroke="${INK}" stroke-width="3"/>
      <g clip-path="url(#ball-clip)" fill="#86b86b" stroke="${INK}" stroke-width="1.5">
        <path d="M110 ${100 - ry * .6} q20 -10 34 6 q-4 18 -22 22 q-18 -6 -12 -28Z"/><path d="M160 ${100 - ry * .1} q24 -6 30 14 q-8 22 -28 26 q-10 -18 -2 -40Z"/></g>
      <g fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.2"><ellipse cx="150" cy="100" rx="80" ry="${ry * .45}"/><path d="M70 100 H230"/><ellipse cx="150" cy="100" rx="35" ry="${ry}"/></g>
      ${v ? `<path d="M150 ${100 - ry - 6 - ar} V${100 - ry - 4} M144 ${100 - ry - 10} L150 ${100 - ry - 4} L156 ${100 - ry - 10}" fill="none" stroke="${CORAL}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M150 ${100 + ry + 6 + ar} V${100 + ry + 4} M144 ${100 + ry + 10} L150 ${100 + ry + 4} L156 ${100 + ry + 10}" fill="none" stroke="${CORAL}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
      ${T(40, 30, 'উত্তর', 15, INK, 'middle')}${T(40, 186, 'দক্ষিণ', 15, INK, 'middle')}`;
    out.textContent = v === 0 ? 'একেবারে গোল বল' : v < 5 ? 'উত্তর-দক্ষিণে একটু চাপা' : 'অনেক চাপা (বাড়িয়ে দেখানো)';
  };
  r.addEventListener('input', draw);
  draw();
});

/* ---------- ১: four-piece roti — one piece land ---------- */
part('#roti-svg', function roti() {
  const svg = $('#roti-svg'), land = [false, false, false, false];
  const arc = (i) => { const a0 = -Math.PI / 2 + i * Math.PI / 2, a1 = a0 + Math.PI / 2, c = 110, R = 95;
    return `M${c} ${c} L${(c + R * Math.cos(a0)).toFixed(1)} ${(c + R * Math.sin(a0)).toFixed(1)} A${R} ${R} 0 0 1 ${(c + R * Math.cos(a1)).toFixed(1)} ${(c + R * Math.sin(a1)).toFixed(1)}Z`; };
  const mid = (i) => { const a = -Math.PI / 4 + i * Math.PI / 2; return [110 + 52 * Math.cos(a), 110 + 52 * Math.sin(a)]; };
  const draw = () => {
    svg.innerHTML = land.map((l, i) => { const [x, y] = mid(i);
      return `<g data-q="${i}" role="button" tabindex="0" aria-label="টুকরো ${bn(i + 1)}: ${l ? 'স্থল' : 'জল'}"><path d="${arc(i)}" fill="${l ? '#c69a5a' : SEA}" stroke="${INK}" stroke-width="3"/>
        ${l ? `<path d="M${x - 16} ${y + 8} L${x - 4} ${y - 10} L${x + 4} ${y} L${x + 10} ${y - 6} L${x + 18} ${y + 8}Z" fill="#6aa66b" stroke="${INK}" stroke-width="1.5"/>` : `<path d="M${x - 16} ${y} q8 -6 16 0 t16 0 M${x - 12} ${y + 10} q8 -6 16 0 t12 0" fill="none" stroke="#fff" stroke-width="2"/>`}
        ${T(x, y + 30, l ? 'স্থল' : 'জল', 14)}</g>`; }).join('');
    $$('[data-q]', svg).forEach((g) => { const go = () => { land[+g.dataset.q] = !land[+g.dataset.q]; draw(); check(); }; g.addEventListener('click', go); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); });
  };
  const check = () => {
    const n = land.filter(Boolean).length;
    $('#roti-count').textContent = `স্থল: ${bn(n)} ভাগ · জল: ${bn(4 - n)} ভাগ`;
    if (n === 1) { say($('#roti-msg'), 'ঠিক! পৃথিবীর চার ভাগের এক ভাগ স্থল, আর বাকি তিন ভাগ জল।', 'ok'); stamp('roti'); }
    else if (n === 0) say($('#roti-msg'), 'সব জল? তাহলে আমরা থাকব কোথায়! একটি টুকরো স্থল করো।', 'no');
    else say($('#roti-msg'), `স্থল বেশি হয়ে গেছে। পৃথিবীর মাত্র এক ভাগ স্থল। ${TRY}`, 'no');
  };
  draw();
});

/* ---------- ১: landforms ---------- */
part('#land-grid', function landforms() {
  const L = [
    { v: 'plain', label: 'সমভূমি', why: 'সমভূমি: সমান, নিচু জমি। আমাদের বাংলাদেশের বেশিরভাগ জায়গাই সমভূমি।' },
    { v: 'plateau', label: 'মালভূমি', why: 'মালভূমি: উঁচু জমি, কিন্তু উপরটা টেবিলের মতো সমান।' },
    { v: 'hill', label: 'পাহাড়', why: 'পাহাড়: আশপাশের জমির চেয়ে উঁচু, ঢালু ভূমি।' },
    { v: 'mountain', label: 'পর্বত', why: 'পর্বত: পাহাড়ের চেয়েও অনেক উঁচু; চূড়ায় বরফও থাকতে পারে।' },
    { v: 'desert', label: 'মরুভূমি', why: 'মরুভূমি: বালি আর পাথরে ভরা; সেখানে বৃষ্টি খুব কম হয়।' },
  ];
  const pick = chipPicker($('#land-names'), shuffle([...L]));
  const grid = $('#land-grid'); let left = L.length;
  grid.innerHTML = shuffle([...L]).map((it) => `<button type="button" class="land-tile" data-v="${it.v}" aria-label="ভূমিরূপের ছবি"><svg viewBox="0 0 120 80" aria-hidden="true">${LANDFORM[it.v]()}</svg><span class="lbl">?</span></button>`).join('');
  $$('.land-tile', grid).forEach((t) => t.addEventListener('click', () => {
    if (t.classList.contains('done')) return;
    const c = pick.get();
    if (!c) { say($('#land-msg'), 'আগে উপরের একটি নামে চাপ দাও।', 'no'); shake($('#land-names')); return; }
    const it = L.find((x) => x.v === t.dataset.v);
    if (c.dataset.v === it.v) { t.classList.add('done'); $('.lbl', t).textContent = it.label; t.setAttribute('aria-label', it.label); pick.done(c); left--; say($('#land-msg'), `ঠিক! ${it.why}`, 'ok'); if (!left) stamp('land'); }
    else { shake(t); say($('#land-msg'), `এই ছবিটা ${c.textContent} নয়। ${TRY}`, 'no'); }
  }));
});

/* ---------- ১: the book's continent map ---------- */
part('#book-map', function bookMap() { worldMap($('#book-map'), { labels: true, extra: compass(612, 32) }); });

/* ---------- ১ক: find the continent the turtle names ---------- */
part('#find-map', function findGame() {
  const svg = $('#find-map'), order = shuffle([...CK]), found = new Set();
  worldMap(svg, { fill: () => SAND, tap: true });
  const fill = sunMap($('#cont-sun'), 'মহাদেশ', CK, CN);
  const ask = () => { const k = order.find((x) => !found.has(x)); $('#find-prompt').textContent = k ? `কাছু বলছে: "${CN[k]}" কোথায়? মানচিত্রে চাপ দাও।` : 'দারুণ! সাতটি মহাদেশই খুঁজে পেয়েছ।'; return k; };
  let want = ask();
  svg.addEventListener('click', (e) => {
    const p = e.target.closest('[data-k]'); if (!want) return;
    if (!p) { say($('#find-msg'), 'ওটা তো নীল জলভাগ! মহাদেশ হলো স্থলভাগ — রঙিন জমিতে চাপ দাও।', 'no'); return; }
    const k = p.dataset.k;
    if (found.has(k)) { say($('#find-msg'), `${CN[k]} তো আগেই খুঁজে পেয়েছ। এবার ${CN[want]} খোঁজো।`, 'no'); return; }
    if (k === want) {
      found.add(k); p.setAttribute('fill', CC[k]); p.setAttribute('aria-label', CN[k]); fxAdd(svg, landLabel(k, 16)); fill(k);
      say($('#find-msg'), `ঠিক! এটাই ${CN[k]}।`, 'ok'); want = ask();
      if (!want) stamp('find');
    } else { p.classList.remove('blink'); void p.getBoundingClientRect(); p.classList.add('blink'); say($('#find-msg'), `এটা ${CN[k]}। ${CN[want]} অন্য জায়গায় — বইয়ের মানচিত্রটি আবার দেখো।`, 'no'); }
  });
});

/* ---------- ১খ: numbered pins ---------- */
part('#pin-map', function pins() {
  const svg = $('#pin-map'), order = shuffle([...CK]);
  const pin = (k, n) => { const [x, y] = WORLD_LABEL[k]; return `<g transform="translate(${x} ${y})"><path d="M0 0 L-9 -16 A11 11 0 1 1 9 -16Z" fill="${CORAL}" stroke="${INK}" stroke-width="2"/>${T(0, -17, bn(n), 14, '#fff', 'middle', 800, 'stroke="none"')}</g>`; };
  worldMap(svg, { extra: order.map((k, i) => pin(k, i + 1)).join('') + compass(612, 32) });
  $('#pin-list').innerHTML = order.map((k, i) => `<label><span class="pnum">${bn(i + 1)}</span><select data-a="${CN[k]}" aria-label="পিন ${bn(i + 1)}"></select></label>`).join('');
  $$('#pin-list select').forEach((s) => { fillSel(s, CK.map((k) => CN[k])); s.addEventListener('change', () => s.classList.remove('right', 'wrong')); });
  $('#pin-chk').addEventListener('click', () => {
    if (checkSel($('#pin-list'))) { say($('#pin-msg'), 'সব ঠিক! সাতটি মহাদেশের নামই মিলেছে।', 'ok'); stamp('pins'); }
    else say($('#pin-msg'), `লাল ঘরগুলো আবার দেখো। রং দেখে বইয়ের মানচিত্রের সাথে মিলিয়ে নাও। ${TRY}`, 'no');
  });
});

/* ---------- ১গ: paint the continents and stick their names ---------- */
part('#paint-map', function paint() {
  const svg = $('#paint-map');
  let painted = {}, named = new Set(), pick;
  const cur = palette($('#paint-pal'), () => pick?.clear());
  const setup = () => {
    painted = {}; named = new Set();
    worldMap(svg, { fill: () => '#ffffff', ocean: '#cfe6f6', tap: true });
    $$('.cpath', svg).forEach((p) => p.setAttribute('stroke', INK));
    pick = chipPicker($('#paint-names'), shuffle(CK.map((k) => ({ v: k, label: CN[k] }))));
    say($('#paint-msg'), '');
  };
  const check = () => {
    const ks = Object.keys(painted);
    if (ks.length < 7) return say($('#paint-msg'), `রং করা হয়েছে: ${bn(ks.length)} / ৭, নাম বসানো: ${bn(named.size)} / ৭`);
    const cols = new Set(ks.map((k) => painted[k]));
    if (cols.size < 7) return say($('#paint-msg'), 'দুই বা তার বেশি মহাদেশ একই রঙের! প্রতিটি মহাদেশ ভিন্ন ভিন্ন রং করো।', 'no');
    if (named.size < 7) return say($('#paint-msg'), `রং করা শেষ! এবার নাম বসাও: ${bn(named.size)} / ৭`);
    say($('#paint-msg'), 'অসাধারণ! সাতটি মহাদেশ ভিন্ন ভিন্ন রঙে রাঙানো আর নাম লেখা হয়েছে।', 'ok'); stamp('paint');
  };
  svg.addEventListener('click', (e) => {
    const p = e.target.closest('[data-k]'); if (!p) return;
    const k = p.dataset.k, c = pick.get();
    if (c) {
      if (c.dataset.v === k) { named.add(k); fxAdd(svg, landLabel(k, 16)); p.setAttribute('aria-label', CN[k]); pick.done(c); }
      else { shake($('#paint-names')); say($('#paint-msg'), `"${c.textContent}" এখানে নয় — এটা অন্য মহাদেশ। ${TRY}`, 'no'); return; }
    } else { painted[k] = cur(); p.setAttribute('fill', painted[k]); }
    check();
  });
  $('#paint-reset').addEventListener('click', setup);
  setup();
});

/* ---------- ২: drag globe, how much blue? ---------- */
part('#globe', function globe() {
  const cv = $('#globe'), ctx = cv.getContext('2d'), N = cv.width, R = N / 2 - 4, cx = N / 2, cy = N / 2;
  const range = $('#globe-range'); let lon0 = +range.value; const lat0 = 12 * Math.PI / 180, seen = new Set();
  const proj = (lo, la) => {
    const l = (lo - lon0) * Math.PI / 180, p = la * Math.PI / 180;
    const cosc = Math.sin(lat0) * Math.sin(p) + Math.cos(lat0) * Math.cos(p) * Math.cos(l);
    let x = Math.cos(p) * Math.sin(l), y = Math.cos(lat0) * Math.sin(p) - Math.sin(lat0) * Math.cos(p) * Math.cos(l);
    if (cosc < 0) { const m = Math.hypot(x, y) || 1; x /= m; y /= m; } // behind: push to the rim
    return [cx + x * R, cy - y * R];
  };
  const draw = () => {
    ctx.clearRect(0, 0, N, N);
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = SEA; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    for (const k of CK) {
      ctx.fillStyle = CC[k]; ctx.beginPath();
      for (const ring of GLOBE[k]) { for (let i = 0; i < ring.length; i += 2) { const [x, y] = proj(ring[i], ring[i + 1]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); }
      ctx.fill();
    }
    ctx.restore();
    // count water pixels inside the disc
    const d = ctx.getImageData(0, 0, N, N).data; let w = 0, all = 0;
    for (let y = 0; y < N; y += 2) for (let x = 0; x < N; x += 2) { if ((x - cx) ** 2 + (y - cy) ** 2 > (R - 2) ** 2) continue; const i = (y * N + x) * 4; all++; if (Math.abs(d[i] - 61) < 12 && Math.abs(d[i + 1] - 143) < 12 && Math.abs(d[i + 2] - 209) < 12) w++; }
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    const pct = Math.round(w / all * 100);
    $('#globe-read').textContent = `এই দিক থেকে: জল প্রায় ${bn(pct)}%, স্থল প্রায় ${bn(100 - pct)}%`;
    $('#globe-bar').style.width = `${pct}%`;
    seen.add(Math.round(((lon0 % 360) + 360) % 360 / 60) % 6);
    if (seen.size >= 4) stamp('globe');
  };
  const set = (v) => { lon0 = ((v + 540) % 360) - 180; range.value = String(Math.round(lon0 / 5) * 5); draw(); };
  range.addEventListener('input', () => { lon0 = +range.value; draw(); });
  $$('#globe-views button').forEach((b) => b.addEventListener('click', () => set(+b.dataset.lon)));
  let drag = null;
  cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, l: lon0 }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', (e) => { if (!drag) return; const scale = 180 / (cv.getBoundingClientRect().width || N); set(drag.l - (e.clientX - drag.x) * scale); });
  const end = () => { drag = null; };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  draw();
});

/* ---------- ২: the book's ocean map ---------- */
part('#ocean-map', function oceanMap() { worldMap($('#ocean-map'), { oLabels: true, extra: compass(612, 32) }); });

/* ---------- ২ক: find the ocean the turtle names ---------- */
part('#ofind-map', function oceanFind() {
  const svg = $('#ofind-map'), order = shuffle([...OK]), found = new Set();
  worldMap(svg, { fill: () => SAND });
  const fill = sunMap($('#ocean-sun'), 'মহাসাগর', OK, ON);
  const ask = () => { const k = order.find((x) => !found.has(x)); $('#ofind-prompt').textContent = k ? `কাছু বলছে: "${ON[k]}" কোথায়? নীল জলে চাপ দাও।` : 'দারুণ! পাঁচটি মহাসাগরই খুঁজে পেয়েছ।'; return k; };
  let want = ask();
  svg.addEventListener('click', (e) => {
    if (!want) return;
    if (e.target.closest('[data-k]')) { say($('#ofind-msg'), 'ওটা তো স্থলভাগ, মহাদেশ! মহাসাগর খুঁজতে নীল জলে চাপ দাও।', 'no'); return; }
    const pt = svgPoint(svg, e), ll = invProj(pt.x, pt.y), k = ll && oceanAt(ll[0], ll[1]);
    if (!k) { say($('#ofind-msg'), 'এখানে ঠিক বোঝা যাচ্ছে না। খোলা নীল জলে চাপ দাও।', 'no'); return; }
    ripple(svg, pt.x, pt.y);
    if (k === want) {
      found.add(k); fill(k);
      fxAdd(svg, OL[k].map((p) => oceanLabel(k, p)).join(''));
      say($('#ofind-msg'), `ঠিক! এটাই ${ON[k]}।${k === 'pacific' ? ' মানচিত্রের দুই পাশেই প্রশান্ত মহাসাগর।' : ''}`, 'ok'); want = ask();
      if (!want) stamp('ofind');
    } else say($('#ofind-msg'), `এখানে তো ${ON[k]}। ${ON[want]} অন্য জায়গায় খোঁজো।`, 'no');
  });
});

/* ---------- ২খ: ocean table ---------- */
part('#ocean-table', function oceanTable() {
  $$('#ocean-table select').forEach((s) => { fillSel(s, OK.map((k) => ON[k])); s.addEventListener('change', () => s.classList.remove('right', 'wrong')); });
  $('#otab-chk').addEventListener('click', () => {
    if (checkSel($('#ocean-table'))) { say($('#otab-msg'), 'সব ঠিক! উপরে আর্কটিক, এশিয়ার নিচে ভারত, দক্ষিণ আমেরিকার বামে প্রশান্ত; সবচেয়ে বড়ো প্রশান্ত, সবচেয়ে ছোটো আর্কটিক।', 'ok'); stamp('otab'); }
    else say($('#otab-msg'), `লাল ঘরগুলো আবার দেখো। মহাসাগরের মানচিত্রটি দেখে নাও। ${TRY}`, 'no');
  });
});

/* ---------- ২গ: continent or ocean? ---------- */
part('#cs-cards', function contSea() {
  const items = [['এন্টার্কটিকা', 0], ['প্রশান্ত', 1], ['অস্ট্রেলিয়া', 0], ['ভারত', 1], ['আটলান্টিক', 1], ['এশিয়া', 0], ['আফ্রিকা', 0], ['দক্ষিণ', 1]].map(([label, bin], i) => ({ label, bin, i }));
  const cards = $('#cs-cards'); let sel = null, left = items.length;
  cards.innerHTML = shuffle([...items]).map((it) => `<button type="button" class="chip" aria-pressed="false" data-i="${it.i}">${it.label}</button>`).join('');
  $$('button', cards).forEach((b) => b.addEventListener('click', () => { sel = sel === b ? null : b; $$('button', cards).forEach((x) => x.setAttribute('aria-pressed', x === sel ? 'true' : 'false')); }));
  $$('#cs-bins [data-bin]').forEach((bin) => bin.addEventListener('click', () => {
    if (!sel || !sel.isConnected) { say($('#cs-msg'), 'আগে উপরের একটি কার্ড বেছে নাও, তারপর ঘরে চাপ দাও।'); shake(cards); return; }
    const it = items[+sel.dataset.i];
    if (+bin.dataset.bin === it.bin) {
      const t = document.createElement('span'); t.textContent = it.label; $('.bin-list', bin).append(t);
      sel.remove(); sel = null; left--; bin.classList.remove('flash'); void bin.offsetWidth; bin.classList.add('flash');
      say($('#cs-msg'), it.bin ? `ঠিক! ${it.label} মহাসাগর।` : `ঠিক! ${it.label} একটি মহাদেশ।`, 'ok');
      if (!left) { say($('#cs-msg'), 'সব ঠিক! মহাদেশ: এন্টার্কটিকা, অস্ট্রেলিয়া, এশিয়া, আফ্রিকা। মহাসাগর: প্রশান্ত, ভারত, আটলান্টিক, দক্ষিণ।', 'ok'); stamp('csort'); }
    } else { shake(bin); say($('#cs-msg'), `${it.label} এই ঘরে নয়। ${TRY}`, 'no'); }
  }));
});

/* ---------- ২ঘ: pour blue into the water, then place ocean names ---------- */
part('#opaint-map', function oceanPaint() {
  const svg = $('#opaint-map'); let blue = false; const placed = new Set();
  worldMap(svg, { ocean: '#ffffff', labels: true, extra: compass(612, 32) });
  const ocean = $('.ocean', svg); ocean.style.transition = 'fill .8s'; ocean.classList.add('tappable');
  const pick = chipPicker($('#opaint-names'), shuffle(OK.map((k) => ({ v: k, label: ON[k] }))));
  svg.addEventListener('click', (e) => {
    if (e.target.closest('[data-k]')) { say($('#opaint-msg'), 'ওটা স্থলভাগ (মহাদেশ)। জলভাগে চাপ দাও।', 'no'); return; }
    const pt = svgPoint(svg, e), ll = invProj(pt.x, pt.y);
    if (!ll) return;
    if (!blue) { blue = true; ocean.setAttribute('fill', SEA); ripple(svg, pt.x, pt.y); say($('#opaint-msg'), 'জলভাগ নীল হলো! এবার একটি মহাসাগরের নাম বেছে তার জায়গায় চাপ দাও।', 'ok'); return; }
    const c = pick.get();
    if (!c) { say($('#opaint-msg'), 'আগে নিচের একটি মহাসাগরের নামে চাপ দাও।'); shake($('#opaint-names')); return; }
    const k = oceanAt(ll[0], ll[1]);
    if (k === c.dataset.v) {
      placed.add(k); pick.done(c); ripple(svg, pt.x, pt.y);
      fxAdd(svg, T(Math.round(pt.x), Math.round(pt.y), ON[k], Math.round(14 * LS), '#0d3a66', 'middle', 800, 'font-style="italic"'));
      if (placed.size === 5) { say($('#opaint-msg'), 'চমৎকার! পাঁচটি মহাসাগরের অবস্থান চিহ্নিত হলো।', 'ok'); stamp('opaint'); }
      else say($('#opaint-msg'), `ঠিক জায়গা! আর বাকি ${bn(5 - placed.size)}টি।`, 'ok');
    } else say($('#opaint-msg'), `${c.textContent} এখানে নয়${k ? ` — এখানে ${ON[k]}` : ''}। ${TRY}`, 'no');
  });
});

/* ---------- ৩: continent passport explorer ---------- */
const FACTS = {
  asia: { rank: 'আয়তনে প্রথম — সবচেয়ে বড়ো', f: ['এশিয়া সবচেয়ে বড়ো মহাদেশ।', 'পৃথিবীর উচ্চতম পর্বতশৃঙ্গ মাউন্ট এভারেস্ট এখানে অবস্থিত।'] },
  africa: { rank: 'আয়তনে দ্বিতীয়', f: ['আফ্রিকা দ্বিতীয় বৃহত্তম মহাদেশ।', 'পৃথিবীর সবচেয়ে বড়ো উষ্ণ (গরম) মরুভূমি সাহারা এখানে অবস্থিত।', 'প্রাচীন সভ্যতা ও জীববৈচিত্র্যের জন্য আফ্রিকা বিখ্যাত।'],
    note: 'বইয়ে ছাপা আছে "পৃথিবীর সবচেয়ে বড়ো মরুভূমি সাহারা"; সঠিক হলো: সাহারা পৃথিবীর সবচেয়ে বড়ো <b>উষ্ণ (গরম)</b> মরুভূমি। খুব কম বৃষ্টি হয় বলে বরফে ঢাকা এন্টার্কটিকাকেও মরুভূমি ধরা হয়, আর সেটি সাহারার চেয়েও বড়ো।' },
  namerica: { rank: 'আয়তনে তৃতীয়', f: ['উত্তর আমেরিকা পৃথিবীর তৃতীয় বৃহত্তম মহাদেশ।', 'এ মহাদেশের বরফ ঢাকা উত্তর মেরু অঞ্চলে এস্কিমোরা বাস করে। তাদের ঘর বরফে তৈরি।'],
    note: 'জেনে রাখো: বরফের তৈরি এই ঘরকে বলে <b>ইগলু</b>। এস্কিমোদের আরেক নাম ইনুইট; এখন তাদের অনেকে কাঠের সাধারণ ঘরেও থাকে।' },
  samerica: { rank: 'আয়তনে চতুর্থ', f: ['দক্ষিণ আমেরিকা পৃথিবীর চতুর্থ বৃহত্তম মহাদেশ।', 'পৃথিবীর বৃহদাকার সাপ এনাকোন্ডা এখানে বাস করে।'] },
  antarctica: { rank: 'আয়তনে পঞ্চম', f: ['আয়তনে মহাদেশগুলোর মধ্যে এন্টার্কটিকা পঞ্চম।', 'এন্টার্কটিকা মহাদেশ সারা বছর বরফে ঢাকা থাকে।', 'পেঙ্গুইন এ মহাদেশের বিখ্যাত পাখি।'] },
  europe: { rank: 'আয়তনে ষষ্ঠ', f: ['মহাদেশগুলোর মধ্যে ইউরোপ মহাদেশ আয়তনের দিক দিয়ে ষষ্ঠ।', 'পৃথিবীর সবচেয়ে ছোটো দেশ ভ্যাটিকান সিটি এ মহাদেশে অবস্থিত।', 'ইউরোপের উত্তর অঞ্চলে ঠান্ডা অনেক বেশি।'],
    note: 'বানান: বইয়ে "মহদেশগুলোর" ছাপা আছে; সঠিক বানান <b>মহাদেশগুলোর</b>। আমরা এখানে সঠিক বানানটি লিখেছি।' },
  oceania: { rank: 'আয়তনে সপ্তম — সবচেয়ে ছোটো', f: ['সবচেয়ে ছোটো মহাদেশ হলো অস্ট্রেলিয়া/ওশেনিয়া।', 'এটি দ্বীপ মহাদেশ নামেও পরিচিত।', 'ক্যাঙ্গারু এ মহাদেশের পরিচয় বহন করে।'] },
};
part('#cont-tabs', function explorer() {
  const tabs = $('#cont-tabs'), seen = new Set();
  tabs.innerHTML = CK.map((k, i) => `<button type="button" role="tab" aria-selected="${i ? 'false' : 'true'}" data-k="${k}"><span class="sw" style="background:${CC[k]}"></span>${CN[k]}</button>`).join('');
  const show = (k) => {
    $$('button', tabs).forEach((b) => b.setAttribute('aria-selected', b.dataset.k === k ? 'true' : 'false'));
    worldMap($('#cont-loc'), { fill: (x) => x === k ? CC[x] : '#e6e1d3', extra: landLabel(k, 26) });
    $('#cont-scene').innerHTML = SCENE[k]();
    $('#cont-name').textContent = `${CN[k]} মহাদেশ`;
    $('#cont-rank').textContent = FACTS[k].rank;
    $('#cont-facts').innerHTML = FACTS[k].f.map((t) => `<li>${t}</li>`).join('');
    const n = $('#cont-note'); n.hidden = !FACTS[k].note; n.innerHTML = FACTS[k].note || '';
    seen.add(k); $(`button[data-k="${k}"]`, tabs).classList.add('seen');
    $('#cont-count').textContent = `ঘুরে দেখা হয়েছে: ${bn(seen.size)} / ৭`;
    if (seen.size === 7) stamp('explore');
  };
  $$('button', tabs).forEach((b) => b.addEventListener('click', () => show(b.dataset.k)));
  show('asia');
});

/* ---------- ৩ক: order by size, small → big ---------- */
const ORDER = ['oceania', 'europe', 'antarctica', 'samerica', 'namerica', 'africa', 'asia'];
// approximate areas in "how many Bangladeshes" (not in the book): area ÷ ১,৪৭,৫৭০ বর্গকিমি, rounded
const BDU = { asia: 300, africa: 210, namerica: 170, samerica: 120, antarctica: 100, europe: 70, oceania: 60 };
part('#ord-cards', function order() {
  const row = $('#ord-row'), cards = $('#ord-cards'); let n = 0;
  const setup = () => {
    n = 0;
    row.innerHTML = ORDER.map((_, i) => `<li><span class="ix">${bn(i + 1)}</span><span class="v">…</span></li>`).join('');
    cards.innerHTML = shuffle([...ORDER]).map((k) => `<button type="button" class="chip" data-k="${k}">${CN[k]}</button>`).join('');
    $('#ord-stairs').innerHTML = ''; say($('#ord-msg'), '');
    $$('button', cards).forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.k;
      if (k === ORDER[n]) {
        const li = row.children[n]; $('.v', li).textContent = CN[k]; li.classList.add('filled'); li.style.background = CC[k];
        b.remove(); n++;
        if (n === 7) { say($('#ord-msg'), 'ঠিক! ছোটো থেকে বড়ো: অস্ট্রেলিয়া/ওশেনিয়া → ইউরোপ → এন্টার্কটিকা → দক্ষিণ আমেরিকা → উত্তর আমেরিকা → আফ্রিকা → এশিয়া।', 'ok'); stairs(); stamp('order'); }
        else say($('#ord-msg'), `ঠিক! ${CN[k]} বসল।`, 'ok');
      } else { shake(b); say($('#ord-msg'), `${CN[k]} এখন নয় — এর চেয়েও ছোটো মহাদেশ বাকি আছে। "আয়তনে কততম" লেখাগুলো আবার পড়ো। ${TRY}`, 'no'); }
    }));
  };
  const stairs = () => {
    const svg = $('#ord-stairs'), bw = 80;
    svg.innerHTML = ORDER.map((k, i) => { const h = Math.round(BDU[k] / 300 * 160), x = 10 + i * 88, y = 190 - h;
      return `<g><rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="6" fill="${CC[k]}" stroke="${INK}" stroke-width="2.5" class="pop-in" style="animation-delay:${i * .15}s"/>
        ${T(x + bw / 2, y - 6, `প্রায় ${bn(BDU[k])}`, 13)}${T(x + bw / 2, 212, CN[k].replace('অস্ট্রেলিয়া/ওশেনিয়া', 'ওশেনিয়া'), 13)}</g>`; }).join('')
      + T(320, 226, 'প্রতিটি মহাদেশে প্রায় কয়টি বাংলাদেশ ধরবে (আনুমানিক, বইয়ে নেই)', 12, '#4a5d70', 'middle', 700);
  };
  $('#ord-reset').addEventListener('click', setup);
  setup();
});

/* ---------- ৩খ: feature table ---------- */
part('#feat-table', function featTable() {
  $$('#feat-table select').forEach((s) => { fillSel(s, CK.map((k) => CN[k])); s.addEventListener('change', () => s.classList.remove('right', 'wrong')); });
  $('#feat-chk').addEventListener('click', () => {
    if (checkSel($('#feat-table'))) { say($('#feat-msg'), 'সব ঠিক! প্রতিটি বৈশিষ্ট্যের সাথে মহাদেশ মিলেছে।', 'ok'); stamp('feat'); }
    else say($('#feat-msg'), `লাল ঘরগুলো আবার দেখো। উপরের মহাদেশ-ভ্রমণে ফিরে গিয়ে পড়ে নিতে পারো। ${TRY}`, 'no');
  });
});

/* ---------- ৪: Asia map helpers ---------- */
const AK = Math.cos(25 * Math.PI / 180), AS = ASIA_W / (125 * AK);
const asiaXY = (lon, lat) => [(lon - 25) * AK * AS, (56 - lat) * AS];
const ACOL = { IND: '#f2a7c3', CHN: '#f7e08a', MMR: '#9fd3ef', NPL: '#9fd3ef', BTN: '#cdb8ea', BGD: '#f6c08a', PAK: '#f6c08a', AFG: '#f7e08a', IRN: '#cdb8ea', IRQ: '#f7e08a', SAU: '#f6c08a',
  OMN: '#9fd3ef', YEM: '#f2a7c3', SYR: '#f2a7c3', TUR: '#9fd3ef', MNG: '#f6c08a', KAZ: '#cdb8ea', RUS: '#f2a7c3', JPN: '#f2a7c3', KOR: '#9fd3ef', PRK: '#cdb8ea', THA: '#f7e08a',
  LAO: '#f2a7c3', VNM: '#f6c08a', KHM: '#cdb8ea', MYS: '#f2a7c3', IDN: '#f6c08a', PHL: '#f7e08a', LKA: '#9fd3ef', UZB: '#f7e08a', TKM: '#9fd3ef', KGZ: '#f2a7c3', TJK: '#f6c08a',
  ARE: '#f2a7c3', JOR: '#cdb8ea', ISR: '#f7e08a', LBN: '#9fd3ef', KWT: '#cdb8ea', QAT: '#f2a7c3', GEO: '#f7e08a', ARM: '#f2a7c3', AZE: '#f6c08a', TWN: '#f6c08a', BRN: '#f7e08a', TLS: '#f2a7c3' };
const SHOWN = ['IND', 'CHN', 'MNG', 'KAZ', 'IRN', 'SAU', 'PAK', 'AFG', 'TUR', 'MMR', 'JPN', 'THA', 'IDN'];
const VIEW = { all: `0 0 ${ASIA_W} ${ASIA_H}`, south: (() => { const [x0, y0] = asiaXY(60, 38), [x1, y1] = asiaXY(108, 4); return `${x0.toFixed(0)} ${y0.toFixed(0)} ${(x1 - x0).toFixed(0)} ${(y1 - y0).toFixed(0)}`; })() };
const asiaMap = (svg, { plain = false, view = 'all' } = {}) => {
  svg.setAttribute('viewBox', VIEW[view]);
  const [bx, by] = ASIA_LABEL.BOB;
  svg.innerHTML = `<rect x="-10" y="-10" width="${ASIA_W + 20}" height="${ASIA_H + 20}" fill="${plain ? '#eaf4fb' : '#bfe0f5'}"/>
    <g class="countries">${Object.entries(ASIA).map(([iso, c]) => `<path class="cpath${c.a ? ' tappable' : ''}" data-iso="${iso}" d="${c.d}" fill="${plain ? (c.a ? '#fff' : '#e6e3da') : (c.a ? (ACOL[iso] || '#f7e08a') : '#e6e3da')}" stroke="${plain ? '#5d6b78' : '#fff'}" stroke-width="${plain ? .5 : .7}"/>`).join('')}</g>
    <g class="labels" pointer-events="none">${plain ? '' : SHOWN.map((iso) => { const [x, y] = ASIA_LABEL[iso]; return T(x, y, ASIA[iso].n, 11 * LS); }).join('') + T(bx, by, 'বঙ্গোপসাগর', 10 * LS, '#0d3a66', 'middle', 800, 'font-style="italic"')}</g>
    <g class="fx" pointer-events="none"></g>`;
};
const zoomBar = (fig, svg, onView) => {
  const bar = document.createElement('div'); bar.className = 'seg'; bar.setAttribute('aria-label', 'মানচিত্র কাছে বা দূরে');
  bar.innerHTML = '<button type="button" aria-pressed="true" data-v="all">পুরো এশিয়া</button><button type="button" aria-pressed="false" data-v="south">বাংলাদেশের কাছে থেকে</button>';
  fig.before(bar);
  $$('button', bar).forEach((b) => b.addEventListener('click', () => { $$('button', bar).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); svg.setAttribute('viewBox', VIEW[b.dataset.v]); onView?.(b.dataset.v); }));
};

/* ---------- ৪ক: find Bangladesh on the Asia map ---------- */
part('#asia-map', function asiaFind() {
  const svg = $('#asia-map'); let found = false, hint = 0;
  asiaMap(svg);
  zoomBar(svg.closest('figure'), svg);
  const tag = (iso, txt, col = INK) => { const [x, y] = ASIA_LABEL[iso] || (() => { const b = $(`[data-iso="${iso}"]`, svg).getBBox(); return [b.x + b.width / 2, b.y + b.height / 2]; })(); $(`.fx [data-tag="${iso}"]`, svg)?.remove(); fxAdd(svg, `<g data-tag="${iso}">${T(x, y + 3, txt, 10 * LS, col)}</g>`); };
  svg.addEventListener('click', (e) => {
    const p = e.target.closest('[data-iso]'); if (!p) return;
    const iso = p.dataset.iso, c = ASIA[iso];
    if (iso === 'BGD') {
      p.setAttribute('fill', '#2f9e4f'); tag('BGD', 'বাংলাদেশ', '#14532d');
      if (!found) { found = true; say($('#asia-msg'), 'পেয়েছ! এশিয়ার নিচের দিকে সবুজ দেশটিই আমাদের প্রিয় মাতৃভূমি বাংলাদেশ।', 'ok'); stamp('asia'); }
      return;
    }
    if (!c.a) { say($('#asia-msg'), 'এটা এশিয়ার বাইরের দেশ। এশিয়ার ভেতরে খোঁজো।', 'no'); return; }
    if (c.n && !SHOWN.includes(iso)) tag(iso, c.n);
    if (!found) say($('#asia-msg'), `এটা ${c.n || 'অন্য একটি দেশ'}। বাংলাদেশ খুঁজতে থাকো!`, 'no');
  });
  const HINTS = [['বাংলাদেশ এশিয়া মহাদেশের নিচের দিকে, দক্ষিণ এশিয়ায়।', null], ['ভারতকে খোঁজো (গোলাপি বড়ো দেশ)। বাংলাদেশ ভারতের পূর্ব দিকে।', 'IND'], ['বঙ্গোপসাগর লেখাটা দেখো। বাংলাদেশ ঠিক তার উত্তরে, মিয়ানমারের পাশে।', 'MMR']];
  $('#asia-hint').addEventListener('click', () => {
    const [t, iso] = HINTS[hint % HINTS.length]; hint++;
    say($('#asia-msg'), `কাছুর সূত্র: ${t}`);
    if (iso) { const p = $(`[data-iso="${iso}"]`, svg); p.classList.remove('blink'); void p.getBoundingClientRect(); p.classList.add('blink'); }
  });
});

/* ---------- ৪খ: what lies on each side of Bangladesh ---------- */
part('#bd-svg', function directions() {
  const svg = $('#bd-svg'), [x0, y0] = asiaXY(85.6, 28.6), [x1, y1] = asiaXY(95.2, 19.4);
  svg.setAttribute('viewBox', `${x0.toFixed(1)} ${y0.toFixed(1)} ${(x1 - x0).toFixed(1)} ${(y1 - y0).toFixed(1)}`);
  const sz = (x1 - x0) / 16, L = (lon, lat, t, c = INK, it = false) => { const [x, y] = asiaXY(lon, lat); return T(x.toFixed(1), y.toFixed(1), t, sz.toFixed(2), c, 'middle', 800, it ? 'font-style="italic"' : ''); };
  const near = ['BGD', 'IND', 'MMR', 'NPL', 'BTN', 'CHN'];
  svg.innerHTML = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="#bfe0f5" class="sea"/>
    ${near.map((iso) => `<path data-iso="${iso}" d="${ASIA[iso].d}" fill="${iso === 'BGD' ? '#2f9e4f' : ACOL[iso]}" stroke="#fff" stroke-width=".25" class="cpath"/>`).join('')}
    <g pointer-events="none">${L(90.2, 23.9, 'বাংলাদেশ', '#14532d')}${L(87.2, 23.0, 'ভারত')}${L(91.2, 26.6, 'ভারত')}${L(93.4, 24.6, 'ভারত')}${L(93.7, 21.0, 'মিয়ানমার')}${L(89.4, 20.6, 'বঙ্গোপসাগর', '#0d3a66', true)}${L(87.0, 27.7, 'নেপাল')}${L(90.5, 27.6, 'ভুটান')}</g>
    <g class="fx" pointer-events="none"></g>`;
  const INFO = { n: ['উত্তর দিকে: ভারত।', ['IND']], s: ['দক্ষিণ দিকে: বঙ্গোপসাগর — এটি ভারত মহাসাগরের অংশ।', ['sea']], e: ['পূর্ব দিকে: ভারত ও মিয়ানমার।', ['IND', 'MMR']], w: ['পশ্চিম দিকে: ভারত।', ['IND']] };
  const tried = new Set();
  $$('.bd-compass .dir').forEach((b) => b.addEventListener('click', () => {
    $$('.bd-compass .dir').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    const [t, hl] = INFO[b.dataset.dir];
    $$('[data-iso], .sea', svg).forEach((p) => { p.removeAttribute('stroke-dasharray'); p.setAttribute('stroke', '#fff'); p.setAttribute('stroke-width', '.25'); });
    hl.forEach((h) => { const p = h === 'sea' ? $('.sea', svg) : $(`[data-iso="${h}"]`, svg); p.setAttribute('stroke', CORAL); p.setAttribute('stroke-width', (sz / 4).toFixed(2)); p.classList.remove('blink'); void p.getBoundingClientRect(); p.classList.add('blink'); });
    say($('#dir-msg'), t, 'ok'); tried.add(b.dataset.dir);
    if (tried.size === 4) stamp('dirs');
  }));
  $$('#dir-table select').forEach((s) => { fillSel(s, ['ভারত', 'বঙ্গোপসাগর', 'ভারত ও মিয়ানমার', 'মিয়ানমার', 'চীন', 'নেপাল']); s.addEventListener('change', () => s.classList.remove('right', 'wrong')); });
  $('#dir-chk').addEventListener('click', () => {
    if (checkSel($('#dir-table'))) { say($('#dirt-msg'), 'সব ঠিক! উত্তরে ভারত, দক্ষিণে বঙ্গোপসাগর, পূর্বে ভারত ও মিয়ানমার, পশ্চিমে ভারত।', 'ok'); stamp('dirtab'); }
    else say($('#dirt-msg'), `লাল ঘরগুলো আবার দেখো। কম্পাসের দিকগুলোতে চাপ দিয়ে মিলিয়ে নাও। ${TRY}`, 'no');
  });
});

/* ---------- ৪গ: mark and colour Bangladesh on a blank Asia map ---------- */
part('#bpaint-map', function bdPaint() {
  const svg = $('#bpaint-map');
  const cur = palette($('#bpaint-pal'));
  asiaMap(svg, { plain: true });
  zoomBar(svg.closest('figure'), svg);
  svg.addEventListener('click', (e) => {
    const p = e.target.closest('[data-iso]'); if (!p) return;
    const iso = p.dataset.iso;
    if (iso === 'BGD') { p.setAttribute('fill', cur()); say($('#bpaint-msg'), 'দারুণ! তুমি এশিয়ার মানচিত্রে বাংলাদেশ চিহ্নিত করে রং করেছ।', 'ok'); stamp('bpaint'); return; }
    const n = ASIA[iso]?.n;
    say($('#bpaint-msg'), `এটা বাংলাদেশ নয়${n ? `, এটা ${n}` : ''}। সূত্র: বাংলাদেশ ভারতের পূর্ব দিকে, বঙ্গোপসাগরের ঠিক উত্তরে। "বাংলাদেশের কাছে থেকে" বোতাম চেপে বড়ো করে দেখতে পারো।`, 'no');
  });
});

/* ---------- chart: how many Bangladeshes? ---------- */
part('#size-chart', function sizeChart() {
  const DATA = {
    land: { labels: ['এশিয়া', 'আফ্রিকা', 'উত্তর আমেরিকা', 'দক্ষিণ আমেরিকা', 'এন্টার্কটিকা', 'ইউরোপ', 'অস্ট্রেলিয়া/ওশেনিয়া'], v: [300, 210, 170, 120, 100, 70, 60], c: CK.map((k) => CC[k]),
      msg: 'এশিয়াতে প্রায় ৩০০টি বাংলাদেশ ধরবে — তাই এশিয়া সবচেয়ে বড়ো। সবচেয়ে ছোটো অস্ট্রেলিয়া/ওশেনিয়াতেও প্রায় ৬০টি!' },
    sea: { labels: ['প্রশান্ত', 'আটলান্টিক', 'ভারত', 'দক্ষিণ', 'আর্কটিক'], v: [1050, 520, 460, 140, 100], c: ['#1f4a75', '#23679f', '#3d8fd1', '#7ab8e6', '#b5daf3'],
      msg: 'প্রশান্ত মহাসাগরে প্রায় ১০৫০টি বাংলাদেশ ধরবে — সবচেয়ে বড়ো! আর্কটিক সবচেয়ে ছোটো, তবু প্রায় ১০০টি।' },
  };
  let chart = null, cur = 'land'; const viewed = new Set(['land']);
  const apply = () => {
    const d = DATA[cur];
    say($('#chart-msg'), d.msg);
    if (!chart) return;
    chart.data.labels = d.labels; chart.data.datasets[0].data = d.v; chart.data.datasets[0].backgroundColor = d.c; chart.update();
  };
  $$('#chart-tabs button').forEach((b) => b.addEventListener('click', () => {
    $$('#chart-tabs button').forEach((x) => x.setAttribute('aria-selected', x === b ? 'true' : 'false'));
    cur = b.dataset.k; viewed.add(cur); apply();
    if (viewed.size === 2) stamp('chart');
  }));
  apply();
  whenVisible($('#size-chart'), async () => {
    try { await loadScript(CDN.chart); } catch { return; }
    const Chart = window.Chart; const d = DATA[cur];
    chart = new Chart($('#size-chart'), {
      type: 'bar',
      data: { labels: d.labels, datasets: [{ data: d.v, backgroundColor: d.c, borderColor: INK, borderWidth: 2, borderRadius: 6 }] },
      options: {
        indexAxis: 'y', responsive: true, maintainAspectRatio: false, animation: RM ? false : { duration: 700 },
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => `প্রায় ${bn(c.raw)}টি বাংলাদেশ` }, bodyFont: { family: 'Noto Serif Bengali' }, titleFont: { family: 'Noto Serif Bengali' } } },
        scales: { x: { beginAtZero: true, ticks: { callback: (v) => bn(v), font: { family: 'Noto Serif Bengali' } }, title: { display: true, text: 'প্রায় কয়টি বাংলাদেশ ধরবে (আনুমানিক)', font: { family: 'Noto Serif Bengali' } } },
          y: { ticks: { font: { family: 'Noto Serif Bengali', size: 13 } } } },
      },
    });
  });
});

/* ---------- অনুশীলনী ---------- */
part('#s-onushiloni', function onushiloni() {
  const WORDS = ['গ্রহ', 'উপগ্রহ', 'তিন', 'এক', 'লবণাক্ত', 'মিঠা', 'ভ্যাটিকান সিটি', 'এশিয়া', 'ইউরোপ'];
  const RIGHT = ['এন্টার্কটিকা', 'অস্ট্রেলিয়া', 'দক্ষিণ আমেরিকা', 'উত্তর আমেরিকা'];
  $$('#fills select').forEach((s) => fillSel(s, shuffle([...WORDS])));
  $$('#match-t select').forEach((s) => fillSel(s, shuffle([...RIGHT])));
  $$('#s-onushiloni select').forEach((s) => s.addEventListener('change', () => s.classList.remove('right', 'wrong')));
  $('#fill-chk').addEventListener('click', () => {
    if (checkSel($('#fills'))) { say($('#fill-msg'), 'সব ঠিক! ১) গ্রহ ২) তিন ৩) লবণাক্ত ৪) ভ্যাটিকান সিটি ৫) এশিয়া।', 'ok'); stamp('fill'); }
    else say($('#fill-msg'), `লাল ঘরগুলো আবার দেখো। ${TRY}`, 'no');
  });
  $('#match-chk').addEventListener('click', () => {
    if (checkSel($('#match-t'))) { say($('#match-msg'), 'সব মিলেছে! এনাকোন্ডা — দক্ষিণ আমেরিকা, এস্কিমো — উত্তর আমেরিকা, পেঙ্গুইন — এন্টার্কটিকা, ক্যাঙ্গারু — অস্ট্রেলিয়া।', 'ok'); stamp('match'); }
    else say($('#match-msg'), `লাল ঘরগুলো আবার দেখো। ${TRY}`, 'no');
  });
});

/* ---------- quiz ---------- */
part('#mcq', function quiz() {
  const Q = [
    { q: 'পৃথিবীর স্থলভাগকে কয়টি মহাদেশে ভাগ করা হয়েছে?', options: ['৪', '৫', '৬', '৭'], answer: 3, explain: 'পৃথিবীর স্থলভাগকে সাতটি মহাদেশে ভাগ করা হয়েছে।' },
    { q: 'পৃথিবীর সবচেয়ে বড়ো মহাদেশ কোনটি?', options: ['এশিয়া', 'ইউরোপ', 'আফ্রিকা', 'ওশেনিয়া'], answer: 0, explain: 'এশিয়া সবচেয়ে বড়ো মহাদেশ; আমাদের বাংলাদেশও এশিয়ায়।' },
    { q: 'পৃথিবীর সবচেয়ে ছোটো মহাদেশ কোনটি?', options: ['এশিয়া', 'ইউরোপ', 'আফ্রিকা', 'ওশেনিয়া'], answer: 3, explain: 'সবচেয়ে ছোটো মহাদেশ অস্ট্রেলিয়া/ওশেনিয়া, একে দ্বীপ মহাদেশও বলে।' },
    { q: 'সবচেয়ে বড়ো মহাসাগর কোনটি?', options: ['আটলান্টিক', 'প্রশান্ত', 'ভারত', 'আর্কটিক'], answer: 1, explain: 'প্রশান্ত মহাসাগর সবচেয়ে বড়ো; আর্কটিক সবচেয়ে ছোটো।' },
    { q: 'পৃথিবীতে মোট কয়টি মহাসাগর রয়েছে?', options: ['৩টি', '৪টি', '৫টি', '৭টি'], answer: 2, explain: 'মহাসাগর পাঁচটি: প্রশান্ত, আটলান্টিক, ভারত, দক্ষিণ ও আর্কটিক। সাতটি হলো মহাদেশ।' },
    { q: 'মাউন্ট এভারেস্ট কোন মহাদেশে অবস্থিত?', options: ['আফ্রিকা', 'ইউরোপ', 'এশিয়া', 'দক্ষিণ আমেরিকা'], answer: 2, explain: 'পৃথিবীর উচ্চতম পর্বতশৃঙ্গ মাউন্ট এভারেস্ট এশিয়ায়।' },
    { q: 'কোন মহাদেশ সারা বছর বরফে ঢাকা থাকে?', options: ['ইউরোপ', 'এন্টার্কটিকা', 'উত্তর আমেরিকা', 'এশিয়া'], answer: 1, explain: 'এন্টার্কটিকা সারা বছর বরফে ঢাকা থাকে; পেঙ্গুইন এর বিখ্যাত পাখি।' },
    { q: 'পৃথিবীর সবচেয়ে ছোটো দেশ ভ্যাটিকান সিটি কোন মহাদেশে?', options: ['এশিয়া', 'আফ্রিকা', 'ইউরোপ', 'ওশেনিয়া'], answer: 2, explain: 'ভ্যাটিকান সিটি ইউরোপ মহাদেশে অবস্থিত।' },
    { q: 'বাংলাদেশের দক্ষিণ দিকে কী আছে?', options: ['ভারত', 'মিয়ানমার', 'বঙ্গোপসাগর', 'নেপাল'], answer: 2, explain: 'বাংলাদেশের দক্ষিণে বঙ্গোপসাগর; উত্তরে ও পশ্চিমে ভারত, পূর্বে ভারত ও মিয়ানমার।' },
    { q: 'মহাসাগরের পানি কেমন?', options: ['মিঠা', 'লবণাক্ত', 'গরম', 'জমাট বরফ'], answer: 1, explain: 'স্থলভাগের চারপাশের বিশাল লবণাক্ত জলরাশিই মহাসাগর।' },
  ];
  mcqQuiz($('#mcq'), Q, { onScore: (s, a, n) => { $('#score-pill').textContent = `স্কোর: ${bn(s)} / ${bn(n)}`; if (a === n && s >= 7) stamp('quiz'); } });
});

armed = true;
