// Class 6 Math · Section 1 · স্বাভাবিক সংখ্যা ও ভগ্নাংশ — interactions
import { toBn, reducedMotion, progressBar, reveal, whenVisible, mcqQuiz, icon, ICON_SPRITE } from '../../../../../../shared/js/lesson-kit.js';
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
const sleep = (ms) => new Promise((r) => setTimeout(r, RM ? 0 : ms));
const INK = '#1f2a44', INK2 = '#5b6478', RED = '#c4402f', GOLD = '#e8a317', GOLDS = '#fbe7b5', LEAF = '#2f8f5b', LEAFS = '#d5ecdc', PLUM = '#7a3e8e', SKY = '#3a6fb0', SKYS = '#dbe7f6', SHEET = '#fffcf2', RULE = '#d4e0ee', MARGIN = '#e07a6f';
const bn = toBn;
const T = (x, y, txt, size = 14, fill = INK, anchor = 'middle', weight = 700) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}" font-family="Noto Serif Bengali, serif">${txt}</text>`;
const BN = '০১২৩৪৫৬৭৮৯';
const latin = (s) => String(s).replace(/[০-৯]/g, (d) => BN.indexOf(d));
const digitsOnly = (s) => latin(s).replace(/\D/g, '');
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const lcm = (a, b) => (a / gcd(a, b)) * b;
const gcdA = (arr) => arr.reduce(gcd);
const lcmA = (arr) => arr.reduce(lcm);
const factorize = (n) => { const f = []; for (let p = 2; p * p <= n; p++) while (n % p === 0) { f.push(p); n /= p; } if (n > 1) f.push(n); return f; };
const divisors = (n) => { const d = []; for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i); return d; };
const isPrime = (n) => n > 1 && factorize(n).length === 1;
const fr = (n, d) => `<span class="fr"><i>${bn(n)}</i><i>${bn(d)}</i></span>`;
const red = (n, d) => { const g = gcd(n, d) || 1; return [n / g, d / g]; };
const mixed = (n, d) => { [n, d] = red(n, d); const neg = n < 0; n = Math.abs(n); const sign = neg ? '− ' : ''; if (d === 1) return sign + bn(n); const w = Math.floor(n / d), r = n % d; return sign + (w ? `${bn(w)}${r ? fr(r, d) : ''}` : fr(r, d)); };
const prod = (arr) => arr.map(bn).join(' × ');
const setupChips = (host, items, label, onSel, start = 0) => {
  host.innerHTML = items.map((it, i) => `<button type="button" aria-pressed="${i === start}" data-i="${i}">${label(it)}</button>`).join('');
  $$('button', host).forEach((b) => b.addEventListener('click', () => { $$('button', host).forEach((x) => x.setAttribute('aria-pressed', x === b)); onSel(items[+b.dataset.i], +b.dataset.i); }));
};
const setupSeg = (host, items, onSel, start = 0) => {
  host.innerHTML = items.map((t, i) => `<button type="button" role="tab" aria-selected="${i === start}" data-i="${i}">${t}</button>`).join('');
  $$('button', host).forEach((b) => b.addEventListener('click', () => { $$('button', host).forEach((x) => x.setAttribute('aria-selected', x === b)); onSel(+b.dataset.i); }));
};
const clearPressed = (host) => $$('button', host).forEach((x) => x.setAttribute('aria-pressed', 'false'));

progressBar(RED);
reveal();

/* ---------- stamps (badge counter) ---------- */
const stamped = new Set();
let armed = false; // initial renders on page load don't count
// lesson completion (lesson-kit): report awarded points
const stamp = (key, ...rest) => { const r = stampBase(key, ...rest); if (armed) kit.point?.(key); return r; };
const stampBase = (key) => { if (!armed || stamped.has(key)) return; stamped.add(key); const el = $('#stamps'); el.textContent = `খাতায় ${bn(stamped.size)}টি সিল`; const bar = el.parentElement; bar.classList.remove('pop'); void bar.offsetWidth; bar.classList.add('pop'); };

/* ---------- number words (Bangla) ---------- */
const ONES = ['', 'এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়', 'দশ', 'এগারো', 'বারো', 'তেরো', 'চৌদ্দ', 'পনেরো', 'ষোলো', 'সতেরো', 'আঠারো', 'উনিশ', 'বিশ', 'একুশ', 'বাইশ', 'তেইশ', 'চব্বিশ', 'পঁচিশ', 'ছাব্বিশ', 'সাতাশ', 'আটাশ', 'উনত্রিশ', 'ত্রিশ', 'একত্রিশ', 'বত্রিশ', 'তেত্রিশ', 'চৌত্রিশ', 'পঁয়ত্রিশ', 'ছত্রিশ', 'সাঁইত্রিশ', 'আটত্রিশ', 'উনচল্লিশ', 'চল্লিশ', 'একচল্লিশ', 'বিয়াল্লিশ', 'তেতাল্লিশ', 'চুয়াল্লিশ', 'পঁয়তাল্লিশ', 'ছেচল্লিশ', 'সাতচল্লিশ', 'আটচল্লিশ', 'উনপঞ্চাশ', 'পঞ্চাশ', 'একান্ন', 'বায়ান্ন', 'তিপ্পান্ন', 'চুয়ান্ন', 'পঞ্চান্ন', 'ছাপ্পান্ন', 'সাতান্ন', 'আটান্ন', 'উনষাট', 'ষাট', 'একষট্টি', 'বাষট্টি', 'তেষট্টি', 'চৌষট্টি', 'পঁয়ষট্টি', 'ছেষট্টি', 'সাতষট্টি', 'আটষট্টি', 'উনসত্তর', 'সত্তর', 'একাত্তর', 'বাহাত্তর', 'তিয়াত্তর', 'চুয়াত্তর', 'পঁচাত্তর', 'ছিয়াত্তর', 'সাতাত্তর', 'আটাত্তর', 'উনআশি', 'আশি', 'একাশি', 'বিরাশি', 'তিরাশি', 'চুরাশি', 'পঁচাশি', 'ছিয়াশি', 'সাতাশি', 'আটাশি', 'উননব্বই', 'নব্বই', 'একানব্বই', 'বিরানব্বই', 'তিরানব্বই', 'চুরানব্বই', 'পঁচানব্বই', 'ছিয়ানব্বই', 'সাতানব্বই', 'আটানব্বই', 'নিরানব্বই'];
const w3 = (n) => { const h = Math.floor(n / 100), r = n % 100; return [h ? ONES[h] + 'শ' : '', r ? ONES[r] : ''].filter(Boolean).join(' '); };
const desiWords = (n) => {
  if (n === 0) return 'শূন্য';
  const k = Math.floor(n / 1e7), l = Math.floor(n / 1e5) % 100, h = Math.floor(n / 1e3) % 100, r = n % 1000;
  return [k ? desiWords(k) + ' কোটি' : '', l ? ONES[l] + ' লক্ষ' : '', h ? ONES[h] + ' হাজার' : '', r ? w3(r) : ''].filter(Boolean).join(' ');
};
const intlWords = (n) => {
  if (n === 0) return 'শূন্য';
  const b = Math.floor(n / 1e9), m = Math.floor(n / 1e6) % 1000, t = Math.floor(n / 1e3) % 1000, r = n % 1000;
  return [b ? w3(b) + ' বিলিয়ন' : '', m ? w3(m) + ' মিলিয়ন' : '', t ? w3(t) + ' হাজার' : '', r ? w3(r) : ''].filter(Boolean).join(' ');
};
const desiComma = (s) => { s = String(s); if (s.length <= 3) return s; let head = s.slice(0, -3); const out = [s.slice(-3)]; while (head.length > 2) { out.unshift(head.slice(-2)); head = head.slice(0, -2); } if (head) out.unshift(head); return out.join(','); };
const intlComma = (s) => String(s).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/* ---------- hero: ledger builds 98,75,47,321 ---------- */
part('#hero-svg', () => {
  const svg = $('#hero-svg');
  const D = '987547321'.split('');
  const groups = [[0, 1, 'কোটি', RED], [2, 3, 'লক্ষ', PLUM], [4, 5, 'হাজার', SKY], [6, 8, 'শতক-দশক-একক', LEAF]];
  const X0 = 60, W = 48, Y = 150;
  const xOf = (i) => X0 + i * W + (i >= 2 ? 14 : 0) + (i >= 4 ? 14 : 0) + (i >= 6 ? 14 : 0);
  const draw = (shown, commas, words) => {
    let o = `<rect width="540" height="340" fill="${SHEET}"/>`;
    for (let y = 44; y < 340; y += 30) o += `<line x1="0" y1="${y}" x2="540" y2="${y}" stroke="${RULE}" stroke-width="1.4"/>`;
    o += `<line x1="38" y1="0" x2="38" y2="340" stroke="${MARGIN}" stroke-width="2.5"/>`;
    o += T(290, 34, 'হিসাবখাতা — বিক্রির টাকা', 20, INK2);
    groups.forEach(([a, b, name, c]) => { if (!commas) return; const x1 = xOf(a) - 4, x2 = xOf(b) + W - 8; o += `<path d="M${x1} ${Y - 62} v-8 H${x2} v8" fill="none" stroke="${c}" stroke-width="2.5"/>` + T((x1 + x2) / 2, Y - 78, name, 15, c); });
    D.forEach((d, i) => {
      const x = xOf(i), on = i < shown;
      o += `<rect x="${x}" y="${Y - 52}" width="${W - 8}" height="64" rx="8" fill="${on ? '#fff' : 'none'}" stroke="${on ? INK : RULE}" stroke-width="2" ${on ? '' : 'stroke-dasharray="5 4"'}/>`;
      if (on) o += T(x + (W - 8) / 2, Y + 2, bn(d), 40, INK, 'middle', 800);
    });
    if (commas) [1, 3, 5].forEach((i) => { o += T(xOf(i) + W + 1, Y + 14, ',', 44, RED, 'middle', 900); });
    if (words) {
      o += T(290, 222, '৯৮,৭৫,৪৭,৩২১', 30, RED, 'middle', 800);
      o += T(290, 262, 'আটানব্বই কোটি পঁচাত্তর লক্ষ', 21, INK);
      o += T(290, 292, 'সাতচল্লিশ হাজার তিনশ একুশ', 21, INK);
    }
    svg.innerHTML = o;
  };
  if (RM) { draw(9, true, true); return; }
  (async () => { for (;;) { for (let s = 0; s <= 9; s++) { draw(s, false, false); await sleep(330); } await sleep(500); draw(9, true, false); await sleep(1100); draw(9, true, true); await sleep(4200); } })();
});

