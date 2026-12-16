// Class 6 · Vocational · Section 1 · হ্যান্ড টুলস এর যত কথা — interactions ("স্টিকার-খাতা: টুলসের স্টিকার অ্যালবাম")
import { toBn, reducedMotion, progressBar, reveal, whenVisible, mcqQuiz, icon, store } from '../../../../../../shared/js/lesson-kit.js';
// New kit functions via the namespace: an old cached lesson-kit.js then only means no progress saving, not a dead page.
import * as kit from '../../../../../../shared/js/lesson-kit.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
// Lessons are split into separate pages: each block runs only when its part is on this page.
const part = (sel, fn) => { if ($(sel)) fn(); };
const RM = reducedMotion();
const CDN = { chart: 'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js' };
const loaded = {};
const loadScript = (src) => (loaded[src] ||= new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = res; s.onerror = rej; document.head.append(s); }));
const bn = toBn;
const INK = '#2b2118', TOM = '#d9482b', SUN = '#f5b400', MINT = '#1fa37a', SKY = '#2a7bd1', PLUM = '#7a3fb0', STEEL = '#9aa6b2', STEELD = '#6b7785', WOOD = '#c9894a';
const FONT = 'font-family="Noto Serif Bengali, serif"';
const S = `stroke="${INK}" stroke-width="2" stroke-linejoin="round"`;
const T = (x, y, txt, size = 14, fill = INK, anchor = 'middle', weight = 700) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}" ${FONT}>${txt}</text>`;
const shake = (el) => { el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); };
const setMsg = (el, html, cls = '') => { if (el) { el.innerHTML = html; el.className = `msg ${cls}`.trim(); } };
const OK = (t) => `${icon('check')} ${t}`;
const NOPE = (t) => `${icon('cross')} ${t}`;
const keyClick = (el, fn) => { el.addEventListener('click', fn); el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(e); } }); };

