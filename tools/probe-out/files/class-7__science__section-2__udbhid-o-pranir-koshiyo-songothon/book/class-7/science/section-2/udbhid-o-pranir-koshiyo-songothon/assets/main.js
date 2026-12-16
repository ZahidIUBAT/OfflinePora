// Class 7 Science · Section 2 · উদ্ভিদ ও প্রাণীর কোষীয় সংগঠন — interactions
import { toBn, reducedMotion, progressBar, reveal, whenVisible, store, mcqQuiz, icon, ICON_SPRITE } from '../../../../../../shared/js/lesson-kit.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
// Lessons are split into separate pages: each block runs only when its part is on this page.
const part = (sel, fn) => { if ($(sel)) fn(); };
const RM = reducedMotion();
const KEY = 'c7-sci-s2';
const NS = 'http://www.w3.org/2000/svg';
const CDN = {
  chart: 'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js',
  gsap: 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js',
};
const loaded = {};
const loadScript = (src) => (loaded[src] ||= new Promise((res, rej) => {
  const s = document.createElement('script'); s.src = src; s.async = true; s.onload = res; s.onerror = rej; document.head.append(s);
}));
const lerpColor = (a, b, t) => {
  const pa = a.match(/\w\w/g).map((h) => parseInt(h, 16)), pb = b.match(/\w\w/g).map((h) => parseInt(h, 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('');
};

progressBar('#7b5cff');
reveal();

/* ================= Organelle info (book text + analogy) ================= */
export const INFO = {
  wall: { name: 'কোষপ্রাচীর', icon: 'wall', analogy: 'নগর প্রাচীর', text: 'উদ্ভিদকোষে কোষঝিল্লির বাইরে জড় পদার্থ দিয়ে তৈরি পুরু প্রাচীর। এটি <b>সেলুলোজ</b> দিয়ে গঠিত। কাজ: কোষের সজীব অংশকে রক্ষা করা ও কোষের সীমারেখা নির্দেশ করা।', where: 'শুধু উদ্ভিদকোষে' },
  membrane: { name: 'কোষঝিল্লি (প্লাজমামেমব্রেন)', icon: 'gate', analogy: 'নগরের প্রবেশদ্বার', text: 'পুরো প্রোটোপ্লাজমকে ঘিরে থাকা নরম পর্দা; দ্বিস্তরবিশিষ্ট ফসফোলিপিড দিয়ে গঠিত, বর্তমানে নাম <b>বায়োমেমব্রেন</b>। কোষের ভেতর-বাইরে পানি, খনিজ পদার্থ ও গ্যাসের চলাচল নিয়ন্ত্রণ করে। প্রাণিকোষের আবরণ এই প্লাজমা পর্দা।', where: 'উদ্ভিদ ও প্রাণী দুই কোষেই' },
  cytoplasm: { name: 'সাইটোপ্লাজম', icon: 'road', analogy: 'নগরের সব এলাকা', text: 'নিউক্লিয়াসের বাইরের জেলির মতো অংশ। এর ভেতরে থাকে সাইটোপ্লাজমীয় অঙ্গাণুগুলো।', where: 'উদ্ভিদ ও প্রাণী দুই কোষেই' },
  nucleus: { name: 'নিউক্লিয়াস', icon: 'city-hall', analogy: 'নিয়ন্ত্রণ কেন্দ্র', text: 'প্রোটোপ্লাজমে পর্দাঘেরা সবচেয়ে ঘন বস্তু। চার অংশ: নিউক্লিয়ার পর্দা, নিউক্লিওপ্লাজম, নিউক্লিওলাস ও ক্রোমাটিন তন্তু। নিউক্লিওপ্লাজম নিউক্লিয়াসের জৈবনিক কাজ নিয়ন্ত্রণ করে।', where: 'উদ্ভিদকোষে একপাশে, প্রাণিকোষে মাঝে' },
  plastid: { name: 'প্লাস্টিড (ক্লোরোপ্লাস্ট)', icon: 'sun', analogy: 'সৌর রান্নাঘর', text: 'উদ্ভিদকোষের অনন্য অঙ্গাণু; খাদ্য সংশ্লেষণ, বর্ণ গঠন ও খাদ্য সঞ্চয় করে। ক্লোরোপ্লাস্টে সবুজ <b>ক্লোরোফিল</b> থাকে — সালোকসংশ্লেষণে সাহায্য করে।', where: 'শুধু উদ্ভিদকোষে' },
  mito: { name: 'মাইটোকন্ড্রিয়া', icon: 'bolt', analogy: 'পাওয়ার হাউস (বইয়ের ভাষায়)', text: 'দ্বিস্তর পর্দায় ঘেরা দণ্ডাকার অঙ্গাণু, ভেতরের ভাঁজের নাম ক্রিস্টি। জীবের যাবতীয় বিপাকীয় কাজের <b>শক্তির উৎস</b>।', where: 'উদ্ভিদ ও প্রাণী দুই কোষেই' },
  golgi: { name: 'গলজি বডি', icon: 'parcel', analogy: 'ডাকঘর', text: 'নিউক্লিয়াসের কাছে থাকা পর্দাঘেরা নালিকাসমৃদ্ধ অঙ্গাণু। <b>উৎসেচক ও হরমোন ক্ষরণ</b> করে।', where: 'উদ্ভিদ ও প্রাণী দুই কোষেই' },
  er: { name: 'এন্ডোপ্লাজমিক রেটিকুলাম', icon: 'road', analogy: 'রাস্তার জাল', text: 'একক ঝিল্লিবেষ্টিত জালিকাকার অঙ্গাণু; মসৃণ ও অমসৃণ — দুই রকম।', where: 'উদ্ভিদ ও প্রাণী দুই কোষেই' },
  ribo: { name: 'রাইবোজোম', icon: 'factory', analogy: 'প্রোটিন কারখানা', text: 'মুক্ত অবস্থায় বা এন্ডোপ্লাজমিক রেটিকুলামের গায়ে দানার মতো থাকে। এখানে <b>প্রোটিন সংশ্লেষিত</b> হয়।', where: 'উদ্ভিদ ও প্রাণী দুই কোষেই' },
  lyso: { name: 'লাইসোজোম', icon: 'broom', analogy: 'পরিচ্ছন্নতা বিভাগ', text: 'দ্বিস্তরবিশিষ্ট লিপোপ্রোটিনের মেমব্রেনে আবৃত; <b>হাইড্রোলাইটিক এনজাইম</b> ধারণ করে।', where: 'বইয়ে প্রাণিকোষের অঙ্গাণু হিসেবে বর্ণিত' },
  centriole: { name: 'সেন্ট্রিওল', icon: 'cell-animal', analogy: '—', text: 'নিউক্লিয়াসের কাছে দুটি ফাঁপা নলাকার অঙ্গাণু; স্বচ্ছ পদার্থে আবৃত অবস্থায় নাম <b>সেন্ট্রোজোম</b>। প্রাণিকোষ বিভাজনের সময় <b>অ্যাস্টার</b> গঠন করে।', where: 'প্রাণিকোষে; উদ্ভিদে সাধারণত নেই (ছত্রাকে আছে)' },
  vacuole: { name: 'কোষগহ্বর', icon: 'tank', analogy: 'গুদাম ও পানির ট্যাংক', text: 'তরলপূর্ণ গহ্বর; ভেতরের দ্রবণ <b>কোষরস</b> — জৈব এসিড, লবণ, শর্করা, আমিষ। উদ্ভিদকোষে বড় ও বেশি, তাই নিউক্লিয়াস একপাশে সরে যায়।', where: 'উদ্ভিদকোষে বড়; প্রাণিকোষে নেই বা খুব ছোট' },
};

/* ================= Cell drawing (shared by hero + explorer) ================= */
const INK = '#1d2433';
const wrap = (x, y, rot, inner) => `<g transform="translate(${x} ${y}) rotate(${rot})">${inner}</g>`;
const chloro = (x, y, r = 0) => wrap(x, y, r, `<g class="wob" data-o="plastid"><ellipse rx="25" ry="13" fill="#5fcf5a" stroke="${INK}" stroke-width="2.5"/><path d="M-13 -4h6M-3 3h6M7 -4h6" stroke="#2f8a2c" stroke-width="3.5" stroke-linecap="round"/></g>`);
const mito = (x, y, r = 0) => wrap(x, y, r, `<g class="wob" data-o="mito"><rect x="-25" y="-11" width="50" height="22" rx="11" fill="#ff9b5e" stroke="${INK}" stroke-width="2.5"/><path d="M-17 0l4-6 4 12 4-12 4 12 4-12 4 12 4-12 4 6" stroke="#c2410c" stroke-width="2" fill="none" stroke-linejoin="round"/></g>`);
const golgi = (x, y, r = 0) => wrap(x, y, r, `<g class="wob" data-o="golgi" fill="none" stroke-linecap="round">${[0, 9, 18, 27].map((d) => `<path d="M-28 ${d} Q0 ${d - 14} 28 ${d}" stroke="${INK}" stroke-width="8"/><path d="M-28 ${d} Q0 ${d - 14} 28 ${d}" stroke="#ff7aa8" stroke-width="4"/>`).join('')}</g>`);
const lyso = (x, y) => `<g transform="translate(${x} ${y})"><g class="wob" data-o="lyso"><circle r="9" fill="#ffd23f" stroke="${INK}" stroke-width="2.5"/><circle cx="-3" cy="-2" r="1.6" fill="${INK}"/><circle cx="3" cy="2" r="1.6" fill="${INK}"/></g></g>`;
const nucleus = (x, y, r) => `<g data-o="nucleus"><circle cx="${x}" cy="${y}" r="${r}" fill="#d9cbff" stroke="${INK}" stroke-width="3" stroke-dasharray="22 5"/><path d="M${x - r * .6} ${y - r * .2} c${r * .3} -${r * .4} ${r * .5} ${r * .3} ${r * .8} -${r * .1} s${r * .4} ${r * .4} ${r * .7} 0 M${x - r * .5} ${y + r * .4} c${r * .3} -${r * .3} ${r * .5} ${r * .2} ${r * .9} 0" stroke="#7b5cff" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="${x + r * .15}" cy="${y - r * .05}" r="${r * .28}" fill="#5a3fbf" stroke="${INK}" stroke-width="2"/></g>`;
const er = (x, y, cols = 3, len = 4) => `<g data-o="er" fill="none" stroke-linecap="round">${Array.from({ length: cols }, (_, i) => { const d = `M${x + i * 16} ${y} ${Array.from({ length: len }, () => 'c-10 8 10 17 0 26').join(' ')}`; return `<path d="${d}" stroke="${INK}" stroke-width="7"/><path d="${d}" stroke="#7fd3f7" stroke-width="3.5"/>`; }).join('')}</g>`;
const ribos = (pts) => `<g data-o="ribo">${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#7b5cff" stroke="${INK}" stroke-width="1.2"/>`).join('')}</g>`;

export function cellSVG(type, { pins = false } = {}) {
  let body = '';
  const P = [];
  if (type === 'plant') {
    body += `<rect data-o="wall" x="14" y="14" width="492" height="352" rx="36" fill="#b7ec9a" stroke="${INK}" stroke-width="3.5"/>`;
    body += `<rect data-o="cytoplasm" x="32" y="32" width="456" height="316" rx="24" fill="#f1fbe9"/>`;
    body += `<rect data-o="vacuole" x="252" y="72" width="198" height="206" rx="54" fill="#cdeeff" stroke="#38bdf8" stroke-width="3"/>`;
    body += `<path d="M285 110 q20 -10 40 0 M300 240 q25 10 50 -5" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" pointer-events="none"/>`;
    body += nucleus(108, 196, 46);
    body += er(176, 134, 3, 5);
    body += golgi(92, 106, -8);
    body += chloro(140, 51) + chloro(310, 51, 4) + chloro(410, 51, -6) + chloro(469, 160, 90) + chloro(469, 250, 90) + chloro(300, 318, -6) + chloro(400, 320, 8) + chloro(72, 305, -20);
    body += mito(215, 52, 6) + mito(165, 306, 14) + mito(232, 322, -8);
    body += lyso(50, 258) + lyso(232, 270);
    body += ribos([[170, 140], [190, 168], [174, 194], [206, 150], [190, 222], [206, 248], [222, 200], [60, 140], [140, 270], [250, 300], [460, 300], [455, 205]]);
    body += `<rect data-o="membrane" x="32" y="32" width="456" height="316" rx="24" fill="none" stroke="#3fae8f" stroke-width="5" pointer-events="stroke"/>`;
    P.push(['wall', 'wall', 40, 28], ['nucleus', 'city-hall', 108, 150], ['vacuole', 'tank', 350, 175], ['plastid', 'sun', 469, 205], ['mito', 'bolt', 215, 30], ['golgi', 'parcel', 92, 80], ['ribo', 'factory', 222, 200]);
  } else {
    const blob = 'M58 190 C48 92 160 34 270 40 C392 46 482 112 472 202 C462 302 380 352 258 346 C138 340 68 292 58 190Z';
    body += `<path data-o="cytoplasm" d="${blob}" fill="#ffe8ee"/>`;
    body += `<g data-o="vacuole"><circle cx="112" cy="150" r="11" fill="#cdeeff" stroke="#38bdf8" stroke-width="2.5"/><circle cx="410" cy="250" r="9" fill="#cdeeff" stroke="#38bdf8" stroke-width="2.5"/></g>`;
    body += nucleus(258, 196, 56);
    body += er(334, 166, 3, 4);
    body += golgi(352, 104, 10);
    body += `<g transform="translate(176 112)"><g class="wob" data-o="centriole"><circle r="24" fill="#fff7c2" stroke="${INK}" stroke-width="2" stroke-dasharray="5 4"/><rect x="-14" y="-5" width="22" height="10" rx="3" fill="#3fae8f" stroke="${INK}" stroke-width="2"/><rect x="2" y="-12" width="10" height="22" rx="3" fill="#3fae8f" stroke="${INK}" stroke-width="2"/></g></g>`;
    body += mito(136, 214, 70) + mito(196, 296, -18) + mito(398, 292, 28) + mito(428, 172, 80);
    body += lyso(300, 84) + lyso(128, 276) + lyso(318, 312) + lyso(90, 220);
    body += ribos([[330, 172], [346, 200], [330, 226], [362, 186], [346, 254], [378, 232], [210, 130], [160, 170], [300, 278], [240, 300], [440, 220], [200, 70]]);
    body += `<path data-o="membrane" d="${blob}" fill="none" stroke="#ff5d8f" stroke-width="5" pointer-events="stroke"/>`;
    P.push(['membrane', 'gate', 70, 120], ['nucleus', 'city-hall', 258, 150], ['mito', 'bolt', 428, 140], ['golgi', 'parcel', 352, 78], ['centriole', 'cell-animal', 176, 80], ['ribo', 'factory', 378, 232], ['lyso', 'broom', 300, 60]);
  }
  const pinsSvg = pins ? P.map(([, ic, x, y], i) => `<g class="pin" style="animation-delay:${-i * .5}s"><circle cx="${x}" cy="${y}" r="17" fill="#fff" stroke="${INK}" stroke-width="2.5"/><use href="${ICON_SPRITE}#i-${ic}" x="${x - 12}" y="${y - 12}" width="24" height="24"/></g>`).join('') : '';
  return `<svg class="cellsvg" viewBox="0 0 520 380" role="img" aria-label="${type === 'plant' ? 'উদ্ভিদকোষের চিত্র' : 'প্রাণিকোষের চিত্র'}">${body}${pinsSvg}</svg>`;
}

