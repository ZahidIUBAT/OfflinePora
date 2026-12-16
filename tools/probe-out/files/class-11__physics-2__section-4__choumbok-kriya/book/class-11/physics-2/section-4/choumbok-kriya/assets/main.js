// Class 11–12 Physics 2nd paper · Ch 4 তড়িৎ প্রবাহের চৌম্বক ক্রিয়া ও চুম্বকত্ব — "ডায়নামো-ওয়ার্কশপ ও কম্পাসের ঘর"
import { toBn, reducedMotion, progressBar, reveal, store, mcqQuiz, icon, whenVisible } from '../../../../../../shared/js/lesson-kit.js';
// New kit functions via the namespace: an old cached lesson-kit.js then only means no progress saving, not a dead page.
import * as kit from '../../../../../../shared/js/lesson-kit.js';
import { typeset } from '../../../../../../shared/js/math.js';
import { mount3D, sceneWire, sceneLoop, sceneHall, sceneEarth, sceneDomain, sceneSolenoid } from './scene3d.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = reducedMotion();
const CDN = { chart: 'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js' };
const loaded = {};
const loadScript = (src) => (loaded[src] ||= new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = res; s.onerror = rej; document.head.append(s); }));
const B = (v) => toBn(v);
const C = { copper: '#b4541f', red: '#c8322b', blue: '#2b64b5', brass: '#c79a2b', ink: '#13232b', ink2: '#44545c', ink3: '#75848b' };
// physical constants (CODATA 2018)
const MU0 = 1.25663706212e-6, E = 1.602176634e-19, ME = 9.1093837015e-31, MP = 1.67262192369e-27, HBAR = 1.054571817e-34;
const MU_B = E * HBAR / (2 * ME); // 9.2740e-24 J/T (CODATA 2018: 9.2740100783e-24)
// LaTeX helpers: formulas keep Latin digits (as textbooks print them); Bangla digits only in the text around them.
const tex = String.raw;
const fxs = (x, d = 2) => String(+(+x).toFixed(d));                  // plain number, Latin digits
const sciT = (x, d = 2) => {                                         // LaTeX a × 10^b
  if (!x) return '0';
  let e = Math.floor(Math.log10(Math.abs(x)));
  let m = +(x / 10 ** e).toFixed(d);
  if (Math.abs(m) >= 10) { m = +(m / 10).toFixed(d); e += 1; }
  return `${m}\\times10^{${e}}`;
};
const tBn = (T) => (Math.abs(T) >= 1e-3 ? `${B(fxs(T * 1e3, 2))} mT` : `${B(fxs(T * 1e6, 1))} μT`); // Bangla text
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const setTex = (sel, html) => { const el = typeof sel === 'string' ? $(sel) : sel; if (!el) return; el.innerHTML = html; typeset(el); };

// Lessons are split into separate pages: each block runs only when its part is on this page.
const part = (sel, fn) => { if ($(sel)) fn(); };

progressBar(C.copper);
reveal();

// run fn(t) every frame only while el is on screen (once only under reduced motion)
const animateWhileVisible = (el, fn) => {
  if (!el) return;
  if (RM) { fn(0); return; }
  let on = false, last = 0, t = 0;
  const tick = (now) => { if (!on) return; const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; t += dt; fn(t); requestAnimationFrame(tick); };
  new IntersectionObserver((es) => { const vis = es.some((e) => e.isIntersecting); if (vis && !on) { on = true; last = performance.now(); requestAnimationFrame(tick); } else if (!vis) on = false; }).observe(el);
};
// one-line-per-tap derivation: shows the steps one by one
function stepper(list, btn, onDone) {
  if (!list || !btn) return;
  const lis = $$('li', list);
  let n = RM ? lis.length : 1;
  const show = () => {
    lis.forEach((li, i) => li.classList.toggle('is-hidden', i >= n));
    if (n >= lis.length) { btn.disabled = true; btn.textContent = 'সব ধাপ দেখানো হয়েছে'; onDone?.(); }
  };
  show();
  btn.addEventListener('click', () => { n = Math.min(lis.length, n + 1); show(); });
}
// 3D stage: mounted only when it scrolls near the screen; read() gives the current control values
const stage = (id, build, read) => { const host = $(`#${id}`); return host ? mount3D(host, build, read) : null; };

/* ---------- badge: a compass needle swings north as each task is finished ---------- */
let armed = false;
const ALL = ['wire41', 'coil41', 'step41', 'circ42', 'charge42', 'galv42', 'torque42', 'hall42', 'hallcalc42', 'orb43', 'earth43',
  'hyst44', 'domain44', 'em45', 'quiz-1', 'quiz-2', 'quiz-3', 'quiz-4', 'quiz-5', 'cq'];
const BADGE_KEY = 'c11-phy2-s4-kanta';
const done = new Set(store.get(BADGE_KEY, []));
const paintBadge = () => {
  const svg = $('#sb-svg');
  if (svg) {
    const n = ALL.length, lit = Math.min(done.size, n);
    const ang = -80 + 160 * lit / n; // needle angle: starts west, ends north
    const rad = (ang - 90) * Math.PI / 180;
    const x2 = 13 + 9 * Math.cos(rad), y2 = 13 + 9 * Math.sin(rad);
    svg.innerHTML = `<rect x="2" y="20" width="146" height="3" rx="1.5" fill="#2a4a57"/>` +
      `<rect x="2" y="20" width="${(146 * lit / n).toFixed(1)}" height="3" rx="1.5" fill="#c79a2b"/>` +
      `<circle cx="13" cy="13" r="10" fill="#2e353d" stroke="#c79a2b" stroke-width="1.5"/>` +
      `<line x1="13" y1="13" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#c8322b" stroke-width="2.5" stroke-linecap="round"/>`;
  }
  const b = $('#badges');
  if (b) b.textContent = `কাঁটা: ${B(Math.min(done.size, ALL.length))}/${B(ALL.length)}`;
};
paintBadge();
// lesson completion (lesson-kit): report awarded points
const stampBase = (key) => {
  if (!armed || done.has(key)) return;
  done.add(key); store.set(BADGE_KEY, [...done]);
  paintBadge();
  const b = $('#badges'); if (b) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
};
const stamp = (key) => { stampBase(key); if (armed) kit.point?.(key); };

