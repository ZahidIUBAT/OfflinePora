// Class 9–10 Vocational · Computer Application-2 · Section 8 · ইকুয়েশন এডিটরের ব্যবহার
// Theme: মোজাইক টালির মেঝে — ivory paper, grout cream, terracotta / teal / gold tiles, slate ink.
// Each template is a tile; the mock builder places tiles in a row and KaTeX shows the result.
// Interactives: tile floor (hero), rule sorter, fence stepper, mock builder, fraction/radical preview,
// script cards + typing drill stepper, summation check (table + Chart.js, corrected formula), integral toggles,
// bar / De Morgan truth table, labeled arrow atom count, set-region chooser, matrix editor, 10 MCQ (ours).
import { toBn, progressBar, reveal, whenVisible, mcqQuiz, store } from '../../../../../../shared/js/lesson-kit.js';
// New kit functions via the namespace: an old cached lesson-kit.js then only means no progress saving, not a dead page.
import * as kit from '../../../../../../shared/js/lesson-kit.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
// Lessons are split into separate pages: each block runs only when its part is on this page.
const part = (sel, fn) => { if ($(sel)) fn(); };
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const CDN = {
  katex: 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js',
  chart: 'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js',
};
const loaded = {};
const loadScript = (src) => (loaded[src] ||= new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = res; s.onerror = rej; document.head.append(s); }));
const ensureKatex = () => loadScript(CDN.katex);

// Render LaTeX into an element; the source text stays visible if KaTeX cannot load.
const tex = (el, src, display = true) => {
  if (!el) return;
  el.textContent = src;
  ensureKatex().then(() => { if (window.katex) window.katex.render(src, el, { throwOnError: false, displayMode: display }); }).catch(() => {});
};
const N = (v) => toBn(v);

progressBar('#c4623a');
reveal();

/* ---------- checks (lesson completion: one per finished check) ---------- */
let armed = false;
const DONE_KEY = 'porashona-ca2-8-checks';
const donePart = new Set(store.get(DONE_KEY, []));
const paintBadge = () => { const el = $('#level-txt'); if (el) el.textContent = `সাজানো হয়েছে: ${toBn(donePart.size)} টি`; };
// lesson completion (lesson-kit): report awarded points
const stamp = (key, ...rest) => { const r = stampBase(key, ...rest); if (armed) kit.point?.(key); return r; };
const stampBase = (key) => {
  if (!armed || !key || donePart.has(key)) return;
  donePart.add(key); store.set(DONE_KEY, [...donePart]); paintBadge();
};

// every .tex-inline span in the prose becomes KaTeX (inline)
$$('.tex-inline').forEach((el) => tex(el, el.textContent.trim(), false));

/* ---------- intro: tile floor ---------- */
part('#tile-go', function tileFloor() {
  const btn = $('#tile-go');
  const reset = $('#tile-reset');
  const tiles = $$('.tile');
  let timer = null;
  const showAll = (on) => tiles.forEach((t) => t.classList.toggle('is-on', on));
  btn.addEventListener('click', () => {
    if (btn.disabled) return;
    btn.disabled = true;
    showAll(false);
    let i = 0;
    const step = () => {
      if (i < tiles.length) { tiles[i].classList.add('is-on'); i++; timer = setTimeout(step, reduce ? 0 : 320); }
      else { btn.disabled = false; stamp('intro'); }
    };
    step();
  });
  reset.addEventListener('click', () => { clearTimeout(timer); btn.disabled = false; showAll(false); });
});

