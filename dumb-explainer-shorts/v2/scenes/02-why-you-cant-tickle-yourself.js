// Why can't you tickle yourself?
export default (L) => {
  const { THREE, mesh, S, group, clay, glossy, blob, bubbles, rng, ease, easeIO, back, clamp, lerp } = L;
  const BLUE = ['#123a6b', '#3f7cc0'], PINK = ['#3a1747', '#a04c8c'], TEAL = ['#0f3b46', '#2f8f9a'];
  const CAM = { p: [0, 2.4, 9.2], l: [0, 1.4, 0], d: .2 };

  function brain(parent, pos, o = {}) {
    const g = group(parent, pos), r = rng(o.seed || 4), m = clay('#f29bb1');
    [-1, 1].forEach(side => {
      for (let i = 0; i < 34; i++) {
        const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1) * .9;
        const v = new THREE.Vector3(Math.sin(ph) * Math.cos(th) * .55, Math.cos(ph) * .75, Math.sin(ph) * Math.sin(th) * 1.0);
        v.x = Math.abs(v.x) * side + side * .5;
        const b = mesh(S(.32 + r() * .12, 18, 14), m, g, [v.x, v.y, v.z], [1, .55, 1.25]); b.rotation.set(r() * 3, r() * 3, r() * 3);
      }
      mesh(S(1, 36, 28), m, g, [side * .52, 0, 0], [.55, .78, 1.02]);
    });
    mesh(new THREE.CylinderGeometry(.2, .14, .7, 14), clay('#e88aa0'), g, [0, -.85, -.25]);
    let eyes = null;
    if (o.eyes) eyes = [eye2(g, -.42), eye2(g, .42)];
    function eye2(gg, x) { return L.eye(gg, [x, .1, 1.08], .28); }
    g.eyes = eyes; return g;
  }
  function pulses(parent, n, seed, color = '#7fe7ff') {
    const r = rng(seed), list = [];
    const m = clay(color, { emissive: color, ei: 1.2, smooth: true });
    for (let i = 0; i < n; i++) { const p = mesh(S(.07, 10, 8), m, parent); p.castShadow = false; p.userData = { a: r() * 6.28, b: r() * 6.28, s: 1 + r() * 2 }; list.push(p); }
    return t => list.forEach(p => { const u = p.userData; const a = u.a + t * u.s, b = u.b + t * u.s * .7;
      p.position.set(Math.cos(a) * 1.05, Math.sin(b) * .75, Math.sin(a) * 1.1 + .1); });
  }
  function envelope(parent) {
    const g = group(parent); mesh(new THREE.BoxGeometry(.7, .45, .08), clay('#ffd21a'), g);
    const f = mesh(new THREE.ConeGeometry(.42, .3, 4), clay('#f2b705'), g, [0, .07, .05]); f.rotation.set(Math.PI / 2, Math.PI / 4, 0); f.scale.set(1.15, 1, .1);
    return g;
  }

  return [
    { // 0: pokes self, unimpressed
      sky: BLUE, cam: CAM,
      build(root) { const b = blob(root, { mouth: 'flat', brows: true }); const bub = bubbles(root);
        return (lt, t) => { b.idle(t); b.blink(t); b.look(.15, -.35); bub(t);
          const poke = Math.abs(Math.sin(t * 5)); b.armR.rotation.z = lerp(.4, 1.25, poke); b.armR.rotation.x = -1.1;
          b.armL.rotation.z = -.35; b.g.rotation.y = Math.sin(t * .6) * .25; }; }
    },
    { // 1: brain predicting
      sky: PINK, floor: null, cam: { p: [0, .4, 9.5], l: [0, .2, 0], d: .18 },
      build(root) { const br = brain(root, [0, 0, 0]); const pu = pulses(br, 26, 3); const bub = bubbles(root, 10, 3, [8, 8, -3]);
        return (lt, t) => { br.rotation.y = Math.sin(t * .7) * .5; br.position.y = Math.sin(t * 2) * .08; pu(t); bub(t - 4); }; }
    },
    { // 2: spoiler envelope brain -> hand
      sky: PINK, floor: null, cam: { p: [0, .4, 12], l: [0, .3, 0], d: .1 },
      build(root) {
        const br = brain(root, [-.8, 1.6, 0], { eyes: true }); br.scale.setScalar(.8);
        const hand = group(root, [.9, -1.4, 0]); hand.scale.setScalar(.85); const hm = clay('#f3b48d');
        mesh(S(.55, 28, 20), hm, hand, [0, 0, 0], [1, 1.1, .55]);
        [-.33, -.11, .11, .33].forEach((x, i) => mesh(new THREE.CapsuleGeometry(.11, .45 + (i == 1 || i == 2 ? .1 : 0), 6, 10), hm, hand, [x, .72, 0]));
        mesh(new THREE.CapsuleGeometry(.12, .35, 6, 10), hm, hand, [-.6, .05, .1]).rotation.z = .9;
        const envs = [0, 1, 2].map(() => envelope(root));
        return (lt, t) => { br.rotation.y = .35; br.position.y = 1.6 + Math.sin(t * 2) * .06; hand.rotation.z = Math.sin(t * 3) * .1;
          br.eyes.forEach(e => e.look(.5, -.4));
          envs.forEach((e, i) => { const k = ((lt * .7 + i / 3) % 1); const a = new THREE.Vector3(-.6, 1.3, .3), b = new THREE.Vector3(.9, -.7, .3);
            e.position.lerpVectors(a, b, easeIO(k)); e.position.y += Math.sin(k * Math.PI) * 1.2; e.position.z += 1.2;
            e.rotation.z = -k * 6.28; e.scale.setScalar(Math.sin(k * Math.PI) * 1.1 + .1); }); };
      }
    },
    { // 3: volume knob turning down
      sky: TEAL, cam: { p: [0, 2.6, 12], l: [0, 1.4, 0], d: .15 },
      build(root) {
        const box = mesh(new THREE.BoxGeometry(4.2, 2.6, 1.2), clay('#3b3f4a'), root, [0, 1.3, 0]);
        const knob = group(root, [-.9, 1.4, .62]); knob.rotation.x = Math.PI / 2;
        mesh(new THREE.CylinderGeometry(.75, .82, .45, 40), clay('#e8e4da'), knob, [0, .2, 0]);
        mesh(new THREE.BoxGeometry(.14, .12, .6), clay('#e63946'), knob, [0, .45, -.38]);
        const bars = [0, 1, 2, 3, 4].map(i => mesh(new THREE.BoxGeometry(.28, 1, .25), clay(['#3ddc84', '#3ddc84', '#ffd21a', '#ff9f1c', '#ff4d4d'][i], { emissive: ['#3ddc84', '#3ddc84', '#ffd21a', '#ff9f1c', '#ff4d4d'][i], ei: .35 }), root, [.55 + i * .36, 1, .72]));
        return (lt, t) => { const k = easeIO((lt - .4) / 2.2); knob.rotation.y = lerp(-2.2, 2.0, k) + Math.sin(t * 7) * .06; box.rotation.y = Math.sin(t * .9) * .12; knob.position.x = -.9 + Math.sin(t * .9) * .05;
          bars.forEach((b, i) => { const on = (1 - k) * 5 > i ? 1 : .08; const h = (.3 + i * .25) * on * (1 + Math.sin(t * 9 + i) * .12) + .02; b.scale.y = h; b.position.y = .4 + h / 2; }); };
      }
    },
    { // 4: friend tickles, blob loses it
      sky: BLUE, cam: { p: [0, 2.8, 13], l: [0, 1.4, 0], d: .12 },
      build(root) { const a = blob(root, { pos: [-1.2, 0, 0], mouth: 'open' }); const f = blob(root, { pos: [1.5, 0, -.2], color: '#b48cff', mouth: 'smile', iris: '#3ba3ff' });
        f.g.rotation.y = -.7; a.g.rotation.y = .3; const bub = bubbles(root, 10, 6);
        return (lt, t) => { a.idle(t * 3, 3); a.blink(t, 1.1); a.g.position.y = Math.abs(Math.sin(t * 9)) * .25; a.g.rotation.z = Math.sin(t * 13) * .12;
          a.armL.rotation.z = -1.8 - Math.sin(t * 12) * .4; a.armR.rotation.z = 1.8 + Math.sin(t * 12) * .4; a.look(Math.sin(t * 7) * .4, .3);
          f.idle(t); f.look(-.6, 0); f.armL.rotation.z = -1.4 + Math.sin(t * 22) * .35; f.armL.rotation.x = -.6; f.armR.rotation.z = .4; bub(t); }; }
    },
    { // 5: robot with tiny delay
      sky: TEAL, cam: { p: [.2, 2.8, 13], l: [.2, 1.5, 0], d: .12 },
      build(root) {
        const b = blob(root, { pos: [-1.4, 0, 0], mouth: 'open' }); b.g.rotation.y = .4;
        const rb = group(root, [1.8, 0, -.3]); rb.rotation.y = -.6; const met = clay('#aab3c2', { rough: .45 });
        mesh(new THREE.BoxGeometry(1.3, 1.5, 1), met, rb, [0, 1.1, 0]);
        const head = group(rb, [0, 2.3, 0]); mesh(new THREE.BoxGeometry(1, .8, .8), met, head);
        const lamp = mesh(S(.12, 14, 10), clay('#ff3b3b', { emissive: '#ff0000', ei: 1, unique: true }), head, [0, .75, 0]);
        mesh(new THREE.CylinderGeometry(.03, .03, .35, 8), met, head, [0, .5, 0]);
        [-.22, .22].forEach(x => mesh(new THREE.CylinderGeometry(.13, .13, .1, 18), clay('#7fe7ff', { emissive: '#3fd0ff', ei: 1 }), head, [x, .05, .42]).rotation.x = Math.PI / 2);
        const arm = group(rb, [-.75, 1.5, 0]); mesh(new THREE.BoxGeometry(.22, .22, 1.3), met, arm, [0, 0, .55]);
        const claw = group(arm, [0, 0, 1.25]); [-1, 1].forEach(s => mesh(new THREE.BoxGeometry(.08, .3, .08), clay('#5d6675'), claw, [s * .1, 0, .1]));
        [-.35, .35].forEach(x => mesh(new THREE.BoxGeometry(.35, .6, .5), met, rb, [x, .3, 0]));
        return (lt, t) => { b.idle(t * 2, 2); b.blink(t, 1.3); b.g.position.y = Math.abs(Math.sin(t * 8)) * .18; b.look(.6, .1);
          b.armL.rotation.z = -1.3 - Math.sin(t * 10) * .3; b.armR.rotation.z = 1.3 + Math.sin(t * 10) * .3;
          head.rotation.z = Math.sin(t * 1.5) * .15; lamp.material.emissiveIntensity = (t * 2 % 1) < .5 ? 1.5 : .1;
          arm.rotation.y = -.5 + Math.sin(t * 2) * .1; arm.rotation.x = Math.sin(t * 18) * .12; claw.rotation.z = Math.sin(t * 25) * .5; };
      }
    },
    { // 6: smug spoiler-machine brain
      sky: PINK, floor: null, cam: { p: [0, .4, 10], l: [0, .2, 0], d: .18 },
      build(root) { const br = brain(root, [0, 0, 0], { eyes: true, seed: 9 }); const pu = pulses(br, 20, 5, '#ffd21a');
        const mouth = mesh(new THREE.TorusGeometry(.28, .06, 10, 24, Math.PI), clay('#6a1a2a', { smooth: true }), br, [0, -.35, 1.05]); mouth.rotation.z = Math.PI;
        const env = [0, 1, 2, 3].map(() => envelope(root)); const bub = bubbles(root, 9, 11, [8, 8, -3]);
        return (lt, t) => { br.rotation.y = Math.sin(t * 1.2) * .3; br.rotation.z = Math.sin(t * 2.4) * .06; pu(t); bub(t);
          br.eyes.forEach(e => { e.look(Math.sin(t * 1.2) * -.3, .05); e.scale.y = .75; });
          env.forEach((e, i) => { const a = t * 1.4 + i * 1.57; e.position.set(Math.cos(a) * 2.1, Math.sin(a * 2) * .4 + .2, Math.sin(a) * 1.4); e.rotation.y = -a; }); };
      }
    }
  ];
};