/* ---------- ৪.১ straight wire, coil, solenoid ---------- */
part('#wire-svg', function wireLab() {
  const read = () => ({ I: +$('#w-i').value, d: +$('#w-d').value });
  const drawNeedles = () => {
    const { I, d: dCm } = read();
    $('#w-i-out').textContent = `${B(I)} A`;
    $('#w-d-out').textContent = `${B(dCm)} cm`;
    const Bt = MU0 * I / (2 * Math.PI * dCm / 100);
    setTex('#w-out', tex`\( B=\dfrac{\mu_0 I}{2\pi d} = ${sciT(Bt, 2)}\,\text{T} \) ≈ <b>${tBn(Bt)}</b> (প্রবাহ উপরের দিকে ধরা হলো)`);
    // needles sit on rings of radius growing with d; each points along the field (tangent to the wire)
    const rho = 26 + 9 * dCm;
    let s = '';
    [0, 60, 120, 180, 240, 300].forEach((deg) => {
      const a = deg * Math.PI / 180;
      const x = 180 + rho * Math.cos(a), y = 120 + rho * Math.sin(a);
      const tang = (a + Math.PI / 2) * 180 / Math.PI; // tangent direction
      s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tang.toFixed(1)})"><line x1="-13" y1="0" x2="13" y2="0" stroke="${C.ink3}" stroke-width="2"/><polygon points="13,-5 22,0 13,5" fill="${C.red}"/><circle r="4" fill="${C.ink}"/></g>`;
    });
    $('#wire-needles').innerHTML = s;
    s3?.refresh();
  };
  const s3 = stage('stage-wire', sceneWire, read);
  ['#w-i', '#w-d'].forEach((sel) => $(sel).addEventListener('input', () => { drawNeedles(); stamp('wire41'); }));
  drawNeedles();
});

part('#calc-coil', function coilCalc() {
  const coil = () => {
    const N = +$('#l-n').value, I = +$('#l-i').value, R = +$('#l-r').value / 100;
    const Bv = MU0 * N * I / (2 * R);
    setTex('#l-out', tex`\( B=\dfrac{\mu_0 N I}{2R} = ${sciT(Bv, 3)}\,\text{T} \) ≈ <b>${tBn(Bv)}</b>`);
  };
  const sol = () => {
    const N = +$('#s-n').value, L = +$('#s-len').value, I = +$('#s-i').value;
    const n = N / L, Bv = MU0 * n * I;
    setTex('#s-out', tex`\( n=\dfrac{N}{L} = ${fxs(n, 0)}\,\text{m}^{-1} \) (প্রতি মিটারে পাক), \( B=\mu_0 n I = ${sciT(Bv, 3)}\,\text{T} \) ≈ <b>${tBn(Bv)}</b>`);
  };
  ['#l-n', '#l-i', '#l-r'].forEach((s) => $(s).addEventListener('input', () => { coil(); stamp('coil41'); }));
  ['#s-n', '#s-len', '#s-i'].forEach((s) => $(s).addEventListener('input', () => { sol(); stamp('coil41'); }));
  coil(); sol();
});

part('#step-bs', function bsStepper() {
  stepper($('#step-bs'), $('#step-bs-btn'), () => stamp('step41'));
});

/* ---------- ৪.২ forces, circular path, galvanometer, torque, Hall ---------- */
part('#charge-lab', function chargeLab() {
  const orbit = $('#charge-orbit');
  const svg = $('#charge-svg');
  let angle = 0, sense = 1;
  const info = () => {
    const isE = $('#c-type').value === 'e';
    const m = isE ? ME : MP, q = E;
    const vIn = +$('#c-v').value, bIn = +$('#c-b').value;
    const v = vIn * 1e6, Bt = bIn * 1e-3;
    const r = m * v / (q * Bt), T = 2 * Math.PI * m / (q * Bt);
    sense = isE ? -1 : 1;
    setTex('#c-v-out', tex`\(${fxs(vIn, 1)}\times10^{6}\,\text{m/s}\)`);
    $('#c-b-out').textContent = `${B(fxs(bIn, 0))} mT`;
    setTex('#c-out', tex`\( r=\dfrac{mv}{qB} = ${sciT(r, 2)}\,\text{m} \) (≈ ${B(fxs(r * 100, 2))} cm), \( T=\dfrac{2\pi m}{qB} = ${sciT(T, 2)}\,\text{s} \)। ${isE ? 'ইলেকট্রন' : 'প্রোটন'} ${isE ? 'বিপরীত দিকে' : 'এই দিকে'} ঘোরে। স্কেল বাদে চিত্র শুধু আকৃতি দেখায়।`);
    const rPx = 25 + 85 * (1 - Math.exp(-(r * 100) / 5));
    orbit.innerHTML = `<circle id="cl-path" cx="180" cy="110" r="${rPx.toFixed(1)}" fill="none" stroke="${C.blue}" stroke-width="2" stroke-dasharray="5 5"/><circle id="cl-dot" r="7" fill="${isE ? C.blue : C.red}"/>`;
    return rPx;
  };
  let rPx = info();
  animateWhileVisible(svg, (t) => {
    const d = $('#cl-dot'); if (!d) return;
    const a = 1.2 * sense * t;
    d.setAttribute('cx', (180 + rPx * Math.cos(a)).toFixed(1));
    d.setAttribute('cy', (110 + rPx * Math.sin(a)).toFixed(1));
  });
  ['#c-type', '#c-v', '#c-b'].forEach((s) => $(s).addEventListener('input', () => { rPx = info(); stamp('charge42'); }));
  $('#c-type').addEventListener('change', () => { rPx = info(); });
});

