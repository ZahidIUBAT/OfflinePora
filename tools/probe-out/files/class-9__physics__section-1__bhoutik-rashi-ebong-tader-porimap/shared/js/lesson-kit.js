// Shared helpers for every lesson page. ES module.
// LaTeX equations: shared/js/math.js loads MathJax only on pages that contain \( … \) or \[ … \] (docs/20-math-latex.md).
import './math.js';
// import { toBn, reducedMotion, progressBar, reveal, store } from '../../../../shared/js/lesson-kit.js';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
// English For Today lessons (<html lang="en">) are written in English (user, 2026-12-02): the kit's own words follow.
const EN = () => typeof document !== 'undefined' && document.documentElement.lang === 'en';
const num = (v) => (EN() ? String(v) : toBn(v));

/** URL of the shared colorful icon sprite (shared/icons/icons.svg). Never use emoji — use icons. */
export const ICON_SPRITE = new URL('../icons/icons.svg', import.meta.url).href;

/**
 * Inline SVG markup for a sprite icon, e.g. icon('soap') or icon('check', 'ic ic-lg', 'ঠিক').
 * Without a label the icon is decorative (aria-hidden).
 */
export const icon = (name, cls = 'ic', label = '') =>
  `<svg class="${cls}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} focusable="false"><use href="${ICON_SPRITE}#i-${name}"/></svg>`;

/** Convert Latin digits in a number/string to Bangla digits. */
export const toBn = (v) => String(v).replace(/\d/g, (d) => BN_DIGITS[d]);

/** True if the user prefers reduced motion. */
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Thin reading-progress bar at top of page. Color = CSS `color` of the bar. */
export function progressBar(color) {
  const bar = document.createElement('div');
  bar.className = 'lk-progress';
  if (color) bar.style.color = color;
  bar.setAttribute('aria-hidden', 'true');
  document.body.prepend(bar);
  const update = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
  };
  addEventListener('scroll', update, { passive: true });
  update();
}

/** Add `is-in` class when elements enter the viewport (CSS does the animation). */
export function reveal(selector = '[data-reveal]', opts = {}) {
  const els = document.querySelectorAll(selector);
  if (reducedMotion() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12, ...opts });
  els.forEach((el) => io.observe(el));
}

/** Run `fn` once when `el` scrolls near the viewport (for lazy three.js / charts). */
export function whenVisible(el, fn, margin = '200px') {
  if (!el) return;
  if (!('IntersectionObserver' in window)) return fn();
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); fn(); }
  }, { rootMargin: margin });
  io.observe(el);
}

