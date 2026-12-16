// Class 11–12 Physics 2nd paper · Ch 4: three.js stages. three.js is loaded lazily (dynamic import) and only when a
// stage scrolls near the viewport. Reduced motion: one static frame, redrawn after each control change.
import { whenVisible } from '../../../../../../shared/js/lesson-kit.js';
import { typeset } from '../../../../../../shared/js/math.js';

export const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let threeP = null;
const loadThree = () => (threeP ||= import(THREE_URL));

/**
 * mount3D(host, build, read): host = a .stage3d element (16:9 box). build(T, env) returns { update?(), tick?(t, dt) }.
 * env = { scene, camera, root, read(), label(xPct, yPct, text) }. Returns { refresh() } to call after a control changes.
 * If WebGL or the module is missing, the host gets .is-fallback and the text description under it is the fallback.
 */
export function mount3D(host, build, read = () => ({})) {
  let inst = null, T = null, renderer = null, scene = null, camera = null, root = null;
  let visible = false, rafId = 0, last = 0, t = 0;
  const still = reduced();
  const draw = () => { if (renderer) renderer.render(scene, camera); };
  const size = () => {
    if (!renderer) return;
    const w = Math.max(10, host.clientWidth), h = Math.max(10, host.clientHeight);
    renderer.setSize(w, h, false); // canvas is 100% of the host; buffer = host.clientWidth x clientHeight
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw();
  };
  const loop = (now) => {
    if (!visible || still) { rafId = 0; return; }
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now; t += dt;
    inst?.tick?.(t, dt);
    draw();
    rafId = requestAnimationFrame(loop);
  };
  const start = () => { if (!rafId && visible && !still && inst?.tick) { last = performance.now(); rafId = requestAnimationFrame(loop); } };
  const api = {
    refresh() { if (inst?.update) inst.update(); draw(); },
  };

  whenVisible(host, async () => {
    try { T = await loadThree(); } catch { host.classList.add('is-fallback'); return; }
    try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch { host.classList.add('is-fallback'); return; }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    host.prepend(renderer.domElement);
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(36, 16 / 9, 0.1, 200);
    root = new T.Group();
    scene.add(root);
    scene.add(new T.AmbientLight(0xffffff, 0.8));
    const sun = new T.DirectionalLight(0xffffff, 0.9);
    sun.position.set(5, 8, 6);
    scene.add(sun);
    const label = (x, y, text) => {
      const s = document.createElement('span');
      s.className = 'stage-label';
      s.style.left = `${x}%`; s.style.top = `${y}%`;
      s.textContent = text;
      host.append(s);
      return s;
    };
    inst = build(T, { scene, camera, root, read, label }) || {};
    // drag to turn the whole scene (vertical swipes still scroll the page: .stage3d has touch-action: pan-y)
    let drag = null;
    host.addEventListener('pointerdown', (e) => { drag = e.clientX; host.setPointerCapture?.(e.pointerId); });
    host.addEventListener('pointermove', (e) => { if (drag === null) return; root.rotation.y += (e.clientX - drag) * 0.01; drag = e.clientX; if (still) draw(); });
    const end = () => { drag = null; };
    host.addEventListener('pointerup', end);
    host.addEventListener('pointercancel', end);
    new ResizeObserver(size).observe(host);
    new IntersectionObserver((es) => { visible = es.some((x) => x.isIntersecting); if (visible) start(); }).observe(host);
    size();
    inst.update?.();
    draw();
    start();
    typeset(host);
  });
  return api;
}

const mat = (T, color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.1, ...o });
const line = (T, pts, color, opacity = 1) => {
  const m = new T.LineBasicMaterial({ color, transparent: opacity < 1, opacity });
  return new T.Line(new T.BufferGeometry().setFromPoints(pts), m);
};
const arrow = (T, dir, org, len, color, head = 0.4) => {
  const a = new T.ArrowHelper(dir.clone().normalize(), org, len, color, Math.min(head, len * 0.4), Math.min(head * 0.6, len * 0.25));
  return a;
};
const setLen = (a, L) => a.setLength(L, Math.min(0.45, L * 0.35), Math.min(0.3, L * 0.22));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const seeded = (s) => () => (s = (s * 9301 + 49297) % 233280) / 233280;

