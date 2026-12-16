// English lessons: play pre-generated Kontho voice clips (docs/12-narration.md → "English lessons: voices").
// Clips + word timings come from scripts/english-voice.mjs → <chapter>/assets/voice.js (default export, the "map")
// and <chapter>/assets/voice/<hash>.m4a. Keys are "<who>|<text>", who = girl | boy | woman | man | class.
// Only call speak() from a tap (or a sequence a tap started): nothing here ever plays on its own.
// One clip at a time: a new speak() stops the old one (its promise resolves). No speechSynthesis fallback:
// a missing clip logs console.error("no voice clip: …") and only highlights the words.

/* ---------- clips live on DigitalOcean Spaces in production (2026-12-09) ----------
   Cloudflare Workers Free allows 20,000 static files per deploy; the ~7,000 voice clips moved to the Spaces CDN
   (scripts/tools/sync-voice-spaces.mjs uploads them, scripts/build.mjs leaves *.m4a out of dist/). The bucket key is
   the clip's site path, so <chapter>/assets/voice/x.m4a → CDN/<chapter>/assets/voice/x.m4a. Local dev keeps local files. */
// ONE place to change the CDN host: cdn.porashona.bd = Spaces CDN custom domain (live 2026-12-09; Cloudflare record
// DNS-only, DO CDN endpoint custom domain + certificate). Change together with DO_SPACES_CDN_URL (.dev.vars + Worker secret).
const CDN = 'https://cdn.porashona.bd';
// The desktop app (porashona://localhost, on Windows http://porashona.localhost) has the clips on disk: use them, not the CDN.
const LOCAL = typeof location === 'undefined' || /^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0|porashona\.localhost)$/.test(location.hostname) || location.protocol === 'porashona:';
const cdn = (b) => { if (LOCAL || !b) return b; try { const u = new URL(b, location.href); return u.origin === location.origin ? CDN + u.pathname : b; } catch { return b; } };

let audio = null;   // one reused element (iOS unlocks an element on the first tap, so keep using it)
let cur = null;     // { end } of the clip playing now

/* ---------- preload: play must start the moment a line is tapped (user, 2026-12-02) ----------
   Clips are small static files (no Kontho call ever happens in the browser). Once the page is idle, every clip whose
   line is on the page is fetched into memory (blob URL), 4 at a time; lines added later (games, turns) are picked up
   by a MutationObserver, and a finger on a [data-say] fetches that one at once (pointerdown comes before click). */
const ready = new Map();   // clip URL → blob URL (string) or a pending Promise
const queue = [];
let active = 0;
const pump = () => {
  while (active < 4 && queue.length) {
    const u = queue.shift();
    if (ready.has(u)) continue;
    active++;
    ready.set(u, fetch(u).then((r) => (r.ok ? r.blob() : null)).then((b) => { if (b) ready.set(u, URL.createObjectURL(b)); else ready.delete(u); })
      .catch(() => ready.delete(u)).finally(() => { active--; pump(); }));
  }
};
const want = (u, first = false) => { if (ready.has(u)) return; if (first) queue.unshift(u); else queue.push(u); pump(); };
const srcOf = (u) => { const r = ready.get(u); return typeof r === 'string' ? r : u; };
const norm = (t) => t.replace(/\s+/g, ' ').trim();

/**
 * Fetch, in the background, the clips of every line shown on this page (and of lines that appear later).
 * Call once per page with the chapter's voice map and voice/ base URL.
 */
export function preloadPage(map, base) {
  base = cdn(base);
  if (!map || typeof document === 'undefined') return;
  const entries = Object.entries(map).map(([k, v]) => [k.slice(k.indexOf('|') + 1), base + v.f]);
  const scan = () => {
    const say = new Set([...document.querySelectorAll('[data-say]')].map((e) => norm(e.dataset.say)));
    const txt = norm(document.body.textContent || '');
    for (const [t, u] of entries) if (say.has(norm(t)) || txt.includes(norm(t))) want(u);
  };
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
  const start = () => idle(scan);
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
  let t = 0;
  new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => idle(scan), 400); }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest?.('[data-say]'); if (!b) return;
    const c = map[`${b.dataset.who || 'woman'}|${b.dataset.say}`]; if (c) want(base + c.f, true);
  }, { capture: true, passive: true });
}

/** The whole clip in memory (blob URL), fetched now if the preload has not got it yet. A blob URL is always seekable;
 *  the site's static assets answer Range requests with a plain 200, so a streamed clip can not jump to a sentence in
 *  the middle and played from the start instead (user report 2026-12-06). Falls back to the plain URL on error. */
