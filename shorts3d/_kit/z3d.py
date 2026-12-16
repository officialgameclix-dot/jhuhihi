"""z3d: small procedural toolkit for stylised 3D history Shorts in Blender (bpy).
Each Short's scene.py builds its shots side by side (one shot every 60 m along x), each with its own camera,
and binds the cameras to timeline markers taken from page/film.json (narration timings)."""
import bpy, bmesh, math, json, os, sys
from mathutils import Vector, Euler

FPS = 24
SC = None
FILM = None
SHOT_DX = 60.0


def reset(film_json, res=(540, 960), samples=16):
    global SC, FILM
    bpy.ops.wm.read_factory_settings(use_empty=True)
    SC = bpy.context.scene
    FILM = json.load(open(film_json))
    SC.render.fps = FPS
    SC.frame_start = 1
    SC.frame_end = int(round(FILM['dur'] * FPS))
    SC.render.resolution_x, SC.render.resolution_y = res
    SC.render.engine = 'CYCLES'
    SC.cycles.device = 'CPU'
    SC.cycles.samples = samples
    SC.cycles.use_adaptive_sampling = True
    SC.cycles.adaptive_threshold = 0.05
    SC.cycles.use_denoising = True
    SC.cycles.max_bounces = 4
    SC.cycles.diffuse_bounces = 2
    SC.cycles.glossy_bounces = 2
    SC.cycles.transmission_bounces = 4
    SC.cycles.caustics_reflective = False
    SC.cycles.caustics_refractive = False
    SC.render.use_persistent_data = True
    SC.render.image_settings.file_format = 'PNG'
    try:
        SC.view_settings.view_transform = 'AgX'
        SC.view_settings.look = 'AgX - Medium High Contrast'
    except Exception:
        pass
    w = bpy.data.worlds.new('world'); w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.05, 0.055, 0.07, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = 0.6
    SC.world = w
    return SC


# ── timing ──
def VO(i): return FILM['vo'][i]
def VE(i): return FILM['vo'][i] + FILM['voDur'][i]
def WT(i, word, n=0, end=False):
    import re
    k = re.sub(r"[^a-z0-9']", '', word.lower()); c = 0
    for w in FILM['words'][i]:
        if re.sub(r"[^a-z0-9']", '', w[0].lower()) == k:
            if c == n: return w[2] if end else w[1]
            c += 1
    print('WT miss', i, word); return VO(i)
def F(t): return max(1, int(round(t * FPS)) + 1)


# ── materials ──
_M = {}
def mat(name, color=(0.8, 0.8, 0.8), rough=0.5, metal=0.0, emit=None, es=0.0, trans=0.0, alpha=1.0, sss=0.0, ior=1.45, coat=0.0):
    if name in _M: return _M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['IOR'].default_value = ior
    if trans: b.inputs['Transmission Weight'].default_value = trans
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Radius'].default_value = (0.4, 0.15, 0.1)
        b.inputs['Subsurface Scale'].default_value = 0.08
    if coat: b.inputs['Coat Weight'].default_value = coat
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1)
        b.inputs['Emission Strength'].default_value = es
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
    _M[name] = m
    return m


def anim_emission(m, frames_vals):
    b = m.node_tree.nodes['Principled BSDF']
    for f, v in frames_vals:
        b.inputs['Emission Strength'].default_value = v
        b.inputs['Emission Strength'].keyframe_insert('default_value', frame=f)


def anim_color(m, frames_cols):
    b = m.node_tree.nodes['Principled BSDF']
    for f, c in frames_cols:
        b.inputs['Base Color'].default_value = (*c, 1)
        b.inputs['Base Color'].keyframe_insert('default_value', frame=f)


def anim_alpha(m, frames_vals):
    b = m.node_tree.nodes['Principled BSDF']
    for f, v in frames_vals:
        b.inputs['Alpha'].default_value = v
        b.inputs['Alpha'].keyframe_insert('default_value', frame=f)


# ── objects ──
def _finish(o, m, smooth, subdiv, coll):
    if m is not None:
        o.data.materials.clear(); o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    if subdiv:
        md = o.modifiers.new('sub', 'SUBSURF'); md.levels = subdiv; md.render_levels = subdiv
    if coll is not None:
        for c in o.users_collection: c.objects.unlink(o)
        coll.objects.link(o)
    return o


