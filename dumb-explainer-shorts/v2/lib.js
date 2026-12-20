// Clay-cartoon 3D toolkit (three.js). Everything is deterministic: same t -> same frame.
import * as THREE from 'three';
export { THREE };

// ---------- deterministic random ----------
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
export const easeIO = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const back = x => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const lerp = (a, b, k) => a + (b - a) * k;

// ---------- clay material ----------
let _bump = null;
function bumpTex() {
  if (_bump) return _bump;
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 512, 512);
  const r = rng(7);
  for (let i = 0; i < 5000; i++) {
    const v = r() < .5 ? 255 : 0, rad = 2 + r() * 9;
    const g = x.createRadialGradient(0, 0, 0, 0, 0, rad);
    g.addColorStop(0, `rgba(${v},${v},${v},0.07)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`);
    x.save(); x.translate(r() * 512, r() * 512); x.fillStyle = g; x.fillRect(-rad, -rad, rad * 2, rad * 2); x.restore();
  }
  _bump = new THREE.CanvasTexture(c); _bump.wrapS = _bump.wrapT = THREE.RepeatWrapping; _bump.repeat.set(2, 2);
  return _bump;
}
const _mats = {};
let _grad = null;
function gradMap() { if (_grad) return _grad; const d = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
  _grad = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); _grad.minFilter = _grad.magFilter = THREE.NearestFilter; _grad.needsUpdate = true; return _grad; }
export function clay(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (_mats[key] && !o.unique) return _mats[key];
  if (globalThis.CLEAN) {
    const m = new THREE.MeshToonMaterial({ color, gradientMap: gradMap(), transparent: o.opacity != null, opacity: o.opacity ?? 1,
      emissive: o.emissive || '#000000', emissiveIntensity: o.ei ?? 1, depthWrite: o.opacity == null || o.opacity > .9 });
    if (!o.unique) _mats[key] = m; return m; }
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.88, metalness: o.metal ?? 0,
    bumpMap: o.smooth ? null : bumpTex(), bumpScale: o.bump ?? 1.2, transparent: o.opacity != null,
    opacity: o.opacity ?? 1, emissive: o.emissive || '#000000', emissiveIntensity: o.ei ?? 1, depthWrite: o.opacity == null || o.opacity > .9 });
  if (!o.unique) _mats[key] = m;
  return m;
}
export const glossy = (color, o = {}) => clay(color, { rough: .22, smooth: true, ...o });

export function mesh(geo, mat, parent, pos, scl) {
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true;
  if (pos) m.position.set(...pos); if (scl) (typeof scl === 'number' ? m.scale.setScalar(scl) : m.scale.set(...scl));
  if (parent) parent.add(m); return m;
}
export const S = (r = 1, w = 40, h = 28) => new THREE.SphereGeometry(r, w, h);
export const group = (parent, pos) => { const g = new THREE.Group(); if (pos) g.position.set(...pos); if (parent) parent.add(g); return g; };

// limb that hangs from a pivot: rotate the returned pivot group
export function limb(parent, pos, len, r, mat) {
  const p = group(parent, pos);
  mesh(new THREE.CapsuleGeometry(r, len, 8, 16), mat, p, [0, -len / 2, 0]);
  return p;
}

// ---------- googly eye ----------
export function eye(parent, pos, r, o = {}) {
  const g = group(parent, pos);
  mesh(S(r, 32, 24), glossy('#ffffff'), g);
  const iris = mesh(S(r * .52, 24, 16), glossy(o.iris || '#d6951c'), g, [0, 0, r * .74], [1, 1, .45]);
  const pupil = mesh(S(r * .3, 20, 14), glossy('#0d0d0d'), g, [0, 0, r * .9], [1, 1, .45]);
  mesh(S(r * .09, 10, 8), clay('#ffffff', { smooth: true, emissive: '#ffffff', ei: .6 }), g, [r * .14, r * .16, r * .99]);
  g.userData = { iris, pupil, r };
  g.look = (x, y) => { g.rotation.y = x; g.rotation.x = -y; };
  return g;
}