function loadNow(u) {
  const r = ready.get(u);
  if (typeof r === 'string') return Promise.resolve(r);
  if (r) return r.then(() => { const s = ready.get(u); return typeof s === 'string' ? s : u; });
  const p = fetch(u).then((x) => (x.ok ? x.blob() : null)).then((b) => {
    if (!b) { ready.delete(u); return u; }
    const s = URL.createObjectURL(b); ready.set(u, s); return s;
  }).catch(() => { ready.delete(u); return u; });
  ready.set(u, p);
  return p;
}

/* ---------- play / pause on the button that started it (user, 2026-12-06) ----------
   The tapped control (hear button, Listen, a sentence …) owns the playback: its icon turns into "pause" while it plays;
   tapping it again pauses (icon "play") and the next tap goes on from there. When the clip (or a Listen sequence) ends,
   the control gets its own icon back. Works for every English lesson without code in main.js. */
const TRIG = 'button, [role="button"], .sent, [data-say], [data-clip]';
let trig = null, trigAt = 0;      // the last tapped control
let owner = null, ownerUses = []; // control that shows pause/play now, and its <use> elements with their own icons
let lastOwner = null, paused = false, restoreT = 0;
const setIcon = (name) => ownerUses.forEach(([u, orig]) => u.setAttribute('href', name ? orig.replace(/#i-[\w-]+$/, `#i-${name}`) : orig));
function releaseOwner() {
  clearTimeout(restoreT);
  if (owner) { setIcon(null); owner.classList.remove('vo-playing', 'vo-paused'); lastOwner = owner; }
  owner = null; ownerUses = []; paused = false;
}
/** a clip starts: give it to the control that was just tapped (or keep the running sequence's control) */
function claim() {
  clearTimeout(restoreT);
  const fresh = trig && performance.now() - trigAt < 2500 ? trig : null;
  let next = owner;
  if (fresh) next = fresh.isConnected ? fresh : (lastOwner?.isConnected ? lastOwner : owner); // e.g. "I said it!" removes itself
  trig = null;
  if (next !== owner) {
    releaseOwner();
    if (next) {
      owner = next;
      const u = next.querySelector('svg use');
      ownerUses = u ? [[u, u.getAttribute('href') || '']] : [];
    }
  }
  paused = false;
  if (owner) { owner.classList.add('vo-playing'); owner.classList.remove('vo-paused'); setIcon('pause'); }
}
/** a clip ended: give the icon back unless the next clip of a sequence starts soon */
const settle = () => { clearTimeout(restoreT); restoreT = setTimeout(releaseOwner, 700); };
if (typeof document !== 'undefined') {
  document.addEventListener('click', (e) => {
    const c = e.target.closest?.(TRIG);
    if (!c) return;
    if (c === owner && cur && audio) {
      e.preventDefault(); e.stopImmediatePropagation(); // don't let the page restart it
      if (paused) { paused = false; audio.play().catch(() => {}); owner.classList.replace('vo-paused', 'vo-playing'); setIcon('pause'); }
      else { paused = true; audio.pause(); owner.classList.replace('vo-playing', 'vo-paused'); setIcon('play'); }
      return;
    }
    trig = c; trigAt = performance.now();
  }, true);
}

/** stop whatever is playing (its speak() promise resolves) */
export function stop() { if (cur) cur.end(); }

/** the clip entry for a line, or null */
export const clipFor = (map, who, text) => (map && map[`${who}|${text}`]) || null;

/**
 * Play one line. el: element with .w word spans (lit one by one from the clip's word timings).
 * map: the chapter's voice.js default export; base: URL of the chapter's voice/ folder (ending in /).
 * Resolves when the clip ends or is stopped.
 */
export function speak(text, { who = 'woman', el = null, map = null, base = '' } = {}) {
  base = cdn(base);
  stop();
  return new Promise((resolve) => {
    const ws = el ? [...el.querySelectorAll('.w')] : [];
    const clip = clipFor(map, who, text);
    let fin = false, raf = 0, timer = 0;
    const mark = (k) => ws.forEach((w, j) => w.classList.toggle('on', j === k));
    const end = () => {
      if (fin) return; fin = true;
      cancelAnimationFrame(raf); clearInterval(timer); clearTimeout(timer);
      if (audio && cur?.end === end) { try { audio.pause(); } catch { /* ignore */ } }
      mark(-1); el?.classList.remove('speaking');
      if (cur?.end === end) { cur = null; settle(); }
      resolve();
    };
    cur = { end };
    claim();
    el?.classList.add('speaking');
    // words only (no clip, or audio refused): light the words at a reading pace, then finish
    const wordsOnly = (ms) => {
      if (!ws.length) { timer = setTimeout(end, ms); return; }
      let k = 0; mark(0);
      timer = setInterval(() => { k++; if (k >= ws.length) end(); else mark(k); }, ms / ws.length);
    };
    const est = Math.max(900, text.trim().split(/\s+/).length * 520);
    if (!clip) { if (map && Object.keys(map).length) console.error(`no voice clip: ${who}|${text}`); /* empty map = clips not made yet (read-along) */ wordsOnly(est); return; }
    audio ||= new Audio();
    audio.onended = end;
    audio.onerror = () => { console.error(`voice clip failed to load: ${clip.f}`); end(); };
    audio.preload = 'auto';
    audio.src = srcOf(base + clip.f);
    audio.currentTime = 0;
    const tick = () => {
      if (fin) return;
      const t = audio.currentTime;
      let k = -1;
      (clip.w || []).forEach(([, t0], j) => { if (t0 <= t + .05) k = j; });
      if (k >= 0) mark(Math.min(k, ws.length - 1));
      raf = requestAnimationFrame(tick);
    };
    const p = audio.play();
    if (p && p.then) p.then(() => { if (!fin) tick(); }).catch(() => { if (!fin) wordsOnly((clip.d || 1) * 1000); });
    else tick();
  });
}

/**
 * Play words i0..i1 of a clip (a sentence, word or pair cut from a longer box clip), lighting spans[0..] one by one.
 * o = { text, i0, i1, spans, host, who, onWord(k) }. The clip is loaded into memory first so the jump to the
 * sentence always works. Same element, same stop() and same play/pause button as speak(). Resolves when it ends or stops.
 */
export function playRange(map, base, { text, i0, i1, spans = [], host = null, who = 'woman', onWord = null } = {}) {
  base = cdn(base);
  stop();
  return new Promise((resolve) => {
    const clip = clipFor(map, who, text);
    if (!clip) { if (map && Object.keys(map).length) console.error(`no voice clip: ${who}|${text}`); /* empty map = clips not made yet (read-along) */ resolve(); return; }
    const w = clip.w || [];
    const t0 = Math.max(0, (w[i0]?.[1] ?? 0) - .04);
    const t1 = i1 + 1 < w.length ? w[i1 + 1][1] - .07 : (clip.d || Infinity);
    let fin = false, raf = 0, last = -2;
    const end = () => {
      if (fin) return; fin = true; cancelAnimationFrame(raf);
      if (audio && cur?.end === end) { try { audio.pause(); } catch { /* ignore */ } }
      host?.classList.remove('speaking'); spans.forEach((x) => x.classList.remove('on'));
      if (cur?.end === end) { cur = null; settle(); }
      resolve();
    };
    cur = { end };
    claim();
    host?.classList.add('speaking');
    audio ||= new Audio();
    const a = audio;
    const tick = () => {
      if (fin) return;
      const t = a.currentTime;
      if (t >= t1) { end(); return; }
      let k = -1;
      for (let j = i0; j <= i1; j++) if (w[j] && w[j][1] <= t + .05) k = j - i0;
      spans.forEach((x, j) => x.classList.toggle('on', j === k));
      if (k !== last) { last = k; if (k >= 0) onWord?.(k); }
      raf = requestAnimationFrame(tick);
    };
    loadNow(base + clip.f).then((src) => {
      if (fin) return;
      a.onended = end;
      a.onerror = () => { console.error(`voice clip failed to load: ${clip.f}`); end(); };
      const start = () => {
        if (fin) return;
        try { a.currentTime = t0; } catch { /* not seekable yet */ }
        const p = a.play();
        const go = () => { if (fin) return; if (Math.abs(a.currentTime - t0) > .25) { try { a.currentTime = t0; } catch { /* ignore */ } } tick(); };
        if (p && p.then) p.then(go).catch(() => { if (!fin) setTimeout(end, 600); }); else go();
      };
      if (a.src !== src) { a.src = src; a.addEventListener('loadedmetadata', start, { once: true }); a.load(); }
      else if (a.readyState >= 1) start();
      else a.addEventListener('loadedmetadata', start, { once: true });
    });
  });
}
