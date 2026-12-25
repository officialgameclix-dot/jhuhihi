import * as THREE from 'three';
import { VIEWS, ROOMS } from './views.js';
import { clock, NOON, NIGHT } from '../world/sun.js';
import { playDemo } from './demo.js';

const WALK = [['living', 'Living'], ['kitchen', 'Kitchen'], ['bedroom', 'Bedroom'], ['bathroom', 'Bath']], TOP = 32;

export function bindUI(dir, stage, { thumbs, bare }) {
  const $ = (s) => document.querySelector(s), B = document.body, el = (h) => { const t = document.createElement('template'); t.innerHTML = h; return t.content.firstChild; };
  const num = (i) => String(i + 1).padStart(2, '0'), put = (box, cv) => box.replaceChildren(cv); let jobs = [], open = -1, level = 0, armed = false, demo = null, about = 'Residence A';
  const after = (s, fn) => jobs.push({ s, fn }); // runs on the render clock, so recordings stay in step
  const copy = (cv) => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); return c; };

  WALK.forEach(([k, t]) => $('#chips').append(el(`<button type="button" data-go="${k}">${t}</button>`)));
  const tags = ROOMS.map((r, i) => {
    const b = el(`<button type="button" aria-label="${r.name}"><span>${num(i)}</span></button>`), li = el(`<li><button type="button"><i>${num(i)}</i>${r.name}</button></li>`), row = li.firstChild; $('#tags').append(b); $('#rooms').append(li);
    for (const x of [b, row]) { x.addEventListener('click', () => openRoom(i)); x.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && peek(i)); x.addEventListener('pointerleave', () => peek(-1)); x.addEventListener('focus', () => x.matches(':focus-visible') && peek(i)); x.addEventListener('blur', () => peek(-1)); }
    return { b, row, p: new THREE.Vector3(...r.at), x: 0, y: 0 };
  });
  let seen = -1;
  function peek(i) {
    if (i === seen) return; seen = i; tags.forEach((t, j) => { t.b.classList.toggle('on', i === j); t.row.classList.toggle('on', i === j); }); $('#peek').classList.toggle('on', i >= 0); if (i < 0) return;
    put($('#peek .shot'), thumbs[i]); $('#peek b').textContent = ROOMS[i].name; $('#peek small').textContent = ROOMS[i].note;
  }

  // 360 card: the live canvas moves into the frame, a blurred still of the plan stays behind
  function openRoom(i) {
    if (open >= 0 || dir.flight) return; open = i; const r = ROOMS[i]; peek(-1); stage.grab($('#backdrop'), innerWidth, innerHeight); $('#cname').textContent = r.name; $('#cnote').textContent = r.note; $('#cwhere').textContent = `Residence A, room ${num(i)}`; about = `Residence A, ${r.name.toLowerCase()}`;
    B.classList.add('card'); stage.toFrame($('#frame'), r.key); dir.enterPano(r, { portrait: innerWidth < 768 }); stage.resize(); stage.snapExposure(); if (!demo) $('#shut').focus({ preventScroll: true });
  }
  function closeRoom(next) {
    if (open < 0) return; const i = open; open = -2; B.classList.remove('card'); B.classList.add('leaving'); about = 'Residence A';
    after(0.5, () => { stage.toFrame(null, null); dir.jump('overview'); stage.resize(); stage.snapExposure(); open = -1; after(0.03, () => { B.classList.remove('leaving'); next?.(); if (!next && !demo) tags[i].b.focus({ preventScroll: true }); }); sync(); });
  }
  $('#shut').addEventListener('click', () => closeRoom()); $('#enter').addEventListener('click', () => { const k = ROOMS[open].key; closeRoom(() => dir.go(k)); });
  let held = null; const cv = dir.dom;
  cv.addEventListener('pointerdown', (e) => { if (demo && e.isTrusted) stopDemo(); down = [e.clientX, e.clientY]; if (dir.pano) { held = [e.clientX, e.clientY]; dir.pano.held = true; cv.setPointerCapture?.(e.pointerId); } });
  cv.addEventListener('pointermove', (e) => { if (held && dir.pano) { dir.drag(e.clientX - held[0], e.clientY - held[1]); held = [e.clientX, e.clientY]; } else if (!demo && e.pointerType !== 'touch' && !e.buttons) hover(e.clientX, e.clientY); });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { held = null; if (dir.pano) dir.pano.held = false; });
  cv.addEventListener('wheel', (e) => { if (dir.pano) { e.preventDefault(); dir.zoom(e.deltaY); } }, { passive: false });

  // tower: point at a storey
  let down = null; const ndc = new THREE.Vector2(), P = new THREE.Vector3();
  function hover(x, y) {
    if (dir.view !== 'exterior' || dir.flight || dir.pano) return pick(0); ndc.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2); pick(stage.floors.pick(ndc, stage.camera));
  }
  function pick(n) {
    if (n === level) return; level = n; stage.floors.set(n); B.classList.toggle('pick', !!n); if (!n) return; const top = n === TOP;
    $('#floor').classList.toggle('plain', !top); $('#floor b').textContent = top ? 'Residence A' : `Level ${n}`; $('#floor small').textContent = top ? 'Level 32, penthouse' : 'Plan on request';
  }
  const enter = () => { const n = level; pick(0); if (n === TOP) dir.go('overview'); else if (n) { about = `Level ${n}`; book(); } };
  cv.addEventListener('click', (e) => {
    if (dir.view !== 'exterior' || dir.flight || dir.pano || (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6)) return; const touch = e.pointerType === 'touch', was = level; hover(e.clientX, e.clientY); if (level && (!touch || (armed && was === level))) enter(); armed = !!level;
  });
  cv.addEventListener('pointerleave', (e) => { if (!demo && e.relatedTarget?.closest?.('#floor') == null && e.pointerType !== 'touch') pick(0); }); $('#floor').addEventListener('click', enter); $('#floor').addEventListener('pointerleave', () => !demo && pick(0));
  put($('#floor .shot'), copy(thumbs[ROOMS.length]));

  const spin = $('#spin'), setSpin = (v) => { spin.setAttribute('aria-pressed', v); dir.ctl.autoRotate = v || !dir.still; dir.ctl.autoRotateSpeed = v ? 5 : 0.22; if (!v) spin.lastChild.textContent = '360° view'; }; spin.addEventListener('click', () => setSpin(spin.getAttribute('aria-pressed') !== 'true'));
  const hour = $('#hour'), setHour = (h) => { stage.sun.set(h); hour.value = h; $('#clock').textContent = clock(h); $('#time').style.setProperty('--k', (h - NOON) / (NIGHT - NOON)); hour.setAttribute('aria-valuetext', clock(h)); }; hour.addEventListener('input', () => setHour(Number(hour.value))); setHour(stage.sun.hour);
  const fold = (v) => { $('#fold').setAttribute('aria-expanded', v); $('#rooms').hidden = $('#facts').hidden = !v; }; $('#fold').addEventListener('click', () => fold($('#fold').getAttribute('aria-expanded') !== 'true')); if (innerWidth >= 768 && innerWidth < 1100) fold(false);

  const form = $('#book form'); function book() { $('#about').textContent = about === 'Residence A' ? 'Residence A, the level 32 penthouse' : about; $('#book').showModal(); }
  document.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); setSpin(false); pick(0); dir.go(g.dataset.go); } if (e.target.closest('[data-book]')) { if (open < 0) about = 'Residence A'; book(); } });
  $('#nobook').addEventListener('click', () => $('#book').close());
  form.addEventListener('submit', () => { const f = new FormData(form), body = `Name: ${f.get('name')}\nContact: ${f.get('contact')}\nWhen: ${f.get('date')}, ${f.get('time').toLowerCase()}\nAbout: ${$('#about').textContent}`; location.href = `mailto:${B.dataset.email}?subject=${encodeURIComponent(`Viewing request: ${$('#about').textContent}`)}&body=${encodeURIComponent(body)}`; toast('Your viewing request is ready to send in your mail app.'); });

  function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); after(3, () => t.classList.remove('on')); }
  const setBare = (v, say) => { B.classList.toggle('bare', v); if (v && say) toast('Interface hidden. Press H to bring it back.'); }; if (bare) setBare(true);
  function startDemo(done) { if (demo) return; setSpin(false); pick(0); demo = playDemo({ dir, stage, tags, openRoom, closeRoom, peek, hover, pick, enter, setHour, hour, isOpen: () => open >= 0 }, () => { stopDemo(); done?.(); }); B.classList.add('demo'); }
  function stopDemo() { if (!demo) return; demo = null; B.classList.remove('demo'); peek(-1); pick(0); }
  $('#demo').addEventListener('click', () => startDemo());
  addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey || $('#book').open) return; if (e.key === 'h' || e.key === 'H') setBare(!B.classList.contains('bare'), true); if (e.key === 'Escape') { if (demo) stopDemo(); else if (open >= 0) closeRoom(); else setBare(false); }
    if (dir.pano && /^Arrow/.test(e.key)) { const k = e.key[5]; if (e.target !== hour) dir.drag(k === 'L' ? 60 : k === 'R' ? -60 : 0, k === 'U' ? 40 : k === 'D' ? -40 : 0); } if (e.key === 'Tab' && open >= 0) { const f = [$('#shut'), $('#enter'), $('#card .btn')], i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? 2 : 1)) % 3].focus(); } });
  addEventListener('hashchange', () => { const k = location.hash.slice(1); if (VIEWS[k] && k !== dir.view) dir.go(k); });

  const sync = () => {
    const v = dir.view, V = VIEWS[v]; B.dataset.view = dir.flight ? `to-${v}` : v; B.classList.toggle('walk', !!V.box && !dir.flight); const tab = V.box ? 'walk' : v;
    document.querySelectorAll('#tabs button').forEach((b) => b.setAttribute('aria-current', b.dataset.tab === tab)); document.querySelectorAll('#chips button').forEach((b) => b.setAttribute('aria-current', b.dataset.go === v));
    $('#where').textContent = v === 'exterior' ? '32 levels on the bay' : 'Residence A, level 32'; if (V.box) { $('#caption h2').textContent = V.title; $('#caption p').textContent = V.text; }
    history.replaceState(null, '', v === 'exterior' ? location.pathname + location.search : `#${v}`);
  };
  dir.on(sync); sync(); const place = (e, x, y) => { e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }, look = new THREE.Vector3(); let deg = -1;
  return { sync, demo: startDemo, get playing() { return !!demo; }, update(cam, dt) {
    const J = jobs; jobs = []; for (const j of J) { j.s -= dt; if (j.s > 0) jobs.push(j); else j.fn(); }
    demo?.(dt); stage.floors.step(dt);
    if (B.dataset.view === 'overview' && open < 0) {
      if (!dir.pano) for (const t of tags) { P.copy(t.p).project(cam); t.x = ((P.x + 1) / 2) * innerWidth; t.y = ((1 - P.y) / 2) * innerHeight; place(t.b, t.x, t.y); }
      if (seen >= 0) { const t = tags[seen], right = t.x + 250 < innerWidth - (innerWidth >= 1100 ? 320 : 0); place($('#peek'), right ? t.x + 32 : t.x - 246, Math.max(90, Math.min(innerHeight - 220, t.y - 92))); }
    }
    if (level && dir.view === 'exterior') {
      P.set(0, stage.floors.y(), 0).project(cam); const cy = ((1 - P.y) / 2) * innerHeight, side = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0); let mx = 0; for (let a = 0; a < 6.28; a += 0.3) { P.set(13.6 * Math.cos(a), stage.floors.y(), 7.3 * Math.sin(a)).project(cam); mx = Math.max(mx, P.x); }
      const x = ((mx + 1) / 2) * innerWidth, F = $('#floor'), w = F.offsetWidth, h = F.offsetHeight, fx = Math.min(innerWidth - w - 14, x + 54), fy = Math.max(84, Math.min(innerHeight - h - 90, cy - h / 2 - 26)), ty = fy + h / 2; place(F, fx, fy); $('#lead path').setAttribute('d', `M${x - 8},${cy}H${(x + fx) / 2}V${ty}H${fx}`); $('#lead circle').setAttribute('cx', x - 8); $('#lead circle').setAttribute('cy', cy);
    }
    if (dir.pano || dir.view === 'exterior') {
      cam.getWorldDirection(look); const yaw = Math.atan2(look.x, -look.z), d = ((Math.round((yaw * 180) / Math.PI) % 360) + 360) % 360;
      if (d !== deg) { deg = d; if (dir.pano) { $('#deg').textContent = `${d}°`; const f = Math.min(1.5, (dir.fov * Math.PI) / 180) * 0.62, q = (a) => `${(27 * Math.sin(a)).toFixed(2)},${(-27 * Math.cos(a)).toFixed(2)}`; $('#wedge').setAttribute('d', `M0,0L${q(yaw - f)}A27,27 0 0 1 ${q(yaw + f)}Z`); } else { spin.style.setProperty('--a', `${d}deg`); if (spin.getAttribute('aria-pressed') === 'true') spin.lastChild.textContent = `${d}°`; } }
    }
  } };
}