part('#galv-svg', function galvLab() {
  const draw = () => {
    const mA = +$('#g-i').value;
    const IA = mA * 1e-3;
    // φ = (NAB/k)·I with N=100, A=10⁻³ m², B=0.1 T, k=6.37×10⁻⁵ N m rad⁻¹  ⇒ φ ≈ 157 I rad (I in A) ≈ 9° per mA
    const phiRad = 157 * IA, phiDeg = phiRad * 180 / Math.PI;
    $('#g-i-out').textContent = `${B(fxs(mA, 1))} mA`;
    setTex('#g-out', tex`\[ \varphi=\dfrac{NAB}{k}I \] যেখানে \(N=100,\ A=10^{-3}\,\text{m}^2,\ B=0.1\,\text{T}\), \(k=6.37\times10^{-5}\,\text{N m rad}^{-1}\)। তাই \( \varphi \approx ${fxs(phiRad, 3)}\,\text{rad} \approx ${fxs(phiDeg, 1)}^\circ \)।`);
    $('#galv-needle').setAttribute('transform', `rotate(${phiDeg.toFixed(1)} 150 150)`);
  };
  $('#g-i').addEventListener('input', () => { draw(); stamp('galv42'); });
  draw();
});

// 4.2 torque on a coil: lab slider + 3D coil
part('#torque-lab', function torqueLab() {
  const read = () => ({ th: +$('#t-th').value });
  const s3 = stage('stage-torque', sceneLoop, read);
  const draw = () => {
    const th = +$('#t-th').value, rad = th * Math.PI / 180;
    $('#t-th-out').textContent = `${B(th)}°`;
    const NIAB = 100 * 0.5 * 1e-3 * 0.1; // N=100, I=0.5 A, A=10⁻³ m², B=0.1 T
    const tau = NIAB * Math.sin(rad);
    setTex('#t-out', tex`\( \tau = NIAB\sin\theta = ${sciT(NIAB, 1)}\sin ${fxs(th, 0)}^\circ = ${sciT(tau, 2)}\,\text{N m} \)। ${Math.abs(Math.sin(rad)) < 0.02 ? 'টর্ক প্রায় শূন্য।' : 'এই কোণে টর্ক সর্বোচ্চ \\( \\tau_{\\max} = ' + sciT(NIAB, 1) + '\\,\\text{N m} \\) ।'}`);
    s3?.refresh();
  };
  $('#t-th').addEventListener('input', () => { draw(); stamp('torque42'); });
  draw();
});

part('#step-circ', function circStepper() {
  stepper($('#step-circ'), $('#step-circ-btn'), () => stamp('circ42'));
});
part('#step-hall', function hallStepper() {
  stepper($('#step-hall'), $('#step-hall-btn'), () => stamp('hall42'));
});

part('#calc-hall', function hallCalc() {
  const read = () => ({ I: +$('#h-i').value, B: +$('#h-b').value, t: +$('#h-t').value / 1000, n: +$('#h-m').value });
  const run = () => {
    const { I, B: Bt, t, n } = read();
    const V = Bt * I / (n * E * t);
    setTex('#h-out', tex`\( V_H=\dfrac{BI}{net} = \dfrac{${fxs(Bt, 2)}\times${fxs(I, 1)}}{${sciT(n, 1)}\times${sciT(E, 3)}\times${sciT(t, 2)}} = ${sciT(V, 3)}\,\text{V} \) ≈ <b>${B(fxs(V * 1e6, 2))} μV</b>`);
    s3?.refresh();
  };
  const s3 = stage('stage-hall', sceneHall, read);
  ['#h-i', '#h-b', '#h-t', '#h-m'].forEach((s) => $(s).addEventListener('input', () => { run(); stamp('hallcalc42'); }));
  run();
});

/* ---------- ৪.৩ orbit and Earth's dip ---------- */
part('#step-orb', function orbStepper() {
  stepper($('#step-orb'), $('#step-orb-btn'), () => stamp('orb43'));
});

