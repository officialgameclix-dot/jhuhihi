import { Geo, box, lathe, cyl, sphere, torus, tube, pillow, panel, leaf, rng, noise3 } from './geo.js';
import { Builder } from './builder.js';
import { W, BACK, SIDE, H, T, front, facade, normalAt, roomAt } from './layout.js';

const PI = Math.PI, ROW = H / 23, DOOR = 19 * ROW; // shared wall rows keep neighbouring panels watertight

export function buildPenthouse() {
  const B = new Builder();
  shell(B);
  living(B);
  dining(B);
  kitchen(B);
  bedroom(B);
  bathroom(B);
  guest(B);
  foyer(B);
  return B.finish();
}

/* ------------------------------------------------------------------ shell */

// Horizontal slab between z = front(x) (or const) and z1, following the curve.
function slab(x0, x1, z0, z1, y, up, seg) {
  const g = new Geo(), curved = z0 === 'front', xs = [];
  for (let x = x0; x < x1 - 1e-6; ) {
    xs.push(x);
    const edge = Math.min(W - Math.abs(x), W - Math.abs(x + seg)); // refine near the tight corners
    x += curved && edge < 1.2 ? Math.max(0.012, seg * Math.min(1, 0.12 + edge * 0.7)) : seg;
  }
  xs.push(x1);
  const zMin = curved ? Math.min(...xs.map(front)) : z0, ny = Math.max(1, Math.round((z1 - zMin) / seg));
  for (const x of xs) {
    const a = curved ? Math.min(front(x), z1 - 0.001) : z0;
    for (let j = 0; j <= ny; j++) { const z = a + ((z1 - a) * j) / ny; g.vert(x, y, z, 0, up, 0, x, z); }
  }
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ny; j++) { const o = i * (ny + 1) + j; g.quad(o, o + 1, o + ny + 2, o + ny + 1); }
  return g;
}

function ceilingWithTray(B, probe, x0, x1, z0, z1, tray, mat = 'ceiling') {
  B.in(probe, 'ceil', () => {
    const s = 0.13;
    if (!tray) { B.add(slab(x0, x1, z0, z1, H, -1, s), mat); return; }
    const [a, b, c, d] = tray, y1 = H + 0.2, lip = 0.24;
    B.add(slab(x0, x1, z0, c, H, -1, s), mat); B.add(slab(x0, x1, d, z1, H, -1, s), mat);
    B.add(slab(x0, a, c, d, H, -1, s), mat); B.add(slab(b, x1, c, d, H, -1, s), mat);
    // seam covers a hair above the ceiling plane
    for (const z of [c, d]) for (const [p, q] of [[x0, a], [b, x1]]) B.add(slab(Math.max(p, -W + 0.6), Math.min(q, W - 0.6), z - 0.06, z + 0.06, H + 0.003, -1, s), mat);
    // recess, tucked behind a floating lip that hides the LED strip
    B.add(slab(a - lip, b + lip, c - lip, d + lip, y1, -1, 0.09), mat);
    const h = 0.035;
    B.add(panel([a, H, d], [0, 0, c - d], [0, h, 0]), mat); B.add(panel([b, H, c], [0, 0, d - c], [0, h, 0]), mat);
    B.add(panel([a, H, c], [b - a, 0, 0], [0, h, 0]), mat); B.add(panel([b, H, d], [a - b, 0, 0], [0, h, 0]), mat);
    const A = a - lip, Bx = b + lip, C = c - lip, Dz = d + lip, up = [0, 0.18, 0];
    B.add(panel([A, H + 0.02, Dz], [0, 0, C - Dz], up, 0.09), mat); B.add(panel([Bx, H + 0.02, C], [0, 0, Dz - C], up, 0.09), mat);
    B.add(panel([A, H + 0.02, C], [Bx - A, 0, 0], up, 0.09), mat); B.add(panel([Bx, H + 0.02, Dz], [A - Bx, 0, 0], up, 0.09), mat);
    const o = 0.13, y = H + 0.05, I = 1.0;
    B.strip([a - o, y, c - o], [b + o, y, c - o], [0, 1, 0], I); B.strip([a - o, y, d + o], [b + o, y, d + o], [0, 1, 0], I);
    B.strip([a - o, y, c - o], [a - o, y, d + o], [0, 1, 0], I); B.strip([b + o, y, c - o], [b + o, y, d + o], [0, 1, 0], I);
  });
}

/** Partition between two rooms. axis 'x' => wall lies on x=c running along z. */
function wall(B, axis, c, s0, s1, [matN, probeN], [matP, probeP], doors = [], extra = {}) {
  const t = T / 2, seg = 0.13;
  const P = (s, y, off) => (axis === 'x' ? [c + off, y, s] : [s, y, c + off]);
  const spans = []; let s = s0;
  for (const [a, b, h] of doors) { spans.push([s, a, 0, H]); spans.push([a, b, h, H]); s = b; }
  spans.push([s, s1, 0, H]);
  for (const [sign, mat, probe] of [[-1, matN, probeN], [1, matP, probeP]]) B.in(probe, 'base', () => {
    for (const [a, b, y0, y1] of spans) {
      if (b - a < 0.01) continue;
      // u x v must face `sign` along the wall axis
      const flip = (axis === 'x') === (sign > 0);
      const [p, q] = flip ? [b, a] : [a, b], o = P(p, y0, sign * t), e = P(q, y0, sign * t);
      B.add(panel(o, [e[0] - o[0], 0, e[2] - o[2]], [0, y1 - y0, 0], seg, null, ROW), mat);
      const w = p < q ? 0.02 : -0.02, k = P(p - w, y0, sign * (t - 0.004)), k1 = P(q + w, y0, 0), kd = axis === 'x' ? [0, 0, k1[2] - k[2]] : [k1[0] - k[0], 0, 0]; B.add(panel(k, kd, [0, y1 - y0, 0], 0.5), mat); // backing, so hairline seams never show the sky
      if (y0 === 0 && !extra.noBase) {
        const L = b - a, g = axis === 'x' ? box(0.014, 0.09, L, 0, { seg: 0.15 }) : box(L, 0.09, 0.014, 0, { seg: 0.15 });
        B.add(g, mat === 'taupe' || mat === 'plaster' ? 'ceiling' : mat, ...P((a + b) / 2, 0.045, sign * (t + 0.006)));
      }
    }
  });
  B.in(probeP, 'base', () => {
    // cut line shown in the dollhouse view
    B.add(axis === 'x' ? panel([c - t, H + 0.001, s1], [2 * t, 0, 0], [0, 0, s0 - s1], 0.5) : panel([s0, H + 0.001, c + t], [s1 - s0, 0, 0], [0, 0, -2 * t], 0.5), 'cap');
    for (const [a, b, h] of doors) {
      const j = 0.03, d = T + 0.03;
      for (const q of [a + j / 2, b - j / 2]) B.add(axis === 'x' ? box(d, h, j, 0.003, { grain: 'y', seg: 0.15 }) : box(j, h, d, 0.003, { grain: 'y', seg: 0.15 }), 'oak', ...P(q, h / 2, 0));
      B.add(axis === 'x' ? box(d, j, b - a, 0.003, { grain: 'z', seg: 0.15 }) : box(b - a, j, d, 0.003, { seg: 0.15 }), 'oak', ...P((a + b) / 2, h - j / 2, 0));
    }
  });
}

function downlights(B, probe, pts, I = 12, y = H) {
  B.in(probe, 'ceil', () => {
    for (const [x, z, k = 1] of pts) {
      B.add(lathe([[0.062, 0], [0.05, -0.006], [0.043, 0.0]], 20), 'ceiling', x, y - 0.001, z);
      const g = new Geo(); // small luminous lens, facing down
      const o = g.vert(x, y - 0.0015, z, 0, -1, 0, 0, 0);
      for (let i = 0; i <= 16; i++) { const a = (i / 16) * PI * 2; g.vert(x + 0.043 * Math.cos(a), y - 0.0015, z + 0.043 * Math.sin(a), 0, -1, 0, 0, 0); if (i) g.i.push(o, o + i, o + i + 1); }
      B.add(g, 'glow');
      B.spot(x, y - 0.03, z, I * k);
    }
  });
}

function curtain(B, F, s0, s1, { off = 0.24, amp = 0.05, wave = 0.15, h = H - 0.03 } = {}) {
  // F: evenly sampled facade polyline (0.1 m); s0..s1 in metres along it
  const g = new Geo(), step = 0.022, n = Math.round((s1 - s0) / step), m = 14;
  for (let i = 0; i <= n; i++) {
    const s = s0 + i * step, k = Math.max(1, Math.min(F.length - 2, Math.floor(s / 0.1))), f = s / 0.1 - k;
    const p = [F[k][0] + (F[k + 1][0] - F[k][0]) * f, F[k][1] + (F[k + 1][1] - F[k][1]) * f], N = normalAt(F, k);
    for (let j = 0; j <= m; j++) {
      const y = (j / m) * h, ph = (s / wave) * PI * 2 + 0.7 * noise3(s * 3, y * 0.5, 1);
      const a = amp * (0.75 + 0.35 * noise3(s * 2.1, 5, 0)) * (1 + 0.25 * (1 - j / m)) * Math.sin(ph) - off;
      g.vert(p[0] + N[0] * a, y + 0.012, p[1] + N[1] * a, -N[0], 0, -N[1], s, y);
    }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const o = i * (m + 1) + j; g.quad(o, o + m + 1, o + m + 2, o + 1); }
  B.add(g.smooth(), 'sheer');
}

