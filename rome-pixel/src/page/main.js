// main.js — page contract (READY, DUR, render(t))
let F = null;
(async () => {
  F = await (await fetch(location.pathname.includes('thumb') ? '../page/film.json' : 'film.json')).json(); window.DUR = F.dur; await loadMaps();
  for (const f of ["400 16px 'Pixelify Sans'", "700 16px 'Pixelify Sans'", "8px 'Press Start 2P'", "8px 'Silkscreen'"]) await document.fonts.load(f);
  await document.fonts.ready; window.READY = true;
})();
function itemAt(t) { let s = F.seq[0]; for (const x of F.seq) if (t >= x.t0 - (x.kind === 'chap' ? .3 : .35)) s = x; return s; }
window.render = t => {
  T = t; CX = 0; CY = 0; FGK = null; TG = { w: W, h: H, d: FB }; FB.fill(P.k);
  const it = itemAt(t), i = F.seq.indexOf(it);
  if (it.kind === 'chap') chapterCard(it.ch, it.title, it.years, clamp((t - it.t0) / it.dur));
  else {
    const start = i === 0 ? 0 : it.t0 - .35, end = it.t1 - .35, lt = t - it.t0; LT = Math.max(0, lt); const p = clamp((t - start) / (end - start));
    (SHOT[it.shot] || ((p) => { text('MISSING ' + it.shot, W / 2, H / 2, 16, P.r4); }))(p, lt, it.dur);
    foreground(); CX = 0; CY = 0;
    const into = t - start, left = end - t;   // dithered fades at shot edges
    fade(Math.max(i === 0 ? 1 - ss(0, 1.2, into) : 1 - ss(0, .35, into), F.seq[i + 1] && F.seq[i + 1].kind === 'chap' ? 1 - ss(0, .35, left) : 0, i === F.seq.length - 1 ? ss(1.2, 0, left) : 0));
  }
  present();
};
