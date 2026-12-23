// Tiny DOM-free geometry kernel. Runs identically in the browser and in the
// Node light baker, so baked per-vertex lighting always lines up.
import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three';

export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hash3 = (x, y, z) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const sm = (t) => t * t * (3 - 2 * t);
export function noise3(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  const u = sm(x - X), v = sm(y - Y), w = sm(z - Z);
  const L = (a, b, t) => a + (b - a) * t;
  const e = (i, j, k) => hash3(X + i, Y + j, Z + k);
  return L(
    L(L(e(0, 0, 0), e(1, 0, 0), u), L(e(0, 1, 0), e(1, 1, 0), u), v),
    L(L(e(0, 0, 1), e(1, 0, 1), u), L(e(0, 1, 1), e(1, 1, 1), u), v), w) * 2 - 1;
}

export class Geo {
  constructor() { this.p = []; this.n = []; this.u = []; this.i = []; }
  vert(x, y, z, nx, ny, nz, u, v) {
    this.p.push(x, y, z); this.n.push(nx, ny, nz); this.u.push(u, v);
    return this.p.length / 3 - 1;
  }
  quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  merge(g) {
    const o = this.p.length / 3;
    for (const v of g.p) this.p.push(v);
    for (const v of g.n) this.n.push(v);
    for (const v of g.u) this.u.push(v);
    for (const v of g.i) this.i.push(v + o);
    return this;
  }
  // fn(p[3], n[3]) mutates in place
  map(fn) {
    const P = [0, 0, 0], N = [0, 0, 0];
    for (let i = 0; i < this.p.length; i += 3) {
      for (let k = 0; k < 3; k++) { P[k] = this.p[i + k]; N[k] = this.n[i + k]; }
      fn(P, N);
      for (let k = 0; k < 3; k++) { this.p[i + k] = P[k]; this.n[i + k] = N[k]; }
    }
    return this;
  }
  move(x, y, z) { return this.map((p) => { p[0] += x; p[1] += y; p[2] += z; }); }
  scale(x, y, z) {
    return this.map((p, n) => {
      p[0] *= x; p[1] *= y; p[2] *= z;
      n[0] /= x; n[1] /= y; n[2] /= z;
      const l = Math.hypot(...n) || 1; n[0] /= l; n[1] /= l; n[2] /= l;
    });
  }
  rot(axis, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const [i, j] = axis === 'x' ? [1, 2] : axis === 'y' ? [2, 0] : [0, 1];
    const r = (v) => { const t = v[i] * c - v[j] * s; v[j] = v[i] * s + v[j] * c; v[i] = t; };
    return this.map((p, n) => { r(p); r(n); });
  }
  // wrap the local x axis around a circle of radius R; +z becomes outward
  bend(R) {
    return this.map((p, n) => {
      const t = p[0] / R, c = Math.cos(t), s = Math.sin(t), q = R + p[2];
      p[0] = q * s; p[2] = q * c;
      const nx = n[0] * c + n[2] * s; n[2] = -n[0] * s + n[2] * c; n[0] = nx;
    });
  }
  // smooth normals, welding coincident vertices
  smooth() {
    const key = new Map(), id = [];
    for (let i = 0; i < this.p.length; i += 3) {
      const k = `${Math.round(this.p[i] * 5e3)},${Math.round(this.p[i + 1] * 5e3)},${Math.round(this.p[i + 2] * 5e3)}`;
      if (!key.has(k)) key.set(k, key.size);
      id.push(key.get(k));
    }
    const acc = new Float64Array(key.size * 3), p = this.p;
    for (let t = 0; t < this.i.length; t += 3) {
      const [a, b, c] = [this.i[t] * 3, this.i[t + 1] * 3, this.i[t + 2] * 3];
      const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2];
      const vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      // follow the authored orientation
      if (nx * this.n[a] + ny * this.n[a + 1] + nz * this.n[a + 2] < 0) { nx = -nx; ny = -ny; nz = -nz; }
      for (const q of [a, b, c]) { const o = id[q / 3] * 3; acc[o] += nx; acc[o + 1] += ny; acc[o + 2] += nz; }
    }
    for (let i = 0; i < id.length; i++) {
      const o = id[i] * 3, l = Math.hypot(acc[o], acc[o + 1], acc[o + 2]) || 1;
      this.n[i * 3] = acc[o] / l; this.n[i * 3 + 1] = acc[o + 1] / l; this.n[i * 3 + 2] = acc[o + 2] / l;
    }
    return this;
  }
}