/* ---------- tool drawings (120 × 90 box, plain shapes; no sprite symbols needed) ---------- */
const TOOLS = {
  hammer: `<rect x="55" y="34" width="10" height="50" rx="4" fill="${WOOD}" ${S}/><rect x="30" y="16" width="52" height="20" rx="4" fill="${STEEL}" ${S}/><rect x="30" y="16" width="14" height="20" rx="3" fill="${STEELD}" ${S}/>`,
  rule: `<rect x="6" y="36" width="108" height="18" rx="2" fill="#e6ecf1" ${S}/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => `<line x1="${6 + i * 10.8}" y1="36" x2="${6 + i * 10.8}" y2="${i % 5 ? 44 : 48}" stroke="${INK}" stroke-width="1.5"/>`).join('')}`,
  tape: `<circle cx="44" cy="45" r="25" fill="${SUN}" ${S}/><circle cx="44" cy="45" r="9" fill="#fff" ${S}/><path d="M62 34 H106 V56 H62 Z" fill="#fff" ${S}/><rect x="96" y="40" width="14" height="10" fill="${TOM}"/>`,
  saw: `<path d="M8 40 H92 L104 58 H8 Z" fill="#e6ecf1" ${S}/><path d="M14 58 l5 -6 l5 6 l5 -6 l5 6 l5 -6 l5 6 l5 -6 l5 6 l5 -6 l5 6 l5 -6 l5 6" fill="none" stroke="${INK}" stroke-width="1.5"/><rect x="92" y="28" width="22" height="26" rx="7" fill="#f5892b" ${S}/>`,
  hacksaw: `<rect x="10" y="28" width="90" height="10" fill="${STEELD}" ${S}/><path d="M12 38 L100 66" stroke="${INK}" stroke-width="3"/><path d="M14 16 H36 L50 30 H14 Z" fill="${TOM}" ${S}/>`,
  square: `<rect x="18" y="8" width="10" height="72" fill="#e6ecf1" ${S}/><rect x="18" y="70" width="90" height="10" fill="${WOOD}" ${S}/>`,
  level: `<rect x="6" y="30" width="108" height="26" rx="6" fill="${SUN}" ${S}/><rect x="36" y="36" width="48" height="12" rx="6" fill="#fff" ${S}/><circle cx="60" cy="42" r="4" fill="${SKY}"/>`,
  pliers: `<rect x="66" y="10" width="14" height="50" rx="7" fill="${TOM}" ${S} transform="rotate(25 73 35)"/><rect x="40" y="10" width="14" height="50" rx="7" fill="${TOM}" ${S} transform="rotate(-25 47 35)"/><path d="M50 56 H70 L64 80 H56 Z" fill="${STEEL}" ${S}/>`,
  strip: `<rect x="66" y="10" width="14" height="50" rx="7" fill="${SUN}" ${S} transform="rotate(25 73 35)"/><rect x="40" y="10" width="14" height="50" rx="7" fill="${SUN}" ${S} transform="rotate(-25 47 35)"/><path d="M50 56 H70 L64 80 H56 Z" fill="${STEEL}" ${S}/><circle cx="60" cy="66" r="3" fill="${INK}"/>`,
  cutter: `<rect x="66" y="10" width="14" height="50" rx="7" fill="${INK}" ${S} transform="rotate(25 73 35)"/><rect x="40" y="10" width="14" height="50" rx="7" fill="${INK}" ${S} transform="rotate(-25 47 35)"/><path d="M50 56 H70 L64 80 H56 Z" fill="${STEEL}" ${S}/>`,
  spanner: `<rect x="8" y="40" width="82" height="12" rx="5" fill="${STEEL}" ${S}/><path d="M86 30 H110 L110 62 H86 Z" fill="${STEEL}" ${S}/><rect x="96" y="40" width="14" height="12" fill="#fff"/>`,
  wrench: `<rect x="10" y="40" width="82" height="12" rx="6" fill="${STEEL}" ${S}/><circle cx="98" cy="46" r="16" fill="${STEEL}" ${S}/><rect x="90" y="32" width="20" height="10" fill="#fff" ${S}/>`,
  vise: `<rect x="14" y="26" width="30" height="40" rx="4" fill="${SKY}" ${S}/><rect x="44" y="38" width="60" height="12" rx="3" fill="${STEEL}" ${S}/><rect x="86" y="30" width="14" height="28" rx="3" fill="${SKY}" ${S}/>`,
  screwdriver: `<rect x="8" y="34" width="40" height="22" rx="11" fill="${TOM}" ${S}/><rect x="46" y="42" width="60" height="6" fill="${STEEL}" ${S}/><rect x="104" y="40" width="8" height="10" fill="${STEELD}"/>`,
  'screw-flat': `<circle cx="60" cy="45" r="28" fill="#d6dde3" ${S}/><line x1="34" y1="45" x2="86" y2="45" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
  'screw-star': `<circle cx="60" cy="45" r="28" fill="#d6dde3" ${S}/><path d="M48 45 H72 M60 33 V57" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`,
  file: `<rect x="90" y="36" width="22" height="18" rx="7" fill="${WOOD}" ${S}/><path d="M8 40 H92 L102 45 L92 50 H8 Z" fill="${STEELD}" ${S}/><path d="M20 44 V47 M34 44 V47 M48 44 V47 M62 44 V47 M76 44 V47" stroke="${INK}" stroke-width="1.5"/>`,
  chisel: `<rect x="74" y="36" width="36" height="16" rx="6" fill="${WOOD}" ${S}/><path d="M8 48 L78 36 L78 56 Z" fill="${STEEL}" ${S}/>`,
  punch: `<rect x="14" y="40" width="70" height="12" rx="3" fill="${STEELD}" ${S}/><path d="M84 40 L110 46 L84 52 Z" fill="${INK}"/>`,
  auger: `<rect x="18" y="8" width="84" height="10" rx="5" fill="${WOOD}" ${S}/><rect x="56" y="16" width="8" height="34" fill="${STEELD}" ${S}/><path d="M46 30 l16 8 l-16 8 l16 8 l-16 8 l16 8" fill="none" stroke="${INK}" stroke-width="2.5"/>`,
  trowel: `<path d="M8 42 L78 28 L92 50 L24 66 Z" fill="${STEEL}" ${S}/><rect x="84" y="46" width="30" height="10" rx="5" fill="${WOOD}" ${S} transform="rotate(-20 90 50)"/>`,
  shovel: `<rect x="58" y="6" width="8" height="54" rx="4" fill="${WOOD}" ${S} transform="rotate(20 62 33)"/><path d="M30 58 Q34 84 56 84 Q76 78 70 56 Z" fill="${STEELD}" ${S}/>`,
  spade: `<rect x="58" y="6" width="8" height="54" rx="4" fill="${WOOD}" ${S} transform="rotate(20 62 33)"/><path d="M34 58 L76 56 L72 84 L38 84 Z" fill="${STEELD}" ${S}/>`,
  bucket: `<path d="M26 38 H94 L84 84 H36 Z" fill="${SKY}" ${S}/><path d="M26 38 Q60 4 94 38" fill="none" stroke="${INK}" stroke-width="4"/>`,
  brush: `<rect x="12" y="40" width="70" height="12" rx="5" fill="${WOOD}" ${S}/><rect x="80" y="34" width="28" height="24" rx="4" fill="#f1e2b5" ${S}/><path d="M86 38 V54 M94 38 V54 M102 38 V54" stroke="${INK}" stroke-width="1.5"/>`,
  roller: `<rect x="40" y="26" width="48" height="24" rx="11" fill="#e6ecf1" ${S}/><rect x="86" y="46" width="6" height="26" fill="${STEELD}"/><rect x="20" y="50" width="22" height="8" rx="3" fill="${WOOD}"/>`,
  plumb: `<line x1="60" y1="6" x2="60" y2="50" stroke="${SUN}" stroke-width="2.5"/><path d="M48 50 H72 L60 84 Z" fill="${SUN}" ${S}/>`,
  helmet: `<path d="M22 60 Q22 22 60 22 Q98 22 98 60 Z" fill="${SUN}" ${S}/><rect x="16" y="58" width="88" height="8" rx="4" fill="${SUN}" ${S}/>`,
  gloves: `<rect x="24" y="30" width="72" height="44" rx="18" fill="#e7b46a" ${S}/><path d="M44 36 V70 M60 36 V70 M76 36 V70" stroke="${INK}" stroke-width="2"/>`,
  goggles: `<circle cx="40" cy="46" r="20" fill="#cfe9ff" ${S}/><circle cx="80" cy="46" r="20" fill="#cfe9ff" ${S}/><path d="M60 42 H60 M58 44 H62" stroke="${INK}" stroke-width="3"/>`,
  apron: `<path d="M34 20 H86 L96 84 H24 Z" fill="${WOOD}" ${S}/><path d="M34 20 L60 42 L86 20" fill="none" stroke="${INK}" stroke-width="2"/>`,
  shoes: `<path d="M16 66 Q16 40 36 40 L62 48 L104 52 Q106 66 96 68 H16 Z" fill="${INK}" ${S}/><rect x="16" y="66" width="90" height="8" fill="${STEELD}"/>`,
  neon: `<rect x="12" y="40" width="80" height="8" fill="${STEEL}" ${S}/><rect x="90" y="30" width="22" height="26" rx="6" fill="${TOM}" ${S}/>`,
};
const G = (name, x = 0, y = 0, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${TOOLS[name] || ''}</g>`;
const TOOL_SVG = (name, label = '') => `<svg viewBox="0 0 120 90" role="img" aria-label="${label}">${G(name)}</svg>`;

/* ---------- sticker album badge (19 stickers = 19 points) ---------- */
const KEYS = ['hero', 'hand-def', 'pic-name', 'tape', 'square', 'level', 'hammer', 'saw', 'grip', 'file', 'build', 'shreni', 'screw', 'shop', 'ppe', 'steps', 'store', 'chart', 'quiz'];
const STAMP_KEY = 'c6-voc-s1-stickers'; // persists across the split part pages
const stamped = new Set(store.get(STAMP_KEY, []));
const PALETTE = [TOM, SUN, MINT, SKY, PLUM];
let armed = false;
const paintBadge = () => {
  const n = stamped.size, N = KEYS.length;
  const lt = $('#level-txt');
  if (lt) lt.textContent = `স্টিকার: ${bn(n)}/${bn(N)}`;
  const rows = [5, 5, 5, 4];
  let s = '', k = 0;
  rows.forEach((cnt, r) => {
    for (let i = 0; i < cnt && k < N; i++, k++) {
      const x = i * 12 + 1, y = r * 10 + 1;
      const on = KEYS[k] && stamped.has(KEYS[k]);
      s += on ? `<rect x="${x}" y="${y}" width="10" height="8" rx="2" fill="${PALETTE[k % 5]}" stroke="#fff" stroke-width="1"/>` : `<rect x="${x + .5}" y="${y + .5}" width="9" height="7" rx="2" fill="none" stroke="#fff" stroke-opacity=".55" stroke-dasharray="2 1.5"/>`;
    }
  });
  const al = $('#album-mini');
  if (al) al.innerHTML = s;
};
// lesson completion (lesson-kit): report awarded points
const stamp = (key, ...rest) => { const r = stampBase(key, ...rest); if (armed) kit.point?.(key); return r; };
const stampBase = (key) => {
  if (!armed || stamped.has(key)) return;
  stamped.add(key); store.set(STAMP_KEY, [...stamped]); paintBadge();
  const b = $('.level'); if (b) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
};
paintBadge();
progressBar(TOM);
reveal();

/* ---------- generic matching task: rows of {q, opts, a, ok?, no?} with tap chips ---------- */
const task = (host, rows, onDone) => {
  if (!host) return;
  let right = 0;
  host.innerHTML = '';
  rows.forEach((r) => {
    const d = document.createElement('div');
    d.className = 'task';
    d.innerHTML = `<div class="tq">${r.q}</div><div class="chips"></div><p class="why" aria-live="polite"></p>`;
    const chips = $('.chips', d), why = $('.why', d);
    r.opts.forEach((o, oi) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.textContent = o;
      b.addEventListener('click', () => {
        if (d.classList.contains('right')) return;
        if (oi === r.a) {
          d.classList.add('right'); b.classList.add('ok');
          why.innerHTML = OK(r.ok || 'ঠিক বলেছ!');
          right += 1;
          if (right === rows.length && onDone) onDone();
        } else {
          b.classList.add('no'); shake(d);
          why.innerHTML = NOPE(r.no || 'আবার চেষ্টা করো।');
        }
      });
      chips.append(b);
    });
    host.append(d);
  });
};