/* ---------- rules: sorter ---------- */
const RULES = [
  { q: 'বইয়ের নিয়ম ১: টেমপ্লেট (যেমন ভগ্নাংশ, যোগফল) কোন রো থেকে বসাবে?', opts: ['উপরের রো', 'নিচের রো', 'কীবোর্ড'], answer: 1, why: 'টেমপ্লেট নিচের রো-তে থাকে।' },
  { q: 'বইয়ের নিয়ম ২: সিম্বল (যেমন ∈, ∞, α) কোন রো থেকে বসাবে?', opts: ['নিচের রো', 'উপরের রো', 'কীবোর্ড'], answer: 1, why: 'সিম্বল উপরের রো-তে থাকে।' },
  { q: 'বইয়ের নিয়ম ৩: x বা n-এর মতো লেখা কীভাবে বসাবে?', opts: ['টেমপ্লেট থেকে', 'উপরের রো থেকে', 'কীবোর্ড থেকে টাইপ করে'], answer: 2, why: 'লেখা কীবোর্ড থেকে টাইপ করা হয়।' },
  { q: 'বইয়ের নিয়ম ৪: ইকুয়েশন শেষ হলে কী করবে?', opts: ['Ctrl + Z চাপবে', 'ইকুয়েশনের বাইরে ফাঁকা জায়গায় ক্লিক করবে', 'ফাইল বন্ধ করবে'], answer: 1, why: 'বাইরে ক্লিক করলে ইকুয়েশন মোড থেকে বের হওয়া যায়।' },
];
part('#rule-sorter', function ruleSorter() {
  const host = $('#rule-sorter');
  const done = new Set();
  RULES.forEach((r, ri) => {
    const card = document.createElement('div');
    card.className = 'rule-card';
    card.innerHTML = `<p><strong>${N(ri + 1)}।</strong> ${r.q}</p><div class="choices"></div><p class="rule-result" aria-live="polite"></p>`;
    const box = $('.choices', card);
    const res = $('.rule-result', card);
    r.opts.forEach((o, oi) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = o;
      b.addEventListener('click', () => {
        if (done.has(ri)) return;
        const right = oi === r.answer;
        b.classList.add(right ? 'is-right' : 'is-wrong');
        if (right) {
          done.add(ri);
          res.className = 'rule-result ok';
          res.textContent = `ঠিক। ${r.why}`;
          [...box.children].forEach((x) => { x.disabled = true; });
          if (done.size === RULES.length) stamp('rules');
        } else {
          res.className = 'rule-result no';
          res.textContent = 'ভুল। আবার চেষ্টা করো।';
        }
      });
      box.append(b);
    });
    host.append(card);
  });
});

/* ---------- rules: fence stepper (f(x) = x^2) ---------- */
const FENCE = [
  { tex: '\\left(\\square\\right)', text: 'নিচের রো-এর প্রথম কলাম থেকে Fence Templates → Parentheses বাছো। ফাঁকা বন্ধনী আসে।' },
  { tex: '\\left(x\\right)', text: 'বন্ধনীর ভিতরে x টাইপ করো।' },
  { tex: 'f\\left(x\\right)', text: 'বন্ধনীর আগে f টাইপ করো।' },
  { tex: 'f\\left(x\\right)=x^{2}', text: '= টাইপ করো, তারপর x-এর পর সূচক (Script) বসিয়ে ছোট ঘরে 2 লেখো। বাইরে ক্লিক করলে ইকুয়েশন শেষ।' },
];
part('#fence-step', function fenceStepper() {
  let i = 0;
  const show = () => {
    tex($('#fence-show'), FENCE[i].tex);
    $('#fence-text').textContent = `${N(i + 1)}/${N(FENCE.length)}। ${FENCE[i].text}`;
    $('#fence-prev').disabled = i === 0;
    $('#fence-next').textContent = i === FENCE.length - 1 ? 'শেষ' : 'পরের ধাপ';
  };
  $('#fence-prev').addEventListener('click', () => { if (i > 0) { i--; show(); } });
  $('#fence-next').addEventListener('click', () => {
    if (i < FENCE.length - 1) { i++; show(); if (i === FENCE.length - 1) stamp('fence'); }
  });
  show();
});

