// kit.js — flat sci-fi sitcom cartoon kit (original characters): helpers, characters, props.
const W = 1920, H = 1080, cv = document.getElementById('c'), X = cv.getContext('2d');
const INK = '#16122b', LW = 6;
let T = 0, BOIL = 0;                       // global time, line-boil step (12 fps wobble)
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
const easeBack = k => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
function hash(a, b = 0, c = 0) { let h = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return h - Math.floor(h); }
const wob = (x, y, amp = 1.6) => [x + (hash(x * .13, y * .17, BOIL) - .5) * amp * 2, y + (hash(y * .11, x * .19, BOIL + 9) - .5) * amp * 2];

// ---------- primitive shapes (fill + ink outline, with slight line boil) ----------
function poly(pts, fill, lw = LW, close = true) {
  X.beginPath(); pts.forEach((p, i) => { const [x, y] = wob(p[0], p[1]); i ? X.lineTo(x, y) : X.moveTo(x, y); }); if (close) X.closePath();
  if (fill) { X.fillStyle = fill; X.fill(); } if (lw) { X.lineWidth = lw; X.strokeStyle = INK; X.lineJoin = 'round'; X.lineCap = 'round'; X.stroke(); }
}
function blob(pts, fill, lw = LW) {   // smooth closed curve through points
  const n = pts.length; X.beginPath();
  const P = pts.map(p => wob(p[0], p[1]));
  for (let i = 0; i < n; i++) {
    const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
    if (i === 0) X.moveTo(p1[0], p1[1]);
    X.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  X.closePath(); if (fill) { X.fillStyle = fill; X.fill(); } if (lw) { X.lineWidth = lw; X.strokeStyle = INK; X.lineJoin = 'round'; X.stroke(); }
}
function ell(x, y, rx, ry, fill, lw = LW, rot = 0) {
  const [a, b] = wob(x, y, 1.2); X.beginPath(); X.ellipse(a, b, Math.max(.5, rx), Math.max(.5, ry), rot, 0, Math.PI * 2);
  if (fill) { X.fillStyle = fill; X.fill(); } if (lw) { X.lineWidth = lw; X.strokeStyle = INK; X.stroke(); }
}
function rect(x, y, w, h, fill, lw = LW, r = 0) {
  if (!r) return poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, lw);
  X.beginPath(); X.roundRect(x, y, w, h, r); if (fill) { X.fillStyle = fill; X.fill(); } if (lw) { X.lineWidth = lw; X.strokeStyle = INK; X.stroke(); }
}
function line(pts, color = INK, lw = LW) {
  X.beginPath(); pts.forEach((p, i) => { const [x, y] = wob(p[0], p[1]); i ? X.lineTo(x, y) : X.moveTo(x, y); });
  X.strokeStyle = color; X.lineWidth = lw; X.lineCap = 'round'; X.lineJoin = 'round'; X.stroke();
}
function curve(x0, y0, cx, cy, x1, y1, color = INK, lw = LW) {
  X.beginPath(); X.moveTo(x0, y0); X.quadraticCurveTo(cx, cy, x1, y1); X.strokeStyle = color; X.lineWidth = lw; X.lineCap = 'round'; X.stroke();
}
function grad(y0, y1, stops) { const g = X.createLinearGradient(0, y0, 0, y1); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g; }
function sky(stops) { X.fillStyle = grad(0, H, stops); X.fillRect(-400, -400, W + 800, H + 800); }
function txt(s, x, y, size, color = '#fff', o = {}) {
  X.save(); X.font = `${o.weight || 400} ${size}px ${o.font || "'Lilita One'"}`; X.textAlign = o.align || 'center'; X.textBaseline = 'middle';
  if (o.rot) { X.translate(x, y); X.rotate(o.rot); x = 0; y = 0; }
  if (o.stroke !== 0) { X.lineWidth = o.stroke || Math.max(4, size * .12); X.strokeStyle = o.strokeColor || INK; X.lineJoin = 'round'; X.strokeText(s, x, y); }
  X.fillStyle = color; X.fillText(s, x, y); X.restore();
}
function withA(a, fn) { if (a <= 0) return; X.save(); X.globalAlpha *= clamp(a); fn(); X.restore(); }
function at(x, y, s, fn, rot = 0) { X.save(); X.translate(x, y); if (rot) X.rotate(rot); X.scale(s, s); fn(); X.restore(); }
function glow(x, y, r, color, a = 1) {
  const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  X.save(); X.globalAlpha *= a; X.globalCompositeOperation = 'lighter'; X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); X.restore();
}
function star5(x, y, r1, r2, fill, lw = 5, rot = 0) {
  const p = []; for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? r2 : r1; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } poly(p, fill, lw);
}
function burst(x, y, r, fill = '#ffe14d', n = 12, lw = 6) {   // comic "POW" burst
  const p = []; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, rr = i % 2 ? r * .62 : r * (1 + .12 * hash(i, 3)); p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } poly(p, fill, lw);
}
function shadow(x, y, rx) { X.save(); X.fillStyle = 'rgba(20,10,40,.28)'; X.beginPath(); X.ellipse(x, y, rx, rx * .18, 0, 0, Math.PI * 2); X.fill(); X.restore(); }