function shell(B) {
  const fl = 0.075;
  // floors
  B.in('living', 'base', () => { B.add(slab(-W, 3, 'front', 2, 0, 1, fl), 'oakFloor'); B.add(slab(-6.5, 3, 2, BACK, 0, 1, fl), 'oakFloor'); });
  B.in('guest', 'base', () => B.add(slab(-W, -6.5, 2, BACK, 0, 1, 0.1), 'oakFloor'));
  B.in('bed', 'base', () => B.add(slab(3, W, 'front', 0.3, 0, 1, fl), 'oakFloor'));
  B.in('foyer', 'base', () => { B.add(slab(3, 6.5, 0.3, 3.2, 0, 1, 0.1), 'bathTile'); B.add(slab(3, 6.5, 3.2, BACK, 0, 1, 0.1), 'oakFloor'); });
  B.in('bath', 'base', () => B.add(slab(6.5, W, 0.3, BACK, 0, 1, fl), 'bathTile'));
  // ceilings with cove-lit trays
  ceilingWithTray(B, 'living', -W, 3, 'front', 2, [-10.4, -4.0, -4.2, 0.4]);
  ceilingWithTray(B, 'living', -6.5, 3, 2, BACK, null);
  ceilingWithTray(B, 'guest', -W, -6.5, 2, BACK, null);
  ceilingWithTray(B, 'bed', 3, W, 'front', 0.3, [4.4, 10.4, -5.0, -1.3]);
  ceilingWithTray(B, 'foyer', 3, 6.5, 0.3, BACK, null);
  ceilingWithTray(B, 'bath', 6.5, W, 0.3, BACK, [7.9, 12.1, 1.7, 5.6]);

  // partitions
  wall(B, 'x', -6.5, 2, BACK, ['taupe', 'guest'], ['plaster', 'living']);
  wall(B, 'z', 2, -W, -6.5 + T / 2, ['plaster', 'living'], ['plaster', 'guest'], [[-8.3, -7.3, DOOR]]);
  wall(B, 'x', 3, front(3) + 0.04, 0.3, ['plaster', 'living'], ['taupe', 'bed'], [[-1.45, -0.25, DOOR]]);
  wall(B, 'x', 3, 0.3, BACK, ['plaster', 'living'], ['plaster', 'foyer'], [[4.6, 6.2, DOOR]]);
  wall(B, 'z', 0.3, 3, 6.5, ['plaster', 'bed'], ['taupe', 'foyer']);
  wall(B, 'z', 0.3, 6.5, W, ['plaster', 'bed'], ['travertine', 'bath'], [[7.15, 8.35, DOOR]], { noBase: true });
  wall(B, 'x', 6.5, 0.3, BACK, ['plaster', 'foyer'], ['travertine', 'bath'], [], { noBase: true });
  wall(B, 'z', 3.2, 3, 6.5, ['taupe', 'foyer'], ['plaster', 'foyer'], [[3.4, 4.3, DOOR]]);
  // back wall, inner face only: from behind it is culled, which opens up the dollhouse view
  for (const [a, b, m, pr] of [[-W, -6.5, 'plaster', 'guest'], [-6.5, 3, 'plaster', 'living'], [3, 6.5, 'plaster', 'foyer'], [6.5, W, 'travertine', 'bath']])
    B.in(pr, 'base', () => B.add(panel([b, 0, BACK], [a - b, 0, 0], [0, H, 0], 0.13), m));

  // glazing frames
  const F = facade(0.1), every = 24;
  const seg = (i, j, y, h, d) => {
    const a = F[i], b = F[j], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    B.at((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), () => B.add(box(L + 0.004, h, d, 0, { seg: 1 }), 'bronze'));
  };
  for (let i = 0; i < F.length - 1; i += 3) {
    const j = Math.min(F.length - 1, i + 3), m = F[i];
    B.in(roomAt(m[0], m[1]), 'base', () => { seg(i, j, 0.025, 0.05, 0.12); });
    B.in(roomAt(m[0], m[1]), 'ceil', () => { seg(i, j, H - 0.03, 0.06, 0.12); });
  }
  for (let i = 0; i < F.length; i += every) {
    const n = normalAt(F, i), m = F[i];
    B.in(roomAt(m[0], m[1]), 'base', () => B.at(m[0], H / 2, m[1], Math.atan2(n[0], n[1]), () => B.add(box(0.045, H, 0.11, 0.004, { seg: 0.3, k: 1 }), 'bronze')));
  }
  // drapes stacked beside the partitions
  const sOf = (x, z) => { let b = 0, d = 1e9; F.forEach((p, i) => { const q = Math.hypot(p[0] - x, p[1] - z); if (q < d) { d = q; b = i; } }); return b * 0.1; };
  B.in('guest', 'base', () => { curtain(B, F, 0.15, 1.1); curtain(B, F, sOf(-W, 2) - 0.9, sOf(-W, 2) - 0.12); });
  B.in('living', 'base', () => { curtain(B, F, sOf(-W, 2) + 0.15, sOf(-W, 2) + 1.1); curtain(B, F, sOf(3, front(3)) - 1.2, sOf(3, front(3)) - 0.12); });
  B.in('bed', 'base', () => { curtain(B, F, sOf(3, front(3)) + 0.12, sOf(3, front(3)) + 1.35); curtain(B, F, sOf(W, 0.3) - 1.2, sOf(W, 0.3) - 0.12); });

  downlights(B, 'living', [[-11.6, -2.2], [-11.6, 0.9], [-9.2, 1.1], [-6.6, 1.1], [-3.4, 0.9], [-8.6, -5.0], [-6.0, -5.6], [-3.2, -5.9], [1.8, -6.1], [1.9, -3.4], [1.9, -0.6],
    [-1.6, -0.6], [-5.6, 5.4], [-3.6, 5.3], [-1.7, 5.3], [0.4, 5.3], [1.7, 3.2], [1.7, 1.4], [-4.9, 3.1]]);
  downlights(B, 'bed', [[3.75, -5.9, 0.8], [3.9, -2.1, 0.55], [3.9, -5.3, 0.55], [11.4, -1.0], [11.3, -3.0], [8.7, -5.6], [6.4, -6.2], [6.2, -0.6], [8.9, -0.6], [4.0, -0.8]], 8.5);
  downlights(B, 'bath', [[7.2, 6.3, 0.8], [7.2, 1.2], [9.4, 1.05], [11.0, 1.05], [12.5, 2.6, 0.8], [12.5, 5.0, 0.8], [10.2, 6.3], [7.2, 3.3, 1.2]], 9.5);
  downlights(B, 'guest', [[-11.8, 3], [-9.4, 3], [-7.4, 3], [-11.8, 6.1], [-9.4, 6.1], [-7.4, 6.1]], 11);
  downlights(B, 'foyer', [[4.7, 1.0], [4.7, 2.4], [4.0, 4.4], [4.0, 6.1], [5.6, 4.4], [5.6, 6.1]], 11);
}

/* ------------------------------------------------------------- furniture kit */

