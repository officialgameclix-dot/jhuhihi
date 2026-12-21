// px.js — tiny software pixel renderer: 480x270 Uint32 framebuffer, dithering, pixel text, cached layers; upscaled 4x.
const W = 480, H = 270, SCALE = 4;
const cv = document.getElementById('c'), CTX = cv.getContext('2d'); CTX.imageSmoothingEnabled = false;
const low = document.createElement('canvas'); low.width = W; low.height = H; const LCTX = low.getContext('2d');
const IMG = LCTX.createImageData(W, H), FB = new Uint32Array(IMG.data.buffer);
let T = 0, LT = 0;                               // global time (s)
let TG = { w: W, h: H, d: FB };          // current draw target
let CX = 0, CY = 0;                      // camera offset (world -> screen), applied by every primitive
const C = hex => { const n = parseInt(hex.slice(1), 16); return (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const ease = k => { k = clamp(k); return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
function hash(a, b = 0, c = 0) { let h = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return h - Math.floor(h); }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
// ---------- palette (custom 48-colour, warm Roman + cool sky/sea) ----------
const P = {};
Object.entries({
  k: '#120d1c', k2: '#231a2e', k3: '#3a2c45', g1: '#5b4d63', g2: '#857788', g3: '#b3a7b0', g4: '#ddd4d0', w: '#fbf6ee',
  s1: '#16243e', s2: '#1f3a63', s3: '#2b5d93', s4: '#3f87c2', s5: '#6bb3e0', s6: '#a5d7f0', s7: '#d8f0f7',
  n1: '#2a1c3f', n2: '#46295c', n3: '#6c3a6e', d1: '#a8496a', d2: '#e0705e', d3: '#f4a35c', d4: '#ffd27a', d5: '#fff0b8',
  r1: '#4a1424', r2: '#7c1f2c', r3: '#b02e34', r4: '#e0473c', r5: '#ff7a59',
  o1: '#6a3a1e', o2: '#9a5a2a', o3: '#c98a3e', o4: '#e8b85c', y1: '#ffd84a', y2: '#fff27a',
  e1: '#1d3a24', e2: '#2c5a2e', e3: '#3f7f34', e4: '#64a83e', e5: '#9cd05a', e6: '#cfe98a',
  t1: '#3e2a20', t2: '#5c3e2c', t3: '#80583a', t4: '#a87b52', t5: '#cfa878', t6: '#ead2a2', t7: '#f6e8c8',
  m1: '#5a5a74', m2: '#8a8ea8', m3: '#bcc2d6', m4: '#e6eaf4',
  p1: '#3c1e5a', p2: '#5e2c84', p3: '#8a48b0', p4: '#b878d8',
  sk1: '#6a3e2a', sk2: '#9a6040', sk3: '#c98c62', sk4: '#eab48c', sk5: '#f6d0b0',
}).forEach(([k, v]) => P[k] = C(v));
// ---------- targets / buffers ----------
function buf(w, h) { return { w, h, d: new Uint32Array(w * h) }; }
function target(b) { const old = TG; TG = b; return old; }
const CACHE = {};
function cached(key, w, h, fn) { if (!CACHE[key]) { const b = buf(w, h), o = target(b), cx = CX, cy = CY; CX = 0; CY = 0; fn(b); target(o); CX = cx; CY = cy; CACHE[key] = b; } return CACHE[key]; }
// ---------- primitives (integer, camera-aware) ----------
function pset(x, y, c) { x = Math.floor(x - CX); y = Math.floor(y - CY); if (x >= 0 && y >= 0 && x < TG.w && y < TG.h) TG.d[y * TG.w + x] = c; }
function rect(x, y, w, h, c) {
  x = Math.floor(x - CX); y = Math.floor(y - CY); w = Math.floor(w); h = Math.floor(h);
  const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(TG.w, x + w), y1 = Math.min(TG.h, y + h);
  for (let j = y0; j < y1; j++) TG.d.fill(c, j * TG.w + x0, j * TG.w + x1);
}
function drect(x, y, w, h, c1, c2, lvl) {   // ordered dither between c1 (lvl 0) and c2 (lvl 1)
  x = Math.floor(x - CX); y = Math.floor(y - CY);
  const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(TG.w, x + Math.floor(w)), y1 = Math.min(TG.h, y + Math.floor(h));
  for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) TG.d[j * TG.w + i] = BAYER[(j & 3) * 4 + (i & 3)] < lvl ? c2 : c1;
}
function vgrad(x, y, w, h, cols) {   // dithered vertical gradient through a list of colours
  const n = cols.length - 1;
  for (let j = 0; j < h; j++) { const f = j / Math.max(1, h - 1) * n, k = Math.min(n - 1, Math.floor(f)); drect(x, y + j, w, 1, cols[k], cols[k + 1], f - k); }
}
function hline(x0, x1, y, c) { if (x1 < x0) [x0, x1] = [x1, x0]; rect(x0, y, x1 - x0 + 1, 1, c); }
function line(x0, y0, x1, y1, c) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy, n = 0;
  while (n++ < 4000) { pset(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
}
function ell(cx, cy, rx, ry, c) { for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + .5)) ** 2))); rect(cx - w, cy + j, 2 * w + 1, 1, c); } }
function circ(cx, cy, r, c) { ell(cx, cy, r, r, c); }
function ring(cx, cy, r, c) { for (let a = 0; a < 6.283; a += 1 / Math.max(4, r)) pset(cx + Math.round(Math.cos(a) * r), cy + Math.round(Math.sin(a) * r), c); }
function poly(pts, c) {   // scanline fill, even-odd
  let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
    const xs = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= y + .5) !== (b[1] <= y + .5)) xs.push(a[0] + (y + .5 - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
    xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) rect(Math.round(xs[i]), y, Math.round(xs[i + 1]) - Math.round(xs[i]), 1, c);
  }
}
function box(x, y, w, h, fill, edge = P.k) { rect(x, y, w, h, edge); rect(x + 1, y + 1, w - 2, h - 2, fill); }
function blit(b, x, y, o = {}) {   // copy buffer (0 = transparent); o.flip, o.tint (replace all), o.alpha dither (0..1)
  x = Math.floor(x - CX); y = Math.floor(y - CY);
  for (let j = 0; j < b.h; j++) { const yy = y + j; if (yy < 0 || yy >= TG.h) continue;
    for (let i = 0; i < b.w; i++) { const xx = x + i; if (xx < 0 || xx >= TG.w) continue; const c = b.d[j * b.w + (o.flip ? b.w - 1 - i : i)]; if (!c) continue;
      if (o.alpha !== undefined && BAYER[(yy & 3) * 4 + (xx & 3)] >= o.alpha) continue; TG.d[yy * TG.w + xx] = o.tint || c; } }
}
function blitS(b, x, y, k, o = {}) {   // nearest-neighbour scaled blit (k = 2, 3)
  x = Math.floor(x - CX); y = Math.floor(y - CY);
  for (let j = 0; j < b.h * k; j++) { const yy = y + j; if (yy < 0 || yy >= TG.h) continue; const sj = Math.floor(j / k);
    for (let i = 0; i < b.w * k; i++) { const xx = x + i; if (xx < 0 || xx >= TG.w) continue; const si = Math.floor(i / k), c = b.d[sj * b.w + (o.flip ? b.w - 1 - si : si)]; if (!c) continue;
      if (o.alpha !== undefined && BAYER[(yy & 3) * 4 + (xx & 3)] >= o.alpha) continue; TG.d[yy * TG.w + xx] = c; } }
}
function shade(x, y, w, h, lvl = .5, c = 0xff1c0d12) {   // dithered darkening overlay (shadows)
  x = Math.floor(x - CX); y = Math.floor(y - CY); for (let j = Math.max(0, y); j < Math.min(TG.h, y + h); j++) for (let i = Math.max(0, x); i < Math.min(TG.w, x + w); i++) if (BAYER[(j & 3) * 4 + (i & 3)] < lvl) TG.d[j * TG.w + i] = c;
}
function fade(lvl, c = P.k) {   // dithered full-screen fade toward c
  if (lvl <= 0) return; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (BAYER[(j & 3) * 4 + (i & 3)] < lvl) FB[j * W + i] = c;
}
// ---------- pixel text (thresholded glyphs, cached) ----------
const TXC = document.createElement('canvas'), TX = TXC.getContext('2d');
function textBuf(s, size, col, font = 'Pixelify', outline = P.k, bold = 400) {
  const key = `${s}|${size}|${col}|${font}|${outline}|${bold}`; if (CACHE[key]) return CACHE[key];
  const fam = font === 'Pixelify' ? "'Pixelify Sans'" : font === 'Press' ? "'Press Start 2P'" : "'Silkscreen'";
  TX.font = `${bold} ${size}px ${fam}`; const w = Math.ceil(TX.measureText(s).width) + 4, h = Math.ceil(size * 1.5) + 4;
  TXC.width = w; TXC.height = h; TX.font = `${bold} ${size}px ${fam}`; TX.textBaseline = 'top'; TX.fillStyle = '#fff'; TX.fillText(s, 2, 2 + Math.round(size * .1));
  const a = TX.getImageData(0, 0, w, h).data, b = buf(w + 2, h + 2);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (a[(j * w + i) * 4 + 3] > 110) {
    if (outline) for (const [dx, dy] of [[0, 1], [2, 1], [1, 0], [1, 2], [0, 0], [2, 2], [0, 2], [2, 0]]) { const q = (j + dy) * b.w + i + dx; if (!b.d[q]) b.d[q] = outline; }
  }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (a[(j * w + i) * 4 + 3] > 110) b.d[(j + 1) * b.w + i + 1] = col;
  // trim
  let x0 = b.w, x1 = 0, y0 = b.h, y1 = 0; for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) if (b.d[j * b.w + i]) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
  const t = buf(Math.max(1, x1 - x0 + 1), Math.max(1, y1 - y0 + 1)); for (let j = 0; j < t.h; j++) for (let i = 0; i < t.w; i++) t.d[j * t.w + i] = b.d[(j + y0) * b.w + i + x0];
  return CACHE[key] = t;
}
function text(s, x, y, size = 16, col = P.w, o = {}) {   // o.align: 'c'|'l'|'r', o.font, o.outline, o.screen (ignore camera)
  const b = textBuf(s, size, col, o.font || 'Pixelify', o.outline === undefined ? P.k : o.outline, o.bold || 400);
  const ax = o.align === 'l' ? 0 : o.align === 'r' ? b.w : Math.floor(b.w / 2);
  const cx = CX, cy = CY; if (o.screen) { CX = 0; CY = 0; } blit(b, x - ax, y - Math.floor(b.h / 2), { alpha: o.alpha }); CX = cx; CY = cy; return b.w;
}
// ---------- present ----------
function present() { LCTX.putImageData(IMG, 0, 0); CTX.drawImage(low, 0, 0, W * SCALE, H * SCALE); }