/* ---------- 1.1 place-value shelf ---------- */
part('#pv-input', () => {
  const NAMES = ['একক', 'দশক', 'শতক', 'হাজার', 'অযুত', 'লক্ষ', 'নিযুত'];
  const MUL = [1, 10, 100, 1000, 10000, 100000, 1000000];
  const input = $('#pv-input'), board = $('#pv-board'), exp = $('#pv-expand');
  const render = () => {
    let s = digitsOnly(input.value).replace(/^0+(?=\d)/, '').slice(0, 7) || '0';
    const L = s.length;
    board.innerHTML = s.split('').map((d, i) => { const pos = L - 1 - i; return `<div class="pv-col"><span class="pv-name">${NAMES[pos]}</span><button type="button" class="pv-digit" data-pos="${pos}" aria-pressed="false" aria-label="${bn(d)} অঙ্কটি, ${NAMES[pos]} ঘরে">${bn(d)}</button><span class="pv-val" id="pv-v${pos}"></span></div>`; }).join('');
    const parts = s.split('').map((d, i) => ({ d: +d, pos: L - 1 - i })).filter((p) => p.d);
    exp.innerHTML = `${bn(s)} = ${parts.map((p) => p.pos ? `${bn(p.d)} × ${bn(MUL[p.pos])}` : bn(p.d)).join(' + ') || '০'}`;
    $$('.pv-digit', board).forEach((b) => b.addEventListener('click', () => {
      const pos = +b.dataset.pos, d = +latin(b.textContent);
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on);
      $(`#pv-v${pos}`).textContent = on ? `স্থানীয় মান ${bn(d * MUL[pos])}` : '';
      if (on) stamp('pv');
    }));
  };
  setupChips($('#pv-presets'), ['333', '3512', '70809', '4203'], bn, (v) => { input.value = bn(v); render(); });
  input.addEventListener('input', () => { clearPressed($('#pv-presets')); render(); });
  render();
});

/* ---------- 1.2–1.4 number reader ---------- */
part('#nr-input', () => {
  const DN = ['একক', 'দশক', 'শতক', 'হাজার', 'অযুত', 'লক্ষ', 'নিযুত', 'কোটি', 'দশ কোটি', 'শত কোটি', 'হাজার কোটি', 'অযুত কোটি'];
  const IN = ['একক', 'দশক', 'শতক', 'হাজার', 'দশ হাজার', 'শত হাজার', 'মিলিয়ন', 'দশ মিলিয়ন', 'শত মিলিয়ন', 'বিলিয়ন', 'দশ বিলিয়ন', 'শত বিলিয়ন'];
  const input = $('#nr-input');
  const render = () => {
    const s = digitsOnly(input.value).replace(/^0+(?=\d)/, '').slice(0, 12) || '0';
    const n = Number(s), L = s.length;
    let g = '';
    for (let pos = 11; pos >= 0; pos--) {
      const d = pos < L ? s[L - 1 - pos] : '';
      const gd = [3, 5, 7, 9, 11].includes(pos) && pos < L - 0 && pos <= L - 1 && pos !== L - 1 ? '' : '';
      const cls = ['nr-cell', d === '' ? 'off' : '', ([3, 5, 7, 9, 11].includes(pos) && pos + 1 < L) ? 'gd' : '', ([3, 6, 9].includes(pos) && pos + 1 < L) ? 'gi' : ''].join(' ');
      g += `<div class="${cls}${gd}"><span class="n1">${DN[pos]}</span><span class="d">${d === '' ? '·' : bn(d)}</span><span class="n2">${IN[pos]}</span></div>`;
    }
    $('#nr-grid').innerHTML = g;
    $('#nr-desi-num').textContent = bn(desiComma(s));
    $('#nr-intl-num').textContent = bn(intlComma(s));
    $('#nr-desi-words').textContent = desiWords(n);
    $('#nr-intl-words').textContent = intlWords(n);
  };
  setupChips($('#nr-presets'), ['987547321', '70590007', '204340432004', '9999999', '1000000'], (v) => bn(desiComma(v)), (v) => { input.value = bn(v); render(); stamp('nr'); });
  input.addEventListener('input', () => { clearPressed($('#nr-presets')); render(); stamp('nr'); });
  render();

  // relation picture: 10 lakh bags → 1 million; 100 koti → 1 billion
  const svg = $('#rel-svg');
  let o = '';
  for (let i = 0; i < 10; i++) { const x = 12 + (i % 5) * 34, y = 14 + Math.floor(i / 5) * 34; o += `<rect x="${x}" y="${y}" width="28" height="28" rx="6" fill="#fbe1dd" stroke="${RED}" stroke-width="1.5"/>` + T(x + 14, y + 19, 'লক্ষ', 9, RED); }
  o += T(196, 52, '= ১ মিলিয়ন', 18, SKY, 'start', 800) + T(196, 74, '(১০ লক্ষ)', 13, INK2, 'start');
  for (let i = 0; i < 100; i++) { const x = 14 + (i % 20) * 8.5, y = 96 + Math.floor(i / 20) * 9; o += `<circle cx="${x}" cy="${y}" r="3.4" fill="${RED}"/>`; }
  o += T(196, 118, '= ১ বিলিয়ন', 18, SKY, 'start', 800) + T(196, 140, '(১০০টি কোটি)', 13, INK2, 'start');
  svg.innerHTML = o;
});

/* ---------- digit-card puzzle ---------- */
part('#dg-slots', () => {
  const SETS = [[8, 0, 7, 5, 3, 4], [4, 5, 1, 2, 8, 9, 3], [4, 0, 5, 3, 9, 8, 7], [2, 0, 3, 8, 7, 4]];
  let set = SETS[0], goal = 0, slots = [];
  const answer = () => { const a = [...set].sort((x, y) => y - x); if (goal === 0) return a; const b = [...set].sort((x, y) => x - y); if (b[0] === 0) { const k = b.findIndex((x) => x > 0); [b[0], b[k]] = [b[k], b[0]]; } return b; };
  const draw = () => {
    const L = set.length;
    let h = '';
    slots.forEach((v, i) => { const pos = L - 1 - i; h += `<button type="button" class="dg-slot" data-i="${i}" aria-label="ঘর ${bn(i + 1)}">${v == null ? '' : bn(set[v])}</button>`; if ([3, 5, 7].includes(pos)) h += '<span class="dg-slot comma" aria-hidden="true">,</span>'; });
    $('#dg-slots').innerHTML = h;
    $('#dg-cards').innerHTML = set.map((d, i) => `<button type="button" class="dg-card" data-i="${i}" ${slots.includes(i) ? 'disabled' : ''}>${bn(d)}</button>`).join('');
    $$('#dg-cards .dg-card').forEach((b) => b.addEventListener('click', () => { const k = slots.indexOf(null); if (k < 0) return; slots[k] = +b.dataset.i; draw(); }));
    $$('#dg-slots .dg-slot[data-i]').forEach((b) => b.addEventListener('click', () => { slots[+b.dataset.i] = null; draw(); }));
  };
  const reset = () => { slots = set.map(() => null); $('#dg-msg').textContent = ''; $('#dg-msg').className = 'msg'; draw(); };
  setupChips($('#dg-sets'), SETS, (s) => s.map(bn).join(', '), (s) => { set = s; reset(); });
  setupSeg($('#dg-goal'), ['বৃহত্তম', 'ক্ষুদ্রতম'], (i) => { goal = i; reset(); });
  $('#dg-clear').addEventListener('click', reset);
  $('#dg-show').addEventListener('click', () => { const a = answer(); const used = new Set(); slots = a.map((d) => { const i = set.findIndex((x, j) => x === d && !used.has(j)); used.add(i); return i; }); draw(); $('#dg-msg').textContent = `${goal ? 'ক্ষুদ্রতম' : 'বৃহত্তম'} সংখ্যা: ${bn(desiComma(a.join('')))}`; $('#dg-msg').className = 'msg'; });
  $('#dg-check').addEventListener('click', () => {
    const m = $('#dg-msg');
    if (slots.includes(null)) { m.textContent = 'আগে সব ঘর পূরণ করো।'; m.className = 'msg no'; return; }
    const got = slots.map((i) => set[i]).join(''), want = answer().join('');
    if (got === want) { m.innerHTML = `${icon('check')} ঠিক! ${bn(desiComma(got))} — ${desiWords(+got)}`; m.className = 'msg ok'; stamp('dg'); }
    else if (set[slots[0]] === 0) { m.innerHTML = `${icon('cross')} ০ সবার বামে বসালে সংখ্যাটির অঙ্ক কমে যায়! অন্য অঙ্ক দিয়ে শুরু করো।`; m.className = 'msg no'; }
    else { m.innerHTML = `${icon('cross')} এখনো হয়নি। ${goal ? 'বামের ঘরে যত ছোট সম্ভব (তবে ০ নয়)' : 'বামের ঘরে সবচেয়ে বড় অঙ্ক'} বসাও।`; m.className = 'msg no'; }
  });
  reset();
});