function legs(B, mat, w, d, h, r = 0.014, splay = 0.03, taper = 0.7) {
  for (const x of [-1, 1]) for (const z of [-1, 1]) B.add(tube([[x * (w / 2 + splay), 0, z * (d / 2 + splay)], [x * w / 2, h / 2, z * d / 2], [x * (w / 2 - splay * 0.3), h, z * (d / 2 - splay * 0.3)]], r * taper, { seg: 3, rad: 8, taper: 1 / taper }), mat);
}
function vase(B, mat, pts, x, y, z) { B.add(lathe(pts, 28, { smooth: true, maxStep: 0.05 }), mat, x, y, z); }
function books(B, x, y, z, ry, list) {
  B.at(x, y, z, ry, () => { let h = 0; list.forEach(([w, t, d, m], i) => { B.at(0, h + t / 2, 0, (i % 2 ? 1 : -1) * 0.06 * i, () => { B.add(box(w, t, d, 0.002, { seg: 0.15, k: 1 }), m); B.add(box(w - 0.008, t * 0.74, d + 0.0006, 0, { seg: 0.2 }), 'paper', 0.003); }); h += t; }); });
}
function bouquet(B, x, y, z, R, n, seed, mats = ['petal', 'petal', 'petalPink']) {
  const r = rng(seed);
  B.at(x, y, z, 0, () => {
    for (let i = 0; i < n; i++) {
      const a = i * 2.399, q = Math.sqrt((i + 0.5) / n), rr = R * (0.045 / 0.17) * (1.3 + r() * 0.8);
      const fx = Math.cos(a) * q * R, fz = Math.sin(a) * q * R, fy = R * (0.95 - q * q * 0.75) + r() * R * 0.25;
      B.add(tube([[fx * 0.1, -R * 0.4, fz * 0.1], [fx * 0.6, fy * 0.4, fz * 0.6], [fx, fy, fz]], 0.0022, { seg: 5, rad: 5 }), 'leaf');
      const fl = new Geo();
      // concentric cupped petals, ranunculus-like
      for (let k = 0; k < 3; k++) for (let j = 0; j < 5 + k * 2; j++) {
        const g = leaf(rr * (0.95 + k * 0.2), rr * (0.8 + k * 0.32), 0.5, -0.45, 3).rot('x', 0.15 + k * 0.42).rot('y', (j / (5 + k * 2)) * PI * 2 + k * 0.5);
        fl.merge(g);
      }
      fl.merge(sphere(rr * 0.36, 8).move(0, rr * 0.35, 0));
      fl.rot('x', q * 0.8).rot('y', PI / 2 - a);
      B.add(fl, mats[i % mats.length], fx, fy, fz);
    }
    for (let i = 0; i < n * 1.6; i++) {
      const a = r() * 6.28, g = leaf(0.03 + r() * 0.02, R * (0.5 + r() * 0.35), 0.3, 0.4, 4).rot('x', 0.7 + r() * 0.7).rot('y', a);
      B.add(g, i % 3 ? 'leaf' : 'olive', Math.cos(a) * R * 0.1, R * 0.15 + r() * R * 0.4, Math.sin(a) * R * 0.1);
    }
  });
}
function planter(B, r, h, mat = 'stoneware') {
  B.add(lathe([[0, 0], [r * 0.72, 0], [r * 0.9, h * 0.25], [r, h * 0.62], [r * 0.93, h * 0.97], [r * 0.88, h], [r * 0.84, h * 0.97], [r * 0.84, h * 0.88]], 32, { smooth: true, maxStep: 0.07 }), mat);
  B.add(lathe([[r * 0.86, h * 0.88], [0, h * 0.9]], 24, { maxStep: 0.06 }), 'soil');
}
function palm(B, x, z, h, seed) {
  const r = rng(seed);
  B.at(x, 0, z, 0, () => {
    planter(B, 0.26, 0.44);
    const N = 15;
    for (let i = 0; i < N; i++) {
      const a = i * 2.399 + r() * 0.4, t = i / N, L = (0.8 + r() * 0.35) * (h - 0.4) * (1 - t * 0.28), out = 0.22 + t * 0.62;
      const P = (s) => { const b = out * s, up = s - 0.52 * out * 1.5 * s * s * s; return [Math.cos(a) * b * L * 0.95, 0.4 + up * L * 0.92, Math.sin(a) * b * L * 0.95]; };
      const stem = []; for (let k = 0; k <= 6; k++) stem.push(P(k / 6));
      B.add(tube(stem, 0.008, { seg: 12, rad: 5, taper: 0.35 }), 'leaf');
      const M = 19;
      for (let k = 0; k < M; k++) for (const s of [-1, 1]) {
        const q = 0.34 + (0.66 * k) / M, p = P(q), p2 = P(q + 0.01), len = L * 0.30 * Math.sin(PI * (0.14 + 0.8 * (k / M))) + 0.04;
        const el = Math.atan2(p2[1] - p[1], Math.hypot(p2[0] - p[0], p2[2] - p[2]));
        // leaflet: grows sideways from the rachis, swept forward and drooping
        const g = leaf(0.030, len, 0.35, 0.35, 3).rot('x', PI / 2).rot('y', s * (PI / 2 - 0.62)).rot('x', -el).rot('y', PI / 2 - a);
        B.add(g, 'leaf', ...p);
      }
    }
  });
}
function oliveTree(B, x, z, h, seed, pr = 0.24) {
  const r = rng(seed);
  B.at(x, 0, z, 0, () => {
    planter(B, pr, pr * 1.75, 'stoneware');
    const base = pr * 1.55, tr = [[0, base, 0], [0.03, h * 0.35, 0.02], [-0.03, h * 0.5, -0.02], [0.01, h * 0.62, 0.01]];
    B.add(tube(tr, 0.024, { seg: 14, rad: 9, taper: 0.7 }), 'bark');
    const tips = [];
    for (let i = 0; i < 11; i++) {
      const a = i * 2.399, s = 0.42 + r() * 0.2, e = [Math.cos(a) * (0.24 + r() * 0.2), h * (0.70 + r() * 0.27), Math.sin(a) * (0.24 + r() * 0.2)], st = [0, h * s, 0];
      const mid = [(st[0] + e[0]) * 0.5 + (r() - 0.5) * 0.1, (st[1] + e[1]) * 0.5 + 0.05, (st[2] + e[2]) * 0.5 + (r() - 0.5) * 0.1];
      B.add(tube([st, mid, e], 0.010, { seg: 8, rad: 5, taper: 0.35 }), 'bark');
      for (let k = 0; k < 7; k++) {
        const t = 0.35 + 0.65 * (k / 6), q = mid.map((m, j) => (t < 0.5 ? st[j] + (m - st[j]) * t * 2 : m + (e[j] - m) * (t - 0.5) * 2));
        tips.push([q, [q[0] + (r() - 0.5) * 0.34, q[1] + 0.04 + r() * 0.2, q[2] + (r() - 0.5) * 0.34]]);
      }
    }
    for (const [a, b] of tips) {
      B.add(tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.02, (a[2] + b[2]) / 2], b], 0.0028, { seg: 3, rad: 4 }), 'bark');
      for (let k = 0; k < 13; k++) {
        const t = 0.15 + 0.9 * (k / 12);
        const g = leaf(0.017 + r() * 0.006, 0.055 + r() * 0.028, 0.15, 0.2, 2).rot('x', 0.4 + r() * 1.3).rot('y', r() * 6.28);
        B.add(g, 'olive', a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
      }
    }
  });
}
function tableLamp(B, x, y, z, I = 1.5, s = 1) {
  B.at(x, y, z, 0, () => {
    vase(B, 'stoneware', [[0, 0], [0.055 * s, 0], [0.085 * s, 0.05 * s], [0.095 * s, 0.11 * s], [0.07 * s, 0.18 * s], [0.028 * s, 0.215 * s], [0.018 * s, 0.24 * s], [0, 0.24 * s]], 0, 0, 0);
    B.add(cyl(0.006, 0.1 * s), 'brass', 0, 0.23 * s);
    B.add(lathe([[0.15 * s, 0.27 * s], [0.12 * s, 0.47 * s]], 32), 'shade');
    B.bulb(0, 0.37 * s, 0, I, 0.09);
  });
}
function art(B, mat, w, h, x, y, z, ry, frame = 'oak') {
  B.at(x, y, z, ry, () => {
    const f = 0.022;
    B.add(panel([-w / 2, -h / 2, 0.018], [w, 0, 0], [0, h, 0], 0.15, [0, 0, 1, 1]), mat);
    for (const s of [-1, 1]) { B.add(box(f, h + 2 * f, 0.045, 0.002, { grain: 'y' }), frame, s * (w / 2 + f / 2), 0, 0.022); B.add(box(w, f, 0.045, 0.002), frame, 0, s * (h / 2 + f / 2), 0.022); }
    B.spot(0, H - y - 0.06, 0.95, 9, { d: [0, -0.80, -0.6], outer: 0.80, inner: 0.93 });
  });
}
function lounge(B, fabric, legMat = 'walnut') {
  // sculptural barrel chair, facing +z
  const R = 0.36;
  const shell = box(R * PI * 1.18, 0.52, 0.12, 0.058, { k: 4, seg: 0.05 }).map((p) => { const t = Math.abs(p[0]) / (R * PI * 0.59); p[1] += (1 - t * t) * 0.05 * (p[1] > 0 ? 1 : 0) - t * t * 0.07 * (p[1] > 0 ? 1 : 0); }).bend(R).rot('y', PI).smooth();
  B.add(shell, fabric, 0, 0.45, 0);
  B.add(lathe([[0, 0.17], [0.30, 0.17], [0.34, 0.20], [0.35, 0.30], [0.33, 0.38], [0.27, 0.425], [0, 0.44]], 36, { smooth: true, maxStep: 0.05 }), fabric, 0, 0, 0.03);
  legs(B, legMat, 0.40, 0.40, 0.19, 0.018, 0.02);
  B.at(0.02, 0.60, -0.10, 0.12, () => B.add(pillow(0.42, 0.30, 0.13, 3).rot('x', -0.22), 'linen'));
}
function diningChair(B, fabric = 'boucle', wood = 'walnut') { // facing +z
  B.add(box(0.48, 0.09, 0.46, 0.042, { k: 3, seg: 0.07 }).map((p) => { if (p[1] > 0) p[1] += 0.012 * (1 - (p[0] / 0.24) ** 2); }).smooth(), fabric, 0, 0.445, 0.01);
  B.add(box(0.66, 0.27, 0.055, 0.026, { k: 3, seg: 0.05 }).bend(0.27).rot('y', PI).smooth(), fabric, 0, 0.71, 0.03);
  for (const s of [-1, 1]) {
    B.add(tube([[s * 0.20, 0, 0.20], [s * 0.205, 0.22, 0.19], [s * 0.21, 0.41, 0.18]], 0.012, { seg: 4, rad: 8, taper: 1.3 }), wood);
    B.add(tube([[s * 0.19, 0, -0.24], [s * 0.20, 0.42, -0.19], [s * 0.19, 0.78, -0.20]], 0.012, { seg: 8, rad: 8, taper: 1.1 }), wood);
  }
  B.add(box(0.42, 0.03, 0.02, 0.004), wood, 0, 0.39, 0.18); B.add(box(0.42, 0.03, 0.02, 0.004), wood, 0, 0.39, -0.19);
}
function stool(B) { // facing +z
  B.add(box(0.42, 0.08, 0.40, 0.038, { k: 3, seg: 0.07 }).smooth(), 'boucle', 0, 0.665, 0);
  B.add(box(0.62, 0.20, 0.045, 0.021, { k: 3, seg: 0.05 }).bend(0.235).rot('y', PI).smooth(), 'boucle', 0, 0.85, 0.02);
  for (const s of [-1, 1]) {
    B.add(tube([[s * 0.21, 0, 0.19], [s * 0.18, 0.62, 0.15]], 0.011, { seg: 3, rad: 8, taper: 1.2 }), 'walnut');
    B.add(tube([[s * 0.21, 0, -0.20], [s * 0.19, 0.62, -0.17], [s * 0.175, 0.86, -0.17]], 0.011, { seg: 6, rad: 8, taper: 1.2 }), 'walnut');
    B.add(box(0.012, 0.012, 0.33, 0.003), 'brass', s * 0.198, 0.24, 0);
  }
  B.add(box(0.39, 0.014, 0.014, 0.003), 'brass', 0, 0.24, 0.17);
}
function bed(B, w, headboard) { // head at z=0, extends +z
  B.add(box(w + 0.34, 0.16, 2.28, 0.02), 'oak', 0, 0.20, 1.18);
  B.add(box(w - 0.1, 0.12, 1.9, 0.01), 'black', 0, 0.06, 1.1);
  B.add(box(w, 0.26, 2.05, 0.07, { k: 4 }), 'linenWhite', 0, 0.41, 1.15);
  const N = (x, y, z) => noise3(x, y, z);
  const duvet = box(w + 0.13, 0.36, 1.62, 0.10, { k: 5, seg: 0.045 }).map((p, n) => {
    const side = Math.max(Math.abs(n[0]), Math.max(0, n[2])), low = Math.max(0, 0.18 - p[1]) / 0.36;
    const along = Math.abs(n[0]) > Math.abs(n[2]) ? p[2] : p[0];
    const wave = Math.sin(along * 21 + 2.2 * N(along * 3, 2, p[0] > 0 ? 1 : 4)) * 0.020 * low * side;
    const top = n[1] > 0.5 ? 0.012 * N(p[0] * 3.1, p[2] * 2.6, 3) + 0.007 * N(p[0] * 8 + p[2] * 5, p[2] * 4, 9) : 0;
    p[0] += n[0] * wave; p[2] += n[2] * wave; p[1] += top;
  }).smooth();
  B.add(duvet, 'linenWhite', 0, 0.415, 1.42);
  // turned-down fold
  B.add(box(w + 0.15, 0.085, 0.42, 0.04, { k: 4, seg: 0.05 }).map((p) => { p[1] += 0.008 * N(p[0] * 4, p[2] * 6, 1); }).smooth(), 'linen', 0, 0.625, 0.80);
  // chunky throw across the foot
  const thr = box(w + 0.20, 0.40, 0.62, 0.10, { k: 5, seg: 0.04 }).map((p, n) => {
    const low = Math.max(0, 0.2 - p[1]) / 0.4;
    p[2] += 0.035 * N(p[0] * 1.6, 1, 2) + 0.03 * low * N(p[2] * 5, p[0], 5); p[0] += n[0] * 0.022 * low * Math.sin(p[2] * 26); p[1] += n[1] > 0.5 ? 0.012 * N(p[0] * 5, p[2] * 7, 4) : 0;
  }).smooth();
  B.add(thr, 'knit', 0, 0.417, 1.86);
  // pillows leaning on the headboard
  const pl = (x, y, z, pw, ph, t, tilt, m, s, ry = 0) => B.at(x, y, z, ry, () => B.add(pillow(pw, ph, t, s).rot('x', -tilt), m));
  const q = w / 4;
  pl(-q, 0.80, 0.20, 0.72, 0.56, 0.20, 0.28, 'linen', 1); pl(q, 0.80, 0.20, 0.72, 0.56, 0.20, 0.28, 'linen', 2);
  pl(-q, 0.74, 0.38, 0.74, 0.48, 0.20, 0.46, 'linenWhite', 3); pl(q, 0.74, 0.38, 0.74, 0.48, 0.20, 0.46, 'linenWhite', 4);
  pl(-q * 0.9, 0.725, 0.55, 0.48, 0.44, 0.17, 0.52, 'boucleTan', 5, 0.08); pl(q * 0.95, 0.725, 0.55, 0.48, 0.44, 0.17, 0.52, 'boucleTan', 6, -0.07);
  pl(0.02, 0.715, 0.70, 0.74, 0.30, 0.15, 0.56, 'linenDark', 7, 0.03);
  if (headboard) {
    const n = Math.round(headboard / 0.26), cw = headboard / n;
    for (let i = 0; i < n; i++) B.add(box(cw - 0.004, 1.12, 0.09, 0.04, { k: 3, seg: 0.09 }), 'linen', (i - (n - 1) / 2) * cw, 0.62, 0.02);
  }
}
function nightstand(B, x, w = 0.62) {
  B.at(x, 0, 0.23, 0, () => {
    B.add(box(w, 0.045, 0.44, 0.006), 'oak', 0, 0.575, 0); B.add(box(w, 0.03, 0.44, 0.006), 'oak', 0, 0.355, 0);
    for (const s of [-1, 1]) B.add(box(0.03, 0.2, 0.44, 0.004, { grain: 'z' }), 'oak', s * (w / 2 - 0.015), 0.463, 0);
    B.add(box(w - 0.07, 0.165, 0.02, 0.003), 'oak', 0, 0.462, 0.195); B.add(box(0.16, 0.008, 0.016, 0.003), 'brass', 0, 0.50, 0.212);
    B.strip([-w / 2 + 0.04, 0.335, -0.1], [w / 2 - 0.04, 0.335, -0.1], [0, -1, 0], 0.55);
  });
}