/* ---------- 0. hero: six stickers to peel ---------- */
part('#hero-svg', () => {
  const svg = $('#hero-svg'), read = $('#hero-read');
  const INFO = [
    ['rule', 'স্টিল রুল', 'দৈর্ঘ্য মাপে; ইঞ্চি আর সেন্টিমিটারের দাগ থাকে।'],
    ['hammer', 'হাতুড়ি', 'পেরেক বা তারকাটা দেয়ালে বা কাঠে ঢোকায়।'],
    ['pliers', 'কম্বিনেশন প্লায়ার্স', 'আঁকড়ে ধরে, চাপ দেয়, বাঁকায়, কাটে।'],
    ['saw', 'হাত করাত', 'নির্দিষ্ট মাপে কাঠ কাটে।'],
    ['screwdriver', 'স্ক্রু ড্রাইভার', 'স্ক্রু লাগায় আর খোলে।'],
    ['tape', 'মেজারিং টেপ', 'রৈখিক দূরত্ব মাপে।'],
  ];
  const got = new Set();
  const cells = INFO.map(([tool, name], i) => {
    const x = 20 + (i % 3) * 180, y = 22 + Math.floor(i / 3) * 186;
    return `<g class="hot pop-in" data-i="${i}" tabindex="0" role="button" aria-label="${name}" style="animation-delay:${i * 0.12}s">
      <rect class="hot-ring" x="${x}" y="${y}" width="164" height="172" rx="18" fill="#fff" stroke="#fff" stroke-width="4"/>
      <rect x="${x + 6}" y="${y + 6}" width="152" height="112" rx="12" fill="${SUN}" fill-opacity=".22"/>
      <g class="bob" style="animation-delay:${i * 0.2}s">${G(tool, x + 16, y + 16, 1.1)}</g>
      ${T(x + 82, y + 150, name, 16, INK)}
    </g>`;
  }).join('');
  svg.innerHTML = `<rect x="0" y="0" width="560" height="400" fill="${'#dcf5ea'}"/>${cells}`;
  $$('.hot', svg).forEach((g) => {
    const i = Number(g.dataset.i);
    keyClick(g, () => {
      const [, name, use] = INFO[i];
      got.add(i);
      g.querySelector('.hot-ring').setAttribute('stroke', MINT);
      read.innerHTML = `<strong>${name}:</strong> ${use}`;
      read.className = 'hero-read';
      if (got.size === INFO.length) {
        read.innerHTML = `${icon('party')} সব ছয়টি টুলস চেনা হলো! এবার অধ্যায়ে যাও।`;
        read.classList.add('done');
        stamp('hero');
      }
    });
  });
});

