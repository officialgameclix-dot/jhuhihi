// maps.js — pixel map of the Mediterranean from Natural Earth masks (page/map/*.png) with era layers.
const MAP = { meta: null, m: {} };
const LAYERS = ['land', 'rome509', 'r264', 'carth264', 'r146', 'gaul', 'r44', 'r117', 'gallic', 'palmyra', 'r395w', 'r395e', 'r476e', 'r555', 'r1453'];
async function loadMaps() {
  MAP.meta = await (await fetch(location.pathname.includes('thumb') ? '../page/map/meta.json' : 'map/meta.json')).json();
  const cvs = document.createElement('canvas'); cvs.width = 360; cvs.height = 270; const g = cvs.getContext('2d');
  for (const k of LAYERS) {
    const im = new Image(); im.src = (location.pathname.includes('thumb') ? '../page/' : '') + `map/${k}.png`; await im.decode(); g.clearRect(0, 0, 360, 270); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, 360, 270).data, m = new Uint8Array(360 * 270); for (let i = 0; i < m.length; i++) m[i] = d[i * 4] > 127 ? 1 : 0; MAP.m[k] = m;
  }
}
const MX = 60;   // map x offset on screen (360 wide map centred in 480)
function mp(lon, lat) { const M = MAP.meta; return [Math.round(MX + (lon - M.lon0) * M.k * M.s), Math.round((M.lat1 - lat) * M.s)]; }
// draw map. layers: [{k, c (palette key), c2 (dither partner), a (0..1 reveal via dither), edge}]
function drawMap(layers = [], o = {}) {
  const base = cached('mapbase', W, H, () => {
    const land = MAP.m.land;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const mx = x - MX, inside = mx >= 0 && mx < 360; const L = inside && land[y * 360 + mx];
      let c;
      if (L) { c = BAYER[(y & 3) * 4 + (x & 3)] < (.25 + .5 * (y / H)) ? P.t5 : P.t6; }
      else { const coast = inside && ((mx > 0 && land[y * 360 + mx - 1]) || (mx < 359 && land[y * 360 + mx + 1]) || (y > 0 && land[(y - 1) * 360 + mx]) || (y < H - 1 && land[(y + 1) * 360 + mx]));
        c = coast ? P.s4 : (BAYER[(y & 3) * 4 + (x & 3)] < .35 ? P.s2 : P.s3); }
      TG.d[y * W + x] = c;
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const mx = x - MX; if (mx < 1 || mx > 358 || y < 1 || y > H - 2) continue; const L = land[y * 360 + mx]; if (L && (!land[y * 360 + mx - 1] || !land[y * 360 + mx + 1] || !land[(y - 1) * 360 + mx] || !land[(y + 1) * 360 + mx])) TG.d[y * W + x] = P.t3; }
    // grid
    for (let lon = -10; lon <= 50; lon += 10) { const x = MX + Math.round((lon - MAP.meta.lon0) * MAP.meta.k * MAP.meta.s); for (let y = 0; y < H; y += 3) if (!land[y * 360 + x - MX]) TG.d[y * W + x] = P.s4; }
    // rivers
    for (const ls of Object.values(MAP.meta.rivers)) for (const l of ls) for (let i = 0; i < l.length - 1; i++) line(MX + l[i][0], l[i][1], MX + l[i + 1][0], l[i + 1][1], P.s4);
    // frame
    rect(0, 0, MX - 1, H, P.k2); rect(MX + 361, 0, W, H, P.k2);
  });
  const cx = CX, cy = CY; CX = 0; CY = 0; blit(base, 0, 0);
  for (const L of layers) {
    const m = MAP.m[L.k], a = L.a ?? 1; if (!m || a <= 0) continue; const c1 = P[L.c || 'r3'], c2 = P[L.c2 || L.c || 'r3'], edge = P[L.edge || 'r1'];
    for (let y = 0; y < H; y++) for (let x = 0; x < 360; x++) { if (!m[y * 360 + x]) continue; const b = BAYER[(y & 3) * 4 + (x & 3)]; if (b >= a) continue;
      const e = (x > 0 && !m[y * 360 + x - 1]) || (x < 359 && !m[y * 360 + x + 1]) || (y > 0 && !m[(y - 1) * 360 + x]) || (y < H - 1 && !m[(y + 1) * 360 + x]);
      FB[y * W + x + MX] = e ? edge : (b < .5 ? c1 : c2); }
  }
  CX = cx; CY = cy;
  if (o.title) label(o.title, W / 2, 12, { bg: 't7' });
}
function mapPin(lon, lat, name, o = {}) {
  const [x, y] = mp(lon, lat), a = o.a ?? 1; if (a <= 0) return; const cx = CX, cy = CY; CX = 0; CY = 0;
  const pulse = Math.floor(T * 3) % 2; rect(x - 2, y - 2, 5, 5, P.k); rect(x - 1, y - 1, 3, 3, P[o.c || 'y1']); if (pulse) ring(x, y, 4, P[o.c || 'y1']);
  CX = cx; CY = cy; if (name) label(name, x + (o.dx || 0), y + (o.dy ?? -10), { size: 8, bg: o.bg || 'w' });
}
function mapRoute(pts, k, c = 'r4') {   // animated dashed route, k 0..1 reveal
  const sp = pts.map(p => mp(p[0], p[1])); let tot = 0; const seg = []; for (let i = 0; i < sp.length - 1; i++) { const d = Math.hypot(sp[i + 1][0] - sp[i][0], sp[i + 1][1] - sp[i][1]); seg.push(d); tot += d; }
  let left = tot * clamp(k); const cx = CX, cy = CY; CX = 0; CY = 0;
  for (let i = 0; i < seg.length && left > 0; i++) { const f = Math.min(1, left / seg[i]); const n = Math.floor(seg[i] * f);
    for (let j = 0; j < n; j++) { const x = lerp(sp[i][0], sp[i + 1][0], j / seg[i]), y = lerp(sp[i][1], sp[i + 1][1], j / seg[i]); if ((j + Math.floor(T * 10)) % 4 < 3) { rect(Math.round(x) - 1, Math.round(y) - 1, 3, 3, P.k); } }
    for (let j = 0; j < n; j++) { const x = lerp(sp[i][0], sp[i + 1][0], j / seg[i]), y = lerp(sp[i][1], sp[i + 1][1], j / seg[i]); if ((j + Math.floor(T * 10)) % 4 < 3) pset(Math.round(x), Math.round(y), P[c]); }
    left -= seg[i]; if (f < 1) { const x = lerp(sp[i][0], sp[i + 1][0], f), y = lerp(sp[i][1], sp[i + 1][1], f); rect(Math.round(x) - 2, Math.round(y) - 2, 5, 5, P.k); rect(Math.round(x) - 1, Math.round(y) - 1, 3, 3, P.y2); } }
  CX = cx; CY = cy;
}
