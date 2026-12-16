// Class 9 Physics · Section 1 · ভৌত রাশি এবং তাদের পরিমাপ — interactions
import { toBn, reducedMotion, progressBar, reveal, whenVisible, mcqQuiz, icon, store } from '../../../../../../shared/js/lesson-kit.js';
// New kit functions via the namespace: an old cached lesson-kit.js then only means no progress saving, not a dead page.
import * as kit from '../../../../../../shared/js/lesson-kit.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
// Lessons are split into separate pages: each block runs only when its part is on this page.
const part = (sel, fn) => { if ($(sel)) fn(); };
const RM = reducedMotion();
const CDN = { gsap: 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js', chart: 'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js' };
const loaded = {};
const loadScript = (src) => (loaded[src] ||= new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = res; s.onerror = rej; document.head.append(s); }));
const INK = '#14213d', INK2 = '#4a5872', NAVY = '#13233a', STEEL = '#8d99ae', BRASS = '#c9a227', BLUE = '#1b6ec2', RED = '#d7263d', OK = '#2f7d4a';
const U = { kg: '#d7263d', m: '#f46036', s: '#f0a202', A: '#2e9e6b', K: '#1b6ec2', mol: '#6a4c93', cd: '#c2187a' };
const B = (v) => toBn(v);
const fmt = (v, d = 2) => toBn(Number(v).toFixed(d));
const T = (x, y, txt, size = 13, fill = INK, anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="700" font-family="Georgia, 'Noto Serif Bengali', serif" ${extra}>${txt}</text>`;
const sup = (n) => String(n).replace(/-/g, '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const tabs = (host, items, onSel, start = 0) => {
  host.innerHTML = items.map((it, i) => `<button type="button" role="tab" aria-selected="${i === start}" data-i="${i}">${it}</button>`).join('');
  $$('button', host).forEach((b) => b.addEventListener('click', () => { $$('button', host).forEach((x) => x.setAttribute('aria-selected', x === b)); onSel(+b.dataset.i); }));
  onSel(start);
};
const animate = (el, frame) => {
  if (RM) { frame(2.5); return { kick() { frame(2.5); } }; }
  let on = false, raf = 0; const t0 = performance.now();
  const loop = (ts) => { frame((ts - t0) / 1000); raf = requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(loop); }, { threshold: .05 }).observe(el);
  return { kick() { if (!on) frame(0); } };
};
const tween = (ms, draw, done) => { if (RM) { draw(1); done?.(); return; } const t0 = performance.now(); const step = (ts) => { const k = Math.min(1, (ts - t0) / ms); draw(k); if (k < 1) requestAnimationFrame(step); else done?.(); }; requestAnimationFrame(step); };
let ChartLib = null; const chartReady = () => loadScript(CDN.chart).then(() => { ChartLib = window.Chart; ChartLib.defaults.font.family = "'Noto Serif Bengali', serif"; ChartLib.defaults.color = INK2; });

progressBar(BRASS);
reveal();
const DONE_KEY = 'c9-phy-s1-tools';
const done = new Set(store.get(DONE_KEY, []));
$('#badges').textContent = `যন্ত্র: ${B(done.size)}`;
// lesson completion (lesson-kit): report awarded points
const earn = (key, ...rest) => { const r = earnBase(key, ...rest); if (true) kit.point?.(key); return r; };
const earnBase = (key, card) => { if (card) card.classList.add('done-badge'); if (done.has(key)) return; done.add(key); store.set(DONE_KEY, [...done]); $('#badges').textContent = `যন্ত্র: ${B(done.size)}`; };

/* ---------- vernier drawing (shared by top bar, hero, simulator) ---------- */
// mm: object length in mm (0..40). Returns SVG markup of a main scale + sliding vernier (10 div over 9 mm).
const vernierSvg = ({ x0, y, pxmm, mm, maxmm = 40, showNums = true, hiColor = RED, small = false }) => {
  let o = `<rect x="${x0 - 10}" y="${y - (small ? 12 : 34)}" width="${maxmm * pxmm + 20}" height="${small ? 12 : 34}" fill="#e9edf3" stroke="${INK2}"/>`;
  for (let i = 0; i <= maxmm; i++) { const x = x0 + i * pxmm; const h = i % 10 === 0 ? (small ? 10 : 24) : i % 5 === 0 ? (small ? 7 : 16) : (small ? 4 : 10); o += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - h}" stroke="${INK}" stroke-width="${i % 10 === 0 ? 1.4 : .8}"/>`; if (showNums && i % 10 === 0) o += T(x, y - 26, B(i / 10), 12, INK); }
  if (showNums) o += T(x0 + maxmm * pxmm + 4, y - 26, 'cm', 11, INK2, 'start');
  // vernier: zero at mm, divisions at mm + k*0.9
  const vx = x0 + mm * pxmm; const coin = Math.round((mm - Math.floor(mm + 1e-9)) * 10) % 10;
  o += `<rect x="${vx - 4}" y="${y}" width="${9 * pxmm + 8}" height="${small ? 10 : 26}" fill="${small ? '#d7c27a' : '#f3e7b7'}" stroke="${INK2}"/>`;
  for (let k = 0; k <= 10; k++) { const x = vx + k * .9 * pxmm; const hit = !small && k === coin; o += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + (k % 5 === 0 ? (small ? 8 : 16) : (small ? 5 : 10))}" stroke="${hit ? hiColor : INK}" stroke-width="${hit ? 2.6 : .8}"/>`; if (showNums && !small && k % 5 === 0) o += T(x, y + 26, B(k), 10, INK2); }
  return { o, vx, coin };
};

/* ---------- top bar: vernier strip ---------- */
part('#vbar-svg', () => {
  const svg = $('#vbar-svg'), rd = $('#vread'); let last = -1;
  const upd = () => { const h = document.documentElement; const p = Math.min(1, h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)); const mm = Math.round(p * 120) / 10; if (mm === last) return; last = mm; svg.innerHTML = vernierSvg({ x0: 6, y: 13, pxmm: 9.5, mm, maxmm: 13, showNums: false, small: true }).o; rd.textContent = `${fmt(mm / 10)} cm`; };
  addEventListener('scroll', upd, { passive: true }); upd();
});