/** Safe localStorage wrapper (never throws). */
export const store = {
  get(key, fallback = null) {
    try { const v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
  },
};

/* ---------- learning progress (logged-in students only) ----------
   While a student works through a chapter, the parts they open and their quiz answers stay on the device
   (localStorage). Only when the chapter's quiz is finished is ONE attempt sent to the server
   (POST /api/progress); offline attempts wait in a queue and go up on the next lesson page.
   docs/11-auth-and-accounts.md → "Learning progress". */
const CH_RE = /\/book\/class-(\d+)\/([a-z0-9-]+)\/section-(\d+)\/([a-z0-9-]+)\/lesson\/([a-z0-9-]+?)(?:\.html)?\/?$/;
const chapterOf = () => { const m = location.pathname.match(CH_RE); return m ? { id: `class-${m[1]}/${m[2]}/section-${m[3]}/${m[4]}`, part: m[5] } : null; };
const drop = (key) => { try { localStorage.removeItem(key); } catch { /* ignore */ } };
const plain = (html) => { const d = document.createElement('div'); d.innerHTML = String(html ?? ''); return d.textContent.replace(/\s+/g, ' ').trim(); };

// Who is logged in: cached for 6 h in localStorage "pb-me" (also refreshed by the dashboard, cleared on logout).
async function whoAmI() {
  // pb_auth = a random tag per login session (worker/auth.js); the cached identity is only trusted for the same tag,
  // so a different account logging in on this device never inherits the previous one's progress or checkboxes.
  // Sessions from before the tag ("1") are never trusted; their first /api/me upgrades the cookie to a real tag.
  const tag = (document.cookie.match(/(?:^|;\s*)pb_auth=([^;]+)/) || [])[1];
  if (!tag) return null;
  const c = store.get('pb-me');
  if (c && c.id && tag !== '1' && c.s === tag && Date.now() - (c.t || 0) < 6 * 3600e3) return c;
  try {
    const r = await fetch('/api/me', { credentials: 'same-origin' });
    if (!r.ok) return null;
    const u = (await r.json()).user, now = (document.cookie.match(/(?:^|;\s*)pb_auth=([^;]+)/) || [])[1]; // may be upgraded by this response
    const me = { id: u.id, role: u.role || null, t: Date.now(), s: now };
    store.set('pb-me', me);
    return me;
  } catch { return null; }
}

async function postAttempt(payload) {
  try {
    const uid = store.get('pb-me')?.id, pend = uid ? doneState(uid).p : null;
    const body = pend && Object.keys(pend).length ? { ...payload, done: pend } : payload; // completed parts ride along
    const r = await fetch('/api/progress', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (r.ok) { if (body.done) doneSynced(uid, (await r.json().catch(() => ({}))).done, body.done); return 'ok'; }
    return r.status === 429 || r.status >= 500 ? 'retry' : 'rejected';
  } catch { return 'retry'; }
}

async function flushQueue(uid) {
  const key = `pb-progress-queue:${uid}`, q = store.get(key, []);
  if (!q.length) return;
  const keep = [];
  for (const p of q) if ((await postAttempt(p)) === 'retry') keep.push(p);
  if (keep.length) store.set(key, keep); else drop(key);
}

let progressP = null;
function progressCtx() {
  return (progressP ??= (async () => {
    const ch = chapterOf();
    if (!ch) return null;
    const me = await whoAmI();
    if (!me || me.role !== 'student') return null;
    const key = `pb-progress:${me.id}:${ch.id}`;
    const load = () => store.get(key) || { startedAt: Math.floor(Date.now() / 1000), parts: [], total: 0, answers: {} };
    const s = load();
    if (!s.parts.includes(ch.part)) { s.parts.push(ch.part); store.set(key, s); }
    flushQueue(me.id);
    const ctx = { ch, me, key, load, save: (v) => store.set(key, v) };
    completionStart(ctx);
    return ctx;
  })().catch(() => null));
}
progressCtx(); // every part page that loads the kit records its visit

/* ---------- lesson completion (students) ----------
   A part ("lesson") is complete when every point it can award (top-right stamps) is earned; a part without
   points is complete when opened. The keys come from <meta name="pb-points"> (scripts/build.mjs). Chapter
   point functions call kit.point(key) (scripts/wrap-points.mjs).
   Device first: localStorage "pb-done:<uid>" = { t: fetched at, c: {chapter: [parts]}, p: pending {chapter: [parts]}, pt: oldest pending }.
   DB: fetched once per 6 h (1 row), and pending parts are sent only (a) with a quiz attempt, (b) when a whole
   chapter is complete, or (c) when something has waited 12 h; the server keeps ONE row per user. */
const DONE_TTL = 6 * 3600e3, PENDING_MAX_AGE = 12 * 3600e3;
const doneKey = (uid) => `pb-done:${uid}`;
const doneState = (uid) => store.get(doneKey(uid)) || { t: 0, c: {}, p: {}, pt: 0 };
const ptsKey = (uid, ch) => `pb-pts:${uid}:${ch}`;
const union = (a = [], b = []) => [...new Set([...a, ...b])];

// server answered with the merged map: adopt it and drop what was sent from pending
function doneSynced(uid, serverDone, sent) {
  const s = doneState(uid);
  if (serverDone && typeof serverDone === 'object') { for (const [ch, ps] of Object.entries(serverDone)) s.c[ch] = union(s.c[ch], ps); s.t = Date.now(); }
  for (const [ch, ps] of Object.entries(sent || {})) {
    s.c[ch] = union(s.c[ch], ps);
    s.p[ch] = (s.p[ch] || []).filter((x) => !ps.includes(x));
    if (!s.p[ch].length) delete s.p[ch];
  }
  if (!Object.keys(s.p).length) s.pt = 0;
  store.set(doneKey(uid), s);
  paintPager();
}

let flushing = false;
async function flushDone(uid) {
  const s = doneState(uid);
  if (flushing || !Object.keys(s.p).length) return;
  flushing = true;
  try {
    const sent = s.p;
    const r = await fetch('/api/progress/done', { method: 'POST', credentials: 'same-origin', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ done: sent }) });
    if (r.ok) doneSynced(uid, (await r.json()).done, sent);
  } catch { /* offline: stays pending */ } finally { flushing = false; }
}

let comp = null; // { ctx, need, earned, parts }
function partIsDone(uid, ch, part) { const s = doneState(uid); return (s.c[ch] || []).includes(part) || (s.p[ch] || []).includes(part); }

