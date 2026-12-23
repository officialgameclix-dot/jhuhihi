import * as THREE from 'three';
import { VIEWS } from './views.js';

const HUD = ['overview', 'living', 'bedroom', 'bathroom', 'exterior'];
const ROOMS = [['living', 'Living and dining', 'over 50 ft of glass'], ['kitchen', 'Kitchen', 'island for four'], ['bedroom', 'Master bedroom', 'king, reading corner'], ['bathroom', 'Master bath', 'tub, rain shower']];
const TAGS = [['living', 'Living', [-7.4, 1.2, -2.2]], ['kitchen', 'Kitchen', [-1.7, 1.3, 3.5]], ['bedroom', 'Master bedroom', [6.4, 1.3, -3.6]], ['bathroom', 'Master bath', [10.2, 1.3, 3.6]]];

export function bindUI(dir, { tourLength, bare }) {
  const $ = (s) => document.querySelector(s), B = document.body, el = (h) => { const t = document.createElement('template'); t.innerHTML = h; return t.content.firstChild; };
  HUD.forEach((k) => $('#views').append(el(`<button type="button" data-go="${k}">${VIEWS[k].label}</button>`)));
  ROOMS.forEach(([k, a, b]) => { const li = el('<li></li>'); li.append(el(`<button type="button" data-go="${k}">${a}<span>${b}</span></button>`)); $('#rooms').append(li); });
  const tags = TAGS.map(([k, t, p]) => { const b = el(`<button type="button" tabindex="-1" data-go="${k}">${t}</button>`); $('#tags').append(b); return { b, p: new THREE.Vector3(...p) }; });
  document.addEventListener('click', (e) => { const t = e.target.closest('[data-go]'); if (!t) return; e.preventDefault(); dir.go(t.dataset.go); });
  $('#tour').addEventListener('click', () => (dir.tour ? dir.stopTour() : dir.startTour(tourLength)));
  let timer; const toast = (m) => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => t.classList.remove('on'), 2200); };
  const setBare = (v, say) => { B.classList.toggle('bare', v); if (v && say) toast('Interface hidden. Press H or double-tap to bring it back.'); };
  $('#hide').addEventListener('click', () => setBare(true, true)); if (bare) setBare(true);
  dir.dom.addEventListener('dblclick', () => B.classList.contains('bare') && setBare(false));
  addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === 'h' || e.key === 'H') setBare(!B.classList.contains('bare'), true); if (e.key === 't' || e.key === 'T') $('#tour').click(); if (e.key === 'Escape') { setBare(false); dir.stopTour(); } });
  addEventListener('hashchange', () => { const k = location.hash.slice(1); if (VIEWS[k] && k !== dir.view) dir.go(k); });

  const sync = () => {
    const v = dir.view, V = VIEWS[v], hud = v === 'kitchen' ? 'living' : v; B.dataset.view = dir.flight && v !== 'exterior' ? `to-${v}` : v; B.classList.toggle('in-room', !!V.box && !dir.flight);
    document.querySelectorAll('#views button').forEach((b) => { const on = b.dataset.go === hud; b.setAttribute('aria-current', on); if (on) { const p = b.parentElement; p.scrollTo({ left: b.offsetLeft - p.offsetLeft - p.clientWidth / 2 + b.clientWidth / 2, behavior: 'smooth' }); } });
    if (V.box) { $('#caption h2').textContent = V.title; $('#caption p').textContent = V.text; }
    const t = $('#tour'); t.setAttribute('aria-pressed', !!dir.tour); t.querySelector('span').textContent = dir.tour ? 'Stop tour' : 'Auto Tour';
    if (!dir.tour) history.replaceState(null, '', v === 'exterior' ? location.pathname + location.search : `#${v}`);
  };
  dir.on(sync); sync(); const P = new THREE.Vector3(), tour = $('#tour');
  return { sync, tourLength, update(cam) {
    if (B.dataset.view === 'overview') for (const { b, p } of tags) { P.copy(p).project(cam); b.style.transform = `translate(${((P.x + 1) / 2) * innerWidth}px,${((1 - P.y) / 2) * innerHeight}px) translate(-50%,-50%)`; }
    tour.style.setProperty('--p', dir.tour ? (dir.tour.elapsed / dir.tour.total).toFixed(4) : 0);
  } };
}