/* ---------- 1. হ্যান্ড টুলস কী ---------- */
part('#hand-sorter', () => {
  task($('#hand-sorter'), [
    { q: 'হাতুড়ি', opts: ['হাতে চালানো হয়', 'বিদ্যুতে চলে'], a: 0, ok: 'হাতুড়ি হাতের শক্তিতে চলে।' },
    { q: 'ইলেকট্রিক ড্রিল মেশিন', opts: ['হাতে চালানো হয়', 'বিদ্যুতে চলে'], a: 1, ok: 'বিদ্যুৎ-চালিত, তাই হ্যান্ড টুলস নয়।', no: 'ড্রিল মেশিন বিদ্যুতে চলে।' },
    { q: 'স্টিল রুল', opts: ['হাতে চালানো হয়', 'বিদ্যুতে চলে'], a: 0, ok: 'মাপার রুলে বিদ্যুৎ লাগে না।' },
    { q: 'বিদ্যুৎ-চালিত গ্রাইন্ডার', opts: ['হাতে চালানো হয়', 'বিদ্যুতে চলে'], a: 1, ok: 'গ্রাইন্ডার বিদ্যুতে চলে।', no: 'গ্রাইন্ডার বিদ্যুতে চলে।' },
    { q: 'ফাইল (রেতি)', opts: ['হাতে চালানো হয়', 'বিদ্যুতে চলে'], a: 0, ok: 'ফাইল হাতে ঘষে ব্যবহার হয়।' },
    { q: 'স্প্যানার', opts: ['হাতে চালানো হয়', 'বিদ্যুতে চলে'], a: 0, ok: 'স্প্যানার হাতে ঘুরিয়ে ব্যবহার হয়।' },
  ], () => stamp('hand-def'));
});

/* ---------- 2. ছবি দেখে চিনি ---------- */
part('#pic-tasks', () => {
  const pic = (t, label) => `<div class="stk" style="max-width:12rem">${TOOL_SVG(t, label)}</div>`;
  task($('#pic-tasks'), [
    { q: `${pic('hammer', 'হাতুড়ির ছবি')} কোন টুলস?`, opts: ['হাতুড়ি', 'স্প্যানার', 'ছেনি'], a: 0 },
    { q: `${pic('wrench', 'অ্যাডজাস্টেবল রেঞ্চের ছবি')} কোন টুলস?`, opts: ['ফাইল', 'অ্যাডজাস্টেবল রেঞ্চ', 'স্ক্রু ড্রাইভার'], a: 1 },
    { q: `${pic('pliers', 'প্লায়ার্সের ছবি')} কোন টুলস?`, opts: ['কম্বিনেশন প্লায়ার্স', 'ভাইস', 'ক্রাইবার'], a: 0 },
    { q: `${pic('saw', 'হাত করাতের ছবি')} কোন টুলস?`, opts: ['হাত করাত', 'স্টিল রুল', 'মেজারিং টেপ'], a: 0 },
    { q: `${pic('screwdriver', 'স্ক্রু ড্রাইভারের ছবি')} কোন টুলস?`, opts: ['সেন্টার পাঞ্চ', 'স্ক্রু ড্রাইভার', 'ছেনি'], a: 1 },
    { q: `${pic('tape', 'মেজারিং টেপের ছবি')} কোন টুলস?`, opts: ['মেজারিং টেপ', 'ওলন', 'কোদাল'], a: 0 },
  ], () => stamp('pic-name'));
});

/* ---------- 3. মাপো ও দাগ দাও ---------- */
part('#tape-tasks', () => {
  task($('#tape-tasks'), [
    { q: 'একটি কাঠের তক্তার ৫ মিটার লম্বা মাপ নিতে হবে। কোন টেপ?', opts: ['স্টিল টেপ (৩–১০ মিটার)', 'ফাইবার-গ্লাস বা নাইলন টেপ (১৫–৩০ মিটার)'], a: 0, ok: 'স্বল্প দৈর্ঘ্যে ছোট স্টিল টেপ।' },
    { q: 'উঠানের দৈর্ঘ্য প্রায় ২০ মিটার। কোন টেপ?', opts: ['স্টিল টেপ (৩–১০ মিটার)', 'ফাইবার-গ্লাস বা নাইলন টেপ (১৫–৩০ মিটার)'], a: 1, ok: 'বেশি দৈর্ঘ্যে ফাইবার-গ্লাস বা নাইলন টেপ।' },
  ], () => stamp('tape'));
});
part('#square-corners', () => {
  const host = $('#square-corners');
  // corner A = 90°, B = 75°, C = 110° (vertex at 30, 70; one arm horizontal)
  const arms = [['A', 90], ['B', 75], ['C', 110]];
  host.innerHTML = arms.map(([name, deg], i) => {
    const r = (deg * Math.PI) / 180, ex = 30 + 62 * Math.cos(r), ey = 70 - 62 * Math.sin(r);
    return `<button type="button" class="corner-btn" data-deg="${deg}" aria-label="কোণ ${name}">
      <svg viewBox="0 0 120 90"><line x1="30" y1="70" x2="112" y2="70" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><line x1="30" y1="70" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><text x="92" y="22" font-size="14" font-weight="700" ${FONT} fill="${INK}">${name}</text></svg>
      <p>কোণ ${bn(name === 'A' ? 'ক' : name === 'B' ? 'খ' : 'গ')}</p></button>`;
  }).join('');
  const msg = $('#square-msg');
  $$('.corner-btn', host).forEach((b) => {
    b.addEventListener('click', () => {
      if (b.classList.contains('right')) return;
      if (Number(b.dataset.deg) === 90) {
        b.classList.add('right'); setMsg(msg, OK('এই কোণ ৯০° — ট্রাই-স্কয়ারের ব্লেড ঠিক মেলে। সমকোণ!'), 'ok');
        stamp('square');
      } else {
        b.classList.add('wrong'); shake(b);
        setMsg(msg, NOPE('এখানে ফাঁক থাকে; সমকোণ নয়। আবার দেখো।'), 'no');
      }
    });
  });
});
part('#level-slider', () => {
  const sl = $('#level-slider'), host = $('#level-svg'), read = $('#level-read');
  const draw = () => {
    const v = Number(sl.value);
    host.innerHTML = `<svg viewBox="0 0 120 90" class="level-svg" role="img" aria-label="স্পিরিট লেভেলের বুদবুদ">
      <g transform="rotate(${v * 2} 60 45)">
        <rect x="6" y="32" width="108" height="26" rx="6" fill="${SUN}" ${S}/>
        <rect x="30" y="38" width="60" height="14" rx="7" fill="#fff" ${S}/>
        <circle class="bubble" cx="${(60 - v * 5).toFixed(1)}" cy="45" r="5" fill="${SKY}"/>
        <line x1="60" y1="32" x2="60" y2="58" stroke="${INK}" stroke-width="1.2"/>
      </g>
      <line x1="10" y1="80" x2="110" y2="80" stroke="${STEELD}" stroke-width="2" stroke-dasharray="4 3"/>
    </svg>`;
    if (v === 0) {
      setMsg(read, OK('বুদবুদ ঠিক মাঝখানে। তল সমান (অনুভূমিক)।'), 'ok');
      stamp('level');
    } else {
      setMsg(read, `বুদবুদ মাঝখানে নেই: তল ${v > 0 ? 'এক দিকে' : 'উল্টো দিকে'} কাত। ${bn(Math.abs(v))} নম্বরে সরালে বুদবুদ ঠিক মাঝখানে আসে।`, 'warn');
    }
  };
  sl.addEventListener('input', draw);
  draw();
});