function axisCoords(L, r, k, seg) {
  const h = L / 2, out = [];
  if (r > 0) for (let j = 0; j < k; j++) out.push(-h + r - r * Math.tan((Math.PI / 4) * (1 - j / k)));
  const inner = L - 2 * r, n = Math.max(1, Math.ceil(inner / seg - 1e-6));
  for (let j = 0; j <= n; j++) out.push(-h + r + (inner * j) / n);
  if (r > 0) for (let j = k - 1; j >= 0; j--) out.push(h - r + r * Math.tan((Math.PI / 4) * (1 - j / k)));
  return out;
}

/** Rounded box centred at the origin. `grain` picks which axis the wood runs along. */
export function box(w, h, d, r = 0.006, { k = 2, seg = 0.14, grain = 'x', uv = [0, 0], skip = '' } = {}) {
  const g = new Geo(), dim = [w, h, d], gi = 'xyz'.indexOf(grain);
  r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
  const C = dim.map((L) => axisCoords(L, r, k, seg));
  for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) {
    if (skip.includes((s < 0 ? '-' : '+') + 'xyz'[ax])) continue;
    let a = (ax + 1) % 3, b = (ax + 2) % 3;
    const base = g.p.length / 3, A = C[a], B = C[b];
    for (let j = 0; j < B.length; j++) for (let i = 0; i < A.length; i++) {
      const q = [0, 0, 0]; q[ax] = (s * dim[ax]) / 2; q[a] = A[i]; q[b] = B[j];
      const n = [0, 0, 0], p = [0, 0, 0];
      if (r > 0) {
        const inn = q.map((v, m) => Math.max(-dim[m] / 2 + r, Math.min(dim[m] / 2 - r, v)));
        let l = 0;
        for (let m = 0; m < 3; m++) { n[m] = q[m] - inn[m]; l += n[m] * n[m]; }
        l = Math.sqrt(l) || 1;
        for (let m = 0; m < 3; m++) { n[m] /= l; p[m] = inn[m] + n[m] * r; }
      } else { n[ax] = s; for (let m = 0; m < 3; m++) p[m] = q[m]; }
      const uAx = gi === a ? a : gi === b ? b : a, vAx = uAx === a ? b : a;
      g.vert(...p, ...n, q[uAx] + uv[0], q[vAx] + uv[1] + ax * 0.37);
    }
    const W = A.length;
    for (let j = 0; j < B.length - 1; j++) for (let i = 0; i < W - 1; i++) {
      const o = base + j * W + i;
      g.quad(o, o + 1, o + W + 1, o + W);
    }
  }
  return g;
}

/** Surface of revolution. pts: [[radius, y], ...] */
export function lathe(pts, seg = 28, { smooth = false, maxStep = 0.12, arc = Math.PI * 2 } = {}) {
  let P = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / maxStep));
    for (let j = 1; j <= n; j++) P.push([a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]);
  }
  const g = new Geo(), N = [];
  for (let i = 0; i < P.length - 1; i++) {
    const dx = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1], l = Math.hypot(dx, dy) || 1;
    N.push([dy / l, -dx / l]);
  }
  let v = 0;
  const ring = (pt, n, vv) => {
    const b = g.p.length / 3, R = Math.max(pt[0], 0.0);
    for (let j = 0; j <= seg; j++) {
      const t = (j / seg) * arc, c = Math.cos(t), s = Math.sin(t);
      g.vert(R * s, pt[1], R * c, n[0] * s, n[1], n[0] * c, t * Math.max(0.05, pts[0][0] || 0.1, pt[0]), vv);
    }
    return b;
  };
  const avg = (i) => {
    const a = N[Math.max(0, i - 1)], b = N[Math.min(N.length - 1, i)], x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1;
    return [x / l, y / l];
  };
  let prev = smooth ? ring(P[0], avg(0), 0) : 0;
  for (let i = 0; i < P.length - 1; i++) {
    const L = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
    const a = smooth ? prev : ring(P[i], N[i], v);
    v += L;
    const b = ring(P[i + 1], smooth ? avg(i + 1) : N[i], v);
    for (let j = 0; j < seg; j++) g.quad(a + j, a + j + 1, b + j + 1, b + j);
    prev = b;
  }
  return g;
}