/* ---- 4.1: field of a straight current-carrying wire ---- */
export function sceneWire(T, { camera, root, read, label }) {
  camera.position.set(12, 8, 22);
  camera.lookAt(0, 0, 0);
  root.add(new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 26, 24), mat(T, 0xb4541f, { metalness: 0.6, roughness: 0.35 })));
  [2, 4, 6, 8].forEach((d) => {
    const pts = [];
    for (let i = 0; i <= 96; i++) { const a = (i / 96) * Math.PI * 2; pts.push(new T.Vector3(d * Math.cos(a), 0, d * Math.sin(a))); }
    root.add(line(T, pts, 0xc79a2b, 0.9));
  });
  const ringArrows = [];
  [2, 4, 6, 8].forEach((d) => {
    for (let k = 0; k < 6; k++) {
      const phi = (k * Math.PI) / 3 + 0.3;
      const dir = new T.Vector3(Math.sin(phi), 0, -Math.cos(phi));
      const org = new T.Vector3(d * Math.cos(phi), 0, d * Math.sin(phi));
      const a = arrow(T, dir, org, 1, 0xc8322b);
      root.add(a);
      ringArrows.push({ a, d });
    }
  });
  // current arrow along the wire (conventional current upward)
  root.add(arrow(T, new T.Vector3(0, 1, 0), new T.Vector3(0.9, -12, 0), 4, 0xb4541f, 0.6));
  const marker = new T.Mesh(new T.SphereGeometry(0.4, 20, 16), mat(T, 0x2b64b5));
  root.add(marker);
  const pa = arrow(T, new T.Vector3(0, 0, -1), new T.Vector3(0, 0, 0), 1, 0x2b64b5);
  root.add(pa);
  label(60, 10, 'তার (প্রবাহ ↑)');
  label(4, 88, 'রেখা = \\(\\mathbf{B}\\)-এর দিক; তীরের দৈর্ঘ্য \\(I/d\\)-এর সমানুপাতিক');
  const bLen = (I, d) => clamp((I / d) * 0.5, 0.15, 3);
  return {
    update() {
      const { I, d } = read();
      ringArrows.forEach(({ a, d: rd }) => setLen(a, clamp(bLen(I, rd) * 1.4, 0.2, 2.2)));
      marker.position.set(d, 0, 0);
      pa.position.set(d, 0, 0);
      setLen(pa, bLen(I, d));
    },
  };
}

/* ---- 4.2: rectangular coil in a uniform field: torque ---- */
export function sceneLoop(T, { camera, root, read, label }) {
  camera.position.set(9, 6, 14);
  camera.lookAt(0, 0, 0);
  [[-3, -3], [-3, 3], [3, -3], [3, 3], [0, 0]].forEach(([y, z]) => root.add(arrow(T, new T.Vector3(1, 0, 0), new T.Vector3(-9, y, z), 18, 0x2b64b5, 0.7)));
  const coil = new T.Group();
  const corners = [new T.Vector3(-3, -2, 0), new T.Vector3(3, -2, 0), new T.Vector3(3, 2, 0), new T.Vector3(-3, 2, 0)];
  const curve = new T.CatmullRomCurve3(corners, true);
  coil.add(new T.Mesh(new T.TubeGeometry(curve, 96, 0.12, 8, true), mat(T, 0xb4541f, { metalness: 0.6, roughness: 0.35 })));
  coil.add(arrow(T, new T.Vector3(0, 1, 0), new T.Vector3(3.2, -1, 0), 2, 0xc8322b, 0.45)); // current up on the right side
  coil.add(arrow(T, new T.Vector3(0, -1, 0), new T.Vector3(-3.2, 1, 0), 2, 0xc8322b, 0.45)); // and down on the left
  const normal = arrow(T, new T.Vector3(0, 0, 1), new T.Vector3(0, 0, 0), 4.5, 0x44545c, 0.5);
  coil.add(normal);
  root.add(coil);
  const torque = arrow(T, new T.Vector3(0, 1, 0), new T.Vector3(0, -4.5, 0), 1, 0xc8322b, 0.6);
  root.add(torque);
  label(4, 8, '\\(\\mathbf{B}\\) (ক্ষেত্র) →');
  label(60, 10, 'নীল তীর: \\(\\mathbf{B}\\); লাল: প্রবাহ ও \\(\\tau\\)');
  return {
    update() {
      const th = (read().th * Math.PI) / 180;
      coil.rotation.set(0, Math.PI / 2 - th, 0); // normal = (cos θ, 0, sin θ): angle θ from B (+x)
      const s = Math.sin(th);
      torque.setDirection(new T.Vector3(0, s >= 0 ? 1 : -1, 0));
      setLen(torque, clamp(Math.abs(s) * 4, 0.05, 4));
      torque.visible = Math.abs(s) > 0.02;
    },
  };
}

