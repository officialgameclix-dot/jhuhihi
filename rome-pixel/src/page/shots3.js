// shots3.js — detailed re-stagings (hero characters at 2x, more props). Overrides earlier SHOT entries.
const H2 = (x, y, s, o = {}) => person(x, y, s, Object.assign({ sc: 2, still: true }, o));
function bushes(seed, y, n = 8, x0 = -20, x1 = 520) { for (let i = 0; i < n; i++) { const x = Math.round(x0 + hash(i, seed) * (x1 - x0)); ell(x, y, 7 + Math.floor(hash(i, seed + 1) * 6), 4, P.e2); ell(x - 2, y - 2, 4, 3, P.e3); } }
function torch(x, y) { rect(x, y, 2, 12, P.t1); rect(x - 1, y - 2, 4, 2, P.t2); fire(x + 1, y - 2, .35, x); }
function floorTiles(y, c1 = 't4', c2 = 't5') { for (let j = y; j < H; j += 10) for (let i = -20 + ((j / 10) % 2) * 12; i < W + 60; i += 24) { rect(i, j, 23, 9, P[c1]); rect(i, j, 23, 1, P[c2]); } }
function vase(x, y, c = 'o2') { ell(x, y - 6, 5, 6, P[c]); rect(x - 2, y - 14, 4, 3, P[c]); rect(x - 3, y - 15, 6, 1, P.o3); rect(x - 4, y - 7, 8, 1, P.k2); }
function statue(x, y, s) { rect(x - 10, y - 14, 20, 14, P.t6); rect(x - 10, y - 14, 20, 2, P.t7); person(x, y - 14, Object.assign({ skin: 'sk5', hair: 'g4', cloth: 'w', clothD: 'g3' }, s), { still: true, noShadow: true }); }