/* ================= Passport stamps ================= */
(function stamps() {
  const got = new Set(store.get(`${KEY}-stamps`, []));
  const paint = () => $$('#stamp-list li').forEach((li) => li.classList.toggle('earned', got.has(li.dataset.stamp)));
  paint();
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    got.add(e.target.dataset.stampTrigger); store.set(`${KEY}-stamps`, [...got]); paint(); io.unobserve(e.target);
  }), { rootMargin: '-45% 0px -45% 0px', threshold: 0 }); // fires when the section crosses the middle band (works for very tall sections)
  $$('[data-stamp-trigger]').forEach((el) => io.observe(el));
})();

/* ================= Hero ================= */
part('#hero-cell', function hero() {
  const host = $('#hero-cell');
  const show = (t) => {
    host.innerHTML = cellSVG(t, { pins: true });
    $$('.hero .seg-btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.hero === t)));
  };
  $$('.hero .seg-btn').forEach((b) => b.addEventListener('click', () => show(b.dataset.hero)));
  show('plant');
});

/* ================= Story bricks ================= */
whenVisible($('.story'), () => {
  const g = $('.brick-wall');
  let html = '', i = 0;
  for (let row = 0; row < 7; row++) {
    const off = row % 2 ? -24 : 0;
    for (let c = 0; c < 5; c++) {
      const x = 10 + off + c * 48, y = 150 - row * 22;
      if (x < 0 || x > 170) continue;
      html += `<rect class="b" x="${x}" y="${y}" width="44" height="18" rx="3" fill="${row === 3 && c === 2 ? '#7b5cff' : '#d4643a'}" stroke="#1d2433" stroke-width="2.5" style="animation-delay:${(i++) * 60}ms"/>`;
    }
  }
  g.innerHTML = html + `<text x="110" y="14" text-anchor="middle" font-size="13" font-family="Noto Serif Bengali, serif" fill="#1d2433">একটি ইট = একটি কোষ</text>`;
}, '0px');

/* ================= Water chart ================= */
whenVisible($('#water-chart'), async () => {
  await loadScript(CDN.chart);
  const Chart = window.Chart;
  Chart.defaults.font = { family: "'Noto Serif Bengali', serif", size: 14 };
  const input = $('#water'), val = $('#water-val'), note = $('#water-note');
  const chart = new Chart($('#water-chart'), {
    type: 'doughnut',
    data: { labels: ['পানি', 'অন্যান্য জৈব ও অজৈব যৌগ'], datasets: [{ data: [67, 33], backgroundColor: ['#38bdf8', '#ffd23f'], borderColor: '#1d2433', borderWidth: 2.5 }] },
    options: { cutout: '58%', animation: RM ? false : { duration: 500 }, plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { label: (c) => ` ${c.label}: ${toBn(c.raw)}%` } } } },
  });
  const set = () => {
    const w = +input.value;
    val.textContent = toBn(w);
    chart.data.datasets[0].data = [w, 100 - w]; chart.update();
    note.textContent = `১০০ ভাগ প্রোটোপ্লাজমের ${toBn(w)} ভাগই পানি, বাকি ${toBn(100 - w)} ভাগ জৈব ও অজৈব যৌগ।`;
  };
  input.addEventListener('input', set); set();
});

