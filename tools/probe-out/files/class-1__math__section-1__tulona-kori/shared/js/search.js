// Site search (docs/20-search.md) + the lesson topbar's hide-on-scroll / one-row phone layout: a popup over every page — the site header's search button, a button the script
// adds to each lesson page's topbar, the "/" key and Ctrl/⌘+K open it. Results show while typing, each with a
// breadcrumb (শ্রেণি › বই › অধ্যায় › অংশ) whose parts are links too.
// Data: /shared/data/search.json (scripts/lib/search-index.mjs, made by the build) — loaded on first use (prefetched
// when the pointer or focus reaches a search button), searched in memory. No Worker or D1 call.
(() => {
  if (window.__pbSearch) return;
  window.__pbSearch = 1;
  const INDEX = '/shared/data/search.json';
  const SPRITE = '/shared/icons/icons.svg';
  const MAX = 40;
  const bn = (v) => String(v).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ic = (n) => `<svg class="pbs-ic" aria-hidden="true" focusable="false"><use href="${SPRITE}#i-${n}"/></svg>`;
  const GLASS = '<svg class="pbs-glass" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
  const store = { get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } } };

  /* ---------- text folding ----------
     strict: NFC, no ZWJ/ZWNJ, Bangla digits → 0-9, lower case, punctuation → space.
     loose (what matching uses): also folds spellings students mix up — ী/ি, ূ/ু, শ/ষ/স, ণ/ন, য/জ, ঙ/ং, ৎ/ত, ঁ dropped —
     one character in, one out (except the dropped ones), so a match can be mapped back for highlighting. */
  const FOLD = { 'ী': 'ি', 'ূ': 'ু', 'ষ': 'শ', 'স': 'শ', 'ণ': 'ন', 'য': 'জ', 'ঙ': 'ং', 'ৎ': 'ত' };
  const DROP = /[‌‍ঁ­]/; // ZWNJ, ZWJ, ঁ, soft hyphen
  const DIG = '০১২৩৪৫৬৭৮৯';
  const PUNCT = /[^\p{L}\p{N}\p{M}]/u;
  // returns the folded string; with map=true also { s, at } where at[i] = index in the NFC text of folded char i
  function fold(text, map = false) {
    const t = String(text || '').normalize('NFC');
    let s = '', last = ' ';
    const at = map ? [] : null;
    for (let i = 0; i < t.length; i++) {
      let ch = t[i];
      if (DROP.test(ch)) continue;
      const d = DIG.indexOf(ch); if (d >= 0) ch = String(d);
      ch = FOLD[ch] || ch.toLowerCase();
      if (PUNCT.test(ch)) { if (last === ' ') continue; ch = ' '; }
      s += ch; last = ch; if (map) at.push(i);
    }
    if (s.endsWith(' ')) { s = s.slice(0, -1); if (map) at.pop(); }
    return map ? { s, at, t } : s;
  }

  /* ---------- index ---------- */
  let data = null, loading = null;
  // records: { k: 0 chapter | 1 part | 2 heading, c: chapter, p: part index, text, a: anchor, f: folded text, x: folded context }
  function load() {
    loading ||= fetch(INDEX).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((j) => {
      const classes = j.classes.map(([n, label]) => ({ n, label }));
      const books = j.books.map(([ci, slug, title]) => ({ cls: classes[ci], slug, title }));
      const recs = [];
      const chapters = j.ch.map(([bi, n, key, title, blurb, parts, heads]) => {
        const book = books[bi], en = book.slug === 'english' || /-en$/.test(book.slug);
        const c = { book, n, key, title, blurb, parts, en, label: en ? `${book.slug === 'english' ? 'Unit' : 'Chapter'} ${n}` : `অধ্যায় ${bn(n)}` };
        // context: class (label + number), book, chapter title + its Banglish slug — a word may match here,
        // but at least one word has to be in the record's own text
        const ctx = fold(`${book.cls.label} ${book.cls.n} class ${book.title} ${book.slug} ${title} ${key.split('/').pop().replace(/-/g, ' ')}`);
        recs.push({ k: 0, c, p: 0, text: title, f: fold(`${title} ${key.split('/').pop().replace(/-/g, ' ')}`), b: fold(blurb), x: ctx });
        // "পাঠ ৩–৪ (প্রথম ভাগ): ভাইরাস" → matched as "ভাইরাস" (+ its Banglish slug); the "পাঠ …" prefix only as context
        parts.forEach(([slug, label], p) => {
          if (slug === 'intro') return;
          const m = label.match(/^([^:]{1,40}):\s*(.+)$/);
          recs.push({ k: 1, c, p, text: label, f: fold(`${m ? m[2] : label} ${slug.replace(/-/g, ' ')}`), x: `${ctx} ${fold(m ? m[1] : '')}` });
        });
        for (const [p, text, a] of heads) recs.push({ k: 2, c, p, text, a, f: fold(text), x: ctx });
        return c;
      });
      data = { classes, books, chapters, recs };
      return data;
    }).catch((e) => { loading = null; throw e; });
    return loading;
  }

  const partUrl = (c, p) => `/book/${c.key}/lesson/${c.parts[p][0] === 'intro' ? 'intro' : c.parts[p][0]}`;
  const recUrl = (r) => (r.k === 0 ? partUrl(r.c, 0) : partUrl(r.c, r.p) + (r.a ? `#${encodeURIComponent(r.a)}` : ''));

  /* ---------- search ---------- */
  const wordStart = (hay, i) => i === 0 || hay[i - 1] === ' ';
  function search(q, cls) {
    const fq = fold(q); if (!fq) return [];
    const words = [...new Set(fq.split(' '))];
    const out = [];
    for (const r of data.recs) {
      if (cls && r.c.book.cls.n !== cls) continue;
      let score = 0, own = 0;
      for (const w of words) {
        const i = r.f.indexOf(w);
        if (i >= 0) { own++; score += wordStart(r.f, i) ? 10 : 4; continue; }
        if (r.b) { const j = r.b.indexOf(w); if (j >= 0) { own++; score += wordStart(r.b, j) ? 4 : 2; continue; } }
        if (r.x.indexOf(w) >= 0) { score += 1; continue; }
        score = -1; break;
      }
      if (score < 0 || !own) continue;
      if (words.length > 1 && r.f.includes(fq)) score += 12;
      if (r.f.startsWith(fq)) score += 8;
      if (r.f === fq || r.f.startsWith(`${fq} `)) score += 6;
      score += [14, 9, 0][r.k] - Math.min(4, r.text.length / 30);
      out.push([score, r]);
    }
    out.sort((a, b) => b[0] - a[0] || a[1].c.book.cls.n - b[1].c.book.cls.n || a[1].c.n - b[1].c.n || a[1].p - b[1].p);
    return { total: out.length, list: out.slice(0, MAX).map((x) => x[1]), words };
  }
  // <mark> the query words in text (matched on the folded form, mapped back to the original characters)
  function mark(text, words) {
    const { s, at, t } = fold(text, true);
    const on = new Uint8Array(t.length);
    for (const w of words) {
      let i = s.indexOf(w);
      while (i >= 0) { for (let k = i; k < i + w.length; k++) on[at[k]] = 1; i = s.indexOf(w, i + w.length); }
    }
    let html = '', open = false;
    for (let i = 0; i < t.length; i++) {
      // keep combining marks (vowel signs) with their letter, so a highlight never splits a syllable
      if (on[i] && !open) { html += '<mark>'; open = true; } else if (!on[i] && open && !/\p{M}/u.test(t[i])) { html += '</mark>'; open = false; }
      html += esc(t[i]);
    }
    return open ? `${html}</mark>` : html;
  }

  /* ---------- UI ---------- */
  const CSS = `
.pbs-btn{display:inline-flex;align-items:center;justify-content:center;gap:.4rem;font:inherit;font-size:.92rem;line-height:1;color:inherit;background:transparent;border:1.5px solid currentColor;border-radius:999px;padding:.38rem .75rem;cursor:pointer;opacity:.9;white-space:nowrap}
.pbs-btn:hover{opacity:1;background:rgba(127,127,127,.12)}.pbs-btn:focus-visible{outline:3px solid #1d7bff;outline-offset:2px}
.pbs-btn .pbs-glass{width:1.05rem;height:1.05rem;flex:none}
.pbs-btn kbd{font:inherit;font-size:.75rem;border:1px solid currentColor;border-radius:5px;padding:0 .3rem;opacity:.65}
.pbs-top{margin-left:auto}
header.topbar{transition:transform .25s ease}
header.topbar.tb-hide{transform:translateY(calc(-100% - 2rem))}
header.topbar.tb-plain{display:flex;flex-wrap:wrap;align-items:center;gap:.3rem 1rem;padding:.45rem 1rem;box-shadow:0 1px 0 rgba(127,127,127,.35)}
header.topbar.tb-plain a{color:inherit}
@media (prefers-reduced-motion:reduce){header.topbar{transition:none}}
@media (max-width:640px){
header.topbar{display:flex!important;align-items:center!important;flex-wrap:nowrap!important;gap:.6rem!important}
header.topbar>nav.crumbs{flex:1 1 auto!important;min-width:0!important;flex-wrap:nowrap!important;white-space:nowrap;overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;scrollbar-width:none}
header.topbar>nav.crumbs::-webkit-scrollbar{display:none}
header.topbar>nav.crumbs>*{white-space:nowrap;flex:none}
header.topbar>:not(nav.crumbs):not(.pbs-btn):not(:has(button)){display:none!important}
header.topbar>:has(button)>:not(button):not(:has(button)){display:none!important}
header.topbar>:has(button),header.topbar>.pbs-top{flex:none}
header.topbar>:has(button) button:not(.pbs-btn) span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
}
@media (max-width:640px){.pbs-btn .pbs-l,.pbs-btn kbd{display:none}.pbs-btn{padding:.42rem}}
.pbs-dlg{width:min(46rem,calc(100vw - 1.5rem));max-height:min(40rem,calc(100dvh - 3rem));margin:max(1.5rem,6vh) auto auto;padding:0;border:0;border-radius:18px;background:#fffdf8;color:#23201c;box-shadow:0 30px 80px -20px rgba(0,0,0,.55);font-family:'Noto Serif Bengali',serif;overflow:hidden}
.pbs-dlg[open]{display:flex;flex-direction:column}
.pbs-dlg::backdrop{background:rgba(20,16,10,.55);backdrop-filter:blur(2px)}
.pbs-hd,.pbs-chips,.pbs-ft{flex:none}
.pbs-hd{display:flex;align-items:center;gap:.6rem;padding:.8rem 1rem;border-bottom:1px solid #eadfca}
.pbs-hd .pbs-glass{width:1.35rem;height:1.35rem;color:#a2541b;flex:none}
.pbs-in{flex:1;min-width:0;font:inherit;font-size:1.12rem;border:0;background:none;color:inherit;outline:none;padding:.3rem 0}
.pbs-dlg .pbs-in,.pbs-dlg .pbs-in:focus,.pbs-dlg .pbs-in:focus-visible{outline:none;box-shadow:none;border:0}
.pbs-in::placeholder{color:#9a8f7e}
.pbs-in::-webkit-search-cancel-button{display:none}
.pbs-x{font:inherit;font-size:.8rem;border:1px solid #d8cbb3;background:#f7efe0;color:#5d5548;border-radius:6px;padding:.15rem .45rem;cursor:pointer}
.pbs-xc{display:none}
@media (max-width:640px),(pointer:coarse){.pbs-x{font-size:1.5rem;line-height:1;width:2.25rem;height:2.25rem;padding:0;display:grid;place-items:center;border-radius:50%}.pbs-xk{display:none}.pbs-xc{display:inline}}
.pbs-chips{display:flex;gap:.35rem;overflow-x:auto;padding:.55rem 1rem;border-bottom:1px solid #f0e7d6;scrollbar-width:thin}
.pbs-chips[hidden]{display:none}
.pbs-chip{font:inherit;font-size:.82rem;white-space:nowrap;border:1px solid #e2d5bd;background:#fff;color:#5d5548;border-radius:999px;padding:.18rem .7rem;cursor:pointer}
.pbs-chip[aria-pressed="true"]{background:#23201c;border-color:#23201c;color:#fff}
.pbs-body{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:.35rem .5rem .6rem}
.pbs-msg{padding:1.4rem 1rem;text-align:center;color:#6d6455;line-height:1.7}
.pbs-sub{font-size:.8rem;color:#665c4c;padding:.45rem .6rem .25rem}
.pbs-list{list-style:none;margin:0;padding:0}
.pbs-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.pbs-item{border-radius:12px;padding:.55rem .65rem;display:flex;gap:.65rem;align-items:flex-start;cursor:pointer}
.pbs-item[aria-selected="true"]{background:#fbefd9;box-shadow:inset 3px 0 0 #d9822b}
.pbs-kind{flex:none;width:2rem;height:2rem;border-radius:9px;display:grid;place-items:center;background:#f3e8d2;margin-top:.1rem}
.pbs-kind .pbs-ic{width:1.3rem;height:1.3rem}
.pbs-kind.k2{background:#eef3f7;color:#3f6075;font-weight:700;font-size:1.05rem}
.pbs-main{min-width:0;flex:1}
.pbs-t{display:block;color:#23201c;text-decoration:none;font-weight:600;line-height:1.5;font-size:1rem}
.pbs-t:hover{text-decoration:underline}
.pbs-d{font-size:.84rem;color:#6d6455;line-height:1.55;margin-top:.1rem;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.pbs-crumbs{display:flex;flex-wrap:wrap;align-items:center;gap:.1rem .3rem;font-size:.78rem;line-height:1.5;margin-top:.2rem;color:#665c4c}
.pbs-crumbs [data-href]{color:#8a5a22;border-radius:4px;cursor:pointer}.pbs-crumbs [data-href]:hover{text-decoration:underline}
.pbs-crumbs .sep{opacity:.6}
.pbs-dlg mark{background:#ffe08a;color:inherit;border-radius:3px;padding:0 .05em}
.pbs-ft{display:flex;gap:1rem;flex-wrap:wrap;justify-content:space-between;padding:.5rem 1rem;border-top:1px solid #eadfca;font-size:.78rem;color:#665c4c;background:#fbf6ec}
.pbs-ft kbd{font:inherit;border:1px solid #d8cbb3;background:#fff;border-radius:5px;padding:0 .3rem}
.pbs-recent{display:flex;flex-wrap:wrap;gap:.4rem;padding:.2rem .6rem .6rem}
.pbs-recent button{font:inherit;font-size:.86rem;border:1px solid #e2d5bd;background:#fff;border-radius:999px;padding:.2rem .75rem;cursor:pointer;color:#5d5548}
.pbs-spin{display:inline-block;width:1.1rem;height:1.1rem;border:2.5px solid #e2d5bd;border-top-color:#d9822b;border-radius:50%;animation:pbs-r .8s linear infinite;vertical-align:-.2rem;margin-right:.4rem}
@keyframes pbs-r{to{transform:rotate(360deg)}}
@media (max-width:640px){.pbs-dlg{width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;margin:0;border-radius:0}.pbs-ft{display:none}}
@media (prefers-reduced-motion:reduce){.pbs-spin{animation:none}}
`;
  const css = () => { if (!document.getElementById('pbs-css')) document.head.insertAdjacentHTML('beforeend', `<style id="pbs-css">${CSS}</style>`); };
  let dlg = null, input, body, chipsEl, cls = 0, sel = 0, shown = [], lastFocus = null;
  const KIND = [{ icon: 'book', name: 'অধ্যায়' }, { icon: 'pencil', name: 'অংশ' }, { icon: null, name: 'শিরোনাম' }];

  function build() {
    css();
    dlg = document.createElement('dialog');
    dlg.className = 'pbs-dlg';
    dlg.setAttribute('aria-label', 'পড়াশোনায় খুঁজুন');
    dlg.innerHTML = `<div class="pbs-hd">${GLASS}<input class="pbs-in" type="search" autocomplete="off" spellcheck="false" enterkeyhint="go"
        placeholder="অধ্যায়, অংশ বা বিষয় লিখে খুঁজুন…" aria-label="খুঁজুন" role="combobox" aria-expanded="false" aria-autocomplete="list">
        <button type="button" class="pbs-x"><span class="pbs-xk">Esc</span><span class="pbs-sr">বন্ধ করুন</span><span class="pbs-xc" aria-hidden="true">&times;</span></button></div>
      <div class="pbs-chips" role="group" aria-label="শ্রেণি বেছে নিন"></div>
      <div class="pbs-body" aria-live="polite" tabindex="0" aria-label="ফলাফল"></div>
      <div class="pbs-ft"><span><kbd>↑</kbd> <kbd>↓</kbd> বেছে নিন · <kbd>Enter</kbd> খুলুন · <kbd>Esc</kbd> বন্ধ</span><span><kbd>/</kbd> চাপলেই যেকোনো পাতায় খোঁজা</span></div>`;
    document.body.append(dlg);
    input = dlg.querySelector('.pbs-in'); body = dlg.querySelector('.pbs-body'); chipsEl = dlg.querySelector('.pbs-chips');
    let raf = 0;
    let urlT = 0;
    input.addEventListener('input', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(run); clearTimeout(urlT); urlT = setTimeout(() => syncUrl(), 300); });
    input.addEventListener('keydown', onKey);
    dlg.querySelector('.pbs-x').onclick = () => dlg.close();
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) { dlg.close(); return; }
      const rq = e.target.closest('[data-q]');
      if (rq) { input.value = rq.dataset.q; run(); syncUrl(); input.focus(); return; }
      const chip = e.target.closest('[data-c]');
      if (chip) { cls = +chip.dataset.c || 0; store.set('pb_search_cls', cls); paintChips(); run(); syncUrl(); input.focus(); return; }
      const h = e.target.closest('[data-href]');
      if (h) { remember(); const d = h.dataset.href; const url = new URL(window.PB_SITE && d.startsWith('/') ? window.PB_SITE + d : d, location.href).href; if (e.ctrlKey || e.metaKey) { window.open(url, '_blank', 'noopener'); return; } if (sameDoc(url)) dlg.close(); location.href = url; return; }
      const it = e.target.closest('.pbs-item');
      if (it) go(+it.dataset.i, e.ctrlKey || e.metaKey);
    });
    dlg.addEventListener('close', () => { syncUrl(true); document.documentElement.style.overflow = ''; lastFocus?.focus?.({ preventScroll: true }); });
    cls = +store.get('pb_search_cls') || 0;
  }
  /* Search in the URL (user, 2026-12-09): ?search=<text>&class=<one…ten | nine-ten | eleven-twelve> mirrors the open
     search, so a search can be shared or bookmarked; opening such a URL opens the search popup with it. */
  const CW = { 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine-ten', 11: 'eleven-twelve' };
  const clsFromWord = (w) => { if (!w) return 0; if (/^\d+$/.test(w)) return +w; const hit = Object.entries(CW).find(([, v]) => v === w || v.split('-')[0] === w); return hit ? +hit[0] : 0; };
  function syncUrl(clear = false) {
    const u = new URL(location.href);
    u.searchParams.delete('q');
    const q = clear ? '' : input.value.trim();
    if (q) u.searchParams.set('search', q); else u.searchParams.delete('search');
    if (q && cls && CW[cls]) u.searchParams.set('class', CW[cls]); else u.searchParams.delete('class');
    const next = u.pathname + (u.searchParams.toString() ? `?${u.searchParams}` : '') + u.hash;
    if (next !== location.pathname + location.search + location.hash) history.replaceState(history.state, '', next);
  }
  const sameDoc = (href) => { const u = new URL(href, location.href); return u.pathname === location.pathname; };

  /* Class chips only make sense once something is typed (user report #34): hidden while the box is empty. */
  const chipsVisible = () => !!data && !!input.value.trim();
  function paintChips() {
    if (!data) { chipsEl.hidden = true; return; }
    if (cls && !data.classes.some((c) => c.n === cls)) cls = 0;
    chipsEl.innerHTML = [`<button type="button" class="pbs-chip" data-c="0" aria-pressed="${!cls}">সব শ্রেণি</button>`,
      ...data.classes.map((c) => `<button type="button" class="pbs-chip" data-c="${c.n}" aria-pressed="${cls === c.n}">${esc(c.label)}</button>`)].join('');
    chipsEl.hidden = !chipsVisible();
  }

  function crumbs(r) {
    const c = r.c, b = c.book;
    const bits = [`<span data-href="/#class-${b.cls.n}">${esc(b.cls.label)}</span>`, `<span data-href="/#class-${b.cls.n}/${esc(b.slug)}">${esc(b.title)}</span>`];
    if (r.k > 0) bits.push(`<span data-href="${partUrl(c, 0)}">${esc(c.label)}: ${esc(c.title)}</span>`);
    else bits.push(`<span>${esc(c.label)}</span>`);
    if (r.k === 2) bits.push(`<span data-href="${partUrl(c, r.p)}">${esc(c.parts[r.p][1])}</span>`);
    return `<span class="pbs-crumbs">${bits.join('<span class="sep" aria-hidden="true">›</span>')}</span>`;
  }

  // combobox: point aria-controls at the list only while it exists (axe aria-valid-attr-value)
  function listOn(on) {
    input.setAttribute('aria-expanded', on);
    if (on) input.setAttribute('aria-controls', 'pbs-list');
    else { input.removeAttribute('aria-controls'); input.removeAttribute('aria-activedescendant'); }
  }

  function idle() {
    const recent = store.get('pb_search_recent') || [];
    body.innerHTML = `${recent.length ? `<p class="pbs-sub">সাম্প্রতিক খোঁজ</p><div class="pbs-recent">${recent.map((q) => `<button type="button" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>` : ''}
      <p class="pbs-msg">${data ? `${bn(data.chapters.length)}টি অধ্যায়ের নাম, অংশ আর শিরোনামে খোঁজা যাবে।<br>যেমন: <button type="button" class="pbs-chip" data-q="ভাইরাস">ভাইরাস</button> <button type="button" class="pbs-chip" data-q="ভগ্নাংশ">ভগ্নাংশ</button> <button type="button" class="pbs-chip" data-q="সালোকসংশ্লেষণ">সালোকসংশ্লেষণ</button>` : '<span class="pbs-spin"></span>খোঁজার তালিকা আনছি…'}</p>`;
    shown = []; listOn(false);
  }

  function run() {
    if (!dlg?.open) return;
    const q = input.value.trim();
    chipsEl.hidden = !chipsVisible();
    if (!data) { if (q) { body.innerHTML = '<p class="pbs-msg"><span class="pbs-spin"></span>খোঁজার তালিকা আনছি…</p>'; listOn(false); } else idle(); return; }
    if (!q) { idle(); return; }
    const t0 = performance.now();
    const { total, list, words } = search(q, cls);
    shown = list; sel = 0;
    if (!list.length) {
      body.innerHTML = `<p class="pbs-msg">"${esc(q)}" ${cls ? 'এই শ্রেণিতে ' : ''}পাওয়া যায়নি।${cls ? '<br><button type="button" class="pbs-chip" data-c="0">সব শ্রেণিতে খুঁজুন</button>' : '<br>বানান একটু বদলে বা ছোট করে লিখে দেখুন।'}</p>`;
      listOn(false);
      return;
    }
    const ms = Math.max(1, Math.round(performance.now() - t0));
    body.innerHTML = `<p class="pbs-sub">${bn(total)}টি ফলাফল${total > MAX ? ` · প্রথম ${bn(MAX)}টি দেখানো হচ্ছে` : ''} · ${bn(ms)} মি.সে.</p>
      <ul class="pbs-list" id="pbs-list" role="listbox" aria-label="ফলাফল">${list.map((r, i) => `<li class="pbs-item" role="option" id="pbs-o${i}" data-i="${i}" aria-selected="${i === 0}">
        <span class="pbs-kind k${r.k}" title="${KIND[r.k].name}">${KIND[r.k].icon ? ic(KIND[r.k].icon) : '#'}</span>
        <span class="pbs-main"><span class="pbs-t">${mark(r.text, words)}</span>
        ${r.k === 0 && r.c.blurb ? `<span class="pbs-d">${mark(r.c.blurb, words)}</span>` : ''}${crumbs(r)}</span></li>`).join('')}</ul>`;
    listOn(true);
    input.setAttribute('aria-activedescendant', 'pbs-o0');
  }

  function select(i) {
    if (!shown.length) return;
    sel = (i + shown.length) % shown.length;
    body.querySelectorAll('.pbs-item').forEach((el, j) => el.setAttribute('aria-selected', j === sel));
    const el = body.querySelector(`#pbs-o${sel}`);
    el?.scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', `pbs-o${sel}`);
  }
  function remember() {
    const q = input.value.trim(); if (!q) return;
    const list = (store.get('pb_search_recent') || []).filter((x) => x !== q);
    store.set('pb_search_recent', [q, ...list].slice(0, 6));
  }
  function go(i, newTab = false) {
    const r = shown[i]; if (!r) return;
    remember();
    // on cdn.porashona.bd (vocational pages, docs/06) site paths live on porashona.bd: PB_SITE comes from the CDN shim
    const url = window.PB_SITE && recUrl(r).startsWith('/') ? window.PB_SITE + recUrl(r) : recUrl(r);
    if (newTab) { window.open(url, '_blank', 'noopener'); return; }
    if (sameDoc(url)) dlg.close();
    location.href = url;
  }
  function onKey(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); select(sel + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); select(sel - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); go(sel, e.ctrlKey || e.metaKey); }
  }

  function open(q, c) {
    if (!dlg) build();
    if (c) cls = c;
    if (dlg.open) { input.focus(); input.select(); return; }
    lastFocus = document.activeElement;
    paintChips();
    if (typeof q === 'string') input.value = q;
    dlg.showModal();
    document.documentElement.style.overflow = 'hidden';
    input.focus(); input.select();
    run();
    if (typeof q === 'string' && q) syncUrl();
    if (!data) load().then(() => { paintChips(); run(); }).catch(() => { body.innerHTML = '<p class="pbs-msg">খোঁজার তালিকা আনা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।</p>'; });
  }

  /* ---------- entry points ---------- */
  const typing = (el) => el && (el.isContentEditable || /^(input|textarea|select)$/i.test(el.tagName));
  addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.altKey) return;
    if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); open(); return; }
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !typing(e.target) && !document.querySelector('dialog[open]:not(.pbs-dlg)')) { e.preventDefault(); open(); }
  });
  const prefetch = () => { load().catch(() => {}); };
  const wire = (btn) => {
    btn.addEventListener('click', () => open());
    btn.addEventListener('pointerenter', prefetch, { once: true });
    btn.addEventListener('focus', prefetch, { once: true });
    btn.addEventListener('touchstart', prefetch, { once: true, passive: true });
  };
  const button = (extra = '') => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = `pbs-btn ${extra}`; b.title = 'খুঁজুন ( / )';
    b.setAttribute('aria-label', 'খুঁজুন'); b.setAttribute('aria-keyshortcuts', '/ Control+K');
    b.innerHTML = `${GLASS}<span class="pbs-l">খুঁজুন</span><kbd>/</kbd>`;
    return b;
  };
  function mount() {
    css();
    // site header (scripts/site-header.mjs puts an empty [data-pb-search] button there)
    document.querySelectorAll('[data-pb-search]').forEach(wire);
    // lesson pages: each chapter has its own topbar design — the button inherits its text colour
    const top = document.querySelector('header.topbar');
    if (top && !top.querySelector('.pbs-btn')) { const b = button('pbs-top'); top.append(b); wire(b); }
    if (top) autoHide(top);
    // ?search=<text>&class=<word> (or the older ?q=) on any page opens the search with that text and class
    const sp = new URLSearchParams(location.search);
    const q = sp.get('search') ?? sp.get('q');
    if (q) open(q, clsFromWord(sp.get('class')));
  }
  // lesson topbar: slides away while scrolling down, comes back on scroll up, near the top, or on keyboard focus.
  // Phones (<= 640px, CSS above): one row — crumbs fill the width and scroll sideways, search button on the right,
  // the chapter's badge/score widgets hidden (its buttons, e.g. sound on/off, stay).
  function autoHide(bar) {
    if (bar.dataset.tbAuto) return;
    bar.dataset.tbAuto = 1;
    // every topbar sticks (user, 2026-12-10): ~110 chapters drew theirs static/relative — make those sticky, give a
    // see-through one the page colour (inherited, so it follows dark mode) and a stacking level above the content
    const cs = getComputedStyle(bar);
    if (cs.position === 'static' || cs.position === 'relative') { bar.style.position = 'sticky'; bar.style.top = '0'; }
    if (cs.zIndex === 'auto') bar.style.zIndex = '40';
    const clear = (c) => c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c);
    if (clear(cs.backgroundColor) && cs.backgroundImage === 'none') {
      const body = getComputedStyle(document.body).backgroundColor;
      bar.style.backgroundColor = clear(body) ? getComputedStyle(document.documentElement).backgroundColor : 'inherit';
      if (clear(getComputedStyle(bar).backgroundColor)) bar.style.backgroundColor = '#fff';
      bar.classList.add('tb-plain'); // an unstyled topbar: page-coloured links, some padding, a thin bottom line
    }
    let last = scrollY, busy = false;
    addEventListener('scroll', () => {
      if (busy) return;
      busy = true;
      requestAnimationFrame(() => {
        busy = false;
        const y = scrollY, d = y - last;
        if (y <= bar.offsetHeight) { bar.classList.remove('tb-hide'); last = y; return; }
        if (Math.abs(d) < 8) return;
        bar.classList.toggle('tb-hide', d > 0);
        last = y;
      });
    }, { passive: true });
    bar.addEventListener('focusin', () => bar.classList.remove('tb-hide'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  window.pbSearch = { open };
})();
