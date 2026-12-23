import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { VIEWS, ROUTES } from './views.js';
import { G } from '../render/materials.js';
import { uRoof } from '../world/exterior.js';

const V = (a) => new THREE.Vector3(...a), ss = THREE.MathUtils.smoothstep, lerp = THREE.MathUtils.lerp;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2), soft = (t) => t * t * (3 - 2 * t);
const TOUR = [ // [view, hold s, flight s to the next stop] = 15 s
  ['exterior', 0.5, 2.0], ['overview', 0.6, 1.6], ['living', 0.8, 2.6], ['bedroom', 0.8, 1.9], ['bathroom', 0.7, 1.4], ['overview', 0.4, 1.7],
];
// How the gaze travels on each indoor route: 'hold' keeps the opening or closing direction, 'aim' keeps facing the
// subject while moving. The two are blended by yaw inside the window, so the camera never whips round.
const GAZE = { LB: ['hold', 'hold', 0.30, 0.98], BL: ['hold', 'hold', 0.02, 0.70], default: ['hold', 'hold', 0.02, 0.98] };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class Director {
  constructor(camera, dom) {
    this.cam = camera; this.dom = dom; this.view = 'exterior'; this.flight = null; this.tour = null; this.off = { x: 0, y: 0 }; this.listeners = []; this.aspect = 1; this.fov = 36;
    const c = (this.ctl = new OrbitControls(camera, dom)); c.enableDamping = true; c.dampingFactor = 0.055; c.rotateSpeed = 0.42; c.zoomSpeed = 0.6; c.panSpeed = 0.6; c.autoRotateSpeed = 0.22; c.screenSpacePanning = true;
    c.addEventListener('start', () => { this.touched = true; c.autoRotate = false; if (this.tour) this.stopTour(); });
    this.look = new THREE.Vector3();
  }
  on(fn) { this.listeners.push(fn); }
  emit() { this.listeners.forEach((f) => f(this)); }

  // resolve a view for the current aspect ratio
  pose(name) {
    const v = VIEWS[name], p = this.aspect < 0.85 && v.portrait ? { ...v, ...v.portrait } : v, pos = V(p.pos), target = V(p.target); let fov = v.fov;
    if (!v.box) { const k = Math.max(1, 1.42 / this.aspect) ** (name === 'overview' ? 0.92 : 0.45); pos.sub(target).multiplyScalar(k).add(target); }
    else if (this.aspect < 1.3) fov = Math.min(80, (2 * Math.atan((Math.tan((v.fov * Math.PI) / 360) * 1.3) / this.aspect) * 180) / Math.PI);
    return { pos, target, fov };
  }
  // shift the optical centre so the subject sits clear of the side panel
  offsetFor(name) { if (VIEWS[name].box) return { x: 0, y: 0 }; if (name === 'exterior') return this.aspect > 1 ? { x: -0.17, y: 0 } : { x: 0, y: 0.06 }; return this.aspect > 1 ? { x: 0.132, y: -0.07 } : { x: 0, y: 0.17 }; }

  resize(w, h) { this.w = w; this.h = h; this.aspect = w / h; this.cam.aspect = w / h; if (!this.flight) { this.off = this.offsetFor(this.view); if (!this.touched) this.jump(this.view); } this.apply(); }
  apply() {
    const c = this.cam, h = c.position, d = Math.hypot(Math.max(0, Math.abs(h.x) - 13), Math.max(0, h.y - 3, -h.y), Math.max(0, Math.abs(h.z) - 7.5));
    c.near = THREE.MathUtils.clamp(d * 0.12, 0.06, 5); c.far = 12000; c.fov = this.fov;
    if (this.off.x || this.off.y) c.setViewOffset(this.w, this.h, this.off.x * this.w, this.off.y * this.h, this.w, this.h); else c.clearViewOffset(); c.updateProjectionMatrix();
  }
  fades(name) { return { ceil: name === 'overview' ? 0 : 1, roof: name === 'exterior' ? 1 : 0 }; }
  jump(name) {
    const p = this.pose(name); this.view = name; this.flight = null; this.cam.position.copy(p.pos); this.fov = p.fov; this.off = this.offsetFor(name); const f = this.fades(name); G.uCeil.value = f.ceil; uRoof.value = f.roof; this.settle(name, p.target); this.cam.lookAt(this.look); this.apply();
  }
  settle(name, target) {
    const c = this.ctl, v = VIEWS[name]; this.touched = false; this.look.copy(target);
    c.minPolarAngle = v.box ? 0.7 : name === 'overview' ? 0.12 : 0.9; c.maxPolarAngle = v.box ? 2.25 : name === 'overview' ? 1.36 : 1.72;
    if (v.box) { const d = target.clone().sub(this.cam.position).normalize(); c.target.copy(this.cam.position).addScaledVector(d, 1.8); c.minDistance = 0.35; c.maxDistance = 6; }
    else { c.target.copy(target); const d = this.cam.position.distanceTo(target); c.minDistance = d * 0.35; c.maxDistance = d * 1.6; }
    c.autoRotate = !v.box && !this.tour && !this.still; c.enabled = true; c.update();
  }
  go(name, { dur, fromTour = false } = {}) {
    if (!VIEWS[name]) return; if (!fromTour) this.stopTour(true); if (name === this.view && !this.flight && !fromTour && !this.touched) return;
    const A = VIEWS[this.view], B = VIEWS[name], end = this.pose(name), start = this.cam.position.clone(), d0 = new THREE.Vector3(); this.cam.getWorldDirection(d0);
    const mid = this.flight || (A === B) ? [] : ROUTES[A.zone + B.zone] || [], indoor = A.box && B.box && !(this.flight && this.cam.position.y > 3), pts = [start, ...mid.map(V), end.pos];
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); curve.arcLengthDivisions = 400; const len = curve.getLength();
    const reach = A.box ? 6 : Math.max(8, start.distanceTo(this.look));
    this.flight = { from: this.view, to: name, t: 0, dur: dur ?? (indoor ? THREE.MathUtils.clamp(1.6 + len * 0.16, 2.0, 4.6) : 3.6), curve, d0, l0: start.clone().addScaledVector(d0, reach), end, fov0: this.fov, off0: { ...this.off }, indoor, gaze: indoor && ((mid.length && GAZE[A.zone + B.zone]) || GAZE.default), s0: this.look.clone(), dE: end.target.clone().sub(end.pos).normalize(), f0: { ceil: G.uCeil.value, roof: uRoof.value }, f1: this.fades(name), ease: fromTour ? soft : ease };
    this.view = name; this.ctl.enabled = false; this.ctl.autoRotate = false; this.emit();
  }
  step(dt) {
    if (this.tour) this.stepTour(dt);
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
      if (!F.indoor) {
        // single-sided ceilings vanish from above, so tie the hanging pieces to camera height
        G.uCeil.value = 1 - ss(c.position.y, 2.4, 4.4);
        uRoof.value = lerp(b.roof, a.roof, F.to === 'exterior' ? ss(F.t, 0.35, 0.7) : ss(F.t, 0.30, 0.62));
      } else { G.uCeil.value = 1; uRoof.value = 0; }
      if (F.t >= 1) { this.flight = null; G.uCeil.value = a.ceil; uRoof.value = a.roof; if (!this.tour) this.settle(F.to, F.end.target); this.emit(); }
      this.apply(); return;
    }
    if (this.tour) { // slow drift while holding
      const v = VIEWS[this.view], k = dt * 0.42; if (v.drift) c.position.addScaledVector(V(v.drift), k); else { const p = this.pose(this.view).target; c.position.sub(p).applyAxisAngle(new THREE.Vector3(0, 1, 0), dt * 0.035).multiplyScalar(1 - dt * 0.012).add(p); }
      c.lookAt(this.look); this.apply(); return;
    }
    this.ctl.update(dt); const b = VIEWS[this.view].box;
    if (b) for (const [o, m] of [[this.ctl.target, 0.25], [c.position, 0]]) o.set(THREE.MathUtils.clamp(o.x, b[0] - m, b[3] + m), THREE.MathUtils.clamp(o.y, b[1], b[4]), THREE.MathUtils.clamp(o.z, b[2] - m, b[5] + m));
    else { const t = this.ctl.target, p = this.pose(this.view).target; t.clamp(p.clone().addScalar(-14), p.clone().addScalar(14)); c.position.y = Math.max(c.position.y, -96); }
    this.apply();
  }
  startTour(total = 15) {
    const k = total / TOUR.reduce((s, a) => s + a[1] + a[2], 0); this.tour = { i: 0, clock: 0, k, total, elapsed: 0, lead: true }; this.ctl.enabled = false; this.ctl.autoRotate = false;
    if (this.view !== 'exterior' || this.flight || this.touched) this.go('exterior', { fromTour: true, dur: 1.6 }); this.emit();
  }
  stopTour(silent) { if (!this.tour) return; this.tour = null; if (!this.flight) { const t = this.look.clone(); this.settle(this.view, t); this.touched = true; } if (!silent) this.emit(); }
  stepTour(dt) {
    const T = this.tour; if (T.lead) { if (this.flight) return; T.lead = false; }
    T.elapsed = (T.elapsed + dt) % T.total; if (this.flight) return; T.clock += dt; const [, hold, fly] = TOUR[T.i];
    if (T.clock >= hold * T.k) { T.clock = 0; T.i = (T.i + 1) % TOUR.length; this.go(TOUR[T.i][0], { fromTour: true, dur: fly * T.k }); }
  }
}
