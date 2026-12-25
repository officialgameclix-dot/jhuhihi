import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { VIEWS, ROUTES } from './views.js';
import { T } from '../world/time.js';
import { G } from '../render/materials.js';
import { uRoof } from '../world/exterior.js';

const V = (a) => new THREE.Vector3(...a), ss = THREE.MathUtils.smoothstep, lerp = THREE.MathUtils.lerp;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2);
// How the gaze travels on each indoor route: 'hold' keeps the opening or closing direction, 'aim' keeps facing the
// subject while moving. The two are blended by yaw inside the window, so the camera never whips round.
const GAZE = { LB: ['hold', 'hold', 0.30, 0.98], BL: ['hold', 'hold', 0.02, 0.70], default: ['hold', 'hold', 0.02, 0.98] };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class Director {
  constructor(camera, dom) {
    this.cam = camera; this.dom = dom; this.view = 'exterior'; this.flight = null; this.pano = null; this.off = { x: 0, y: 0 }; this.listeners = []; this.aspect = 1; this.fov = 36;
    const c = (this.ctl = new OrbitControls(camera, dom)); c.enableDamping = true; c.dampingFactor = 0.055; c.rotateSpeed = 0.42; c.zoomSpeed = 0.6; c.panSpeed = 0.6; c.autoRotateSpeed = 0.22; c.screenSpacePanning = true;
    c.addEventListener('start', () => { this.touched = true; c.autoRotate = false; });
    this.look = new THREE.Vector3();
  }
  on(fn) { this.listeners.push(fn); }
  emit() { this.listeners.forEach((f) => f(this)); }

  // resolve a view for the current aspect ratio
  pose(name) {
    const v = VIEWS[name], p = this.aspect < 0.85 && v.portrait ? { ...v, ...v.portrait } : v, pos = V(p.pos), target = V(p.target); let fov = v.fov;
    if (!v.box) { const k = name === 'overview' ? Math.max(1, (this.w < 1100 ? 1.4 : 1.72) / this.aspect) ** 0.95 : Math.max(1, 1.42 / this.aspect) ** 0.45; pos.sub(target).multiplyScalar(k).add(target); }
    else if (this.aspect < 1.3) fov = Math.min(80, (2 * Math.atan((Math.tan((v.fov * Math.PI) / 360) * 1.3) / this.aspect) * 180) / Math.PI);
    return { pos, target, fov };
  }
  // shift the optical centre so the subject sits clear of the side panel
  offsetFor(name) { if (VIEWS[name].box) return { x: 0, y: 0 }; if (name === 'exterior') return this.aspect > 1 ? { x: -0.13, y: 0 } : { x: 0, y: 0.06 }; return this.aspect > 1 ? { x: this.w < 1100 ? 0 : 0.115, y: -0.012 } : { x: 0, y: 0.13 }; }

  resize(w, h) { this.w = w; this.h = h; this.aspect = w / h; this.cam.aspect = w / h; if (this.pano) this.off = { x: 0, y: 0 }; else if (!this.flight) { this.off = this.offsetFor(this.view); if (!this.touched) this.jump(this.view); } this.apply(); }
  apply() {
    const c = this.cam, h = c.position, d = Math.hypot(Math.max(0, Math.abs(h.x) - 13), Math.max(0, h.y - 3, -h.y), Math.max(0, Math.abs(h.z) - 7.5));
    c.near = THREE.MathUtils.clamp(d * 0.12, 0.06, 5); c.far = 12000; c.fov = this.fov;
    if (this.off.x || this.off.y) c.setViewOffset(this.w, this.h, this.off.x * this.w, this.off.y * this.h, this.w, this.h); else c.clearViewOffset(); c.updateProjectionMatrix();
  }
  fades(name) { return { ceil: name === 'overview' ? 0 : 1, roof: name === 'exterior' ? 1 : 0 }; }
  jump(name) {
    this.pano = null; T.uLift.value = 0; const p = this.pose(name); this.view = name; this.flight = null; this.cam.position.copy(p.pos); this.fov = p.fov; this.off = this.offsetFor(name); const f = this.fades(name); G.uCeil.value = f.ceil; uRoof.value = f.roof; this.settle(name, p.target); this.cam.lookAt(this.look); this.apply();
  }
  settle(name, target) {
    const c = this.ctl, v = VIEWS[name]; this.touched = false; this.look.copy(target);
    c.minPolarAngle = v.box ? 0.7 : name === 'overview' ? 0.05 : 0.9; c.maxPolarAngle = v.box ? 2.25 : name === 'overview' ? 1.2 : 1.72;
    if (v.box) { const d = target.clone().sub(this.cam.position).normalize(); c.target.copy(this.cam.position).addScaledVector(d, 1.8); c.minDistance = 0.35; c.maxDistance = 6; }
    else { c.target.copy(target); const d = this.cam.position.distanceTo(target); c.minDistance = d * 0.35; c.maxDistance = d * 1.6; }
    c.autoRotate = name === 'exterior' && !this.still; c.enabled = true; c.update();
  }
  go(name, { dur } = {}) {
    if (!VIEWS[name] || (name === this.view && !this.flight && !this.touched)) return;
    const A = VIEWS[this.view], B = VIEWS[name], end = this.pose(name), start = this.cam.position.clone(), d0 = new THREE.Vector3(); this.cam.getWorldDirection(d0);
    const mid = this.flight || (A === B) ? [] : ROUTES[A.zone + B.zone] || [], indoor = A.box && B.box && !(this.flight && this.cam.position.y > 3), pts = [start, ...mid.map(V), end.pos];
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); curve.arcLengthDivisions = 400; const len = curve.getLength();
    const reach = A.box ? 6 : Math.max(8, start.distanceTo(this.look));
    this.flight = { from: this.view, to: name, t: 0, dur: dur ?? (indoor ? THREE.MathUtils.clamp(1.6 + len * 0.16, 2.0, 4.6) : 3.4), curve, d0, l0: start.clone().addScaledVector(d0, reach), end, fov0: this.fov, off0: { ...this.off }, indoor, gaze: indoor && ((mid.length && GAZE[A.zone + B.zone]) || GAZE.default), s0: this.look.clone(), dE: end.target.clone().sub(end.pos).normalize(), f0: { ceil: G.uCeil.value, roof: uRoof.value }, f1: this.fades(name), ease, lift: this.view === 'exterior' && name === 'overview' ? 1 : this.view === 'overview' && name === 'exterior' ? -1 : 0 };
    if (!this.flight.lift) T.uLift.value = 0;
    this.view = name; this.ctl.enabled = false; this.ctl.autoRotate = false; this.emit();
  }
  step(dt) {
    if (this.pano) return this.stepPano(dt);
    const F = this.flight, c = this.cam;
    if (F) {
      F.t = Math.min(1, F.t + dt / F.dur); const e = THREE.MathUtils.clamp(F.ease(F.t), 0, 1); F.curve.getPointAt(e, c.position);
      if (F.gaze) {
        const [ga, gb, w0, w1] = F.gaze, a = ga === 'aim' ? F.s0.clone().sub(c.position).normalize() : F.d0, b = gb === 'aim' ? F.end.target.clone().sub(c.position).normalize() : F.dE;
        const k = ss(e, w0, w1), ya = Math.atan2(a.z, a.x), yaw = ya + wrap(Math.atan2(b.z, b.x) - ya) * k, y = lerp(a.y, b.y, k), h = Math.sqrt(1 - y * y);
        this.look.set(c.position.x + Math.cos(yaw) * h * 6, c.position.y + y * 6, c.position.z + Math.sin(yaw) * h * 6);
      } else this.look.lerpVectors(F.l0, F.end.target, ss(e, 0, F.indoor ? 1 : 0.85));
      c.lookAt(this.look); this.fov = lerp(F.fov0, F.end.fov, e); const o = this.offsetFor(F.to); this.off = { x: lerp(F.off0.x, o.x, e), y: lerp(F.off0.y, o.y, e) }; if (Math.abs(this.off.x) + Math.abs(this.off.y) < 1e-4) this.off = { x: 0, y: 0 };
      // roof and ceiling dissolve so the camera can pass through
      const a = F.f1, b = F.f0;
      if (F.lift) { // the crown rises clear of the plan, or settles back onto it
        T.uLift.value = 80 * Math.pow(F.lift > 0 ? ss(F.t, 0.04, 0.8) : 1 - ss(F.t, 0.2, 0.94), 2); G.uCeil.value = uRoof.value = 1;
      } else if (!F.indoor) {
        // single-sided ceilings vanish from above, so tie the hanging pieces to camera height
        G.uCeil.value = 1 - ss(c.position.y, 2.4, 4.4);
        uRoof.value = lerp(b.roof, a.roof, F.to === 'exterior' ? ss(F.t, 0.35, 0.7) : ss(F.t, 0.30, 0.62));
      } else { G.uCeil.value = 1; uRoof.value = 0; }
      if (F.t >= 1) { this.flight = null; G.uCeil.value = a.ceil; uRoof.value = a.roof; T.uLift.value = 0; this.settle(F.to, F.end.target); this.emit(); }
      this.apply(); return;
    }
    this.ctl.update(dt); const b = VIEWS[this.view].box;
    if (b) for (const [o, m] of [[this.ctl.target, 0.25], [c.position, 0]]) o.set(THREE.MathUtils.clamp(o.x, b[0] - m, b[3] + m), THREE.MathUtils.clamp(o.y, b[1], b[4]), THREE.MathUtils.clamp(o.z, b[2] - m, b[5] + m));
    else { const t = this.ctl.target, p = this.pose(this.view).target; t.clamp(p.clone().addScalar(-14), p.clone().addScalar(14)); c.position.y = Math.max(c.position.y, -96); }
    this.apply();
  }
  /** 360 view from a fixed point; drag() turns it, with a little inertia. */
  enterPano(spot, { portrait = false } = {}) {
    this.flight = null; this.ctl.enabled = false; this.ctl.autoRotate = false; this.pano = { yaw: (spot.yaw * Math.PI) / 180, pitch: -0.07, vy: 0, vp: 0, idle: 0, held: false }; this.cam.position.set(...spot.eye); this.fov = portrait ? 78 : 62;
    G.uCeil.value = 1; uRoof.value = 0; T.uLift.value = 0; this.off = { x: 0, y: 0 }; this.stepPano(0);
  }
  drag(dx, dy) { const p = this.pano, k = (this.fov * Math.PI) / 180 / this.h; if (!p) return; const cap = (v) => THREE.MathUtils.clamp(v, -2.2, 2.2); p.vy = cap(-dx * k * 60); p.vp = cap(dy * k * 60); p.yaw -= dx * k; p.pitch += dy * k; p.idle = 0; }
  zoom(d) { this.fov = THREE.MathUtils.clamp(this.fov * Math.exp(d * 0.0012), 34, 84); }
  stepPano(dt) {
    const p = this.pano, f = Math.exp(-dt * 4.2); if (p.held) { p.vy *= f * f; p.vp *= f * f; } else { p.yaw += p.vy * dt; p.pitch += p.vp * dt; p.vy *= f; p.vp *= f; p.idle += dt; if (!this.still) p.yaw += dt * 0.07 * ss(p.idle, 0.6, 2.4); }
    p.pitch = THREE.MathUtils.clamp(p.pitch, -0.9, 0.75); const c = this.cam, h = Math.cos(p.pitch); this.look.set(c.position.x + Math.sin(p.yaw) * h, c.position.y + Math.sin(p.pitch), c.position.z - Math.cos(p.yaw) * h); c.lookAt(this.look); this.apply();
  }
}