/* ---------- hero: SI wheel + caliper ---------- */
const SI = [
  { k: 'kg', n: 'কিলোগ্রাম', q: 'ভর', c: 'h', cn: 'প্ল্যাঙ্কের ধ্রুব', cv: '6.626 070 15 × 10⁻³⁴ J s', def: 'প্ল্যাঙ্কের ধ্রুবকে 6.626 070 15 × 10⁻³⁴ m²/s দিয়ে ভাগ দিলে যে ভর পাওয়া যায় সেটি এক কিলোগ্রাম।' },
  { k: 'm', n: 'মিটার', q: 'দৈর্ঘ্য', c: 'c', cn: 'আলোর বেগ', cv: '299,792,458 m/s', def: 'শূন্য মাধ্যমে এক সেকেন্ডের 299,792,458 ভাগের এক ভাগ সময়ে আলো যে দূরত্ব অতিক্রম করে সেটি এক মিটার।' },
  { k: 's', n: 'সেকেন্ড', q: 'সময়', c: 'Δν', cn: 'Cs¹³³ পরমাণুর স্পন্দন কম্পাঙ্ক', cv: '9,192,631,770 Hz', def: 'সিজিয়াম 133 পরমাণুর 9,192,631,770টি স্পন্দন সম্পন্ন করতে যে সময় নেয় সেটি এক সেকেন্ড।' },
  { k: 'A', n: 'অ্যাম্পিয়ার', q: 'বৈদ্যুতিক প্রবাহ', c: 'e', cn: 'ইলেকট্রনের চার্জ', cv: '1.602176634 × 10⁻¹⁹ C', def: 'প্রতি সেকেন্ডে 1/(1.602176634 × 10⁻¹⁹) সংখ্যক ইলেকট্রনের সমপরিমাণ চার্জ প্রবাহিত হলে সেটি এক অ্যাম্পিয়ার।' },
  { k: 'K', n: 'কেলভিন', q: 'তাপমাত্রা', c: 'k', cn: 'বোল্টজম্যান ধ্রুব', cv: '1.380649 × 10⁻²³ J/K', def: 'যে পরিমাণ তাপমাত্রার পরিবর্তনে তাপশক্তির 1.380649 × 10⁻²³ joule পরিবর্তন হয় সেটি এক কেলভিন।' },
  { k: 'mol', n: 'মোল', q: 'পদার্থের পরিমাণ', c: 'N<tspan font-size="70%">A</tspan>', cn: 'এভোগাড্রোর ধ্রুব', cv: '6.02214076 × 10²³ /mol', def: 'যে পরিমাণ বস্তুতে এভোগাড্রোর ধ্রুব 6.02214076 × 10²³ সংখ্যক কণা থাকে সেটি এক মোল।' },
  { k: 'cd', n: 'ক্যান্ডেলা', q: 'দীপন তীব্রতা', c: 'K<tspan font-size="70%">cd</tspan>', cn: 'বিকিরণ তীব্রতা', cv: '683 lm/W', def: 'সেকেন্ডে 540 × 10¹² বার কম্পনরত আলোর উৎস থেকে এক স্টেরেডিয়ান ঘনকোণে এক ওয়াটের 683 ভাগের এক ভাগ বিকিরণ তীব্রতা পৌঁছালে সেটি এক ক্যান্ডেলা।' },
];
const wheel = (cx, cy, R, rot = 0, sel = -1) => {
  let o = ''; const n = 7, r2 = R * .55;
  SI.forEach((u, i) => {
    const a0 = rot + (i / n) * Math.PI * 2 - Math.PI / 2, a1 = a0 + (Math.PI * 2) / n, am = (a0 + a1) / 2;
    const P = (r, a) => `${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`;
    const big = sel === i ? R + 8 : R;
    o += `<path d="M${P(r2, a0)} L${P(big, a0)} A${big} ${big} 0 0 1 ${P(big, a1)} L${P(r2, a1)} A${r2} ${r2} 0 0 0 ${P(r2, a0)} Z" fill="${U[u.k]}" stroke="#fff" stroke-width="2" data-i="${i}" class="wedge"/>`;
    o += `<path d="M${P(R * .3, a0)} L${P(r2, a0)} A${r2} ${r2} 0 0 1 ${P(r2, a1)} L${P(R * .3, a1)} Z" fill="${U[u.k]}" opacity=".55" stroke="#fff"/>`;
    const tp = (r) => [cx + r * Math.cos(am), cy + r * Math.sin(am)];
    const [tx, ty] = tp((R + r2) / 2), [cx2, cy2] = tp((r2 + R * .3) / 2);
    o += T(tx, ty + 7, u.k, R > 100 ? 22 : 16, '#fff', 'middle', `data-i="${i}" class="wedge"`) + T(cx2, cy2 + 5, u.c, R > 100 ? 13 : 10, '#fff');
  });
  o += `<circle cx="${cx}" cy="${cy}" r="${R * .3}" fill="#fff" stroke="${INK2}"/>` + T(cx, cy + R * .1, 'SI', R * .26, INK);
  return o;
};
part('#hero-svg', () => {
  const svg = $('#hero-svg');
  const draw = (t) => {
    let o = `<rect width="520" height="360" fill="#0f1d30"/>`;
    for (let i = 0; i < 26; i++) o += `<line x1="${i * 20}" y1="0" x2="${i * 20}" y2="360" stroke="#1d3150"/>`;
    for (let i = 0; i < 18; i++) o += `<line x1="0" y1="${i * 20}" x2="520" y2="${i * 20}" stroke="#1d3150"/>`;
    o += wheel(170, 140, 110, t * .25);
    const consts = [['c', '299,792,458'], ['h', '6.626×10⁻³⁴'], ['e', '1.602×10⁻¹⁹'], ['k', '1.381×10⁻²³']];
    consts.forEach(([s, v], i) => { const a = .5 + .5 * Math.sin(t * 1.2 + i); o += `<g opacity="${.45 + .55 * a}">${T(330, 60 + i * 34, s, 16, '#ffd166', 'start')}${T(352, 60 + i * 34, v, 13, '#cfe0f5', 'start')}</g>`; });
    // caliper closing on a box
    const k = RM ? 1 : (Math.sin(t * .8) * .5 + .5);
    const jaw = 330 + (1 - k) * 60;
    o += `<rect x="40" y="300" width="440" height="22" fill="#c7cfda" stroke="#8d99ae"/>`;
    for (let i = 0; i <= 44; i++) o += `<line x1="${40 + i * 10}" y1="300" x2="${40 + i * 10}" y2="${300 + (i % 10 === 0 ? 12 : i % 5 === 0 ? 8 : 5)}" stroke="${NAVY}"/>`;
    o += `<path d="M60 300 v-50 h20 v50" fill="#a9b4c4" stroke="${NAVY}"/><rect x="${jaw - 4}" y="292" width="70" height="38" fill="${BRASS}" opacity=".9" stroke="${NAVY}"/><path d="M${jaw} 300 v-50 h-20 v50" fill="#a9b4c4" stroke="${NAVY}"/>`;
    o += `<rect x="80" y="258" width="${jaw - 100}" height="42" rx="3" fill="#e85d3a" stroke="#7a2c19"/>` + T(80 + (jaw - 100) / 2, 284, 'ম্যাচ', 13, '#fff');
    svg.innerHTML = o;
  };
  animate(svg, draw);
});

/* ---------- 1.1–1.2 branches ---------- */
part('#branch-card', () => {
  const card = $('#branch-card'), svg = $('#branch-svg'), work = $('#branch-work'); const seen = new Set();
  const BR = [
    ['চিরায়ত', ['বলবিজ্ঞান', 'শব্দবিজ্ঞান', 'তাপ ও তাপগতি বিজ্ঞান', 'বিদ্যুৎ ও চৌম্বক বিজ্ঞান', 'আলোক বিজ্ঞান'], U.m, 'চিরায়ত পদার্থবিজ্ঞানের মাঝে রয়েছে বলবিজ্ঞান, শব্দবিজ্ঞান, তাপ এবং তাপগতি বিজ্ঞান, বিদ্যুৎ ও চৌম্বক বিজ্ঞান এবং আলোক বিজ্ঞান।'],
    ['আধুনিক', ['আণবিক ও পারমাণবিক', 'নিউক্লীয়', 'কঠিন অবস্থার', 'কণা পদার্থবিজ্ঞান'], U.K, 'কোয়ান্টাম বলবিজ্ঞান এবং আপেক্ষিক তত্ত্ব ব্যবহার করে আধুনিক পদার্থবিজ্ঞান গড়ে উঠেছে — আণবিক ও পারমাণবিক পদার্থবিজ্ঞান, নিউক্লীয় পদার্থবিজ্ঞান, কঠিন অবস্থার পদার্থবিজ্ঞান এবং কণা পদার্থবিজ্ঞান।'],
    ['মিলিত শাখা', ['Astrophysics', 'Biophysics', 'Chemical Physics', 'Geophysics', 'Medical Physics'], U.A, 'Astronomy ও পদার্থবিজ্ঞান মিলে Astrophysics; জৈব প্রক্রিয়া ব্যাখ্যায় Biophysics; রসায়নের সাথে Chemical Physics; ভূ-তত্ত্বে Geophysics; চিকিৎসাবিজ্ঞানে Medical Physics। তাই পদার্থবিজ্ঞানের পরিসর সুবিশাল ও গভীর।'],
  ];
  tabs($('#branch-tabs'), BR.map((b) => b[0]), (i) => {
    seen.add(i); const [nm, leaves, col, txt] = BR[i];
    let o = `<rect width="400" height="260" fill="#fff"/><path d="M200 250 v-70" stroke="#6d4c41" stroke-width="10"/>` + `<circle cx="200" cy="165" r="34" fill="${col}"/>` + T(200, 170, nm, 13, '#fff');
    leaves.forEach((l, k) => { const a = Math.PI + (k + .5) * (Math.PI / leaves.length); const x = 200 + Math.cos(a) * 150, y = 160 + Math.sin(a) * 120; o += `<line x1="200" y1="165" x2="${x}" y2="${y}" stroke="${col}" stroke-width="3"/><rect x="${x - 62}" y="${y - 14}" width="124" height="28" rx="14" fill="#fff" stroke="${col}" stroke-width="2"/>` + T(x, y + 5, l, l.length > 14 ? 10 : 12); });
    svg.innerHTML = o; work.innerHTML = `<p>${txt}</p>`; if (seen.size === 3) earn('branch', card);
  });
});