part('#orbit-lab', function orbitLab() {
  let rPx = 40, speed = 1;
  const info = () => {
    const rN = +$('#o-r').value, vN = +$('#o-v').value;
    const r = rN * 1e-11, v = vN * 1e6;
    setTex('#o-r-out', tex`\(${fxs(rN, 2)}\times10^{-11}\,\text{m}\)`);
    setTex('#o-v-out', tex`\(${fxs(vN, 2)}\times10^{6}\,\text{m/s}\)`);
    const mu = E * v * r / 2;
    setTex('#o-out', tex`\( \mu=\dfrac{evr}{2} = ${sciT(mu, 3)}\,\text{J T}^{-1} = ${fxs(mu / MU_B, 2)}\,\mu_B \), যেখানে \( \mu_B = ${sciT(MU_B, 3)}\,\text{J T}^{-1} \)।`);
    rPx = Math.min(108, 28 + 42 * (r / 5.29e-11));
    speed = v / 2.19e6;
    const path = $('#orbit-path');
    if (path) path.setAttribute('r', rPx.toFixed(1));
  };
  ['#o-r', '#o-v'].forEach((s) => $(s).addEventListener('input', () => { info(); stamp('orb43'); }));
  info();
  animateWhileVisible($('#orbit-svg'), (t) => {
    const a = 1.6 * speed * t;
    const e = $('#orbit-e');
    if (e) { e.setAttribute('cx', (150 + rPx * Math.cos(a)).toFixed(1)); e.setAttribute('cy', (120 + rPx * Math.sin(a)).toFixed(1)); }
  });
});

part('#earth-lab', function earthLab() {
  const read = () => ({ lat: +$('#e-lat').value });
  const s3 = stage('stage-earth', sceneEarth, read);
  const run = () => {
    const lam = +$('#e-lat').value;
    const I = Math.atan(2 * Math.tan(lam * Math.PI / 180)) * 180 / Math.PI;
    $('#e-lat-out').textContent = `${B(lam)}°`;
    const a = I * Math.PI / 180;
    const n = $('#dip-needle');
    n.setAttribute('x2', (150 + 110 * Math.cos(a)).toFixed(1));
    n.setAttribute('y2', (170 - 110 * Math.sin(a)).toFixed(1));
    setTex('#e-out', tex`\( \tan I = 2\tan\lambda_m \) ⇒ নতি \( I \approx ${fxs(I, 1)}^\circ \); অনুভূমিক উপাংশের অনুপাত \( B_H/B = \cos I \approx ${fxs(Math.cos(a), 2)} \)।`);
    s3?.refresh();
  };
  $('#e-lat').addEventListener('input', () => { run(); stamp('earth43'); });
  run();
});

/* ---------- ৪.৪ domains and hysteresis ---------- */
part('#domain-lab', function domainLab() {
  const read = () => ({ H: +$('#dom-h').value });
  const s3 = stage('stage-domain', sceneDomain, read);
  const run = () => {
    const H = +$('#dom-h').value;
    $('#dom-h-out').textContent = `${B(fxs(H, 1))}`;
    const f = Math.tanh(H / 2.5);
    setTex('#dom-out', tex`\( \dfrac{M}{M_s} \approx \tanh\dfrac{H}{2.5} = ${fxs(f, 2)} \) (উদাহরণমূলক মডেল)। ${f > 0.95 ? 'প্রায় সব ডোমেন সারিবদ্ধ: সম্পৃক্ত অবস্থা।' : f > 0.5 ? 'বেশির ভাগ ডোমেন সারিবদ্ধ হচ্ছে।' : 'ডোমেনগুলো এখনো এলোমেলো।'}`);
    s3?.refresh();
  };
  $('#dom-h').addEventListener('input', () => { run(); stamp('domain44'); });
  run();
});

part('#hyst-lab', function hystLab() {
  const MATS = {
    soft: { name: 'নরম লোহা', Bs: 1.5, Br: 0.3, Hc: 50 },
    steel: { name: 'ইস্পাত', Bs: 1.1, Br: 0.9, Hc: 4000 },
  };
  const run = () => {
    const m = MATS[$('#hyst-mat').value];
    const k = Math.atanh(m.Br / m.Bs) / m.Hc;
    const Hmax = 8 * m.Hc;
    const up = [], dn = [];
    for (let i = 0; i <= 80; i++) {
      const H = Hmax - (2 * Hmax) * i / 80;
      up.push([H, m.Bs * Math.tanh(k * (H + m.Hc))]); // H falls from +Hmax to −Hmax on the upper branch
    }
    for (let i = 0; i <= 80; i++) {
      const H = -Hmax + (2 * Hmax) * i / 80;
      dn.push([H, m.Bs * Math.tanh(k * (H - m.Hc))]); // rises back on the lower branch
    }
    const pts = [...up, ...dn];
    const X = (H) => 160 + 120 * H / Hmax, Y = (Bt) => 130 - 95 * Bt / 1.5;
    const d = pts.map(([H, Bt], i) => `${i ? 'L' : 'M'}${X(H).toFixed(1)} ${Y(Bt).toFixed(1)}`).join(' ') + 'Z';
    $('#hyst-path').setAttribute('d', d);
    // loop area = energy lost per cycle per m³ (∮H dB), by the shoelace rule over the closed loop
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const [h1, b1] = pts[i], [h2, b2] = pts[(i + 1) % pts.length];
      area += h1 * b2 - h2 * b1;
    }
    area = Math.abs(area) / 2;
    $('#hyst-r1').setAttribute('cx', X(m.Hc).toFixed(1)); $('#hyst-r1').setAttribute('cy', Y(0).toFixed(1));
    $('#hyst-r2').setAttribute('cx', X(0).toFixed(1)); $('#hyst-r2').setAttribute('cy', Y(m.Br).toFixed(1));
    setTex('#hyst-out', `${m.name}: \\( B_r \\approx ${fxs(m.Br, 2)}\\,\\text{T} \\), \\( H_c \\approx ${fxs(m.Hc, 0)}\\,\\text{A m}^{-1} \\), লুপের ক্ষেত্রফল \\( \\oint H\\,dB \\approx ${fxs(area, 1)}\\,\\text{J m}^{-3} \\) (প্রতি চক্রে ক্ষয়, উদাহরণমাত্র)।`);
  };
  $('#hyst-mat').addEventListener('change', () => { run(); stamp('hyst44'); });
  run();
});

