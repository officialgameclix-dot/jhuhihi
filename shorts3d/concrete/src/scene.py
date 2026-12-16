import math, random


def build(z):
    VO, VE, WT, F = z.VO, z.VE, z.WT, z.F
    random.seed(11)
    stone = z.mat('travertine', (0.78, 0.68, 0.52), 0.8)
    conc = z.mat('concrete', (0.36, 0.34, 0.31), 0.9)
    agg = [z.mat('agg1', (0.42, 0.36, 0.3), 0.8), z.mat('agg2', (0.6, 0.45, 0.32), 0.8), z.mat('agg3', (0.3, 0.3, 0.32), 0.8)]
    lime = z.mat('lime', (0.97, 0.96, 0.92), 0.5, emit=(1, 1, 0.9), es=0.0)
    water = z.mat('water', (0.3, 0.6, 0.9), 0.05, trans=0.9, ior=1.33)
    cryst = z.mat('crystal', (0.95, 0.98, 1.0), 0.1, emit=(0.8, 0.95, 1.0), es=1.2)
    sky = (0.45, 0.65, 0.9)

    # ── shot 1: Roman aqueduct ──
    X = 0; c1 = z.coll('s1')
    z.SC.world.node_tree.nodes['Background'].inputs[0].default_value = (*sky, 1)
    z.SC.world.node_tree.nodes['Background'].inputs[1].default_value = 0.55
    g = z.prim('plane', (X, 0, 0), (40, 40, 1), m=z.mat('grass', (0.35, 0.45, 0.2), 0.9), coll=c1)
    sun = z.bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.0; sun.angle = 0.05
    so = z.bpy.data.objects.new('sun', sun); c1.objects.link(so); so.rotation_euler = (0.9, 0.2, 0.8)
    wall = z.rcube((X, 0, 2.6), (9, 0.6, 2.6), m=stone, bevel=0.03, coll=c1)
    for k in range(-4, 5):
        cut = z.prim('cyl', (X + k * 2.0, 0, 2.2), (0.72, 0.72, 1.0), rot=(math.pi / 2, 0, 0), coll=c1)
        box = z.prim('cube', (X + k * 2.0, 0, 1.1), (0.72, 1.0, 1.1), coll=c1)
        for cc in (cut, box):
            cc.hide_render = True; cc.display_type = 'WIRE'
            b = wall.modifiers.new('arch', 'BOOLEAN'); b.object = cc; b.solver = 'EXACT'
    top = z.rcube((X, 0, 5.35), (9.2, 0.75, 0.15), m=stone, bevel=0.03, coll=c1)
    cam1 = z.camera((X - 6, -9, 1.5), (X, 0, 3), 28, coll=c1, name='cam1')
    z.cam_key(cam1, 1, (X - 7, -10, 1.2), (X - 1, 0, 3.0)); z.cam_key(cam1, F(VE('c01')), (X + 2, -7.5, 2.0), (X + 1, 0, 3.4))
    z.shot_cut(cam1, 0)

    # ── slab with aggregate and lime lumps (shots 2-5) ──
    X = 60; c2 = z.coll('s2')
    z.backdrop((X, 4, -1), (0.16, 0.17, 0.2), 40, c2, name='bd2')
    z.studio((X, 0, 1.2), (X, 0, 1.2), 260, 70, 300, coll=c2)
    halves = []
    for side in (-1, 1):
        h = z.empty((X, 0, 0), c2, f'half{side}')
        body = z.rcube((side * 0.62, 0, 1.2), (0.6, 0.5, 0.9), m=conc, bevel=0.02, coll=c2); z.parent_local(body, h)
        for i in range(26):
            p = (side * random.uniform(0.1, 1.15), -0.5, 1.2 + random.uniform(-0.85, 0.85))
            st = z.prim('ico', p, (random.uniform(0.05, 0.12),) * 3, m=random.choice(agg), coll=c2, subdivisions=2)
            st.scale = (st.scale.x, st.scale.y * 0.3, st.scale.z * 0.8); z.parent_local(st, h)
        halves.append(h)
    lumps = []
    for (lx, lz, r) in [(-0.7, 1.7, 0.1), (0.5, 0.65, 0.09), (0.85, 1.6, 0.08), (-0.4, 0.55, 0.08), (0.04, 1.25, 0.11)]:
        lp = z.prim('sphere', (X + lx, -0.48, lz), (r, r * 0.5, r), m=lime, coll=c2); lumps.append(lp)
    key_lump = lumps[-1]
    for lp in lumps[:2]:
        z.parent(lp, halves[0])
    for lp in lumps[2:4]:
        z.parent(lp, halves[1])
    # crack: halves part slightly, then close
    k0, k1 = WT('c04', 'crack') - .2, WT('c04', 'forms') + .3
    for h, side in zip(halves, (-1, 1)):
        z.key(h, F(k0), loc=(X, 0, 0)); z.key(h, F(k1), loc=(X + side * 0.06, 0, 0))
        z.key(h, F(WT('c05', 'sealing') - .1), loc=(X + side * 0.06, 0, 0)); z.key(h, F(WT('c05', 'shut.') + .2), loc=(X + side * 0.012, 0, 0))
    # rain + water in the crack
    for i in range(18):
        d = z.prim('sphere', (X, -0.3, 3), (0.025, 0.025, 0.06), m=water, coll=c2, segments=12, ring_count=6)
        tt = WT('c04', 'rainwater') - .3 + i * 0.09
        z.key(d, F(tt), loc=(X + random.uniform(-.03, .03), -0.3, 3.4)); z.key(d, F(tt) + 10, loc=(X, -0.3, 2.1)); z.hide_until(d, F(tt), F(tt) + 11)
    wcol = z.prim('cube', (X, -0.3, 2.1), (0.05, 0.25, 0.5), m=water, coll=c2)
    w0, w1 = WT('c04', 'seeps') - .1, WT('c04', 'lumps.')
    z.key(wcol, F(w0), loc=(X, -0.3, 2.1), scale=(0.05, 0.25, 0.001)); z.key(wcol, F(w1), loc=(X, -0.3, 1.6), scale=(0.05, 0.25, 0.5))
    z.anim_color(water, [(F(VO('c05') + .6), (0.3, 0.6, 0.9)), (F(WT('c05', 'calcium,') + .2), (0.85, 0.88, 0.9))])
    z.key(wcol, F(WT('c05', 'grow') - .2), scale=(0.05, 0.25, 0.5)); z.key(wcol, F(WT('c05', 'shut.')), scale=(0.001, 0.25, 0.5))
    # lime lump glows (2023), then dissolves; crystals grow in the crack
    z.anim_emission(lime, [(F(VO('c03') + .2), 0.0), (F(WT('c03', 'lime') - .1), 2.5), (F(VE('c03') + .5), 0.3)])
    z.key(key_lump, F(WT('c05', 'dissolves,') - .3), scale=(0.11, 0.055, 0.11)); z.key(key_lump, F(WT('c05', 'calcium,')), scale=(0.03, 0.015, 0.03))
    for i in range(22):
        cz = 1.0 + i * 0.045 + random.uniform(-.02, .02)
        cr = z.rcube((X + random.uniform(-0.03, 0.03), -0.57, cz), (0.06, 0.03, 0.016), rot=(0, random.uniform(-.8, .8), 0), m=cryst, bevel=0.004, coll=c2)
        tt = WT('c05', 'crystals') - .1 + i * 0.05
        z.key(cr, F(tt), scale=(0.001, 0.001, 0.001)); z.key(cr, F(tt) + 6, scale=(0.06, 0.03, 0.016))
    cam2 = z.camera((X, -4.2, 1.3), (X, 0, 1.2), 40, coll=c2, name='cam2')
    z.cam_key(cam2, F(VO('c02') - .2), (X - 1.0, -4.6, 1.8), (X, 0, 1.2)); z.cam_key(cam2, F(VE('c02')), (X - 0.4, -2.6, 1.5), (X - 0.2, 0, 1.3))
    z.cam_key(cam2, F(VE('c03')), (X + 0.3, -2.4, 1.4), (X + 0.1, 0, 1.2))
    z.cam_key(cam2, F(VE('c04')), (X + 0.2, -2.0, 1.5), (X, 0, 1.35))
    z.cam_key(cam2, F(VE('c05') + .2), (X - 0.1, -1.8, 1.4), (X, 0, 1.3))
    z.shot_cut(cam2, VO('c02') - .2)

    # ── shot 6: hot mixing with quicklime ──
    X = 120; c6 = z.coll('s6')
    z.backdrop((X, 4, 0), (0.42, 0.33, 0.24), 40, c6, name='bd6')
    z.studio((X, 0, 1), (X, 0, 0.8), 350, 90, 250, coll=c6)
    vat = z.prim('cyl', (X, 0, 0.45), (0.9, 0.9, 0.45), m=z.mat('vatwood', (0.4, 0.24, 0.12), 0.7), coll=c6)
    mix = z.prim('cyl', (X, 0, 0.91), (0.84, 0.84, 0.02), m=z.mat('mortar', (0.75, 0.72, 0.66), 0.9), coll=c6)
    steam = z.mat('steam', (1, 1, 1), 0.9, alpha=0.35)
    for i in range(30):
        sp = z.prim('sphere', (X, 0, 0.8), (0.18,) * 3, m=steam, coll=c6, segments=16, ring_count=8)
        tt = VO('c06') - .5 + i * 0.17; px, py = random.uniform(-.6, .6), random.uniform(-.6, .6)
        z.key(sp, F(tt), loc=(X + px, py, 0.75), scale=(0.1, 0.1, 0.1)); z.key(sp, F(tt + 2.0), loc=(X + px * 1.3, py, 2.4), scale=(0.45, 0.45, 0.45))
        z.hide_until(sp, F(tt), F(tt + 2.0))
    for i in range(12):
        ch = z.prim('ico', (X, 0, 2), (0.08,) * 3, m=z.mat('quicklime', (0.96, 0.95, 0.9), 0.7), coll=c6, subdivisions=1)
        tt = WT('c06', 'quicklime') - .3 + i * 0.12; px, py = random.uniform(-.5, .5), random.uniform(-.5, .5)
        z.key(ch, F(tt), loc=(X + px, py - 1.2, 2.0)); z.key(ch, F(tt + .5), loc=(X + px, py, 0.95))
    worker = z.person((X + 1.3, 0.3, 0), shirt=(0.6, 0.3, 0.2), skin=z.SKIN[1], coll=c6, name='w6', face=(-1, -0.3, 0))
    paddle = z.prim('cyl', (X + 0.6, 0.1, 1.1), (0.03, 0.03, 0.7), rot=(0, -0.5, 0), m=z.mat('wood', (0.36, 0.2, 0.1), 0.6), coll=c6)
    for k, f in enumerate(range(F(VO('c06')), F(VE('c06')), 8)):
        z.key(paddle, f, rot=(0.25 * math.sin(k), -0.5 + 0.15 * math.cos(k), 0))
    cam6 = z.camera((X - 1.5, -3.5, 2.5), (X, 0, 0.9), 35, coll=c6, name='cam6')
    z.cam_key(cam6, F(VO('c06') - .2), (X - 1.5, -4.6, 2.8), (X + 0.4, 0, 1.0)); z.cam_key(cam6, F(VE('c06') + .3), (X - 0.8, -3.6, 2.3), (X + 0.3, 0, 1.0))
    z.shot_cut(cam6, VO('c06') - .2)

    # ── shot 7: harbour pier in seawater, needle crystals grow ──
    X = 180; c7 = z.coll('s7')
    z.SC.world  # same sky
    sea = z.prim('plane', (X, 0, 0.8), (30, 30, 1), m=z.mat('sea', (0.1, 0.35, 0.45), 0.08, trans=0.6, ior=1.33), coll=c7)
    tx = z.bpy.data.textures.new('waves', 'CLOUDS'); tx.noise_scale = 0.8
    sea.modifiers.new('sub', 'SUBSURF').levels = 4; sea.modifiers['sub'].render_levels = 4; sea.modifiers['sub'].subdivision_type = 'SIMPLE'
    dm = sea.modifiers.new('d', 'DISPLACE'); dm.texture = tx; dm.strength = 0.12
    z.prim('plane', (X, 0, -1), (30, 30, 1), m=z.mat('seabed', (0.4, 0.38, 0.3), 0.9), coll=c7)
    sun2 = z.bpy.data.lights.new('sun2', 'SUN'); sun2.energy = 3.0
    so2 = z.bpy.data.objects.new('sun2', sun2); c7.objects.link(so2); so2.rotation_euler = (0.8, 0.1, -0.6)
    pier = z.rcube((X, 1.0, 0.6), (1.4, 1.4, 1.5), m=conc, bevel=0.03, coll=c7)
    # cut-open sample with needle crystals
    samp = z.rcube((X - 0.2, -1.2, 1.9), (0.5, 0.3, 0.5), m=conc, bevel=0.02, coll=c7)
    for i in range(40):
        nd = z.prim('cyl', (X - 0.2 + random.uniform(-.4, .4), -1.52, 1.9 + random.uniform(-.4, .4)), (0.008, 0.008, 0.07), rot=(random.uniform(0, 3), random.uniform(0, 3), 0), m=cryst, coll=c7, vertices=8)
        tt = WT('c07', 'tobermorite') - .6 + random.uniform(0, 1.2)
        z.key(nd, F(tt), scale=(0.001, 0.001, 0.001)); z.key(nd, F(tt) + 8, scale=(0.008, 0.008, 0.07))
    z.hide_until(samp, F(WT('c07', 'rare') - .4))
    cam7 = z.camera((X - 4, -6, 2.6), (X, 0.5, 1.2), 30, coll=c7, name='cam7')
    z.cam_key(cam7, F(VO('c07') - .2), (X - 4.5, -6.5, 2.8), (X, 0.8, 1.0)); z.cam_key(cam7, F(WT('c07', 'rare') - .3), (X - 2.0, -4.5, 2.3), (X - 0.2, -0.5, 1.6))
    z.cam_key(cam7, F(z.FILM['dur']), (X - 0.6, -3.0, 2.0), (X - 0.2, -1.2, 1.9))
    z.shot_cut(cam7, VO('c07') - .2)
