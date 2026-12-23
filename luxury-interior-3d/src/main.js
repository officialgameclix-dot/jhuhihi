import './style.css';
import * as THREE from 'three';
import { buildPenthouse } from './scene/penthouse.js';
import { PROBES } from './scene/layout.js';
import { makeTextures } from './render/textures.js';
import { makeMaterials, probeUniforms } from './render/materials.js';
import { makePost } from './render/post.js';
import { buildExterior, uTime } from './world/exterior.js';
import { Director } from './app/director.js';
import { VIEWS } from './app/views.js';
import { bindUI } from './app/ui.js';

const q = new URLSearchParams(location.search), $ = (s) => document.querySelector(s);
const mobile = matchMedia('(pointer: coarse)').matches, low = q.has('low');
const tick = () => new Promise((r) => setTimeout(r, 16));
const progress = async (p, m) => { $('#bar').style.width = `${p * 100}%`; if (m) $('#loadmsg').textContent = m; await tick(); };

async function init() {
  const lightReq = fetch('./bake/light.bin').then((r) => { if (!r.ok) throw new Error(`lighting data: HTTP ${r.status}`); return r.arrayBuffer(); });
  lightReq.catch(() => {});
  const renderer = new THREE.WebGLRenderer({ canvas: $('#stage'), antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: q.has('capture') });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // the grade pass applies ACES + sRGB
  renderer.toneMapping = THREE.NoToneMapping; renderer.setClearColor(0x05080f, 1);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, 0.1, 12000); scene.matrixWorldAutoUpdate = true;
  await progress(0.12, 'Milling the oak');
  const tex = makeTextures(renderer, low || mobile);
  await progress(0.30, 'Setting out the rooms');
  const { batches } = buildPenthouse(), material = makeMaterials(tex);
  await progress(0.55, 'Turning on the lamps');
  const light = decodeLight(await lightReq); let at = 0; const interior = new THREE.Group();
  for (const b of batches) {
    const n = b.position.length / 3, g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(b.position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(quant(b.normal), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(b.uv, 2));
    g.setAttribute('aE', new THREE.BufferAttribute(light.E.subarray(at * 3, (at + n) * 3), 3, true)); g.setAttribute('aD', new THREE.BufferAttribute(light.D.subarray(at * 3, (at + n) * 3), 3, true)); g.setIndex(new THREE.BufferAttribute(b.index, 1)); at += n;
    const m = new THREE.Mesh(g, material(b.mat, b.probe, b.layer)); if (b.mat === 'glass') m.renderOrder = 4; interior.add(m);
  }
  if (at !== light.count) throw new Error(`baked lighting is stale (${light.count} vs ${at} vertices): run "npm run bake"`);
  scene.add(interior);
  const { root, ocean } = buildExterior(tex); scene.add(root);
  await progress(0.75, 'Waiting for blue hour');
  captureProbes(renderer, scene, ocean, low || mobile ? 0.5 : 1);
  await progress(0.92);

  let dpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2) * (low ? 0.6 : 1); if (q.has('dpr')) dpr = Number(q.get('dpr')); const dprMin = Math.min(dpr, 0.75);
  renderer.setPixelRatio(dpr); renderer.setSize(innerWidth, innerHeight, false);
  const post = makePost(renderer, scene, camera, { samples: low ? 0 : 4 }), dir = new Director(camera, renderer.domElement);
  dir.still = q.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const resize = () => { renderer.setPixelRatio(dpr); renderer.setSize(innerWidth, innerHeight, false); post.comp.setPixelRatio(dpr); post.comp.setSize(innerWidth, innerHeight); post.grade.uniforms.uAspect.value = innerWidth / innerHeight; dir.resize(innerWidth, innerHeight); };
  addEventListener('resize', resize); resize();
  const first = location.hash.slice(1); dir.jump(VIEWS[first] ? first : 'exterior');
  const ui = bindUI(dir, { tourLength: Math.max(8, Number(q.get('tour')) || 15), bare: q.get('ui') === '0' });

  const exposure = { exterior: 1.25, overview: 0.92, living: 0.95, kitchen: 0.86, bedroom: 0.95, bathroom: 0.86 }; let exp = exposure[dir.view], fade = q.has('still') ? 1 : 0, last = performance.now(), acc = 0, frames = 0;
  const frame = (dt) => {
    dir.step(dt); uTime.value += dt; exp += (exposure[dir.view] - exp) * (1 - Math.exp(-dt * 2.2)); fade = Math.min(1, fade + dt * 0.8);
    post.grade.uniforms.uExp.value = exp; post.grade.uniforms.uTime.value = uTime.value; post.grade.uniforms.uFade.value = fade; post.bloom.strength = dir.view === 'exterior' ? 0.34 : 0.17;
    camera.updateMatrixWorld(); ocean.update(renderer, scene, camera, mobile || low ? 0.33 : 0.5); post.comp.render(dt); ui.update(camera);
  };
  window.__app = { dir, frame, renderer, scene, camera, VIEWS, snap(v) { dir.still = true; dir.jump(v); exp = exposure[v]; fade = 1; ui.sync(); frame(0); } };
  await progress(1); frame(0); $('#loader').classList.add('done'); document.body.dataset.ready = '1';
  if (q.has('manual')) return;
  if (q.has('tour')) dir.startTour(ui.tourLength);
  renderer.setAnimationLoop((now) => {
    const raw = (now - last) / 1000; last = now; const dt = Math.min(raw, 0.1); frame(dt);
    // keep it fluid: trade resolution for frame rate on slower GPUs
    if (raw < 0.25 && !q.has('dpr')) { acc += raw; if (++frames === 50) { const ms = (acc / frames) * 1000; acc = frames = 0; if (ms > 27 && dpr > dprMin) { dpr = Math.max(dprMin, dpr * 0.82); resize(); } } }
  });
}