/* ---------- ৪.৫ electromagnet ---------- */
part('#em-lab', function emLab() {
  const read = () => ({ N: +$('#em-n').value, L: +$('#em-len').value / 100, I: +$('#em-i').value, mu: +$('#em-core').value });
  const s3 = stage('stage-em', sceneSolenoid, read);
  const run = () => {
    const { N, L, I, mu: mr } = read();
    const n = N / L, Bv = MU0 * mr * n * I;
    setTex('#em-out', tex`\( n=\dfrac{N}{L} = ${fxs(n, 0)}\,\text{m}^{-1} \), \( B=\mu_0\mu_r nI = ${sciT(Bv, 3)}\,\text{T} \) (\( \mu_r = ${fxs(mr, 0)} \)) ≈ <b>${tBn(Bv)}</b>`);
    s3?.refresh();
  };
  ['#em-n', '#em-len', '#em-i'].forEach((s) => $(s).addEventListener('input', () => { run(); stamp('em45'); }));
  $('#em-core').addEventListener('change', () => { run(); stamp('em45'); });
  run();
});

/* ---------- চার্ট (video page): Chart.js labels are plain Bangla text (no LaTeX in Chart.js) ---------- */
part('#chart-wire', function chartWire() {
  const canvas = $('#chart-wire');
  const draw = () => {
    if (canvas.dataset.drawn) return;
    canvas.dataset.drawn = '1';
    loadScript(CDN.chart).then(() => {
      const ds = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20];
      const labels = ds.map((d) => B(d));
      new window.Chart(canvas, {
        type: 'line',
        data: {
          labels,
          datasets: [
            { label: '৫ A প্রবাহ', data: ds.map((d) => +(100 / d).toFixed(2)), borderColor: C.blue, backgroundColor: C.blue, tension: .3 },
            { label: '১০ A প্রবাহ', data: ds.map((d) => +(200 / d).toFixed(2)), borderColor: C.copper, backgroundColor: C.copper, tension: .3 },
          ],
        },
        options: {
          responsive: true,
          plugins: { legend: { labels: { font: { size: 14 } } } },
          scales: {
            x: { title: { display: true, text: 'তার থেকে দূরত্ব (cm)', font: { size: 14 } }, ticks: { font: { size: 13 } } },
            y: { title: { display: true, text: 'চৌম্বক ক্ষেত্র (μT)', font: { size: 14 } }, ticks: { font: { size: 13 } } },
          },
        },
      });
    }).catch(() => { canvas.dataset.drawn = ''; });
  };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es, ob) => { if (es.some((e) => e.isIntersecting)) { ob.disconnect(); draw(); } }, { rootMargin: '200px' }).observe(canvas);
  } else draw();
});

/* ---------- শেষ অনুশীলনের সৃজনশীল প্রশ্ন ---------- */
part('#cq', function cqOpen() {
  const items = $$('details.cq-ans');
  const opened = new Set();
  items.forEach((d, i) => d.addEventListener('toggle', () => {
    if (!d.open) return;
    opened.add(i);
    typeset(d);
    if (opened.size >= items.length) stamp('cq');
  }));
  typeset($('#cq'));
});