/* ================= Cell explorer ================= */
part('#cell-map', function explorer() {
  const map = $('#cell-map'), info = $('#organelle-info'), chips = $('#o-chips');
  const ORDER = { plant: ['wall', 'membrane', 'cytoplasm', 'nucleus', 'plastid', 'mito', 'golgi', 'er', 'ribo', 'lyso', 'vacuole'], animal: ['membrane', 'cytoplasm', 'nucleus', 'mito', 'golgi', 'er', 'ribo', 'lyso', 'centriole', 'vacuole'] };
  let cur = 'plant';
  const select = (o) => {
    $$('[data-o]', map).forEach((el) => el.classList.toggle('hl', el.dataset.o === o));
    $$('button', chips).forEach((b) => b.classList.toggle('on', b.dataset.o === o));
    const d = INFO[o];
    info.innerHTML = `<h4>${icon(d.icon)} ${d.name}</h4><p>${d.text}</p><p class="where"><b>কোথায়:</b> ${d.where}</p>${d.analogy !== '—' ? `<span class="analogy">উপমা: ${d.analogy}</span>` : ''}`;
  };
  const show = (t) => {
    cur = t;
    map.innerHTML = cellSVG(t);
    chips.innerHTML = ORDER[t].map((o) => `<button type="button" data-o="${o}">${INFO[o].name}</button>`).join('');
    $$('[data-cell]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.cell === t)));
    info.innerHTML = `<h4>${icon(t === 'plant' ? 'cell-plant' : 'cell-animal')} ${t === 'plant' ? 'উদ্ভিদকোষ' : 'প্রাণিকোষ'}</h4><p>${t === 'plant' ? 'বাইরে সবুজ পুরু কোষপ্রাচীর, ভেতরে বড় কোষগহ্বর, নিউক্লিয়াস একপাশে, আর সবুজ ক্লোরোপ্লাস্ট।' : 'কোষপ্রাচীর নেই — আবরণ শুধু প্লাজমা পর্দা। নিউক্লিয়াস মাঝে, পাশে সেন্ট্রিওল, কোষগহ্বর খুব ছোট।'}</p><p class="where">ছবির যেকোনো অংশে বা নিচের নামে চাপ দাও।</p>`;
  };
  map.addEventListener('click', (e) => { const el = e.target.closest('[data-o]'); if (el) select(el.dataset.o); });
  chips.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) select(b.dataset.o); });
  $$('[data-cell]').forEach((b) => b.addEventListener('click', () => show(b.dataset.cell)));
  show('plant');
});