/* ------------------------------------------------------------------ living */

function living(B) {
  const cx = -7.5, cz = -1.9;
  B.add(lathe([[3.1, 0], [3.1, 0.012], [3.085, 0.018], [0, 0.018]], 96, { maxStep: 0.09 }), 'rug', cx + 0.1, 0.001, cz);
  B.at(cx, 0.018, cz, 1.36, () => { // curved sectional
    const R = 2.12, A = 2.75, L = R * A, n = 5, C = L / n;
    B.add(box(L - 0.16, 0.06, 0.86, 0.02, { seg: 0.1 }).bend(R), 'walnut', 0, 0.04, 0);
    B.add(box(L, 0.29, 1.02, 0.11, { k: 5, seg: 0.09 }).bend(R), 'boucle', 0, 0.21, 0);
    B.add(box(L - 0.25, 0.56, 0.27, 0.125, { k: 5, seg: 0.08 }).map((p) => { p[2] += p[1] * 0.12; }).bend(R).smooth(), 'boucle', 0, 0.545, 0.365);
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * C;
      B.add(box(C - 0.012, 0.19, 0.80, 0.075, { k: 5, seg: 0.07 }).map((p) => { if (p[1] > 0) p[1] += 0.018 * (1 - (p[0] / C * 2) ** 2) * (1 - (p[2] / 0.4) ** 2); p[0] += o; p[2] -= 0.10; }).bend(R).smooth(), 'boucle', 0, 0.425, 0);
    }
    const cushion = (a, w, h, t, tilt, m, s) => B.at(Math.sin(a) * (R + 0.10), 0.52 + h / 2, Math.cos(a) * (R + 0.10), a + PI + (s % 2 ? 0.12 : -0.1), () => B.add(pillow(w, h, t, s).rot('x', -tilt), m));
    cushion(-1.18, 0.54, 0.50, 0.19, 0.26, 'linenDark', 11); cushion(-0.97, 0.46, 0.42, 0.17, 0.34, 'linen', 12);
    cushion(-0.12, 0.62, 0.36, 0.17, 0.30, 'boucleTan', 13);
    cushion(0.80, 0.50, 0.48, 0.18, 0.26, 'linen', 14); cushion(1.02, 0.56, 0.50, 0.19, 0.24, 'boucleTan', 15); cushion(1.18, 0.42, 0.38, 0.16, 0.36, 'linenBlue', 16);
    // casual throw over one end
    B.add(box(0.50, 0.03, 0.98, 0.012, { k: 2, seg: 0.04 }).map((p) => { p[0] += 1.0 * R + 0.02 * noise3(p[2] * 4, 0, 1); p[1] += 0.015 * noise3(p[0] * 9, p[2] * 7, 2) - Math.max(0, -p[2] - 0.40) ** 1 * 2.4; p[2] = Math.max(p[2], -0.44) - 0.06; }).bend(R).smooth(), 'knit', 0, 0.558, 0);
  });
  // travertine drum table + low marble companion
  B.at(cx - 0.05, 0.018, cz - 0.02, 0, () => {
    B.add(lathe([[0, 0.27], [0.545, 0.27], [0.565, 0.285], [0.565, 0.355], [0.55, 0.37], [0, 0.37]], 64, { maxStep: 0.07 }), 'travertine');
    for (let i = 0; i < 3; i++) B.at(0, 0, 0, (i / 3) * PI * 2 + 0.5, () => B.add(cyl(0.12, 0.275, { seg: 26, bevel: 0.01 }), 'travertine', 0, 0, 0.30));
    books(B, -0.24, 0.37, 0.16, 0.5, [[0.33, 0.032, 0.25, 'linenDark'], [0.28, 0.026, 0.21, 'paper']]);
    B.add(lathe([[0, 0], [0.05, 0.002], [0.085, 0.022], [0.09, 0.03], [0.08, 0.026], [0.045, 0.01], [0, 0.008]], 24, { smooth: true }), 'brass', -0.24, 0.43, 0.16);
    vase(B, 'ceramic', [[0, 0], [0.06, 0], [0.105, 0.05], [0.112, 0.10], [0.085, 0.165], [0.06, 0.19], [0.064, 0.205], [0.054, 0.20], [0.05, 0.17]], 0.13, 0.37, -0.10);
    bouquet(B, 0.13, 0.58, -0.10, 0.20, 24, 5);
    B.add(cyl(0.035, 0.07, { seg: 18 }), 'stoneware', 0.30, 0.37, 0.22); B.add(sphere(0.012, 8, 1.6), 'flame', 0.30, 0.455, 0.22);
  });
  B.at(cx - 0.88, 0.018, cz + 0.52, 0, () => {
    B.add(lathe([[0, 0.40], [0.26, 0.40], [0.27, 0.41], [0.27, 0.425], [0.26, 0.435], [0, 0.435]], 40, { maxStep: 0.07 }), 'marble');
    B.add(lathe([[0, 0], [0.17, 0], [0.17, 0.012], [0.03, 0.03], [0.022, 0.06], [0.022, 0.40]], 28), 'brass');
    vase(B, 'clay', [[0, 0], [0.045, 0], [0.06, 0.03], [0.05, 0.075], [0.043, 0.075], [0.05, 0.03]], 0.05, 0.435, 0.02);
  });
  // accent chair + arc reading lamp by the glass
  B.at(-7.75, 0, -5.25, 0.10, () => { lounge(B, 'boucleTan'); });
  B.at(-6.75, 0, -5.80, -1.15, () => {
    B.add(cyl(0.15, 0.025, { seg: 32 }), 'marble');
    B.add(tube([[0, 0.02, 0], [0, 0.9, 0], [0.0, 1.48, 0.03], [0.05, 1.74, 0.20], [0.10, 1.76, 0.42], [0.12, 1.66, 0.56]], 0.0095, { seg: 40, rad: 10 }), 'brass');
    B.at(0.12, 1.47, 0.57, 0, () => { B.add(lathe([[0.17, 0], [0.155, 0.07], [0.10, 0.15], [0.03, 0.19], [0, 0.19]], 32, { smooth: true, maxStep: 0.04 }), 'brass'); B.add(lathe([[0, 0.012], [0.16, 0.006]], 28).map((p, n) => { n[1] = -1; n[0] = n[2] = 0; }), 'glowSoft'); });
    B.spot(0.12, 1.44, 0.57, 5.5, { outer: 0.25, inner: 0.7, r: 0.12 }); B.bulb(0.12, 1.56, 0.57, 0.25, 0.05);
  });
  B.at(-8.62, 0, -5.15, 0, () => { // side table
    B.add(lathe([[0, 0], [0.13, 0], [0.10, 0.04], [0.055, 0.20], [0.055, 0.30], [0.12, 0.45], [0.21, 0.485], [0.215, 0.50], [0, 0.505]], 32, { smooth: false }), 'walnut');
    books(B, 0, 0.505, 0, 0.3, [[0.22, 0.03, 0.16, 'linenBlue'], [0.2, 0.024, 0.15, 'linen']]);
  });
  oliveTree(B, 2.15, -6.25, 2.35, 21, 0.27);
  // travertine media wall with ribbon fire on the guest-room partition
  B.at(-10.7, 0, 2 - T / 2, PI, () => {
    B.add(box(3.6, 2.99, 0.10, 0.004), 'travertine', 0, 1.495, 0.05);
    B.add(box(3.9, 0.10, 0.46, 0.01), 'travertine', 0, 0.30, 0.23);
    B.add(box(2.0, 0.30, 0.02, 0), 'blackGlass', 0, 0.62, 0.105);
    const r = rng(4); for (let i = 0; i < 46; i++) B.add(leaf(0.035, 0.07 + r() * 0.12, 0, 0, 3), 'flame', -0.92 + i * 0.041, 0.485, 0.118 + r() * 0.012);
    B.lights.push({ t: 2, a: B.pt(-0.9, 0.56, 0.14), b: B.pt(0.9, 0.56, 0.14), n: B.dir(0, 0, 1), I: 1.1, c: [1, 0.48, 0.17] });
    art(B, 'art1', 1.9, 1.05, 0, 1.68, 0.10, 0);
    vase(B, 'clay', [[0, 0], [0.09, 0], [0.13, 0.12], [0.10, 0.26], [0.05, 0.32], [0.06, 0.34], [0.045, 0.33]], 1.55, 0.35, 0.22);
    books(B, -1.5, 0.35, 0.24, 0.1, [[0.34, 0.035, 0.26, 'paper'], [0.3, 0.03, 0.22, 'linenBlue'], [0.27, 0.028, 0.2, 'linen']]);
  });
}

