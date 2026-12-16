// Class 11–12 Chemistry 2nd paper · Ch 3 পরিমাণগত রসায়ন — "মুদির দাঁড়িপাল্লা" interactions
import { toBn, reducedMotion, progressBar, reveal, store, mcqQuiz, whenVisible } from '../../../../../../shared/js/lesson-kit.js';
// New kit functions via the namespace: an old cached lesson-kit.js then only means no progress saving, not a dead page.
import * as kit from '../../../../../../shared/js/lesson-kit.js';
import { typeset } from '../../../../../../shared/js/math.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = reducedMotion();
const CDN = {
  chart: 'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js',
  three: 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',
  orbit: 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js',
};
const loaded = {};
const loadScript = (src) => (loaded[src] ||= new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = res; s.onerror = rej; document.head.append(s); }));
const B = (v) => toBn(v);                       // Bangla digits, for plain text
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fx = (x, d = 2) => (+x).toFixed(d);        // Latin digits, for LaTeX (a plain minus sign)
const bn = (x, d = 2) => B(fx(x, d).replace('-', '−')); // Bangla digits with a minus sign, for text
const TX = String.raw;                           // LaTeX inside JS strings: backslashes stay as written
const C = { ink: '#2a2118', ink2: '#5b4d3e', ink3: '#8a7b68', brass: '#b07a1a', brass2: '#d9a441', brassSoft: '#f4e7c4', burg: '#7a2440', slate: '#2f5d8a', sage: '#4f7a4a', rule: '#e3d6bd', paper: '#fffdf7', ivory: '#faf6ec' };
// physical constants: NIST CODATA 2018 (N_A exact since SI 2019); molar volume of an ideal gas at 0 °C, 1 atm (IUPAC STP)
const NA = 6.02214076e23, VM = 22.414;
// standard atomic masses (IUPAC CIAAW 2013) → molar masses used on this page (g mol⁻¹)
const M = { CaCO3: 100.09, CaCl2: 110.98, HCl: 36.46, NaCl: 58.44 };
const part = (sel, fn) => { if ($(sel)) fn(); };
const onInput = (id, fn) => { const el = $(id); if (el) el.addEventListener('input', fn); return el; };
// SVG <defs> with a soft drop shadow and a vertical gradient helper; ids get a prefix so several SVGs can share a page
const shadowDefs = (p) => `<filter id="${p}-sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#2a2118" flood-opacity=".3"/></filter>`;
const grad = (id, c1, c2) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;

progressBar(C.brass);
reveal();

/* ---------- badge: a brass scale; every finished task drops one mole-packet on a pan ---------- */
let armed = false;
const ALL = ['guess', 'd31', 'stoi', 'gas', 'water', 'conc', 'dil', 'neut', 'redox', 'titr', 'beer', 'chrom', 'lattice', 'chart', 'cq',
  'quiz-31', 'quiz-32', 'quiz-33', 'quiz-34', 'quiz-35'];
const BADGE_KEY = 'c11-chem2-c3-scale';
const done = new Set(store.get(BADGE_KEY, []));
const paintBadge = () => {
  const svg = $('#sb-svg');
  if (svg) {
    const n = ALL.length, lit = done.size, tilt = clamp((lit / n - 0.5) * 16, -8, 8);
    let t = `<rect x="2" y="20" width="146" height="3" rx="1.5" fill="${C.rule}"/>`;
    for (let i = 0; i <= 6; i++) t += `<line x1="${10 + i * 128 / 6}" y1="18" x2="${10 + i * 128 / 6}" y2="23" stroke="#8a7b68" stroke-width="1"/>`;
    t += `<rect x="2" y="20" width="${(128 * lit / n).toFixed(1)}" height="3" rx="1.5" fill="${C.brass}"/>`;
    t += `<g transform="rotate(${tilt.toFixed(1)} 75 13)"><rect x="${75 - 4}" y="2" width="8" height="18" rx="2" fill="${C.ink3}" opacity=".45"/></g>`;
    svg.innerHTML = t;
  }
  const b = $('#badges');
  if (b) b.textContent = `দাঁড়িপাল্লা: ${B(done.size)}/${B(ALL.length)}`;
};
paintBadge();
// lesson completion (lesson-kit): report awarded points
const stamp = (key, ...rest) => { const r = stampBase(key, ...rest); if (armed) kit.point?.(key); return r; };
const stampBase = (key, card) => {
  if (!armed) return;
  if (card) card.classList.add('done-badge');
  if (done.has(key)) return;
  done.add(key); store.set(BADGE_KEY, [...done]);
  paintBadge();
};

/* ---------- one-line-at-a-time derivation ---------- */
function stepper(ol, next, reset, onDone) {
  const items = [...ol.children];
  let i = 1, finished = false;
  const paint = () => {
    items.forEach((li, k) => li.classList.toggle('is-shown', k < i));
    next.disabled = i >= items.length;
  };
  next.addEventListener('click', () => {
    if (i < items.length) i++;
    paint();
    if (i === items.length && !finished) { finished = true; onDone?.(); }
  });
  reset.addEventListener('click', () => { i = 1; finished = false; paint(); });
  paint();
}

/* ---------- 3D scenes (three.js, loaded only when the block scrolls into view) ---------- */
// OrbitControls ships with bare 'three' imports, which a browser cannot resolve from a CDN URL. We fetch it,
// point its import at the same pinned three.module.js, and load it from a blob URL. If that fails, a drag fallback runs.
async function loadOrbit() {
  if (!loaded.orbit) {
    loaded.orbit = fetch(CDN.orbit)
      .then((r) => { if (!r.ok) throw new Error('OrbitControls ' + r.status); return r.text(); })
      .then((src) => {
        const fixed = src.replace(/from\s+(['"])three\1/g, `from '${CDN.three}'`);
        return import(URL.createObjectURL(new Blob([fixed], { type: 'text/javascript' })));
      })
      .then((m) => m.OrbitControls);
  }
  return loaded.orbit;
}
/* Mounts a 3D scene in host.stage3d. Resolves to the scene context once it is visible and built, or null when three.js
   cannot load (the text fallback stays visible). build(ctx) adds meshes; ctx.render() draws one frame. */
function scene3D(host, { cam = [0, 0, 7], spin = true, build }) {
  const stage = host.querySelector('.stage3d');
  return new Promise((resolve) => {
    let running = false; // declared before any controls.update(), which can fire 'change' at once
    whenVisible(stage, async () => {
      let THREE, OC = null;
      try { THREE = await (loaded.three ||= import(CDN.three)); } catch {
        host.classList.add('no3d');
        stage.innerHTML = '<p class="loading3d">ত্রিমাত্রিক ছবি এখন দেখানো যাচ্ছে না; নিচের বর্ণনাটি পড়ো।</p>';
        resolve(null); return;
      }
      try { OC = await loadOrbit(); } catch { OC = null; }
      const W = () => Math.max(200, stage.clientWidth), Hh = () => stage.clientHeight || 300;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(W(), Hh(), false);
      const cv = renderer.domElement;
      cv.setAttribute('role', 'img');
      cv.setAttribute('aria-label', host.dataset.alt || '');
      cv.style.width = '100%'; cv.style.height = '100%'; cv.style.display = 'block';
      stage.replaceChildren(cv);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, W() / Hh(), 0.1, 100);
      camera.position.set(...cam);
      scene.add(new THREE.AmbientLight(0xffffff, 0.75));
      const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(4, 6, 8); scene.add(key);
      const rim = new THREE.DirectionalLight(0xf4e7c4, 0.6); rim.position.set(-6, -3, -4); scene.add(rim);
      const group = new THREE.Group(); scene.add(group);
      const ctx = { THREE, scene, group, camera, renderer, spin: spin && !RM, controls: null };
      ctx.render = () => renderer.render(scene, camera);
      build(ctx);
      if (OC) {
        const c = new OC(camera, cv);
        c.enablePan = false; c.enableDamping = !RM; c.minDistance = 3; c.maxDistance = 22;
        c.autoRotate = ctx.spin; c.autoRotateSpeed = 1.4;
        c.addEventListener('change', () => { if (!running) ctx.render(); });
        c.update();
        ctx.controls = c;
      } else {
        let drag = null;
        cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, ry: group.rotation.y, rx: group.rotation.x }; cv.setPointerCapture(e.pointerId); });
        cv.addEventListener('pointermove', (e) => { if (!drag) return; group.rotation.y = drag.ry + (e.clientX - drag.x) * 0.01; group.rotation.x = drag.rx + (e.clientY - drag.y) * 0.01; ctx.render(); });
        cv.addEventListener('pointerup', () => { drag = null; });
      }
      ctx.setSpin = (on) => { ctx.spin = on && !RM; if (ctx.controls) ctx.controls.autoRotate = ctx.spin; };
      const frame = () => {
        if (!running) return;
        if (ctx.spin && !ctx.controls) group.rotation.y += 0.005;
        ctx.controls?.update();
        ctx.render();
        requestAnimationFrame(frame);
      };
      const io = new IntersectionObserver(([e]) => {
        const on = e.isIntersecting && !RM;
        if (on && !running) { running = true; frame(); } else if (!on) running = false;
      });
      io.observe(stage);
      if (RM) ctx.render();
      addEventListener('resize', () => { renderer.setSize(W(), Hh(), false); camera.aspect = W() / Hh(); camera.updateProjectionMatrix(); ctx.render(); });
      resolve(ctx);
    }, '120px');
  });
}