/* ---------- 1.3 timeline ---------- */
part('#tl-card', () => {
  const card = $('#tl-card'), svg = $('#tl-svg'), info = $('#tl-info'); const seen = new Set(); let era = 0, dark = false, sel = -1;
  // year (negative = BC), name, contribution, era (1 আদি, 2 উত্থান, 3 আধুনিক, 4 সাম্প্রতিক)
  const EV = [
    [-624, 'থেলিস', 'প্রথম কার্যকারণ ও যুক্তি ছাড়া ধর্মীয়, অতীন্দ্রিয় বা পৌরাণিক ব্যাখ্যা নিতে অস্বীকার করেন; সূর্যগ্রহণের ভবিষ্যদ্বাণী; লোডস্টোনের চৌম্বক ধর্ম জানতেন।', 1],
    [-527, 'পিথাগোরাস', 'জ্যামিতি এবং কম্পমান তারের ওপর মৌলিক কাজ।', 1],
    [-460, 'ডেমোক্রিটাস', 'প্রথম ধারণা দেন পদার্থের অবিভাজ্য একক আছে — অ্যাটম। তখন প্রমাণের সুযোগ ছিল না।', 1],
    [-310, 'আরিস্তারাকস', 'প্রথম সূর্যকেন্দ্রিক সৌরজগতের ধারণা দেন; অনুসারী সেলেউকাস যুক্তিতর্ক দিয়ে প্রমাণ করেছিলেন।', 1],
    [-287, 'আর্কিমিডিস', 'তরলে ঊর্ধ্বমুখী বল; গোলীয় আয়নায় সূর্যরশ্মি কেন্দ্রীভূত করে শত্রুর যুদ্ধজাহাজে আগুন ধরিয়েছিলেন (চিত্র ১.০১)।', 1],
    [-276, 'ইরাতোস্থিনিস', 'সেই সময়েই সঠিকভাবে পৃথিবীর ব্যাসার্ধ বের করেছিলেন।', 1],
    [476, 'আর্যভট্ট', 'গণিত ও জ্যোতির্বিদ্যায় মূল্যবান কাজ; শূন্যের প্রকৃত ব্যবহার ভারতবর্ষে।', 1],
    [783, 'আল খোয়ারিজমি', '‘আল জাবির’ বই থেকে বর্তমান অ্যালজেবরা নামটি এসেছে (চিত্র ১.০১)।', 1],
    [896, 'আল মাসুদি', 'প্রকৃতির ইতিহাস নিয়ে ৩০ খণ্ডের এনসাইক্লোপিডিয়া।', 1],
    [965, 'ইবনে আল হাইয়াম', 'আলোকবিজ্ঞানের স্থপতি।', 1],
    [1031, 'শেন কুয়ো', 'চুম্বক নিয়ে কাজ; ভ্রমণে কম্পাস ব্যবহার করে দিক নির্ধারণের কথা উল্লেখ করেন।', 1],
    [1543, 'কপার্নিকাস', 'বইয়ে সূর্যকেন্দ্রিক সৌরজগতের ব্যাখ্যা দেন (ভয়ে লিখেছিলেন এটি শুধু একটি গাণিতিক সমাধান!)।', 2],
    [1564, 'গ্যালিলিও', 'গাণিতিক সূত্র দিয়ে পরীক্ষা করে তা প্রমাণ — বৈজ্ঞানিক ধারার সূচনা; আধুনিক বিজ্ঞানের জনক। শেষ জীবনে গৃহবন্দি।', 2],
    [1687, 'নিউটন', 'বলবিদ্যার তিনটি সূত্র ও মহাকর্ষ সূত্র প্রকাশ; লিবনিজের সাথে ক্যালকুলাস।', 2],
    [1778, 'কুলম্ব', 'বৈদ্যুতিক চার্জের ভেতরকার বলের সূত্র।', 2],
    [1798, 'কাউন্ট রামফোর্ড', 'তাপ একধরনের শক্তি; যান্ত্রিক শক্তিকে তাপশক্তিতে রূপান্তর করা যায়।', 2],
    [1800, 'ভোল্টা', 'বৈদ্যুতিক ব্যাটারি আবিষ্কার।', 2],
    [1820, 'অরস্টেড', 'বিদ্যুৎপ্রবাহ দিয়ে চুম্বক তৈরি করা যায়।', 2],
    [1831, 'ফ্যারাডে ও হেনরি', 'চৌম্বক ক্ষেত্রের পরিবর্তন করে বিদ্যুৎ তৈরি।', 2],
    [1850, 'লর্ড কেলভিন', 'তাপ গতিবিজ্ঞানের দুটি গুরুত্বপূর্ণ সূত্র।', 2],
    [1864, 'ম্যাক্সওয়েল', 'সমীকরণে দেখান আলো আসলে বিদ্যুৎ চৌম্বকীয় তরঙ্গ; বিদ্যুৎ ও চুম্বক একই শক্তির দুই রূপ।', 2],
    [1895, 'রন্টজেন', 'এক্স-রে আবিষ্কার (একই বছর জগদীশচন্দ্র বসু বেতারে রেডিও সংকেত পাঠান)।', 3],
    [1897, 'থমসন', 'পরমাণুর ভেতর ইলেকট্রন আবিষ্কার।', 3],
    [1900, 'ম্যাক্স প্ল্যাংক', 'কোয়ান্টাম তত্ত্ব — কৃষ্ণবস্তুর বিকিরণ ব্যাখ্যা।', 3],
    [1905, 'আইনস্টাইন', 'থিওরি অব রিলেটিভিটি; E = mc² — ভরকে শক্তিতে রূপান্তর করা সম্ভব (চিত্র ১.০৪)।', 3],
    [1911, 'রাদারফোর্ড', 'পরমাণুর কেন্দ্রে ক্ষুদ্র নিউক্লিয়াসে পজিটিভ চার্জ।', 3],
    [1924, 'সত্যেন্দ্রনাথ বসু', 'কোয়ান্টাম সংখ্যায়নতত্ত্ব — জনক; তাঁর নামে মৌলিক কণা বোজন (Boson)। একই বছর হাবল দেখান গ্যালাক্সিগুলো দূরে সরে যাচ্ছে।', 3],
    [1931, 'ডিরাক', 'প্রতি কণা (Anti Particle)-র অস্তিত্ব ঘোষণা — পরের বছরই আবিষ্কৃত।', 3],
    [2013, 'হিগস বোজন', 'Standard Model-এর ভবিষ্যদ্বাণী করা হিগস বোজন পরীক্ষাগারে শনাক্ত — তাত্ত্বিক পদার্থবিজ্ঞানের বিরাট সাফল্য।', 4],
  ];
  const ERA = ['সব', 'আদি পর্ব', 'উত্থানপর্ব', 'আধুনিক সূচনা', 'সাম্প্রতিক'];
  const W = 1800, X0 = 50, X1 = W - 40, Y0 = -700, Y1 = 2050; const xOf = (y) => X0 + ((y - Y0) / (Y1 - Y0)) * (X1 - X0);
  const yearTxt = (y) => (y < 0 ? `খ্রিস্টপূর্ব ${B(-y)}` : `${B(y)} সাল`);
  // lane placement: labels alternate above/below; each side has stacked lanes; a label goes to the first lane whose last label ends left of it
  const place = (() => { const lanes = { up: [], dn: [] }; return EV.map(([y, n], i) => { const x = xOf(y), w = n.length * 7 + 14, side = i % 2 ? 'dn' : 'up'; const L = lanes[side]; let k = L.findIndex((end) => end < x - w / 2); if (k < 0) { k = L.length; L.push(0); } L[k] = x + w / 2; return { side, k }; }); })();
  const maxLane = Math.max(...place.map((p) => p.k)) + 1; const H = 180 + maxLane * 2 * 22; const AX = 72 + maxLane * 22 + 20;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.minWidth = '1500px';
  const draw = () => {
    let o = `<rect width="${W}" height="${H}" fill="#fff"/>`;
    if (dark) o += `<rect x="${xOf(-276)}" y="10" width="${xOf(1543) - xOf(-276)}" height="${H - 20}" fill="#14213d" opacity=".08"/><rect x="${xOf(-150)}" y="8" width="${xOf(1350) - xOf(-150)}" height="26" rx="6" fill="${NAVY}"/>` + T((xOf(-150) + xOf(1350)) / 2, 26, 'ইউরোপে প্রায় দেড় হাজার বছরের অন্ধকার কাল — জ্ঞান বাঁচিয়ে রাখে ভারতীয়, মুসলিম ও চীনা সভ্যতা', 13, '#ffd166');
    o += `<line x1="${X0}" y1="${AX}" x2="${X1}" y2="${AX}" stroke="${INK}" stroke-width="3"/>`;
    for (let y = -700; y <= 2000; y += 100) { const x = xOf(y); o += `<line x1="${x}" y1="${AX - 6}" x2="${x}" y2="${AX + 6}" stroke="${INK}"/>`; if (y % 500 === 0) o += T(x, AX + 22, y === 0 ? '০' : y < 0 ? `খ্রি.পূ. ${B(-y)}` : B(y), 12, INK2); }
    EV.forEach(([y, n, , e], i) => {
      const x = xOf(y), on = era === 0 || era === e, { side, k } = place[i]; const up = side === 'up';
      const ty = up ? AX - 40 - k * 22 : AX + 48 + k * 22;
      const col = [null, U.s, U.m, U.K, U.cd][e];
      o += `<g class="ev" data-i="${i}" tabindex="0" role="button" aria-label="${n}, ${yearTxt(y)}" style="cursor:pointer" opacity="${on ? 1 : .2}"><line x1="${x}" y1="${AX}" x2="${x}" y2="${up ? ty + 4 : ty - 13}" stroke="${col}" stroke-width="1.2"/><circle cx="${x}" cy="${AX}" r="${sel === i ? 9 : 6}" fill="${col}" stroke="#fff" stroke-width="2"/>${T(x, ty, n, 12, sel === i ? RED : INK)}</g>`;
    });
    svg.innerHTML = o;
    $$('.ev', svg).forEach((g) => { const f = () => pick(+g.dataset.i); g.addEventListener('click', f); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); });
  };
  const pick = (i) => { sel = i; seen.add(i); const [y, n, txt, e] = EV[i]; info.style.setProperty('--room', [null, U.s, U.m, U.K, U.cd][e]); info.innerHTML = `<h4>${n} — ${yearTxt(y)}</h4><p>${txt}</p><p class="small muted">দেখা হয়েছে ${B(seen.size)} / ${B(EV.length)}</p>`; draw(); if (seen.size >= 10 && dark) earn('tl', card); };
  tabs($('#tl-tabs'), ERA, (i) => { era = i; draw(); });
  $('#tl-dark').addEventListener('click', () => { dark = !dark; draw(); info.innerHTML = dark ? '<h4>অন্ধকার কাল</h4><p>গ্রিক যুগের পর ইউরোপে প্রায় দেড় হাজার বছর জ্ঞান-বিজ্ঞানের চর্চা প্রায় বন্ধ ছিল — দেখো রেখার মাঝখানে কত বড় ফাঁকা জায়গা! বইয়ের প্রশ্ন: কেন? একটি কারণ বইয়েই আছে — প্রচলিত বিশ্বাসের বিরুদ্ধে কথা বলতে সাহস লাগত; বিজ্ঞানীদের বন্দি করা বা পুড়িয়ে মারার উদাহরণ আছে (গ্যালিলিওকেও চার্চের কোপানলে পড়ে গৃহবন্দি হতে হয়)। তথ্য আদান-প্রদান কঠিন ছিল, বই হাতে লিখতে হতো।</p>' : ''; if (dark && seen.size >= 10) earn('tl', card); });
  info.innerHTML = '<p>রেখার যেকোনো বিন্দুতে চাপ দাও।</p>';
});

