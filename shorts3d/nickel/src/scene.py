import math, random


def build(z):
    VO, VE, WT, F = z.VO, z.VE, z.WT, z.F
    random.seed(53)
    W = z.SC.world.node_tree.nodes['Background']; W.inputs[0].default_value = (0.95, 0.6, 0.35, 1); W.inputs[1].default_value = 0.25
    brick = z.mat('brick', (0.45, 0.17, 0.1), 0.85)
    walk = z.mat('sidewalk', (0.5, 0.48, 0.45), 0.9)
    nick = z.mat('nickel', (0.8, 0.8, 0.82), 0.35, metal=0.55)
    film = z.mat('microfilm', (0.12, 0.1, 0.08), 0.2, emit=(1, 0.95, 0.85), es=0.0)
    paper = z.mat('paper', (0.92, 0.9, 0.84), 0.8)
    glowtxt = z.mat('glowtxt', (1, 0.95, 0.7), 0.4, emit=(1, 0.92, 0.7), es=2.0)
    redt = z.mat('redtxt', (0.9, 0.12, 0.1), 0.4, emit=(1, 0.15, 0.1), es=1.5)
    dark = z.mat('silhouette', (0.02, 0.02, 0.025), 0.7)

    def coin(loc, coll, name, r=0.5, th=0.08):
        e = z.empty(loc, coll, name)
        halves = []
        for s in (-1, 1):
            h = z.empty(loc, coll, f'{name}h{s}')
            disc = z.prim('cyl', loc, (r, r, th / 2), rot=(math.pi / 2, 0, 0), m=nick, coll=coll); disc.location.y += s * th / 4
            rim = z.prim('torus', (loc[0], loc[1] + s * th / 4, loc[2]), (1, 1, 1.4), rot=(math.pi / 2, 0, 0), m=nick, coll=coll, major_radius=r, minor_radius=th / 4)
            for o in (disc, rim): z.parent(o, h)
            z.parent(h, e); halves.append(h)
        return e, halves

    # ── shot 1: Brooklyn street at dusk, paperboy gets paid ──
    X = 0; c1 = z.coll('s1')
    L = z.bpy.data.lights.new('sun', 'SUN'); L.energy = 2.2; L.color = (1, 0.75, 0.5)
    so = z.bpy.data.objects.new('sun', L); c1.objects.link(so); so.rotation_euler = (1.2, 0, 0.9)
    z.prim('plane', (X, 0, 0), (30, 30, 1), m=walk, coll=c1)
    for k in range(-3, 4):
        h = random.uniform(5, 9)
        z.rcube((X + k * 3.1, 4.5, h / 2), (1.5, 2, h / 2), m=brick, bevel=0.02, coll=c1)
        for r in range(int(h // 1.6)):
            for c in (-0.7, 0.7):
                wnd = z.rcube((X + k * 3.1 + c, 2.48, 1.4 + r * 1.6), (0.35, 0.02, 0.5), m=z.mat('window', (1, 0.8, 0.45), 0.3, emit=(1, 0.75, 0.4), es=random.choice([0, 0, 1.5])), bevel=0.01, coll=c1)
    boy = z.person((X - 0.6, 0.6, 0), shirt=(0.25, 0.35, 0.6), skin=z.SKIN[3], coll=c1, name='boy', hat='cap', h=0.85, face=(1, -0.6, 0))
    bag = z.rcube((X - 0.95, 0.6, 0.85), (0.08, 0.3, 0.25), m=z.mat('bag', (0.5, 0.35, 0.2), 0.7), bevel=0.02, coll=c1); z.parent(bag, boy['root'])
    cust = z.person((X + 0.7, 0.8, 0), shirt=(0.3, 0.28, 0.25), skin=z.SKIN[0], coll=c1, name='cust', hat='cap', face=(-1, -0.4, 0))
    c1coin, _ = coin((X + 0.4, 0.55, 1.2), c1, 'c1', r=0.035, th=0.008)
    tp = WT('n01', 'nickel') - .2
    z.key(c1coin, F(tp - .4), loc=(X + 0.45, 0.6, 1.15)); z.key(c1coin, F(tp + .3), loc=(X - 0.15, 0.55, 1.0))
    z.key(cust['armR'], F(tp - .6), rot=(0, 0, 0)); z.key(cust['armR'], F(tp), rot=(-1.2, 0, 0)); z.key(cust['armR'], F(tp + .6), rot=(0, 0, 0))
    z.key(boy['armR'], F(tp), rot=(0, 0, 0)); z.key(boy['armR'], F(tp + .4), rot=(-1.0, 0, 0))
    cam1 = z.camera((X, -5, 1.6), (X, 0.6, 1.1), 30, coll=c1, name='cam1')
    z.cam_key(cam1, 1, (X - 1.5, -6.5, 2.4), (X, 0.6, 1.3)); z.cam_key(cam1, F(VE('n01')), (X, -2.6, 1.3), (X - 0.1, 0.6, 1.0))
    z.shot_cut(cam1, 0)

    # ── shot 2: dropped, it pops open ──
    X = 60; c2 = z.coll('s2')
    z.backdrop((X, 3, 0), (0.18, 0.2, 0.24), 40, c2, name='bd2')
    z.studio((X, 0, 0.6), (X, 0, 0.3), 300, 80, 400, coll=c2)
    big, hv = coin((X, 0, 0.5), c2, 'big', r=0.5, th=0.1)
    t0 = VO('n02') - .2; tdrop = WT('n02', 'dropped') ; tpop = WT('n02', 'popped')
    z.key(big, F(t0), loc=(X, 0, 2.2), rot=(0.3, 0, 0)); z.key(big, F(tpop - .05), loc=(X, 0, 0.5), rot=(4.5, 0, 0.4))
    z.key(big, F(tpop), rot=(2 * math.pi, 0, 0))
    for h, s in zip(hv, (-1, 1)):
        z.key(h, F(tpop), loc=(0, 0, 0), rot=(0, 0, 0))
        z.key(h, F(tpop + .4), loc=(s * 0.55, s * 0.25, 0), rot=(0, s * 0.5, s * 0.6))
    mf = z.rcube((X, 0, 0.5), (0.12, 0.01, 0.08), m=film, bevel=0.003, coll=c2)
    z.hide_until(mf, F(tpop))
    z.key(mf, F(tpop), loc=(X, 0, 0.5), rot=(0, 0, 0)); z.key(mf, F(tpop + .5), loc=(X, -0.2, 0.95), rot=(0.2, 0, 0.3))
    z.anim_emission(film, [(F(tpop + .3), 0.0), (F(tpop + .8), 0.6)])
    cam2 = z.camera((X, -3.4, 1.0), (X, 0, 0.6), 40, coll=c2, name='cam2')
    z.cam_key(cam2, F(t0), (X, -5.0, 1.5), (X, 0, 1.0)); z.cam_key(cam2, F(VE('n02') + .2), (X, -4.0, 1.0), (X, 0, 0.7))
    z.shot_cut(cam2, t0)

    # ── shot 3: microfilm full of numbers (illustrative digits) ──
    X = 120; c3 = z.coll('s3')
    z.backdrop((X, 3, -1), (0.03, 0.03, 0.04), 40, c3, name='bd3')
    z.rcube((X, 0.05, 1.5), (1.25, 0.02, 1.9), m=z.mat('filmback', (0.08, 0.07, 0.05), 0.3, emit=(0.9, 0.8, 0.6), es=0.25), bevel=0.01, coll=c3)
    rows = []
    for r in range(14):
        s = '  '.join(''.join(str(random.randint(0, 9)) for _ in range(5)) for _ in range(3))
        t = z.text(s, (X, 0, 3.0 - r * 0.22), 0.16, m=glowtxt, coll=c3, extrude=0.005)
        tt = VO('n03') + 0.3 + r * 0.08
        z.hide_until(t, F(tt)); rows.append(t)
    cam3 = z.camera((X, -6, 1.5), (X, 0, 1.6), 35, coll=c3, name='cam3')
    z.cam_key(cam3, F(VO('n03') - .2), (X - 0.2, -5.5, 2.4), (X, 0, 2.2)); z.cam_key(cam3, F(VE('n03') + .2), (X + 0.2, -4.3, 1.5), (X, 0, 1.6))
    z.shot_cut(cam3, VO('n03') - .2)

    # ── shot 4: FBI desk, code unbroken ──
    X = 180; c4 = z.coll('s4')
    z.backdrop((X, 3, 0), (0.12, 0.12, 0.1), 40, c4, name='bd4')
    desk = z.rcube((X, 0, 0.75), (1.4, 0.7, 0.05), m=z.mat('desk', (0.3, 0.18, 0.1), 0.5), bevel=0.01, coll=c4)
    for i in range(8):
        z.rcube((X + random.uniform(-1, 1), random.uniform(-.4, .4), 0.81 + i * 0.004), (0.21, 0.28, 0.002), rot=(0, 0, random.uniform(-.5, .5)), m=paper, bevel=0.001, coll=c4)
    lamp = z.prim('cone', (X + 0.9, 0.3, 1.4), (0.25, 0.25, 0.2), rot=(0.4, 0, 0), m=z.mat('lampgreen', (0.1, 0.35, 0.2), 0.3, metal=0.5), coll=c4)
    z.point((X + 0.9, 0.2, 1.25), 120, (1, 0.85, 0.6), coll=c4)
    z.area((X - 2, -2, 3), (X, 0, 0.8), 150, coll=c4)
    mg = z.prim('torus', (X - 0.2, 0, 0.9), (1, 1, 1), rot=(0.2, 0, 0), m=z.mat('brass', (0.8, 0.6, 0.3), 0.3, metal=1), coll=c4, major_radius=0.2, minor_radius=0.02)
    lens = z.prim('cyl', (X - 0.2, 0, 0.9), (0.19, 0.19, 0.005), rot=(0.2, 0, 0), m=z.mat('glass', (0.9, 0.95, 1), 0.02, trans=1.0, ior=1.5), coll=c4)
    hdl = z.prim('cyl', (X - 0.2, -0.32, 0.86), (0.025, 0.025, 0.15), rot=(math.pi / 2 + 0.2, 0, 0), m=z.mat('desk'), coll=c4)
    mgE = z.empty((X - 0.2, 0, 0.9), c4, 'mgE')
    for o in (mg, lens, hdl): z.parent(o, mgE)
    t0 = VO('n04')
    for k in range(6):
        z.key(mgE, F(t0 + k * 0.5), loc=(X - 0.2 + 0.4 * math.sin(k * 1.7), 0.15 * math.cos(k), 0.95))
    q = z.text('UNSOLVED', (X, -0.2, 1.75), 0.32, m=redt, coll=c4)
    z.key(q, F(WT('n04', 'crack') - .1), scale=(0.001, 0.001, 0.001), rot=(math.pi / 2, 0, 0.15)); z.key(q, F(WT('n04', 'crack') + .2), scale=(1, 1, 1))
    cam4 = z.camera((X, -3.5, 2.2), (X, 0, 1.0), 32, coll=c4, name='cam4')
    z.cam_key(cam4, F(t0 - .2), (X - 0.4, -3.8, 2.5), (X, 0, 1.1)); z.cam_key(cam4, F(VE('n04') + .2), (X + 0.3, -3.0, 2.0), (X, 0, 1.1))
    z.shot_cut(cam4, t0 - .2)

    # ── shot 5: front 1948 / back 1942-45 ──
    X = 240; c5 = z.coll('s5')
    z.backdrop((X, 3, 0), (0.16, 0.14, 0.2), 40, c5, name='bd5')
    z.studio((X, 0, 1.5), (X, 0, 1.5), 350, 80, 500, coll=c5)
    halfA = z.prim('cyl', (X - 0.6, 0, 1.4), (0.5, 0.5, 0.04), rot=(math.pi / 2, 0, 0), m=nick, coll=c5)
    halfB = z.prim('cyl', (X + 0.6, 0, 1.4), (0.5, 0.5, 0.04), rot=(math.pi / 2, 0, 0), m=nick, coll=c5)
    for hx in (X - 0.6, X + 0.6):
        z.prim('torus', (hx, -0.04, 1.4), (1, 1, 1.4), rot=(math.pi / 2, 0, 0), m=nick, coll=c5, major_radius=0.5, minor_radius=0.025)
    yA = z.text('1948', (X - 0.6, -0.06, 0.65), 0.28, m=glowtxt, coll=c5)
    yB = z.text('1942-45', (X + 0.6, -0.06, 0.65), 0.22, m=redt, coll=c5)
    z.hide_until(yA, F(WT('n05', '1948,') - .1) if True else 1)
    z.hide_until(yB, F(WT('n05', 'back') + .1))
    lA = z.text('FRONT', (X - 0.6, -0.06, 2.1), 0.14, m=paper, coll=c5); lB = z.text('BACK', (X + 0.6, -0.06, 2.1), 0.14, m=paper, coll=c5)
    z.hide_until(lA, F(WT('n05', 'front') - .1)); z.hide_until(lB, F(WT('n05', 'back') - .1))
    z.key(halfA, F(VO('n05')), rot=(math.pi / 2, 0, math.pi)); z.key(halfA, F(WT('n05', 'front')), rot=(math.pi / 2, 0, 0))
    z.key(halfB, F(VO('n05')), rot=(math.pi / 2, 0, math.pi)); z.key(halfB, F(WT('n05', 'back')), rot=(math.pi / 2, 0, 0))
    cam5 = z.camera((X, -6.2, 1.4), (X, 0, 1.35), 35, coll=c5, name='cam5')
    z.shot_cut(cam5, VO('n05') - .2)

    # ── shot 6: calendar 1953 -> 1957, then a silhouette walks out of the dark ──
    X = 300; c6 = z.coll('s6')
    z.backdrop((X, 3, 0), (0.05, 0.05, 0.06), 40, c6, name='bd6')
    z.area((X, -2, 3), (X, 0, 1.5), 120, coll=c6)
    cal = z.rcube((X - 0.45, 0, 2.0), (0.55, 0.05, 0.65), m=paper, bevel=0.02, coll=c6)
    t0 = VO('n06')
    yrs = ['1953', '1954', '1955', '1956', '1957']
    for k, yv in enumerate(yrs):
        t = z.text(yv, (X - 0.45, -0.07, 1.85), 0.38, m=z.mat('ink', (0.05, 0.05, 0.05), 0.5) if k < 4 else redt, coll=c6)
        a = t0 + k * 0.55; b = t0 + (k + 1) * 0.55 if k < 4 else None
        z.hide_until(t, F(a) if k else 1, F(b) if b else None)
    door = z.rcube((X + 0.6, 0.5, 1.1), (0.5, 0.05, 1.1), m=z.mat('doorlight', (1, 0.95, 0.8), 0.5, emit=(1, 0.92, 0.75), es=3.0), bevel=0.01, coll=c6)
    z.hide_until(door, F(WT('n06', '1957,') - .2))
    sil = z.person((X + 0.6, -2.5, 0), shirt=(0.02, 0.02, 0.025), skin=(0.02, 0.02, 0.025), hair=(0.02, 0.02, 0.02), coll=c6, name='sil', hat='cap', face=(0, 1, 0))
    td = WT('n06', 'defected.') - 1.2
    z.key(sil['root'], F(td - 0.9), loc=(X + 2.6, -2.0, 0)); z.key(sil['root'], F(td), loc=(X + 0.6, -1.9, 0)); z.key(sil['root'], F(VE('n06') + .3), loc=(X + 0.6, 0.2, 0)); z.bob(sil, F(td - 0.9), F(VE('n06') + .3))
    cam6 = z.camera((X, -6.8, 1.8), (X + 0.15, 0, 1.5), 30, coll=c6, name='cam6')
    z.shot_cut(cam6, t0 - .2)

    # ── shot 7: dead drop in a wall, then spent at a counter ──
    X = 360; c7 = z.coll('s7')
    z.backdrop((X, 3, 0), (0.25, 0.22, 0.2), 40, c7, name='bd7')
    z.studio((X, 0, 1), (X, 0, 1), 300, 80, 300, coll=c7)
    wall = z.rcube((X - 0.8, 0.5, 1.2), (0.9, 0.3, 1.2), m=brick, bevel=0.01, coll=c7)
    hole = z.prim('cube', (X - 0.8, 0.2, 1.0), (0.12, 0.2, 0.08), coll=c7); hole.hide_render = True; hole.display_type = 'WIRE'
    bm = wall.modifiers.new('hole', 'BOOLEAN'); bm.object = hole; bm.solver = 'EXACT'
    counter = z.rcube((X + 1.1, 0, 0.5), (0.7, 0.45, 0.5), m=z.mat('counter', (0.45, 0.3, 0.18), 0.5), bevel=0.02, coll=c7)
    reg = z.rcube((X + 1.2, 0.1, 1.15), (0.25, 0.2, 0.15), m=z.mat('register', (0.15, 0.15, 0.17), 0.3, metal=0.6), bevel=0.02, coll=c7)
    c7c, _ = coin((X - 0.8, 0.18, 1.0), c7, 'c7', r=0.07, th=0.015)
    t0 = VO('n07'); tdrop = WT('n07', 'drop,'); tsp = WT('n07', 'spent')
    z.key(c7c, F(tdrop - .3), loc=(X - 0.8, 0.18, 1.0)); z.key(c7c, F(tdrop + .2), loc=(X - 0.8, -0.3, 1.05))
    z.key(c7c, F(tsp - .3), loc=(X - 0.3, -0.4, 1.6), rot=(0, 0, 0)); z.key(c7c, F(tsp + .3), loc=(X + 1.15, -0.2, 1.02), rot=(0, 0, 6.28))
    oops = z.text('OOPS!', (X + 0.9, -0.3, 1.8), 0.25, m=redt, coll=c7)
    z.key(oops, F(WT('n07', 'accident!') - .2), scale=(0.001, 0.001, 0.001)); z.key(oops, F(WT('n07', 'accident!') + .1), scale=(1, 1, 1))
    lbl = z.text('DEAD DROP', (X - 0.8, -0.1, 2.6), 0.18, m=glowtxt, coll=c7)
    z.hide_until(lbl, F(WT('n07', 'secret') - .1), F(tsp - .2))
    cam7 = z.camera((X, -5.5, 1.6), (X, 0, 1.2), 30, coll=c7, name='cam7')
    z.cam_key(cam7, F(t0 - .2), (X - 0.7, -4.8, 1.5), (X - 0.6, 0, 1.2)); z.cam_key(cam7, F(tsp - .3), (X - 0.4, -5.0, 1.5), (X - 0.3, 0, 1.2))
    z.cam_key(cam7, F(VE('n07') + .2), (X + 0.6, -4.6, 1.6), (X + 0.8, 0, 1.2))
    z.shot_cut(cam7, t0 - .2)

    # ── shot 8: the exchange on a foggy bridge (silhouettes) ──
    X = 420; c8 = z.coll('s8')
    z.backdrop((X, 12, -1), (0.55, 0.6, 0.65), 60, c8, name='bd8')
    z.area((X, -4, 6), (X, 2, 0), 250, 8, coll=c8)
    deck = z.rcube((X, 3, 0.2), (2.2, 9, 0.2), m=z.mat('deck', (0.25, 0.27, 0.3), 0.8), bevel=0.02, coll=c8)
    for s in (-1, 1):
        z.rcube((X + s * 2.1, 3, 0.9), (0.05, 9, 0.05), m=z.mat('steel', (0.2, 0.3, 0.3), 0.5, metal=0.5), bevel=0.01, coll=c8)
        for k in range(10):
            z.prim('cyl', (X + s * 2.1, -5 + k * 1.8, 0.65), (0.04, 0.04, 0.25), m=z.mat('steel'), coll=c8)
    line = z.rcube((X, 3, 0.405), (2.2, 0.04, 0.002), m=z.mat('white', (0.95, 0.95, 0.95), 0.5, emit=(1, 1, 1), es=0.4), bevel=0.0, coll=c8)
    vol = z.bpy.data.materials.new('fog'); vol.use_nodes = True; nt = vol.node_tree
    nt.nodes.remove(nt.nodes['Principled BSDF'])
    pv = nt.nodes.new('ShaderNodeVolumePrincipled'); pv.inputs['Density'].default_value = 0.06
    nt.links.new(pv.outputs[0], nt.nodes['Material Output'].inputs['Volume'])
    t0 = VO('n08')
    a = z.person((X - 0.6, 6, 0.4), shirt=(0.03, 0.03, 0.035), skin=(0.03, 0.03, 0.035), hair=(0.03, 0.03, 0.03), coll=c8, name='A', hat='cap', face=(0, -1, 0))
    b = z.person((X + 0.6, 0, 0.4), shirt=(0.03, 0.03, 0.035), skin=(0.03, 0.03, 0.035), hair=(0.03, 0.03, 0.03), coll=c8, name='B', face=(0, 1, 0))
    tx = WT('n08', 'traded') - .5
    z.key(a['root'], F(tx), loc=(X - 0.6, 6.5, 0.4)); z.key(a['root'], F(z.FILM['dur']), loc=(X - 0.6, 0.5, 0.4))
    z.key(b['root'], F(tx), loc=(X + 0.6, -0.5, 0.4)); z.key(b['root'], F(z.FILM['dur']), loc=(X + 0.6, 5.0, 0.4))
    z.bob(a, F(tx), F(z.FILM['dur'])); z.bob(b, F(tx), F(z.FILM['dur']))
    lb = z.text('1962 SWAP', (X, 2, 2.5), 0.35, m=glowtxt, coll=c8)
    z.hide_until(lb, F(WT('n08', 'traded') - .1))
    cam8 = z.camera((X + 0.2, -5, 1.4), (X, 3, 1.0), 35, coll=c8, name='cam8')
    z.cam_key(cam8, F(t0 - .2), (X + 0.2, -5.5, 1.6), (X, 3, 1.1)); z.cam_key(cam8, F(z.FILM['dur']), (X + 0.1, -4.2, 1.3), (X, 3, 1.0))
    z.shot_cut(cam8, t0 - .2)
