"""Звери с ворсом со всех сторон: python toy_views.py mall.blend ПАПКА [сэмплы] [номер зверя]. Лист 20 поворотов × 4 наклона по 384 px: цвет RGBA8 (корень из линейного/1.6) и глубина R8. Свет привязан к камере: ключ сверху слева."""
import sys, os, math, time
import bpy, numpy as np
from mathutils import Vector, Matrix
a = sys.argv[1:]; bpy.ops.wm.open_mainfile(filepath=a[0]); out = a[1]; os.makedirs(out, exist_ok=True); spp = int(a[2]); D = bpy.data
SEED = [('bear', 1), ('bear', 2), ('bear', 6), ('hare', 3), ('hare', 4), ('hare', 5)]; only = [int(x) for x in a[3].split(',')] if len(a) > 3 else range(6)
sc = D.scenes.new('T'); bpy.context.window.scene = sc if bpy.context.window else None
NY, PT, C, OS = 20, [-30, 0, 30, 60], 384, 1.40
W = D.worlds.new('W'); W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.62, .46, .40, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .55; sc.world = W
cam = D.objects.new('C', D.cameras.new('C')); cam.data.type = 'ORTHO'; cam.data.ortho_scale = OS; sc.collection.objects.link(cam); sc.camera = cam
def lamp(p, e, c, s): l = D.lights.new('L', 'AREA'); l.energy, l.color, l.size, l.shape = e, c, s, 'DISK'; o = D.objects.new('L', l); o.parent = cam; o.location = p; o.rotation_euler = (Vector((0, 0, -6)) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
lamp((-2.6, 3.2, -3.2), 115, (1, .80, .60), 1.4); lamp((2.4, 2.2, -8.6), 90, (1, .62, .36), .9); lamp((3.0, -.4, -3.0), 24, (.62, .74, 1), 2.)
sc.render.engine = 'CYCLES'; y = sc.cycles; y.device = 'CPU'; y.use_denoising = True; y.denoiser = 'OPENIMAGEDENOISE'; y.max_bounces = 5; y.use_adaptive_sampling = True; y.adaptive_threshold = .04; sc.render.film_transparent = True; sc.render.use_persistent_data = True; sc.render.resolution_x = sc.render.resolution_y = C; sc.render.resolution_percentage = 100; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.image_settings.color_depth = '32'
dm = D.materials.new('Z'); dm.use_nodes = True; T = dm.node_tree; T.nodes.clear(); e = T.nodes.new('ShaderNodeEmission'); q = T.nodes.new('ShaderNodeCameraData'); o = T.nodes.new('ShaderNodeOutputMaterial'); T.links.new(q.outputs['View Z Depth'], e.inputs[0]); T.links.new(e.outputs[0], o.inputs[0])
ctr = Vector((0, -.03, .24)); vl = sc.view_layers[0]
def shot(f): sc.render.filepath = f; bpy.ops.render.render(write_still=True, scene=sc.name); im = D.images.load(f); im.colorspace_settings.name = 'Non-Color'; p = np.empty(C * C * 4, np.float32); im.pixels.foreach_get(p); D.images.remove(im); return p.reshape(C, C, 4)
for i in only:
    k, s = SEED[i]; f0 = f'{out}/toy{i}.rgba'
    if os.path.exists(f0): continue
    t = time.time(); obs = [D.objects[f'Toy_{k}_{s}_{n}'] for n in ('Body', 'Fur', 'Details')]; [sc.collection.objects.link(x) for x in obs]
    A, Z = np.zeros((len(PT) * C, NY * C, 4), np.uint8), np.zeros((len(PT) * C, NY * C), np.uint8)
    for j, pt in enumerate(PT):
        for n in range(NY):
            yw = 2 * math.pi * n / NY; pr = math.radians(pt); d = Vector((math.sin(yw) * math.cos(pr), -math.cos(yw) * math.cos(pr), math.sin(pr))); r = Vector((math.cos(yw), math.sin(yw), 0)); u = d.cross(r)
            cam.matrix_world = Matrix.Translation(ctr + d * 6) @ Matrix((r, u, d)).transposed().to_4x4()
            y.samples = spp; y.use_denoising = True; vl.material_override = None; p = shot(f'{out}/_{i}.exr'); y.samples = 1; y.use_denoising = False; vl.material_override = dm; z = shot(f'{out}/_{i}.exr')
            al = np.clip(p[..., 3:], 0, 1); c = np.sqrt(np.clip(p[..., :3] / np.maximum(al, .02), 0, 1.6) / 1.6); v = np.where(z[..., 3] > .1, z[..., 0] / np.maximum(z[..., 3], .1), 6.7); sl = np.s_[j * C:(j + 1) * C, n * C:(n + 1) * C]; A[sl] = (np.concatenate([c, al], 2) * 255 + .5).astype(np.uint8); Z[sl] = np.clip((v - 5.3) / 1.4 * 255, 0, 255).astype(np.uint8)
            if os.environ.get('ONE'): print(round(time.time() - t, 2)); A[sl].tofile(f'{out}/one.bin'); Z[sl].tofile(f'{out}/onez.bin'); sys.exit()
    A.tofile(f0 + '.t'); Z.tofile(f'{out}/toy{i}.z'); os.rename(f0 + '.t', f0); [sc.collection.objects.unlink(x) for x in obs]; print(i, round(time.time() - t), 'c', flush=True)