/* ---------- 1.5 factor arrays ---------- */
part('#fa-nums', () => {
  const NUMS = Array.from({ length: 35 }, (_, i) => i + 2); // 2..36, one button each
  let n = 12;
  const render = () => {
    $('#fa-n-lab').textContent = bn(n);
    const pairs = []; for (let r = 1; r * r <= n; r++) if (n % r === 0) pairs.push([r, n / r]);
    const cell = n > 24 ? 9 : 12;
    $('#fa-arrays').innerHTML = pairs.map(([r, c]) => {
      const w = c * cell + 4, h = r * cell + 4; let o = '';
      for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) o += `<circle cx="${2 + j * cell + cell / 2}" cy="${2 + i * cell + cell / 2}" r="${cell / 2 - 1.5}" fill="${r === 1 ? GOLD : LEAF}"/>`;
      return `<div class="fa-arr"><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${o}</svg>${bn(r)} × ${bn(c)}</div>`;
    }).join('');
    const ds = divisors(n);
    const m = $('#fa-msg');
    m.innerHTML = `${bn(n)} এর গুণনীয়ক: ${ds.map(bn).join(', ')} → ` + (ds.length === 2 ? `<span style="color:${LEAF}">মৌলিক সংখ্যা</span> (শুধু একটি সারিতে সাজানো যায়)` : `<span style="color:${PLUM}">যৌগিক সংখ্যা</span> (১ ও ${bn(n)} ছাড়াও গুণনীয়ক আছে)`);
    if (ds.length === 2) stamp('fa');
  };
  setupChips($('#fa-nums'), NUMS, bn, (v) => { n = v; render(); }, NUMS.indexOf(n));
  render();
});

/* ---------- sieve 1–150 + chart ---------- */
part('#sv-grid', () => {
  const N = 150, grid = $('#sv-grid');
  grid.innerHTML = Array.from({ length: N }, (_, i) => `<span class="sv-cell${i === 0 ? ' one' : ''}" data-n="${i + 1}">${bn(i + 1)}</span>`).join('');
  const cells = $$('.sv-cell', grid);
  const PS = [2, 3, 5, 7, 11]; const done = new Set();
  const host = $('#sv-btns');
  host.innerHTML = PS.map((p) => `<button type="button" class="btn ghost" data-p="${p}">${bn(p)} এর গুণিতক</button>`).join('') + '<button type="button" class="btn" id="sv-all">বাকিগুলো মৌলিক</button><button type="button" class="btn ghost" id="sv-reset">আবার</button>';
  const msg = $('#sv-msg');
  $$('[data-p]', host).forEach((b) => b.addEventListener('click', async () => {
    const p = +b.dataset.p; if (done.has(p)) return; done.add(p); b.disabled = true;
    cells[p - 1].classList.add('p');
    const mult = []; for (let k = 2 * p; k <= N; k += p) mult.push(k);
    for (const k of mult) { cells[k - 1].classList.add('x'); if (!RM) await sleep(12); }
    msg.textContent = `${bn(p)} রেখে তার ${bn(mult.length)}টি গুণিতক ছেঁকে ফেলা হলো।`;
  }));
  $('#sv-all').addEventListener('click', () => {
    PS.forEach((p) => { if (!done.has(p)) $(`[data-p="${p}"]`, host).click(); });
    setTimeout(() => { let c = 0; cells.forEach((el, i) => { if (isPrime(i + 1)) { el.classList.add('p'); c++; } }); msg.textContent = `১ থেকে ১৫০ পর্যন্ত মোট ${bn(c)}টি মৌলিক সংখ্যা (১০০ পর্যন্ত ২৫টি)। ১২১ = ১১ × ১১, তাই ১৫০ পর্যন্ত ১১ পর্যন্ত ছাঁকলেই হয়।`; stamp('sieve'); }, RM ? 0 : 1600);
  });
  $('#sv-reset').addEventListener('click', () => { done.clear(); cells.forEach((el) => el.classList.remove('p', 'x')); $$('[data-p]', host).forEach((b) => (b.disabled = false)); msg.textContent = ''; });

  whenVisible($('#prime-chart'), async () => {
    await loadScript(CDN.chart);
    const counts = Array.from({ length: 15 }, (_, k) => { let c = 0; for (let n = k * 10 + 1; n <= k * 10 + 10; n++) if (isPrime(n)) c++; return c; });
    const Chart = window.Chart;
    new Chart($('#prime-chart'), {
      type: 'bar',
      data: { labels: counts.map((_, k) => `${bn(k * 10 + 1)}–${bn(k * 10 + 10)}`), datasets: [{ data: counts, backgroundColor: counts.map((_, k) => (k >= 10 ? GOLD : LEAF)), borderRadius: 5 }] },
      options: { maintainAspectRatio: false, animation: RM ? false : { duration: 900 }, plugins: { legend: { display: false }, title: { display: true, text: 'প্রতি দশটি সংখ্যায় মৌলিক সংখ্যা কয়টি', font: { family: 'Noto Serif Bengali', size: 15 } }, tooltip: { callbacks: { label: (c) => `${bn(c.raw)}টি মৌলিক` } } }, scales: { x: { ticks: { font: { family: 'Noto Serif Bengali', size: 10 }, maxRotation: 60, minRotation: 45 } }, y: { beginAtZero: true, ticks: { stepSize: 1, callback: (v) => bn(v), font: { family: 'Noto Serif Bengali' } } } } },
    });
  });
});

/* ---------- 1.6 coprime checker ---------- */
part('#cp-a', () => {
  const a = $('#cp-a'), b = $('#cp-b');
  const render = () => {
    const x = +digitsOnly(a.value) || 1, y = +digitsOnly(b.value) || 1;
    if (x > 9999 || y > 9999) return;
    const dx = divisors(x), dy = divisors(y);
    const com = dx.filter((d) => dy.includes(d));
    const row = (lab, ds) => `<div class="cp-row"><span class="lab">${lab}</span>${ds.map((d) => `<span class="fchip${com.includes(d) ? ' common' : ''}">${bn(d)}</span>`).join('')}</div>`;
    const ok = com.length === 1;
    $('#cp-out').innerHTML = row(`${bn(x)} এর গুণনীয়ক`, dx) + row(`${bn(y)} এর গুণনীয়ক`, dy) +
      `<p class="msg ${ok ? 'ok' : 'no'}">${icon(ok ? 'check' : 'cross')} সাধারণ গুণনীয়ক: ${com.map(bn).join(', ')} → ${ok ? 'পরস্পর সহমৌলিক' : 'সহমৌলিক নয়'}</p>`;
    if (ok) stamp('cp');
  };
  setupChips($('#cp-presets'), [[16, 28], [27, 38], [31, 43], [210, 143], [63, 91], [52, 97]], (p) => `${bn(p[0])}, ${bn(p[1])}`, (p) => { a.value = bn(p[0]); b.value = bn(p[1]); render(); });
  [a, b].forEach((el) => el.addEventListener('input', () => { clearPressed($('#cp-presets')); render(); }));
  render();
});

/* ---------- 1.7 divisibility lens ---------- */
part('#dv-input', () => {
  const input = $('#dv-input');
  let s = '';
  const tests = (s) => {
    const n = s.split('').map(Number), L = n.length, last = n[L - 1], sum = n.reduce((a, b) => a + b, 0), two = +(s.slice(-2));
    const t2 = last % 2 === 0, t3 = sum % 3 === 0, t5 = last === 0 || last === 5, t4 = two % 4 === 0;
    return [
      { d: 2, ok: t2, why: `একক স্থানে ${bn(last)} — ${t2 ? 'জোড়' : 'বিজোড়'}`, hl: [L - 1] },
      { d: 3, ok: t3, why: `অঙ্কের যোগফল ${bn(sum)} — ৩ দিয়ে ${t3 ? 'বিভাজ্য' : 'বিভাজ্য নয়'}`, hl: n.map((_, i) => i) },
      { d: 4, ok: t4, why: `শেষ দুই অঙ্কে ${bn(String(two).padStart(Math.min(2, L), '0'))} — ৪ দিয়ে ${t4 ? 'বিভাজ্য' : 'বিভাজ্য নয়'}`, hl: [L - 2, L - 1].filter((i) => i >= 0) },
      { d: 5, ok: t5, why: `একক স্থানে ${bn(last)} — ${t5 ? '০ বা ৫' : '০ বা ৫ নয়'}`, hl: [L - 1] },
      { d: 6, ok: t2 && t3, why: `২ দিয়ে ${t2 ? 'হ্যাঁ' : 'না'}, ৩ দিয়ে ${t3 ? 'হ্যাঁ' : 'না'}`, hl: n.map((_, i) => i) },
      { d: 9, ok: sum % 9 === 0, why: `অঙ্কের যোগফল ${bn(sum)} — ৯ দিয়ে ${sum % 9 === 0 ? 'বিভাজ্য' : 'বিভাজ্য নয়'}`, hl: n.map((_, i) => i) },
    ];
  };
  const hl = (idx) => $$('#dv-digits span').forEach((el, i) => el.classList.toggle('hl', idx.includes(i)));
  const render = () => {
    s = digitsOnly(input.value).replace(/^0+(?=\d)/, '').slice(0, 9) || '0';
    $('#dv-digits').innerHTML = s.split('').map((d) => `<span>${bn(d)}</span>`).join('');
    const ts = tests(s);
    $('#dv-out').innerHTML = ts.map((t, i) => `<button type="button" class="dv-card ${t.ok ? 'yes' : 'no'}" data-i="${i}"><b>${bn(t.d)}</b> ${t.ok ? icon('check') : icon('cross')} ${t.ok ? 'বিভাজ্য' : 'বিভাজ্য নয়'}<br><span class="small">${t.why}</span></button>`).join('');
    $$('.dv-card').forEach((b) => b.addEventListener('click', () => { hl(ts[+b.dataset.i].hl); stamp('dv'); }));
  };
  setupChips($('#dv-presets'), ['3512', '147', '148', '378', '8542', '2184', '1737'], bn, (v) => { input.value = bn(v); render(); });
  input.addEventListener('input', () => { clearPressed($('#dv-presets')); render(); });
  render();

  // missing digit
  const PROBS = [{ s: '475_2', d: 3 }, { s: '5_4723', d: 9 }, { s: '812_74', d: 9 }, { s: '_41578', d: 9 }, { s: '5742_', d: 9 }];
  let pr = PROBS[0];
  const rng = $('#md-d');
  const ok = (p, k) => { if (p.s[0] === '_' && k === 0) return false; const sum = p.s.replace('_', k).split('').reduce((a, b) => a + +b, 0); return sum % p.d === 0; };
  const render2 = () => {
    const k = +rng.value; $('#md-d-lab').textContent = bn(k);
    const sum = pr.s.replace('_', k).split('').reduce((a, b) => a + +b, 0);
    $('#md-num').innerHTML = pr.s.split('').map((c) => (c === '_' ? `<span class="hole">${bn(k)}</span>` : bn(c))).join('') + ` <span class="small muted">(অঙ্কের যোগফল ${bn(sum)})</span>`;
    $('#md-strip').innerHTML = Array.from({ length: 10 }, (_, i) => `<span class="${ok(pr, i) ? 'good' : ''} ${i === k ? 'cur' : ''}">${bn(i)}</span>`).join('');
    if (ok(pr, k)) stamp('md');
  };
  setupChips($('#md-probs'), PROBS, (p) => `${p.s.replace('_', '□').split('').map((c) => (c === '□' ? c : bn(c))).join('')} (${bn(p.d)} দিয়ে)`, (p) => { pr = p; render2(); });
  rng.addEventListener('input', render2); render2();
});