/* ================= 3D cell (lazy) ================= */
whenVisible($('#cell3d'), async () => {
  try {
    const { initCell3D } = await import('./cell3d.js');
    const api = initCell3D($('#cell3d'), (key) => {
      const d = INFO[key];
      $('#cell3d-info').innerHTML = d ? `${icon(d.icon)} <b>${d.name}:</b> ${d.text}` : 'টেনে ঘোরাও, স্ক্রল বা পিঞ্চ করে কাছে যাও। যেকোনো অঙ্গাণুতে চাপ দিলে নাম দেখাবে।';
    }, RM);
    $$('[data-c3]').forEach((b) => b.addEventListener('click', () => {
      $$('[data-c3]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      api.show(b.dataset.c3);
    }));
  } catch (err) {
    console.warn('3D failed', err);
    $('#cell3d').innerHTML = '<div class="loading">৩ডি মডেল লোড করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করো।</div>';
  }
});

/* ================= Tomato ripening ================= */
part('#tomato-body', function tomato() {
  const body = $('#tomato-body'), g = $('#tomato-plastids'), label = $('#tomato-label'), input = $('#ripen');
  const pos = [[30, 32, 20], [72, 28, -15], [92, 62, 70], [40, 66, -30], [64, 90, 10], [28, 96, 40], [88, 96, -20], [60, 56, 0]];
  g.innerHTML = pos.map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse class="tp" rx="13" ry="7" stroke="#1d2433" stroke-width="2"/></g>`).join('');
  const set = () => {
    const t = +input.value / 100;
    const c = t < .5 ? lerpColor('5fbf4a', 'ffa53d', t * 2) : lerpColor('ffa53d', 'e8392f', (t - .5) * 2);
    body.setAttribute('fill', c);
    $$('.tp', g).forEach((e) => e.setAttribute('fill', c));
    label.textContent = t < .35 ? 'কাঁচা টমেটো — ক্লোরোপ্লাস্টে সবুজ ক্লোরোফিল' : t < .75 ? 'পাকছে — ক্লোরোপ্লাস্ট রূপান্তরিত হচ্ছে ক্রোমোপ্লাস্টে' : 'পাকা টমেটো — ক্রোমোপ্লাস্টের লাইকোপেন রঞ্জকে লাল';
  };
  input.addEventListener('input', set); set();
});

/* ================= Grass under brick ================= */
part('#grass-blades', function grass() {
  const blades = $('#grass-blades'), brick = $('#brick'), btn = $('#brick-btn'), status = $('#grass-status');
  let html = '';
  for (let i = 0; i < 34; i++) {
    const x = 4 + i * 6.3, h = 22 + ((i * 37) % 18), lean = ((i * 13) % 9) - 4;
    const under = x > 58 && x < 162;
    html += `<path class="grass-blade${under ? ' under' : ''}" d="M${x - 3} 110 Q${x + lean} ${110 - h * .6} ${x + lean * 1.6} ${110 - h} Q${x + lean * .4} ${110 - h * .5} ${x + 3} 110Z" fill="#5fcf5a" stroke="#1d2433" stroke-width="1.5"/>`;
  }
  blades.innerHTML = html;
  brick.classList.add('off');
  let state = 'green', timer;
  const under = () => $$('.under', blades);
  btn.addEventListener('click', () => {
    clearTimeout(timer);
    if (state === 'green' || state === 'regreen') {
      state = 'covered';
      brick.classList.remove('off');
      under().forEach((b) => b.setAttribute('fill', '#f1ecd2'));
      btn.textContent = 'ইট সরাও'; btn.setAttribute('aria-pressed', 'true');
      status.textContent = 'ইট দিয়ে ঢাকা — কয়েক দিন আলো পাচ্ছে না…';
    } else {
      state = 'pale';
      brick.classList.add('off');
      btn.textContent = 'ইট রাখো'; btn.setAttribute('aria-pressed', 'false');
      status.textContent = 'ঘাস সাদা! ক্লোরোপ্লাস্ট → লিউকোপ্লাস্ট';
      timer = setTimeout(() => {
        state = 'regreen';
        under().forEach((b) => b.setAttribute('fill', '#5fcf5a'));
        status.textContent = 'সূর্যের আলোয় আবার সবুজ: লিউকোপ্লাস্ট → ক্লোরোপ্লাস্ট';
      }, RM ? 600 : 2600);
    }
  });
});

/* ================= Nucleus parts ================= */
part('#nucleus-svg', function nucleusParts() {
  const TXT = {
    membrane: '<b>i. নিউক্লিয়ার পর্দা:</b> সজীব ও দ্বিস্তরবিশিষ্ট পর্দা, যা নিউক্লিয়াসকে ঘিরে রাখে। এতে অসংখ্য ছিদ্র থাকে — নাম <b>নিউক্লিয়ার রন্ধ্র</b>। সাইটোপ্লাজমের সঙ্গে নিউক্লিয়াসের যোগাযোগ রক্ষা করে এবং নিউক্লিয়াসকে রক্ষণাবেক্ষণ করে।',
    plasm: '<b>ii. নিউক্লিওপ্লাজম:</b> নিউক্লিয়ার পর্দায় ঘেরা স্বচ্ছ, দানাদার ও জেলির মতো অর্ধতরল পদার্থ। এটি নিউক্লিওলাস ও ক্রোমোজোমের ধারক হিসেবে কাজ করে এবং নিউক্লিয়াসের জৈবনিক কাজ নিয়ন্ত্রণ করে।',
    nucleolus: '<b>iii. নিউক্লিওলাস:</b> নিউক্লিয়াসের ভেতরের ক্ষুদ্র, গোলাকার, উজ্জ্বল ও অপেক্ষাকৃত ঘন বস্তু। সাধারণত প্রতি নিউক্লিয়াসে একটি নিউক্লিওলাস থাকে।',
    chromatin: '<b>iv. নিউক্লিওজালিকা বা ক্রোমাটিন তন্তু:</b> নিউক্লিওপ্লাজমে ভাসমান প্যাঁচানো সুতার মতো খাটো ও মোটা গঠন। কোষ বিভাজনের সময় এগুলো খাটো ও মোটা হয়ে <b>ক্রোমোজোম</b> হিসেবে দেখা যায়।',
  };
  const svg = $('#nucleus-svg'), out = $('#n-info');
  const pick = (n) => {
    svg.classList.add('focus');
    $$('.np', svg).forEach((e) => e.classList.toggle('on', e.dataset.n === n));
    $$('#n-parts button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.n === n)));
    out.innerHTML = TXT[n];
  };
  $('#n-parts').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pick(b.dataset.n); });
  svg.addEventListener('click', (e) => { const el = e.target.closest('[data-n]'); if (el) pick(el.dataset.n); });
});

/* ================= Plant vs animal sorter ================= */
part('#sort-card', function sorter() {
  const ITEMS = [
    ['কোষপ্রাচীর থাকে (সেলুলোজের তৈরি)', 'plant', 'উদ্ভিদকোষে সেলুলোজের কোষপ্রাচীর থাকে; প্রাণিকোষে থাকে না।'],
    ['প্লাস্টিড থাকে', 'plant', 'প্লাস্টিড উদ্ভিদকোষের অনন্য বৈশিষ্ট্য; সাধারণত প্রাণিকোষে নেই।'],
    ['সেন্ট্রিওল থাকে', 'animal', 'সেন্ট্রিওল প্রাণিকোষে থাকে; উদ্ভিদকোষে সাধারণত থাকে না।'],
    ['কোষগহ্বর বড় ও সংখ্যায় বেশি', 'plant', 'উদ্ভিদকোষে কোষগহ্বর বেশি থাকে এবং আকারে বড় হয়।'],
    ['নিউক্লিয়াস একপাশে থাকে', 'plant', 'বড় কোষগহ্বরের কারণে উদ্ভিদকোষে নিউক্লিয়াস একপাশে সরে যায়।'],
    ['নিউক্লিয়াস মাঝে থাকে', 'animal', 'প্রাণিকোষে নিউক্লিয়াস মাঝে থাকে।'],
    ['কোষগহ্বর থাকে না, থাকলেও খুব ছোট', 'animal', 'প্রাণিকোষে সাধারণত কোষগহ্বর থাকে না।'],
    ['আবরণ শুধু প্লাজমা পর্দা', 'animal', 'প্রাণিকোষের আবরণটি প্লাজমা পর্দা দিয়ে গঠিত।'],
    ['ক্লোরোফিলযুক্ত ক্লোরোপ্লাস্ট থাকে', 'plant', 'ক্লোরোপ্লাস্ট এক ধরনের প্লাস্টিড — উদ্ভিদকোষে থাকে।'],
    ['মাইটোকন্ড্রিয়া থাকে', 'both', 'সজীব উদ্ভিদ ও প্রাণিকোষ দুটোতেই মাইটোকন্ড্রিয়া থাকে।'],
    ['কোষঝিল্লি থাকে', 'both', 'সব কোষের প্রোটোপ্লাজমেই কোষঝিল্লি আছে।'],
    ['রাইবোজোম ও গলজি বডি থাকে', 'both', 'এগুলো দুই ধরনের কোষেই পাওয়া যায়।'],
  ].sort(() => Math.random() - 0.5);
  const card = $('#sort-card'), fb = $('#sort-fb'), poster = $('#poster');
  const NAME = { plant: 'উদ্ভিদকোষ', animal: 'প্রাণিকোষ', both: 'দুটোতেই' };
  let i = 0, score = 0;
  const show = () => {
    if (i >= ITEMS.length) {
      card.innerHTML = `${icon('trophy', 'ic ic-lg')} শেষ! ${toBn(ITEMS.length)}টির মধ্যে ${toBn(score)}টি সঠিক। নিচে তোমার পোস্টার তৈরি!`;
      $$('.sort-btns button').forEach((b) => (b.disabled = true));
      return;
    }
    card.textContent = ITEMS[i][0];
    card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
  };
  $$('.sort-btns button').forEach((b) => b.addEventListener('click', () => {
    if (i >= ITEMS.length) return;
    const [txt, ans, why] = ITEMS[i];
    const ok = b.dataset.ans === ans;
    if (ok) score++;
    fb.innerHTML = `${icon(ok ? 'check' : 'cross')} ${ok ? 'ঠিক!' : `উঁহু, সঠিক উত্তর: <b>${NAME[ans]}</b>।`} ${why}`;
    poster.hidden = false;
    $(`#pl-${ans}`).insertAdjacentHTML('beforeend', `<li>${txt}</li>`);
    i++; show();
  }));
  show();
});

