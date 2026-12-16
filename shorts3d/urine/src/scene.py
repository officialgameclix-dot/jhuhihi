import math, random


def build(z):
    VO, VE, WT, F = z.VO, z.VE, z.WT, z.F
    random.seed(5)
    W = z.SC.world.node_tree.nodes['Background']; W.inputs[0].default_value = (0.55, 0.7, 0.9, 1); W.inputs[1].default_value = 0.3
    plaster = z.mat('plaster', (0.78, 0.62, 0.45), 0.85)
    red = z.mat('pompred', (0.55, 0.16, 0.1), 0.8)
    stonef = z.mat('paving', (0.42, 0.4, 0.37), 0.9)
    terra = z.mat('terracotta', (0.62, 0.3, 0.16), 0.7)
    pee = z.mat('pee', (0.95, 0.75, 0.15), 0.05, trans=0.85, ior=1.33)
    clean = z.mat('cleanwater', (0.55, 0.8, 0.95), 0.05, trans=0.9, ior=1.33)
    wool = z.mat('wool', (0.55, 0.45, 0.3), 0.9)
    gold = z.mat('gold', (1.0, 0.68, 0.2), 0.32, metal=0.75)
    stink = z.mat('stink', (0.4, 0.8, 0.2), 0.5, emit=(0.4, 0.9, 0.2), es=1.5)

    def sunlight(c, rot=(0.9, 0.2, 0.8), e=3.0):
        L = z.bpy.data.lights.new('sun', 'SUN'); L.energy = e
        o = z.bpy.data.objects.new('sun', L); c.objects.link(o); o.rotation_euler = rot

    def tub(x, y, c, liquid, r=0.75):
        t = z.prim('cyl', (x, y, 0.3), (r, r, 0.3), m=stonef, coll=c)
        z.prim('cyl', (x, y, 0.55), (r * 0.9, r * 0.9, 0.02), m=liquid, coll=c)
        return t

    def stomp(P, base, f0, f1, period=10, h=0.18):
        k = 0
        for f in range(f0, f1, period // 2):
            z.key(P['root'], f, loc=(base[0], base[1], base[2] + (h if k % 2 else 0)), rot=(0, 0, 0.15 * (1 if k % 4 < 2 else -1)))
            k += 1

    # ── shot 1: fullery street with a stomper (hook) ──
    X = 0; c1 = z.coll('s1'); sunlight(c1)
    z.prim('plane', (X, 0, 0), (30, 30, 1), m=stonef, coll=c1)
    z.rcube((X, 2.2, 2), (6, 0.3, 2), m=plaster, bevel=0.02, coll=c1)
    z.rcube((X, 2.0, 0.5), (6, 0.12, 0.5), m=red, bevel=0.01, coll=c1)
    for k in range(3):
        tub(X - 2 + k * 2, 0.6, c1, pee)
    ppl = []
    for k in range(3):
        P = z.person((X - 2 + k * 2, 0.6, 0.55), shirt=(0.8, 0.75, 0.6), skin=z.SKIN[k % 3], coll=c1, name=f'f{k}', robe=True)
        stomp(P, (X - 2 + k * 2, 0.6, 0.55), 1 + k * 3, F(VE('u01') + .5)); ppl.append(P)
    # toga on a line
    z.prim('cyl', (X, 1.6, 2.6), (0.015, 0.015, 3), rot=(0, math.pi / 2, 0), m=z.mat('rope', (0.5, 0.4, 0.25), 0.8), coll=c1)
    for k in range(4):
        cl = z.rcube((X - 2.2 + k * 1.4, 1.6, 2.1), (0.5, 0.02, 0.5), m=z.mat(f'cloth{k}', [(0.9, 0.88, 0.8), (0.75, 0.3, 0.3), (0.9, 0.88, 0.8), (0.4, 0.5, 0.75)][k], 0.9), bevel=0.01, coll=c1)
    cam1 = z.camera((X, -6, 1.6), (X, 0.6, 1.0), 30, coll=c1, name='cam1')
    z.cam_key(cam1, 1, (X - 1.5, -7, 1.8), (X, 0.6, 1.1)); z.cam_key(cam1, F(VE('u01')), (X + 0.6, -4.2, 1.4), (X, 0.6, 1.0))
    z.shot_cut(cam1, 0)

    # ── shot 2: pots collected around the city ──
    X = 60; c2 = z.coll('s2'); sunlight(c2, (0.8, 0.1, -0.5))
    z.prim('plane', (X, 0, 0), (30, 30, 1), m=stonef, coll=c2)
    z.rcube((X, 1.6, 2), (8, 0.3, 2), m=plaster, bevel=0.02, coll=c2)
    pots = []
    for k in range(6):
        px = X - 3.5 + k * 1.4
        pot = z.prim('sphere', (px, 1.0, 0.45), (0.32, 0.32, 0.45), m=terra, coll=c2)
        z.prim('cyl', (px, 1.0, 0.92), (0.14, 0.14, 0.08), m=terra, coll=c2)
        pots.append(pot)
    cart = z.rcube((X + 6, -0.3, 0.6), (1.0, 0.6, 0.35), m=z.mat('cartwood', (0.4, 0.25, 0.12), 0.7), bevel=0.02, coll=c2)
    for wx in (-0.7, 0.7):
        z.prim('cyl', (X + 6 + wx, -0.95, 0.35), (0.35, 0.35, 0.05), rot=(math.pi / 2, 0, 0), m=z.mat('cartwood'), coll=c2)
    man = z.person((X + 6, 0.6, 0), shirt=(0.5, 0.35, 0.2), skin=z.SKIN[1], coll=c2, name='col', robe=True, face=(-1, 0, 0))
    t0, t1 = VO('u02') - .2, VE('u02') + .3
    z.key(man['root'], F(t0), loc=(X + 5, 0.4, 0)); z.key(man['root'], F(t1), loc=(X - 2.5, 0.4, 0))
    z.bob(man, F(t0), F(t1))
    z.key(cart, F(t0), loc=(X + 6, -0.3, 0.6)); z.key(cart, F(t1), loc=(X - 1.5, -0.3, 0.6))
    for k, pot in enumerate(pots[::-1]):
        tt = t0 + 0.6 + k * 0.5
        z.key(pot, F(tt), loc=pot.location[:], scale=(0.32, 0.32, 0.45))
        z.key(pot, F(tt + .3), loc=(pot.location.x, 0.0, 1.3), scale=(0.001, 0.001, 0.001))
    cam2 = z.camera((X, -7, 2), (X, 0.5, 0.8), 28, coll=c2, name='cam2')
    z.cam_key(cam2, F(t0), (X + 3, -6.5, 1.8), (X + 2, 0.5, 0.8)); z.cam_key(cam2, F(t1), (X - 1, -6.5, 2.0), (X - 1.5, 0.5, 0.8))
    z.shot_cut(cam2, t0)

    # ── shot 3: ammonia molecule vs grease ──
    X = 120; c3 = z.coll('s3')
    z.backdrop((X, 4, -0.5), (0.95, 0.8, 0.35), 40, c3, name='bd3')
    z.studio((X, 0, 1.2), (X, 0, 1.2), 220, 60, 220, coll=c3)
    mol = z.empty((X - 0.35, 0, 1.6), c3, 'mol')
    N = z.prim('sphere', (X - 0.35, 0, 1.6), (0.3,) * 3, m=z.mat('nitro', (0.15, 0.35, 0.95), 0.3), coll=c3); z.parent(N, mol)
    for a in range(3):
        ang = a * 2 * math.pi / 3
        hx, hy, hz = 0.5 * math.cos(ang), 0.5 * math.sin(ang), -0.3
        Hh = z.prim('sphere', (X - 0.35 + hx, hy, 1.6 + hz), (0.18,) * 3, m=z.mat('hyd', (0.95, 0.95, 0.95), 0.3), coll=c3); z.parent(Hh, mol)
        b = z.prim('cyl', (X - 0.35 + hx / 2, hy / 2, 1.6 + hz / 2), (0.05, 0.05, 0.3), m=z.mat('bond', (0.7, 0.7, 0.7), 0.4), coll=c3)
        b.rotation_euler = (0, math.atan2(math.hypot(hx, hy), hz), math.atan2(hy, hx)); z.parent(b, mol)
    lbl = z.text('NH3', (X - 0.35, -0.1, 2.35), 0.35, m=z.mat('lbl', (1, 1, 1), 0.4, emit=(1, 1, 1), es=0.6), coll=c3)
    tm = WT('u03', 'ammonia,') - .3
    for o in (mol, lbl):
        z.key(o, F(tm - .3), scale=(0.001, 0.001, 0.001)); z.key(o, F(tm + .2), scale=(1, 1, 1))
    z.key(mol, F(tm + .2), rot=(0, 0, 0)); z.key(mol, F(VE('u03') + .5), rot=(0, 0, 3.0))
    cloth3 = z.rcube((X + 0.85, 0, 0.9), (0.65, 0.04, 0.6), rot=(0.15, 0, 0), m=z.mat('wool3', (0.88, 0.85, 0.78), 0.9), bevel=0.02, coll=c3)
    blobs = []
    for i in range(9):
        b = z.prim('sphere', (X + 0.85 + random.uniform(-.5, .5), -0.08, 0.9 + random.uniform(-.45, .45)), (0.12, 0.05, 0.1), m=z.mat('grease', (0.25, 0.18, 0.08), 0.2), coll=c3)
        tt = WT('u03', 'grease') + i * 0.12
        z.key(b, F(tt), scale=(0.12, 0.05, 0.1)); z.key(b, F(tt + .5), scale=(0.001, 0.001, 0.001))
    cam3 = z.camera((X, -6.5, 1.6), (X, 0, 1.2), 32, coll=c3, name='cam3')
    z.cam_key(cam3, F(VO('u03') - .2), (X - 0.2, -6.8, 1.7), (X, 0, 1.3)); z.cam_key(cam3, F(VE('u03') + .2), (X + 0.3, -5.6, 1.4), (X + 0.15, 0, 1.2))
    z.shot_cut(cam3, VO('u03') - .2)

    # ── shot 4: trampling, close on the tub ──
    X = 180; c4 = z.coll('s4')
    z.backdrop((X, 4, 0), (0.55, 0.4, 0.28), 40, c4, name='bd4')
    z.studio((X, 0, 1), (X, 0, 0.8), 300, 80, 250, coll=c4)
    tub(X, 0, c4, pee, 0.9)
    clothT = z.rcube((X, 0, 0.58), (0.7, 0.6, 0.02), m=wool, bevel=0.01, coll=c4)
    P = z.person((X, 0.1, 0.55), shirt=(0.8, 0.75, 0.6), skin=z.SKIN[0], coll=c4, name='tr', robe=True)
    stomp(P, (X, 0.1, 0.55), F(VO('u04') - .3), F(VE('u04') + .5), period=8, h=0.22)
    for i in range(16):
        sp = z.prim('sphere', (X, 0, 0.6), (0.03,) * 3, m=pee, coll=c4, segments=12, ring_count=6)
        tt = VO('u04') + i * 0.18; a = random.uniform(0, 6.28)
        z.key(sp, F(tt), loc=(X + 0.3 * math.cos(a), 0.3 * math.sin(a), 0.6)); z.key(sp, F(tt) + 6, loc=(X + 0.7 * math.cos(a), 0.7 * math.sin(a), 0.95))
        z.key(sp, F(tt) + 12, loc=(X + 1.0 * math.cos(a), 1.0 * math.sin(a), 0.5)); z.hide_until(sp, F(tt), F(tt) + 12)
    cam4 = z.camera((X - 1.5, -4.5, 1.6), (X, 0, 0.9), 32, coll=c4, name='cam4')
    z.cam_key(cam4, F(VO('u04') - .3), (X - 1.6, -4.8, 1.7), (X, 0, 1.0)); z.cam_key(cam4, F(VE('u04') + .2), (X - 0.35, -3.6, 1.3), (X, 0, 0.9))
    z.shot_cut(cam4, VO('u04') - .3)

    # ── shot 5: rinse, cloth turns bright ──
    X = 240; c5 = z.coll('s5')
    z.backdrop((X, 4, 0), (0.35, 0.55, 0.7), 40, c5, name='bd5')
    z.studio((X, 0, 1), (X, 0, 0.8), 300, 80, 250, coll=c5)
    tub(X, 0, c5, clean, 0.9)
    rc = z.rcube((X, 0, 1.6), (0.7, 0.02, 0.6), m=z.mat('wool5', (0.55, 0.45, 0.3), 0.9, emit=(1, 1, 1), es=0.0), bevel=0.01, coll=c5)
    t0 = VO('u05')
    z.key(rc, F(t0 - .2), loc=(X, 0, 1.6)); z.key(rc, F(t0 + .6), loc=(X, 0, 0.6)); z.key(rc, F(t0 + 1.4), loc=(X, 0, 1.0)); z.key(rc, F(t0 + 2.2), loc=(X, 0, 1.75))
    z.anim_color(z.mat('wool5'), [(F(t0 + .6), (0.55, 0.45, 0.3)), (F(t0 + 2.2), (0.98, 0.97, 0.94))])
    z.anim_emission(z.mat('wool5'), [(F(t0 + 2.0), 0.0), (F(t0 + 2.6), 0.5), (F(VE('u05') + .4), 0.15)])
    for i in range(10):
        sp = z.prim('sphere', (X, 0, 1.2), (0.03,) * 3, m=clean, coll=c5, segments=12, ring_count=6)
        tt = t0 + 1.4 + i * 0.07; xx = X + random.uniform(-.6, .6)
        z.key(sp, F(tt), loc=(xx, 0, 1.2)); z.key(sp, F(tt) + 9, loc=(xx, 0, 0.6)); z.hide_until(sp, F(tt), F(tt) + 9)
    cam5 = z.camera((X, -5.2, 2.4), (X, 0, 0.9), 35, coll=c5, name='cam5')
    z.shot_cut(cam5, t0 - .2)

    # ── shot 6: the urine tax (public pots + coins into a strongbox) ──
    X = 300; c6 = z.coll('s6')
    z.backdrop((X, 4, 0), (0.3, 0.22, 0.16), 40, c6, name='bd6')
    z.studio((X, 0, 1), (X, 0, 1), 280, 70, 280, coll=c6)
    box = z.rcube((X + 0.8, 0, 0.45), (0.6, 0.45, 0.45), m=z.mat('chest', (0.35, 0.2, 0.08), 0.6), bevel=0.03, coll=c6)
    z.rcube((X + 0.8, -0.46, 0.55), (0.12, 0.02, 0.12), m=gold, bevel=0.01, coll=c6)
    jar = z.prim('sphere', (X - 0.8, 0, 0.55), (0.4, 0.4, 0.55), m=terra, coll=c6)
    for i in range(12):
        cn = z.prim('cyl', (X, 0, 2), (0.12, 0.12, 0.015), rot=(math.pi / 2, 0, 0), m=gold, coll=c6)
        tt = WT('u06', 'tax') - .4 + i * 0.12
        z.key(cn, F(tt), loc=(X - 0.8 + random.uniform(-.2, .2), 0, 1.4), rot=(math.pi / 2, 0, 0))
        z.key(cn, F(tt + .6), loc=(X + 0.8, 0, 1.05), rot=(math.pi / 2, random.uniform(2, 5), 0))
        z.key(cn, F(tt + .8), loc=(X + 0.8, 0, 0.6)); z.hide_until(cn, F(tt), F(tt + .8))
    tx = z.text('TAX', (X, -0.2, 1.9), 0.55, m=gold, coll=c6)
    z.key(tx, F(WT('u06', 'tax') - .2), scale=(0.001, 0.001, 0.001)); z.key(tx, F(WT('u06', 'tax') + .2), scale=(1, 1, 1))
    cam6 = z.camera((X, -6.5, 1.8), (X, 0, 1.0), 35, coll=c6, name='cam6')
    z.cam_key(cam6, F(VO('u06') - .2), (X - 0.5, -7.0, 1.9), (X, 0, 1.1)); z.cam_key(cam6, F(VE('u06') + .2), (X + 0.3, -6.0, 1.7), (X, 0, 1.2))
    z.shot_cut(cam6, VO('u06') - .2)

    # ── shot 7: a gold coin held up: does it smell? ──
    X = 360; c7 = z.coll('s7')
    z.backdrop((X, 4, 0), (0.12, 0.1, 0.14), 40, c7, name='bd7')
    z.studio((X, 0, 1.5), (X, 0, 1.5), 500, 60, 700, coll=c7)
    z.point((X - 1.2, -2.0, 2.6), 300, coll=c7)
    coin = z.prim('cyl', (X, 0, 1.5), (0.5, 0.5, 0.05), rot=(math.pi / 2, 0, 0), m=gold, coll=c7)
    rim = z.prim('torus', (X, 0, 1.5), (1, 1, 1), rot=(math.pi / 2, 0, 0), m=gold, coll=c7, major_radius=0.5, minor_radius=0.03)
    laurel = z.prim('torus', (X, -0.06, 1.5), (1, 1, 0.4), rot=(math.pi / 2, 0, 0), m=gold, coll=c7, major_radius=0.33, minor_radius=0.03)
    ce = z.empty((X, 0, 1.5), c7, 'coinE')
    for o in (coin, rim, laurel): z.parent(o, ce)
    t0 = VO('u07')
    z.key(ce, F(t0 - .2), loc=(X, 0, 0.4), rot=(0, 0, 0)); z.key(ce, F(WT('u07', 'coin') + .1), loc=(X, 0, 1.5), rot=(0, 0, 0))
    z.key(ce, F(VE('u07') + .3), loc=(X, 0, 1.5), rot=(0, 0, 4 * math.pi))
    # stink lines rise then vanish ("It didn't.")
    for i in range(5):
        sl = z.prim('torus', (X - 0.4 + i * 0.2, -0.1, 2.3), (0.4, 0.4, 1.6), rot=(0, math.pi / 2, 0), m=stink, coll=c7, major_radius=0.18, minor_radius=0.025)
        tt = WT('u07', 'smelled.') - .2 + i * 0.05
        z.key(sl, F(tt), scale=(0.001, 0.001, 0.001)); z.key(sl, F(tt + .3), scale=(0.4, 0.4, 1.6))
        te = WT('u07', "didn't.") + .1
        z.key(sl, F(te), scale=(0.4, 0.4, 1.6)); z.key(sl, F(te + .3), scale=(0.001, 0.001, 0.001))
    no = z.text('X', (X + 0.8, -0.3, 2.3), 0.6, m=z.mat('nored', (0.9, 0.1, 0.1), 0.4, emit=(1, 0.1, 0.1), es=1.0), coll=c7)
    z.hide_until(no, F(WT('u07', "didn't.")), F(WT('u07', 'yet') + .1))
    cam7 = z.camera((X, -3.6, 1.7), (X, 0, 1.6), 40, coll=c7, name='cam7')
    z.cam_key(cam7, F(t0 - .2), (X, -4.0, 1.5), (X, 0, 1.4)); z.cam_key(cam7, F(VE('u07') + .2), (X, -3.0, 1.7), (X, 0, 1.7))
    z.shot_cut(cam7, t0 - .2)

    # ── shot 8: PECUNIA NON OLET, coin shower ──
    X = 420; c8 = z.coll('s8')
    z.backdrop((X, 4, 0), (0.1, 0.08, 0.06), 40, c8, name='bd8')
    z.studio((X, 0, 1.5), (X, 0, 1.5), 500, 80, 600, coll=c8)
    t0 = VO('u08')
    l1 = z.text('PECUNIA', (X, 0, 2.2), 0.36, m=gold, coll=c8); l2 = z.text('NON OLET', (X, 0, 1.65), 0.36, m=gold, coll=c8)
    for k, o in enumerate((l1, l2)):
        tt = WT('u08', 'money') - .3 + k * 0.25
        z.key(o, F(tt), scale=(0.001, 0.001, 0.001)); z.key(o, F(tt + .3), scale=(1, 1, 1))
    for i in range(50):
        cn = z.prim('cyl', (X, 0, 4), (0.1, 0.1, 0.012), m=gold, coll=c8, vertices=24)
        tt = t0 + random.uniform(0, 3.0); xx = X + random.uniform(-1.3, 1.3); yy = random.uniform(-0.6, 0.6)
        z.key(cn, F(tt), loc=(xx, yy, 4.2), rot=(random.uniform(0, 3), random.uniform(0, 3), 0))
        z.key(cn, F(tt + 1.0), loc=(xx, yy, 0.03), rot=(random.uniform(-.1, .1), random.uniform(-.1, .1), random.uniform(0, 3)))
    cam8 = z.camera((X, -5, 1.8), (X, 0, 1.6), 35, coll=c8, name='cam8')
    z.cam_key(cam8, F(t0 - .2), (X, -5.4, 1.9), (X, 0, 1.7)); z.cam_key(cam8, F(z.FILM['dur']), (X, -4.4, 1.6), (X, 0, 1.6))
    z.shot_cut(cam8, t0 - .2)