/* ---------- builder: mock equation editor ---------- */
const STRUCT = {
  bracket: { label: 'বন্ধনী', slots: ['ভিতরের অংশ'], tex: (s) => `\\left(${s[0]}\\right)` },
  frac: { label: 'ভগ্নাংশ', slots: ['লব', 'হর'], tex: (s) => `\\frac{${s[0]}}{${s[1]}}` },
  radical: { label: 'বর্গমূল', slots: ['ভিতরের মান'], tex: (s) => `\\sqrt{${s[0]}}` },
  script: { label: 'সূচক', slots: ['মূল', 'ঘাত (উপরে)'], tex: (s) => `{${s[0]}}^{${s[1]}}` },
  integral: { label: 'ইন্টিগ্রাল', slots: ['নিম্ন সীমা', 'উর্ধ্ব সীমা', 'ফাংশন'], tex: (s) => `\\int_{${s[0]}}^{${s[1]}} ${s[2]}\\,dx` },
  sum: { label: 'যোগফল', slots: ['নিম্ন সীমা', 'উর্ধ্ব সীমা', 'সাধারণ পদ'], tex: (s) => `\\sum_{${s[0]}}^{${s[1]}} ${s[2]}` },
};
const blocks = [];
const cleanSlot = (v) => (v && v.trim() ? v.trim() : '\\square');
const blockTex = (b) => STRUCT[b.type].tex(b.vals.map(cleanSlot));
part('#tray', function builder() {
  const tray = $('#tray');
  const canvas = $('#canvas');
  const preview = $('#preview');
  const src = $('#preview-src');
  const empty = $('#canvas-empty');

  const refresh = () => {
    const all = blocks.map(blockTex).join(' \; ');
    tex(preview, blocks.length ? all : '\\text{ফাঁকা}', true);
    src.textContent = blocks.length ? `LaTeX: ${all}` : '';
    if (empty) empty.hidden = blocks.length > 0;
    if (blocks.length >= 3) stamp('builder');
  };
  const drawBlocks = () => {
    $$('.blk', canvas).forEach((x) => x.remove());
    blocks.forEach((b, idx) => {
      const d = document.createElement('div');
      d.className = 'blk';
      const s = STRUCT[b.type];
      d.innerHTML = `<div class="blk-head"><span>${N(idx + 1)}। ${s.label}</span><button class="blk-del" type="button">মুছো</button></div><div class="blk-slots"></div>`;
      const slots = $('.blk-slots', d);
      s.slots.forEach((name, si) => {
        const lab = document.createElement('label');
        lab.className = 'fld';
        lab.innerHTML = `${name} <input type="text" maxlength="24" placeholder="${name}">`;
        const inp = $('input', lab);
        inp.value = b.vals[si] || '';
        inp.addEventListener('input', () => { b.vals[si] = inp.value; refresh(); });
        slots.append(lab);
      });
      $('.blk-del', d).addEventListener('click', () => { blocks.splice(idx, 1); drawBlocks(); refresh(); });
      canvas.append(d);
    });
  };
  Object.keys(STRUCT).forEach((k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pick';
    b.textContent = `+ ${STRUCT[k].label}`;
    b.addEventListener('click', () => {
      blocks.push({ type: k, vals: [] });
      drawBlocks(); refresh();
    });
    tray.append(b);
  });
  $('#canvas-clear').addEventListener('click', () => { blocks.length = 0; drawBlocks(); refresh(); });
  refresh();
});

/* ---------- fraction and radical ---------- */
part('#fr-out', function fractionPreview() {
  const seen = new Set();
  const num = $('#fr-num'), den = $('#fr-den');
  let variant = 'stack';
  const build = () => {
    const a = num.value.trim() || '\\square', b = den.value.trim() || '\\square';
    if (variant === 'stack') return `\\frac{${a}}{${b}}`;
    if (variant === 'slash') return `{${a}}/{${b}}`;
    return `\\tfrac{${a}}{${b}}`;
  };
  const paint = () => { const t = build(); tex($('#fr-out'), t, true); $('#fr-src').textContent = `LaTeX: ${t}`; };
  $$('.variant-row .pick').forEach((b) => b.addEventListener('click', () => {
    $$('.variant-row .pick').forEach((x) => x.classList.toggle('is-on', x === b));
    variant = b.dataset.v;
    seen.add(variant);
    if (seen.size >= 3) stamp('fraction');
    paint();
  }));
  [num, den].forEach((i) => i.addEventListener('input', paint));
  paint();
});
part('#rd-out', function radicalPreview() {
  const inp = $('#rd-in'), ord = $('#rd-n');
  const paint = () => {
    const x = inp.value.trim() || '\\square';
    const n = ord.value.trim();
    const t = /^[0-9a-z]+$/i.test(n) ? `\\sqrt[${n}]{${x}}` : `\\sqrt{${x}}`;
    tex($('#rd-out'), t, true);
    $('#rd-src').textContent = `LaTeX: ${t}`;
  };
  [inp, ord].forEach((i) => i.addEventListener('input', paint));
  paint();
});