/* ---------- 4. কাটো ও আঘাত করো ---------- */
part('#hammer-tasks', () => {
  task($('#hammer-tasks'), [
    { q: 'পেরেক বা তারকাটা কাঠ থেকে টেনে তুলতে কোন হাতুড়ি?', opts: ['ক্র-হ্যামার', 'চিপিং হ্যামার', 'বল পিন হ্যামার'], a: 0, ok: 'ক্র-হ্যামারের বাঁকা প্রান্ত পেরেক টেনে তোলে।' },
    { q: 'ইট কাটতে আর পুরোনো প্লাস্টার তুলতে কোন হাতুড়ি?', opts: ['বল পিন হ্যামার', 'চিপিং হ্যামার', 'ক্র-হ্যামার'], a: 1, ok: 'চিপিং হ্যামার ইটকে আকার দেয় আর প্লাস্টার তোলে।' },
  ], () => stamp('hammer'));
});
part('#saw-tasks', () => {
  task($('#saw-tasks'), [
    { q: 'লোহার পাইপ কাটতে কোন করাত?', opts: ['হাত করাত', "হ্যাক'স"], a: 1, ok: "হ্যাক'স ধাতব পদার্থ কাটে।" },
    { q: 'নির্দিষ্ট মাপে কাঠ কাটতে কোন করাত?', opts: ["হ্যাক'স", 'হাত করাত'], a: 1, ok: 'হাত করাত কাঠ কাটার কাজে ব্যবহার হয়।' },
  ], () => stamp('saw'));
});

/* ---------- 5. ধরো, আঁটো ও খোলো ---------- */
part('#grip-tasks', () => {
  task($('#grip-tasks'), [
    { q: 'কাঠের ভেতর থেকে তারকাটা টেনে তুলতে কোনটি?', opts: ['পিনচার বা কামড়ি', 'ওয়্যার স্ট্রিপার', 'স্প্যানার'], a: 0 },
    { q: 'বিভিন্ন সাইজের তারের ইন্সুলেশন বা আবরণ উঠাতে কোনটি?', opts: ['ভাইস', 'ওয়্যার স্ট্রিপার', 'ক্রাইবার'], a: 1 },
    { q: 'নাট-বোল্টের সাইজ বদলালেও খুলতে আর টাইট দিতে কোনটি?', opts: ['অ্যাডজাস্টেবল রেঞ্চ', 'ভাইস', 'ফাইল'], a: 0, ok: 'এর অপর নাম স্লাইড রেঞ্চ।' },
    { q: 'কাজের বস্তু শক্ত করে আটকে রাখতে কোনটি?', opts: ['ভাইস', 'ক্রাইবার', 'ফাইল'], a: 0 },
    { q: 'আঁকড়ে ধরা, বাঁকানো, কাটা, বহুমুখী কাজে কোনটি?', opts: ['পিনচার', 'কম্বিনেশন প্লায়ার্স', 'ফাইল'], a: 1 },
  ], () => stamp('grip'));
});

/* ---------- 6. ঘষো, ছিদ্র করো, খোদাই ---------- */
part('#file-tasks', () => {
  task($('#file-tasks'), [
    { q: 'ধাতু ঘষে ক্ষয় করে মসৃণ করতে কোনটি?', opts: ['ছেনি', 'ফাইল', 'সেন্টার পাঞ্চ'], a: 1 },
    { q: 'ধাতব পৃষ্ঠে ড্রিলের কেন্দ্র চিহ্নিত করতে কোনটি?', opts: ['সেন্টার পাঞ্চ', 'হ্যান্ড ওগার', 'ছেনি'], a: 0 },
    { q: 'কাঠে ছিদ্র করতে কোনটি?', opts: ['হ্যান্ড ওগার', 'পিনচার', 'ছেনি'], a: 0 },
    { q: 'কাঠ, ইটের দেয়াল বা পাথর খণ্ড বা খোদাই করতে কোনটি?', opts: ['ফাইল', 'ছেনি বা চিজেল', 'স্পিরিট লেভেল'], a: 1 },
    { q: 'ধাতব বস্তুর উপরিভাগে দাগ কাটতে কোনটি?', opts: ['ক্রাইবার', 'সেন্টার পাঞ্চ', 'মাটাম'], a: 0 },
  ], () => stamp('file'));
});

