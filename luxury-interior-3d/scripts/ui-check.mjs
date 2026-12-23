// Clicks through the real page (live animation loop) and checks state, orbit, keyboard and resize.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 800, height: 600 } }), errs = [];
p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await p.goto(`${process.env.URL || 'http://localhost:4173'}/?low&dpr=0.15`); await p.waitForFunction(() => document.body.dataset.ready, null, { timeout: 60000 });
const st = () => p.evaluate(() => { const a = window.__app, c = a.camera.position; return { view: a.dir.view, flying: !!a.dir.flight, tour: !!a.dir.tour, pos: [c.x, c.y, c.z].map((v) => +v.toFixed(2)), hash: location.hash }; });
const land = () => p.waitForFunction(() => !window.__app.dir.flight, null, { timeout: 30000 });
const ok = (n, c, x = '') => { console.log(c ? 'ok  ' : 'FAIL', n, c ? '' : JSON.stringify(x)); if (!c) errs.push(n); };
const click = (sel) => p.locator(sel).first().dispatchEvent('click');
await click('#hero .cta'); await land(); let s = await st(); ok('CTA opens the floor plan', s.view === 'overview' && s.hash === '#overview', s);
ok('panel visible', await p.locator('#panel').evaluate((e) => getComputedStyle(e).visibility === 'visible'));
await click('#rooms [data-go=kitchen]'); await land(); s = await st(); ok('room list flies to the kitchen', s.view === 'kitchen' && s.pos[1] < 2, s);
for (const [k, l] of [['living', 'Living'], ['bedroom', 'Bedroom'], ['bathroom', 'Bath'], ['overview', 'Overview'], ['exterior', 'Exterior'], ['living', 'Living from exterior']]) { await click(`#views [data-go=${k}]`); await land(); s = await st(); ok(`HUD: ${l}`, s.view === k, s); }
const a = await st(); await p.mouse.move(400, 250); await p.mouse.down(); await p.mouse.move(200, 270, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(500); s = await st(); ok('drag orbits', a.pos.join() !== s.pos.join(), s);
await p.mouse.wheel(0, 3000); await p.waitForTimeout(600); s = await st(); ok('stays inside the room', s.pos[0] >= -12.61 && s.pos[0] <= 2.71 && s.pos[2] >= -6.61 && s.pos[2] <= 1.71 && s.pos[1] <= 2.61, s);
await click('#tour'); s = await st(); ok('tour starts', s.tour); await p.waitForTimeout(1500); await p.keyboard.press('t'); s = await st(); ok('T stops the tour', !s.tour);
await p.keyboard.press('h'); ok('H hides the interface', await p.evaluate(() => document.body.classList.contains('bare'))); await p.keyboard.press('Escape');
await p.setViewportSize({ width: 390, height: 700 }); await p.waitForTimeout(300); ok('no horizontal overflow on phones', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
ok('no console errors', !errs.length, errs); await b.close(); process.exit(errs.length ? 1 : 0);