/* ---------- intro: a guess with a reveal ---------- */
part('#guess-opts', function guess() {
  const out = $('#guess-out');
  $$('#guess-opts button').forEach((b) => b.addEventListener('click', () => {
    const right = b.dataset.a === '1';
    out.innerHTML = right
      ? TX`<b>ঠিক!</b> \(\mathrm{O_2}\)-এর মোলার ভর \(2 \times 16.00 = 32.00\ \text{g mol}^{-1}\)। অর্থাৎ \(1\ \text{mol}\) অক্সিজেন গ্যাসের ভর \(32\ \text{g}\)।`
      : TX`<b>প্রায় নয়।</b> \(\mathrm{O_2}\) অণুতে দুটি O পরমাণু; প্রতিটির ভর \(16\ \text{g mol}^{-1}\), তাই মোট \(2 \times 16 = 32\ \text{g mol}^{-1}\)।`;
    typeset(out);
    b.closest('.guess').classList.add('answered');
    out.classList.toggle('ok', right);
    if (right) stamp('guess', $('#guess'));
  }));
});

/* ---------- hero art: balance with H2 and O2 packets ---------- */
part('#hero-svg', function heroArt() {
  const svg = $('#hero-svg');
  svg.classList.add('hero-art');
  const pan = (x, y, g, label) => `
    <g>
      <path d="M${x - 58} ${y} Q${x} ${y + 40} ${x + 58} ${y}" fill="none" stroke="${C.ink3}" stroke-width="3"/>
      <line x1="${x - 58}" y1="${y}" x2="${x - 4}" y2="${y - 84}" stroke="${C.ink3}" stroke-width="1.8"/>
      <line x1="${x + 58}" y1="${y}" x2="${x + 4}" y2="${y - 84}" stroke="${C.ink3}" stroke-width="1.8"/>
      <g class="bob" filter="url(#hero-sh)"><rect x="${x - 46}" y="${y - 70}" width="92" height="58" rx="12" fill="url(#${g})"/>
      <rect x="${x - 40}" y="${y - 66}" width="80" height="10" rx="5" fill="#fff" opacity=".22"/>
      <text x="${x}" y="${y - 40}" text-anchor="middle" font-size="19" font-weight="700" fill="#fffdf7">${label}</text>
      <text x="${x}" y="${y - 20}" text-anchor="middle" font-size="13" fill="#fffdf7">১ মোল</text></g>
    </g>`;
  svg.innerHTML = `
    <defs>
      ${shadowDefs('hero')}
      ${grad('hero-bg', '#f4e7c4', '#faf6ec')}
      ${grad('hero-post', '#a8957a', '#6d5f4c')}
      ${grad('hero-beam', '#d9a441', '#9a6a14')}
      ${grad('hero-base', '#8a7b68', '#4d4236')}
      ${grad('hero-h', '#4a7bab', '#2f5d8a')}
      ${grad('hero-o', '#9a3a5c', '#5e1830')}
    </defs>
    <rect x="0" y="0" width="520" height="340" rx="18" fill="url(#hero-bg)"/>
    <ellipse cx="260" cy="304" rx="150" ry="10" fill="#8a7b68" opacity=".18"/>
    <rect x="215" y="276" width="90" height="16" rx="7" fill="url(#hero-base)"/>
    <rect x="236" y="70" width="48" height="210" rx="8" fill="url(#hero-post)"/>
    <polygon points="260,62 232,110 288,110" fill="url(#hero-beam)"/>
    <rect x="60" y="72" width="400" height="11" rx="5.5" fill="url(#hero-beam)" filter="url(#hero-sh)"/>
    <circle cx="260" cy="77" r="10" fill="#6d5f4c"/>
    ${pan(120, 96, 'hero-h', 'হাইড্রোজেন')}
    ${pan(400, 96, 'hero-o', 'অক্সিজেন')}`;
});

/* ---------- ৩.১ ---------- */
part('#d31-steps', function d31() {
  stepper($('#d31-steps'), $('#d31-next'), $('#d31-reset'), () => stamp('d31', $('#s31')));
});

// stoichiometry calculator: CaCO3 + 2HCl → CaCl2 + H2O + CO2 (mass → mol → product)
const stoiRead = () => {
  const g = +$('#stoi-g').value, n = g / M.CaCO3, co2 = n * VM, hcl = 2 * n, cacl2 = n * M.CaCl2;
  $('#stoi-gv').textContent = bn(g, 0);
  const out = $('#stoi-out');
  out.innerHTML = TX`
    <p>\(n = \dfrac{m}{M} = \dfrac{${fx(g, 1)}}{${fx(M.CaCO3, 2)}} = ${fx(n, 4)}\ \text{mol}\)</p>
    <p>উৎপন্ন \(\mathrm{CO_2}\) (STP): <span class="big">\(V = n V_m = ${fx(n, 4)} \times ${fx(VM, 3)} = ${fx(co2, 2)}\ \text{L}\)</span></p>
    <p>প্রয়োজনীয় \(\mathrm{HCl}\): \(${fx(hcl, 4)}\ \text{mol}\), অর্থাৎ \(${fx(hcl * M.HCl, 2)}\ \text{g}\)</p>
    <p>উৎপন্ন \(\mathrm{CaCl_2}\): \(${fx(cacl2, 2)}\ \text{g}\)</p>`;
  typeset(out);
};
part('#stoi', function stoi() {
  stoiRead();
  onInput('#stoi-g', () => { stoiRead(); stamp('stoi', $('#stoi')); });
});