/* ---------- subscript and superscript ---------- */
const SCRIPTS = [
  { name: 'এক বক্স সুপারস্ক্রিপ্ট (a³)', t: 'a^{3}' },
  { name: 'এক বক্স সাবস্ক্রিপ্ট (a₃)', t: 'a_{3}' },
  { name: 'যৌথ (দুটি এক্সপ্রেশন)', t: 'a^{3}+a_{3}' },
  { name: 'বাম সুপারস্ক্রিপ্ট', t: '{}^{3}a' },
  { name: 'বাম সাবস্ক্রিপ্ট', t: '{}_{3}a' },
  { name: 'ওভারস্ক্রিপ্ট (উপরে ছোট)', t: '\\overset{n}{A}' },
  { name: 'আন্ডারস্ক্রিপ্ট (নিচে ছোট)', t: '\\underset{n}{A}' },
  { name: 'যৌথ ওভার/আন্ডার (তিনটি এক্সপ্রেশন)', t: '\\overset{n}{\\underset{m}{A}}' },
];
part('#script-cards', function scriptCards() {
  const host = $('#script-cards');
  const seen = new Set();
  SCRIPTS.forEach((s, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'script-card';
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = `<div class="sc-tex"></div><div class="sc-name">${s.name}</div>`;
    tex($('.sc-tex', b), s.t, false);
    b.addEventListener('click', () => {
      $$('.script-card', host).forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      tex($('#script-out'), s.t, true);
      $('#script-src').textContent = `LaTeX: ${s.t}`;
      seen.add(i);
      if (seen.size >= 4) stamp('script');
    });
    host.append(b);
  });
  tex($('#script-out'), SCRIPTS[0].t, true);
  $('#script-src').textContent = `LaTeX: ${SCRIPTS[0].t}`;
});

const DRILL = [
  { tex: '\\square^{\\square}', text: 'Subscript and Superscript Templates ক্লিক করো। স্ক্রিনে অনুরূপ চিহ্ন দেখা যাবে।' },
  { tex: 'T^{r-1}', text: 'উপরের ছোট বক্সে r-1 টাইপ করো; বড় বক্সে T টাইপ করো।' },
  { tex: 'T^{r-1}=', text: 'রাইট অ্যারো চেপে সামনে এসে = টাইপ করো।' },
  { tex: 'T^{r-1}={}^{\\square}\\square', text: 'আবার Subscript and Superscript ক্লিক করো; উপরের ছোট বক্সে n টাইপ করো।' },
  { tex: 'T^{r-1}={}^{n}\\square', text: 'রাইট অ্যারো চেপে সামনে যাও; আবার Script ক্লিক করে বড় বক্সে C টাইপ করো।' },
  { tex: 'T^{r-1}={}^{n}C_{r}', text: 'নিচের বক্সে r টাইপ করো। টাইপ শেষ হলে ইকুয়েশনের বাইরে ক্লিক করো। এটি শুধু টাইপিং অনুশীলন, গাণিতিক সত্য নয়।' },
];
part('#drill-step', function typingDrill() {
  let i = 0;
  const show = () => {
    tex($('#drill-show'), DRILL[i].tex);
    $('#drill-text').textContent = `${N(i + 1)}/${N(DRILL.length)}। ${DRILL[i].text}`;
    $('#drill-prev').disabled = i === 0;
    $('#drill-next').disabled = i === DRILL.length - 1;
  };
  $('#drill-prev').addEventListener('click', () => { if (i > 0) { i--; show(); } });
  $('#drill-next').addEventListener('click', () => {
    if (i < DRILL.length - 1) { i++; show(); if (i === DRILL.length - 1) stamp('drill'); }
  });
  show();
});

