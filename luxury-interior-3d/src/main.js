import './style.css';
import * as THREE from 'three';
import { buildPenthouse } from './scene/penthouse.js';
import { PROBES } from './scene/layout.js';
import { makeTextures } from './render/textures.js';
import { makeMaterials, probeUniforms } from './render/materials.js';
import { makePost } from './render/post.js';
import { buildExterior, floorPicker, uTime } from './world/exterior.js';
import { Director } from './app/director.js';
import { VIEWS, ROOMS } from './app/views.js';
import { MATS } from './scene/matdefs.js';
import { Daylight, T, attachTime } from './world/time.js';
import { SUNSET, NIGHT, BAKED_SUN } from './world/sun.js';
import { bindUI } from './app/ui.js';

const q = new URLSearchParams(location.search), $ = (s) => document.querySelector(s);
const mobile = matchMedia('(pointer: coarse)').matches, low = q.has('low');
const tick = () => new Promise((r) => setTimeout(r, 16));
const progress = async (p, m) => { $('#bar').style.width = `${p * 100}%`; if (m) $('#loadmsg').textContent = m; await tick(); };

async function init() {
  const get = (f) => { const p = fetch(`./bake/${f}`).then((r) => { if (!r.ok) throw new Error(`lighting data: HTTP ${r.status}`); return r.arrayBuffer(); }); p.catch(() => {}); return p; };
  const lightReq = get('light.bin'), dayReq = get('day.bin');
  const renderer = new THREE.WebGLRenderer({ canvas: $('#stage'), antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: q.has('capture') });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // the grade pass applies ACES + sRGB
  renderer.toneMapping = THREE.NoToneMapping; renderer.setClearColor(0x05080f, 1);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, 0.1, 12000); scene.matrixWorldAutoUpdate = true;
  await progress(0.12, 'Milling the oak');
  const tex = makeTextures(renderer, low || mobile);
  await progress(0.30, 'Setting out the rooms');
  const { batches } = buildPenthouse(), material = makeMaterials(tex);
  await progress(0.55, 'Turning on the lamps');
  const light = decodeLight(await lightReq), day = decodeDay(await dayReq); let at = 0; const interior = new THREE.Group();
  for (const b of batches) {
    const n = b.position.length / 3, g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(b.position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(quant(b.normal), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(b.uv, 2));
    g.setAttribute('aE', new THREE.BufferAttribute(light.E.subarray(at * 3, (at + n) * 3), 3, true)); g.setAttribute('aF', new THREE.BufferAttribute(day.E.subarray(at * 3, (at + n) * 3), 3, true)); g.setAttribute('aD', new THREE.BufferAttribute(light.D.subarray(at * 3, (at + n) * 3), 3, true)); g.setIndex(new THREE.BufferAttribute(b.index, 1)); at += n;
    const m = new THREE.Mesh(g, material(b.mat, b.probe, b.layer)); if (b.mat === 'glass') m.renderOrder = 4; m.userData = { ceil: b.layer === 'ceil', casts: !MATS[b.mat].glass && !MATS[b.mat].emit }; interior.add(m);
  }
  if (at !== light.count || at !== day.count) throw new Error(`baked lighting is stale (${light.count}, ${day.count} vs ${at} vertices): run "npm run bake"`);
  attachTime(interior);
  scene.add(interior);
  const { root, ocean } = buildExterior(tex); scene.add(root); const floors = floorPicker(); scene.add(floors.group);
  await progress(0.75, 'Waiting for blue hour');
  const sun = new Daylight(renderer, scene, interior, root, low || mobile ? 1536 : 3072);
  sun.set(BAKED_SUN); captureProbes(renderer, scene, ocean, low || mobile ? 0.5 : 1, 'uEnv2'); sun.set(NIGHT); captureProbes(renderer, scene, ocean, low || mobile ? 0.5 : 1, 'uEnv');
  sun.set(Number(q.get('hour')) || SUNSET - 0.25);
  await progress(0.92);

  let dpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2) * (low ? 0.6 : 1); if (q.has('dpr')) dpr = Number(q.get('dpr')); const dprMin = Math.min(dpr, 0.75);
  renderer.setPixelRatio(dpr); renderer.setSize(innerWidth, innerHeight, false);
  const post = makePost(renderer, scene, camera, { samples: low ? 0 : 4 }), dir = new Director(camera, renderer.domElement);
  dir.still = q.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  // the canvas fills the window, or the picture frame of a 360 card
  let frameEl = null; const size = () => (frameEl ? [Math.max(2, frameEl.clientWidth), Math.max(2, frameEl.clientHeight)] : [innerWidth, innerHeight]);
  const setSize = (w, h) => { renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); post.comp.setPixelRatio(dpr); post.comp.setSize(w, h); post.grade.uniforms.uAspect.value = w / h; dir.resize(w, h); };
  const resize = () => setSize(...size());
  addEventListener('resize', resize); resize();
  const first = location.hash.slice(1); dir.jump(VIEWS[first] ? first : 'exterior');

  const night = { exterior: 1.12, overview: 0.98, living: 0.95, kitchen: 0.86, bedroom: 0.95, bathroom: 0.86 }, noon = { exterior: 0.62, overview: 0.36, living: 0.56, kitchen: 0.60, bedroom: 0.58, bathroom: 0.66 };
  const target = (room) => { const v = room || dir.view, d = Math.pow(T.uDay.value, 0.6); return night[v] * Math.pow(noon[v] / night[v], d); };
  let room = null, exp = target(), fade = q.has('still') ? 1 : 0, last = performance.now(), acc = 0, frames = 0;
  const frame = (dt, skip) => {
    dir.step(dt); uTime.value += dt; exp += (target(room) - exp) * (1 - Math.exp(-dt * 3)); fade = Math.min(1, fade + dt * 0.8);
    post.grade.uniforms.uExp.value = exp; post.grade.uniforms.uTime.value = uTime.value; post.grade.uniforms.uFade.value = fade; post.bloom.strength = (dir.view === 'exterior' && !room ? 0.32 : 0.17) * (1 - 0.6 * T.uDay.value);
    camera.updateMatrixWorld(); if (skip) return ui?.update(camera, dt);
    ocean.update(renderer, scene, camera, mobile || low ? 0.33 : 0.5); post.comp.render(dt); ui?.update(camera, dt);
  };
  const stage = {
    sun, camera, floors, toFrame(el, key) { frameEl = el; room = key; if (el) el.prepend(renderer.domElement); else $('#home').append(renderer.domElement); }, resize, snapExposure() { exp = target(room); },
    /** draws the current view into a 2D canvas */
    grab(cv, w, h) { cv.width = w; cv.height = h; frame(0); cv.getContext('2d').drawImage(renderer.domElement, 0, 0, w, h); },
  };
  let ui = null; const ratio = dpr, was = dir.still, f0 = fade; dpr = 1; fade = 1; dir.still = true; // room previews, taken once
  const thumbs = []; const shoot = (w, h) => { const cv = document.createElement('canvas'); setSize(w, h); stage.snapExposure(); stage.grab(cv, w, h); thumbs.push(cv); };
  for (const r of ROOMS) { dir.enterPano(r); room = r.key; shoot(400, 250); } room = null; dir.pano = null; const v0 = dir.view; dir.view = 'overview'; setSize(400, 250); dir.off = { x: 0, y: 0 }; dir.jump('overview'); dir.off = { x: 0, y: 0 }; dir.apply(); stage.snapExposure(); { const cv = document.createElement('canvas'); stage.grab(cv, 400, 250); thumbs.push(cv); }
  dpr = ratio; dir.still = was; fade = f0; dir.touched = false; dir.view = v0; dir.jump(v0); resize(); stage.snapExposure();
  ui = bindUI(dir, stage, { thumbs, bare: q.get('ui') === '0' });
  window.__app = { dir, frame, renderer, scene, camera, VIEWS, ui, sun, stage, snap(v) { dir.still = true; dir.jump(v); stage.snapExposure(); fade = 1; ui.sync(); frame(0); } };
  await progress(1); frame(0); $('#loader').classList.add('done'); document.body.dataset.ready = '1';
  if (q.has('manual')) return;
  if (q.has('tour')) ui.demo();
  renderer.setAnimationLoop((now) => {
    const raw = (now - last) / 1000; last = now; const dt = Math.min(raw, 0.1); frame(dt);
    // keep it fluid: trade resolution for frame rate on slower GPUs
    if (raw < 0.25 && !q.has('dpr')) { acc += raw; if (++frames === 50) { const ms = (acc / frames) * 1000; acc = frames = 0; if (ms > 27 && dpr > dprMin) { dpr = Math.max(dprMin, dpr * 0.82); resize(); } } }
  });
}

