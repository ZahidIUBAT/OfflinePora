// Video player extras + voice-over with karaoke captions (docs/12-narration.md, v2 — 2026-11-29).
//
// playerExtras({ tl })  — every scene (old ones get it through the attachNarration hook):
//   fullscreen button (native Fullscreen API; iPhone has none for non-<video> elements → fixed-overlay fallback),
//   ?t=SECONDS (or #t=) deep links, used by the Clip / key-moments structured data.
// voiceOver({...})       — narrated scenes: the timeline is the clock, the voice follows it, and the caption
//   lights up the word being spoken. `caption.style` picks one of the presets below, so each video can look different.
import { icon } from './lesson-kit.js';

const KEY = 'pb-narration-muted';
const isMuted = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
const setMutedStore = (v) => { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { /* ignore */ } };
const addStyle = (id, css) => { if (document.getElementById(id)) return; const st = document.createElement('style'); st.id = id; st.textContent = css; document.head.append(st); };

/* ------------------------------------------------------------------ fullscreen + deep links */
const FS_CSS = `
#player .stage{container-type:inline-size}
.fs-btn{margin-left:auto}
#player.pb-fs-on{position:fixed!important;inset:0;z-index:2147483000;margin:0!important;max-width:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;
  display:flex;flex-direction:column;justify-content:center;background:#0e0b08!important;color:#fff;
  padding:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left))!important}
#player.pb-fs-on .stage{width:min(100%,calc((100dvh - 100px) * 16 / 9));margin:0 auto;flex:none}
#player.pb-fs-on .controls,#player.pb-fs-on > .caption{width:min(100%,calc((100dvh - 100px) * 16 / 9));margin-left:auto;margin-right:auto}
#player.pb-fs-on > .caption{color:#fff;min-height:0;margin-top:.4rem;margin-bottom:.2rem;font-size:clamp(1rem,2.2vw,1.6rem)}
#player.pb-fs-on .chapters{display:none}
#player.pb-fs-on .controls{margin-top:.5rem}
html.pb-fs-lock,html.pb-fs-lock body{overflow:hidden!important}
@media (max-width:640px){#player .controls{flex-wrap:wrap;row-gap:.5rem}#player .controls input[type=range]{order:10;flex:1 0 62%;min-width:0}#player .controls .time{order:11}}`;