/* ---------- 7. নির্মাণের টুলস ও ব্রাশ ---------- */
part('#build-tasks', () => {
  task($('#build-tasks'), [
    { q: 'দেয়ালে চুনকাম বা রং করতে কোনটি?', opts: ['নাইলন ব্রাশ', 'পাটের ব্রাশ বা রোলার ব্রাশ', 'ম্যাশন কুর্নি'], a: 1 },
    { q: 'কাজ শেষে ওয়ার্কশপের টেবিল আর যন্ত্রপাতি পরিষ্কার করতে কোনটি?', opts: ['নাইলন ব্রাশ', 'বালতি', 'কোদাল'], a: 0 },
    { q: 'ইটে আকার দিতে আর পুরোনো প্লাস্টার তুলতে কোনটি?', opts: ['চিপিং হ্যামার', 'ম্যাশন কুর্নি', 'বেলচা'], a: 0 },
    { q: 'অল্প গভীরতায় মাটি কাটতে আর কংক্রিটের উপাদান মেশাতে কোনটি?', opts: ['বেলচা', 'কোদাল', 'ম্যাশনারী কড়াই'], a: 1 },
    { q: 'বালি, খোয়া ও মশলার মিশ্রণ আনা-নেওয়া ও পরিমাপে কোনটি?', opts: ['ম্যাশনারী কড়াই', 'বালতি', 'বেলচা'], a: 0 },
    { q: 'পানি আনা-নেওয়া ও ধরে রাখতে কোনটি?', opts: ['বালতি', 'কোদাল', 'ম্যাশন কুর্নি'], a: 0 },
  ], () => stamp('build'));
});

/* ---------- 8. চার শ্রেণি (অনুসন্ধানমূলক কাজ ১) ---------- */
part('#shreni-tasks', () => {
  const C = ['সাধারণ', 'পরিমাপক', 'কাটিং', 'ইন্সপেকশন'];
  task($('#shreni-tasks'), [
    { q: 'স্টিল রুল', opts: C, a: 1, ok: 'দৈর্ঘ্য মাপে, তাই পরিমাপক।' },
    { q: 'হাতুড়ি', opts: C, a: 0, ok: 'সচরাচর ব্যবহার, তাই সাধারণ।' },
    { q: "হ্যাক'স", opts: C, a: 2, ok: 'ধাতু কাটে, তাই কাটিং।' },
    { q: 'ট্রাই-স্কয়ার (মাটাম)', opts: C, a: 3, ok: 'জানা মাপের সাপেক্ষে সমকোণ যাচাই।' },
    { q: 'স্পিরিট লেভেল', opts: C, a: 3, ok: 'সমতল যাচাই, তাই ইন্সপেকশন।' },
    { q: 'ক্রু ড্রাইভার', opts: C, a: 0, ok: 'সাধারণ টুলস।' },
    { q: 'মেজারিং টেপ', opts: C, a: 1, ok: 'মাপে, তাই পরিমাপক।' },
    { q: 'হাত করাত', opts: C, a: 2, ok: 'কাঠ কাটে, তাই কাটিং।' },
  ], () => stamp('shreni'));
});

/* ---------- 9. ক্রু ড্রাইভার (অনুসন্ধানমূলক কাজ ২) ---------- */
part('#screw-svg', () => {
  $('#screw-svg').innerHTML = `<svg viewBox="0 0 240 110" role="img" aria-label="ফ্লাট হেড ও স্টার হেড স্ক্রুর মাথা">
    <g transform="translate(10 6)">${TOOLS['screw-flat']}</g>
    <g transform="translate(130 6)">${TOOLS['screw-star']}</g>
    ${T(60, 104, 'ফ্লাট হেড', 14)}${T(180, 104, 'স্টার হেড', 14)}</svg>`;
  task($('#screw-tasks'), [
    { q: 'মাথায় সরল একটি খাঁজ (স্লট) থাকলে কোন ড্রাইভার?', opts: ['স্টার ড্রাইভার', 'ফ্লাট ড্রাইভার'], a: 1, ok: 'ফ্লাট হেড স্ক্রুর জন্য ফ্লাট ড্রাইভার।' },
    { q: 'মাথায় ক্রস বা তারা-আকার খাঁজ থাকলে কোন ড্রাইভার?', opts: ['ফ্লাট ড্রাইভার', 'স্টার ড্রাইভার'], a: 1, ok: 'স্টার হেড স্ক্রুর জন্য স্টার ড্রাইভার।' },
  ], () => stamp('screw'));
});

/* ---------- 10. দোকান পরিদর্শন (অনুসন্ধানমূলক কাজ ৩) ---------- */
part('#shop-svg', () => {
  const host = $('#shop-svg'), list = $('#shop-list'), msg = $('#shop-msg');
  const ITEMS = [['hammer', 'হাতুড়ি'], ['saw', 'হাত করাত'], ['pliers', 'প্লায়ার্স'], ['screwdriver', 'স্ক্রু ড্রাইভার'], ['tape', 'মেজারিং টেপ'], ['rule', 'স্টিল রুল'], ['spanner', 'স্প্যানার'], ['file', 'ফাইল']];
  const tagged = new Set();
  const cells = ITEMS.map(([tool, name], i) => {
    const x = 16 + (i % 4) * 140, y = 110 + Math.floor(i / 4) * 130;
    return `<g class="shop-tool" data-i="${i}" tabindex="0" role="button" aria-pressed="false" aria-label="${name}">
      <rect class="hot-ring" x="${x}" y="${y}" width="128" height="112" rx="14" fill="#fff" stroke="${INK}" stroke-opacity=".25" stroke-width="2"/>
      <line x1="${x + 64}" y1="${y - 14}" x2="${x + 64}" y2="${y + 4}" stroke="${STEELD}" stroke-width="3"/>
      <g transform="translate(${x + 4} ${y + 14}) scale(.96)">${TOOLS[tool]}</g>
      ${T(x + 64, y + 104, name, 13)}
    </g>`;
  }).join('');
  host.innerHTML = `<rect x="0" y="0" width="600" height="92" fill="${TOM}"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => `<rect x="${i * 50}" y="66" width="25" height="26" fill="${i % 2 ? '#fff' : SUN}"/>`).join('')}
    ${T(300, 50, 'কাঠের আসবাব দোকান', 24, '#fff')}
    <rect x="0" y="92" width="600" height="260" fill="#fff8e6"/>${cells}`;
  const draw = () => {
    list.innerHTML = [...tagged].sort((a, b) => a - b).map((i) => `<li>${ITEMS[i][1]}</li>`).join('');
    const n = tagged.size;
    setMsg(msg, n >= 6 ? OK(`${bn(n)}টি টুলস চিহ্নিত — যথেষ্ট!`) : `এখন ${bn(n)}টি চিহ্নিত। কমপক্ষে ছয়টি চিহ্নিত করো।`, n >= 6 ? 'ok' : '');
    if (n >= 6) stamp('shop');
  };
  $$('.shop-tool', host).forEach((g) => {
    const i = Number(g.dataset.i);
    keyClick(g, () => {
      if (tagged.has(i)) { tagged.delete(i); g.classList.remove('tagged'); g.setAttribute('aria-pressed', 'false'); }
      else { tagged.add(i); g.classList.add('tagged'); g.setAttribute('aria-pressed', 'true'); }
      draw();
    });
  });
  draw();
});

