// What if the Moon disappeared?
export default (L) => {
  const { THREE, mesh, S, group, clay, glossy, planet, stars, rng, ease, easeIO, back, clamp, lerp } = L;
  const SPACE = ['#04081a', '#14234d'];
  const SPACECAM = { p: [0, 0, 9.5], l: [0, 0, 0], d: .15 };

  function earthChar(parent, pos, r = 1.5, o = {}) {
    const g = group(parent, pos); const e = planet(g, 'earth', r);
    const face = group(g); const eyes = [L.eye(face, [-.42 * r / 1.5, .3, r * .93], .28 * r / 1.5), L.eye(face, [.42 * r / 1.5, .3, r * .93], .28 * r / 1.5)];
    const m = mesh(new THREE.TorusGeometry(.2 * r / 1.5, .05, 10, 24, Math.PI), clay('#123', { smooth: true }), face, [0, -.25, r * .99]); m.rotation.z = Math.PI;
    return { g, e, face, eyes, mouth: m };
  }
  function moonChar(parent, pos, r = .55) {
    const g = group(parent, pos); planet(g, 'moon', r);
    const eyes = [L.eye(g, [-.18 * r / .55, .1, r * .9], .13 * r / .55), L.eye(g, [.18 * r / .55, .1, r * .9], .13 * r / .55)];
    return { g, eyes };
  }
  function space(root, ctx) { stars(root, 600, 4); }
  const sunlit = (ctx, k = 1) => { ctx.lights.hemi.intensity = .25 * k; ctx.lights.sun.intensity = 3.2 * k; ctx.lights.fill.intensity = .35 * k; };

  return [
    { // 0: moon pops
      sky: SPACE, floor: null, cam: SPACECAM,
      build(root, _, ctx) { space(root); const E = earthChar(root, [0, -.4, 0]); const M = moonChar(root, [0, 0, 0]);
        const bits = [], r = rng(3); for (let i = 0; i < 26; i++) { const b = mesh(S(.06 + r() * .08, 8, 6), clay('#c9c4bd'), root); b.userData.v = new THREE.Vector3(r() - .5, r() - .5, r() - .5).normalize().multiplyScalar(1 + r() * 2); bits.push(b); }
        return (lt, t) => { sunlit(ctx); E.g.rotation.y = Math.sin(t * .5) * .2; const a = 2.2 + t * .8; const mp = new THREE.Vector3(Math.cos(a) * 2.6, 1.6 + Math.sin(a) * .3, Math.sin(a) * 1.5 + .5);
          const pop = clamp((lt - 1.3) / .15); M.g.position.copy(mp); M.g.scale.setScalar((1 + pop * .5) * (pop >= 1 ? 0 : 1));
          M.eyes.forEach(e => e.look(-.5, -.3));
          const fly = clamp(lt - 1.45, 0, 3); bits.forEach(b => { b.visible = pop >= 1 && fly < 1.8; b.position.copy(mp).addScaledVector(b.userData.v, fly * 1.4); });
          E.eyes.forEach(e => { e.look(lt < 1.4 ? .5 : 0.6, lt < 1.4 ? .4 : .5); e.scale.setScalar(pop >= 1 ? 1.25 : 1); }); E.mouth.scale.y = pop >= 1 ? -1 : 1; };
      }
    },
    { // 1: dark nights
      sky: ['#000000', '#05091a'], floor: null, cam: { p: [0, 0, 8.5], l: [0, 0, 0], d: .2 },
      build(root, _, ctx) { space(root); const E = earthChar(root, [0, -.2, 0]);
        const lamps = [], r = rng(8); for (let i = 0; i < 14; i++) { const th = (r() - .5) * 1.6, ph = (r() - .5) * 1.4; const p = new THREE.Vector3(Math.sin(th) * Math.cos(ph), Math.sin(ph), Math.cos(th) * Math.cos(ph)).multiplyScalar(1.52);
          if (p.z > 1.2 && p.y > -.1) continue; lamps.push(mesh(S(.05, 8, 6), clay('#ffd27a', { emissive: '#ffb020', ei: 2 }), E.g, [p.x, p.y, p.z])); }
        return (lt, t) => { const k = lerp(1, .22, ease(lt / 2)); sunlit(ctx, k); E.g.rotation.y = Math.sin(t * .4) * .15;
          E.eyes.forEach(e => { e.look(Math.sin(t * 2) * .5, .1); e.scale.y = lt > 2.2 ? .7 : 1; }); }; }
    },
    { // 2: tide bulge shrinking
      sky: SPACE, floor: null, cam: { p: [0, .4, 11], l: [0, .6, 0], d: .12 },
      build(root, _, ctx) { space(root); const E = earthChar(root, [0, -.6, 0]);
        const bulge = mesh(S(1.62, 48, 36), glossy('#58b7ff', { opacity: .5, unique: true }), root, [0, -.6, 0]); bulge.castShadow = false;
        const M = moonChar(root, [0, 2.9, 0]);
        return (lt, t) => { sunlit(ctx); E.g.rotation.y = t * .3; const k = easeIO((lt - 3.5) / 2.5);
          bulge.scale.set(.97, 1.28 - .19 * k, .97); bulge.material.opacity = .5;
          M.g.scale.setScalar(1 - k); M.g.position.y = 2.9 + Math.sin(t * 2) * .1; M.eyes.forEach(e => e.look(0, -.6)); E.eyes.forEach(e => e.look(0, .6)); }; }
    },
    { // 3: confused crab in a tide pool
      sky: ['#2a6aa3', '#9ad0f0'], floor: '#e3cf9c', cam: { p: [0, 2.6, 10], l: [0, .8, 0], d: .2 },
      build(root) {
        const water = mesh(new THREE.CylinderGeometry(3.2, 3.2, .1, 48), glossy('#3fa9e8', { opacity: .75, unique: true }), root, [0, .3, -1.5]); water.castShadow = false;
        [[-2.4, -1.8, 1], [2.3, -1.2, .8], [1.6, -3, 1.2], [-1.2, -3.4, .9]].forEach(([x, z, s], i) => mesh(S(s, 20, 14), clay('#8a8f99'), root, [x, s * .35, z], [1.2, .7, 1]));
        const c = group(root, [0, 0, .6]); const red = clay('#e2533c');
        mesh(S(.8, 32, 24), red, c, [0, .55, 0], [1.3, .55, 1]);
        const eyes = [-1, 1].map(s => { mesh(new THREE.CylinderGeometry(.05, .05, .5, 8), red, c, [s * .25, 1.0, .45]); return L.eye(c, [s * .25, 1.3, .45], .16); });
        const claws = [-1, 1].map(s => { const p = group(c, [s * 1.05, .6, .35]); mesh(new THREE.CapsuleGeometry(.1, .45, 6, 10), red, p, [s * .25, .1, .1]).rotation.z = s * 1.0;
          const pin = group(p, [s * .55, .35, .15]); mesh(S(.25, 16, 12), red, pin, [0, 0, 0], [1, .7, .6]); return { p, pin }; });
        for (let i = 0; i < 3; i++) [-1, 1].forEach(s => mesh(new THREE.CapsuleGeometry(.05, .45, 4, 8), red, c, [s * (.85 + i * .05), .25, -.3 + i * .3]).rotation.z = s * .9);
        return (lt, t) => { water.position.y = lerp(.3, -.2, ease((lt - .3) / 2.2)); water.scale.setScalar(lerp(1, .55, ease((lt - .3) / 2.2)));
          c.rotation.y = Math.sin(t * 2.2) * .7; c.position.x = Math.sin(t * 1.1) * .5;
          eyes.forEach((e, i) => e.look(Math.sin(t * 3 + i) * .6, .1)); claws.forEach((cl, i) => cl.p.rotation.x = Math.sin(t * 6 + i) * .3); };
      }
    },
    { // 4: axis wobble
      sky: SPACE, floor: null, cam: { p: [0, .6, 9], l: [0, 0, 0], d: .15 },
      build(root, _, ctx) { space(root); const piv = group(root); const E = earthChar(piv, [0, 0, 0]);
        mesh(new THREE.CylinderGeometry(.05, .05, 4.6, 10), clay('#ff4d4d', { emissive: '#ff2020', ei: .5 }), piv);
        return (lt, t) => { sunlit(ctx); const amp = lerp(.41, 1.1, ease((lt - 1.5) / 4)); piv.rotation.z = amp * (.8 + .2 * Math.sin(t * 2.3));
          piv.rotation.x = Math.sin(t * 1.7) * amp * .5; E.e.rotation.y = t * .8; E.eyes.forEach(e => e.look(Math.sin(t * 3) * .5, Math.cos(t * 3) * .4)); E.mouth.scale.y = lt > 2 ? -1 : 1; }; }
    },
    { // 5: wild seasons
      sky: SPACE, floor: null, cam: { p: [0, .3, 9], l: [0, 0, 0], d: .15 },
      build(root, _, ctx) { space(root); const E = earthChar(root, [0, -.3, 0]);
        const caps = [.15, .3, .45, .6, .75, .9, 1.05, 1.2].map(th => { const c = mesh(new THREE.SphereGeometry(1.53, 48, 16, 0, Math.PI * 2, 0, th), clay('#ffffff', { emissive: '#bfe6ff', ei: .2 }), E.g); c.castShadow = false; return c; });
        const sun = mesh(S(.8, 32, 24), clay('#ffcf3a', { emissive: '#ffb000', ei: 1.4, smooth: true }), root, [-3, 3.2, -3]);
        return (lt, t) => { sunlit(ctx); const s = (Math.sin(t * 2.2) + 1) / 2; caps.forEach((c, i) => c.visible = i === Math.min(7, Math.floor(s * 8)));
          sun.scale.setScalar(.7 + (1 - s) * .7); E.g.rotation.z = Math.sin(t * 2.2) * .5; E.eyes.forEach(e => e.look(s - .5, .3)); E.mouth.scale.y = s > .5 ? -1 : 1; }; }
    },
    { // 6: moon MVP with medal
      sky: SPACE, floor: null, cam: { p: [0, 0, 11.5], l: [0, .1, 0], d: .15 },
      build(root, _, ctx) { space(root); const E = earthChar(root, [-.7, -1.4, -.5], 1.15); const M = moonChar(root, [.7, 1.3, .5], .75);
        const medal = group(M.g, [0, -.9, .75]); mesh(new THREE.CylinderGeometry(.28, .28, .06, 32), clay('#ffcc33', { metal: .6, rough: .35 }), medal).rotation.x = Math.PI / 2;
        mesh(new THREE.TorusGeometry(.55, .03, 6, 32, Math.PI), clay('#e63946'), medal, [0, .55, -.1]);
        const glow = new THREE.PointLight('#fff1b0', 0, 6); M.g.add(glow);
        return (lt, t) => { sunlit(ctx); M.g.position.y = 1.3 + Math.abs(Math.sin(t * 3)) * .3; M.g.rotation.z = Math.sin(t * 3) * .1; glow.intensity = 3;
          medal.rotation.z = Math.sin(t * 4) * .3; M.eyes.forEach(e => e.look(-.3, -.2)); E.eyes.forEach(e => e.look(.6, .6)); E.g.rotation.y = .3; }; }
    }
  ];
};
