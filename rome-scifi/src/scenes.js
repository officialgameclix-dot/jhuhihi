// scenes.js — one draw function per scene. Each gets tl (seconds since scene start). Camera targets per line in CAM.
const SC = {}, YEAR = {}, CAM = {};
const GY = 960;   // ground line for characters

// ---------- shared backgrounds ----------
function labBG() {
  sky(['#3b2466', '#5a3a8a', '#2a1a4a']);
  // back wall panels
  for (let i = 0; i < 7; i++) rect(-40 + i * 290, 120, 270, 560, i % 2 ? '#4b2f7a' : '#553686', 6, 18);
  // pipes
  line([[-50, 90], [W + 50, 90]], INK, 34); line([[-50, 90], [W + 50, 90]], '#7c8aa8', 22);
  line([[260, 90], [260, 700]], INK, 30); line([[260, 90], [260, 700]], '#7c8aa8', 18);
  // monitors
  for (const [x, y, w] of [[380, 200, 330], [1210, 180, 360]]) {
    rect(x, y, w, 220, '#0d2a40', 7, 16);
    X.save(); X.beginPath(); X.roundRect(x + 10, y + 10, w - 20, 200, 10); X.clip();
    X.strokeStyle = '#7dff6a'; X.lineWidth = 4; X.beginPath(); for (let k = 0; k < 60; k++) { const xx = x + 10 + k * (w - 20) / 59, yy = y + 110 + Math.sin(k * .5 + T * 4 + x) * 50 * Math.sin(k * .13 + T); k ? X.lineTo(xx, yy) : X.moveTo(xx, yy); } X.stroke();
    X.restore();
  }
  // floor
  rect(-60, 690, W + 120, 500, '#2c1d4e', 7); for (let i = 0; i < 14; i++) line([[i * 160 - 100, 690], [i * 260 - 900, 1090]], 'rgba(255,255,255,.07)', 4);
  // workbench + gadgets
  rect(1480, 610, 380, 40, '#8f9bb3'); rect(1500, 650, 24, 140, '#6c7891', 5); rect(1820, 650, 24, 140, '#6c7891', 5);
  ell(1560, 590, 30, 30, '#ff4fd8'); rect(1620, 520, 70, 90, '#7dff6a', 5, 10); ell(1760, 585, 46, 24, '#ffcf3d');
  glow(1655, 560, 120, 'rgba(125,255,106,.5)', .6 + .3 * Math.sin(T * 5));
}
function stars(seed = 1, n = 160) { for (let i = 0; i < n; i++) { const x = hash(i, seed) * W, y = hash(i, seed + 3) * H, tw = .5 + .5 * Math.sin(T * 3 + i); X.fillStyle = `rgba(255,255,255,${.3 + .7 * tw})`; X.fillRect(x, y, 3, 3); } }
function senateBG(dark = false) {
  sky(dark ? ['#5a3a2a', '#7a5a40'] : ['#e9d6b0', '#d4b98a']);
  rect(-60, 700, W + 120, 500, dark ? '#6a4a34' : '#b89a6a', 7);
  for (let i = 0; i < 9; i++) column(70 + i * 225, 720, 600, 1, dark ? '#cbbd9e' : '#efe8d8');
  rect(-60, 60, W + 120, 70, dark ? '#cbbd9e' : '#efe8d8');
  for (let r = 0; r < 3; r++) rect(-60, 760 + r * 60, W + 120, 60, r % 2 ? '#a98a5c' : '#9a7c50', 5);
}
function cityWall(y = 760) {
  rect(-60, y - 360, W + 120, 360, '#c9a878');
  for (let i = 0; i < 20; i++) rect(-60 + i * 110, y - 410, 70, 60, '#c9a878', 6);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 18; c++) line([[c * 120 + (r % 2) * 60, y - 340 + r * 56], [c * 120 + (r % 2) * 60 + 90, y - 340 + r * 56]], 'rgba(22,18,43,.25)', 3);
}