/* ---------- 11. কাঠের সেলফ (জব ১) ---------- */
part('#ppe-row', () => {
  const PPE = [['apron', 'এ্যাপ্রোন'], ['gloves', 'হ্যান্ড গ্লোভস'], ['goggles', 'গগলস'], ['shoes', 'শক্ত তলাযুক্ত জুতা'], ['helmet', 'হেলমেট']];
  const host = $('#ppe-row'), msg = $('#ppe-msg');
  host.innerHTML = PPE.map(([t, n]) => `<button type="button" class="ppe-btn" aria-pressed="false"><svg viewBox="0 0 120 90" aria-hidden="true">${TOOLS[t]}</svg><span>${n}</span></button>`).join('');
  const btns = $$('.ppe-btn', host);
  btns.forEach((b) => b.addEventListener('click', () => {
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    const on = btns.filter((x) => x.getAttribute('aria-pressed') === 'true').length;
    if (on === PPE.length) { setMsg(msg, OK('সব সুরক্ষা সরঞ্জাম পরা হলো। এবার কাজ শুরু করো।'), 'ok'); stamp('ppe'); }
    else setMsg(msg, `${bn(on)}/${bn(PPE.length)} পরা হয়েছে। কাজ শুরুর আগে সবগুলো পরতে হবে।`, 'warn');
  }));
});
part('#step-pool', () => {
  const STEPS = [
    'ওয়ার্কশপের সেলফ থেকে প্রয়োজনীয় সংখ্যক কাঠের টুকরা নাও',
    'মোট কত টুকরা লাগল, তা খাতায় লিখে রাখো',
    'কাঠের টুকরাগুলো সমতল স্থানে রেখে মাপ অনুযায়ী দাগ কাটো',
    'কাঠ কাটার টুলস বেছে নিয়ে সাইজ অনুযায়ী টুকরা করো',
    'শিক্ষকের সহায়তায় কাঠটি ভাইসে আটকে নাও',
    'আঠা দিয়ে কাঠগুলো জোড়া দিয়ে ফ্রেম তৈরি করো',
    'তারকাটা দিয়ে লাগানোর আগে ট্রাই-স্কয়ারে কোণ ঠিক আছে কি না দেখো',
    'ভেতরের কাঠের মাপ অনুযায়ী তারকাটা দিয়ে লাগাও',
    'ব্যবহৃত টুলস পরিষ্কার করে যথাস্থানে রাখো',
  ];
  const ORDER = [4, 8, 1, 6, 0, 3, 7, 2, 5]; // the pool is shown shuffled; the book's order is 0…8
  const host = $('#step-pool'), done = $('#step-done'), msg = $('#step-msg');
  let next = 0;
  host.innerHTML = ORDER.map((i) => `<button type="button" class="step-btn" data-i="${i}">${STEPS[i]}</button>`).join('');
  const draw = () => { done.innerHTML = STEPS.slice(0, next).map((s) => `<li>${s}</li>`).join(''); };
  $$('.step-btn', host).forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.i);
    if (i === next) {
      next += 1; b.disabled = true; draw();
      setMsg(msg, `${bn(next)}/${bn(STEPS.length)} ধাপ ঠিক।`, 'ok');
      if (next === STEPS.length) { setMsg(msg, OK('সব ধাপ বইয়ের ক্রমে সাজানো হলো!'), 'ok'); stamp('steps'); }
    } else { shake(b); setMsg(msg, NOPE('এই ধাপ এখন নয়; বইয়ের ক্রম অনুযায়ী এগোও।'), 'no'); }
  }));
});

/* ---------- 12. সংরক্ষণ ও সতর্কতা ---------- */
part('#store-tasks', () => {
  task($('#store-tasks'), [
    { q: 'টুলস শুষ্ক ও ঠান্ডা স্থানে বাক্সে রাখা', opts: ['ঠিক', 'ভুল'], a: 0 },
    { q: 'টুলস ভেজা মেঝেতে খোলা অবস্থায় ফেলে রাখা', opts: ['ঠিক', 'ভুল'], a: 1, ok: 'ভেজা জায়গায় মরিচা ধরে, তাই ভুল।', no: 'ভেজা জায়গায় মরিচা ধরে।' },
    { q: 'সিলিকা জেলের প্যাকেট বাক্সে রাখা (জলীয় কণা শোষণের জন্য)', opts: ['ঠিক', 'ভুল'], a: 0 },
    { q: 'ধারালো টুলস এমনভাবে রাখা যাতে কেউ আহত না হয়', opts: ['ঠিক', 'ভুল'], a: 0 },
    { q: 'ত্রুটি দেখা দিলে না খুলে ফেলে রাখা', opts: ['ঠিক', 'ভুল'], a: 1, ok: 'ত্রুটি হলে মেরামত বা পরিবর্তন করতে হবে।', no: 'ত্রুটি হলে মেরামত বা পরিবর্তনের ব্যবস্থা নিতে হবে।' },
  ], () => stamp('store'));
});