/* ---------- Bose timeline ---------- */
part('#bose-card', () => {
  const card = $('#bose-card'), host = $('#bose-tl'), work = $('#bose-work'); const seen = new Set();
  const BT = [
    ['১৮৫৮', '৩০ নভেম্বর ময়মনসিংহে জন্ম। বাবা ভগবানচন্দ্র বসু ফরিদপুরের ডেপুটি ম্যাজিস্ট্রেট। লেখাপড়া শুরু ফরিদপুরের গ্রামীণ বিদ্যালয়ে, পরে কলকাতার হেয়ার স্কুল এবং সেন্ট জেভিয়ার স্কুল ও কলেজ।'],
    ['১৮৮০–১৮৮৪', '১৮৮০ সালে বিএ পাস করে ইংল্যান্ড; কেমব্রিজ বিশ্ববিদ্যালয়ে পদার্থবিজ্ঞানে অনার্সসহ বিএ এবং লন্ডন বিশ্ববিদ্যালয় থেকে বিএসসি।'],
    ['১৮৮৫', 'মাতৃভূমিতে ফিরে প্রেসিডেন্সি কলেজে অধ্যাপনা। গবেষণার সুযোগ ছিল না, দিনে ব্যস্ততা — তাই গবেষণা করতেন রাতে।'],
    ['১৮৯৫', 'প্রথমবারের মতো বেতারে দূরবর্তী স্থানে রেডিও সংকেত পাঠিয়ে দেখান। মাইক্রোওয়েভে তরঙ্গদৈর্ঘ্য মিলিমিটার পর্যায়ে (প্রায় ৫ মিলিমিটার) নামিয়ে আনেন; অর্ধপরিবাহী জংশন দিয়ে সংকেত শনাক্ত।'],
    ['উদ্ভিদ', 'উদ্ভিদের বৃদ্ধি রেকর্ড করার জন্য ক্রেস্কোগ্রাফ আবিষ্কার; খুব সূক্ষ্ম নড়াচড়া শনাক্ত; দেখান উদ্দীপকে সাড়ার প্রকৃতি রাসায়নিক নয়, বৈদ্যুতিক।'],
    ['১৯১৭', 'উদ্ভিদ শারীরতত্ত্ব নিয়ে গবেষণার জন্য কলকাতায় বসু বিজ্ঞান মন্দির প্রতিষ্ঠা। বাংলা রচনাবলি ‘অব্যক্ত’; গ্রন্থ “Response in the living and nonliving”।'],
    ['১৯৩৭', '২৩ নভেম্বর জ্ঞানতাপস আচার্য জগদীশচন্দ্র বসুর মৃত্যু।'],
  ];
  host.innerHTML = BT.map(([y], i) => `<div><button class="btn btn-sm" type="button" data-i="${i}">${y}</button></div>`).join('');
  $$('button', host).forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.i; seen.add(i); work.innerHTML = `<p><b>${BT[i][0]}:</b> ${BT[i][1]}</p>`; $$('button', host).forEach((x) => x.classList.toggle('btn-main', x === b)); if (seen.size === BT.length) earn('bose', card); }));
  $('button', host).click();
});

/* ---------- 1.4 forces unification ---------- */
part('#force-card', () => {
  const card = $('#force-card'), svg = $('#force-svg'), work = $('#force-work'), go = $('#force-step'); let st = 0;
  const S = [
    'প্রাচীন চীনে লোডস্টোনের এক টুকরো আরেকটিকে অদৃশ্য শক্তিতে আকর্ষণ করত — নাম <b>চৌম্বকত্ব (Magnetism)</b>। প্রাচীন গ্রিসে আম্বরকে পশমে ঘষলে আকর্ষণ — <b>ইলেকট্রিসিটি (Electricity)</b>।',
    'অষ্টাদশ শতাব্দীর গবেষণায় দেখা গেল দুটি একই বলের দুই রূপ — <b>বিদ্যুৎ চৌম্বকীয় বল (Electromagnetism)</b>।',
    'তেজস্ক্রিয়তার বিটা রশ্মি ব্যাখ্যা করতে গিয়ে নতুন বল — <b>দুর্বল নিউক্লিয় বল</b>। পরে দেখা গেল বিদ্যুৎ চৌম্বকীয় বল ও দুর্বল নিউক্লিয় বল একই বলের রূপ — <b>ইলেকট্রো উইক ফোর্স</b>।',
    'পদার্থবিজ্ঞানীদের ধারণা, <b>মহাকর্ষ বল</b> এবং <b>নিউক্লিয়ার বল</b>ও ভবিষ্যতে একই সূত্রের আওতায় আনা যাবে।',
  ];
  const draw = () => {
    const box = (x, y, w, t, c, on) => `<g opacity="${on ? 1 : .15}"><rect x="${x - w / 2}" y="${y - 16}" width="${w}" height="32" rx="16" fill="${c}"/>${T(x, y + 5, t, 12, '#fff')}</g>`;
    const ln = (x1, y1, x2, y2, on) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK2}" stroke-width="2" opacity="${on ? 1 : .15}"/>`;
    let o = `<rect width="360" height="250" fill="#fff"/>`;
    o += box(70, 30, 110, 'চৌম্বকত্ব', U.K, true) + box(200, 30, 110, 'ইলেকট্রিসিটি', U.s, true);
    o += ln(70, 46, 135, 84, st >= 1) + ln(200, 46, 135, 84, st >= 1) + box(135, 100, 170, 'বিদ্যুৎ চৌম্বকীয় বল', U.mol, st >= 1);
    o += box(300, 100, 110, 'দুর্বল নিউক্লিয়', U.A, st >= 2) + ln(135, 116, 200, 154, st >= 2) + ln(300, 116, 200, 154, st >= 2) + box(200, 170, 170, 'ইলেকট্রো উইক', U.cd, st >= 2);
    o += box(70, 225, 100, 'মহাকর্ষ', U.kg, st >= 3) + box(330, 225, 60, 'নিউক্লিয়ার', U.m, st >= 3);
    if (st >= 3) o += `<path d="M120 225 Q200 200 200 188 M300 225 Q220 210 200 188" stroke="${INK2}" stroke-width="2" stroke-dasharray="5 4" fill="none"/>` + T(200, 245, '? একদিন এক সূত্রে', 11, RED);
    svg.innerHTML = o;
  };
  go.addEventListener('click', () => { st = (st + 1) % 4; draw(); work.innerHTML = S[st]; if (st === 3) earn('force', card); });
  draw(); work.innerHTML = S[0];
});

/* ---------- matter zoom ---------- */
part('#zoom-card', () => {
  const card = $('#zoom-card'), svg = $('#zoom-svg'), r = $('#zoom-r'), work = $('#zoom-work'); const seen = new Set();
  const Z = [['বস্তু', 'একটি বস্তু — ধরো এক ফোঁটা পানি।'], ['অণু', 'বস্তু তৈরি অণু দিয়ে।'], ['পরমাণু', 'অণুগুলো মৌলের পরমাণু দিয়ে তৈরি। পরমাণু চার্জ নিরপেক্ষ, কেন্দ্রে পজিটিভ নিউক্লিয়াস, তাকে ঘিরে ইলেকট্রন ঘোরে।'], ['নিউক্লিয়াস', 'ইলেকট্রন মৌলিক কণা, কিন্তু নিউক্লিয়াস প্রোটন ও নিউট্রন দিয়ে তৈরি।'], ['প্রোটন/নিউট্রন', 'নিউট্রন ও প্রোটনও কোয়ার্ক নামে অন্য মৌলিক কণা দিয়ে তৈরি।'], ['কোয়ার্ক → স্ট্রিং?', 'ইলেকট্রন ও কোয়ার্ক স্ট্রিং দিয়ে তৈরি কি না — সেটি বর্তমান সময়ের গবেষণার বিষয়।']];
  const draw = (t) => {
    const z = +r.value; let o = `<rect width="360" height="210" fill="#0f1d30"/>`; const cx = 180, cy = 105;
    if (z === 0) o += `<path d="M180 40 q50 70 0 120 q-50 -50 0 -120 z" fill="#7fb4dc"/>`;
    if (z === 1) for (let i = 0; i < 9; i++) { const x = 90 + (i % 3) * 90 + Math.sin(t + i) * 6, y = 50 + Math.floor(i / 3) * 55 + Math.cos(t + i) * 6; o += `<circle cx="${x}" cy="${y}" r="16" fill="${U.kg}"/><circle cx="${x - 14}" cy="${y + 10}" r="9" fill="#fff"/><circle cx="${x + 14}" cy="${y + 10}" r="9" fill="#fff"/>`; }
    if (z === 2) { o += `<circle cx="${cx}" cy="${cy}" r="10" fill="${U.m}"/>`; for (let i = 0; i < 3; i++) { const a = t * (1 + i * .3) + i * 2; o += `<ellipse cx="${cx}" cy="${cy}" rx="${60 + i * 25}" ry="${30 + i * 12}" fill="none" stroke="#3d5a80" transform="rotate(${i * 60} ${cx} ${cy})"/><circle cx="${cx + Math.cos(a) * (60 + i * 25)}" cy="${cy + Math.sin(a) * (30 + i * 12)}" r="5" fill="#7fdbff" transform="rotate(${i * 60} ${cx} ${cy})"/>`; } }
    if (z === 3) for (let i = 0; i < 12; i++) { const a = i * 2.4, rr = 18 * Math.sqrt(i); o += `<circle cx="${cx + Math.cos(a) * rr}" cy="${cy + Math.sin(a) * rr}" r="14" fill="${i % 2 ? '#9aa7b4' : U.kg}" stroke="#0f1d30"/>`; }
    if (z === 4) { o += `<circle cx="${cx}" cy="${cy}" r="70" fill="${U.kg}" opacity=".35"/>`; [['u', -25, -20, U.kg], ['u', 25, -20, U.kg], ['d', 0, 25, U.K]].forEach(([q, dx, dy, c]) => { o += `<circle cx="${cx + dx + Math.sin(t * 3 + dx) * 4}" cy="${cy + dy}" r="16" fill="${c}"/>` + T(cx + dx, cy + dy + 5, q, 14, '#fff'); }); }
    if (z === 5) { for (let i = 0; i < 3; i++) { let d = `M${80} ${60 + i * 45}`; for (let x = 80; x <= 280; x += 10) d += ` L${x} ${60 + i * 45 + Math.sin(x / 15 + t * 3 + i) * 10}`; o += `<path d="${d}" stroke="${['#ffd166', '#7fdbff', '#ff8fab'][i]}" stroke-width="3" fill="none"/>`; } o += T(180, 200, '?', 18, '#ffd166'); }
    o += T(14, 22, Z[z][0], 14, '#ffd166', 'start');
    svg.innerHTML = o;
  };
  const anim = animate(svg, draw);
  const upd = () => { const z = +r.value; seen.add(z); work.innerHTML = Z[z][1]; anim.kick(); draw(0); if (seen.size === 6) earn('zoom', card); };
  r.addEventListener('input', upd); upd();
});