/* ---------- summation: corrected formula, table, chart ---------- */
const sumR = (n) => { let s = 0; for (let r = 1; r <= n; r++) s += r; return s; };
part('#sum-body', function summationCheck() {
  const slider = $('#sum-n');
  const outN = $('#sum-n-out');
  const body = $('#sum-body');
  const line = $('#sum-line');
  const seen = new Set();
  const rows = [];
  for (let n = 1; n <= 8; n++) {
    const lhs = sumR(n);
    const good = n * (n + 1) / 2;
    const printed = n * (n - 1) / 3;
    const tr = document.createElement('tr');
    tr.dataset.n = n;
    tr.innerHTML = `<td>${N(n)}</td><td>${N(lhs)}</td><td>${N(good)}</td><td>${N(n * (n - 1))}/${N(3)} = ${N(+printed.toFixed(2))}</td><td class="${Math.abs(printed - lhs) < 1e-9 ? 'yes' : 'no'}">${Math.abs(printed - lhs) < 1e-9 ? 'মেলে' : 'মেলে না'}</td>`;
    body.append(tr);
    rows.push({ n, lhs, good, printed, tr });
  }
  const paint = () => {
    const n = +slider.value;
    outN.textContent = N(n);
    rows.forEach((r) => r.tr.classList.toggle('is-on', r.n === n));
    const r = rows[n - 1];
    const printedTxt = `${N(n)} × ${N(n - 1)} ÷ ৩ = ${N(+r.printed.toFixed(2))}`;
    line.textContent = `n = ${N(n)}: যোগফল ${N(r.lhs)}; সঠিক সূত্র ${N(n)} × ${N(n + 1)} ÷ ২ = ${N(r.good)}, মেলে। বইয়ের সূত্র ${printedTxt}, মেলে না।`;
    seen.add(n);
    if (seen.size >= 4) stamp('sum');
    if (chartObj) { chartObj.update('none'); }
  };
  let chartObj = null;
  slider.addEventListener('input', paint);
  whenVisible($('#chart-sum'), async () => {
    try { await loadScript(CDN.chart); } catch { return; }
    if (!window.Chart) return;
    const labels = rows.map((r) => N(r.n));
    chartObj = new window.Chart($('#sum-canvas'), {
      data: {
        labels,
        datasets: [
          { type: 'bar', label: 'আসল যোগফল Σr', data: rows.map((r) => r.lhs), backgroundColor: '#c4623a' },
          { type: 'line', label: 'সঠিক: n(n+1)/2', data: rows.map((r) => r.good), borderColor: '#2f7f7a', backgroundColor: '#2f7f7a', borderWidth: 3, pointRadius: 5, tension: 0 },
          { type: 'line', label: 'বইয়ের: n(n−1)/3', data: rows.map((r) => +r.printed.toFixed(3)), borderColor: '#d9a441', borderDash: [6, 5], borderWidth: 3, pointRadius: 4, tension: 0 },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: reduce ? false : { duration: 500 },
        plugins: { legend: { position: 'bottom' }, title: { display: true, text: 'আমাদের হিসাব: n = ১ থেকে ৮' } },
        scales: { y: { beginAtZero: true, title: { display: true, text: 'মান' } }, x: { title: { display: true, text: 'n' } } },
      },
    });
  });
  paint();
});

/* ---------- integral: toggles build the book's drill ---------- */
const INT = { paren: false, neg: false, frac: false, sub: false };
part('#int-out', function integralToggles() {
  const out = $('#int-out');
  const msg = $('#int-msg');
  const build = () => {
    const t1 = INT.neg ? '5x^{-0.5}' : '\\square';
    const t2 = INT.frac ? '\\frac{\\alpha}{2}' : '\\square';
    const inner = INT.sub ? `${t1}-${t2}` : t1;
    const body = INT.paren ? `\\left(${inner}\\right)` : inner;
    return `\\int ${body}\\,dx`;
  };
  const paint = () => {
    const t = build();
    tex(out, t, true);
    $('#int-src').textContent = `LaTeX: ${t}`;
    const all = INT.paren && INT.neg && INT.frac && INT.sub;
    msg.textContent = all
      ? 'বইয়ের ইকুয়েশন তৈরি হলো। x^{−0.5} মানে 1/√x, তাই 5x^{−0.5} = 5/√x। এটি সঠিক গাণিতিক প্রকাশ।'
      : 'চারটি অংশ একে একে যোগ করো।';
    if (all) stamp('integral');
  };
  $$('.term-toggles .pick').forEach((b) => {
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      const k = b.dataset.t;
      INT[k] = !INT[k];
      b.classList.toggle('is-on', INT[k]);
      b.setAttribute('aria-pressed', String(INT[k]));
      paint();
    });
  });
  paint();
});

