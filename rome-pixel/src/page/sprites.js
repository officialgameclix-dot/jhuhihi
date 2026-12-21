// sprites.js — pixel people, animals, ships, buildings, landscapes, effects (all original, procedural).
// ================= PEOPLE =================
// spec: {skin, body, cloth, trim, hair, hstyle, beard, helm, crown, hold, shield, fem}
// body: toga|tunic|armor|robe|gaul|fur|dress|glad|kaftan|egypt|cloak
const SKIN = ['sk1', 'sk2', 'sk3', 'sk4', 'sk5'];
function personBuf(s, frame) {
  const key = 'P' + JSON.stringify(s) + frame;
  return cached(key, 22, 34, () => {
    const ox = 11, oy = 32; // feet center
    const R = (x, y, w, h, c) => rect(ox + x, oy + y, w, h, c), D = (x, y, c) => pset(ox + x, oy + y, c);
    const sk = P[s.skin || 'sk4'], skd = P[{ sk1: 'k3', sk2: 'sk1', sk3: 'sk2', sk4: 'sk3', sk5: 'sk4' }[s.skin || 'sk4']];
    const cl = P[s.cloth || 'w'], cld = P[s.clothD || ({ w: 'g3', r3: 'r2', r4: 'r3', p2: 'p1', p3: 'p2', s3: 's2', s4: 's3', t4: 't3', t3: 't2', e3: 'e2', o3: 'o2', g3: 'g2', m2: 'm1', y1: 'o4', d4: 'o4', t5: 't4', k3: 'k2', g2: 'g1', e4: 'e3', o2: 'o1', n3: 'n2', d1: 'r2' }[s.cloth || 'w'] || 'g2')];
    const walk = frame % 4, legA = [0, 1, 0, -1][walk], legB = -legA, bob = (walk % 2) ? -1 : 0;
    const long = ['toga', 'robe', 'dress', 'egypt', 'kaftan'].includes(s.body);
    // legs / feet
    if (!long || s.body === 'toga') {
      const lc = s.body === 'gaul' || s.body === 'fur' ? P[s.legs || 't3'] : sk;
      R(-3 + legA, -8, 2, 7, lc); R(1 + legB, -8, 2, 7, lc);
      if (s.body === 'armor' || s.body === 'glad') { R(-3 + legA, -4, 2, 1, P.t2); R(1 + legB, -4, 2, 1, P.t2); }
      R(-4 + legA, -1, 3, 1, P.t1); R(1 + legB, -1, 3, 1, P.t1);
    } else { R(-3, -1, 2, 1, P.t1); R(1, -1, 2, 1, P.t1); }
    // torso
    const ty = -19 + bob;
    if (s.body === 'armor') {
      R(-4, ty, 8, 12, P.r3); R(-4, ty + 9, 8, 3, P.r2);                  // tunic + skirt
      for (let i = 0; i < 4; i++) { R(-4, ty + 1 + i * 2, 8, 1, P.m3); R(-4, ty + 2 + i * 2, 8, 1, P.m2); }   // lorica bands
      R(-4, ty + 9, 8, 1, P.t2); for (let i = 0; i < 4; i++) R(-4 + i * 2, ty + 10, 1, 2, P.t2);       // belt + straps
    } else if (s.body === 'glad') { R(-4, ty + 6, 8, 6, P.o3); R(-4, ty + 9, 8, 1, P.t2); R(-4, ty, 8, 6, sk); R(-4, ty, 1, 6, skd); R(-5, ty, 2, 8, P.m2); }
    else if (s.body === 'fur') { R(-4, ty, 8, 12, P.t3); for (let i = 0; i < 8; i += 2) D(-4 + i, ty + 11, P.t2); R(-5, ty, 10, 3, P.t4); }
    else if (s.body === 'gaul') { R(-4, ty, 8, 11, cl); for (let j = 0; j < 11; j += 3) R(-4, ty + j, 8, 1, cld); R(-4, ty + 8, 8, 1, P.t2); }
    else if (long) {
      R(-4, ty, 8, 18, cl); R(2, ty, 2, 18, cld); R(-5, ty + 12, 10, 6, cl); R(3, ty + 12, 2, 6, cld);
      if (s.body === 'toga') { for (let i = 0; i < 9; i++) D(-3 + Math.floor(i * .8), ty + i, s.trim ? P[s.trim] : cld); R(-4, ty + 16, 10, 1, s.trim ? P[s.trim] : cld); }
      if (s.body === 'egypt') { R(-4, ty, 8, 2, P.y1); D(-3, ty + 2, P.s4); D(2, ty + 2, P.r3); }
      if (s.body === 'kaftan') { R(-1, ty, 2, 18, P[s.trim || 'y1']); R(-4, ty + 8, 8, 1, P.y1); }
      if (s.body === 'robe' && s.trim) { R(-1, ty, 2, 18, P[s.trim]); R(-5, ty + 16, 10, 1, P[s.trim]); }
    } else {   // tunic
      R(-4, ty, 8, 11, cl); R(2, ty, 2, 11, cld); R(-4, ty + 7, 8, 1, P.t2); if (s.trim) R(-4, ty + 10, 8, 1, P[s.trim]);
    }
    if (s.body === 'cloak' || s.cape) { R(-6, ty, 3, 15, P[s.cape || 'r3']); R(-6, ty, 1, 15, P[s.capeD || 'r2']); }
    // arms
    const armC = ['armor', 'glad', 'tunic', 'gaul'].includes(s.body) ? sk : cl, armD = armC === sk ? skd : cld;
    const raise = s.raise ? -6 : 0;
    R(-6, ty + 1, 2, 7, armD); D(-6, ty + 8, sk); D(-5, ty + 8, skd);                 // back arm
    if (s.raise) { R(4, ty - 5, 2, 7, armC); R(4, ty - 6, 2, 1, sk); } else { R(4, ty + 1, 2, 7, armC); R(4, ty + 8, 2, 1, sk); }
    // head
    const hy = ty - 8;
    R(-3, hy, 7, 7, sk); R(3, hy + 1, 1, 5, skd); R(-1, hy + 7, 3, 1, skd);            // face + neck shadow
    D(1, hy + 3, P.k); D(2, hy + 3, P.k); D(4, hy + 4, sk); D(2, hy + 5, skd);           // eye, nose, mouth
    const hc = P[s.hair || 't1'];
    if (!s.helm || s.helm === 'none') {
      if (s.hstyle === 'bald') { R(-3, hy, 3, 2, hc); }
      else if (s.hstyle === 'long' || s.fem) { R(-4, hy - 1, 8, 3, hc); R(-4, hy, 3, 9, hc); }
      else if (s.hstyle === 'curly') { R(-4, hy - 1, 8, 3, hc); for (let i = 0; i < 8; i += 2) D(-4 + i, hy - 2, hc); R(-4, hy, 2, 5, hc); }
      else { R(-3, hy - 1, 7, 2, hc); R(-4, hy, 2, 4, hc); }
    }
    if (s.beard) { R(-1, hy + 4, 5, 3, P[s.beard]); D(2, hy + 5, sk); }
    if (s.helm === 'galea') { R(-4, hy - 2, 8, 4, P.m3); R(-4, hy + 2, 2, 4, P.m2); R(3, hy + 2, 1, 3, P.m2); R(-2, hy - 5, 4, 3, P[s.crest || 'r4']); R(-4, hy + 1, 8, 1, P.o3); }
    if (s.helm === 'centurion') { R(-4, hy - 2, 8, 4, P.m3); R(-6, hy - 5, 12, 3, P.r4); R(-4, hy + 2, 2, 4, P.m2); }
    if (s.helm === 'cone') { poly([[ox - 4, oy + hy + 2], [ox, oy + hy - 6], [ox + 4, oy + hy + 2]], P.m2); R(-4, hy + 1, 8, 1, P.t2); }
    if (s.helm === 'furhat') { R(-4, hy - 3, 8, 4, P.t4); R(-4, hy - 3, 8, 1, P.t5); }
    if (s.helm === 'turban') { R(-4, hy - 4, 8, 5, P.w); R(-4, hy - 2, 8, 1, P.g3); D(0, hy - 5, P.r4); }
    if (s.helm === 'gallic') { R(-4, hy - 2, 8, 3, P.o3); R(-1, hy - 4, 2, 2, P.o4); }
    if (s.crown === 'laurel') { for (let i = -4; i <= 4; i += 2) D(i, hy - 1 - (Math.abs(i) < 3 ? 1 : 0), P.e4); D(-4, hy, P.e3); }
    if (s.crown === 'gold') { R(-3, hy - 3, 7, 2, P.y1); D(-3, hy - 4, P.y1); D(0, hy - 4, P.y1); D(3, hy - 4, P.y1); D(0, hy - 2, P.r4); }
    if (s.crown === 'diadem') { R(-3, hy - 1, 7, 1, P.y1); D(0, hy - 2, P.s5); }
    if (s.crown === 'byz') { R(-4, hy - 4, 8, 4, P.y1); R(-4, hy - 4, 8, 1, P.d4); D(-2, hy - 2, P.r4); D(1, hy - 2, P.s5); R(-4, hy, 1, 4, P.w); }
    if (s.crown === 'nemes') { R(-4, hy - 1, 8, 3, P.y1); R(-4, hy, 2, 8, P.y1); for (let j = 0; j < 8; j += 2) R(-4, hy + j, 2, 1, P.s3); D(0, hy - 2, P.y1); }
    if (s.crown === 'mitre') { R(-3, hy - 6, 6, 6, P.w); R(-1, hy - 6, 2, 6, P.y1); }
    // held items (front hand at (5, ty+8))
    const hx = 5, hyy = s.raise ? ty - 6 : ty + 8;
    if (s.hold === 'spear' || s.hold === 'pilum') { line(ox + hx, oy + hyy - 16, ox + hx, oy + hyy + 7, P.t3); line(ox + hx, oy + hyy - 19, ox + hx, oy + hyy - 16, P.m3); }
    if (s.hold === 'sword') { line(ox + hx, oy + hyy, ox + hx + 4, oy + hyy - 4, P.m4); D(hx, hyy, P.t2); }
    if (s.hold === 'scroll') { R(hx - 1, hyy - 1, 3, 4, P.t7); D(hx, hyy - 2, P.t4); }
    if (s.hold === 'torch') { R(hx, hyy - 4, 1, 6, P.t2); D(hx, hyy - 5, P.d4); D(hx, hyy - 6, frame % 2 ? P.y2 : P.d3); }
    if (s.hold === 'standard') { line(ox + hx, oy + hyy - 20, ox + hx, oy + hyy + 7, P.t2); R(hx - 3, hyy - 22, 7, 2, P.y1); R(hx - 1, hyy - 24, 3, 2, P.y1); R(hx - 2, hyy - 18, 5, 6, P.r3); D(hx, hyy - 16, P.y1); }
    if (s.hold === 'staff') { line(ox + hx, oy + hyy - 14, ox + hx, oy + hyy + 7, P.t3); }
    if (s.hold === 'book') { R(hx - 1, hyy - 2, 4, 4, P.r2); R(hx, hyy - 2, 1, 4, P.y1); }
    if (s.hold === 'cup') { R(hx, hyy - 2, 2, 2, P.y1); }
    if (s.shield === 'scutum') { R(-8, ty + 1, 6, 12, P.r3); R(-8, ty + 1, 6, 1, P.y1); R(-8, ty + 12, 6, 1, P.y1); R(-6, ty + 5, 2, 3, P.y1); R(-8, ty + 1, 1, 12, P.r2); }
    if (s.shield === 'round') { ell(ox - 6, oy + ty + 6, 4, 5, P[s.shieldC || 't3']); D(-6, ty + 6, P.m3); }
    if (s.shield === 'oval') { ell(ox - 6, oy + ty + 6, 3, 6, P[s.shieldC || 'e3']); R(-6, ty + 1, 1, 11, P.t5); }
  });
}
function person(x, y, s, o = {}) {
  const fr = o.walk ? Math.floor((T * (o.speed || 8) + (o.ph || 0) * 4)) % 4 : 0;
  const b = personBuf(s, fr), k = o.sc || 1;
  if (!o.noShadow) { const cx = CX; for (let i = -4 * k; i <= 4 * k; i++) for (let j = 0; j < k + 1; j++) if ((i + j + x) % 2 === 0 || Math.abs(i) < 3 * k) { const xx = Math.floor(x + i - CX), yy = Math.floor(y + j - CY); if (xx >= 0 && yy >= 0 && xx < TG.w && yy < TG.h && BAYER[(yy & 3) * 4 + (xx & 3)] < .55) TG.d[yy * TG.w + xx] = P.k2; } }
  if (k === 1) blit(b, x - 11, y - 32, { flip: o.face < 0, alpha: o.alpha }); else blitS(b, x - 11 * k, y - 32 * k, k, { flip: o.face < 0, alpha: o.alpha });
}
// handy presets
const PEOPLE = {
  legion: { body: 'armor', helm: 'galea', skin: 'sk3', shield: 'scutum', hold: 'pilum' },
  legionS: { body: 'armor', helm: 'galea', skin: 'sk4', shield: 'scutum', hold: 'sword' },
  centurion: { body: 'armor', helm: 'centurion', skin: 'sk3', hold: 'staff', cape: 'r3' },
  senator: { body: 'toga', cloth: 'w', trim: 'p2', skin: 'sk4', hair: 'g3', hstyle: 'bald' },
  senator2: { body: 'toga', cloth: 'w', trim: 'p2', skin: 'sk3', hair: 't1' },
  citizen: { body: 'tunic', cloth: 't4', skin: 'sk3', hair: 't1' },
  citizen2: { body: 'tunic', cloth: 's3', skin: 'sk2', hair: 'k2', hstyle: 'curly' },
  woman: { body: 'dress', cloth: 'd1', skin: 'sk4', hair: 't1', fem: true },
  woman2: { body: 'dress', cloth: 'e3', skin: 'sk3', hair: 'k2', fem: true },
  slave: { body: 'tunic', cloth: 'g2', skin: 'sk2', hair: 'k2' },
  farmer: { body: 'tunic', cloth: 'o2', skin: 'sk3', hair: 't2', hold: 'staff' },
  king: { body: 'robe', cloth: 'p2', trim: 'y1', skin: 'sk4', hair: 't2', beard: 't2', crown: 'gold' },
  emperor: { body: 'toga', cloth: 'p2', trim: 'y1', skin: 'sk4', hair: 't2', crown: 'laurel' },
  general: { body: 'armor', skin: 'sk4', hair: 't1', crown: 'laurel', cape: 'r3', hold: 'sword' },
  gaul: { body: 'gaul', cloth: 'e3', legs: 't3', skin: 'sk5', hair: 'o3', hstyle: 'long', beard: 'o3', shield: 'oval', hold: 'spear' },
  gaulC: { body: 'gaul', cloth: 's3', legs: 't3', skin: 'sk5', hair: 'o4', hstyle: 'long', beard: 'o4', helm: 'gallic', shield: 'oval', shieldC: 's3', hold: 'sword', cape: 'e3' },
  carth: { body: 'tunic', cloth: 'p3', trim: 'y1', skin: 'sk2', hair: 'k2', hstyle: 'curly', helm: 'cone', shield: 'round', shieldC: 'p2', hold: 'spear' },
  goth: { body: 'gaul', cloth: 't4', legs: 'g1', skin: 'sk4', hair: 'o4', hstyle: 'long', beard: 'o4', helm: 'cone', shield: 'round', shieldC: 'r3', hold: 'spear' },
  hun: { body: 'fur', legs: 't2', skin: 'sk3', hair: 'k2', helm: 'furhat', beard: 'k2', hold: 'spear' },
  glad: { body: 'glad', skin: 'sk3', helm: 'galea', crest: 'y1', shield: 'scutum', hold: 'sword' },
  byz: { body: 'robe', cloth: 'p2', trim: 'y1', skin: 'sk4', hair: 't1', beard: 't1', crown: 'byz' },
  byzSol: { body: 'armor', helm: 'cone', skin: 'sk3', shield: 'round', shieldC: 'r3', hold: 'spear', cape: 's3' },
  ottoman: { body: 'kaftan', cloth: 'r3', trim: 'y1', skin: 'sk3', helm: 'turban', beard: 'k2' },
  janissary: { body: 'kaftan', cloth: 's3', trim: 'w', skin: 'sk3', helm: 'turban', hold: 'spear' },
  bishop: { body: 'robe', cloth: 'w', trim: 'y1', skin: 'sk4', hair: 'g3', beard: 'g3', crown: 'mitre', hold: 'staff' },
  pharaoh: { body: 'egypt', cloth: 'w', skin: 'sk3', hair: 'k1', crown: 'nemes', fem: true },
  persian: { body: 'robe', cloth: 'r4', trim: 'y1', skin: 'sk3', hair: 'k2', beard: 'k2', crown: 'gold' },
};
const V = (base, extra) => Object.assign({}, PEOPLE[base] || base, extra);
function crowd(x0, x1, y, n, kinds, o = {}) {   // a row-ish crowd, deterministic positions
  for (let i = 0; i < n; i++) {
    const k = kinds[i % kinds.length], x = Math.round(x0 + (x1 - x0) * ((i + .5) / n) + (hash(i, 7) - .5) * 8), yy = y + Math.round(hash(i, 9) * (o.depth || 6));
    person(x, yy, typeof k === 'string' ? PEOPLE[k] : k, { face: o.face ?? (hash(i, 3) > .5 ? 1 : -1), ph: hash(i, 5), walk: o.walk, speed: o.speed, still: o.still });
  }
}
function army(x, y, rows, cols, kind, o = {}) {   // marching block; o.dx per second, o.face, o.gapX/gapY
  const gx = o.gapX || 9, gy = o.gapY || 5, mv = (o.dx || 0) * (o.t ?? LT);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const xx = x + c * gx + r * (o.skew ?? 2) + mv + (o.jitter ? (hash(r, c) - .5) * o.jitter : 0);
    person(Math.round(xx), y + r * gy, typeof kind === 'function' ? kind(r, c) : (typeof kind === 'string' ? PEOPLE[kind] : kind), { face: o.face || 1, walk: o.walk ?? !!o.dx, ph: hash(r, c), speed: o.speed });
  }
}
// ================= BUSTS (portrait close-ups, 48x56) =================
function bust(x, y, s) {
  const b = cached('B' + JSON.stringify(s), 56, 64, () => {
    const R = (xx, yy, w, h, c) => rect(28 + xx, 60 + yy, w, h, c);
    const sk = P[s.skin || 'sk4'], skd = P[{ sk1: 'k3', sk2: 'sk1', sk3: 'sk2', sk4: 'sk3', sk5: 'sk4' }[s.skin || 'sk4']], skl = P[{ sk1: 'sk2', sk2: 'sk3', sk3: 'sk4', sk4: 'sk5', sk5: 'w' }[s.skin || 'sk4']];
    const cl = P[s.cloth || 'w'], cld = P[s.clothD || 'g3'];
    poly([[28 - 24, 60], [28 - 18, 60 - 18], [28 + 18, 60 - 18], [28 + 24, 60]], cl); poly([[28 + 6, 60 - 18], [28 + 18, 60 - 18], [28 + 24, 60], [28 + 12, 60]], cld);
    if (s.trim) for (let i = 0; i < 14; i++) R(-16 + i, -18 + i, 2, 2, P[s.trim]);
    if (s.armor) { R(-18, -18, 36, 18, P.m3); for (let i = 0; i < 4; i++) R(-18, -15 + i * 4, 36, 1, P.m1); R(-18, -18, 36, 2, P.o3); }
    R(-5, -24, 10, 7, skd);                                                       // neck
    ell(28, 60 - 34, 11, 13, sk); ell(28 - 3, 60 - 37, 6, 7, skl); R(8, -42, 3, 16, skd); // head + light/shade
    R(-7, -38, 4, 2, P.k); R(3, -38, 4, 2, P.k); R(-6, -38, 2, 1, P.w); R(4, -38, 2, 1, P.w);   // eyes
    R(-8, -41, 5, 1, P[s.hair || 't1']); R(3, -41, 5, 1, P[s.hair || 't1']);       // brows
    R(-1, -36, 2, 6, skd); R(-2, -31, 4, 1, skd); R(-4, -28, 8, 1, P.r2);         // nose + mouth
    ell(28 - 12, 60 - 34, 2, 3, skd); ell(28 + 12, 60 - 34, 2, 3, skd);           // ears
    const hc = P[s.hair || 't1'];
    if (s.hstyle === 'bald') { R(-11, -38, 3, 6, hc); R(8, -38, 3, 6, hc); }
    else if (s.hstyle === 'curly') { for (let i = -12; i <= 12; i += 3) ell(28 + i, 60 - 46 + Math.abs(i) / 3, 3, 3, hc); R(-12, -44, 3, 10, hc); R(10, -44, 3, 10, hc); }
    else if (s.hstyle === 'long') { ell(28, 60 - 45, 12, 5, hc); R(-13, -45, 5, 26, hc); R(8, -45, 5, 26, hc); }
    else { ell(28, 60 - 45, 12, 5, hc); R(-12, -45, 3, 9, hc); R(9, -45, 3, 9, hc); for (let i = -10; i <= 8; i += 3) R(i, -42, 2, 2, hc); }
    if (s.beard) { ell(28, 60 - 26, 10, 6, P[s.beard]); R(-4, -29, 8, 2, P.r2); }
    if (s.crown === 'laurel') for (let i = 0; i < 9; i++) { const a = Math.PI * (1.05 + i * .1); ell(28 + Math.round(Math.cos(a) * 13), 60 - 38 + Math.round(Math.sin(a) * 12), 2, 1, i % 2 ? P.e4 : P.e3); ell(28 - Math.round(Math.cos(a) * 13), 60 - 38 + Math.round(Math.sin(a) * 12), 2, 1, i % 2 ? P.e4 : P.e3); }
    if (s.crown === 'gold') { R(-11, -50, 22, 5, P.y1); for (let i = -10; i <= 8; i += 6) R(i, -54, 3, 4, P.y1); R(-1, -48, 2, 2, P.r4); }
    if (s.crown === 'byz') { R(-12, -52, 24, 8, P.y1); R(-12, -52, 24, 2, P.d4); for (let i = -9; i <= 7; i += 4) R(i, -49, 2, 2, i % 8 ? P.r4 : P.s5); R(-12, -44, 2, 12, P.w); R(10, -44, 2, 12, P.w); }
    if (s.crown === 'diadem') { R(-11, -45, 22, 2, P.y1); R(-1, -47, 2, 2, P.s5); }
    if (s.crown === 'nemes') { R(-13, -50, 26, 8, P.y1); for (let j = -48; j < -20; j += 3) { R(-15, j, 5, 1, P.s3); R(10, j, 5, 1, P.s3); } R(-15, -46, 5, 26, P.y1); R(10, -46, 5, 26, P.y1); for (let j = -44; j < -20; j += 3) { R(-15, j, 5, 1, P.s3); R(10, j, 5, 1, P.s3); } R(-1, -54, 2, 4, P.y1); }
    if (s.crown === 'turban') { ell(28, 60 - 48, 14, 7, P.w); R(-12, -50, 24, 2, P.g3); R(-1, -58, 2, 4, P.r4); }
    if (s.helm) { ell(28, 60 - 45, 13, 7, P.m3); R(-13, -45, 4, 14, P.m2); R(9, -45, 4, 14, P.m2); R(-4, -58, 8, 8, P.r4); R(-13, -42, 26, 2, P.o3); }
  });
  blit(b, x - 28, y - 60);
}
function portrait(x, y, s, name, sub) {   // framed bust with nameplate
  box(x - 34, y - 70, 68, 76, P.k3); rect(x - 32, y - 68, 64, 72, P.o3); rect(x - 30, y - 66, 60, 68, P.t2); vgrad(x - 30, y - 66, 60, 68, [P.t3, P.t2, P.k3]);
  bust(x, y + 2, s);
  if (name) { const nw = Math.max(92, textBuf(name, 8, P.k, 'Press', 0).w + 10); box(x - nw / 2, y + 8, nw, 15, P.t6, P.k); text(name, x, y + 15, 8, P.k, { font: 'Press', outline: 0 }); }
  if (sub) text(sub, x, y + 31, 8, P.d4, { font: 'Press' });
}
// ================= ANIMALS =================
function wolf(x, y, face = 1) {
  const b = cached('wolf', 30, 18, () => {
    const R = (xx, yy, w, h, c) => rect(xx, yy, w, h, c);
    R(5, 6, 16, 6, P.g2); R(5, 6, 16, 2, P.g3); R(3, 4, 3, 3, P.g2); R(0, 3, 4, 2, P.g2);   // body, tail
    R(19, 2, 7, 6, P.g2); R(19, 2, 7, 2, P.g3); R(25, 5, 3, 2, P.g2); pset(27, 5, P.k); R(20, 0, 2, 2, P.g2); R(23, 0, 2, 2, P.g2); pset(23, 4, P.k);
    for (const lx of [6, 9, 16, 19]) R(lx, 12, 2, 5, P.g1);
    R(8, 11, 10, 2, P.g3);
  });
  blit(b, x - 15, y - 17, { flip: face < 0 });
}
function baby(x, y) { rect(x - 3, y - 3, 6, 3, P.t6); rect(x + 2, y - 5, 3, 3, P.sk4); }
function elephant(x, y, face = 1, tower = true, ph = 0) {
  const st = Math.floor(T * 5 + ph * 4) % 2;
  const b = cached('ele' + tower + st, 40, 36, () => {
    const R = (xx, yy, w, h, c) => rect(xx, yy, w, h, c);
    R(4, 12, 24, 14, P.m1); R(4, 12, 24, 4, P.m2); ell(29, 16, 6, 6, P.m1); ell(28, 14, 4, 3, P.m2);   // body, head
    R(33, 18, 3, 8, P.m1); R(34, 26, 2, 4, P.m1); R(35, 29, 2, 1, P.m1);                           // trunk
    R(31, 21, 4, 1, P.w); pset(30, 14, P.k); ell(23, 17, 4, 6, P.m2);                                // tusk, eye, ear
    const a = st ? 1 : 0; R(6, 26, 4, 8 - a, P.m1); R(12, 26, 4, 8 - (1 - a), P.m1); R(20, 26, 4, 8 - a, P.m1); R(25, 26, 4, 8 - (1 - a), P.m1);
    R(2, 14, 2, 6, P.m1);
    if (tower) { R(8, 6, 16, 7, P.t3); R(8, 6, 16, 1, P.t5); for (let i = 9; i < 24; i += 3) pset(i, 9, P.t2); R(10, 10, 12, 2, P.r3); }
  });
  blit(b, x - 20, y - 34, { flip: face < 0 });
}
function horse(x, y, face = 1, rider = null, walk = false, ph = 0) {
  const st = walk ? Math.floor(T * 7 + ph * 4) % 2 : 0;
  const b = cached('horse' + st, 34, 24, () => {
    const R = (xx, yy, w, h, c) => rect(xx, yy, w, h, c);
    R(5, 8, 18, 8, P.t3); R(5, 8, 18, 2, P.t4); R(21, 3, 4, 9, P.t3); R(23, 1, 7, 4, P.t3); R(23, 1, 7, 1, P.t4); pset(26, 2, P.k); R(20, 2, 2, 7, P.k3); R(2, 9, 3, 7, P.k3);
    const a = st; R(6, 16, 2, 7 - a, P.t2); R(10, 16, 2, 7 - (1 - a), P.t2); R(17, 16, 2, 7 - a, P.t2); R(21, 16, 2, 7 - (1 - a), P.t2);
    R(9, 7, 8, 2, P.r3);
  });
  blit(b, x - 17, y - 23, { flip: face < 0 });
  if (rider) person(x - face * 2, y - 12, rider, { face, still: true });
}
function eagle(x, y) { rect(x - 1, y, 2, 10, P.t2); rect(x - 4, y - 3, 8, 2, P.y1); rect(x - 1, y - 5, 2, 2, P.y1); rect(x - 2, y + 1, 4, 3, P.r3); }
function bird(x, y) { const f = Math.floor(T * 6 + x) % 2; pset(x, y, P.k2); pset(x - 1, y - f, P.k2); pset(x + 1, y - f, P.k2); pset(x - 2, y - 1 + f, P.k2); pset(x + 2, y - 1 + f, P.k2); }
// ================= SHIPS =================
function ship(x, y, o = {}) {   // trireme-style galley, ~70 px
  const sail = o.sail || 'w', hull = o.hull || 't2', face = o.face || 1, bobY = Math.round(Math.sin(T * 2 + x * .1));
  const b = cached('ship' + sail + hull + (o.corvus ? 'c' : ''), 80, 50, () => {
    const R = (xx, yy, w, h, c) => rect(xx, yy, w, h, c);
    poly([[4, 34], [76, 34], [70, 42], [10, 42]], P[hull]); R(6, 34, 68, 2, P.t4); R(72, 30, 6, 4, P[hull]); R(2, 30, 4, 4, P[hull]);
    for (let i = 12; i < 68; i += 6) pset(i, 38, P.k);
    R(38, 4, 2, 30, P.t1); R(26, 6, 26, 2, P.t1); R(27, 8, 24, 18, P[sail]); R(27, 8, 24, 2, P.g3);
    if (sail === 'r3' || sail === 'p3') R(36, 12, 6, 8, P.y1);
    if (o.corvus) { R(60, 14, 2, 20, P.t3); line(61, 14, 74, 26, P.t3); line(74, 26, 76, 30, P.m3); }
  });
  blit(b, x - 40, y - 42 + bobY, { flip: face < 0 });
  const oarF = Math.floor(T * 4 + x) % 2;
  for (let i = 0; i < 9; i++) { const ox = x - 26 + i * 6; line(ox, y - 4 + bobY, ox - 2 + oarF * 4, y + 4 + bobY, P.t3); }
}
// ================= BUILDINGS =================
function columnPx(x, y, h, c = P.t7, d = P.t5) { rect(x - 3, y - 2, 7, 2, d); rect(x - 2, y - h + 2, 5, h - 4, c); rect(x + 1, y - h + 2, 1, h - 4, d); rect(x - 3, y - h, 7, 2, d); }
function temple(x, y, w = 80, h = 50, o = {}) {
  const key = 'temple' + w + h + (o.c || ''), b = cached(key, w + 12, h + 30, () => {
    const c = P[o.c || 't7'], d = P[o.d || 't5'], X0 = 6, Y0 = h + 28;
    rect(X0 - 4, Y0 - 6, w + 8, 6, d); rect(X0 - 2, Y0 - 8, w + 4, 2, c);
    rect(X0 + 4, Y0 - h, w - 8, h - 8, P.t3);
    const n = Math.max(4, Math.floor(w / 12)); for (let i = 0; i < n; i++) columnPx(X0 + 4 + Math.round(i * (w - 8) / (n - 1)), Y0 - 8, h - 8, c, d);
    rect(X0 - 2, Y0 - h - 6, w + 4, 6, c); rect(X0 - 2, Y0 - h - 6, w + 4, 1, P.w); rect(X0 - 2, Y0 - h - 1, w + 4, 1, d);
    poly([[X0 - 4, Y0 - h - 6], [X0 + w / 2, Y0 - h - 24], [X0 + w + 4, Y0 - h - 6]], P[o.roof || 'r2']); poly([[X0 + 4, Y0 - h - 8], [X0 + w / 2, Y0 - h - 19], [X0 + w - 4, Y0 - h - 8]], c);
  });
  blit(b, x - b.w / 2, y - b.h);
}
function hut(x, y, s = 1) {
  const b = cached('hut' + s, 30 * s, 26 * s, () => {
    const R = (xx, yy, w, h, c) => rect(xx * s, yy * s, w * s, h * s, c);
    poly([[1 * s, 13 * s], [15 * s, 1 * s], [29 * s, 13 * s]], P.o4); for (let i = 0; i < 6; i++) line((5 + i * 4) * s, 12 * s, 15 * s, 2 * s, P.o3);
    R(4, 13, 22, 12, P.t3); R(4, 13, 22, 2, P.t2); R(12, 17, 6, 8, P.t1);
  });
  blit(b, x - b.w / 2, y - b.h);
}
function insula(x, y, w, floors, seed = 1, c = 'o3') {
  const b = cached('ins' + w + floors + seed + c, w, floors * 12 + 6, () => {
    const hh = floors * 12 + 6; rect(0, 4, w, hh - 4, P[c]); rect(0, 4, 2, hh - 4, P.t5); rect(w - 2, 4, 2, hh - 4, P.t2);
    rect(-1, 0, w + 2, 5, P.r2); rect(-1, 0, w + 2, 1, P.r3);
    for (let f = 0; f < floors; f++) for (let i = 4; i < w - 4; i += 7) { const lit = hash(i, f, seed) > .5; rect(i, 8 + f * 12, 4, 5, lit ? P.k2 : P.k3); if (f === floors - 1 && hash(i, seed) > .6) rect(i - 1, 13 + f * 12, 6, 1, P.t2); }
    rect(w / 2 - 3, hh - 8, 6, 8, P.t1);
  });
  blit(b, x, y - b.h);
}
function colosseum(x, y) {
  const b = cached('colosseum', 220, 96, () => {
    const cx = 110; ell(cx, 86, 106, 10, P.t4);
    rect(cx - 104, 18, 208, 68, P.t6); rect(cx - 104, 18, 208, 2, P.t7); rect(cx + 70, 18, 34, 68, P.t5);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) { const ax = cx - 100 + i * 13; rect(ax, 24 + r * 20, 8, 13, P.t3); rect(ax, 24 + r * 20, 8, 2, P.t2); rect(ax + 9, 22 + r * 20, 2, 18, P.t5); }
    for (let r = 0; r < 4; r++) rect(cx - 104, 20 + r * 20, 208, 2, P.t4);
    rect(cx - 104, 82, 208, 4, P.t4); ell(cx, 18, 104, 7, P.t5); ell(cx, 18, 92, 5, P.t3);
    for (let i = 0; i < 26; i++) rect(cx - 100 + i * 8, 10, 2, 8, P.t4);
  });
  blit(b, x - 110, y - 96);
}
function aqueduct(x0, x1, y, h = 60) {
  for (let x = x0; x < x1; x += 28) { rect(x, y - h, 8, h, P.t5); rect(x, y - h, 2, h, P.t6); rect(x + 8, y - h, 20, 10, P.t5); ell(x + 18, y - h + 16, 10, 7, 0); }
  rect(x0, y - h - 8, x1 - x0, 8, P.t5); rect(x0, y - h - 8, x1 - x0, 2, P.t6); rect(x0, y - h - 6, x1 - x0, 2, P.s4);
}
function arches(x0, x1, y, h, c = P.t5) {   // arch bridge row with real holes
  rect(x0, y - h, x1 - x0, h, c); rect(x0, y - h, x1 - x0, 2, P.t6);
  for (let x = x0 + 4; x < x1 - 14; x += 22) { rect(x + 3, y - h + 12, 14, h - 12, P.s5); ell(x + 10, y - h + 12, 7, 6, P.s5); }
}
function wall(x0, x1, y, h, c = 't5') {
  rect(x0, y - h, x1 - x0, h, P[c]); rect(x0, y - h, x1 - x0, 2, P.t6);
  for (let x = x0; x < x1; x += 10) rect(x, y - h - 5, 6, 5, P[c]);
  for (let j = y - h + 6; j < y; j += 6) for (let x = x0 + ((j / 6) % 2) * 5; x < x1; x += 10) pset(x, j, P.t3);
}
function tower(x, y, h, w = 18, c = 't5') { rect(x - w / 2, y - h, w, h, P[c]); rect(x - w / 2, y - h, 2, h, P.t6); for (let i = 0; i < w; i += 5) rect(x - w / 2 + i, y - h - 5, 3, 5, P[c]); rect(x - 2, y - h + 10, 4, 6, P.k2); }
function dome(x, y, r, c = 'y1', base = 't7') { rect(x - r, y - 10, 2 * r, 10, P[base]); for (let j = 0; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); rect(x - w, y - 10 - j, 2 * w, 1, j > r * .7 ? P.d4 : P[c]); } rect(x, y - 12 - r, 1, 5, P.k3); }
function tent(x, y, c = 't6') { poly([[x - 16, y], [x, y - 18], [x + 16, y]], P[c]); poly([[x, y - 18], [x + 16, y], [x + 4, y]], P.t4); rect(x - 2, y - 8, 4, 8, P.k2); }
function tree(x, y, kind = 'pine', s = 1) {
  if (kind === 'cypress') { rect(x, y - 4, 2, 4, P.t2); ell(x + 1, y - 16 * s, 3 * s, 13 * s, P.e2); ell(x, y - 18 * s, 2, 9 * s, P.e3); return; }
  if (kind === 'oak') { rect(x - 1, y - 10, 3, 10, P.t2); ell(x, y - 16, 10 * s, 8 * s, P.e2); ell(x - 3, y - 18, 6 * s, 5 * s, P.e3); ell(x + 3, y - 20, 4, 3, P.e4); return; }
  rect(x, y - 6, 2, 6, P.t2); poly([[x - 8 * s, y - 6], [x + 1, y - 26 * s], [x + 10 * s, y - 6]], P.e1); poly([[x - 5 * s, y - 14 * s], [x + 1, y - 30 * s], [x + 7 * s, y - 14 * s]], P.e2);
}
// ================= LANDSCAPES =================
const SKIES = {
  day: ['s5', 's6', 's7'], dusk: ['n2', 'd1', 'd2', 'd3', 'd4'], night: ['k', 's1', 's2', 'n1'], storm: ['k2', 'k3', 'g1', 'g2'], dawn: ['s4', 'd3', 'd4', 'd5'],
  fire: ['k', 'r1', 'r2', 'r3', 'd2'], gold: ['d3', 'd4', 'd5', 'w'], grey: ['g2', 'g3', 'g4'],
};
function skyBG(kind, key = kind) { const b = cached('sky' + key, W, H, () => vgrad(0, 0, W, H, SKIES[kind].map(k => P[k]))); const cx = CX, cy = CY; CX = 0; CY = 0; blit(b, 0, 0); CX = cx; CY = cy; }
function sun(x, y, r = 10, c = 'd5') { circ(x, y, r + 2, P.d4); circ(x, y, r, P[c]); }
function moon(x, y) { circ(x, y, 8, P.g4); circ(x + 3, y - 2, 7, 0); circ(x - 2, y + 2, 1, P.g3); }
function stars(seed = 1, n = 80) { for (let i = 0; i < n; i++) { const tw = Math.sin(T * 2 + i * 7) > .3; pset(Math.floor(hash(i, seed) * W) + CX, Math.floor(hash(i, seed + 1) * H * .6) + CY, tw ? P.w : P.g2); } }
function cloud(x, y, s = 1, c1 = 'w', c2 = 'g4') { ell(x, y, 14 * s, 4 * s, P[c2]); ell(x - 6 * s, y - 3 * s, 8 * s, 5 * s, P[c1]); ell(x + 6 * s, y - 2 * s, 9 * s, 4 * s, P[c1]); ell(x, y - 5 * s, 7 * s, 5 * s, P[c1]); }
function clouds(seed, n, y0, y1, speed = 3, c1, c2) { for (let i = 0; i < n; i++) { const span = W + 160, x = ((hash(i, seed) * span + T * speed * (1 + hash(i, seed + 2))) % span) - 80 + CX * .3; cloud(Math.round(x), Math.round(y0 + hash(i, seed + 1) * (y1 - y0)) + CY, .8 + hash(i, seed + 3) * .8, c1, c2); } }
function ridge(seed, y, amp, col, x0 = -40, x1 = W + 40, step = 12, col2) {   // jagged mountain/hill band filled to bottom
  const pts = [[x0, H + 60]]; for (let x = x0; x <= x1; x += step) pts.push([x, y - amp * (.5 + .5 * Math.sin(x * .013 + seed) * Math.cos(x * .031 + seed * 2)) - hash(Math.floor(x / step), seed) * amp * .35]); pts.push([x1, H + 60]);
  poly(pts, P[col]);
  if (col2) for (let i = 1; i < pts.length - 2; i++) if (pts[i][1] < y - amp * .7) poly([[pts[i][0] - 5, pts[i][1] + 6], [pts[i][0], pts[i][1]], [pts[i][0] + 5, pts[i][1] + 6]], P[col2]);
}
function mountains(seed, y, amp, col, snow) {
  const pts = [[-40, H + 60]]; const peaks = [];
  for (let x = -40; x <= W + 600; x += 40) { const py = y - amp * (.4 + .6 * hash(x, seed)); pts.push([x, py]); peaks.push([x, py]); pts.push([x + 20, y - amp * .25 * hash(x, seed + 1)]); }
  pts.push([W + 600, H + 60]); poly(pts, P[col]);
  if (snow) for (const [px_, py] of peaks) if (py < y - amp * .7) poly([[px_ - 8, py + 9], [px_, py], [px_ + 8, py + 9], [px_ + 3, py + 7], [px_, py + 10], [px_ - 3, py + 7]], P[snow]);
}
const DARK = { e3: 'e2', e4: 'e3', e5: 'e4', e6: 'e5', t3: 't2', t4: 't3', t5: 't4', t6: 't5', k3: 'k2', k2: 'k', m3: 'm2', w: 'g4', e1: 'k2', e2: 'e1', g2: 'g1', g3: 'g2' };
let FGK = null;
function ground(y, c1, c2, h = H) {
  const d1 = DARK[c1] || c1; rect(-10 + CX, y, W + 20, h, P[c1]);
  for (let j = y; j < H + CY; j++) { const lvl = clamp((j - y - 20) / (H - y + 10)) * .6; if (lvl > 0) drect(CX - 10, j, W + 20, 1, P[c1], P[d1], lvl); }
  const green = c1[0] === 'e', sand = c1[0] === 't' || c1[0] === 'm' || c1 === 'w', step = 7, X0 = Math.floor(CX / step) * step;
  for (let x = X0 - step; x < CX + W + step; x += step) for (let r = 0; r < 4; r++) {
    const hh = hash(x, r, 31); if (hh > .55) continue; const yy = y + 3 + Math.floor(hash(x, r, 32) * (H - y - 4)), xx = x + Math.floor(hash(x, r, 33) * step);
    if (green) { pset(xx, yy, P[d1]); pset(xx - 1, yy - 1, P[d1]); pset(xx + 1, yy - 1, P[d1]); if (hh < .06) pset(xx, yy - 2, P[['y2', 'w', 'd1', 'p4'][r]]); }
    else if (sand) { pset(xx, yy, P[d1]); if (hh < .12) { rect(xx, yy, 2, 1, P.g2); pset(xx, yy - 1, P.g3); } }
    else pset(xx, yy, P[c2 || d1]);
  }
  FGK = green ? 'grass' : null;
}
function foreground() {   // dark grass silhouettes along the bottom edge (depth)
  if (FGK !== 'grass') return; const cx = CX; CX = Math.round(cx * 1.4);
  for (let x = Math.floor(CX / 3) * 3 - 6; x < CX + W + 6; x += 3) { const h = 3 + Math.floor(hash(x, 77) * 9); rect(x, H - h, 2, h, P.e1); if (hash(x, 78) > .7) pset(x + 2, H - h - 1, P.e1); }
  CX = cx;
}
function sea(y, deep = 's2', mid = 's3', hi = 's5') {
  rect(-10 + CX, y, W + 20, H - y + 10, P[mid]); drect(CX - 10, y + 30, W + 20, H - y, P[mid], P[deep], .5);
  for (let i = 0; i < 70; i++) { const yy = y + 3 + Math.floor(hash(i, 2) * (H - y)), xx = Math.floor((hash(i, 1) * W + T * 6 * (1 + hash(i, 3))) % W); rect(xx + CX, yy, 3 + Math.floor(hash(i) * 5), 1, (i + Math.floor(T * 2)) % 3 ? P[hi] : P.s6); }
}
function river(pts, w, c = 's4', hi = 's6') {   // pts: polyline; draws a band
  for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let k = 0; k <= n; k++) { const x = lerp(x0, x1, k / n), y = lerp(y0, y1, k / n), ww = w * (.6 + .4 * y / H); rect(x - ww / 2, y, ww, 1, P[c]); if ((k + Math.floor(T * 8)) % 9 === 0) rect(x - ww / 4, y, 3, 1, P[hi]); } }
}
// ================= EFFECTS =================
function fire(x, y, s = 1, ph = 0) {
  for (let i = 0; i < 14 * s; i++) { const k = hash(i, ph), life = (T * 1.6 + k) % 1, xx = x + (hash(i, ph + 1) - .5) * 10 * s + Math.sin(T * 5 + i) * 2, yy = y - life * 22 * s;
    const c = life < .3 ? P.y2 : life < .55 ? P.d4 : life < .8 ? P.d2 : P.r3; const r = Math.max(0, Math.round((1 - life) * 3 * s)); circ(Math.round(xx), Math.round(yy), r, c); }
}
function smoke(x, y, s = 1, ph = 0, c = 'g1') { for (let i = 0; i < 8; i++) { const life = (T * .35 + hash(i, ph)) % 1, xx = x + Math.sin(life * 4 + i) * 6 * s + life * 14 * s, yy = y - life * 60 * s; circ(Math.round(xx), Math.round(yy), Math.round((2 + life * 7) * s), P[life > .6 ? 'g2' : c]); } }
function rain(seed = 1, n = 120, c = 's5') { for (let i = 0; i < n; i++) { const x = Math.floor((hash(i, seed) * W + T * 40) % W) + CX, y = Math.floor((hash(i, seed + 1) * H + T * 260) % H) + CY; line(x, y, x - 1, y + 4, P[c]); } }
function snow(seed = 1, n = 90) { for (let i = 0; i < n; i++) { const x = Math.floor((hash(i, seed) * W + Math.sin(T + i) * 10 + T * 8) % W) + CX, y = Math.floor((hash(i, seed + 1) * H + T * 25) % H) + CY; pset(x, y, P.w); } }
function ash(seed = 3, n = 100) { for (let i = 0; i < n; i++) { const x = Math.floor((hash(i, seed) * W - T * 10) % W + W) % W + CX, y = Math.floor((hash(i, seed + 1) * H + T * 18) % H) + CY; pset(x, y, i % 3 ? P.g2 : P.g1); } }
function dust(x, y, r, ph = 0) { for (let i = 0; i < 20; i++) { const a = hash(i, ph) * 6.28 + T * (1 + hash(i)), d = r * (.4 + .6 * hash(i, ph + 2)); circ(Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d * .4), 2 + Math.floor(hash(i, 9) * 4), i % 2 ? P.t5 : P.t6); } }
function sparks(x, y, n = 8, ph = 0) { for (let i = 0; i < n; i++) { const life = (T * 3 + hash(i, ph)) % 1, a = hash(i, ph + 1) * 6.28; pset(Math.round(x + Math.cos(a) * life * 10), Math.round(y + Math.sin(a) * life * 6 - life * 4), life < .5 ? P.y2 : P.d3); } }
function arrowsFly(x0, y0, x1, y1, n = 10, ph = 0) { for (let i = 0; i < n; i++) { const k = (T * .8 + hash(i, ph)) % 1, x = lerp(x0, x1, k) + (hash(i, 2) - .5) * 30, y = lerp(y0, y1, k) - Math.sin(k * Math.PI) * 40 + (hash(i, 3) - .5) * 10; line(x, y, x - 4, y + 1, P.t1); pset(x, y, P.m3); } }
// ================= UI =================
function label(s, x, y, o = {}) {   // pixel signboard
  const b = textBuf(s, o.size || 8, P[o.col || 'k'], o.font || 'Press', 0); const w = b.w + 10, h = b.h + 8;
  const cx = CX, cy = CY; if (o.screen !== false) { CX = 0; CY = 0; }
  box(Math.round(x - w / 2), Math.round(y - h / 2), w, h, P[o.bg || 't7'], P[o.edge || 'k']); rect(Math.round(x - w / 2) + 1, Math.round(y + h / 2) - 2, w - 2, 1, P[o.shade || 't5']);
  blit(b, Math.round(x - b.w / 2), Math.round(y - b.h / 2)); CX = cx; CY = cy;
}
function dateStamp(s) { label(s, W - 6 - textBuf(s, 8, P.k, 'Press', 0).w / 2 - 5, 14, { bg: 'd4', shade: 'o3' }); }
