// shots1.js — builders + shots for chapters 0-5. Each SHOT[k](p, t, d): p = 0..1 through the line, t = seconds into it.
const SHOT = {};
const pan = (a, b, p) => { CX = Math.round(lerp(a, b, ease(p))); };
const panY = (a, b, p) => { CY = Math.round(lerp(a, b, ease(p))); };
function outdoor(o = {}) {   // sky, sun/moon, clouds, mountains, hills, ground
  skyBG(o.sky || 'day');
  if (o.stars) stars(o.seed || 1, 90);
  if (o.sun) sun(o.sun[0] + CX * .9, o.sun[1], o.sunR || 10, o.sunC || 'd5');
  if (o.moon) moon(o.moon[0] + CX * .9, o.moon[1]);
  if (o.clouds !== false) clouds(o.seed || 1, o.nClouds || 5, 14, 70, 3, o.cloudC || 'w', o.cloudC2 || 'g4');
  if (o.mtn) { const cx = CX; CX = Math.round(cx * .3); mountains(o.seed || 1, o.mtnY || 150, o.mtnA || 70, o.mtn, o.snow); CX = cx; }
  if (o.hills) { const cx = CX; CX = Math.round(cx * .6); ridge((o.seed || 1) + 3, o.hillY || 175, o.hillA || 30, o.hills[0]); if (o.hills[1]) ridge((o.seed || 1) + 5, (o.hillY || 175) + 18, (o.hillA || 30) * .7, o.hills[1]); CX = cx; }
  if (o.ground) ground(o.groundY || 210, o.ground, o.ground2);
}
function bubble(x, y, s, o = {}) { const b = textBuf(s, 8, P.k, 'Press', 0), w = b.w + 10, h = b.h + 8; box(x - w / 2, y - h, w, h, P.w); poly([[x - 3, y - 1], [x + 3, y - 1], [x - 4 + (o.tail || 0), y + 5]], P.w); line(x - 3, y, x - 4 + (o.tail || 0), y + 5, P.k); blit(b, x - b.w / 2 + CX * 0, y - h + 4); }
function senateHall(o = {}) {
  const b = cached('senate' + (o.dark ? 'd' : ''), W + 80, H, () => {
    vgrad(0, 0, W + 80, 150, o.dark ? [P.k3, P.k2] : [P.t5, P.t4]); rect(0, 150, W + 80, H, P.t3);
    for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) { const x = i * 48 - (j % 2) * 24, y = 186 + j * 22; rect(x, y, 46, 20, (i + j) % 2 ? P.t4 : P.t5); }
    for (let i = 0; i < 10; i++) columnPx(20 + i * 60, 150, 130, P.t7, P.t5);
    rect(0, 14, W + 80, 10, P.t6); rect(0, 22, W + 80, 2, P.t5);
    for (let r = 0; r < 3; r++) { rect(0, 128 + r * 10, W + 80, 10, r % 2 ? P.t2 : P.t3); rect(0, 128 + r * 10, W + 80, 1, P.t4); }
    rect(250, 60, 40, 60, P.r2); rect(252, 62, 36, 56, P.r3); text('SPQR', 270, 90, 8, P.y1, { font: 'Press' });
  });
  blit(b, 0, 0);
  crowd(10, W + 60, 126, o.n || 22, o.kinds || ['senator', 'senator2'], { still: true });
}
function throneRoom(o = {}) {
  const b = cached('throne' + (o.c || ''), W + 60, H, () => {
    vgrad(0, 0, W + 60, 200, [P[o.c || 'p1'], P.k2]); rect(0, 200, W + 60, H, P.k3); for (let i = 0; i < 30; i++) rect(i * 20, 200 + (i % 2) * 2, 18, 1, P.k2);
    for (let i = 0; i < 6; i++) { columnPx(30 + i * 90, 200, 160, P.t6, P.t4); rect(52 + i * 90, 50, 20, 60, P.r3); rect(52 + i * 90, 50, 20, 4, P.y1); rect(58 + i * 90, 70, 8, 10, P.y1); }
    rect(230, 120, 50, 80, P.y1); rect(234, 124, 42, 72, P.o3); rect(222, 180, 66, 20, P.o4); rect(200, 198, 110, 6, P.r3);
  });
  blit(b, 0, 0);
}
function cityRome(o = {}) {   // generic Rome skyline, parallax
  outdoor({ sky: o.sky || 'day', sun: o.sun, moon: o.moon, stars: o.stars, seed: o.seed || 4, clouds: o.clouds });
  const cx = CX; CX = Math.round(cx * .4);
  ridge(11, 170, 22, o.night ? 'k3' : 'e3'); temple(120, 160, 70, 38, { roof: 'r2' }); temple(330, 165, 50, 30); if (o.colosseum) colosseum(420, 180);
  CX = Math.round(cx * .7); for (let i = 0; i < 14; i++) insula(i * 46 - 20, 205, 40, 2 + (i * 7) % 3, i, ['o3', 't4', 'o2', 'd2'][i % 4]);
  CX = cx; ground(205, o.night ? 'k3' : 't4', o.night ? 'k2' : 't3');
}
function chapterCard(ch, title, years, p) {
  const b = cached('cardbg', W, H, () => { vgrad(0, 0, W, H, [P.k, P.k2, P.k3, P.k2]); for (let i = 0; i < 900; i++) pset(Math.floor(hash(i, 1) * W), Math.floor(hash(i, 2) * H), hash(i, 3) > .5 ? P.k3 : P.k); });
  blit(b, 0, 0);
  const k = ss(0, .15, p), u = Math.round(lerp(0, 120, ease(k)));
  // scroll
  rect(W / 2 - u - 6, 92, 2 * u + 12, 86, P.t2); rect(W / 2 - u, 96, 2 * u, 78, P.t6); drect(W / 2 - u, 96, 2 * u, 78, P.t6, P.t7, .3);
  rect(W / 2 - u - 10, 88, 8, 94, P.t3); rect(W / 2 + u + 2, 88, 8, 94, P.t3); rect(W / 2 - u - 8, 86, 4, 98, P.t4); rect(W / 2 + u + 4, 86, 4, 98, P.t4);
  if (k > .9) {
    const rn = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'][ch];
    text('CHAPTER ' + rn, W / 2, 110, 8, P.r2, { font: 'Press', outline: 0 });
    const tw = textBuf(title.toUpperCase(), 24, P.k2, 'Pixelify', P.t5, 700).w; text(title.toUpperCase(), W / 2, 136, tw > 226 ? 16 : 24, P.k2, { outline: P.t5, bold: 700 });
    if (years) text(years.replace('–', '-'), W / 2, 160, 8, P.t2, { font: 'Press', outline: 0 });
    // laurels
    for (let i = 0; i < 6; i++) { ell(W / 2 - 150 + i * 2, 110 + i * 8, 3, 2, P.e3); ell(W / 2 + 150 - i * 2, 110 + i * 8, 3, 2, P.e3); }
  }
  fade(1 - ss(0, .1, p) + ss(.9, 1, p));
}
// ---------------- chapter 0 ----------------
SHOT.title = (p, t) => {
  outdoor({ sky: 'night', stars: true, moon: [400, 40], clouds: false, seed: 2 }); const cx = CX;
  CX = 0; ridge(7, 200, 24, 'k2');
  for (let i = 0; i < 10; i++) insula(i * 50 - 10, 236, 44, 2 + i % 3, i + 30, 'k3'); temple(240, 214, 80, 40, { c: 'g1', d: 'k3', roof: 'k3' }); colosseum(380, 236);
  ground(236, 'k2'); for (let i = 0; i < 12; i++) { const x = 20 + i * 40; rect(x, 226, 1, 10, P.t1); pset(x, 225, Math.floor(T * 8 + i) % 2 ? P.y2 : P.d3); }
  CX = cx; fade(.45 * (1 - ss(.15, .3, p)));
  const a = ss(.05, .2, p); text('THE ENTIRE', W / 2, 70, 16, P.d4, { alpha: a, bold: 700 }); text('HISTORY OF ROME', W / 2, 96, 32, P.y1, { alpha: a, bold: 700 }); text('753 BC - AD 1453', W / 2, 124, 8, P.w, { font: 'Press', alpha: ss(.25, .35, p) });
};
// ---------------- chapter 1 ----------------
SHOT.aeneas = (p, t) => {
  pan(0, 60, p); outdoor({ sky: 'fire', clouds: false, seed: 9 });
  const cx = CX; CX = Math.round(cx * .5); wall(-20, 180, 150, 40, 't3'); tower(40, 150, 60, 20, 't3'); tower(150, 150, 54, 20, 't3'); for (let i = 0; i < 6; i++) { fire(10 + i * 30, 112 + (i % 2) * 6, 1.4, i); smoke(10 + i * 30, 100, 1, i); }
  CX = cx; sea(160); for (let i = 0; i < 3; i++) ship(150 + i * 90 + t * 6, 200 + i * 14, { sail: 't6', hull: 't2' });
  label('TROY', 60 - CX * .5, 70, {});
};
SHOT.wolf = (p, t) => {
  outdoor({ sky: 'dawn', sun: [80, 120], seed: 3, hills: ['e2', 'e3'], hillY: 170, ground: 'e3', ground2: 'e4', groundY: 205 });
  river([[300, 150], [320, 190], [300, 230], [330, 275]], 40); tree(150, 210, 'oak', 1.3); ell(160, 214, 40, 6, P.e2);
  wolf(150, 230); baby(170, 230); baby(178, 231);
  label('LEGEND', 80, 30, { bg: 'd4' }); text('THE TIBER', 330, 175, 8, P.w, { font: 'Press' });
  if (t > 1) for (let i = 0; i < 3; i++) bird(250 + i * 12 + Math.floor(t * 4), 40 + i * 3);
};
SHOT.founding = (p, t) => {
  pan(0, 30, p); outdoor({ sky: 'day', seed: 5, hills: ['e3', 'e4'], ground: 'e4', ground2: 'e5' });
  for (let x = 120; x < 400; x += 2) pset(x, 236 + Math.round(Math.sin(x * .05) * 2), P.t3);   // plough furrow
  person(200, 240, V('citizen', { cloth: 'w', trim: 'r3' }), { face: 1, still: true }); person(250, 240, V('citizen', { cloth: 't6', trim: 'e3' }), { face: -1, still: true });
  if (p < .55) { bubble(196, 200, 'HERE!'); bubble(256, 200, 'NO, HERE!'); }
  else { label('ROMA', 330, 200, { bg: 't6' }); }
  label('753 BC (TRADITION)', 120, 30, { bg: 'd4' });
};
SHOT.village = (p, t) => {
  pan(0, 80, p); outdoor({ sky: 'dawn', sun: [380, 110], seed: 6, hills: ['e2', 'e3'], hillY: 160, hillA: 40, ground: 'e3', ground2: 'e4', groundY: 200 });
  for (let i = 0; i < 6; i++) { hut(60 + i * 70, 196 + (i % 2) * 8, 1); smoke(64 + i * 70, 176, .6, i, 'g3'); }
  river([[420, 200], [440, 240], [470, 275]], 50); ship(480 + t * 2, 250, { sail: 't6' });
  crowd(40, 500, 226, 7, ['farmer', 'woman', 'citizen'], { walk: true, speed: 5 });
  label('8TH CENTURY BC', 90, 18, { bg: 'd4' });
};
SHOT.kings = (p, t) => {
  pan(0, 40, p); throneRoom(); person(255, 196, PEOPLE.king, { still: true });
  for (let i = 0; i < 2; i++) person(190 + i * 130, 214, V('legion', { helm: 'cone', shield: 'round', shieldC: 'o3' }), { face: i ? -1 : 1, still: true });
  for (let i = 0; i < 7; i++) { const a = ss(.15 + i * .05, .2 + i * .05, p); if (a > 0) { const x = 80 + i * 50; rect(x - 6, 228, 13, 5, P.y1); pset(x - 6, 226, P.y1); pset(x, 226, P.y1); pset(x + 6, 226, P.y1); } }
  label('7 KINGS (ROMAN TRADITION)', W / 2, 18, { bg: 'd4' });
};
SHOT.forum = (p, t) => {
  pan(0, 200, p); outdoor({ sky: 'day', seed: 8, ground: 'e3', groundY: 200 });
  const cx = CX; CX = Math.round(cx * .5); ridge(12, 175, 30, 'e2'); CX = cx;
  // marsh on the left, forum on the right
  rect(-20, 200, 260, 80, P.e2); for (let i = 0; i < 60; i++) { const x = Math.floor(hash(i) * 240), y = 205 + Math.floor(hash(i, 2) * 60); rect(x, y, 6, 1, P.s4); line(x + 3, y, x + 3, y - 5, P.e4); }
  rect(250, 200, 440, 80, P.t5); for (let i = 0; i < 20; i++) rect(250 + i * 22, 200 + (i % 3) * 20, 20, 1, P.t4);
  temple(340, 200, 70, 40); temple(470, 200, 60, 34, { roof: 'r3' }); temple(590, 200, 80, 44);
  crowd(230, 640, 240, 9, ['citizen', 'woman', 'senator', 'citizen2'], { walk: true, speed: 6 });
  label('THE FORUM', 380 - CX, 28, { bg: 'd4' });
};
SHOT.tarquin = (p, t) => {
  outdoor({ sky: 'night', stars: true, moon: [60, 40], clouds: false }); wall(-10, 220, 210, 60); wall(300, 500, 210, 60); tower(220, 210, 80, 24); tower(300, 210, 80, 24);
  rect(232, 160, 56, 50, P.k); ground(210, 'k3', 'k2');
  const run = t * 22; person(260 + run, 238, V('king', {}), { face: 1, walk: true, speed: 12 });
  for (let i = 0; i < 8; i++) person(170 + run * .9 - i * 14, 240 + (i % 2) * 4, V(i % 2 ? 'citizen' : 'citizen2', { hold: 'torch', raise: i % 3 === 0 }), { face: 1, walk: true, ph: i * .3, speed: 12 });
  label('509 BC (TRADITION)', 100, 18, { bg: 'd4' });
};
// ---------------- chapter 2 ----------------
SHOT.senate = (p, t) => {
  pan(0, 60, p); senateHall();
  person(230, 214, V('senator2', { trim: 'r3', hold: 'scroll' }), { face: 1, still: true }); person(290, 214, V('senator', { trim: 'r3', hold: 'scroll', hair: 't1', hstyle: 'short' }), { face: -1, still: true });
  for (const x of [210, 310]) { rect(x, 180, 2, 30, P.t2); rect(x - 2, 178, 6, 6, P.t3); pset(x + 3, 177, P.m3); }   // fasces
  label('2 CONSULS - 1 YEAR EACH', W / 2, 256, { bg: 'd4' });
};
SHOT.plebs = (p, t) => {
  outdoor({ sky: 'day', seed: 12, hills: ['e3'], ground: 'e4', ground2: 'e5', groundY: 200 });
  rect(260, 100, 200, 110, P.t6); rect(260, 100, 200, 4, P.t7); for (let i = 0; i < 6; i++) columnPx(272 + i * 36, 140, 40); rect(250, 138, 220, 6, P.t5);
  crowd(280, 440, 136, 4, ['senator', 'senator2'], { still: true });
  for (let i = 0; i < 6; i++) person(30 + i * 36, 238, i % 2 ? PEOPLE.farmer : V('legion', { cloth: 't4' }), { walk: true, speed: 4, ph: i * .2, face: 1 });
  label('PATRICIANS', 360, 90, { bg: 'p4' }); label('PLEBEIANS', 120, 200, { bg: 't6' });
};
SHOT.secession = (p, t) => {
  pan(0, 120, p); outdoor({ sky: 'day', seed: 14, ground: 'e4', ground2: 'e5', groundY: 210 });
  const cx = CX; CX = Math.round(cx * .7); wall(-20, 160, 210, 50); tower(60, 210, 70); temple(110, 160, 50, 26); CX = cx;
  ridge(3, 210, 40, 'e3', 380, 640); for (let i = 0; i < 16; i++) person(140 + i * 22 + t * 10, 238 + (i % 3) * 4, PEOPLE[['citizen', 'farmer', 'woman', 'citizen2', 'slave'][i % 5]], { walk: true, ph: i * .17, face: 1, speed: 6 });
  if (p > .6) label('TRIBUNES OF THE PLEBS', 300, 40, { bg: 'd4' });
};
SHOT.tables = (p, t) => {
  pan(0, 30, p); outdoor({ sky: 'day', seed: 15, clouds: true, ground: 't5', ground2: 't4', groundY: 200 });
  temple(400, 200, 90, 50);
  for (let i = 0; i < 12; i++) { const x = 60 + (i % 6) * 34, y = 110 + Math.floor(i / 6) * 46; box(x, y, 28, 40, P.o3, P.o1); text(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][i], x + 14, y + 6, 8, P.o1, { font: 'Silk', outline: 0 }); for (let k = 0; k < 6; k++) rect(x + 4, y + 13 + k * 4, 20 - (k * 3) % 7, 1, P.o1); }
  crowd(40, 280, 240, 6, ['citizen', 'woman2', 'citizen2', 'senator'], { face: -1 });
  label('THE TWELVE TABLES - c. 450 BC', W / 2, 18, { bg: 'd4' });
};
SHOT.cincinnatus = (p, t) => {
  outdoor({ sky: 'day', seed: 16, hills: ['e3', 'e4'], ground: 't3', ground2: 't2', groundY: 205 });
  for (let r = 0; r < 6; r++) line(0, 215 + r * 9, W, 212 + r * 9, P.t2);
  const k = clamp(t / 6); person(200 + k * 20, 240, V('farmer', { hold: p > .45 ? 'scroll' : 'staff', body: p > .45 ? 'toga' : 'tunic', cloth: p > .45 ? 'w' : 'o2', trim: p > .45 ? 'p2' : undefined }), { face: 1, still: true });
  for (let i = 0; i < 2; i++) { const x = 130 + k * 20 + i * 14; rect(x - 8, 226, 16, 8, P.t4); rect(x + 6, 224, 4, 5, P.t4); rect(x - 6, 234, 2, 4, P.t3); rect(x + 4, 234, 2, 4, P.t3); }
  if (p > .25) for (let i = 0; i < 2; i++) person(460 - Math.min(1, (p - .25) * 4) * 150 + i * 16, 240, V('senator2', { trim: 'r3' }), { face: -1, walk: p < .5 });
  if (p > .6) label('DICTATOR FOR 16 DAYS', W / 2, 30, { bg: 'd4' });
};
SHOT.gauls = (p, t) => {
  pan(0, 60, p); outdoor({ sky: 'fire', clouds: false, seed: 17 });
  const cx = CX; CX = Math.round(cx * .5); for (let i = 0; i < 9; i++) insula(i * 48 - 20, 200, 40, 2 + i % 2, i + 50, 't3'); for (let i = 0; i < 7; i++) fire(i * 60, 170, 1.2, i); CX = cx;
  ground(200, 't3', 't2'); army(40, 222, 3, 8, 'gaul', { dx: 0, face: 1, gapX: 14, jitter: 6 });
  // scales with gold
  rect(330, 190, 2, 40, P.t1); line(300, 192, 362, 192, P.t1); rect(296, 200, 14, 3, P.y1); rect(352, 196, 14, 3, P.m2); line(303, 192, 303, 200, P.t1); line(359, 192, 359, 196, P.t1);
  for (let i = 0; i < 5; i++) rect(298 + i * 2, 196 - i, 3, 3, P.y1);
  label('c. 390 BC - GAULS SACK ROME', W / 2, 18, { bg: 'd4' });
};
SHOT.expansion = (p, t) => {
  drawMap([{ k: 'rome509', c: 'r3', a: 1 }, { k: 'r264', c: 'r3', c2: 'r4', a: ss(.15, .9, p) }], { title: 'ROME EXPANDS IN ITALY' });
  mapPin(12.5, 41.9, 'ROME', {}); mapPin(14.8, 41.3, 'SAMNITES', { a: ss(.6, .7, p), c: 'w', dy: 12 }); mapPin(11.5, 43, 'ETRUSCANS', { a: ss(.4, .5, p), c: 'w', dy: -10, dx: -20 });
};
SHOT.appian = (p, t) => {
  outdoor({ sky: 'day', seed: 18, hills: ['e3', 'e4'], ground: 'e4', ground2: 'e5', groundY: 150 });
  poly([[236, 150], [244, 150], [400, 275], [80, 275]], P.g2); for (let j = 0; j < 14; j++) { const y = 150 + j * j * .65, w = lerp(4, 160, (y - 150) / 125); for (let i = -w; i < w; i += 10) rect(240 + i, y, 8, 1, P.g1); }
  for (let i = 0; i < 6; i++) { const k = i / 6, y = 150 + k * k * 125, x = lerp(232, 60, k); tree(x - 10, y, 'cypress', .5 + k); tree(480 - x, y, 'cypress', .5 + k); if (i % 2) rect(x + 6, y - 6 - k * 6, 3 + k * 4, 6 + k * 6, P.g3); }
  const k = ((t * .08) % 1); person(Math.round(lerp(238, 190, k)), Math.round(150 + k * k * 125), PEOPLE.legion, { walk: true });
  label('VIA APPIA - 312 BC', W / 2, 18, { bg: 'd4' });
};
SHOT.pyrrhus = (p, t) => {
  pan(0, 60, p); outdoor({ sky: 'day', seed: 19, hills: ['t4', 't5'], ground: 't5', ground2: 't4', groundY: 190 });
  const adv = Math.min(60, t * 8);
  for (let i = 0; i < 3; i++) elephant(380 - adv + i * 40, 232 + (i % 2) * 8, -1, true, i);
  army(420 - adv, 210, 2, 6, V('carth', { cloth: 'w', trim: 's3', shieldC: 's3' }), { face: -1, gapX: 12 });
  army(60 + adv * .5, 214, 4, 8, 'legion', { face: 1, gapX: 11 }); dust(300 - adv * .7, 236, 30, 2);
  label('PYRRHUS OF EPIRUS - 280 BC', W / 2, 18, { bg: 'd4' });
};
SHOT.mapitaly = (p, t) => { drawMap([{ k: 'r264', c: 'r3', c2: 'r4' }, { k: 'carth264', c: 'p3', c2: 'p4', edge: 'p1', a: ss(.3, .7, p) }], { title: '264 BC' }); mapPin(12.5, 41.9, 'ROME'); mapPin(10.3, 36.85, 'CARTHAGE', { a: ss(.4, .5, p), dy: 12 }); mapPin(14, 37.5, 'SICILY', { a: ss(.7, .8, p), c: 'w', dx: 24, dy: 0 }); };
// ---------------- chapter 3 ----------------
SHOT.carthage = (p, t) => {
  pan(0, 80, p); outdoor({ sky: 'day', sun: [420, 40], seed: 20, clouds: true });
  sea(150); rect(-10, 120, 560, 30, P.t6); for (let i = 0; i < 12; i++) insula(i * 45 - 10, 150, 38, 1 + i % 3, i + 70, ['t6', 't7', 'd4'][i % 3]);
  ell(300, 200, 90, 30, P.t6); ell(300, 200, 80, 25, P.s3); ell(300, 200, 18, 7, P.t6); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.28; rect(300 + Math.round(Math.cos(a) * 70), 200 + Math.round(Math.sin(a) * 21), 4, 2, P.t2); }
  ship(120 + t * 4, 250, { sail: 'p3', hull: 't1' }); ship(470 - t * 3, 240, { sail: 'p3', hull: 't1', face: -1 });
  label('CARTHAGE', 200, 18, { bg: 'p4' });
};
SHOT.oath = (p, t) => {
  throneRoom({ c: 'n1' }); rect(230, 170, 50, 30, P.t5); rect(230, 170, 50, 3, P.t6); fire(255, 168, 1.3, 2);
  person(200, 220, V('carth', { helm: 'none', hold: undefined, shield: undefined, beard: 'k2', cape: 'p2' }), { face: 1, still: true });
  person(300, 220, V('carth', { helm: 'none', hold: undefined, shield: undefined, cloth: 't6', trim: undefined }), { face: -1, still: true });
  label('HAMILCAR AND YOUNG HANNIBAL', W / 2, 18, { bg: 'p4' });
};
SHOT.corvus = (p, t) => {
  outdoor({ sky: 'day', seed: 21, nClouds: 6 }); sea(150);
  const k = ss(.2, .45, p); ship(170, 220, { sail: 'r3', hull: 't2', corvus: true }); ship(330, 222, { sail: 'p3', hull: 't1', face: -1 });
  line(191, 192 + Math.round(1 - k) * 0, lerp(191, 250, k), lerp(170, 196, k), P.t4); line(191, 193, lerp(191, 250, k), lerp(171, 197, k), P.t3);
  if (p > .45) for (let i = 0; i < 4; i++) person(Math.round(lerp(200, 300, ss(.45 + i * .08, .7 + i * .08, p))), 196, PEOPLE.legionS, { walk: true });
  label('THE CORVUS ("RAVEN")', W / 2, 18, { bg: 'd4' }); if (k >= 1 && p < .6) { sparks(250, 196, 10); }
};
SHOT.sicily = (p, t) => { drawMap([{ k: 'r264', c: 'r3', c2: 'r4' }, { k: 'carth264', c: 'p3', c2: 'p4', edge: 'p1', a: 1 - ss(.2, .5, p) }], { title: '241 BC' }); mapPin(14, 37.5, 'SICILY: 1ST PROVINCE', { a: ss(.3, .4, p), dx: 0, dy: 14 }); mapPin(12.5, 41.9, 'ROME'); };
SHOT.hannibal = (p, t) => {
  CX = Math.round(t * 10); outdoor({ sky: 'grey', seed: 22, mtn: 'm1', snow: 'w', mtnY: 190, mtnA: 120, clouds: true, cloudC: 'g4', cloudC2: 'g3' });
  const cx = CX; ridge(5, 220, 30, 'm2', -40 + cx, W + 40 + cx, 10, 'w'); ground(232, 'm3', 'w');
  for (let i = 0; i < 4; i++) elephant(80 + i * 70 + cx + t * 4, 240 + (i % 2) * 6, 1, false, i);
  for (let i = 0; i < 10; i++) person(40 + i * 44 + cx + t * 4, 262, V('carth', { cloth: 't4' }), { walk: true, ph: i * .2 });
  snow(4, 140); label('THE ALPS - 218 BC', W / 2, 18, { bg: 'd4', screen: true });
};
SHOT.battles = (p, t) => {
  drawMap([{ k: 'r264', c: 'r3', c2: 'r4' }, { k: 'carth264', c: 'p3', c2: 'p4', edge: 'p1' }], { title: 'HANNIBAL IN ITALY' });
  mapRoute([[-1, 37.6], [1, 40], [2.8, 42.4], [4.6, 43.9], [6.8, 45.2], [9.6, 45], [12.1, 43.1], [16.1, 41.3]], ss(0, .95, p));
  mapPin(9.6, 45, 'TREBIA', { a: ss(.55, .6, p), dy: -10 }); mapPin(12.1, 43.1, 'TRASIMENE', { a: ss(.7, .75, p), dx: 26, dy: 0 }); mapPin(16.1, 41.3, 'CANNAE', { a: ss(.9, .95, p), dy: 10 });
};
SHOT.cannae = (p, t) => {   // tactical diagram, top-down
  const b = cached('cannaebg', W, H, () => { vgrad(0, 0, W, H, [P.e3, P.e4]); for (let i = 0; i < 400; i++) pset(Math.floor(hash(i, 6) * W), Math.floor(hash(i, 7) * H), P.e5); }); blit(b, 0, 0);
  const k = ss(.1, .55, p), w = ss(.5, .85, p);
  for (let r = 0; r < 8; r++) for (let c = 0; c < 16; c++) { const x = 160 + c * 10, y = 70 + r * 8 + k * 50 - (Math.abs(c - 7.5) < 4 ? 0 : 0); rect(x, y + (Math.abs(c - 7.5) < 5 ? k * 16 : 0), 8, 6, P.r3); rect(x, y + (Math.abs(c - 7.5) < 5 ? k * 16 : 0), 8, 1, P.r4); }
  for (let c = 0; c < 20; c++) { const a = (c / 19 - .5) * Math.PI * (1 + w * .6), x = 240 + Math.sin(a) * (110 - w * 20), y = 175 - Math.cos(a) * (40 + w * 60) + 30; rect(Math.round(x) - 4, Math.round(y), 8, 6, P.s3); rect(Math.round(x) - 4, Math.round(y), 8, 1, P.s5); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = 240 + s * (180 - w * 120) , y = 60 + i * 14 + w * 40; rect(Math.round(x) - 5, Math.round(y), 10, 6, P.p3); }
  label('CANNAE - 216 BC', W / 2, 16, { bg: 'd4' }); label('ROME', 70, 60, { bg: 'r5' }); label('HANNIBAL', 70, 240, { bg: 's6' });
};
SHOT.fabius = (p, t) => {
  if (p < .5) { outdoor({ sky: 'day', seed: 23 }); sea(140); for (let i = 0; i < 4; i++) ship(60 + i * 80 + t * 12, 190 + (i % 2) * 30, { sail: 'r3' }); label('SCIPIO SAILS TO AFRICA', W / 2, 18, { bg: 'd4' }); return; }
  pan(0, 40, (p - .5) * 2); outdoor({ sky: 'day', seed: 24, hills: ['t4', 't5'], ground: 't5', ground2: 't4', groundY: 190 });
  army(40, 212, 4, 9, 'legion', { face: 1, gapX: 11 }); for (let i = 0; i < 3; i++) elephant(400 - (t % 6) * 20 + i * 30, 236 + i * 6, -1, true, i);
  army(380, 206, 3, 7, 'carth', { face: -1, gapX: 12 }); label('ZAMA - 202 BC', W / 2, 18, { bg: 'd4' });
};
SHOT.cato = (p, t) => { pan(0, 40, p); senateHall(); person(250, 214, V('senator', { beard: 'g3', hold: 'scroll', raise: Math.floor(t) % 3 === 0 }), { face: 1, still: true }); bubble(256, 176, 'CARTHAGO DELENDA EST!'); label('CATO THE ELDER', W / 2, 256, { bg: 'd4' }); };
SHOT.carthageburn = (p, t) => {
  pan(0, 60, p); outdoor({ sky: 'fire', clouds: false, seed: 25 }); sea(170, 's1', 's2', 'd2');
  for (let i = 0; i < 12; i++) insula(i * 45 - 10, 170, 38, 1 + i % 3, i + 70, 't3'); for (let i = 0; i < 10; i++) { fire(i * 52 + 10, 140, 1.5, i); smoke(i * 52 + 10, 120, 1.3, i); }
  ship(100, 240, { sail: 'r3' }); label('146 BC - CARTHAGE DESTROYED', W / 2, 18, { bg: 'd4' });
};
// ---------------- chapter 4 ----------------
SHOT.wealth = (p, t) => {
  pan(0, 120, p); outdoor({ sky: 'day', seed: 26, hills: ['e3', 'e4'], ground: 'e4', ground2: 'e5', groundY: 190 });
  for (let r = 0; r < 6; r++) for (let x = 0; x < 640; x += 8) pset(x + (r % 2) * 4, 205 + r * 10, P.e2);
  rect(420, 130, 150, 60, P.t7); rect(410, 118, 170, 14, P.r2); for (let i = 0; i < 6; i++) columnPx(430 + i * 26, 190, 50);
  crowd(40, 380, 220, 10, ['slave'], { walk: true, speed: 3 }); person(470, 214, V('senator2', { cloth: 'w', trim: 'p2', hold: 'cup' }), { face: -1, still: true });
  for (let i = 0; i < 4; i++) { rect(520 + i * 10, 208, 8, 6, P.o3); rect(522 + i * 10, 206, 4, 2, P.t2); }
  label('THE RICH GET RICHER', 200 - CX * .0, 18, { bg: 'd4' });
};
SHOT.gracchi = (p, t) => {
  pan(0, 40, p); cityRome({ seed: 27 }); rect(200, 180, 80, 20, P.t5); person(240, 180, V('citizen', { body: 'toga', cloth: 'w', hold: 'scroll', raise: true }), { still: true });
  crowd(40, 200, 236, 9, ['citizen', 'farmer', 'woman', 'citizen2', 'slave'], { face: 1 });
  if (p > .45) { for (let i = 0; i < 5; i++) person(Math.round(lerp(470, 300, ss(.45, .7, p))) + i * 14, 236, V('senator', { hold: 'staff' }), { face: -1, walk: p < .7 }); if (p > .7) dust(260, 200, 30, 3); }
  label('THE GRACCHI - 133 & 121 BC', W / 2, 18, { bg: 'd4' });
};
SHOT.marius = (p, t) => {
  pan(0, 100, p); outdoor({ sky: 'day', seed: 28, hills: ['e3', 'e4'], ground: 't5', ground2: 't4', groundY: 200 });
  tent(60, 220); tent(110, 222); rect(150, 200, 30, 14, P.t3); person(170, 220, PEOPLE.centurion, { face: -1, still: true });
  for (let i = 0; i < 5; i++) person(200 + i * 16, 226, i < 2 ? PEOPLE.legion : PEOPLE.slave, { face: -1, still: true });
  army(260, 236, 3, 8, V('legion', { hold: 'pilum' }), { dx: 9, face: 1, gapX: 12 });
  label('LOYAL TO THEIR GENERAL', W / 2, 18, { bg: 'd4' });
};
SHOT.sulla = (p, t) => {
  CX = Math.round(lerp(0, 100, ease(p))); outdoor({ sky: 'storm', seed: 29, clouds: true, cloudC: 'g2', cloudC2: 'g1', hills: ['k3'], ground: 't4', ground2: 't3', groundY: 210 });
  wall(380, 640, 210, 60); tower(400, 210, 80); tower(560, 210, 80); rect(470, 170, 40, 40, P.k2);
  army(40, 228, 4, 10, 'legion', { dx: 8, face: 1, gapX: 12 }); person(30 + t * 8, 228, V('general', { crown: undefined, helm: 'centurion' }), { walk: true, face: 1 });
  label('88 BC - SULLA MARCHES ON ROME', W / 2, 18, { bg: 'd4' });
};
SHOT.spartacus = (p, t) => {
  pan(0, 60, p); outdoor({ sky: 'night', stars: true, moon: [400, 40], clouds: false, seed: 30, mtn: 'k3', mtnY: 190, mtnA: 90, ground: 'k3', groundY: 220 });
  wall(-10, 300, 220, 40, 'g1'); for (let i = 0; i < 6; i++) person(60 + i * 40 + Math.min(80, t * 8), 220 - (i % 2 ? 40 : 0) * ss(0, 1, (t + i) % 3 / 3), V('glad', { helm: i % 2 ? 'none' : 'galea', hair: 'k2' }), { walk: true, face: 1, ph: i * .3 });
  label('73 BC - SPARTACUS', W / 2, 18, { bg: 'd4' });
};
SHOT.crosses = (p, t) => {
  outdoor({ sky: 'dusk', sun: [240, 140], sunR: 16, seed: 31, clouds: false, ground: 't3', groundY: 150 });
  poly([[234, 150], [246, 150], [360, 275], [120, 275]], P.t2);
  for (let i = 0; i < 12; i++) { const k = i / 12, y = Math.round(150 + k * k * 125), x = Math.round(lerp(228, 90, k)), h = Math.round(4 + k * 26); rect(x, y - h, Math.max(1, Math.round(k * 3)), h, P.k2); rect(x - Math.round(h * .25), y - h + Math.round(h * .2), Math.round(h * .5) + 1, Math.max(1, Math.round(k * 2)), P.k2); rect(480 - x, y - h, Math.max(1, Math.round(k * 3)), h, P.k2); rect(480 - x - Math.round(h * .25), y - h + Math.round(h * .2), Math.round(h * .5) + 1, Math.max(1, Math.round(k * 2)), P.k2); }
  label('THE APPIAN WAY - 71 BC', W / 2, 18, { bg: 'd4' });
};
SHOT.triumvirate = (p, t) => {
  const b = cached('cardbg2', W, H, () => vgrad(0, 0, W, H, [P.r1, P.k2])); blit(b, 0, 0);
  const a = i => ss(.1 + i * .2, .2 + i * .2, p);
  if (a(0)) portrait(120, 160, { skin: 'sk4', hair: 't2', hstyle: 'bald', cloth: 'w', trim: 'p2' }, 'CRASSUS', 'THE MONEY');
  if (a(1)) portrait(240, 160, { skin: 'sk4', hair: 't1', cloth: 'w', armor: true }, 'POMPEY', 'THE GENERAL');
  if (a(2)) portrait(360, 160, { skin: 'sk4', hair: 't1', hstyle: 'short', cloth: 'w', trim: 'r3' }, 'CAESAR', 'THE AMBITION');
  label('60 BC - THE FIRST TRIUMVIRATE', W / 2, 18, { bg: 'd4' });
};
SHOT.cicero = (p, t) => { pan(0, 60, p); senateHall({ n: 14 }); person(200, 214, V('senator2', { hold: 'scroll', raise: Math.floor(t * .7) % 2 === 0 }), { face: 1, still: true }); person(360, 214, V('senator2', { hair: 'k2', beard: 'k2' }), { face: -1, still: true }); label('CICERO', 200 - CX, 170, {}); label('CATILINE', 360 - CX, 170, { bg: 'r5' }); label('63 BC', W / 2, 256, { bg: 'd4' }); };
// ---------------- chapter 5 ----------------
SHOT.gaul = (p, t) => {
  pan(0, 60, p); outdoor({ sky: 'day', seed: 32, hills: ['e2', 'e3'], ground: 'e3', ground2: 'e4', groundY: 180 });
  ell(270, 170, 80, 26, P.e2); ell(270, 160, 60, 18, P.e3); for (let i = 0; i < 6; i++) hut(225 + i * 18, 160 - (i % 2) * 4, .5);
  for (const [rx, ry, c] of [[120, 40, 't3'], [170, 62, 't2']]) for (let a = 0; a < 6.283; a += .02) { const x = 270 + Math.round(Math.cos(a) * rx), y = 176 + Math.round(Math.sin(a) * ry * .55); rect(x, y - 3, 1, 3, P[c]); }
  army(60, 250, 2, 12, 'legion', { face: 1, gapX: 14 }); crowd(230, 310, 156, 5, ['gaulC'], { still: true, face: 1 });
  label('ALESIA - 52 BC', W / 2, 18, { bg: 'd4' }); if (p > .7) label('VERCINGETORIX SURRENDERS', W / 2, 256, { bg: 'e5' });
};
SHOT.pirates = (p, t) => {
  outdoor({ sky: 'day', seed: 33, nClouds: 4 }); sea(150);
  ship(220, 220, { sail: 'k3', hull: 't1' }); person(210, 192, V('citizen', { body: 'toga', cloth: 'w', trim: 'r3' }), { face: 1, still: true });
  for (let i = 0; i < 3; i++) person(180 + i * 28, 192, V('citizen2', { cloth: ['r3', 'k3', 's3'][i], hold: 'sword' }), { face: i ? -1 : 1, still: true });
  if (p < .5) bubble(214, 160, 'ASK FOR MORE!'); else for (let i = 0; i < 3; i++) ship(400 - (p - .5) * 200 + i * 40, 250 - i * 16, { sail: 'r3', face: -1 });
  label('YOUNG CAESAR AND THE PIRATES', W / 2, 18, { bg: 'd4' });
};
SHOT.rubicon = (p, t) => {
  outdoor({ sky: 'dawn', sun: [80, 130], seed: 34, hills: ['e2', 'e3'], ground: 'e3', ground2: 'e4', groundY: 190 });
  river([[250, 190], [235, 220], [260, 250], [240, 275]], 46); box(282, 170, 70, 16, P.t6); text('RUBICON', 317, 178, 8, P.k, { font: 'Press', outline: 0 }); rect(316, 186, 2, 14, P.t2);
  const k = t * 14; army(-80 + k, 226, 3, 8, 'legion', { face: 1, gapX: 12, walk: true }); horse(30 + k, 230, 1, PEOPLE.general, true);
  label('JANUARY 49 BC', W / 2, 18, { bg: 'd4' });
};
SHOT.pharsalus = (p, t) => {
  if (p > .6) { outdoor({ sky: 'day', seed: 35 }); sea(150); ship(200 + t * 4, 220, { sail: 't6' }); label('POMPEY FLEES TO EGYPT', W / 2, 18, { bg: 'd4' }); return; }
  pan(0, 40, p / .6); outdoor({ sky: 'day', seed: 36, hills: ['t4', 'e3'], ground: 'e4', ground2: 'e5', groundY: 190 });
  army(40, 212, 4, 8, 'legion', { face: 1, gapX: 11 }); army(330, 212, 4, 8, V('legion', { crest: 's5', shield: 'scutum' }), { face: -1, gapX: 11 }); dust(260, 236, 30, 5);
  label('PHARSALUS - 48 BC', W / 2, 18, { bg: 'd4' });
};
SHOT.cleopatra = (p, t) => {
  if (p > .6) { const b = cached('calbg', W, H, () => vgrad(0, 0, W, H, [P.t6, P.t5])); blit(b, 0, 0); box(170, 60, 140, 150, P.w); rect(171, 61, 138, 26, P.r3); text('JULIUS', 240, 74, 16, P.w, { bold: 700 }); text('365', 240, 132, 32, P.k, { bold: 700, outline: 0 }); text('DAYS + LEAP YEAR', 240, 170, 8, P.k2, { font: 'Press', outline: 0 }); label('46 BC - THE JULIAN CALENDAR', W / 2, 238, { bg: 'd4' }); return; }
  outdoor({ sky: 'gold', seed: 37, clouds: false }); sea(190);
  tower(400, 190, 110, 16, 't7'); fire(400, 76, .7, 3); rect(40, 120, 200, 70, P.t7); for (let i = 0; i < 7; i++) columnPx(52 + i * 30, 190, 60); rect(30, 112, 220, 10, P.y1);
  person(110, 200, PEOPLE.pharaoh, { face: 1, still: true }); person(150, 200, V('general', { hold: undefined }), { face: -1, still: true });
  label('ALEXANDRIA', W / 2, 18, { bg: 'd4' });
};
SHOT.zela = (p, t) => {
  outdoor({ sky: 'day', seed: 38, hills: ['t4', 'e3'], ground: 'e4', groundY: 200 }); army(40, 222, 4, 14, V('legion', { raise: true }), { face: 1, gapX: 14 });
  const a = ss(.3, .4, p), b2 = ss(.45, .55, p), c = ss(.6, .7, p);
  text('VENI', 130, 100, 32, P.y1, { alpha: a, bold: 700 }); text('VIDI', 240, 100, 32, P.y1, { alpha: b2, bold: 700 }); text('VICI', 350, 100, 32, P.y1, { alpha: c, bold: 700 });
  text('I CAME, I SAW, I CONQUERED', W / 2, 136, 8, P.w, { font: 'Press', alpha: c });
};
SHOT.ides = (p, t) => {
  pan(0, 40, p); senateHall({ dark: true, n: 10 });
  box(30, 40, 50, 56, P.w); rect(31, 41, 48, 14, P.r3); text('MARCH', 55, 48, 8, P.w, { font: 'Press', outline: 0 }); text('15', 55, 75, 24, P.k, { bold: 700, outline: 0 });
  if (p < .55) { person(250, 214, V('general', { body: 'toga', cloth: 'p2', trim: 'y1', hold: undefined, cape: undefined }), { still: true }); for (let i = 0; i < 6; i++) person(170 + i * 32 + (i > 2 ? 32 : 0), 222, V('senator2', { hold: i % 2 ? undefined : 'sword' }), { face: i < 3 ? 1 : -1, still: true }); }
  else { dust(250, 200, 36, 7); dust(250, 200, 24, 9); const k = ss(.6, .9, p); for (let i = 0; i < 9; i++) pset(250 + Math.round(k * 80) + Math.round(Math.cos(i) * 4), 230 + Math.round(Math.sin(i) * 3), P.e4); }
  label('THE IDES OF MARCH - 44 BC', W / 2, 256, { bg: 'd4' });
};
