// "সমস্যা রিপোর্ট" — floating bug-report button on every page (injected by scripts/build.mjs).
// Flow: button → crosshair + dashed frame → drag a box → screenshot of that box → note → POST /api/reports.
// Screenshot: html-to-image (SVG foreignObject = the browser's own renderer), loaded only when needed.
// Self-contained: own styles (prefixed pbr-), no dependencies on the page. No emoji (npm run check).
(() => {
  if (window.__pbReport || window.top !== window) return;
  window.__pbReport = true;

  const SPRITE = '/shared/icons/icons.svg';
  const LIB = 'https://cdn.jsdelivr.net/npm/html-to-image@1.11.13/+esm';
  const FONT = "'Noto Serif Bengali','Noto Sans Bengali','Hind Siliguri',system-ui,sans-serif";
  const MAX_SIDE = 2400;
  const ic = (name, cls = 'pbr-ic') => `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="${SPRITE}#i-${name}"/></svg>`;
  const loggedIn = () => /(?:^|;\s*)pb_auth=[^;]+/.test(document.cookie);

  /* ---------- Cloudflare Turnstile (captcha); off when the server has no site key ---------- */
  let keyP = null, apiP = null;
  const siteKey = () => (keyP ??= fetch('/api/captcha', { credentials: 'same-origin' }).then((r) => r.json()).then((d) => d.siteKey || null).catch(() => { keyP = null; return null; }));
  const loadTurnstile = () => (apiP ??= new Promise((res, rej) => {
    if (window.turnstile) return res(window.turnstile);
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true;
    s.onload = () => res(window.turnstile); s.onerror = () => { apiP = null; rej(new Error('turnstile load')); };
    document.head.appendChild(s);
  }));
  // Renders the widget into box. Resolves to null (captcha off) or { token(), reset(), remove() }.
  async function mountCaptcha(box) {
    const key = await siteKey();
    if (!key) return null;
    try {
      const ts = await loadTurnstile();
      if (!box.isConnected) return null;
      const id = ts.render(box, { sitekey: key, size: 'flexible', theme: 'light', action: 'bug-report' });
      let gone = false;
      return { token: () => (gone ? '' : ts.getResponse(id) || ''), reset: () => { if (!gone) try { ts.reset(id); } catch {} }, remove: () => { if (!gone) { gone = true; try { ts.remove(id); } catch {} } } };
    } catch (e) {
      console.warn('[সমস্যা রিপোর্ট] captcha', e);
      box.innerHTML = '<p class="pbr-noshot" style="margin:0">যাচাইয়ের অংশটি লোড হয়নি। ইন্টারনেট সংযোগ দেখে পাতাটি আবার খুলুন।</p>';
      return { token: () => '', reset() {}, remove() {} };
    }
  }

  const css = `
.pbr-ui, .pbr-ui * { box-sizing: border-box; font-family: ${FONT}; letter-spacing: normal; text-transform: none; }
.pbr-ic { width: 1.25em; height: 1.25em; flex: none; display: inline-block; vertical-align: middle; }
.pbr-btn { position: fixed; left: 14px; bottom: 14px; z-index: 9990; display: inline-flex; align-items: center; gap: 6px;
  padding: 7px 13px 7px 9px; border-radius: 999px; border: 2px solid #23201c; background: #fffdf8; color: #23201c;
  font-size: 14px; font-weight: 700; line-height: 1.2; cursor: pointer; box-shadow: 0 6px 18px -8px rgba(0,0,0,.45); transition: transform .15s, box-shadow .15s; }
.pbr-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 22px -10px rgba(0,0,0,.5); }
.pbr-btn:focus-visible, .pbr-ui button:focus-visible, .pbr-ui a:focus-visible, .pbr-ui textarea:focus-visible { outline: 3px solid #f2b705; outline-offset: 2px; }
.pbr-btn .pbr-ic { width: 22px; height: 22px; }
html.pbr-selecting, html.pbr-selecting * { cursor: crosshair !important; }
html.pbr-selecting .pbr-btn, html.pbr-busy .pbr-btn { visibility: hidden; }
.pbr-overlay { position: fixed; inset: 0; z-index: 2147483000; touch-action: none; user-select: none; -webkit-user-select: none; }
.pbr-frame { position: fixed; inset: 0; pointer-events: none; border: 5px dashed #e8590c; box-shadow: inset 0 0 0 5px rgba(232,89,12,.12), inset 0 0 60px 6px rgba(232,89,12,.38); }
.pbr-sel { position: fixed; border: 2px solid #fff; outline: 2px dashed #e8590c; box-shadow: 0 0 0 100vmax rgba(20,18,15,.38); pointer-events: none; }
.pbr-size { position: absolute; right: 0; bottom: -28px; background: #23201c; color: #fff; font-size: 12px; padding: 2px 8px; border-radius: 6px; white-space: nowrap; }
.pbr-hint { position: fixed; left: 12px; right: 12px; bottom: 22px; margin: 0 auto; width: fit-content; max-width: calc(100vw - 24px); z-index: 2147483001; display: flex; align-items: center; gap: 10px;
  padding: 9px 10px 9px 14px; border-radius: 999px; background: #23201c; color: #fff; font-size: 15px; font-weight: 700; line-height: 1.35; box-shadow: 0 12px 30px -10px rgba(0,0,0,.6); cursor: default !important; }
.pbr-hint .pbr-ic { width: 26px; height: 26px; }
.pbr-hint button { cursor: pointer !important; flex: none; border: 0; border-radius: 999px; padding: 5px 12px; background: #fbf4e6; color: #23201c; font-size: 13px; font-weight: 700; }
.pbr-toast { position: fixed; left: 12px; right: 12px; bottom: 22px; margin: 0 auto; width: fit-content; max-width: calc(100vw - 24px); z-index: 2147483002; display: flex; align-items: center; gap: 10px; padding: 10px 16px; border-radius: 999px; background: #23201c; color: #fff; font-size: 15px; font-weight: 700; }
.pbr-spin { width: 18px; height: 18px; border-radius: 50%; border: 3px solid rgba(255,255,255,.3); border-top-color: #fff; animation: pbr-spin .8s linear infinite; }
@keyframes pbr-spin { to { transform: rotate(360deg); } }
.pbr-back { position: fixed; inset: 0; z-index: 2147483003; background: rgba(20,18,15,.55); display: grid; place-items: center; padding: 16px; overflow-y: auto; }
.pbr-card { position: relative; width: min(100%, 560px); background: #fffdf8; color: #23201c; border-radius: 20px; padding: 22px 22px 18px; box-shadow: 0 30px 60px -20px rgba(0,0,0,.55); overflow: hidden; font-size: 16px; line-height: 1.6; text-align: left; }
.pbr-card::before { content: ''; position: absolute; inset: 0 0 auto; height: 6px; background: linear-gradient(90deg, #0f766e 0 60%, #f2b705 60% 80%, #e8590c 80%); }
.pbr-card h2 { display: flex; align-items: center; gap: 8px; margin: 2px 0 12px; font-size: 21px; line-height: 1.35; font-weight: 800; color: #23201c; }
.pbr-card h2 .pbr-ic { width: 30px; height: 30px; }
.pbr-x { position: absolute; top: 12px; right: 12px; width: 36px; height: 36px; border-radius: 50%; border: 0; background: #f3e8d2; color: #23201c; font-size: 22px; line-height: 1; cursor: pointer; }
.pbr-shot { display: block; width: 100%; max-height: 38vh; object-fit: contain; background: #f3e8d2 repeating-conic-gradient(#efe3cb 0 25%, transparent 0 50%) 0 0 / 16px 16px; border: 1px solid #eadfca; border-radius: 12px; }
.pbr-noshot { padding: 12px 14px; border-radius: 12px; background: #fff6da; border: 1px solid #f3dc8a; font-size: 14px; }
.pbr-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin: 8px 0 12px; font-size: 13px; color: #5d564c; }
.pbr-link { border: 0; background: none; padding: 0; color: #0f766e; font-weight: 700; font-size: 14px; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }
.pbr-card textarea { display: block; width: 100%; min-height: 120px; resize: vertical; padding: 11px 13px; border-radius: 14px; border: 2px solid #eadfca; background: #fff; color: #23201c; font-size: 16px; line-height: 1.6; }
.pbr-card textarea:focus { outline: none; border-color: #0f766e; box-shadow: 0 0 0 4px rgba(15,118,110,.15); }
.pbr-cap { margin-top: 12px; min-height: 65px; }
.pbr-cap:empty { display: none; }
.pbr-err { margin: 10px 0 0; padding: 8px 12px; border-radius: 10px; background: #fdecea; color: #b42318; font-weight: 600; font-size: 14px; }
.pbr-err:empty { display: none; }
.pbr-actions { display: flex; gap: 10px; justify-content: flex-end; flex-wrap: wrap; margin-top: 14px; }
.pbr-b { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 44px; padding: 6px 20px; border-radius: 999px; border: 2px solid #23201c; background: #23201c; color: #fff; font-size: 16px; font-weight: 700; cursor: pointer; text-decoration: none; }
.pbr-b:disabled { opacity: .55; cursor: progress; }
.pbr-b.pbr-teal { background: #0f766e; border-color: #0f766e; }
.pbr-b.pbr-ghost { background: transparent; color: #23201c; border-color: #eadfca; }
.pbr-done { text-align: center; padding: 8px 0 2px; }
.pbr-done .pbr-ic { width: 64px; height: 64px; }
.pbr-done p { margin: 6px 0; }
@media (max-width: 480px) { .pbr-btn { left: 10px; bottom: 10px; font-size: 13px; padding: 6px 11px 6px 8px; } .pbr-hint { font-size: 14px; bottom: 14px; } .pbr-card { padding: 20px 16px 16px; } }
@media (prefers-reduced-motion: reduce) { .pbr-btn { transition: none; } .pbr-spin { animation-duration: 2s; } }
@media print { .pbr-ui { display: none !important; } }`;

  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);

  const btn = el(`<button type="button" class="pbr-ui pbr-btn" title="এই পাতায় কোনো ভুল বা সমস্যা দেখলে জানান">${ic('bug')}<span>সমস্যা রিপোর্ট</span></button>`);
  const mount = () => document.body.appendChild(btn);
  const show = () => { if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount); };
  // Report ban (worker/reports.js, migrations/0013): /api/me says canReport:false → no button at all. Cached 10 min per
  // login session (pb_auth tag) in localStorage "pb-rep", so most pages decide without a request.
  const tag = (document.cookie.match(/(?:^|;\s*)pb_auth=([^;]+)/) || [])[1];
  const rd = () => { try { return JSON.parse(localStorage.getItem('pb-rep') || 'null'); } catch { return null; } };
  const wr = (ok) => { try { localStorage.setItem('pb-rep', JSON.stringify({ s: tag, t: Date.now(), ok })); } catch { /* private mode */ } };
  const hit = tag && rd();
  // logged-out visitors get no button (user, 2026-12-09); a stale hint cookie without a session counts as logged out
  if (!tag) { /* not logged in: no button */ }
  else if (hit && hit.s === tag && Date.now() - (hit.t || 0) < 600e3) { if (hit.ok) show(); }
  else fetch('/api/me', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)).then((d) => {
    const ok = !!d?.user && d.user.canReport !== false;
    if (d?.user) wr(ok);
    if (ok) show();
  }).catch(show);

  let busy = false;
  btn.addEventListener('click', () => { if (busy) return; if (!loggedIn()) loginPrompt(); else startSelect(); });

  /* ---------- modal helper ---------- */
  function modal(inner, { onClose } = {}) {
    const back = el(`<div class="pbr-ui pbr-back" role="presentation"><div class="pbr-card" role="dialog" aria-modal="true" aria-labelledby="pbr-title">${inner}<button type="button" class="pbr-x" aria-label="বন্ধ করুন">&times;</button></div></div>`);
    const prevFocus = document.activeElement;
    const close = () => { back.remove(); document.removeEventListener('keydown', onKey, true); busy = false; (prevFocus && prevFocus.focus ? prevFocus : btn).focus(); onClose && onClose(); };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      if (e.key === 'Tab') { // keep focus inside the dialog
        const f = [...back.querySelectorAll('button, a[href], textarea')].filter((x) => !x.disabled && x.offsetParent);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    back.addEventListener('mousedown', (e) => { if (e.target === back) close(); });
    back.querySelector('.pbr-x').addEventListener('click', close);
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(back);
    busy = true;
    return { back, close };
  }

  function loginPrompt() {
    const m = modal(`<h2 id="pbr-title">${ic('bug')}সমস্যা রিপোর্ট</h2>
      <p style="margin:0">সমস্যা রিপোর্ট করতে আগে লগইন করুন। লগইন করলে আপনার রিপোর্টের অবস্থা ড্যাশবোর্ডে দেখতে পাবেন।</p>
      <div class="pbr-actions"><button type="button" class="pbr-b pbr-ghost" data-x>বাতিল</button><a class="pbr-b pbr-teal" href="/login">লগইন করুন</a></div>`);
    m.back.querySelector('[data-x]').addEventListener('click', m.close);
    m.back.querySelector('a').focus();
  }

  /* ---------- 1. selection ---------- */
  function startSelect() {
    busy = true;
    const root = document.documentElement;
    root.classList.add('pbr-selecting');
    const overlay = el('<div class="pbr-ui pbr-overlay" aria-hidden="true"><div class="pbr-frame"></div></div>');
    const hint = el(`<div class="pbr-ui pbr-hint" role="status">${ic('crosshair')}<span>ড্র্যাগ করে সমস্যার স্ক্রীণশর্ট নিন</span><button type="button">বাতিল</button></div>`);
    document.body.append(overlay, hint);
    let sel = null, x0 = 0, y0 = 0, rect = null;

    const end = () => { overlay.remove(); hint.remove(); root.classList.remove('pbr-selecting'); document.removeEventListener('keydown', onKey, true); };
    const cancel = () => { end(); busy = false; btn.focus(); };
    const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); cancel(); } };
    document.addEventListener('keydown', onKey, true);
    hint.querySelector('button').addEventListener('click', cancel);
    hint.querySelector('button').focus();

    overlay.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      e.preventDefault();
      overlay.setPointerCapture(e.pointerId);
      x0 = e.clientX; y0 = e.clientY;
      sel = el('<div class="pbr-sel"><span class="pbr-size"></span></div>');
      overlay.appendChild(sel);
      hint.style.visibility = 'hidden';
      draw(e);
    });
    const draw = (e) => {
      const x = Math.max(0, Math.min(e.clientX, innerWidth)), y = Math.max(0, Math.min(e.clientY, innerHeight));
      rect = { x: Math.min(x0, x), y: Math.min(y0, y), w: Math.abs(x - x0), h: Math.abs(y - y0) };
      Object.assign(sel.style, { left: `${rect.x}px`, top: `${rect.y}px`, width: `${rect.w}px`, height: `${rect.h}px` });
      sel.firstChild.textContent = `${Math.round(rect.w)} × ${Math.round(rect.h)}`.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
    };
    overlay.addEventListener('pointermove', (e) => { if (sel) draw(e); });
    const finish = () => {
      if (!sel) return;
      // a click or a tiny drag = the whole visible screen
      const r = rect && rect.w >= 12 && rect.h >= 12 ? rect : { x: 0, y: 0, w: innerWidth, h: innerHeight };
      end();
      shoot(r);
    };
    overlay.addEventListener('pointerup', finish);
    overlay.addEventListener('pointercancel', cancel);
  }

  /* ---------- 2. screenshot ---------- */
  async function shoot(r) {
    document.documentElement.classList.add('pbr-busy');
    const toast = el('<div class="pbr-ui pbr-toast" role="status"><span class="pbr-spin"></span><span>স্ক্রীণশর্ট নেওয়া হচ্ছে…</span></div>');
    document.body.appendChild(toast);
    let shot = null;
    try { shot = await capture(r); } catch (e) { console.warn('[সমস্যা রিপোর্ট] screenshot failed', e); }
    toast.remove();
    document.documentElement.classList.remove('pbr-busy');
    openForm(shot, r);
  }

  // Inline the icon sprite (external <use> refs can't load inside an SVG image) and pin fixed/sticky
  // elements where they are on screen right now; returns a function that undoes everything.
  async function prepareDom() {
    const undo = [];
    try {
      const uses = [...document.querySelectorAll('use')].filter((u) => /icons\.svg#/.test(u.getAttribute('href') || u.getAttribute('xlink:href') || ''));
      if (uses.length) {
        const txt = await (await fetch(SPRITE)).text();
        const holder = document.createElement('div');
        holder.className = 'pbr-sprite';
        holder.setAttribute('aria-hidden', 'true');
        holder.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;left:0;top:0';
        holder.innerHTML = txt.replace(/<\?xml[^>]*>/, '').replace(/<!--[\s\S]*?-->/g, '');
        document.body.appendChild(holder);
        undo.push(() => holder.remove());
        for (const u of uses) {
          const attr = u.hasAttribute('href') ? 'href' : 'xlink:href', old = u.getAttribute(attr);
          u.setAttribute(attr, `#${old.split('#')[1]}`);
          undo.push(() => u.setAttribute(attr, old));
        }
      }
    } catch (e) { console.warn('[সমস্যা রিপোর্ট] sprite', e); }

    // Sticky elements would render at their in-flow spot (the clone doesn't scroll): pin them where they are now.
    // Fixed elements need nothing: the body is shifted with margins (not a transform), so they stay viewport-relative.
    const pinned = [];
    for (const n of document.body.querySelectorAll('*')) {
      if (n.closest('.pbr-ui')) continue;
      if (getComputedStyle(n).position === 'sticky') pinned.push([n, n.getBoundingClientRect()]);
    }
    for (const [n, b] of pinned) {
      const old = n.getAttribute('style');
      undo.push(() => (old == null ? n.removeAttribute('style') : n.setAttribute('style', old)));
      n.style.setProperty('position', 'relative', 'important');
      n.style.setProperty('top', '0px', 'important'); n.style.setProperty('left', '0px', 'important');
      const now = n.getBoundingClientRect();
      n.style.setProperty('top', `${b.top - now.top}px`, 'important');
      n.style.setProperty('left', `${b.left - now.left}px`, 'important');
    }
    return () => { for (let i = undo.length - 1; i >= 0; i--) undo[i](); };
  }

  const bgOf = () => {
    const ok = (c) => c && c !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(c);
    const b = getComputedStyle(document.body).backgroundColor, h = getComputedStyle(document.documentElement).backgroundColor;
    return ok(b) ? b : ok(h) ? h : '#ffffff';
  };

  async function capture(r) {
    const lib = await import(LIB);
    const W = innerWidth, H = innerHeight, sx = scrollX, sy = scrollY;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const restore = await prepareDom();
    const bs = getComputedStyle(document.body);
    let canvas;
    try {
      const opts = {
        width: W, height: H, pixelRatio: ratio, backgroundColor: bgOf(), cacheBust: false,
        imagePlaceholder: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
        // html-to-image forces the root to width x height; give the body back its real size and shift it with
        // margins so the visible part of the page lands in the W x H frame (a transform would clip on
        // overflow:auto bodies and drag position:fixed elements along).
        style: { width: bs.width, height: bs.height, maxHeight: 'none', overflow: 'visible', marginTop: `${parseFloat(bs.marginTop) - sy}px`, marginLeft: `${parseFloat(bs.marginLeft) - sx}px` },
        filter: (n) => !(n.classList && n.classList.contains('pbr-ui') && !n.classList.contains('pbr-sprite')),
      };
      const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
      try { canvas = await withTimeout(lib.toCanvas(document.body, opts), 25000); }
      catch (e) { console.warn('[সমস্যা রিপোর্ট] retry without web fonts', e); canvas = await withTimeout(lib.toCanvas(document.body, { ...opts, skipFonts: true }), 25000); }
    } finally { restore(); }

    // crop to the selected box, cap the longest side
    const scale = Math.min(1, MAX_SIDE / Math.max(r.w * ratio, r.h * ratio));
    const out = document.createElement('canvas');
    out.width = Math.max(1, Math.round(r.w * ratio * scale)); out.height = Math.max(1, Math.round(r.h * ratio * scale));
    out.getContext('2d').drawImage(canvas, r.x * ratio, r.y * ratio, r.w * ratio, r.h * ratio, 0, 0, out.width, out.height);
    const blobOf = (type, q) => new Promise((res) => out.toBlob(res, type, q));
    let blob = await blobOf('image/png');
    if (!blob || blob.size > 4.5 * 1024 * 1024) blob = await blobOf('image/jpeg', 0.85);
    if (!blob) throw new Error('empty canvas');
    return { blob, w: out.width, h: out.height, url: URL.createObjectURL(blob) };
  }

  /* ---------- 3. note + submit ---------- */
  function openForm(shot, r) {
    const m = modal(`<h2 id="pbr-title">${ic('bug')}সমস্যা রিপোর্ট</h2>
      ${shot ? `<img class="pbr-shot" alt="আপনার নেওয়া স্ক্রীণশর্ট" src="${shot.url}">` : '<div class="pbr-noshot">স্ক্রীণশর্ট নেওয়া গেল না — শুধু লিখে পাঠাতে পারেন, অথবা আবার চেষ্টা করুন।</div>'}
      <div class="pbr-row"><span>${shot ? 'এই ছবিটি রিপোর্টের সাথে যাবে।' : ''}</span><button type="button" class="pbr-link" data-retake>আবার স্ক্রীণশর্ট নিন</button></div>
      <label for="pbr-note" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">সমস্যার বিস্তারিত</label>
      <textarea id="pbr-note" maxlength="4000" placeholder="সমস্যার বিস্তারিত লিখুন, বাংলা বা ইংরেজিতে"></textarea>
      <div class="pbr-cap"></div>
      <p class="pbr-err" role="alert"></p>
      <div class="pbr-actions"><button type="button" class="pbr-b pbr-ghost" data-x>বাতিল</button><button type="button" class="pbr-b pbr-teal" data-send>জমা দিন</button></div>`,
    { onClose: () => { if (shot) URL.revokeObjectURL(shot.url); cap.then((c) => c && c.remove()); } });
    const $ = (s) => m.back.querySelector(s);
    const note = $('#pbr-note'), errEl = $('.pbr-err'), send = $('[data-send]');
    const cap = mountCaptcha($('.pbr-cap'));
    note.focus();
    $('[data-x]').addEventListener('click', m.close);
    $('[data-retake]').addEventListener('click', () => { m.close(); startSelect(); });
    send.addEventListener('click', async () => {
      const text = note.value.trim();
      if (text.length < 3) { errEl.textContent = 'সমস্যাটি কয়েক শব্দে লিখুন।'; note.focus(); return; }
      const c = await cap, token = c ? c.token() : '';
      if (c && !token) { errEl.textContent = 'মানুষ-যাচাই (ক্যাপচা) শেষ হওয়া পর্যন্ত একটু অপেক্ষা করুন, তারপর জমা দিন।'; return; }
      errEl.textContent = ''; send.disabled = true; send.textContent = 'জমা হচ্ছে…';
      const fd = new FormData();
      if (token) fd.append('captcha', token);
      fd.append('note', text);
      fd.append('pageUrl', location.href);
      fd.append('pageTitle', document.title);
      fd.append('viewport', `${innerWidth}x${innerHeight}@${Math.round((window.devicePixelRatio || 1) * 100) / 100}`);
      if (shot) { fd.append('screenshot', shot.blob, shot.blob.type === 'image/png' ? 'screenshot.png' : 'screenshot.jpg'); fd.append('width', shot.w); fd.append('height', shot.h); }
      let res, data = {};
      try { res = await fetch('/api/reports', { method: 'POST', body: fd, credentials: 'same-origin' }); data = await res.json().catch(() => ({})); }
      catch { res = null; }
      if (!res || !res.ok) {
        if (c) c.reset(); // a token works only once
        send.disabled = false; send.textContent = 'জমা দিন';
        errEl.textContent = !res ? 'ইন্টারনেট সংযোগ নেই বা সার্ভারে পৌঁছানো গেল না।' : res.status === 401 ? 'আপনার লগইনের মেয়াদ শেষ। আবার লগইন করে চেষ্টা করুন।' : data.message || 'রিপোর্ট জমা দেওয়া গেল না। আবার চেষ্টা করুন।';
        return;
      }
      if (c) c.remove();
      const card = m.back.querySelector('.pbr-card');
      card.querySelectorAll(':scope > :not(.pbr-x)').forEach((n) => n.remove());
      card.insertAdjacentHTML('afterbegin', `<div class="pbr-done">${ic('check')}<h2 id="pbr-title" style="justify-content:center">ধন্যবাদ!</h2>
        <p>আপনার রিপোর্ট${data.report ? ` (#${String(data.report.id).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d])})` : ''} জমা হয়েছে।</p>
        <p style="color:#5d564c;font-size:15px">ড্যাশবোর্ডে রিপোর্টের অবস্থা দেখতে পাবেন।</p>
        <div class="pbr-actions" style="justify-content:center"><button type="button" class="pbr-b pbr-ghost" data-x>বন্ধ করুন</button><a class="pbr-b pbr-teal" href="/dashboard#reports">ড্যাশবোর্ডে দেখুন</a></div></div>`);
      card.querySelector('[data-x]').addEventListener('click', m.close);
      card.querySelector('a').focus();
    });
  }
})();