function paintPager() {
  if (!comp) return;
  const { ctx } = comp, s = doneState(ctx.me.id), done = new Set(union(s.c[ctx.ch.id], s.p[ctx.ch.id]));
  if (!document.getElementById('pb-done-css')) {
    const st = document.createElement('style'); st.id = 'pb-done-css';
    st.textContent = '.lp-list li{position:relative}.pb-box{display:inline-block;width:1.05em;height:1.05em;margin-right:.45em;vertical-align:-.15em;flex:none}.pb-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}';
    document.head.append(st);
  }
  document.querySelectorAll('.lesson-pager .lp-list li').forEach((li) => {
    const a = li.querySelector('a[href]');
    const part = a ? (a.getAttribute('href').match(/([a-z0-9-]+)(?:\.html)?$/) || [])[1] : ctx.ch.part;
    if (!part) return;
    const on = done.has(part);
    let box = li.querySelector('.pb-box');
    if (!box) { li.insertAdjacentHTML('afterbegin', '<svg class="pb-box" viewBox="0 0 20 20" aria-hidden="true"></svg><span class="pb-sr"></span>'); box = li.querySelector('.pb-box'); }
    if (box.dataset.on === String(on)) return;
    box.dataset.on = String(on);
    box.innerHTML = on
      ? '<rect x="1.5" y="1.5" width="17" height="17" rx="4" fill="#1f9d6b" stroke="#146c49" stroke-width="1.5"/><path d="M5.5 10.5l3 3 6-7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
      : '<rect x="1.5" y="1.5" width="17" height="17" rx="4" fill="#fff" stroke="currentColor" stroke-opacity=".45" stroke-width="1.5"/>';
    li.querySelector('.pb-sr').textContent = on ? (EN() ? '(done) ' : '(শেষ) ') : '';
  });
}

function markPartDone() {
  if (!comp) return;
  const { ctx } = comp, uid = ctx.me.id, ch = ctx.ch.id, part = ctx.ch.part;
  if (partIsDone(uid, ch, part)) return;
  const s = doneState(uid);
  s.p[ch] = union(s.p[ch], [part]);
  s.pt ||= Date.now();
  store.set(doneKey(uid), s);
  try { localStorage.removeItem(ptsKey(uid, ch)); } catch { /* ignore */ }
  paintPager();
  // the whole chapter is complete → send now (one request); otherwise it waits for the quiz attempt or 12 h
  const total = document.querySelectorAll('.lesson-pager .lp-list li').length;
  if (total && union(s.c[ch], s.p[ch]).length >= total) flushDone(uid);
}

function checkPart() {
  if (!comp) return;
  const { need, earned } = comp;
  const ok = need.every((k) => (k.endsWith('*') ? earned.some((e) => e.startsWith(k.slice(0, -1))) : earned.includes(k)));
  if (ok) markPartDone();
}

async function completionStart(ctx) {
  const meta = document.querySelector('meta[name="pb-points"]');
  if (!meta || !document.querySelector('.lesson-pager')) return; // only built book part pages
  const uid = ctx.me.id;
  const pts = store.get(ptsKey(uid, ctx.ch.id), {});
  comp = { ctx, need: meta.content.split(',').filter(Boolean), earned: pts[ctx.ch.part] || [] };
  paintPager();
  // server copy: once per 6 h per device (other devices' progress), never per page
  let s = doneState(uid);
  if (Date.now() - s.t > DONE_TTL) {
    try {
      const r = await fetch('/api/progress/done', { credentials: 'same-origin' });
      if (r.ok) { const d = await r.json(); s = doneState(uid); for (const [ch, ps] of Object.entries(d.done || {})) s.c[ch] = union(s.c[ch], ps); s.t = Date.now(); store.set(doneKey(uid), s); paintPager(); }
    } catch { /* offline: local only */ }
  }
  if (s.pt && Date.now() - s.pt > PENDING_MAX_AGE) flushDone(uid);
  checkPart(); // no points on this part → complete on open; or points already earned earlier
}

/** Called by each chapter's point function (stamp / earn / badge) when a point is awarded. */
export function point(key) {
  progressCtx().then(() => {
    if (!comp || typeof key !== 'string') return;
    const { ctx } = comp;
    if (partIsDone(ctx.me.id, ctx.ch.id, ctx.ch.part) || comp.earned.includes(key)) return;
    comp.earned.push(key);
    const k = ptsKey(ctx.me.id, ctx.ch.id), all = store.get(k, {});
    all[ctx.ch.part] = comp.earned;
    store.set(k, all);
    checkPart();
  });
}

/**
 * Track one chapter quiz. Resolves to null when nothing should be saved (not a student, not a book page).
 * opts.fresh: forget answers from an earlier visit (quizzes that can't restore their UI).
 * Returns { saved, answer(i, rec) → true when every question has an answer, finish() → 'ok' | 'queued' | 'rejected' }.
 * rec = { q: question (HTML ok), o: [option texts], c: chosen index, a: correct index }.
 */