// ---------- the main character: a clay blob person ----------
export function blob(parent, o = {}) {
  const col = o.color || '#f3b48d';
  const m = clay(col);
  const g = group(parent, o.pos || [0, 0, 0]);
  if (o.scale) g.scale.setScalar(o.scale);
  const bodyG = group(g, [0, 1.25, 0]);
  const body = mesh(S(1, 48, 36), m, bodyG, [0, 0, 0], [1, 1.18, .95]);
  const eyeL = eye(bodyG, [-.36, .5, .74], .27, o), eyeR = eye(bodyG, [.36, .5, .74], .27, o);
  const mouthG = group(bodyG, [0, .02, .9]);
  const smile = mesh(new THREE.TorusGeometry(.2, .055, 10, 24, Math.PI), clay('#4a1414', { smooth: true }), mouthG, [0, 0, 0]);
  smile.rotation.z = Math.PI;
  const open = mesh(S(.2, 20, 14), clay('#3a0c0c', { smooth: true }), mouthG, [0, -.05, -.02], [1.1, 1, .45]);
  const flat = mesh(new THREE.CapsuleGeometry(.045, .3, 4, 8), clay('#4a1414', { smooth: true }), mouthG, [0, -.05, 0]);
  flat.rotation.z = Math.PI / 2;
  const brows = [-1, 1].map(s => { const b = mesh(new THREE.CapsuleGeometry(.04, .2, 4, 8), clay('#4a2a1a', { smooth: true }), bodyG, [s * .36, .86, .86]); b.rotation.z = Math.PI / 2; b.visible = !!o.brows; return b; });
  const armL = limb(bodyG, [-.88, .05, 0], .75, .15, m), armR = limb(bodyG, [.88, .05, 0], .75, .15, m);
  armL.rotation.z = -.35; armR.rotation.z = .35;
  const legL = limb(g, [-.38, .55, 0], .38, .17, m), legR = limb(g, [.38, .55, 0], .38, .17, m);
  const api = { g, bodyG, body, eyeL, eyeR, armL, armR, legL, legR, brows, mat: m, smileM: smile, openM: open, flatM: flat, mouthG,
    mouth(kind) { smile.visible = kind === 'smile'; open.visible = kind === 'open'; flat.visible = kind === 'flat'; },
    look(x, y) { eyeL.look(x, y); eyeR.look(x, y); },
    idle(t, amt = 1) { bodyG.scale.set(1 + Math.sin(t * 3) * .015 * amt, 1 - Math.sin(t * 3) * .02 * amt, 1); bodyG.position.y = 1.25 + Math.sin(t * 3) * .03 * amt; },
    blink(t, every = 2.7) { const k = (t % every) < .12 ? .12 : 1; eyeL.scale.y = eyeR.scale.y = k; } };
  api.mouth(o.mouth || 'smile');
  return api;
}

// ---------- planets ----------
function planetTex(kind, seed) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); const r = rng(seed);
  if (kind === 'earth') {
    x.fillStyle = '#2f86d6'; x.fillRect(0, 0, 1024, 512);
    const blobs = [[180, 170, 7], [300, 300, 6], [560, 180, 9], [620, 330, 6], [820, 220, 8], [880, 380, 4]];
    for (const [cx, cy, n] of blobs) for (let i = 0; i < n * 9; i++) {
      x.fillStyle = i % 5 ? '#5dbb4f' : '#3f9a3c';
      x.beginPath(); x.arc(cx + (r() - .5) * n * 22, cy + (r() - .5) * n * 16, 16 + r() * 26, 0, 7); x.fill();
    }
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, 1024, 34); x.fillRect(0, 480, 1024, 32);
  } else {
    x.fillStyle = '#c9c4bd'; x.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 90; i++) { const rad = 6 + r() * 40; x.fillStyle = `rgba(120,114,106,${.25 + r() * .35})`; x.beginPath(); x.arc(r() * 1024, r() * 512, rad, 0, 7); x.fill(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function planet(parent, kind, r, pos) {
  const m = new THREE.MeshStandardMaterial({ map: planetTex(kind, kind === 'earth' ? 3 : 9), roughness: .9, bumpMap: bumpTex(), bumpScale: 1.5 });
  return mesh(S(r, 64, 48), m, parent, pos);
}

// ---------- decor ----------
export function stars(parent, n = 500, seed = 4) {
  const r = rng(seed), p = [];
  for (let i = 0; i < n; i++) { const th = r() * 6.283, ph = Math.acos(2 * r() - 1), d = 60 + r() * 20; p.push(d * Math.sin(ph) * Math.cos(th), d * Math.cos(ph), d * Math.sin(ph) * Math.sin(th)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: .35, sizeAttenuation: true }));
  parent.add(pts); return pts;
}
export function bubbles(parent, n = 9, seed = 2, spread = [7, 6, -4]) {
  const r = rng(seed), list = [];
  const mat = clay('#ffffff', { smooth: true, rough: .3, opacity: .85, emissive: '#ffffff', ei: .25 });
  for (let i = 0; i < n; i++) {
    const b = mesh(S(.12 + r() * .18, 16, 12), mat, parent); b.castShadow = false;
    b.userData = { x: (r() - .5) * spread[0], y: r() * spread[1], z: spread[2] - r() * 3, s: .2 + r() * .3, ph: r() * 6 };
    list.push(b);
  }
  return t => list.forEach(b => { const u = b.userData; b.position.set(u.x + Math.sin(t * .8 + u.ph) * .3, 1 + (u.y + t * u.s) % spread[1], u.z); });
}
// soft puffy cloud
export function cloud(parent, pos, color = '#ffffff', scale = 1, seed = 5, opacity) {
  const g = group(parent, pos); g.scale.setScalar(scale); const r = rng(seed);
  const m = clay(color, opacity != null ? { opacity, smooth: true } : {});
  for (let i = 0; i < 7; i++) mesh(S(.5 + r() * .35, 24, 16), m, g, [(i - 3) * .42, Math.sin(i) * .15 + r() * .2, (r() - .5) * .4]);
  return g;
}
export function drop(parent, pos, color = '#5bc0ff', s = .12) {
  const g = group(parent, pos);
  const m = glossy(color, { opacity: .9 });
  mesh(S(s, 16, 12), m, g);
  const c = mesh(new THREE.ConeGeometry(s * .92, s * 1.6, 16), m, g, [0, s * 1.05, 0]);
  return g;
}
