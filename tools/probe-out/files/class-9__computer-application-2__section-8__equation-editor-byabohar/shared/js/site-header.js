// Site header behaviour (markup: scripts/site-header.mjs, styles: shared/css/site-header.css).
// Books mega menu: click, or hover on a mouse with a short delay; class tabs switch by hover / click / arrow keys;
// Escape or a click outside closes. Phones: drawer with the books as an accordion. Marks the current page, shows the
// bell when logged in. "ড্যাশবোর্ড" is a plain link: the server sends logged-out visitors to /login and back.
(() => {
  const hd = document.getElementById('site-header');
  if (!hd || hd.dataset.ready) return;
  hd.dataset.ready = '1';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const nav = $('#sh-nav'), burger = $('.sh-burger', hd), backdrop = $('.sh-backdrop');
  const megaLi = $('.sh-has-mega', hd), megaBtn = $('.sh-mega-btn', hd), mega = $('#sh-mega');
  const phone = () => matchMedia('(max-width: 960px)').matches;
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };

  /* current page */
  const p = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/');
  const cur = p === '/' ? 'home' : p.replace(/^\/|\/$/g, '');
  $$('[data-nav]', hd).forEach((a) => { if (a.dataset.nav === cur) a.setAttribute('aria-current', 'page'); });

  /* sticky shadow */
  const onScroll = () => hd.classList.toggle('is-stuck', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* level tabs (মাধ্যমিক / কারিগরি) + class tabs. Each class tab has data-key = level + class ("g9", "v9").
     Start: the remembered level, then the visitor's own class (dashboard profile cache) or the last one opened. */
  const tabs = $$('.sh-tab', hd), levels = $$('.sh-level', hd);
  const body = $('.sh-mega-body', hd);
  let lvl = levels.length ? (levels.some((l) => l.dataset.lvl === store.get('sh-lvl')) ? store.get('sh-lvl') : levels[0].dataset.lvl) : (tabs[0]?.dataset.lvl || 'g');
  const shown = () => tabs.filter((t) => t.dataset.lvl === lvl);
  const pick = (key, focus = false) => {
    tabs.forEach((t) => {
      const on = t.dataset.key === key;
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      if (on) { if (focus) t.focus(); t.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    });
    $$('.sh-panel', hd).forEach((s) => { s.hidden = s.dataset.key !== key; });
    if (body) body.scrollTop = 0;
  };
  const mine = (() => { try { const c = Number(JSON.parse(store.get('pb-me') || 'null')?.class_level); return c >= 10 && c < 11 ? 9 : c === 12 ? 11 : c; } catch { return 0; } })();
  const setLevel = (k, focus = false) => {
    lvl = k;
    levels.forEach((l) => { const on = l.dataset.lvl === k; l.setAttribute('aria-selected', String(on)); l.tabIndex = on ? 0 : -1; if (on && focus) l.focus(); });
    tabs.forEach((t) => { t.hidden = t.dataset.lvl !== k; });
    const list = shown();
    const n = [mine, store.get('sh-cls')].map(String).find((c) => list.some((t) => t.dataset.cls === c)) || list[0]?.dataset.cls;
    if (n) pick(k + n);
  };
  setLevel(lvl);
  levels.forEach((l, i) => {
    l.addEventListener('click', () => { setLevel(l.dataset.lvl); store.set('sh-lvl', l.dataset.lvl); });
    l.addEventListener('keydown', (e) => {
      const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); const n = levels[(i + k + levels.length) % levels.length]; setLevel(n.dataset.lvl, true); store.set('sh-lvl', n.dataset.lvl); }
    });
  });
  // tabs switch on click / tap only (user 2026-12-04: hover switching was fiddly)
  tabs.forEach((t) => {
    t.addEventListener('click', () => { pick(t.dataset.key); store.set('sh-cls', t.dataset.cls); });
    t.addEventListener('keydown', (e) => {
      const list = shown(), i = list.indexOf(t);
      const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); pick(list[(i + k + list.length) % list.length].dataset.key, true); }
      if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); pick(list[e.key === 'Home' ? 0 : list.length - 1].dataset.key, true); }
    });
  });

  /* mega menu (desktop) / accordion (phone) */
  const setMega = (open) => {
    mega.hidden = !open; megaBtn.setAttribute('aria-expanded', String(open));
    if (open) $('.sh-tab[aria-selected="true"]', hd)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (phone()) { megaLi.classList.toggle('is-open', open); return; } // inside the drawer: no backdrop
    backdrop.hidden = !open; backdrop.style.top = open ? `${hd.getBoundingClientRect().bottom}px` : '';
  };
  const isOpen = () => megaBtn.getAttribute('aria-expanded') === 'true';
  megaBtn.addEventListener('click', () => setMega(!isOpen()));
  let openT = null, closeT = null;
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  megaLi.addEventListener('mouseenter', () => { if (!fine.matches || phone()) return; clearTimeout(closeT); openT = setTimeout(() => setMega(true), 140); });
  megaLi.addEventListener('mouseleave', () => { if (!fine.matches || phone()) return; clearTimeout(openT); closeT = setTimeout(() => setMega(false), 260); });
  mega.addEventListener('click', (e) => { if (e.target.closest('a')) setMega(false); });

  /* phone drawer */
  const setDrawer = (open) => {
    nav.classList.toggle('is-open', open); burger.setAttribute('aria-expanded', String(open));
    backdrop.hidden = !open; backdrop.style.top = '';
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) $('.sh-close', nav).focus(); else if (document.activeElement && nav.contains(document.activeElement)) burger.focus();
  };
  burger.addEventListener('click', () => setDrawer(!nav.classList.contains('is-open')));
  $('.sh-close', nav).addEventListener('click', () => setDrawer(false));
  nav.addEventListener('click', (e) => { if (e.target.closest('a') && phone()) setDrawer(false); }); // links to /#class-… on the home page
  backdrop.addEventListener('click', () => { setMega(false); setDrawer(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (nav.classList.contains('is-open')) setDrawer(false);
    else if (isOpen()) { setMega(false); megaBtn.focus(); }
  });
  document.addEventListener('click', (e) => { if (!phone() && isOpen() && !megaLi.contains(e.target)) setMega(false); });
  matchMedia('(max-width: 960px)').addEventListener('change', () => { setMega(false); setDrawer(false); });

  /* account: bell when logged in (bell.js shows its own slot); the dashboard link works either way */
  if (/(?:^|;\s*)pb_auth=[^;]+/.test(document.cookie)) {
    $$('.sh-dash', hd).forEach((a) => { a.title = 'আপনার ড্যাশবোর্ড'; });
    // logout: any [data-logout] button on the page (only the dashboard's left menu has one since 2026-12-10; it used to
    // sit in this header): end the session, forget this device's cache
    $$('[data-logout]').forEach((b) => {
      b.hidden = false;
      b.addEventListener('click', async () => {
        b.disabled = true;
        try { await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }); } catch { /* offline: still leave */ }
        try { localStorage.removeItem('pb-me'); localStorage.removeItem('pb-unread'); } catch { /* private mode */ }
        location.assign((window.PB_SITE || '') + '/');
      });
    });
    if (!window.__pbBell && !document.querySelector('script[src="/account/bell.js"]')) {
      const s = document.createElement('script'); s.src = '/account/bell.js'; s.defer = true; document.head.append(s);
    }
  }
})();