/* ================= Root tip meristem animation ================= */
part('#root-cells', function root() {
  const g = $('#root-cells'), btn = $('#root-toggle'), lenEl = $('#root-len'), svg = $('#root-svg');
  const BOTTOM = 318, COLS = 4, X0 = 70, W = 30;
  let rows = [], last = 0, running = !RM, visible = false, born = 0, raf;
  const now = () => performance.now() / 1000;
  const seed = () => { const t = now(); rows = []; for (let k = 0; k < 18; k++) rows.push({ t0: t - k * 1.3 }); born = 0; };
  seed();
  const draw = () => {
    const t = now();
    let y = BOTTOM, html = '';
    for (const r of rows) {
      const age = t - r.t0;
      const h = 12 + Math.min(30, Math.max(0, age - 6) * 6);
      y -= h;
      const perm = age > 10;
      for (let c = 0; c < COLS; c++) {
        const x = X0 + c * W;
        html += `<rect x="${x}" y="${y.toFixed(1)}" width="${W}" height="${h.toFixed(1)}" fill="${perm ? '#e6fadd' : age > 6 ? '#fff0d4' : '#ffd9b0'}" stroke="#1d2433" stroke-width="${perm ? 2.4 : 1.4}"/>`;
        if (perm) html += `<rect x="${x + 6}" y="${(y + 4).toFixed(1)}" width="${W - 12}" height="${Math.max(2, h - 8).toFixed(1)}" rx="6" fill="#cdeeff"/><circle cx="${x + 5}" cy="${(y + h - 5).toFixed(1)}" r="2.6" fill="#7b5cff"/>`;
        else html += `<circle cx="${x + W / 2}" cy="${(y + h / 2).toFixed(1)}" r="${Math.min(5, h / 3).toFixed(1)}" fill="#7b5cff"/>`;
      }
      if (y < -60) break;
    }
    // root cap
    html += `<path d="M70 ${BOTTOM} H190 C190 336 150 352 130 356 C110 352 70 336 70 ${BOTTOM}Z" fill="#f5d7a8" stroke="#1d2433" stroke-width="1.5"/>`;
    g.innerHTML = html;
  };
  const tick = () => {
    const t = now();
    if (running && t - last > 1.3) { rows.unshift({ t0: t }); last = t; born++; rows = rows.slice(0, 26); lenEl.textContent = `নতুন কোষের সারি তৈরি হয়েছে: ${toBn(born)}টি — মূল লম্বা হচ্ছে!`; }
    if (running) draw();
    if (visible && running) raf = requestAnimationFrame(tick);
  };
  draw();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(raf); if (visible && running) raf = requestAnimationFrame(tick); }).observe(svg);
  btn.textContent = running ? 'থামাও' : 'চালাও';
  btn.setAttribute('aria-pressed', String(running));
  btn.addEventListener('click', () => {
    running = !running;
    if (running) { const shift = now() - (rows._paused || now()); rows.forEach((r) => (r.t0 += shift)); last += shift; raf = requestAnimationFrame(tick); } else rows._paused = now();
    btn.textContent = running ? 'থামাও' : 'চালাও';
    btn.setAttribute('aria-pressed', String(running));
  });
});

