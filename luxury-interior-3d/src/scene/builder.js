import { Matrix4, Vector3 } from 'three';

/** Collects transformed geometry into batches keyed by material|probe|layer. */
export class Builder {
  constructor() { this.m = [new Matrix4()]; this.batches = new Map(); this.lights = []; this.probe = 'living'; this.layer = 'base'; }
  get top() { return this.m[this.m.length - 1]; }
  at(x, y, z, ry, fn) {
    const M = new Matrix4().makeRotationY(ry || 0).setPosition(x, y, z);
    this.m.push(this.top.clone().multiply(M)); fn(); this.m.pop(); return this;
  }
  in(probe, layer, fn) { const p = this.probe, l = this.layer; this.probe = probe; this.layer = layer; fn(); this.probe = p; this.layer = l; }
  add(geo, mat, x = 0, y = 0, z = 0) {
    const key = `${mat}|${this.probe}|${this.layer}`;
    let b = this.batches.get(key);
    if (!b) this.batches.set(key, (b = { mat, probe: this.probe, layer: this.layer, p: [], n: [], u: [], i: [] }));
    const o = b.p.length / 3, v = new Vector3(), M = this.top;
    for (let i = 0; i < geo.p.length; i += 3) {
      v.set(geo.p[i] + x, geo.p[i + 1] + y, geo.p[i + 2] + z).applyMatrix4(M); b.p.push(v.x, v.y, v.z);
      v.set(geo.n[i], geo.n[i + 1], geo.n[i + 2]).transformDirection(M); b.n.push(v.x, v.y, v.z);
    }
    for (const q of geo.u) b.u.push(q);
    // fix winding so triangles agree with their vertex normals; drop degenerates
    for (let t = 0; t < geo.i.length; t += 3) {
      let [a, c, d] = [geo.i[t] + o, geo.i[t + 1] + o, geo.i[t + 2] + o];
      const P = b.p, N = b.n, e = (q, k) => P[q * 3 + k];
      const ux = e(c, 0) - e(a, 0), uy = e(c, 1) - e(a, 1), uz = e(c, 2) - e(a, 2), vx = e(d, 0) - e(a, 0), vy = e(d, 1) - e(a, 1), vz = e(d, 2) - e(a, 2);
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      if (nx * nx + ny * ny + nz * nz < 1e-16) continue;
      let s = 0; for (const q of [a, c, d]) s += nx * N[q * 3] + ny * N[q * 3 + 1] + nz * N[q * 3 + 2];
      if (s < 0) [c, d] = [d, c];
      b.i.push(a, c, d);
    }
    return this;
  }
  pt(x, y, z) { const v = new Vector3(x, y, z).applyMatrix4(this.top); return [v.x, v.y, v.z]; }
  dir(x, y, z) { const v = new Vector3(x, y, z).transformDirection(this.top); return [v.x, v.y, v.z]; }
  spot(x, y, z, I, { d = [0, -1, 0], outer = 0.68, inner = 0.90, r = 0.045, c = WARM } = {}) {
    this.lights.push({ t: 0, p: this.pt(x, y, z), d: this.dir(...d), I, outer, inner, r, c });
  }
  bulb(x, y, z, I, r = 0.1, c = WARM) { this.lights.push({ t: 1, p: this.pt(x, y, z), I, r, c }); }
  // linear emitter from a to b (local), facing n, I = intensity per metre
  strip(a, b, n, I, c = WARM) { this.lights.push({ t: 2, a: this.pt(...a), b: this.pt(...b), n: this.dir(...n), I, c }); }
  finish() {
    return {
      lights: this.lights,
      batches: [...this.batches.values()].map((b) => ({
        key: `${b.mat}|${b.probe}|${b.layer}`, mat: b.mat, probe: b.probe, layer: b.layer,
        position: new Float32Array(b.p), normal: new Float32Array(b.n), uv: new Float32Array(b.u), index: new Uint32Array(b.i),
      })),
    };
  }
}
export const WARM = [1.0, 0.79, 0.575];
