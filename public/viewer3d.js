/* ============================================================
   3D-Ansicht (three.js, lokal gebündelt). Wird bei Bedarf geladen.
   Nutzt dieselben Posen wie die 2D-Figuren (Fig.pose) und baut daraus
   eine Puppe mit Licht und Schatten. Ziehen = Drehen.
   ============================================================ */
import * as THREE from './vendor/three.min.js';

const S = 0.018;                                   // 1 Einheit der 2D-Figur = 1,8 cm
const X = x => (x - 120) * S, Y = y => (125 - y) * S;
const LEN = { th: 28 * S, sh: 28 * S, up: 19 * S, fo: 18 * S, torso: 38 * S };

let renderer, scene, camera, sun, floor, ring, rig, propsGroup;
let current = null;           // { box, key, fit }
let freezeK = null;
let raf = 0, az = 0.85, auto = true, drag = null, tAnim = 0, last = 0;
const fov = 32;

const std = (color, rough = 0.65) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
const M = {
  shirt: std(0x1f7a6d), shirtFar: std(0x17665b), pants: std(0x33474f), pantsFar: std(0x2a3b42),
  skin: std(0xf0c4a0, 0.8), hair: std(0x4a3426, 0.9), shoe: std(0xf6f6f2, 0.5), sole: std(0xff7a45, 0.6),
  wood: std(0xc79a6b, 0.75), woodDark: std(0xa67c52, 0.75), wall: std(0xe9e2d3, 0.95), counter: std(0xd9d2c3, 0.8),
  top: std(0x8a8372, 0.5), sofa: std(0x6f8f8a, 0.9), metal: std(0x8c8574, 0.4)
};

function init() {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 60);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcfc6b4, 1.25));
  sun = new THREE.DirectionalLight(0xffffff, 2.1);
  sun.position.set(2.5, 5, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 16 });
  sun.shadow.bias = -0.0005;
  scene.add(sun); scene.add(sun.target);
  floor = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshStandardMaterial({ color: 0xe7e0d2, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  ring = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 64), new THREE.MeshBasicMaterial({ color: 0xcfc6b4 }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.002; scene.add(ring);
  propsGroup = new THREE.Group(); scene.add(propsGroup);
  rig = buildRig();

  const el = renderer.domElement;
  el.style.touchAction = 'pan-y';
  el.addEventListener('pointerdown', e => { drag = e.clientX; auto = false; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { if (drag == null) return; az -= (e.clientX - drag) * 0.009; drag = e.clientX; });
  el.addEventListener('pointerup', () => { drag = null; });
  el.addEventListener('pointercancel', () => { drag = null; });
}

function add(m) { m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; }
const sphere = (r, mat) => add(new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat));
const capsule = (r, len, mat) => add(new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len - 2 * r), 6, 16), mat));

function buildRig() {
  const r = {
    torso: capsule(0.115, LEN.torso, M.shirt), pelvis: sphere(0.125, M.pants), chest: sphere(0.135, M.shirt),
    neck: capsule(0.045, 0.2, M.skin), head: sphere(0.115, M.skin), hair: sphere(0.122, M.hair), nose: sphere(0.022, M.skin),
    shoulderBar: capsule(0.06, 0.4, M.shirt), hipBar: capsule(0.075, 0.2, M.pants), limb: {}
  };
  r.torso.scale.z = 1.45; r.pelvis.scale.set(1, 0.85, 1.3); r.chest.scale.set(0.9, 0.9, 1.5);
  r.shoulderBar.rotation.set(Math.PI / 2, 0, 0); r.hipBar.rotation.set(Math.PI / 2, 0, 0);
  for (const side of ['n', 'f']) {
    const sh = side === 'n' ? M.shirt : M.shirtFar, pa = side === 'n' ? M.pants : M.pantsFar;
    r.limb[side] = {
      thigh: capsule(0.075, LEN.th, pa), shin: capsule(0.056, LEN.sh, pa), knee: sphere(0.062, pa), hipJ: sphere(0.08, pa),
      upper: capsule(0.05, LEN.up, sh), fore: capsule(0.042, LEN.fo, M.skin), elbow: sphere(0.046, M.skin), shoulder: sphere(0.062, sh), hand: sphere(0.05, M.skin),
      shoe: add(new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.085, 0.115), M.shoe)), sole: add(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 0.12), M.sole))
    };
  }
  return r;
}

