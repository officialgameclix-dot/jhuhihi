// Headless visual check: node scripts/shots.mjs <outDir> [WxH] [view,view] [extraQuery]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out = 'shots', size = '1280x720', views = 'exterior,overview,living,kitchen,bedroom,bathroom', extra = ''] = process.argv.slice(2), [width, height] = size.split('x').map(Number);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width, height } }); let bad = 0;
p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|ReadPixels/.test(m.text())) { console.log(m.type(), m.text().slice(0, 1500)); if (m.type() === 'error') bad++; } }); p.on('pageerror', (e) => { console.log('pageerror', e.message); bad++; });
await p.goto(`${process.env.URL || 'http://localhost:4173'}/?manual&still&dpr=1&capture&${extra}`); await p.waitForFunction(() => document.body.dataset.ready || /Could not|WebGL/.test(document.querySelector('#loadmsg').textContent), null, { timeout: 110000 }); await p.addStyleTag({ content: '*,*::before,*::after{transition:none!important}' });
if (!(await p.evaluate(() => document.body.dataset.ready))) console.log(await p.textContent('#loadmsg'));
else for (const v of views.split(',')) { await p.evaluate((v) => window.__app.snap(v), v); await p.waitForTimeout(250); await p.screenshot({ path: `${out}/${v}.png`, timeout: 60000 }); }
await b.close(); process.exit(bad ? 1 : 0);
