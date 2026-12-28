"""GLB из vygruzka.js -> Blender Cycles в стиле «3Д реализм»: контур, наш свет, трассировка.
python stsena.py ГЛБ ВЫХОД.png ШИРИНА ВЫСОТА СЭМПЛЫ КАМЕРА"""
import json, math, os, sys, time
import bpy
from mathutils import Vector
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../tools/blender'))
import protyk
GLB, OUT, W, H, SPP, CAM = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), sys.argv[6]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc, D = bpy.context.scene, bpy.data
bpy.ops.import_scene.gltf(filepath=os.path.abspath(GLB))
def P(x, y, z): return Vector((x, -z, y))                    # оси three.js -> Blender
def inp(b, k, v): b.inputs[k].default_value = v

for M in D.materials:
    N, L = M.node_tree.nodes, M.node_tree.links
    out = next(n for n in N if n.type == 'OUTPUT_MATERIAL')
    if M.name.startswith('INK'):                              # контур: видна только изнанка и только камерой
        N.clear(); out = N.new('ShaderNodeOutputMaterial'); mx = N.new('ShaderNodeMixShader'); g = N.new('ShaderNodeNewGeometry')
        tr = N.new('ShaderNodeBsdfTransparent'); em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = (.0082, .004, .003, 1)
        L.new(g.outputs['Backfacing'], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs[0]); continue
    b = next((n for n in N if n.type == 'BSDF_PRINCIPLED'), None)
    if not b: continue
    rol, c = M.get('rol', ''), b.inputs['Base Color']
    kozha = M.get('vc') and abs(b.inputs['Roughness'].default_value - .42) < .01 and not b.inputs['Roughness'].is_linked
    if M.get('vc'):                                           # цвет вершин * цвет материала (* текстура)
        tex = next((n for n in N if n.type == 'TEX_IMAGE' and n.image and n.image.colorspace_settings.name == 'sRGB'), None)
        f = [v * k for v, k in zip(M['cv'], (1.20, 1.50, 1.75) if kozha else (1, 1, 1))]
        a = N.new('ShaderNodeVertexColor'); m = N.new('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = 'MULTIPLY'; m.clamp_result = False; m.inputs[0].default_value = 1; m.inputs[7].default_value = (*f, 1); L.new(a.outputs[0], m.inputs[6]); o_ = m.outputs[2]
        if tex: m2 = N.new('ShaderNodeMix'); m2.data_type = 'RGBA'; m2.blend_type = 'MULTIPLY'; m2.inputs[0].default_value = 1; L.new(o_, m2.inputs[6]); L.new(tex.outputs[0], m2.inputs[7]); o_ = m2.outputs[2]
        L.new(o_, c)
    if M.get('svet'): inp(b, 'Emission Strength', M['svet'])
    if kozha: inp(b, 'Subsurface Weight', .16); inp(b, 'Subsurface Scale', .03); b.inputs['Subsurface Radius'].default_value = (1, .35, .18)
    def bump(scale, k, dist, detail=5):
        t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = detail
        q = N.new('ShaderNodeTexCoord'); L.new(q.outputs['Object'], t.inputs[0]); u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = k; u.inputs['Distance'].default_value = dist
        if b.inputs['Normal'].is_linked: L.new(b.inputs['Normal'].links[0].from_socket, u.inputs['Normal'])
        L.new(t.outputs[0], u.inputs['Height']); L.new(u.outputs[0], b.inputs['Normal'])
    if rol == 'tulup': inp(b, 'Roughness', .34); inp(b, 'Coat Weight', .25); inp(b, 'Coat Roughness', .3); bump(14, .35, .02)
    if rol == 'shapka': inp(b, 'Sheen Weight', .5); bump(160, .5, .004, 2)
    if rol == 'pompon': inp(b, 'Sheen Weight', .8)
    if rol == 'sneg':
        c.default_value = (.80, .86, .95, 1); inp(b, 'Roughness', .55); inp(b, 'Subsurface Weight', .35); inp(b, 'Subsurface Scale', .05); b.inputs['Subsurface Radius'].default_value = (.4, .7, 1); bump(5, .5, .06); bump(120, .35, .006, 8)

for o in sc.objects:
    if o.name.startswith('INK'):
        for k in ('diffuse', 'glossy', 'transmission', 'volume_scatter', 'shadow'): setattr(o, 'visible_' + k, False)

def area(p, to, size, e, c, spread=180):
    l = D.lights.new('svet', 'AREA'); l.size = size; l.energy = e; l.color = c; l.spread = math.radians(spread); o = D.objects.new('svet', l); sc.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(to) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; return l
def point(p, e, c, r=.05): l = D.lights.new('t', 'POINT'); l.energy = e; l.color = c; l.shadow_soft_size = r; o = D.objects.new('t', l); sc.collection.objects.link(o); o.location = p
area(P(-1.7, 2.35, 2.3), P(0, 1.45, 0), .7, 120, (1, .78, .52)); area(P(2.3, 2.5, -.9), P(0, 1.5, 0), .7, 120, (.40, .60, 1)); area(P(1.6, 1.6, 3.6), P(0, 1.2, 0), 2.6, 60, (.70, .80, 1))
point(P(-1.55, 1.85, -.95), 42, (1, .55, .20), .07); area(P(1.02, 1.5, -1.5), P(1.0, .6, 1.2), 1.0, 45, (1, .56, .22)); area(P(-.03, 1.36, .47), P(0, 1.75, .1), .11, .55, (.75, .88, 1))
import random; random.seed(3)
fl = D.materials.new('hlop'); fl.use_nodes = True; fb = fl.node_tree.nodes['Principled BSDF']; inp(fb, 'Base Color', (.95, .97, 1, 1)); inp(fb, 'Emission Color', (.6, .75, 1, 1)); inp(fb, 'Emission Strength', .5)
bpy.ops.mesh.primitive_ico_sphere_add(radius=1, subdivisions=2); h0 = bpy.context.object; h0.data.materials.append(fl); h0.hide_render = True
for _ in range(420):
    x, y, z = random.uniform(-2.4, 2.6), random.uniform(0, 3.4), random.uniform(-1.3, 2.4)
    if math.hypot(x, z - .1) < .75: continue
    o = D.objects.new('hlop', h0.data); sc.collection.objects.link(o); o.location = P(x, y, z); r = random.uniform(.005, .013); o.scale = (r, r, r * random.uniform(.6, 1))
w = D.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.045, .085, .23, 1); bg.inputs[1].default_value = 1.0
cam = D.cameras.new('c'); co = D.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
CAMS = {'obsh': (P(-.55, 1.52, 3.35), P(.12, 1.46, 0), 38), 'ruka': (P(.72, 1.60, 1.50), P(-.02, 1.42, .40), 44), 'ekran': (P(-.52, 1.98, -.10), P(-.03, 1.34, .52), 40)}
loc, to, lens = CAMS[CAM]; co.location = loc; co.rotation_euler = (to - loc).to_track_quat('-Z', 'Y').to_euler(); cam.lens = lens; cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 36 * .9; cam.dof.use_dof = True; cam.dof.focus_distance = (P(0, 1.4, .3) - loc).length; cam.dof.aperture_fstop = 5.6