function dining(B) {
  B.at(-0.75, 0, -3.75, 0, () => {
    B.add(box(3.9, 0.014, 3.0, 0.005, { seg: 0.09 }), 'rug', 0, 0.008, 0);
    const y = 0.015;
    // racetrack oak top
    const top = box(2.8, 0.045, 1.08, 0.016, { k: 3, seg: 0.09 }).map((p) => { const e = Math.max(0, Math.abs(p[0]) - 0.95) / 0.45; p[2] *= Math.sqrt(1 - 0.62 * e * e); });
    B.add(top.smooth(), 'oak', 0, y + 0.735, 0);
    for (const s of [-1, 1]) B.add(lathe([[0, 0], [0.27, 0], [0.275, 0.02], [0.19, 0.30], [0.17, 0.45], [0.23, 0.70], [0.24, 0.712], [0, 0.713]], 36, { smooth: false, maxStep: 0.09 }), 'oak', s * 0.72, y, 0);
    for (let i = -1; i <= 1; i++) for (const s of [-1, 1]) B.at(i * 0.80, y, s * 0.80, s > 0 ? PI : 0, () => diningChair(B));
    // tablescape
    vase(B, 'clay', [[0, 0], [0.06, 0], [0.10, 0.06], [0.11, 0.13], [0.07, 0.22], [0.035, 0.27], [0.042, 0.30], [0.03, 0.29]], 0.08, y + 0.757, 0);
    const r = rng(9);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, e = [Math.cos(a) * 0.24, 0.55 + r() * 0.25, Math.sin(a) * 0.2]; B.at(0.08, y + 1.0, 0, 0, () => { B.add(tube([[0, 0, 0], [e[0] * 0.3, e[1] * 0.5, e[2] * 0.3], e], 0.003, { seg: 6, rad: 5 }), 'bark'); for (let k = 0; k < 11; k++) { const t = 0.35 + 0.065 * k; B.add(leaf(0.026, 0.07, 0.2, 0.2, 2).rot('x', 0.5 + r()).rot('y', r() * 6.28), 'olive', e[0] * t * t, e[1] * t, e[2] * t * t); } }); }
    for (let i = -1; i <= 1; i++) for (const s of [-1, 1]) B.at(i * 0.80, y + 0.758, s * 0.36, 0, () => {
      B.add(lathe([[0, 0], [0.10, 0.002], [0.135, 0.012], [0.137, 0.015], [0.10, 0.007], [0, 0.005]], 30, { smooth: true }), 'stoneware');
      B.add(lathe([[0, 0.007], [0.07, 0.008], [0.098, 0.018], [0.10, 0.02], [0.07, 0.012], [0, 0.011]], 28, { smooth: true }), 'ceramic');
      B.add(lathe([[0.03, 0], [0.004, 0.004], [0.004, 0.09], [0.03, 0.12], [0.042, 0.16], [0.036, 0.21]], 18, { smooth: true }), 'glass', 0.17, 0, -s * 0.10);
    });
  });
  B.in('living', 'ceil', () => B.at(-0.75, 0, -3.75, 0, () => { // linear globe chandelier
    B.add(box(1.9, 0.022, 0.022, 0.004), 'brass', 0, 2.12, 0);
    for (const s of [-1, 1]) B.add(cyl(0.004, H - 2.12, { seg: 6 }), 'brass', s * 0.6, 2.12, 0);
    B.add(box(1.4, 0.03, 0.08, 0.004), 'brass', 0, H - 0.015, 0);
    for (let i = 0; i < 6; i++) { const x = -0.875 + i * 0.35, y = i % 2 ? 2.23 : 1.98; B.add(sphere(0.075, 22), 'glowSoft', x, y, 0); B.add(cyl(0.012, 0.05, { seg: 10 }), 'brass', x, i % 2 ? 2.12 : 2.06, 0); B.bulb(x, y, 0, 1.0, 0.075); }
    B.spot(-0.5, 2.0, 0, 5, { outer: 0.5, inner: 0.9 }); B.spot(0.5, 2.0, 0, 5, { outer: 0.5, inner: 0.9 });
  }));
}

