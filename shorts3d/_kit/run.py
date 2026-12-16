"""run.py <short> still t1 t2 ... | full   (Blender python)"""
import sys, os, importlib.util
K = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, K)
import z3d
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
short, mode = argv[0], argv[1]
D = os.path.join(os.path.dirname(K), short)
res = (540, 960)
z3d.reset(os.path.join(D, 'page/film.json'), res=res, samples=16)
spec = importlib.util.spec_from_file_location('scene', os.path.join(D, 'scene.py')); sc = importlib.util.module_from_spec(spec); spec.loader.exec_module(sc)
sc.build(z3d)
if mode == 'still':
    ts = [float(a) for a in argv[2:]]
    z3d.SC.cycles.samples = 8
    z3d.render_frames(os.path.join(D, 'qc'), [z3d.F(t) for t in ts])
elif mode == 'save':
    import bpy; bpy.ops.wm.save_as_mainfile(filepath=os.path.join(D, 'scene.blend'))
else:
    z3d.SC.cycles.samples = int(os.environ.get('SAMPLES', '8'))
    z3d.SC.render.use_overwrite = False; z3d.SC.render.use_placeholder = True
    if len(argv) > 3: z3d.SC.frame_start, z3d.SC.frame_end = int(argv[2]), int(argv[3])
    z3d.render_frames(os.path.join(D, 'frames'))