// Gay-Lussac volumes: 2 L H2 + 1 L O2 → 2 L water vapour (same T and P)
const gasRead = () => {
  const v = +$('#gas-v').value, o = v / 2;
  $('#gas-vv').textContent = bn(v, 0);
  const max = 20, H = (x) => Math.max(6, (x / max) * 140), base = 176;
  const bar = (x, label, g, cx) => {
    const h = H(x);
    return `<rect x="${cx - 34}" y="${base - h}" width="68" height="${h}" rx="9" fill="url(#${g})" filter="url(#gas-sh)"/>
      <rect x="${cx - 28}" y="${base - h + 5}" width="10" height="${Math.max(h - 10, 2)}" rx="5" fill="#fff" opacity=".18"/>
      <text x="${cx}" y="${base - h - 9}" text-anchor="middle" font-size="15" font-weight="700" fill="${C.ink}">${bn(x, 0)} L</text>
      <text x="${cx}" y="202" text-anchor="middle" font-size="14" fill="${C.ink2}">${label}</text>`;
  };
  $('#gas-svg').innerHTML = `
    <defs>${shadowDefs('gas')}${grad('gas-h', '#4a7bab', '#2f5d8a')}${grad('gas-o', '#9a3a5c', '#5e1830')}${grad('gas-w', '#6f9a66', '#4f7a4a')}</defs>
    <line x1="10" y1="${base}" x2="350" y2="${base}" stroke="${C.ink3}" stroke-width="2" stroke-linecap="round"/>
    ${bar(v, 'হাইড্রোজেন', 'gas-h', 60)}
    ${bar(o, 'অক্সিজেন', 'gas-o', 180)}
    ${bar(v, 'জলীয় বাষ্প', 'gas-w', 300)}`;
  const out = $('#gas-out');
  out.innerHTML = TX`<p>আয়তনের অনুপাত \(V_{\mathrm{H_2}} : V_{\mathrm{O_2}} : V_{\mathrm{H_2O}} = 2 : 1 : 2\)</p><p>\(\mathrm{H_2}\) ${bn(v, 0)} L হলে \(\mathrm{O_2}\) ${bn(o, 1)} L এবং জলীয় বাষ্প ${bn(v, 0)} L।</p>`;
  typeset(out);
};
part('#gas', function gas() {
  gasRead();
  onInput('#gas-v', () => { gasRead(); stamp('gas', $('#gas')); });
});

// water molecule in 3D: O–H 0.9572 Å, H–O–H 104.52° (NIST CCCBDB, experimental equilibrium geometry)
part('#water3d', function water() {
  const host = $('#water3d'), btn = $('#water-spin');
  const ready = scene3D(host, {
    cam: [0, 0.6, 7.5],
    build: ({ THREE, group }) => {
      const L = 2.4, half = (104.52 / 2) * Math.PI / 180; // bond length scaled 2.5× for the view
      const O = new THREE.Vector3(0, 0, 0);
      const H1 = new THREE.Vector3(L * Math.sin(half), -L * Math.cos(half), 0);
      const H2 = new THREE.Vector3(-L * Math.sin(half), -L * Math.cos(half), 0);
      const mat = (c, r = 0.35, op = 1) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0.05, transparent: op < 1, opacity: op });
      const atom = (p, r, c) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), mat(c)); m.position.copy(p); group.add(m); };
      const bond = (a, b) => {
        const d = new THREE.Vector3().subVectors(b, a), len = d.length();
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, len, 20), mat(0x9b9385, 0.5));
        m.position.copy(a).addScaledVector(d, 0.5);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
        group.add(m);
      };
      atom(O, 0.62, 0xc8402d); atom(H1, 0.36, 0xf1efe9); atom(H2, 0.36, 0xf1efe9);
      bond(O, H1); bond(O, H2);
      // two lone pairs (translucent) point out of the plane: the reason the angle is below 109.5°
      [1, -1].forEach((s) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 16), mat(0xd9a441, 0.3, 0.35)); m.position.set(0, 0.62, 0.78 * s); group.add(m); });
      group.position.y = 0.6;
    },
  });
  ready.then((ctx) => {
    if (!ctx || !btn) return;
    const label = () => { btn.textContent = ctx.spin ? 'ঘোরানো থামাও' : 'ঘোরাও'; };
    label();
    btn.addEventListener('click', () => { ctx.setSpin(!ctx.spin); label(); stamp('water', $('#water3d')); });
  });
});

/* ---------- ৩.2 ---------- */
const concRead = () => {
  const g = +$('#conc-g').value, ml = +$('#conc-ml').value;
  $('#conc-gv').textContent = bn(g, 2);
  $('#conc-mlv').textContent = bn(ml, 0);
  const n = g / M.NaCl, Mol = n / (ml / 1000), pct = g / ml * 100;
  const out = $('#conc-out');
  out.innerHTML = TX`
    <p>\(n = \dfrac{${fx(g, 2)}}{${fx(M.NaCl, 2)}} = ${fx(n, 4)}\ \text{mol}\)</p>
    <p>\(M = \dfrac{n}{V\ (\text{L})} = \dfrac{${fx(n, 4)}}{${fx(ml / 1000, 3)}} = \) <span class="big">\(${fx(Mol, 3)}\ \text{M}\)</span></p>
    <p>শতকরা (w/v) \(= \dfrac{${fx(g, 2)}}{${fx(ml, 0)}} \times 100 = ${fx(pct, 3)}\%\)</p>`;
  typeset(out);
};
part('#conc', function conc() {
  concRead();
  onInput('#conc-g', () => { concRead(); stamp('conc', $('#conc')); });
  onInput('#conc-ml', () => { concRead(); stamp('conc', $('#conc')); });
});

const dilRead = () => {
  const m1 = +$('#dil-m1').value, v1 = +$('#dil-v1').value, v2 = +$('#dil-v2').value;
  $('#dil-m1v').textContent = bn(m1, 1);
  $('#dil-v1v').textContent = bn(v1, 0);
  $('#dil-v2v').textContent = bn(v2, 0);
  const m2 = m1 * v1 / v2;
  // stock flask (left) keeps its colour; the diluted flask (right) fills to V2 and is paler by M2/M1
  const fill = (v, max) => clamp((v / max) * 150, 6, 150), base = 170;
  const hS = fill(v1, 100), hF = fill(v2, 1000), op = clamp(m2 / m1, 0.08, 1);
  const svg = $('#dil-svg');
  if (svg) svg.innerHTML = `
    <defs>${shadowDefs('dil')}${grad('dil-liq', '#7a2440', '#4a1228')}</defs>
    <rect x="40" y="${base - 150}" width="80" height="150" rx="8" fill="#fffdf7" stroke="${C.ink3}" stroke-width="2"/>
    <rect x="42" y="${base - hS}" width="76" height="${hS - 2}" rx="6" fill="url(#dil-liq)" opacity=".92"/>
    <rect x="200" y="${base - 150}" width="80" height="150" rx="8" fill="#fffdf7" stroke="${C.ink3}" stroke-width="2"/>
    <rect x="202" y="${base - hF}" width="76" height="${hF - 2}" rx="6" fill="#b5345e" opacity="${op.toFixed(2)}"/>
    <text x="80" y="${base + 20}" text-anchor="middle" font-size="14" fill="${C.ink}">স্টক: ${bn(v1, 0)} mL</text>
    <text x="240" y="${base + 20}" text-anchor="middle" font-size="14" fill="${C.ink}">মোট: ${bn(v2, 0)} mL</text>`;
  const out = $('#dil-out');
  out.innerHTML = TX`
    <p>\(M_2 = \dfrac{M_1 V_1}{V_2} = \dfrac{${fx(m1, 1)} \times ${fx(v1, 0)}}{${fx(v2, 0)}} = ${fx(m2, 4)}\ \text{M}\)</p>
    <p>নতুন মোলারিটি: <span class="big">\(${fx(m2, 4)}\ \text{M}\)</span></p>
    <p>তনুকরণ ফ্যাক্টর \(= \dfrac{V_2}{V_1} = ${fx(v2 / v1, 1)}\) গুণ</p>`;
  typeset(out);
};
part('#dil', function dil() {
  dilRead();
  ['#dil-m1', '#dil-v1', '#dil-v2'].forEach((id) => onInput(id, () => { dilRead(); stamp('dil', $('#dil')); }));
});