/* ---------- Requisiten (Maße aus den 2D-Zeichnungen) ---------- */
function box(w, h, d, x, y, z, mat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; propsGroup.add(m); return m;
}
function cyl(r, h, x, y, z, mat, rotX) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 16), mat);
  m.position.set(x, y, z); if (rotX) m.rotation.x = Math.PI / 2; m.castShadow = m.receiveShadow = true; propsGroup.add(m); return m;
}
const PROPS = {
  wall:   { blocks: true, b: [1.3, 1.7, 0, 2.3],  make() { box(0.25, 2.3, 2.6, 1.545, 1.15, 0, M.wall); } },
  counter:{ blocks: true, b: [0.7, 2.2, 0, 0.8],  make() { box(1.36, 0.63, 1.1, 1.44, 0.315, 0, M.counter); box(1.4, 0.14, 1.14, 1.44, 0.7, 0, M.top); } },
  sofa:   { blocks: true, b: [0.5, 2.2, 0, 1.1],  make(o) { const h = o.seat; box(1.58, h, 1.2, 1.33, h / 2, 0, M.sofa); box(0.39, 1.06, 1.2, 1.925, 0.53, 0, M.sofa); } },
  table:  { b: [0.8, 2.2, 0, 1.05], make() { box(1.26, 0.13, 1.0, 1.49, 0.96, 0, M.wood); for (const z of [-0.42, 0.42]) for (const x of [1.224, 2.016]) box(0.06, 0.9, 0.06, x, 0.45, z, M.woodDark); } },
  bar:    { b: [0.0, 1.3, 0, 2.0],  make() { cyl(0.03, 1.3, 0.684, 1.91, 0, M.metal, true); for (const z of [-0.65, 0.65]) cyl(0.04, 1.91, 0.684, 0.955, z, M.metal); } },
  chair:  { b: [-0.8, 0, 0, 1.1],   make() { const sx = -0.46, sy = 0.5; box(0.46, 0.04, 0.5, sx, sy, 0, M.wood); for (const dx of [-0.19, 0.19]) for (const dz of [-0.21, 0.21]) box(0.04, sy, 0.04, sx + dx, sy / 2, dz, M.woodDark); box(0.04, 0.42, 0.46, sx - 0.21, sy + 0.23, 0, M.wood); } },
  stool:  { b: [-0.95, -0.4, 0, 0.6], make() { const sx = -0.666, sy = 0.5; box(0.5, 0.04, 0.5, sx, sy, 0, M.wood); for (const dx of [-0.2, 0.2]) for (const dz of [-0.2, 0.2]) box(0.04, sy, 0.04, sx + dx, sy / 2, dz, M.woodDark); } },
  frame:  { b: [0.6, 1.0, 0, 2.0],  make() { for (const z of [-0.45, 0.45]) cyl(0.05, 2.0, 0.78, 1.0, z, M.top); box(0.1, 0.1, 1.0, 0.78, 2.0, 0, M.top); } }
};
const PROP_OF = {
  'push:0': ['wall'], 'push:1': ['counter'], 'push:2': ['sofa', { seat: 0.45 }], 'hinge:3': ['sofa', { seat: 0.414 }],
  'pull:1': ['table'], 'pull:2': ['table'], 'pull:3': ['bar'], 'pull:4': ['bar'],
  'squat:0': ['chair'], 'squat:3': ['stool'], 'squat:4': ['frame']
};

/* ---------- Pose → 3D ---------- */
const v = (p, z = 0) => new THREE.Vector3(X(p[0]), Y(p[1]), z);
const Yaxis = new THREE.Vector3(0, 1, 0);
function bone(mesh, a, b) {
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(Yaxis, b.clone().sub(a).normalize());
}
function applyPose(key, k) {
  const J = Fig.pose(key, k); if (!J) return;
  const SW = 0.2, HW = 0.1;
  const hip = v(J.hip), neck = v(J.neck), head = v(J.head);
  bone(rig.torso, hip, neck);
  rig.pelvis.position.copy(hip);
  rig.chest.position.copy(hip).lerp(neck, 0.88);
  const fwd = new THREE.Vector3(head.y - neck.y, -(head.x - neck.x), 0).normalize();
  bone(rig.neck, neck, head);
  rig.head.position.copy(head);
  rig.hair.position.copy(head).addScaledVector(fwd, -0.03).add(new THREE.Vector3(0, 0.025, 0));
  rig.nose.position.copy(head).addScaledVector(fwd, 0.115);
  rig.shoulderBar.position.copy(neck); rig.hipBar.position.copy(hip);
  const sides = { n: { z: 1, K: J.K, A: J.A, E: J.E, W: J.W, F: J.F }, f: { z: -1, K: J.K2, A: J.A2, E: J.E2, W: J.W2, F: J.F2 } };
  for (const s in sides) {
    const d = sides[s], L = rig.limb[s];
    const H = v(J.hip, HW * d.z), K = v(d.K, HW * d.z), A = v(d.A, HW * d.z);
    const Sh = v(J.neck, SW * d.z), E = v(d.E, SW * d.z), W = v(d.W, SW * d.z), F = v(d.F, HW * d.z);
    bone(L.thigh, H, K); bone(L.shin, K, A); L.knee.position.copy(K); L.hipJ.position.copy(H);
    bone(L.upper, Sh, E); bone(L.fore, E, W); L.elbow.position.copy(E); L.shoulder.position.copy(Sh); L.hand.position.copy(W);
    // Schuh folgt der Fußrichtung (Zehen nach vorn, Sohle zeigt in Richtung Unterschenkel-Verlängerung)
    const f = F.clone().sub(A).normalize(), sd = A.clone().sub(K).normalize();
    const c = A.clone().addScaledVector(f, 0.075).addScaledVector(sd, 0.06);
    const ang = Math.atan2(f.y, f.x);
    L.shoe.position.copy(c); L.shoe.rotation.z = ang;
    L.sole.position.copy(c).addScaledVector(sd, 0.055); L.sole.rotation.z = ang;
  }
}

