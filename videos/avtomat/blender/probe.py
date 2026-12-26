"""Снимки зала с точек ролика: python probe.py сцена.blend точки.json ПАПКА [сэмплы] [номер,номер…]. Точка: {n,p,l,f,w,h,night} — координаты ролика (y вверх). Пишет линейный RGBA16F (сверху вниз не перевёрнут, как в WebGL)."""
import sys, os, json, time, math
import bpy, numpy as np
from mathutils import Vector
a = sys.argv[1:]; bpy.ops.wm.open_mainfile(filepath=a[0]); s = bpy.context.scene; Q = json.load(open(a[1])); out = a[2]; os.makedirs(out, exist_ok=True); spp = int(a[3]) if len(a) > 3 else 24
if len(a) > 4: Q = [q for q in Q if q['n'] in a[4].split(',')]
Y5 = 1
B = lambda p: Vector((p[0], -p[2], p[1])); y = s.cycles; y.samples = spp; y.adaptive_threshold = .03; y.use_denoising = True; y.max_bounces, y.diffuse_bounces, y.glossy_bounces, y.transparent_max_bounces = 5, 3, 3, 10; s.render.use_persistent_data = True; cam = s.camera; cam.data.dof.use_dof = False; cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 36; s.render.resolution_percentage = 100; s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '16'; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('TH', 4))
EM = {}
def night(on):
    for m in bpy.data.materials:
        if not m.use_nodes: continue
        for n in m.node_tree.nodes:
            if n.type == 'BSDF_PRINCIPLED' and (n.inputs['Emission Strength'].default_value > 0 or m.name in EM):
                e = EM.setdefault(m.name, n.inputs['Emission Strength'].default_value); keep = m.name in ('Machine_White', 'Machine_Backdrop', 'Button_Green', 'Lamp_Red', 'Sign_Yellow'); k = 1. if keep else .35 if m.name == 'Garland_Bulb' else .05 if m.name != 'Sign_Ivory' else .15; n.inputs['Emission Strength'].default_value = e * (k if on else 1)
    for l in bpy.data.lights:
        e = EM.setdefault('L' + l.name, l.energy); k = 1. if l.name.startswith(('Machine_', 'Claw')) else .16 if l.name in ('Sky_Fill', 'Fill_Dusk') else .012; l.energy = e * (k if on else 1)
    bg = s.world.node_tree.nodes['Background']; bg.inputs[1].default_value = .10 if on else EM.setdefault('W', bg.inputs[1].default_value)
Q.sort(key=lambda q: bool(q.get('night'))); st = None
for q in Q:
    f = f"{out}/{q['n']}.bin"
    if os.path.exists(f): continue
    t = time.time(); ng = bool(q.get('night'))
    if ng != st: night(ng); st = ng
    s.render.resolution_x, s.render.resolution_y = q['w'], q['h']; cam.location = B(q['p'])
    if q.get('pano'): cam.data.type = 'PANO'; cam.data.panorama_type = 'EQUIRECTANGULAR'; cam.rotation_euler = (math.pi / 2, 0, 0)
    else: cam.data.type = 'PERSP'; cam.rotation_euler = (B(q['l']) - B(q['p'])).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = 18 / math.tan(math.radians(q['f']) / 2)
    s.render.filepath = f'{out}/_{q["n"]}.exr'; bpy.ops.render.render(write_still=True); im = bpy.data.images.load(s.render.filepath); im.colorspace_settings.name = 'Linear Rec.709'; p = np.empty(q['w'] * q['h'] * 4, np.float32); im.pixels.foreach_get(p); p = np.clip(np.nan_to_num(p), 0, 60).astype(np.float16); p.tofile(f + '.tmp'); os.rename(f + '.tmp', f); bpy.data.images.remove(im); os.remove(s.render.filepath); print(q['n'], round(time.time() - t, 1), 'c', flush=True)