/* ---------- 1.8 Venn of prime factors ---------- */
part('#vn-a', () => {
  const a = $('#vn-a'), b = $('#vn-b'), svg = $('#vn-svg');
  const render = () => {
    const x = +digitsOnly(a.value), y = +digitsOnly(b.value);
    if (!(x > 1 && y > 1 && x < 10000 && y < 10000)) { $('#vn-out').textContent = '২ থেকে ৯৯৯৯ এর মধ্যে দুটি সংখ্যা লেখো।'; return; }
    const fx = factorize(x), fy = factorize(y), restY = [...fy], com = [], onlyX = [];
    fx.forEach((p) => { const k = restY.indexOf(p); if (k >= 0) { com.push(p); restY.splice(k, 1); } else onlyX.push(p); });
    const g = com.reduce((m, p) => m * p, 1), l = x * y / g;
    const chips = (arr, cx, cy, c) => arr.map((p, i) => { const cols = Math.min(3, arr.length), r = Math.floor(i / cols), k = i % cols; const px = cx + (k - (cols - 1) / 2) * 40, py = cy + (r - (Math.ceil(arr.length / cols) - 1) / 2) * 38; return `<circle cx="${px}" cy="${py}" r="16" fill="${c}"/>` + T(px, py + 6, bn(p), 16, '#fff', 'middle', 800); }).join('');
    svg.innerHTML = `<circle cx="225" cy="160" r="120" fill="${SKYS}" fill-opacity=".8" stroke="${SKY}" stroke-width="3"/><circle cx="375" cy="160" r="120" fill="${GOLDS}" fill-opacity=".7" stroke="${GOLD}" stroke-width="3"/>` +
      T(170, 30, `${bn(x)} = ${prod(fx)}`, 17, SKY) + T(430, 30, `${bn(y)} = ${prod(fy)}`, 17, '#a06d00') +
      chips(onlyX, 165, 165, SKY) + chips(com, 300, 165, LEAF) + chips(restY, 435, 165, GOLD) + T(300, 292, 'সাধারণ', 14, LEAF);
    $('#vn-out').innerHTML = `<p>গ.সা.গু. = ${com.length ? prod(com) : '১'} = <b>${bn(g)}</b>${com.length ? '' : ' (সাধারণ মৌলিক গুণনীয়ক নেই — সংখ্যা দুটি সহমৌলিক)'}</p>` +
      `<p>ল.সা.গু. = ${prod([...onlyX, ...com, ...restY].sort((p, q) => p - q))} = <b>${bn(l)}</b></p>` +
      `<p class="small">যাচাই: ${bn(x)} × ${bn(y)} = ${bn(x * y)} এবং গ.সা.গু. × ল.সা.গু. = ${bn(g)} × ${bn(l)} = ${bn(g * l)} ${icon('check')}</p>`;
    stamp('vn');
  };
  setupChips($('#vn-presets'), [[12, 30], [10, 30], [28, 48], [8, 15], [672, 960], [96, 180]], (p) => `${bn(p[0])}, ${bn(p[1])}`, (p) => { a.value = bn(p[0]); b.value = bn(p[1]); render(); });
  [a, b].forEach((el) => el.addEventListener('input', () => { clearPressed($('#vn-presets')); render(); }));
  render();
});

/* ---------- long-division GCD stepper ---------- */
part('#ld-steps', () => {
  const PRE = [[12, 30], [28, 48, 72], [42, 56, 48], [105, 165], [156, 221, 390]];
  let rows = [], k = 0, nums = PRE[0];
  const build = (arr) => {
    const out = []; let g = arr[0];
    for (let i = 1; i < arr.length; i++) {
      let a = Math.max(g, arr[i]), b = Math.min(g, arr[i]);
      if (i > 1) out.push({ note: `এখন আগের গ.সা.গু. ${bn(g)} আর পরের সংখ্যা ${bn(arr[i])} নিয়ে:` });
      while (b) { const q = Math.floor(a / b), r = a % b; out.push({ a, b, q, r }); [a, b] = [b, r]; }
      g = a;
    }
    out.push({ fin: `${nums.map(bn).join(', ')} এর গ.সা.গু. = ${bn(g)}` });
    return out;
  };
  const show = () => {
    $('#ld-steps').innerHTML = rows.slice(0, k).map((r) => r.fin ? `<p class="ld-final">${icon('check')} ${r.fin}</p>` : r.note ? `<p class="ld-row small muted">${r.note}</p>` :
      `<div class="ld-row"><span class="eq">${bn(r.b)} ) ${bn(r.a)} ( ${bn(r.q)}</span><span>→ ${bn(r.a)} = ${bn(r.b)} × ${bn(r.q)} + <span class="rem">${bn(r.r)}</span></span></div>`).join('') || '<p class="small muted">"পরের ধাপ" চাপো।</p>';
    $('#ld-next').disabled = k >= rows.length;
    if (k >= rows.length) stamp('ld');
  };
  const start = (arr) => { nums = arr; rows = build(arr); k = 0; show(); };
  setupChips($('#ld-presets'), PRE, (p) => p.map(bn).join(', '), start);
  $('#ld-next').addEventListener('click', () => { k++; show(); });
  $('#ld-reset').addEventListener('click', () => { k = 0; show(); });
  start(PRE[0]);
});

/* ---------- Euclid LCM ladder ---------- */
part('#eu-ladder', () => {
  const PRE = [[12, 18, 20, 105], [4, 6, 8], [30, 36, 40], [150, 220, 400], [10, 20, 24, 32]];
  let steps = [], k = 0, orig = PRE[0];
  const build = (arr) => {
    const out = [{ p: null, row: [...arr] }]; let cur = [...arr];
    for (;;) {
      let p = 0; const mx = Math.max(...cur);
      for (let q = 2; q <= mx; q++) if (isPrime(q) && cur.filter((v) => v % q === 0).length >= 2) { p = q; break; }
      if (!p) break;
      cur = cur.map((v) => (v % p === 0 ? v / p : v));
      out[out.length - 1].div = p; out.push({ row: [...cur] });
    }
    return out;
  };
  const show = () => {
    const vis = steps.slice(0, k + 1);
    let h = '<table class="eu-table">' + vis.map((s, i) => `<tr><td class="dv">${s.div && i < k ? bn(s.div) : ''}</td><td class="nums">${s.row.map(bn).join(', ')}</td></tr>`).join('') + '</table>';
    if (k >= steps.length - 1) {
      const divs = steps.filter((s) => s.div).map((s) => s.div), last = steps[steps.length - 1].row;
      h += `<p class="ld-final">${icon('check')} নিচের সারি পরস্পর সহমৌলিক — থামি। ল.সা.গু. = ${prod([...divs, ...last.filter((v) => v > 1)])} = ${bn(lcmA(orig))}</p>`;
      stamp('eu');
    }
    $('#eu-ladder').innerHTML = h;
    $('#eu-next').disabled = k >= steps.length - 1;
  };
  const start = (arr) => { orig = arr; steps = build(arr); k = 0; show(); };
  setupChips($('#eu-presets'), PRE, (p) => p.map(bn).join(', '), start);
  $('#eu-next').addEventListener('click', () => { k++; show(); });
  $('#eu-reset').addEventListener('click', () => { k = 0; show(); });
  start(PRE[0]);
});

/* ---------- fruit baskets (13 boys) ---------- */
part('#bk-svg', () => {
  const svg = $('#bk-svg');
  const draw = (n) => {
    let o = '';
    for (let i = 0; i < 13; i++) { const x = 8 + (i % 7) * 50, y = 6 + Math.floor(i / 7) * 80, on = i < n;
      o += `<g opacity="${on ? 1 : .25}"><use href="${ICON_SPRITE}#i-person" x="${x + 6}" y="${y}" width="34" height="34"/>` + T(x + 23, y + 50, on ? '১২ · ১৭ · ৩০' : '', 10, INK2) + '</g>'; }
    o += `<rect x="362" y="10" width="92" height="150" rx="10" fill="${GOLDS}" stroke="${GOLD}" stroke-width="2"/>` + T(408, 34, 'অবশিষ্ট', 14, INK) + T(408, 66, 'আম ৩', 15, RED) + T(408, 96, 'জাম ৬', 15, PLUM) + T(408, 126, 'লিচু ১১', 15, LEAF);
    o += T(180, 164, n >= 13 ? 'প্রত্যেকে: ১২টি আম · ১৭টি জাম · ৩০টি লিচু' : '', 13, LEAF);
    svg.innerHTML = o;
  };
  draw(0);
  const ol = $('#bk-steps'); ol.classList.add('hidden-steps');
  $('#bk-play').addEventListener('click', async (e) => {
    const btn = e.currentTarget; btn.disabled = true;
    const lis = $$('li', ol); lis.forEach((l) => l.classList.remove('on'));
    for (const l of lis.slice(0, 3)) { l.classList.add('on'); await sleep(700); }
    for (let n = 1; n <= 13; n++) { draw(n); await sleep(120); }
    lis[3].classList.add('on'); btn.disabled = false; stamp('bk');
  });
});