def prim(kind, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), m=None, smooth=True, subdiv=0, coll=None, **kw):
    ops = {'sphere': bpy.ops.mesh.primitive_uv_sphere_add, 'ico': bpy.ops.mesh.primitive_ico_sphere_add,
           'cube': bpy.ops.mesh.primitive_cube_add, 'cyl': bpy.ops.mesh.primitive_cylinder_add,
           'cone': bpy.ops.mesh.primitive_cone_add, 'torus': bpy.ops.mesh.primitive_torus_add,
           'plane': bpy.ops.mesh.primitive_plane_add}
    if kind == 'sphere': kw.setdefault('segments', 48); kw.setdefault('ring_count', 24)
    if kind == 'cyl': kw.setdefault('vertices', 48)
    if kind == 'cone': kw.setdefault('vertices', 48)
    ops[kind](location=loc, rotation=rot, **kw)
    o = bpy.context.object; o.scale = scale
    return _finish(o, m, smooth and kind not in ('cube', 'plane'), subdiv, coll)


def rcube(loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), m=None, bevel=0.08, coll=None):
    """rounded box (bevel modifier)"""
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot); o = bpy.context.object; o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    md = o.modifiers.new('bev', 'BEVEL'); md.width = bevel; md.segments = 4; md.limit_method = 'ANGLE'
    for p in o.data.polygons: p.use_smooth = True
    o.data.shade_auto_smooth() if hasattr(o.data, 'shade_auto_smooth') else None
    return _finish(o, m, False, 0, coll)


def empty(loc=(0, 0, 0), coll=None, name='E'):
    o = bpy.data.objects.new(name, None); o.location = loc
    (coll or SC.collection).objects.link(o); return o


def parent(child, par):
    bpy.context.view_layer.update()
    mw = child.matrix_world.copy(); child.parent = par; child.matrix_world = mw


def coll(name):
    c = bpy.data.collections.new(name); SC.collection.children.link(c); return c