/* ---------- bars and De Morgan ---------- */
part('#bar-demo', function barDemo() {
  const host = $('#bar-demo');
  [
    ['উপরের দাগ (Overbar)', '\\overline{A}'],
    ['নিচের দাগ (Underbar)', '\\underline{A}'],
    ['উদাহরণ: A+B-এর উপর দাগ', '\\overline{A+B}'],
  ].forEach(([name, t]) => {
    const c = document.createElement('div');
    c.className = 'bar-card';
    c.innerHTML = `<div class="sc-tex"></div><p class="preview-src">${name}</p>`;
    tex($('.sc-tex', c), t, false);
    host.append(c);
  });
  const body = $('#tt-body');
  const msg = $('#tt-msg');
  const seen = new Set();
  const rows = [[0, 0], [0, 1], [1, 0], [1, 1]];
  rows.forEach(([a, b], i) => {
    const left = a || b ? 0 : 1; // NOT (A OR B)
    const right = (a ? 0 : 1) && (b ? 0 : 1);
    const tr = document.createElement('tr');
    tr.className = 'clickable';
    tr.tabIndex = 0;
    tr.innerHTML = `<td>${N(a)}</td><td>${N(b)}</td><td>${N(left)}</td><td>${N(right)}</td><td class="${left === right ? 'yes' : 'no'}">${left === right ? 'মেলে' : 'মেলে না'}</td>`;
    const pick = () => {
      tr.classList.add('is-on');
      seen.add(i);
      if (seen.size === rows.length) {
        msg.textContent = 'চারটি সারিতেই দুই দিক মেলে: A+B-এর উপর দাগ = Ā·B̄ (De Morgan)।';
        stamp('bar');
      }
    };
    tr.addEventListener('click', pick);
    tr.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    body.append(tr);
  });
  msg.textContent = 'প্রতিটি সারিতে ক্লিক করো।';
});

/* ---------- labeled arrow: atoms ---------- */
const ATOMS = [
  { el: 'N', left: 2, right: 2 },
  { el: 'H', left: 4, right: 4 },
  { el: 'C', left: 1, right: 1 },
  { el: 'O', left: 1, right: 1 },
];
part('#arrow-out', function labeledArrow() {
  tex($('#arrow-out'), '\\mathrm{NH_4CNO}\\ \\xrightarrow{\\Delta}\\ \\mathrm{H_2N{-}CO{-}NH_2}', true);
  $('#arrow-src').textContent = 'বিক্রিয়া: NH₄CNO →(Δ) H₂N–CO–NH₂ (ইউরিয়া)';
  const host = $('#atoms');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn';
  btn.textContent = 'পরমাণু গোনো';
  host.before(btn);
  const draw = () => {
    host.innerHTML = '';
    ATOMS.forEach((a) => {
      const row = document.createElement('div');
      row.className = 'atom-row';
      row.innerHTML = `<span class="atom-count">${a.el}</span>
        <div class="atom-bar-wrap" aria-label="বামে ${N(a.left)}"><div class="atom-bar" style="width:${a.left * 25}%"></div></div>
        <div class="atom-bar-wrap" aria-label="ডানে ${N(a.right)}"><div class="atom-bar r" style="width:${a.right * 25}%"></div></div>`;
      host.append(row);
    });
    const sameAll = ATOMS.every((a) => a.left === a.right);
    $('#atom-msg').textContent = `বাম দিক (লাল বার) ও ডান দিক (সবুজ বার): N ${N(2)}-${N(2)}, H ${N(4)}-${N(4)}, C ${N(1)}-${N(1)}, O ${N(1)}-${N(1)}। ${sameAll ? 'দুই দিকে পরমাণু সমান, বিক্রিয়াটি সমতাযুক্ত।' : 'মেলেনি।'}`;
  };
  btn.addEventListener('click', () => { draw(); btn.disabled = true; stamp('arrow'); });
});