/* ---------- ৩.3 ---------- */
part('#neut', function neut() {
  const read = () => {
    const ca = +$('#neut-ca').value, va = +$('#neut-va').value, cb = 0.1;
    $('#neut-cav').textContent = bn(ca, 2);
    $('#neut-vav').textContent = bn(va, 0);
    const vb = ca * va / cb, mmol = ca * va;
    const out = $('#neut-out');
    out.innerHTML = TX`
      <p>\(\mathrm{H^+}\) মোল \(= ${fx(ca, 2)} \times ${fx(va, 0)}\ \text{mL} = ${fx(mmol, 2)}\ \text{mmol}\)</p>
      <p>লাগবে \(\mathrm{NaOH}\) (\(0.100\ \text{M}\)): <span class="big">\(V_b = \dfrac{M_a V_a}{M_b} = ${fx(vb, 2)}\ \text{mL}\)</span></p>
      <p>\(${fx(mmol, 2)}\ \text{mmol}\,\mathrm{H^+}\) মিলে যায় \(${fx(mmol, 2)}\ \text{mmol}\,\mathrm{OH^-}\)-এর সাথে।</p>`;
    typeset(out);
    const svg = $('#neut-svg');
    if (svg) {
      const hh = (x) => clamp((x / 12.5) * 110, 4, 110), base = 128;
      const bar = (x, label, g, cx) => `<rect x="${cx - 40}" y="${base - hh(x)}" width="80" height="${hh(x)}" rx="9" fill="url(#${g})" filter="url(#neut-sh)"/>
        <text x="${cx}" y="${base - hh(x) - 8}" text-anchor="middle" font-size="14" font-weight="700" fill="${C.ink}">${bn(x, 2)} mmol</text>
        <text x="${cx}" y="150" text-anchor="middle" font-size="14" fill="${C.ink2}">${label}</text>`;
      svg.innerHTML = `<defs>${shadowDefs('neut')}${grad('neut-a', '#4f7a4a', '#2f5030')}${grad('neut-b', '#2f5d8a', '#1d3d5e')}</defs>
        <line x1="20" y1="${base}" x2="340" y2="${base}" stroke="${C.ink3}" stroke-width="2"/>
        ${bar(mmol, 'অ্যাসিডের হাইড্রোজেন আয়ন', 'neut-a', 100)}${bar(mmol, 'ক্ষারকের হাইড্রক্সাইড আয়ন', 'neut-b', 260)}`;
    }
  };
  read();
  ['#neut-ca', '#neut-va'].forEach((id) => onInput(id, () => { read(); stamp('neut', $('#neut')); }));
});

part('#redox-steps', function redox() {
  stepper($('#redox-steps'), $('#redox-next'), $('#redox-reset'), () => stamp('redox', $('#s33')));
});

/* ---------- ৩.4 ---------- */
// pH of 25.00 mL 0.100 M HCl after v mL of 0.100 M NaOH (mmol and mL give mol L⁻¹ directly)
const phAt = (v) => {
  const vol = 25 + v;
  if (v < 25) return -Math.log10((2.5 - 0.1 * v) / vol);
  if (v > 25) return 14 + Math.log10((0.1 * v - 2.5) / vol);
  return 7;
};
const flaskPath = 'M85 70 L85 100 L30 190 Q25 205 45 205 L155 205 Q175 205 170 190 L115 100 L115 70 Z';
const titrRead = () => {
  const v = +$('#titr-v').value;
  $('#titr-vv').textContent = bn(v, 2);
  // pink appears in the last drop before 25.00 mL and stays after it (phenolphthalein, pH 8.2–10.0)
  const col = v < 24.95 ? '#f7f3ea' : v < 25 ? '#f6c9dc' : '#e0568b';
  const level = 150 - 0.3 * Math.min(v, 30);
  const scale = [0, 10, 20, 30].map((ml) => `<line x1="150" y1="${150 - 0.3 * ml}" x2="164" y2="${150 - 0.3 * ml}" stroke="${C.ink3}" stroke-width="1.5"/><text x="168" y="${150 - 0.3 * ml + 4}" font-size="11" fill="${C.ink3}">${bn(ml, 0)}</text>`).join('');
  $('#flask-svg').innerHTML = `
    <defs>
      <clipPath id="fc"><path d="${flaskPath}"/></clipPath>
      ${shadowDefs('fl')}
      ${grad('fl-glass', '#fffdf7', '#eee6d4')}
    </defs>
    <path d="${flaskPath}" fill="url(#fl-glass)" stroke="${C.ink3}" stroke-width="3" filter="url(#fl-sh)"/>
    <g clip-path="url(#fc)"><rect x="0" y="${level}" width="200" height="220" fill="${col}" opacity=".92"/>
      <rect x="0" y="${level}" width="200" height="4" fill="#fff" opacity=".35"/></g>
    <path d="${flaskPath}" fill="none" stroke="${C.ink3}" stroke-width="3"/>
    ${scale}
    <text x="100" y="${Math.max(level + 34, 124)}" text-anchor="middle" font-size="13" font-weight="700" fill="${C.ink}">${v < 25 ? 'বর্ণহীন' : 'গোলাপি'}</text>`;
  const ph = phAt(v);
  const state = v < 24.95 ? 'এখনও অ্যাসিড বেশি; নির্দেশক বর্ণহীন।' : v < 25 ? 'শেষ বিন্দুর কাছে; এক ফোঁটায় রং বদলাচ্ছে।' : v === 25 ? 'সমতা বিন্দু।' : 'প্রান্ত বিন্দু পার হয়েছে; ক্ষারক বেশি, রং গোলাপি।';
  const out = $('#titr-out');
  out.innerHTML = TX`<p>\(\mathrm{pH} \approx\) <span class="big">\(${fx(ph, 2)}\)</span></p><p>${state}</p>`;
  typeset(out);
};
part('#titr', function titr() {
  titrRead();
  onInput('#titr-v', () => { titrRead(); stamp('titr', $('#titr')); });
});