/* ---- 4.2: Hall effect in a metal slab ---- */
export function sceneHall(T, { camera, root, read, label }) {
  camera.position.set(8, 6, 13);
  camera.lookAt(0, 0, 0);
  const W = 12, H = 5, D = 1.6;
  root.add(new T.Mesh(new T.BoxGeometry(W, H, D), new T.MeshStandardMaterial({ color: 0xd9a07a, transparent: true, opacity: 0.35, roughness: 0.6 })));
  root.add(line(T, [new T.Vector3(-W / 2, H / 2, D / 2), new T.Vector3(W / 2, H / 2, D / 2), new T.Vector3(W / 2, -H / 2, D / 2), new T.Vector3(-W / 2, -H / 2, D / 2), new T.Vector3(-W / 2, H / 2, D / 2)], 0x13232b));
  [[-4, 1.4], [0, 1.4], [4, 1.4], [-4, -1.4], [0, -1.4], [4, -1.4]].forEach(([x, y]) => root.add(arrow(T, new T.Vector3(0, 0, 1), new T.Vector3(x, y, D / 2 + 0.2), 2.6, 0x2b64b5, 0.5)));
  root.add(arrow(T, new T.Vector3(1, 0, 0), new T.Vector3(-W / 2 - 1.5, 0, 0), 3, 0xb4541f, 0.5));
  const N = 26, electrons = [], rnd = seeded(11);
  for (let i = 0; i < N; i++) {
    const m = new T.Mesh(new T.SphereGeometry(0.17, 14, 10), mat(T, 0x2b64b5, { metalness: 0.2 }));
    root.add(m);
    electrons.push({ m, x: 0, y: 0, z: (rnd() - 0.5) * (D - 0.4) });
  }
  const reset = () => electrons.forEach((e) => { e.x = (rnd() - 0.5) * (W - 0.8); e.y = (rnd() - 0.5) * (H - 0.6); });
  label(70, 6, 'ইলেকট্রন ←');
  label(4, 4, '\\(+\\) (উপরে)');
  label(4, 90, '\\(-\\) (নিচে জমে)');
  label(62, 88, '\\(\\mathbf{B}\\): পর্দা থেকে সামনের দিকে');
  reset();
  const vy = () => { const p = read(); return clamp(0.15 * p.B * p.I, 0.05, 1.6); };
  return {
    update() { reset(); electrons.forEach((e) => { e.m.position.set(e.x, e.y, e.z); }); },
    tick(time, dt) {
      const v = vy();
      electrons.forEach((e) => {
        e.x -= 1.4 * dt;
        if (e.x < -W / 2 + 0.4) e.x = W / 2 - 0.4;
        e.y = Math.max(-H / 2 + 0.35, e.y - v * dt);
        e.m.position.set(e.x, e.y, e.z);
      });
    },
  };
}

/* ---- 4.3: Earth's dipole field lines and the dip angle ---- */
export function sceneEarth(T, { camera, root, read, label }) {
  camera.position.set(0, 1.4, 5.4);
  camera.lookAt(0, 0, 0);
  const earth = new T.Group();
  root.add(earth);
  earth.add(new T.Mesh(new T.SphereGeometry(1, 48, 32), mat(T, 0x2f6f8f, { roughness: 0.85 })));
  earth.add(line(T, [new T.Vector3(0, -1.5, 0), new T.Vector3(0, 1.5, 0)], 0xffffff, 0.8));
  const mag = new T.Group();
  mag.rotation.z = (-11 * Math.PI) / 180; // magnetic axis tilted about 11 degrees from the spin axis
  earth.add(mag);
  [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].forEach((phi) => {
    [1.6, 2.4, 3.4].forEach((L) => {
      const pts = [];
      const tmin = Math.asin(Math.sqrt(1 / L));
      for (let i = 0; i <= 80; i++) {
        const th = tmin + ((Math.PI - 2 * tmin) * i) / 80;
        const r = L * Math.sin(th) ** 2;
        pts.push(new T.Vector3(r * Math.sin(th) * Math.cos(phi), r * Math.cos(th), r * Math.sin(th) * Math.sin(phi)));
      }
      mag.add(line(T, pts, 0x7fc4f0, 0.85));
    });
  });
  const P = new T.Mesh(new T.SphereGeometry(0.07, 14, 10), mat(T, 0xc79a2b));
  mag.add(P);
  const ba = arrow(T, new T.Vector3(0, 1, 0), new T.Vector3(0, 1, 0), 0.8, 0xc8322b, 0.22);
  mag.add(ba);
  label(4, 8, 'নীল রেখা: চৌম্বক ক্ষেত্ররেখা');
  label(4, 88, 'লাল তীর: নির্বাচিত বিন্দুতে \\(\\mathbf{B}\\)-এর দিক');
  return {
    update() {
      const lat = read().lat;
      const th = ((90 - lat) * Math.PI) / 180;
      const Br = 2 * Math.cos(th), Bt = Math.sin(th);
      // point on the side that faces the camera (azimuth 90°): r̂ = (0, cos θ, sin θ), θ̂ = (0, −sin θ, cos θ)
      const rh = new T.Vector3(0, Math.cos(th), Math.sin(th)), tt = new T.Vector3(0, -Math.sin(th), Math.cos(th));
      const dir = rh.clone().multiplyScalar(Br).add(tt.clone().multiplyScalar(Bt)).normalize();
      P.position.copy(rh);
      ba.position.copy(rh.clone().multiplyScalar(1.02));
      ba.setDirection(dir);
      setLen(ba, 0.9);
    },
    tick(time, dt) { earth.rotation.y += dt * 0.15; },
  };
}