// ---------- film data access ----------
let F = null, LINES = {}, BYSC = {};
function lineAt(t, who) { for (const l of F.lines) if (l.who === who && t >= l.t0 && t < l.t0 + l.dur) return l; return null; }
function mouthOf(who, t) { const l = lineAt(t, who); if (!l) return 0; const k = Math.floor((t - l.t0) * F.fps); return (+l.m[k] || 0) / 9; }
function talking(who, t) { return !!lineAt(t, who); }
const L = id => LINES[id];
const lt = (id, t = T) => t - LINES[id].t0;                 // seconds since line start
const lp = (id, t = T) => clamp((t - LINES[id].t0) / LINES[id].dur);   // 0..1 progress through line
const after = (id, d = 0, t = T) => t >= LINES[id].t0 + d;

// ---------- characters ----------
// Professor GLORB: small green three-eyed alien in a lab coat.  (x, y) = feet.
function glorb(x, y, s = 1, o = {}) {
  const m = o.m ?? mouthOf('GLORB', T), tk = m > 0 || talking('GLORB', T), bob = Math.sin(T * 7) * (tk ? 5 : 1.5), lk = o.look ?? 0;
  at(x, y, s, () => {
    shadow(0, 0, 90);
    const sq = 1 + (tk ? m * .04 : 0);
    // legs
    rect(-42, -60, 26, 60, '#3f8f3a', 5, 8); rect(16, -60, 26, 60, '#3f8f3a', 5, 8);
    ell(-34, -4, 32, 14, '#2b2540', 5); ell(34, -4, 32, 14, '#2b2540', 5);
    X.save(); X.translate(0, bob); X.scale(1, sq);
    // coat body
    poly([[-78, -58], [78, -58], [62, -190], [-62, -190]], o.coat || '#f4f1ea');
    poly([[-8, -188], [8, -188], [4, -70], [-4, -70]], null, 4, false);
    poly([[-40, -190], [0, -150], [-14, -190]], '#d9d3c4', 4); poly([[40, -190], [0, -150], [14, -190]], '#d9d3c4', 4);
    rect(30, -130, 30, 26, '#d9d3c4', 4, 4); line([[38, -136], [38, -150]], '#e2524a', 5);   // pocket + pen
    // arms
    const wave = o.arm ?? (tk ? Math.sin(T * 6) * .5 + .3 : .1);
    at(-64, -175, 1, () => { poly([[0, 0], [-16, 6], [-38, 70], [-20, 76]], '#f4f1ea', 5); ell(-30, 82, 14, 14, '#64c45a', 5); }, -.15);
    at(64, -175, 1, () => { poly([[0, 0], [16, 6], [38, 70], [20, 76]], '#f4f1ea', 5); ell(30, 82, 14, 14, '#64c45a', 5); }, -wave);
    // head
    X.save(); X.translate(0, -230 + (tk ? -m * 6 : 0));
    // eye stalks
    const sw = Math.sin(T * 2.3) * 8;
    curve(-38, -60, -60 + sw, -110, -54 + sw, -150, INK, 16); curve(-38, -60, -60 + sw, -110, -54 + sw, -150, '#64c45a', 9);
    curve(38, -60, 60 - sw, -110, 54 - sw, -150, INK, 16); curve(38, -60, 60 - sw, -110, 54 - sw, -150, '#64c45a', 9);
    blob([[-95, -20], [-80, -70], [0, -88], [80, -70], [95, -20], [70, 40], [0, 54], [-70, 40]], o.skin || '#64c45a');
    ell(-40, 20, 14, 8, 'rgba(255,120,140,.35)', 0); ell(40, 20, 14, 8, 'rgba(255,120,140,.35)', 0);
    const blink = (T * .37 % 1) > .965;
    const eye = (ex, ey, r) => {
      ell(ex, ey, r, blink ? 3 : r, '#fff', 5);
      if (!blink) { ell(ex + lk * r * .35, ey + 2, r * .42, r * .42, INK, 0); ell(ex + lk * r * .35 + r * .15, ey - r * .15, r * .13, r * .13, '#fff', 0); }
    };
    eye(-54 + sw, -160, 18); eye(54 - sw, -160, 18); eye(0, -30, 30);
    if (o.shades) { rect(-50, -48, 100, 34, '#111', 4, 10); line([[-50, -36], [-90, -46]], INK, 5); }
    // mouth
    if (m > .05) { ell(0, 24, 30, 6 + m * 22, '#3a1030', 5); ell(0, 24 + (6 + m * 22) * .45, 16, 5 + m * 6, '#e86a8a', 0); }
    else curve(-26, 20, 0, 34 + (o.smile ?? 6), 26, 20, INK, 6);
    X.restore(); X.restore();
  });
}
// DEX: lanky nervous teen intern, teal hair, orange hoodie, round glasses.
function dex(x, y, s = 1, o = {}) {
  const m = o.m ?? mouthOf('DEX', T), tk = m > 0 || talking('DEX', T), bob = Math.sin(T * 6.5 + 1) * (tk ? 4 : 1.2), lk = o.look ?? 0;
  const SK = '#c98b5e';
  at(x, y, s, () => {
    shadow(0, 0, 80);
    if (o.flip) X.scale(-1, 1);
    // legs
    poly([[-34, -200], [-6, -200], [-12, -18], [-36, -18]], '#3d5aa8', 5); poly([[6, -200], [34, -200], [36, -18], [12, -18]], '#3d5aa8', 5);
    rect(-52, -24, 46, 24, '#fff', 5, 10); rect(8, -24, 46, 24, '#fff', 5, 10); line([[-48, -8], [-12, -8]], '#e2524a', 4); line([[12, -8], [50, -8]], '#e2524a', 4);
    X.save(); X.translate(0, bob);
    // hoodie
    poly([[-62, -196], [62, -196], [70, -330], [40, -352], [-40, -352], [-70, -330]], o.hood || '#f0812e');
    rect(-36, -260, 72, 40, '#d96d1f', 4, 10); line([[-14, -350], [-18, -300]], '#fff', 4); line([[14, -350], [18, -300]], '#fff', 4);
    // arms
    const nerv = o.panic ? Math.sin(T * 30) * .25 : 0, wave = o.arm ?? (tk ? Math.sin(T * 5.5) * .35 + .25 : 0);
    at(-62, -336, 1, () => { poly([[0, 0], [-22, 8], [-30, 130], [-8, 132]], o.hood || '#f0812e', 5); ell(-19, 142, 15, 15, SK, 5); }, .08 + (o.panic ? -.9 + nerv : 0));
    at(62, -336, 1, () => { poly([[0, 0], [22, 8], [30, 130], [8, 132]], o.hood || '#f0812e', 5); ell(19, 142, 15, 15, SK, 5); }, -.08 - wave + (o.panic ? .9 - nerv : 0));
    // neck + head
    rect(-14, -372, 28, 26, SK, 5);
    X.save(); X.translate(0, -440 + (tk ? -m * 5 : 0));
    blob([[-58, -30], [-48, -78], [0, -92], [48, -78], [58, -30], [50, 30], [0, 62], [-50, 30]], SK);
    ell(-62, 0, 12, 18, SK, 5); ell(62, 0, 12, 18, SK, 5);
    // hair: teal spiky quiff
    poly([[-60, -40], [-70, -80], [-40, -86], [-46, -118], [-10, -96], [6, -132], [24, -98], [58, -118], [50, -82], [72, -70], [58, -36], [30, -64], [-20, -60]], '#2fb8a8', 5);
    // glasses + eyes
    const blink = ((T + 1.7) * .33 % 1) > .965, eo = o.panic ? 3 : 0;
    for (const ex of [-24, 24]) {
      ell(ex, -16, 20, blink ? 2 : 20 + eo, '#fff', 0);
      if (!blink) ell(ex + lk * 7, -14, 7 + (o.panic ? -2 : 0), 7 + (o.panic ? -2 : 0), INK, 0);
      ell(ex, -16, 22, 22, null, 5);
    }
    line([[-2, -18], [2, -18]], INK, 5);
    curve(-40, -46, -24, -54 - (o.panic ? 8 : 0), -8, -46, INK, 5); curve(8, -46, 24, -54 - (o.panic ? 8 : 0), 40, -46, INK, 5);
    // mouth
    if (m > .05) { ell(0, 30, 18, 4 + m * 18, '#3a1030', 5); ell(0, 30 + (4 + m * 18) * .4, 10, 3 + m * 5, '#e86a8a', 0); }
    else if (o.panic) ell(0, 30, 10, 12, '#3a1030', 5);
    else curve(-16, 28, 0, 34, 16, 28, INK, 5);
    X.restore(); X.restore();
  });
}
// CHRONA: the time-taxi's floating AI drone (cyan face screen, waveform mouth).
function chrona(x, y, s = 1, o = {}) {
  const m = o.m ?? mouthOf('CHRONA', T), tk = talking('CHRONA', T), hov = Math.sin(T * 2.2) * 10;
  at(x, y + hov, s, () => {
    glow(0, 0, 190, 'rgba(80,240,255,.55)', tk ? .9 : .35);
    line([[0, -78], [0, -120]], INK, 6); ell(0, -126, 10, 10, tk ? '#ff4fd8' : '#b45fd0', 4);
    ell(0, 0, 92, 82, '#b9c4d6'); ell(0, 0, 70, 60, '#0d2a40', 5);
    // face: arcs eyes + waveform mouth
    X.save(); X.beginPath(); X.ellipse(0, 0, 66, 56, 0, 0, Math.PI * 2); X.clip();
    X.fillStyle = 'rgba(60,220,255,.12)'; for (let i = -60; i < 60; i += 8) X.fillRect(-70, i, 140, 3);
    X.restore();
    X.strokeStyle = '#5ef0ff'; X.lineWidth = 6; X.lineCap = 'round';
    const bl = ((T + .6) * .29 % 1) > .965;
    for (const ex of [-24, 24]) { X.beginPath(); if (bl) { X.moveTo(ex - 10, -14); X.lineTo(ex + 10, -14); } else X.arc(ex, -10, 11, Math.PI * 1.1, Math.PI * 1.9); X.stroke(); }
    X.beginPath(); for (let i = 0; i <= 12; i++) { const xx = -30 + i * 5, a = tk ? (m * 18 + 3) * Math.sin(i * 1.3 + T * 30) * Math.sin(i / 12 * Math.PI) : 0; i ? X.lineTo(xx, 22 + a) : X.moveTo(xx, 22 + a); } X.stroke();
    ell(-100, 0, 16, 30, '#8f9bb3', 5); ell(100, 0, 16, 30, '#8f9bb3', 5);
  });
}
// Generic Roman (original cartoon extras).  o: toga, laurel, crown, helmet, beard, skin, facing, scale y-stretch
function roman(x, y, s = 1, o = {}) {
  const SK = o.skin || '#e8b48a', C = o.toga || '#f2ead8', b = Math.sin(T * 5 + x) * (o.still ? 0 : 2), m = o.m || 0;
  at(x, y, s, () => {
    shadow(0, 0, 60); if (o.facing < 0) X.scale(-1, 1);
    rect(-26, -40, 18, 40, SK, 5, 6); rect(8, -40, 18, 40, SK, 5, 6);
    X.save(); X.translate(0, b);
    if (o.armor) { poly([[-48, -40], [48, -40], [40, -190], [-40, -190]], '#c33b3b'); rect(-38, -180, 76, 70, '#d9a93b', 5, 8); for (let i = 0; i < 4; i++) line([[-46 + i * 30, -40], [-42 + i * 30, -80]], INK, 4); }
    else { poly([[-50, -36], [50, -36], [36, -196], [-36, -196]], C); curve(-36, -190, 10, -120, 44, -50, INK, 5); if (o.stripe) curve(-30, -186, 14, -118, 46, -46, o.stripe, 7); }
    const ag = o.arm ?? Math.sin(T * 3 + x) * .15;
    at(-40, -180, 1, () => { poly([[0, 0], [-14, 4], [-22, 70], [-8, 72]], o.armor ? '#c33b3b' : C, 5); ell(-15, 78, 11, 11, SK, 4); }, .1);
    at(40, -180, 1, () => { poly([[0, 0], [14, 4], [22, 70], [8, 72]], o.armor ? '#c33b3b' : C, 5); ell(15, 78, 11, 11, SK, 4); if (o.hold) o.hold(); }, -ag);
    X.save(); X.translate(0, -238);
    ell(0, 0, 44, 48, SK);
    if (o.beard) blob([[-40, 0], [40, 0], [30, 44], [0, 56], [-30, 44]], o.beard, 5);
    if (o.hair !== false && !o.helmet) blob([[-46, -6], [-40, -40], [0, -54], [40, -40], [46, -6], [30, -30], [-30, -30]], o.hair || '#4a3020', 5);
    ell(-15, -6, 6, o.wide ? 9 : 6, INK, 0); ell(15, -6, 6, o.wide ? 9 : 6, INK, 0);
    blob([[0, -2], [10, 14], [0, 18], [-6, 14]], SK, 4);
    if (m > .05) ell(0, 28, 10, 3 + m * 10, '#3a1030', 4); else curve(-10, 28, 0, 32 + (o.frown ? -8 : 2), 10, 28, INK, 4);
    if (o.laurel) { for (let i = 0; i < 6; i++) { ell(-38 + i * 4, -30 + i * 2 - i * i * .9, 10, 5, '#5fae3a', 3, -.6 + i * .2); ell(38 - i * 4, -30 + i * 2 - i * i * .9, 10, 5, '#5fae3a', 3, .6 - i * .2); } }
    if (o.crown) poly([[-34, -36], [-34, -66], [-18, -50], [0, -72], [18, -50], [34, -66], [34, -36]], '#ffcf3d', 5);
    if (o.helmet) { blob([[-48, 0], [-44, -40], [0, -56], [44, -40], [48, 0], [30, -16], [-30, -16]], o.helmet, 5); poly([[-8, -54], [8, -54], [30, -90], [-30, -90]], '#c33b3b', 4); }
    X.restore(); X.restore();
  });
}
// ---------- props ----------
function hut(x, y, s = 1) { at(x, y, s, () => { rect(-60, -70, 120, 70, '#b07a4a'); rect(-16, -50, 32, 50, '#5a3a24', 5); poly([[-84, -64], [0, -150], [84, -64]], '#d8b25a'); for (let i = -60; i <= 60; i += 20) line([[i * .9, -70], [i * .2, -140]], '#a8843c', 3); }); }
function column(x, y, h, s = 1, c = '#efe8d8') { at(x, y, s, () => { rect(-40, -24, 80, 24, c, 5); rect(-28, -h + 24, 56, h - 48, c, 5); for (let i = -14; i <= 14; i += 14) line([[i, -h + 30], [i, -30]], 'rgba(22,18,43,.35)', 3); rect(-44, -h, 88, 26, c, 5); }); }
function temple(x, y, s = 1, c = '#efe8d8') { at(x, y, s, () => { rect(-230, -30, 460, 30, c); for (let i = 0; i < 6; i++) column(-190 + i * 76, -30, 230, 1, c); rect(-240, -290, 480, 34, c); poly([[-250, -290], [0, -390], [250, -290]], c); }); }
function wolf(x, y, s = 1) { at(x, y, s, () => {
  shadow(0, 0, 120);
  for (const lx of [-70, -40, 50, 80]) rect(lx - 10, -60, 20, 60, '#8a8f9c', 5, 6);
  blob([[-110, -70], [-60, -120], [60, -118], [110, -80], [100, -50], [-90, -48]], '#9aa0ae');
  poly([[-110, -84], [-170, -110], [-130, -70]], '#9aa0ae', 5);  // tail
  blob([[80, -110], [120, -160], [170, -150], [200, -126], [170, -100], [120, -90]], '#9aa0ae');
  poly([[118, -150], [124, -190], [142, -156]], '#9aa0ae', 5); poly([[146, -152], [160, -188], [168, -150]], '#9aa0ae', 5);
  ell(156, -134, 6, 6, INK, 0); ell(198, -126, 8, 6, INK, 0); curve(170, -112, 182, -106, 194, -112, INK, 4);
}); }
function baby(x, y, s = 1, ph = 0) { at(x, y, s, () => { ell(0, 0, 30, 22, '#f4f1ea'); ell(26, -12, 18, 18, '#e8b48a'); ell(30, -14, 3, 3, INK, 0); curve(22, -2, 28, 2 + Math.sin(T * 6 + ph) * 3, 34, -2, INK, 3); }); }
function elephant(x, y, s = 1, ph = 0) { const st = Math.sin(T * 5 + ph) * 6; at(x, y, s, () => {
  shadow(0, 0, 120);
  for (const [lx, d] of [[-70, st], [-30, -st], [40, st], [80, -st]]) rect(lx - 16, -90 + d * .3, 32, 90, '#8d8aa0', 5, 8);
  blob([[-110, -110], [-60, -170], [60, -170], [110, -120], [100, -80], [-100, -76]], '#a19eb6');
  blob([[90, -170], [150, -190], [190, -150], [180, -100], [140, -90], [100, -110]], '#a19eb6');
  ell(116, -140, 34, 46, '#8d8aa0', 5); ell(160, -150, 6, 6, INK, 0);
  curve(184, -120, 214, -70 + st, 200, -30, INK, 22); curve(184, -120, 214, -70 + st, 200, -30, '#a19eb6', 13);
  poly([[176, -112], [210, -100], [178, -100]], '#fffbe9', 4);
  rect(-50, -200, 90, 40, '#c33b3b', 5, 6); poly([[-40, -200], [30, -200], [20, -240], [-30, -240]], '#d9a93b', 5);
}); }
function horse(x, y, s = 1, o = {}) { const st = Math.sin(T * 6) * (o.walk ? 8 : 0); at(x, y, s, () => {
  shadow(0, 0, 110);
  for (const [lx, d] of [[-60, st], [-34, -st], [50, st], [74, -st]]) rect(lx - 10, -90, 20, 90 + d * .2, o.c || '#8a5a34', 5, 6);
  blob([[-90, -100], [-40, -140], [60, -140], [90, -110], [80, -84], [-80, -84]], o.c || '#9a6a40');
  poly([[60, -130], [110, -210], [140, -200], [100, -116]], o.c || '#9a6a40');
  blob([[100, -210], [150, -226], [178, -190], [160, -176], [116, -186]], o.c || '#9a6a40');
  ell(136, -206, 5, 5, INK, 0); poly([[104, -214], [112, -240], [122, -214]], o.c || '#9a6a40', 4);
  poly([[96, -212], [70, -150], [86, -146], [108, -200]], '#3a2416', 4); poly([[-90, -110], [-130, -60], [-110, -56]], '#3a2416', 4);
  if (o.toga) { poly([[-60, -140], [60, -142], [52, -86], [-54, -86]], '#f2ead8', 5); curve(-50, -138, 0, -100, 46, -88, '#7a2f8f', 8); }
  if (o.sash) { rect(-30, -150, 70, 24, '#ffcf3d', 4, 6); }
}); }
function flames(x, y, s = 1, ph = 0) { at(x, y, s, () => {
  for (let i = 0; i < 3; i++) {
    const k = (T * 4 + ph + i * .7), w = 1 - i * .28, f = ['#ff5a2a', '#ff9a2a', '#ffe14d'][i];
    blob([[-60 * w, 0], [-70 * w, -60 * w - Math.sin(k) * 10], [-20 * w, -110 * w], [0, -170 * w - Math.sin(k * 1.3) * 20], [24 * w, -100 * w], [66 * w, -70 * w + Math.sin(k) * 8], [60 * w, 0]], f, i ? 0 : 5);
  }
}); }
function dust(x, y, r) {   // comic fight cloud
  const n = 14, p = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, rr = r * (.8 + .25 * Math.sin(i * 2.3 + T * 14)); p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * .7]); }
  blob(p, '#efe6d2', 7);
  for (let i = 0; i < 7; i++) { const a = T * 9 + i * .9, d = r * .55; star5(x + Math.cos(a) * d, y + Math.sin(a * 1.3) * d * .5, 18, 8, '#ffe14d', 4, a); }
}
function coin(x, y, r, silver = 1, rot = 0) {
  const c = `rgb(${lerp(160, 215, silver)},${lerp(120, 215, silver)},${lerp(80, 225, silver)})`;
  ell(x, y, r * Math.abs(Math.cos(rot)) + 2, r, c, 5); if (Math.abs(Math.cos(rot)) > .4) { ell(x, y, r * .7 * Math.abs(Math.cos(rot)), r * .7, null, 3); }
}
function ship(x, y, s = 1, sail = '#f2ead8', hull = '#7a4a2a') { at(x, y + Math.sin(T * 2 + x) * 6, s, () => {
  poly([[-150, -20], [150, -20], [110, 40], [-120, 40]], hull); line([[-30, -20], [-30, -190]], INK, 8);
  poly([[-30, -180], [70, -170], [60, -40], [-30, -40]], sail); for (let i = 0; i < 7; i++) line([[-120 + i * 34, 40], [-130 + i * 34, 80]], INK, 4);
}); }
function banner(x, y, w, h, s, fill = '#c33b3b', color = '#ffcf3d', size) {
  poly([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2 - 30, y], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2], [x - w / 2 + 30, y]], fill);
  txt(s, x, y + 3, size || h * .55, color);
}
function sign(x, y, s, w = 260, rot = 0, fill = '#e9c48a') { at(x, y, 1, () => { rect(-10, -10, 20, 150, '#8a5a34', 5); rect(-w / 2, -90, w, 84, fill, 6, 10); txt(s, 0, -48, 46, INK, { stroke: 0 }); }, rot); }
function dove(x, y, s = 1) { const f = Math.sin(T * 14 + x) * .6; at(x, y, s, () => { ell(0, 0, 30, 16, '#fff', 4); ell(28, -8, 12, 11, '#fff', 4); poly([[38, -8], [52, -4], [38, -2]], '#ffb43d', 3); at(-4, -4, 1, () => poly([[0, 0], [-30, -40], [10, -8]], '#fff', 4), f); }); }
function cloudPuff(x, y, s = 1, fill = '#fff') { at(x, y, s, () => blob([[-120, 20], [-110, -30], [-50, -60], [10, -70], [70, -50], [120, -10], [110, 26]], fill, 5)); }
function hills(baseY, fills, seed = 1) {
  fills.forEach((f, k) => {
    const p = [[-300, H + 300]]; for (let i = 0; i <= 12; i++) { const x = -300 + i * 210; p.push([x, baseY - k * 70 - 60 - 90 * hash(i, seed + k) - 40 * Math.sin(i * 1.3 + k)]); } p.push([W + 300, H + 300]);
    blob(p.slice(1, -1).concat([[W + 300, H + 300], [-300, H + 300]]), f, 6);
  });
}
// time-taxi saucer
function saucer(x, y, s = 1, o = {}) { at(x, y + Math.sin(T * 3) * 6, s, () => {
  if (o.beam) { X.save(); X.globalAlpha = .35 * o.beam; X.fillStyle = '#7dff6a'; X.beginPath(); X.moveTo(-60, 20); X.lineTo(60, 20); X.lineTo(180, 400); X.lineTo(-180, 400); X.fill(); X.restore(); }
  ell(0, -40, 90, 70, 'rgba(160,240,255,.55)'); ell(0, 0, 230, 54, '#b9c4d6'); ell(0, 10, 160, 22, '#8f9bb3', 5);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + T * 3; if (Math.sin(a) > -.2) ell(Math.cos(a) * 190, 8 + Math.sin(a) * 18, 12, 9, (i + Math.floor(T * 4)) % 2 ? '#ff4fd8' : '#7dff6a', 3); }
  rect(-70, -112, 140, 22, '#ffcf3d', 4, 8); txt('TIME TAXI', 0, -100, 18, INK, { stroke: 0 });
  poly([[120, 30], [160, 80], [180, 80]], '#8f9bb3', 5); poly([[-120, 30], [-160, 80], [-180, 80]], '#8f9bb3', 5);
}); }
// portal swirl
function portal(x, y, r, a = 1) {
  if (r <= 1) return; X.save(); X.globalAlpha = a;
  X.beginPath(); X.arc(x, y, r, 0, Math.PI * 2); X.fillStyle = '#1a6b2a'; X.fill();
  for (let i = 0; i < 9; i++) {
    X.beginPath(); const rr = r * (1 - i / 9);
    for (let k = 0; k < 60; k++) { const ang = k / 60 * Math.PI * 2 + T * (3 + i * .4) + i, d = rr * (.86 + .14 * Math.sin(ang * 3 + T * 6)); k ? X.lineTo(x + Math.cos(ang) * d, y + Math.sin(ang) * d) : X.moveTo(x + Math.cos(ang) * d, y + Math.sin(ang) * d); }
    X.closePath(); X.fillStyle = ['#2fa84a', '#7dff6a', '#3fd06a', '#c8ff9a', '#1f8a3a'][i % 5]; X.fill();
  }
  X.beginPath(); X.arc(x, y, r * .12, 0, Math.PI * 2); X.fillStyle = '#eaffd8'; X.fill();
  X.beginPath(); X.arc(x, y, r, 0, Math.PI * 2); X.lineWidth = 10; X.strokeStyle = INK; X.stroke(); X.restore();
}
// hologram map (lon/lat equirectangular into rect)
let GEO = null;
function mapProj(r) { const [a, b, c, d] = GEO.bbox, k = Math.cos(40 * Math.PI / 180), sx = r.w / ((c - a) * k), sy = r.h / (d - b), s = Math.min(sx, sy); const ox = r.x + (r.w - (c - a) * k * s) / 2, oy = r.y + (r.h - (d - b) * s) / 2; return (lon, lat) => [ox + (lon - a) * k * s, oy + (d - lat) * s]; }
function mapPolys(pr, ps, fill, stroke, lw = 3) { X.beginPath(); for (const p of ps) p.forEach((q, i) => { const [x, y] = pr(q[0], q[1]); i ? X.lineTo(x, y) : X.moveTo(x, y); }); if (fill) { X.fillStyle = fill; X.fill('evenodd'); } if (stroke) { X.strokeStyle = stroke; X.lineWidth = lw; X.lineJoin = 'round'; X.stroke(); } }
function holoMap(r, regs = [], o = {}) {
  rect(r.x - 20, r.y - 20, r.w + 40, r.h + 40, '#071a2e', 8, 24);
  X.save(); X.beginPath(); X.roundRect(r.x - 16, r.y - 16, r.w + 32, r.h + 32, 20); X.clip();
  const pr = mapProj(r);
  X.strokeStyle = 'rgba(80,230,255,.12)'; X.lineWidth = 2; for (let lo = -10; lo <= 50; lo += 10) { const [x0, y0] = pr(lo, 58), [x1, y1] = pr(lo, 22); X.beginPath(); X.moveTo(x0, y0); X.lineTo(x1, y1); X.stroke(); }
  for (let la = 25; la <= 55; la += 10) { const [x0, y0] = pr(-12, la), [x1, y1] = pr(50, la); X.beginPath(); X.moveTo(x0, y0); X.lineTo(x1, y1); X.stroke(); }
  mapPolys(pr, GEO.land, '#13405c', '#5ef0ff', 2.5);
  for (const g of regs) if (g.a > 0) withA(g.a, () => mapPolys(pr, GEO.reg[g.k], g.fill, g.stroke || '#fff', 3));
  X.fillStyle = 'rgba(94,240,255,.06)'; for (let y = r.y - 16; y < r.y + r.h + 16; y += 6) X.fillRect(r.x - 16, y + (T * 30 % 6), r.w + 32, 2);
  X.restore();
  if (o.label) txt(o.label, r.x + r.w / 2, r.y - 4, 44, '#5ef0ff', { strokeColor: '#071a2e' });
  return pr;
}
function pin(pr, lon, lat, label, color = '#ffcf3d', a = 1, size = 34, dy = -36) { withA(a, () => { const [x, y] = pr(lon, lat); ell(x, y, 12, 12, color, 4); glow(x, y, 50, color, .6); if (label) txt(label, x, y + dy, size, '#fff'); }); }
