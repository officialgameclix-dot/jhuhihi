// main.js — page contract: window.READY, window.DUR, window.render(t)
(async () => {
  F = await (await fetch('film.json')).json(); GEO = await (await fetch('geo.json')).json();
  F.lines.forEach(l => { LINES[l.id] = l; (BYSC[l.sc] = BYSC[l.sc] || []).push(l); });
  window.DUR = F.dur;
  await document.fonts.load("400 40px 'Lilita One'"); await document.fonts.load("700 40px 'Fredoka'"); await document.fonts.ready;
  window.READY = true;
})();
function sceneAt(t) { let s = F.scenes[0]; for (const x of F.scenes) if (t >= x.t0) s = x; return s; }
function camFor(sc, t) {
  const map = CAM[sc.sc] || {}, ls = (BYSC[sc.sc] || []).filter(l => map[l.id]);
  let cur = [960, 540, 1], prev = cur, t0 = sc.t0;
  for (const l of ls) if (t >= l.t0 - .25) { prev = cur; cur = map[l.id]; t0 = l.t0 - .25; }
  const k = ss(0, .9, t - t0), c = [0, 1, 2].map(i => lerp(prev[i], cur[i], k));
  return [c[0] + Math.sin(t * .31) * 8, c[1] + Math.sin(t * .23) * 5, c[2] * (1 + .01 * Math.sin(t * .2))];
}
function drawScene(sc, t) {
  X.save(); const [cx, cy, z] = camFor(sc, t);
  X.translate(W / 2, H / 2); X.scale(z, z); X.translate(-cx, -cy);
  SC[sc.sc](t - sc.t0); X.restore();
}
function hud(sc, t) {
  const y = YEAR[sc.sc]; if (!y || sc.sc === 'title') return;
  const fl = t - sc.t0 < .5 ? (Math.floor(t * 20) % 2 ? .3 : 1) : 1;
  withA(fl, () => {
    X.font = "400 40px 'Lilita One'"; const w = X.measureText(y).width + 120;
    rect(W - w - 40, 34, w, 72, 'rgba(13,42,64,.88)', 5, 36);
    ell(W - w - 2, 70, 16, 16, '#7dff6a', 4); X.save(); X.strokeStyle = INK; X.lineWidth = 4; X.beginPath(); X.moveTo(W - w - 2, 70); X.lineTo(W - w - 2, 60); X.moveTo(W - w - 2, 70); X.lineTo(W - w + 6, 74); X.stroke(); X.restore();
    txt(y, W - 40 - (w - 40) / 2, 72, 40, '#7dff6a', { strokeColor: '#0d2a40' });
  });
}
window.render = t => {
  T = t; BOIL = Math.floor(t * 12);
  if (location.search.includes('thumb')) { X.setTransform(1, 0, 0, 1, 0, 0); thumbnail(); return; }
  X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#000'; X.fillRect(0, 0, W, H);
  const sc = sceneAt(t); drawScene(sc, t);
  // portal transition around each scene boundary
  const i = F.scenes.indexOf(sc), nx = F.scenes[i + 1];
  let dt = null; if (i > 0 && t - sc.t0 < .6) dt = t - sc.t0; if (nx && nx.t0 - t < .6) dt = t - nx.t0;
  if (dt !== null) portal(W / 2, H / 2, Math.pow(1 - Math.abs(dt) / .6, 1.4) * 1250);
  hud(sc, t);
  // vignette
  const g = X.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * 1.05); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,0,30,.35)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
};