function quant(n) { const o = new Int16Array(n.length); for (let i = 0; i < n.length; i++) o[i] = Math.round(n[i] * 32767); return o; }
function decodeLight(buf) {
  const count = new Uint32Array(buf, 0, 1)[0], px = new Uint32Array(buf, 8, count), D = new Int8Array(buf, 8 + count * 4, count * 3), E = new Uint16Array(count * 3);
  for (let i = 0; i < count; i++) { const v = px[i]; E[i * 3] = (v & 1023) * 64.06; E[i * 3 + 1] = ((v >>> 10) & 1023) * 64.06; E[i * 3 + 2] = ((v >>> 20) & 1023) * 64.06; }
  return { count, E, D };
}
/** Renders one reflection cube per room; each room then samples its own, box-projected. */
function captureProbes(renderer, scene, ocean, scale) {
  for (const [name, p] of Object.entries(PROBES)) {
    const size = p.size * scale, rt = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    const cube = new THREE.CubeCamera(0.05, 12000, rt); cube.position.set(...p.pos); cube.coordinateSystem = renderer.coordinateSystem; cube.updateCoordinateSystem(); cube.updateMatrixWorld(true); rt.texture.generateMipmaps = false;
    cube.children.forEach((c, i) => { c.updateMatrixWorld(true); ocean.update(renderer, scene, c, 256 / renderer.domElement.height); if (i === 5) rt.texture.generateMipmaps = true; renderer.setRenderTarget(rt, i); renderer.clear(); renderer.render(scene, c); });
    renderer.setRenderTarget(null); probeUniforms[name].uEnv.value = rt.texture; probeUniforms[name].uEnvLod.value = Math.log2(size);
  }
}

init().catch((e) => { console.error(e); $('#loadmsg').textContent = /webgl/i.test(e.message) ? 'This page needs WebGL 2. Try a recent version of Chrome, Safari or Firefox.' : `Could not open the residence: ${e.message}`; });
