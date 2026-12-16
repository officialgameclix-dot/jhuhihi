import math, random
from mathutils import Vector


def build(z):
    VO, VE, WT, F = z.VO, z.VE, z.WT, z.F
    random.seed(4)
    bronze = z.mat('bronze', (0.78, 0.5, 0.24), 0.32, metal=1.0)
    bronze_d = z.mat('bronze_dark', (0.55, 0.34, 0.16), 0.45, metal=1.0)
    corr = z.mat('corroded', (0.22, 0.42, 0.33), 0.9)
    sand = z.mat('sand', (0.55, 0.5, 0.38), 0.95)
    wood = z.mat('wood', (0.36, 0.2, 0.1), 0.6)
    brass = z.mat('brass_helmet', (0.85, 0.62, 0.3), 0.25, metal=1.0)
    glass = z.mat('glass', (0.7, 0.85, 0.9), 0.05, trans=1.0)
    gold = z.mat('sun', (1.0, 0.55, 0.1), 0.3, emit=(1.0, 0.45, 0.05), es=2.5)
    moon = z.mat('moon', (0.85, 0.85, 0.8), 0.6)
    dark = z.mat('darkdisc', (0.0, 0.0, 0.0), 0.95)
    xray = z.mat('xray', (0.05, 0.2, 0.35), 0.3, emit=(0.1, 0.5, 0.9), es=0.25, alpha=0.22)
    xg = z.mat('xraygear', (0.2, 0.7, 1.0), 0.2, emit=(0.2, 0.75, 1.0), es=2.5)
    scanm = z.mat('scanplane', (0.5, 1, 1), 0.2, emit=(0.3, 0.9, 1.0), es=3.0, alpha=0.6)

    def lump(loc, size=1.0, coll=None, m=corr, seed=1):
        o = z.prim('ico', loc, (size * 1.2, size * 0.8, size * 0.9), m=m, coll=coll, subdivisions=4)
        tex = z.bpy.data.textures.new(f'noise{seed}', 'CLOUDS'); tex.noise_scale = 0.25; tex.noise_depth = 4
        d = o.modifiers.new('disp', 'DISPLACE'); d.texture = tex; d.strength = 0.6 * size; d.texture_coords = 'GLOBAL' if False else 'LOCAL'
        return o

    # ── shot 1: underwater wreck ──
    X = 0; c1 = z.coll('s1')
    z.backdrop((X, 4, -0.02), (0.03, 0.18, 0.26), 60, c1, name='seabg')
    fl = z.prim('plane', (X, -2, 0), (30, 30, 1), m=sand, coll=c1)
    tex = z.bpy.data.textures.new('dunes', 'CLOUDS'); tex.noise_scale = 1.5
    fl.modifiers.new('sub', 'SUBSURF').levels = 5; fl.modifiers['sub'].render_levels = 5; fl.modifiers['sub'].subdivision_type = 'SIMPLE'
    d = fl.modifiers.new('d', 'DISPLACE'); d.texture = tex; d.strength = 0.25
    z.SC.world.node_tree.nodes['Background'].inputs[0].default_value = (0.02, 0.12, 0.18, 1)
    z.area((X, -2, 8), (X, 0, 0), 900, 8, (0.6, 0.9, 1.0), c1)
    z.area((X - 4, -6, 3), (X, 0, 1), 300, 5, (0.4, 0.8, 1.0), c1)
    for i in range(9):  # amphorae and rocks
        x, y = X + random.uniform(-4, 4), random.uniform(-1, 3.5)
        if i % 3 == 0:
            a = z.prim('sphere', (x, y, 0.25), (0.22, 0.22, 0.45), rot=(random.uniform(1.2, 1.7), 0, random.uniform(0, 3)), m=z.mat('clay', (0.55, 0.3, 0.18), 0.8), coll=c1)
        else:
            lump((x, y, 0.1), random.uniform(0.15, 0.4), c1, z.mat('rock', (0.3, 0.32, 0.3), 0.9), seed=i + 10)
    L = lump((X + 0.4, -0.4, 0.35), 0.42, c1, seed=2)
    rope = z.prim('cyl', (X + 0.4, -0.4, 4.5), (0.025, 0.025, 4), m=z.mat('rope', (0.6, 0.5, 0.35), 0.9), coll=c1)
    z.key(L, F(VO('a01') + 1.5), loc=(X + 0.4, -0.4, 0.35)); z.key(L, F(VE('a01') + .4), loc=(X + 0.4, -0.4, 2.6))
    z.key(rope, F(VO('a01') + 1.5), loc=(X + 0.4, -0.4, 4.75)); z.key(rope, F(VE('a01') + .4), loc=(X + 0.4, -0.4, 7.0))
    divers = []
    for k, (dx, dy, fx) in enumerate([(-1.0, -0.9, 1), (1.6, 0.3, -1)]):
        P = z.person((X + dx, dy, 0), shirt=(0.75, 0.7, 0.6), coll=c1, name=f'diver{k}', hat='bald', face=(fx * 0.6, -1, 0))
        hel = z.prim('sphere', (0, 0, 0.02), (0.36, 0.36, 0.38), m=brass, coll=c1); z.parent_local(hel, P['head'])
        win = z.prim('cyl', (0, -0.34, 0.02), (0.17, 0.17, 0.03), rot=(math.pi / 2, 0, 0), m=glass, coll=c1); z.parent_local(win, P['head'])
        z.key(P['armR'], F(1.0), rot=(-0.6, 0.1, 0)); z.key(P['armR'], F(3.0), rot=(-2.4, 0.1, 0)); z.key(P['armR'], F(5.5), rot=(-1.0, 0.1, 0))
        z.key(P['armL'], F(1.0), rot=(-0.3, -0.1, 0)); z.key(P['armL'], F(3.4), rot=(-2.0, -0.1, 0))
        divers.append(P)
    bub = z.mat('bubble', (0.9, 0.97, 1.0), 0.0, trans=1.0, ior=1.1)
    for i in range(26):
        b = z.prim('sphere', (X + random.uniform(-2.5, 2.5), random.uniform(-1.5, 1), 0.5), (0.04 + random.random() * .05,) * 3, m=bub, coll=c1, segments=16, ring_count=8)
        t0 = random.uniform(-2, VE('a01')); z.key(b, F(max(0, t0)), loc=(b.location.x, b.location.y, 0.4 + (0 if t0 > 0 else -t0 * 0.9)))
        z.key(b, F(t0 + 6), loc=(b.location.x + random.uniform(-.3, .3), b.location.y, 6))
    cam1 = z.camera((X + 0.5, -7.5, 1.3), (X + 0.2, 0, 1.0), 32, 2.8, coll=c1, name='cam1')
    z.cam_key(cam1, 1, (X + 0.8, -7.6, 1.2), (X + 0.3, 0, 0.9)); z.cam_key(cam1, F(VE('a01')), (X + 0.2, -5.6, 1.9), (X + 0.3, 0, 1.9))
    z.shot_cut(cam1, 0)

    # ── shot 2: museum table, the lump cracks to show a gear ──
    X = 60; c2 = z.coll('s2')
    z.backdrop((X, 3, 0), (0.08, 0.08, 0.1), 40, c2, name='mus')
    z.rcube((X, 0, 0.45), (1.6, 1.0, 0.45), m=z.mat('cloth_dark', (0.12, 0.05, 0.05), 0.9), coll=c2)
    z.area((X + 1.5, -2.5, 4.0), (X, 0, 1.0), 220, 2.5, (1, 0.9, 0.75), c2)
    z.area((X - 3, -1, 2), (X, 0, 1), 150, 4, (0.6, 0.75, 1), c2)
    z.area((X, 3, 3), (X, 0, 1), 250, 2, (1, 1, 1), c2)
    lm = z.mat('corroded2', (0.1, 0.2, 0.15), 0.95); hl = lump((X - 0.02, 0, 1.25), 0.38, c2, lm, seed=3); hr = lump((X + 0.02, 0, 1.25), 0.38, c2, lm, seed=4)
    for o in (hl, hr):
        b = o.modifiers.new('cut', 'BOOLEAN')
    cutL = z.prim('cube', (X + 0.6, 0, 1.25), (0.6, 1, 1), coll=c2); cutR = z.prim('cube', (X - 0.6, 0, 1.25), (0.6, 1, 1), coll=c2)
    hl.modifiers['cut'].object = cutL; hr.modifiers['cut'].object = cutR; cutL.hide_render = cutR.hide_render = True; cutL.display_type = cutR.display_type = 'WIRE'
    z.parent(cutL, hl); z.parent(cutR, hr)
    g = z.gear(36, 0.28, 0.04, 0.06, m=z.mat('greengear', (0.16, 0.3, 0.22), 0.75, metal=0.5), loc=(X, -0.05, 1.27), rot=(math.pi / 2, 0, 0), coll=c2)
    fo = F(WT('a02', 'spotted') - .2)
    z.key(hl, fo, loc=hl.location[:]); z.key(hr, fo, loc=hr.location[:])
    z.key(hl, fo + 14, loc=(X - 0.32, 0, 1.2), rot=(0, 0.25, 0)); z.key(hr, fo + 14, loc=(X + 0.32, 0, 1.2), rot=(0, -0.25, 0))
    z.key(hl, fo, rot=(0, 0, 0)); z.key(hr, fo, rot=(0, 0, 0))
    cam2 = z.camera((X, -3.2, 1.7), (X, 0, 1.25), 50, 2.0, coll=c2, name='cam2')
    z.cam_key(cam2, F(VO('a02') - .2), (X + 0.6, -3.3, 1.8), (X, 0, 1.25)); z.cam_key(cam2, F(VE('a02')), (X + 0.05, -2.6, 1.5), (X, 0, 1.25))
    z.shot_cut(cam2, VO('a02') - .25)

    # ── device (shots 3, 5, 6): wooden case with bronze front dial ──
    def device(X, coll, name):
        root = z.empty((X, 0, 1.3), coll, name)
        box = z.rcube((0, 0.25, 0), (0.75, 0.25, 1.0), m=wood, bevel=0.04, coll=coll); z.parent_local(box, root)
        plate = z.prim('cyl', (0, -0.01, 0.15), (0.58, 0.58, 0.02), rot=(math.pi / 2, 0, 0), m=bronze, coll=coll); z.parent_local(plate, root)
        ring = z.prim('torus', (0, -0.04, 0.15), (1, 1, 1), rot=(math.pi / 2, 0, 0), m=bronze_d, coll=coll, major_radius=0.5, minor_radius=0.025); z.parent_local(ring, root)
        for k in range(12):
            a = 2 * math.pi * k / 12
            t = z.rcube((0.44 * math.sin(a), -0.05, 0.15 + 0.44 * math.cos(a)), (0.008, 0.01, 0.05), rot=(0, a, 0), m=bronze_d, bevel=0.004, coll=coll); z.parent_local(t, root)
        crank = z.empty((0.76, 0.25, 0), coll, name + '_crank'); z.parent_local(crank, root)
        arm = z.rcube((0.06, 0, 0.12), (0.02, 0.02, 0.14), m=bronze, bevel=0.01, coll=coll); z.parent_local(arm, crank)
        knob = z.prim('cyl', (0.12, 0, 0.24), (0.03, 0.03, 0.07), rot=(0, math.pi / 2, 0), m=wood, coll=coll); z.parent_local(knob, crank)
        crank.rotation_euler = (0, 0, 0)
        ptr = []
        for k, (ln, m_) in enumerate([(0.42, gold), (0.33, moon)]):
            p = z.empty((0, -0.07 - 0.02 * k, 0.15), coll, f'{name}_ptr{k}'); z.parent_local(p, root)
            bar = z.rcube((0, 0, ln / 2), (0.012, 0.006, ln / 2), m=bronze, bevel=0.004, coll=coll); z.parent_local(bar, p)
            ball = z.prim('sphere', (0, -0.02, ln), (0.045, 0.045, 0.045), m=m_, coll=coll); z.parent_local(ball, p)
            ptr.append(p)
        return root, crank, ptr

    # ── shot 3: hero reveal on a turntable ──
    X = 120; c3 = z.coll('s3')
    z.backdrop((X, 3, 0), (0.12, 0.1, 0.09), 40, c3, name='bd3')
    z.studio((X, 0, 1.3), (X, 0, 1.3), 900, 250, 700, coll=c3)
    stand = z.prim('cyl', (X, 0, 0.15), (0.9, 0.9, 0.15), m=z.mat('stand', (0.08, 0.08, 0.09), 0.4), coll=c3)
    dev3, crank3, ptr3 = device(X, c3, 'dev3')
    z.key(dev3, F(VO('a03') - .3), rot=(0, 0, -0.7)); z.key(dev3, F(VE('a03') + .3), rot=(0, 0, 0.35))
    cam3 = z.camera((X, -4.3, 2.0), (X, 0, 1.3), 40, 4.0, coll=c3, name='cam3')
    z.cam_key(cam3, F(VO('a03') - .3), (X - 0.3, -4.6, 1.6), (X, 0, 1.35)); z.cam_key(cam3, F(VE('a03') + .3), (X + 0.2, -3.6, 2.1), (X, 0, 1.4))
    z.shot_cut(cam3, VO('a03') - .3)

    # ── shot 4: exploded view, 30 gears ──
    X = 180; c4 = z.coll('s4')
    z.backdrop((X, 6, -2), (0.05, 0.05, 0.07), 60, c4, name='bd4')
    z.studio((X, 0, 2), (X, 0, 2), 1200, 300, 900, coll=c4)
    random.seed(9); t0, t1 = VO('a04') - .3, VE('a04') + .4
    gears = []
    layout = [(0, 0, 0, 1.0, 48)]
    for i in range(29):
        ang = random.uniform(0, 2 * math.pi); rr = random.uniform(0.9, 2.3)
        layout.append((rr * math.cos(ang), random.uniform(-1.2, 1.6), rr * math.sin(ang) * 1.5, random.uniform(0.22, 0.6), random.choice([15, 20, 24, 32, 38])))
    for i, (gx, gy, gz, r, n) in enumerate(layout):
        g = z.gear(n, r, 0.05 * max(r, .4), 0.06, m=bronze if i % 3 else bronze_d, loc=(X, 0.4, 2), rot=(math.pi / 2, 0, 0), coll=c4, spokes=4 if i == 0 else 3)
        fa = F(t0 + 0.05 * i)
        z.key(g, fa, loc=(X + gx * 0.1, 0.4, 2 + gz * 0.1), scale=0.05)
        z.key(g, fa + 16, loc=(X + gx, gy, 2 + gz), scale=1.0)
        spd = (1 if i % 2 else -1) * 1.0 / r
        z.key(g, fa, rot=(math.pi / 2, 0, 0)); z.key(g, F(t1), rot=(math.pi / 2, spd * (t1 - t0) * 1.2, 0))
        gears.append(g)
    cam4 = z.camera((X, -9, 2.5), (X, 0, 2), 35, 5.6, coll=c4, name='cam4')
    z.cam_key(cam4, F(t0), (X - 1.5, -9.5, 3.0), (X, 0, 2)); z.cam_key(cam4, F(t1), (X + 1.5, -7.0, 2.2), (X, 0, 2))
    z.shot_cut(cam4, t0)

    # ── shot 5: crank turns, pointers sweep ──
    X = 240; c5 = z.coll('s5')
    z.backdrop((X, 3, 0), (0.12, 0.1, 0.09), 40, c5, name='bd5')
    z.studio((X, 0, 1.3), (X, 0, 1.3), 900, 250, 700, coll=c5)
    dev5, crank5, ptr5 = device(X, c5, 'dev5')
    a5, b5 = VO('a05') - .2, VE('a05') + .3
    z.key(crank5, F(a5), rot=(0, 0, 0)); z.key(crank5, F(b5), rot=(4 * math.pi, 0, 0))
    z.key(ptr5[0], F(a5), rot=(0, 0, 0)); z.key(ptr5[0], F(b5), rot=(0, 2.4, 0))
    z.key(ptr5[1], F(a5), rot=(0, 0.5, 0)); z.key(ptr5[1], F(b5), rot=(0, 5.2, 0))
    cam5 = z.camera((X + 1.4, -2.6, 1.6), (X + 0.4, 0, 1.3), 45, 2.8, coll=c5, name='cam5')
    z.cam_key(cam5, F(a5), (X + 1.6, -2.2, 1.5), (X + 0.6, 0.1, 1.3)); z.cam_key(cam5, F(WT('a05', 'gears') - .1), (X + 0.2, -2.4, 1.6), (X, 0, 1.4))
    z.cam_key(cam5, F(b5), (X, -2.0, 1.5), (X, 0, 1.45))
    z.shot_cut(cam5, a5)

    # ── shot 6: eclipse on the dial, then the games dial ──
    X = 300; c6 = z.coll('s6')
    z.backdrop((X, 3, 0), (0.03, 0.03, 0.06), 40, c6, name='bd6')
    z.area((X, -3, 4), (X, 0, 1.5), 300, 4, (0.8, 0.85, 1), c6)
    sun = z.prim('sphere', (X, 0, 1.6), (0.5, 0.5, 0.5), m=gold, coll=c6)
    md = z.prim('cyl', (X - 1.6, -0.6, 1.6), (0.52, 0.52, 0.02), rot=(math.pi / 2, 0, 0), m=dark, coll=c6)
    e0, e1 = WT('a06', 'eclipses') - .4, WT('a06', 'advance,') + .2
    z.key(md, F(e0), loc=(X - 1.6, -0.6, 1.75)); z.key(md, F(e1), loc=(X, -0.6, 1.6))
    z.anim_emission(gold, [(F(e1 - .2), 2.5), (F(e1 + .1), 1.0)])
    corona = z.prim('torus', (X, -0.55, 1.6), (1, 1, 1), rot=(math.pi / 2, 0, 0), m=z.mat('corona', (1, 0.9, 0.7), 0.3, emit=(1, 0.85, 0.6), es=8), coll=c6, major_radius=0.53, minor_radius=0.02)
    z.hide_until(corona, F(e1))
    # games dial (4 sectors) appears below
    gd = z.empty((X, -0.3, 0.2), c6, 'gamesdial')
    face = z.prim('cyl', (0, 0, 0), (0.45, 0.45, 0.02), rot=(math.pi / 2, 0, 0), m=bronze, coll=c6); z.parent_local(face, gd)
    for k in range(4):
        a = math.pi / 2 * k
        t = z.rcube((0.3 * math.sin(a + math.pi / 4) * 0 + 0.22 * math.sin(a), -0.03, 0.22 * math.cos(a)), (0.004, 0.01, 0.2), rot=(0, a + math.pi / 4, 0), m=bronze_d, bevel=0.002, coll=c6); z.parent_local(t, gd)
    gp = z.empty((X, -0.36, 0.2), c6, 'gptr'); bar = z.rcube((0, 0, 0.17), (0.015, 0.008, 0.17), m=gold, bevel=0.005, coll=c6); z.parent_local(bar, gp)
    g0 = WT('a06', 'track') - .3
    z.key(gd, F(g0), loc=(X, -0.3, -0.6)); z.key(gd, F(g0 + .5), loc=(X, -0.3, 0.35)); z.key(gp, F(g0), loc=(X, -0.36, -0.6)); z.key(gp, F(g0 + .5), loc=(X, -0.36, 0.35))
    for k in range(4):
        z.key(gp, F(g0 + .6 + k * .5), rot=(0, math.pi / 2 * k + 0.78, 0))
    cam6 = z.camera((X, -5.5, 1.4), (X, 0, 1.2), 40, coll=c6, name='cam6')
    z.cam_key(cam6, F(VO('a06') - .2), (X, -5.8, 1.6), (X, 0, 1.5)); z.cam_key(cam6, F(g0), (X, -5.0, 1.5), (X, 0, 1.45)); z.cam_key(cam6, F(VE('a06') + .3), (X, -4.4, 1.0), (X, 0, 0.9))
    z.shot_cut(cam6, VO('a06') - .2)

    # ── shot 7: X-ray scan of a fragment ──
    X = 360; c7 = z.coll('s7')
    z.backdrop((X, 3, 0), (0.01, 0.02, 0.04), 40, c7, name='bd7')
    z.area((X, -3, 3), (X, 0, 1.3), 150, 4, (0.5, 0.8, 1), c7)
    fr = lump((X, 0, 1.3), 0.7, c7, xray, seed=7)
    random.seed(3)
    for i in range(7):
        g = z.gear(random.choice([20, 28, 36]), random.uniform(0.15, 0.32), 0.03, 0.03, m=xg, loc=(X + random.uniform(-.45, .45), random.uniform(-.2, .2), 1.3 + random.uniform(-.3, .3)), rot=(math.pi / 2, random.uniform(0, 3), 0), coll=c7, spokes=3)
    sp = z.prim('cube', (X, 0, 1.3), (0.006, 1.2, 1.0), m=scanm, coll=c7)
    s0, s1 = VO('a07') + .5, WT('a07', 'revealed') + .4
    z.key(sp, F(s0), loc=(X - 1.3, 0, 1.3)); z.key(sp, F(s1), loc=(X + 1.3, 0, 1.3)); z.key(sp, F(s1 + 1.2), loc=(X - 1.0, 0, 1.3))
    z.anim_emission(xg, [(F(s0), 0.2), (F(s1), 2.5)])
    z.key(fr, F(VO('a07') - .2), rot=(0, 0, -0.4)); z.key(fr, F(z.FILM['dur']), rot=(0, 0, 0.5))
    cam7 = z.camera((X, -4, 1.5), (X, 0, 1.3), 45, 4, coll=c7, name='cam7')
    z.cam_key(cam7, F(VO('a07') - .2), (X - 0.4, -4.4, 1.7), (X, 0, 1.3)); z.cam_key(cam7, F(z.FILM['dur']), (X + 0.3, -3.2, 1.4), (X, 0, 1.3))
    z.shot_cut(cam7, VO('a07') - .2)