export function playerExtras({ tl }) {
  const player = document.getElementById('player');
  if (!player || player.dataset.extras) return;
  player.dataset.extras = '1';
  addStyle('pb-fs-style', FS_CSS);
  const controls = player.querySelector('.controls');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'ctrl fs-btn';
  const native = !!(player.requestFullscreen || player.webkitRequestFullscreen);
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  const isOn = () => player.classList.contains('pb-fs-on');
  const paint = () => {
    btn.innerHTML = icon(isOn() ? 'fullscreen-exit' : 'fullscreen');
    btn.setAttribute('aria-label', isOn() ? 'পূর্ণ পর্দা বন্ধ করো' : 'পূর্ণ পর্দায় দেখো');
    btn.title = isOn() ? 'পূর্ণ পর্দা বন্ধ' : 'পূর্ণ পর্দা';
  };
  const set = (on) => { player.classList.toggle('pb-fs-on', on); document.documentElement.classList.toggle('pb-fs-lock', on); paint(); };
  btn.addEventListener('click', async () => {
    if (isOn()) {
      if (fsEl()) { try { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch { /* ignore */ } }
      set(false);
      return;
    }
    set(true);
    if (native) {
      try {
        await (player.requestFullscreen || player.webkitRequestFullscreen).call(player, { navigationUI: 'hide' });
        try { await screen.orientation?.lock?.('landscape'); } catch { /* not allowed on this device */ }
      } catch { /* blocked → the fixed overlay still works */ }
    }
  });
  const onFsChange = () => { if (!fsEl() && isOn() && native) set(false); };
  document.addEventListener('fullscreenchange', onFsChange);
  document.addEventListener('webkitfullscreenchange', onFsChange);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOn() && !fsEl()) set(false); });
  paint();
  controls?.append(btn);

  // ?t=12 or #t=12 → start there (key-moment links from search results)
  const q = new URLSearchParams(location.search).get('t') || (location.hash.match(/^#t=(\d+(?:\.\d+)?)/) || [])[1];
  const t = parseFloat(q);
  if (tl && t > 0) {
    setTimeout(() => {
      const scrub = document.getElementById('scrub');
      const p = Math.min(1, t / tl.duration());
      if (scrub) { scrub.value = Math.round(p * 1000); scrub.dispatchEvent(new Event('input')); } else tl.progress(p);
      player.scrollIntoView({ block: 'center' });
    }, 0);
  }
}

// v1 hook, still called by older scenes: now only adds the player extras.
export async function attachNarration({ tl } = {}) { playerExtras({ tl }); }

/* ------------------------------------------------------------------ karaoke captions */
// Presets (data-cap on .kara). Colours come from CSS variables, so a section can theme any preset:
//   --kara-accent (current word), --kara-accent-ink (text on the accent), --kara-num (numbers), --kara-ink (dark text)
const OUTLINE = 'text-shadow:0 .07em 0 var(--kara-ink),.07em 0 0 var(--kara-ink),-.07em 0 0 var(--kara-ink),0 -.07em 0 var(--kara-ink),.05em .05em 0 var(--kara-ink),-.05em .05em 0 var(--kara-ink),.05em -.05em 0 var(--kara-ink),-.05em -.05em 0 var(--kara-ink),0 .16em .22em rgba(0,0,0,.45)';
const CAP_CSS = `
.kara{--kara-accent:#ffd23f;--kara-accent-ink:#2a1a0e;--kara-num:#ff8a1f;--kara-ink:#2a1a0e;
  position:absolute;left:0;right:0;bottom:2.5%;display:flex;justify-content:center;pointer-events:none;padding:0 3%;z-index:2}
.kara[data-pos=top]{bottom:auto;top:16%}
.kara-box{max-width:94%;font-size:clamp(15px,3.2cqw,46px);font-weight:800;line-height:1.75;text-align:center;transition:opacity .25s}
.kara[data-size=sm] .kara-box{font-size:clamp(14px,2.6cqw,38px)}
.kara[data-size=lg] .kara-box{font-size:clamp(17px,4cqw,58px)}
.kara .kara-box.is-idle{font-size:clamp(14px,2.4cqw,30px);font-weight:700}
.kara-w{display:inline-block;padding:0 .26em;margin:0 .06em;border-radius:.34em;
  transition:color .12s,background-color .12s,background-size .22s ease-out,opacity .18s,transform .2s cubic-bezier(.34,1.56,.64,1)}
.kara-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}

/* pill — dark box, the spoken word sits on a bright pill */
.kara[data-cap=pill] .kara-box{background:rgba(24,16,10,.84);color:#fff;border-radius:.6em;padding:.12em .45em .18em;box-shadow:0 .14em 0 rgba(0,0,0,.25)}
.kara[data-cap=pill] .kara-w{color:rgba(255,255,255,.55)}
.kara[data-cap=pill] .kara-w.k-said{color:#fff}
.kara[data-cap=pill] .kara-w.k-num.k-said{color:var(--kara-accent)}
.kara[data-cap=pill] .kara-w.k-now{background:var(--kara-accent);color:var(--kara-accent-ink);transform:scale(1.06)}
.kara[data-cap=pill] .kara-w.k-num.k-now{background:var(--kara-num);color:#fff}

/* pop — no box, big outlined white words, the spoken one jumps and changes colour */
.kara[data-cap=pop] .kara-box{color:#fff;font-weight:900;${OUTLINE}}
.kara[data-cap=pop] .kara-w.k-now{color:var(--kara-accent);transform:scale(1.18) rotate(-2deg)}
.kara[data-cap=pop] .kara-w.k-num.k-now{color:var(--kara-num)}

/* marker — paper card, a highlighter swipes under the spoken word */
.kara[data-cap=marker] .kara-box{background:#fffdf4;color:var(--kara-ink);border:.09em solid var(--kara-ink);border-radius:.55em;padding:.08em .4em .14em;box-shadow:0 .14em 0 var(--kara-ink)}
.kara[data-cap=marker] .kara-w{opacity:.42;border-radius:.15em;background:linear-gradient(transparent 52%,var(--kara-accent) 52%,var(--kara-accent) 92%,transparent 92%) no-repeat 0 0/0% 100%}
.kara[data-cap=marker] .kara-w.k-said{opacity:1}
.kara[data-cap=marker] .kara-w.k-now{opacity:1;background-size:100% 100%}
.kara[data-cap=marker] .kara-w.k-num.k-now{background-image:linear-gradient(transparent 52%,var(--kara-num) 52%,var(--kara-num) 92%,transparent 92%)}

/* underline — dark band over the bottom of the picture, a thick bar under the spoken word */
.kara[data-cap=underline]{bottom:0;padding:1.6em 3% 3.2%;background:linear-gradient(transparent,rgba(0,0,0,.62))}
.kara[data-cap=underline][data-pos=top]{top:0;bottom:auto;padding:13% 3% 1.6em;background:linear-gradient(rgba(0,0,0,.62),transparent)}
.kara[data-cap=underline] .kara-box{color:#fff;text-shadow:0 .06em .18em rgba(0,0,0,.6)}
.kara[data-cap=underline] .kara-w{opacity:.62;border-radius:0}
.kara[data-cap=underline] .kara-w.k-said{opacity:1}
.kara[data-cap=underline] .kara-w.k-now{opacity:1;color:var(--kara-accent);box-shadow:inset 0 -.13em 0 var(--kara-accent)}
.kara[data-cap=underline] .kara-w.k-num.k-now{color:var(--kara-num);box-shadow:inset 0 -.13em 0 var(--kara-num)}

/* bubble — a white speech bubble (good with a mascot), the spoken word in colour and a little bounce */
.kara[data-cap=bubble] .kara-box{position:relative;background:#fff;color:var(--kara-ink);border:.09em solid var(--kara-ink);border-radius:1.1em;padding:.1em .5em .16em;box-shadow:0 .12em 0 rgba(0,0,0,.18)}
.kara[data-cap=bubble] .kara-box::after{content:"";display:var(--kara-tail,block);position:absolute;left:var(--kara-tail-x,1.2em);bottom:-.42em;width:.7em;height:.7em;background:#fff;border:solid var(--kara-ink);border-width:0 .09em .09em 0;transform:rotate(45deg)}
.kara[data-cap=bubble][data-pos=top] .kara-box::after{bottom:auto;top:-.42em;border-width:.09em 0 0 .09em}
.kara[data-cap=bubble] .kara-box.is-idle::after{display:none}
.kara[data-cap=bubble] .kara-w{opacity:.45}
.kara[data-cap=bubble] .kara-w.k-said{opacity:1}
.kara[data-cap=bubble] .kara-w.k-now{opacity:1;color:var(--kara-bubble,#e8364f);transform:scale(1.14) translateY(-.07em)}
.kara[data-cap=bubble] .kara-w.k-num.k-now{color:var(--kara-num)}

/* type — words appear only when they are said (typewriter), dark glass */
.kara[data-cap=type] .kara-box{background:rgba(10,14,24,.72);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:#fff;border-radius:.5em;padding:.1em .45em .16em}
.kara[data-cap=type] .kara-box:not(.is-idle):not(:has(.k-now,.k-said)){opacity:0} /* no empty glass bar before the first word */
.kara[data-cap=type] .kara-w{opacity:0;transform:translateY(.35em)}
.kara[data-cap=type] .kara-w.k-said{opacity:1;transform:none}
.kara[data-cap=type] .kara-w.k-now{opacity:1;transform:none;color:var(--kara-accent)}
.kara[data-cap=type] .kara-w.k-num.k-now{color:var(--kara-num)}

/* glow — gradient glass bar, the spoken word glows in a colour gradient */
.kara[data-cap=glow] .kara-box{background:linear-gradient(135deg,rgba(32,18,70,.86),rgba(8,46,64,.86));color:#fff;border-radius:999px;padding:.08em .8em .14em;box-shadow:0 0 .6em rgba(120,90,255,.35)}
.kara[data-cap=glow] .kara-w{opacity:.5}
.kara[data-cap=glow] .kara-w.k-said{opacity:1}
.kara[data-cap=glow] .kara-w.k-now{opacity:1;color:transparent;background:linear-gradient(90deg,var(--kara-g1,#ffe66d),var(--kara-g2,#ff7ac6));-webkit-background-clip:text;background-clip:text;filter:drop-shadow(0 0 .22em rgba(255,170,220,.85));transform:scale(1.08)}

/* chunk — only a few words at a time, very large, outlined (short-video style) */
.kara[data-cap=chunk] .kara-box{color:#fff;font-weight:900;font-size:clamp(18px,4.6cqw,64px);line-height:1.5;${OUTLINE}}
.kara[data-cap=chunk] .kara-w.k-now{color:var(--kara-accent);transform:scale(1.12)}
.kara[data-cap=chunk] .kara-w.k-num.k-now{color:var(--kara-num)}

/* phones: the caption goes under the picture (except in full screen) */
@media (max-width:640px){
  .kara{position:static;padding:.5rem .2rem .1rem!important;background:none!important}
  .kara .kara-box,.kara[data-size] .kara-box,.kara[data-cap=chunk] .kara-box{font-size:1.2rem;max-width:100%}
  .kara[data-cap=bubble] .kara-box::after{display:none}
}
#player.pb-fs-on .kara{position:absolute;padding:0 3%!important}
#player.pb-fs-on .kara[data-cap=underline]{padding:1.6em 3% 3.2%!important;background:linear-gradient(transparent,rgba(0,0,0,.62))!important}
#player.pb-fs-on .kara .kara-box{font-size:clamp(15px,3.2cqw,46px)}
#player.pb-fs-on .kara[data-cap=chunk] .kara-box{font-size:clamp(18px,4.6cqw,64px)}
#player.pb-fs-on .kara[data-cap=bubble] .kara-box::after{display:var(--kara-tail,block)}
@media (prefers-reduced-motion:reduce){.kara-w{transition:none!important}.kara-w.k-now{transform:none!important}}
.kara-box.is-gap{opacity:0!important;transition:opacity .25s}
.narr-btn{position:relative}.narr-btn.is-muted{opacity:.55}
.narr-btn.is-muted::after{content:"";position:absolute;left:22%;right:22%;top:50%;height:3px;background:currentColor;border-radius:2px;transform:rotate(-40deg)}`;

export const CAPTION_STYLES = ['pill', 'pop', 'marker', 'underline', 'bubble', 'type', 'glow', 'chunk'];

/**
 * @param {object} o
 * @param {object} o.gsap     GSAP
 * @param {object} o.tl       the scene timeline (paused)
 * @param {object} o.starts   { chapterId: shot start time }
 * @param {Array}  o.chapters CHAPTERS ({ id, cap })
 * @param {object} o.narr     default export of assets/narration.js
 * @param {number} o.lead     seconds between shot start and the voice
 * @param {URL}    o.base     URL of the assets/ folder (clip files are relative to it)
 * @param {string} o.idle     caption shown before the first play
 * @param {object} o.caption  { style: one of CAPTION_STYLES, pos: 'bottom'|'top', size: 'sm'|'md'|'lg', chunk: words per line (chunk style), vars: { '--kara-accent': '#…' } }
 */
export function voiceOver({ gsap, tl, starts, chapters, narr, lead = 0.6, base, idle = '', caption = {} }) {
  const player = document.getElementById('player');
  const stage = player?.querySelector('.stage');
  playerExtras({ tl });
  if (!player || !stage || !narr?.clips?.length) return;
  addStyle('kara-style', CAP_CSS);
  const style = CAPTION_STYLES.includes(caption.style) ? caption.style : 'pill';

  /* caption: replaces the plain #caption line */
  const old = document.getElementById('caption');
  const wrap = document.createElement('div');
  wrap.className = 'kara';
  wrap.dataset.cap = style;
  wrap.dataset.pos = caption.pos || 'bottom';
  wrap.dataset.size = caption.size || 'md';
  for (const [k, v] of Object.entries(caption.vars || {})) wrap.style.setProperty(k, v);
  const box = document.createElement('div');
  box.className = 'kara-box is-idle';
  box.setAttribute('aria-hidden', 'true');
  box.textContent = idle;
  const sr = document.createElement('p'); // screen readers get the whole caption once per shot
  sr.className = 'kara-sr'; sr.setAttribute('aria-live', 'polite'); sr.textContent = idle;
  wrap.append(box);
  stage.append(wrap);
  if (old) old.replaceWith(sr); else player.append(sr);

  // per clip: lines = ranges of word indexes. A line ends at । ! ? (and for 'chunk' also at , or every N words)
  const per = style === 'chunk' ? (caption.chunk || 4) : 99;
  const data = narr.clips.map((c) => {
    const lines = []; let s0 = 0;
    c.words.forEach(([w], k) => {
      const end = /[।!?]$/.test(w) || k === c.words.length - 1 || (style === 'chunk' && (/[,;:]$/.test(w) || k - s0 + 1 >= per));
      if (end) { lines.push([s0, k]); s0 = k + 1; }
    });
    return { ...c, lines };
  });
  const startOf = (i) => starts[chapters[i].id];
  const idxAt = (t) => { let k = 0; chapters.forEach((c, i) => { if (t >= startOf(i)) k = i; }); return k; };

  let shown = '', spans = [], lastNow = -2, started = false;
  const render = (i, li) => {
    const key = `${i}:${li}`;
    if (key === shown) return;
    shown = key; lastNow = -2;
    const [a, b] = data[i].lines[li];
    box.classList.remove('is-idle');
    box.replaceChildren(...data[i].words.slice(a, b + 1).map(([w]) => {
      const s = document.createElement('span');
      s.className = /[০-৯0-9+=×÷−]/.test(w) ? 'kara-w k-num' : 'kara-w';
      s.textContent = w;
      return s;
    }));
    spans = [...box.children];
    spans._a = a;
    // dialogue: each speaker (chapter `v`) can have its own caption colours — caption.speakers = { _: {…}, raju: {…} }
    const sv = caption.speakers?.[chapters[i].v || '_'];
    if (sv) for (const [k, v] of Object.entries(sv)) wrap.style.setProperty(k, v);
    if (sr.textContent !== chapters[i].cap) sr.textContent = chapters[i].cap;
  };
  const showCaption = (t) => {
    if (!started) return;
    const i = idxAt(t), d = data[i], off = t - startOf(i) - lead;
    let k = -1; d.words.forEach(([, t0], j) => { if (off >= t0 - 0.04) k = j; });
    // caption.gaps: hide the caption in the silence after a line (natural pauses, camera moves)
    if (caption.gaps) box.classList.toggle('is-gap', off < -0.05 || off > d.words[d.words.length - 1][1] + 0.9);
    const li = Math.max(0, d.lines.findIndex(([, b]) => k <= b));
    render(i, k < 0 ? 0 : li);
    const now = k - spans._a;
    if (now === lastNow) return;
    lastNow = now;
    spans.forEach((s, j) => { s.classList.toggle('k-said', j < now); s.classList.toggle('k-now', j === now); });
  };

  /* audio */
  let muted = isMuted();
  let clips = null; // created on the first press (inside the tap, so phones allow playback)
  const makeClips = () => {
    if (clips) return;
    clips = data.map((c) => { const a = new Audio(new URL(c.file, base).href); a.preload = 'auto'; a.volume = 0.95; return a; });
    // unlock every clip during this user gesture (iOS Safari only lets a tap start audio)
    clips.forEach((a) => { a._unlock = true; a.muted = true; a.play().then(() => { a.pause(); a.currentTime = 0; }).catch(() => {}).finally(() => { a.muted = false; a._unlock = false; }); });
  };
  const stopAll = (except) => clips?.forEach((a) => { if (a !== except && !a.paused && !a._unlock) a.pause(); });
  const onFirstTap = (e) => {
    if (!e.target.closest('button, input')) return;
    started = true;
    if (!muted) makeClips();
  };
  player.addEventListener('pointerdown', onFirstTap);
  player.addEventListener('click', onFirstTap);
  player.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') onFirstTap(e); });
  if (/[?&]t=|#t=/.test(location.search + location.hash)) started = true; // deep link shows the caption at once

  /* speaker button */
  const controls = player.querySelector('.controls');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'ctrl narr-btn';
  const paint = () => {
    btn.innerHTML = icon('speaker');
    btn.classList.toggle('is-muted', muted);
    btn.setAttribute('aria-pressed', String(!muted));
    btn.setAttribute('aria-label', muted ? 'কণ্ঠ বন্ধ — চালু করতে চাপো' : 'কণ্ঠ চালু — বন্ধ করতে চাপো');
    btn.title = muted ? 'কণ্ঠ বন্ধ' : 'কণ্ঠ চালু';
  };
  paint();
  btn.addEventListener('click', () => { muted = !muted; setMutedStore(muted); paint(); if (muted) stopAll(); else makeClips(); });
  const replayBtn = controls?.querySelector('#replay');
  if (replayBtn) replayBtn.after(btn); else controls?.prepend(btn);

  /* the clock */
  gsap.ticker.add(() => {
    const t = tl.time();
    showCaption(t);
    if (!clips) return;
    const playing = !tl.paused() && tl.progress() < 1;
    const i = idxAt(t), a = clips[i], off = t - startOf(i) - lead;
    const inClip = off >= 0 && off < data[i].dur - 0.05;
    if (muted || !playing || !inClip) { stopAll(); return; }
    stopAll(a);
    if (a._unlock) return;
    if (Math.abs(a.currentTime - off) > 0.25) { try { a.currentTime = off; } catch { /* not loaded yet */ } }
    if (a.paused && !a._pending) { a._pending = true; a.play().catch(() => {}).finally(() => { a._pending = false; }); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopAll(); });

  // ?render=1 — scripts/render-video.mjs drives the timeline frame by frame to make the MP4 for search engines
  if (new URLSearchParams(location.search).get('render') === '1') {
    started = true;
    addStyle('pb-render-style', '.big-play{display:none!important}.kara-w,.kara-box{transition:none!important}');
    window.__pbVideo = {
      duration: tl.duration(), lead, style,
      shots: chapters.map((c, i) => ({ id: c.id, name: c.name, start: startOf(i), file: data[i].file, dur: data[i].dur, lines: data[i].lines.map(([a, b]) => ({ t: startOf(i) + lead + data[i].words[a][1], text: data[i].words.slice(a, b + 1).map(([w]) => w).join(' ') })) })),
      seek: (t) => new Promise((r) => { tl.pause(); tl.seek(t, false); showCaption(t); requestAnimationFrame(() => requestAnimationFrame(r)); }),
    };
  }
}
