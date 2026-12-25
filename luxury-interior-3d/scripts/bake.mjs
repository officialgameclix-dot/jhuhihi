// Offline global-illumination baker.
//  1. direct light: soft-shadow rays to every downlight, lamp and LED strip
//  2. three gather bounces with a per-vertex irradiance cache, plus blue-hour sky
// Writes per-vertex irradiance + dominant light direction to public/bake/light.bin
// With DAY=1 it bakes the daylight layer to public/bake/day.bin instead (run both after changing geometry)
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { cpus } from 'node:os';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { BufferGeometry, BufferAttribute, Ray, Vector3, DoubleSide } from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { buildPenthouse } from '../src/scene/penthouse.js';
import { MATS } from '../src/scene/matdefs.js';
import { sunAt, BAKED_SUN } from '../src/world/sun.js';

const Q = Number(process.env.Q || 1); // quality multiplier
const DAY = !!process.env.DAY; // daylight pass: sky + bounced sun only, the direct sun is shadow-mapped live
const GATHER = Math.round(256 * Q), BOUNCES = 3;

function assemble() {
  const { batches, lights } = buildPenthouse();
  let nv = 0, nt = 0;
  for (const b of batches) { b.start = nv; nv += b.position.length / 3; b.tris = b.index.length / 3; nt += b.tris; }
  return { batches, lights, nv, nt };
}
const receives = (m) => !MATS[m].emit && !MATS[m].glass;

