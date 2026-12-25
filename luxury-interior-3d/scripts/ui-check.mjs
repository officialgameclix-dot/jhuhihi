// Clicks through the whole site headlessly: node scripts/ui-check.mjs [outDir] [WxH]   (PART=ui or PART=demo runs one half)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out = '', size = '1280x720'] = process.argv.slice(2), [width, height] = size.split('x').map(Number), phone = width < 768; let bad = 0; const ok = (n, v, x = '') => { console.log(v ? 'ok  ' : 'FAIL', n, x); if (!v) bad++; };
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width, height }, hasTouch: phone }), errs = []; p.setDefaultTimeout(8000);
p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
await p.goto(`${process.env.URL || 'http://localhost:4173'}/?manual&still&dpr=1&capture&${process.env.EXTRA || ''}`); await p.waitForFunction(() => document.body.dataset.ready, null, { timeout: 90000 }); await p.addStyleTag({ content: '*,*::before,*::after{transition:none!important}' });
const run = (s) => p.evaluate((s) => { const a = window.__app; for (let i = 0; i < s * 30; i++) { a.dir.step(1 / 30); if (!a.dir.flight && i > 3) break; } a.ui.update(a.camera, 1); a.ui.update(a.camera, 0.1); a.frame(1e-4); }, s), S = (f, a) => p.evaluate(f, a), shot = async (n) => { if (out) { await S(() => { __app.stage.snapExposure(); __app.frame(1e-4); }); await p.screenshot({ path: `${out}/${n}.png` }); } };
const state = () => S(() => ({ view: document.body.dataset.view, cls: document.body.className, inFrame: !!document.querySelector('#frame #stage') }));
const part = process.env.PART || 'all';
if (part !== 'demo') {
const tower = await S(() => { const v = __app.camera.position.clone().set(0, 3.5, 0).project(__app.camera), w = v.clone().set(0, -40, 0).project(__app.camera); return [v, w].map((q) => [((q.x + 1) / 2) * innerWidth, ((1 - q.y) / 2) * innerHeight]); });
if (!phone) { await p.mouse.move(...tower[1]); ok('lower floor asks for its plan', /Level \d+Plan on request/.test(await p.textContent('#floor .txt')), await p.textContent('#floor .txt')); await p.mouse.move(...tower[0]); await run(0.2); await S(() => { for (let i = 0; i < 30; i++) __app.ui.update(__app.camera, 0.03); }); ok('penthouse highlights', (await p.textContent('#floor b')) === 'Residence A'); await shot('hover'); await p.mouse.click(...tower[0]); }
else { await p.touchscreen.tap(...tower[0]); ok('first tap highlights', (await S(() => document.body.classList.contains('pick')))); await p.touchscreen.tap(...tower[0]); }
await run(8); ok('floor plan opens', (await state()).view === 'overview'); await shot('plan');
if (!phone) { await p.hover('#tags button:nth-child(1)'); await run(0.1); ok('preview shows', await S(() => document.querySelector('#peek').classList.contains('on'))); await shot('peek'); }
const marks = () => S(() => [...document.querySelectorAll('#tags button')].map((b) => b.style.transform).join()), home = await marks();
for (let i = 1; i <= 6; i++) {
  await (phone ? p.tap(`#rooms li:nth-child(${i}) button`) : p.click(`#tags button:nth-child(${i})`)); let s = await state(); ok(`room ${i} opens`, s.inFrame && s.cls.includes('card'), await p.textContent('#cname')); await S(() => __app.ui.update(__app.camera, 0.01)); await shot(`room${i}`);
  if (i === 1) { const d0 = await p.textContent('#deg'), r = await p.locator('#stage').boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.mouse.move(r.x + r.width / 4, r.y + r.height / 2, { steps: 4 }); await p.mouse.up(); await run(0.2); ok('drag turns the view', (await p.textContent('#deg')) !== d0, `${d0} -> ${await p.textContent('#deg')}`); }
  if (i === 2) { await p.keyboard.press('Escape'); } else await p.click('#shut'); await S(() => __app.ui.update(__app.camera, 0.01)); if (i === 3) ok('markers stay put while a card closes', home.length > 20 && (await marks()) === home); await run(0.1); s = await state(); ok(`room ${i} closes`, !s.inFrame && s.view === 'overview');
}
await p.locator('#hour').fill('15.5'); ok('time slider', phone || (await p.textContent('#clock')) === '3:30 PM', await p.textContent('#clock')); await run(0.1); await shot('day');
await p.locator('#hour').fill('20.5'); await run(0.1); await shot('night'); await p.locator('#hour').fill('18.64');
await p.click('#tags button:nth-child(4)', { force: true }); await p.click('#enter'); await run(8); await run(8); ok('walk inside', (await state()).view === 'bedroom'); await shot('walk');
for (const k of ['Living', 'Kitchen', 'Bath']) { await p.click(`#chips button:text-is("${k}")`); await run(8); ok(`walk to ${k}`, (await state()).cls.includes('walk')); }
await p.click('#tabs [data-tab=exterior]'); await run(8); ok('back to tower', (await state()).view === 'exterior');
await p.click('header .btn'); ok('booking opens', await S(() => document.querySelector('#book').open)); await shot('book'); await p.click('#nobook');
ok('no sideways scroll', await S(() => document.documentElement.scrollWidth <= innerWidth));
}
if (!phone && part !== 'ui') { // the demo from start to finish, without drawing
  const d = await S(() => { const a = window.__app; a.stage.grab = () => {}; a.sun.shadow = () => {}; a.ui.demo(); let t = 0, turn = 0, at = 0; const q = a.camera.quaternion.clone(), rooms = new Set(); for (; a.ui.playing && t < 90; t += 1 / 60) { const f = !!a.dir.flight; q.copy(a.camera.quaternion); a.dir.step(1 / 60); const w = (q.angleTo(a.camera.quaternion) * 180) / Math.PI * 60; if (f && a.dir.flight && w > turn) { turn = w; at = t; } a.ui.update(a.camera, 1 / 60); if (a.dir.pano) rooms.add(document.querySelector('#cname').textContent); } return { t: +t.toFixed(1), rooms: [...rooms], turn: Math.round(turn), at: +at.toFixed(1), view: a.dir.view }; }); ok('demo plays through', d.rooms.length === 4 && d.t < 60 && d.view === 'exterior' && d.turn < 200, JSON.stringify(d));
}
ok('no console errors', !errs.length, errs.join(' | ')); await b.close(); process.exit(bad ? 1 : 0);
