"""04 — вечерний свет, камера и рендер."""
import bpy, math
from mathutils import Vector
from lib import coll


def light(name, kind, loc, target, power, color, size=1., **k):
    d = bpy.data.lights.new(name, kind); d.energy, d.color = power, color
    if kind == 'AREA': d.shape = 'DISK'; d.size = size
    elif kind in ('SPOT', 'POINT'): d.shadow_soft_size = size
    for a, v in k.items(): setattr(d, a, v)
    o = bpy.data.objects.new(name, d); o.location = loc; o.visible_glossy = False; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); coll('Lighting').objects.link(o); return o


def build(w=1080, h=1920, spp=160, scale=100):
    sc = bpy.context.scene; W = bpy.data.worlds.new('Dusk_Sky'); sc.world = W; W.use_nodes = True; t = W.node_tree; bg = t.nodes['Background']
    c = t.nodes.new('ShaderNodeTexCoord'); s = t.nodes.new('ShaderNodeSeparateXYZ'); r = t.nodes.new('ShaderNodeValToRGB'); n = t.nodes.new('ShaderNodeTexNoise'); mx = t.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; m = t.nodes.new('ShaderNodeMapping'); m.inputs['Scale'].default_value = (1.2, 1.2, 4)
    e = r.color_ramp; e.elements[0].position, e.elements[0].color = .0, (.95, .36, .14, 1); e.elements[1].position, e.elements[1].color = 1., (.018, .045, .16, 1); q = e.elements.new(.28); q.color = (.42, .22, .34, 1); q = e.elements.new(.6); q.color = (.06, .11, .30, 1)
    t.links.new(c.outputs['Generated'], s.inputs[0]); t.links.new(s.outputs[2], r.inputs[0]); t.links.new(c.outputs['Generated'], m.inputs[0]); t.links.new(m.outputs[0], n.inputs['Vector']); n.inputs['Scale'].default_value = 3.; k = t.nodes.new('ShaderNodeValToRGB'); k.color_ramp.elements[0].position, k.color_ramp.elements[1].position = .52, .78; k.color_ramp.elements[1].color = (.6, .6, .6, 1); t.links.new(n.outputs[0], k.inputs[0]); t.links.new(k.outputs[0], mx.inputs[0]); t.links.new(r.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (.55, .28, .30, 1); t.links.new(mx.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = 1.0
    # ключ — тёплый сверху-слева, заполнение — прохладное небо, контровой — сзади справа, свет внутри автомата
    light('Key_Warm', 'AREA', (-4.2, -5.5, 6.6), (.1, 0, 1.6), 420, (1, .74, .48), 2.0); light('Fill_Dusk', 'AREA', (4.6, -7.5, 4.8), (0, 1, 1.5), 120, (.50, .64, 1.), 3.5); light('Rim_Back', 'AREA', (3.2, 5.2, 7.4), (0, .2, 2.6), 380, (1, .62, .34), 1.3); light('Sky_Fill', 'AREA', (0, 1.5, 13.2), (0, 1.6, 0), 520, (.42, .56, 1.), 8.)
    light('Machine_Inside', 'AREA', (0, -.25, 3.16), (0, .1, 1), 75, (1, .86, .70), 1.6); light('Machine_Floor_Glow', 'AREA', (0, -1.75, .85), (0, -2.8, 0), 9, (1, .40, .30), .9); light('Claw_Spot', 'SPOT', (.30, -.85, 3.12), (.30, -.22, 2.0), 45, (1, .90, .78), .05, spot_size=1.1, spot_blend=.6)
    cam = bpy.data.cameras.new('Camera_Main'); o = bpy.data.objects.new('Camera_Main', cam); o.location = (-1.35, -8.95, 1.45); o.rotation_euler = (Vector((.12, 0, 2.72)) - o.location).to_track_quat('-Z', 'Y').to_euler(); cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 36; cam.lens = 26.5; cam.dof.use_dof = True; cam.dof.focus_distance = 7.9; cam.dof.aperture_fstop = 1.6; cam.dof.aperture_blades = 7; coll('Cameras').objects.link(o); sc.camera = o
    sc.render.engine = 'CYCLES'; y = sc.cycles; y.device = 'CPU'; y.samples = spp; y.use_adaptive_sampling = True; y.adaptive_threshold = .02; y.use_denoising = True; y.denoiser = 'OPENIMAGEDENOISE'; y.max_bounces, y.diffuse_bounces, y.glossy_bounces, y.transparent_max_bounces, y.transmission_bounces = 8, 3, 4, 14, 4; y.sample_clamp_indirect = 4; y.caustics_reflective = y.caustics_refractive = False; y.blur_glossy = .6; y.use_light_tree = True
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, scale; v = sc.view_settings; v.view_transform = 'AgX'
    for look in ('AgX - Medium High Contrast', 'Medium High Contrast'):
        try: v.look = look; break
        except TypeError: pass
    v.exposure = .4; sc.render.image_settings.file_format = 'PNG'