export async function quizTracker(total, { fresh = false } = {}) {
  const c = await progressCtx();
  if (!c) return null;
  const s = c.load();
  if (fresh || s.total !== total) { s.total = total; s.answers = {}; c.save(s); }
  return {
    saved: () => ({ ...c.load().answers }),
    answer(i, rec) {
      const v = c.load();
      v.total = total;
      v.answers[i] = { q: plain(rec.q), o: rec.o.map(plain), c: rec.c, a: rec.a };
      c.save(v);
      return Object.keys(v.answers).length >= total;
    },
    async finish() {
      const v = c.load();
      const answers = Array.from({ length: total }, (_, i) => v.answers[i]);
      if (answers.some((x) => !x)) return 'rejected';
      const payload = { chapter: c.ch.id, startedAt: v.startedAt, parts: v.parts, answers };
      drop(c.key); // the next visit starts a new attempt
      const r = await postAttempt(payload);
      if (r !== 'retry') return r;
      const qk = `pb-progress-queue:${c.me.id}`;
      store.set(qk, [...store.get(qk, []), payload].slice(-20));
      return 'queued';
    },
  };
}

/** Small note under a finished quiz: saved / queued. */
export function progressNote(container, result) {
  if (!result || result === 'rejected') return;
  const p = document.createElement('p');
  p.className = 'lk-explain ok lk-saved';
  p.style.cssText = 'margin:.9rem 0 0;font-weight:600;line-height:1.6';
  p.setAttribute('role', 'status');
  p.innerHTML = result === 'ok'
    ? (EN() ? `${icon('check')} Your result is saved. <a href="/dashboard#results">See it on your dashboard</a>, or <a href="${location.pathname}">try again</a>.`
      : `${icon('check')} তোমার ফলাফল জমা হয়েছে। <a href="/dashboard#results">ড্যাশবোর্ডে ফলাফল দেখো</a>, অথবা <a href="${location.pathname}">আবার চেষ্টা করো</a>।`)
    : (EN() ? `${icon('warn')} No internet right now. Your result is kept on this device and will be saved next time.`
      : `${icon('warn')} এখন ইন্টারনেট নেই — ফলাফল এই ডিভাইসে রাখা আছে, পরের বার নিজে থেকেই জমা হবে।`);
  container.append(p);
}

/**
 * Generic MCQ quiz.
 * container: element; questions: [{ q, options: [..], answer: index, explain }]
 * labels: Bangla option prefixes.
 */
/**
 * MCQ block with instant feedback. A chapter with one quiz per section (Class 11–12, docs/17) passes
 * { offset, total }: this block holds questions offset … offset+n-1 of ONE chapter attempt of `total` questions,
 * so the attempt is sent when the last unanswered section quiz is finished (any order, across part pages).
 */
// Quiz text may carry math markup (stacked .fr fractions, <sup>, <sub>, .rt radicals); the progress tracker stores
// plain text, so turn the markup back into readable linear math: (a)/(b), a^(m/n), log_k, √(x).
// LaTeX (\( … \), docs/20-math-latex.md) is linearised too, so dashboards never show TeX source.
const TEX_SYM = { times: '×', div: '÷', cdot: '·', pi: 'π', theta: 'θ', alpha: 'α', beta: 'β', le: '≤', leq: '≤', ge: '≥', geq: '≥',
  ne: '≠', neq: '≠', lt: '<', gt: '>', pm: '±', infty: '∞', angle: '∠', triangle: '△', Rightarrow: '⇒', therefore: '∴', in: '∈',
  cup: '∪', cap: '∩', subset: '⊂', subseteq: '⊆', emptyset: '∅', circ: '°', to: '→', sum: 'Σ', Delta: 'Δ', sqrt: '√' };