/** Cylinder standing on y=0 with soft bevels. */
export function cyl(r, h, { r2 = r, seg = 20, bevel = Math.min(0.004, r * 0.3) } = {}) {
  return lathe([[0, 0], [r - bevel, 0], [r, bevel], [r2, h - bevel], [r2 - bevel, h], [0, h]], seg);
}
export function sphere(r, seg = 18, sy = 1) {
  const pts = [];
  for (let i = 0; i <= seg / 2; i++) { const a = -Math.PI / 2 + (Math.PI * i) / (seg / 2); pts.push([r * Math.cos(a), r * sy * Math.sin(a)]); }
  return lathe(pts, seg, { smooth: true });
}
export function torus(R, r, seg = 40, ring = 8, arc = Math.PI * 2) {
  const g = new Geo();
  for (let i = 0; i <= seg; i++) for (let j = 0; j <= ring; j++) {
    const a = (i / seg) * arc, b = (j / ring) * Math.PI * 2, c = Math.cos(b), s = Math.sin(b);
    g.vert((R + r * c) * Math.cos(a), (R + r * c) * Math.sin(a), r * s, c * Math.cos(a), c * Math.sin(a), s, a * R, b * r);
  }
  const W = ring + 1;
  for (let i = 0; i < seg; i++) for (let j = 0; j < ring; j++) { const o = i * W + j; g.quad(o, o + W, o + W + 1, o + 1); }
  return g;
}
export function tube(points, r, { seg = 24, rad = 8, taper = 1 } = {}) {
  const t = new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), seg, r, rad, false);
  const g = new Geo();
  g.p = Array.from(t.attributes.position.array); g.n = Array.from(t.attributes.normal.array);
  g.u = Array.from(t.attributes.uv.array); g.i = Array.from(t.index.array);
  if (taper !== 1) {
    const W = rad + 1;
    for (let i = 0; i <= seg; i++) {
      let c = [0, 0, 0];
      for (let j = 0; j < rad; j++) for (let k = 0; k < 3; k++) c[k] += g.p[(i * W + j) * 3 + k] / rad;
      const s = 1 + (taper - 1) * (i / seg);
      for (let j = 0; j < W; j++) for (let k = 0; k < 3; k++) { const o = (i * W + j) * 3 + k; g.p[o] = c[k] + (g.p[o] - c[k]) * s; }
    }
  }
  return g;
}
/** Plump scatter cushion lying in the xy plane. */
export function pillow(w, h, t, seed = 1, N = 14) {
  const g = new Geo();
  for (const s of [1, -1]) {
    const b = g.p.length / 3;
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      // concentrate samples at the seams
      const x = Math.sin((i / N - 0.5) * Math.PI), y = Math.sin((j / N - 0.5) * Math.PI);
      const f = Math.pow(Math.max(0, (1 - x ** 4) * (1 - y ** 4)), 0.5);
      const cr = 1 + 0.10 * noise3(x * 2 + seed * 7, y * 2, s * 3 + seed);
      const px = x * (w / 2) * (1 - 0.07 * (1 - y * y)), py = y * (h / 2) * (1 - 0.07 * (1 - x * x));
      g.vert(px, py, (s * t * f * cr) / 2, 0, 0, s, px, py);
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = b + j * (N + 1) + i; g.quad(o, o + 1, o + N + 2, o + N + 1); }
  }
  return g.smooth();
}
/** Flat tessellated rectangle: origin o, edge vectors u and v (3-vectors), normal u x v. */
export function panel(o, u, v, seg = 0.12, uvo = null, row = seg) {
  const g = new Geo(), lu = Math.hypot(...u), lv = Math.hypot(...v);
  const nx = Math.max(1, Math.round(lu / seg)), ny = Math.max(1, Math.round(lv / row));
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n);
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const a = i / nx, b = j / ny;
    g.vert(o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b, o[2] + u[2] * a + v[2] * b, n[0] / l, n[1] / l, n[2] / l,
      uvo ? uvo[0] + a * uvo[2] : a * lu, uvo ? uvo[1] + b * uvo[3] : b * lv);
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = j * (nx + 1) + i; g.quad(q, q + 1, q + nx + 2, q + nx + 1); }
  return g;
}
/** Pointed leaf, base at origin growing +y, facing +z. */
export function leaf(w, l, fold = 0.25, droop = 0.1, n = 3) {
  const g = new Geo();
  for (let j = 0; j <= n; j++) {
    const t = j / n, hw = (w / 2) * Math.pow(Math.sin(Math.PI * Math.min(0.98, 0.06 + t * 0.92)), 0.8), z = -droop * t * t * l;
    g.vert(-hw, t * l, z + hw * fold, 0.3, 0, 1, 0, t); g.vert(0, t * l, z, 0, 0, 1, 0.5, t); g.vert(hw, t * l, z + hw * fold, -0.3, 0, 1, 1, t);
  }
  for (let j = 0; j < n; j++) for (let i = 0; i < 2; i++) { const o = j * 3 + i; g.quad(o, o + 1, o + 4, o + 3); }
  return g;
}