if (isMainThread) {
  const t0 = Date.now();
  const { batches, nv } = assemble();
  const S = (n) => new Float32Array(new SharedArrayBuffer(n * 4));
  const shared = { direct: S(nv * 3), dir: S(nv * 3), prev: S(nv * 3), next: S(nv * 3), ddir: S(nv * 3), valid: new Uint8Array(new SharedArrayBuffer(nv)), counter: new Int32Array(new SharedArrayBuffer(8)) };
  const N = Math.max(1, cpus().length);
  const workers = Array.from({ length: N }, () => new Worker(fileURLToPath(import.meta.url), { workerData: shared }));
  const run = (phase) => { Atomics.store(shared.counter, 0, 0); return Promise.all(workers.map((w) => new Promise((ok, no) => { w.once('message', ok); w.once('error', no); w.postMessage(phase); }))); };

  // mesh adjacency for denoising / dilation, welded inside each batch
  const adj = buildAdjacency(batches, nv);
  console.log(`vertices ${nv}, threads ${N}`);
  await run('direct');
  console.log('direct', ((Date.now() - t0) / 1000).toFixed(1) + 's');
  const { direct, dir, prev, next, ddir, valid } = shared;
  // `run('direct')` also classifies buried vertices
  dilate(direct, valid, adj, nv, DAY ? [0, 0, 0] : [0.42, 0.36, 0.30]);
  prev.set(direct);
  for (let b = 0; b < BOUNCES; b++) {
    await run('gather');
    dilate(next, valid, adj, nv);
    smooth(next, adj, nv, 3);
    for (let i = 0; i < nv * 3; i++) prev[i] = direct[i] + next[i];
    console.log(`bounce ${b + 1}`, ((Date.now() - t0) / 1000).toFixed(1) + 's');
  }
  if (DAY) {
    const out = new Uint32Array(nv + 2), enc = (v) => Math.min(1023, Math.round(1023 * Math.sqrt(Math.min(16, Math.max(0, v)) / 16))); out[0] = nv; out[1] = 0x44415931; let sum = 0;
    for (let i = 0; i < nv; i++) { out[i + 2] = enc(next[i * 3]) | (enc(next[i * 3 + 1]) << 10) | (enc(next[i * 3 + 2]) << 20); sum += next[i * 3 + 1]; }
    writeFileSync('public/bake/day.bin', new Uint8Array(out.buffer)); console.log(`day: mean ${(sum / nv).toFixed(3)}, ${(out.byteLength / 1e6).toFixed(2)} MB, total ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    await Promise.all(workers.map((w) => w.terminate())); process.exit(0);
  }
  // dominant direction = luminance-weighted direct + indirect directions
  const out = new ArrayBuffer(8 + nv * 7), head = new Uint32Array(out, 0, 2), px = new Uint32Array(out, 8, nv), D = new Int8Array(out, 8 + nv * 4, nv * 3);
  head[0] = nv; head[1] = 0x4c425431;
  for (let i = 0; i < nv * 3; i++) dir[i] += ddir[i];
  dilate(dir, valid, adj, nv); smooth(dir, adj, nv, 1);
  const MAX = 16, enc = (v) => Math.min(1023, Math.round(1023 * Math.sqrt(Math.min(MAX, Math.max(0, v)) / MAX)));
  let sum = 0;
  for (let i = 0; i < nv; i++) {
    const r = prev[i * 3], g = prev[i * 3 + 1], b = prev[i * 3 + 2], l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (!isFinite(l)) throw new Error('NaN in bake');
    sum += l; px[i] = enc(r) | (enc(g) << 10) | (enc(b) << 20);
    for (let k = 0; k < 3; k++) D[i * 3 + k] = Math.max(-127, Math.min(127, Math.round((127 * dir[i * 3 + k]) / Math.max(1e-5, l))));
  }
  mkdirSync('public/bake', { recursive: true });
  writeFileSync('public/bake/light.bin', new Uint8Array(out));
  console.log(`mean irradiance ${(sum / nv).toFixed(3)}, ${(out.byteLength / 1e6).toFixed(2)} MB (${(gzipSync(new Uint8Array(out)).length / 1e6).toFixed(2)} gz), total ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  await Promise.all(workers.map((w) => w.terminate()));
} else worker(workerData);

function buildAdjacency(batches, nv) {
  const weld = new Uint32Array(nv), first = [];
  const maps = new Map();
  for (const b of batches) for (let i = 0; i < b.position.length / 3; i++) {
    const p = b.position, n = b.normal, r = (v, s) => Math.round(v * s);
    const k = `${b.probe}${b.layer}${b.mat}${r(p[i * 3], 2e3)},${r(p[i * 3 + 1], 2e3)},${r(p[i * 3 + 2], 2e3)},${r(n[i * 3], 4)},${r(n[i * 3 + 1], 4)},${r(n[i * 3 + 2], 4)}`;
    let q = maps.get(k); if (q === undefined) { q = b.start + i; maps.set(k, q); first.push(q); }
    weld[b.start + i] = q;
  }
  const nb = Array.from({ length: nv }, () => null);
  const link = (a, c) => { if (a === c) return; (nb[a] ||= new Set()).add(c); (nb[c] ||= new Set()).add(a); };
  for (const b of batches) { const I = b.index; for (let t = 0; t < I.length; t += 3) { const [x, y, z] = [weld[b.start + I[t]], weld[b.start + I[t + 1]], weld[b.start + I[t + 2]]]; link(x, y); link(y, z); link(z, x); } }
  return { weld, nb: nb.map((s) => (s ? Uint32Array.from(s) : null)) };
}
function dilate(A, valid, { weld, nb }, nv, base) {
  const ok = new Uint8Array(nv); for (let i = 0; i < nv; i++) if (valid[i]) ok[weld[i]] = 1;
  let front = []; for (let i = 0; i < nv; i++) if (weld[i] === i && !ok[i] && nb[i]) front.push(i);
  for (let it = 0; it < 24 && front.length; it++) {
    const done = [], rest = [];
    for (const i of front) {
      let r = 0, g = 0, b = 0, c = 0;
      for (const j of nb[i]) if (ok[j]) { r += A[j * 3]; g += A[j * 3 + 1]; b += A[j * 3 + 2]; c++; }
      if (c) { A[i * 3] = r / c; A[i * 3 + 1] = g / c; A[i * 3 + 2] = b / c; done.push(i); } else rest.push(i);
    }
    if (!done.length) break; for (const i of done) ok[i] = 1; front = rest;
  }
  if (base) for (let i = 0; i < nv; i++) if (weld[i] === i && !ok[i]) for (let k = 0; k < 3; k++) A[i * 3 + k] = base[k];
  for (let i = 0; i < nv; i++) if (weld[i] !== i) for (let k = 0; k < 3; k++) A[i * 3 + k] = A[weld[i] * 3 + k];
}
function smooth(A, { weld, nb }, nv, n) {
  const T = new Float32Array(A.length);
  while (n--) {
    T.set(A);
    for (let i = 0; i < nv; i++) if (weld[i] === i && nb[i]) for (let k = 0; k < 3; k++) { let s = 0; for (const j of nb[i]) s += T[j * 3 + k]; A[i * 3 + k] = T[i * 3 + k] * 0.4 + (s / nb[i].length) * 0.6; }
    for (let i = 0; i < nv; i++) if (weld[i] !== i) for (let k = 0; k < 3; k++) A[i * 3 + k] = A[weld[i] * 3 + k];
  }
}

function worker({ direct, dir, prev, next, ddir, valid, counter }) {
  const { batches, lights, nv, nt } = assemble();
  const P = new Float32Array(nv * 3), Nn = new Float32Array(nv * 3), matOf = new Uint8Array(nv), names = Object.keys(MATS);
  for (const b of batches) { P.set(b.position, b.start * 3); Nn.set(b.normal, b.start * 3); matOf.fill(names.indexOf(b.mat), b.start, b.start + b.position.length / 3); }
  const defs = names.map((n) => MATS[n]);
  const idx = new Uint32Array(nt * 3); let o = 0;
  for (const b of batches) if (receives(b.mat)) for (const i of b.index) idx[o++] = i + b.start;
  const geo = new BufferGeometry(); geo.setAttribute('position', new BufferAttribute(P, 3)); geo.setIndex(new BufferAttribute(idx.slice(0, o), 1));
  const bvh = new MeshBVH(geo, { maxLeafTris: 6 }), I = geo.index.array;
  const ray = new Ray(new Vector3(), new Vector3()), EPS = 0.004;
  // foliage lets light filter through its own immediate neighbours
  let leafy = false;
  const first = (far = Infinity) => { let near = 0; for (let k = 0; k < 14; k++) { const h = bvh.raycastFirst(ray, DoubleSide, near, far); if (!h || !leafy || h.distance > 0.35 || !defs[matOf[I[h.faceIndex * 3]]].foliage) return h; near = h.distance + 1e-3; } return null; };
  const occluded = (tmax) => { const h = first(tmax); return !!h; };

  // low-discrepancy cosine hemisphere shared by all vertices -> no per-vertex noise
  const HS = []; for (let i = 0; i < GATHER; i++) { const u = (i + 0.5) / GATHER, a = i * 2.39996323; const r = Math.sqrt(u); HS.push([r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - u)]); }
  const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  // expand strips into short segments
  const SUN = sunAt(BAKED_SUN).dir, L = []; for (const l of DAY ? [] : lights) {
    if (l.t !== 2) { L.push(l); continue; }
    const d = [0, 1, 2].map((k) => l.b[k] - l.a[k]), len = Math.hypot(...d), n = Math.max(1, Math.ceil(len / 0.35));
    for (let i = 0; i < n; i++) L.push({ ...l, a: [0, 1, 2].map((k) => l.a[k] + (d[k] * i) / n), b: [0, 1, 2].map((k) => l.a[k] + (d[k] * (i + 1)) / n), len: len / n, I: l.I });
  }
  const sky = (x, y, z) => { // blue hour with an afterglow to the west
    if (DAY) { if (y < -0.02) return [0.30, 0.46, 0.56]; const g = Math.exp(-Math.max(0, y) * 4); return [0.62 + 0.75 * g, 0.98 + 0.62 * g, 1.62 + 0.30 * g]; }
    if (y < -0.02) return [0.010, 0.020, 0.036];
    const g = Math.exp(-Math.max(0, y) * 7), w = Math.max(0, -x) ** 2;
    return [0.10 + 0.16 * g + 0.8 * g * w, 0.22 + 0.16 * g + 0.32 * g * w, 0.50 + 0.14 * g];
  };

  const sample = (l, s, S) => { // -> point on the emitter
    const u = (s + 0.5) / S, a = s * 2.39996;
    if (l.t === 0) { const r = l.r * Math.sqrt(u), d = l.d, t = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]; const bx = d[1] * t[2] - d[2] * t[1], by = d[2] * t[0] - d[0] * t[2], bz = d[0] * t[1] - d[1] * t[0], bl = Math.hypot(bx, by, bz), c = Math.cos(a) * r / bl, e = Math.sin(a) * r / bl; const cx = d[1] * bz - d[2] * by, cy = d[2] * bx - d[0] * bz, cz = d[0] * by - d[1] * bx; return [l.p[0] + bx * c + cx * e, l.p[1] + by * c + cy * e, l.p[2] + bz * c + cz * e]; }
    if (l.t === 1) { const y = 1 - 2 * u, q = Math.sqrt(1 - y * y); return [l.p[0] + l.r * q * Math.cos(a), l.p[1] + l.r * y, l.p[2] + l.r * q * Math.sin(a)]; }
    return [0, 1, 2].map((k) => l.a[k] + (l.b[k] - l.a[k]) * u);
  };

  const doDirect = (v) => {
    leafy = !!defs[matOf[v]].foliage;
    const px = P[v * 3], py = P[v * 3 + 1], pz = P[v * 3 + 2], nx = Nn[v * 3], ny = Nn[v * 3 + 1], nz = Nn[v * 3 + 2], def = defs[matOf[v]];
    // buried-vertex test
    let bad = 0, tot = 24; const [T, B] = frame(nx, ny, nz);
    for (let i = 0; i < tot; i++) {
      const h = HS[Math.floor((i * GATHER) / tot)]; setRay(px, py, pz, nx, ny, nz, T, B, h);
      const hit = bvh.raycastFirst(ray, DoubleSide); if (!hit) continue;
      const m = defs[matOf[I[hit.faceIndex * 3]]];
      if (hit.distance < 0.022 || (!m.double && hit.face.normal.dot(ray.direction) > 0 && hit.distance < 0.6)) bad++;
    }
    valid[v] = def.double || bad < tot * 0.62 ? 1 : 0;
    let R = 0, G = 0, Bl = 0, dx = 0, dy = 0, dz = 0;
    if (valid[v]) for (const l of L) {
      const c = l.t === 2 ? [(l.a[0] + l.b[0]) / 2, (l.a[1] + l.b[1]) / 2, (l.a[2] + l.b[2]) / 2] : l.p;
      const d2 = (c[0] - px) ** 2 + (c[1] - py) ** 2 + (c[2] - pz) ** 2, pow = l.t === 2 ? l.I * l.len : l.I;
      if (pow / Math.max(d2, 0.01) < 0.006) continue;
      const near = d2 < 0.5, S = Math.max(1, Math.round((l.t === 0 ? 8 : l.t === 1 ? 10 : near ? 6 : 3) * Math.min(2, Q)));
      let e = 0;
      for (let s = 0; s < S; s++) {
        const q = sample(l, s, S), x = q[0] - px, y = q[1] - py, z = q[2] - pz, r2 = Math.max(x * x + y * y + z * z, 0.0016), r = Math.sqrt(r2);
        let cs = (x * nx + y * ny + z * nz) / r; if (def.foliage) cs = Math.abs(cs) * 0.75 + 0.15; else if (def.double) cs = cs > 0 ? cs : -cs * 0.45;
        if (cs <= 0) continue;
        let k = pow;
        if (l.t === 0) { const a = -(x * l.d[0] + y * l.d[1] + z * l.d[2]) / r; const f = (a - l.outer) / (l.inner - l.outer); k *= f <= 0 ? 0 : f >= 1 ? 1 : f * f * (3 - 2 * f); }
        else if (l.t === 2) k *= Math.max(0, -(x * l.n[0] + y * l.n[1] + z * l.n[2]) / r);
        if (k <= 0) continue;
        const side = (x * nx + y * ny + z * nz) < 0 ? -1 : 1;
        ray.origin.set(px + nx * EPS * side, py + ny * EPS * side, pz + nz * EPS * side); ray.direction.set(x / r, y / r, z / r);
        if (occluded(r - 0.012)) continue;
        e += (k * cs) / r2;
      }
      e /= S; if (e <= 0) continue;
      R += e * l.c[0]; G += e * l.c[1]; Bl += e * l.c[2];
      const r = Math.sqrt(d2) || 1, w = e * lum(l.c); dx += ((c[0] - px) / r) * w; dy += ((c[1] - py) / r) * w; dz += ((c[2] - pz) / r) * w;
    }
    if (DAY && valid[v]) for (let s = 0; s < 6; s++) {
      const a = s * 2.4, j = 0.012 * Math.sqrt((s + 0.5) / 6), x = SUN[0] + Math.cos(a) * j, y = SUN[1] + Math.sin(a) * j, z = SUN[2]; let cs = x * nx + y * ny + z * nz; const side = cs < 0 ? -1 : 1;
      if (def.foliage) cs = Math.abs(cs) * 0.75 + 0.15; else if (def.double) cs = cs > 0 ? cs : -cs * 0.45; if (cs <= 0) continue;
      ray.origin.set(px + nx * EPS * side, py + ny * EPS * side, pz + nz * EPS * side); ray.direction.set(x, y, z).normalize(); if (occluded(60)) continue;
      R += (11 * cs) / 6; G += (9.3 * cs) / 6; Bl += (7.2 * cs) / 6;
    }
    const cap = 14, mx = Math.max(R, G, Bl), s = mx > cap ? cap / mx : 1;
    direct[v * 3] = R * s; direct[v * 3 + 1] = G * s; direct[v * 3 + 2] = Bl * s; dir[v * 3] = dx * s; dir[v * 3 + 1] = dy * s; dir[v * 3 + 2] = dz * s;
  };
  const frame = (nx, ny, nz) => { const s = nz >= 0 ? 1 : -1, a = -1 / (s + nz), b = nx * ny * a; return [[1 + s * nx * nx * a, s * b, -s * nx], [b, s + ny * ny * a, -ny]]; };
  const setRay = (px, py, pz, nx, ny, nz, T, B, h) => {
    ray.origin.set(px + nx * EPS, py + ny * EPS, pz + nz * EPS);
    ray.direction.set(T[0] * h[0] + B[0] * h[1] + nx * h[2], T[1] * h[0] + B[1] * h[1] + ny * h[2], T[2] * h[0] + B[2] * h[1] + nz * h[2]);
  };
  const doGather = (v) => {
    leafy = !!defs[matOf[v]].foliage;
    if (!valid[v]) { next[v * 3] = next[v * 3 + 1] = next[v * 3 + 2] = 0; return; }
    const px = P[v * 3], py = P[v * 3 + 1], pz = P[v * 3 + 2], nx = Nn[v * 3], ny = Nn[v * 3 + 1], nz = Nn[v * 3 + 2], [T, B] = frame(nx, ny, nz);
    let R = 0, G = 0, Bl = 0, dx = 0, dy = 0, dz = 0;
    for (const h of HS) {
      setRay(px, py, pz, nx, ny, nz, T, B, h);
      const hit = first(); let r, g, b;
      if (!hit) [r, g, b] = sky(ray.direction.x, ray.direction.y, ray.direction.z);
      else {
        const f = hit.faceIndex * 3, i0 = I[f], i1 = I[f + 1], i2 = I[f + 2], m = defs[matOf[i0]];
        if (!m.double && hit.face.normal.dot(ray.direction) > 0) continue;
        const p = hit.point, w = bary(p.x, p.y, p.z, i0, i1, i2), a = m.albedo;
        r = (a[0] * (prev[i0 * 3] * w[0] + prev[i1 * 3] * w[1] + prev[i2 * 3] * w[2])) / Math.PI;
        g = (a[1] * (prev[i0 * 3 + 1] * w[0] + prev[i1 * 3 + 1] * w[1] + prev[i2 * 3 + 1] * w[2])) / Math.PI;
        b = (a[2] * (prev[i0 * 3 + 2] * w[0] + prev[i1 * 3 + 2] * w[1] + prev[i2 * 3 + 2] * w[2])) / Math.PI;
      }
      R += r; G += g; Bl += b; const l = 0.2126 * r + 0.7152 * g + 0.0722 * b, d = ray.direction; dx += d.x * l; dy += d.y * l; dz += d.z * l;
    }
    const k = Math.PI / GATHER;
    next[v * 3] = R * k; next[v * 3 + 1] = G * k; next[v * 3 + 2] = Bl * k; ddir[v * 3] = dx * k; ddir[v * 3 + 1] = dy * k; ddir[v * 3 + 2] = dz * k;
  };
  const W3 = [0, 0, 0];
  const bary = (x, y, z, a, b, c) => {
    const ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2], e0 = [P[b * 3] - ax, P[b * 3 + 1] - ay, P[b * 3 + 2] - az], e1 = [P[c * 3] - ax, P[c * 3 + 1] - ay, P[c * 3 + 2] - az], q = [x - ax, y - ay, z - az];
    const dt = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2], d00 = dt(e0, e0), d01 = dt(e0, e1), d11 = dt(e1, e1), d20 = dt(q, e0), d21 = dt(q, e1), den = d00 * d11 - d01 * d01 || 1e-12;
    W3[1] = Math.min(1, Math.max(0, (d11 * d20 - d01 * d21) / den)); W3[2] = Math.min(1 - W3[1], Math.max(0, (d00 * d21 - d01 * d20) / den)); W3[0] = 1 - W3[1] - W3[2]; return W3;
  };
  parentPort.on('message', (phase) => {
    const fn = phase === 'direct' ? doDirect : doGather, CH = 512;
    for (;;) {
      const s = Atomics.add(counter, 0, CH); if (s >= nv) break;
      for (let v = s; v < Math.min(nv, s + CH); v++) if (receives(names[matOf[v]])) fn(v); else valid[v] = 1;
    }
    parentPort.postMessage('done');
  });
}