/* ---------- sets ---------- */
const SET_MAP = {
  'A∪B': ['p-amb', 'p-bma', 'p-ab'],
  'A-B': ['p-amb'],
  'B-A': ['p-bma'],
  full: ['p-amb', 'p-bma', 'p-ab'],
};
const SET_MSG = {
  'A∪B': 'A ∪ B: A-র অংশ, B-র অংশ আর দুইয়ের মাঝের অংশ, সব রঙ করা।',
  'A-B': 'A − B: শুধু A-তে আছে, B-তে নেই।',
  'B-A': 'B − A: শুধু B-তে আছে, A-তে নেই।',
  full: '(A−B) ∪ (B−A) ∪ B = A ∪ B। B−A অংশ আলাদা উপাদান যোগ করে না, কারণ তা B-র ভিতরেই। তাই বইয়ের সূত্র সত্য, তবে অপ্রয়োজনীয়।',
};
part('.venn', function setRegions() {
  const seen = new Set();
  const msg = $('#set-msg');
  const paint = (key) => {
    const on = SET_MAP[key];
    $$('.ven-part').forEach((p) => p.classList.toggle('is-on', on.some((c) => p.classList.contains(c))));
    $$('.variant-row .pick').forEach((b) => b.classList.toggle('is-on', b.dataset.s === key));
    msg.textContent = SET_MSG[key];
    seen.add(key);
    if (seen.size >= 3) stamp('set');
  };
  $$('.variant-row .pick').forEach((b) => b.addEventListener('click', () => paint(b.dataset.s)));
  paint('A∪B');
});

/* ---------- matrix ---------- */
part('#mx-in', function matrixEditor() {
  const host = $('#mx-in');
  const cells = [];
  let stamped = false;
  const paint = () => {
    const rows = [0, 1, 2].map((r) => cells.slice(r * 3, r * 3 + 3).map((c) => c.value.trim() || '\\square').join(' & '));
    const t = `\\begin{bmatrix} ${rows.join(' \\\\ ')} \\end{bmatrix}`;
    tex($('#mx-out'), t, true);
    $('#mx-src').textContent = 'LaTeX: ' + t;
  };
  for (let i = 0; i < 9; i++) {
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.maxLength = 6;
    inp.value = String(i + 1);
    inp.setAttribute('aria-label', `সারি ${N(Math.floor(i / 3) + 1)} কলাম ${N((i % 3) + 1)}`);
    inp.addEventListener('input', () => { paint(); if (!stamped) { stamped = true; stamp('matrix'); } });
    cells.push(inp);
    host.append(inp);
  }
  $('#mx-reset').addEventListener('click', () => { cells.forEach((c, i) => { c.value = String(i + 1); }); paint(); });
  paint();
});

