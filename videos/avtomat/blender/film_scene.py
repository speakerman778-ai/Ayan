"""Сцена зала для ролика: python film_scene.py mall.blend film.blend — без зверей и клешни (они живые), с передней стороной зала, пиццерией и отверстием в крыше."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from mathutils import Vector, Matrix
import lib
from lib import *
bpy.ops.wm.open_mainfile(filepath=sys.argv[1]); D = bpy.data
import materials
for k in list(materials.R):                     # материалы уже есть в файле — берём их
    pass
_mk = materials.MAT
import m01_architecture as A1
YB, Y0, FH, DP, AX, SL = A1.YB, A1.Y0, A1.FH, A1.DP, A1.AX, A1.SL
rm = lambda o: D.objects.remove(o)
for o in list(D.objects):
    if o.users_collection and o.users_collection[0].name in ('Props_Hero', 'Props_Small') and o.name.startswith(('Toy_', 'Claw.', 'Machine_Prize_Door', 'Machine_Glass', 'A_Board')) or o.name == 'Claw': rm(o)

def islands(o, f):
    """удалить связные куски, для которых f(центр, размер, материал) верно (в мировых координатах)"""
    b = bmesh.new(); b.from_mesh(o.data); b.verts.ensure_lookup_table(); seen = set(); dead = []; n = 0
    for v in b.verts:
        if v.index in seen: continue
        st, L = [v], []; seen.add(v.index)
        while st:
            q = st.pop(); L.append(q)
            for e in q.link_edges:
                w = e.other_vert(q)
                if w.index not in seen: seen.add(w.index); st.append(w)
        P = [o.matrix_world @ q.co for q in L]; lo = Vector([min(p[i] for p in P) for i in range(3)]); hi = Vector([max(p[i] for p in P) for i in range(3)]); m = o.data.materials[L[0].link_faces[0].material_index].name if L[0].link_faces else ''
        if f((lo + hi) / 2, hi - lo, m): dead += L; n += 1
    bmesh.ops.delete(b, geom=dead, context='VERTS'); b.to_mesh(o.data); b.free(); print(o.name, 'убрано кусков', n)
TOP, FL, IX, YF, YBK = 3.25, 1.0, 1.42, -1.05, 1.35; cy = (YF + YBK) / 2
islands(D.objects['Claw_Gantry'], lambda c, s, m: not (s.x > 2))
islands(D.objects['Machine_Header'], lambda c, s, m: TOP + .035 < c.z < TOP + .36 and abs(c.x) < 1.36 and YF - .02 < c.y < YBK - .02)
iv = T(.55, YF - .32, .90, .20, 0, 0).inverted()
islands(D.objects['Machine_Control_Panel'], lambda c, s, m: (lambda q: q.z > .19 and abs(q.x + .47) < .12 and abs(q.y) < .2 or m == 'Button_Green' and abs(q.x) < .1 and abs(q.y + .02) < .06)(iv @ c))
# крыша с круглым отверстием под форточку
b = Builder('Machine_Roof'); cx, cyy, R = .55, .62, .362; W, L = IX * 2 + .16, YBK - YF + .16; x0, x1, y0, y1 = -W / 2, W / 2, cy - L / 2, cy + L / 2; n = 96; ring, out = [], []
for i in range(n):
    a = 2 * PI * i / n; d = (math.cos(a), math.sin(a)); ring.append((cx + d[0] * R, cyy + d[1] * R)); t = min([(x1 - cx) / d[0] if d[0] > 1e-6 else (x0 - cx) / d[0] if d[0] < -1e-6 else 9e9, (y1 - cyy) / d[1] if d[1] > 1e-6 else (y0 - cyy) / d[1] if d[1] < -1e-6 else 9e9]); out.append((cx + d[0] * t, cyy + d[1] * t))
V = [(*p, z) for z in (TOP + .045, TOP + .075) for p in ring + out]; F = []
for i in range(n): j = (i + 1) % n; F += [[i, n + i, n + j, j], [2 * n + i, 2 * n + j, 3 * n + j, 3 * n + i], [i, j, 2 * n + j, 2 * n + i]]
for c in ((x0, y0), (x1, y0), (x1, y1), (x0, y1)): k = min(range(n), key=lambda i: (out[i][0] - c[0]) ** 2 + (out[i][1] - c[1]) ** 2); V[n + k] = (*c, TOP + .045); V[3 * n + k] = (*c, TOP + .075)
b.raw(V, F, 'steel'); b.torus(R + .012, .010, (cx, cyy, TOP + .078), 'brass', seg=90, res=8)
for x in (-1.3, -1.01, -.72, -.43, -.14, 1.18): b.box((.04, L - .26, .04), (x, cy, TOP + .095), 'steel', .008)
for y in (-.75, -.35, .02): b.box((.9, .035, .035), (.52, y, TOP + .092), 'steel', .008)
b.make('Props_Hero')
# передняя сторона зала: те же лавки, галерея и колонны, повёрнутые вокруг середины
piv = lambda p: (-p[0], Y0 + YB - p[1], p[2])
def turn(o, dz=0): q = o.copy(); bpy.context.scene.collection.objects.link(q); p = o.location; q.location = (*piv(p)[:2], p.z + dz); q.rotation_euler.z += PI; return q
for o in list(D.objects):
    if o.name.startswith('Shop_Back_') or o.name.startswith('Corner_Pier_'): turn(o)
    elif o.name in ('Gallery_Edge_Back_2', 'Gallery_Edge_Back_3'): turn(o)
    elif o.name.startswith('Column') and o.location.y > YB - .1: turn(o)
    elif o.name.startswith('Ivy_Box') and abs(o.location.y - YB) < .1: turn(o)
turn(D.objects['Gallery_Edge_Back_2'], -FH); XB = AX + DP
for f in (1, 2, 3):
    b = Builder(f'Front_Slab_{f}'); y = Y0 - .3 - (DP + 2.1) / 2; b.box((2 * XB + 4.4, DP + 2.1, .34), (0, y, -.22), 'plaster', .01); b.box((2 * XB, DP - .3, .05), (0, Y0 - .3 - (DP - .3) / 2, -.025), 'stone', .006)
    for i in range(9):
        x, yy, w, d = -6.1 + i * 1.525, Y0 - 1.15, 1.25, 1.35
        for q in (-1, 1): b.box((w, .07, .05), (x, yy + q * d / 2, -.41), 'oak', .012); b.box((.07, d, .05), (x + q * w / 2, yy, -.41), 'oak', .012)
        b.torus(.085, .014, (x, yy, -.395), 'brass', seg=28, res=8); b.cyl(.07, .01, (x, yy, -.396), 'g_spot', seg=24)
    b.make('Architecture', (0, 0, f * FH))
b = Builder('Front_Cornice'); b.profile([(.3, -.05), (0, -.05), (-.05, 0), (-.05, .25), (-.12, .32), (-.12, .55), (-.05, .62), (-.05, .85), (.3, .85)], 2 * AX, 'plaster', (0, Y0, 3 * FH), (0, 0, PI)); b.box((2 * AX - .1, .02, .03), (0, Y0 + .115, 3 * FH + .58), 'g_strip', .006); b.make('Architecture')
# пол под передней галереей
fl = [o for o in D.objects if o.name == 'Floor_Tile'][0]; q = fl.copy(); q.location.y = Y0 + .5 - 3; q.modifiers['Array_1'].count = 3; coll('Architecture').objects.link(q)
b = Builder('Floor_Screed_Front'); b.box((17, 5, .06), (0, Y0 - 2.2, -.055), 'grout', .01); b.make('Architecture')
# пиццерия на третьем этаже: вывеска, прилавок с пиццей у перил
hid = coll('Lib_Hidden'); P = A1.products(); lamp = [o for o in D.objects if o.name.startswith('Shop_Pendant')][0]; c = A1.make_shop('jar', 'ПИЦЦА', 0, P, lamp); D.objects['Shop_Back_2_1'].instance_collection = c
b = Builder('Pizza_Counter'); z = 2 * FH; b.push(T(0, YB + .62, z)); b.box((2.1, .62, .98), (0, 0, .49), 'walnut', .02); [b.box((.62, .02, .74), (x, -.32, .50), 's0', .02) for x in (-.68, 0, .68)]; b.box((2.24, .74, .05), (0, 0, 1.005), 'stone', .015); b.push(T(0, -.02, 1.36, -.95 + PI / 2 - .25)); b.cyl(.70, .035, (0, 0, -.045), 'oak', seg=64); b.cyl(.60, .05, (0, 0, 0), 'card', seg=64, b=.02); b.torus(.575, .052, (0, 0, .03), 'p5', seg=72, res=12); b.cyl(.55, .02, (0, 0, .034), 'p1', seg=64)
import random; r = random.Random(4)
for i in range(12): a, q = i * 2.4, .10 + .38 * math.sqrt((i + .5) / 12); b.cyl(.082, .018, (q * math.cos(a), q * math.sin(a), .050), 'p0', seg=28); b.torus(.076, .009, (q * math.cos(a), q * math.sin(a), .056), 'red_dark', seg=28, res=6)
for i in range(16): a, q = i * 1.9 + .7, .08 + .42 * r.random(); b.ball(.035, (q * math.cos(a), q * math.sin(a), .052), 'p4', (1.5, .7, .25), 12, (0, 0, a))
for i in range(60): a, q = r.random() * 6.28, .5 * math.sqrt(r.random()); b.ball(.016 + .02 * r.random(), (q * math.cos(a), q * math.sin(a), .044), 'cream', (1.6, 1, .3), 8, (0, 0, a))
b.pop(); b.tube([(-.35, .18, 1.03), (-.35, .16, 1.55)], .015, 'brass', 4, 10); b.tube([(.35, .18, 1.03), (.35, .16, 1.55)], .015, 'brass', 4, 10); b.pop(); b.make('Props_Hero')
sp = D.lights.new('Pizza_Spot', 'SPOT'); sp.energy, sp.color, sp.spot_size, sp.shadow_soft_size = 260, (1, .80, .55), .9, .15; o = D.objects.new('Pizza_Spot', sp); o.location = (0, YB - 1.6, z + 3.6); o.rotation_euler = (Vector((0, YB + .6, z + 1.3)) - o.location).to_track_quat('-Z', 'Y').to_euler(); o.visible_glossy = False; coll('Lighting').objects.link(o)
bpy.context.view_layer.update(); hid_l = bpy.context.view_layer.layer_collection.children['Lib_Hidden']; hid_l.exclude = True; bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(sys.argv[2]), compress=False); print('объектов', len(D.objects))
