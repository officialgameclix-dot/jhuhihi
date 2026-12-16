// Why do onions make you cry?
export default (L) => {
  const { THREE, mesh, S, group, clay, glossy, blob, bubbles, rng, ease, easeIO, back, clamp, lerp } = L;
  const KITCHEN = ['#7a3b1d', '#e0a35c'], GREEN = ['#16331b', '#4e8a3a'], BLUE = ['#123a6b', '#3f7cc0'];

  function onionGeo(half) {
    const pts = []; for (let i = 0; i <= 24; i++) { const a = i / 24; const y = -1.15 + a * 2.45; const r = a < .8 ? Math.sqrt(Math.max(0, 1 - Math.pow((y + .1) / 1.05, 2))) * 1.05 : lerp(.52, .04, (a - .8) / .2); pts.push(new THREE.Vector2(Math.max(.02, r), y)); }
    return new THREE.LatheGeometry(pts, 40, half ? 0 : 0, half ? Math.PI : Math.PI * 2);
  }
  function onion(parent, pos, o = {}) {
    const g = group(parent, pos); const skin = clay('#c98bd8');
    const body = group(g, [0, 1.05, 0]);
    mesh(onionGeo(), skin, body);
    for (let i = 0; i < 6; i++) { const ln = mesh(new THREE.TorusGeometry(1.03, .012, 6, 40, Math.PI * .9), clay('#a565b8'), body, [0, -.05, 0]); ln.rotation.set(0, i * Math.PI / 6, Math.PI / 2 + .05); ln.castShadow = false; }
    [-.15, 0, .15].forEach((x, i) => { const st = mesh(new THREE.ConeGeometry(.08, .9, 8), clay('#4caf50'), body, [x, 1.65, 0]); st.rotation.z = -x * 2.5; });
    const eyes = [L.eye(body, [-.36, .25, .88], .24), L.eye(body, [.36, .25, .88], .24)];
    const brows = [-1, 1].map(s => { const b = mesh(new THREE.CapsuleGeometry(.045, .26, 4, 8), clay('#4a1f55', { smooth: true }), body, [s * .36, .58, .9]); b.rotation.z = Math.PI / 2 + s * -.4; b.visible = o.angry !== false; return b; });
    const mouth = mesh(new THREE.TorusGeometry(.18, .05, 10, 24, Math.PI), clay('#3a0c2a', { smooth: true }), body, [0, -.12, 1.0]);
    if (o.grin) mouth.rotation.z = Math.PI;
    [-1, 1].forEach(s => mesh(new THREE.CapsuleGeometry(.12, .3, 6, 10), skin, g, [s * .45, .2, 0]));
    return { g, body, eyes, brows, mouth };
  }
  function knife(parent, pos) {
    const g = group(parent, pos);
    mesh(new THREE.BoxGeometry(2.4, .7, .06), clay('#d9dee6', { metal: .8, rough: .25, smooth: true }), g, [0, 0, 0]);
    mesh(new THREE.BoxGeometry(1.1, .32, .2), clay('#6b3d22'), g, [1.7, .15, 0]);
    return g;
  }
  function gas(parent, pos, seed = 3, o = {}) {
    const g = group(parent, pos), r = rng(seed); const m = clay('#9be15d', { opacity: .82, smooth: true, emissive: '#5bd12a', ei: .3, unique: true });
    for (let i = 0; i < 9; i++) mesh(S(.5 + r() * .3, 24, 16), m, g, [(r() - .5) * 1.6, (r() - .5) * .9, (r() - .5) * .6]).castShadow = false;
    let eyes = null; if (o.face) { eyes = [L.eye(g, [-.35, .2, .62], .22), L.eye(g, [.35, .2, .62], .22)];
      [-1, 1].forEach(s => { const b = mesh(new THREE.CapsuleGeometry(.05, .3, 4, 8), clay('#1d3b0f', { smooth: true }), g, [s * .35, .5, .7]); b.rotation.z = Math.PI / 2 + s * -.5; });
      const st = mesh(new THREE.TorusGeometry(.35, .06, 8, 24, Math.PI), clay('#1d3b0f', { smooth: true }), g, [0, -.15, .75]); st.rotation.z = Math.PI + .2;
      [-1, 1].forEach(s => { const mu = mesh(new THREE.TorusGeometry(.2, .05, 8, 16, Math.PI * 1.3), clay('#3a2a12', { smooth: true }), g, [s * .25, -.02, .8]); mu.rotation.z = s > 0 ? -.3 : Math.PI + .3; }); }
    g.eyes = eyes; g.mat = m; return g;
  }
  function tears(parent, eyesPos, n = 8) {
    const list = []; for (let i = 0; i < n; i++) { const d = L.drop(parent, [0, 0, 0], '#4fb8ff', .09); d.rotation.z = Math.PI; d.userData = { e: eyesPos[i % eyesPos.length], o: i / n }; list.push(d); }
    return t => list.forEach(d => { const k = (t * 1.3 + d.userData.o) % 1; const e = d.userData.e; d.position.set(e[0] + Math.sign(e[0]) * k * .25, e[1] - k * 1.6, e[2] + .1); d.scale.setScalar(1 - k * .3); });
  }

  return [
    { // 0: angry onion vs crying blob
      sky: KITCHEN, floor: '#e9d9b8', cam: { p: [0, 2.7, 12.5], l: [0, 1.4, 0], d: .12 },
      build(root) { const o = onion(root, [1.4, 0, 0]); o.g.rotation.y = -.5; const b = blob(root, { pos: [-1.4, 0, .3], mouth: 'open' }); b.g.rotation.y = .5;
        const tr = tears(b.bodyG, [[-.36, .3, .8], [.36, .3, .8]]);
        return (lt, t) => { o.body.rotation.z = Math.sin(t * 4) * .06; o.g.position.y = Math.abs(Math.sin(t * 4)) * .12; o.eyes.forEach(e => e.look(-.5, 0));
          b.idle(t * 2, 2); b.blink(t); b.look(.4, -.2); b.armL.rotation.z = -.4 - Math.abs(Math.sin(t * 6)) * .3; b.armR.rotation.z = .4 + Math.abs(Math.sin(t * 6)) * .3; tr(t); }; }
    },
    { // 1: chemical security system (siren)
      sky: ['#3a0d0d', '#a3302a'], floor: '#e9d9b8', cam: { p: [0, 2.6, 8.4], l: [0, 1.6, 0], d: .2 },
      build(root, _, ctx) { const o = onion(root, [0, 0, 0]);
        const siren = group(o.body, [0, 1.55, 0]); mesh(new THREE.CylinderGeometry(.35, .38, .18, 24), clay('#333'), siren);
        const dome = mesh(S(.32, 24, 16), clay('#ff3030', { emissive: '#ff0000', ei: 1, opacity: .9, unique: true }), siren, [0, .15, 0], [1, 1.1, 1]);
        const pl = new THREE.PointLight('#ff2a2a', 0, 9); pl.position.set(0, .6, 0); siren.add(pl);
        return (lt, t) => { const on = (t * 3 % 1) < .5; dome.material.emissiveIntensity = on ? 2.2 : .2; pl.intensity = on ? 30 : 0;
          o.g.rotation.y = Math.sin(t * 1.5) * .3; o.eyes.forEach(e => e.look(Math.sin(t * 3) * .6, 0)); siren.rotation.y = t * 6; }; }
    },
    { // 2: knife cuts, halves split
      sky: KITCHEN, floor: '#c8935c', cam: { p: [5.2, 3.4, 8], l: [0, 1.3, 0], d: .12 },
      build(root) {
        mesh(new THREE.BoxGeometry(5.5, .3, 3.2), clay('#b07a45'), root, [0, .15, 0]);
        const halves = [-1, 1].map(s => { const h = group(root, [0, .3, 0]); const inner = group(h, [0, 1.0, 0]); inner.rotation.y = s > 0 ? 0 : Math.PI;
          mesh(onionGeo(true), clay('#c98bd8'), inner); const face = mesh(new THREE.CircleGeometry(1.02, 40), clay('#f4ecf7'), inner, [0, -.05, 0]); face.rotation.y = Math.PI / 2 * -1; face.scale.y = 1.05;
          for (let i = 1; i < 5; i++) { const ring = mesh(new THREE.RingGeometry(i * .2, i * .2 + .025, 40), clay('#d7bfe0'), inner, [0, -.05, .001 * i]); ring.rotation.y = -Math.PI / 2; ring.position.x = -.002 * i; }
          return h; });
        const kn = knife(root, [0, 4, .2]); kn.rotation.z = 0;
        const bits = [], r = rng(4); for (let i = 0; i < 24; i++) { const b = mesh(S(.07, 8, 6), clay(i % 2 ? '#ff5c5c' : '#5c9dff', { emissive: i % 2 ? '#ff2020' : '#2060ff', ei: .5 }), root); b.userData = { v: new THREE.Vector3((r() - .5) * 2, 1 + r() * 2, (r() - .5) * 1.5), p: r() }; bits.push(b); }
        return (lt, t) => { const cut = ease((lt - .3) / .5); kn.position.y = lerp(4, 1.0, cut); kn.rotation.y = Math.PI / 2;
          const sp = ease((lt - .9) / .6); halves.forEach((h, i) => { h.position.x = (i ? 1 : -1) * sp * .9; h.rotation.z = (i ? -1 : 1) * sp * .35; });
          bits.forEach(b => { const k = clamp(lt - .9, 0, 3); b.visible = k > 0; const u = b.userData; b.position.set(u.v.x * k * .8 + Math.sin(t * 3 + u.p * 9) * .2, 1.6 + u.v.y * k * .7, u.v.z * k * .5 + .4); }); };
      }
    },
    { // 3: the villain gas
      sky: GREEN, floor: null, cam: { p: [0, .5, 10], l: [0, .4, 0], d: .18 },
      build(root) { const v = gas(root, [0, .3, 0], 3, { face: true }); v.scale.setScalar(1.15); const pu = [1, 2, 3, 4].map(i => gas(root, [0, 0, -2], i + 10)); const bub = bubbles(root, 8, 5, [8, 8, -4]);
        return (lt, t) => { v.position.y = .3 + Math.sin(t * 2) * .15; v.rotation.y = Math.sin(t * 1.2) * .3; v.rotation.z = Math.sin(t * 1.7) * .08; v.eyes.forEach(e => e.look(Math.sin(t * 1.2) * -.3, -.1));
          pu.forEach((p, i) => { const a = t * .6 + i * 1.57; p.position.set(Math.cos(a) * 2.4, -1.5 + ((t * .6 + i) % 4), -2 + Math.sin(a)); p.scale.setScalar(.5); }); bub(t); }; }
    },
    { // 4: gas into eyes -> tears
      sky: BLUE, floor: null, cam: { p: [0, 1.75, 4.6], l: [0, 1.65, 0], d: .2 },
      build(root) { const b = blob(root, { mouth: 'open', brows: true }); b.brows.forEach((x, i) => x.rotation.z = Math.PI / 2 + (i ? .35 : -.35));
        const tr = tears(b.bodyG, [[-.4, .3, .8], [.4, .3, .8], [-.3, .3, .8], [.3, .3, .82]], 14);
        const wisps = [0, 1, 2].map(i => gas(root, [0, 0, 0], i + 20)); wisps.forEach(w => w.scale.setScalar(.35));
        return (lt, t) => { b.idle(t * 2, 1.5); b.blink(t, .9); b.look(Math.sin(t * 8) * .1, .2); tr(t);
          wisps.forEach((w, i) => { const k = ((lt * .5 + i / 3) % 1); w.position.set(lerp(-2.5 + i, 0, k), lerp(.2, 1.7, k), lerp(1, 1.6, k)); w.scale.setScalar(.35 * (1 - k)); }); }; }
    },
    { // 5: pro tip - fridge + sharp knife
      sky: ['#0f3b46', '#5fc3cf'], floor: '#e9e4da', cam: { p: [0, 2.8, 13], l: [0, 1.7, 0], d: .12 },
      build(root) {
        const fr = group(root, [-1.3, 0, 0]); const white = clay('#f4f6f8', { rough: .5 });
        mesh(new THREE.BoxGeometry(2.2, 3.6, 1.8), white, fr, [0, 1.8, -.2]);
        mesh(new THREE.BoxGeometry(1.9, 3.3, .1), clay('#bfe6ff', { emissive: '#bfe6ff', ei: .5 }), fr, [0, 1.8, .66]);
        const door = group(fr, [1.1, 0, .7]); mesh(new THREE.BoxGeometry(.12, 3.6, 2.2), white, door, [0, 1.8, 1.1]); door.rotation.y = .25;
        const o = onion(fr, [0, .45, .5], { angry: false }); o.g.scale.setScalar(.7);
        const frost = [], r = rng(2); for (let i = 0; i < 16; i++) frost.push(mesh(S(.04, 6, 4), clay('#ffffff', { emissive: '#ffffff', ei: 1 }), fr, [(r() - .5) * 1.6, .7 + r() * 2.6, .6]));
        const kn = knife(root, [1.7, 2.6, .5]); kn.rotation.z = -1.2; kn.scale.setScalar(.75);
        const spark = mesh(new THREE.OctahedronGeometry(.18), clay('#ffffff', { emissive: '#ffffff', ei: 2 }), root, [1.4, 2.0, .9]);
        return (lt, t) => { o.g.position.x = Math.sin(t * 40) * .03; o.eyes.forEach(e => e.look(.4, 0)); o.mouth.rotation.z = 0;
          frost.forEach((f, i) => f.position.y = .7 + ((i * .17 + t * .3) % 2.6)); kn.rotation.z = -1.2 + Math.sin(t * 2) * .1;
          spark.scale.setScalar(Math.abs(Math.sin(t * 5)) * 1.2 + .2); spark.rotation.y = t * 3; }; }
    },
    { // 6: onion wins
      sky: KITCHEN, floor: '#e9d9b8', cam: { p: [-.2, 2.8, 13], l: [-.2, 1.3, 0], d: .12 },
      build(root) { const o = onion(root, [1.1, 0, 0], { grin: true }); const b = blob(root, { pos: [-1.6, 0, .6], mouth: 'open' });
        b.g.rotation.set(0, .3, 1.35); b.g.position.y = .95;
        const tr = tears(b.bodyG, [[-.36, .3, .8], [.36, .3, .8]]);
        const belt = mesh(new THREE.TorusGeometry(1.08, .12, 10, 40), clay('#ffcc33', { metal: .6, rough: .3 }), o.body, [0, -.3, 0]); belt.rotation.x = Math.PI / 2;
        const plate = mesh(new THREE.CylinderGeometry(.35, .35, .08, 24), clay('#ffd84a', { metal: .7, rough: .3 }), o.body, [0, -.3, 1.12]); plate.rotation.x = Math.PI / 2;
        return (lt, t) => { o.g.position.y = Math.abs(Math.sin(t * 4)) * .35; o.g.rotation.y = Math.sin(t * 2) * .4 - .3; o.eyes.forEach(e => e.look(-.4, -.2));
          b.blink(t); b.look(Math.sin(t * 5) * .5, Math.cos(t * 5) * .4); b.armL.rotation.z = -.3 + Math.sin(t * 3) * .1; tr(t); }; }
    }
  ];
};