function decodeDay(buf) {
  const u = new Uint32Array(buf), count = u[0], E = new Uint16Array(count * 3);
  for (let i = 0; i < count; i++) { const v = u[i + 2]; E[i * 3] = (v & 1023) * 64.06; E[i * 3 + 1] = ((v >>> 10) & 1023) * 64.06; E[i * 3 + 2] = ((v >>> 20) & 1023) * 64.06; }
  return { count, E };
}
function quant(n) { const o = new Int16Array(n.length); for (let i = 0; i < n.length; i++) o[i] = Math.round(n[i] * 32767); return o; }
function decodeLight(buf) {
  const count = new Uint32Array(buf, 0, 1)[0], px = new Uint32Array(buf, 8, count), D = new Int8Array(buf, 8 + count * 4, count * 3), E = new Uint16Array(count * 3);
  for (let i = 0; i < count; i++) { const v = px[i]; E[i * 3] = (v & 1023) * 64.06; E[i * 3 + 1] = ((v >>> 10) & 1023) * 64.06; E[i * 3 + 2] = ((v >>> 20) & 1023) * 64.06; }
  return { count, E, D };
}
/** Renders one reflection cube per room; each room then samples its own, box-projected. */
function captureProbes(renderer, scene, ocean, scale, slot) {
  for (const [name, p] of Object.entries(PROBES)) {
    const size = p.size * scale, rt = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    const cube = new THREE.CubeCamera(0.05, 12000, rt); cube.position.set(...p.pos); cube.coordinateSystem = renderer.coordinateSystem; cube.updateCoordinateSystem(); cube.updateMatrixWorld(true); rt.texture.generateMipmaps = false;
    cube.children.forEach((c, i) => { c.updateMatrixWorld(true); ocean.update(renderer, scene, c, 256 / renderer.domElement.height); if (i === 5) rt.texture.generateMipmaps = true; renderer.setRenderTarget(rt, i); renderer.clear(); renderer.render(scene, c); });
    renderer.setRenderTarget(null); probeUniforms[name][slot].value = rt.texture; probeUniforms[name].uEnvLod.value = Math.log2(size);
  }
}

init().catch((e) => { console.error(e); $('#loadmsg').textContent = /webgl/i.test(e.message) ? 'This page needs WebGL 2. Try a recent version of Chrome, Safari or Firefox.' : `Could not open the residence: ${e.message}`; });