function texText(s) {
  if (!/\\[([a-zA-Z]/.test(s)) return s;
  let t = s.replace(/\\\{/g, '\u0001').replace(/\\\}/g, '\u0002').replace(/\\[()[\]]/g, '').replace(/\\(left|right|displaystyle|,|;|!|quad|qquad)/g, ' ');
  for (let i = 0; i < 4; i++) {
    t = t.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)').replace(/\\sqrt\{([^{}]*)\}/g, '√($1)')
      .replace(/\\(?:text|mathrm|operatorname|mathbb|vec|overrightarrow|hat|bar)\{([^{}]*)\}/g, '$1')
      .replace(/\^\{([^{}]*)\}/g, '^($1)').replace(/_\{([^{}]*)\}/g, '_$1').replace(/\\binom\{([^{}]*)\}\{([^{}]*)\}/g, 'C($1, $2)');
  }
  return t.replace(/\\([a-zA-Z]+)/g, (m, w) => TEX_SYM[w] ?? w).replace(/[{}]/g, '').replace(/\u0001/g, '{').replace(/\u0002/g, '}').replace(/\s{2,}/g, ' ').trim();
}
function mathText(html) {
  const s = texText(String(html ?? ''));
  if (!/[<&]/.test(s)) return s;
  const t = document.createElement('template'); t.innerHTML = s;
  const lin = (n) => [...n.childNodes].map((c) => {
    if (c.nodeType === 3) return c.nodeValue;
    if (c.nodeType !== 1) return '';
    const inner = lin(c), wrap = (x) => (/^[\w.]+$/.test(x) ? x : `(${x})`);
    if (c.classList.contains('fr') && c.children.length === 2) return `${wrap(lin(c.children[0]))}/${wrap(lin(c.children[1]))}`;
    if (c.classList.contains('rt') && c.lastElementChild) {
      const idx = c.firstElementChild?.tagName === 'SUP' ? lin(c.firstElementChild) : ''; // n-th root index
      return `${idx}√(${lin(c.lastElementChild)})`;
    }
    if (c.tagName === 'SUP') return `^${wrap(inner)}`;
    if (c.tagName === 'SUB') return `_${wrap(inner)}${/^[\w(]/.test(c.nextSibling?.textContent || '') ? ' ' : ''}`;
    return inner;
  }).join('');
  return lin(t.content).replace(/\s+/g, ' ').trim();
}

export function mcqQuiz(container, questions, { onScore, offset = 0, total } = {}) {
  const prefixes = EN() ? ['A', 'B', 'C', 'D'] : ['ক', 'খ', 'গ', 'ঘ'];
  let score = 0, answered = 0;
  const pickers = [];
  const tracker = quizTracker(Math.max(total || 0, offset + questions.length)); // students: answers saved on the device, sent when finished
  container.innerHTML = '';
  // MCQ bank for the MCP server (scripts/mcp/extract-mcq.mjs reads this in headless Chrome; docs/23-mcp.md)
  try { (globalThis.__lkMcq ||= []).push({ sec: container.closest('section')?.querySelector('h2, h3')?.textContent?.trim() || '', offset, questions }); } catch { /* never block the quiz */ }
  questions.forEach((item, qi) => {
    const card = document.createElement('div');
    card.className = 'lk-q';
    card.setAttribute('role', 'group');
    const stemId = `lk-q-${qi}-${Math.random().toString(36).slice(2, 7)}`;
    card.setAttribute('aria-labelledby', stemId);
    card.innerHTML = `<div class="lk-q-stem" id="${stemId}"><span class="lk-q-num">${num(qi + 1)}.</span> ${item.q}</div>`;
    const opts = document.createElement('div');
    opts.className = 'lk-opts';
    item.options.forEach((opt, oi) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lk-opt';
      b.innerHTML = `<span class="lk-opt-key">${prefixes[oi]}</span><span>${opt}</span>`;
      const choose = (restoring) => {
        if (card.dataset.done) return;
        card.dataset.done = '1';
        answered++;
        const right = oi === item.answer;
        if (right) score++;
        b.classList.add(right ? 'is-right' : 'is-wrong');
        opts.children[item.answer].classList.add('is-right');
        [...opts.children].forEach((x) => x.setAttribute('aria-disabled', 'true'));
        const ex = document.createElement('p');
        ex.className = `lk-explain ${right ? 'ok' : 'no'}`;
        ex.setAttribute('role', 'status');
        ex.innerHTML = `${icon(right ? 'check' : 'cross')} ${right ? (EN() ? 'Well done!' : 'ঠিক বলেছ!') : (EN() ? 'Not quite.' : 'হয়নি।')} ${item.explain || ''}`;
        card.append(ex);
        onScore?.(score, answered, questions.length);
        if (restoring) return;
        tracker.then(async (t) => {
          if (!t || !t.answer(offset + qi, { q: mathText(item.q), o: item.options.map(mathText), c: oi, a: item.answer })) return;
          progressNote(container, await t.finish());
        });
      };
      b.addEventListener('click', () => choose(false));
      (pickers[qi] ||= []).push(choose);
      opts.append(b);
    });
    card.append(opts);
    container.append(card);
  });
  // a student who left half way continues where they stopped
  tracker.then((t) => {
    if (!t) return;
    for (const [i, r] of Object.entries(t.saved())) pickers[i - offset]?.[r.c]?.(true);
  });
}

// ---------------------------------------------------------------------------
// Easy sliders (user request 2026-11-29): the native <input type="range"> was hard to move (tiny thumb, iOS only drags
// the thumb itself, the page scrolls instead). Every range input keeps its value, keyboard, events and layout, but the
// pointer is handled here: tap anywhere on the bar (or a little above/below it) to jump, then drag; a vertical swipe
// still scrolls the page. Lesson code needs no change: it gets the usual bubbling `input` and `change` events.
// Runs on import as a side effect, so it needs no new export (see LOG: never add named imports of new kit exports).
const RNG_THUMB = 26, RNG_SLOP_Y = 12, RNG_SLOP_X = 8;
let rngDrag = null;
const isRange = (el) => el instanceof HTMLInputElement && el.type === 'range';

