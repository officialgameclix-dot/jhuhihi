// shots2.js — chapters 6-14.
const BG = (key, cols) => { const b = cached(key, W, H, () => vgrad(0, 0, W, H, cols.map(c => P[c]))); const cx = CX, cy = CY; CX = 0; CY = 0; blit(b, 0, 0); CX = cx; CY = cy; };
function battle(o = {}) {   // generic field battle
  outdoor({ sky: o.sky || 'day', seed: o.seed || 40, hills: o.hills || ['e3', 'e4'], ground: o.ground || 'e4', ground2: o.ground2 || 'e5', groundY: 190, clouds: o.clouds });
  const adv = Math.min(50, (o.t || 0) * 6);
  army(30 + adv, 210, 4, o.colsA || 9, o.a || 'legion', { face: 1, gapX: 11, jitter: 3 }); army(300 - adv, 210, 4, o.colsB || 9, o.b || 'gaul', { face: -1, gapX: 11, jitter: 4 });
  dust(240, 232, 34, o.seed || 1); if (o.arrows) arrowsFly(380, 160, 140, 200, 12, 3);
}
// ---------------- chapter 6 ----------------
SHOT.octavian = (p, t) => {
  if (p < .5) { BG('bgr', ['r1', 'k2']); portrait(170, 160, { skin: 'sk4', hair: 'd3', cloth: 'w', trim: 'p2' }, 'OCTAVIAN', 'AGE 18'); portrait(310, 160, { skin: 'sk3', hair: 'k2', hstyle: 'curly', armor: true }, 'MARK ANTONY', 'GENERAL'); label('THE HEIR', W / 2, 18, { bg: 'd4' }); return; }
  battle({ seed: 41, b: V('legion', { crest: 's5' }), t }); label('PHILIPPI - 42 BC', W / 2, 18, { bg: 'd4' });
};
SHOT.actium = (p, t) => {
  pan(0, 80, p); outdoor({ sky: 'day', seed: 42, nClouds: 6 }); sea(130);
  for (let i = 0; i < 5; i++) ship(30 + i * 70 + t * 3, 190 + (i % 2) * 40, { sail: 'r3' });
  for (let i = 0; i < 5; i++) ship(560 - i * 60 - t * (i < 2 ? 8 : 2), 180 + (i % 2) * 45, { sail: i < 2 ? 'p3' : 't6', face: i < 2 ? 1 : -1 });
  fire(330, 200, 1, 4); smoke(330, 190, 1, 4); label('ACTIUM - 31 BC', W / 2, 18, { bg: 'd4', screen: true });
};
SHOT.asp = (p, t) => {
  BG('egy', ['k2', 'o1', 'o2']); for (let i = 0; i < 5; i++) { rect(40 + i * 100, 40, 14, 180, P.o3); rect(36 + i * 100, 36, 22, 8, P.y1); }
  rect(160, 190, 160, 20, P.y1); rect(160, 190, 160, 3, P.d4); person(240, 190, PEOPLE.pharaoh, { still: true }); rect(300, 196, 16, 12, P.t3); for (let i = 0; i < 8; i++) pset(306 + Math.round(Math.sin(T * 3 + i) * 2), 194 - i, P.e3);
  text('?', 240, 100, 32, P.d4, { bold: 700 }); label('30 BC - HOW SHE DIED IS DEBATED', W / 2, 250, { bg: 'd4' });
};
SHOT.augustus = (p, t) => {
  pan(0, 40, p); cityRome({ seed: 43 }); rect(200, 140, 80, 70, P.t5); rect(196, 136, 88, 6, P.t6);
  person(240, 136, V('emperor', { raise: true }), { still: true }); crowd(40, 440, 240, 12, ['senator', 'senator2', 'citizen', 'woman'], { still: true });
  label('27 BC - AUGUSTUS', W / 2, 18, { bg: 'y2' }); if (p > .5) label('"FIRST CITIZEN"', W / 2, 36, { bg: 't7' });
};
SHOT.marble = (p, t) => {
  outdoor({ sky: 'day', seed: 44 }); const k = ss(.15, .75, p), split = Math.round(lerp(-10, 500, k));
  for (let i = 0; i < 10; i++) { const x = i * 50 - 10, marble = x < split; insula(x, 210, 44, 2 + i % 3, i + 90, marble ? 'g4' : 'o2'); }
  temple(240, 160, 90, 44, { c: k > .5 ? 'w' : 'o3', d: k > .5 ? 'g3' : 'o2' }); ground(210, 't5', 't4');
  label('"A CITY OF BRICK... LEFT IN MARBLE"', W / 2, 18, { bg: 'd4' }); if (p > .75) label('PAX ROMANA', W / 2, 250, { bg: 's6' });
};
SHOT.teutoburg = (p, t) => {
  CX = Math.round(t * 8); outdoor({ sky: 'storm', seed: 45, clouds: true, cloudC: 'g1', cloudC2: 'k3', ground: 'e1', groundY: 210 });
  for (let i = 0; i < 30; i++) tree(Math.floor(hash(i, 3) * 700) - 20, 210 + Math.floor(hash(i, 4) * 10), 'pine', .9 + hash(i) * .8);
  army(20 + CX, 232, 3, 12, 'legion', { face: 1, gapX: 13, walk: true, speed: 5 });
  for (let i = 0; i < 8; i++) person(Math.floor(hash(i, 8) * 600), 210 + (i % 2) * 4, PEOPLE.goth, { face: -1, still: true });
  rain(5, 160); label('AD 9 - TEUTOBURG FOREST', W / 2, 18, { bg: 'd4', screen: true }); if (p > .6) label('"VARUS, GIVE ME BACK MY LEGIONS!"', W / 2, 250, { screen: true });
};
// ---------------- chapter 7 ----------------
SHOT.tiberius = (p, t) => {
  if (p < .55) { outdoor({ sky: 'dusk', sun: [380, 150], seed: 46, clouds: false }); sea(170, 's1', 's2', 'd3'); poly([[100, 175], [140, 90], [260, 80], [320, 175]], P.t3); rect(170, 70, 60, 20, P.t7); for (let i = 0; i < 4; i++) columnPx(176 + i * 16, 90, 20); label('TIBERIUS ON CAPRI', W / 2, 18, { bg: 'd4' }); return; }
  BG('bgp', ['p1', 'k2']); portrait(170, 160, { skin: 'sk4', hair: 't2', cloth: 'w', trim: 'p2' }, 'TIBERIUS', 'AD 14-37'); portrait(310, 160, { skin: 'sk4', hair: 'o2', cloth: 'p2', trim: 'y1' }, 'CALIGULA', 'AD 37-41');
};
SHOT.claudius = (p, t) => {
  if (p < .4) { BG('bgp', ['p1', 'k2']); portrait(240, 160, { skin: 'sk4', hair: 'g3', cloth: 'w', trim: 'p2' }, 'CLAUDIUS', 'AD 41-54'); return; }
  outdoor({ sky: 'grey', seed: 47, nClouds: 7, cloudC: 'g4', cloudC2: 'g3' }); sea(160, 's1', 's2', 's4'); poly([[320, 160], [330, 110], [480, 100], [480, 160]], P.w); rect(320, 106, 160, 6, P.e3);
  for (let i = 0; i < 4; i++) ship(60 + i * 60 + t * 10, 210 + (i % 2) * 30, { sail: 'r3' }); label('AD 43 - INVASION OF BRITAIN', W / 2, 18, { bg: 'd4' });
};
SHOT.nero = (p, t) => {
  if (p < .6) { pan(0, 80, p / .6); outdoor({ sky: 'fire', clouds: false, seed: 48 }); const cx = CX; CX = Math.round(cx * .6); for (let i = 0; i < 14; i++) insula(i * 46 - 20, 220, 40, 2 + i % 3, i + 110, 't3'); for (let i = 0; i < 12; i++) { fire(i * 46, 190 - (i % 3) * 12, 1.4, i); smoke(i * 46, 170, 1.2, i); } CX = cx; ground(220, 'k3'); label('AD 64 - THE GREAT FIRE', W / 2, 18, { bg: 'd4', screen: true }); return; }
  outdoor({ sky: 'gold', seed: 49 }); rect(80, 120, 320, 90, P.y1); rect(80, 120, 320, 4, P.d5); for (let i = 0; i < 11; i++) columnPx(92 + i * 30, 210, 80, P.d4, P.o3); dome(240, 120, 30, 'y1', 'd4'); ground(210, 't5');
  label('THE GOLDEN HOUSE', W / 2, 18, { bg: 'd4' }); if (p > .85) label('AD 68 - NERO DIES', W / 2, 250, { bg: 'r5' });
};
SHOT.fouremp = (p, t) => {
  BG('bgr', ['r1', 'k2']); const i = Math.min(3, Math.floor(p * 4.5)), names = ['GALBA', 'OTHO', 'VITELLIUS', 'VESPASIAN'], hairs = ['g3', 't1', 't2', 'g3'];
  portrait(240, 160, { skin: ['sk4', 'sk4', 'sk5', 'sk3'][i], hair: hairs[i], hstyle: i === 3 ? 'bald' : 'short', cloth: 'w', trim: 'p2', crown: 'laurel' }, names[i], i === 3 ? 'THE WINNER' : 'EMPEROR #' + (i + 1));
  label('AD 69 - YEAR OF THE FOUR EMPERORS', W / 2, 18, { bg: 'd4' });
};
SHOT.colosseum = (p, t) => {
  pan(0, 40, p); outdoor({ sky: 'day', seed: 50 }); const cx = CX; CX = Math.round(cx * .5); ridge(13, 180, 20, 'e3'); CX = cx;
  colosseum(250, 216); ground(216, 't5', 't4'); crowd(20, 500, 246, 16, ['citizen', 'woman', 'citizen2', 'woman2', 'senator'], { walk: true, speed: 5 });
  for (let i = 0; i < 8; i++) { const x = 150 + i * 28; rect(x, 112, 1, 10, P.t2); rect(x + 1, 112, 6, 4, i % 2 ? P.r3 : P.y1); }
  label('AD 80 - THE COLOSSEUM OPENS', W / 2, 18, { bg: 'd4', screen: true });
};
SHOT.games = (p, t) => {
  const b = cached('arena', W, H, () => { for (let r = 0; r < 9; r++) { rect(0, r * 14, W, 14, r % 2 ? P.t4 : P.t5); for (let i = 0; i < 60; i++) { const x = i * 8 + (r % 2) * 4; rect(x, r * 14 + 4, 4, 6, [P.r3, P.s3, P.w, P.e3, P.o3, P.d1][(i + r * 3) % 6]); rect(x, r * 14 + 2, 4, 3, P.sk3); } } rect(0, 126, W, 6, P.r2); vgrad(0, 132, W, H - 132, [P.t6, P.t5]); });
  blit(b, 0, 0); for (let i = 0; i < 20; i++) if (Math.floor(T * 4 + i) % 3 === 0) pset(i * 24 + 6, 18 + (i % 9) * 14, P.y1);
  const sw = Math.floor(t * 2) % 2; person(220 - sw * 2, 220, V('glad', { raise: sw === 1 }), { face: 1, still: true }); person(262 + sw * 2, 220, V('glad', { helm: 'centurion', shield: 'round', shieldC: 'm2', hold: 'spear', skin: 'sk2' }), { face: -1, still: true });
  if (sw) sparks(244, 200, 10, Math.floor(t));
  label('GLADIATORS', W / 2, 250, { bg: 'd4' });
};
SHOT.vesuvius = (p, t) => {
  outdoor({ sky: p > .3 ? 'storm' : 'day', seed: 51, clouds: false }); poly([[100, 210], [210, 90], [250, 90], [380, 210]], P.t2); poly([[160, 150], [210, 90], [250, 90], [300, 150]], P.t1);
  const k = ss(.1, .5, p); for (let i = 0; i < 20 * k; i++) { const life = (T * .2 + hash(i, 2)) % 1; circ(230 + Math.round(Math.sin(i) * life * 40), 90 - Math.round(life * 100 * k), Math.round(6 + life * 16), P[life > .5 ? 'g1' : 'k3']); }
  if (k > .5) { fire(230, 92, 1, 1); ash(6, 160); }
  for (let i = 0; i < 9; i++) insula(20 + i * 50, 250, 40, 1, i + 130, 't6'); ground(250, 't4');
  label('AD 79 - VESUVIUS', W / 2, 18, { bg: 'd4' });
};
SHOT.pompeii = (p, t) => {
  BG('pomp', ['t3', 't2']); rect(20, 60, 200, 150, P.d2); rect(20, 60, 200, 4, P.r3); for (let i = 0; i < 10; i++) { const x = 30 + (i % 3) * 64, y = 80 + Math.floor(i / 3) * 30; for (let k = 0; k < 8; k++) pset(x + k * 3 + (hash(i, k) * 3 | 0), y + (hash(k, i) * 4 | 0), P.k2); }
  text('VOTE FOR', 120, 90, 8, P.k2, { font: 'Press', outline: 0 }); text('MARCUS!', 120, 104, 8, P.k2, { font: 'Press', outline: 0 });
  rect(270, 120, 120, 90, P.t5); ell(330, 150, 34, 24, P.k2); for (let i = 0; i < 5; i++) circ(310 + i * 10, 150 + (i % 2) * 6, 4, P.o2);
  person(420, 236, V('citizen', { cloth: 'd4', hold: 'staff' }), { face: -1, still: true });
  label('POMPEII: BAKERIES, BARS, GRAFFITI', W / 2, 250, { bg: 'd4' });
};
// ---------------- chapter 8 ----------------
SHOT.goodemp = (p, t) => {
  BG('bgg', ['n1', 'k2']); const N = ['NERVA', 'TRAJAN', 'HADRIAN', 'ANTONINUS', 'MARCUS'], H_ = ['g3', 't1', 't2', 'g3', 'o2'];
  for (let i = 0; i < 5; i++) if (ss(.05 + i * .12, .1 + i * .12, p) > 0) { const x = 48 + i * 96; bust(x, 170, { skin: 'sk4', hair: H_[i], beard: i >= 2 ? H_[i] : undefined, hstyle: i >= 2 ? 'curly' : 'short', cloth: 'w', trim: 'p2', crown: 'laurel' }); box(x - 40, 176, 80, 14, P.t6); text(N[i], x, 183, 8, P.k, { font: 'Press', outline: 0 }); }
  label('THE "FIVE GOOD EMPERORS" - AD 96-180', W / 2, 18, { bg: 'd4' });
};
SHOT.trajan = (p, t) => {
  pan(0, 80, p); outdoor({ sky: 'day', seed: 52, mtn: 'e2', mtnY: 160, mtnA: 50, ground: 'e3', groundY: 200 }); river([[0, 210], [560, 214]], 40); rect(-20, 205, 700, 70, P.s3); sea(206);
  arches(40, 520, 214, 40); army(60, 172, 2, 12, 'legion', { dx: 10, face: 1, gapX: 12 });
  label('TRAJAN BRIDGES THE DANUBE', W / 2, 18, { bg: 'd4', screen: true });
};
SHOT.column = (p, t) => {
  panY(-180, 0, 1 - p); outdoor({ sky: 'day', seed: 53, clouds: false }); BG('colsky', ['s4', 's5', 's6']);
  for (let y = -200; y < 240; y++) { rect(220, y, 40, 1, P.t7); rect(252, y, 8, 1, P.t5); }
  for (let y = -200; y < 240; y += 14) { line(220, y + 10, 260, y, P.t4); for (let i = 0; i < 4; i++) { const x = 224 + i * 9, yy = y + 8 - i * 3; pset(x, yy, P.r3); pset(x, yy - 1, P.sk3); pset(x + 1, yy + 1, P.m2); } }
  rect(212, -214, 56, 14, P.t6); person(240, -214, PEOPLE.emperor, { still: true }); rect(200, 240, 80, 30, P.t6); CY = 0;
  label("TRAJAN'S COLUMN - 30 M", W / 2, 18, { bg: 'd4' });
};
SHOT.maptrajan = (p, t) => {
  drawMap([{ k: 'r117', c: 'r3', c2: 'r4', a: ss(.0, .4, p) }], { title: 'AD 117 - LARGEST EXTENT (APPROX.)' });
  mapPin(12.5, 41.9, 'ROME'); mapPin(-1.5, 52.5, 'BRITAIN', { a: ss(.5, .55, p) }); mapPin(31.2, 30, 'EGYPT', { a: ss(.6, .65, p), dy: 12 }); mapPin(-8, 39.5, 'PORTUGAL', { a: ss(.7, .75, p), dy: 12 }); mapPin(44, 33, 'MESOPOTAMIA', { a: ss(.8, .85, p), dy: 12, dx: -10 });
};
SHOT.hadrian = (p, t) => {
  if (p > .6) { outdoor({ sky: 'day', seed: 54 }); ground(210, 't5'); rect(120, 140, 240, 70, P.t6); for (let i = 0; i < 8; i++) columnPx(132 + i * 30, 210, 60); dome(240, 140, 56, 'g3', 't6'); poly([[120, 140], [240, 110], [360, 140]], P.t6); label('THE PANTHEON', W / 2, 18, { bg: 'd4' }); return; }
  CX = Math.round(t * 8); outdoor({ sky: 'grey', seed: 55, cloudC: 'g4', cloudC2: 'g3' }); const cx = CX;
  ridge(8, 200, 40, 'e3', -40 + cx, W + 40 + cx); ground(220, 'e3', 'e4'); for (let x = -40 + cx - cx % 10; x < W + cx + 40; x += 1) { const y = 196 - Math.round(16 * Math.sin(x * .02)) ; rect(x, y, 1, 10, P.g3); if (x % 10 < 5) rect(x, y - 3, 1, 3, P.g3); }
  tower(200 + Math.floor(cx / 400) * 400, 190 - 4, 30, 20, 'g3'); person(150 + cx * .5, 186, PEOPLE.legion, { walk: true });
  label("HADRIAN'S WALL - FROM AD 122", W / 2, 18, { bg: 'd4', screen: true });
};
SHOT.city = (p, t) => {
  pan(0, 160, p); outdoor({ sky: 'day', seed: 56 }); const cx = CX;
  CX = Math.round(cx * .5); ell(300, 160, 260, 16, P.t5); ell(300, 160, 240, 10, P.t4); for (let i = 0; i < 4; i++) { const x = ((T * 60 + i * 120) % 520); rect(x + 40, 150 + i % 2 * 4, 8, 4, P.r3); rect(x + 48, 148 + i % 2 * 4, 6, 4, P.t3); }
  CX = cx; for (let i = 0; i < 14; i++) insula(i * 46 - 20, 220, 42, 3 + (i % 2), i + 150, ['o3', 't4', 'd2', 'o2'][i % 4]); ground(220, 't4', 't3');
  crowd(0, 640, 246, 22, ['citizen', 'woman', 'citizen2', 'slave', 'woman2', 'senator', 'legion'], { walk: true, speed: 6 });
  rect(320, 228, 40, 12, P.t3); for (let i = 0; i < 4; i++) rect(322 + i * 9, 224, 7, 5, P.o4); label('FREE GRAIN', 340 - CX, 210, { screen: true });
  label('ROME: ~1 MILLION PEOPLE (EST.)', W / 2, 18, { bg: 'd4', screen: true });
};
SHOT.marcus = (p, t) => {
  outdoor({ sky: 'night', stars: true, moon: [60, 40], clouds: false, seed: 57, ground: 'w', groundY: 200 }); snow(8, 70);
  for (let i = 0; i < 5; i++) tent(60 + i * 90, 210, 't5'); rect(180, 150, 120, 60, P.t3); rect(180, 150, 120, 3, P.t4); rect(200, 170, 80, 40, P.k3); rect(232, 182, 10, 8, P.d4); pset(237, 180, Math.floor(T * 6) % 2 ? P.y2 : P.d3);
  person(220, 208, V('emperor', { beard: 'o2', hair: 'o2', hold: 'book' }), { still: true });
  label('MARCUS AURELIUS - "MEDITATIONS"', W / 2, 18, { bg: 'd4' }); if (p > .65) label('THE ANTONINE PLAGUE', W / 2, 250, { bg: 'e5' });
};
// ---------------- chapter 9 (living in Rome) ----------------
SHOT.legion = (p, t) => {
  pan(0, 100, p); outdoor({ sky: 'day', seed: 58, hills: ['e3', 'e4'], ground: 'e4', ground2: 'e5', groundY: 200 });
  for (let i = 0; i < 6; i++) tent(40 + i * 40, 216 + (i % 2) * 4); for (let x = 300; x < 620; x += 6) rect(x, 206, 4, 10, P.t3);
  for (let i = 0; i < 5; i++) person(320 + i * 50, 236, V('legion', { shield: undefined, hold: 'staff', raise: Math.floor(T * 2 + i) % 2 === 0 }), { still: true });
  poly([[260, 260], [640, 250], [640, 270], [260, 275]], P.g2);
  label('8 MEN = 1 TENT - 80 = 1 CENTURY - ~5,000 = 1 LEGION', W / 2, 18, { bg: 'd4', screen: true });
};
SHOT.concrete = (p, t) => {
  if (p < .5) { outdoor({ sky: 'day', seed: 59 }); sea(170); rect(150, 140, 200, 60, P.g3); rect(150, 140, 200, 3, P.g4); for (let i = 0; i < 30; i++) pset(150 + Math.floor(hash(i) * 200), 145 + Math.floor(hash(i, 1) * 50), P.g2); crowd(160, 330, 140, 6, ['slave', 'citizen'], { walk: true, speed: 3 }); label('ROMAN CONCRETE: LIME + VOLCANIC ASH', W / 2, 18, { bg: 'd4' }); return; }
  BG('conc', ['g2', 'g1']); rect(100, 60, 280, 160, P.g3); for (let i = 0; i < 50; i++) circ(110 + Math.floor(hash(i, 3) * 260), 70 + Math.floor(hash(i, 4) * 140), 2 + Math.floor(hash(i) * 4), P.g2);
  const k = ss(.6, .9, p); for (let y = 60; y < 220; y++) { const x = 240 + Math.round(Math.sin(y * .1) * 6); rect(x, y, Math.max(0, Math.round(3 * (1 - k))), 1, P.k2); }
  circ(240, 140, 8, P.w); if (k > .2) for (let y = 120; y < 160; y++) pset(240 + Math.round(Math.sin(y * .1) * 6), y, P.w);
  label('LIME LUMPS CAN SEAL CRACKS (2023 STUDY)', W / 2, 246, { bg: 'd4' });
};
SHOT.water = (p, t) => {
  if (p < .45) { outdoor({ sky: 'day', seed: 60, hills: ['e3', 'e4'], ground: 'e4', groundY: 220 }); aqueduct(-10, 500, 220, 80); label('11 AQUEDUCTS FED ROME', W / 2, 18, { bg: 'd4' }); return; }
  BG('bath', ['t4', 't3']); for (let i = 0; i < 6; i++) columnPx(40 + i * 80, 200, 150); rect(40, 190, 400, 40, P.s4); drect(40, 196, 400, 34, P.s4, P.s5, .3); for (let i = 0; i < 8; i++) smoke(70 + i * 50, 186, .5, i, 'g4');
  crowd(60, 420, 206, 7, [V('citizen', { body: 'glad', helm: 'none', shield: undefined, hold: undefined, cloth: 'w' })], { still: true });
  label('THE PUBLIC BATHS', W / 2, 18, { bg: 'd4' });
};
SHOT.home = (p, t) => {
  BG('homebg', ['s5', 's6']); const fl = ['DOMUS: RICH', 'FLOOR 2', 'FLOOR 3', 'FLOOR 4', 'FLOOR 5: POOR'];
  rect(120, 20, 240, 230, P.o3); for (let f = 0; f < 5; f++) { const y = 230 - f * 44; rect(124, y - 40, 232, 40, f === 0 ? P.t6 : P.t5); rect(120, y, 240, 4, P.o2);
    crowd(140, 340, y - 2, f === 0 ? 2 : 3 + f, f === 0 ? ['senator', 'woman'] : ['citizen', 'slave', 'woman2', 'citizen2'], { still: true }); label(fl[f], 420, y - 20, { size: 8, bg: f === 0 ? 'y2' : 't7' }); }
  if (p > .6) { fire(330, 50, .8, 2); smoke(330, 40, .6, 2); } text('RENT', 60, 120, 8, P.k, { font: 'Press' }); for (let i = 0; i < 5; i++) rect(50 + i * 4, 200 - i * 30, 3, 10 + i * 0, P.e3);
};
SHOT.gods = (p, t) => {
  pan(0, 40, p); BG('godbg', ['n1', 'k2']); temple(240, 250, 300, 160, { c: 't6', d: 't4' });
  for (let i = 0; i < 4; i++) { const x = 150 + i * 60, sp = [{ body: 'robe', cloth: 'w', beard: 'g3', hair: 'g3', hold: 'staff', crown: 'laurel' }, { body: 'dress', cloth: 'w', fem: true, crown: 'diadem' }, { body: 'armor', helm: 'galea', shield: 'round' }, { body: 'dress', cloth: 'w', fem: true }][i];
    person(x, 210, Object.assign({ skin: 'sk5' }, sp), { still: true }); }
  rect(225, 226, 30, 16, P.t5); smoke(240, 222, .6, 1, 'g3'); text('JUPITER  JUNO  MARS  VENUS', W / 2, 238, 8, P.d4, { font: 'Press' });
};
// ---------------- chapter 10 ----------------
SHOT.commodus = (p, t) => { SHOT.games(p, t); label('COMMODUS: EMPEROR-GLADIATOR', W / 2, 18, { bg: 'r5' }); };
SHOT.auction = (p, t) => {
  pan(0, 40, p); outdoor({ sky: 'day', seed: 61, ground: 't4', groundY: 210 }); wall(40, 440, 210, 70);
  for (let i = 0; i < 6; i++) person(120 + i * 40, 140, V('legion', { crest: 'k3', hold: 'spear', shield: 'oval', shieldC: 's3' }), { still: true, face: 1 });
  box(180, 92, 120, 20, P.y2); text('FOR SALE: EMPIRE', 240, 102, 8, P.k, { font: 'Press', outline: 0 });
  crowd(60, 420, 244, 7, ['senator', 'senator2'], { face: 1, still: true }); for (let i = 0; i < 3; i++) { const x = 120 + i * 110, up = Math.floor(T * 2 + i) % 2; rect(x, 210 - up * 6, 6, 6, P.o3); }
  label('AD 193', W / 2, 250, { bg: 'd4' });
};
SHOT.severus = (p, t) => {
  BG('bgr', ['r1', 'k2']); portrait(240, 150, { skin: 'sk2', hair: 'k2', beard: 'k2', hstyle: 'curly', cloth: 'w', armor: true, crown: 'laurel' }, 'SEPTIMIUS SEVERUS', 'AD 193-211');
  if (p > .55) { box(330, 190, 120, 50, P.t7); text('AD 212', 390, 202, 8, P.r2, { font: 'Press', outline: 0 }); text('CITIZENSHIP', 390, 216, 8, P.k, { font: 'Press', outline: 0 }); text('FOR ALL FREE', 390, 228, 8, P.k, { font: 'Press', outline: 0 }); }
};
SHOT.crisis = (p, t) => {
  throneRoom({ c: 'r1' }); const n = Math.min(26, 1 + Math.floor(t * 1.6)), sp = { skin: SKIN[n % 5], hair: ['t1', 'g3', 'o2', 'k2'][n % 4], beard: n % 2 ? 't1' : undefined, body: 'armor', crown: 'laurel', cape: 'p2' };
  person(255, 196, sp, { still: true }); if (Math.floor(t * 1.6) !== Math.floor((t - .1) * 1.6)) dust(255, 190, 16, n);
  box(360, 40, 100, 30, P.k2); text('EMPERORS', 410, 48, 8, P.d4, { font: 'Press', outline: 0 }); text(String(n) + (n >= 26 ? '+' : ''), 410, 62, 16, P.y1, { bold: 700 });
  label('AD 235-284: CRISIS', W / 2, 250, { bg: 'd4' });
};
SHOT.valerian = (p, t) => {
  outdoor({ sky: 'gold', seed: 62, ground: 't5', ground2: 't4', groundY: 200, clouds: false }); for (let i = 0; i < 4; i++) dome(70 + i * 110, 200, 20, 'o3', 't6');
  horse(270, 240, -1, PEOPLE.persian); person(200, 244, V('emperor', { crown: undefined, cloth: 'g2', trim: undefined }), { face: 1, still: true });
  army(320, 230, 2, 6, V('persian', { crown: undefined, helm: 'cone', hold: 'spear' }), { face: -1, gapX: 14 });
  label('AD 260 - VALERIAN CAPTURED BY SHAPUR', W / 2, 18, { bg: 'd4' });
};
SHOT.zenobia = (p, t) => {
  drawMap([{ k: 'r117', c: 'r3', c2: 'r4' }, { k: 'gallic', c: 'e3', c2: 'e4', edge: 'e1' }, { k: 'palmyra', c: 'p3', c2: 'p4', edge: 'p1' }], { title: 'c. AD 271 - THREE EMPIRES' });
  mapPin(38.3, 34.6, 'PALMYRA', { dy: 12 }); mapPin(2, 47, 'GALLIC EMPIRE', { c: 'w' });
  if (p > .4) { const cx = CX; portrait(410, 200, { skin: 'sk3', hair: 'k2', hstyle: 'long', cloth: 'p3', crown: 'diadem' }, 'ZENOBIA', ''); CX = cx; }
};
SHOT.coins = (p, t) => {
  if (p < .55) { BG('coinbg', ['k2', 'k3']); const k = ss(.1, .45, p); for (let i = 0; i < 3; i++) { const x = 140 + i * 100, c = k * (i + 1) / 3; circ(x, 130, 34, P.k); circ(x, 130, 32, c > .5 ? P.o2 : P.m3); circ(x - 6, 122, 12, c > .5 ? P.o3 : P.m4); text(['250', '260', '270'][i], x, 180, 8, P.w, { font: 'Press' }); }
    label('SILVER COINS TURN TO BRONZE', W / 2, 18, { bg: 'd4' }); return; }
  outdoor({ sky: 'day', seed: 63, ground: 't4', groundY: 210 }); const k = ss(.6, .95, p); wall(0, Math.round(lerp(40, 480, k)), 210, 60); tower(Math.round(lerp(40, 470, k)), 210, 80);
  crowd(20, 460, 240, 8, ['slave', 'citizen', 'legion'], { walk: true, speed: 4 }); label('AURELIAN WALLS - AD 271', W / 2, 18, { bg: 'd4' });
};
// ---------------- chapter 11 ----------------
SHOT.diocletian = (p, t) => {
  BG('tet', ['p1', 'k2']); for (let i = 0; i < 4; i++) { const x = 130 + i * 70 + (i > 1 ? 30 : 0); rect(x - 22, 210, 44, 30, P.p2); person(x, 210, { body: 'armor', skin: 'sk5', hair: 'g3', beard: 'g3', helm: 'cone', cape: 'p2' }, { face: i % 2 ? -1 : 1, still: true }); }
  label('THE TETRARCHY - 4 RULERS', W / 2, 18, { bg: 'd4' }); if (p > .5) { box(30, 60, 90, 120, P.t7); text('PRICES', 75, 70, 8, P.r2, { font: 'Press', outline: 0 }); for (let i = 0; i < 8; i++) rect(40, 84 + i * 11, 70 - (i * 13) % 30, 2, P.k3); }
};
SHOT.milvian = (p, t) => {
  outdoor({ sky: 'dusk', seed: 64, clouds: false, ground: 'e3', groundY: 200 }); river([[0, 214], [480, 218]], 30); rect(-10, 205, 500, 30, P.s3);
  arches(120, 360, 214, 26, P.t5); army(140, 184, 1, 12, V('legion', { shield: 'scutum' }), { face: 1, gapX: 16, dx: 4 });
  const a = ss(.2, .4, p); if (a > 0) { const cx = 240, cy = 70; rect(cx - 2, cy - 22, 4, 44, P.y2); rect(cx - 14, cy - 6, 28, 4, P.y2); ring(cx, cy, 26, P.y1); ring(cx, cy, 27, P.d4); }
  label('AD 312 - MILVIAN BRIDGE', W / 2, 250, { bg: 'd4' });
};
SHOT.constantine = (p, t) => {
  if (p < .5) { senateHall({ n: 18, kinds: ['bishop'] }); label('AD 325 - COUNCIL OF NICAEA', W / 2, 256, { bg: 'd4' }); return; }
  pan(0, 60, (p - .5) * 2); outdoor({ sky: 'day', seed: 65 }); sea(180); const cx = CX; for (let i = 0; i < 12; i++) insula(i * 48 - 20, 180, 42, 2 + i % 3, i + 170, ['t7', 'g4', 'd4'][i % 3]); wall(-20, 600, 190, 14, 't6'); CX = cx;
  for (let i = 0; i < 3; i++) ship(80 + i * 140 + t * 4, 240, { sail: 'p3' }); label('AD 330 - CONSTANTINOPLE', W / 2, 18, { bg: 'd4', screen: true });
};
SHOT.why = (p, t) => { drawMap([{ k: 'r117', c: 'r3', c2: 'r4', a: .6 }], { title: 'WHY MOVE EAST?' }); mapPin(28.97, 41.01, 'CONSTANTINOPLE', { dy: -12 }); mapPin(12.5, 41.9, 'ROME', { c: 'w', a: .8 }); mapRoute([[12.5, 41.9], [20, 40.5], [28.97, 41.01]], ss(.1, .6, p), 'y2'); };
SHOT.theodosius = (p, t) => {
  if (p < .45) { BG('church', ['n1', 'k2']); for (let i = 0; i < 6; i++) columnPx(40 + i * 80, 230, 170, P.t6, P.t4); rect(200, 60, 80, 80, P.y1); rect(232, 70, 16, 60, P.k3); rect(214, 90, 52, 14, P.k3); crowd(40, 440, 246, 12, ['citizen', 'woman', 'bishop', 'senator'], { still: true, face: 1 }); label('AD 380 - STATE RELIGION', W / 2, 18, { bg: 'd4' }); return; }
  const k = ss(.5, .8, p); drawMap([{ k: 'r395w', c: 'r3', c2: 'r4' }, { k: 'r395e', c: k > .5 ? 'p3' : 'r3', c2: k > .5 ? 'p4' : 'r4', edge: k > .5 ? 'p1' : 'r1' }], { title: 'AD 395 - EAST AND WEST' });
  if (k > .5) { mapPin(12.5, 41.9, 'WEST: ROME/MILAN'); mapPin(28.97, 41.01, 'EAST: CONSTANTINOPLE', { dy: 12 }); }
};
// ---------------- chapter 12 ----------------
SHOT.huns = (p, t) => {
  if (p < .5) { CX = Math.round(t * 30); outdoor({ sky: 'day', seed: 66, hills: ['e4', 'e5'], ground: 'e5', ground2: 'e6', groundY: 200 }); for (let i = 0; i < 8; i++) horse(40 + i * 60 + CX + t * 30, 240 + (i % 2) * 8, 1, PEOPLE.hun, true, i); dust(20 + CX + t * 30, 246, 20, 4); label('THE HUNS', W / 2, 18, { bg: 'd4', screen: true }); return; }
  outdoor({ sky: 'grey', seed: 67, ground: 'e3', groundY: 190 }); rect(-10, 190, 500, 30, P.s3); sea(192); rect(-10, 220, 500, 60, P.e3);
  crowd(20, 460, 250, 22, ['goth', V('woman', { cloth: 't4' }), V('citizen', { cloth: 'g2' })], { still: true, face: -1 }); label('AD 376 - GOTHS AT THE DANUBE', W / 2, 18, { bg: 'd4' });
};
SHOT.adrianople = (p, t) => { battle({ sky: 'dusk', seed: 68, b: 'goth', a: V('legion', { shield: 'oval', shieldC: 'r3', helm: 'cone' }), t, hills: ['t3', 't4'], ground: 't4', ground2: 't3' }); for (let i = 0; i < 4; i++) horse(420 - (t * 14) % 200 + i * 10, 190 + i * 12, -1, PEOPLE.goth, true, i); label('AD 378 - ADRIANOPLE', W / 2, 18, { bg: 'd4' }); };
SHOT.alaric = (p, t) => {
  outdoor({ sky: 'fire', seed: 69, clouds: false }); wall(-10, 200, 210, 70); wall(280, 500, 210, 70); tower(200, 210, 90, 24); tower(280, 210, 90, 24); rect(212, 160, 56, 50, P.k);
  for (let i = 0; i < 5; i++) { fire(40 + i * 100, 130, 1.2, i); smoke(40 + i * 100, 110, 1, i); } ground(210, 't3');
  for (let i = 0; i < 12; i++) person(Math.round(500 - ((t * 20 + i * 30) % 300)), 236 + (i % 3) * 4, PEOPLE.goth, { walk: true, face: -1, ph: i * .2 });
  label('AD 410 - ALARIC SACKS ROME', W / 2, 18, { bg: 'd4' });
};
SHOT.attila = (p, t) => {
  outdoor({ sky: 'storm', seed: 70, clouds: true, cloudC: 'g2', cloudC2: 'g1', hills: ['k3', 'g1'], ground: 't4', groundY: 200 });
  horse(300, 240, -1, V('hun', { crown: 'gold' })); army(340, 218, 3, 8, 'hun', { face: -1, gapX: 14 });
  if (p > .4) { person(160, 244, PEOPLE.bishop, { face: 1, still: true }); for (let i = 0; i < 3; i++) person(120 - i * 14, 244, V('bishop', { crown: undefined }), { face: 1, still: true }); }
  label('ATTILA - AD 452', W / 2, 18, { bg: 'd4' }); if (p > .75) label('AD 455 - VANDALS SACK ROME', W / 2, 256, { bg: 'r5' });
};
SHOT.puppets = (p, t) => {
  BG('pup', ['k3', 'k2']); rect(120, 200, 240, 50, P.r2); rect(120, 200, 240, 4, P.y1); poly([[100, 30], [240, 10], [380, 30], [380, 40], [100, 40]], P.r3);
  const sw = Math.sin(T * 3) * 4; person(240 + sw, 196, PEOPLE.emperor, { still: true }); for (const dx of [-6, 0, 6]) line(240 + sw + dx, 150, 240 + dx * 2, 60, P.g4); rect(216, 52, 48, 8, P.t3);
  person(240, 50, V('general', { body: 'armor', crown: undefined, helm: 'cone' }), { still: true });
  label('PUPPET EMPERORS', W / 2, 256, { bg: 'd4' });
};
SHOT.fall = (p, t) => {
  pan(0, 40, p); throneRoom({ c: 'k3' }); const k = ss(.2, .5, p);
  person(255, 196, V('emperor', { crown: k > .5 ? undefined : 'laurel', cloth: 'p2', skin: 'sk5', hair: 'd3' }), { still: true });
  person(Math.round(lerp(400, 290, ss(.05, .3, p))), 216, V('goth', { helm: 'cone', cape: 'r3', hold: 'sword' }), { face: -1, walk: p < .3 });
  if (k > .5) { rect(300, 160 + Math.round((1 - k) * 20), 10, 4, P.e4); } if (p > .65) label('REGALIA SENT TO CONSTANTINOPLE', W / 2, 40, { bg: 't7' });
  label('AD 476 - ODOACER & ROMULUS AUGUSTULUS', W / 2, 250, { bg: 'd4' });
};
SHOT.debate = (p, t) => {
  BG('deb', ['t6', 't5']); person(160, 220, V('senator', { body: 'robe', cloth: 'k3', hold: 'scroll' }), { face: 1, still: true }); person(320, 220, V('senator2', { body: 'robe', cloth: 's2', hold: 'book' }), { face: -1, still: true });
  bubble(160, 170, 'IT FELL!'); bubble(320, 170, 'IT CHANGED!'); label('HISTORIANS STILL ARGUE', W / 2, 18, { bg: 'd4' });
};
// ---------------- chapter 13 ----------------
SHOT.justinian = (p, t) => {
  if (p < .4) { BG('bgy', ['n1', 'k2']); portrait(170, 160, { skin: 'sk4', hair: 't1', cloth: 'p2', trim: 'y1', crown: 'byz' }, 'JUSTINIAN', 'AD 527-565'); portrait(310, 160, { skin: 'sk4', hair: 'k2', hstyle: 'long', cloth: 'p3', trim: 'y1', crown: 'byz' }, 'THEODORA', 'EMPRESS'); return; }
  drawMap([{ k: 'r555', c: 'p3', c2: 'p4', edge: 'p1', a: ss(.4, .8, p) }], { title: 'c. AD 555 - JUSTINIAN RECONQUERS' }); mapPin(28.97, 41.01, 'CONSTANTINOPLE', { dy: 12 });
};
SHOT.theodora = (p, t) => {
  pan(0, 60, p); outdoor({ sky: 'fire', seed: 71, clouds: false }); ell(260, 210, 240, 20, P.t5); ell(260, 210, 220, 14, P.t4);
  crowd(20, 520, 244, 20, [V('citizen', { cloth: 's3' }), V('citizen2', { cloth: 'e3' }), V('citizen', { cloth: 's3', hold: 'torch', raise: true })], { face: 1 });
  for (let i = 0; i < 4; i++) fire(60 + i * 140, 190, 1, i); label('AD 532 - THE NIKA RIOTS', W / 2, 18, { bg: 'd4', screen: true });
};
SHOT.hagia = (p, t) => {
  outdoor({ sky: 'gold', seed: 72, clouds: false }); ground(220, 't5', 't4'); rect(120, 150, 240, 70, P.d3); rect(120, 150, 240, 3, P.d4);
  for (let i = 0; i < 5; i++) rect(132 + i * 46, 170, 16, 24, P.k3); dome(240, 150, 60, 'g3', 'd3'); dome(150, 160, 24, 'g3', 'd3'); dome(330, 160, 24, 'g3', 'd3');
  for (let i = 0; i < 9; i++) line(240, 30, 120 + i * 30, 100, Math.floor(T * 2 + i) % 3 ? P.d5 : P.w);
  label('HAGIA SOPHIA - AD 537', W / 2, 250, { bg: 'd4' });
};
SHOT.plague = (p, t) => {
  if (p < .4) { outdoor({ sky: 'storm', seed: 73, clouds: false }); for (let i = 0; i < 10; i++) insula(i * 50 - 10, 220, 44, 2 + i % 2, i + 190, 'g1'); ground(220, 'k3'); for (let i = 0; i < 4; i++) { const x = (t * 30 + i * 120) % 500; rect(Math.round(x), 238, 6, 3, P.g1); pset(Math.round(x) + 6, 238, P.g1); } label('AD 541 - THE PLAGUE', W / 2, 18, { bg: 'e5' }); return; }
  outdoor({ sky: 'night', stars: true, seed: 74, clouds: false }); sea(160, 's1', 's2', 'd2'); ship(150, 220, { sail: 'p3' }); ship(360, 226, { sail: 'g3', face: -1 });
  const k = ((T * 2) % 1); for (let i = 0; i < 18; i++) { const x = Math.round(lerp(196, 320, i / 18)), y = Math.round(196 - Math.sin(i / 18 * Math.PI) * 20); if (i / 18 < .3 + k * .7) circ(x, y, 3, i % 2 ? P.d3 : P.y2); } fire(330, 220, 1.2, 4);
  label('GREEK FIRE', W / 2, 18, { bg: 'd4' });
};
SHOT.heraclius = (p, t) => { battle({ sky: 'gold', seed: 75, a: 'byzSol', b: V('persian', { crown: undefined, helm: 'cone', hold: 'spear', shield: 'round', shieldC: 'y1' }), t, hills: ['t4', 't5'], ground: 't5', ground2: 't4' }); label('HERACLIUS VS PERSIA - AD 602-628', W / 2, 18, { bg: 'd4' }); };
SHOT.manzikert = (p, t) => { battle({ sky: 'day', seed: 76, a: 'byzSol', b: V('hun', { helm: 'cone', body: 'kaftan', cloth: 'e3' }), t, arrows: true, hills: ['t4', 't5'], ground: 't5', ground2: 't4' }); label('AD 1071 - MANZIKERT', W / 2, 18, { bg: 'd4' }); };
SHOT.crusade = (p, t) => {
  pan(0, 60, p); outdoor({ sky: 'fire', seed: 77, clouds: false }); for (let i = 0; i < 4; i++) dome(60 + i * 140, 190, 26, 'y1', 't6'); wall(-20, 600, 210, 30, 't6'); ground(210, 't4');
  for (let i = 0; i < 10; i++) person(40 + i * 46 + (t * 6 % 20), 238, { body: 'armor', cloth: 'w', skin: 'sk4', helm: 'centurion', crest: 'w', shield: 'round', shieldC: 'w', hold: i % 2 ? 'sword' : 'spear', cape: 'w' }, { walk: true, ph: i * .2 });
  for (let i = 0; i < 3; i++) fire(100 + i * 160, 170, 1, i);
  label('AD 1204 - THE FOURTH CRUSADE', W / 2, 18, { bg: 'd4', screen: true });
};
SHOT.restored = (p, t) => { drawMap([{ k: 'r1453', c: 'p3', c2: 'p4', edge: 'p1' }], { title: 'c. AD 1400 - ALMOST GONE' }); mapPin(28.97, 41.01, 'CONSTANTINOPLE', { dy: 12 }); mapPin(31, 39.5, 'OTTOMANS', { c: 'r4', dy: -12, a: ss(.4, .5, p) }); };
SHOT.siege = (p, t) => {
  pan(0, 40, p); outdoor({ sky: 'day', seed: 78, ground: 't4', ground2: 't3', groundY: 210 });
  wall(260, 640, 210, 80, 'g3'); for (let i = 0; i < 5; i++) tower(280 + i * 70, 210, 104, 22, 'g3'); for (let i = 0; i < 6; i++) person(280 + i * 50, 128, PEOPLE.byzSol, { face: -1, still: true });
  rect(60, 222, 70, 18, P.m1); rect(120, 224, 30, 14, P.m2); ell(80, 242, 10, 8, P.t2); ell(120, 242, 10, 8, P.t2);   // giant cannon
  const f = (t % 4) < .4; if (f) { circ(156, 230, 10, P.y2); circ(160, 228, 6, P.w); } smoke(160, 224, 1, 6, 'g3'); crowd(10, 230, 262, 9, ['janissary', 'ottoman'], { face: 1 });
  label('AD 1453 - MEHMED II', W / 2, 18, { bg: 'd4', screen: true });
};
SHOT.chain = (p, t) => {
  outdoor({ sky: 'day', seed: 79, hills: ['e3', 'e4'], hillY: 160, ground: 'e4', groundY: 190 }); sea(200);
  for (let x = 40; x < 440; x += 6) { rect(x, 214, 4, 3, P.m1); rect(x + 4, 215, 2, 1, P.m2); }
  const k = (t * .06) % 1; for (let i = 0; i < 3; i++) { const kk = (k + i * .3) % 1, x = Math.round(lerp(40, 440, kk)), y = Math.round(188 - Math.sin(kk * Math.PI) * 50); ship(x, y, { sail: 'r3' }); for (let j = -3; j < 4; j++) rect(x + j * 10, y + 2, 6, 3, P.t3); }
  label('SHIPS DRAGGED OVERLAND', W / 2, 18, { bg: 'd4' });
};
SHOT.fall53 = (p, t) => {
  outdoor({ sky: 'dawn', sun: [80, 150], seed: 80, clouds: false, ground: 't3', groundY: 210 }); wall(0, 480, 210, 80, 'g3'); rect(200, 130, 70, 80, P.k3); for (let i = 0; i < 10; i++) rect(200 + Math.floor(hash(i) * 70), 200 + (i % 3) * 3, 6, 4, P.g2);
  for (let i = 0; i < 4; i++) { const x = 60 + i * 120; rect(x, 100, 2, 30, P.t1); rect(x + 2, 100, 16, 10, P.r3); ring(x + 9, 105, 3, P.w); }
  person(232, 210, V('byz', { body: 'armor', hold: 'sword', cape: 'p2' }), { face: 1, still: true }); smoke(240, 140, 1.3, 2, 'g2');
  label('29 MAY 1453', W / 2, 18, { bg: 'd4' }); if (p > .6) label('THE ROMAN EMPIRE ENDS', W / 2, 250, { bg: 'r5' });
};
// ---------------- chapter 14 ----------------
SHOT.legacy = (p, t) => {
  BG('leg', ['k2', 'n1', 'k2']); const k = ss(.1, .8, p); box(40, 150, 400, 14, P.k3); rect(42, 152, Math.round(396 * k), 10, P.y1);
  text('753 BC', 40, 176, 8, P.w, { font: 'Press', align: 'l' }); text('AD 1453', 440, 176, 8, P.w, { font: 'Press', align: 'r' });
  text('~' + Math.round(2200 * k).toLocaleString('en-US') + ' YEARS', W / 2, 110, 32, P.y1, { bold: 700 });
  [[.11, '509 BC'], [.33, '27 BC'], [.39, 'AD 117'], [.56, 'AD 476']].forEach(([f, s], j) => { if (k > f) { rect(42 + Math.round(396 * f), 146, 1, 22, P.w); text(s, 42 + Math.round(396 * f), j % 2 ? 210 : 196, 8, P.g4, { font: 'Silk' }); } });
};
SHOT.legacy2 = (p, t) => {
  BG('leg2', ['n1', 'k2']); const items = [['LATIN', 240, 40], ['ITALIAN', 90, 80], ['SPANISH', 190, 80], ['FRENCH', 290, 80], ['PORTUGUESE', 400, 80], ['ROMANIAN', 240, 104], ['CALENDAR', 90, 160], ['LAW', 190, 160], ['SENATE', 290, 160], ['DOMES', 390, 160], ['ROADS', 140, 210], ['A B C', 340, 210]];
  items.forEach(([s, x, y], i) => { if (ss(i / 14, i / 14 + .05, p) > 0) label(s, x, y, { bg: i === 0 ? 'y2' : ['t7', 's6', 'e6', 'd4'][i % 4] }); });
  if (p > .1) { line(240, 48, 90, 72, P.y1); line(240, 48, 400, 72, P.y1); }
};
SHOT.outro = (p, t) => {
  cityRome({ sky: 'dusk', sun: [400, 140], seed: 81, colosseum: true }); person(240, 250, V('citizen', { cloth: 's3', hair: 'k2', hold: 'book' }), { still: true });
  bubble(250, 214, 'ROME...'); if (p > .55) { fade(.55); text('THANKS FOR WATCHING', W / 2, 110, 24, P.y1, { bold: 700 }); label('SUBSCRIBE FOR MORE HISTORY', W / 2, 150, { bg: 'r5', col: 'w' }); }
};