function kitchen(B) {
  // island with waterfall ends
  B.at(-1.7, 0, 3.45, 0, () => {
    const L = 3.5, D = 1.15, h = 0.93;
    B.add(box(L, 0.055, D, 0.005, { seg: 0.11, uv: [3, 1] }), 'marble', 0, h - 0.027, 0);
    for (const s of [-1, 1]) B.add(box(0.055, h - 0.055, D, 0.004, { grain: 'z', uv: [s, 0.4] }), 'marble', s * (L / 2 - 0.0275), (h - 0.055) / 2, 0);
    B.add(box(L - 0.12, h - 0.16, D - 0.42, 0.003, { grain: 'y' }), 'oak', 0, 0.10 + (h - 0.16) / 2, 0.19);
    for (let i = 0; i < 26; i++) B.add(box(0.06, h - 0.16, 0.018, 0.004, { grain: 'y', k: 1, uv: [i * 0.31, 0] }), 'oak', -L / 2 + 0.17 + i * 0.1265, 0.10 + (h - 0.16) / 2, -0.185);
    B.add(box(L - 0.2, 0.1, D - 0.5, 0), 'black', 0, 0.05, 0.19);
    B.add(box(L - 0.14, 0.010, 0.014, 0), 'glow', 0, h - 0.066, -0.36); B.strip([-L / 2 + 0.1, h - 0.075, -0.36], [L / 2 - 0.1, h - 0.075, -0.36], [0, -1, 0.0], 0.9);
    // undermount sink + gooseneck tap
    B.add(box(0.72, 0.012, 0.42, 0.004), 'black', 0.55, h + 0.0005, 0.24);
    B.at(0.55, h, 0.50, PI, () => { B.add(cyl(0.024, 0.05), 'brass'); B.add(tube([[0, 0, 0], [0, 0.26, 0], [0, 0.36, 0.05], [0, 0.40, 0.13], [0, 0.35, 0.21], [0, 0.27, 0.22]], 0.011, { seg: 28, rad: 10 }), 'brass'); B.add(box(0.06, 0.01, 0.012, 0.003), 'brass', 0.05, 0.05); });
    // styling
    B.at(-0.75, h, 0.05, 0, () => {
      B.add(lathe([[0, 0], [0.07, 0], [0.14, 0.04], [0.19, 0.085], [0.185, 0.09], [0.13, 0.05], [0, 0.02]], 32, { smooth: true }), 'stoneware');
      const r = rng(8); for (let i = 0; i < 8; i++) B.add(sphere(0.036, 14, 0.94), 'fruit', Math.cos(i * 2.4) * 0.07 * (i > 5 ? 0.3 : 1), 0.07 + (i > 5 ? 0.05 : 0) + r() * 0.01, Math.sin(i * 2.4) * 0.07 * (i > 5 ? 0.3 : 1));
    });
    B.at(-0.05, h, 0.16, 0.2, () => { B.add(box(0.46, 0.025, 0.28, 0.01), 'walnut', 0, 0.0125); });
    vase(B, 'glass', [[0.05, 0], [0.06, 0.02], [0.055, 0.2], [0.065, 0.27]], 1.25, h, -0.05);
    B.at(1.25, h + 0.12, -0.05, 0, () => { const r = rng(31); for (let i = 0; i < 7; i++) { const a = i * 2.4, e = [Math.cos(a) * 0.2, 0.40 + r() * 0.2, Math.sin(a) * 0.2]; B.add(tube([[0, -0.1, 0], [e[0] * 0.25, e[1] * 0.5, e[2] * 0.25], e], 0.003, { seg: 6, rad: 5 }), 'bark'); for (let k = 0; k < 12; k++) { const t = 0.4 + k * 0.055; B.add(leaf(0.045, 0.085, 0.2, 0.2, 2).rot('x', 0.6 + r()).rot('y', r() * 6.28), 'leaf', e[0] * t * t, e[1] * t, e[2] * t * t); } } });
  });
  for (let i = 0; i < 4; i++) B.at(-1.7 - 1.2 + i * 0.8, 0, 2.62, i === 2 ? 0.18 : 0, () => stool(B));
  B.in('living', 'ceil', () => { for (let i = 0; i < 3; i++) { const x = -1.7 - 1.05 + i * 1.05; // pendants
    B.add(cyl(0.004, H - 2.1, { seg: 6 }), 'brass', x, 2.1, 3.45); B.add(cyl(0.05, 0.02), 'brass', x, H - 0.02, 3.45);
    B.add(lathe([[0.135, 1.80], [0.13, 1.86], [0.075, 1.98], [0.03, 2.09], [0.018, 2.12], [0, 2.12]], 30, { smooth: true, maxStep: 0.04 }), 'brass', x, 0, 3.45);
    B.add(lathe([[0, 0], [0.128, 0]], 26).map((p, n) => { n[1] = -1; n[0] = n[2] = 0; }), 'glowSoft', x, 1.812, 3.45); B.spot(x, 1.79, 3.45, 5.5, { outer: 0.35, inner: 0.8, r: 0.09 }); } });

  // back run. local frame faces -z
  B.at(0, 0, BACK, PI, () => { // local x = -world x
    const x0 = -2.9, x1 = 5.3, L = x1 - x0, m = (x0 + x1) / 2, h = 0.92;
    B.add(box(L, 0.10, 0.52, 0), 'black', m, 0.05, 0.27);
    B.add(box(L, 0.04, 0.655, 0.004, { uv: [0.4, 2] }), 'marble', m, h - 0.02, 0.328);
    const n = 13, w = L / n;
    B.add(box(L, 0.78, 0.58, 0), 'walnut', m, 0.49, 0.29);
    for (let i = 0; i < n; i++) {
      const x = x0 + w * (i + 0.5);
      if (i % 3 === 1) for (let j = 0; j < 3; j++) B.add(box(w - 0.006, 0.247, 0.022, 0.002, { uv: [i * 0.37, j * 0.6] }), 'oak', x, 0.235 + j * 0.254, 0.593);
      else B.add(box(w - 0.006, 0.755, 0.022, 0.002, { grain: 'y', uv: [0, i * 0.43] }), 'oak', x, 0.489, 0.593);
    }
    B.add(box(L, 0.012, 0.012, 0), 'brass', m, 0.873, 0.60);
    B.in('living', 'ceil', () => B.add(box(L, 0.62, 0.02, 0, { uv: [1.2, 0.2], seg: 0.09 }), 'marble', m, h + 0.31, 0.012));
    // uppers with recessed LED, broken by a plaster hood
    const hood = 1.7, up = (a, b) => {
      const LL = b - a, k = Math.round(LL / 0.62), q = LL / k;
      B.add(box(LL, 0.86, 0.33, 0), 'walnut', (a + b) / 2, 1.97, 0.165);
      for (let i = 0; i < k; i++) B.add(box(q - 0.005, 0.90, 0.02, 0.002, { grain: 'y', uv: [0.3, i * 0.51 + a] }), 'oak', a + q * (i + 0.5), 1.96, 0.341);
      B.add(box(LL - 0.06, 0.008, 0.02, 0), 'glow', (a + b) / 2, 1.535, 0.20);
      B.strip([a + 0.05, 1.525, 0.20], [b - 0.05, 1.525, 0.20], [0, -1, 0], 1.35);
      B.strip([a + 0.05, 2.43, 0.12], [b - 0.05, 2.43, 0.12], [0, 1, 0], 1.0);
    };
    B.in('living', 'ceil', () => { up(x0, hood - 0.62); up(hood + 0.62, x1);
    B.add(box(1.24, 0.12, 0.52, 0.004), 'plaster', hood, 1.62, 0.26); B.add(box(0.95, 1.34, 0.40, 0.004), 'plaster', hood, 2.33, 0.20);
    B.add(box(0.9, 0.006, 0.05, 0), 'glow', hood, 1.557, 0.27); B.strip([hood - 0.45, 1.55, 0.27], [hood + 0.45, 1.55, 0.27], [0, -1, 0], 1.3); });
    B.add(box(0.92, 0.008, 0.52, 0.003), 'blackGlass', hood, h + 0.004, 0.33);
    // counter styling
    B.at(0.1, h, 0.25, 0, () => { B.at(0, 0, 0, 0, () => B.add(box(0.30, 0.42, 0.02, 0.008, { grain: 'y' }).rot('x', -0.14), 'walnut', 0, 0.21, -0.10)); vase(B, 'ceramic', [[0, 0], [0.06, 0], [0.075, 0.05], [0.07, 0.14], [0.05, 0.17], [0.043, 0.165]], 0.28, 0, 0.02); vase(B, 'clay', [[0, 0], [0.045, 0], [0.05, 0.06], [0.048, 0.10], [0.04, 0.10]], 0.45, 0, 0.05); });
    B.at(3.9, h, 0.27, 0, () => { B.add(box(0.30, 0.33, 0.32, 0.02), 'steel', 0, 0.175, 0); B.add(box(0.26, 0.08, 0.02, 0.004), 'black', 0, 0.27, 0.16); B.add(cyl(0.02, 0.05), 'black', 0, 0.12, 0.15); });
    B.at(-2.2, h, 0.26, 0, () => { vase(B, 'stoneware', [[0, 0], [0.07, 0], [0.11, 0.09], [0.10, 0.17], [0.05, 0.24], [0.055, 0.26], [0.04, 0.25]], 0, 0, 0); books(B, 0.36, 0, 0, 0, [[0.27, 0.03, 0.2, 'linen'], [0.25, 0.028, 0.19, 'linenDark']]); });
    // integrated fridge column
    B.in('living', 'ceil', () => {
    B.add(box(1.12, 2.55, 0.62, 0.003, { grain: 'y' }), 'black', 5.87, 1.275, 0.31);
    for (const s of [0, 1]) { B.add(box(0.553, 2.43, 0.022, 0.002, { grain: 'y', uv: [0.2, s * 0.6] }), 'oak', 5.59 + s * 0.56, 1.32, 0.63); B.add(box(0.012, 0.9, 0.022, 0.004), 'brass', 5.83 + s * 0.08, 1.35, 0.655); }
    });
  });
  // tall oven wall against the bedroom partition, facing the lounge
  B.at(3 - T / 2, 0, 2.55, -PI / 2, () => { // local x -> +z world
    const L = 3.3, D = 0.60, n = 5, w = L / n;
    B.add(box(L, 2.56, D - 0.03, 0.002), 'black', 0, 1.28, D / 2 - 0.015);
    for (let i = 0; i < n; i++) {
      const x = -L / 2 + w * (i + 0.5);
      if (i === 1 || i === 2) {
        B.add(box(w - 0.006, 0.70, 0.022, 0.002, { grain: 'y', uv: [0, i * 0.43] }), 'oak', x, 0.46, D); B.add(box(w - 0.006, 0.60, 0.022, 0.002, { grain: 'y', uv: [0.7, i * 0.43] }), 'oak', x, 2.25, D);
        for (const [y, hh] of [[1.12, 0.59], [1.68, 0.50]]) { B.add(box(w - 0.02, hh, 0.02, 0.003), 'blackGlass', x, y, D); B.add(box(w - 0.12, 0.014, 0.03, 0.004), 'brass', x, y + hh / 2 - 0.06, D + 0.028); }
      } else if (i === 4) { // lit display niche
        B.add(box(w - 0.006, 0.80, 0.022, 0.002, { grain: 'y', uv: [0, 1.9] }), 'oak', x, 0.51, D); B.add(box(w - 0.006, 0.42, 0.022, 0.002, { grain: 'y', uv: [0.5, 1.9] }), 'oak', x, 2.34, D);
        B.add(box(w - 0.03, 1.2, 0.012, 0, { grain: 'y' }), 'oak', x, 1.52, D + 0.0);
        for (const y of [0.925, 1.32, 1.72, 2.115]) B.add(box(w - 0.02, 0.022, 0.24, 0.002), 'oak', x, y, D + 0.115);
        for (const s of [-1, 1]) B.add(box(0.02, 1.21, 0.24, 0.002, { grain: 'y' }), 'oak', x + s * (w / 2 - 0.012), 1.52, D + 0.115);
        for (const y of [1.306, 1.706, 2.10]) { B.add(box(w - 0.08, 0.006, 0.012, 0), 'glow', x, y, D + 0.03); B.strip([x - 0.27, y - 0.008, D + 0.03], [x + 0.27, y - 0.008, D + 0.03], [0, -1, 0], 0.65); }
        vase(B, 'ceramic', [[0, 0], [0.05, 0], [0.07, 0.08], [0.03, 0.2], [0.035, 0.22], [0.025, 0.21]], x - 0.12, 0.936, D + 0.13); vase(B, 'clay', [[0, 0], [0.05, 0], [0.09, 0.05], [0.07, 0.11], [0.06, 0.11]], x + 0.12, 0.936, D + 0.13);
        books(B, x, 1.331, D + 0.12, 0, [[0.26, 0.03, 0.18, 'linen'], [0.24, 0.028, 0.17, 'linenBlue'], [0.22, 0.026, 0.16, 'paper']]); vase(B, 'stoneware', [[0, 0], [0.06, 0], [0.09, 0.1], [0.05, 0.19], [0.055, 0.2], [0.04, 0.19]], x + 0.04, 1.731, D + 0.13);
      } else B.add(box(w - 0.006, 2.43, 0.022, 0.002, { grain: 'y', uv: [0, i * 0.43] }), 'oak', x, 1.33, D);
      if (i !== 4) B.add(box(0.012, 0.55, 0.02, 0.003), 'brass', x + (i % 2 ? -1 : 1) * (w / 2 - 0.05), i === 1 || i === 2 ? 0.5 : 1.2, D + 0.022);
    }
    B.strip([-L / 2, 2.6, 0.3], [L / 2, 2.6, 0.3], [0, 1, 0], 1.0);
  });
}

/* ---------------------------------------------------------------- bedroom */