/* ---------- MCQ (mcq page): one attempt across all groups; maths in LaTeX ---------- */
const MULTI = ['i ও ii', 'i ও iii', 'ii ও iii', 'i, ii ও iii'];
const QUIZ = {
  s41: [
    { q: 'অস্টেডের পরীক্ষায় তারের কাছে কম্পাসের কাঁটা সরার কারণ কী?', options: ['তারে তাপ উৎপন্ন হওয়া', 'তড়িৎ প্রবাহের চারপাশে চৌম্বক ক্ষেত্র তৈরি হওয়া', 'তারের রোধ বেড়ে যাওয়া', 'মাধ্যাকর্ষণ বল'], answer: 1, explain: 'তড়িৎ প্রবাহ নিজের চারপাশে চৌম্বক ক্ষেত্র তৈরি করে। কম্পাসের কাঁটা সেই ক্ষেত্রের দিকে ঘোরে।' },
    { q: tex`সোজা তারের চৌম্বক ক্ষেত্র \( B = \dfrac{\mu_0 I}{2\pi d} \)। তারের থেকে দূরত্ব দ্বিগুণ করলে \(B\)—`, options: ['চার গুণ হয়', 'দ্বিগুণ হয়', 'অর্ধেক হয়', 'অপরিবর্তিত থাকে'], answer: 2, explain: tex`\(B \propto 1/d\), তাই \(d\) দ্বিগুণ হলে \(B\) অর্ধেক হয়।` },
    { q: '৬ A প্রবাহের একটি সোজা তার থেকে ৩ cm দূরে চৌম্বক ক্ষেত্র কত?', options: ['২০ μT', '৪০ μT', '৮০ μT', '৪ mT'], answer: 1, explain: tex`\(B = \dfrac{2\times10^{-7}\times6}{0.03} = 4\times10^{-5}\,\text{T} = 40\,\mu\text{T}\)।` },
    { q: tex`একটি সলিনয়েডের প্রতি মিটারে \(1000\) পাক এবং প্রবাহ \(2\,\text{A}\)। ভেতরের চৌম্বক ক্ষেত্র কত? (\(\mu_0 = 4\pi\times10^{-7}\))`, options: ['২.৫১ mT', '১.২৬ mT', '১২.৬ mT', '২.৫১ T'], answer: 0, explain: tex`\(B = \mu_0 n I = 4\pi\times10^{-7}\times1000\times2 \approx 2.51\times10^{-3}\,\text{T}\)।` },
    { q: 'বিয়োঁ-স্যাভার সূত্রে একটি ক্ষুদ্র উপাদান থেকে সৃষ্ট \(dB\)-এর দিক হলো—', options: ['উপাদানের দৈর্ঘ্যের (dl) দিকে', 'দূরত্ব-ভেক্টর r-এর দিকে', 'dl ও r উভয়ের লম্ব দিকে', 'প্রবাহের সমান্তরালে'], answer: 2, explain: tex`\(d\mathbf{B}\)-এর দিক \(d\mathbf{l}\times\hat{\mathbf r}\), অর্থাৎ \(d\mathbf{l}\) ও \(\mathbf r\) উভয়ের লম্ব।` },
    { q: tex`অ্যাম্পিয়ারের বর্তনী সূত্র সম্পর্কে—<br>i. \(\oint \mathbf{B}\cdot d\mathbf{l} = \mu_0 I_{\text{tot}}\)<br>ii. সোজা তার ও সলিনয়েড দুটোর জন্যই প্রয়োগ করা যায়<br>iii. এখানে আধানের পরিমাণ সরাসরি দরকার হয়`, options: MULTI, answer: 0, explain: tex`i ও ii সঠিক। সূত্রে আধান নয়, মোট প্রবাহ \(I_{\text{tot}}\) ধরা হয়, তাই iii ভুল।` },
  ],
  s42: [
    { q: 'তড়িৎবাহী একটি তার চৌম্বক ক্ষেত্রের সমান্তরালে রাখলে তারে বল—', options: ['সর্বোচ্চ হয়', 'শূন্য হয়', 'অর্ধেক হয়', 'দ্বিগুণ হয়'], answer: 1, explain: tex`\(F = BIL\sin\theta\); \(\theta = 0\) হলে \(\sin\theta = 0\), তাই বল শূন্য।` },
    { q: 'শুধু চৌম্বক ক্ষেত্রে গতিশীল আধানের বল কাজ করে না, কারণ—', options: ['বল দ্রুতির সমান্তরাল', 'বল দ্রুতি ও ক্ষেত্রের উভয়ের লম্ব, তাই গতিশক্তি বদলায় না', 'বল শূন্য', 'আধান স্থির থাকে'], answer: 1, explain: 'চৌম্বক বল সব সময় দ্রুতির লম্ব, তাই কাজ শূন্য এবং দ্রুতির মান একই থাকে; শুধু দিক বদলায়।' },
    { q: tex`সাইক্লোট্রনে আবর্তনকাল \(T = \dfrac{2\pi m}{qB}\)। \(T\)-এর মান কোন রাশির ওপর নির্ভর করে না?`, options: ['দ্রুতির', 'ব্যাসার্ধের', 'দ্রুতি ও ব্যাসার্ধের', 'কোনোটির ওপর নয়'], answer: 3, explain: tex`\(T\)-এর সূত্রে \(v\) বা \(r\) নেই। তাই দ্রুতি বাড়লেও আবর্তনকাল একই থাকে।` },
    { q: tex`একটি ইলেকট্রন \(2\times10^{6}\,\text{m/s}\) দ্রুতিতে \(1\,\text{mT}\) লম্ব চৌম্বক ক্ষেত্রে ঢুকল। বৃত্তপথের ব্যাসার্ধ প্রায়—`, options: ['১.১৪ cm', '১১.৪ cm', '০.১১৪ cm', '১.১৪ m'], answer: 0, explain: tex`\(r = \dfrac{mv}{eB} = \dfrac{9.109\times10^{-31}\times2\times10^{6}}{1.602\times10^{-19}\times10^{-3}} \approx 1.14\times10^{-2}\,\text{m} = 1.14\,\text{cm}\)।` },
    { q: tex`হল ভোল্টেজ \(V_H = \dfrac{BI}{net}\)। ধাতুর বেধ \(t\) বাড়লে \(V_H\)—`, options: ['বাড়ে', 'কমে', 'অপরিবর্তিত থাকে', 'দ্বিগুণ হয়'], answer: 1, explain: tex`\(V_H \propto 1/t\), তাই বেধ বাড়লে হল ভোল্টেজ কমে।` },
    { q: tex`গ্যালভানোমিটারের স্কেল সমান ভাগে ভাগ হওয়ার কারণ সম্পর্কে—<br>i. কোণ \(\varphi \propto I\)<br>ii. চৌম্বক ক্ষেত্র রেডিয়াল<br>iii. স্প্রিংয়ের টর্ক প্রবাহের ওপর নির্ভর করে`, options: MULTI, answer: 0, explain: tex`i ও ii সঠিক। স্প্রিংয়ের টর্ক \(k\varphi\) কোণের ওপর নির্ভর করে, প্রবাহের ওপর নয়, তাই iii ভুল।` },
  ],
  s43: [
    { q: tex`কক্ষপথে ইলেকট্রনের চৌম্বক ভ্রামক \(\mu = evr/2\)। যদি দ্রুতি স্থির থাকে এবং ব্যাসার্ধ দ্বিগুণ হয়, \(\mu\)—`, options: ['অর্ধেক হবে', 'দ্বিগুণ হবে', 'চার গুণ হবে', 'অপরিবর্তিত থাকবে'], answer: 1, explain: tex`\(\mu \propto r\), তাই ব্যাসার্ধ দ্বিগুণ হলে \(\mu\) দ্বিগুণ।` },
    { q: tex`বোর ম্যাগনেটনের (\(\mu_B\)) মান প্রায়—`, options: [tex`\(9.27\times10^{-24}\,\text{J T}^{-1}\)`, tex`\(1.60\times10^{-19}\,\text{J T}^{-1}\)`, tex`\(9.11\times10^{-31}\,\text{J T}^{-1}\)`, tex`\(5.29\times10^{-11}\,\text{J T}^{-1}\)`], answer: 0, explain: tex`\(\mu_B = \dfrac{e\hbar}{2m_e} \approx 9.274\times10^{-24}\,\text{J T}^{-1}\)।` },
    { q: 'পৃথিবীর নিরক্ষরেখায় চৌম্বক নতি (dip) প্রায়—', options: ['৯০°', '৪৫°', '০°', '১৮০°'], answer: 2, explain: 'নিরক্ষরেখায় চৌম্বক ক্ষেত্র অনুভূমিক থাকে, তাই নতি শূন্য।' },
    { q: 'কম্পাসের উত্তর-খোঁজা (N) প্রান্ত ভৌগোলিক উত্তর মেরুর কাছে যে চৌম্বক মেরুর দিকে ঘোরে, তা হলো—', options: ['চৌম্বক উত্তর মেরু', 'চৌম্বক দক্ষিণ মেরু', 'ভৌগোলিক দক্ষিণ মেরু', 'নিরক্ষরেখা'], answer: 1, explain: 'বিপরীত মেরু আকর্ষণ করে; ভৌগোলিক উত্তরের কাছে থাকা মেরুটি চৌম্বক দক্ষিণ মেরু।' },
    { q: tex`সরল ডাইপোল মডেলে চৌম্বক অক্ষাংশ \(\lambda_m = 45^\circ\) হলে নতি \(I\) (\(\tan I = 2\tan\lambda_m\))—`, options: ['৪৫°', '৬৩.৪°', '৯০°', '২৬.৬°'], answer: 1, explain: tex`\(\tan I = 2\tan 45^\circ = 2\) ⇒ \(I \approx 63.4^\circ\)।` },
    { q: tex`পৃথিবীর চৌম্বকত্ব সম্পর্কে—<br>i. চৌম্বক মেরু ভৌগোলিক মেরুর সঙ্গে হুবহু মেলে না<br>ii. অনুভূমিক উপাংশ \(B_H = B\cos I\)<br>iii. নিরক্ষে নতি \(90^\circ\)`, options: MULTI, answer: 0, explain: tex`i ও ii সঠিক। নিরক্ষে নতি শূন্য, \(90^\circ\) হয় মেরুতে; তাই iii ভুল।` },
  ],
  s44: [
    { q: 'ডায়াচুম্বক পদার্থের চৌম্বক সহগ \(\chi\)—', options: ['বড় ও ধনাত্মক', 'ছোট ও ঋণাত্মক', 'শূন্য', 'খুব বড়'], answer: 1, explain: tex`ডায়াচুম্বকে \(\chi\) ছোট ও ঋণাত্মক (\(\approx -10^{-5}\)), তাই এরা ক্ষেত্র থেকে সামান্য বিকর্ষিত হয়।` },
    { q: 'লোহার কুরি তাপমাত্রা প্রায়—', options: [tex`\(1043\,\text{K}\)`, tex`\(10\,\text{K}\)`, tex`\(300\,\text{K}\)`, tex`\(273\,\text{K}\)`], answer: 0, explain: tex`লোহার কুরি তাপমাত্রা প্রায় \(1043\,\text{K}\) (প্রায় ৭৭০ °C)। এর ওপরে লোহা প্যারাচুম্বক হয়ে যায়।` },
    { q: tex`হিস্টেরিসিস লুপে প্রতিবল \(H_c\) (coercivity) বলতে বোঝায়—`, options: ['অবশিষ্ট চুম্বকত্ব', tex`\(B\) শূন্য করতে প্রয়োজনীয় বিপরীত \(H\)-এর মান`, 'সর্বোচ্চ চৌম্বকায়ন', 'ডোমেনের আকার'], answer: 1, explain: tex`প্রতিবল \(H_c\): যে বিপরীত ক্ষেত্রে চৌম্বক ক্ষেত্র \(B\) শূন্য হয়।` },
    { q: 'স্থায়ী চুম্বকে ইস্পাত ব্যবহার করা হয় কারণ এর—', options: ['লুপ সরু ও প্রতিবল কম', 'লুপ চওড়া, প্রতিবল ও অবশিষ্ট চুম্বকত্ব বেশি', 'কুরি তাপমাত্রা শূন্য', 'এটি ডায়াচুম্বক'], answer: 1, explain: 'চওড়া লুপের ইস্পাতে অবশিষ্ট চুম্বকত্ব ও প্রতিবল বড়, তাই একবার চুম্বক হলে অনেকক্ষণ থাকে।' },
    { q: 'হিস্টেরিসিস লুপের ক্ষেত্রফল বড় হলে প্রতি চক্রে শক্তির ক্ষয়—', options: ['কমে', 'বাড়ে', 'অপরিবর্তিত থাকে', 'শূন্য হয়'], answer: 1, explain: 'লুপের ক্ষেত্রফল প্রতি চক্রে ক্ষয়িত শক্তির সমানুপাতিক। বড় লুপ মানে বেশি ক্ষয়।' },
    { q: tex`প্যারাচুম্বক সম্পর্কে—<br>i. চৌম্বক সহগ ছোট ও ধনাত্মক<br>ii. তাপমাত্রা বাড়লে \(\chi\) কমে (কুরি সূত্র)<br>iii. লোহা প্যারাচুম্বকের উদাহরণ`, options: MULTI, answer: 0, explain: 'i ও ii সঠিক। লোহা ফেরোচুম্বক, প্যারাচুম্বক নয়; তাই iii ভুল।' },
  ],
  s45: [
    { q: 'তড়িৎ চুম্বকের কোরে নরম লোহা ব্যবহারের প্রধান কারণ—', options: ['সরু লুপ, কম ক্ষয়, প্রবাহ বন্ধে চৌম্বকত্ব প্রায় চলে যায়', 'চওড়া লুপ ও বেশি অবশিষ্ট চুম্বকত্ব', 'কোনো প্রভাব নেই', tex`ইস্পাতের চেয়ে কম \(\mu_r\)`], answer: 0, explain: 'নরম লোহার সরু লুপ ও কম প্রতিবল বলে বারবার চালু-বন্ধ করা যায়।' },
    { q: tex`একটি সলিনয়েডের প্রতি মিটারে \(5000\) পাক, কোরের \(\mu_r = 500\) এবং প্রবাহ \(0.2\,\text{A}\)। ভেতরের \(B\) প্রায়—`, options: [tex`\(0.63\,\text{T}\)`, tex`\(6.28\,\text{T}\)`, tex`\(0.063\,\text{T}\)`, tex`\(12.6\,\text{T}\)`], answer: 0, explain: tex`\(B = \mu_0\mu_r nI = 1.2566\times10^{-6}\times500\times5000\times0.2 \approx 0.63\,\text{T}\)।` },
    { q: 'স্থায়ী চুম্বক হিসেবে ভালো উপাদানের একটি বৈশিষ্ট্য হলো—', options: ['প্রতিবল বেশি', 'কুরি তাপমাত্রা শূন্য', tex`\(\mu_r = 1\)`, 'দ্রুতির ওপর নির্ভর করে'], answer: 0, explain: 'বড় প্রতিবল মানে চুম্বকত্ব সহজে নষ্ট হয় না, তাই স্থায়ী চুম্বকের জন্য ভালো।' },
    { q: 'বৈদ্যুতিক ঘণ্টা বা রিলেতে কোন ধরনের চুম্বক ব্যবহার হয়?', options: ['স্থায়ী চুম্বক', 'তড়িৎ চুম্বক', 'ডায়াচুম্বক', 'কোনোটিই নয়'], answer: 1, explain: 'প্রবাহ চালু-বন্ধ করে চুম্বক চালু-বন্ধ করা যায়, এটাই তড়িৎ চুম্বকের সুবিধা।' },
    { q: tex`কোর একই রেখে তড়িৎ চুম্বকের প্রবাহ দ্বিগুণ করলে \(B\)—`, options: ['অর্ধেক হবে', 'দ্বিগুণ হবে', 'চার গুণ হবে', 'অপরিবর্তিত থাকবে'], answer: 1, explain: tex`\(B = \mu_0\mu_r nI\), তাই \(I\) দ্বিগুণ হলে \(B\) দ্বিগুণ হয়।` },
    { q: tex`তড়িৎ চুম্বক সম্পর্কে—<br>i. নরম লোহার কোর থাকলে প্রবাহ বন্ধে চৌম্বকত্ব প্রায় থাকে না<br>ii. পাক বাড়ালে \(B\) বাড়ে<br>iii. প্রবাহ শূন্য হলেও তড়িৎ চুম্বক স্থায়ী চুম্বক থাকে`, options: MULTI, answer: 0, explain: 'i ও ii সঠিক। প্রবাহ শূন্য হলে তড়িৎ চুম্বক স্থায়ী থাকে না, তাই iii ভুল।' },
  ],
};
const QORDER = ['s41', 's42', 's43', 's44', 's45'];
const QTOTAL = QORDER.reduce((n, k) => n + QUIZ[k].length, 0);
const runQuiz = (key, pill, onDone) => {
  const offset = QORDER.slice(0, QORDER.indexOf(key)).reduce((n, k) => n + QUIZ[k].length, 0);
  const box = $(`#mcq-${key.slice(1)}`);
  if (!box) return;
  mcqQuiz(box, QUIZ[key], {
    offset, total: QTOTAL,
    onScore: (s, a, n) => {
      pill.innerHTML = `স্কোর: ${B(s)} / ${B(n)}`;
      if (a === n) { pill.innerHTML += s === n ? ` ${icon('trophy')}` : ' — ব্যাখ্যাগুলো আবার পড়ে নাও'; onDone(); }
      typeset(box);
    },
  });
  typeset(box);
};
part('#mcq-41', function quiz41() { runQuiz('s41', $('#pill-41'), () => stamp('quiz-1')); });
part('#mcq-42', function quiz42() { runQuiz('s42', $('#pill-42'), () => stamp('quiz-2')); });
part('#mcq-43', function quiz43() { runQuiz('s43', $('#pill-43'), () => stamp('quiz-3')); });
part('#mcq-44', function quiz44() { runQuiz('s44', $('#pill-44'), () => stamp('quiz-4')); });
part('#mcq-45', function quiz45() { runQuiz('s45', $('#pill-45'), () => stamp('quiz-5')); });

typeset(); // any static LaTeX on this part page
armed = true;