// ---------- 1. lab (cold open) ----------
YEAR.lab = 'PRESENT DAY';
CAM.lab = { L00: [760, 560, 1.12], L01: [980, 560, 1.12], L02: [1200, 520, 1.08], L03: [1000, 560, 1.12] };
SC.lab = tl => {
  labBG(); saucer(1600, 520, .8);
  chrona(1300, 360, .9);
  dex(620, GY, 1, { look: .6 });
  glorb(1000, GY, 1.05, { look: talking('GLORB', T) ? -.6 : -.3, arm: after('L01', L('L01').dur - 1.4) && !after('L02') ? -1.4 : undefined, smile: after('L03') ? 14 : 6 });
};
// ---------- 2. title ----------
YEAR.title = 'DEPARTING…';
SC.title = tl => {
  sky(['#0a0620', '#1a0f3a', '#0a0620']); stars(4, 220);
  const r = 120 + easeOut(tl / 1.2) * 330; portal(W / 2, 470, r);
  const k = clamp((tl - .3) / 3), sx = lerp(-300, W / 2, easeOut(k * 1.4)), sy = 470 + Math.sin(k * 6) * 30;
  saucer(sx, sy, lerp(.9, .25, ss(.5, 1, k)));
  const p = easeBack((tl - .8) / .5); if (p > 0) at(W / 2, 760, p, () => { txt('ROME', 0, 0, 230, '#ffcf3d', { stroke: 22 }); });
  const q = easeBack((tl - 1.4) / .5); if (q > 0) at(W / 2, 920, q, () => { rect(-330, -50, 660, 100, '#ff4fd8', 7, 50); txt('THE WHOLE THING', 0, 4, 64, '#fff'); });
  withA(ss(2, 2.6, tl), () => txt('EPISODE 1', W / 2, 140, 40, '#7dff6a'));
};
// ---------- 3. founding 753 BC ----------
YEAR.founding = '753 BC';
CAM.founding = { L05: [960, 540, 1], L06: [700, 600, 1.15], L07: [1100, 560, 1.1], L08: [960, 540, 1], L09: [760, 580, 1.06] };
function legendBubble(x, y, a, fn) { withA(a, () => {
  X.save(); X.setLineDash([22, 14]); rect(x - 330, y - 200, 660, 400, '#fff6e0', 7, 40); X.restore();
  for (let i = 0; i < 3; i++) ell(x + 260 + i * 40, y + 230 + i * 36, 20 - i * 5, 20 - i * 5, '#fff6e0', 5);
  rect(x - 110, y - 236, 220, 60, '#ff4fd8', 6, 30); txt('LEGEND', x, y - 204, 40, '#fff');
  X.save(); X.beginPath(); X.roundRect(x - 326, y - 196, 652, 392, 36); X.clip(); fn(); X.restore();
}); }
SC.founding = tl => {
  sky(['#ffd59a', '#ffb3a0', '#c9d8ff']); ell(1500, 260, 90, 90, '#fff2b0', 6);
  cloudPuff(400, 200, .8); cloudPuff(1180, 160, .6);
  hills(700, ['#8cc46a', '#74b05a', '#5f9a48'], 3);
  // Tiber
  X.beginPath(); X.moveTo(1500, 1100); X.bezierCurveTo(1350, 900, 1700, 820, 1500, 640); X.lineWidth = 90; X.strokeStyle = INK; X.stroke(); X.lineWidth = 76; X.strokeStyle = '#5bb6e8'; X.stroke();
  txt('TIBER', 1640, 760, 40, '#fff');
  hut(1120, 740, .9); hut(1270, 700, .7); hut(980, 700, .6);
  withA(ss(L('L07').t0 + 1.5, L('L07').t0 + 2, T) * (1 - ss(L('L08').t0 - .3, L('L08').t0, T)), () => { rect(940, 470, 380, 70, '#7dff6a', 6, 35); txt('ARCHAEOLOGY: HUTS ON HILLS', 1130, 506, 30, INK, { stroke: 0 }); });
  glorb(1500, GY + 40, .95, { look: -.4, arm: talking('GLORB', T) ? -1.2 : undefined });
  dex(300, GY + 40, .95, { look: .7, panic: talking('DEX', T) && T < L('L07').t0 });
  chrona(1800, 300, .7);
  // legend bubble: wolf + twins, then the brothers
  const a1 = ss(L('L05').t0 + 1.6, L('L05').t0 + 2.1, T) * (1 - ss(L('L07').t0, L('L07').t0 + .4, T));
  legendBubble(700, 380, a1, () => { sky(['#fff6e0', '#ffe7c0']); rect(360, 470, 700, 200, '#a8d47a', 0); ell(520, 380, 60, 110, '#5f9a48', 5); wolf(640, 520, .9); baby(700, 520, 1, 0); baby(760, 524, 1, 2); });
  const a2 = ss(L('L08').t0 + .4, L('L08').t0 + .8, T) * (1 - ss(L('L09').t0 + .6, L('L09').t0 + 1, T));
  legendBubble(700, 380, a2, () => {
    sky(['#fff6e0', '#ffe7c0']); rect(360, 470, 700, 200, '#a8d47a', 0);
    const hit = T > L('L08').t0 + 2.2;
    roman(560, 520, .8, { toga: '#e8d8b8', arm: hit ? -1.4 : 0, frown: hit });
    at(800, 520, 1, () => roman(0, 0, .8, { toga: '#d8c8e8', facing: -1, wide: hit, still: hit }), hit ? .5 : 0);
    if (hit) { burst(720, 350, 60, '#ffe14d'); txt('BONK', 720, 352, 36, '#e2524a'); }
    if (T > L('L08').t0 + 3.6) sign(940, 450, 'ROMA', 200);
  });
};
// ---------- 4. kings → republic ----------
YEAR.kings = '509 BC';
CAM.kings = { L10: [960, 520, 1.05], L11: [960, 540, 1], L12: [600, 600, 1.15], L13: [960, 480, 1] };
SC.kings = tl => {
  const toSen = L('L11').t0 - .2;
  if (T < toSen) {
    sky(['#7a2f8f', '#4a1a5a']); rect(-60, 720, W + 120, 500, '#c33b3b', 7);
    for (let i = 0; i < 6; i++) column(160 + i * 320, 740, 560, 1, '#e9c48a');
    rect(820, 420, 280, 360, '#ffcf3d', 7, 30); rect(780, 700, 360, 70, '#d9a93b');
    const kick = clamp((T - (L('L10').t0 + L('L10').dur * .62)) / 1.2);
    at(960 + kick * 900, 720 - Math.sin(kick * Math.PI) * 600 - kick * 300, 1, () => roman(0, 0, 1, { crown: true, beard: '#5a3a24', toga: '#7a2f8f', stripe: '#ffcf3d', wide: kick > 0, still: true }), kick * 8);
    if (kick > 0 && kick < .5) { burst(1100, 560, 80); txt('OUT!', 1100, 562, 52, '#e2524a'); }
    txt('7 KINGS (TRADITION)', 960, 150, 60, '#ffcf3d');
    for (let i = 0; i < 7; i++) withA(ss(L('L10').t0 + .8 + i * .15, L('L10').t0 + 1 + i * .15, T), () => at(560 + i * 133, 260, .7, () => poly([[-34, 0], [-34, -40], [-18, -24], [0, -46], [18, -24], [34, -40], [34, 0]], i === 6 ? '#ff7a7a' : '#ffcf3d', 5)));
    return;
  }
  senateBG();
  // senators
  for (let i = 0; i < 6; i++) roman(220 + i * 300, 830, .75, { toga: '#f2ead8', stripe: '#7a2f8f', hair: i % 2 ? false : '#cfcfcf', beard: i % 3 ? '#e0e0e0' : null, skin: ['#e8b48a', '#c98b5e', '#f0c8a0'][i % 3] });
  // consuls
  const cp = ss(L('L11').t0 + 2.4, L('L11').t0 + 3, T) * (1 - ss(L('L13').t0 + 1.6, L('L13').t0 + 2.1, T));
  withA(cp, () => { for (const [x, c] of [[760, '#c98b5e'], [1160, '#e8b48a']]) { roman(x, 1000, 1, { toga: '#fff', stripe: '#c33b3b', skin: c }); rect(x - 90, 600, 180, 56, '#ffcf3d', 5, 28); txt('CONSUL', x, 630, 34, INK, { stroke: 0 }); } rect(830, 470, 260, 70, '#7dff6a', 6, 35); txt('2 × 1 YEAR', 960, 506, 40, INK, { stroke: 0 }); });
  // no-kings icon
  withA(ss(L('L11').t0 + .3, L('L11').t0 + .7, T) * (1 - ss(L('L11').t0 + 2.2, L('L11').t0 + 2.6, T)), () => at(960, 360, 1.6, () => { poly([[-34, 0], [-34, -40], [-18, -24], [0, -46], [18, -24], [34, -40], [34, 0]], '#ffcf3d', 5); X.beginPath(); X.arc(0, -20, 64, 0, Math.PI * 2); X.lineWidth = 14; X.strokeStyle = '#e2524a'; X.stroke(); line([[-45, 25], [45, -65]], '#e2524a', 14); }));
  dex(170, GY + 60, .9, { look: .6 }); glorb(1760, GY + 60, .9, { look: -.5 });
  // SPQR banner drops
  const b = easeBack((T - L('L13').t0 - 2.2) / .6); if (b > 0) { at(960, -200 + b * 420, 1, () => { rect(-260, -60, 520, 300, '#c33b3b', 8, 10); txt('SPQR', 0, 70, 130, '#ffcf3d'); poly([[-260, 240], [-200, 300], [-140, 240], [-80, 300], [-20, 240], [40, 300], [100, 240], [160, 300], [220, 240], [260, 270], [260, 240]], '#c33b3b', 6); }); }
  withA(ss(L('L13').t0 + 4, L('L13').t0 + 4.4, T), () => { rect(560, 560, 800, 64, '#fff6e0', 5, 32); txt('SENATUS POPULUSQUE ROMANUS', 960, 594, 36, INK, { stroke: 0 }); });
};
// ---------- 5. punic wars (holo map) ----------
YEAR.punic = '264–146 BC';
CAM.punic = { L14: [960, 470, 1.06], L15: [960, 500, 1] };
SC.punic = tl => {
  sky(['#140a2a', '#24124a']); stars(7, 80);
  const pr = holoMap({ x: 260, y: 90, w: 1400, h: 700 }, [
    { k: 'italy', a: ss(L('L14').t0 + 1, L('L14').t0 + 1.8, T), fill: 'rgba(230,70,70,.75)' },
    { k: 'carth', a: ss(L('L14').t0 + 3.2, L('L14').t0 + 4, T), fill: 'rgba(190,90,255,.75)' }], { label: 'TIME-TAXI HOLO-MAP' });
  pin(pr, 12.5, 41.9, 'ROME', '#ff6b6b', ss(L('L14').t0 + .4, L('L14').t0 + .9, T));
  pin(pr, 10.3, 36.85, 'CARTHAGE', '#c48aff', ss(L('L14').t0 + 3.2, L('L14').t0 + 3.8, T), 34, 40);
  const sw = ss(L('L15').t0, L('L15').t0 + .4, T);
  if (sw > 0) { const [x1, y1] = pr(12, 39.3); at(x1, y1, sw * (1 + .08 * Math.sin(T * 12)), () => { line([[-50, -50], [50, 50]], INK, 18); line([[-50, -50], [50, 50]], '#dfe6f0', 9); line([[50, -50], [-50, 50]], INK, 18); line([[50, -50], [-50, 50]], '#dfe6f0', 9); }); }
  for (let i = 0; i < 3; i++) { const p = easeBack((T - L('L15').t0 - 1.2 - i * .35) / .4); if (p > 0) at(780 + i * 180, 900, p, () => { rect(-70, -45, 140, 90, '#ffcf3d', 6, 20); txt('WAR ' + ['I', 'II', 'III'][i], 0, 3, 34, INK, { stroke: 0 }); }); }
  glorb(170, GY + 40, .8, { look: .5 }); dex(1780, GY + 40, .8, { look: -.6 }); chrona(1760, 250, .6);
};
// ---------- 6. alps ----------
YEAR.alps = '218 BC';
CAM.alps = { L16: [700, 560, 1.12], L17: [960, 540, 1], L18: [1300, 450, 1.1], L19: [600, 600, 1.15] };
SC.alps = tl => {
  sky(['#a8d8ff', '#e8f4ff']);
  const late = T > L('L18').t0 - .1;
  if (late) withA(ss(L('L18').t0 - .1, L('L18').t0 + .6, T), () => { sky(['#ffb07a', '#ff7a5a', '#ffd0a0']); });
  for (const [x, h, w] of [[200, 620, 520], [700, 760, 620], [1250, 700, 600], [1750, 600, 520]]) {
    poly([[x - w, 900], [x, 900 - h], [x + w, 900]], late ? '#8a7aa8' : '#9aa6c8');
    poly([[x - w * .28, 900 - h * .72], [x, 900 - h], [x + w * .28, 900 - h * .72], [x + w * .1, 900 - h * .66], [x - w * .08, 900 - h * .74]], '#fff', 5);
  }
  if (late) withA(ss(L('L18').t0 + 1, L('L18').t0 + 1.6, T), () => {
    for (let i = 0; i < 6; i++) rect(1240 + i * 70, 560 - (i % 3) * 40, 60, 100 + (i % 3) * 40, '#c9a878', 5);
    for (let i = 0; i < 5; i++) flames(1270 + i * 80, 560 - (i % 2) * 30, .55, i);
    rect(1250, 380, 420, 70, '#e2524a', 6, 35); txt('CARTHAGE · 146 BC', 1460, 416, 38, '#fff');
  });
  rect(-60, 860, W + 120, 400, '#f4f8ff', 7);
  // path + elephants
  const k = (T - L('L16').t0) * 60;
  for (let i = 0; i < 4; i++) { const x = ((i * 380 + k) % 1900) - 200; elephant(x, 900 - x * .08, .75, i); }
  dex(260, GY + 60, .85, { panic: talking('DEX', T) && T < L('L17').t0, look: .7 }); glorb(1700, GY + 60, .85, { look: -.5 });
  withA(ss(L('L17').t0 + 2.4, L('L17').t0 + 2.9, T) * (1 - ss(L('L18').t0 - .4, L('L18').t0, T)), () => { rect(660, 120, 600, 80, '#ffcf3d', 6, 40); txt('HANNIBAL · 218 BC', 960, 162, 46, INK, { stroke: 0 }); });
};
// ---------- 7. rubicon ----------
YEAR.rubicon = '49 BC';
CAM.rubicon = { L20: [960, 540, 1], L21: [1000, 520, 1.06], L22: [500, 600, 1.15], L23: [1000, 480, 1.05] };
SC.rubicon = tl => {
  sky(['#bfe6ff', '#fff1d0']); cloudPuff(1500, 180, .7); hills(720, ['#a8d47a', '#8cc46a'], 9);
  rect(-60, 780, W + 120, 400, '#8cc46a', 7);
  X.beginPath(); X.moveTo(980, 780); X.bezierCurveTo(900, 880, 1100, 960, 1000, 1100); X.lineWidth = 120; X.strokeStyle = INK; X.stroke(); X.lineWidth = 104; X.strokeStyle = '#5bb6e8'; X.stroke();
  sign(1240, 770, 'RUBICON', 300);
  withA(1 - ss(L('L22').t0, L('L22').t0 + .5, T), () => { if (T < L('L20').t0 + L('L20').dur) { for (let i = 0; i < 3; i++) { flames(300 + i * 220, 760, .4, i); } txt('CIVIL WARS', 520, 600, 56, '#e2524a'); } });
  const cross = clamp((T - L('L21').t0 - 1) / 5);
  const cx = lerp(-500, 1500, cross);
  for (let i = 0; i < 4; i++) roman(cx - 220 - i * 110, 900 - (i % 2) * 20, .62, { armor: true, helmet: '#d9a93b' });
  horse(cx, 900, .85, { walk: cross > 0 && cross < 1 });
  roman(cx + 10, 790, .62, { laurel: true, toga: '#c33b3b', hair: '#3a2416' });
  withA(ss(L('L21').t0 + 1, L('L21').t0 + 1.4, T), () => { rect(cx - 90, 560, 180, 50, '#fff', 5, 25); txt('CAESAR', cx, 586, 32, INK, { stroke: 0 }); });
  if (T > L('L22').t0 + .6 && T < L('L23').t0 + 1) at(cx + 120, 640, easeBack((T - L('L22').t0 - .6) / .4), () => { rect(-70, -90, 140, 180, '#fff7a8', 6, 8); txt('TICKET', 0, -50, 30, INK, { stroke: 0 }); for (let i = 0; i < 4; i++) line([[-46, -10 + i * 22], [46, -10 + i * 22]], INK, 4); }, .2);
  const b = easeBack((T - L('L23').t0 - 2.2) / .5); if (b > 0) at(960, 160, b, () => banner(0, 0, 760, 110, 'DICTATOR… FOR LIFE', '#c33b3b', '#ffcf3d', 58));
  dex(170, GY + 60, .85, { look: .6 }); glorb(1760, GY + 60, .85, { look: -.5 });
};
// ---------- 8. ides ----------
YEAR.ides = '44 BC';
CAM.ides = { L24: [960, 520, 1.05], L25: [400, 600, 1.15], L26: [1500, 600, 1.15] };
SC.ides = tl => {
  senateBG(true);
  const hit = T > L('L24').t0 + L('L24').dur * .62;
  at(400, 300, 1, () => { rect(-110, -130, 220, 260, '#fff', 6, 10); rect(-110, -130, 220, 70, '#e2524a', 6, 10); txt('MARCH', 0, -94, 40, '#fff'); txt('15', 0, 30, 110, INK, { stroke: 0 }); }, -.08);
  withA(ss(L('L24').t0 + 1.5, L('L24').t0 + 2, T), () => txt('THE IDES OF MARCH', 1100, 200, 72, '#ffcf3d'));
  if (!hit) { for (let i = 0; i < 5; i++) roman(700 + i * 130, 880, .8, { toga: '#f2ead8', stripe: '#7a2f8f', facing: i < 2 ? 1 : -1, frown: true, hair: i % 2 ? false : '#bbb' }); roman(960, 900, .95, { laurel: true, toga: '#c33b3b', hair: '#3a2416' }); }
  else { dust(960, 720, 300); for (let i = 0; i < 4; i++) { const a = T * 7 + i * 1.6; at(960 + Math.cos(a) * 280, 720 + Math.sin(a) * 160, 1, () => { rect(-6, -60, 12, 80, '#dfe6f0', 4); rect(-18, 18, 36, 12, '#d9a93b', 4); }, a); }
    const r = clamp((T - L('L24').t0 - L('L24').dur * .62) / 2); at(960 + r * 600, 930, 1, () => { for (let i = 0; i < 8; i++) ell(Math.cos(i * .8) * 40, Math.sin(i * .8) * 40, 14, 7, '#5fae3a', 3, i * .8); }, r * 12); }
  dex(170, GY + 60, .85, { look: .6, panic: hit && T < L('L26').t0 }); glorb(1760, GY + 60, .85, { look: -.5, smile: after('L26') ? 16 : 6 });
};
// ---------- 9. augustus ----------
YEAR.augustus = '31–27 BC';
CAM.augustus = { L27: [960, 540, 1], L28: [960, 520, 1.06], L29: [400, 600, 1.15], L30: [960, 520, 1] };
SC.augustus = tl => {
  if (T < L('L28').t0 - .1) {
    sky(['#ffcf9a', '#ff9a7a']); rect(-60, 640, W + 120, 500, '#3a8ac8', 7);
    for (let i = 0; i < 8; i++) curve(i * 260 - 40, 720 + (i % 2) * 120, i * 260 + 60, 700 + (i % 2) * 120, i * 260 + 160, 720 + (i % 2) * 120, '#fff', 5);
    const k = clamp((T - L('L27').t0) / L('L27').dur);
    ship(lerp(300, 520, k), 760, .9, '#e2524a'); ship(lerp(560, 760, k), 860, .7, '#e2524a');
    ship(lerp(1600, 1300, k), 770, .9, '#b45fd0'); ship(lerp(1380, 1180, k), 880, .7, '#b45fd0');
    txt('OCTAVIAN', 420, 470, 44, '#fff'); txt('ANTONY + CLEOPATRA', 1480, 470, 44, '#fff');
    withA(ss(L('L27').t0 + 4, L('L27').t0 + 4.5, T), () => { rect(660, 120, 600, 80, '#ffcf3d', 6, 40); txt('ACTIUM · 31 BC', 960, 162, 50, INK, { stroke: 0 }); });
    return;
  }
  sky(['#ffe7b0', '#ffd28a']); temple(960, 820, 1.25);
  rect(-60, 820, W + 120, 400, '#d9c49a', 7);
  rect(830, 560, 260, 300, '#c33b3b', 7, 20);
  roman(960, 860, 1.1, { laurel: true, toga: '#7a2f8f', stripe: '#ffcf3d', hair: '#5a3a24', arm: -.8, hold: () => { rect(10, 40, 200, 120, '#fff6e0', 5, 10); txt('STILL A', 110, 80, 30, INK, { stroke: 0 }); txt('REPUBLIC!', 110, 120, 30, INK, { stroke: 0 }); } });
  withA(ss(L('L28').t0 + 1.2, L('L28').t0 + 1.7, T), () => { rect(760, 160, 400, 80, '#ffcf3d', 6, 40); txt('AUGUSTUS · 27 BC', 960, 202, 44, INK, { stroke: 0 }); });
  withA(ss(L('L28').t0 + L('L28').dur - 1.6, L('L28').t0 + L('L28').dur - 1, T), () => { at(1250, 380, 1, () => { star5(0, 0, 90, 50, '#ff4fd8', 6, T); txt('EMPEROR #1', 0, 4, 30, '#fff'); }); });
  if (T > L('L30').t0 + .5) { for (let i = 0; i < 6; i++) dove(((T - L('L30').t0) * 200 + i * 340) % 2200 - 200, 300 + 60 * Math.sin(i * 2 + T), .9); const b = easeBack((T - L('L30').t0 - 2.8) / .5); if (b > 0) at(960, 980, b, () => banner(0, 0, 820, 110, 'PAX ROMANA · ~200 YEARS', '#3a8ac8', '#fff', 54)); }
  dex(170, GY + 60, .85, { look: .6 }); glorb(1760, GY + 60, .85, { look: -.5 });
};
// ---------- 10. empire (roads, aqueducts, Colosseum) ----------
YEAR.empire = 'AD 80';
CAM.empire = { L31: [960, 540, 1], L32: [960, 480, 1.12], L33: [960, 460, 1.1] };
function colosseum(x, y, s) { at(x, y, s, () => {
  ell(0, 0, 420, 90, '#d9b98a'); rect(-420, -260, 840, 260, '#e9cfa0', 0);
  X.beginPath(); X.moveTo(-420, 0); X.lineTo(-420, -260); X.lineTo(420, -260); X.lineTo(420, 0); X.lineWidth = 6; X.strokeStyle = INK; X.stroke();
  ell(0, -260, 420, 70, '#f2dcb0');
  for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { const ax = -380 + i * 69; rect(ax, -235 + r * 82, 40, 60, '#a8845a', 4, 18); }
  X.beginPath(); X.ellipse(0, 0, 420, 90, 0, 0, Math.PI); X.lineWidth = 6; X.stroke();
}); }
SC.empire = tl => {
  sky(['#8fd0ff', '#e6f6ff']); cloudPuff(300, 150, .7); cloudPuff(1600, 200, .6);
  rect(-60, 640, W + 120, 500, '#c8d98a', 7);
  // aqueduct
  rect(-60, 360, W + 120, 50, '#d9c49a', 6); for (let i = 0; i < 12; i++) { rect(-40 + i * 170, 410, 40, 260, '#d9c49a', 5); X.beginPath(); X.arc(65 + i * 170, 410, 65, 0, Math.PI); X.lineWidth = 6; X.strokeStyle = INK; X.stroke(); }
  X.fillStyle = '#5bb6e8'; X.fillRect(-60, 362, W + 120, 14);
  colosseum(960, 700, .8);
  withA(ss(L('L32').t0 - .2, L('L32').t0 + .4, T), () => { for (let i = 0; i < 40; i++) ell(640 + hash(i, 2) * 640, 520 + hash(i, 5) * 40, 6, 6, ['#e2524a', '#ffcf3d', '#7a2f8f', '#fff'][i % 4], 0); });
  // road in perspective
  poly([[880, 700], [1040, 700], [1500, 1100], [420, 1100]], '#9a9aa8'); for (let i = 0; i < 6; i++) { const yy = 720 + i * 70, w = lerp(80, 540, (yy - 700) / 400); line([[960 - w, yy], [960 + w, yy]], 'rgba(22,18,43,.3)', 3); }
  for (const [lab, t, x, y] of [['ROADS', .15, 300, 300], ['AQUEDUCTS', .38, 960, 300], ['CONCRETE', .7, 1620, 300]]) withA(ss(L('L31').t0 + L('L31').dur * t, L('L31').t0 + L('L31').dur * t + .4, T) * (1 - ss(L('L32').t0 - .3, L('L32').t0, T)), () => { rect(x - 170, y - 40, 340, 80, '#ffcf3d', 6, 40); txt(lab, x, y + 2, 46, INK, { stroke: 0 }); });
  withA(ss(L('L33').t0 + .2, L('L33').t0 + .6, T), () => { rect(700, 150, 520, 90, '#ff4fd8', 6, 45); txt('COLOSSEUM · AD 80', 960, 196, 50, '#fff'); });
  dex(300, GY + 60, .85, { look: .6 }); glorb(1620, GY + 60, .85, { look: -.5, shades: true });
};
// ---------- 11. map AD 117 ----------
YEAR.map117 = 'AD 117';
CAM.map117 = { L34: [960, 470, 1.04], L35: [960, 520, 1] };
SC.map117 = tl => {
  sky(['#140a2a', '#24124a']); stars(9, 80);
  const pr = holoMap({ x: 230, y: 90, w: 1460, h: 730 }, [{ k: 'peak', a: ss(L('L34').t0 + .6, L('L34').t0 + 2.4, T), fill: 'rgba(230,70,70,.72)' }], { label: 'ROMAN EMPIRE · AD 117 (APPROX.)' });
  const d = L('L34').dur;
  pin(pr, -1.5, 52.5, 'BRITAIN', '#ffcf3d', ss(L('L34').t0 + d * .55, L('L34').t0 + d * .6, T));
  pin(pr, 31, 27, 'EGYPT', '#ffcf3d', ss(L('L34').t0 + d * .67, L('L34').t0 + d * .72, T));
  pin(pr, -4, 40, 'SPAIN', '#ffcf3d', ss(L('L34').t0 + d * .8, L('L34').t0 + d * .85, T));
  pin(pr, 44, 33, 'MESOPOTAMIA', '#ffcf3d', ss(L('L34').t0 + d * .9, L('L34').t0 + d * .95, T), 28);
  pin(pr, 12.5, 41.9, 'ROME', '#fff', 1, 28, 34);
  glorb(150, GY + 40, .75, { look: .5 }); dex(1790, GY + 40, .8, { look: -.6, panic: talking('DEX', T) });
};
// ---------- 12. emperors ----------
YEAR.emperors = 'AD 37–180';
CAM.emperors = { L36: [960, 540, 1], L37: [900, 520, 1.08], L38: [400, 600, 1.15], L39: [1000, 520, 1.04], L40: [1100, 480, 1.1], L41: [960, 520, 1] };
SC.emperors = tl => {
  const nero = L('L39').t0 + L('L39').dur * .42, good = L('L41').t0 - .1;
  sky(T > nero && T < good ? ['#5a1a2a', '#ff7a3a'] : ['#3b2466', '#5a3a8a']);
  rect(-60, 760, W + 120, 400, '#2c1d4e', 7);
  if (T < L('L37').t0) {   // gallery of question-mark portraits
    for (let i = 0; i < 5; i++) { const x = 300 + i * 330, y = 420; rect(x - 120, y - 160, 240, 300, '#ffcf3d', 7, 10); rect(x - 96, y - 136, 192, 252, i % 2 ? '#7a2f8f' : '#3a8ac8', 5); txt(i === 2 ? '!?' : '?', x, y, 110, '#fff'); }
    txt('HALL OF EMPERORS', 960, 120, 70, '#ffcf3d');
  } else if (T < nero) {   // Caligula's horse
    temple(1000, 760, .9); horse(980, 820, 1.2, { toga: true, sash: true });
    at(1260, 400, 1, () => { rect(-140, -60, 280, 110, '#fff6e0', 6, 14); txt('CONSUL?', 0, -4, 56, INK, { stroke: 0 }); });
    withA(ss(L('L37').t0 + .1, L('L37').t0 + .5, T), () => { rect(560, 140, 460, 80, '#ffcf3d', 6, 40); txt('CALIGULA', 790, 182, 50, INK, { stroke: 0 }); });
    withA(ss(L('L39').t0 + .3, L('L39').t0 + .6, T), () => { at(560, 360, 1, () => { rect(-200, -50, 400, 100, '#e2524a', 6, 50); txt('NEVER HAPPENED', 0, 4, 46, '#fff'); }, -.1); });
  } else if (T < good) {   // Nero + fire + violin X
    for (let i = 0; i < 8; i++) rect(80 + i * 230, 560 - (i % 3) * 60, 180, 220 + (i % 3) * 60, '#5a3a2a', 5);
    for (let i = 0; i < 9; i++) flames(100 + i * 220, 560 - (i % 2) * 50, .9, i);
    rect(-60, 760, W + 120, 400, '#3a1d2e', 7);
    roman(960, 960, 1.05, { laurel: true, toga: '#7a2f8f', stripe: '#ffcf3d', hair: '#c86a2a', beard: '#c86a2a' });
    txt('NERO · AD 64', 960, 140, 64, '#ffcf3d');
    if (T > L('L40').t0 + .3) at(1420, 520, easeBack((T - L('L40').t0 - .3) / .4), () => {
      blob([[-50, -150], [50, -150], [70, -60], [40, 0], [70, 60], [50, 150], [-50, 150], [-70, 60], [-40, 0], [-70, -60]], '#c86a2a'); rect(-10, -300, 20, 160, '#5a3a24', 5);
      line([[-130, -130], [130, 130]], '#e2524a', 28); line([[130, -130], [-130, 130]], '#e2524a', 28);
      rect(-210, 190, 420, 70, '#fff', 5, 35); txt('NOT INVENTED YET', 0, 226, 38, INK, { stroke: 0 });
    }, .15);
  } else {   // five good emperors
    for (let i = 0; i < 5; i++) { const x = 300 + i * 330; rect(x - 80, 560, 160, 220, '#cbbd9e', 6); roman(x, 560, .7, { toga: '#efe8d8', skin: '#efe8d8', hair: '#d8d0c0', beard: i > 1 ? '#d8d0c0' : null, still: true, laurel: i === 4 }); }
    txt('THE "FIVE GOOD EMPERORS" · AD 96–180', 960, 130, 56, '#ffcf3d');
    withA(ss(L('L41').t0 + L('L41').dur * .6, L('L41').t0 + L('L41').dur * .7, T), () => { rect(1100, 860, 420, 70, '#ff4fd8', 6, 35); txt('MARCUS AURELIUS', 1310, 896, 38, '#fff'); });
  }
  glorb(150, GY + 60, .75, { look: .5 }); dex(1790, GY + 60, .78, { look: -.6 });
};
// ---------- 13. crisis ----------
YEAR.crisis = 'AD 235–284';
CAM.crisis = { L42: [960, 520, 1.04], L43: [500, 600, 1.12], L44: [960, 520, 1.02], L45: [960, 540, 1], L46: [500, 600, 1.12] };
SC.crisis = tl => {
  sky(['#2a0a1a', '#6a1a2a', '#a8402a']);
  for (let i = 0; i < 5; i++) cloudPuff(((i * 470 + T * 40) % 2400) - 200, 120 + (i % 2) * 80, .9, '#4a1a2a');
  if (Math.sin(T * 2.3) > .97) { X.fillStyle = 'rgba(255,255,255,.25)'; X.fillRect(0, 0, W, H); }
  rect(-60, 800, W + 120, 400, '#3a1d2e', 7);
  const spin = (T - L('L42').t0) * (T > L('L43').t0 ? 6 : 1.5), sx = Math.cos(spin);
  at(960, 800, 1, () => { X.scale(sx, 1); rect(-150, -420, 300, 420, '#ffcf3d', 7, 30); rect(-190, -140, 380, 60, '#d9a93b', 6); });
  const idx = Math.floor((T - L('L43').t0) * 3);
  if (T > L('L43').t0 && Math.abs(sx) > .3) at(960, 660, Math.abs(sx), () => roman(0, 0, .8, { crown: true, armor: true, helmet: null, beard: ['#3a2416', '#888', '#c86a2a', null][idx & 3], skin: ['#e8b48a', '#c98b5e', '#f0c8a0'][idx % 3], still: true }));
  const n = clamp(Math.floor((T - L('L44').t0 - .5) * 4.5), 0, 21);
  if (T > L('L44').t0) { rect(1340, 140, 460, 110, '#0d2a40', 6, 20); txt('EMPERORS: ' + (n >= 21 ? '20+' : Math.max(1, n)), 1570, 196, 56, '#7dff6a'); }
  withA(ss(L('L42').t0 + .5, L('L42').t0 + 1, T), () => txt('CRISIS OF THE THIRD CENTURY', 800, 120, 60, '#ffcf3d'));
  if (T > L('L45').t0) {
    const d = L('L45').dur;
    withA(ss(L('L45').t0 + .2, L('L45').t0 + .6, T), () => { blob([[520, 420], [560, 330], [680, 310], [760, 380], [730, 460], [600, 480]], 'rgba(130,220,90,.8)', 5); txt('PLAGUE', 640, 400, 40, '#fff'); });
    withA(ss(L('L45').t0 + d * .3, L('L45').t0 + d * .4, T), () => { for (let i = 0; i < 5; i++) { const x = 1500 + i * 60 - ((T * 120) % 200); line([[x, 520 + i * 30], [x - 120, 520 + i * 30]], INK, 8); poly([[x - 140, 520 + i * 30], [x - 112, 506 + i * 30], [x - 112, 534 + i * 30]], '#dfe6f0', 4); } txt('INVASIONS', 1560, 470, 40, '#fff'); });
    withA(ss(L('L45').t0 + d * .55, L('L45').t0 + d * .65, T), () => { const sv = 1 - clamp((T - L('L45').t0 - d * .6) / 2.5); for (let i = 0; i < 3; i++) coin(1380 + i * 130, 760, 50 - i * 6 * (1 - sv), sv, T * 3 + i); txt('SILVER ↓', 1510, 680, 40, '#fff'); });
  }
  if (T > L('L46').t0) at(960, 980, 1, () => { rect(-300, -50, 600, 100, '#7dff6a', 6, 50); txt('SPEEDRUN: COLLAPSE%', 0, 4, 48, INK, { stroke: 0 }); });
  dex(200, GY + 60, .85, { look: .6, panic: talking('DEX', T) }); glorb(1760, GY + 60, .85, { look: -.5 });
};
// ---------- 14. diocletian + constantine ----------
YEAR.constantine = 'AD 284–330';
CAM.constantine = { L47: [960, 520, 1.03], L48: [960, 500, 1.04], L49: [400, 600, 1.15], L50: [1500, 600, 1.15] };
SC.constantine = tl => {
  const con = L('L48').t0 - .1;
  if (T < con) {
    sky(['#d8c8ff', '#ffe7d0']); rect(-60, 800, W + 120, 400, '#b8a8d8', 7);
    const shown = clamp(Math.floor((T - L('L47').t0 - L('L47').dur * .55) * 3) + 1, 1, 4);
    for (let i = 0; i < 4; i++) withA(i < shown ? 1 : 0, () => roman(560 + i * 270, 900, .95, { toga: '#7a2f8f', stripe: '#ffcf3d', crown: true, beard: '#5a3a24', still: true, facing: i < 2 ? 1 : -1 }));
    txt('DIOCLETIAN · AD 284', 960, 140, 60, '#7a2f8f', { strokeColor: '#fff' });
    if (shown >= 4) at(960, 290, easeBack((T - L('L47').t0 - L('L47').dur * .55 - 1) / .4), () => { rect(-260, -45, 520, 90, '#ffcf3d', 6, 45); txt('4 RULERS', 0, 3, 50, INK, { stroke: 0 }); });
  } else {
    sky(['#8fd0ff', '#ffe7b0']); rect(-60, 700, W + 120, 500, '#3a8ac8', 7);
    // new city skyline across the water
    for (let i = 0; i < 10; i++) rect(900 + i * 95, 500 - (i % 3) * 50, 80, 210 + (i % 3) * 50, '#efe8d8', 5);
    rect(880, 640, 1000, 70, '#c9a878', 6); for (let i = 0; i < 9; i++) rect(890 + i * 110, 600, 60, 46, '#c9a878', 5);
    roman(520, 940, 1.1, { laurel: true, armor: true, hair: '#5a3a24', arm: -.6, hold: () => { rect(30, -120, 12, 240, '#8a5a34', 4); rect(42, -120, 120, 140, '#7a2f8f', 5, 6); txt('☧', 102, -50, 80, '#ffcf3d'); } });
    withA(ss(L('L48').t0 + L('L48').dur * .65, L('L48').t0 + L('L48').dur * .75, T), () => { rect(960, 220, 760, 90, '#ffcf3d', 6, 45); txt('CONSTANTINOPLE · AD 330', 1340, 266, 48, INK, { stroke: 0 }); });
    txt('CONSTANTINE', 520, 330, 52, '#fff');
  }
  dex(170, GY + 60, .82, { look: .6 }); glorb(1760, GY + 60, .82, { look: -.5, arm: talking('GLORB', T) && T > L('L50').t0 ? -1 : undefined });
};
// ---------- 15. split 395 ----------
YEAR.split = 'AD 395';
CAM.split = { L51: [960, 470, 1.04], L52: [960, 520, 1] };
SC.split = tl => {
  sky(['#140a2a', '#24124a']); stars(11, 80);
  const k = ss(L('L51').t0 + L('L51').dur * .5, L('L51').t0 + L('L51').dur * .5 + 1.2, T), off = k * 40;
  X.save(); X.translate(-off, 0); const pr = holoMap({ x: 230, y: 90, w: 1460, h: 730 }, [{ k: 'west', a: 1, fill: 'rgba(230,70,70,.75)' }], { label: 'AD 395' }); X.restore();
  X.save(); X.translate(off, 0); X.beginPath(); const [cx] = pr(19.3, 40); X.rect(cx, 0, W, H); X.clip(); holoMap({ x: 230, y: 90, w: 1460, h: 730 }, [{ k: 'east', a: 1, fill: `rgba(${lerp(230, 170, k)},${lerp(70, 90, k)},${lerp(70, 255, k)},.75)` }]); X.restore();
  if (k > 0) { const [x0, y0] = pr(19.3, 56), [x1, y1] = pr(19.3, 24); line([[x0, y0], [x0 - 20, y0 + 120], [x0 + 15, y0 + 240], [x0 - 10, y0 + 380], [x0 + 20, y0 + 500], [x1, y1]], '#fff', 6 * k);
    txt('WEST', pr(4, 46)[0] - off, pr(4, 46)[1], 70, '#ff8a8a'); txt('EAST', pr(34, 38)[0] + off, pr(34, 38)[1], 70, '#c9a8ff'); }
  if (T > L('L52').t0 + 2.4) at(1500, 880, easeBack((T - L('L52').t0 - 2.4) / .4), () => { rect(-200, -70, 400, 140, '#fff', 6, 30); txt('ROME FAMILY 👑👑', 0, -30, 30, INK, { stroke: 0, font: "'Fredoka'", weight: 700 }); rect(-180, 0, 300, 44, '#7dff6a', 0, 20); txt('who is emperor rn??', -30, 22, 26, INK, { stroke: 0, font: "'Fredoka'", weight: 600 }); });
  glorb(150, GY + 40, .75, { look: .5 }); dex(1790, GY + 40, .8, { look: -.6 });
};
// ---------- 16. sack 410 ----------
YEAR.sack = 'AD 410';
CAM.sack = { L53: [960, 520, 1.02], L54: [500, 620, 1.18], L55: [1450, 620, 1.18] };
SC.sack = tl => {
  sky(['#ffb07a', '#ff8a5a']); cityWall(760);
  rect(820, 480, 280, 280, '#5a3a24', 7, 0); X.beginPath(); X.arc(960, 480, 140, Math.PI, 0); X.fillStyle = '#5a3a24'; X.fill(); X.lineWidth = 7; X.strokeStyle = INK; X.stroke();
  for (let i = 0; i < 5; i++) line([[850 + i * 55, 470], [850 + i * 55, 750]], '#3a2416', 6);
  rect(-60, 760, W + 120, 400, '#a88a5a', 7);
  const ram = Math.max(0, Math.sin(T * 4)) * 50;
  if (T > L('L53').t0 + .6) { at(1360 - ram, 760, 1, () => { rect(-260, -120, 420, 50, '#6a4a2a', 6, 20); for (let i = 0; i < 5; i++) roman(-200 + i * 90, 40, .55, { toga: '#7a6a5a', helmet: '#8a8f9c', beard: '#5a3a24', still: false }); }); if (ram > 46) { burst(1120, 640, 70); txt('BOOM', 1120, 642, 40, '#e2524a'); } }
  withA(ss(L('L53').t0 + .5, L('L53').t0 + 1, T), () => { rect(700, 120, 520, 90, '#e2524a', 6, 45); txt('VISIGOTHS · AD 410', 960, 166, 50, '#fff'); });
  column(300, 980, 380, .9);
  dex(240, GY + 70, .85, { look: .7, panic: T > L('L54').t0 - .2 }); glorb(1700, GY + 70, .85, { look: -.5, smile: 12 });
};
// ---------- 17. fall 476 ----------
YEAR.fall = 'AD 476';
CAM.fall = { L56: [960, 520, 1.02], L57: [500, 600, 1.12], L58: [960, 520, 1] };
SC.fall = tl => {
  if (T < L('L57').t0 + .2) {
    sky(['#4a2a5a', '#6a3a6a']); rect(-60, 780, W + 120, 400, '#3a2a4a', 7);
    rect(760, 320, 400, 520, '#ffcf3d', 7, 40); rect(700, 720, 520, 90, '#d9a93b');
    const take = clamp((T - L('L56').t0 - L('L56').dur * .5) / 1.6);
    roman(960, 780, .6, { toga: '#7a2f8f', stripe: '#ffcf3d', hair: '#c8a060', crown: take < .35, wide: take > .3, still: true });
    const gx = lerp(1700, 1250, ss(0, .4, take));
    roman(gx, 960, 1.25, { armor: true, helmet: '#8a8f9c', beard: '#a86a2a', facing: -1, arm: -1.2 * ss(.3, .6, take) });
    if (take > .35) at(lerp(960, gx - 40, ss(.35, .7, take)), lerp(560, 520, ss(.35, .7, take)), 1, () => poly([[-34, 0], [-34, -40], [-18, -24], [0, -46], [18, -24], [34, -40], [34, 0]], '#ffcf3d', 5));
    withA(ss(L('L56').t0 + 1.5, L('L56').t0 + 2, T), () => { rect(560, 120, 800, 90, '#ffcf3d', 6, 45); txt('ODOACER · AD 476', 960, 166, 50, INK, { stroke: 0 }); });
    withA(ss(L('L56').t0 + L('L56').dur * .75, L('L56').t0 + L('L56').dur * .8, T), () => { rect(560, 230, 800, 70, '#ff4fd8', 6, 35); txt('ROMULUS AUGUSTULUS', 960, 266, 44, '#fff'); });
  } else {
    sky(['#2a1a4a', '#3b2466']); stars(13, 60);
    const p = easeBack((T - L('L57').t0 - .2) / .5);
    at(560, 480, p, () => { rect(-300, -220, 600, 440, '#fff6e0', 7, 30); roman(0, 150, .8, { toga: '#d8c8b0', still: true }); wolf(-170, 160, .4); txt('ROMULUS', 0, -170, 56, INK, { stroke: 0 }); txt('753 BC (legend)', 0, 190, 34, '#7a2f8f', { stroke: 0 }); });
    at(1360, 480, p, () => { rect(-300, -220, 600, 440, '#fff6e0', 7, 30); roman(0, 150, .6, { toga: '#7a2f8f', stripe: '#ffcf3d', hair: '#c8a060', still: true }); txt('ROMULUS AUGUSTULUS', 0, -170, 44, INK, { stroke: 0 }); txt('AD 476', 0, 190, 34, '#7a2f8f', { stroke: 0 }); });
    if (T > L('L58').t0 + 1.6) { X.save(); X.lineWidth = 16; X.strokeStyle = '#7dff6a'; X.beginPath(); X.arc(960, 760, 330, Math.PI * .15, Math.PI * .85); X.stroke(); X.restore(); at(960, 960, easeBack((T - L('L58').t0 - 1.6) / .4), () => { rect(-200, -50, 400, 100, '#7dff6a', 6, 50); txt('CALLBACK!', 0, 4, 56, INK, { stroke: 0 }); }); }
  }
  dex(170, GY + 60, .82, { look: .6 }); glorb(1760, GY + 60, .82, { look: -.5 });
};
// ---------- 18. byzantium ----------
YEAR.byzantium = 'AD 395–1453';
CAM.byzantium = { L59: [960, 540, 1], L60: [960, 520, 1.03], L61: [400, 600, 1.15], L62: [960, 520, 1] };
SC.byzantium = tl => {
  const fallT = L('L60').t0 + L('L60').dur * .55;
  sky(T > fallT ? ['#ff9a6a', '#ffcf9a'] : ['#7ab8ff', '#ffe7b0']);
  rect(-60, 760, W + 120, 400, '#3a8ac8', 7);
  // domes skyline
  for (const [x, r] of [[700, 120], [960, 170], [1240, 110]]) { rect(x - r, 560, r * 2, 200, '#efe8d8', 6); X.beginPath(); X.arc(x, 560, r, Math.PI, 0); X.fillStyle = '#ffcf3d'; X.fill(); X.lineWidth = 6; X.strokeStyle = INK; X.stroke(); line([[x, 560 - r], [x, 520 - r]], INK, 6); }
  for (const x of [520, 1420]) { rect(x - 20, 380, 40, 380, '#efe8d8', 5); poly([[x - 26, 380], [x, 320], [x + 26, 380]], '#ffcf3d', 5); }
  rect(-60, 700, W + 120, 70, '#c9a878', 6); for (let i = 0; i < 18; i++) rect(-40 + i * 110, 664, 60, 40, '#c9a878', 5);
  // timeline bar
  const tk = ss(L('L59').t0 + 1, L('L60').t0 + L('L60').dur * .5, T);
  rect(360, 150, 1200, 40, '#0d2a40', 5, 20); rect(364, 154, 1192 * tk, 32, '#c48aff', 0, 16);
  txt('AD 395', 360, 120, 34, '#fff', { align: 'left' }); txt('1453', 1560, 120, 34, '#fff', { align: 'right' });
  withA(ss(L('L59').t0 + L('L59').dur * .4, L('L59').t0 + L('L59').dur * .5, T) * (1 - ss(fallT - .3, fallT, T)), () => { rect(560, 230, 800, 80, '#c48aff', 6, 40); txt('THE BYZANTINE EMPIRE', 960, 272, 46, '#fff'); });
  if (T > fallT) { for (let i = 0; i < 3; i++) { const x = 1500 + i * 130; rect(x, 860, 12, 140, '#5a3a24', 4); rect(x + 12, 860, 110, 70, '#e2524a', 5); X.beginPath(); X.arc(x + 56, 895, 22, Math.PI * .3, Math.PI * 1.7); X.lineWidth = 7; X.strokeStyle = '#fff'; X.stroke(); } withA(ss(fallT, fallT + .4, T), () => { rect(560, 230, 800, 80, '#e2524a', 6, 40); txt('OTTOMAN CONQUEST · 1453', 960, 272, 46, '#fff'); }); }
  if (T > L('L62').t0 + .2) { X.fillStyle = 'rgba(10,6,32,.7)'; X.fillRect(0, 0, W, H); const k = ss(L('L62').t0 + .3, L('L62').t0 + 2.2, T);
    rect(260, 560, 1400, 50, '#0d2a40', 6, 25); rect(266, 566, 1388 * k, 38, '#ffcf3d', 0, 19); txt('753 BC', 260, 660, 40, '#fff', { align: 'left' }); txt('AD 1453', 1660, 660, 40, '#fff', { align: 'right' });
    at(960, 400, easeBack((T - L('L62').t0 - .3) / .5), () => txt('~' + Math.round(2200 * k).toLocaleString('en-US') + ' YEARS', 0, 0, 150, '#ffcf3d', { stroke: 16 })); }
  dex(170, GY + 60, .82, { look: .6 }); glorb(1760, GY + 60, .82, { look: -.5 });
};
// ---------- 19. tag (back in the lab) ----------
YEAR.tag = 'PRESENT DAY';
CAM.tag = { L63: [960, 520, 1.02], L64: [1100, 560, 1.1], L65: [700, 580, 1.12], L66: [1000, 560, 1.1], L67: [1300, 500, 1.04] };
SC.tag = tl => {
  labBG(); saucer(1600, 520, .8, { beam: T > L('L67').t0 ? ss(L('L67').t0, L('L67').t0 + 1, T) : 0 }); chrona(1300, 360, .9);
  const d = L('L63').dur, t0 = L('L63').t0;
  const chips = [['LATIN', '#ffcf3d', 960, 140, .02], ['ITALIAN', '#7dff6a', 520, 250, .1], ['SPANISH', '#ff8a5a', 820, 260, .16], ['FRENCH', '#5ec8ff', 1120, 250, .22], ['PORTUGUESE', '#ff4fd8', 1430, 260, .27],
    ['JULY', '#fff', 700, 380, .45], ['AUGUST', '#fff', 1000, 380, .55], ['SENATE', '#ffcf3d', 1300, 380, .85]];
  if (T < L('L66').t0) for (const [s, c, x, y, f] of chips) { const p = easeBack((T - t0 - d * f) / .4); if (p > 0) at(x, y + Math.sin(T * 2 + x) * 6, p, () => { X.font = "400 46px 'Lilita One'"; const w = X.measureText(s).width + 60; rect(-w / 2, -40, w, 80, c, 6, 40); txt(s, 0, 3, 46, INK, { stroke: 0 }); }); }
  if (T > t0 + d * .1 && T < L('L66').t0) { line([[960, 180], [520, 210]], '#ffcf3d', 4); line([[960, 180], [1430, 220]], '#ffcf3d', 4); }
  dex(620, GY, 1, { look: .6, panic: T > L('L65').t0 + 2 && T < L('L66').t0 }); glorb(1000, GY, 1.05, { look: -.3, smile: 14 });
  // end card
  if (T > L('L67').t0 + 1.2) { const p = easeOut((T - L('L67').t0 - 1.2) / .6); X.fillStyle = `rgba(10,6,32,${.85 * p})`; X.fillRect(0, 0, W, H);
    at(W / 2, 430, easeBack((T - L('L67').t0 - 1.4) / .5), () => { txt('NEXT EPISODE:', 0, -70, 90, '#7dff6a', { stroke: 12 }); txt('YOU DECIDE ↓', 0, 70, 130, '#ffcf3d', { stroke: 16 }); });
    withA(ss(L('L67').t0 + 2.4, L('L67').t0 + 3, T), () => { rect(W / 2 - 380, 700, 760, 110, '#e2524a', 7, 55); txt('COMMENT A TOPIC + SUBSCRIBE', W / 2, 756, 48, '#fff'); }); }
};
// ---------- thumbnail (?thumb=1) ----------
function thumbnail() {
  sky(['#1a0f3a', '#3b2466']); stars(5, 140);
  portal(1380, 470, 520);
  colosseum(1380, 760, .75);
  roman(1130, 990, 1.15, { laurel: true, toga: '#c33b3b', hair: '#3a2416', wide: true });
  saucer(1640, 230, .7);
  glorb(470, 1040, 1.25, { m: .9, arm: -1.5, look: .8 });
  dex(820, 1060, 1.05, { panic: true, look: .9 });
  at(560, 250, 1, () => { txt('ALL OF ROME', 0, 0, 150, '#ffcf3d', { stroke: 18 }); }, -.04);
  at(560, 420, 1, () => { rect(-380, -70, 760, 140, '#ff4fd8', 8, 70); txt('2,200 YEARS', 0, 6, 96, '#fff', { stroke: 12 }); }, -.04);
}
