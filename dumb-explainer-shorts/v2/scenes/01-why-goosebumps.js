// Why do you get goosebumps?
export default (L) => {
  const { THREE, mesh, S, group, clay, glossy, blob, bubbles, rng, ease, back, clamp, lerp } = L;
  const NIGHT = ['#10294f', '#2a5e9c'], DUSK = ['#1d3d6e', '#5b86c2'];

  // bumps spread over a blob body
  function addBumps(bodyG, mat, n = 70, seed = 3) {
    const r = rng(seed), list = [];
    for (let i = 0; i < n; i++) {
      const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1);
      const v = new THREE.Vector3(Math.sin(ph) * Math.cos(th), Math.cos(ph) * 1.18, Math.sin(ph) * Math.sin(th) * .95);
      if (v.z > .55 && v.y > .1 && Math.abs(v.x) < .7) continue; // keep the face clear
      const b = mesh(S(.07, 10, 8), mat, bodyG, [v.x, v.y, v.z]); b.userData.d = r();
      list.push(b);
    }
    return k => list.forEach(b => b.scale.setScalar(clamp(k * 1.4 - b.userData.d * .4)));
  }

  // a skin slab with hairs + tiny muscles; state k: 0 relaxed -> 1 hairs up
  function skinSlab(root) {
    const g = group(root, [0, 0, 0]);
    mesh(new THREE.BoxGeometry(6, .9, 3.2), clay('#f1a98a'), g, [0, .45, 0]);
    mesh(new THREE.BoxGeometry(6.02, .5, 3.22), clay('#e47f74'), g, [0, -.2, 0]);
    const hairs = [];
    for (let i = 0; i < 4; i++) {
      const x = -2.1 + i * 1.4;
      const piv = group(g, [x, .9, 1.35]);
      mesh(new THREE.CapsuleGeometry(.09, .55, 6, 10), clay('#5a3420'), g, [x, .5, 1.62], [1, 1, .4]);
      mesh(new THREE.CylinderGeometry(.05, .08, 2.3, 10), clay('#3b2416'), piv, [0, 1.15, 0]);
      const bump = mesh(S(.33, 24, 16), clay('#f1a98a'), g, [x, .9, 1.35], [1, .01, 1]);
      const musPiv = group(g, [x + .42, .45, 1.63]);
      const mus = mesh(new THREE.CapsuleGeometry(.11, .5, 6, 12), clay('#d63a3a'), musPiv, [0, 0, 0], [1, 1, .5]);
      musPiv.rotation.z = 1.0;
      hairs.push({ piv, bump, mus, musPiv });
    }
    g.set = (k, t) => hairs.forEach((h, i) => {
      const kk = clamp(k * 1.3 - i * .1);
      h.piv.rotation.z = lerp(-1.05, -.05, back(kk)) + Math.sin(t * 9 + i) * .03 * kk;
      h.bump.scale.y = lerp(.01, .55, kk);
      h.mus.scale.set(1 + kk * .45, 1 - kk * .4, 1 + kk * .45);
      h.mus.material = kk > .3 ? clay('#ff4d4d', { emissive: '#ff2020', ei: .25 }) : clay('#d63a3a');
    });
    return g;
  }

  // furry ape
  function ape(root, pos, seed = 11) {
    const g = group(root, pos);
    const body = group(g, [0, 1.4, 0]);
    mesh(S(1.1, 40, 30), clay('#6b4226'), body, [0, 0, 0], [1, 1.1, .95]);
    mesh(S(.62, 32, 24), clay('#d9a77c'), body, [0, .25, .68], [1, .9, .5]);
    L.eye(body, [-.25, .45, .95], .2); L.eye(body, [.25, .45, .95], .2);
    mesh(S(.14, 16, 12), clay('#2a1a10'), body, [0, .1, 1.04], [1.4, .8, .6]);
    [-1, 1].forEach(s => mesh(S(.24, 20, 16), clay('#d9a77c'), body, [s * 1.08, .45, 0], [.5, 1, 1]));
    const fur = [], r = rng(seed), furMat = clay('#5a361f');
    for (let i = 0; i < 260; i++) {
      const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1);
      const n = new THREE.Vector3(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th));
      if (n.z > .45 && n.y > -.35) continue;
      const f = mesh(new THREE.ConeGeometry(.07, .5, 6), furMat, body, [n.x * 1.05, n.y * 1.15, n.z]);
      f.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); f.userData.n = n; f.castShadow = false;
      fur.push(f);
    }
    const legs = [-1, 1].map(s => mesh(new THREE.CapsuleGeometry(.22, .4, 6, 12), clay('#6b4226'), g, [s * .5, .35, 0]));
    g.puff = k => fur.forEach(f => { f.scale.set(1, 1 + k * 1.1, 1); f.position.copy(f.userData.n).multiply(new THREE.Vector3(1.05, 1.15, 1)).addScaledVector(f.userData.n, .25 * k * 1.6 * .5); });
    g.body = body; return g;
  }

  return [
    { // 0: shivering blob, bumps pop
      sky: NIGHT, cam: { p: [0, 2.4, 9.2], l: [0, 1.4, 0], d: .25 },
      build(root) {
        const b = blob(root, { mouth: 'open' }); const bumps = addBumps(b.bodyG, b.mat);
        const snow = [], r = rng(5);
        for (let i = 0; i < 40; i++) { const s = mesh(S(.06, 8, 6), clay('#ffffff', { emissive: '#ffffff', ei: .4 }), root); s.userData = { x: (r() - .5) * 8, y: r() * 6, z: (r() - .5) * 4 - 1, v: .5 + r() * .6 }; snow.push(s); }
        return (lt, t) => {
          b.idle(t); b.g.position.x = Math.sin(t * 55) * .04; b.look(Math.sin(t * 1.3) * .3, .05); b.blink(t);
          b.armL.rotation.z = -1.2 + Math.sin(t * 40) * .08; b.armR.rotation.z = 1.2 - Math.sin(t * 40) * .08;
          b.armL.rotation.x = b.armR.rotation.x = -.9;
          bumps(ease((lt - .6) / 1.2));
          snow.forEach(s => { const u = s.userData; s.position.set(u.x + Math.sin(t + u.y) * .2, 6 - ((u.y + t * u.v) % 6), u.z); });
        };
      }
    },
    { // 1: skin slab, tiny muscle pulses
      sky: DUSK, floor: null, cam: { p: [0, 2.0, 8.2], l: [0, .6, 1], d: .25 },
      build(root) { const s = skinSlab(root); return (lt, t) => { s.set(Math.max(0, Math.sin(t * 5)) * .12, t); s.rotation.y = Math.sin(t * .5) * .15; }; }
    },
    { // 2: hairs stand up
      sky: DUSK, floor: null, cam: { p: [1.2, 2.3, 8.2], l: [0, .9, 1], d: .2 },
      build(root) { const s = skinSlab(root); return (lt, t) => { s.set(ease((lt - .5) / 1.6), t); s.rotation.y = -.2 + Math.sin(t * .5) * .1; }; }
    },
    { // 3: furry ancestor
      sky: ['#2a6aa3', '#8cc4e8'], floor: '#cdb98f', cam: { p: [0, 2.5, 9.6], l: [0, 1.5, 0], d: .2 },
      build(root) {
        const a = ape(root, [0, 0, 0]); const bub = bubbles(root);
        [[-3, -3], [3.2, -4], [-2, -6]].forEach(([x, z], i) => { const tr = group(root, [x, 0, z]); mesh(new THREE.CylinderGeometry(.18, .25, 2.4, 12), clay('#7a5233'), tr, [0, 1.2, 0]); L.cloud(tr, [0, 2.8, 0], '#4fa84a', 1.2, i + 3); });
        return (lt, t) => { a.body.position.y = 1.4 + Math.abs(Math.sin(t * 3)) * .15; a.rotation.y = Math.sin(t * .8) * .3; a.puff(0); bub(t); };
      }
    },
    { // 4: puff up, predator backs off
      sky: ['#2a6aa3', '#8cc4e8'], floor: '#cdb98f', cam: { p: [0.6, 3.0, 14.5], l: [0.6, 1.6, 0], d: .15 },
      build(root) {
        const a = ape(root, [-1.1, 0, 0]);
        const w = group(root, [2.4, 0, .6]); w.rotation.y = -1.1;
        mesh(S(.7, 32, 24), clay('#8d8f99'), w, [0, .8, 0], [1.3, .85, .8]);
        const head = group(w, [.85, 1.2, 0]); mesh(S(.45, 28, 20), clay('#8d8f99'), head);
        mesh(new THREE.ConeGeometry(.22, .45, 12), clay('#8d8f99'), head, [.4, -.05, 0]).rotation.z = -Math.PI / 2;
        [-1, 1].forEach(s => mesh(new THREE.ConeGeometry(.13, .35, 10), clay('#7a7c86'), head, [-.05, .45, s * .2]));
        const we = [L.eye(head, [.2, .15, .28], .13), L.eye(head, [.2, .15, -.28], .13)]; we.forEach(e => e.rotation.y = Math.PI / 2);
        [[-.5, .3], [.5, .3], [-.5, -.3], [.5, -.3]].forEach(([x, z]) => mesh(new THREE.CapsuleGeometry(.1, .35, 4, 8), clay('#8d8f99'), w, [x, .3, z]));
        return (lt, t) => {
          const k = back((lt - .4) / .9); a.puff(k); a.scale.setScalar(1 + k * .18); a.body.position.y = 1.4 + Math.sin(t * 20) * .02 * k;
          const run = ease((lt - 1.6) / 1.5); w.position.x = 2.4 + run * 3; w.rotation.y = -1.1 + Math.min(1, run * 3) * Math.PI;
          w.position.y = Math.abs(Math.sin(t * 14)) * .15 * Math.min(1, run * 4); head.rotation.z = Math.sin(t * 30) * .1;
        };
      }
    },
    { // 5: just bumps
      sky: NIGHT, cam: { p: [0, 2.3, 8.4], l: [0, 1.5, 0], d: .3 },
      build(root) {
        const b = blob(root, { mouth: 'flat', brows: true }); const bumps = addBumps(b.bodyG, b.mat, 90, 9);
        return (lt, t) => { b.idle(t); b.blink(t); b.look(Math.sin(t) * .2, -.25); bumps(.7 + Math.abs(Math.sin(t * 5)) * .3);
          const sh = ease((lt - 1.5) / .4); b.armL.rotation.z = lerp(-.35, -2.3, sh); b.armR.rotation.z = lerp(.35, 2.3, sh);
          b.bodyG.position.y += Math.sin(t * 6) * .04 * sh; b.brows.forEach((x, i) => x.rotation.z = Math.PI / 2 + (i ? -1 : 1) * .25 * sh); };
      }
    },
    { // 6: ghost fur that isn't there
      sky: ['#24164a', '#6a4fb0'], cam: { p: [0, 2.4, 9], l: [0, 1.4, 0], d: .22 },
      build(root) {
        const b = blob(root, { mouth: 'open' }); const r = rng(21), fur = [];
        const m = clay('#a58cff', { opacity: .45, smooth: true, emissive: '#7a5cff', ei: .4, unique: true });
        for (let i = 0; i < 200; i++) {
          const th = r() * 6.283, ph = Math.acos(2 * r() - 1); const n = new THREE.Vector3(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th));
          if (n.z > .5 && n.y > -.2) continue;
          const f = mesh(new THREE.ConeGeometry(.06, .55, 6), m, b.bodyG, [n.x * 1.05, n.y * 1.25, n.z]); f.castShadow = false;
          f.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); fur.push(f);
        }
        const bub = bubbles(root, 9, 8);
        return (lt, t) => { b.idle(t, 1.5); b.blink(t); b.look(Math.sin(t * 2) * .4, .2); bub(t);
          m.opacity = .15 + Math.abs(Math.sin(t * 2.5)) * .45; fur.forEach((f, i) => f.scale.y = .6 + Math.abs(Math.sin(t * 3 + i)) * .6);
          b.armL.rotation.z = -.5 - Math.abs(Math.sin(t * 4)) * .6; b.armR.rotation.z = .5 + Math.abs(Math.sin(t * 4 + 1)) * .6; };
      }
    }
  ];
};