/* ================= Animal tissue tabs ================= */
(function tabs() {
  const btns = $$('.four-btn');
  const pick = (t) => {
    btns.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.t === t)));
    $$('.t-panel').forEach((p) => (p.hidden = p.id !== `tp-${t}`));
  };
  btns.forEach((b, i) => {
    b.addEventListener('click', () => pick(b.dataset.t));
    b.addEventListener('keydown', (e) => {
      if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
      const n = btns[(i + (e.key === 'ArrowRight' ? 1 : btns.length - 1)) % btns.length]; n.focus(); pick(n.dataset.t);
    });
  });
})();

/* ================= Elbow ================= */
part('#elbow', function elbow() {
  const input = $('#elbow'), fore = $('#forearm'), bic = $('#biceps'), lab = $('#biceps-label'), note = $('#elbow-note');
  const set = () => {
    const v = +input.value / 100;
    fore.setAttribute('transform', `rotate(${(-v * 115).toFixed(1)} 190 167)`);
    bic.setAttribute('rx', (48 - v * 16).toFixed(1));
    bic.setAttribute('ry', (14 + v * 14).toFixed(1));
    bic.setAttribute('cy', (148 - v * 8).toFixed(1));
    const contracted = v > 0.3;
    lab.textContent = contracted ? 'সংকুচিত!' : 'প্রসারিত';
    lab.setAttribute('y', (118 - v * 16).toFixed(1));
    note.innerHTML = contracted
      ? `${icon('check')} কনুই বাঁকানোর সময় <b>ঊর্ধ্ব বাহুর সামনের পেশি সংকুচিত</b> হয়ে নিম্ন বাহুকে টেনে বাঁকায়। এটি ঐচ্ছিক পেশি — আমরা ইচ্ছামতো চালাতে পারি।`
      : 'হাত সোজা — সামনের পেশি এখন প্রসারিত। স্লাইডার সরিয়ে কনুই বাঁকাও!';
  };
  input.addEventListener('input', set); set();
});