def gear(teeth=24, r=1.0, depth=0.12, th=0.15, m=None, loc=(0, 0, 0), rot=(0, 0, 0), spokes=4, coll=None, name='gear'):
    """flat spur gear in the XY plane (axis = Z)"""
    bm = bmesh.new(); pts = []
    n = teeth * 4
    for i in range(n):
        a = 2 * math.pi * i / n; ph = i % 4
        rr = r + depth if ph in (1, 2) else r
        pts.append((rr * math.cos(a), rr * math.sin(a)))
    ring_in = r * 0.72
    outer = [bm.verts.new((x, y, -th / 2)) for x, y in pts]
    inner = [bm.verts.new((ring_in * math.cos(2 * math.pi * i / n), ring_in * math.sin(2 * math.pi * i / n), -th / 2)) for i in range(n)]
    for i in range(n):
        j = (i + 1) % n; bm.faces.new((outer[i], outer[j], inner[j], inner[i]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); (coll or SC.collection).objects.link(o)
    md = o.modifiers.new('sol', 'SOLIDIFY'); md.thickness = th; md.offset = 0
    hub = None
    # spokes + hub as separate children
    if m is not None: o.data.materials.append(m)
    o.location = loc; o.rotation_euler = rot
    bpy.context.view_layer.update()
    h = prim('cyl', loc=(0, 0, 0), scale=(r * 0.18, r * 0.18, th * 0.6), m=m, coll=coll)
    parent_local(h, o)
    for k in range(spokes):
        a = math.pi * k / spokes
        s = rcube(loc=(0, 0, 0), scale=(ring_in * 0.98, r * 0.06, th * 0.42), m=m, bevel=0.01, coll=coll)
        parent_local(s, o); s.rotation_euler = (0, 0, a)
    return o


def parent_local(child, par):
    child.parent = par; child.matrix_parent_inverse.identity()


def text(s, loc=(0, 0, 0), size=1.0, m=None, extrude=0.05, rot=(math.pi / 2, 0, 0), align='CENTER', coll=None, bevel=0.01):
    bpy.ops.object.text_add(location=loc, rotation=rot); o = bpy.context.object
    o.data.body = s; o.data.size = size; o.data.extrude = extrude; o.data.bevel_depth = bevel
    o.data.align_x = align; o.data.align_y = 'CENTER'
    if m is not None: o.data.materials.append(m)
    if coll is not None:
        for c in o.users_collection: c.objects.unlink(o)
        coll.objects.link(o)
    return o


def metaball(loc, elems, m=None, coll=None, res=0.08, name='meta'):
    """elems: [(local_xyz, radius)]"""
    mb = bpy.data.metaballs.new(name); mb.resolution = res; mb.render_resolution = res * 0.6
    o = bpy.data.objects.new(name, mb); (coll or SC.collection).objects.link(o); o.location = loc
    els = []
    for p, r in elems:
        e = mb.elements.new(); e.co = p; e.radius = r; els.append(e)
    if m is not None: mb.materials.append(m)
    return o, els


# ── lights / camera / backdrop ──
def area(loc, target, energy=600, size=3, color=(1, 1, 1), coll=None):
    bpy.ops.object.light_add(type='AREA', location=loc); o = bpy.context.object
    o.data.energy = energy; o.data.size = size; o.data.color = color
    look(o, target)
    if coll is not None:
        for c in o.users_collection: c.objects.unlink(o)
        coll.objects.link(o)
    return o


def point(loc, energy=200, color=(1, 1, 1), radius=0.3, coll=None):
    bpy.ops.object.light_add(type='POINT', location=loc); o = bpy.context.object
    o.data.energy = energy; o.data.color = color; o.data.shadow_soft_size = radius
    if coll is not None:
        for c in o.users_collection: c.objects.unlink(o)
        coll.objects.link(o)
    return o


def look(o, target):
    d = Vector(target) - Vector(o.location)
    o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def camera(loc, target, lens=35, fstop=None, focus=None, coll=None, name='cam'):
    cd = bpy.data.cameras.new(name); cd.lens = lens; cd.sensor_width = 24
    o = bpy.data.objects.new(name, cd); (coll or SC.collection).objects.link(o); o.location = loc; look(o, target)
    if fstop:
        cd.dof.use_dof = True; cd.dof.aperture_fstop = fstop
        cd.dof.focus_distance = focus if focus else (Vector(target) - Vector(loc)).length
    return o


def cam_key(cam, f, loc, target, lens=None):
    cam.location = loc; look(cam, target)
    cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_euler', frame=f)
    if lens:
        cam.data.lens = lens; cam.data.keyframe_insert('lens', frame=f)


def backdrop(origin, color=(0.2, 0.22, 0.26), size=40, coll=None, rough=0.7, name='bd'):
    """curved cyclorama: floor sweeping up into a back wall (+y)"""
    m = mat(name, color, rough)
    bm = bmesh.new(); W = size; R = 6.0; rows = []
    prof = [(-W, 0.0)]
    for i in range(13):
        a = math.pi / 2 * i / 12
        prof.append((R * math.sin(a), R - R * math.cos(a)))
    prof.append((R, W))
    for (yy, zz) in prof:
        rows.append([bm.verts.new((x, yy, zz)) for x in (-W, W)])
    for i in range(len(rows) - 1):
        bm.faces.new((rows[i][0], rows[i][1], rows[i + 1][1], rows[i + 1][0]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); (coll or SC.collection).objects.link(o)
    o.location = origin; me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    return o


def studio(origin, target, key=900, fill=250, rim=500, warm=(1, 0.92, 0.82), cool=(0.75, 0.85, 1), coll=None):
    ox, oy, oz = origin; tx, ty, tz = target
    area((ox + 4, oy - 5, oz + 6), target, key, 4, warm, coll)
    area((ox - 6, oy - 3, oz + 3), target, fill, 6, cool, coll)
    area((ox + 1, oy + 5, oz + 5), target, rim, 3, (1, 1, 1), coll)


def key(o, f, loc=None, rot=None, scale=None):
    if loc is not None: o.location = loc; o.keyframe_insert('location', frame=f)
    if rot is not None: o.rotation_euler = rot; o.keyframe_insert('rotation_euler', frame=f)
    if scale is not None:
        o.scale = scale if hasattr(scale, '__len__') else (scale, scale, scale); o.keyframe_insert('scale', frame=f)


def hide_until(o, f_show, f_hide=None):
    """visible only from f_show (and until f_hide)"""
    for prop in ('hide_render', 'hide_viewport'):
        setattr(o, prop, True); o.keyframe_insert(prop, frame=1)
        setattr(o, prop, False); o.keyframe_insert(prop, frame=f_show)
        if f_hide:
            setattr(o, prop, True); o.keyframe_insert(prop, frame=f_hide)


def ease_all(kind='BEZIER'):
    for a in bpy.data.actions:
        for fc in getattr(a, 'fcurves', []):
            for k in fc.keyframe_points:
                k.interpolation = kind


def shot_cut(cam, t):
    mk = SC.timeline_markers.new(cam.name, frame=F(t)); mk.camera = cam
    if SC.camera is None: SC.camera = cam


# ── characters ──
SKIN = [(0.80, 0.56, 0.42), (0.62, 0.40, 0.27), (0.45, 0.28, 0.18), (0.88, 0.68, 0.55)]


def person(loc, shirt=(0.8, 0.3, 0.25), skin=SKIN[0], hair=(0.08, 0.05, 0.03), h=1.0, coll=None, name='p', robe=False, hat=None, face=(0, -1, 0), closed=False):
    """stylised character (~1.75 m * h). Returns dict of parts; root at feet."""
    root = empty(loc, coll, name)
    ms = mat(f'skin_{skin}', skin, 0.45, sss=0.25)
    mc = mat(f'cloth_{shirt}', shirt, 0.75)
    mh = mat(f'hair_{hair}', hair, 0.6)
    mw = mat('eyewhite', (0.95, 0.95, 0.95), 0.2)
    mp = mat('pupil', (0.02, 0.02, 0.02), 0.15)
    P = {'root': root}
    if robe:
        body = prim('cone', (0, 0, 0.55 * h), (0.36 * h, 0.3 * h, 0.55 * h), m=mc, coll=coll, radius1=1, radius2=0.55, depth=2)
    else:
        body = prim('sphere', (0, 0, 0.78 * h), (0.32 * h, 0.26 * h, 0.5 * h), m=mc, coll=coll)
        for sx in (-1, 1):
            leg = prim('cyl', (0.13 * sx * h, 0, 0.22 * h), (0.09 * h, 0.09 * h, 0.22 * h), m=mat('pants', (0.18, 0.16, 0.15), 0.8), coll=coll)
            parent_local(leg, root)
    parent_local(body, root); P['body'] = body
    head = empty((0, 0, 1.42 * h), coll, name + '_head'); parent_local(head, root); P['head'] = head
    hd = prim('sphere', (0, 0, 0), (0.25 * h, 0.24 * h, 0.27 * h), m=ms, coll=coll); parent_local(hd, head)
    nose = prim('sphere', (0, -0.235 * h, -0.02 * h), (0.045 * h, 0.05 * h, 0.06 * h), m=ms, coll=coll); parent_local(nose, head)
    for sx in (-1, 1):
        if closed:
            e = prim('cube', (0.09 * sx * h, -0.232 * h, 0.05 * h), (0.045 * h, 0.01 * h, 0.006 * h), m=mp, coll=coll); parent_local(e, head)
        else:
            e = prim('sphere', (0.09 * sx * h, -0.2 * h, 0.06 * h), (0.055 * h, 0.04 * h, 0.06 * h), m=mw, coll=coll); parent_local(e, head)
            pu = prim('sphere', (0.09 * sx * h, -0.235 * h, 0.06 * h), (0.028 * h, 0.015 * h, 0.032 * h), m=mp, coll=coll); parent_local(pu, head)
        ear = prim('sphere', (0.25 * sx * h, 0, 0), (0.04 * h, 0.06 * h, 0.07 * h), m=ms, coll=coll); parent_local(ear, head)
        brow = prim('cube', (0.09 * sx * h, -0.215 * h, 0.14 * h), (0.05 * h, 0.012 * h, 0.012 * h), m=mh, coll=coll); parent_local(brow, head)
    if hat == 'bald':
        pass
    elif hat == 'cap':
        c = prim('sphere', (0, 0.01 * h, 0.08 * h), (0.27 * h, 0.26 * h, 0.22 * h), m=mat('cap', (0.2, 0.25, 0.4), 0.7), coll=coll); parent_local(c, head)
        v = prim('cyl', (0, -0.2 * h, 0.1 * h), (0.16 * h, 0.12 * h, 0.012 * h), rot=(0.25, 0, 0), m=mat('cap', (0.2, 0.25, 0.4), 0.7), coll=coll); parent_local(v, head)
    else:
        hr = prim('sphere', (0, 0.03 * h, 0.07 * h), (0.265 * h, 0.255 * h, 0.23 * h), m=mh, coll=coll); parent_local(hr, head)
    arms = []
    for sx in (-1, 1):
        sh = empty((0.3 * sx * h, 0, 1.12 * h), coll, f'{name}_sh{sx}'); parent_local(sh, root)
        a = prim('cyl', (0, 0, -0.24 * h), (0.07 * h, 0.07 * h, 0.24 * h), m=mc, coll=coll); parent_local(a, sh)
        hand = prim('sphere', (0, 0, -0.5 * h), (0.075 * h, 0.07 * h, 0.085 * h), m=ms, coll=coll); parent_local(hand, sh)
        sh.rotation_euler = (0, 0.12 * sx, 0)
        arms.append(sh)
    P['armL'], P['armR'] = arms
    root.rotation_euler = (0, 0, math.atan2(face[0], -face[1]))
    return P


def bob(P, f0, f1, amp=0.03, period=12):
    """idle breathing / talking bob of the head between frames"""
    hd = P['head']; z0 = hd.location.z
    for f in range(f0, f1, period // 2):
        hd.location.z = z0 + (amp if (f // (period // 2)) % 2 else 0); hd.keyframe_insert('location', frame=f)


def render_frames(outdir, frames=None):
    os.makedirs(outdir, exist_ok=True)
    SC.render.filepath = outdir.rstrip('/') + '/f_'
    if frames:
        for f in frames:
            SC.frame_set(f); SC.render.filepath = f"{outdir}/q_{f:05d}"; bpy.ops.render.render(write_still=True)
    else:
        bpy.ops.render.render(animation=True)