/* ---------- SI wheel + definitions ---------- */
part('#si-card', () => {
  const card = $('#si-card'), svg = $('#si-svg'), grid = $('#si-grid'), work = $('#si-work'); const seen = new Set(); let sel = 0;
  grid.innerHTML = SI.map((u, i) => `<button type="button" data-i="${i}" style="--c:${U[u.k]}"><b>${u.k}</b>${u.n}<br><span class="small muted">${u.q}</span></button>`).join('');
  const pick = (i) => { sel = i; seen.add(i); const u = SI[i]; svg.innerHTML = `<rect width="320" height="320" fill="#fff"/>` + wheel(160, 160, 130, 0, i); $$('.wedge', svg).forEach((w) => { w.style.cursor = 'pointer'; w.onclick = () => pick(+w.dataset.i); }); $$('button', grid).forEach((b) => b.classList.toggle('on', +b.dataset.i === i)); work.innerHTML = `<p class="big">${u.q}: ${u.n} (${u.k})</p><p><b>ধ্রুব:</b> ${u.cn} = ${u.cv}</p><p>${u.def}</p>`; if (seen.size === 7) earn('si', card); };
  $$('button', grid).forEach((b) => b.addEventListener('click', () => pick(+b.dataset.i)));
  pick(0);
});

/* ---------- base vs derived ---------- */
part('#bd-card', () => {
  const card = $('#bd-card'), host = $('#bd-sorter'), msg = $('#bd-msg');
  const IT = [['দৈর্ঘ্য', 0], ['বেগ', 1], ['ভর', 0], ['আয়তন', 1], ['সময়', 0], ['ঘনত্ব', 1], ['তাপমাত্রা', 0], ['চাপ', 1], ['বৈদ্যুতিক প্রবাহ', 0], ['ক্ষেত্রফল', 1], ['দীপন তীব্রতা', 0], ['পদার্থের পরিমাণ', 0]];
  const ok = {};
  host.innerHTML = IT.map(([n], i) => `<div class="row" data-i="${i}"><b>${n}</b><button class="btn btn-sm" type="button" data-a="0">মৌলিক</button><button class="btn btn-sm" type="button" data-a="1">লব্ধ</button></div>`).join('');
  $$('.row', host).forEach((row) => $$('button', row).forEach((b) => b.addEventListener('click', () => { const i = +row.dataset.i, right = +b.dataset.a === IT[i][1]; ok[i] = right; row.classList.toggle('ok', right); row.classList.toggle('bad', !right); msg.innerHTML = `${icon(right ? 'check' : 'cross')} ${IT[i][0]} ${IT[i][1] ? 'লব্ধ রাশি — মৌলিক রাশি দিয়ে প্রকাশ করা যায়।' : 'সাতটি মৌলিক রাশির একটি।'}`; if (Object.values(ok).filter(Boolean).length === IT.length) { msg.innerHTML += ' <b>সবগুলো ঠিক!</b>'; earn('bd', card); } })));
});

/* ---------- powers of ten (Table 1.02) ---------- */
part('#pow-card', () => {
  const card = $('#pow-card'), svg = $('#pow-svg'), work = $('#pow-work'); const seen = new Set();
  const P = [
    ['দূরত্ব', 'm', [['নিকটতম গ্যালাক্সি', 2, 22], ['নিকটতম নক্ষত্র', 4, 16], ['সৌরজগতের ব্যাসার্ধ', 6, 12], ['পৃথিবীর ব্যাসার্ধ', 6, 6], ['এভারেস্টের উচ্চতা', 9, 3], ['ভাইরাসের দৈর্ঘ্য', 1, -8], ['হাইড্রোজেন পরমাণুর ব্যাসার্ধ', 5, -11], ['প্রোটনের ব্যাসার্ধ', 1, -15]], U.m],
    ['ভর', 'kg', [['আমাদের গ্যালাক্সি', 2, 41], ['সূর্য', 2, 30], ['পৃথিবী', 6, 24], ['জাহাজ', 7, 7], ['হাতি', 5, 3], ['মানুষ', 6, 1], ['ধূলিকণা', 7, -7], ['ইলেকট্রন', 9, -31]], U.kg],
    ['সময়', 's', [['বিগ ব্যাংয়ের পর থেকে', 4, 17], ['ডাইনোসরের ধ্বংসের পর থেকে', 2, 14], ['মানুষের অভ্যুদয়ের পর থেকে', 8, 12], ['এক দিন', 9, 4], ['মানুষের হৃৎস্পন্দন', 1, 0], ['মিউওনের আয়ু', 2, -6], ['স্পন্দনকাল: সবুজ আলো', 2, -15], ['স্পন্দনকাল: এক MeV গামা রশ্মি', 4, -21]], U.s],
  ];
  tabs($('#pow-tabs'), P.map((p) => p[0]), (i) => {
    seen.add(i); const [nm, un, rows, col] = P[i]; const lv = rows.map(([, a, e]) => Math.log10(a) + e); const mx = Math.max(...lv), mn = Math.min(...lv);
    let o = `<rect width="360" height="330" fill="#fff"/><line x1="70" y1="20" x2="70" y2="310" stroke="${INK}" stroke-width="2"/>`;
    rows.forEach(([n, a, e], k) => { const y = 20 + ((mx - lv[k]) / (mx - mn)) * 290; o += `<circle cx="70" cy="${y}" r="6" fill="${col}"/><line x1="76" y1="${y}" x2="96" y2="${y}" stroke="${col}"/>` + T(100, y + 4, n, 11, INK, 'start') + T(62, y + 4, `${B(a)}×10${sup(e)}`, 10, INK2, 'end'); });
    o += T(70, 14, un, 12, col);
    svg.innerHTML = o;
    work.innerHTML = `সবচেয়ে বড় আর সবচেয়ে ছোটর অনুপাত প্রায় ১০<sup>${B(Math.round(mx - mn))}</sup> গুণ! প্রতিটি বিন্দু একই দূরত্বে মানে একই গুণ (লগ স্কেল)।`;
    if (seen.size === 3) earn('pow', card);
  });
});

/* ---------- prefix converter ---------- */
const PF = [['এক্সা', 'E', 18], ['পেটা', 'P', 15], ['টেরা', 'T', 12], ['গিগা', 'G', 9], ['মেগা', 'M', 6], ['কিলো', 'k', 3], ['হেক্টো', 'h', 2], ['ডেকা', 'da', 1], ['—', '', 0], ['ডেসি', 'd', -1], ['সেন্টি', 'c', -2], ['মিলি', 'm', -3], ['মাইক্রো', 'µ', -6], ['ন্যানো', 'n', -9], ['পিকো', 'p', -12], ['ফেমটো', 'f', -15], ['এটো', 'a', -18]];
part('#pf-card', () => {
  const card = $('#pf-card'), v = $('#pf-val'), from = $('#pf-from'), to = $('#pf-to'), out = $('#pf-out'); const tried = new Set();
  const opt = PF.map(([n, s, e], i) => `<option value="${i}">${n === '—' ? '(উপসর্গ নেই)' : `${n} (${s})`}</option>`).join('');
  from.innerHTML = opt; to.innerHTML = opt; from.value = 5; to.value = 11;
  const pos = PF.filter((p) => p[2] > 0).reverse(), neg = PF.filter((p) => p[2] < 0);
  $('#pf-table tbody').innerHTML = pos.map((p, i) => `<tr><td>${p[0]}</td><td>${p[1]}</td><td>10${sup(p[2])}</td><td>${neg[i][0]}</td><td>${neg[i][1]}</td><td>10${sup(neg[i][2])}</td></tr>`).join('');
  const upd = () => {
    const x = parseFloat(v.value); const a = PF[+from.value], b = PF[+to.value]; if (!isFinite(x)) { out.textContent = 'একটি সংখ্যা লেখো।'; return; }
    const d = a[2] - b[2]; const y = x * Math.pow(10, d);
    const pretty = (n) => { if (n !== 0 && (Math.abs(n) >= 1e6 || Math.abs(n) < 1e-3)) { const e = Math.floor(Math.log10(Math.abs(n))); return `${B(+(n / Math.pow(10, e)).toPrecision(4))} × 10${sup(e)}`; } return B(+n.toPrecision(6)); };
    out.innerHTML = `<p class="big">${B(x)} ${a[1]}m = ${pretty(y)} ${b[1]}m</p><p>১ ${a[1] || ''}m = 10${sup(a[2])} m, ১ ${b[1] || ''}m = 10${sup(b[2])} m → গুণ করো 10<sup>${B(a[2])} − (${B(b[2])})</sup> = 10${sup(d)} দিয়ে।</p>`;
    tried.add(`${from.value}-${to.value}`); if (tried.size >= 4) earn('pf', card);
  };
  [v, from, to].forEach((e) => e.addEventListener('input', upd)); upd();
});