function bedroom(B) {
  B.in('bed', 'base', () => {
    const bz = -3.75;
    B.at(5.55, 0, bz, 0, () => B.add(box(3.4, 0.016, 4.3, 0.006, { seg: 0.09 }), 'rug', 0, 0.009, 0));
    B.at(3 + T / 2, 0, bz, PI / 2, () => {
      // fluted oak backdrop
      const n = 60, L = 4.3;
      B.add(box(L, 2.98, 0.02, 0, { seg: 0.2 }), 'black', 0, 1.49, 0.01);
      for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (L / n); if (Math.abs(x) < 1.02 && 1) { B.add(box(0.05, 0.98, 0.03, 0.006, { grain: 'y', k: 1, uv: [i * 0.7, i * 0.37] }), 'oak', x, 0.49, 0.03); B.add(box(0.05, 0.3, 0.03, 0.006, { grain: 'y', k: 1, uv: [i * 0.7, i * 0.37] }), 'oak', x, 2.83, 0.03); }
        B.add(box(0.05, 2.98, 0.03, 0.006, { grain: 'y', k: 1, seg: 0.12, uv: [i * 0.7, i * 0.37] }), 'oak', x, 1.49, 0.031); }
      B.at(0, 0, 0.09, 0, () => bed(B, 2.0, 3.9));
      B.at(0, 0, 0.12, 0, () => { for (const s of [-1, 1]) { nightstand(B, s * 1.55); tableLamp(B, s * 1.58, 0.598, 0.20, 0.85, 1.05); } });
      books(B, 1.36, 0.598, 0.40, 0.2, [[0.2, 0.026, 0.15, 'linenBlue'], [0.18, 0.022, 0.14, 'paper']]);
      vase(B, 'ceramic', [[0, 0], [0.03, 0], [0.045, 0.04], [0.025, 0.10], [0.028, 0.11], [0.02, 0.1]], -1.38, 0.598, 0.42);
      art(B, 'art0', 1.7, 1.05, 0, 1.94, 0.05, 0, 'brass');
      // bench at the foot
      B.at(0, 0.016, 2.85, 0, () => { B.add(box(1.5, 0.13, 0.46, 0.055, { k: 4, seg: 0.08 }).smooth(), 'boucle', 0, 0.41, 0); B.add(box(1.4, 0.03, 0.36, 0.004), 'walnut', 0, 0.335, 0); legs(B, 'walnut', 1.25, 0.28, 0.33, 0.017, 0.015); });
    });
    // reading corner in the curve of the glass
    B.at(8.85, 0, -4.95, -0.62, () => {
      B.add(lathe([[1.2, 0], [1.2, 0.01], [1.19, 0.016], [0, 0.016]], 64, { maxStep: 0.09 }), 'rug', 0, 0.001, 0.25);
      B.at(0, 0.016, 0, 0, () => lounge(B, 'boucle'));
      B.at(0.05, 0.016, 0.86, 0, () => { B.add(lathe([[0, 0.13], [0.22, 0.13], [0.27, 0.17], [0.28, 0.27], [0.26, 0.34], [0.20, 0.375], [0, 0.385]], 34, { smooth: true, maxStep: 0.05 }), 'boucle'); legs(B, 'walnut', 0.30, 0.30, 0.15, 0.016, 0.02); });
      B.add(box(0.42, 0.025, 0.6, 0.011, { k: 2, seg: 0.04 }).map((p) => { p[1] += 0.01 * noise3(p[0] * 9, p[2] * 8, 1) - Math.max(0, Math.abs(p[0]) - 0.15) * 0.4; }).smooth(), 'knit', 0.05, 0.415, 0.86);
      B.at(-0.72, 0, 0.02, 0, () => { B.add(cyl(0.13, 0.02, { seg: 28 }), 'marble'); B.add(tube([[0, 0.02, 0], [0, 1.0, 0], [0, 1.52, 0]], 0.009, { seg: 10, rad: 10 }), 'brass'); B.add(lathe([[0.20, 1.34], [0.14, 1.60]], 34), 'shade'); B.bulb(0, 1.47, 0, 2.3, 0.12); });
      B.at(0.70, 0, 0.1, 0, () => { B.add(lathe([[0, 0.46], [0.19, 0.46], [0.195, 0.475], [0.19, 0.49], [0, 0.49]], 32, { maxStep: 0.07 }), 'travertine'); B.add(cyl(0.045, 0.46, { seg: 22 }), 'travertine'); B.add(cyl(0.14, 0.03, { seg: 28 }), 'travertine'); vase(B, 'clay', [[0, 0], [0.035, 0], [0.042, 0.05], [0.04, 0.08], [0.034, 0.08]], 0.04, 0.49, 0.03); });
    });
    palm(B, 3.75, -6.55, 2.15, 14);
    // low dresser + mirror on the bath side
    B.at(10.6, 0, 0.3 - T / 2, PI, () => {
      B.add(box(2.3, 0.56, 0.46, 0.006), 'oak', 0, 0.50, 0.24); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) B.add(box(0.755, 0.262, 0.02, 0.003, { uv: [i, j * 0.7] }), 'oak', (i - 1) * 0.765, 0.364 + j * 0.272, 0.475);
      for (const s of [-1, 1]) B.add(box(0.05, 0.22, 0.4, 0.004), 'bronze', s * 0.95, 0.11, 0.24);
      B.add(cyl(0.48, 0.02, { seg: 56 }).rot('x', PI / 2), 'brass', 0, 1.62, 0.0); B.add(lathe([[0, 0], [0.47, 0]], 56).map((p, n) => { n[1] = 1; n[0] = n[2] = 0; }).rot('x', PI / 2), 'mirror', 0, 1.62, 0.022);
      tableLamp(B, 0.85, 0.78, 0.22, 1.1, 0.95); vase(B, 'stoneware', [[0, 0], [0.06, 0], [0.10, 0.08], [0.07, 0.2], [0.04, 0.25], [0.045, 0.27], [0.03, 0.26]], -0.75, 0.78, 0.22); books(B, -0.35, 0.78, 0.24, 0.1, [[0.3, 0.03, 0.22, 'linen'], [0.26, 0.026, 0.2, 'linenDark']]);
    });
  });
}

/* --------------------------------------------------------------- bathroom */

