// Data-driven scenes: each beat's `vis` in timeline.json lists props + motion.
// vis = { sky, floor, cam, a: [[propName, {pos, s, ry, rz, anim, ...propOptions}], ...] }
export default (L, TL) => {
  const { THREE, mesh, S, group, clay, glossy, blob, rng, ease, easeIO, back, clamp, lerp } = L;
  const V3 = (a) => new THREE.Vector3(...a);

  const SKY = {
    night: ['#10294f', '#2a5e9c'], day: ['#2a6aa3', '#9ad0f0'], dusk: ['#1d3d6e', '#5b86c2'], space: ['#04081a', '#14234d'],
    pink: ['#3a1747', '#a04c8c'], teal: ['#0f3b46', '#2f8f9a'], green: ['#16331b', '#4e8a3a'], red: ['#3a0d1a', '#b0455f'],
    sunset: ['#3b1f5c', '#ff9a4d'], purple: ['#24164a', '#6a4fb0'], kitchen: ['#7a3b1d', '#e0a35c'], blue: ['#123a6b', '#3f7cc0'],
    sky: ['#3d8fd6', '#bfe6ff'], gray: ['#26313d', '#6f8aa3'], black: ['#000000', '#07091a'],
  };
  const CAM = {
    wide: { p: [0, 2.8, 13], l: [0, 1.5, 0], d: .12 }, mid: { p: [0, 2.4, 10], l: [0, 1.4, 0], d: .15 },
    close: { p: [0, 2.0, 6.8], l: [0, 1.7, 0], d: .2 }, center: { p: [0, .4, 10], l: [0, .3, 0], d: .15 },
    centerwide: { p: [0, .4, 13], l: [0, .3, 0], d: .12 }, centerclose: { p: [0, .3, 7], l: [0, .2, 0], d: .18 },
  };

  // ---------------- props ----------------
  const P = {};

  P.blob = (root, o) => {
    const b = blob(root, { mouth: o.mouth || 'smile', brows: o.brows, color: o.color, iris: o.iris });
    const act = o.act || 'idle';
    if (o.mouth === 'sad') { b.mouth('smile'); b.smileM.rotation.z = 0; b.smileM.position.y = -.12; }
    if (act === 'sit') { b.legL.rotation.x = b.legR.rotation.x = -1.4; }
    return (lt, t) => {
      b.idle(t, act === 'laugh' ? 3 : 1);
      if (o.eyes === 'closed') { b.eyeL.scale.y = b.eyeR.scale.y = .1; } else if (o.eyes === 'half') { b.eyeL.scale.y = b.eyeR.scale.y = .55; } else if (o.eyes === 'big') { b.eyeL.scale.setScalar(1.3); b.eyeR.scale.setScalar(1.3); } else b.blink(t, 2.3 + (o.seed || 0) * .4);
      b.look(...(o.look || [Math.sin(t * .9) * .25, .05]));
      const A = b.armL.rotation, B = b.armR.rotation;
      switch (act) {
        case 'yawn': { const k = Math.sin(clamp(lt / 2.2) * Math.PI); b.openM.scale.set(1.1 + k * .5, 1 + k * 2.2, .45); A.z = -.35 - k * 2.2; B.z = .35 + k * 2.2; b.eyeL.scale.y = b.eyeR.scale.y = 1 - k * .85; b.bodyG.scale.y *= 1 + k * .06; break; }
        case 'shiver': b.g.position.x += Math.sin(t * 55) * .04; A.z = -1.2; B.z = 1.2; A.x = B.x = -.9; break;
        case 'jump': b.g.position.y = Math.abs(Math.sin(t * 4)) * .7; A.z = -2.3 + Math.sin(t * 8) * .3; B.z = 2.3 - Math.sin(t * 8) * .3; break;
        case 'laugh': b.g.position.y = Math.abs(Math.sin(t * 9)) * .2; b.g.rotation.z = Math.sin(t * 13) * .1; A.z = -1.6 - Math.sin(t * 12) * .4; B.z = 1.6 + Math.sin(t * 12) * .4; break;
        case 'shrug': { const k = ease((lt - .4) / .4); A.z = lerp(-.35, -2.2, k); B.z = lerp(.35, 2.2, k); break; }
        case 'wave': B.z = 2.4 + Math.sin(t * 9) * .35; A.z = -.35; break;
        case 'point': B.z = 1.5; B.x = -.6; A.z = -.35; break;
        case 'lookup': b.look(Math.sin(t) * .3, .7); A.z = -.4; B.z = .4; break;
        case 'dizzy': b.g.rotation.z = Math.sin(t * 2.5) * .18; b.look(Math.cos(t * 6) * .5, Math.sin(t * 6) * .4); A.z = -1 + Math.sin(t * 3) * .4; B.z = 1 + Math.cos(t * 3) * .4; break;
        case 'spin': b.g.rotation.y = t * 7; A.z = -1.4; B.z = 1.4; break;
        case 'stretch': { const k = clamp(lt / 3.5); b.g.scale.set(1 - k * .55, 1 + k * 2.2, 1 - k * .55); b.g.rotation.z = Math.sin(t * 2) * .1; A.z = -.1; B.z = .1; break; }
        case 'sneeze': { const k = lt % 3.2; const pre = clamp(k / 1.2), hit = k > 1.2 && k < 1.6; b.bodyG.rotation.x = hit ? .45 : -pre * .35; b.eyeL.scale.y = b.eyeR.scale.y = hit ? .08 : 1 - pre * .5; b.mouth(hit ? 'open' : 'flat'); A.z = -.6; B.z = .6; break; }
        case 'pinch': B.z = 2.6; B.x = -1.25; A.z = -.4; b.openM.visible = false; break;
        case 'listen': B.z = 2.5; B.x = -.2; A.z = -.4; break;
        case 'eat': B.z = 2.3; B.x = -1.0 + Math.sin(t * 6) * .15; A.z = -.4; break;
        case 'sleep': b.eyeL.scale.y = b.eyeR.scale.y = .08; b.g.rotation.z = Math.sin(t * 1.5) * .05; b.bodyG.scale.y *= 1 + Math.sin(t * 1.5) * .03; break;
        case 'sit': A.z = -.6; B.z = .6; break;
        case 'stand': { const k = ease(lt / .5); b.g.position.y = lerp(-.6, 0, k); b.g.rotation.z = Math.sin(t * 2.5) * .12 * k; break; }
        case 'walk': b.g.position.y = Math.abs(Math.sin(t * 6)) * .15; b.legL.rotation.x = Math.sin(t * 6) * .6; b.legR.rotation.x = -Math.sin(t * 6) * .6; A.z = -.35; B.z = .35; A.x = -Math.sin(t * 6) * .6; B.x = Math.sin(t * 6) * .6; break;
        case 'flex': A.z = -2.2; B.z = 2.2; A.x = B.x = Math.sin(t * 4) * .2; b.g.scale.x *= 1 + Math.sin(t * 4) * .03; break;
        case 'breathe': { const k = (lt % 2.4) / 2.4; b.bodyG.scale.x *= 1 + Math.sin(k * Math.PI * 2) * .05; b.mouth(k > .5 ? 'open' : 'smile'); A.z = -.4; B.z = .4; break; }
        case 'faint': { const k = ease((lt - .8) / .8); b.g.rotation.z = k * 1.4; b.g.position.y = k * .95; break; }
        default: A.z = -.35 + Math.sin(t * 2) * .05; B.z = .35 - Math.sin(t * 2) * .05;
      }
    };
  };

  P.cat = (root, o) => {
    const c = clay(o.color || '#f2994a'), lite = clay('#ffe0bd');
    const g = group(root, [0, 1.2, 0]), front = group(g), backG = group(g);
    mesh(new THREE.CapsuleGeometry(.42, .5, 8, 16), c, front, [.35, 0, 0]).rotation.z = Math.PI / 2;
    mesh(new THREE.CapsuleGeometry(.42, .5, 8, 16), c, backG, [-.35, 0, 0]).rotation.z = Math.PI / 2;
    const head = group(front, [1.05, .35, 0]); mesh(S(.45, 32, 24), c, head); mesh(S(.24, 20, 14), lite, head, [.28, -.12, 0], [.6, .7, 1]);
    [-1, 1].forEach(s => mesh(new THREE.ConeGeometry(.15, .32, 12), c, head, [0, .42, s * .22]));
    [L.eye(head, [.33, .1, .17], .13), L.eye(head, [.33, .1, -.17], .13)].forEach(e => e.rotation.y = Math.PI / 2);
    mesh(S(.05, 8, 6), clay('#ff7aa2'), head, [.46, -.02, 0]);
    const legs = [];
    [[.6, front], [-.6, backG]].forEach(([x, par]) => [-1, 1].forEach(s => { const l = group(par, [x, -.3, s * .22]); mesh(new THREE.CapsuleGeometry(.11, .4, 6, 10), c, l, [0, -.25, 0]); legs.push(l); }));
    const tail = new THREE.CatmullRomCurve3([V3([-.8, 0, 0]), V3([-1.3, .3, 0]), V3([-1.5, .9, 0]), V3([-1.3, 1.3, 0])]);
    mesh(new THREE.TubeGeometry(tail, 20, .09, 8), c, backG);
    return (lt, t) => {
      if (o.act === 'fall') {
        const k1 = easeIO((lt - .5) / .8), k2 = easeIO((lt - 1.0) / .8);
        front.rotation.x = Math.PI * (1 - k1); backG.rotation.x = Math.PI * (1 - k2);
        g.position.y = 4.5 - ease(lt / 2.4) * 3.3; legs.forEach(l => l.rotation.z = Math.sin(t * 9) * .3 * (1 - k2));
      } else if (o.act === 'arch') { g.position.y = 1.2 + Math.sin(t * 3) * .1; front.rotation.z = -.15; backG.rotation.z = .15; legs.forEach((l, i) => l.rotation.z = (i < 2 ? -.4 : .4)); }
      else { g.position.y = 1.2 + Math.abs(Math.sin(t * 2)) * .05; head.rotation.z = Math.sin(t * 1.5) * .1; }
    };
  };

  P.bird = (root, o) => {
    const c = clay(o.color || '#4aa3ff'), g = group(root, [0, 0, 0]);
    mesh(S(.7, 32, 24), c, g, [0, .9, 0], [1.1, 1, .9]);
    mesh(S(.45, 24, 16), clay('#ffe9a8'), g, [.25, .75, .3], [1, 1.1, .7]);
    const head = group(g, [.55, 1.55, 0]); mesh(S(.42, 28, 20), c, head);
    mesh(new THREE.ConeGeometry(.12, .4, 12), clay('#ffb020'), head, [.48, -.05, 0]).rotation.z = -Math.PI / 2;
    const eyes = [L.eye(head, [.25, .12, .3], .13), L.eye(head, [.25, .12, -.3], .13)]; eyes.forEach(e => e.rotation.y = .9);
    const wing = mesh(S(.5, 20, 14), clay(o.color2 || '#2f7fd6'), g, [-.15, .95, .55], [1.1, .6, .25]);
    mesh(new THREE.ConeGeometry(.3, .7, 4), clay(o.color2 || '#2f7fd6'), g, [-.85, .9, 0]).rotation.z = Math.PI / 2;
    const toes = [];
    [-1, 1].forEach(s => { mesh(new THREE.CylinderGeometry(.04, .04, .45, 8), clay('#ffb020'), g, [0, .2, s * .2]);
      for (let i = 0; i < 3; i++) { const tp = group(g, [0, -.02, s * .2]); tp.rotation.y = (i - 1) * .6; const toe = mesh(new THREE.CapsuleGeometry(.035, .22, 4, 6), clay('#ffb020'), tp, [.15, 0, 0]); toe.rotation.z = Math.PI / 2; toes.push(tp); } });
    return (lt, t) => {
      const grip = o.grip ? ease((lt - .3) / 1.2) : 0;
      toes.forEach(tp => tp.rotation.z = -grip * 1.4);
      if (o.sleep) { eyes.forEach((e, i) => e.scale.y = o.halfAwake && i === 0 ? 1 : .08); head.rotation.z = -.3 + Math.sin(t * 1.5) * .05; g.position.y = (o.y || 0) - grip * .1; }
      else { head.rotation.z = Math.sin(t * 2) * .1; eyes.forEach(e => e.look(Math.sin(t) * .3, 0)); }
      wing.rotation.x = o.flap ? Math.sin(t * 18) * .6 : 0;
    };
  };

  P.branch = (root, o) => { const g = group(root); const br = mesh(new THREE.CylinderGeometry(.18, .22, o.len || 7, 16), clay('#7a5233'), g); br.rotation.z = Math.PI / 2;
    [[-1.6, .5], [1.9, -.4]].forEach(([x, z], i) => L.cloud(g, [x, .6, z - .6], '#4fa84a', .55, i + 3)); return () => {}; };
  P.tree = (root, o) => { const g = group(root); mesh(new THREE.CylinderGeometry(.18, .25, 2.4, 12), clay('#7a5233'), g, [0, 1.2, 0]); L.cloud(g, [0, 2.8, 0], '#4fa84a', 1.2, o.seed || 3); return () => {}; };
  P.cloud = (root, o) => { L.cloud(root, [0, 0, 0], o.color || '#ffffff', 1, o.seed || 5); return () => {}; };

  P.sun = (root, o) => {
    const col = o.low ? '#ff8a2a' : '#ffcf3a';
    const s = mesh(S(1, 40, 30), clay(col, { emissive: col, ei: 1.3, smooth: true }), root);
    const rays = group(root);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const r = mesh(new THREE.ConeGeometry(.14, .55, 8), clay(col, { emissive: col, ei: 1.1, smooth: true }), rays, [Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0]); r.rotation.z = a - Math.PI / 2; r.castShadow = false; }
    if (o.face) { [-.32, .32].forEach(x => L.eye(s, [x, .2, .85], .2)); }
    return (lt, t) => { rays.rotation.z = t * .5; s.scale.setScalar(1 + Math.sin(t * 3) * .03); };
  };
  P.earth = (root, o) => { const e = L.planet(root, 'earth', o.r || 1.5); let eyes = null;
    if (o.face) eyes = [L.eye(root, [-.42, .3, 1.4], .28), L.eye(root, [.42, .3, 1.4], .28)];
    return (lt, t) => { e.rotation.y = t * .3; if (eyes) eyes.forEach(x => x.look(Math.sin(t) * .3, .1)); }; };
  P.moon = (root, o) => { const m = L.planet(root, 'moon', o.r || .6); return (lt, t) => { m.rotation.y = t * .2; }; };

  P.brain = (root, o) => {
    const g = group(root), r = rng(o.seed || 4), col = o.temp === 'warm' ? '#ff8a8a' : o.temp === 'cold' ? '#9ed8ff' : '#f29bb1', m = clay(col, { unique: true });
    [-1, 1].forEach(side => {
      for (let i = 0; i < 30; i++) { const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1) * .9;
        const v = V3([Math.abs(Math.sin(ph) * Math.cos(th) * .55) * side + side * .5, Math.cos(ph) * .75, Math.sin(ph) * Math.sin(th)]);
        const b = mesh(S(.32 + r() * .12, 16, 12), m, g, [v.x, v.y, v.z], [1, .55, 1.25]); b.rotation.set(r() * 3, r() * 3, r() * 3); }
      mesh(S(1, 32, 24), m, g, [side * .52, 0, 0], [.55, .78, 1.02]);
    });
    mesh(new THREE.CylinderGeometry(.2, .14, .7, 12), m, g, [0, -.85, -.25]);
    let eyes = null; if (o.eyes) eyes = [L.eye(g, [-.42, .1, 1.08], .28), L.eye(g, [.42, .1, 1.08], .28)];
    const dots = []; const dm = clay(o.pulse || '#7fe7ff', { emissive: o.pulse || '#7fe7ff', ei: 1.2, smooth: true });
    for (let i = 0; i < (o.dots ?? 14); i++) { const p = mesh(S(.07, 8, 6), dm, g); p.castShadow = false; p.userData = { a: r() * 6.28, b: r() * 6.28, s: 1 + r() * 2 }; dots.push(p); }
    return (lt, t) => {
      g.rotation.y = Math.sin(t * .7) * .35;
      if (o.dim) m.emissive.set('#000'), m.color.set(col).multiplyScalar(lerp(1, .45, ease(lt / 1.5)));
      if (o.temp === 'warm') { m.emissive.set('#ff2a00'); m.emissiveIntensity = .15 + Math.abs(Math.sin(t * 3)) * .2; }
      if (o.pain) { m.emissive.set('#ff0000'); m.emissiveIntensity = (t * 4 % 1) < .5 ? .5 : 0; }
      dots.forEach(p => { const u = p.userData, a = u.a + t * u.s, b = u.b + t * u.s * .7; p.position.set(Math.cos(a) * 1.05, Math.sin(b) * .75, Math.sin(a) * 1.1 + .1); p.visible = !o.dim || lt < 1; });
      if (eyes) eyes.forEach(e => { e.look(...(o.look || [Math.sin(t) * .3, 0])); if (o.eyesClosed) e.scale.y = .1; });
      if (o.confused) g.rotation.z = Math.sin(t * 3) * .15;
    };
  };

  P.heart = (root, o) => { const g = group(root), m = clay('#e63946', { emissive: '#a00010', ei: .25 });
    mesh(S(.55, 28, 20), m, g, [-.38, .2, 0]); mesh(S(.55, 28, 20), m, g, [.38, .2, 0]);
    const c = mesh(new THREE.ConeGeometry(.9, 1.2, 28), m, g, [0, -.55, 0]); c.rotation.z = Math.PI;
    let eyes = null; if (o.face) eyes = [L.eye(g, [-.3, .25, .5], .17), L.eye(g, [.3, .25, .5], .17)];
    const rate = o.rate || 4; return (lt, t) => { const b = Math.pow(Math.max(0, Math.sin(t * rate)), 8); g.scale.setScalar(1 + b * .18); }; };

  P.gum = (root, o) => { const g = group(root); mesh(S(.5, 28, 20), clay('#ff7ab8', { bump: 3 }), g, [0, 0, 0], [1.1, .85, 1]);
    if (o.face) [-.18, .18].forEach(x => L.eye(g, [x, .12, .42], .13)); return (lt, t) => { g.scale.set(1 + Math.sin(t * 5) * .06, 1 - Math.sin(t * 5) * .06, 1); }; };

  P.xmark = (root) => { const g = group(root); [-1, 1].forEach(s => { const b = mesh(new THREE.BoxGeometry(.32, 2.2, .3), clay('#ff4d4d', { emissive: '#ff2020', ei: .4 }), g); b.rotation.z = s * .78; }); return (lt) => g.scale.setScalar(back((lt - .2) / .4)); };
  P.check = (root) => { const g = group(root), m = clay('#3ddc84', { emissive: '#1fb85f', ei: .4 });
    const a = mesh(new THREE.BoxGeometry(.32, 1.0, .3), m, g, [-.45, -.2, 0]); a.rotation.z = .78; const b = mesh(new THREE.BoxGeometry(.32, 2.0, .3), m, g, [.35, .25, 0]); b.rotation.z = -.6;
    return (lt) => g.scale.setScalar(back((lt - .2) / .4)); };

  P.rings = (root, o) => { const list = []; const col = o.color || '#ffffff';
    for (let i = 0; i < (o.n || 4); i++) { const r = mesh(new THREE.TorusGeometry(.5, .05, 8, 40), clay(col, { emissive: col, ei: .6, opacity: .9, unique: true, smooth: true }), root); r.castShadow = false; if (o.flat) r.rotation.x = Math.PI / 2; if (o.side) r.rotation.y = Math.PI / 2; list.push(r); }
    return (lt, t) => list.forEach((r, i) => { const k = ((t * (o.speed || .8)) + i / list.length) % 1; r.scale.setScalar(.3 + k * (o.size || 3)); r.material.opacity = (1 - k) * (o.fade ? Math.max(0, 1 - lt / 2) : 1); }); };

  P.drops = (root, o) => { const list = [], r = rng(o.seed || 5); const w = o.w || 4, h = o.h || 4;
    for (let i = 0; i < (o.n || 20); i++) { const d = L.drop(root, [0, 0, 0], o.color || '#5bc0ff', o.size || .08); d.rotation.z = Math.PI; d.userData = { x: (r() - .5) * w, z: (r() - .5) * (o.d || 1.5), o: r() }; list.push(d); }
    return (lt, t) => list.forEach(d => { const k = (t * (o.speed || 1) + d.userData.o) % 1; d.position.set(d.userData.x, h - k * h, d.userData.z); }); };

  P.sparkles = (root, o) => { const list = []; for (let i = 0; i < (o.n || 6); i++) { const s = mesh(new THREE.OctahedronGeometry(.16), clay(o.color || '#ffe14d', { emissive: o.color || '#ffd000', ei: 1.4, smooth: true }), root); s.castShadow = false; list.push(s); }
    return (lt, t) => list.forEach((s, i) => { const a = t * (o.speed || 3) + i / list.length * 6.283; s.position.set(Math.cos(a) * (o.r || 1.2), Math.sin(a * 2) * .15, Math.sin(a) * (o.r || 1.2) * .6); s.rotation.y = t * 4; s.scale.setScalar(.8 + Math.sin(t * 8 + i) * .3); }); };

  P.zzz = (root) => { const list = []; const m = clay('#ffffff', { emissive: '#bfe6ff', ei: .5, smooth: true });
    for (let i = 0; i < 3; i++) { const z = group(root); mesh(new THREE.BoxGeometry(.5, .08, .08), m, z, [0, .25, 0]); mesh(new THREE.BoxGeometry(.5, .08, .08), m, z, [0, -.25, 0]); const d = mesh(new THREE.BoxGeometry(.66, .08, .08), m, z); d.rotation.z = .78; list.push(z); }
    return (lt, t) => list.forEach((z, i) => { const k = (t * .45 + i / 3) % 1; z.position.set(Math.sin(k * 6) * .3 + k * .8, k * 2.2, 0); z.scale.setScalar(.4 + k * .7); z.rotation.z = Math.sin(t * 2 + i) * .2; }); };

  // colored light balls: stream / scatter / rain
  P.light = (root, o) => { const cols = o.colors || ['#ff4d4d', '#ff9f1c', '#ffe14d', '#3ddc84', '#3fa9ff', '#7b5cff'], list = [], r = rng(o.seed || 3);
    for (let i = 0; i < (o.n || 24); i++) { const c = cols[i % cols.length]; const b = mesh(S(o.size || .13, 12, 10), clay(c, { emissive: c, ei: 1, smooth: true }), root); b.castShadow = false; b.userData = { o: r(), dir: V3([r() - .5, r() - .5, r() * .5]).normalize(), c }; list.push(b); }
    const A = V3(o.from || [-3, 3, 0]), B = V3(o.to || [3, -2, 0]);
    return (lt, t) => list.forEach(b => { const u = b.userData, k = (t * (o.speed || .5) + u.o) % 1;
      if (o.mode === 'scatter') { const mid = A.clone().lerp(B, .45); if (k < .45) b.position.copy(A).lerp(mid, k / .45); else { const blue = /3fa9ff|7b5cff/.test(u.c); b.position.copy(mid).addScaledVector(blue ? u.dir : B.clone().sub(mid).normalize(), (k - .45) * (blue ? 6 : 5)); } }
      else if (o.mode === 'rain') { b.position.set(u.dir.x * 5, 5 - k * 6, u.dir.z * 2 - .5); }
      else b.position.copy(A).lerp(B, k).add(V3([0, Math.sin(k * 9 + u.o * 6) * .2, 0])); }); };

  P.molecules = (root, o) => { const list = [], r = rng(o.seed || 9); for (let i = 0; i < (o.n || 14); i++) { const m = mesh(S(.18, 14, 10), clay('#e8eef7', { smooth: true, rough: .4 }), root); m.userData = { p: V3([(r() - .5) * 4, (r() - .5) * 3, (r() - .5) * 1.5]), ph: r() * 6 }; list.push(m); }
    return (lt, t) => list.forEach(m => { const u = m.userData; m.position.copy(u.p).add(V3([Math.sin(t * 7 + u.ph) * .06, Math.cos(t * 6 + u.ph) * .06, 0])); }); };

  P.thermo = (root, o) => { const g = group(root); mesh(new THREE.CylinderGeometry(.22, .22, 2.4, 20), glossy('#ffffff', { opacity: .45, unique: true }), g, [0, .3, 0]).castShadow = false;
    mesh(S(.4, 20, 14), clay('#ff3b3b', { emissive: '#ff0000', ei: .3 }), g, [0, -1.0, 0]); const fill = mesh(new THREE.CylinderGeometry(.12, .12, 1, 14), clay('#ff3b3b', { emissive: '#ff0000', ei: .3 }), g);
    return (lt, t) => { const lvl = lerp(o.from ?? .3, o.to ?? 1.9, ease(lt / 2)) + Math.sin(t * 4) * .03; fill.scale.y = lvl; fill.position.y = -.85 + lvl / 2; }; };

  P.icecream = (root) => { const g = group(root); const c = mesh(new THREE.ConeGeometry(.45, 1.4, 20), clay('#d9a25f'), g, [0, -.7, 0]); c.rotation.z = Math.PI;
    mesh(S(.5, 24, 18), clay('#ff9ec7'), g, [0, .1, 0]); mesh(S(.42, 24, 18), clay('#fff4e0'), g, [0, .65, 0]); mesh(S(.1, 10, 8), clay('#e63946', { smooth: true }), g, [0, 1.1, 0]);
    return (lt, t) => { g.rotation.z = Math.sin(t * 2) * .12; }; };

  P.mug = (root) => { const g = group(root); mesh(new THREE.CylinderGeometry(.55, .5, 1.1, 28), clay('#ff6f61'), g); const h = mesh(new THREE.TorusGeometry(.3, .08, 10, 20), clay('#ff6f61'), g, [.6, 0, 0]); h.rotation.y = 0;
    mesh(new THREE.CylinderGeometry(.48, .48, .05, 28), clay('#6b3d22', { smooth: true }), g, [0, .5, 0]);
    const st = [0, 1, 2, 3].map(() => { const s = mesh(S(.16, 12, 8), clay('#ffffff', { opacity: .6, smooth: true, unique: true }), g); s.castShadow = false; return s; });
    return (lt, t) => st.forEach((s, i) => { const k = (t * .5 + i / 4) % 1; s.position.set(Math.sin(k * 8 + i) * .2, .7 + k * 1.6, 0); s.material.opacity = .6 * (1 - k); s.scale.setScalar(.6 + k); }); };

  P.foot = (root, o) => { const g = group(root); const m = clay(o.color || '#f3b48d', { unique: true });
    mesh(new THREE.CapsuleGeometry(.4, 2.2, 8, 16), m, g, [0, 1.6, 0]);
    mesh(S(.6, 28, 20), m, g, [.45, .3, 0], [1.6, .6, .9]);
    [0, 1, 2, 3, 4].forEach(i => mesh(S(.13 - i * .01, 12, 10), m, g, [1.35, .35, -.36 + i * .18]));
    const spikes = []; const r = rng(4); for (let i = 0; i < 28; i++) { const th = r() * 6.28, y = r() * 2.4 + .2; const sp = mesh(new THREE.ConeGeometry(.07, .3, 8), clay('#ffe14d', { emissive: '#ffb800', ei: .8 }), g, [Math.cos(th) * .45 + (y < .6 ? .4 : 0), y, Math.sin(th) * .45]); sp.lookAt(sp.position.clone().add(V3([Math.cos(th), 0, Math.sin(th)]))); sp.rotateX(Math.PI / 2); sp.userData.d = r(); spikes.push(sp); }
    return (lt, t) => { if (o.numb) m.color.set('#f3b48d').lerp(new THREE.Color('#9fb3d9'), ease(lt / 1.5) * .7);
      spikes.forEach(s => { s.visible = !!o.pins; s.scale.setScalar(o.pins ? Math.max(0, Math.sin(t * 12 + s.userData.d * 20)) : 0); });
      if (o.pins) g.position.x = Math.sin(t * 40) * .02; }; };

  P.tube = (root, o) => { const pts = (o.pts || [[-3, 0, 0], [0, .5, 0], [3, 0, 0]]).map(V3); const curve = new THREE.CatmullRomCurve3(pts);
    const col = o.color || '#ff9eb1'; const tm = clay(col, o.glass ? { opacity: .45, smooth: true, unique: true } : { unique: true });
    const tube = mesh(new THREE.TubeGeometry(curve, 60, o.r || .35, 16), tm, root); if (o.glass) tube.castShadow = false;
    const items = []; const ic = o.itemColor || '#ffffff';
    for (let i = 0; i < (o.items ?? 6); i++) { const it = mesh(S(o.itemSize || .16, 12, 10), clay(ic, { emissive: o.glow ? ic : '#000', ei: o.glow ? 1.2 : 1, smooth: true }), root); it.castShadow = false; it.userData.o = i / (o.items || 6); items.push(it); }
    return (lt, t) => { const sq = o.squeeze ? 1 + Math.sin(t * 5) * .12 : 1; tube.scale.set(1, sq, sq * (o.squash ? lerp(1, .35, ease(lt / 1)) : 1));
      const flow = o.stop ? Math.max(0, 1 - lt / 1.2) : 1;
      items.forEach(it => { const k = (lt * (o.speed || .3) * flow + it.userData.o) % 1; it.position.copy(curve.getPoint(k)); it.visible = !o.stop || lt < 1.3 || o.flood; });
      if (o.flood) items.forEach((it, i) => it.position.add(V3([0, Math.sin(t * 20 + i) * .1, 0]))); }; };

  P.stomach = (root, o) => { const g = group(root); const m = clay('#ff8fa3', o.glass ? { opacity: .55, smooth: true, unique: true } : {});
    const s = mesh(new THREE.TorusGeometry(1, .6, 20, 40, 2.4), m, g); s.rotation.z = 2.2; if (o.glass) s.castShadow = false;
    let eyes = null; if (o.face) eyes = [L.eye(g, [-.55, .75, .5], .2), L.eye(g, [-.05, .85, .55], .2)];
    const food = []; if (o.full) { const r = rng(3); for (let i = 0; i < 20; i++) food.push(mesh(S(.18, 10, 8), clay(['#ffd166', '#06d6a0', '#ef476f', '#f4a261'][i % 4]), g, [Math.cos(i) * .9 * r(), -.3 + r() * .6, (r() - .5) * .4 - .1])); }
    return (lt, t) => { const k = o.growl ? 1 + Math.sin(t * 9) * .05 : 1 + Math.sin(t * 2) * .02; g.scale.set(k, 2 - k, 1); if (eyes) eyes.forEach(e => e.look(Math.sin(t) * .3, .1)); }; };

  P.tooth = (root, o) => { const g = group(root); const w = glossy('#fbfbf7', { rough: .35 });
    mesh(new THREE.CylinderGeometry(.9, .75, 1.3, 32), w, g, [0, .5, 0]);
    [[-.45, -.45], [.45, -.45], [-.45, .45], [.45, .45]].forEach(([x, z]) => mesh(S(.48, 20, 14), w, g, [x * .9, 1.15, z * .6]));
    const roots = [-1, 1].map(s => { const r = mesh(new THREE.ConeGeometry(.32, 1.4, 16), w, g, [s * .42, -.75, 0]); r.rotation.z = Math.PI + s * .12; return r; });
    const cav = mesh(S(.32, 20, 14), clay('#3a2a1a', { smooth: true }), g, [.35, .9, .62], [1, 1, .5]);
    const plaque = mesh(new THREE.CylinderGeometry(.95, .8, 1.0, 32, 1, true), clay('#e8c547', { opacity: .7, unique: true }), g, [0, .55, 0]); plaque.castShadow = false;
    let eyes = null, mouth = null; if (o.face) { eyes = [L.eye(g, [-.3, .65, .78], .2), L.eye(g, [.3, .65, .78], .2)]; mouth = mesh(new THREE.TorusGeometry(.15, .04, 8, 20, Math.PI), clay('#4a1414', { smooth: true }), g, [0, .2, .86]); if (!o.sad) mouth.rotation.z = Math.PI; }
    return (lt, t) => { cav.visible = !!o.cavity; cav.scale.setScalar(o.cavity ? ease(lt / 2) : 0); plaque.visible = !!o.plaque; plaque.scale.set(1, o.plaque ? ease(lt / 2) : 0, 1);
      if (o.loose) { g.rotation.z = Math.sin(t * 10) * .1 * (lt < 2 ? 1 : 0); if (lt > 2) { g.position.y = -ease((lt - 2) / 1) * 2.5; g.rotation.z = (lt - 2) * 1.5; } }
      else g.rotation.y = Math.sin(t * .8) * .25; if (eyes) eyes.forEach(e => e.look(Math.sin(t * 2) * .3, .1)); }; };

  P.germ = (root, o) => { const list = [], r = rng(o.seed || 7); for (let i = 0; i < (o.n || 4); i++) { const g = group(root); const col = ['#7bd148', '#9ccc65', '#66bb6a'][i % 3];
      mesh(S(.35, 20, 14), clay(col), g); for (let j = 0; j < 10; j++) { const th = r() * 6.28, ph = Math.acos(2 * r() - 1); const d = V3([Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)]); const sp = mesh(new THREE.ConeGeometry(.06, .2, 6), clay(col), g, [d.x * .38, d.y * .38, d.z * .38]); sp.quaternion.setFromUnitVectors(V3([0, 1, 0]), d); }
      [L.eye(g, [-.12, .08, .3], .1), L.eye(g, [.12, .08, .3], .1)]; g.userData = { ph: r() * 6, R: 1 + r() * (o.spread || 1.5) }; list.push(g); }
    return (lt, t) => list.forEach((g, i) => { const u = g.userData, a = t * .8 + u.ph; g.position.set(Math.cos(a) * u.R, Math.sin(a * 1.3) * .5 + (o.y || 0), Math.sin(a) * .6 + .5); g.rotation.y = Math.sin(t * 2 + i) * .5; g.scale.setScalar(1 + Math.sin(t * 6 + i) * .08); }); };

  P.gums = (root, o) => { const m = clay('#ff8fa3', { unique: true }); const g = mesh(new THREE.BoxGeometry(5, 1, 2), m, root);
    return (lt, t) => { if (o.angry) { m.color.set('#ff8fa3').lerp(new THREE.Color('#e01e37'), ease(lt / 2)); g.scale.y = 1 + Math.sin(t * 4) * .06 * ease(lt / 2); } }; };

  P.toothbrush = (root) => { const g = group(root); mesh(new THREE.BoxGeometry(3.2, .3, .3), clay('#3fa9ff'), g); for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(.12, .5, .25), clay('#ffffff'), g, [1.0 + i * .12, .4, 0]);
    return (lt, t) => { g.position.x = Math.sin(t * 8) * .3; }; };

  P.bigeye = (root, o) => { const g = group(root); const e = L.eye(g, [0, 0, 0], 1.3);
    const lid = mesh(new THREE.SphereGeometry(1.36, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), clay(o.skin || '#f3b48d'), g); lid.rotation.x = -Math.PI / 2 + 0.0;
    const lidG = group(g); lidG.add(lid);
    return (lt, t) => { const per = o.rate || 2.2; const k = (t % per) / per; const c = k < .08 ? Math.sin(k / .08 * Math.PI) : 0; lidG.rotation.x = lerp(-1.5, .05, c) ; e.look(Math.sin(t * .8) * .3, Math.cos(t) * .1); }; };

  P.dust = (root, o) => { const list = [], r = rng(2); for (let i = 0; i < (o.n || 12); i++) { const d = mesh(new THREE.IcosahedronGeometry(.08 + r() * .06), clay('#a07a50'), root); d.userData = { p: V3([(r() - .5) * 3, (r() - .5) * 2.5, 1.6]), v: V3([(r() - .5), r() * .5 + .5, 0]) }; list.push(d); }
    return (lt, t) => list.forEach(d => { const k = clamp((lt - 1.0) / 1.2); d.position.copy(d.userData.p).addScaledVector(d.userData.v, k * 4); d.rotation.set(t, t * 1.3, 0); d.visible = k < .99; }); };

  P.ball = (root, o) => { const b = mesh(S(o.r || .4, 24, 18), clay(o.color || '#ff9f1c'), root);
    if (o.still) { [0, 1].forEach(i => { const sm = mesh(new THREE.TorusGeometry((o.r || .4) * 1.01, .025, 6, 32), clay('#e63946'), b); sm.rotation.y = i * Math.PI / 2; }); return (lt, t) => { b.rotation.z = -t * (o.rs || 2); }; }
    const A = V3(o.from || [0, 1, 8]), B = V3(o.to || [0, 0, 1]); return (lt, t) => { const k = clamp(lt * (o.speed || .7) % 1.2); b.position.copy(A).lerp(B, Math.min(k, 1)); b.rotation.x = t * 5; }; };

  P.phone = (root) => { const g = group(root); mesh(new THREE.BoxGeometry(.9, 1.7, .12), clay('#22252b', { rough: .4 }), g); const sc = mesh(new THREE.BoxGeometry(.8, 1.5, .02), clay('#7fe7ff', { emissive: '#3fd0ff', ei: .9, unique: true }), g, [0, 0, .07]);
    return (lt, t) => { sc.material.emissiveIntensity = .7 + Math.sin(t * 6) * .2; }; };

  P.plane = (root, o) => { const g = group(root); const w = clay('#f4f6f8', { rough: .45 });
    const f = mesh(new THREE.CapsuleGeometry(.55, 3.2, 10, 20), w, g); f.rotation.z = Math.PI / 2;
    mesh(new THREE.BoxGeometry(1.2, .1, 4.6), w, g, [.1, -.1, 0]); mesh(new THREE.BoxGeometry(.6, .9, .1), clay('#e63946'), g, [-1.9, .6, 0]); mesh(new THREE.BoxGeometry(.5, .08, 1.6), w, g, [-1.9, .15, 0]);
    for (let i = 0; i < 6; i++) mesh(S(.1, 10, 8), glossy('#3fa9ff'), g, [1.1 - i * .45, .15, .5]);
    return (lt, t) => { g.rotation.z = o.climb ? .25 + Math.sin(t * 2) * .03 : Math.sin(t * 1.5) * .05; g.position.y += 0; }; };

  P.eardrum = (root, o) => { const g = group(root);
    const ch = mesh(S(1.2, 32, 24), glossy('#ffd6e0', { opacity: .35, unique: true }), g, [.6, 0, 0], [1, .9, .9]); ch.castShadow = false;
    const drum = mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, .6), clay('#ff8fa3', { smooth: true }), g, [-.9, 0, 0]); drum.rotation.z = Math.PI / 2;
    const ring = mesh(new THREE.TorusGeometry(.57, .08, 10, 30), clay('#f3b48d'), g, [-.72, 0, 0]); ring.rotation.y = Math.PI / 2;
    const curve = new THREE.CatmullRomCurve3([V3([.6, -1, 0]), V3([.9, -2, 0]), V3([1.6, -3, 0])]); const tb = mesh(new THREE.TubeGeometry(curve, 30, o.open ? .2 : .12, 12), clay('#ff9eb1'), g);
    const air = [0, 1, 2, 3].map(i => { const a = mesh(S(.1, 10, 8), clay('#ffffff', { emissive: '#bfe6ff', ei: .8, smooth: true }), g); a.userData.o = i / 4; return { a, curve }; });
    return (lt, t) => { const bulge = o.bulge ? (o.pop ? (lt < 1.6 ? 1 : Math.max(0, 1 - (lt - 1.6) * 4)) : ease(lt / 1.2)) : 0; drum.scale.y = 1 + bulge * 1.6 * (o.bulge > 0 ? 1 : -1); drum.position.x = -.9 + bulge * .05;
      air.forEach(({ a }) => { const k = (t * .8 + a.userData.o) % 1; a.position.copy(curve.getPoint(1 - k)); a.visible = !!o.pop && lt > 1.2 && lt < 2.6; }); }; };

  P.loops = (root, o) => { const g = group(root); const fl = [];
    [[0, 0, 0], [Math.PI / 2, 0, 0], [0, Math.PI / 2, 0]].forEach((r, i) => { const t = mesh(new THREE.TorusGeometry(1, .16, 14, 48), glossy(['#7fd3ff', '#9be15d', '#ffcf5c'][i], { opacity: .55, unique: true }), g); t.rotation.set(...r); t.castShadow = false;
      for (let j = 0; j < 6; j++) { const b = mesh(S(.09, 10, 8), clay('#1d3b8f', { smooth: true }), t); b.userData.a = j / 6 * 6.28; fl.push(b); } });
    return (lt, t) => { const sp = o.mode === 'spin' ? 2.5 : o.mode === 'slosh' ? 2.5 * Math.max(0, 1 - lt / 3) : 0; g.rotation.y = o.mode === 'spin' ? t * 2.5 : Math.sin(t * .5) * .3;
      fl.forEach(b => { const a = b.userData.a + (o.mode === 'spin' ? -t * .4 : t * sp * .6); b.position.set(Math.cos(a), Math.sin(a), 0); }); }; };

  P.blackhole = (root, o) => { const g = group(root); mesh(S(1.2, 40, 30), new THREE.MeshBasicMaterial({ color: '#000000' }), g);
    const disk = mesh(new THREE.TorusGeometry(2.1, .45, 2, 64), clay('#ff9a3c', { emissive: '#ff6a00', ei: 1.4, smooth: true }), g); disk.scale.z = .15; disk.rotation.x = Math.PI / 2 - .25; disk.castShadow = false;
    const inner = mesh(new THREE.TorusGeometry(1.35, .07, 8, 64), clay('#fff1c2', { emissive: '#ffd27a', ei: 2, smooth: true }), g); inner.castShadow = false;
    const glow = new THREE.PointLight('#ff8a2a', 25, 14); g.add(glow);
    return (lt, t) => { disk.rotation.z = t * 1.2; inner.scale.setScalar(1 + Math.sin(t * 3) * .02); }; };

  P.cord = (root, o) => { const curve = new THREE.CatmullRomCurve3((o.pts || [[-1.6, 1.2, .8], [0, .4, 1.2], [1.6, 1.3, .8]]).map(V3));
    const tb = mesh(new THREE.TubeGeometry(curve, 40, .12, 10), clay('#e8a0b4', { unique: true }), root); const it = [0, 1, 2, 3, 4].map(i => { const b = mesh(S(.1, 10, 8), clay('#ffe14d', { emissive: '#ffd000', ei: 1, smooth: true }), root); b.castShadow = false; b.userData.o = i / 5; return b; });
    return (lt, t) => { const cut = o.cut ? lt > 1.2 : false; tb.visible = !cut; it.forEach(b => { b.visible = !cut && !o.noflow; b.position.copy(curve.getPoint((t * .35 + b.userData.o) % 1)); }); }; };

  P.burst = (root, o) => { const list = [], r = rng(o.seed || 6); const col = o.color || '#bfe6ff';
    for (let i = 0; i < (o.n || 30); i++) { const b = mesh(S(o.size || .08, 8, 6), clay(col, { emissive: col, ei: .6, smooth: true }), root); b.castShadow = false; b.userData.v = V3([r() * (o.dir === 'fwd' ? 1 : 2) - (o.dir === 'fwd' ? 0 : 1), (r() - .5) * .8, r() * (o.dir === 'fwd' ? 1.5 : 1) + (o.dir === 'fwd' ? .5 : -.5)]).normalize().multiplyScalar(1.5 + r() * 2.5); list.push(b); }
    return (lt, t) => { const per = o.every || 3.2, k = ((lt - (o.at || 1.2)) % per + per) % per; list.forEach(b => { b.visible = k < 1.2; b.position.copy(b.userData.v).multiplyScalar(k * 1.3); }); }; };

  P.arrow = (root, o) => { const g = group(root); const m = clay(o.color || '#ffd21a', { emissive: o.color || '#ffd21a', ei: .35 });
    mesh(new THREE.CylinderGeometry(.12, .12, 1.6, 12), m, g, [0, -.4, 0]); mesh(new THREE.ConeGeometry(.32, .7, 16), m, g, [0, .7, 0]);
    return (lt, t) => { g.position.y += 0; g.scale.setScalar(1 + Math.sin(t * 5) * .06); }; };

  P.skin = (root, o) => { const m = clay(o.color || '#f1a98a', { unique: true }); const g = group(root); mesh(new THREE.BoxGeometry(5, .9, 3), m, g, [0, .45, 0]); mesh(new THREE.BoxGeometry(5.02, .5, 3.02), clay('#e47f74'), g, [0, -.2, 0]); return () => {}; };

  P.baby = (root, o) => { const b = blob(root, { mouth: 'smile', color: '#ffc7a8' }); b.g.scale.setScalar(.55); b.legL.rotation.x = b.legR.rotation.x = -1.2;
    return (lt, t) => { b.g.rotation.z = Math.sin(t * 1.2) * .1; b.blink(t, 2); b.look(.3, .1); b.armL.rotation.z = -.9 + Math.sin(t * 3) * .2; b.armR.rotation.z = .9 - Math.sin(t * 3) * .2; }; };

  P.navel = (root, o) => { const m = mesh(new THREE.TorusGeometry(.12, .05, 8, 20), clay('#c98a6a'), root); return (lt, t) => m.scale.setScalar(back((lt - .6) / .4)); };

  P.bed = (root) => { const g = group(root); mesh(new THREE.BoxGeometry(3.2, .5, 1.8), clay('#7fb3ff'), g, [0, .55, 0]); mesh(new THREE.BoxGeometry(3.4, .5, 1.9), clay('#8a5a3a'), g, [0, .2, 0]); mesh(new THREE.BoxGeometry(.9, .3, 1.2), clay('#ffffff'), g, [-1.1, .95, 0]); return () => {}; };


  // ---- fat-loss props ----
  P.fatcell = (root, o) => { const g = group(root, [0, 0, 0]);
    const mem = mesh(S(1, 40, 30), glossy(o.color || '#ffd75e', { opacity: .55, unique: true }), g); mem.castShadow = false;
    const r = rng(7 + (o.seed || 0)), drops = [];
    for (let i = 0; i < (o.n || 9); i++) { const d = mesh(S(.26 + r() * .12, 18, 14), glossy('#ffb627', { emissive: '#ff9a00', ei: .25 }), g, [(r() - .5) * 1, (r() - .5) * 1, (r() - .5) * .8]); d.userData.p = d.position.clone(); d.userData.a = r() * 6; drops.push(d); }
    mesh(S(.22, 16, 12), clay('#b0567a'), g, [.55, .45, .2]);
    let eyes = null; if (o.face) eyes = [L.eye(g, [-.3, .25, .9], .2), L.eye(g, [.3, .25, .9], .2)];
    return (lt, t) => { g.scale.set(1 + Math.sin(t * 2) * .03, 1 - Math.sin(t * 2) * .03, 1);
      const fill = o.fill ? ease(lt / 3) : 1, out = o.release ? clamp((lt - .5) / 4) : 0, shrink = o.shrinkcell ? 1 - ease((lt - .6) / 3.5) * .55 : 1;
      mem.scale.setScalar(shrink * (o.fill ? .6 + .4 * fill : 1));
      drops.forEach((d, i) => { const ki = clamp(out * drops.length - i); d.visible = ki < 1;
        d.position.copy(d.userData.p).multiplyScalar(shrink); d.position.x += ki * 3.5; d.position.y += Math.sin(t * 2 + d.userData.a) * .05;
        d.scale.setScalar((o.fill ? clamp(fill * drops.length - i) : 1) * shrink * (1 - ki * .5)); });
      if (eyes) eyes.forEach(e => e.look(Math.sin(t) * .3, .1)); }; };

  P.plate = (root, o) => { const g = group(root);
    mesh(new THREE.CylinderGeometry(1.4, 1.1, .16, 40), glossy('#ffffff'), g, [0, .1, 0]);
    const foods = { burger: () => { [['#d9a05b', .2, .5], ['#6b3b1f', .45, .28], ['#ffd34d', .62, .1], ['#59b947', .72, .12], ['#d9a05b', .95, .45]].forEach(([c, y, h]) => mesh(new THREE.CylinderGeometry(.7, .7, h, 28), clay(c), g, [0, y, 0])); },
      protein: () => { mesh(S(.5, 24, 16), clay('#c8743f'), g, [-.4, .45, 0], [1.3, .6, 1]); mesh(S(.32, 20, 14), clay('#ffffff'), g, [.55, .35, .2], [1, .6, 1]); mesh(S(.16, 14, 10), clay('#ffcc33'), g, [.55, .5, .25]);
        for (let i = 0; i < 5; i++) mesh(S(.14, 12, 8), clay('#3fa34d'), g, [.3 + Math.cos(i) * .3, .32, -.5 + Math.sin(i) * .2]); },
      small: () => { mesh(S(.35, 20, 14), clay('#c8743f'), g, [-.2, .35, 0], [1.3, .6, 1]); for (let i = 0; i < 6; i++) mesh(S(.15, 12, 8), clay(['#3fa34d', '#ff6b4a'][i % 2]), g, [.5 + Math.cos(i) * .25, .3, Math.sin(i) * .3]); } };
    (foods[o.food || 'burger'])();
    return (lt, t) => { g.rotation.y = Math.sin(t * .6) * .3; }; };

  P.balance = (root, o) => { const g = group(root); const m = glossy('#e8eef7'), dk = clay('#56607a');
    mesh(new THREE.CylinderGeometry(.12, .12, 3, 16), dk, g, [0, 1.5, 0]); mesh(new THREE.CylinderGeometry(.9, 1.1, .3, 28), dk, g, [0, .15, 0]);
    const beam = group(g, [0, 3, 0]); mesh(new THREE.BoxGeometry(5, .16, .3), m, beam);
    const pans = [-1, 1].map(s => { const p = group(beam, [s * 2.3, 0, 0]); const h = group(p, [0, -1.1, 0]);
      mesh(new THREE.CylinderGeometry(.03, .03, 1.1, 6), dk, p, [0, -.55, 0]); mesh(new THREE.CylinderGeometry(.9, .6, .18, 28), m, h); return { p, h }; });
    const lab = [o.left || '#ff7a59', o.right || '#3ddc84'];
    pans.forEach(({ h }, i) => { const r = rng(5 + i); for (let k = 0; k < (i ? (o.rn || 6) : (o.ln || 3)); k++) mesh(S(.2, 12, 10), clay(lab[i], { emissive: lab[i], ei: .2 }), h, [(r() - .5) * 1, .25 + Math.floor(k / 3) * .3, (r() - .5) * .5]); });
    return (lt, t) => { const tilt = (o.tilt ?? -.25) * ease((lt - .4) / 1.5) + Math.sin(t * 2) * .02; beam.rotation.z = tilt; pans.forEach(({ p }) => p.rotation.z = -tilt); }; };

  P.mito = (root, o) => { const g = group(root);
    mesh(new THREE.CapsuleGeometry(.9, 2, 12, 28), glossy('#ff8a3d', { opacity: .6, unique: true }), g).rotation.z = Math.PI / 2;
    const folds = []; for (let i = 0; i < 6; i++) { const f = mesh(new THREE.TorusGeometry(.5, .08, 8, 20, Math.PI), clay('#ffd166', { emissive: '#ff7b00', ei: .6 }), g, [-1.3 + i * .52, (i % 2 ? .25 : -.25), 0]); f.rotation.z = i % 2 ? Math.PI : 0; folds.push(f); }
    return (lt, t) => { g.rotation.y = Math.sin(t * .7) * .4; folds.forEach((f, i) => f.material.emissiveIntensity = .5 + Math.sin(t * 6 + i) * .4); }; };

  P.dumbbell = (root, o) => { const g = group(root); const dk = glossy('#2b2f3a'), st = glossy('#c9ced8');
    mesh(new THREE.CylinderGeometry(.09, .09, 2.4, 14), st, g).rotation.z = Math.PI / 2;
    [-1, 1].forEach(s => { mesh(new THREE.CylinderGeometry(.5, .5, .3, 24), dk, g, [s * .9, 0, 0]).rotation.z = Math.PI / 2; mesh(new THREE.CylinderGeometry(.38, .38, .2, 24), dk, g, [s * 1.15, 0, 0]).rotation.z = Math.PI / 2; });
    return (lt, t) => { if (o.lift) g.position.y = Math.abs(Math.sin(t * 2.2)) * 1.2; }; };

  P.scale = (root, o) => { const g = group(root);
    mesh(new THREE.BoxGeometry(2.4, .3, 2.4), glossy('#f4f6fa'), g, [0, .15, 0]); mesh(new THREE.BoxGeometry(1, .05, .45), clay('#1c2230'), g, [0, .32, -.6]);
    const dig = mesh(new THREE.BoxGeometry(.7, .06, .25), clay('#3ddc84', { emissive: '#3ddc84', ei: 1 }), g, [0, .34, -.6]);
    return (lt, t) => { dig.scale.x = .6 + .4 * Math.abs(Math.sin(t * 3)); }; };


  // ---- room / memory props ----
  P.door = (root, o) => { const g = group(root); const fr = clay(o.frame || '#f4efe6'), pn = clay(o.color || '#8a5a3a');
    mesh(new THREE.BoxGeometry(.25, 4.2, .35), fr, g, [-1.15, 2.1, 0]); mesh(new THREE.BoxGeometry(.25, 4.2, .35), fr, g, [1.15, 2.1, 0]); mesh(new THREE.BoxGeometry(2.55, .25, .35), fr, g, [0, 4.25, 0]);
    const hinge = group(g, [-1.02, 0, 0]); mesh(new THREE.BoxGeometry(2.04, 4, .14), pn, hinge, [1.02, 2.02, 0]); mesh(S(.11, 12, 10), glossy('#ffd166'), hinge, [1.75, 2, .12]);
    return (lt, t) => { hinge.rotation.y = o.open ? -ease((lt - (o.at || .3)) / 1) * 1.6 : (o.ajar ? -.5 : 0); }; };
  P.wall = (root, o) => { const g = group(root); const m = clay(o.color || '#f6d9b8');
    mesh(new THREE.BoxGeometry(4, 4.5, .3), m, g, [-3.15, 2.25, 0]); mesh(new THREE.BoxGeometry(4, 4.5, .3), m, g, [3.15, 2.25, 0]); mesh(new THREE.BoxGeometry(2.3, .3, .3), m, g, [0, 4.35, 0]); return () => {}; };
  P.thought = (root, o) => { const g = group(root); const w = clay('#ffffff', { smooth: true });
    [[0, 0, .14], [.35, .45, .2], [.8, 1, .3]].forEach(([x, y, r]) => mesh(S(r, 16, 12), w, g, [x, y, 0]));
    const c = group(g, [1.4, 1.5, 0]); L.cloud(c, [0, 0, 0], '#ffffff', .8, o.seed || 3);
    const it = group(c, [0, .1, .9]);
    if (o.item === 'q') { const m = clay('#ff4d6d', { emissive: '#ff4d6d', ei: .3 }); mesh(new THREE.TorusGeometry(.35, .11, 10, 24, Math.PI * 1.3), m, it, [0, .3, 0]).rotation.z = -.6; mesh(new THREE.CylinderGeometry(.1, .1, .3, 10), m, it, [.05, -.2, 0]); mesh(S(.11, 10, 8), m, it, [.05, -.55, 0]); }
    else if (o.item === 'keys') { const m = glossy('#ffc83d'); mesh(new THREE.TorusGeometry(.22, .07, 8, 18), m, it, [-.3, .1, 0]); mesh(new THREE.BoxGeometry(.7, .12, .08), m, it, [.2, .1, 0]); mesh(new THREE.BoxGeometry(.1, .2, .08), m, it, [.45, -.02, 0]); }
    else if (o.item === 'glass') { mesh(new THREE.CylinderGeometry(.3, .25, .8, 20), clay('#9fd8ff', { opacity: .6, smooth: true, unique: true }), it); }
    else mesh(S(.3, 16, 12), clay('#ffd166'), it);
    return (lt, t) => { g.scale.setScalar(back((lt - (o.at || .2)) / .5)); c.position.y = 1.5 + Math.sin(t * 2) * .08; if (o.pop) { const k = clamp((lt - o.pop) / .3); c.scale.setScalar(1 + k * .6); c.visible = k < 1; } }; };
  P.files = (root, o) => { const g = group(root); const cols = ['#ff7a59', '#ffd166', '#3ddc84', '#4cc9f0', '#b388ff']; const cards = [];
    for (let i = 0; i < (o.n || 5); i++) { const c = mesh(new THREE.BoxGeometry(1.6, 1.1, .08), clay(cols[i % 5]), g, [0, 0, 0]); c.userData.i = i; cards.push(c); }
    return (lt, t) => { cards.forEach((c, i) => { const k = ease((lt - .3 - i * .35) / .5); c.position.set(lerp(-3, -1.6 + i * .8, k), .2 + i * .05, -i * .1); c.rotation.z = (1 - k) * .8 + Math.sin(t * 2 + i) * .04; c.visible = lt > .3 + i * .35 || i === 0; });
      if (o.drop) { const last = cards[cards.length - 1]; const k = clamp((lt - (o.drop)) / 1); last.position.y -= k * k * 4; last.rotation.z += k * 2; } }; };


  // ---- batch 3 props ----
  P.block = (root, o) => { const g = group(root); const metal = o.kind === 'metal';
    const m = metal ? glossy('#c7ced8', { metal: .6 }) : clay('#b9773e'); mesh(new THREE.BoxGeometry(2, 1, 1.4), m, g, [0, .5, 0]);
    if (!metal) for (let i = 0; i < 4; i++) mesh(new THREE.BoxGeometry(2.02, .04, 1.42), clay('#8f5427'), g, [0, .2 + i * .2, 0]);
    let hand = null; if (o.hand) { hand = group(g, [0, 1.6, 0]); mesh(S(.4, 20, 14), clay('#f1c27d'), hand, [0, 0, 0], [1.3, .6, 1]); }
    const heat = []; if (o.flow) for (let i = 0; i < 6; i++) { const d = mesh(S(.1, 10, 8), clay('#ff6b4a', { emissive: '#ff3b1a', ei: .8, smooth: true }), g); d.castShadow = false; heat.push(d); }
    return (lt, t) => { if (hand) hand.position.y = 1.0 + .6 * (1 - ease((lt - .3) / .6));
      heat.forEach((d, i) => { const k = ((lt * (metal ? 1.2 : .25)) + i / 6) % 1; d.position.set(-.8 + i * .32, 1.05 - k * (metal ? .9 : .3), .72); d.visible = lt > .9; d.scale.setScalar(1 - k * .5); }); }; };

  P.water = (root, o) => { const geo = new THREE.PlaneGeometry(o.w || 22, o.d || 14, 60, 40); geo.rotateX(-Math.PI / 2);
    const m = mesh(geo, clay(o.color || '#2f8fd6', { smooth: true, unique: true }), root); m.castShadow = false; const pos = geo.attributes.position, base = pos.array.slice();
    return (lt, t) => { for (let i = 0; i < pos.count; i++) { const x = base[i * 3], z = base[i * 3 + 2];
        let y = Math.sin(x * .8 + t * 2) * .12 + Math.sin(z * 1.1 + t * 1.6) * .1;
        if (o.rogue) { const k = ease((lt - (o.at || 1)) / 1.5), d = Math.hypot(x - (o.rx || 0), z - (o.rz || 0)); y += k * (o.h || 3.2) * Math.exp(-d * d / 2.5) * (1 + Math.sin(t * 2) * .05); }
        if (o.merge) { y += Math.sin(x * .7 - t * 2.4) * .35 + Math.sin(x * .45 + t * 1.3 + 1) * .35; }
        pos.array[i * 3 + 1] = y; } pos.needsUpdate = true; geo.computeVertexNormals(); }; };

  P.bolt = (root, o) => { const g = group(root); const m = clay('#fff36b', { emissive: '#ffe600', ei: 1.5, smooth: true });
    const pts = [[0, 3, 0], [-.5, 1.8, 0], [.3, 1.5, 0], [-.4, 0, 0], [.4, -.2, 0], [-.2, -1.8, 0]]; const segs = [];
    for (let i = 0; i < pts.length - 1; i++) { const a = new THREE.Vector3(...pts[i]), b = new THREE.Vector3(...pts[i + 1]); const len = a.distanceTo(b);
      const c = mesh(new THREE.CylinderGeometry(.12, .12, len, 8), m, g); c.position.copy(a.clone().add(b).multiplyScalar(.5)); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); c.castShadow = false; segs.push(c); }
    return (lt, t) => { const per = o.every || 1.6, k = (lt % per) / per; g.visible = o.steady ? true : k < .35; g.scale.setScalar(1 + Math.sin(t * 40) * .03); }; };

  P.boat = (root, o) => { const g = group(root); const hull = clay(o.color || '#e63946');
    mesh(new THREE.BoxGeometry(3, .7, 1.1), hull, g, [0, .35, 0]); mesh(new THREE.ConeGeometry(.55, 1, 4), hull, g, [1.9, .35, 0]).rotation.z = -Math.PI / 2;
    mesh(new THREE.BoxGeometry(1, .8, .8), clay('#f4f6fa'), g, [-.5, 1.1, 0]); mesh(new THREE.CylinderGeometry(.15, .15, .6, 12), clay('#333'), g, [-.5, 1.8, 0]);
    return (lt, t) => { g.rotation.z = Math.sin(t * 1.8) * (o.rock || .08); g.position.y += Math.sin(t * 1.6) * .15 + (o.lift ? ease((lt - (o.lift)) / 1.2) * 2 : 0); }; };

  P.radar = (root, o) => { const g = group(root); const m = clay('#e8eef7');
    mesh(new THREE.CylinderGeometry(.15, .25, 1.6, 12), clay('#56607a'), g, [0, .8, 0]); const dish = group(g, [0, 1.8, 0]);
    const d = mesh(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, 1.0), m, dish); d.rotation.x = -Math.PI / 2 - .5; d.material.side = THREE.DoubleSide;
    return (lt, t) => { dish.rotation.y = Math.sin(t * .8) * .6; }; };

  P.stealth = (root, o) => { const g = group(root); const m = clay('#2b3140');
    const sh = new THREE.Shape(); sh.moveTo(0, 2); sh.lineTo(2.2, -1.2); sh.lineTo(.8, -.7); sh.lineTo(0, -1.2); sh.lineTo(-.8, -.7); sh.lineTo(-2.2, -1.2); sh.closePath();
    const w = mesh(new THREE.ExtrudeGeometry(sh, { depth: .25, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 1 }), m, g); w.rotation.x = -Math.PI / 2;
    mesh(new THREE.ConeGeometry(.5, 1.6, 4), m, g, [0, .2, -.2]).rotation.x = -Math.PI / 2;
    mesh(new THREE.BoxGeometry(.5, .12, .7), clay('#ffd166', { emissive: '#ffb000', ei: .4 }), g, [0, .35, -.6]);
    return (lt, t) => { g.rotation.z = Math.sin(t * 1.3) * .08; }; };

  P.shark = (root, o) => { const g = group(root); const m = clay('#7d93a8'), b = clay('#eef2f5');
    mesh(S(1, 32, 20), m, g, [0, 0, 0], [2.2, .7, .7]); mesh(S(1, 28, 16), b, g, [.1, -.25, 0], [1.9, .45, .62]);
    const fin = mesh(new THREE.ConeGeometry(.45, 1.1, 4), m, g, [-.1, .85, 0]); fin.scale.z = .3;
    const tail = group(g, [-2.1, 0, 0]); const tf = mesh(new THREE.ConeGeometry(.5, 1.2, 4), m, tail, [-.3, 0, 0]); tf.rotation.z = Math.PI / 2; tf.scale.z = .3;
    [-1, 1].forEach(sd => L.eye(g, [1.55, .2, sd * .45], .15));
    return (lt, t) => { tail.rotation.y = Math.sin(t * 6) * .4; g.rotation.y = Math.sin(t * .8) * .2 + (o.ry || 0); }; };

  P.snake = (root, o) => { const g = group(root); const m = clay(o.color || '#5cb85c');
    const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 3.2, r = 1.4 - i / 40 * .9; pts.push(new THREE.Vector3(Math.cos(a) * r, .25 + i * .03, Math.sin(a) * r)); }
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, .25, 14), m, g); const head = group(g, [pts[40].x, pts[40].y + .5, pts[40].z]);
    mesh(S(.38, 20, 14), m, head, [0, 0, 0], [1, .8, 1.3]); [-1, 1].forEach(sd => L.eye(head, [sd * .18, .2, .25], .12));
    const tongue = mesh(new THREE.BoxGeometry(.05, .03, .4), clay('#e63946'), head, [0, -.05, .6]);
    return (lt, t) => { head.position.y = pts[40].y + .5 + Math.sin(t * 2) * .1; tongue.visible = Math.sin(t * 5) > 0; head.rotation.y = Math.sin(t) * .4; }; };

  P.mosquito = (root, o) => { const g = group(root); const m = clay('#3a3f4b');
    mesh(S(.35, 20, 14), m, g, [0, 0, 0], [1.6, .8, .8]); mesh(S(.25, 16, 12), m, g, [.6, .1, 0]); [-1, 1].forEach(sd => L.eye(g, [.75, .2, sd * .14], .1));
    mesh(new THREE.CylinderGeometry(.02, .02, .7, 6), m, g, [1.05, -.1, 0]).rotation.z = Math.PI / 2 + .3;
    const wings = [-1, 1].map(sd => { const w = mesh(S(.5, 16, 10), clay('#dfe8ff', { opacity: .55, smooth: true, unique: true }), g, [0, .35, sd * .4], [1, .08, .45]); return w; });
    for (let i = 0; i < 6; i++) { const l = mesh(new THREE.CylinderGeometry(.015, .015, .9, 5), m, g, [-.3 + (i % 3) * .3, -.4, (i < 3 ? 1 : -1) * .25]); l.rotation.x = (i < 3 ? 1 : -1) * .5; }
    return (lt, t) => { wings.forEach((w, i) => w.rotation.x = Math.sin(t * 60) * .5 * (i ? 1 : -1)); }; };

  P.hippo = (root, o) => { const g = group(root); const m = clay('#8e7f9e');
    mesh(S(1, 32, 22), m, g, [0, 1.2, 0], [1.6, 1, 1]); const head = group(g, [1.5, 1.4, 0]); mesh(S(.75, 28, 20), m, head, [0, 0, 0], [1.1, .9, .95]);
    mesh(S(.5, 20, 14), clay('#a998b8'), head, [.6, -.2, 0], [.9, .8, 1.2]); [-1, 1].forEach(sd => { L.eye(head, [.25, .5, sd * .35], .14); mesh(S(.15, 10, 8), m, head, [-.1, .7, sd * .4]); });
    for (let i = 0; i < 4; i++) mesh(new THREE.CylinderGeometry(.25, .25, .7, 12), m, g, [i < 2 ? .8 : -.8, .35, i % 2 ? .5 : -.5]);
    const jaw = group(head, [.4, -.35, 0]); mesh(S(.45, 16, 10), clay('#c27a8a'), jaw, [.2, 0, 0], [1, .4, 1]);
    return (lt, t) => { jaw.rotation.z = o.yawn ? -Math.abs(Math.sin(t * 1.5)) * .6 : 0; head.rotation.z = Math.sin(t * 1.2) * .05; }; };

  P.croc = (root, o) => { const g = group(root); const m = clay('#4f7d3a'), lite = clay('#9cc46b');
    mesh(S(1, 28, 18), m, g, [0, .55, 0], [1.6, .42, .62]); mesh(S(1, 24, 14), lite, g, [0, .42, 0], [1.5, .28, .55]);
    for (let i = 0; i < 6; i++) mesh(S(.12, 8, 6), clay('#3c6a2a'), g, [-1 + i * .4, .95, 0]);
    const head = group(g, [1.55, .6, 0]); mesh(S(.45, 20, 14), m, head, [0, .05, 0], [1, .7, .9]);
    const up = mesh(new THREE.BoxGeometry(1.2, .2, .5), m, head, [.75, .08, 0]); const jaw = group(head, [.2, -.08, 0]); mesh(new THREE.BoxGeometry(1.15, .16, .46), lite, jaw, [.55, -.05, 0]);
    for (let i = 0; i < 5; i++) mesh(new THREE.ConeGeometry(.05, .14, 4), clay('#ffffff'), head, [.35 + i * .2, -.06, .22]).rotation.x = Math.PI;
    [-1, 1].forEach(sd => L.eye(head, [0, .38, sd * .2], .13));
    const tail = group(g, [-1.5, .5, 0]); mesh(new THREE.ConeGeometry(.35, 1.8, 12), m, tail, [-.85, 0, 0]).rotation.z = Math.PI / 2;
    for (let i = 0; i < 4; i++) { const l = mesh(new THREE.CylinderGeometry(.1, .12, .45, 8), m, g, [i < 2 ? .8 : -.8, .2, i % 2 ? .45 : -.45]); l.rotation.x = (i % 2 ? 1 : -1) * .5; }
    return (lt, t) => { jaw.rotation.z = -Math.abs(Math.sin(t * 2)) * .45; tail.rotation.y = Math.sin(t * 2) * .25; }; };

  P.dog = (root, o) => { const g = group(root); const m = clay('#c08552');
    mesh(new THREE.CapsuleGeometry(.4, 1.1, 8, 16), m, g, [0, .9, 0]).rotation.z = Math.PI / 2; const head = group(g, [.95, 1.3, 0]);
    mesh(S(.42, 24, 16), m, head); mesh(S(.22, 16, 10), clay('#e0b48a'), head, [.35, -.08, 0], [1.3, .8, .9]); mesh(S(.07, 8, 6), clay('#222'), head, [.62, 0, 0]);
    [-1, 1].forEach(sd => { L.eye(head, [.25, .15, sd * .18], .1); mesh(S(.15, 10, 8), clay('#8a5a33'), head, [-.05, .3, sd * .3], [.6, 1.4, .5]); });
    for (let i = 0; i < 4; i++) mesh(new THREE.CylinderGeometry(.1, .1, .6, 8), m, g, [i < 2 ? .5 : -.5, .3, i % 2 ? .22 : -.22]);
    const tail = mesh(new THREE.CylinderGeometry(.06, .04, .6, 8), m, g, [-.85, 1.15, 0]); tail.rotation.z = .8;
    return (lt, t) => { tail.rotation.x = Math.sin(t * 14) * .5; }; };


  // ---- batch 4 props ----
  P.coaster = (root, o) => { const g = group(root); const pts = []; for (let i = 0; i <= 60; i++) { const x = -5 + i / 6; pts.push(new THREE.Vector3(x, 1.2 + Math.cos(i / 60 * Math.PI * 2.2) * 1.5 + (i > 20 && i < 40 ? Math.sin((i - 20) / 20 * Math.PI) * -0.0 : 0), 0)); }
    const curve = new THREE.CatmullRomCurve3(pts); mesh(new THREE.TubeGeometry(curve, 120, .1, 8), clay('#e63946'), g, [0, 0, .35]); mesh(new THREE.TubeGeometry(curve, 120, .1, 8), clay('#e63946'), g, [0, 0, -.35]);
    for (let i = 0; i < 14; i++) { const p = curve.getPoint(i / 13); mesh(new THREE.CylinderGeometry(.07, .07, p.y, 6), clay('#8d99ae'), g, [p.x, p.y / 2, 0]); }
    const cart = group(g); mesh(new THREE.BoxGeometry(.9, .45, .8), clay('#ffd166'), cart, [0, .3, 0]); const rider = L.blob(cart, { mouth: 'open' }); rider.g.scale.setScalar(.28); rider.g.position.y = .35;
    return (lt, t) => { const k = ((lt * (o.speed || .12)) % 1); const p = curve.getPoint(k), tg = curve.getTangent(k); cart.position.copy(p); cart.rotation.z = Math.atan2(tg.y, tg.x); rider.blink(t, 2); }; };

  P.slinky = (root, o) => { const g = group(root); const m = glossy(o.color || '#b8c2cc', { metal: .5 }); const rings = [];
    for (let i = 0; i < 26; i++) { const r = mesh(new THREE.TorusGeometry(.45, .05, 8, 24), m, g); r.rotation.x = Math.PI / 2; rings.push(r); }
    const hand = group(g, [0, 3.55, 0]); mesh(S(.3, 16, 12), clay('#f1c27d'), hand, [0, 0, 0], [1.3, .7, 1]);
    const hang = f => 3.4 - 2.6 * (f * f * .6 + f * .4);
    return (lt, t) => { let p = -1; if (o.drop) { const per = 3.6, q = lt - (o.at || 1); p = q < 0 ? -1 : (q % per) - 1.1; }
      const tc = .55, yb = hang(1), top = p < 0 ? 3.4 : 3.4 - (3.4 - yb) * Math.min(1, (p / tc) ** 1.6);
      const fall = p > tc ? Math.min(yb - .1, 4.9 * (p - tc) ** 2) : 0;
      rings.forEach((r, i) => { const f = i / 25; let y = hang(f); if (p >= 0) { const st = top - f * .11; if (st < y) y = y; else y = st; if (p >= tc) y = yb + (25 - i) * .11 - fall - (1 - f) * 0; y = Math.max(y, hang(f)) ; if (p >= tc) y = yb + (25 - i) * .045 - fall; } r.position.y = y; });
      hand.visible = p < 0; }; };

  P.tower = (root, o) => { const g = group(root); const sway = group(g); const m = clay(o.color || '#7fb3d5');
    for (let i = 0; i < 8; i++) { mesh(new THREE.BoxGeometry(1.6 - i * .05, .8, 1.6 - i * .05), m, sway, [0, .4 + i * .8, 0]); mesh(new THREE.BoxGeometry(1.62 - i * .05, .12, 1.62 - i * .05), clay('#dfe8ef'), sway, [0, .8 + i * .8, 0]); }
    mesh(new THREE.ConeGeometry(.2, 1, 8), clay('#dfe8ef'), sway, [0, 6.9, 0]);
    let ball = null; if (o.damper) { ball = group(sway, [0, 5.3, 0]); mesh(new THREE.CylinderGeometry(.02, .02, .8, 6), clay('#333'), ball, [0, -.4, 0]); mesh(S(.35, 20, 14), glossy('#ffd166', { metal: .4 }), ball, [0, -.85, .9]); }
    return (lt, t) => { const amp = o.damper ? .06 * Math.max(.25, 1 - lt / 4) : .09; sway.rotation.z = Math.sin(t * 2) * amp; if (ball) ball.rotation.z = -Math.sin(t * 2) * .5; }; };

  P.bike = (root, o) => { const g = group(root); const m = clay(o.color || '#3a86ff'), tire = clay('#2b2d42');
    const wheels = [-1, 1].map(s => { const w = group(g, [s * 1.1, .7, 0]); mesh(new THREE.TorusGeometry(.65, .08, 10, 28), tire, w); for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(1.25, .03, .03), clay('#ccc'), w).rotation.z = k * Math.PI / 4; return w; });
    const bar = (a, b) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const c = mesh(new THREE.CylinderGeometry(.06, .06, A.distanceTo(B), 8), m, g); c.position.copy(A.clone().add(B).multiplyScalar(.5)); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); };
    bar([-1.1, .7, 0], [0, .8, 0]); bar([0, .8, 0], [.8, 1.6, 0]); bar([-.5, 1.6, 0], [.8, 1.6, 0]); bar([-1.1, .7, 0], [-.5, 1.6, 0]); bar([1.1, .7, 0], [.8, 1.6, 0]); bar([.8, 1.6, 0], [.65, 2.0, 0]);
    mesh(new THREE.BoxGeometry(.5, .1, .25), clay('#222'), g, [-.55, 1.72, 0]); mesh(new THREE.CylinderGeometry(.04, .04, .8, 8), clay('#222'), g, [.65, 2.0, 0]).rotation.x = Math.PI / 2;
    return (lt, t) => { wheels.forEach(w => w.rotation.z = -t * (o.spin ?? 4)); g.rotation.x = o.wobble ? Math.sin(t * 1.5) * .12 : 0; }; };

  P.robot = (root, o) => { const g = group(root); const m = glossy('#dfe6ee'), dk = clay('#2b2d42');
    mesh(new THREE.BoxGeometry(1.4, 1.2, 1), m, g, [0, 1.0, 0]); const head = group(g, [0, 2.1, 0]); mesh(new THREE.BoxGeometry(1.1, .8, .8), m, head);
    const vis = mesh(new THREE.BoxGeometry(.9, .35, .05), dk, head, [0, .05, .41]); const eyes = [-1, 1].map(s => mesh(S(.08, 10, 8), clay('#4cc9f0', { emissive: '#4cc9f0', ei: 1.2, smooth: true }), head, [s * .2, .05, .45]));
    mesh(new THREE.CylinderGeometry(.03, .03, .4, 6), dk, head, [0, .6, 0]); const bulb = mesh(S(.1, 10, 8), clay('#ff4d6d', { emissive: '#ff4d6d', ei: 1, smooth: true }), head, [0, .85, 0]);
    [-1, 1].forEach(s => mesh(new THREE.CapsuleGeometry(.15, .6, 6, 10), m, g, [s * .9, 1.0, 0]));
    [-1, 1].forEach(s => mesh(new THREE.BoxGeometry(.35, .5, .4), dk, g, [s * .35, .25, 0]));
    return (lt, t) => { head.rotation.y = Math.sin(t * 1.2) * .25; bulb.material.emissiveIntensity = .6 + Math.abs(Math.sin(t * 4)); eyes.forEach(e => e.scale.y = Math.sin(t * 2.3) > .97 ? .2 : 1); }; };

  P.led = (root, o) => { const g = group(root); const col = o.color || '#ff3b3b';
    const dome = mesh(new THREE.CapsuleGeometry(.45, .5, 10, 20), clay(col, { opacity: .8, emissive: col, ei: 1, unique: true, smooth: true }), g, [0, 1.3, 0]);
    mesh(new THREE.CylinderGeometry(.55, .55, .12, 20), clay(col, { smooth: true }), g, [0, .9, 0]); [-1, 1].forEach(s => mesh(new THREE.CylinderGeometry(.04, .04, s > 0 ? 1.2 : .9, 6), clay('#bbb'), g, [s * .2, s > 0 ? .3 : .45, 0]));
    const glow = mesh(S(1, 16, 12), clay(col, { opacity: .18, emissive: col, ei: 1, unique: true, smooth: true }), g, [0, 1.3, 0]); glow.castShadow = false;
    return (lt, t) => { const on = o.off ? 0 : ease((lt - (o.at || .3)) / .3); dome.material.emissiveIntensity = on * 1.4; glow.visible = on > .1; glow.scale.setScalar(1 + Math.sin(t * 5) * .05); }; };

  // ---------------- motion wrapper ----------------
  function motion(g, base, a, lt, t, o) {
    const list = Array.isArray(a) ? a : a ? [a] : [];
    let s = o.s || 1; g.position.copy(base); g.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
    for (const m of list) switch (m) {
      case 'bob': g.position.y += Math.abs(Math.sin(t * 3)) * .25; break;
      case 'float': g.position.y += Math.sin(t * 1.6 + base.x) * .15; g.rotation.z += Math.sin(t * 1.1) * .06; break;
      case 'spin': g.rotation.y += t * (o.spin || 1.5); break;
      case 'spinz': g.rotation.z += t * (o.spin || 1.5); break;
      case 'pulse': s *= 1 + Math.sin(t * 6) * .06; break;
      case 'shake': g.position.x += Math.sin(t * 40) * .05; break;
      case 'sway': g.rotation.z += Math.sin(t * 1.5) * .12; break;
      case 'grow': s *= back((lt - (o.delay || 0)) / .5); break;
      case 'shrink': s *= 1 - ease((lt - (o.delay || .8)) / 1); break;
      case 'fall': g.position.y -= ease((lt - (o.delay || 0)) / (o.dur || 1.5)) * (o.dist || 3); break;
      case 'rise': g.position.y += ease((lt - (o.delay || 0)) / (o.dur || 1.5)) * (o.dist || 2); break;
      case 'fly': { const k = easeIO((lt - (o.delay || 0)) / (o.dur || 2)); g.position.copy(V3(o.from)).lerp(base, k); break; }
      case 'toward': { const k = clamp((lt - (o.delay || 0)) / (o.dur || 3)); g.position.copy(base).lerp(V3(o.to), k * k); break; }
      case 'orbit': { const a2 = t * (o.speed || .8) + (o.phase || 0); g.position.set(base.x + Math.cos(a2) * (o.R || 2.5), base.y + Math.sin(a2 * .5) * .3, base.z + Math.sin(a2) * (o.R || 2.5) * .5); break; }
      case 'tumble': g.rotation.x += t * 2; g.rotation.z += t * 1.3; break;
      case 'fade': s *= 1 - ease((lt - (o.delay || 1.5)) / 1.5) * .9; break;
    }
    g.scale.setScalar(s); if (o.sx) g.scale.multiply(V3(o.sx));
  }

  return TL.beats.map((beat) => {
    const vis = beat.vis || {};
    const cam = typeof vis.cam === 'object' ? vis.cam : CAM[vis.cam || 'mid'];
    return {
      sky: SKY[vis.sky || 'blue'] || SKY.blue,
      floor: vis.floor === null || vis.floor === false ? null : (vis.floor || '#efe6cf'),
      cam,
      build(root, _, ctx) {
        const items = (vis.a || []).map(([name, o = {}], i) => {
          if (!P[name]) throw new Error('unknown prop ' + name);
          const g = group(root); const base = V3(o.pos || [0, 0, 0]);
          const u = P[name](g, { seed: i, ...o });
          return { g, base, o, u };
        });
        const bub = vis.bubbles ? L.bubbles(root, 9, 3) : null; if (vis.stars) L.stars(root, 500, 4);
        return (lt, t) => {
          if (vis.dark != null) { const k = lerp(1, vis.dark, ease(lt / 2)); ctx.lights.hemi.intensity *= k; ctx.lights.sun.intensity *= k; ctx.lights.fill.intensity *= k; }
          if (vis.space) { ctx.lights.hemi.intensity = .25; ctx.lights.sun.intensity = 3.2; ctx.lights.fill.intensity = .35; }
          items.forEach(({ g, base, o, u }) => { motion(g, base, o.anim, lt, t, o); u(lt, t); });
          if (bub) bub(t);
        };
      },
    };
  });
};