/* ---------- dimension ---------- */
part('#dim-card', () => {
  const card = $('#dim-card'), svg = $('#dim-svg'), work = $('#dim-work'); const seen = new Set();
  const D = [
    ['দৈর্ঘ্য', [0, 1, 0], 'মৌলিক রাশি: [L]'],
    ['ক্ষেত্রফল', [0, 2, 0], 'দৈর্ঘ্য × প্রস্থ = [L] × [L] = [L²]'],
    ['আয়তন', [0, 3, 0], 'দৈর্ঘ্য × প্রস্থ × উচ্চতা = [L³]'],
    ['বেগ', [0, 1, -1], 'বেগ = সময়ের সাথে অবস্থানের পরিবর্তনের হার = [দূরত্ব/সময়] = L/T = [LT⁻¹]'],
    ['ত্বরণ', [0, 1, -2], 'ত্বরণ = সময়ের সাথে বেগের পরিবর্তনের হার = [দূরত্ব/সময়²] = L/T² = [LT⁻²]'],
    ['বল', [1, 1, -2], 'বল = ভর × ত্বরণ = M × LT⁻² = [MLT⁻²]'],
    ['ঘনত্ব', [1, -3, 0], 'ঘনত্ব = ভর/আয়তন = M/L³ = [ML⁻³]'],
  ];
  tabs($('#dim-tabs'), D.map((d) => d[0]), (i) => {
    seen.add(i); const [n, e, txt] = D[i]; let o = `<rect width="360" height="200" fill="#fff"/><line x1="30" y1="100" x2="330" y2="100" stroke="${INK}" stroke-width="2"/>`;
    [['M', U.kg], ['L', U.m], ['T', U.s]].forEach(([s, c], k) => { const x = 70 + k * 110, h = e[k] * 26; o += `<rect x="${x - 25}" y="${h >= 0 ? 100 - h : 100}" width="50" height="${Math.abs(h) || 2}" rx="4" fill="${c}" opacity="${e[k] ? 1 : .3}"/>` + T(x, h >= 0 ? 92 - h : 118 - h, `${s}${e[k] === 1 ? '' : sup(e[k])}`, 16, c) + T(x, 190, `সূচক ${B(e[k])}`, 11, INK2); });
    svg.innerHTML = o;
    const s = [['M', e[0]], ['L', e[1]], ['T', e[2]]].filter(([, p]) => p).map(([q, p]) => `${q}${p === 1 ? '' : sup(p)}`).join('');
    work.innerHTML = `<p class="big">[${n}] = [${s}]</p><p>${txt}</p>`;
    if (seen.size >= 5) earn('dim', card);
  });
});

/* ---------- notation checker ---------- */
part('#nt-card', () => {
  const card = $('#nt-card'), host = $('#nt-sorter'), msg = $('#nt-msg');
  const IT = [
    ['2.21 kg', 1, 'নিয়ম ১: সংখ্যা, একটি ফাঁকা জায়গা, তারপর একক।'], ['25 kgs', 0, 'নিয়ম ৯: একক বহুবচন হয় না — 25 kg।'], ['2.35 Nm', 0, 'নিয়ম ২: গুণফল এককের মাঝে ফাঁকা — 2.35 N m।'], ['5 Km', 0, 'নিয়ম ৮: কিলোর চেয়ে বড় উপসর্গ বড় হাতের; কিলো নিজে ছোট হাতের k — 5 km।'],
    ['20 m/s', 1, 'নিয়ম ৩: ভাগের এককে slash (m/s) বা ঋণাত্মক সূচক (ms⁻¹) চলে।'], ['10 kg.', 0, 'নিয়ম ৪: প্রতীক সংক্ষিপ্ত রূপ নয়, তাই যতিচিহ্ন বসে না — 10 kg।'], ['300 MHz', 1, 'নিয়ম ৭: উপসর্গ এককের সাথে ফাঁক ছাড়া — MHz।'], ['45°', 1, 'নিয়ম ১: ডিগ্রি চিহ্নের আগে ফাঁকা জায়গা রাখতে হয় না।'],
    ['100 pa', 0, 'নিয়ম ৬: প্যাস্কেলের নাম থেকে নেওয়া, প্রথম অক্ষর বড় — Pa।'], ['3 k m', 0, 'নিয়ম ৭: উপসর্গ আর একক ফাঁক ছাড়া — 3 km।'],
  ];
  const ok = {};
  host.innerHTML = IT.map(([n], i) => `<div class="row" data-i="${i}"><b>${n}</b><button class="btn btn-sm" type="button" data-a="1">ঠিক</button><button class="btn btn-sm" type="button" data-a="0">ভুল</button></div>`).join('');
  $$('.row', host).forEach((row) => $$('button', row).forEach((b) => b.addEventListener('click', () => { const i = +row.dataset.i, right = +b.dataset.a === IT[i][1]; ok[i] = right; row.classList.toggle('ok', right); row.classList.toggle('bad', !right); msg.innerHTML = `${icon(right ? 'check' : 'cross')} ${IT[i][2]}`; if (Object.values(ok).filter(Boolean).length === IT.length) { msg.innerHTML += ' <b>সবগুলো ঠিক!</b>'; earn('nt', card); } })));
});

/* ---------- vernier caliper simulator ---------- */
part('#vc-card', () => {
  const card = $('#vc-card'), svg = $('#vc-svg'), r = $('#vc-r'), work = $('#vc-work'), row = $('#vc-row'), quiz = $('#vc-quiz'), ans = $('#vc-ans'); let mode = 0, target = 1.03, score = 0;
  const draw = (mm, hide) => {
    const pxmm = 14, x0 = 40;
    let o = `<rect width="640" height="240" fill="#fff"/>`;
    // object between jaws
    o += `<path d="M${x0 - 14} 120 v-80 h14 v80" fill="#b8c2cf" stroke="${INK2}"/>`;
    o += `<rect x="${x0}" y="58" width="${mm * pxmm}" height="40" rx="3" fill="#e85d3a" opacity=".9"/>`;
    const v = vernierSvg({ x0, y: 160, pxmm, mm, maxmm: 42 });
    o += `<path d="M${v.vx} 120 v-80 h14 v80" fill="#b8c2cf" stroke="${INK2}" transform="translate(-14 0) translate(14 0)"/>`;
    o += v.o;
    if (!hide) o += T(320, 225, `M = ${fmt(Math.floor(mm + 1e-9) / 10, 1)} cm · সমপাতন V = ${B(v.coin)} (লাল দাগ)`, 13, RED);
    svg.innerHTML = o; return v.coin;
  };
  const show = () => { const mm = +r.value / 10; const coin = draw(mm, false); const M = Math.floor(mm + 1e-9); work.innerHTML = `<p>প্রধান স্কেল পাঠ M = ${B(M)} mm = ${fmt(M / 10, 1)} cm, ভার্নিয়ার সমপাতন V = ${B(coin)}, VC = 0.1 mm = 0.01 cm</p><p class="big">দৈর্ঘ্য = ${fmt(M / 10, 1)} + ${B(coin)} × 0.01 = ${fmt(M / 10 + coin / 100)} cm</p>${Math.abs(mm - 10.3) < 1e-6 ? '<p>এটাই বইয়ের চিত্র ১.০৬-এর উদাহরণ: 1.03 cm বা 0.0103 m।</p>' : ''}`; };
  const newQ = () => { target = Math.round(Math.random() * 380 + 10) / 100; draw(target * 10, true); ans.value = ''; work.innerHTML = '<p>ছবি দেখে পাঠ লেখো। মূল স্কেলে ভার্নিয়ারের শূন্য দাগ কোন দাগ সম্পূর্ণ পেরিয়েছে, আর কোন ভার্নিয়ার দাগ হুবহু মিলেছে?</p>'; };
  tabs($('#vc-mode'), ['দেখে শেখো', 'নিজে পড়ো'], (i) => { mode = i; row.hidden = i === 1; quiz.hidden = i === 0; if (i) newQ(); else show(); });
  r.addEventListener('input', show);
  $('#vc-check').addEventListener('click', () => { const a = parseFloat(ans.value); const ok = Math.abs(a - target) < .0051; if (ok) score++; work.innerHTML = `<p>${icon(ok ? 'check' : 'cross')} ${ok ? 'ঠিক!' : 'হয়নি।'} সঠিক পাঠ ${fmt(target)} cm।</p><p class="small">ঠিক হয়েছে: ${B(score)}</p>`; draw(target * 10, false); if (score >= 3) earn('vc', card); });
  $('#vc-new').addEventListener('click', newQ);
});

/* ---------- screw gauge ---------- */
part('#sg-card', () => {
  const card = $('#sg-card'), svg = $('#sg-svg'), r = $('#sg-r'), work = $('#sg-work'); const seen = new Set();
  const upd = () => {
    const v = +r.value / 100; const lin = Math.floor(v + 1e-9), circ = Math.round((v - lin) * 100) % 100; seen.add(lin);
    let o = `<rect width="360" height="200" fill="#fff"/><rect x="20" y="90" width="${130 + v * 14}" height="20" fill="#c7cfda" stroke="${INK2}"/>`;
    for (let i = 0; i <= 8; i++) { const x = 40 + i * 14; if (x < 20 + 130 + v * 14) o += `<line x1="${x}" y1="90" x2="${x}" y2="78" stroke="${INK}"/>` + T(x, 72, B(i), 9, INK2); }
    const tx = 150 + v * 14; o += `<rect x="${tx}" y="60" width="90" height="80" rx="8" fill="${'#b8c2cf'}" stroke="${INK2}"/>`;
    for (let k = -4; k <= 4; k++) { const n = (circ + k + 100) % 100; const y = 100 - k * 9; o += `<line x1="${tx}" y1="${y}" x2="${tx + (n % 5 === 0 ? 22 : 12)}" y2="${y}" stroke="${k === 0 ? RED : INK}" stroke-width="${k === 0 ? 2.5 : 1}"/>`; if (n % 5 === 0) o += T(tx + 34, y + 4, B(n), 10, k === 0 ? RED : INK2); }
    o += `<line x1="20" y1="100" x2="${tx}" y2="100" stroke="${RED}" stroke-dasharray="3 3"/>`;
    svg.innerHTML = o;
    work.innerHTML = `রৈখিক স্কেল পাঠ = ${B(lin)} mm, বৃত্তাকার স্কেল পাঠ = ${B(circ)} ঘর × 0.01 mm = ${fmt(circ / 100)} mm → <b>মোট ${fmt(lin + circ / 100)} mm</b>`;
    if (seen.size >= 3) earn('sg', card);
  };
  r.addEventListener('input', upd); upd();
});

