// Floor-plan constants. +x east, -z towards the bay, metres.
export const W = 13, BACK = 7, SIDE = -0.5, DEPTH = 7, POW = 2.5, H = 3.0, T = 0.14;
/** z of the curved glass line at a given x */
export const front = (x) => SIDE - DEPTH * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x) / W), POW)), 1 / POW);
/** Facade polyline from back-left corner, round the bay side, to back-right */
export function facade(step = 0.1, off = 0) {
  const pts = [];
  for (let z = BACK; z > SIDE; z -= step) pts.push([-W, z]);
  const n = 260, e = 2 / POW;
  for (let i = 0; i <= n; i++) {
    const t = Math.PI * (1 - i / n), c = Math.cos(t), s = Math.sin(t);
    pts.push([Math.sign(c) * W * Math.pow(Math.abs(c), e), SIDE - DEPTH * Math.pow(Math.max(0, s), e)]);
  }
  for (let z = SIDE + step; z < BACK; z += step) pts.push([W, z]);
  pts.push([W, BACK]);
  // resample evenly
  const out = [pts[0]]; let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    let a = pts[i - 1]; const b = pts[i]; let d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    while (acc + d >= step) { const t = (step - acc) / d; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; out.push(a); d = Math.hypot(b[0] - a[0], b[1] - a[1]); acc = 0; }
    acc += d;
  }
  out.push(pts[pts.length - 1]);
  if (!off) return out;
  return out.map((p, i) => { const n = normalAt(out, i); return [p[0] + n[0] * off, p[1] + n[1] * off]; });
}
/** outward normal of a facade polyline */
export function normalAt(P, i) {
  const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
  return [dz / l, -dx / l];
}
export const roomAt = (x, z) => (x < 3 ? (x < -6.5 && z > 2 ? 'guest' : 'living') : z < 0.3 ? 'bed' : x < 6.5 ? 'foyer' : 'bath');
// Reflection-probe centres and proxy boxes
export const PROBES = {
  living: { pos: [-4.2, 1.45, -1.6], min: [-13, 0, -7.5], max: [3, 3.0, 7], size: 512 },
  bed:    { pos: [8.0, 1.4, -3.0], min: [3, 0, -7.4], max: [13, 3.0, 0.3], size: 512 },
  bath:   { pos: [9.6, 1.45, 3.6], min: [6.5, 0, 0.3], max: [13, 3.0, 7], size: 512 },
  guest:  { pos: [-9.6, 1.5, 4.4], min: [-13, 0, 2], max: [-6.5, 3.0, 7], size: 128 },
  foyer:  { pos: [4.7, 1.5, 5.0], min: [3, 0, 0.3], max: [6.5, 3.0, 7], size: 128 },
};