/* ---------- 13. এক নজরে: টেপের মাপ চার্ট ---------- */
part('#tulona-chart', () => {
  whenVisible($('#tulona-chart'), async () => {
    try { await loadScript(CDN.chart); } catch { setMsg($('#chart-msg'), 'চার্ট লোড হয়নি — ইন্টারনেট সংযোগ দেখো।', 'no'); return; }
    const Chart = window.Chart;
    if (!Chart) return;
    Chart.defaults.font.family = 'Noto Serif Bengali, serif';
    Chart.defaults.font.size = 14;
    new Chart($('#tulona-chart'), {
      type: 'bar',
      data: {
        labels: ['স্টিল টেপ', 'ফাইবার-গ্লাস / নাইলন টেপ'],
        datasets: [{ label: 'দৈর্ঘ্যের সীমা (মিটার)', data: [[3, 10], [15, 30]], backgroundColor: [SUN, SKY], borderColor: INK, borderWidth: 2, borderRadius: 8 }],
      },
      options: {
        indexAxis: 'y',
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (c) => `${bn(c.raw[0])} থেকে ${bn(c.raw[1])} মিটার` } },
        },
        scales: {
          x: { min: 0, max: 30, ticks: { callback: (v) => bn(v) }, title: { display: true, text: 'দৈর্ঘ্য (মিটার)' } },
          y: { ticks: { font: { size: 15 } } },
        },
      },
    });
    setMsg($('#chart-msg'), OK('চার্ট দেখা হলো। স্টিল টেপ ছোট মাপে, ফাইবার বা নাইলন বড় মাপে।'), 'ok');
    stamp('chart');
  });
});

/* ---------- 14. অনুশীলনী: যাচাই (MCQ, ours) ---------- */
part('#mcq', () => {
  const Q = [
    { q: 'হ্যান্ড টুলসকে কেন হ্যান্ড টুলস বলা হয়?', options: ['হাতের সাহায্যে ব্যবহার করা হয় বলে', 'হাতে তৈরি হয় বলে', 'হাতের মতো দেখতে বলে', 'হাতে বিক্রি হয় বলে'], answer: 0, explain: 'বইয়ের সংজ্ঞা: হাতের সাহায্যে ব্যবহার করা হয় বলে এগুলোকে হ্যান্ড টুলস বলে।' },
    { q: 'স্টিল টেপ সাধারণত কত মিটার লম্বা হয়?', options: ['১–৩ মিটার', '৩–১০ মিটার', '১৫–৩০ মিটার', '৫০–১০০ মিটার'], answer: 1, explain: 'বই অনুযায়ী স্টিল টেপ সাধারণত ৩ থেকে ১০ মিটার।' },
    { q: 'সমকোণ যাচাই করতে কোনটি ব্যবহার হয়?', options: ['ট্রাই-স্কয়ার', "হ্যাক'স", 'ফাইল', 'কোদাল'], answer: 0, explain: 'ট্রাই-স্কয়ার বা মাটাম দিয়ে কাঠ, ইটের গাঁথুনি, কলাম ও বিমের সমকোণ যাচাই হয়।' },
    { q: 'লোহার পাইপ কাটতে কোন করাত?', options: ['হাত করাত', "হ্যাক'স", 'ক্রাইবার', 'মাটাম'], answer: 1, explain: "হ্যাক'স দিয়ে ধাতব পদার্থ যেমন লোহার পাইপ কাটা যায়।" },
    { q: 'পেরেক টেনে তুলতে কোন হাতুড়ি?', options: ['বল পিন হ্যামার', 'ক্র-হ্যামার', 'চিপিং হ্যামার', 'স্ট্রেইট পিন হ্যামার'], answer: 1, explain: 'ক্র-হ্যামারের বাঁকা আঙুলের মতো প্রান্ত পেরেক বা তারকাটা কাঠের ভেতর থেকে উঠাতে সাহায্য করে।' },
    { q: 'ফ্লাট-মাথার স্ক্রু খুলতে কোন ড্রাইভার?', options: ['স্টার ড্রাইভার', 'ফ্লাট ড্রাইভার', 'ক্রাইবার', 'ফাইল'], answer: 1, explain: 'ফ্লাট হেড স্ক্রুর জন্য ফ্লাট ড্রাইভার; স্টার হেডের জন্য স্টার ড্রাইভার।' },
    { q: 'ধাতু ঘষে মসৃণ করতে কোনটি?', options: ['ছেনি', 'ফাইল', 'সেন্টার পাঞ্চ', 'হ্যান্ড ওগার'], answer: 1, explain: 'সাধারণত ধাতু ঘষে ক্ষয় করে মসৃণ করার কাজে ফাইল ব্যবহার করা হয়।' },
    { q: 'বিভিন্ন সাইজের তারের আবরণ উঠাতে কোনটি?', options: ['ওয়্যার স্ট্রিপার', 'স্প্যানার', 'ভাইস', 'ক্রাইবার'], answer: 0, explain: 'ওয়্যার স্ট্রিপার দিয়ে তারের ইন্সুলেশন বা আবরণ উঠানো হয়।' },
    { q: 'ভাইসের প্রধান কাজ কী?', options: ['কাজের বস্তু শক্তভাবে আটকে রাখা', 'পানি আনা', 'পেরেক টানা', 'দেয়ালে রং করা'], answer: 0, explain: 'কাজের সুবিধার্থে বস্তু বা ওয়ার্কপিসকে শক্তভাবে আটকে রাখতে ভাইস ব্যবহার হয়।' },
    { q: 'স্পিরিট লেভেল কী যাচাই করে?', options: ['তল অনুভূমিক (সমান) কি না', 'কাঠ শুকনো কি না', 'কাপড়ের ওজন', 'ইটের রং'], answer: 0, explain: 'নির্মাণ অবকাঠামোর তল অনুভূমিকভাবে সমান্তরাল কি না, তা যাচাই করে।' },
  ];
  mcqQuiz($('#mcq'), Q, { onScore: (sc, a, n) => { const p = $('#score-pill'); if (p) p.textContent = `স্কোর: ${bn(sc)} / ${bn(n)}`; if (a === n && sc >= 7) stamp('quiz'); } });
});

armed = true;