/* ---------- stopwatch reaction ---------- */
part('#sw-card', () => {
  const card = $('#sw-card'), svg = $('#sw-svg'), btn = $('#sw-btn'), work = $('#sw-work'); let t0 = 0, run = false, raf = 0, tries = 0;
  const draw = (t, hide) => { svg.innerHTML = `<rect width="360" height="170" fill="#fff"/><rect x="90" y="30" width="180" height="110" rx="40" fill="#222"/><rect x="110" y="55" width="140" height="55" rx="6" fill="#c8d8b0"/>` + T(180, 95, hide ? '?.??' : fmt(t), 30, '#111') + `<rect x="170" y="14" width="20" height="18" rx="4" fill="#444"/>`; };
  const loop = () => { const t = (performance.now() - t0) / 1000; draw(t, t > 3); raf = requestAnimationFrame(loop); };
  btn.addEventListener('click', () => {
    if (!run) { run = true; t0 = performance.now(); btn.textContent = 'থামাও'; work.textContent = ''; loop(); return; }
    run = false; cancelAnimationFrame(raf); btn.textContent = 'আবার শুরু'; const t = (performance.now() - t0) / 1000; draw(t, false); tries++;
    work.innerHTML = `তুমি থামিয়েছ <b>${fmt(t)} s</b>-এ — লক্ষ্য থেকে ${fmt(Math.abs(t - 5))} s দূরে। ঘড়ি ০.০১ সেকেন্ড পর্যন্ত মাপতে পারে, কিন্তু আমাদের হাতের সাড়া দিতেই কিছু সময় লাগে — তাই হাতে চালানো স্টপ ওয়াচের মাপে এই ত্রুটি থেকেই যায়।`;
    if (tries >= 2) earn('sw', card);
  });
  draw(0, false);
});

/* ---------- investigation 1.01 ---------- */
part('#inv-card', () => {
  const card = $('#inv-card'), tbl = $('#inv-table'), work = $('#inv-work');
  const make = () => {
    const base = [4.6 + Math.random() * .6, 3.4 + Math.random() * .5, 1.4 + Math.random() * .4];
    const rows = ['দৈর্ঘ্য L', 'প্রস্থ W', 'উচ্চতা H'].map((n, k) => { const obs = [0, 1, 2].map(() => { const v = Math.round((base[k] + (Math.random() - .5) * .04) * 100) / 100; const M = Math.floor(v * 10 + 1e-9) / 10; const V = Math.round((v - M) * 100); return { M, V, val: M + V * .01 }; }); const avg = obs.reduce((s, o) => s + o.val, 0) / 3; return { n, obs, avg }; });
    tbl.innerHTML = `<thead><tr><th>বস্তুর</th><th>পর্যবেক্ষণ</th><th>মূল স্কেল পাঠ M (cm)</th><th>সমপাতন V</th><th>VC (cm)</th><th>পাঠ M + V × VC (cm)</th><th>গড় পাঠ (cm)</th></tr></thead><tbody>` + rows.map((r) => r.obs.map((o, i) => `<tr>${i === 0 ? `<td rowspan="3">${r.n}</td>` : ''}<td>${B(i + 1)}</td><td>${fmt(o.M, 1)}</td><td>${B(o.V)}</td><td>০.০১</td><td>${fmt(o.val)}</td>${i === 0 ? `<td rowspan="3"><b>${fmt(r.avg, 3)}</b></td>` : ''}</tr>`).join('')).join('') + '</tbody>';
    const V = rows[0].avg * rows[1].avg * rows[2].avg;
    work.innerHTML = `<p>VC = S/n = 1 mm/10 = 0.1 mm = 0.01 cm</p><p class="big">আয়তন = L × W × H = ${fmt(rows[0].avg, 3)} × ${fmt(rows[1].avg, 3)} × ${fmt(rows[2].avg, 3)} ≈ ${fmt(V, 2)} cm³</p><p class="small muted">মানগুলো নমুনা (কম্পিউটারে তৈরি) — তোমার নিজের ম্যাচবাক্স মেপে মিলিয়ে দেখো।</p>`;
  };
  $('#inv-new').addEventListener('click', () => { make(); earn('inv', card); }); make();
});

/* ---------- error: absolute & relative ---------- */
part('#err-card', () => {
  const card = $('#err-card'), svg = $('#err-svg'), r = $('#err-len'), work = $('#err-work'); let res = .5; const seen = new Set();
  const upd = () => {
    const L = +r.value, rel = res / L; seen.add(res);
    let o = `<rect width="360" height="160" fill="#fff"/>`; const px = 3, x0 = 20;
    o += `<rect x="${x0}" y="40" width="${Math.min(L, 105) * px}" height="16" rx="2" fill="${BRASS}"/>`;
    o += `<rect x="${x0 + Math.max(0, L - res) * px}" y="34" width="${Math.min(2 * res, 106) * px}" height="28" fill="${RED}" opacity=".25"/>`;
    o += `<rect x="${x0}" y="70" width="320" height="34" fill="#e9edf3" stroke="${INK2}"/>`;
    for (let i = 0; i <= 106; i++) { if (res === 5 && i % 10) continue; const x = x0 + i * px; if (x > 340) break; o += `<line x1="${x}" y1="70" x2="${x}" y2="${70 + (i % 10 === 0 ? 16 : i % 5 === 0 ? 11 : 6)}" stroke="${INK}" stroke-width=".8"/>`; if (i % 10 === 0) o += T(x, 100, B(i / 10), 10, INK2); }
    o += T(180, 140, `(${B(L)} ± ${B(res)}) mm`, 16, RED);
    svg.innerHTML = o;
    work.innerHTML = `<p>চূড়ান্ত ত্রুটি = ${B(res)} mm</p><p class="big">আপেক্ষিক ত্রুটি = ${B(res)}/${B(L)} = ${fmt(rel, 3)} = ${fmt(rel * 100, 1)}%</p>${L === 7 && res === .5 ? '<p>এটাই বইয়ের উদাহরণ (চিত্র ১.১২): ০.৫ mm/৭ mm = ০.০৭১ → ৭.১%।</p>' : ''}`;
    if (seen.size === 2) earn('err', card);
  };
  $$('#err-res button').forEach((b) => b.addEventListener('click', () => { $$('#err-res button').forEach((x) => x.classList.toggle('on', x === b)); res = +b.dataset.r; upd(); }));
  r.addEventListener('input', upd); upd();
  whenVisible($('#err-chart'), () => chartReady().then(() => {
    const xs = [...Array(20)].map((_, i) => (i + 1) * 5);
    new ChartLib($('#err-chart'), { type: 'line', data: { labels: xs.map((x) => B(x)), datasets: [{ label: 'mm দাগের স্কেল (±০.৫ mm)', data: xs.map((x) => (50 / x)), borderColor: BLUE, tension: .3, pointRadius: 0 }, { label: 'cm দাগের স্কেল (±৫ mm)', data: xs.map((x) => (500 / x)), borderColor: RED, tension: .3, pointRadius: 0 }] }, options: { responsive: true, maintainAspectRatio: false, scales: { y: { type: 'logarithmic', title: { display: true, text: 'আপেক্ষিক ত্রুটি (%)' }, ticks: { callback: (v) => ([1, 10, 100].includes(v) ? B(v) : '') } }, x: { title: { display: true, text: 'মাপা দৈর্ঘ্য (mm)' } } }, plugins: { tooltip: { callbacks: { label: (c) => `${c.dataset.label}: ${fmt(c.raw, 1)}%` } } } } });
  }));
});