/* ---------- Kamera-Ausschnitt je Übung ---------- */
function fitFor(key, props) {
  let x0 = 1e9, x1 = -1e9, y0 = 0, y1 = -1e9;
  for (let i = 0; i <= 10; i++) {
    const J = Fig.pose(key, i / 10);
    for (const p of [J.hip, J.neck, J.head, J.K, J.A, J.K2, J.A2, J.E, J.W, J.E2, J.W2, J.F]) {
      const px = X(p[0]), py = Y(p[1]);
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y1 = Math.max(y1, py + (p === J.head ? 0.15 : 0));
    }
  }
  if (props) { x0 = Math.min(x0, props.b[0]); x1 = Math.max(x1, props.b[1]); y1 = Math.max(y1, props.b[3]); }
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
}

function size() {
  if (!current) return;
  const w = Math.max(120, current.box.clientWidth), h = Math.max(120, current.box.clientHeight);
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}

function layout() {
  const f = current.fit, aspect = camera.aspect;
  const t = Math.tan(fov * Math.PI / 360);
  const r = Math.max(f.h / 2, f.w / 2 / aspect) / t;
  current.dist = Math.max(2.6, r * 1.25 + 0.6);
  current.target = new THREE.Vector3(f.cx, f.cy, 0);
  const fr = Math.max(1.6, f.w / 2 + 0.7);
  floor.scale.setScalar(fr); ring.scale.setScalar(fr);
  floor.position.set(f.cx, 0, 0); ring.position.set(f.cx, 0.002, 0);
  sun.target.position.set(f.cx, 0.5, 0); sun.position.set(f.cx + 2.5, 5, 3);
}

function frame(now) {
  if (!current || !current.box.isConnected || !renderer.domElement.isConnected) { raf = 0; return; }
  const dt = Math.min(64, now - (last || now)); last = now; tAnim += dt;
  const k = freezeK != null ? freezeK : Fig.phase(tAnim);
  applyPose(current.key, k);
  if (auto) az = current.az0 + Math.sin(now / 3500) * current.amp;
  const d = current.dist, t = current.target, pol = 0.2;
  camera.position.set(t.x + d * Math.sin(az) * Math.cos(pol), t.y + d * Math.sin(pol), t.z + d * Math.cos(az) * Math.cos(pol));
  camera.lookAt(t);
  renderer.render(scene, camera);
  raf = requestAnimationFrame(frame);
}

export function mount(box, key) {
  if (!renderer) init();
  if (current && current.box !== box) current.box.classList.remove('is3d');
  while (propsGroup.children.length) propsGroup.remove(propsGroup.children[0]);
  const pd = PROP_OF[key]; const prop = pd ? PROPS[pd[0]] : null;
  if (prop) prop.make(pd[1] || {});
  box.appendChild(renderer.domElement);
  box.classList.add('is3d');
  current = { box, key, fit: fitFor(key, prop), az0: prop && prop.blocks ? -0.2 : 0.85, amp: prop && prop.blocks ? 0.3 : 0.45 };
  size(); layout();
  tAnim = 0; last = 0; auto = true; az = current.az0;
  if (!raf) raf = requestAnimationFrame(frame);
}

export function unmount(box) {
  if (current && current.box === box) {
    box.classList.remove('is3d');
    if (renderer.domElement.parentNode === box) box.removeChild(renderer.domElement);
    current = null;
  }
}

export function owner() { return current && current.box; }
addEventListener('resize', () => { if (current) { size(); layout(); } });

// Nur zum Testen: Pose einfrieren (0..1) bzw. null zum Freigeben
export function freeze(k) { freezeK = k; }