/* Website language (user, 2026-12-08): Bangla (default) or English for the WEBSITE pages only — every page with this header.
   English pages are real files at /en/<page>, translated at build time (scripts/lib/i18n-pages.mjs), so they arrive in
   English. Lessons have no site header and are never translated. The flags move between the two URLs and remember the
   choice ('pb-lang'); a Bangla website page opened with 'en' remembered jumps to its /en copy from <head>.
   On /en pages, text that page scripts build later (shelf, dashboard …) is translated here from /shared/i18n/en.json —
   exact strings, regex patterns (Western digits), word rules; same rules as the build. [data-no-i18n] and what the
   visitor typed are left alone. */
(() => {
  const KEY = 'pb-lang';
  const onEn = /^\/en(\/|$)/.test(location.pathname);
  const lang = onEn ? 'en' : 'bn';
  const EN_PATHS = /^\/(?:$|#|\?|about\b|contact\b|video-library\b|contributors\b|dashboard\b|login\b|onboarding\b|admin\b|groups\/|reports\/|404\b|index\b)/;
  const bnPath = () => location.pathname.replace(/^\/en(?=\/|$)/, '') || '/';
  document.querySelectorAll('.sh-lang-btn').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    b.addEventListener('click', () => {
      try { localStorage.setItem(KEY, b.dataset.lang); } catch { /* private mode */ }
      if (b.dataset.lang === lang) return;
      const p = bnPath();
      location.href = (window.PB_SITE || '') + (b.dataset.lang === 'en' ? (p === '/' ? '/en/' : '/en' + p) : p) + location.search + location.hash;
    });
  });
  window.pbLang = lang;
  if (!onEn) return;
  try { localStorage.setItem(KEY, 'en'); } catch { /* private mode */ }

  const root = document.documentElement;
  root.classList.add('pb-en');
  const DIG = '০১২৩৪৫৬৭৮৯';
  const west = (s) => s.replace(/[০-৯]/g, (d) => String(DIG.indexOf(d)));
  const SKIP = 'script,style,textarea,input,select,code,pre,[data-no-i18n],[contenteditable="true"]';
  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  let dict = null, pats = [], words = [];

  const tr = (raw) => {
    if (!raw || !/[ঀ-৿]/.test(raw)) return null;
    const lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0];
    const key = west(raw.trim()).replace(/\s+/g, ' ');
    let out = dict[key];
    if (out == null) {
      for (const [re, to] of pats) { if (re.test(key)) { out = key.replace(re, to); break; } }
    }
    if (out != null && /[ঀ-৿]/.test(out) && out.includes(' · ')) { // a pattern left a Bangla segment (book name)
      out = out.split(' · ').map((x) => (x.trim() ? (tr(x) ?? x).trim() : x)).join(' · ');
    }
    if (out == null && key.includes(' · ')) { // "Class 9–10 · গণিত · Chapter 9": translate each part
      const joined = key.split(' · ').map((x) => (x.trim() ? (tr(x) ?? x).trim() : x)).join(' · ');
      if (joined !== key) out = joined;
    }
    if (out == null && words.length) { // last resort: known words (months …), only if nothing Bangla is left
      let w = key; for (const [re, to] of words) w = w.replace(re, to);
      if (!/[ঀ-৿]/.test(w)) out = w;
    }
    if (out == null) out = /[ঀ-৿]/.test(key.replace(/[০-৯]/g, '')) ? null : key; // only digits were Bangla
    return out == null ? null : lead + out + trail;
  };
  const walk = (node) => {
    if (node.nodeType === 3) {
      const p = node.parentElement;
      if (p && !p.closest(SKIP)) { const t = tr(node.nodeValue); if (t != null && t !== node.nodeValue) node.nodeValue = t; }
      return;
    }
    if (node.nodeType !== 1) return;
    if (node.matches(SKIP)) { // form fields: translate the hint text, never what the visitor typed
      if (node.matches('input,textarea') && !node.closest('[data-no-i18n]')) { const v = node.getAttribute('placeholder'); const t = v && tr(v); if (t) node.setAttribute('placeholder', t); }
      return;
    }
    for (const a of ATTRS) { const v = node.getAttribute(a); if (v) { const t = tr(v); if (t != null) node.setAttribute(a, t); } }
    if (node.tagName === 'A') { const h = node.getAttribute('href'); if (h && EN_PATHS.test(h)) node.setAttribute('href', '/en' + h); } // website links stay English
    if (node.matches('input[type=button],input[type=submit]') && node.value) { const t = tr(node.value); if (t != null) node.value = t; }
    for (const c of node.childNodes) walk(c);
  };
  (window.__pbEnDict || fetch(window.__pbDictUrl || '/shared/i18n/en.json').then((r) => r.json())).then((j) => {
    dict = {};
    for (const [k, v] of Object.entries(j.strings || {})) dict[west(k.trim()).replace(/\s+/g, ' ')] = v;
    pats = (j.patterns || []).map(([re, to]) => [new RegExp(re), to]);
    words = Object.entries(j.words || {}).map(([w, to]) => [new RegExp(w, 'g'), to]);
    const t = tr(document.title); if (t) document.title = t;
    document.querySelectorAll('meta[name="description"]').forEach((m) => { const d = tr(m.content); if (d) m.content = d; });
    walk(document.body);
    new MutationObserver((ms) => {
      for (const m of ms) {
        if (m.type === 'characterData') walk(m.target);
        else if (m.type === 'attributes') walk(m.target);
        else m.addedNodes.forEach(walk);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: [...ATTRS, 'href'] });
  }).catch(() => {});
})();
