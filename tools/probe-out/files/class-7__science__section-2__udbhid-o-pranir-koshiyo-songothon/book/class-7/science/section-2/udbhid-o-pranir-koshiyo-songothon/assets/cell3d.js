// 3D plant & animal cell — three.js (lazy-loaded). Click an organelle to identify it.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function initCell3D(host, onPick, reduced) {
  host.innerHTML = '';
  const W = () => host.clientWidth, H = () => host.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(W(), H());
  renderer.localClippingEnabled = true;
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, W() / H(), 0.1, 100);
  camera.position.set(3.6, 2.6, 5.6);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8e6ff, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 1.3); key.position.set(5, 8, 6); scene.add(key);

  // cut the outer shells so the inside is visible
  const cut = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.15);

  const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...o });
  const shellMat = (color, opacity) => mat(color, { transparent: true, opacity, side: THREE.DoubleSide, clippingPlanes: [cut], depthWrite: false });
  const pickables = [];
  const tag = (mesh, k) => { mesh.userData.key = k; pickables.push(mesh); return mesh; };

  function nucleus(group, pos, r) {
    const n = tag(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), mat(0xa98bea, { transparent: true, opacity: 0.85 })), 'nucleus');
    n.position.copy(pos); group.add(n);
    const nl = tag(new THREE.Mesh(new THREE.SphereGeometry(r * 0.35, 20, 16), mat(0x5a3fbf)), 'nucleus');
    nl.position.copy(pos).add(new THREE.Vector3(r * 0.2, 0.05, r * 0.45)); group.add(nl);
  }
  function mitochondrion(group, pos, rot) {
    const m = tag(new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.45, 8, 16), mat(0xff9b5e)), 'mito');
    m.position.copy(pos); m.rotation.set(...rot); group.add(m);
  }
  function chloroplast(group, pos, rot) {
    const c = tag(new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 16), mat(0x4fc24a)), 'plastid');
    c.scale.set(1, 0.45, 0.7); c.position.copy(pos); c.rotation.set(...rot); group.add(c);
  }
  function golgi(group, pos) {
    const g = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const t = tag(new THREE.Mesh(new THREE.TorusGeometry(0.5 - i * 0.04, 0.05, 8, 24, Math.PI * 0.8), mat(0xff7aa8)), 'golgi');
      t.position.y = i * 0.12; t.rotation.z = Math.PI * 0.1; g.add(t);
    }
    g.position.copy(pos); g.rotation.x = -0.4; group.add(g);
  }
  function er(group, pos) {
    for (let k = 0; k < 3; k++) {
      const pts = [];
      for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push(new THREE.Vector3(Math.sin(t * Math.PI * 4) * 0.18 + k * 0.22, t * 1.4 - 0.7, Math.cos(t * Math.PI * 2) * 0.12)); }
      const tube = tag(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.04, 6), mat(0x38bdf8)), 'er');
      tube.position.copy(pos); group.add(tube);
    }
  }
  function ribosomes(group, center, spread, n) {
    const geo = new THREE.SphereGeometry(0.045, 8, 6), m = mat(0x7b5cff);
    for (let i = 0; i < n; i++) {
      const s = tag(new THREE.Mesh(geo, m), 'ribo');
      s.position.set(center.x + (Math.random() - 0.5) * spread.x, center.y + (Math.random() - 0.5) * spread.y, center.z + (Math.random() - 0.5) * spread.z);
      group.add(s);
    }
  }

  // ---------- plant cell ----------
  const plant = new THREE.Group();
  plant.add(tag(new THREE.Mesh(new RoundedBoxGeometry(4.4, 3.2, 3.2, 4, 0.35), shellMat(0x7bd96a, 0.35)), 'wall'));
  plant.add(tag(new THREE.Mesh(new RoundedBoxGeometry(4.1, 2.9, 2.9, 4, 0.3), shellMat(0x3fae8f, 0.12)), 'membrane'));
  const vac = tag(new THREE.Mesh(new RoundedBoxGeometry(2.3, 2.1, 2.0, 4, 0.6), mat(0x9fdcff, { transparent: true, opacity: 0.55 })), 'vacuole');
  vac.position.set(0.7, 0, -0.1); plant.add(vac);
  nucleus(plant, new THREE.Vector3(-1.35, 0.1, 0.2), 0.55);
  [[-0.9, -1.1, 0.8], [0.2, 1.2, 0.9], [1.6, 1.15, 0.6], [1.85, -1.05, 0.7], [-1.7, 1.05, -0.6], [0.8, -1.2, -0.9], [-0.4, 1.2, -0.9], [1.9, 0.2, 1.0]]
    .forEach(([x, y, z], i) => chloroplast(plant, new THREE.Vector3(x, y, z), [i * 0.7, i, 0]));
  [[-0.6, -0.9, -0.5], [-1.8, -0.9, 0.7], [-0.5, 0.95, 0.9]].forEach(([x, y, z], i) => mitochondrion(plant, new THREE.Vector3(x, y, z), [i, i * 0.5, 1.2]));
  golgi(plant, new THREE.Vector3(-1.5, 0.9, 0.9));
  er(plant, new THREE.Vector3(-0.8, 0.1, 0.4));
  ribosomes(plant, new THREE.Vector3(-0.6, 0, 0.5), new THREE.Vector3(0.7, 2, 1.6), 40);

  // ---------- animal cell ----------
  const animal = new THREE.Group();
  const blobGeo = new THREE.IcosahedronGeometry(2.1, 5);
  const p = blobGeo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + 0.07 * Math.sin(v.x * 2.1) * Math.cos(v.y * 1.7) + 0.05 * Math.sin(v.z * 2.7); v.multiplyScalar(k); p.setXYZ(i, v.x * 1.1, v.y * 0.85, v.z); }
  blobGeo.computeVertexNormals();
  animal.add(tag(new THREE.Mesh(blobGeo, shellMat(0xff8fb1, 0.3)), 'membrane'));
  nucleus(animal, new THREE.Vector3(0, 0, 0), 0.75);
  // centrioles
  const cg = new THREE.Group();
  const c1 = tag(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.4, 12), mat(0x3fae8f)), 'centriole');
  const c2 = tag(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.4, 12), mat(0x3fae8f)), 'centriole');
  c2.rotation.z = Math.PI / 2; c2.position.x = 0.2; cg.add(c1, c2); cg.position.set(-1.1, 0.9, 0.5); animal.add(cg);
  [[1.3, 0.6, 0.6], [-1.4, -0.5, 0.6], [0.6, -1.1, 0.8], [1.5, -0.6, -0.4], [-0.9, 0.2, -1.2]].forEach(([x, y, z], i) => mitochondrion(animal, new THREE.Vector3(x, y, z), [i, i * 0.7, 0.9]));
  golgi(animal, new THREE.Vector3(1.0, 1.0, 0.3));
  er(animal, new THREE.Vector3(0.9, -0.1, 0.9));
  [[-0.4, 1.2, 0.7], [1.7, 0.1, 0.3], [-1.6, 0.4, -0.3], [0.2, -1.3, -0.4]].forEach(([x, y, z]) => {
    const l = tag(new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), mat(0xffd23f)), 'lyso'); l.position.set(x, y, z); animal.add(l);
  });
  [[-1.5, -0.9, -0.2], [1.2, 1.1, -0.7]].forEach(([x, y, z]) => {
    const s = tag(new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), mat(0x9fdcff, { transparent: true, opacity: 0.7 })), 'vacuole'); s.position.set(x, y, z); animal.add(s);
  });
  ribosomes(animal, new THREE.Vector3(0.4, 0, 0.6), new THREE.Vector3(3, 2.2, 1.2), 45);

  scene.add(plant, animal);
  animal.visible = false;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.enablePan = false;
  controls.minDistance = 3; controls.maxDistance = 12;
  controls.autoRotate = !reduced; controls.autoRotateSpeed = 1.2;

  // picking
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  let downAt = 0, glow = null;
  renderer.domElement.addEventListener('pointerdown', () => { downAt = performance.now(); });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (performance.now() - downAt > 250) return;
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const visible = pickables.filter((m) => { let o = m; while (o) { if (!o.visible) return false; o = o.parent; } return true; });
    const hits = ray.intersectObjects(visible, false);
    // prefer inner organelles over the outer shells
    const hit = hits.find((h) => !['wall', 'membrane'].includes(h.object.userData.key)) || hits[0];
    if (!hit) return;
    if (glow) glow.forEach((m) => m.material.emissive?.setHex(0));
    glow = pickables.filter((m) => m.userData.key === hit.object.userData.key);
    glow.forEach((m) => m.material.emissive?.setHex(0x553300));
    onPick(hit.object.userData.key);
  });

  const resize = () => { renderer.setSize(W(), H()); camera.aspect = W() / H(); camera.updateProjectionMatrix(); };
  new ResizeObserver(resize).observe(host);
  let running = true;
  new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) loop(); }).observe(host);
  function loop() {
    if (!running) return;
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }
  loop();

  return {
    show(type) {
      plant.visible = type === 'plant'; animal.visible = type === 'animal';
      if (glow) glow.forEach((m) => m.material.emissive?.setHex(0));
      onPick(null);
    },
  };
}