if os.environ.get('PROV', '1') == '1':
    t = time.time(); T = [o.name for o in sc.objects if o.type == 'MESH' and o.name.split('_')[0] in ('KistP', 'KistL', 'Telefon', 'RukavP', 'RukavL', 'Tulup', 'Golova')]
    r = protyk.prover(T, dopusk=.002); r['naskvoz'] = [q for q in r['naskvoz'] if q['a'].split('_')[0] != q['b'].split('_')[0]][:14]; print('ПРОВЕРКА', len(T), json.dumps(r, ensure_ascii=False), round(time.time() - t, 1), 'с')
sc.render.engine = 'CYCLES'; y = sc.cycles; y.device = 'CPU'; y.samples = SPP; y.use_adaptive_sampling = True; y.adaptive_threshold = .05; y.use_denoising = True
y.max_bounces = 5; y.transparent_max_bounces = 24; y.sample_clamp_indirect = 3; y.caustics_reflective = y.caustics_refractive = False
sc.render.resolution_x, sc.render.resolution_y = W, H; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'; sc.view_settings.exposure = .35; sc.render.filepath = os.path.abspath(OUT)
if os.environ.get('BLEND'): bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(os.environ['BLEND']))
t = time.time(); bpy.ops.render.render(write_still=True); print('рендер', round(time.time() - t, 1), 'с')