SHOT.founding = (p, t) => {
  pan(0, 30, p); outdoor({ sky: 'day', seed: 5, hills: ['e3', 'e4'], ground: 'e4', groundY: 200 });
  bushes(3, 206, 10); for (let i = 0; i < 4; i++) tree(30 + i * 130, 206, i % 2 ? 'cypress' : 'oak', 1.1);
  for (let x = 80; x < 480; x += 2) pset(x, 252 + Math.round(Math.sin(x * .05) * 2), P.t2);
  H2(190, 250, V('citizen', { cloth: 'w', trim: 'r3', hold: 'staff' }), { face: 1 }); H2(290, 250, V('citizen', { cloth: 't6', trim: 'e3', hair: 'o1' }), { face: -1 });
  if (p < .55) { bubble(196, 170, 'HERE, ON THE PALATINE!'); bubble(300, 150, 'NO, THE AVENTINE!'); }
  else { box(380, 196, 50, 16, P.t6); text('ROMA', 405, 204, 8, P.k, { font: 'Press', outline: 0 }); rect(404, 212, 2, 30, P.t2); }
  label('753 BC (TRADITION)', 120, 22, { bg: 'd4' });
};
SHOT.kings = (p, t) => {
  pan(0, 40, p); throneRoom(); for (let i = 0; i < 4; i++) torch(70 + i * 120, 160); vase(140, 214, 'o3'); vase(380, 214);
  H2(255, 200, PEOPLE.king, {}); for (let i = 0; i < 2; i++) H2(170 + i * 170, 236, V('legion', { helm: 'cone', shield: 'round', shieldC: 'o3', hold: 'spear' }), { face: i ? -1 : 1 });
  for (let i = 0; i < 7; i++) { const a = ss(.15 + i * .05, .2 + i * .05, p); if (a > 0) { const x = 90 + i * 50; rect(x - 6, 252, 13, 5, P.y1); pset(x - 6, 250, P.y1); pset(x, 250, P.y1); pset(x + 6, 250, P.y1); pset(x, 254, P.r4); } }
  label('7 KINGS (ROMAN TRADITION)', W / 2, 18, { bg: 'd4' }); label('ETRUSCAN INFLUENCE', W / 2, 36, { bg: 't7' });
};
SHOT.tarquin = (p, t) => {
  outdoor({ sky: 'night', stars: true, moon: [60, 40], clouds: false }); wall(-10, 210, 210, 70); wall(290, 500, 210, 70); tower(210, 210, 90, 26); tower(290, 210, 90, 26); rect(222, 150, 56, 60, P.k);
  for (let i = 0; i < 4; i++) torch(40 + i * 130 + (i > 1 ? 40 : 0), 170); ground(210, 'k3', 'k2');
  const run = Math.min(170, t * 20); H2(250 + run, 256, V('king', {}), { face: 1, walk: true, still: false, speed: 10 });
  for (let i = 0; i < 9; i++) person(170 + run * .9 - i * 16, 250 + (i % 2) * 6, V(i % 2 ? 'citizen' : 'citizen2', { hold: 'torch', raise: i % 3 === 0 }), { face: 1, walk: true, ph: i * .3, speed: 12 });
  label('509 BC (TRADITION)', 100, 18, { bg: 'd4' }); label('NO MORE KINGS!', 370, 40, { bg: 'r5', col: 'w' });
};
SHOT.senate = (p, t) => {
  pan(0, 60, p); senateHall(); floorTiles(214);
  for (const x of [196, 324]) { rect(x, 168, 3, 44, P.t2); for (let j = 0; j < 4; j++) rect(x - 2, 170 + j * 5, 7, 2, P.t3); rect(x + 3, 166, 4, 4, P.m3); }
  H2(230, 252, V('senator2', { trim: 'r3', hold: 'scroll' }), { face: 1 }); H2(290, 252, V('senator', { trim: 'r3', hold: 'scroll', hair: 't1', hstyle: 'short' }), { face: -1 });
  label('2 CONSULS', 230 - CX, 160, { bg: 'y2', screen: true }); label('SENATE', 380 - CX, 108, { bg: 't7', screen: true });
  label('ELECTED FOR 1 YEAR - EACH CAN BLOCK THE OTHER', W / 2, 18, { bg: 'd4' });
};
SHOT.plebs = (p, t) => {
  outdoor({ sky: 'day', seed: 12, hills: ['e3'], ground: 'e4', groundY: 200 });
  rect(250, 92, 220, 120, P.t6); rect(250, 92, 220, 4, P.t7); for (let i = 0; i < 6; i++) columnPx(264 + i * 38, 138, 42); rect(240, 136, 240, 6, P.t5); rect(240, 84, 240, 10, P.r2);
  for (let i = 0; i < 4; i++) H2(290 + i * 45, 134, V(i % 2 ? 'senator' : 'senator2', { hold: i === 1 ? 'cup' : undefined }), { face: -1 });
  for (let r = 0; r < 4; r++) for (let x = 0; x < 230; x += 6) pset(x + (r % 2) * 3, 214 + r * 9, P.e3);
  for (let i = 0; i < 5; i++) person(20 + i * 42, 250, i % 2 ? PEOPLE.farmer : V('legion', { cloth: 't4' }), { walk: true, speed: 4, ph: i * .2, face: 1, sc: 1 });
  H2(120, 262, V('farmer', { hold: 'staff' }), { face: 1, still: false, walk: true, speed: 4 });
  label('PATRICIANS: THE RICH FEW', 360, 70, { bg: 'p4' }); label('PLEBEIANS: EVERYONE ELSE', 120, 196, { bg: 't6' });
};
SHOT.tables = (p, t) => {
  pan(0, 30, p); outdoor({ sky: 'day', seed: 15, clouds: true, ground: 't5', groundY: 210 }); temple(420, 210, 90, 50); floorTiles(214, 't5', 't6');
  for (let i = 0; i < 12; i++) { const x = 40 + (i % 6) * 36, y = 92 + Math.floor(i / 6) * 50; box(x, y, 30, 44, P.o3, P.o1); rect(x + 1, y + 1, 28, 2, P.o4); text(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][i], x + 15, y + 7, 8, P.o1, { font: 'Silk', outline: 0 }); for (let k = 0; k < 7; k++) rect(x + 4, y + 14 + k * 4, 22 - (k * 3) % 7, 1, P.o1); }
  H2(150, 262, V('citizen', { cloth: 't4' }), { face: -1 }); H2(260, 262, V('woman', { hold: undefined }), { face: -1 }); person(320, 250, PEOPLE.citizen2, { face: -1 });
  label('THE TWELVE TABLES - c. 450 BC', W / 2, 18, { bg: 'd4' });
};
SHOT.cincinnatus = (p, t) => {
  outdoor({ sky: 'day', seed: 16, hills: ['e3', 'e4'], ground: 't3', groundY: 205 }); tree(60, 206, 'oak', 1.4); hut(420, 206, 1.2);
  for (let r = 0; r < 7; r++) line(0, 215 + r * 9, W, 212 + r * 9, P.t2);
  const k = clamp(t / 6), toga = p > .45;
  for (let i = 0; i < 2; i++) { const x = 120 + k * 20 + i * 26; rect(x - 12, 228, 24, 12, P.t4); rect(x - 12, 228, 24, 3, P.t5); rect(x + 10, 224, 7, 8, P.t4); pset(x + 15, 226, P.k); rect(x - 10, 240, 3, 7, P.t3); rect(x + 7, 240, 3, 7, P.t3); rect(x + 10, 222, 2, 2, P.w); }
  line(170 + k * 20, 236, 190 + k * 20, 248, P.t2);
  H2(220 + k * 20, 256, V('farmer', { hold: toga ? 'scroll' : 'staff', body: toga ? 'toga' : 'tunic', cloth: toga ? 'w' : 'o2', trim: toga ? 'p2' : undefined, hair: 'g3' }), { face: 1 });
  if (p > .25) for (let i = 0; i < 2; i++) H2(460 - Math.min(1, (p - .25) * 4) * 130 + i * 30, 256, V('senator2', { trim: 'r3' }), { face: -1, walk: p < .5, still: p >= .5 });
  if (p > .6) label('DICTATOR... FOR JUST 16 DAYS', W / 2, 26, { bg: 'd4' }); else label('CINCINNATUS', W / 2, 26, { bg: 't7' });
};
SHOT.oath = (p, t) => {
  throneRoom({ c: 'n1' }); for (let i = 0; i < 4; i++) torch(70 + i * 120, 150); rect(225, 186, 60, 30, P.t5); rect(225, 186, 60, 3, P.t6); rect(232, 196, 46, 2, P.t3); fire(255, 184, 1.5, 2); smoke(255, 160, .8, 2);
  H2(190, 252, V('carth', { helm: 'none', hold: undefined, shield: undefined, beard: 'k2', cape: 'p2', raise: true }), { face: 1 });
  person(305, 252, V('carth', { helm: 'none', hold: undefined, shield: undefined, cloth: 't6', trim: undefined, raise: true }), { face: -1, sc: 2 });
  label('HAMILCAR AND YOUNG HANNIBAL', W / 2, 18, { bg: 'p4' }); if (p > .5) bubble(310, 176, 'I SWEAR!');
};
SHOT.cato = (p, t) => {
  pan(0, 40, p); senateHall(); floorTiles(214); H2(250, 256, V('senator', { beard: 'g3', hold: 'scroll', raise: Math.floor(t) % 3 === 0 }), { face: 1 });
  bubble(256, 180, 'CARTHAGO DELENDA EST!'); text('"CARTHAGE MUST BE DESTROYED"', W / 2, 194 - 0, 8, P.w, { font: 'Press', screen: true }); label('CATO THE ELDER', W / 2, 18, { bg: 'd4' });
};
SHOT.cicero = (p, t) => {
  pan(0, 60, p); senateHall({ n: 14 }); floorTiles(214);
  H2(200, 256, V('senator2', { hold: 'scroll', raise: Math.floor(t * .7) % 2 === 0 }), { face: 1 }); H2(380, 256, V('senator2', { hair: 'k2', beard: 'k2' }), { face: -1 });
  label('CICERO', 200 - CX, 180, { screen: true }); label('CATILINE', 380 - CX, 180, { bg: 'r5', screen: true }); label('63 BC - THE CATILINE CONSPIRACY', W / 2, 18, { bg: 'd4' });
};
SHOT.pirates = (p, t) => {
  outdoor({ sky: 'day', seed: 33, nClouds: 4 }); sea(150); ship(230, 226, { sail: 'k3', hull: 't1' });
  person(222, 198, V('citizen', { body: 'toga', cloth: 'w', trim: 'r3' }), { face: 1, sc: 2, still: true, noShadow: true });
  for (let i = 0; i < 3; i++) person(172 + i * 44 + (i ? 26 : 0), 198, V('citizen2', { cloth: ['r3', 'k3', 's3'][i], hold: 'sword', helm: i === 1 ? 'turban' : undefined }), { face: i ? -1 : 1, sc: 2, still: true, noShadow: true });
  if (p < .5) bubble(226, 126, 'ONLY 20 TALENTS? ASK FOR 50!'); else for (let i = 0; i < 3; i++) ship(420 - (p - .5) * 200 + i * 40, 250 - i * 16, { sail: 'r3', face: -1 });
  label('YOUNG CAESAR AND THE PIRATES', W / 2, 18, { bg: 'd4' });
};
SHOT.cleopatra = (p, t) => {
  if (p > .6) { BG('calbg', ['t6', 't5']); box(170, 50, 140, 160, P.w); rect(171, 51, 138, 26, P.r3); text('JULIUS', 240, 64, 16, P.w, { bold: 700 }); for (let i = 0; i < 35; i++) rect(182 + (i % 7) * 17, 86 + Math.floor(i / 7) * 14, 12, 10, i === 14 ? P.r4 : P.t6); text('365 DAYS + LEAP YEAR', 240, 166 + 30, 8, P.k2, { font: 'Press', outline: 0 }); label('46 BC - THE JULIAN CALENDAR', W / 2, 238, { bg: 'd4' }); return; }
  outdoor({ sky: 'gold', seed: 37, clouds: false }); sea(200); tower(410, 200, 120, 18, 't7'); fire(410, 76, .8, 3);
  rect(30, 110, 230, 92, P.t7); for (let i = 0; i < 8; i++) columnPx(42 + i * 30, 202, 80); rect(20, 102, 250, 10, P.y1); for (let i = 0; i < 3; i++) { tree(290 + i * 22, 204, 'cypress'); }
  floorTiles(204, 't6', 't7'); H2(150, 256, PEOPLE.pharaoh, { face: 1 }); H2(210, 256, V('general', { hold: undefined }), { face: -1 });
  label('ALEXANDRIA - CAESAR AND CLEOPATRA', W / 2, 18, { bg: 'd4' });
};
SHOT.ides = (p, t) => {
  pan(0, 40, p); senateHall({ dark: true, n: 10 }); floorTiles(214, 't3', 't4');
  box(30, 40, 50, 56, P.w); rect(31, 41, 48, 14, P.r3); text('MARCH', 55, 48, 8, P.w, { font: 'Press', outline: 0 }); text('15', 55, 75, 24, P.k, { bold: 700, outline: 0 });
  statue(420, 210, { body: 'armor', helm: 'none', hair: 'g4' });
  if (p < .55) { H2(250, 256, V('general', { body: 'toga', cloth: 'p2', trim: 'y1', hold: undefined, cape: undefined }), {}); for (let i = 0; i < 6; i++) person(150 + i * 40 + (i > 2 ? 40 : 0), 250, V('senator2', { hold: i % 2 ? undefined : 'sword' }), { face: i < 3 ? 1 : -1, still: true, sc: 1 }); }
  else { dust(250, 224, 40, 7); dust(250, 224, 26, 9); const k = ss(.6, .9, p); for (let i = 0; i < 9; i++) pset(250 + Math.round(k * 80) + Math.round(Math.cos(i) * 4), 250 + Math.round(Math.sin(i) * 3), P.e4); }
  label('THE IDES OF MARCH - 44 BC', W / 2, 18, { bg: 'd4' });
};
SHOT.asp = (p, t) => {
  BG('egy', ['k2', 'o1', 'o2']); for (let i = 0; i < 5; i++) { rect(40 + i * 100, 40, 16, 180, P.o3); rect(40 + i * 100, 40, 2, 180, P.o4); rect(36 + i * 100, 36, 24, 8, P.y1); for (let j = 60; j < 200; j += 20) rect(42 + i * 100, j, 12, 2, P.s3); }
  floorTiles(220, 'o2', 'o3'); rect(150, 200, 180, 22, P.y1); rect(150, 200, 180, 3, P.d4); for (let i = 0; i < 6; i++) torch(60 + i * 75, 150);
  H2(240, 250, PEOPLE.pharaoh, {}); rect(320, 236, 18, 14, P.t3); for (let i = 0; i < 10; i++) pset(328 + Math.round(Math.sin(T * 3 + i) * 2), 234 - i, P.e3);
  text('?', 300, 140, 32, P.d4, { bold: 700 }); label('30 BC - HOW CLEOPATRA DIED IS DEBATED', W / 2, 18, { bg: 'd4' });
};
SHOT.augustus = (p, t) => {
  pan(0, 40, p); cityRome({ seed: 43 }); rect(196, 150, 88, 60, P.t5); rect(192, 146, 96, 6, P.t6);
  H2(240, 146, V('emperor', { raise: true }), {}); crowd(30, 450, 246, 14, ['senator', 'senator2', 'citizen', 'woman', 'legion'], { still: true });
  label('27 BC - OCTAVIAN BECOMES AUGUSTUS', W / 2, 18, { bg: 'y2' }); if (p > .5) label('"PRINCEPS" - FIRST CITIZEN', W / 2, 36, { bg: 't7' });
};
SHOT.marcus = (p, t) => {
  outdoor({ sky: 'night', stars: true, moon: [60, 40], clouds: false, seed: 57, ground: 'w', groundY: 200 }); snow(8, 70);
  for (let i = 0; i < 6; i++) tent(40 + i * 82, 210, 't5'); rect(160, 120, 160, 90, P.t3); rect(160, 120, 160, 3, P.t4); rect(176, 140, 128, 70, P.k3);
  rect(250, 180, 30, 14, P.t2); rect(262, 172, 6, 8, P.d4); pset(265, 170, Math.floor(T * 6) % 2 ? P.y2 : P.d3); for (let i = 0; i < 3; i++) rect(254 + i * 7, 178, 5, 3, P.t7);
  H2(220, 208, V('emperor', { beard: 'o2', hair: 'o2', hold: 'book' }), { noShadow: true });
  label('MARCUS AURELIUS - "MEDITATIONS"', W / 2, 18, { bg: 'd4' }); if (p > .65) label('WAR ON THE DANUBE + THE ANTONINE PLAGUE', W / 2, 250, { bg: 'e5' });
};
SHOT.games = (p, t) => {
  const b = cached('arena', W, H, () => { for (let r = 0; r < 9; r++) { rect(0, r * 14, W, 14, r % 2 ? P.t4 : P.t5); for (let i = 0; i < 60; i++) { const x = i * 8 + (r % 2) * 4; rect(x, r * 14 + 4, 4, 6, [P.r3, P.s3, P.w, P.e3, P.o3, P.d1][(i + r * 3) % 6]); rect(x, r * 14 + 2, 4, 3, P.sk3); } } rect(0, 126, W, 6, P.r2); vgrad(0, 132, W, H - 132, [P.t6, P.t5]); for (let i = 0; i < 200; i++) pset(Math.floor(hash(i, 3) * W), 134 + Math.floor(hash(i, 4) * 130), P.t4); });
  blit(b, 0, 0); for (let i = 0; i < 30; i++) if (Math.floor(T * 4 + i) % 3 === 0) { const x = i * 16 + 6, y = 18 + (i % 9) * 14; rect(x, y - 3, 2, 3, P.sk3); }
  const sw = Math.floor(t * 2) % 2; H2(215 - sw * 3, 240, V('glad', { raise: sw === 1 }), { face: 1 }); H2(275 + sw * 3, 240, V('glad', { helm: 'centurion', shield: 'round', shieldC: 'm2', hold: 'spear', skin: 'sk2' }), { face: -1 });
  if (sw) sparks(245, 196, 14, Math.floor(t)); label('GLADIATORS', W / 2, 256, { bg: 'd4' });
};
SHOT.pompeii = (p, t) => {
  BG('pomp', ['s5', 's6']); ground(180, 't4'); rect(10, 50, 230, 160, P.d2); rect(10, 50, 230, 6, P.r3); for (let i = 0; i < 14; i++) { const x = 20 + (i % 4) * 56, y = 76 + Math.floor(i / 4) * 30; for (let k = 0; k < 10; k++) pset(x + k * 3 + (hash(i, k) * 3 | 0), y + (hash(k, i) * 4 | 0), P.k2); }
  text('VOTE FOR', 125, 84, 8, P.k2, { font: 'Press', outline: 0 }); text('MARCUS!', 125, 98, 8, P.k2, { font: 'Press', outline: 0 }); rect(80, 150, 40, 60, P.k3);
  rect(270, 100, 150, 110, P.t5); rect(270, 100, 150, 4, P.t6); ell(345, 150, 40, 30, P.k2); ell(345, 150, 32, 22, P.r1); for (let i = 0; i < 6; i++) { circ(320 + i * 10, 150 + (i % 2) * 8, 5, P.o2); circ(320 + i * 10, 149 + (i % 2) * 8, 3, P.o3); }
  H2(440, 256, V('citizen', { cloth: 'd4', hold: 'staff', hair: 'g3' }), { face: -1 }); H2(200, 256, V('woman2', { hold: 'scroll' }), { face: 1 });
  label('POMPEII: BAKERIES, BARS AND GRAFFITI', W / 2, 18, { bg: 'd4' });
};
SHOT.crisis = (p, t) => {
  throneRoom({ c: 'r1' }); for (let i = 0; i < 4; i++) torch(70 + i * 120, 150);
  const n = Math.min(26, 1 + Math.floor(t * 1.6)), sp = { skin: SKIN[n % 5], hair: ['t1', 'g3', 'o2', 'k2'][n % 4], beard: n % 2 ? 't1' : undefined, body: 'armor', crown: 'laurel', cape: 'p2' };
  H2(255, 204, sp, {}); if (Math.floor(t * 1.6) !== Math.floor((t - .12) * 1.6)) dust(255, 180, 22, n);
  box(360, 40, 104, 34, P.k2); text('EMPERORS', 412, 48, 8, P.d4, { font: 'Press', outline: 0 }); text(String(n) + (n >= 26 ? '+' : ''), 412, 63, 16, P.y1, { bold: 700 });
  label('AD 235-284: THE CRISIS', W / 2, 250, { bg: 'd4' });
};
SHOT.valerian = (p, t) => {
  outdoor({ sky: 'gold', seed: 62, ground: 't5', groundY: 200, clouds: false }); for (let i = 0; i < 4; i++) dome(70 + i * 110, 200, 20, 'o3', 't6');
  army(330, 226, 2, 6, V('persian', { crown: undefined, helm: 'cone', hold: 'spear' }), { face: -1, gapX: 16 });
  horse(300, 258, -1, null); H2(298, 238, PEOPLE.persian, { face: -1, noShadow: true }); H2(190, 258, V('emperor', { crown: undefined, cloth: 'g2', trim: undefined }), { face: 1 });
  label('AD 260 - VALERIAN CAPTURED BY SHAPUR I', W / 2, 18, { bg: 'd4' });
};
SHOT.fall = (p, t) => {
  pan(0, 40, p); throneRoom({ c: 'k3' }); const k = ss(.2, .5, p);
  H2(255, 204, V('emperor', { crown: k > .5 ? undefined : 'laurel', cloth: 'p2', skin: 'sk5', hair: 'd3' }), {});
  H2(Math.round(lerp(440, 320, ss(.05, .3, p))), 252, V('goth', { helm: 'cone', cape: 'r3', hold: 'sword' }), { face: -1, walk: p < .3, still: p >= .3 });
  if (k > .5) { for (let i = -4; i <= 4; i += 2) pset(326 + i, 196, P.e4); } if (p > .65) label('REGALIA SENT TO CONSTANTINOPLE', W / 2, 40, { bg: 't7' });
  label('AD 476 - ODOACER & ROMULUS AUGUSTULUS', W / 2, 18, { bg: 'd4' });
};
SHOT.debate = (p, t) => {
  BG('deb', ['t6', 't5']); for (let i = 0; i < 8; i++) { rect(20 + i * 56, 40, 44, 150, P.t3); for (let j = 0; j < 7; j++) rect(22 + i * 56, 44 + j * 20, 40, 16, [P.r2, P.s2, P.e2, P.o2][(i + j) % 4]); } floorTiles(196, 't4', 't5');
  H2(150, 250, V('senator', { body: 'robe', cloth: 'k3', hold: 'scroll' }), { face: 1 }); H2(330, 250, V('senator2', { body: 'robe', cloth: 's2', hold: 'book' }), { face: -1 });
  bubble(150, 170, 'IT FELL!'); bubble(330, 170, 'IT TRANSFORMED!'); label('HISTORIANS STILL ARGUE', W / 2, 18, { bg: 'd4' });
};
SHOT.gods = (p, t) => {
  pan(0, 40, p); BG('godbg', ['n1', 'k2']); temple(240, 250, 300, 160, { c: 't6', d: 't4' });
  const sp = [{ body: 'robe', cloth: 'w', beard: 'g3', hair: 'g3', hold: 'staff', crown: 'laurel' }, { body: 'dress', cloth: 'w', fem: true, crown: 'diadem' }, { body: 'armor', helm: 'galea', shield: 'round' }, { body: 'dress', cloth: 'w', fem: true }];
  for (let i = 0; i < 4; i++) { const x = 135 + i * 70; rect(x - 16, 214, 32, 10, P.t6); person(x, 214, Object.assign({ skin: 'sk5', hair: 'g4', clothD: 'g3' }, sp[i]), { still: true, sc: 2, noShadow: true }); }
  rect(225, 232, 30, 14, P.t5); fire(240, 230, .6, 1); smoke(240, 222, .6, 1, 'g3'); text('JUPITER   JUNO   MARS   VENUS', W / 2, 252, 8, P.d4, { font: 'Press' });
};
SHOT.auction = (p, t) => {
  pan(0, 40, p); outdoor({ sky: 'day', seed: 61, ground: 't4', groundY: 210 }); wall(40, 440, 210, 70);
  for (let i = 0; i < 5; i++) H2(110 + i * 66, 140, V('legion', { crest: 'k3', hold: 'spear', shield: 'oval', shieldC: 's3' }), { face: 1, noShadow: true });
  box(176, 30, 128, 20, P.y2); text('FOR SALE: EMPIRE', 240, 40, 8, P.k, { font: 'Press', outline: 0 });
  crowd(60, 420, 244, 7, ['senator', 'senator2'], { face: 1, still: true }); for (let i = 0; i < 3; i++) { const x = 120 + i * 110, up = Math.floor(T * 2 + i) % 2; rect(x, 210 - up * 6, 7, 7, P.o3); rect(x + 2, 208 - up * 6, 3, 2, P.t2); }
  label('AD 193 - THE PRAETORIAN AUCTION', W / 2, 256, { bg: 'd4' });
};
SHOT.puppets = (p, t) => {
  BG('pup', ['k3', 'k2']); rect(100, 200, 280, 60, P.r2); rect(100, 200, 280, 4, P.y1); poly([[80, 30], [240, 10], [400, 30], [400, 42], [80, 42]], P.r3); for (let i = 0; i < 9; i++) rect(84 + i * 35, 42, 6, 160, P.r2);
  const sw = Math.sin(T * 3) * 6; H2(240 + sw, 198, PEOPLE.emperor, { noShadow: true }); for (const dx of [-12, 0, 12]) line(240 + sw + dx, 136, 240 + dx * 2, 70, P.g4); rect(210, 62, 60, 8, P.t3);
  H2(240, 62, V('general', { body: 'armor', crown: undefined, helm: 'cone' }), { noShadow: true });
  label('PUPPET EMPERORS', W / 2, 256, { bg: 'd4' });
};
SHOT.wealth = (p, t) => {
  pan(0, 120, p); outdoor({ sky: 'day', seed: 26, hills: ['e3', 'e4'], ground: 'e4', groundY: 190 });
  for (let r = 0; r < 7; r++) for (let x = 0; x < 640; x += 8) { pset(x + (r % 2) * 4, 205 + r * 10, P.e2); pset(x + (r % 2) * 4, 204 + r * 10, P.e5); }
  rect(420, 120, 160, 70, P.t7); rect(410, 108, 180, 14, P.r2); for (let i = 0; i < 6; i++) columnPx(432 + i * 28, 190, 60); for (let i = 0; i < 4; i++) tree(400 + i * 60, 192, 'cypress');
  crowd(40, 380, 224, 10, ['slave'], { walk: true, speed: 3 }); H2(500, 254, V('senator2', { cloth: 'w', trim: 'p2', hold: 'cup' }), { face: -1 });
  for (let i = 0; i < 5; i++) { rect(540 + i * 10, 246, 9, 8, P.o3); rect(542 + i * 10, 244, 5, 2, P.t2); }
  label('LAND AND SLAVES FOR THE RICH', W / 2, 18, { bg: 'd4', screen: true });
};
SHOT.gracchi = (p, t) => {
  pan(0, 40, p); cityRome({ seed: 27 }); rect(196, 190, 90, 22, P.t5); rect(196, 190, 90, 2, P.t6);
  H2(240, 190, V('citizen', { body: 'toga', cloth: 'w', hold: 'scroll', raise: true }), { noShadow: true }); crowd(30, 200, 250, 10, ['citizen', 'farmer', 'woman', 'citizen2', 'slave'], { face: 1 });
  if (p > .45) { for (let i = 0; i < 5; i++) person(Math.round(lerp(470, 300, ss(.45, .7, p))) + i * 16, 250, V('senator', { hold: 'staff' }), { face: -1, walk: p < .7 }); if (p > .7) dust(270, 220, 34, 3); }
  label('TIBERIUS GRACCHUS: LAND FOR THE POOR', W / 2, 18, { bg: 'd4' });
};
SHOT.legion = (p, t) => {
  pan(0, 100, p); outdoor({ sky: 'day', seed: 58, hills: ['e3', 'e4'], ground: 'e4', groundY: 200 });
  for (let i = 0; i < 6; i++) tent(40 + i * 40, 216 + (i % 2) * 4); rect(26, 230, 14, 10, P.t3); for (let x = 300; x < 620; x += 6) rect(x, 200, 4, 12, P.t3);
  for (let i = 0; i < 4; i++) H2(330 + i * 70, 252, V('legion', { shield: undefined, hold: 'staff', raise: Math.floor(T * 2 + i) % 2 === 0 }), {});
  poly([[260, 262], [640, 254], [640, 270], [260, 275]], P.g2); person(140, 250, PEOPLE.centurion, { sc: 2, still: true });
  label('8 MEN = 1 TENT - 80 = 1 CENTURY - ~5,000 = 1 LEGION', W / 2, 18, { bg: 'd4', screen: true });
};
SHOT.secession = (p, t) => {
  pan(0, 120, p); outdoor({ sky: 'day', seed: 14, ground: 'e4', groundY: 210 });
  const cx = CX; CX = Math.round(cx * .7); wall(-20, 160, 210, 50); tower(60, 210, 70); temple(110, 160, 50, 26); CX = cx;
  ridge(3, 210, 40, 'e3', 380, 640); for (let i = 0; i < 14; i++) person(140 + i * 24 + t * 10, 246 + (i % 3) * 5, PEOPLE[['citizen', 'farmer', 'woman', 'citizen2', 'slave'][i % 5]], { walk: true, ph: i * .17, face: 1, speed: 6, sc: i % 4 === 0 ? 2 : 1 });
  label('THE PLEBEIANS WALK OUT', W / 2, 18, { bg: 'd4', screen: true }); if (p > .6) label('TRIBUNES OF THE PLEBS', W / 2, 36, { bg: 't7', screen: true });
};
SHOT.outro = (p, t) => {
  cityRome({ sky: 'dusk', sun: [400, 140], seed: 81, colosseum: true }); H2(240, 262, V('citizen', { cloth: 's3', hair: 'k2', hold: 'book' }), {});
  bubble(250, 186, 'ROME...'); if (p > .55) { fade(.55); text('THANKS FOR WATCHING', W / 2, 110, 24, P.y1, { bold: 700 }); label('SUBSCRIBE FOR MORE HISTORY', W / 2, 150, { bg: 'r5', col: 'w' }); }
};
