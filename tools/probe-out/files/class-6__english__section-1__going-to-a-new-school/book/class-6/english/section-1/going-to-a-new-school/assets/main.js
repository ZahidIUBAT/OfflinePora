// Class 6 English · Unit 1 · Going to a New School · Congratulations! Well Done! · At a Railway Station.
// Band কৌতূহলী (age 11–12). The whole lesson is in English (user rule 2026-12-02). Every block runs only when its element
// is on the page (the chapter is split into part pages); lamps are lit only inside the column-0 part() blocks.
// Tap-to-hear plays pre-made Kontho clips (shared/js/en-voice.js, ./voice.js). Nothing plays by itself.
// Voices: teacher, narrator, poem, quiz = woman; Lily, Nina, Munira, the model feelings = girl; Raj, Rahul, Shanu = boy;
// Baba = man (book names as printed).
import { reducedMotion, progressBar, reveal, store, ICON_SPRITE } from '../../../../../../shared/js/lesson-kit.js';
import * as kit from '../../../../../../shared/js/lesson-kit.js';
import { MAROON, monikSvg, heroScene, gateScene, playgroundScene, platformScene, signalBadge, HOT_BOXES } from './pics.js';
import { speak as playClip, stop as stopClip, preloadPage } from '../../../../../../shared/js/en-voice.js';
import VOICE from './voice.js';
import * as D from './data.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const part = (sel, fn) => { if ($(sel)) fn(); };
const RM = reducedMotion();
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ic = (name, cls = 'ic') => `<svg class="${cls}" aria-hidden="true"><use href="${ICON_SPRITE}#i-${name}"/></svg>`;
const CHEERS = ['Great!', 'Well done!', 'Super!', 'Yes!', 'Good job!', 'You got it!'];
const TRY = 'Not yet. Look again and try, you can do it!';
const say = (el, html, cls = '') => { if (!el) return; el.innerHTML = html; el.classList.remove('cheer', 'nudge'); if (cls) el.classList.add(cls); };
const cheer = (el, extra = '') => say(el, `${ic('check')} ${rnd(CHEERS)} ${extra}`, 'cheer');
const nudge = (el, txt = TRY) => say(el, txt, 'nudge');
const fx = (el, cls) => { if (!el || RM) return; el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); setTimeout(() => el.classList.remove(cls), 700); };
const actMsg = (el) => el?.closest('.act')?.querySelector('.msg') || el?.closest('section')?.querySelector('.msg') || null;
const COLS = [MAROON, '#1f6fb2', '#2f8f4e', '#f2b705', '#e8702a'];
const burst = (el) => {
  if (!el || RM) return;
  const r = el.getBoundingClientRect();
  for (let i = 0; i < 10; i++) {
    const sp = document.createElement('span');
    sp.className = 'spark';
    sp.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + Math.min(r.height, 120) / 2}px;--c:${COLS[i % 5]};--dx:${Math.cos(i * .63) * 90}px;--dy:${Math.sin(i * .63) * 70 - 30}px`;
    document.body.append(sp);
    setTimeout(() => sp.remove(), 900);
  }
};
const NOTE_OURS = `<p class="book-note">${ic('info')} <span>The book has no answer key. These answers are ours; check them with your teacher.</span></p>`;

progressBar(MAROON);
reveal();

/* ---------- speech: Kontho clips ---------- */
const VOICE_BASE = new URL('./voice/', import.meta.url).href;
preloadPage(VOICE, VOICE_BASE);
const speak = (text, el = null, who = 'woman') => playClip(text, { who, el, map: VOICE, base: VOICE_BASE });
let RUN = 0; // one activity at a time: starting a new sequence stops the old one
const newRun = () => { stopClip(); return ++RUN; };

const wordsHtml = (t) => t.split(' ').map((w) => `<span class="w">${esc(w)}</span>`).join(' ');
const HEAR = ic('speaker', 'ic hear-ic');
/** [data-say]: word spans for karaoke + the speaker icon (curly and straight apostrophes count as the same) */
const decorate = (root = document) => $$('[data-say]', root).forEach((b) => {
  if (b.dataset.dec) return;
  b.dataset.dec = '1';
  const same = (t) => t.replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
  if (!b.children.length && same(b.textContent) === same(b.dataset.say)) b.innerHTML = wordsHtml(b.textContent.trim());
  if (!b.classList.contains('no-ic') && !b.querySelector('svg.hear-ic')) b.insertAdjacentHTML('beforeend', HEAR);
  if (!b.getAttribute('aria-label') && b.textContent.trim() !== b.dataset.say) b.setAttribute('aria-label', `Hear: ${b.dataset.say}`);
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-say]');
  if (!b) return;
  newRun();
  speak(b.dataset.say, b, b.dataset.who || 'woman');
});
document.addEventListener('keydown', (e) => {
  const b = e.target.closest?.('[data-say]');
  if (!b || b.tagName === 'BUTTON' || (e.key !== 'Enter' && e.key !== ' ')) return;
  e.preventDefault(); newRun(); speak(b.dataset.say, b, b.dataset.who || 'woman');
});
/** a line the child can tap to hear */
const sayLine = (t, cls = 'say-line', who = '') => `<span class="${cls}" role="button" tabindex="0" data-say="${esc(t)}"${who ? ` data-who="${who}"` : ''}>${esc(t)}</span>`;
/** play a list of [element, text, who] in order; stops if another activity starts */
const playAll = async (items) => {
  const run = newRun();
  for (const [el, text, who] of items) {
    if (RUN !== run) return false;
    await speak(text, el, who);
  }
  return RUN === run;
};

/* ---------- topbar badge: a signal post, one lamp per finished activity ---------- */
const BADGE_KEY = 'c6-eng-1-lamps';
const TOTAL = 10;
const lit = new Set(store.get(BADGE_KEY, []));
let armed = false;
const drawBadge = () => {
  const t = $('#badge-txt'), g = $('#stamp-g');
  if (t) t.textContent = `Lamps: ${lit.size} of ${TOTAL}`;
  if (g) g.innerHTML = signalBadge(lit.size, TOTAL);
};
drawBadge();
// lesson completion (lesson-kit): report awarded points
const stamp = (key, ...rest) => { const r = stampBase(key, ...rest); if (armed) kit.point?.(key); return r; };
const stampBase = (key) => {
  if (!armed || lit.has(key)) return;
  lit.add(key); store.set(BADGE_KEY, [...lit]);
  drawBadge();
  const b = $('#badge-txt')?.parentElement; if (!b) return;
  b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
};

/* ---------- widgets: choices, matching, dialogues ---------- */
const choices = (opts) => `<div class="choices">${opts.map(([t, ok]) => `<button type="button" class="opt" data-ok="${ok ? 1 : 0}">${esc(t)}</button>`).join('')}</div>`;
/** one question: a wrong pick turns red and stays red; the right pick turns green and locks the group */
const wireChoices = (wrap, msg, onRight) => {
  let done = false;
  $$('.opt', wrap).forEach((b) => b.addEventListener('click', () => {
    if (done || b.disabled) return;
    if (b.dataset.ok === '1') {
      done = true;
      $$('.opt', wrap).forEach((x) => { x.disabled = true; x.classList.remove('tried'); });
      b.classList.add('ok'); fx(b, 'boing');
      cheer(msg); onRight?.();
    } else {
      b.classList.add('tried'); fx(b, 'wiggle');
      nudge(msg);
    }
  }));
};
/** matching: tap a left word, then its partner; a wrong pair turns both red, a right pair turns green and clears the reds */
const matchGame = (host, pairs, _unused, onDone, fixed = []) => {
  host.innerHTML = `${fixed.length ? `<div class="mrow done">${fixed.map(([a, b]) => `<span class="mw">${esc(a)}</span><span class="mjoin">${esc(b)}</span>`).join('')}</div>` : ''}
    <div class="match"><div class="mcol-w">${pairs.map(([a]) => `<button type="button" class="mw" data-w="${esc(a)}">${esc(a)}</button>`).join('')}</div>
    <div class="mcol-m">${shuffle(pairs.map(([, b]) => b)).map((b) => `<button type="button" class="mm" data-m="${esc(b)}">${esc(b)}</button>`).join('')}</div></div>
    <p class="msg" aria-live="polite"></p>`;
  const msg = $('.msg', host);
  const L = $$('.mw[data-w]', host), R = $$('.mm[data-m]', host);
  let sel = null, left = pairs.length;
  L.forEach((b) => b.addEventListener('click', () => {
    if (b.disabled) return;
    L.forEach((x) => x.classList.remove('sel'));
    b.classList.add('sel'); sel = b;
    say(msg, `Now tap the partner of "${esc(b.dataset.w)}".`);
  }));
  R.forEach((b) => b.addEventListener('click', () => {
    if (b.disabled) return;
    if (!sel) { nudge(msg, 'Tap a word on the left first, then its partner.'); return; }
    const want = pairs.find(([a]) => a === sel.dataset.w)[1];
    if (b.dataset.m === want) {
      sel.disabled = true; b.disabled = true;
      sel.classList.add('ok'); b.classList.add('ok');
      $$('.tried', host).forEach((x) => x.classList.remove('tried')); // a green pair clears the reds: start over on the rest
      fx(b, 'boing'); sel.classList.remove('sel'); sel = null;
      if (!--left) { cheer(msg, 'All the pairs are matched.'); burst(host); onDone?.(); }
      else cheer(msg);
    } else {
      b.classList.add('tried'); sel.classList.add('tried'); fx(b, 'wiggle'); sel.classList.remove('sel'); sel = null;
      nudge(msg, 'Not that pair. Choose another word and its partner.');
    }
  }));
};
/** a dialogue: lines to hear, "Be someone" (your own line is hidden until you tap it), and Play all */
const dialogueHtml = (d) => `<div class="dlg" data-id="${d.id}">
    <h3 class="dlg-t">${esc(d.title)}</h3>
    ${d.intro ? `<p class="dlg-intro">${sayLine(d.intro)}</p>` : ''}
    <div class="dlg-ctl"><span class="role-label">Be someone:</span>${d.roles.map((r) => `<button type="button" class="role" data-role="${esc(r)}">${esc(r)}</button>`).join('')}
      <button type="button" class="role plain" data-role="">Hear all</button></div>
    <div class="dlg-lines">${d.lines.map((l) => `<p class="dl" data-role="${esc(l[0])}"><span class="sp">${esc(l[0])}</span>${sayLine(l[2], 'say-line', l[1])}</p>`).join('')}</div>
    <p class="msg" aria-live="polite"></p>
  </div>`;
const wireDialogue = (host, d, onPlayed) => {
  const box = $(`.dlg[data-id="${d.id}"]`, host);
  box.addEventListener('click', (e) => { const p = e.target.closest('.dl.mine'); if (p) p.classList.remove('mine'); });
  $$('.role:not(.plain)', box).forEach((b) => b.addEventListener('click', () => {
    const r = b.dataset.role;
    $$('.role', box).forEach((x) => x.classList.toggle('on', x === b));
    $$('.dl', box).forEach((p) => p.classList.toggle('mine', !!r && p.dataset.role === r));
    if (r) say($('.msg', box), `You are ${esc(r)}. Tap your own line to say it, then hear the answer.`);
    else say($('.msg', box), 'Listen to all the lines.');
  }));
  const all = $$('.say-line', box).map((el) => [el, el.dataset.say, el.dataset.who || 'woman']);
  const btn = $$('.role.plain', box)[0];
  btn?.addEventListener('click', async () => {
    const full = await playAll(all);
    if (full) { say($('.msg', box), 'You heard the whole conversation.'); onPlayed?.(d.id); }
  });
};

/* =====================================================================================
   intro
   ===================================================================================== */
part('#hero-svg', () => {
  $('#hero-svg').innerHTML = heroScene();
  $('#m-av-hero').innerHTML = monikSvg();
});

part('#gate-fig', () => { $('#gate-fig').innerHTML = gateScene(); });
part('#playground-fig', () => { $('#playground-fig').innerHTML = playgroundScene(); });

part('#stops', function stops() {
  const host = $('#stops');
  const heard = new Set();
  host.innerHTML = D.STOPS.map((s, i) => `<article class="stop-card" data-i="${i}">
      <div class="stop-ic">${ic(s.ic, 'ic big')}</div>
      <h3>${esc(s.title)}</h3>
      ${sayLine(s.say, 'say-line stop-say')}
    </article>`).join('');
  decorate(host);
  host.addEventListener('click', (e) => {
    const card = e.target.closest('.stop-card');
    if (!card || !e.target.closest('.stop-say')) return;
    card.classList.add('heard');
    heard.add(card.dataset.i);
    if (heard.size === D.STOPS.length) { cheer(host.nextElementSibling, 'Now go to the first stop below.'); burst(host); stamp('story'); }
  });
});

/* =====================================================================================
   Lesson 1 · A: the form
   ===================================================================================== */
part('#form-a1', function formA1() {
  const host = $('#form-a1');
  host.innerHTML = D.A1_ROWS.map((row, r) => `<p class="fl-row"><span class="fl-n">${r + 1}.</span>${row.map((x) => x === null
    ? `<input class="fill" type="text" maxlength="40" autocomplete="off" aria-label="Blank in line ${r + 1}">`
    : `<span class="fl-t">${esc(x)}</span>`).join(' ')}</p>`).join('') + '<p class="msg" aria-live="polite"></p>';
  const msg = $('.msg', host);
  $('#form-check').addEventListener('click', () => {
    const blanks = $$('.fill', host);
    const empty = blanks.filter((b) => !b.value.trim()).length;
    blanks.forEach((b) => b.classList.toggle('no', !b.value.trim()));
    if (empty) { nudge(msg, `${empty} blank${empty > 1 ? 's are' : ' is'} still empty. Fill every blank.`); return; }
    cheer(msg, 'Your form is complete. Read it aloud to a friend.');
    burst(host); stamp('form');
  });
});

part('#form-lines', function formLines() {
  $('#form-lines').innerHTML = D.FORM_LINES.map((t) => `<li>${sayLine(t)}</li>`).join('');
  decorate($('#form-lines'));
});

/* =====================================================================================
   Lesson 1 · B: the passage, B1, B2
   ===================================================================================== */
part('#passage-text', function passage() {
  const host = $('#passage-text');
  host.innerHTML = `<p class="passage">${D.PASSAGE.map((s) => sayLine(s)).join(' ')}</p>
    <div class="talk-ctl"><button type="button" class="btn ghost" id="passage-all">Listen to the whole passage</button></div><p class="msg" aria-live="polite"></p>`;
  decorate(host);
  $('#passage-all').addEventListener('click', async () => {
    const items = $$('.say-line', host).map((el) => [el, el.dataset.say, 'woman']);
    if (await playAll(items)) say($('.msg', host), 'Now do the questions below.');
  });
});

const doneB = new Set();
const markB = (k) => { doneB.add(k); if (doneB.has('b1') && doneB.has('b2')) stamp('choose'); };

part('#choose-q', function chooseBest() {
  const host = $('#choose-q');
  host.innerHTML = `<p class="q-t"><span class="n">B1</span>${sayLine(D.CHOOSE_Q.q)}</p>${choices(D.CHOOSE_Q.opts)}<p class="msg" aria-live="polite"></p>`;
  decorate(host);
  wireChoices(host, host.querySelector('.msg'), () => { burst(host); markB('b1'); });
});

part('#synonyms-match', function synonyms() {
  const host = $('#synonyms-match');
  matchGame(host, D.SYNONYMS, null, () => markB('b2'));
  host.insertAdjacentHTML('beforeend', '<p class="hint">B2. Match a word from Column A with a word from Column B that has a similar meaning.</p>');
});

/* =====================================================================================
   Lesson 1 · B3–B4: talk and write
   ===================================================================================== */
part('#feel-chips', function feelTalk() {
  const host = $('#feel-chips');
  host.innerHTML = `<p class="hint">Tap a feeling. Then hear a model sentence from a girl. Talk about your own first day in a group.</p>
    <div class="chips">${D.FEELS.map((f) => `<button type="button" class="chip" data-w="${f.w}">${f.w}</button>`).join('')}</div>
    <div class="feel-model" aria-live="polite"><p class="model-say">Choose a feeling to see a model sentence.</p></div>`;
  const model = $('.feel-model', host);
  $$('.chip', host).forEach((c) => c.addEventListener('click', () => {
    const f = D.FEELS.find((x) => x.w === c.dataset.w);
    $$('.chip', host).forEach((x) => x.classList.toggle('sel', x === c));
    model.innerHTML = `<p class="model-say">${sayLine(f.say, 'say-line', 'girl')}</p>`;
    decorate(model);
    newRun(); speak(f.say, model.querySelector('.say-line'), 'girl');
  }));
});

part('#para-box', function paragraph() {
  const host = $('#para-box');
  host.innerHTML = `<label class="para-lab" for="para-in">Write a paragraph about how you felt on your first day at school and why.</label>
    <textarea id="para-in" class="para" rows="5" maxlength="600" placeholder="On my first day at school I felt..."></textarea>
    <ul class="checks">${D.PARA_CHECKS.map((c) => `<li data-id="${c.id}">${esc(c.t)}</li>`).join('')}</ul>
    <div class="talk-ctl"><button type="button" class="btn" id="para-check">Check my paragraph</button></div>
    <p class="msg" aria-live="polite"></p>`;
  const msg = $('.msg', host);
  $('#para-check').addEventListener('click', () => {
    const t = $('#para-in').value.trim();
    const sentences = t.split(/[.!?]+/).map((x) => x.trim()).filter((x) => x.split(/\s+/).length >= 3).length;
    let ok = 0;
    $$('.checks li', host).forEach((li) => {
      const c = D.PARA_CHECKS.find((x) => x.id === li.dataset.id);
      const good = c.id === 'three' ? sentences >= 3 : !!t && c.re.test(t);
      li.classList.toggle('ok', good); li.classList.toggle('no', !good);
      if (good) ok++;
    });
    if (ok === D.PARA_CHECKS.length) { cheer(msg, 'Your paragraph has all four parts!'); burst(host); stamp('talk'); }
    else nudge(msg, `${ok} of ${D.PARA_CHECKS.length} parts are in your paragraph. Look at the list.`);
  });
});

/* =====================================================================================
   Lesson 1 · C–C1: the poem and punctuation
   ===================================================================================== */
part('#poem-box', function poem() {
  const host = $('#poem-box');
  host.innerHTML = `<div class="poem-card"><h3 class="poem-t">${esc(D.POEM_TITLE)}</h3><p class="poem-by">${esc(D.POEM_BY)}</p>
      ${D.POEM.map((st) => `<div class="stanza">${st.map((l) => `<span class="pl" role="button" tabindex="0" data-say="${esc(l)}" data-who="woman">${esc(l)}</span>`).join('')}</div>`).join('')}
    </div>
    <div class="talk-ctl"><button type="button" class="btn ghost" id="poem-listen">Listen to the poem</button></div>`;
  decorate(host);
  $('#poem-listen').addEventListener('click', () => playAll($$('.pl', host).map((el) => [el, el.dataset.say, 'woman'])));
});

part('#punct-rows', function punct() {
  const host = $('#punct-rows');
  let got = 0;
  host.innerHTML = D.PUNCT.map((p, i) => `<div class="pu-row" data-i="${i}">
      <p class="pu-line"><span class="mark">${esc(p.mark)}</span>${sayLine(p.line)}</p>
      <p class="pu-q">Why is the mark used here?</p>
      ${choices(p.opts.map((o, j) => [o, j === p.a]))}
      <p class="msg" aria-live="polite"></p>
    </div>`).join('');
  decorate(host);
  $$('.pu-row', host).forEach((row) => wireChoices(row, $('.msg', row), () => { if (++got === D.PUNCT.length) { burst(host); stamp('poem'); } }));
});

/* =====================================================================================
   Lesson 2 · A: good news; A1 words with more than one meaning
   ===================================================================================== */
const playedGood = new Set();
part('#good-box', function goodNews() {
  const host = $('#good-box');
  host.innerHTML = `<p class="block-intro">${sayLine(D.GOOD_INTRO)}</p>
    ${D.DIALOGUES_GOOD.map(dialogueHtml).join('')}
    <div class="lang-box"><p class="lb-h">${ic('bulb')} Language Focus</p><p>${esc(D.LANG_GOOD)}</p></div>
    <p class="hint">A2. Practise the conversations above in pairs. Choose a role and say your lines; your own line stays hidden until you tap it.</p>`;
  decorate(host);
  D.DIALOGUES_GOOD.forEach((d) => wireDialogue(host, d, (id) => { playedGood.add(id); if (playedGood.size === D.DIALOGUES_GOOD.length) { burst(host); stamp('good'); } }));
});

part('#album-box', function albumWords() {
  const host = $('#album-box');
  host.innerHTML = `<p class="hint">Discuss in groups. Guess the other meanings first, then open our meanings.</p>` + D.WORDS_MEAN.map((x) => `<details class="ours-d">
      <summary class="btn ghost">${esc(x.w)}</summary>
      <p class="ours">${sayLine(x.m)}</p>
    </details>`).join('') + NOTE_OURS;
  decorate(host);
});

/* =====================================================================================
   Lesson 2 · B: bad news; B2 what would you say
   ===================================================================================== */
const playedBad = new Set();
part('#bad-box', function badNews() {
  const host = $('#bad-box');
  host.innerHTML = `<p class="block-intro">${esc(D.BAD_INTRO)}</p>
    ${D.DIALOGUES_BAD.map(dialogueHtml).join('')}
    <div class="lang-box"><p class="lb-h">${ic('bulb')} Language Focus</p><p>${esc(D.LANG_BAD)}</p></div>
    <p class="hint">B1. Practise saying the conversations in pairs.</p>`;
  decorate(host);
  D.DIALOGUES_BAD.forEach((d) => wireDialogue(host, d, (id) => playedBad.add(id)));
});

part('#reply-box', function replyQuiz() {
  const host = $('#reply-box');
  let got = 0;
  host.innerHTML = `<p class="hint">B2. Answer the questions. Choose what you would say.</p>` + D.REPLIES.map((r) => `<div class="rq" data-k="${r.k}">
      <p class="q-t"><span class="n">${r.k}</span>${sayLine(`What would you say to somebody who ${r.q}?`)}</p>
      ${choices(r.opts)}
      <p class="msg" aria-live="polite"></p>
    </div>`).join('') + NOTE_OURS;
  decorate(host);
  $$('.rq', host).forEach((rq) => wireChoices(rq, $('.msg', rq), () => { if (++got === D.REPLIES.length) { burst(host); stamp('bad'); } }));
});

/* =====================================================================================
   Lesson 3 · A: the railway station passage; A1 talk; A2 opposites
   ===================================================================================== */
part('#station-text', function stationPassage() {
  const host = $('#station-text');
  host.innerHTML = `<p class="passage">${D.STATION.map((s) => sayLine(s)).join(' ')}</p>
    <div class="talk-ctl"><button type="button" class="btn ghost" id="station-all">Listen to the whole passage</button></div>
    <div class="act-box"><p class="hint"><b>A1.</b> ${esc(D.STATION_A1)}</p>
      <textarea class="para" rows="3" maxlength="500" aria-label="What the speaker saw and did" placeholder="At the station I saw..."></textarea></div>`;
  decorate(host);
  $('#station-all').addEventListener('click', () => playAll($$('.say-line', host).map((el) => [el, el.dataset.say, 'woman'])));
});

part('#opp-match', function opposites() {
  const host = $('#opp-match');
  matchGame(host, D.OPPOSITES, null, () => stamp('station'), [D.DONE_PAIR]);
  host.insertAdjacentHTML('beforeend', '<p class="hint">A2. Match each word in Column A with its opposite in Column B. The first pair is done for you.</p>');
});

/* =====================================================================================
   Lesson 3 · A3–A4: the platform picture; describe a place
   ===================================================================================== */
part('#scene-box', function stationScene() {
  const host = $('#scene-box');
  const seen = new Set();
  const hots = D.HOTS.map((h) => {
    const [x, y, w, hh] = HOT_BOXES[h.id];
    return `<rect class="hot" data-id="${h.id}" tabindex="0" role="button" aria-label="${esc(h.say)}" x="${x}" y="${y}" width="${w}" height="${hh}"/>`;
  }).join('');
  const svg = platformScene().replace('</svg>', `${hots}</svg>`);
  host.innerHTML = `<figure class="scene-fig">${svg}</figure><p class="hint">A3. Tap a part of the picture to hear what is happening there. Tap all four.</p><div class="msg" aria-live="polite"></div>`;
  const msg = $('.msg', host);
  $$('.hot', host).forEach((r) => {
    const show = () => {
      const h = D.HOTS.find((x) => x.id === r.dataset.id);
      msg.innerHTML = `<p class="model-say">${sayLine(h.say)}</p>`;
      decorate(msg);
      newRun(); speak(h.say, msg.querySelector('.say-line'), 'woman');
      r.classList.add('found');
      seen.add(h.id);
      if (seen.size === D.HOTS.length) { cheer(msg, 'You described the whole platform.'); burst(host); stamp('scene'); }
    };
    r.addEventListener('click', show);
    r.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
  });
});

part('#place-box', function describePlace() {
  const host = $('#place-box');
  host.innerHTML = `<p class="hint">A4. Choose one place. Describe what you saw, what was happening and what you did there.</p>
    <div class="tabs">${D.PLACES.map((p, i) => `<button type="button" class="tab" data-k="${p.k}" aria-pressed="false">${esc(p.t)}</button>`).join('')}</div>
    <div class="place-out" aria-live="polite"></div>`;
  const out = $('.place-out', host);
  $$('.tab', host).forEach((t) => t.addEventListener('click', () => {
    const p = D.PLACES.find((x) => x.k === t.dataset.k);
    $$('.tab', host).forEach((x) => { x.classList.toggle('on', x === t); x.setAttribute('aria-pressed', x === t ? 'true' : 'false'); });
    out.innerHTML = `<div class="frame"><p class="frame-t">Write four short sentences:</p><p class="frame-l">I went to ... &nbsp; I saw ... &nbsp; People were ... &nbsp; I ...</p></div>
      <p class="model-say">${sayLine(p.say)}</p>
      <textarea class="para" rows="4" maxlength="500" aria-label="Your description" placeholder="Write your description here."></textarea>
      <p class="msg" aria-live="polite"></p>`;
    decorate(out);
  }));
});

/* =====================================================================================
   quiz, word wall, summary
   ===================================================================================== */
part('#pq', function quiz() {
  const Q = D.QUIZ;
  const track = kit.quizTracker ? kit.quizTracker(Q.length, { fresh: true }) : Promise.resolve(null);
  const recorded = new Set();
  const rec = (i, c) => track.then(async (t) => { if (t && t.answer(i, { q: Q[i].q, o: Q[i].opts, c, a: Q[i].a })) kit.progressNote?.($('#pq'), await t.finish()); });
  const pill = $('#stars-pill'), again = $('#pq-again');
  const render = () => {
    let stars = 0, done = 0;
    pill.textContent = `Stars: 0 / ${Q.length}`; again.hidden = true;
    $('#pq').innerHTML = Q.map((x, i) => `<div class="pq-card"><p class="pq-q"><span class="n">${i + 1}</span>${sayLine(x.q)}</p>
      <div class="pq-opts">${x.opts.map((o, j) => `<button type="button" class="opt" data-j="${j}">${esc(o)}</button>`).join('')}</div>
      <p class="pq-say" aria-live="polite"></p></div>`).join('');
    decorate($('#pq'));
    $$('.pq-card').forEach((card, i) => {
      let tries = 0;
      $$('.opt', card).forEach((b) => b.addEventListener('click', () => {
        if (card.dataset.done) return;
        if (!recorded.has(i)) { recorded.add(i); rec(i, +b.dataset.j); }
        if (+b.dataset.j === Q[i].a) {
          card.dataset.done = '1'; b.classList.add('hit'); fx(b, 'boing'); done++;
          $$('.opt', card).forEach((x) => { x.disabled = true; x.classList.remove('tried'); });
          if (tries === 0) stars++;
          cheer($('.pq-say', card), tries === 0 ? 'You got a star!' : 'Now you got it!');
          pill.textContent = `Stars: ${stars} / ${Q.length}`;
          if (done === Q.length) { pill.textContent += ' All done! Great job!'; burst(pill); again.hidden = false; stamp('quiz'); }
        } else { tries++; b.classList.add('tried'); fx(b, 'wiggle'); nudge($('.pq-say', card), TRY); }
      }));
    });
  };
  again.addEventListener('click', () => { render(); $('#quiz')?.scrollIntoView?.({ behavior: RM ? 'auto' : 'smooth' }); });
  render();
});

part('#word-wall', function wordWall() {
  $('#word-wall').innerHTML = D.WALL.map((w, i) => `<button type="button" class="ww" style="--c:${COLS[i % 5]}" data-say="${esc(w)}">${esc(w)}</button>`).join('');
  decorate($('#word-wall'));
});

part('#sum-list', function summary() {
  $('#sum-list').innerHTML = D.SUMMARY.map((s) => `<li>${esc(s)}</li>`).join('');
});

decorate();
armed = true;
