"""Комната бабушки: python home_scene.py mall.blend home.blend. Берём материалы и товары зала, остальное убираем. Полка с людьми на высоте .82"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from lib import *
bpy.ops.wm.open_mainfile(filepath=sys.argv[1]); D = bpy.data
import materials as MT, m01_architecture as A1, m03_props as P3
KEEP = {o.name for o in D.objects if o.type == 'CAMERA'}
for o in list(D.objects):
    if o.name not in KEEP: D.objects.remove(o)
for c in list(D.collections):
    if c.name not in ('Lib_Hidden', 'Cameras'): D.collections.remove(c)
def wallpaper():
    t = MT.NT('Wallpaper') if hasattr(MT, 'NT') else None; return t
def simple(name, fn, rough=.8):
    m = D.materials.new(name); m.use_nodes = True; n = m.node_tree; p = n.nodes['Principled BSDF']; p.inputs['Roughness'].default_value = rough; fn(n, p); return m
def paper(n, p):                                                      # полосы и букетики
    N, L = n.nodes.new, n.links.new; g = N('ShaderNodeNewGeometry'); s = N('ShaderNodeSeparateXYZ'); L(g.outputs['Position'], s.inputs[0]); a = N('ShaderNodeMath'); a.operation = 'ADD'; L(s.outputs[0], a.inputs[0]); L(s.outputs[1], a.inputs[1])
    def M(op, x, y=0.): q = N('ShaderNodeMath'); q.operation = op; [L(v, q.inputs[i]) if hasattr(v, 'links') else setattr(q.inputs[i], 'default_value', v) for i, v in enumerate((x, y))]; return q.outputs[0]
    u = M('MULTIPLY', a.outputs[0], 1 / .22); f = M('FRACT', u); st = M('GREATER_THAN', f, .5); row = M('FLOOR', u); v = M('FRACT', M('ADD', M('MULTIPLY', s.outputs[2], 1 / .26), M('MULTIPLY', row, .5))); du = M('MULTIPLY', M('SUBTRACT', f, .25), .22); dv = M('MULTIPLY', M('SUBTRACT', v, .5), .26); r = M('SQRT', M('ADD', M('MULTIPLY', du, du), M('MULTIPLY', dv, dv))); an = M('ARCTAN2', dv, du); pet = M('LESS_THAN', r, M('ADD', .020, M('MULTIPLY', M('SINE', M('MULTIPLY', an, 5.)), .006))); cen = M('LESS_THAN', r, .007)
    dl = M('SUBTRACT', M('ABSOLUTE', M('ADD', du, .018)), .0); lf = M('LESS_THAN', M('SQRT', M('ADD', M('MULTIPLY', M('SUBTRACT', M('ABSOLUTE', du), .020), M('SUBTRACT', M('ABSOLUTE', du), .020)), M('MULTIPLY', M('MULTIPLY', M('ADD', dv, .026), 1.8), M('MULTIPLY', M('ADD', dv, .026), 1.8)))), .013)
    def mix(k, A, B): q = N('ShaderNodeMix'); q.data_type = 'RGBA'; L(k, q.inputs[0]); [L(c, q.inputs[i]) if hasattr(c, 'links') else setattr(q.inputs[i], 'default_value', (*c, 1)) for i, c in ((6, A), (7, B))]; return q.outputs[2]
    c = mix(st, (.20, .36, .33), (.30, .46, .40)); c = mix(lf, c, (.10, .24, .10)); c = mix(pet, c, (.62, .20, .22)); c = mix(cen, c, (.85, .55, .16)); z = N('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 220; b = N('ShaderNodeBump'); b.inputs['Strength'].default_value = .12; L(z.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal']); L(c, p.inputs['Base Color'])
MT._M['wallp'] = simple('Wallpaper_Bouquets', paper, .82)
def china(name, col): MT._M[name] = simple('China_' + name, lambda n, p: (setattr(p.inputs['Base Color'], 'default_value', (*col, 1)), setattr(p.inputs['Coat Weight'], 'default_value', .7)), .18)
for k, c in (('chw', (.80, .74, .64)), ('chp', (.66, .24, .28)), ('chb', (.20, .34, .52)), ('gold', (.75, .42, .10)), ('lacew', (.82, .78, .70)), ('carp', (.30, .035, .035)), ('carb', (.62, .44, .24)), ('carn', (.05, .07, .16)), ('curt', (.42, .07, .09)), ('cream2', (.62, .50, .34))): china(k, c)
for k in ('lacew', 'carp', 'carb', 'carn', 'curt', 'cream2'): p = MT._M[k].node_tree.nodes['Principled BSDF']; p.inputs['Coat Weight'].default_value = 0; p.inputs['Roughness'].default_value = .9
MT._M['gold'].node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 1; MT._M['gold'].node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .25
C = 'Home'; coll(C); SH, YC, W, DP, H = .82, 1.13, 1.92, .82, 1.36
b = Builder('Room'); b.box((6.4, .1, 3.4), (0, 1.80, 1.7), 'wallp', 0); [b.box((.1, 7, 3.4), (s * 3.15, -1.7, 1.7), 'wallp', 0) for s in (-1, 1)]; b.box((6.4, .1, 3.4), (0, -5.2, 1.7), 'wallp', 0); b.box((6.6, 7.2, .1), (0, -1.7, 3.25), 'plaster', 0)
for i in range(44):
    for j in range(3): r = random.Random(i * 7 + j); b.box((.138, 2.32, .03), (-3.02 + i * .14, 1.0 - 2.34 * j - .5 * (i % 2) * 1.0, -.015), 'oak' if r.random() > .35 else 'walnut', .003)
b.box((6.6, 7.2, .04), (0, -1.7, -.05), 'walnut', 0)
for rz, L, x, y in ((0, 6.3, 0, 1.75), (PI / 2, 6.9, -3.10, -1.7), (-PI / 2, 6.9, 3.10, -1.7)):
    b.push(T(x, y, 0, 0, 0, rz)); b.box((L, .03, .14), (0, -.015, .07), 'walnut', .008); b.box((L, .045, .03), (0, -.022, .015), 'walnut', .008); b.profile([(0, 0), (-.02, 0), (-.05, .05), (-.10, .08), (-.10, .11), (0, .11)], L, 'plaster', (0, 0, 3.09)); b.pop()
b.make(C)
# ковёр: кайма, медальоны, бахрома
b = Builder('Carpet'); cx, cy = 0, -.95; b.box((3.7, 2.5, .016), (cx, cy, .008), 'carn', .006); b.box((3.5, 2.3, .018), (cx, cy, .009), 'carb', .004); b.box((3.38, 2.18, .020), (cx, cy, .010), 'carp', .004)
for i in range(30): [b.box((.055, .055, .0225), (cx - 1.62 + i * .1117, cy + s * 1.02, .0115), ('carb', 'carn')[i % 2], .002, (0, 0, PI / 4)) for s in (-1, 1)]
for i in range(18): [b.box((.055, .055, .0225), (cx + s * 1.62, cy - .95 + i * .1117, .0115), ('carb', 'carn')[i % 2], .002, (0, 0, PI / 4)) for s in (-1, 1)]
for q in (-1.05, 0, 1.05):
    for k, (r, m) in enumerate(((.52, 'carb'), (.47, 'carn'), (.36, 'carb'), (.31, 'carp'), (.18, 'carb'), (.13, 'carn'), (.06, 'carb'))): b.box((r, r, .022 + k * .0006), (cx + q, cy, .011), m, .002, (0, 0, PI / 4)); b.box((r * .92, r * .92, .0222 + k * .0006), (cx + q, cy, .011), m, .002)
for i in range(120): [b.tube([(cx + s * 1.85, cy - 1.22 + i * .0205, .008), (cx + s * 1.93, cy - 1.22 + i * .0205 + .006 * math.sin(i * 3), .003)], .0035, 'carb', 3, 5) for s in (-1, 1)]
b.make(C)
# сервант
b = Builder('Cabinet'); f = YC - DP / 2; b.box((W, DP, SH - .13), (0, YC, (SH - .13) / 2 + .08), 'walnut', .02); b.box((W + .10, DP + .08, .05), (0, YC, SH - .025), 'walnut', .018); b.box((W - .04, .03, H), (0, YC + DP / 2 - .02, SH + H / 2), 'oak', .004); b.box((W + .14, DP + .10, .10), (0, YC, SH + H + .05), 'walnut', .025); b.profile([(0, 0), (-.03, 0), (-.05, .04), (-.09, .06), (-.09, .09), (0, .09)], W + .22, 'walnut', (0, f - .02, SH + H + .09)); b.box((W + .30, DP + .20, .03), (0, YC, SH + H + .19), 'walnut', .012)
for i in range(12): b.box((.006, .012, H - .04), (-W / 2 + .12 + i * .152, YC + DP / 2 - .037, SH + H / 2), 'walnut', .002)
for s in (-1, 1):
    b.box((.07, DP, H), (s * (W / 2 - .035), YC, SH + H / 2), 'walnut', .012); b.lathe([(0, 0), (.03, 0), (.035, .03), (.02, .06), (.03, .3), (.022, .6), (.032, .9), (.022, 1.2), (.034, 1.3), (.034, 1.34), (0, 1.34)], 'walnut', (s * (W / 2 - .03), f - .015, SH + .01), seg=28)
    for q in (-1, 1): b.lathe([(0, 0), (.03, 0), (.045, .03), (.03, .06), (.045, .085), (0, .085)], 'walnut', (s * (W / 2 - .1), YC + q * .3, 0), seg=28)
    x = s * W / 4; b.box((W / 2 - .06, .03, SH - .24), (x, f - .01, SH / 2 + .02), 'walnut', .012); b.box((W / 2 - .20, .02, SH - .38), (x, f - .028, SH / 2 + .02), 'oak', .014); b.box((W / 2 - .30, .02, SH - .48), (x, f - .038, SH / 2 + .02), 'walnut', .016); b.ball(.024, (s * .07, f - .05, SH / 2 + .1), 'brass'); b.torus(.030, .005, (s * .07, f - .06, SH / 2 + .07), 'brass', (PI / 2, 0, 0), 28, 8)
    for q in range(5): a = q * 1.2566; b.ball(.022, (x + .035 * math.cos(a), f - .052, SH / 2 + .02 + .035 * math.sin(a)), 'oak', (1, .35, 1))
    b.ball(.014, (x, f - .056, SH / 2 + .02), 'brass')
b.box((W - .14, .20, .022), (0, YC + DP / 2 - .13, SH + H - .33), 'walnut', .006); b.box((W - .14, .008, .014), (0, YC + DP / 2 - .235, SH + H - .305), 'brass', .003); b.box((W - .16, .02, .012), (0, f + .06, SH + H - .012), 'g_strip', .003)
for s in (-1, 1):                                                       # створки распахнуты
    L = W / 2 - .02; b.push(T(s * W / 2, f, SH + H / 2, 0, 0, -s * 1.95 if 0 else s * 1.95))
    for a, c, x, z in ((L, .06, L / 2, H / 2 - .03), (L, .06, L / 2, -H / 2 + .03), (.06, H, .03, 0), (.06, H, L - .03, 0)): b.box((a, .03, c), (-s * x, 0, z), 'walnut', .008)
    b.box((.018, .02, H - .1), (-s * L / 2, 0, 0), 'walnut', .004); b.box((L - .1, .02, .018), (-s * L / 2, 0, .22), 'walnut', .004); b.plate(L - .1, H - .1, 'glass', (-s * L / 2, 0, 0)); b.ball(.018, (-s * (L - .03), -.03, 0), 'brass'); b.pop()
b.make(C)
# тарелки с каймой и цветком на верхней полке, графин, рюмки, слоники
b = Builder('China'); yb = YC + DP / 2 - .075
for i in range(6):
    m = ('chw', 'chp', 'chb')[i % 3]; b.push(T(-.75 + i * .30, yb, SH + H - .19, PI / 2 - .16, 0, 0)); b.lathe([(0, .012), (.055, .012), (.07, .016), (.112, .034), (.118, .032), (.075, .006), (.05, 0), (0, 0)], 'chw', seg=56); b.torus(.098, .009, (0, 0, .030), m, (0, 0, 0), 56, 8); b.torus(.115, .0032, (0, 0, .034), 'gold', (0, 0, 0), 56, 6); b.torus(.060, .002, (0, 0, .016), 'gold', (0, 0, 0), 48, 6)
    for q in range(5): a = q * 1.2566; b.ball(.013, (.018 * math.cos(a), .018 * math.sin(a), .014), 'chp' if m != 'chp' else 'chb', (1, 1, .25), 12)
    b.ball(.009, (0, 0, .017), 'gold', (1, 1, .5), 10); [b.ball(.012, (.036 * math.cos(a), .036 * math.sin(a), .013), 'p4', (1.5, .6, .2), 10, (0, 0, a)) for a in (3.6, 5.6)]; b.pop()
def cup(x, y, m, rz, z=SH):
    b.push(T(x, y, z, 0, 0, rz)); b.lathe([(0, .004), (.03, .004), (.085, .014), (.098, .024), (.100, .021), (.06, 0), (0, 0)], m, seg=48); b.torus(.098, .0026, (0, 0, .023), 'gold', (0, 0, 0), 48, 6); b.lathe([(0, .012), (.034, .012), (.036, .022), (.050, .04), (.068, .075), (.076, .135), (.072, .135), (.062, .075), (.045, .046), (0, .036)], m, seg=48); b.torus(.074, .003, (0, 0, .135), 'gold', (0, 0, 0), 48, 6); b.torus(.054, .002, (0, 0, .046), 'gold', (0, 0, 0), 40, 6); b.tube([(.066, 0, .115), (.100, 0, .120), (.108, 0, .088), (.090, 0, .058), (.056, 0, .056)], .0065, m, 24, 10)
    for q in range(3): a = q * 2.09 + .5; b.ball(.012, (.0715 * math.cos(a), .0715 * math.sin(a), .095), 'chp' if m != 'chp' else 'chw', (.35, 1, 1), 10, (0, 0, a))
    b.pop()
for x, y, m, r in ((-.09, YC - .10, 'chw', .5), (.03, YC - .24 - .02, 'chp', -.4), (-.02, YC + .12, 'chb', 2.2), (-.80, YC + .20, 'chp', 2.4), (.80, YC + .20, 'chb', .8), (.02, YC + .28, 'chw', 1.2)): cup(x, y, m, r)
b.push(T(-.26 + .52, YC + .27, SH)); b.lathe([(0, .0), (.055, 0), (.075, .03), (.085, .08), (.07, .13), (.045, .155), (.05, .165), (0, .17)], 'chw', seg=48); b.torus(.084, .003, (0, 0, .085), 'gold', (0, 0, 0), 48, 6); b.ball(.014, (0, 0, .185), 'gold'); b.tube([(.075, 0, .06), (.12, 0, .09), (.135, 0, .15)], .012, 'chw', 16, 12); b.tube([(-.07, 0, .125), (-.12, 0, .13), (-.125, 0, .07), (-.08, 0, .045)], .007, 'chw', 20, 10); b.pop()
b.make(C)
# кружевные салфетки
def lace(x, y, r=.40):
    b = Builder('Lace'); z = SH + .003
    for R, n, q in ((r, 24, .040), (r * .86, 26, .030), (r * .72, 22, .030), (r * .58, 18, .030), (r * .44, 14, .030), (r * .30, 10, .028), (r * .17, 7, .022)): [b.torus(q, .0055, (x + R * math.cos(a), y + R * math.sin(a), z), 'lacew', (0, 0, 0), 18, 5) for a in (2 * PI * i / n + R * 9 for i in range(n))]; b.torus(R - q * .1, .004, (x, y, z), 'lacew', (0, 0, 0), 72, 5)
    for i in range(30): a = 2 * PI * i / 30; b.tube([(x, y, z), (x + r * math.cos(a), y + r * math.sin(a), z)], .0028, 'lacew', 2, 5)
    b.cyl(.05, .005, (x, y, z), 'lacew', seg=24); b.make(C)
lace(-.42, YC - .03, .355); lace(.42, YC - .03, .355)
# окно с вечером, шторы, часы, картина, торшер, табурет, кресло, полка с книгами, цветы
b = Builder('Window'); b.push(T(3.10, -1.6, 1.75, 0, 0, -PI / 2)); [b.box((1.5, .08, .08), (0, -.02, z), 'cream', .012) for z in (-.8, .8)]; [b.box((.07, .08, 1.6), (x, -.02, 0), 'cream', .012) for x in (-.72, 0, .72)]; b.box((1.4, .06, .05), (0, -.02, .3), 'cream', .01); b.box((1.7, .24, .04), (0, -.12, -.85), 'cream', .012); b.plate(1.4, 1.6, 'glass', (0, .0, 0)); b.tube([(-1.1, -.12, 1.02), (1.1, -.12, 1.02)], .018, 'brass', 4, 12); [b.ball(.035, (s * 1.12, -.12, 1.02), 'brass') for s in (-1, 1)]
for s in (-1, 1):
    V, F = [], []; n = 60
    for i in range(n + 1):
        u = i / n
        for j in range(13): z = 1.0 - j * .215; w = .55 - .22 * math.exp(-((z + .35) / .35) ** 2); V.append((s * (1.05 - u * w), -.12 + .035 * math.sin(u * 44) * (1 - .3 * (j > 5)), z))
    for i in range(n):
        for j in range(12): k = i * 13 + j; F.append([k, k + 1, k + 14, k + 13])
    b.raw(V, F, 'curt'); b.raw(V, [q[::-1] for q in F], 'curt'); b.tube([(s * 1.06, -.09, -.33), (s * .9, -.18, -.36), (s * .72, -.10, -.33)], .018, 'gold', 16, 10)
b.pop(); b.make(C)
b = Builder('Wall_Things'); b.push(T(1.55, 1.735, 2.28)); b.cyl(.18, .05, (0, 0, 0), 'walnut', (PI / 2, 0, 0), seg=56, b=.012); b.cyl(.150, .056, (0, -.002, 0), 'cream', (PI / 2, 0, 0), seg=56); b.torus(.152, .008, (0, -.03, 0), 'brass', (PI / 2, 0, 0), 56, 8); [b.box((.010 if i % 3 else .016, .004, .026), (.125 * math.sin(i * PI / 6), -.032, .125 * math.cos(i * PI / 6)), 'plastic', .001, (0, i * PI / 6, 0)) for i in range(12)]; b.box((.010, .004, .10), (0, -.036, .045), 'plastic', .002); b.box((.012, .004, .07), (.030, -.036, .012), 'plastic', .002, (0, 1.2, 0)); b.ball(.010, (0, -.038, 0), 'brass'); b.box((.16, .06, .34), (0, .0, -.34), 'walnut', .012); b.cyl(.045, .01, (0, -.035, -.40), 'brass', (PI / 2, 0, 0), seg=32); b.tube([(0, -.032, -.2), (0, -.032, -.38)], .004, 'brass', 2, 6); b.pop()
for x, z, w, h, m in ((-1.62, 2.25, .46, .58, 's2'), (-2.25, 2.05, .40, .32, 's5'), (-2.25, 2.48, .34, .30, 's1'), (2.3, 2.2, .5, .4, 's4')):
    b.box((w, .03, h), (x, 1.735, z), 'walnut', .008); b.box((w - .05, .035, h - .05), (x, 1.733, z), 'brass', .006); b.box((w - .08, .04, h - .08), (x, 1.732, z), 'cream2', .003); b.box((w - .16, .044, h - .16), (x, 1.731, z), m, .003); b.ball(.05, (x + .03, 1.71, z + .04), 'c3', (1, .1, 1), 24); b.ball(.10, (x - .04, 1.712, z - .10), 'p4', (1.3, .05, .5), 24)
b.make(C)
b = Builder('Floor_Lamp'); b.push(T(-1.72, .95, 0)); b.lathe([(0, 0), (.15, 0), (.155, .02), (.06, .05), (.02, .09), (.016, .5), (.026, .52), (.016, .55), (.016, 1.40), (0, 1.40)], 'brass', seg=44); V, F = [], []; n = 72
for i in range(n): a = 2 * PI * i / n; k = 1 + .02 * math.cos(a * 24); V += [(.26 * k * math.cos(a), .26 * k * math.sin(a), 1.34), (.15 * k * math.cos(a), .15 * k * math.sin(a), 1.68)]
for i in range(n): j = (i + 1) % n; F.append([2 * i, 2 * j, 2 * j + 1, 2 * i + 1])
b.raw(V, F, 'g_globe'); b.torus(.262, .008, (0, 0, 1.34), 'gold', (0, 0, 0), 60, 8); b.torus(.152, .007, (0, 0, 1.68), 'gold', (0, 0, 0), 60, 8); [b.tube([(.262 * math.cos(a), .262 * math.sin(a), 1.335), (.262 * math.cos(a), .262 * math.sin(a), 1.285)], .004, 'gold', 2, 5) for a in (2 * PI * i / 40 for i in range(40))]; b.pop(); b.make(C)
b = Builder('Stool'); b.push(T(.22, -.55, 0)); b.cyl(.24, .05, (0, 0, .295), 'oak', seg=56, b=.014); b.torus(.20, .006, (0, 0, .318), 'walnut', (0, 0, 0), 56, 6); [b.tube([(.15 * math.cos(a), .15 * math.sin(a), .28), (.19 * math.cos(a), .19 * math.sin(a), 0)], .022, 'walnut', 6, 14) for a in (.8, .8 + PI / 2, .8 + PI, .8 + 1.5 * PI)]; b.torus(.165, .010, (0, 0, .12), 'walnut', (0, 0, 0), 44, 8); b.pop(); b.make(C)
b = Builder('Armchair'); b.push(T(-2.3, -.75, 0, 0, 0, 1.0)); b.box((.86, .80, .22), (0, 0, .28), 'c4', .06, seg=4); b.box((.66, .66, .16), (0, -.04, .44), 'c4', .07, seg=4); b.box((.86, .20, .80), (0, .34, .66), 'c4', .09, (-.12, 0, 0), 4); [b.box((.18, .78, .50), (s * .40, 0, .42), 'c4', .08, seg=4) for s in (-1, 1)]; [b.lathe([(0, 0), (.02, 0), (.035, .14), (0, .14)], 'walnut', (sx * .34, sy * .3, .03), seg=20) for sx in (-1, 1) for sy in (-1, 1)]; [b.ball(.018, (x, .225, .72 + .16 * q), 'gold', (1, .5, 1), 12) for x in (-.2, 0, .2) for q in (0, 1)]; b.box((.42, .14, .40), (0, .14, .70), 'c0', .06, (-.35, 0, .2), 4); b.pop(); b.make(C)
pr = A1.products(); rnd = random.Random(3); b = Builder('Book_Shelf'); b.push(T(2.45, 1.52, 0)); [b.box((1.1, .34, .03), (0, 0, z), 'walnut', .008) for z in (.08, .50, .92, 1.34, 1.72)]; [b.box((.035, .34, 1.72), (s * .55, 0, .86), 'walnut', .008) for s in (-1, 1)]; b.box((1.1, .015, 1.7), (0, .165, .86), 'oak', .002); b.pop(); b.make(C)
for z, k in ((.095, 'book'), (.515, 'book'), (.935, 'jar'), (1.355, 'book'), (1.735, 'vase')):
    x = 1.94; K = pr.get(k) or pr['book']
    while x < 2.9:
        o = rnd.choice(K); w = o.dimensions.x
        if x + w > 2.96: break
        dup(o, (x + w / 2, 1.50, z), (0, 0, 0 if k == 'book' else rnd.uniform(-.4, .4)), 1, C); x += w + (.004 if k == 'book' else .05)
try: P3.ficus('Home_Ficus', 5, 1.35, 20); q = D.objects['Home_Ficus']; q.location = (1.62, .55 + .5, 0)
except Exception as e: print('фикус', e)
def light(n, k, p, t, e, c, s): l = D.lights.new(n, k); l.energy, l.color = e, c; (setattr(l, 'shape', 'DISK'), setattr(l, 'size', s)) if k == 'AREA' else setattr(l, 'shadow_soft_size', s); o = D.objects.new(n, l); o.location = p; o.visible_glossy = False; o.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); coll('Lighting').objects.link(o)
light('Key', 'AREA', (-1.9, -3.6, 2.9), (0, .6, .9), 95, (1, .80, .56), 1.1); light('Fill', 'AREA', (2.4, -3.9, 2.2), (0, .6, 1.), 26, (.62, .74, 1), 2.); light('Window', 'AREA', (2.9, -1.6, 1.8), (-1, -.2, .6), 45, (1, .50, .26), 1.3); light('Lamp', 'POINT', (-1.72, .95, 1.50), (0, 0, 0), 26, (1, .66, .32), .10); light('Cabinet', 'AREA', (0, f + .12, SH + H - .04), (0, YC + .1, SH), 9, (1, .80, .52), .5); light('Shelf', 'AREA', (0, f - .35, 2.9), (0, YC, SH), 22, (1, .84, .62), .7)
bpy.context.view_layer.update()
lc = bpy.context.view_layer.layer_collection.children.get('Lib_Hidden')
if lc: lc.exclude = True
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(sys.argv[2]), compress=False); print('объектов', len(D.objects))
