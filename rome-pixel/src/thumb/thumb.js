// clickbait thumbnails: ?v=a (rise vs fall split) | ?v=b (burning empire map)
function bigBust(x, y, s, k) {   // emperor bust at scale k with a shocked face overlay
  const tmp = target(buf(4, 4)); bust(0, 0, s); target(tmp);
  const b = CACHE['B' + JSON.stringify(s)]; blitS(b, x - 28 * k, y - 60 * k, k);
  const R = (xx, yy, w, h, c) => rect(x + xx * k, y + yy * k, w * k, h * k, c);
  R(-8, -40, 6, 5, P.w); R(2, -40, 6, 5, P.w); R(-6, -39, 2, 3, P.k); R(4, -39, 2, 3, P.k);   // wide eyes
  R(-9, -43, 6, 1, P.t1); R(3, -44, 6, 1, P.t1);                                             // raised brows
  R(-4, -30, 8, 6, P.k); R(-3, -29, 6, 4, P.r1); R(-2, -27, 4, 2, P.r4);                     // open mouth
  R(10, -46, 2, 4, P.s6); R(11, -42, 1, 1, P.s6);                                            // sweat drop
}
function arrow(x0, y0, x1, y1, c = 'r4') { for (let d = -3; d <= 3; d++) { line(x0 + d, y0, x1 + d, y1, P.k); } for (let d = -2; d <= 2; d++) line(x0 + d, y0, x1 + d, y1, P[c]);
  const a = Math.atan2(y1 - y0, x1 - x0); poly([[x1 + Math.cos(a) * 12, y1 + Math.sin(a) * 12], [x1 + Math.cos(a + 2.4) * 14, y1 + Math.sin(a + 2.4) * 14], [x1 + Math.cos(a - 2.4) * 14, y1 + Math.sin(a - 2.4) * 14]], P[c]); }
window.render = t => {
  T = 2.3; LT = 2.3; CX = 0; CY = 0; TG = { w: W, h: H, d: FB }; FB.fill(P.k);
  const v = (location.search.match(/v=(\w)/) || [])[1] || 'a';
  if (v === 'a') {
    // left: golden Rome (rise)
    skyBG('gold'); sun(70, 50, 16); ridge(3, 200, 20, 'e3'); colosseum(120, 214); ground(214, 't5');
    // right: burning Rome at night (fall), diagonal split
    const right = buf(W, H), o = target(right); vgrad(0, 0, W, H, [P.k, P.r1, P.r2, P.r3]);
    for (let i = 0; i < 8; i++) insula(250 + i * 30, 214, 28, 2 + i % 3, i + 400, 't2'); for (let i = 0; i < 7; i++) { fire(260 + i * 32, 170 + (i % 2) * 10, 1.4, i); smoke(260 + i * 32, 150, 1.1, i); }
    rect(0, 214, W, H, P.k3); target(o);
    for (let y = 0; y < H; y++) { const sx = Math.round(250 + (y - 135) * .35); for (let x = Math.max(0, sx); x < W; x++) if (right.d[y * W + x]) FB[y * W + x] = right.d[y * W + x]; for (let d = -2; d <= 2; d++) { const xx = sx + d; if (xx >= 0 && xx < W) FB[y * W + xx] = d === 0 ? P.w : P.k; } }
    bigBust(250, 276, { skin: 'sk4', hair: 't2', cloth: 'p2', trim: 'y1', crown: 'laurel' }, 3);
    text('RISE', 80, 46, 40, P.y1, { bold: 700 }); text('& FALL', 400, 46, 40, P.r5, { bold: 700, outline: P.w });
    box(330, 214, 140, 34, P.r4, P.k); text('2,200 YEARS', 400, 231, 16, P.w, { bold: 700 });
    arrow(400, 76, 420, 150, 'y1');
  } else {
    drawMap([{ k: 'r117', c: 'r3', c2: 'r4' }]); fade(.25, P.k);
    for (let i = 0; i < 10; i++) { const [x, y] = mp(-5 + i * 5.5, 38 + (i % 3) * 4); fire(x, y, 1.1, i); }
    const [cx] = mp(19.3, 40); for (let y = 0; y < H; y++) { const x = Math.round(cx + Math.sin(y * .15) * 6 + (y % 7 < 3 ? 2 : -2)); rect(x - 1, y, 3, 1, P.k); pset(x, y, P.d4); }
    person(400, 272, V('legion', { hold: 'pilum' }), { sc: 3, still: true, face: -1, noShadow: true });
    text('HOW DID', 150, 40, 32, P.w, { bold: 700 }); text('ROME FALL?', 170, 82, 40, P.y1, { bold: 700 });
    box(40, 214, 170, 34, P.r4, P.k); text('ALL 2,200 YEARS', 125, 231, 16, P.w, { bold: 700 });
    ring(300, 140, 36, P.r4); ring(300, 140, 37, P.r4); ring(300, 140, 38, P.k);
  }
  present();
};