const beerRead = () => {
  const c = +$('#beer-c').value; // × 10⁻⁴ M
  const conc = c * 1e-4, A = 2400 * 1 * conc, T = Math.pow(10, -A) * 100;
  $('#beer-cv').textContent = bn(c, 1);
  const alpha = clamp(0.1 + A * 0.55, 0.1, 0.9), beam = clamp(T / 100 * 16, 1, 16);
  const svg = $('#beer-svg');
  if (svg) svg.innerHTML = `
    <defs>${shadowDefs('beer')}${grad('beer-liq', '#4a7bab', '#2f5d8a')}${grad('beer-a', '#b07a1a', '#7a5210')}${grad('beer-t', '#6f9a66', '#4f7a4a')}</defs>
    <rect x="70" y="18" width="128" height="92" rx="6" fill="#fffdf7" stroke="${C.ink3}" stroke-width="2.5" filter="url(#beer-sh)"/>
    <rect x="73" y="${18 + 3}" width="122" height="86" rx="4" fill="#2f5d8a" opacity="${alpha.toFixed(2)}"/>
    <line x1="14" y1="64" x2="68" y2="64" stroke="${C.brass}" stroke-width="${beam.toFixed(1)}" stroke-linecap="round"/>
    <line x1="202" y1="64" x2="346" y2="64" stroke="${C.brass}" stroke-width="${beam.toFixed(1)}" stroke-linecap="round" opacity=".9"/>
    <text x="14" y="52" font-size="13" fill="${C.ink2}">আপতিত আলো</text>
    <text x="346" y="52" text-anchor="end" font-size="13" fill="${C.ink2}">বের হওয়া আলো</text>
    <rect x="30" y="126" width="300" height="20" rx="10" fill="${C.rule}"/>
    <rect x="30" y="126" width="${(300 * clamp(A / 1.2, 0, 1)).toFixed(1)}" height="20" rx="10" fill="url(#beer-a)"/>
    <text x="30" y="122" font-size="13" fill="${C.ink}">শোষণ A = ${bn(A, 3)} (০ থেকে ১.২)</text>
    <rect x="30" y="160" width="300" height="20" rx="10" fill="${C.rule}"/>
    <rect x="30" y="160" width="${(300 * T / 100).toFixed(1)}" height="20" rx="10" fill="url(#beer-t)"/>
    <text x="30" y="156" font-size="13" fill="${C.ink}">ট্রান্সমিট্যান্স T = ${bn(T, 1)}%</text>`;
  const out = $('#beer-out');
  out.innerHTML = TX`<p>\(A = \varepsilon\, l\, c = 2.4 \times 10^{3} \times 1.0 \times ${fx(conc, 5)} = \) <span class="big">\(${fx(A, 3)}\)</span></p><p>\(T = 10^{-A} \times 100\% = ${fx(T, 1)}\%\)</p>`;
  typeset(out);
};
part('#beer', function beer() {
  beerRead();
  onInput('#beer-c', () => { beerRead(); stamp('beer', $('#beer')); });
});

/* ---------- ৩.5 ---------- */
const CHROM = [{ n: 'A', rt: 2.1, h: 0.7 }, { n: 'B', rt: 4.8, h: 1 }, { n: 'C', rt: 7.3, h: 0.55 }];
const chromRead = () => {
  const rt = +$('#chrom-rt').value;
  $('#chrom-rtv').textContent = bn(rt, 1);
  const X = (t) => 40 + (t / 10) * 300, Y = (h) => 160 - h * 120;
  const g = (t, rt0, h, s = 0.16) => h * Math.exp(-((t - rt0) ** 2) / (2 * s * s));
  const pts = [];
  for (let t = 0; t <= 10.001; t += 0.05) {
    const y = CHROM.reduce((acc, p) => acc + g(t, p.rt, p.h), 0);
    pts.push([X(t), Y(y)]);
  }
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  const area = `${d} L${X(10).toFixed(1)} 160 L${X(0).toFixed(1)} 160 Z`;
  const labels = CHROM.map((p) => `<text x="${X(p.rt)}" y="${Y(p.h) - 10}" text-anchor="middle" font-size="14" font-weight="700" fill="${C.ink}">${p.n} (${bn(p.rt, 1)})</text>`).join('');
  const grid = [0, 2, 4, 6, 8, 10].map((t) => `<line x1="${X(t)}" y1="20" x2="${X(t)}" y2="160" stroke="${C.rule}" stroke-width="1"/><text x="${X(t)}" y="178" text-anchor="middle" font-size="12" fill="${C.ink3}">${bn(t, 0)}</text>`).join('');
  $('#chrom-svg').innerHTML = `
    <defs>${grad('chrom-area', '#8fb0cf', '#dde8f3')}${shadowDefs('chrom')}</defs>
    ${grid}
    <line x1="40" y1="160" x2="340" y2="160" stroke="${C.ink3}" stroke-width="1.6"/>
    <line x1="40" y1="20" x2="40" y2="160" stroke="${C.ink3}" stroke-width="1.6"/>
    <text x="340" y="194" text-anchor="end" font-size="12" fill="${C.ink2}">সময় (min)</text>
    <text x="10" y="92" transform="rotate(-90 10 92)" text-anchor="middle" font-size="12" fill="${C.ink2}">সংকেত (আপেক্ষিক)</text>
    <path d="${area}" fill="url(#chrom-area)"/>
    <path d="${d}" fill="none" stroke="${C.slate}" stroke-width="2.6" stroke-linejoin="round" filter="url(#chrom-sh)"/>
    <line x1="${X(rt)}" y1="20" x2="${X(rt)}" y2="160" stroke="${C.burg}" stroke-dasharray="5 4" stroke-width="2"/>
    ${labels}`;
  const near = CHROM.map((p) => ({ ...p, d: Math.abs(p.rt - rt) })).sort((a, b) => a.d - b.d)[0];
  const out = $('#chrom-out');
  out.innerHTML = near.d <= 0.3
    ? TX`<p>ধারণ সময় \(t_{\mathrm{R}} = ${fx(rt, 1)}\ \text{min}\), প্রমাণ যৌগ <b>${near.n}</b>-এর (\(${fx(near.rt, 1)}\ \text{min}\)) কাছাকাছি। একই শর্তে প্রমাণের সাথে মেলালে শনাক্ত করা যাবে।</p>`
    : TX`<p>\(t_{\mathrm{R}} = ${fx(rt, 1)}\ \text{min}\)-এ কোনো প্রমাণ পিক মেলে না (নিকটতম ${near.n}, \(${fx(near.rt, 1)}\ \text{min}\))।</p>`;
  typeset(out);
};
part('#chrom', function chrom() {
  chromRead();
  onInput('#chrom-rt', () => { chromRead(); stamp('chrom', $('#chrom')); });
});