/* ---------- area / volume error (book examples) ---------- */
part('#pow3-card', () => {
  const card = $('#pow3-card'), svg = $('#ex-svg'), work = $('#ex-work'), r = $('#ex-r'), row = $('#ex-row'); let ex = 0; const seen = new Set();
  const upd = () => {
    let o = `<rect width="360" height="240" fill="#fff"/>`;
    if (ex === 0) {
      const p = +r.value / 100, L = 10, lo = L * (1 - p), hi = L * (1 + p), A = L * L, Alo = lo * lo, Ahi = hi * hi, err = Math.max(A - Alo, Ahi - A);
      const s = 12; o += `<rect x="${180 - hi * s / 2}" y="${120 - hi * s / 2}" width="${hi * s}" height="${hi * s}" fill="${RED}" opacity=".15"/><rect x="${180 - L * s / 2}" y="${120 - L * s / 2}" width="${L * s}" height="${L * s}" fill="none" stroke="${INK}" stroke-width="2"/><rect x="${180 - lo * s / 2}" y="${120 - lo * s / 2}" width="${lo * s}" height="${lo * s}" fill="${BLUE}" opacity=".18"/>` + T(180, 125, `${B(L)} cm`, 14);
      work.innerHTML = `<p>মাপা ক্ষেত্রফল = ${B(L)} × ${B(L)} = ${B(A)} cm²; দৈর্ঘ্য হতে পারে ${fmt(lo, 1)} থেকে ${fmt(hi, 1)} cm</p><p>সবচেয়ে কম ${fmt(Alo)} cm², সবচেয়ে বেশি ${fmt(Ahi)} cm² → পার্থক্য ${fmt(A - Alo)} ও ${fmt(Ahi - A)} — বড়টি চূড়ান্ত ত্রুটি ${fmt(err)} cm²</p><p class="big">আপেক্ষিক ত্রুটি = ${fmt(err / A * 100, 1)}% (দৈর্ঘ্যে ${B(+r.value)}%)</p>`;
    } else {
      const d = [10, 5, 4], e = .5; const V = 200, Vlo = d.reduce((m, x) => m * (x - e), 1), Vhi = d.reduce((m, x) => m * (x + e), 1), err = Math.max(V - Vlo, Vhi - V);
      const box = (w, h, dd, c, op) => { const x = 180 - w * 6, y = 160 - h * 10; return `<path d="M${x} ${y} h${w * 12} l${dd * 6} ${-dd * 5} h${-w * 12} z" fill="${c}" opacity="${op}"/><rect x="${x}" y="${y}" width="${w * 12}" height="${h * 10}" fill="${c}" opacity="${op}"/><path d="M${x + w * 12} ${y} l${dd * 6} ${-dd * 5} v${h * 10} l${-dd * 6} ${dd * 5} z" fill="${c}" opacity="${op}"/>`; };
      o += box(10.5, 4.5, 5.5, RED, .15) + box(10, 4, 5, INK2, .25) + box(9.5, 3.5, 4.5, BLUE, .25) + T(180, 220, '১০ cm × ৫ cm × ৪ cm (শুধু cm দাগের রুলার)', 12);
      work.innerHTML = `<p>প্রতিটি মাপে ±০.৫ cm। মাপা আয়তন = ${B(V)} cm³</p><p>সবচেয়ে ছোট: ৯.৫ × ৪.৫ × ৩.৫ = ${fmt(Vlo, 3)} cm³; সবচেয়ে বড়: ১০.৫ × ৫.৫ × ৪.৫ = ${fmt(Vhi, 3)} cm³</p><p>পার্থক্য ${fmt(V - Vlo, 3)} ও ${fmt(Vhi - V, 3)} → চূড়ান্ত ত্রুটি ${fmt(err, 3)} cm³</p><p class="big">আপেক্ষিক ত্রুটি = ${fmt(err / V * 100, 4)}% ≅ ৩০%</p>`;
    }
    svg.innerHTML = o; seen.add(ex); if (seen.size === 2) earn('ex', card);
  };
  tabs($('#ex-tabs'), ['বর্গাকার বই (ক্ষেত্রফল)', 'বাক্স (আয়তন)'], (i) => { ex = i; row.hidden = i === 1; upd(); });
  r.addEventListener('input', upd);
});

/* ---------- video ---------- */
whenVisible($('#player'), async () => {
  try { await loadScript(CDN.gsap); const { initScene } = await import('./scene.js'); initScene({ gsap: window.gsap, reduced: RM, wheel, vernierSvg }); } catch (e) { console.warn(e); $('#caption').textContent = 'দৃশ্যটি লোড করা গেল না। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করো।'; }
});

/* ---------- quiz ---------- */
part('#score-pill', () => {
  const QS = [
    { q: 'কোয়ান্টাম তত্ত্ব প্রথম কে প্রদান করেন?', options: ['প্ল্যাঙ্ক', 'আইনস্টাইন', 'রাদারফোর্ড', 'হাইজেনবার্গ'], answer: 0, explain: '১৯০০ সালে ম্যাক্স প্ল্যাংক কোয়ান্টাম তত্ত্ব আবিষ্কার করেন।' },
    { q: 'বোজন কার নাম থেকে এসেছে?', options: ['জগদীশচন্দ্র বসু', 'সুভাষচন্দ্র বসু', 'সত্যেন্দ্রনাথ বসু', 'শরৎচন্দ্র বসু'], answer: 2, explain: 'কোয়ান্টাম সংখ্যায়নতত্ত্বের জনক সত্যেন্দ্রনাথ বসুর নামে।' },
    { q: 'নিচের কোনটি মৌলিক রাশি নয়?', options: ['ভর', 'তাপ', 'তড়িৎ প্রবাহ', 'পদার্থের পরিমাণ'], answer: 1, explain: 'মৌলিক রাশি তাপমাত্রা (K), তাপ নয়।' },
    { q: 'একটি দণ্ডকে স্লাইড ক্যালিপার্সে স্থাপনের পর প্রধান স্কেল পাঠ 4 cm, ভার্নিয়ার সমপাতন 7 এবং ভার্নিয়ার ধ্রুবক 0.1 mm; দণ্ডটির দৈর্ঘ্য কত?', options: ['4.07 cm', '4.7 cm', '4.007 cm', '4.7 mm'], answer: 0, explain: '4 cm + 7 × 0.1 mm = 4 cm + 0.7 mm = 4.07 cm। (বইয়ে ছাপা আছে ক ও গ দুটিতেই 4.07 cm; সঠিক হলো বিকল্পগুলো আলাদা হওয়া উচিত — তাই এখানে গ বদলে 4.007 cm দেওয়া হয়েছে। উত্তর 4.07 cm।)' },
    { q: 'রফিক স্কেল দিয়ে পেন্সিলের দৈর্ঘ্য 15 cm মাপল (চূড়ান্ত ত্রুটি 0.5 cm)। আপেক্ষিক ত্রুটি কত?', options: ['15.5%', '14.5%', '3.44%', '3.33%'], answer: 3, explain: '0.5/15 × 100% = 3.33%।' },
    { q: 'চিত্র ১.১৩-এর ব্লক (7 cm × 4 cm × 6 cm) ও গোলকের (r = 3 cm) আয়তনের অনুপাত—', options: ['1 : 0.673', '1 : 0.0673', '1 : 0.763', '1 : 0.637'], answer: 0, explain: 'ব্লক 168 cm³, গোলক 4/3 × π × 27 ≈ 113.1 cm³; 113.1/168 ≈ 0.673।' },
    { q: 'SI-তে দীপন তীব্রতার একক কোনটি?', options: ['কেলভিন', 'ক্যান্ডেলা', 'মোল', 'অ্যাম্পিয়ার'], answer: 1, explain: 'প্রতীক cd।' },
    { q: 'কোন সাল থেকে কিলোগ্রাম প্ল্যাঙ্কের ধ্রুব দিয়ে সংজ্ঞায়িত?', options: ['১৯২৪', '১৯৬০', '২০১৩', '২০১৯'], answer: 3, explain: '২০১৯ সালের মে মাস থেকে kg, K, mol ও A নতুনভাবে সংজ্ঞায়িত।' },
    { q: 'এক সেকেন্ড হলো সিজিয়াম ১৩৩ পরমাণুর কতটি স্পন্দনের সময়?', options: ['299,792,458', '9,192,631,770', '6.022 × 10²³', '683'], answer: 1, explain: 'Δν = 9,192,631,770 Hz।' },
    { q: 'মাইক্রো উপসর্গের মান কত?', options: ['10⁻³', '10⁻⁶', '10⁻⁹', '10⁶'], answer: 1, explain: 'মিলি 10⁻³, মাইক্রো 10⁻⁶, ন্যানো 10⁻⁹।' },
    { q: 'বলের মাত্রা কোনটি?', options: ['[LT⁻¹]', '[LT⁻²]', '[MLT⁻²]', '[ML⁻³]'], answer: 2, explain: 'বল = ভর × ত্বরণ।' },
    { q: 'নিচের কোনটি সঠিকভাবে লেখা?', options: ['25 kgs', '2.35 Nm', '5 km', '100 pa'], answer: 2, explain: 'উপসর্গ ফাঁক ছাড়া ছোট হাতের k; একক বহুবচন নয়; Pa বড় হাতের।' },
    { q: 'স্ক্রু-গেইজের পিচ 1 mm এবং বৃত্তাকার স্কেলে 100 ভাগ হলে ন্যূনাঙ্ক কত?', options: ['0.1 mm', '0.01 mm', '0.001 mm', '1 mm'], answer: 1, explain: '1 mm/100 = 0.01 mm।' },
    { q: 'দৈর্ঘ্য পরিমাপে 10% আপেক্ষিক ত্রুটি হলে বর্গক্ষেত্রের ক্ষেত্রফলে আপেক্ষিক ত্রুটি প্রায় কত?', options: ['5%', '10%', '21%', '30%'], answer: 2, explain: 'বইয়ের উদাহরণ: 21 cm²/100 cm² = 21% — প্রায় দ্বিগুণ।' },
    { q: 'আলোকবিজ্ঞানের স্থপতি কাকে বলা হয়?', options: ['আল খোয়ারিজমি', 'ইবনে আল হাইয়াম', 'আল মাসুদি', 'ওমর খৈয়াম'], answer: 1, explain: 'ইবনে আল হাইয়াম (965)।' },
    { q: 'জগদীশচন্দ্র বসু উদ্ভিদের বৃদ্ধি রেকর্ড করতে কোন যন্ত্র আবিষ্কার করেন?', options: ['ক্রেস্কোগ্রাফ', 'স্ক্রু-গেইজ', 'কম্পাস', 'অ্যাটমিক ক্লক'], answer: 0, explain: 'ক্রেস্কোগ্রাফ।' },
  ];
  const pill = $('#score-pill');
  mcqQuiz($('#mcq'), QS, { onScore: (s, a, n) => { pill.innerHTML = `স্কোর: ${B(s)} / ${B(n)}`; if (a === n) { pill.innerHTML += s >= 13 ? ' ' + icon('trophy') : ' — আবার দেখে নাও!'; earn('quiz'); } } });
});