/* ================= Video scene (lazy GSAP) ================= */
whenVisible($('#player'), async () => {
  try {
    await loadScript(CDN.gsap);
    const { initScene } = await import('./scene.js');
    initScene({ gsap: window.gsap, reduced: RM });
  } catch (err) {
    console.warn('scene failed', err);
    $('#caption').textContent = 'দৃশ্যটি লোড করা যায়নি। ইন্টারনেট সংযোগ দেখে পেজটি আবার খোলো।';
  }
}, '400px');

/* ================= Voluntary muscle checklist ================= */
part('#organs', function organs() {
  const LIST = [
    ['হাত', true, 'হাতের পেশি আমরা ইচ্ছামতো চালাই — ঐচ্ছিক পেশি।'],
    ['পা', true, 'পায়ের পেশি ইচ্ছামতো চলে — ঐচ্ছিক পেশি।'],
    ['আঙুল', true, 'আঙুল নাড়াই আমাদের ইচ্ছায় — ঐচ্ছিক পেশি।'],
    ['চোয়াল (খাবার চিবানো)', true, 'দাঁত দিয়ে চিবানোর সময় চোয়ালের পেশি ইচ্ছামতো চলে।'],
    ['ঘাড়', true, 'মাথা ঘোরাতে ঘাড়ের পেশি ইচ্ছামতো চালাই।'],
    ['পাকস্থলী', false, 'পাকস্থলীর পেশি নিজের ইচ্ছামতো চলে — অনৈচ্ছিক পেশি।'],
    ['অন্ত্র', false, 'অন্ত্রের পেশি খাদ্য পরিবহন করে, আমাদের নিয়ন্ত্রণ নেই — অনৈচ্ছিক।'],
    ['হৃৎপিণ্ড', false, 'হৃৎপিণ্ড হৃদপেশি দিয়ে গঠিত — নিজ ছন্দে চলে, কাজে অনৈচ্ছিক।'],
  ];
  const box = $('#organs'), fb = $('#organ-fb'), my = $('#my-list');
  const saved = new Set(store.get(`${KEY}-organs`, []));
  const paintList = () => {
    const yes = LIST.filter(([n, v]) => v && saved.has(n)).map(([n]) => n);
    my.textContent = yes.length ? yes.join(', ') : 'এখনো কিছু নেই';
    my.classList.toggle('muted', !yes.length);
  };
  LIST.forEach(([n, v, why]) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = n;
    if (saved.has(n)) b.classList.add(v ? 'yes' : 'no');
    b.addEventListener('click', () => {
      b.classList.add(v ? 'yes' : 'no'); saved.add(n); store.set(`${KEY}-organs`, [...saved]);
      fb.innerHTML = `${icon(v ? 'check' : 'cross')} <b>${n}:</b> ${why}`;
      paintList();
    });
    box.append(b);
  });
  paintList();
});

