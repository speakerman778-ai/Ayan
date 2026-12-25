"""Сборка: python build.py ВЫХОД.png [масштаб%] [сэмплы] [сцена.blend]   (или blender -b -P build.py -- …)"""
import sys, os, time
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import bpy, addon_utils
a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
t = time.time(); bpy.ops.wm.read_factory_settings(use_empty=True); addon_utils.enable('cycles', default_set=True)
from lib import coll
for c in ('Architecture', 'Props_Hero', 'Props_Small', 'Foliage', 'Lighting', 'Cameras', 'Lib_Hidden'): coll(c)
import m01_architecture, m02_machine, m03_props, m04_lighting_camera
for m in (m01_architecture, m02_machine, m03_props): m.build(); print(m.__name__, round(time.time() - t, 1), 'c', flush=True)
m04_lighting_camera.build(scale=int(a[1]) if len(a) > 1 else 100, spp=int(a[2]) if len(a) > 2 else 160)
bpy.context.view_layer.layer_collection.children['Lib_Hidden'].exclude = True          # заготовки не видны, но их копии рисуются
s = bpy.context.scene; print('объектов', len(bpy.data.objects), flush=True)
if os.environ.get('CAM'):                                                                # проверочный ракурс: x,y,z,tx,ty,tz,объектив
    from mathutils import Vector; p = [float(q) for q in os.environ['CAM'].split(',')]; o = s.camera; o.location = p[:3]; o.rotation_euler = (Vector(p[3:6]) - Vector(p[:3])).to_track_quat('-Z', 'Y').to_euler(); o.data.lens = p[6]; o.data.dof.use_dof = False
if len(a) > 3: bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(a[3]), compress=True)
if os.environ.get('CAMS'):                                                               # несколько проверочных ракурсов за один запуск
    from mathutils import Vector
    for i, q in enumerate(os.environ['CAMS'].split(';')):
        p = [float(v) for v in q.split(',')]; o = s.camera; o.location = p[:3]; o.rotation_euler = (Vector(p[3:6]) - Vector(p[:3])).to_track_quat('-Z', 'Y').to_euler(); o.data.lens = p[6]; o.data.dof.use_dof = False; s.render.resolution_y = s.render.resolution_x; s.render.filepath = f'{os.path.abspath(a[0])[:-4]}_{i}.png'; bpy.ops.render.render(write_still=True); print(i, round(time.time() - t, 1), flush=True)
    sys.exit()
s.render.filepath = os.path.abspath(a[0]); bpy.ops.render.render(write_still=True); print('готово', round(time.time() - t, 1), 'c')