function rngFill(el) {
  const min = +el.min || 0, max = el.max === '' ? 100 : +el.max, v = +el.value;
  el.style.setProperty('--pb-fill', `${max > min ? ((v - min) / (max - min)) * 100 : 0}%`);
}
function rngPrep(el) {
  if (el.dataset.pbRng) return rngFill(el);
  el.dataset.pbRng = '1';
  const ac = getComputedStyle(el).accentColor;
  if (ac && ac !== 'auto') el.style.setProperty('--pb-ac', ac);
  rngFill(el);
  // while a touch drag is live, stop the page from panning (on the parent: the input itself gets no events)
  const host = el.parentElement;
  if (host && !host.__pbRngTouch) {
    host.__pbRngTouch = true;
    host.addEventListener('touchmove', (e) => { if (rngDrag?.live) e.preventDefault(); }, { passive: false });
  }
}
function rngValueAt(el, x) {
  const r = el.getBoundingClientRect(), min = +el.min || 0, max = el.max === '' ? 100 : +el.max;
  const t = Math.min(1, Math.max(0, (x - r.left - RNG_THUMB / 2) / Math.max(1, r.width - RNG_THUMB)));
  let v = min + t * (max - min);
  if (el.step !== 'any') {
    const st = +el.step || 1;
    v = min + Math.round((v - min) / st) * st;
    const dec = (String(st).split('.')[1] || '').length;
    v = Math.min(max, Math.max(min, +v.toFixed(dec)));
  }
  return v;
}
function rngSet(el, x) {
  const before = el.value;
  el.value = String(rngValueAt(el, x)); // the browser snaps/clamps too
  if (el.value !== before) el.dispatchEvent(new Event('input', { bubbles: true }));
}
// the range input under a point: its box grown a little (pointer-events are off on the input, so the event target
// is one of its ancestors, or something drawn over it)
function rngAt(target, x, y) {
  let best = null, bestD = Infinity;
  for (const el of document.querySelectorAll('input[type="range"]')) {
    if (el.disabled) continue;
    // the pointer is on the input's ancestor, or on a decoration drawn over it in the same box (a before/after
    // divider line, a tag), but never on another control
    if (!target.contains(el) && !(el.parentElement?.contains(target) && !target.closest('button, a, input, select, textarea, [role="button"], [tabindex]'))) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || x < r.left - RNG_SLOP_X || x > r.right + RNG_SLOP_X) continue;
    const d = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0; // the nearest one when two sit close together
    if (d <= RNG_SLOP_Y && d < bestD) { best = el; bestD = d; }
  }
  return best;
}

