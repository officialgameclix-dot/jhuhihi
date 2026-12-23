// Steps the auto tour headlessly: checks timing, looping, wall clearance and camera smoothness; saves a filmstrip.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out = 'shots', size = '960x540', shots = '0.5,2.0,3.3,4.4,5.4,7.0,8.2,9.6,10.8,12.2,13.3,14.4'] = process.argv.slice(2), [width, height] = size.split('x').map(Number);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width, height } }); let bad = 0;
p.on('pageerror', (e) => { console.log(e.message); bad = 1; });
await p.goto(`${process.env.URL || 'http://localhost:4173'}/?manual&dpr=1&capture&still&ui=0`); await p.waitForFunction(() => document.body.dataset.ready, null, { timeout: 90000 }); await p.addStyleTag({ content: '#loader{display:none!important}' });
const log = await p.evaluate(() => {
  const { dir, camera } = window.__app, seq = [], dt = 1 / 60; let at = 0, t = 0, maxTurn = 0, maxAcc = 0, hits = [], last = null, pv = null; dir.jump('exterior'); dir.startTour(15); const q0 = camera.quaternion.clone();
  const D = [[3, -1.45, -0.25], [3, 4.6, 6.2]];
  for (let i = 0; i < 60 * 30; i++) {
    const a = camera.position.clone(); q0.copy(camera.quaternion); dir.step(dt); t += dt; const c = camera.position; if (dir.view !== last) { seq.push([+t.toFixed(2), dir.view]); last = dir.view; }
    const turn = (q0.angleTo(camera.quaternion) * 180) / Math.PI / dt; if (turn > maxTurn) { maxTurn = turn; at = +t.toFixed(2); }
    if (c.y < 3 && c.y > 0 && (a.x - 3) * (c.x - 3) < 0 && !D.some(([, z0, z1]) => c.z > z0 && c.z < z1)) hits.push(['x=3', t, c.z]); if (c.y < 3 && c.y > 0 && a.x > 3 && (a.z - 0.3) * (c.z - 0.3) < 0 && !(c.x > 7.15 && c.x < 8.35)) hits.push(['z=.3', t, c.x]);
    if (![c.x, c.y, c.z].every(Number.isFinite)) hits.push('NaN');
  } return { seq, maxTurn: +maxTurn.toFixed(1), at, hits };
}); console.log(JSON.stringify(log)); if (log.hits.length || log.maxTurn > 200) bad = 1;
let t = 0; await p.evaluate(() => { const { dir } = window.__app; dir.stopTour(true); dir.jump('exterior'); dir.startTour(15); });
for (const s of shots.split(',').map(Number)) { await p.evaluate(([n]) => { const a = window.__app; for (let i = 0; i < n; i++) a.dir.step(1 / 60); a.frame(0.0001); a.frame(0.0001); }, [Math.round((s - t) * 60)]); t = s; await p.screenshot({ path: `${out}/tour_${s.toFixed(1).padStart(4, '0')}.png` }); }
await b.close(); process.exit(bad);
