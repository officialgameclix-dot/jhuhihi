// Records the demo frame by frame, so it is smooth on any machine:
//   node scripts/reel.mjs <framesDir> [firstFrame] [lastFrame]
// Then join the frames with ffmpeg (see README). Run several ranges side by side to go faster.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out = 'reel', from = '0', to = '99999'] = process.argv.slice(2), A = Number(from), Z = Number(to), FPS = 30, SPEED = 1.2, scale = 1.2;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 900, height: 840 }, deviceScaleFactor: scale });
await p.goto(`${process.env.URL || 'http://localhost:4173'}/?manual&dpr=${scale}&capture`); await p.waitForFunction(() => document.body.dataset.ready, null, { timeout: 90000 }); await p.addStyleTag({ content: '#loader,#demo{display:none!important}' });
await p.evaluate(() => {
  const a = window.__app; for (let i = 0; i < 3; i++) a.frame(0.6); a.ui.demo();
  const shadow = a.sun.shadow.bind(a.sun); let stale = false;
  // advance page, camera and CSS transitions by one step; draw only the frames that are kept
  window.__step = (dt, draw) => { a.sun.shadow = draw ? shadow : () => { stale = true; }; if (draw && stale) { shadow(); stale = false; } a.frame(dt, !draw); for (const an of document.getAnimations()) { an.pause(); const end = an.effect.getComputedTiming().endTime, t = (an.currentTime || 0) + dt * 1000; if (t >= end) an.finish(); else an.currentTime = t; } return a.ui.playing; };
});
let n = 0; const t0 = Date.now(); for (; n <= Z; n++) { const draw = n >= A, live = await p.evaluate(([dt, d]) => window.__step(dt, d), [SPEED / FPS, draw]); if (!live) break; if (draw) await p.screenshot({ path: `${out}/${String(n).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 95, animations: 'allow' }); }
console.log(`frames ${A}-${n - 1} in ${((Date.now() - t0) / 1000).toFixed(0)}s`); await b.close();