function bathroom(B) {
  B.in('bath', 'base', () => {
    // sculptural freestanding tub beside the glass
    B.at(11.55, 0, 3.75, 0, () => {
      const out = [[0, 0], [0.24, 0], [0.30, 0.015], [0.345, 0.10], [0.385, 0.25], [0.42, 0.42], [0.45, 0.545], [0.452, 0.565], [0.44, 0.578], [0.42, 0.572], [0.405, 0.55], [0.375, 0.40], [0.33, 0.22], [0.25, 0.13], [0, 0.12]];
      B.add(lathe(out, 72, { smooth: true, maxStep: 0.045 }).map((p) => {
        const k = Math.max(0, p[1] - 0.1) / 0.48, z = p[2] / 0.45; p[1] += 0.13 * k * z * z * (p[1] > 0.3 ? 1 : 0.4); p[2] *= 1.95; p[0] *= 0.95;
      }).smooth(), 'ceramic');
      B.add(lathe([[0, 0.43], [0.372, 0.43]], 60, { maxStep: 0.08 }).map((p, n) => { p[2] *= 1.95; p[0] *= 0.95; n[0] = n[2] = 0; n[1] = 1; }), 'water');
      // floor-mounted filler
      B.at(-0.62, 0, 0.0, PI / 2, () => { B.add(cyl(0.05, 0.015, { seg: 24 }), 'brass'); B.add(tube([[0, 0, 0], [0, 0.6, 0], [0, 0.92, 0], [0, 1.0, 0.05], [0, 1.02, 0.14], [0, 1.0, 0.24], [0, 0.94, 0.26]], 0.013, { seg: 30, rad: 10 }), 'brass'); B.add(cyl(0.022, 0.12).rot('z', -PI / 2), 'brass', 0.0, 0.72, 0); B.add(tube([[0.03, 0.70, 0.01], [0.10, 0.5, 0.05], [0.08, 0.35, 0.03], [0.05, 0.62, 0.02]], 0.006, { seg: 24, rad: 6 }), 'brass'); });
      // bath caddy
      B.add(box(1.0, 0.022, 0.2, 0.005), 'oak', 0, 0.60, 0.05); vase(B, 'glass', [[0.028, 0], [0.004, 0.004], [0.004, 0.08], [0.028, 0.11], [0.038, 0.15], [0.032, 0.19]], 0.22, 0.611, 0.05); B.add(cyl(0.03, 0.06), 'stoneware', -0.2, 0.611, 0.05); B.add(sphere(0.010, 8, 1.7), 'flame', -0.2, 0.688, 0.05);
    });
    B.at(11.4, 0, 5.35, 0.3, () => { // teak stool
      B.add(box(0.46, 0.05, 0.32, 0.012), 'oak', 0, 0.42, 0); for (const s of [-1, 1]) B.add(box(0.045, 0.40, 0.29, 0.008, { grain: 'y' }), 'oak', s * 0.17, 0.2, 0);
      for (let i = 0; i < 3; i++) B.add(box(0.30, 0.055, 0.22, 0.026, { k: 3, seg: 0.06 }), i === 1 ? 'linen' : 'linenWhite', 0, 0.475 + i * 0.056, 0);
    });
    B.at(9.75, 0, 3.7, 0, () => B.add(box(0.8, 0.018, 1.4, 0.008, { seg: 0.08 }), 'rug', 0, 0.01, 0));
    oliveTree(B, 12.25, 1.25, 2.2, 77, 0.27);
    // floating double vanity on the z = 0.3 wall
    B.at(10.15, 0, 0.3 + T / 2, 0, () => {
      const L = 2.7, y = 0.80;
      B.add(box(L, 0.36, 0.50, 0.004), 'walnut', 0, y - 0.20, 0.255); for (let i = 0; i < 4; i++) B.add(box(L / 4 - 0.008, 0.335, 0.02, 0.003, { uv: [i * 0.68, 0.3] }), 'oak', (i - 1.5) * (L / 4), y - 0.20, 0.512);
      B.add(box(L + 0.02, 0.04, 0.53, 0.004, { uv: [2, 1.4] }), 'marble', 0, y, 0.265); B.add(box(L + 0.02, 0.12, 0.018, 0.002, { uv: [2, 0.6] }), 'marble', 0, y + 0.08, 0.01);
      B.add(box(L - 0.1, 0.008, 0.02, 0), 'glow', 0, y - 0.385, 0.12); B.strip([-L / 2 + 0.05, y - 0.395, 0.12], [L / 2 - 0.05, y - 0.395, 0.12], [0, -1, 0], 1.8);
      for (const s of [-1, 1]) {
        const x = s * 0.68, R = 0.39, my = 1.62;
        B.add(lathe([[0, 0], [0.13, 0], [0.17, 0.03], [0.20, 0.10], [0.205, 0.125], [0.195, 0.128], [0.17, 0.06], [0.10, 0.03], [0, 0.028]], 44, { smooth: true, maxStep: 0.04 }), 'ceramic', x, y + 0.02, 0.28);
        B.at(x, 1.02, 0, 0, () => { B.add(cyl(0.024, 0.02).rot('x', PI / 2), 'brass'); B.add(tube([[0, 0, 0], [0, 0.0, 0.12], [0, -0.004, 0.17], [0, -0.03, 0.185]], 0.010, { seg: 14, rad: 10 }), 'brass'); B.add(cyl(0.018, 0.05).rot('x', PI / 2), 'brass', 0.11, 0, 0); B.add(box(0.012, 0.05, 0.012, 0.003), 'brass', 0.11, 0.02, 0.045); });
        // backlit mirror
        B.add(cyl(R - 0.05, 0.03, { seg: 48 }).rot('x', PI / 2), 'black', x, my, 0.0); B.add(cyl(R, 0.012, { seg: 72, bevel: 0.002 }).rot('x', PI / 2), 'steel', x, my, 0.032);
        B.add(lathe([[0, 0], [R - 0.022, 0]], 72).map((p, n) => { n[1] = 1; n[0] = n[2] = 0; }).rot('x', PI / 2), 'mirror', x, my, 0.0448);
        B.add(torus(R - 0.011, 0.009, 80, 6), 'glow', x, my, 0.044); B.add(torus(R - 0.035, 0.006, 72, 6), 'glow', x, my, 0.026);
        for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2, b = ((i + 1) / 16) * PI * 2, q = R - 0.02; B.strip([x + q * Math.cos(a), my + q * Math.sin(a), 0.045], [x + q * Math.cos(b), my + q * Math.sin(b), 0.045], [0, 0, 1], 0.8);
          const h = R + 0.004; B.strip([x + h * Math.cos(a), my + h * Math.sin(a), 0.028], [x + h * Math.cos(b), my + h * Math.sin(b), 0.028], [0, 0, -1], 1.05); }
      }
      vase(B, 'glass', [[0.035, 0], [0.04, 0.02], [0.03, 0.12], [0.035, 0.16]], 0.0, y + 0.02, 0.22); B.at(0, y + 0.08, 0.22, 0, () => { const r = rng(3); for (let i = 0; i < 16; i++) B.add(leaf(0.02, 0.10 + r() * 0.08, 0.2, 0.3, 3).rot('x', 0.2 + r() * 0.7).rot('y', r() * 6.28), 'olive'); });
      B.add(cyl(0.032, 0.14, { seg: 20 }), 'clay', 0.16, y + 0.02, 0.24); B.add(box(0.22, 0.02, 0.13, 0.004), 'walnut', -0.16, y + 0.03, 0.26); B.add(cyl(0.025, 0.07, { seg: 16 }), 'stoneware', -0.18, y + 0.04, 0.26);
      for (let i = 0; i < 2; i++) B.add(box(0.34, 0.06, 0.24, 0.028, { k: 3, seg: 0.06 }), 'linenWhite', 1.12, y + 0.05 + i * 0.062, 0.26);
    });
    // walk-in rain shower on the west wall
    B.at(6.5 + T / 2, 0, 3.35, PI / 2, () => { // local x -> -z world, local z -> +x
      const L = 2.3, D = 1.5;
      B.add(box(L, 0.02, D, 0.004), 'travertine', 0, 0.012, D / 2); B.add(box(L - 0.5, 0.004, 0.05, 0), 'bronze', 0, 0.024, 0.12);
      B.add(tube([[0.35, 2.32, 0], [0.35, 2.32, 0.4], [0.35, 2.32, 0.62]], 0.011, { seg: 8, rad: 10 }), 'brass'); B.add(cyl(0.16, 0.014, { seg: 40 }), 'brass', 0.35, 2.27, 0.66); B.add(cyl(0.012, 0.05), 'brass', 0.35, 2.28, 0.66);
      B.add(box(0.20, 0.09, 0.02, 0.004), 'brass', 0.35, 1.1, 0.01); for (const s of [-1, 1]) B.add(cyl(0.022, 0.05).rot('x', PI / 2), 'brass', 0.35 + s * 0.05, 1.1, 0.02);
      B.add(tube([[-0.05, 1.15, 0.03], [-0.05, 1.5, 0.05], [-0.05, 1.95, 0.05]], 0.009, { seg: 8, rad: 8 }), 'brass'); B.add(box(0.05, 0.2, 0.03, 0.01), 'brass', -0.05, 1.78, 0.09); B.add(tube([[-0.05, 1.7, 0.09], [-0.15, 1.3, 0.12], [-0.05, 0.9, 0.1], [0.05, 1.08, 0.03]], 0.006, { seg: 24, rad: 6 }), 'brass');
      // lit shampoo niche
      B.add(box(0.7, 0.30, 0.012, 0), 'marble', -0.62, 1.25, 0.004); for (const s of [-1, 1]) B.add(box(0.74, 0.015, 0.08, 0.002), 'brass', -0.62, 1.25 + s * 0.158, 0.04); B.add(box(0.66, 0.006, 0.01, 0), 'glow', -0.62, 1.398, 0.02); B.strip([-0.95, 1.39, 0.02], [-0.29, 1.39, 0.02], [0, -1, 0], 0.9);
      for (let i = 0; i < 3; i++) B.add(cyl(0.028, 0.13 + (i % 2) * 0.03, { seg: 18 }), ['clay', 'ceramic', 'stoneware'][i], -0.8 + i * 0.1, 1.10, 0.045);
      B.add(box(0.9, 0.05, 0.34, 0.01), 'travertine', -0.62, 0.45, 0.18);
      // frameless panes
      B.add(box(L, 2.35, 0.012, 0, { seg: 1 }), 'glass', 0, 1.195, D); B.add(box(0.012, 2.35, D - 0.02, 0, { seg: 1 }), 'glass', L / 2, 1.195, D / 2);
      B.add(box(L, 0.02, 0.024, 0.002), 'brass', 0, 2.375, D); B.add(box(0.024, 0.02, D, 0.002), 'brass', L / 2, 2.375, D / 2); B.add(box(0.02, 2.36, 0.02, 0.002), 'brass', L / 2, 1.18, D); B.add(box(L, 0.016, 0.022, 0.002), 'brass', 0, 0.028, D);
    });
  });
}

/* -------------------------------------------------------- guest and foyer */

function guest(B) {
  B.in('guest', 'base', () => {
    B.at(-9.0, 0, 4.6, 0, () => B.add(box(3.0, 0.016, 3.4, 0.006, { seg: 0.1 }), 'rug', 0, 0.009, 0));
    B.at(-6.5 - T / 2, 0, 4.6, -PI / 2, () => {
      B.at(0, 0, 0.05, 0, () => bed(B, 1.7, 2.6)); for (const s of [-1, 1]) { nightstand(B, s * 1.35, 0.5); tableLamp(B, s * 1.36, 0.598, 0.2, 1.3, 0.95); }
      art(B, 'art1', 1.5, 0.83, 0, 1.92, 0.0, 0);
    });
    B.at(-12.0, 0, 3.6, 1.9, () => lounge(B, 'boucleTan'));
    B.in('guest', 'ceil', () => B.at(-9.9, 0, BACK, PI, () => { B.add(box(3.4, 2.5, 0.05, 0), 'black', 0, 1.25, 0.03); for (let i = 0; i < 5; i++) B.add(box(0.672, 2.42, 0.5, 0.002, { grain: 'y', uv: [0, i * 0.41] }), 'oak', (i - 2) * 0.68, 1.27, 0.28); }));
    oliveTree(B, -12.35, 5.7, 2.0, 40, 0.24);
  });
}
function foyer(B) {
  B.in('foyer', 'base', () => {
    B.in('foyer', 'ceil', () => B.at(4.7, 0, BACK, PI, () => { B.add(box(1.1, 2.45, 0.05, 0.004, { grain: 'y' }), 'walnut', 0, 1.225, 0.02); B.add(box(0.02, 1.3, 0.035, 0.005), 'brass', 0.42, 1.2, 0.07); }));
    B.at(6.5 - T / 2, 0, 5.2, -PI / 2, () => {
      B.add(box(1.6, 0.04, 0.36, 0.006), 'travertine', 0, 0.82, 0.18); for (const s of [-1, 1]) B.add(box(0.05, 0.8, 0.32, 0.004), 'travertine', s * 0.65, 0.40, 0.18);
      B.add(cyl(0.46, 0.02, { seg: 56 }).rot('x', PI / 2), 'brass', 0, 1.65, 0); B.add(lathe([[0, 0], [0.45, 0]], 56).map((p, n) => { n[1] = 1; n[0] = n[2] = 0; }).rot('x', PI / 2), 'mirror', 0, 1.65, 0.022);
      vase(B, 'clay', [[0, 0], [0.08, 0], [0.12, 0.1], [0.08, 0.24], [0.04, 0.30], [0.05, 0.32], [0.035, 0.31]], -0.45, 0.84, 0.18); tableLamp(B, 0.5, 0.84, 0.18, 1.2, 0.95);
    });
    B.at(4.6, 0, 5.3, 0, () => B.add(box(1.3, 0.014, 2.2, 0.005, { seg: 0.1 }), 'rug', 0, 0.008, 0));
    // powder room
    B.at(6.5 - T / 2, 0, 1.8, -PI / 2, () => {
      B.add(box(1.2, 0.3, 0.46, 0.004), 'walnut', 0, 0.66, 0.23); B.add(box(1.22, 0.04, 0.48, 0.004), 'marble', 0, 0.83, 0.24); B.add(lathe([[0, 0], [0.13, 0], [0.19, 0.10], [0.18, 0.105], [0.10, 0.03], [0, 0.028]], 36, { smooth: true }), 'ceramic', 0, 0.85, 0.25);
      B.add(tube([[0.24, 0.85, 0.1], [0.24, 1.02, 0.1], [0.15, 1.06, 0.18]], 0.01, { seg: 12, rad: 8 }), 'brass'); B.add(box(0.8, 1.0, 0.02, 0.004), 'brass', 0, 1.6, 0.0); B.add(panel([-0.38, 1.12, 0.013], [0.76, 0, 0], [0, 0.96, 0]), 'mirror');
    });
    B.at(3 + T / 2, 0, 1.6, PI / 2, () => { B.add(box(0.36, 0.30, 0.50, 0.12, { k: 5, seg: 0.07 }), 'ceramic', 0, 0.30, 0.27); B.add(box(0.37, 0.03, 0.44, 0.013, { k: 3 }), 'ceramic', 0, 0.465, 0.28); B.add(box(0.24, 0.16, 0.01, 0.003), 'brass', 0, 1.0, 0.005); });
  });
}