/* ---------- exercises: no interactivity; quiz ---------- */
const QUIZ = [
  { q: 'ইকুয়েশন এডিটরের টেমপ্লেট সাধারণত কোন রো থেকে নেওয়া হয়?', options: ['উপরের রো', 'নিচের রো', 'মেনুবারের File ট্যাব', 'কীবোর্ডের Tab কী'], answer: 1, explain: 'বইয়ের নিয়ম ১: টেমপ্লেট নিচের রো থেকে; সিম্বল উপরের রো থেকে।' },
  { q: 'ইকুয়েশন তৈরির পর কী করতে হয়?', options: ['ফাইল সেভ করতে হয়', 'ইকুয়েশনের বাইরে ফাঁকা জায়গায় ক্লিক করতে হয়', 'প্রিন্ট দিতে হয়', 'ফন্ট বদলাতে হয়'], answer: 1, explain: 'বইয়ের নিয়ম ৪: বাইরে ক্লিক করে ইকুয়েশন মোড থেকে বেরোনো যায়।' },
  { q: 'f(x) = x² বানাতে কোন টেমপ্লেট দিয়ে x²-এর ২ বসানো হয়?', options: ['Fraction', 'Script (সুপারস্ক্রিপ্ট)', 'Integral', 'Matrix'], answer: 1, explain: 'x-এর উপরের ছোট ঘরে 2 বসাতে Script (সুপারস্ক্রিপ্ট) দরকার।' },
  { q: 'n = 3 হলে Σ(r = 1 থেকে n) r কত?', options: ['2', '3', '6', '9'], answer: 2, explain: '1 + 2 + 3 = 6। সঠিক সূত্র n(n+1)/2 = 3 × 4 ÷ 2 = 6।' },
  { q: 'বইয়ে ছাপা সূত্র n(n−1)/3 দিয়ে n = 3 হলে মান কত?', options: ['6', '2', '3', '4'], answer: 1, explain: '3 × 2 ÷ 3 = 2। কিন্তু আসল যোগফল 6। তাই বইয়ের সূত্রটি ভুল।' },
  { q: 'Σ-এর নিম্ন সীমা (শুরু) কোনটি হওয়া উচিত?', options: ['r − 1', 'r = 0', 'r = 1', 'n'], answer: 2, explain: 'সাধারণ যোগফল r = 1 থেকে শুরু হয়। বইয়ের r − 1 ছিল সংশোধনের বিষয়।' },
  { q: 'T^(r−1) = ⁿC_r সম্পর্কে সঠিক বক্তব্য কোনটি?', options: ['এটি দ্বিপদী উপপাদ্যের সূত্র', 'এটি শুধু টাইপিং অনুশীলন; গাণিতিক সত্য নয়', 'এটি ইন্টিগ্রালের ফল', 'এটি ম্যাট্রিক্সের নিয়ম'], answer: 1, explain: 'বইয়ে T-এর সংজ্ঞা নেই, তাই একে সূত্র হিসেবে নেওয়া যায় না। এটি শুধু Script টেমপ্লেটের অনুশীলন।' },
  { q: 'De Morgan সূত্র অনুযায়ী \\overline{A+B} সমান কোনটি?', options: ['A̅ + B̅', 'Ā·B̄', 'A·B', 'Ā + B'], answer: 1, explain: 'NOT (A OR B) = (NOT A) AND (NOT B)। তাই Ā·B̄।' },
  { q: 'NH₄CNO → H₂N–CO–NH₂ বিক্রিয়ায় বামে ও ডানে নাইট্রোজেন (N) কতটি?', options: ['১ ও ১', '২ ও ২', '৪ ও ২', '১ ও ২'], answer: 1, explain: 'বামে NH₄ ও CNO থেকে ২টি N; ডানে H₂N ও NH₂ থেকে ২টি N। তাই দুই দিকে ২ ও ২।' },
  { q: 'A ∪ B = (A − B) ∪ (B − A) ∪ B সূত্রে (B − A) অংশটি কেমন?', options: ['নতুন উপাদান যোগ করে', 'অপ্রয়োজনীয়, তবে সত্য', 'ভুল সূত্র', 'শুধু A-র অংশ'], answer: 1, explain: 'B − A অংশ B-র ভিতরেই পড়ে, তাই তা যোগ করলে নতুন কিছু আসে না। সূত্রটি সত্য।' },
];
part('#quiz-host', function quiz() {
  mcqQuiz($('#quiz-host'), QUIZ, {
    onScore: (s, a, n) => { if (a === n && s === n) stamp('quiz'); },
  });
});

// The page is ready: from here on user actions may stamp the checks.
armed = true;
paintBadge();