// NaCl lattice in 3D: Na+ and Cl- on alternating sites; the slider pulls the ions apart as in a solution
part('#lattice3d', function lattice() {
  const host = $('#lattice3d'), sep = $('#lat-sep'), out = $('#lat-out');
  let f = +sep.value, setSep = null;
  const readOut = () => {
    const pct = Math.round(f * 100);
    out.innerHTML = TX`<p>বিচ্ছিন্নতা \(${pct}\%\)। ঘনকে \(32\) টি \(\mathrm{Na^+}\) ও \(32\) টি \(\mathrm{Cl^-}\)।</p><p>\(\mathrm{NaCl(s)} \longrightarrow \mathrm{Na^+(aq)} + \mathrm{Cl^-(aq)}\): প্রতি \(1\ \text{mol}\) \(\mathrm{NaCl}\)-এ \(1\ \text{mol}\) \(\mathrm{Na^+}\) ও \(1\ \text{mol}\) \(\mathrm{Cl^-}\)।</p>`;
    typeset(out);
  };
  readOut();
  sep.addEventListener('input', () => { f = +sep.value; setSep?.(f); readOut(); stamp('lattice', $('#lattice3d')); });
  scene3D(host, {
    cam: [0, 0, 13.5],
    build: (ctx) => {
      const { THREE, group } = ctx;
      const N = 4, step = 1.0;
      const gNa = new THREE.SphereGeometry(0.27, 28, 20), gCl = new THREE.SphereGeometry(0.39, 28, 20);
      const mNa = new THREE.MeshStandardMaterial({ color: 0x2f5d8a, roughness: 0.3 });
      const mCl = new THREE.MeshStandardMaterial({ color: 0x4f7a4a, roughness: 0.35 });
      const items = [];
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
        const p = new THREE.Vector3((i - (N - 1) / 2) * step, (j - (N - 1) / 2) * step, (k - (N - 1) / 2) * step);
        const na = (i + j + k) % 2 === 0;
        const m = new THREE.Mesh(na ? gNa : gCl, na ? mNa : mCl);
        m.position.copy(p); group.add(m); items.push({ m, p });
      }
      setSep = (x) => { for (const it of items) it.m.position.copy(it.p).multiplyScalar(1 + 1.2 * x); ctx.render(); };
      setSep(f);
    },
  });
});