function rngInit() {
  if (window.__pbRng) return;
  window.__pbRng = true;
  const st = document.createElement('style');
  st.id = 'pb-rng-css';
  st.textContent = `
html.pb-rng input[type="range"]{-webkit-appearance:none;appearance:none;background:transparent;pointer-events:none;--pb-ac:#1f9d6b;--pb-fill:0%;padding:0;margin-inline:0}
:where(html.pb-rng input[type="range"]){min-height:2.2rem}
html.pb-rng input[type="range"]:disabled{opacity:.45}
html.pb-rng input[type="range"].pb-pfocus:focus-visible{box-shadow:none}
html.pb-rng input[type="range"]::-webkit-slider-runnable-track{height:10px;border-radius:99px;background:linear-gradient(to right,var(--pb-ac) var(--pb-fill),#d6dbe2 var(--pb-fill));box-shadow:inset 0 1px 2px rgba(0,0,0,.15)}
html.pb-rng input[type="range"]::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;box-sizing:border-box;width:${RNG_THUMB}px;height:${RNG_THUMB}px;margin-top:-8px;border-radius:50%;background:#fff;border:5px solid var(--pb-ac);box-shadow:0 2px 6px rgba(0,0,0,.3);transition:transform .12s}
html.pb-rng input[type="range"]::-moz-range-track{height:10px;border-radius:99px;background:#d6dbe2;box-shadow:inset 0 1px 2px rgba(0,0,0,.15)}
html.pb-rng input[type="range"]::-moz-range-progress{height:10px;border-radius:99px;background:var(--pb-ac)}
html.pb-rng input[type="range"]::-moz-range-thumb{box-sizing:border-box;width:${RNG_THUMB}px;height:${RNG_THUMB}px;border-radius:50%;background:#fff;border:5px solid var(--pb-ac);box-shadow:0 2px 6px rgba(0,0,0,.3);transition:transform .12s}
html.pb-rng input[type="range"].pb-drag::-webkit-slider-thumb{transform:scale(1.2)}
html.pb-rng input[type="range"].pb-drag::-moz-range-thumb{transform:scale(1.2)}
html.pb-rng.pb-rng-grab,html.pb-rng.pb-rng-grab *{cursor:grabbing!important;user-select:none;-webkit-user-select:none}`;
  document.head.append(st);
  document.documentElement.classList.add('pb-rng');

  // keep the filled part right when lesson code sets the value itself (reset buttons, animations)
  for (const prop of ['value', 'valueAsNumber']) {
    const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, prop);
    if (!d?.set) continue;
    Object.defineProperty(HTMLInputElement.prototype, prop, { ...d, set(v) { d.set.call(this, v); if (this.type === 'range') rngFill(this); } });
  }
  document.addEventListener('input', (e) => { if (isRange(e.target)) rngFill(e.target); }, true);
  document.addEventListener('change', (e) => { if (isRange(e.target)) rngFill(e.target); }, true);
  // focus ring for keyboard users only (focus from a pointer is set by code, which Chrome would ring too)
  document.addEventListener('keydown', (e) => { if (isRange(e.target)) e.target.classList.remove('pb-pfocus'); }, true);
  const pfocus = (el) => { el.classList.add('pb-pfocus'); el.focus({ preventScroll: true }); };
  const prepAll = (root) => {
    if (isRange(root)) rngPrep(root);
    root.querySelectorAll?.('input[type="range"]').forEach(rngPrep);
  };
  prepAll(document);
  new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === 'attributes') { if (isRange(m.target)) rngFill(m.target); continue; }
      m.addedNodes.forEach((n) => n.nodeType === 1 && prepAll(n));
    }
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['min', 'max', 'value', 'type'] });

  // mouse/pen: grab at once. touch: a tap jumps; a sideways move drags; a vertical move is left to the page (the
  // browser takes it as a scroll and we let it go)
  const end = (e, cancel) => {
    if (!rngDrag || e.pointerId !== rngDrag.id) return;
    const { el, start, live } = rngDrag;
    rngDrag = null;
    el.classList.remove('pb-drag');
    document.documentElement.classList.remove('pb-rng-grab');
    if (!cancel && !live) rngSet(el, e.clientX); // a tap
    if (el.value !== start) el.dispatchEvent(new Event('change', { bubbles: true }));
  };
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (rngDrag) end({ pointerId: rngDrag.id }, true); // a lost pointerup (released outside the window)
    const el = rngAt(e.target, e.clientX, e.clientY);
    if (!el) return;
    rngPrep(el);
    const touch = e.pointerType === 'touch';
    rngDrag = { el, id: e.pointerId, x0: e.clientX, y0: e.clientY, start: el.value, live: !touch };
    if (!touch) {
      e.preventDefault(); // no text selection
      try { e.target.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      pfocus(el);
      el.classList.add('pb-drag');
      document.documentElement.classList.add('pb-rng-grab');
      rngSet(el, e.clientX);
    }
  }, true);
  document.addEventListener('pointermove', (e) => {
    if (!rngDrag || e.pointerId !== rngDrag.id) return;
    const { el } = rngDrag;
    if (!rngDrag.live) {
      const dx = Math.abs(e.clientX - rngDrag.x0), dy = Math.abs(e.clientY - rngDrag.y0);
      if (dx < 6 && dy < 6) return;
      if (dy > dx) { rngDrag = null; return; } // scrolling the page
      rngDrag.live = true;
      pfocus(el);
      el.classList.add('pb-drag');
    }
    e.preventDefault();
    rngSet(el, e.clientX);
  }, { capture: true, passive: false });
  document.addEventListener('pointerup', (e) => end(e, false), true);
  document.addEventListener('pointercancel', (e) => end(e, true), true);
}
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', rngInit, { once: true });
  else rngInit();
}

/* ---------- user-submitted videos on every lesson part (except intro / video / mcq) ----------
   - Gallery "অন্যদের বানানো ভিডিও" for every visitor, when the part has approved videos. Read straight from DO
     Spaces (no Worker, no D1): user-submitted-videos/index.json lists the parts that have any; only then the part's
     videos.json is fetched. Both are rewritten by the Worker on approve/reject (worker/videos.js → publishPart).
   - Button "ভিডিও জেনারেট এর জন্য প্রম্পট কপি করুন" (or "ভিডিও জেনারেট করুন" with the local Claude bridge) for any
     logged-in user. shared/js/video-prompt.js, docs/16-video-prompt.md. */
