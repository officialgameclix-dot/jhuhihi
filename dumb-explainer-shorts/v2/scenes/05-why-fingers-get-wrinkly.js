// Why do your fingers get wrinkly in water?
export default (L) => {
  const { THREE, mesh, S, group, clay, glossy, blob, bubbles, rng, ease, easeIO, back, clamp, lerp } = L;
  const BATH = ['#0f4c6b', '#7fd0ea'], BLUE = ['#123a6b', '#3f7cc0'], DARK = ['#2a1033', '#7a3f8f'];

  // big clay hand, palm facing camera; wr(k) shows wrinkle rings on the fingertips
  function hand(parent, pos, o = {}) {
    const g = group(parent, pos); const m = clay(o.color || '#f3b48d');
    mesh(S(1, 36, 28), m, g, [0, 0, 0], [1.05, 1.15, .45]);
    mesh(new THREE.CapsuleGeometry(.45, .8, 8, 16), m, g, [0, -1.4, 0], [1, 1, .7]);
    const fingers = [], rings = [];
    [[-.72, 1.55, .9], [-.25, 1.75, 1.05], [.25, 1.72, 1.0], [.7, 1.5, .85]].forEach(([x, y, len], i) => {
      const f = group(g, [x, .9, 0]); f.rotation.z = -x * .18;
      mesh(new THREE.CapsuleGeometry(.2, len, 8, 16), m, f, [0, len / 2 + .1, 0]);
      for (let j = 0; j < 4; j++) { const r = mesh(new THREE.TorusGeometry(.2, .035, 6, 20, Math.PI * 1.2), clay('#d98b6a'), f, [0, len - .05 - j * .12, .02]); r.rotation.z = -Math.PI * .1; r.castShadow = false; rings.push(r); }
      fingers.push(f);
    });
    const th = group(g, [-.95, -.1, .1]); th.rotation.z = .9; mesh(new THREE.CapsuleGeometry(.22, .7, 8, 16), m, th, [0, .45, 0]);
    g.fingers = fingers; g.wr = k => rings.forEach((r, i) => { r.scale.setScalar(clamp(k * 1.4 - (i % 4) * .1)); r.visible = k > .02; });
    g.wr(o.wr ?? 0); return g;
  }
  function tub(parent, pos) {
    const g = group(parent, pos); const w = clay('#ffffff', { rough: .35, smooth: true });
    mesh(new THREE.CapsuleGeometry(1.25, 2.4, 10, 24), w, g, [0, .9, 0], [1, .55, .9]).rotation.z = Math.PI / 2;
    const water = mesh(new THREE.BoxGeometry(3.8, .1, 1.8), glossy('#56c2f0', { opacity: .85, unique: true }), g, [0, 1.45, 0]);
    [-1.4, 1.4].forEach(x => mesh(new THREE.CapsuleGeometry(.12, .2, 4, 8), clay('#d8b26a', { metal: .5, rough: .3 }), g, [x, .15, .5]));
    return { g, water };
  }

  return [
    { // 0: blob in the bath, wrinkly hand up
      sky: BATH, floor: '#dfeef5', cam: { p: [0, 3.2, 11.5], l: [0, 2, 0], d: .12 },
      build(root) { const b = blob(root, { pos: [0, 1.55, -.3], mouth: 'open' }); const T = tub(root, [0, 0, .4]);
        const fo = [], r = rng(6); for (let i = 0; i < 22; i++) fo.push(mesh(S(.15 + r() * .2, 14, 10), clay('#ffffff', { smooth: true, rough: .4 }), T.g, [(r() - .5) * 3.4, 1.55 + r() * .15, (r() - .5) * 1.6]));
        const h = hand(b.bodyG, [1.6, 1.2, .3], { wr: 1 }); h.scale.setScalar(.38); h.rotation.z = -.3;
        const bub = bubbles(root, 10, 4);
        return (lt, t) => { b.idle(t); b.blink(t); b.look(.6, .35); b.armR.rotation.z = 2.2; b.armL.rotation.z = -.6; h.rotation.z = -.3 + Math.sin(t * 3) * .12; bub(t);
          fo.forEach((f, i) => f.scale.setScalar(.8 + Math.sin(t * 2 + i) * .2)); }; }
    },
    { // 1: nerves doing it on purpose
      sky: DARK, floor: null, cam: { p: [0, .6, 8.5], l: [0, .6, 0], d: .18 },
      build(root) { const h = hand(root, [0, 0, 0], { wr: 0 });
        const nm = clay('#ffd21a', { emissive: '#ffb800', ei: .8 }); const pulses = [];
        h.fingers.forEach((f, i) => { const len = [.9, 1.05, 1.0, .85][i];
          const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(f.position.x * .4, -1.9, .5), new THREE.Vector3(f.position.x * .8, 0, .48), new THREE.Vector3(f.position.x, .9, .25), new THREE.Vector3(f.position.x, .9 + len, .22)]);
          mesh(new THREE.TubeGeometry(curve, 40, .045, 8), nm, h).castShadow = false;
          for (let j = 0; j < 2; j++) { const p = mesh(S(.1, 10, 8), clay('#ffffff', { emissive: '#fff3a0', ei: 2 }), h); p.userData = { c: curve, o: j / 2 }; pulses.push(p); } });
        return (lt, t) => { h.rotation.y = Math.sin(t * .8) * .25; pulses.forEach(p => p.position.copy(p.userData.c.getPoint((t * .7 + p.userData.o) % 1))); h.wr(ease((lt - 2) / 2)); }; }
    },
    { // 2: blood vessels shrink, skin wrinkles
      sky: ['#3a0d1a', '#b0455f'], floor: null, cam: { p: [0, 0, 6.5], l: [0, 0, 0], d: .2 },
      build(root) { const tip = group(root, [0, -.2, 0]); tip.rotation.z = Math.PI / 2;
        const skin = mesh(new THREE.CapsuleGeometry(1.1, 2.2, 12, 32), clay('#f3b48d', { opacity: .45, smooth: true, unique: true }), tip); skin.castShadow = false;
        const vessels = [0, 1, 2].map(i => { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(.2 * (i - 1), -1.9, 0), new THREE.Vector3(.45 * (i - 1), 0, .1), new THREE.Vector3(.2 * (i - 1), 1.6, 0)]);
          return mesh(new THREE.TubeGeometry(c, 40, .16, 12), clay('#e0243a', { emissive: '#a00010', ei: .3 }), tip); });
        const rings = []; for (let j = 0; j < 7; j++) { const r = mesh(new THREE.TorusGeometry(1.12, .07, 8, 40), clay('#d98b6a'), tip, [0, -1.2 + j * .45, 0]); r.rotation.x = Math.PI / 2; rings.push(r); }
        const bub = bubbles(root, 8, 9, [7, 7, -3]);
        return (lt, t) => { const k = easeIO((lt - .8) / 2.4); vessels.forEach(v => v.scale.set(lerp(1, .35, k), 1, lerp(1, .35, k)));
          skin.scale.set(lerp(1, .93, k), 1, lerp(1, .93, k)); rings.forEach((r, i) => { r.scale.setScalar(clamp(k * 1.3 - i * .05)); r.position.y = -1.3 + i * .45 + Math.sin(t * 2 + i) * .02; });
          tip.rotation.x = Math.sin(t * .7) * .3; bub(t); }; }
    },
    { // 3: wrinkly vs smooth (nerve damage)
      sky: BLUE, floor: null, cam: { p: [0, .6, 13.5], l: [0, .5, 0], d: .1 },
      build(root) { const a = hand(root, [-1.6, 0, 0], { wr: 1 }), b = hand(root, [1.6, 0, 0], { wr: 0 }); a.scale.setScalar(.8); b.scale.setScalar(.8);
        const gm = clay('#ffd21a', { emissive: '#ffb800', ei: .8 }), dm = clay('#555b66');
        const n1 = mesh(new THREE.CylinderGeometry(.05, .05, 2.4, 8), gm, a, [0, -.2, .5]), n2 = mesh(new THREE.CylinderGeometry(.05, .05, 2.4, 8), dm, b, [0, -.2, .5]);
        const x = group(b, [0, .3, .7]); [-1, 1].forEach(s => { const bar = mesh(new THREE.BoxGeometry(.18, 1.1, .12), clay('#ff4d4d', { emissive: '#ff2020', ei: .5 }), x); bar.rotation.z = s * .78; });
        return (lt, t) => { a.rotation.y = Math.sin(t) * .2; b.rotation.y = -Math.sin(t) * .2; gm.emissiveIntensity = .5 + Math.abs(Math.sin(t * 4)) * 1.2; x.scale.setScalar(back((lt - 1.2) / .4)); }; }
    },
    { // 4: tire treads on a wet road
      sky: ['#26313d', '#6f8aa3'], floor: '#4b5563', cam: { p: [0, 2.4, 11.5], l: [0, 1.4, 0], d: .12 },
      build(root) { const tire = group(root, [-.9, 1.3, 0]); mesh(new THREE.TorusGeometry(.9, .42, 20, 48), clay('#1f2226'), tire);
        mesh(new THREE.CylinderGeometry(.55, .55, .5, 32), clay('#b8bec7', { metal: .6, rough: .3 }), tire).rotation.x = Math.PI / 2;
        for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; const tb = mesh(new THREE.BoxGeometry(.18, .14, .7), clay('#2b2f35'), tire, [Math.cos(a) * 1.3, Math.sin(a) * 1.3, 0]); tb.rotation.z = a; }
        const pud = mesh(new THREE.CircleGeometry(2.6, 40), glossy('#5aa9e6', { opacity: .7, unique: true }), root, [0, .02, .5]); pud.rotation.x = -Math.PI / 2; pud.castShadow = false;
        const h = hand(root, [1.4, 1.7, 0], { wr: 1 }); h.scale.setScalar(.45);
        const sp = [], r = rng(3); for (let i = 0; i < 14; i++) { const d = L.drop(root, [0, 0, 0], '#7cc8ff', .07); d.userData = { a: r() * 3, v: .5 + r() }; sp.push(d); }
        return (lt, t) => { tire.rotation.z = -t * 3; tire.position.y = 1.3 + Math.abs(Math.sin(t * 6)) * .04; h.rotation.z = Math.sin(t * 2) * .15;
          sp.forEach(d => { const k = (t * d.userData.v + d.userData.a) % 1; d.position.set(-1.9 - k * 1.2, .2 + Math.sin(k * Math.PI) * 1.2, .5 + d.userData.a * .2); }); }; }
    },
    { // 5: rain tires / raisins
      sky: ['#26313d', '#6f8aa3'], floor: '#d6dde6', cam: { p: [0, 2.8, 12.5], l: [0, 1.8, 0], d: .12 },
      build(root) { const b = blob(root, { pos: [-1.2, 0, 0], mouth: 'smile' }); b.g.rotation.y = .35;
        const rai = group(root, [1.5, 1.0, .3]); rai.scale.setScalar(.8); const r = rng(12);
        mesh(S(.95, 40, 30), clay('#5b2c4f', { bump: 4 }), rai, [0, 0, 0], [1, .85, .9]);
        for (let i = 0; i < 14; i++) { const ri = mesh(new THREE.TorusGeometry(.6 + r() * .3, .06, 6, 24, 2), clay('#4a2140'), rai); ri.rotation.set(r() * 3, r() * 3, r() * 3); }
        const re = [L.eye(rai, [-.3, .25, .78], .2), L.eye(rai, [.3, .25, .78], .2)];
        L.cloud(root, [0, 4.6, -1], '#c9d3df', 1.1, 9);
        const rain = [], rr = rng(5); for (let i = 0; i < 26; i++) { const d = L.drop(root, [0, 0, 0], '#6ec6ff', .07); d.rotation.z = Math.PI; d.userData = { x: (rr() - .5) * 4, o: rr(), z: (rr() - .5) * 2 - 1 }; rain.push(d); }
        const h = hand(b.bodyG, [1.4, .9, .3], { wr: 1 }); h.scale.setScalar(.35);
        return (lt, t) => { b.idle(t); b.blink(t); b.look(.6, 0); b.armR.rotation.z = 1.9; h.rotation.z = Math.sin(t * 3) * .2;
          rai.position.y = 1.0 + Math.abs(Math.sin(t * 3)) * .25; rai.rotation.y = Math.sin(t * 1.5) * .3; re.forEach(e => e.look(-.6, 0));
          rain.forEach(d => { const k = (t * 1.1 + d.userData.o) % 1; d.position.set(d.userData.x, 4.2 - k * 4.2, d.userData.z); }); }; }
    }
  ];
};