/* ---------- video part: molar mass chart (lazy Chart.js) ---------- */
part('#mm-chart', function mmChart() {
  const canvas = $('#mm-chart'), fb = $('#chart-fallback');
  const labels = ['হাইড্রোজেন', 'হিলিয়াম', 'নাইট্রোজেন', 'অক্সিজেন', 'কার্বন ডাইঅক্সাইড'];
  const tex = ['\\mathrm{H_2}', '\\mathrm{He}', '\\mathrm{N_2}', '\\mathrm{O_2}', '\\mathrm{CO_2}'];
  const vals = [2.016, 4.003, 28.014, 32.00, 44.01];
  fb.innerHTML = vals.map((v, i) => `\\(${tex[i]}\\): \\(${fx(v, 3)}\\ \\text{g}\\)`).join(' · ');
  typeset(fb);
  whenVisible(canvas, async () => {
    try {
      await loadScript(CDN.chart);
    } catch { return; } // offline: the text list stays
    const sans = { family: 'Noto Serif Bengali' };
    new window.Chart(canvas, {
      type: 'bar',
      data: { labels, datasets: [{ label: 'মোলার ভর (গ্রাম/মোল)', data: vals, backgroundColor: [C.slate, C.brass, C.sage, C.burg, C.ink3], borderRadius: 6 }] },
      options: {
        responsive: true, maintainAspectRatio: false, animation: RM ? false : { duration: 600 },
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${bn(c.parsed.y, 3)} গ্রাম/মোল` } } },
        scales: {
          x: { ticks: { font: sans } },
          y: { beginAtZero: true, title: { display: true, text: 'মোলার ভর (গ্রাম/মোল)', font: sans }, ticks: { callback: (v) => B(v), font: sans } },
        },
      },
    });
    stamp('chart', $('#chart-card'));
  });
});

/* ---------- srijonshil: a point once all four answers are opened ---------- */
part('#cq', function cq() {
  const ds = $$('details.cq'), opened = new Set();
  ds.forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) opened.add(d.dataset.cq);
    if (opened.size === ds.length) stamp('cq', $('#cq'));
    if (d.open) typeset(d);
  }));
});

/* ---------- mcq: one attempt across five groups ---------- */
const L = (a) => `<span class="mcq-list">${a.join('<br>')}</span>নিচের কোনটি সঠিক?`;
const MULTI = ['i ও iii', 'i ও ii', 'ii ও iii', 'i, ii ও iii'];
const QUIZ = {
  s31: [
    { q: TX`সুষম সমীকরণ \(2\,\mathrm{H_2} + \mathrm{O_2} \longrightarrow 2\,\mathrm{H_2O}\)-এ \(4\ \text{g}\) \(\mathrm{H_2}\) ও \(16\ \text{g}\) \(\mathrm{O_2}\) মেশালে সীমাবদ্ধ বিকারক কোনটি?`, options: [TX`\(\mathrm{H_2}\)`, TX`\(\mathrm{O_2}\)`, 'দুটিই সমান', 'কোনোটিই নয়'], answer: 1, explain: TX`\(4\ \text{g}\,\mathrm{H_2} = 2\ \text{mol}\), \(16\ \text{g}\,\mathrm{O_2} = 0.5\ \text{mol}\)। \(2:1\) অনুপাতে \(0.5\ \text{mol}\,\mathrm{O_2}\)-এর জন্য \(1\ \text{mol}\,\mathrm{H_2}\) লাগে; তাই \(\mathrm{O_2}\) আগে শেষ হয়।` },
    { q: TX`\(\mathrm{CaCO_3}\) (মোলার ভর \(100\ \text{g mol}^{-1}\)) \(10\ \text{g}\)-এর মোল সংখ্যা কত?`, options: [TX`\(0.10\ \text{mol}\)`, TX`\(1.0\ \text{mol}\)`, TX`\(0.01\ \text{mol}\)`, TX`\(10\ \text{mol}\)`], answer: 0, explain: TX`\(n = \dfrac{10}{100} = 0.10\ \text{mol}\)।` },
    { q: 'একই তাপমাত্রা ও চাপে \(2\ \text{L}\) \(\mathrm{H_2}\) ও \(1\ \text{L}\) \(\mathrm{O_2}\) বিক্রিয়ায় জলীয় বাষ্পের আয়তন কত?', options: [TX`\(1\ \text{L}\)`, TX`\(2\ \text{L}\)`, TX`\(3\ \text{L}\)`, TX`\(4\ \text{L}\)`], answer: 1, explain: TX`গে-লুসাকের সূত্রে আয়তনের অনুপাত \(2 : 1 : 2\), তাই উৎপন্ন বাষ্প \(2\ \text{L}\)।` },
    { q: 'STP-তে (\\(0\\ ^\\circ\\text{C}\\), \\(1\\ \\text{atm}\\)) \\(1\\ \\text{mol}\\) গ্যাসের আয়তন কত?', options: [TX`\(22.414\ \text{L}\)`, TX`\(11.2\ \text{L}\)`, TX`\(24.46\ \text{L}\)`, TX`\(1\ \text{L}\)`], answer: 0, explain: TX`প্রমিত মোলার আয়তন \(22.414\ \text{L mol}^{-1}\) (\(0\ ^\circ\text{C}\), \(1\ \text{atm}\))। \(24.46\ \text{L}\) হলো \(25\ ^\circ\text{C}\) ও \(1\ \text{atm}\)-এর মান।` },
    { q: TX`স্টয়কিওমিতি সম্পর্কে—${L(['i. সহগ মোল-অনুপাত দেখায়', 'ii. ভরের অনুপাত সরাসরি সহগ থেকে পাওয়া যায়', 'iii. একই তাপমাত্রা ও চাপে গ্যাসের আয়তন-অনুপাত সহগের অনুপাতে থাকে'])}`, options: MULTI, answer: 0, explain: 'i ও iii সঠিক। ii ভুল: ভরের অনুপাত পেতে প্রথমে মোলে নিতে হয়, কারণ মোলার ভর বিক্রিয়কভেদে আলাদা।' },
    { q: TX`\(2\ \text{mol}\) \(\mathrm{H_2O}\)-তে অণুর সংখ্যা কত?`, options: [TX`\(6.02 \times 10^{23}\)`, TX`\(1.20 \times 10^{24}\)`, TX`\(3.01 \times 10^{23}\)`, TX`\(1.80 \times 10^{24}\)`], answer: 1, explain: TX`\(N = 2 \times 6.022 \times 10^{23} = 1.20 \times 10^{24}\)।` },
  ],
  s32: [
    { q: TX`\(5.85\ \text{g}\) \(\mathrm{NaCl}\) (মোলার ভর \(58.44\)) \(500\ \text{mL}\) দ্রবণে মেশালে মোলারিটি কত?`, options: [TX`\(0.10\ \text{M}\)`, TX`\(0.20\ \text{M}\)`, TX`\(0.50\ \text{M}\)`, TX`\(2.00\ \text{M}\)`], answer: 1, explain: TX`\(n = 5.85 \div 58.44 = 0.100\ \text{mol}\); \(M = 0.100 \div 0.500\ \text{L} = 0.200\ \text{M}\)।` },
    { q: TX`\(1\ \text{M}\) দ্রবণের \(250\ \text{mL}\)-এ দ্রবের মোল সংখ্যা কত?`, options: [TX`\(0.250\ \text{mol}\)`, TX`\(1.00\ \text{mol}\)`, TX`\(0.025\ \text{mol}\)`, TX`\(250\ \text{mol}\)`], answer: 0, explain: TX`\(n = M \times V(\text{L}) = 1 \times 0.250 = 0.250\ \text{mol}\)।` },
    { q: TX`\(0.5\ \text{M}\) স্টক দ্রবণ থেকে \(500\ \text{mL}\) \(0.1\ \text{M}\) দ্রবণ বানাতে কত mL স্টক নিতে হবে?`, options: [TX`\(20\ \text{mL}\)`, TX`\(50\ \text{mL}\)`, TX`\(100\ \text{mL}\)`, TX`\(500\ \text{mL}\)`], answer: 2, explain: TX`\(M_1V_1 = M_2V_2\): \(V_1 = 0.1 \times 500 \div 0.5 = 100\ \text{mL}\)।` },
    { q: TX`\(1\ \text{L}\) পানিতে \(2\ \text{mg}\) আর্সেনিক থাকলে ঘনমাত্রা কত ppm?`, options: [TX`\(2\ \text{ppm}\)`, TX`\(0.2\ \text{ppm}\)`, TX`\(2000\ \text{ppm}\)`, TX`\(0.002\ \text{ppm}\)`], answer: 0, explain: TX`পানির দ্রবণে \(1\ \text{ppm} = 1\ \text{mg L}^{-1}\); তাই \(2\ \text{mg L}^{-1} = 2\ \text{ppm}\)।` },
    { q: TX`\(5\ \text{g}\) চিনি \(100\ \text{mL}\) দ্রবণে থাকলে শতকরা (w/v) ঘনমাত্রা কত?`, options: [TX`\(5\%\)`, TX`\(0.05\%\)`, TX`\(20\%\)`, TX`\(50\%\)`], answer: 0, explain: TX`\(\text{w/v} = \dfrac{5}{100} \times 100 = 5\%\)।` },
    { q: TX`মোলারিটি ও মোলালিটি সম্পর্কে—${L(['i. মোলারিটি তাপমাত্রার সাথে বদলায় (আয়তন বদলায়)', 'ii. মোলালিটি দ্রাবকের ভরের ওপর নির্ভর করে', 'iii. মোলালিটি তাপমাত্রার সাথে সাধারণত বদলায় না'])}`, options: MULTI, answer: 3, explain: 'তিনটিই সঠিক। মোলালিটি দ্রাবকের ভরের (kg) হিসাব, তাই তাপমাত্রায় ভর বদলায় না।' },
  ],
  s33: [
    { q: TX`\(\mathrm{KMnO_4}\)-এ Mn-এর জারণ সংখ্যা কত?`, options: ['+২', '+৪', '+৬', '+৭'], answer: 3, explain: TX`K = \(+1\), O = \(-2 \times 4 = -8\); তাই Mn = \(+7\)।` },
    { q: TX`\(\mathrm{H_2SO_4}\)-এ S-এর জারণ সংখ্যা কত?`, options: ['+২', '+৪', '+৬', '−২'], answer: 2, explain: TX`H = \(+2\), O = \(-8\), তাই S = \(+6\)।` },
    { q: TX`\(\mathrm{Fe^{2+}} \to \mathrm{Fe^{3+}}\) পরিবর্তনে Fe-এর ক্ষেত্রে ঘটে—`, options: ['ইলেকট্রন গ্রহণ', 'ইলেকট্রন ত্যাগ', 'প্রোটন ত্যাগ', 'জারণ সংখ্যা কমে'], answer: 1, explain: TX`জারণ সংখ্যা \(+2\) থেকে \(+3\) হলো, যা জারণ; তাই একটি ইলেকট্রন ত্যাগ।` },
    { q: TX`\(25\ \text{mL}\) \(0.1\ \text{M}\) HCl প্রশমনে \(0.1\ \text{M}\) NaOH কত mL লাগবে?`, options: ['১২.৫ mL', '২৫ mL', '৫০ mL', '১০০ mL'], answer: 1, explain: TX`\(M_aV_a = M_bV_b\) (একটি করে \(\mathrm{H^+}\)/\(\mathrm{OH^-}\)): \(0.1 \times 25 = 0.1 \times V_b\), তাই \(V_b = 25\ \text{mL}\)।` },
    { q: TX`জারণ-বিজারণ বিক্রিয়ায়—${L(['i. জারক নিজে জারিত হয়', 'ii. বিজারকের জারণ সংখ্যা বাড়ে', 'iii. ইলেকট্রন ত্যাগের সংখ্যা ও গ্রহণের সংখ্যা সমান'])}`, options: MULTI, answer: 2, explain: 'ii ও iii সঠিক। i ভুল: জারক নিজে বিজারিত হয়; বিজারক জারিত হয়।' },
    { q: TX`অম্লীয় মাধ্যমে \(\mathrm{MnO_4^-} \to \mathrm{Mn^{2+}}\) অর্ধবিক্রিয়ায় কয়টি ইলেকট্রন যুক্ত হয়?`, options: ['১', '৩', '৫', '৭'], answer: 2, explain: TX`Mn \(+7\) থেকে \(+2\), অর্থাৎ পাঁচটি ইলেকট্রন গ্রহণ।` },
  ],
  s34: [
    { q: 'দুর্বল অ্যাসিড ও সবল ক্ষারকের টাইট্রেশনে উপযুক্ত নির্দেশক কোনটি?', options: ['মিথাইল অরেঞ্জ (pH ৩.১–৪.৪)', 'ফেনলফথ্যালিন (pH ৮.২–১০.০)', 'উভয়ই সমান উপযুক্ত', 'কোনোটিই নয়'], answer: 1, explain: 'সমতা বিন্দুতে pH ৭-এর বেশি; তাই pH ৮–১০-এ রং বদলানো নির্দেশক উপযুক্ত।' },
    { q: TX`\(\varepsilon = 1.0 \times 10^{4}\ \text{L mol}^{-1}\text{cm}^{-1}\), \(l = 1\ \text{cm}\), \(c = 1 \times 10^{-4}\ \text{M}\) হলে শোষণ \(A\) কত?`, options: [TX`\(0.1\)`, TX`\(1.0\)`, TX`\(10\)`, TX`\(0.01\)`], answer: 1, explain: TX`\(A = \varepsilon l c = 10^{4} \times 1 \times 10^{-4} = 1.0\)।` },
    { q: 'আয়োডোমিতিতে ব্যবহৃত নির্দেশক—', options: ['ফেনলফথ্যালিন', 'স্টার্চ দ্রবণ', 'মিথাইল অরেঞ্জ', 'ইওসিন'], answer: 1, explain: TX`\(\mathrm{I_2}\) স্টার্চের সাথে নীল-কালো রং দেয়; শেষ বিন্দুতে রং মিলিয়ে যায়।` },
    { q: TX`\(20\ \text{mL}\) \(0.1\ \text{M}\) NaOH প্রশমনে \(25\ \text{mL}\) HCl লাগলে HCl-এর ঘনমাত্রা কত?`, options: [TX`\(0.08\ \text{M}\)`, TX`\(0.125\ \text{M}\)`, TX`\(0.10\ \text{M}\)`, TX`\(0.05\ \text{M}\)`], answer: 0, explain: TX`\(M_a \times 25 = 0.1 \times 20\), তাই \(M_a = 0.08\ \text{M}\)।` },
    { q: TX`বিয়ার্ট-ল্যাম্বার্ট সূত্র সম্পর্কে—${L(['i. কম ঘনমাত্রায় A ও c সমানুপাতিক', 'ii. তরঙ্গদৈর্ঘ্য বদলালে ε বদলায়', 'iii. \\(A = \\log_{10}(I_0/I)\\)'])}`, options: MULTI, answer: 3, explain: 'তিনটিই সঠিক। বড় ঘনমাত্রায় সমানুপাত ভেঙে যেতে পারে।' },
    { q: 'টাইট্রেশনে সমতা বিন্দুর কাছে ড্রপ ড্রপ যোগ করা হয় কারণ—', options: ['বিক্রিয়াটি খুব তাপ ছাড়ে', 'অল্প পরিবর্তনে pH দ্রুত বদলায় ও নির্দেশক সেখানে রং বদলায়', 'বুরেট থেকে দ্রবণ দ্রুত বের হয় না', 'দ্রবণ জমে যায়'], answer: 1, explain: 'সমতার কাছে এক ফোঁটায় pH অনেক বদলায়; তাই ফোঁটা ফোঁটা যোগ করে শেষ বিন্দু ধরা হয়।' },
  ],
  s35: [
    { q: 'পারমাণবিক শোষণ (AAS) কোন নীতিতে কাজ করে?', options: ['ধাতব মৌলের মুক্ত পরমাণুর নির্দিষ্ট তরঙ্গদৈর্ঘ্যের শোষণ', 'অণুর কম্পন', 'নিউক্লিয়াসের বিকিরণ', 'তাপ পরিবাহিতা'], answer: 0, explain: 'শিখায় বাষ্পীভূত মুক্ত পরমাণু নিজস্ব তরঙ্গদৈর্ঘ্যের আলো শোষণ করে।' },
    { q: 'HPLC ও GC-তে মোবাইল ফেজ কী?', options: ['HPLC: তরল, GC: গ্যাস', 'HPLC: গ্যাস, GC: তরল', 'উভয়ই কঠিন', 'উভয়ই গ্যাস'], answer: 0, explain: 'HPLC-তে তরল মোবাইল ফেজ, GC-তে বাহক গ্যাস মোবাইল ফেজ।' },
    { q: 'গ্যাস ক্রোমাটোগ্রাফি কোন নমুনার জন্য উপযুক্ত?', options: ['অস্থির ও জলে দ্রবণীয় আয়ন', 'উদ্বায়ী যৌগ', 'শুধু ধাতু', 'কেবল রঙিন দ্রবণ'], answer: 1, explain: 'GC-তে নমুনা বাষ্পীভূত হয়ে বাহক গ্যাসের সাথে কলামে যায়; তাই উদ্বায়ী যৌগ।' },
    { q: TX`দ্রবণের ঘনমাত্রা দ্বিগুণ করলে (একই \(\varepsilon\) ও \(l\)-এ) শোষণ—`, options: ['অর্ধেক হয়', 'দ্বিগুণ হয়', 'অপরিবর্তিত থাকে', 'বর্গ হয়'], answer: 1, explain: TX`\(A = \varepsilon l c\); \(c\) দ্বিগুণ হলে \(A\) দ্বিগুণ (সরল সীমার ভেতরে)।` },
    { q: TX`\(0.48\) শোষণে \(\varepsilon = 2.4 \times 10^{3}\ \text{L mol}^{-1}\text{cm}^{-1}\) ও \(l = 1\ \text{cm}\) হলে ঘনমাত্রা কত?`, options: [TX`\(2.0 \times 10^{-4}\ \text{M}\)`, TX`\(1.2 \times 10^{-3}\ \text{M}\)`, TX`\(4.8 \times 10^{-4}\ \text{M}\)`, TX`\(2.0 \times 10^{-2}\ \text{M}\)`], answer: 0, explain: TX`\(c = A \div (\varepsilon l) = 0.48 \div 2400 = 2.0 \times 10^{-4}\ \text{M}\)।` },
    { q: 'কোন যন্ত্রে সাধারণত ফাঁপা ক্যাথোড ল্যাম্প ব্যবহৃত হয়?', options: ['AAS', 'GC', 'HPLC', 'UV-ক্যামেরা'], answer: 0, explain: 'ফাঁপা ক্যাথোড ল্যাম্প নির্দিষ্ট ধাতুর রেখা-বিকিরণ দেয়; এটি AAS-এর উৎস।' },
  ],
};
const QORDER = ['s31', 's32', 's33', 's34', 's35'];
const QTOTAL = QORDER.reduce((n, k) => n + QUIZ[k].length, 0);
const runQuiz = (key, pill, onDone) => {
  const box = $(`#mcq-${key.slice(1)}`);
  const offset = QORDER.slice(0, QORDER.indexOf(key)).reduce((n, k) => n + QUIZ[k].length, 0);
  mcqQuiz(box, QUIZ[key], {
    offset, total: QTOTAL,
    onScore: (s, a, n) => {
      pill.textContent = `স্কোর: ${B(s)} / ${B(n)}`;
      if (a === n) { pill.textContent += s === n ? ' — সব ঠিক' : ' — ব্যাখ্যাগুলো আবার পড়ে নাও'; onDone(); }
    },
  });
  // quiz text and explanations contain LaTeX: typeset now and after every answer
  typeset(box);
  box.addEventListener('click', () => setTimeout(() => typeset(box), 0));
};
part('#mcq-31', function quiz31() { runQuiz('s31', $('#pill-31'), () => stamp('quiz-31')); });
part('#mcq-32', function quiz32() { runQuiz('s32', $('#pill-32'), () => stamp('quiz-32')); });
part('#mcq-33', function quiz33() { runQuiz('s33', $('#pill-33'), () => stamp('quiz-33')); });
part('#mcq-34', function quiz34() { runQuiz('s34', $('#pill-34'), () => stamp('quiz-34')); });
part('#mcq-35', function quiz35() { runQuiz('s35', $('#pill-35'), () => stamp('quiz-35')); });

// badges and points count only after the first real user action on the page
armed = true;
paintBadge();