/* ---------- four bells ---------- */
part('#bl-svg', () => {
  const P = [10, 20, 24, 32], C = [RED, PLUM, SKY, LEAF], MAX = 480, X0 = 70, X1 = 505;
  const svg = $('#bl-svg');
  const xs = (t) => X0 + (t / MAX) * (X1 - X0);
  const draw = (t) => {
    let o = '';
    P.forEach((p, i) => { const y = 30 + i * 40;
      o += `<use href="${ICON_SPRITE}#i-bell" x="4" y="${y - 16}" width="26" height="26"/>` + T(50, y + 5, `${bn(p)}`, 13, C[i]) + `<line x1="${X0}" y1="${y}" x2="${X1}" y2="${y}" stroke="${RULE}" stroke-width="2"/>`;
      for (let k = 0; k <= MAX; k += p) if (k <= t) o += `<circle cx="${xs(k)}" cy="${y}" r="${k === MAX ? 6 : 3}" fill="${C[i]}"/>`;
    });
    for (let k = 0; k <= MAX; k += 120) o += T(xs(k), 196, bn(k), 11, INK2);
    o += `<line x1="${xs(t)}" y1="12" x2="${xs(t)}" y2="180" stroke="${GOLD}" stroke-width="3"/>`;
    if (t >= MAX) o += `<rect x="${xs(MAX) - 14}" y="12" width="28" height="168" rx="8" fill="none" stroke="${GOLD}" stroke-width="3"/>` + T(300, 222, 'সবগুলো একসাথে: ৪৮০ সেকেন্ড = ৮ মিনিট', 15, RED);
    svg.innerHTML = o;
  };
  draw(0);
  let run = false;
  $('#bl-play').addEventListener('click', async () => {
    if (run) return; run = true;
    const t0 = performance.now(), dur = RM ? 0 : 6000;
    await new Promise((res) => { const step = (now) => { const t = dur ? Math.min(MAX, ((now - t0) / dur) * MAX) : MAX; draw(Math.floor(t)); $('#bl-t').textContent = `${bn(Math.floor(t))} সেকেন্ড`; if (t < MAX) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
    $('#bl-msg').innerHTML = `${icon('check')} ১০ = ২ × ৫, ২০ = ২ × ২ × ৫, ২৪ = ২ × ২ × ২ × ৩, ৩২ = ২ × ২ × ২ × ২ × ২ → ল.সা.গু. = ২ × ২ × ২ × ২ × ২ × ৩ × ৫ = ৪৮০ সেকেন্ড = ৮ মিনিট।`;
    run = false; stamp('bl');
  });
});

/* ---------- 1.11 fraction strips ---------- */
part('#fb-n', () => {
  const n = $('#fb-n'), d = $('#fb-d'), k = $('#fb-k'), svg = $('#fb-svg');
  const render = () => {
    const N = +n.value, D = +d.value, K = +k.value;
    $('#fb-n-lab').textContent = bn(N); $('#fb-d-lab').textContent = bn(D); $('#fb-k-lab').textContent = bn(K);
    const units = Math.max(1, Math.ceil(N / D)), perRow = Math.min(units, 4), rows = Math.ceil(units / 4);
    const W = (620 - (perRow - 1) * 12) / perRow, H = rows > 3 ? 24 : 34;
    svg.setAttribute('viewBox', `0 0 640 ${rows * (H + 14) + 50}`);
    let o = '', shaded = N * K; const parts = D * K;
    for (let u = 0; u < units; u++) {
      const x0 = 10 + (u % 4) * (W + 12), y0 = 10 + Math.floor(u / 4) * (H + 14);
      for (let j = 0; j < parts; j++) { const on = shaded > 0; shaded--; o += `<rect x="${x0 + (j * W) / parts}" y="${y0}" width="${W / parts}" height="${H}" fill="${on ? (u < Math.floor(N / D) ? LEAF : GOLD) : '#fff'}" stroke="${INK}" stroke-width="${parts > 30 ? .6 : 1.2}"/>`; }
      o += `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="none" stroke="${INK}" stroke-width="2.5" rx="3"/>`;
    }
    const type = N < D ? 'প্রকৃত ভগ্নাংশ' : N === D ? 'লব = হর, মান ১' : 'অপ্রকৃত ভগ্নাংশ';
    o += T(320, rows * (H + 14) + 36, `${bn(N * K)}/${bn(D * K)} — ${type}`, 18, INK);
    svg.innerHTML = o;
    let m = `${fr(N, D)} : ${type}।`;
    if (N > D && N % D) m += ` মিশ্র ভগ্নাংশে ${mixed(N, D)} (${bn(Math.floor(N / D))}টি পুরো রুটি আর ${fr(N % D, D)} অংশ)।`;
    if (K > 1) { m += ` সমতুল: ${fr(N, D)} = ${fr(N + ' × ' + K, D + ' × ' + K)} = ${fr(N * K, D * K)} — রঙ করা অংশের দৈর্ঘ্য একই থাকল!`; stamp('fb'); }
    $('#fb-msg').innerHTML = m;
  };
  [n, d, k].forEach((el) => el.addEventListener('input', render)); render();
});

/* ---------- 1.12 compare ---------- */
part('#cm-svg', () => {
  const PRE = [[5, 7, 3, 4], [1, 8, 3, 16], [5, 8, 7, 12], [6, 7, 7, 9], [9, 25, 7, 20]];
  const svg = $('#cm-svg');
  const render = ([a, b, c, d]) => {
    const L = lcm(b, d), A = a * (L / b), C = c * (L / d);
    const bar = (y, num, col, lab) => { let o = T(60, y + 30, lab, 20, INK); const W = 520, n = Math.min(L, 100);
      for (let j = 0; j < n; j++) o += `<rect x="${100 + (j * W) / n}" y="${y}" width="${W / n}" height="44" fill="${j < (num * n) / L ? col : '#fff'}" stroke="${INK}" stroke-width="${n > 40 ? .3 : 1}"/>`;
      return o + `<rect x="100" y="${y}" width="${W}" height="44" fill="none" stroke="${INK}" stroke-width="2.5"/>`; };
    svg.innerHTML = bar(20, A, SKY, `${bn(a)}/${bn(b)}`) + bar(90, C, GOLD, `${bn(c)}/${bn(d)}`) +
      T(360, 180, `সমহর: ${bn(A)}/${bn(L)} ও ${bn(C)}/${bn(L)}`, 20, PLUM) + T(360, 212, A === C ? 'দুটি সমান' : `${A > C ? `${bn(a)}/${bn(b)}` : `${bn(c)}/${bn(d)}`} বড়`, 20, RED);
    const sym = A > C ? '&gt;' : A < C ? '&lt;' : '=';
    $('#cm-out').innerHTML = `<p><b>আড়াআড়ি গুণ:</b> ${bn(a)} × ${bn(d)} = ${bn(a * d)}, ${bn(c)} × ${bn(b)} = ${bn(c * b)} → ${fr(a, b)} ${sym} ${fr(c, d)}</p><p><b>সমহর:</b> হর ${bn(b)} ও ${bn(d)} এর ল.সা.গু. ${bn(L)} → ${fr(A, L)} ${sym} ${fr(C, L)} (লব বড় যার, সে বড়)।</p>`;
    stamp('cm');
  };
  setupChips($('#cm-presets'), PRE, (p) => `${bn(p[0])}/${bn(p[1])} ও ${bn(p[2])}/${bn(p[3])}`, render);
  render(PRE[0]);
});

/* ---------- 1.14 area grid ---------- */
part('#ag-a', () => {
  const A = $('#ag-a'), B = $('#ag-b'), C = $('#ag-c'), D = $('#ag-d'), svg = $('#ag-svg');
  const render = () => {
    if (+A.value > +B.value) A.value = B.value; if (+C.value > +D.value) C.value = D.value;
    const a = +A.value, b = +B.value, c = +C.value, d = +D.value;
    $('#ag-a-lab').textContent = `${bn(a)}/${bn(b)}`; $('#ag-c-lab').textContent = `${bn(c)}/${bn(d)}`;
    const S = 240, X = 120, Y = 20; let o = '';
    for (let i = 0; i < b; i++) for (let j = 0; j < d; j++) { const on = i < a && j < c; o += `<rect x="${X + (i * S) / b}" y="${Y + S - ((j + 1) * S) / d}" width="${S / b}" height="${S / d}" fill="${on ? LEAF : i < a ? LEAFS : j < c ? GOLDS : '#fff'}" stroke="${INK}" stroke-width="1"/>`; }
    o += `<rect x="${X}" y="${Y}" width="${S}" height="${S}" fill="none" stroke="${INK}" stroke-width="3"/>`;
    o += T(X + S / 2, Y + S + 26, `দৈর্ঘ্য ১ মিটার (${bn(b)} ভাগ, নেওয়া ${bn(a)} ভাগ)`, 13, INK2) + T(X - 12, Y + S / 2, `প্রস্থ (${bn(d)} ভাগ)`, 13, INK2, 'end');
    svg.innerHTML = o;
    const [rn, rd] = red(a * c, b * d);
    $('#ag-out').innerHTML = `মোট ${bn(b * d)}টি ছোট ঘর, গাঢ় ${bn(a * c)}টি → ${fr(a, b)} × ${fr(c, d)} = ${fr(`${bn(a)} × ${bn(c)}`, `${bn(b)} × ${bn(d)}`)} = ${fr(a * c, b * d)}${rn !== a * c ? ` = ${fr(rn, rd)}` : ''} বর্গমিটার`;
    stamp('ag');
  };
  [A, B, C, D].forEach((el) => el.addEventListener('input', render)); render();
});

/* ---------- 1.15 division picture ---------- */
part('#dvf-svg', () => {
  const svg = $('#dvf-svg');
  const draw = (stage) => {
    let o = ''; const S = 56, X = 40, Y = 10;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const dark = c < 3; const hl = stage >= 1 && r === 0 && dark; o += `<rect x="${X + c * S}" y="${Y + r * S * .8}" width="${S}" height="${S * .8}" fill="${hl ? RED : dark ? SKY : '#fff'}" stroke="${INK}" stroke-width="1.5"/>`; }
    o += T(180, 210, stage === 0 ? 'গাঢ় অংশ ১২/২০ = ৩/৫' : 'এক সারির গাঢ় অংশ = ৩/২০ = ৩/৫ এর ১/৪', 16, stage ? RED : SKY);
    if (stage >= 2) o += T(180, 234, '৩/৫ ÷ ৪ = ৩/৫ × ১/৪ = ৩/২০', 16, LEAF);
    svg.innerHTML = o;
  };
  let st = 0; draw(0);
  $('#dvf-step').addEventListener('click', () => { st = (st + 1) % 3; draw(st); if (st === 2) stamp('dvf'); });
});

/* ---------- fraction calculator ---------- */
part('#fc-x', () => {
  const mk = (host, id) => { host.innerHTML = `<input id="${id}w" inputmode="numeric" maxlength="3" aria-label="পূর্ণ অংশ"><span class="stack"><input id="${id}n" inputmode="numeric" maxlength="3" aria-label="লব"><input id="${id}d" inputmode="numeric" maxlength="3" aria-label="হর"></span>`; };
  mk($('#fc-x'), 'fx'); mk($('#fc-y'), 'fy');
  const OPS = ['+', '−', '×', '÷'];
  let op = 0;
  const get = (id) => { const w = +digitsOnly($(`#${id}w`).value) || 0, n = +digitsOnly($(`#${id}n`).value) || 0, d = +digitsOnly($(`#${id}d`).value) || 0; return { w, n, d }; };
  const set = (id, [w, n, d]) => { $(`#${id}w`).value = w ? bn(w) : ''; $(`#${id}n`).value = bn(n); $(`#${id}d`).value = bn(d); };
  const show = (w, n, d) => (w ? bn(w) : '') + fr(n, d);
  const calc = () => {
    const X = get('fx'), Y = get('fy'), out = $('#fc-steps');
    if (!X.d || !Y.d) { out.innerHTML = '<li>হর ০ হতে পারে না — হর লেখো।</li>'; return; }
    const xn = X.w * X.d + X.n, yn = Y.w * Y.d + Y.n, st = [];
    if (X.w || Y.w) st.push(`মিশ্র ভগ্নাংশকে অপ্রকৃত করি: ${show(X.w, X.n, X.d)} = ${fr(xn, X.d)}, ${show(Y.w, Y.n, Y.d)} = ${fr(yn, Y.d)}`);
    let rn, rd;
    if (op < 2) {
      const L = lcm(X.d, Y.d), s = op === 0 ? '+' : '−';
      st.push(`হর ${bn(X.d)} ও ${bn(Y.d)} এর ল.সা.গু. ${bn(L)}: ${fr(xn, X.d)} ${s} ${fr(yn, Y.d)} = ${fr(`${bn(xn)} × ${bn(L / X.d)} ${s} ${bn(yn)} × ${bn(L / Y.d)}`, L)} = ${fr(`${bn(xn * L / X.d)} ${s} ${bn(yn * L / Y.d)}`, L)}`);
      rn = op === 0 ? xn * L / X.d + yn * L / Y.d : xn * L / X.d - yn * L / Y.d; rd = L;
      if (rn < 0) { out.innerHTML = st.map((s) => `<li>${s}</li>`).join('') + '<li>দ্বিতীয় ভগ্নাংশটি বড় — বিয়োগের জন্য বড় থেকে ছোট বিয়োগ করো (ঋণাত্মক সংখ্যা আমরা তৃতীয় অধ্যায়ে শিখব)।</li>'; return; }
      st.push(`= ${fr(rn, rd)}`);
    } else if (op === 2) {
      st.push(`লবে লবে, হরে হরে গুণ: ${fr(xn, X.d)} × ${fr(yn, Y.d)} = ${fr(`${bn(xn)} × ${bn(yn)}`, `${bn(X.d)} × ${bn(Y.d)}`)} = ${fr(xn * yn, X.d * Y.d)}`);
      rn = xn * yn; rd = X.d * Y.d;
    } else {
      if (!yn) { out.innerHTML = '<li>শূন্য দিয়ে ভাগ করা যায় না।</li>'; return; }
      st.push(`${fr(yn, Y.d)} এর বিপরীত ভগ্নাংশ ${fr(Y.d, yn)}; তাই ${fr(xn, X.d)} ÷ ${fr(yn, Y.d)} = ${fr(xn, X.d)} × ${fr(Y.d, yn)} = ${fr(xn * Y.d, X.d * yn)}`);
      rn = xn * Y.d; rd = X.d * yn;
    }
    const [a, b] = red(rn, rd);
    if (a !== rn) st.push(`লঘিষ্ঠ আকারে (লব ও হরকে ${bn(rn / a)} দিয়ে ভাগ): ${fr(a, b)}`);
    out.innerHTML = st.map((s) => `<li>${s}</li>`).join('') + `<li class="final">উত্তর: ${mixed(a, b)}</li>`;
    stamp('fc');
  };
  setupSeg($('#fc-op'), OPS, (i) => { op = i; calc(); });
  const PRE = [{ x: [5, 2, 7], y: [1, 3, 14], op: 0 }, { x: [5, 2, 7], y: [1, 3, 14], op: 1 }, { x: [5, 2, 7], y: [1, 3, 14], op: 2 }, { x: [5, 2, 7], y: [1, 3, 14], op: 3 }, { x: [2, 3, 13], y: [1, 5, 26], op: 0 }, { x: [2, 3, 7], y: [3, 2, 5], op: 2 }, { x: [3, 5, 12], y: [2, 3, 8], op: 3 }];
  setupChips($('#fc-presets'), PRE, (p) => `${p.x[0] ? bn(p.x[0]) : ''} ${bn(p.x[1])}/${bn(p.x[2])} ${OPS[p.op]} ${p.y[0] ? bn(p.y[0]) : ''} ${bn(p.y[1])}/${bn(p.y[2])}`, (p) => { set('fx', p.x); set('fy', p.y); op = p.op; $$('#fc-op button').forEach((b, i) => b.setAttribute('aria-selected', i === op)); calc(); });
  set('fx', PRE[0].x); set('fy', PRE[0].y);
  $$('#fc-x input, #fc-y input').forEach((el) => el.addEventListener('input', () => { clearPressed($('#fc-presets')); calc(); }));
  calc();
});

/* ---------- 1.16–1.18 fraction GCD/LCM ---------- */
part('#fg-out', () => {
  const PRE = [
    { f: [[0, 4, 5], [0, 8, 15], [0, 2, 3]], note: 'বইয়ের উদাহরণ' },
    { f: [[0, 1, 4], [0, 3, 16], [0, 9, 20]], note: 'বইয়ের উদাহরণ' },
    { f: [[0, 5, 32], [0, 7, 80], [5, 7, 16]], note: 'উদাহরণ ৫: বৃহত্তম সংখ্যা যা দিয়ে ভাগ করলে পূর্ণসংখ্যা হয় → গ.সা.গু.' },
    { f: [[7, 1, 5], [2, 22, 25], [5, 19, 25]], note: 'উদাহরণ ৬: ক্ষুদ্রতম সংখ্যা যা এদের দ্বারা বিভাজ্য → ল.সা.গু.' },
    { f: [[2, 1, 2], [3, 1, 3]], note: 'অনুশীলনী ১.৫, প্রশ্ন ৪(ক)' },
  ];
  const render = (p) => {
    const fs = p.f.map(([w, n, d]) => red(w * d + n, d));
    const ns = fs.map((x) => x[0]), ds = fs.map((x) => x[1]);
    const conv = p.f.some((x) => x[0]) ? `<div class="fg-row">অপ্রকৃত ও লঘিষ্ঠ আকারে: ${p.f.map(([w, n, d], i) => `${w ? bn(w) : ''}${fr(n, d)} = ${fr(fs[i][0], fs[i][1])}`).join(', ')}</div>` : '';
    const gN = gcdA(ns), lD = lcmA(ds), lN = lcmA(ns), gD = gcdA(ds);
    $('#fg-out').innerHTML = `<p class="small muted">${p.note}</p>${conv}` +
      `<div class="fg-row"><b>গ.সা.গু.</b> = ${fr('লব ' + ns.map(bn).join(', ') + ' এর গ.সা.গু.', 'হর ' + ds.map(bn).join(', ') + ' এর ল.সা.গু.')} = ${fr(gN, lD)}${gcd(gN, lD) > 1 ? ' = ' + fr(...red(gN, lD)) : ''}</div>` +
      `<div class="fg-row"><b>ল.সা.গু.</b> = ${fr('লব ' + ns.map(bn).join(', ') + ' এর ল.সা.গু.', 'হর ' + ds.map(bn).join(', ') + ' এর গ.সা.গু.')} = ${fr(lN, gD)} = ${mixed(lN, gD)}</div>`;
    stamp('fg');
  };
  setupChips($('#fg-presets'), PRE, (p) => p.f.map(([w, n, d]) => `${w ? bn(w) + ' ' : ''}${bn(n)}/${bn(d)}`).join(', '), render);
  render(PRE[0]);
});

/* ---------- 1.19 BODMAS stepper ---------- */
part('#bodmas-row', () => {
  $('#bodmas-row').innerHTML = [['B', 'বন্ধনী'], ['O', 'এর'], ['D', 'ভাগ'], ['M', 'গুণ'], ['A', 'যোগ'], ['S', 'বিয়োগ']].map(([l, b]) => `<span><b>${l}</b>${b}</span>`).join('<span style="background:none;color:#5b6478;min-width:0">→</span>');
  const f = fr, H = (s) => `<span class="hl">${s}</span>`, N = (s) => `<span class="new">${s}</span>`;
  const EX = [
    [
      [`১${f(3, 4)} − ${f(3, 4)} এর ${f(1, 3)} ÷ ${f(5, 8)} − ৩${f(1, 2)} + ২${f(1, 4)}`, 'বন্ধনী নেই। আগে মিশ্র ভগ্নাংশগুলোকে অপ্রকৃত করি।'],
      [`${N(f(7, 4))} − ${H(`${f(3, 4)} এর ${f(1, 3)}`)} ÷ ${f(5, 8)} − ${N(f(7, 2))} + ${N(f(9, 4))}`, 'এবার "এর" (O): ৩/৪ × ১/৩ = ১/৪।'],
      [`${f(7, 4)} − ${H(`${N(f(1, 4))} ÷ ${f(5, 8)}`)} − ${f(7, 2)} + ${f(9, 4)}`, 'তারপর ভাগ (D): ১/৪ × ৮/৫ = ২/৫।'],
      [`${f(7, 4)} − ${N(f(2, 5))} − ${f(7, 2)} + ${f(9, 4)}`, 'এখন যোগ-বিয়োগ: হর ৪, ৫, ২, ৪ এর ল.সা.গু. ২০।'],
      [`${f('৩৫ − ৮ − ৭০ + ৪৫', 20)}`, 'যোগগুলো আলাদা আর বিয়োগগুলো আলাদা করি: (৩৫ + ৪৫) − (৮ + ৭০)।'],
      [`${f('৮০ − ৭৮', 20)} = ${f(2, 20)} = ${N(f(1, 10))}`, 'উত্তর: ১/১০ (বইয়ের উদাহরণ ৭)।'],
    ],
    [
      [`${f(3, 5)}[৪ − ${f(1, 4)}{৪ − ${f(2, 5)}${H(`(৪ − ${f(1, 2)} − ${f(1, 6)})`)}}]`, 'প্রথমে প্রথম বন্ধনী ( ): ল.সা.গু. ৬ নিয়ে (২৪ − ৩ − ১)/৬ = ২০/৬ = ১০/৩।'],
      [`${f(3, 5)}[৪ − ${f(1, 4)}{৪ − ${H(`${f(2, 5)} × ${N(f(10, 3))}`)}}]`, 'বন্ধনীর আগে চিহ্ন ছিল না → "এর", অর্থাৎ গুণ: ২/৫ × ১০/৩ = ৪/৩।'],
      [`${f(3, 5)}[৪ − ${f(1, 4)}${H(`{৪ − ${N(f(4, 3))}}`)}]`, 'এবার দ্বিতীয় বন্ধনী { }: ৪ − ৪/৩ = (১২ − ৪)/৩ = ৮/৩।'],
      [`${f(3, 5)}[৪ − ${H(`${f(1, 4)} × ${N(f(8, 3))}`)}]`, '"এর": ১/৪ × ৮/৩ = ২/৩।'],
      [`${f(3, 5)}${H(`[৪ − ${N(f(2, 3))}]`)}`, 'তৃতীয় বন্ধনী [ ]: ৪ − ২/৩ = ১০/৩।'],
      [`${f(3, 5)} × ${N(f(10, 3))} = ${N('২')}`, 'শেষ গুণ: ৩/৫ × ১০/৩ = ৩০/১৫ = ২। উত্তর: ২ (বইয়ের উদাহরণ ৮)।'],
    ],
  ];
  let ex = 0, k = 0;
  const show = () => { const [e, n] = EX[ex][k]; $('#bd-expr').innerHTML = e; $('#bd-note').textContent = n; $('#bd-next').disabled = k >= EX[ex].length - 1; if (k >= EX[ex].length - 1) stamp('bd'); };
  setupSeg($('#bd-ex'), ['উদাহরণ ৭', 'উদাহরণ ৮ (বন্ধনী)'], (i) => { ex = i; k = 0; show(); });
  $('#bd-next').addEventListener('click', () => { k++; show(); });
  $('#bd-reset').addEventListener('click', () => { k = 0; show(); });
  show();
});

/* ---------- 1.20–1.23 decimal ledger ---------- */
part('#dc-inputs', () => {
  const OPS = ['যোগ', 'বিয়োগ', 'গুণ', 'ভাগ'];
  const DEF = [['10.5', '2.08', '16.745'], ['23.657', '1.71'], ['0.0657', '.75'], ['808.9', '25']];
  let op = 0;
  const parse = (s) => { s = latin(s).trim(); if (!/^\d*\.?\d*$/.test(s) || !/\d/.test(s)) return null; const [i = '', f = ''] = s.split('.'); return { i: i.replace(/^0+(?=\d)/, '') || '0', f }; };
  const toBig = (p, m) => BigInt((p.i + p.f.padEnd(m, '0')) || '0');
  const fmt = (big, m) => { let s = big.toString(); if (m === 0) return s; s = s.padStart(m + 1, '0'); return s.slice(0, -m) + '.' + s.slice(-m); };
  const spans = (str, padFrom = Infinity) => str.split('').map((c, i) => c === '.' ? '<span class="dot">.</span>' : `<span class="${i >= padFrom ? 'pad' : ''}">${bn(c)}</span>`).join('');
  const inputs = () => $$('#dc-inputs input').map((el) => el.value);
  const build = () => { $('#dc-inputs').innerHTML = DEF[op].map((v, i) => `<label class="inp">${op === 3 ? (i ? 'ভাজক' : 'ভাজ্য') : op === 1 ? (i ? 'বিয়োজ্য' : 'বিয়োজন') : `সংখ্যা ${bn(i + 1)}`}: <input inputmode="decimal" value="${bn(v)}"></label>`).join(''); $('#dc-board').innerHTML = ''; $('#dc-notes').innerHTML = ''; };
  const go = () => {
    const ps = inputs().map(parse), board = $('#dc-board'), notes = $('#dc-notes');
    if (ps.some((p) => !p)) { board.innerHTML = ''; notes.innerHTML = '<li>ঠিকভাবে দশমিক সংখ্যা লেখো (যেমন ১২.৫)।</li>'; return; }
    let h = '', nt = [];
    if (op < 2) {
      const m = Math.max(...ps.map((p) => p.f.length)), W = Math.max(...ps.map((p) => p.i.length));
      ps.forEach((p, i) => { const s = p.i + (m ? '.' + p.f.padEnd(m, '0') : ''); h += `<div class="dc-line"><span class="op">${i === ps.length - 1 ? (op ? '−' : '+') : ''}</span>${'<span></span>'.repeat(W - p.i.length + 1)}${spans(s, p.i.length + 1 + p.f.length)}</div>`; });
      const bigs = ps.map((p) => toBig(p, m));
      const r = op === 0 ? bigs.reduce((a, b) => a + b, 0n) : bigs[0] - bigs[1];
      if (r < 0n) { notes.innerHTML = '<li>বিয়োজ্য বড় হয়ে গেছে — বড় সংখ্যা থেকে ছোটটি বিয়োগ করো।</li>'; board.innerHTML = h; return; }
      const rs = fmt(r, m), ri = rs.split('.')[0].length;
      h += `<div class="dc-line res"><span class="op"></span>${'<span></span>'.repeat(Math.max(0, W - ri + 1))}${spans(rs)}</div>`;
      nt = [`দশমিক বিন্দুগুলো (লাল) নিচে নিচে সাজালাম।`, `খালি ঘরে সোনালি শূন্য বসিয়ে সবার দশমিকের পর ${bn(m)}টি করে অঙ্ক করলাম।`, `তারপর সাধারণ ${OPS[op]}ের মতো ${OPS[op]} করলাম: ফল ${bn(rs)}।`];
    } else if (op === 2) {
      const [a, b] = ps, ia = BigInt(a.i + a.f), ib = BigInt(b.i + b.f), m = a.f.length + b.f.length, r = ia * ib;
      const rs = fmt(r, m);
      h = `<div class="dc-line"><span class="op"></span>${spans(ia.toString())}</div><div class="dc-line"><span class="op">×</span>${spans(ib.toString())}</div><div class="dc-line res"><span class="op"></span>${spans(r.toString())}</div><div class="dc-line res"><span class="op">=</span>${spans(rs.replace(/^0\./, '.'))}</div>`;
      nt = [`দশমিক বিন্দু বাদ দিয়ে (আর সর্ববামের শূন্য বাদ দিয়ে) সাধারণ গুণ: ${bn(ia)} × ${bn(ib)} = ${bn(r)}।`, `গুণ্যে দশমিকের পর ${bn(a.f.length)}টি, গুণকে ${bn(b.f.length)}টি — মোট ${bn(m)}টি অঙ্ক।`, `গুণফলের ডান দিক থেকে ${bn(m)} অঙ্কের বামে বিন্দু বসালাম${r.toString().length <= m ? ' (দরকারি শূন্য বসিয়ে)' : ''}: ${bn(rs.replace(/^0\./, '.'))}।`];
    } else {
      let [a, b] = ps; const s = b.f.length;
      if (BigInt(b.i + b.f) === 0n) { notes.innerHTML = '<li>শূন্য দিয়ে ভাগ করা যায় না।</li>'; return; }
      if (s) { nt.push(`ভাজকে দশমিক আছে, তাই ভাজ্য ও ভাজক দুটিকেই ${bn(10 ** s)} দিয়ে গুণ করলাম।`); }
      const dvs = BigInt(b.i + b.f);
      const af = a.f.padEnd(s, '0'); const newI = (a.i + af.slice(0, s)).replace(/^0+(?=\d)/, ''), newF = af.slice(s);
      let rem = 0n, q = '', steps = 0; const digs = newI.split(''); let pointAt = -1;
      const all = [...digs, ...newF.split('')];
      for (let i = 0; i < all.length || (rem && steps < 8); i++) {
        if (i === digs.length) { pointAt = q.length; }
        const d = i < all.length ? BigInt(all[i]) : 0n; if (i >= all.length) steps++;
        rem = rem * 10n + d; q += (rem / dvs).toString(); rem %= dvs;
      }
      if (pointAt < 0) pointAt = q.length;
      let qs = q.slice(0, pointAt).replace(/^0+(?=\d)/, '') + (pointAt < q.length ? '.' + q.slice(pointAt) : '');
      h = `<div class="dc-line"><span class="op"></span>${spans(newI + (newF ? '.' + newF : ''))}<span class="op">÷</span>${spans(dvs.toString())}</div><div class="dc-line res"><span class="op">=</span>${spans(qs)}</div>`;
      nt.push('পূর্ণ সংখ্যার মতো ভাগ করলাম।', 'পূর্ণ অংশের ভাগ শেষ হতেই ভাগফলে দশমিক বিন্দু বসালাম — এখন দশমাংশ ভাগ হচ্ছে।', `প্রতিটি ভাগশেষের ডানে ০ বসিয়ে ভাগ চালালাম${rem ? ' (৮ ঘর পর্যন্ত দেখানো হলো, ভাগ শেষ হয়নি)' : ''}। ভাগফল ${bn(qs)}।`);
    }
    board.innerHTML = h; notes.innerHTML = nt.map((s) => `<li>${s}</li>`).join('');
    stamp('dc');
  };
  setupSeg($('#dc-op'), OPS, (i) => { op = i; build(); go(); });
  $('#dc-go').addEventListener('click', go);
  build(); go();

  // receipt
  $('#rc-play').addEventListener('click', async (e) => {
    const btn = e.currentTarget, t = $('#rc-table'); btn.disabled = true;
    t.classList.add('writing'); const rows = $$('tbody tr', t); rows.forEach((r) => r.classList.remove('on'));
    for (const r of rows) { await sleep(550); r.classList.add('on'); }
    await sleep(300); t.classList.remove('writing'); btn.disabled = false; stamp('rc');
  });
});

/* ---------- activity: GCD/LCM race ---------- */
part('#race-ask', () => {
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const makeQ = () => {
    const isG = Math.random() < .5, three = Math.random() < .35;
    let nums;
    for (;;) { const g = rnd(2, 9); nums = Array.from({ length: three ? 3 : 2 }, () => g * rnd(2, Math.floor(99 / g))); if (new Set(nums).size === nums.length && nums.every((v) => v >= 10 && v <= 99) && (isG || lcmA(nums) <= 2000)) break; }
    const ans = isG ? gcdA(nums) : lcmA(nums);
    const opts = new Set([ans]);
    const cands = isG ? [ans * 2, Math.max(1, ans / 2 | 0), ans + 1, ans * 3, 1, Math.min(...nums)] : [ans * 2, ans / 2, nums.reduce((a, b) => a * b, 1), ans + Math.min(...nums), Math.max(...nums)];
    for (const c of shuffle(cands)) { if (opts.size >= 4) break; if (Number.isInteger(c) && c > 0) opts.add(c); }
    while (opts.size < 4) opts.add(ans + opts.size * 2);
    return { text: `${nums.map(bn).join(', ')} এর ${isG ? 'গ.সা.গু.' : 'ল.সা.গু.'} কত?`, ans, opts: shuffle([...opts]) };
  };
  let qi = 0, right = 0, t0 = 0, timer = null, cur = null;
  const ask = () => {
    if (qi >= 10) { clearInterval(timer); const sec = (performance.now() - t0) / 1000; $('#race-ask').textContent = 'শেষ!'; $('#race-opts').innerHTML = ''; $('#race-msg').innerHTML = `${icon('trophy')} ১০টির মধ্যে ${bn(right)}টি ঠিক, সময় ${bn(sec.toFixed(1))} সেকেন্ড। আবার চেষ্টা করে সময় কমাও!`; $('#race-start').disabled = false; $('#race-start').textContent = 'আবার শুরু'; if (right >= 7) stamp('race'); return; }
    cur = makeQ(); $('#race-q').textContent = `প্রশ্ন ${bn(qi + 1)} / ১০`; $('#race-ask').textContent = cur.text;
    $('#race-opts').innerHTML = cur.opts.map((o) => `<button type="button" data-v="${o}">${bn(o)}</button>`).join('');
    $$('#race-opts button').forEach((b) => b.addEventListener('click', async () => {
      if ($('#race-opts').dataset.lock) return; $('#race-opts').dataset.lock = '1';
      const ok = +b.dataset.v === cur.ans; if (ok) right++;
      b.classList.add(ok ? 'right' : 'wrong'); if (!ok) $(`#race-opts button[data-v="${cur.ans}"]`).classList.add('right');
      $('#race-score').textContent = `ঠিক ${bn(right)}`;
      await sleep(ok ? 350 : 900); delete $('#race-opts').dataset.lock; qi++; ask();
    }));
  };
  $('#race-start').addEventListener('click', (e) => {
    e.currentTarget.disabled = true; qi = 0; right = 0; $('#race-msg').textContent = ''; $('#race-score').textContent = 'ঠিক ০';
    t0 = performance.now(); clearInterval(timer); timer = setInterval(() => { $('#race-time').textContent = `${bn(((performance.now() - t0) / 1000).toFixed(1))} সেকেন্ড`; }, 100);
    ask();
  });
});

/* ---------- CQ figure: pole in pond ---------- */
part('#cq-fig', () => {
  const svg = $('#cq-fig');
  const X = 250, top = 14, bot = 206, len = bot - top, mud = len * .36, water = len * .35;
  svg.innerHTML = `<rect x="0" y="${bot - mud}" width="520" height="${mud}" fill="#8a6a45"/><rect x="0" y="${bot - mud - water}" width="520" height="${water}" fill="#7fb3dc" opacity=".8"/>` +
    `<rect x="${X - 7}" y="${top}" width="14" height="${len}" rx="4" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>` +
    T(X + 24, top + (len - mud - water) / 2 + 6, 'পানির উপরে ২৯ মিটার', 16, INK, 'start') + T(X + 24, bot - mud - water / 2 + 6, 'পানিতে ৭/২০ অংশ', 16, '#123', 'start') + T(X + 24, bot - mud / 2 + 6, 'কাদায় ৯/২৫ অংশ', 16, '#fff', 'start');
});

/* ---------- MCQ ---------- */
part('#mcq', () => {
  let grid = ''; for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) grid += `<rect x="${c * 22}" y="${r * 14}" width="22" height="14" fill="#fff" stroke="${INK}"/>`;
  const fig = `<br><svg viewBox="-2 -2 92 88" width="110" height="105" role="img" aria-label="বর্গাকার চিত্র: ৪টি কলাম ও ৬টি সারি">${grid}</svg>`;
  const Q = [
    { q: 'নিচের কোনটি পরস্পর সহমৌলিক?', options: ['১২, ১৮', '১৯, ৩৮', '২২, ২৭', '২৮, ৩৫'], answer: 2, explain: '২২ = ২ × ১১, ২৭ = ৩ × ৩ × ৩ — সাধারণ গুণনীয়ক শুধু ১। (৩৮ = ২ × ১৯, তাই ১৯ ও ৩৮ সহমৌলিক নয়।)' },
    { q: '১২, ১৮ এবং ৪৮ এর গ.সা.গু. কত?', options: ['৩', '৬', '৮', '১২'], answer: 1, explain: '১২ = ২×২×৩, ১৮ = ২×৩×৩, ৪৮ = ২×২×২×২×৩ → সাধারণ ২ × ৩ = ৬।' },
    { q: 'এক অঙ্কের স্বাভাবিক সংখ্যাগুলোর মধ্যে — (i) মৌলিক সংখ্যা ৪টি (ii) যৌগিক সংখ্যা ৪টি (iii) বিজোড় সংখ্যা ৫টি। নিচের কোনটি সঠিক?', options: ['i ও ii', 'i ও iii', 'ii ও iii', 'i, ii ও iii'], answer: 3, explain: 'মৌলিক ২, ৩, ৫, ৭; যৌগিক ৪, ৬, ৮, ৯; বিজোড় ১, ৩, ৫, ৭, ৯ — তিনটিই সঠিক।' },
    { q: `চিত্রের বর্গটি কয়টি সমান আয়তক্ষেত্রে বিভক্ত হয়েছে?${fig}`, options: ['১টি', '৪টি', '৬টি', '২৪টি'], answer: 3, explain: '৪টি কলাম × ৬টি সারি = ২৪টি আয়তক্ষেত্র।' },
    { q: 'ওপরের চিত্রে প্রত্যেক আয়তক্ষেত্র বর্গটির কত অংশ?', options: ['১/৪ অংশ', '১/৬ অংশ', '১/৮ অংশ', '১/২৪ অংশ'], answer: 3, explain: '২৪টি সমান অংশের একটি = ১/২৪।' },
    { q: '১ বিলিয়ন সমান কত?', options: ['১০ লক্ষ', '১০ কোটি', '১০০ কোটি', '১০০০ কোটি'], answer: 2, explain: '১ বিলিয়ন = ১০০ কোটি; আর ১ মিলিয়ন = ১০ লক্ষ।' },
    { q: '৪৭৫□২ সংখ্যাটি ৩ দ্বারা বিভাজ্য হলে □ এর স্থানে কোনটি বসবে?', options: ['১', '২', '৩', '৪'], answer: 2, explain: '৪ + ৭ + ৫ + ২ = ১৮; □ = ০, ৩, ৬ বা ৯ হলে যোগফল ৩ দিয়ে বিভাজ্য। বিকল্পে আছে ৩।' },
    { q: '৫/৭ ও ৩/৪ এর মধ্যে কোনটি সত্য?', options: ['৫/৭ > ৩/৪', '৫/৭ < ৩/৪', '৫/৭ = ৩/৪', 'তুলনা করা যায় না'], answer: 1, explain: '৫ × ৪ = ২০ এবং ৩ × ৭ = ২১; ২০ < ২১ তাই ৫/৭ < ৩/৪ (সমহরে ২০/২৮ < ২১/২৮)।' },
    { q: '৩/৫ ÷ ৪ = ?', options: ['১২/৫', '৩/২০', '৪/১৫', '৩/৯'], answer: 1, explain: '৪ এর বিপরীত ভগ্নাংশ ১/৪; ৩/৫ × ১/৪ = ৩/২০।' },
    { q: '০.০৬৫৭ × .৭৫ = ?', options: ['.৪৯২৭৫', '.০৪৯২৭৫', '৪.৯২৭৫', '.০০৪৯২৭৫'], answer: 1, explain: '৬৫৭ × ৭৫ = ৪৯২৭৫; দশমিকের পর মোট ৪ + ২ = ৬টি অঙ্ক → .০৪৯২৭৫।' },
  ];
  mcqQuiz($('#mcq'), Q, { onScore: (s, a, n) => { $('#score-pill').textContent = `স্কোর: ${bn(s)} / ${bn(n)}`; if (a === n && s >= 7) stamp('quiz'); } });
});

armed = true;

/* ---------- video scene (lazy) ---------- */
whenVisible($('#player'), async () => {
  await loadScript(CDN.gsap);
  const { initScene } = await import('./scene.js');
  initScene({ gsap: window.gsap, reduced: RM });
});