/* ================= Quiz ================= */
part('#score-pill', function quiz() {
  const QS = [
    { q: 'ভাজক কোষে কোনটি অনুপস্থিত থাকে?', options: ['কোষপ্রাচীর', 'নিউক্লিয়াস', 'কোষগহ্বর', 'সেলুলোজ'], answer: 2, explain: 'ভাজক টিস্যুর কোষে নিউক্লিয়াস, কোষপ্রাচীর ও সাইটোপ্লাজম থাকে, কিন্তু কোষগহ্বর থাকে না (চিত্র ২.৬)।' },
    { q: 'কোষগহ্বরে বিদ্যমান থাকে —<ol class="mcq-stem-list" type="i"><li>জৈব এসিড ও লবণ</li><li>আমিষ ও শর্করা</li><li>অজৈব এসিড ও জৈব এসিড</li></ol>নিচের কোনটি সঠিক?', options: ['i ও ii', 'i ও iii', 'ii ও iii', 'i, ii ও iii'], answer: 0, explain: 'কোষরসে নানা জৈব এসিড, লবণ, শর্করা, আমিষ দ্রবীভূত থাকে।' },
    { q: 'A হলো একটি হাড় এবং B হলো একটি রক্তকণিকা। A ও B-এর বৈশিষ্ট্য হলো —<ol class="mcq-stem-list" type="i"><li>এরা যোজক টিস্যু</li><li>এরা অক্সিজেন পরিবহন করে</li><li>এদের প্রধান উপাদান ক্যালসিয়াম</li></ol>নিচের কোনটি সঠিক?', options: ['i', 'iii', 'i ও ii', 'i, ii ও iii'], answer: 0, explain: 'হাড় ও রক্ত দুটোই যোজক টিস্যু। অক্সিজেন পরিবহন করে শুধু রক্ত, আর ক্যালসিয়াম হাড়ের প্রধান উপাদান।' },
    { q: 'কোষের ‘পাওয়ার হাউস’ বলা হয় কোনটিকে?', options: ['রাইবোজোম', 'মাইটোকন্ড্রিয়া', 'গলজি বডি', 'নিউক্লিয়াস'], answer: 1, explain: 'জীবের যাবতীয় বিপাকীয় কাজের শক্তির উৎস মাইটোকন্ড্রিয়া।' },
    { q: 'কোষের কোন অঙ্গাণুতে প্রোটিন সংশ্লেষিত হয়?', options: ['লাইসোজোম', 'সেন্ট্রিওল', 'রাইবোজোম', 'কোষগহ্বর'], answer: 2, explain: 'রাইবোজোমে প্রোটিন সংশ্লেষিত হয়।' },
    { q: 'উদ্ভিদের কোষপ্রাচীর কী দিয়ে গঠিত?', options: ['সেলুলোজ', 'ফসফোলিপিড', 'ক্যালসিয়াম', 'লিপোপ্রোটিন'], answer: 0, explain: 'কোষপ্রাচীর সেলুলোজ দিয়ে গঠিত। ফসফোলিপিড দিয়ে তৈরি কোষঝিল্লি।' },
    { q: 'টমেটোর লাল টকটকে রং কোন রঞ্জক পদার্থের জন্য?', options: ['ক্লোরোফিল', 'লাইকোপেন', 'ক্যালসিয়াম', 'সেলুলোজ'], answer: 1, explain: 'ক্রোমোপ্লাস্টের লাইকোপেন রঞ্জকের জন্য টমেটো লাল।' },
    { q: 'প্রাণিকোষ বিভাজনের সময় অ্যাস্টার গঠন করে কোনটি?', options: ['গলজি বডি', 'প্লাস্টিড', 'সেন্ট্রিওল', 'মাইটোকন্ড্রিয়া'], answer: 2, explain: 'অ্যাস্টার গঠন করা সেন্ট্রিওলের প্রধান কাজ।' },
    { q: 'প্রোটোপ্লাজমে পানির পরিমাণ সাধারণত শতকরা কত ভাগ?', options: ['১০–২০', '৩০–৫০', '৬৭–৯০', '৯৫–১০০'], answer: 2, explain: 'প্রোটোপ্লাজমে পানির পরিমাণ সাধারণত শতকরা ৬৭ থেকে ৯০ ভাগ।' },
    { q: 'নিচের কোনটি নিউরনের অংশ নয়?', options: ['কোষদেহ', 'ডেনড্রন', 'অ্যাক্সন', 'ক্রিস্টি'], answer: 3, explain: 'ক্রিস্টি হলো মাইটোকন্ড্রিয়ার অন্তঃপর্দার ভাঁজ। নিউরনের অংশ: কোষদেহ, ডেনড্রন, অ্যাক্সন।' },
    { q: 'রক্ত কোন ধরনের টিস্যু?', options: ['আবরণী টিস্যু', 'তরল যোজক টিস্যু', 'স্নায়ু টিস্যু', 'পেশি টিস্যু'], answer: 1, explain: 'রক্ত তরল যোজক টিস্যু।' },
  ];
  const pill = $('#score-pill');
  pill.textContent = `স্কোর: ০ / ${toBn(QS.length)}`;
  mcqQuiz($('#mcq'), QS, {
    onScore: (s, a, n) => {
      pill.innerHTML = `স্কোর: ${toBn(s)} / ${toBn(n)}`;
      if (a === n) pill.innerHTML += s >= 9 ? ' ' + icon('trophy') : ' — আবার পড়ে দেখো!';
    },
  });
});