/* ---- 4.4: domain alignment (illustrative model) ---- */
export function sceneDomain(T, { camera, root, read, label }) {
  camera.position.set(4, 3, 13);
  camera.lookAt(0, 0, 0);
  const rnd = seeded(5), cols = [0xb4541f, 0x2b64b5, 0x2b8a5a, 0xc79a2b];
  const cells = [];
  const baseDirs = [];
  for (let k = 0; k < 4; k++) {
    const v = new T.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize();
    baseDirs.push(v);
  }
  for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) {
    const dom = Math.floor(j / 3) * 2 + Math.floor(i / 3);
    const org = new T.Vector3((i - 2.5) * 1.3, (j - 2.5) * 1.3, 0);
    const a = arrow(T, baseDirs[dom], org, 1, cols[dom], 0.3);
    root.add(a);
    cells.push({ a, dom, base: baseDirs[dom] });
  }
  root.add(arrow(T, new T.Vector3(0, 0, 1), new T.Vector3(-4.5, -4.5, 0), 3, 0x13232b, 0.5));
  label(3, 88, '\\(H\\): বাইরের ক্ষেত্র (z-অক্ষ)');
  label(3, 4, 'প্রতিটি রঙ = এক ডোমেন');
  const z = new T.Vector3(0, 0, 1);
  return {
    update() {
      const H = read().H;
      const f = Math.tanh(H / 2.5);
      cells.forEach(({ a, base }) => {
        const d = base.clone().multiplyScalar(1 - f).add(z.clone().multiplyScalar(f));
        if (d.lengthSq() < 1e-6) d.copy(base);
        a.setDirection(d.normalize());
      });
    },
  };
}

/* ---- 4.5: solenoid with air or iron core, current dots along the coil ---- */
export function sceneSolenoid(T, { camera, root, read, label }) {
  camera.position.set(0, 3.2, 12.5);
  camera.lookAt(0, 0, 0);
  const turns = 8, len = 8, R = 1.2;
  const pts = [], steps = turns * 32;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps, a = u * turns * Math.PI * 2;
    pts.push(new T.Vector3(-len / 2 + u * len, R * Math.cos(a), R * Math.sin(a)));
  }
  const curve = new T.CatmullRomCurve3(pts);
  root.add(new T.Mesh(new T.TubeGeometry(curve, steps * 2, 0.09, 8, false), mat(T, 0xb4541f, { metalness: 0.6, roughness: 0.35 })));
  const core = new T.Mesh(new T.CylinderGeometry(R * 0.85, R * 0.85, len * 0.9, 32), mat(T, 0x7a8590, { metalness: 0.7, roughness: 0.3, transparent: true, opacity: 0.0 }));
  core.rotation.z = Math.PI / 2;
  root.add(core);
  const fl = [];
  [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]].forEach(([y, z]) => {
    const a = arrow(T, new T.Vector3(1, 0, 0), new T.Vector3(-len / 2 - 1.2, y, z), len + 2.4, 0xc79a2b, 0.45);
    root.add(a);
    fl.push(a);
  });
  const dots = [];
  for (let k = 0; k < 6; k++) { const d = new T.Mesh(new T.SphereGeometry(0.16, 12, 10), mat(T, 0xffd27a, { emissive: 0x553300 })); root.add(d); dots.push(d); }
  label(4, 8, 'কয়েল (তার)');
  label(60, 88, 'কোর: লোহা হলে ধূসর দণ্ড');
  let phase = 0, iron = false, I = 2;
  const put = () => {
    fl.forEach((a) => {
      [a.line.material, a.cone.material].forEach((m) => { m.transparent = true; m.opacity = iron ? 1 : 0.35; });
    });
    core.material.opacity = iron ? 0.4 : 0;
  };
  const pos = (u) => curve.getPointAt(((u % 1) + 1) % 1);
  return {
    update() {
      const p = read();
      iron = p.mu > 1;
      I = p.I;
      put();
      dots.forEach((d) => { d.visible = I > 0; });
    },
    tick(time, dt) {
      phase += dt * (0.05 + 0.08 * I);
      dots.forEach((d, k) => d.position.copy(pos(phase + k / dots.length)));
    },
  };
}