// No generate button on these parts. The gallery shows on any listed part, intro included: the old per-chapter scene
// videos users made were moved to the intro when the video parts were removed (user 2026-12-05).
const VIDEO_SKIP = new Set(['intro', 'video', 'mcq']);
const SPACES_ORIGIN = 'https://porashuna.sgp1.digitaloceanspaces.com';
/** Base URL of user-submitted videos on Spaces (localhost uploads live under dev/). */
export const videoStoreBase = () => `${SPACES_ORIGIN}/${['localhost', '127.0.0.1'].includes(location.hostname) ? 'dev/' : ''}user-submitted-videos/`;
async function videoPromptInit() {
  const ch = chapterOf();
  if (!ch || ch.part === 'mcq' || !document.querySelector('nav.lesson-pager')) return;
  const [me, index] = await Promise.all([whoAmI(), fetch(`${videoStoreBase()}index.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null)]);
  const listed = !!index?.parts?.[`${ch.id}/${ch.part}`];
  if (!me && !listed) return; // most visits: one small cached JSON, no module load
  // The generate button (user 2026-12-05): never on phones/tablets (device type, not screen width — making a video needs
  // Claude Code on a computer), and not when the part already has an approved video (no duplicates).
  const button = me && !listed && !VIDEO_SKIP.has(ch.part) && !isMobileOrTablet();
  if (!button && !listed) return;
  const mod = await import('./video-prompt.js');
  if (listed) mod.mountGallery().catch((e) => console.warn('[video-prompt] gallery:', e));
  if (button) await mod.mount();
  else if (me) console.info('[video-prompt] button hidden:', listed ? 'this part already has a video' : 'phone or tablet');
}
/** Phone or tablet by device type, not by viewport width. iPadOS 13+ says "Macintosh", so touch points tell it apart. */
export function isMobileOrTablet() {
  const n = navigator;
  if (n.userAgentData && typeof n.userAgentData.mobile === 'boolean' && n.userAgentData.mobile) return true;
  if (/Android|iPhone|iPad|iPod|Mobile|Tablet|Silk|Kindle|KFAPWI|PlayBook|BB10|IEMobile|Opera Mini|webOS/i.test(n.userAgent)) return true;
  return /Mac/.test(n.platform || '') && n.maxTouchPoints > 1; // iPad in desktop mode
}
if (typeof document !== 'undefined') {
  const go = () => videoPromptInit().catch((e) => console.warn('[video-prompt] not shown:', e));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go, { once: true }); else go();
}

/* ---------- 5E switch (user 2026-12-14): সাধারণ | ৫ই পদ্ধতি ----------
   A chapter can also have a 5E version (Engage → Explore → Explain → Elaborate → Evaluate, docs/26-5e.md). It lives on
   the DO Spaces CDN at /5e/<same path as book/…/<slug>/>. No DB and no list in the repo: the page asks the bucket for
   the chapter's marker file 5e.json; only when it exists is the switch shown (answer cached per tab session).
   Locally (dev server) the same path is read from the repo's 5e/ folder. */
const FIVE_E_HOSTS = new Set(['porashona.bd', 'www.porashona.bd', 'cdn.porashona.bd']);
async function fiveEInit() {
  const ch = chapterOf();
  if (!ch || document.getElementById('pb-5e')) return;
  const base = FIVE_E_HOSTS.has(location.hostname) ? 'https://cdn.porashona.bd' : '';
  const url = `${base}/5e/${ch.id}/`;
  const key = `pb-5e:${ch.id}`;
  let has = null;
  try { has = sessionStorage.getItem(key); } catch { /* private mode */ }
  if (has === null) {
    has = await fetch(`${url}5e.json`, { cache: 'no-cache' }).then((r) => (r.ok ? '1' : '0')).catch(() => '0');
    try { sessionStorage.setItem(key, has); } catch { /* ignore */ }
  }
  if (has !== '1') return;
  if (!document.getElementById('pb-5e-css')) document.head.insertAdjacentHTML('beforeend', `<style id="pb-5e-css">
#pb-5e{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.4rem 1rem;padding:.45rem 1rem;background:#eef2fc;border-bottom:1px solid #c9d4f2;font-size:1rem;line-height:1.5;color:#23203a}
#pb-5e .m{display:inline-flex;border:2px solid #2c4fa3;border-radius:999px;overflow:hidden}
#pb-5e .m a,#pb-5e .m span{padding:.15rem .9rem;text-decoration:none;color:#2c4fa3;font-weight:600}
#pb-5e .m [aria-current]{background:#2c4fa3;color:#fff}
#pb-5e .m a:focus-visible{outline:3px solid #f2b705;outline-offset:-3px}</style>`);
  const bar = document.createElement('div');
  bar.id = 'pb-5e';
  bar.innerHTML = `<span>এই অধ্যায়টি নতুন <b>৫ই পদ্ধতিতেও</b> পড়া যায়: আগ্রহ জাগাও, খুঁজে দেখো, বুঝে নাও, আরও জানো, যাচাই করো।</span><nav class="m" aria-label="পড়ার ধরন"><span aria-current="page">সাধারণ</span><a href="${url}index">৫ই পদ্ধতি</a></nav>`;
  const top = document.querySelector('header.topbar');
  if (top) top.after(bar); else document.body.prepend(bar);
}
if (typeof document !== 'undefined') {
  const go5 = () => fiveEInit().catch(() => {});
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go5, { once: true }); else go5();
}
