import math, random


def build(z):
    VO, VE, WT, F = z.VO, z.VE, z.WT, z.F
    random.seed(7)
    stone = z.mat('stone', (0.62, 0.52, 0.38), 0.85)
    sandw = z.mat('sandwall', (0.55, 0.4, 0.26), 0.9)
    linen = z.mat('linen', (0.86, 0.8, 0.66), 0.85)
    metal = z.mat('iron', (0.55, 0.55, 0.58), 0.3, metal=1.0)
    dskin = z.mat('deadskin', (0.62, 0.5, 0.42), 0.6, sss=0.1)
    bone = z.mat('bone', (0.92, 0.86, 0.72), 0.55)
    brainm = z.mat('brain', (0.92, 0.48, 0.52), 0.35, sss=0.4)
    goo = z.mat('goo', (0.55, 0.12, 0.12), 0.15, sss=0.3, coat=0.8)
    salt = z.mat('natron', (0.95, 0.95, 0.92), 0.6)
    flame = z.mat('flame', (1, 0.5, 0.1), 0.5, emit=(1.0, 0.45, 0.08), es=20)

    def torch(loc, coll):
        z.prim('cyl', (loc[0], loc[1], loc[2] - 0.5), (0.04, 0.04, 0.5), m=z.mat('wood', (0.3, 0.18, 0.08), 0.7), coll=coll)
        f = z.prim('sphere', loc, (0.09, 0.09, 0.16), m=flame, coll=coll)
        z.point((loc[0], loc[1] - 0.1, loc[2] + 0.1), 250, (1, 0.55, 0.2), 0.2, coll)

    def corpse(X, coll, name):
        P = z.person((X, 0, 0), skin=(0.62, 0.5, 0.42), shirt=(0.86, 0.8, 0.66), coll=coll, name=name, hat='bald', closed=True)
        P['root'].rotation_euler = (-math.pi / 2, 0, 0); P['root'].location = (X, -0.85, 1.12)
        sheet = z.prim('sphere', (X, -0.3, 1.22), (0.42, 0.68, 0.16), m=linen, coll=coll)
        return P

    # ── shot 1 + 2: embalming room ──
    X = 0; c1 = z.coll('s1')
    z.backdrop((X, 4, 0), (0.33, 0.22, 0.13), 40, c1, name='tomb')
    z.SC.world.node_tree.nodes['Background'].inputs[1].default_value = 0.25
    tbl = z.rcube((X, 0, 0.5), (0.55, 1.15, 0.5), m=stone, coll=c1)
    body = corpse(X, c1, 'body')
    torch((X - 1.6, 1.4, 1.9), c1); torch((X + 1.7, 1.6, 1.9), c1)
    z.area((X - 2, -3, 4), (X, 0, 1.1), 250, 4, (1, 0.85, 0.7), c1)
    z.area((X + 2, 3, 3), (X, 0, 1.2), 200, 3, (0.6, 0.7, 1.0), c1)
    for i in range(5):  # jars
        z.prim('cyl', (X + random.uniform(-2.5, 2.5), random.uniform(1.4, 2.5), 0.3), (0.16, 0.16, 0.3), m=z.mat('jar', (0.75, 0.62, 0.45), 0.5), coll=c1)
    emb = z.person((X + 0.85, 0.95, 0), shirt=(0.95, 0.93, 0.88), skin=z.SKIN[1], coll=c1, name='emb', robe=True, hat='bald', face=(-0.8, -0.4, 0))
    # long tool in the embalmer's hand, moving to the nose
    from mathutils import Vector
    nose = (X, 0.55, 1.355)
    dirv = Vector((0.55, -0.35, 0.45)).normalized()
    tool = z.empty(nose, c1, 'tool'); tool.rotation_euler = dirv.to_track_quat('Z', 'Y').to_euler()
    rod = z.prim('cyl', (0, 0, 0.5), (0.008, 0.008, 0.5), m=metal, coll=c1); z.parent_local(rod, tool)
    hookt = z.prim('torus', (0.015, 0, 0.0), (1, 1, 1), rot=(math.pi / 2, 0, 0), m=metal, coll=c1, major_radius=0.015, minor_radius=0.005); z.parent_local(hookt, tool)
    t0, t1 = WT('m02', 'pushed') - .3, WT('m02', 'nose,') + .1
    z.key(tool, F(t0), loc=tuple(Vector(nose) + dirv * 0.45)); z.key(tool, F(t1), loc=tuple(Vector(nose) + dirv * 0.02)); z.key(tool, F(VE('m02') + .3), loc=tuple(Vector(nose) - dirv * 0.06))
    z.key(emb['armR'], F(t0), rot=(-1.1, 0, 0.4)); z.key(emb['armR'], F(t1), rot=(-1.35, 0, 0.6))
    z.bob(emb, 1, F(VE('m02')), 0.02, 16)
    cam1 = z.camera((X - 1.5, -3.4, 2.3), (X, 0.3, 1.2), 30, 2.8, coll=c1, name='cam1')
    z.cam_key(cam1, 1, (X - 1.8, -3.8, 2.4), (X, 0.3, 1.1)); z.cam_key(cam1, F(VE('m01')), (X - 1.1, -2.9, 2.1), (X, 0.3, 1.15))
    z.shot_cut(cam1, 0)
    cam2 = z.camera((X - 0.4, 0.0, 2.2), nose, 45, 2.8, coll=c1, name='cam2')
    z.cam_key(cam2, F(VO('m02') - .2), (X - 0.7, -0.4, 2.5), (X + 0.1, 0.5, 1.3)); z.cam_key(cam2, F(t1), (X - 0.35, 0.05, 2.0), (X + 0.05, 0.55, 1.35))
    z.shot_cut(cam2, VO('m02') - .2)

    # ── shot 3 + 4: cutaway head, rod in, brain stirred to liquid, drains ──
    X = 60; c3 = z.coll('s3')
    z.backdrop((X, 4, -1), (0.12, 0.07, 0.07), 40, c3, name='bd3')
    z.studio((X, 0, 1.5), (X, 0, 1.5), 700, 250, 600, coll=c3)
    head = z.empty((X, 0, 1.5), c3, 'xhead')
    cutter = z.prim('cube', (1.2, 0, 0), (1.2, 1.6, 1.6), coll=c3); cutter.hide_render = True; cutter.display_type = 'WIRE'; z.parent_local(cutter, head)
    def shell(sc_, loc_, m_, th):
        o = z.prim('sphere', loc_, sc_, m=m_, coll=c3)
        so = o.modifiers.new('sol', 'SOLIDIFY'); so.thickness = th
        bo = o.modifiers.new('cut', 'BOOLEAN'); bo.object = cutter; bo.solver = 'EXACT'
        z.parent_local(o, head); return o
    skinm = z.mat('skinsolid', (0.8, 0.56, 0.42), 0.45, sss=0.2)
    shell((1.0, 0.95, 1.1), (0, 0, 0), skinm, 0.07)
    shell((0.82, 0.78, 0.82), (0, 0, 0.15), bone, 0.06)
    nose3 = z.prim('sphere', (0, -0.98, -0.35), (0.14, 0.2, 0.22), m=skinm, coll=c3); z.parent_local(nose3, head)
    tube = z.prim('cyl', (0, -0.72, -0.45), (0.055, 0.055, 0.28), rot=(math.pi / 2, 0, 0), m=z.mat('tube', (0.45, 0.1, 0.1), 0.6), coll=c3); z.parent_local(tube, head)
    plate = z.prim('cyl', (0, -0.5, -0.45), (0.09, 0.09, 0.015), rot=(math.pi / 2, 0, 0), m=bone, coll=c3); z.parent_local(plate, head)
    brain, els = z.metaball((0, 0, 0), [((random.uniform(-.3, .3), random.uniform(-.35, .35), random.uniform(-.3, .4)), random.uniform(.3, .42)) for _ in range(18)], m=brainm, coll=c3, res=0.05, name='brain')
    z.parent_local(brain, head); brain.location = (0, 0.02, 0.1)
    rod3 = z.empty((0, -1.6, -0.45), c3, 'rod3'); z.parent_local(rod3, head); rod3.rotation_euler = (math.pi / 2, 0, 0)
    r3 = z.prim('cyl', (0, 0, 0.7), (0.018, 0.018, 0.7), m=metal, coll=c3); z.parent_local(r3, rod3)
    ins0, ins1 = VO('m03') - .3, WT('m03', 'skull.') + .1
    z.key(rod3, F(ins0), loc=(0, -1.7, -0.45)); z.key(rod3, F(WT('m03', 'bone') - .05), loc=(0, -0.52, -0.45)); z.key(rod3, F(ins1), loc=(0, -0.1, -0.35))
    z.key(plate, F(WT('m03', 'bone') + .05), scale=(0.09, 0.09, 0.015)); z.key(plate, F(WT('m03', 'bone') + .3), scale=(0.001, 0.001, 0.001))
    s0, s1 = VO('m04'), WT('m04', 'liquid,') + .2
    for k, f in enumerate(range(F(s0), F(s1), 4)):
        z.key(rod3, f, rot=(math.pi / 2 + 0.15 * math.sin(k * 1.7), 0, 0.2 * math.cos(k * 1.3)))
    for e in els:
        e.keyframe_insert('radius', frame=F(s0)); e.keyframe_insert('co', frame=F(s0))
        e.radius *= 0.8; e.co = (e.co[0] * 0.8, e.co[1] * 0.8, -0.35 + random.uniform(-0.05, 0.05)); e.keyframe_insert('radius', frame=F(s1)); e.keyframe_insert('co', frame=F(s1))
    z.anim_color(brainm, [(F(s0), (0.92, 0.48, 0.52)), (F(s1), (0.6, 0.12, 0.12))])
    d0 = WT('m04', 'tilted') - .1
    z.key(rod3, F(d0), loc=(0, -0.1, -0.35)); z.key(rod3, F(d0 + .4), loc=(0, -1.8, -0.45))
    z.key(head, F(d0), rot=(0, 0, 0)); z.key(head, F(d0 + .6), rot=(0.5, 0, 0))
    for e in els:
        e.keyframe_insert('radius', frame=F(d0 + .4)); e.radius *= 0.35; e.keyframe_insert('radius', frame=F(VE('m04') + .1))
    bowl = z.prim('sphere', (X, -0.7, 0.05), (0.45, 0.45, 0.22), m=z.mat('bowl', (0.5, 0.35, 0.2), 0.5), coll=c3)
    for i in range(14):
        dr = z.prim('sphere', (X, -1.22, 0.9), (0.05, 0.05, 0.08), m=goo, coll=c3, segments=16, ring_count=8)
        tt = d0 + .55 + i * 0.22
        z.key(dr, F(tt), loc=(X + random.uniform(-.02, .02), -0.66, 0.62), scale=0.001); z.key(dr, F(tt) + 1, loc=(X, -0.66, 0.6), scale=(0.05, 0.05, 0.08))
        z.key(dr, F(tt) + 7, loc=(X + random.uniform(-.05, .05), -0.7, 0.15), scale=(0.05, 0.05, 0.08)); z.key(dr, F(tt) + 8, scale=0.001)
    cam3 = z.camera((X + 4.2, -0.4, 1.4), (X, -0.4, 1.3), 40, coll=c3, name='cam3')
    z.cam_key(cam3, F(ins0), (X + 4.4, -0.5, 1.3), (X, -0.45, 1.2)); z.cam_key(cam3, F(s1), (X + 3.6, -0.2, 1.5), (X, -0.2, 1.4)); z.cam_key(cam3, F(VE('m04') + .2), (X + 4.4, -0.6, 1.0), (X, -0.5, 0.9))
    z.shot_cut(cam3, ins0)

    # ── shot 5: Herodotus' hook vs the rod ──
    X = 120; c5 = z.coll('s5')
    z.backdrop((X, 3, 0), (0.16, 0.06, 0.06), 40, c5, name='bd5')
    z.area((X, -2, 4), (X, 0, 1), 300, 5, (1, 0.9, 0.8), c5)
    sl = z.area((X - 0.8, -1, 3), (X - 0.8, 0, 1.2), 0, 1.2, (1, 0.85, 0.6), c5); sr = z.area((X + 0.8, -1, 3), (X + 0.8, 0, 1.2), 0, 1.2, (0.7, 0.9, 1), c5)
    for px in (-0.8, 0.8):
        z.prim('cyl', (X + px, 0, 0.45), (0.35, 0.35, 0.45), m=z.mat('ped', (0.2, 0.16, 0.14), 0.5), coll=c5)
    hk = z.empty((X - 0.8, 0, 1.4), c5, 'hook')
    hr_ = z.prim('cyl', (0, 0, 0), (0.025, 0.025, 0.45), m=z.mat('rustyiron', (0.35, 0.25, 0.2), 0.6, metal=0.8), coll=c5); z.parent_local(hr_, hk)
    hh = z.prim('torus', (0.07, 0, 0.45), (1, 1, 1), rot=(math.pi / 2, 0, 0), m=z.mat('rustyiron', (0.35, 0.25, 0.2), 0.6, metal=0.8), coll=c5, major_radius=0.07, minor_radius=0.02); z.parent_local(hh, hk)
    rd = z.empty((X + 0.8, 0, 1.4), c5, 'rod5'); rr = z.prim('cyl', (0, 0, 0), (0.02, 0.02, 0.55), m=metal, coll=c5); z.parent_local(rr, rd)
    for o in (hk, rd):
        z.key(o, F(VO('m05') - .3), rot=(0, 0, 0)); z.key(o, F(VE('m05') + .3), rot=(0, 0, math.pi))
    sl.data.energy = 0; sl.data.keyframe_insert('energy', frame=F(WT('m05', 'iron') - .4)); sl.data.energy = 500; sl.data.keyframe_insert('energy', frame=F(WT('m05', 'iron') - .1))
    sl.data.energy = 120; sl.data.keyframe_insert('energy', frame=F(WT('m05', 'But')))
    sr.data.energy = 0; sr.data.keyframe_insert('energy', frame=F(WT('m05', 'rod') - .4)); sr.data.energy = 600; sr.data.keyframe_insert('energy', frame=F(WT('m05', 'rod') - .1))
    cam5 = z.camera((X, -4.2, 1.6), (X, 0, 1.3), 35, 4, coll=c5, name='cam5')
    z.cam_key(cam5, F(VO('m05') - .3), (X - 0.6, -4.0, 1.7), (X - 0.4, 0, 1.3)); z.cam_key(cam5, F(VE('m05') + .3), (X + 0.6, -3.9, 1.6), (X + 0.3, 0, 1.3))
    z.shot_cut(cam5, VO('m05') - .3)

    # ── shot 6: CT scan of a mummy, tool found in the skull ──
    X = 180; c6 = z.coll('s6')
    z.backdrop((X, 4, 0), (0.75, 0.78, 0.82), 40, c6, name='lab')
    z.studio((X, 0, 1.2), (X, 0, 1.2), 600, 300, 400, coll=c6)
    ring = z.prim('torus', (X, 0.4, 1.4), (1, 1, 1), rot=(math.pi / 2, 0, 0), m=z.mat('ctwhite', (0.92, 0.93, 0.95), 0.3), coll=c6, major_radius=1.1, minor_radius=0.35)
    glow = z.prim('torus', (X, 0.05, 1.4), (1, 1, 1), rot=(math.pi / 2, 0, 0), m=z.mat('ctglow', (0.3, 0.7, 1), 0.3, emit=(0.3, 0.7, 1), es=6), coll=c6, major_radius=0.78, minor_radius=0.02)
    bed = z.rcube((X, -1.2, 0.95), (0.35, 1.6, 0.08), m=z.mat('bed', (0.9, 0.9, 0.92), 0.4), coll=c6)
    mh = z.empty((X, -1.2, 1.25), c6, 'mumhead')
    wrap = z.empty((0, 0, 0), c6, 'wrap'); z.parent_local(wrap, mh)
    mhs = z.prim('sphere', (0, 0, 0), (0.28, 0.33, 0.26), m=linen, coll=c6); z.parent_local(mhs, wrap)
    for k in range(6):
        band = z.prim('torus', (0, -0.25 + k * 0.1, 0), (1, 1, 1), rot=(math.pi / 2, 0, 0), m=z.mat('linen2', (0.7, 0.62, 0.48), 0.9), coll=c6, major_radius=0.27 - abs(k - 2.5) * 0.02, minor_radius=0.018); z.parent_local(band, wrap)
    xs = z.prim('sphere', (0, 0, 0.02), (0.22, 0.27, 0.2), m=z.mat('xskull', (0.2, 0.6, 1), 0.3, emit=(0.3, 0.75, 1), es=1.5, alpha=0.5), coll=c6); z.parent_local(xs, mh)
    stick = z.prim('cyl', (0, -0.05, 0.0), (0.012, 0.012, 0.13), rot=(1.1, 0, 0.3), m=z.mat('stickglow', (1, 0.9, 0.4), 0.3, emit=(1, 0.85, 0.3), es=8), coll=c6); z.parent_local(stick, mh)
    sc0 = VO('m06') - .2; sc1 = WT('m06', 'found') - .1
    z.key(mh, F(sc0), loc=(X, -1.6, 1.25)); z.key(mh, F(sc1), loc=(X, 0.05, 1.3))
    z.hide_until(xs, F(sc1)); z.hide_until(stick, F(WT('m06', 'stuck') - .3))
    z.key(wrap, F(sc1 - .1), scale=(1, 1, 1)); z.key(wrap, F(sc1 + .3), scale=(0.001, 0.001, 0.001))
    cam6 = z.camera((X + 2.5, -2.5, 2.0), (X, -0.6, 1.3), 35, 4, coll=c6, name='cam6')
    z.cam_key(cam6, F(sc0), (X + 2.8, -3.0, 2.0), (X, -0.8, 1.3)); z.cam_key(cam6, F(sc1), (X + 1.2, -1.9, 1.7), (X, 0.05, 1.3)); z.cam_key(cam6, F(VE('m06') + .2), (X + 0.8, -1.5, 1.55), (X, 0.05, 1.3))
    z.shot_cut(cam6, sc0)

    # ── shot 7: body buried in natron salt ──
    X = 240; c7 = z.coll('s7')
    z.backdrop((X, 4, 0), (0.42, 0.3, 0.18), 40, c7, name='bd7')
    z.area((X + 2, -2, 4), (X, 0, 1), 500, 4, (1, 0.88, 0.7), c7); z.area((X - 3, 1, 2), (X, 0, 1), 200, 4, (0.7, 0.8, 1), c7)
    z.rcube((X, 0, 0.5), (0.6, 1.2, 0.5), m=stone, coll=c7)
    body7 = corpse(X, c7, 'body7')
    p0 = WT('m07', 'dried') - .3
    for i in range(140):
        gx, gy = X + random.uniform(-0.45, 0.45), random.uniform(-0.9, 1.05)
        g = z.prim('ico', (gx, gy, 1.1), (0.09,) * 3, m=salt, coll=c7, subdivisions=1)
        tt = p0 + random.uniform(0, 1.6); zz = 1.18 + random.uniform(0, 0.28)
        z.key(g, F(tt), loc=(gx, gy, 2.2), scale=0.001); z.key(g, F(tt) + 1, scale=(0.09, 0.09, 0.09)); z.key(g, F(tt) + 9, loc=(gx, gy, zz))
    cam7 = z.camera((X - 2.0, -3.0, 2.6), (X, 0, 1.1), 35, 4, coll=c7, name='cam7')
    z.cam_key(cam7, F(VO('m07') - .2), (X - 2.4, -3.4, 2.8), (X, 0, 1.1)); z.cam_key(cam7, F(z.FILM['dur']), (X - 1.6, -2.8, 2.5), (X, 0.1, 1.1))
    z.shot_cut(cam7, VO('m07') - .2)
