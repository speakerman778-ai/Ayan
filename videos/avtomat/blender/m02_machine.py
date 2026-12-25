"""02 — герой кадра: автомат «ХВАТАЙКА» с клешнёй и плюшевыми зверями (настоящий ворс кривыми)."""
import bpy, math, random
import numpy as np
from mathutils import Vector, Matrix
from lib import *

FL, IX, YF, YBK, TOP = 1.0, 1.42, -1.05, 1.35, 3.25      # пол внутри, полширины, перед, зад, потолок камеры
HX, HY, HW = -.92, -.62, .40                             # лоток


def toy(kind, tone, lite, seed, fibers=26000):
    """туловище — сплавленные эллипсоиды, сверху ворс; глаза, нос, бант, строчка"""
    E = {'bear': [((0, 0, 0), (.25, .21, .28), 0), ((0, -.02, .36), (.235, .205, .21), 0), ((-.19, 0, .53), (.085, .05, .085), 0), ((.19, 0, .53), (.085, .05, .085), 0), ((-.27, -.08, .05), (.085, .085, .19), .7), ((.27, -.08, .05), (.085, .085, .19), -.7), ((-.17, -.21, -.22), (.105, .20, .10), 0), ((.17, -.21, -.22), (.105, .20, .10), 0)],
         'hare': [((0, 0, 0), (.22, .19, .27), 0), ((0, -.02, .34), (.205, .19, .20), 0), ((-.10, .01, .68), (.062, .04, .22), -.12), ((.10, .01, .68), (.062, .04, .22), .12), ((-.225, -.09, .05), (.07, .07, .17), .6), ((.225, -.09, .05), (.07, .07, .17), -.6), ((-.14, -.21, -.215), (.085, .22, .08), 0), ((.14, -.21, -.215), (.085, .22, .08), 0)]}[kind]
    Q = {'bear': [((0, -.19, .31), (.105, .075, .08)), ((0, -.145, -.01), (.155, .085, .18)), ((-.19, -.04, .53), (.05, .03, .05)), ((.19, -.04, .53), (.05, .03, .05)), ((-.17, -.40, -.22), (.07, .03, .07)), ((.17, -.40, -.22), (.07, .03, .07))],
         'hare': [((-.055, -.175, .295), (.065, .05, .055)), ((.055, -.175, .295), (.065, .05, .055)), ((0, -.125, -.02), (.14, .08, .18)), ((-.12, -.03, .68), (.036, .025, .17)), ((.12, -.03, .68), (.036, .025, .17))]}[kind]
    b = Builder(f'tmp')
    for p, r, a in E: b.ball(1, p, 'felt', r, 32, (0, a, 0))
    for p, r in Q: b.ball(1, p, 'felt', r, 24)
    o = b.make('Lib_Hidden'); m = o.modifiers.new('Remesh', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .014; m = o.modifiers.new('Smooth', 'SMOOTH'); m.iterations = 6; m.factor = .5
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); me.materials.clear(); me.calc_loop_triangles()
    V = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3); Tn = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', Tn); Tn = Tn.reshape(-1, 3)
    A, B, C = V[Tn[:, 0]], V[Tn[:, 1]], V[Tn[:, 2]]; N = np.cross(B - A, C - A); ar = np.linalg.norm(N, axis=1); rng = np.random.default_rng(seed); t = rng.choice(len(Tn), fibers, p=ar / ar.sum()); u, v = rng.random((2, fibers)); f = u + v > 1; u[f], v[f] = 1 - u[f], 1 - v[f]
    P = A[t] + (B[t] - A[t]) * u[:, None] + (C[t] - A[t]) * v[:, None]; n = N[t] / ar[t][:, None]; ctr = np.array([0, 0, .1]);
    if (n * (P - ctr)).sum() < 0: n = -n
    dm = np.min([np.linalg.norm((P - np.array(p)) / np.array(r), axis=1) for p, r, _ in E], 0); dl = np.min([np.linalg.norm((P - np.array(p)) / np.array(r), axis=1) for p, r in Q], 0); L = (dl < np.maximum(dm * .99, .98)) & (P[:, 1] < .02)
    ln = .024 * (.7 + .6 * rng.random(fibers)) * np.where(L, .62, 1); comb = np.array([0, -.15, -.55]); d1 = n + .35 * comb + .55 * (rng.random((fibers, 3)) - .5); d2 = n * .6 + comb + .9 * (rng.random((fibers, 3)) - .5); pts = np.stack([P - n * .002, P + d1 * ln[:, None] * .5, P + d1 * ln[:, None] * .5 + d2 * ln[:, None] * .5], 1)
    cu = bpy.data.hair_curves.new(f'Fur_{kind}_{seed}'); cu.add_curves([3] * fibers); cu.attributes['position'].data.foreach_set('vector', pts.astype(np.float32).ravel())
    ra = cu.attributes.get('radius') or cu.attributes.new('radius', 'FLOAT', 'POINT'); ra.data.foreach_set('value', np.tile(np.array([.0011, .0010, .0003], np.float32), fibers)); from materials import MAT, hx
    base = np.where(L[:, None], np.array(hx(lite)), np.array(hx(tone))) * (.72 + .5 * rng.random((fibers, 1))); ca = cu.attributes.new('tone', 'FLOAT_COLOR', 'CURVE'); ca.data.foreach_set('color', np.concatenate([base, np.ones((fibers, 1))], 1).astype(np.float32).ravel()); cu.materials.append(MAT('fur')); fo = bpy.data.objects.new(f'Toy_{kind}_{seed}_Fur', cu); coll('Lib_Hidden').objects.link(fo)
    # подложка под ворсом того же тона
    k = f'plush_{seed}'; import materials as mt; mt.R[k] = lambda: mt.pbr(f'Plush_Base_{seed}', tone, tone, 9, (.85, 1.), .8, 180, dirt=.6, dist=.05, Sheen_Weight=.6)
    me.materials.append(MAT(k)); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); bo = bpy.data.objects.new(f'Toy_{kind}_{seed}_Body', me); coll('Lib_Hidden').objects.link(bo)
    h = .40 if kind == 'bear' else .385; x = .085; zf = -.222 if kind == 'bear' else -.205; d = Builder(f'Toy_{kind}_{seed}_Details'); bow = f'c{(seed * 3 + 1) % 8}'
    for s in (-1, 1): d.ball(.031, (s * x, zf + .012, h), 'eye', (1, .7, 1.12), 20); d.torus(.032, .004, (s * x, zf + .018, h), 'felt', (PI / 2, 0, 0), 24, 8)
    ny = -.275 if kind == 'bear' else -.238; d.ball(.034, (0, ny, .345), 'felt', (1.1, .6, .75), 18); d.tube([(0, ny - .004, .33), (0, ny - .002, .298)], .0035, 'felt', 4, 6); d.tube([(-.05, ny + .02, .288), (-.025, ny + .002, .276), (0, ny - .002, .298), (.025, ny + .002, .276), (.05, ny + .02, .288)], .0035, 'felt', 20, 6)
    d.torus(.178, .016, (0, -.01, .185), bow, (.1, 0, 0), 48, 8)
    for s in (-1, 1): d.tube([(0, -.19, .17), (s * .06, -.215, .215), (s * .125, -.205, .19), (s * .115, -.205, .145), (0, -.195, .165)], .013, bow, 26, 8); d.tube([(0, -.19, .165), (s * .035, -.215, .11), (s * .055, -.205, .06)], .011, bow, 12, 8)
    d.ball(.022, (0, -.20, .168), bow, seg=14); d.box((.05, .002, .075), (.245, .03, -.13), 'cream', .001, (0, .1, .5)); do = d.make('Lib_Hidden')
    return [bo, fo, do]


def pack(n, r, seed=3):
    """игрушки как мягкие шары: падают и расталкиваются, пока не улягутся"""
    g = np.random.default_rng(seed); P = np.stack([g.uniform(-IX + r, IX - r, n), g.uniform(YF + r, YBK - r, n), FL + r + g.random(n) * 1.9], 1); R = r * g.uniform(.92, 1.06, n)
    for it in range(1400):
        P[:, 2] -= .006
        D = P[:, None] - P[None]; L = np.linalg.norm(D, axis=2) + np.eye(n) * 9; o = np.clip((R[:, None] + R[None]) * .90 - L, 0, None); P += (D / L[..., None] * o[..., None] * .32).sum(1)
        for a, lo, hi in ((0, -IX, IX), (1, YF, YBK)): P[:, a] = np.clip(P[:, a], lo + R, hi - R)
        q = (P[:, 0] < HX + HW + R * .9) & (P[:, 1] < HY + HW + R * .9); dx, dy = HX + HW + R * .9 - P[:, 0], HY + HW + R * .9 - P[:, 1]; P[:, 0] += np.where(q & (dx < dy), dx * .5, 0); P[:, 1] += np.where(q & (dx >= dy), dy * .5, 0); P[:, 2] = np.maximum(P[:, 2], FL + R * .86)
    return P


def build():
    C = 'Props_Hero'; rnd = random.Random(11); W, D, cy = IX * 2 + .16, YBK - YF + .16, (YBK + YF) / 2; zf = YF - .08
    # --- тумба: цоколь, ножки, панели с филёнками, болты
    b = Builder('Machine_Base'); hx0, hx1, y0, y1 = HX - HW, HX + HW, .16, .82
    def bx(x0, x1, z0, z1, ya, yb, m='red', bv=.018): b.box((x1 - x0, yb - ya, z1 - z0), ((x0 + x1) / 2, (ya + yb) / 2, (z0 + z1) / 2), m, bv)
    bx(-W / 2, hx0, .07, FL - .02, zf, YBK + .08); bx(hx1, W / 2, .07, FL - .02, zf, YBK + .08); bx(hx0 - .01, hx1 + .01, .07, y0, zf, YBK + .08); bx(hx0 - .01, hx1 + .01, y1, FL - .02, zf, HY - .36); bx(hx0 - .01, hx1 + .01, y0, FL - .02, HY + .42, YBK + .08, 'plastic')
    for s in (-1, 1): bx(HX + s * HW - .012, HX + s * HW + .012, y0, y1, zf + .02, HY + .42, 'plastic', .003)
    b.box((W - .10, D - .08, .06), (0, cy, .05), 'iron', .008)
    for x in (-1.3, 1.3):
        for y in (YF + .08, YBK - .08): b.cyl(.06, .03, (x, y, .022), 'rubber'); b.cyl(.022, .05, (x, y, .05), 'steel', seg=16)
    b.profile([(0, 0), (-.035, 0), (-.045, .015), (-.045, .06), (-.02, .085), (0, .085)], W + .04, 'chrome', (0, zf, .07)); [b.profile([(0, 0), (-.035, 0), (-.045, .015), (-.045, .06), (-.02, .085), (0, .085)], D + .04, 'chrome', (s * W / 2, cy, .07), (0, 0, s * PI / 2)) for s in (-1, 1)]
    for s in (-1, 1):                                                                              # боковые филёнки
        for i in range(2): b.box((.02, .98, .62), (s * (W / 2 + .004), cy - .6 + i * 1.2, .54), 'red_dark', .02); b.box((.03, .90, .54), (s * (W / 2 + .006), cy - .6 + i * 1.2, .54), 'red', .03)
        for i in range(3):
            for z in (.24, .86): b.bolt((s * (W / 2 + .002), cy - 1.14 + i * 1.14, z), (0, s * PI / 2, 0), .013)
    for i in range(6): b.box((.30, .012, .010), (1.18, zf - .002, .22 + i * .018), 'iron', .002)
    # лоток: хромовая рамка, полочка, шарниры, мягкий козырёк внутри
    for z in (y0 - .03, y1 + .03): b.box((HW * 2 + .16, .07, .075), (HX, zf - .02, z), 'chrome', .02)
    for s in (-1, 1): b.box((.08, .07, y1 - y0 + .06), (HX + s * (HW + .04), zf - .02, (y0 + y1) / 2), 'chrome', .02); [b.bolt((HX + s * (HW + .04), zf - .056, z), (PI / 2, 0, 0), .011) for z in (y0 + .05, (y0 + y1) / 2, y1 - .05)]
    b.box((HW * 2 + .10, .20, .035), (HX, zf - .10, y0 - .03), 'chrome', .014); b.box((HW * 2 + .02, .13, .008), (HX, zf - .11, y0 - .010), 'rubber', .003); [b.box((HW * 2 - .04, .008, .006), (HX, zf - .06 - i * .022, y0 - .004), 'rubber', .002) for i in range(6)]
    b.box((HW * 2 - .02, .9, .03), (HX, HY - .02, y0 + .012), 'carpet', .01); b.make(C)
    d = Builder('Machine_Prize_Door'); d.push(T(HX, zf - .012, y1, .10, 0, 0)); d.box((HW * 2 - .03, .012, y1 - y0 - .05), (0, 0, -(y1 - y0) / 2), 'amber', .004); d.cyl(.014, HW * 2 - .02, (0, 0, .0), 'chrome', (0, PI / 2, 0), seg=16); d.box((.30, .02, .035), (0, -.012, -.60), 'chrome', .008); d.text('ПРИЗ', .20, .012, 'g_sign', (0, -.012, -.31), width=.56, bev=.002); d.pop(); d.make(C)
    # --- пол камеры, борт лотка, задник
    b = Builder('Machine_Deck'); 
    for x0, x1, a, c in ((-IX - .04, HX - .36, YF - .04, YBK), (HX + .36, IX + .04, YF - .04, YBK), (HX - .36, HX + .36, HY + .34, YBK), (HX - .36, HX + .36, YF - .04, HY - .34)): b.box((x1 - x0, c - a, .03), ((x0 + x1) / 2, (a + c) / 2, FL - .015), 'carpet', .004)
    for a in ((.80, .045, 0, .36), (.80, .045, 0, -.36), (.045, .76, .38, 0), (.045, .76, -.38, 0)): b.box((a[0], a[1], .07), (HX + a[2], HY + a[3], FL + .025), 'chrome', .014)
    for w, x, y, r in ((.76, HX, HY + .37, 0), (.72, HX + .385, HY, PI / 2)): b.box((w, .010, .40), (x, y, FL + .25), 'amber', .003, (0, 0, r)); b.box((w + .03, .028, .028), (x, y, FL + .46), 'chrome', .008, (0, 0, r))
    b.box((.04, .04, .46), (HX + .385, HY + .37, FL + .24), 'chrome', .01); b.plate(W - .06, TOP - FL, 'backdrop', (0, YBK - .01, (TOP + FL) / 2)); b.box((W, .07, TOP - FL), (0, YBK + .045, (TOP + FL) / 2), 'red_dark', .015)
    for i in range(4):                                                                             # объёмные звёзды на заднике
        x, z, r = [(-1.05, 2.86, .13), (.98, 2.93, .15), (-.42, 3.0, .08), (1.2, 2.45, .09)][i]; V = [(math.cos(PI / 2 + k * PI / 5) * r * (1 if k % 2 == 0 else .46), 0, math.sin(PI / 2 + k * PI / 5) * r * (1 if k % 2 == 0 else .46)) for k in range(10)]; V2 = [(v[0], -.02, v[2]) for v in V] + [(0, -.05, 0)]; b.raw(V + V2, [[k, (k + 1) % 10, 10 + (k + 1) % 10, 10 + k] for k in range(10)] + [[10 + k, 10 + (k + 1) % 10, 20] for k in range(10)], 'brass', T(x, YBK - .012, z))
    b.make(C)
    # --- стойки, пояса, стёкла
    b = Builder('Machine_Posts'); hh = TOP - FL
    for x in (-IX - .06, IX + .06):
        for y in (YF - .06, YBK + .03):
            b.lathe([(.05, FL), (.052, FL + .02), (.052, TOP - .02), (.05, TOP)], 'chrome', (x, y, 0), seg=28)
            for z in (FL + .05, (FL + TOP) / 2, TOP - .05): b.lathe([(.052, -.05), (.070, -.045), (.078, -.02), (.070, 0), (.078, .02), (.070, .045), (.052, .05)], 'brass', (x, y, z), seg=32)
    for z in (FL, TOP - .01): b.box((W + .08, .11, .085), (0, YF - .06, z), 'brass', .022); [b.box((.11, D, .085), (s * (IX + .07), cy, z), 'brass', .022) for s in (-1, 1)]; [b.bolt((-1.3 + i * .325, YF - .117, z), (PI / 2, 0, 0), .010, 'steel', 'steel') for i in range(9)]
    b.make(C); b = Builder('Machine_Glass'); b.box((IX * 2 + .04, .008, hh - .06), (0, YF - .02, (TOP + FL) / 2), 'glass_m', .002); [b.box((.008, D - .14, hh - .06), (s * (IX + .045), cy, (TOP + FL) / 2), 'glass_m', .002) for s in (-1, 1)]; b.make(C)
    # --- шапка с вывеской, лампочки в патронах, крыша
    b = Builder('Machine_Header'); hy = YF - .14; h = .60
    b.box((W + .20, .12, h), (0, hy, TOP + .03 + h / 2), 'red', .04); b.box((W + .20, .12, h), (0, YBK + .10, TOP + .03 + h / 2), 'red', .04); [b.box((.12, D + .14, h), (s * (IX + .12), cy, TOP + .03 + h / 2), 'red', .04) for s in (-1, 1)]; b.box((2.62, .05, .46), (0, hy - .06, TOP + .03 + h / 2), 'red_dark', .03); b.box((2.52, .04, .37), (0, hy - .078, TOP + .03 + h / 2), 'g_yellow', .025)
    b.text('ХВАТАЙКА', .34, .05, 'red_dark', (0, hy - .115, TOP + .03 + h / 2), width=2.16, bev=.022); b.text('ХВАТАЙКА', .34, .03, 'g_sign', (0, hy - .145, TOP + .03 + h / 2), width=2.09, bev=.002)
    b.profile([(0, 0), (-.05, 0), (-.08, .03), (-.05, .06), (-.09, .10), (0, .10)], W + .26, 'brass', (0, hy - .03, TOP + h)); [b.profile([(0, 0), (-.05, 0), (-.08, .03), (-.05, .06), (-.09, .10), (0, .10)], D + .30, 'brass', (s * (IX + .16), cy, TOP + h), (0, 0, s * PI / 2)) for s in (-1, 1)]
    b.box((W, D, .03), (0, cy, TOP + .06), 'steel', .006); [b.box((.04, D - .1, .04), (-1.3 + i * .29, cy, TOP + .09), 'steel', .008) for i in range(10)]; b.box((.7, .5, .22), (.7, .5, TOP + .20), 'plastic', .03); [b.box((.5, .012, .012), (.7, .245, TOP + .14 + i * .03), 'iron', .003) for i in range(5)]
    n = 24; bulbs = [(-(W + .02) / 2 + (W + .02) * i / (n - 1), hy - .062, TOP + z) for i in range(n) for z in (.075, h - .015)]
    for x, y, z in bulbs: b.lathe([(.024, 0), (.026, .008), (.022, .018), (.015, .02), (0, .02)], 'brass', (x, y, z), (PI / 2, 0, 0), 16); b.ball(.019, (x, y - .028, z), 'g_bulb', (1, 1.15, 1), 14)
    for s in (-1, 1):
        for i in range(12): x, y, z = s * (IX + .06), YF - .115, FL + .14 + i * .178; b.lathe([(.022, 0), (.024, .008), (.014, .018), (0, .018)], 'brass', (x, y, z), (PI / 2, 0, 0), 14); b.ball(.016, (x, y - .026, z), 'g_bulb', seg=12)
    b.box((IX * 2 - .1, .05, .03), (0, YF + .06, TOP - .045), 'steel', .008); b.box((IX * 2 - .16, .03, .012), (0, YF + .06, TOP - .064), 'g_cool', .004); [b.box((.05, D - .5, .03), (s * (IX - .05), cy, TOP - .045), 'steel', .008) for s in (-1, 1)]; [b.box((.03, D - .56, .012), (s * (IX - .05), cy, TOP - .064), 'g_cool', .004) for s in (-1, 1)]; b.make(C)
    # --- пульт
    b = Builder('Machine_Control_Panel'); b.push(T(.55, YF - .32, .90, .20, 0, 0)); b.box((1.64, .54, .14), (0, 0, 0), 'red_dark', .04); b.box((1.50, .43, .03), (0, 0, .070), 'steel', .012); b.box((1.70, .035, .05), (0, -.27, .03), 'chrome', .016)
    [b.bolt((x, y, .085), r=.010) for x in (-.70, .70) for y in (-.17, .17)]; b.lathe([(0, .08), (.115, .08), (.115, .095), (.095, .115), (.05, .12), (0, .12)], 'brass', (-.48, 0, 0)); b.lathe([(.055, .118), (.075, .12), (.062, .135), (.070, .148), (.05, .162), (.056, .175), (.03, .19), (0, .19)], 'rubber', (-.48, 0, 0)); b.tube([(-.48, 0, .18), (-.475, .01, .28), (-.465, .02, .375)], .017, 'chrome', 10, 16); b.ball(.066, (-.462, .022, .41), 'red', seg=36); b.torus(.026, .008, (-.465, .02, .355), 'brass', (-.1, .1, 0), 24, 8)
    for x, m, r in ((.0, 'g_green', .085), (.27, 'g_red', .05), (.42, 'g_yellow', .05)): b.lathe([(r + .035, .082), (r + .035, .095), (r + .020, .108), (r + .006, .104), (r + .004, .086)], 'chrome', (x, -.02, 0)); b.lathe([(r, .085), (r, .115), (r * .9, .128), (r * .5, .134), (0, .135)], m, (x, -.02, 0))
    b.text('ПУСК', .055, .004, 'red_dark', (0, .13, .087), (0, 0, 0), .001); b.text('ВЛЕВО · ВПРАВО', .035, .004, 'red_dark', (-.48, .165, .087), (0, 0, 0), .001); b.pop(); [b.box((.05, .30, .16), (.55 + s * .6, YF - .20, .76), 'brass', .014, (.5, 0, 0)) for s in (-1, 1)]
    # купюроприёмник, табличка, наклейки
    b.push(T(1.02, zf - .02, .55)); b.box((.44, .10, .34), (0, 0, 0), 'plastic', .03); b.box((.36, .03, .10), (0, -.05, -.02), 'chrome', .014); b.box((.30, .02, .016), (0, -.062, -.02), 'rubber', .004); b.box((.28, .016, .012), (0, -.066, .012), 'g_green', .004); b.text('50 ₽', .085, .008, 'g_yellow', (0, -.056, .10), bev=.002); [b.bolt((x, -.052, z), (PI / 2, 0, 0), .008) for x in (-.18, .18) for z in (-.13, .13)]; b.pop()
    b.push(T(.20, zf - .008, .52)); b.box((.86, .018, .40), (0, 0, 0), 'brass', .012); b.box((.81, .016, .35), (0, -.008, 0), 'cream', .008); b.text('ИГРУШКА', .11, .006, 'red_dark', (0, -.018, .075), width=.68, bev=.001); b.text('С ПЕРВОГО РАЗА?', .11, .006, 'red_dark', (0, -.018, -.07), width=.68, bev=.001); b.pop(); b.make(C)
    # --- клешня: рельсы, каретка, трос, витой провод, четыре суставчатых пальца
    b = Builder('Claw_Gantry'); rl = TOP - .17; cx, cyy, cz = .30, -.22, 2.42
    for y in (YF + .16, YBK - .14): b.box((IX * 2, .05, .05), (0, y, rl), 'chrome', .01); b.box((IX * 2, .02, .012), (0, y, rl + .031), 'steel', .003)
    b.box((.09, YBK - YF - .22, .06), (cx, cy, rl + .015), 'brass', .014); b.box((.32, .32, .15), (cx, cyy, rl + .02), 'red_dark', .03); b.box((.24, .02, .09), (cx, cyy - .165, rl + .02), 'chrome', .01); [b.cyl(.045, .03, (cx + s * .13, cyy + q * .17, rl + .03), 'brass', (PI / 2, 0, 0), seg=24) for s in (-1, 1) for q in (-1, 1)]; b.lathe([(.12, 0), (.13, .02), (.11, .06), (.06, .08), (0, .08)], 'chrome', (cx, cyy, rl - .13)); b.cyl(.012, rl - .1 - cz - .2, (cx, cyy, (rl - .1 + cz + .2) / 2), 'steel', seg=12)
    hl = [(cx + .055 * math.cos(i * .8), cyy + .055 * math.sin(i * .8), cz + .22 + (rl - .16 - cz - .22) * i / 110) for i in range(111)]; b.tube(hl, .007, 'rubber', 440, 6); b.make(C)
    b = Builder('Claw'); b.lathe([(0, .20), (.05, .20), (.06, .14), (.13, .11), (.15, .04), (.15, -.04), (.10, -.09), (0, -.10)], 'chrome'); b.torus(.152, .014, mat='brass'); b.torus(.10, .010, (0, 0, .13), 'brass'); b.ball(.045, (0, 0, -.10), 'g_red', seg=20)
    for i in range(4):
        b.push(T(rz=i * PI / 2 + .62)).push(T(0, -.13, -.03, .10)); b.tube([(0, 0, 0), (0, -.14, .03), (0, -.27, -.02), (0, -.34, -.10)], .030, 'chrome', 18, 14); b.cyl(.044, .10, (0, 0, 0), 'brass', (0, PI / 2, 0), seg=24); b.cyl(.040, .095, (0, -.34, -.10), 'brass', (0, PI / 2, 0), seg=24); [b.bolt((s * .05, 0, 0), (0, s * PI / 2, 0), .012) for s in (-1, 1)]; [b.bolt((s * .048, -.34, -.10), (0, s * PI / 2, 0), .011) for s in (-1, 1)]
        b.push(T(0, -.34, -.10, -.12)); b.tube([(0, 0, 0), (0, -.035, -.16), (0, .01, -.32), (0, .13, -.46)], .027, 'chrome', 20, 14); b.ball(.040, (0, .135, -.465), 'red', (1.1, 1.3, .8), 20); b.pop().pop().pop()
    b.make(C, (cx, cyy, cz))
    # --- звери
    S = [toy('bear', '#8a4a22', '#e8c088', 1), toy('bear', '#c98a3e', '#f3dcae', 2), toy('hare', '#e9dcc4', '#f4b9bd', 3), toy('hare', '#c86a80', '#f8dcd6', 4), toy('hare', '#7f9fc4', '#e8eef4', 5), toy('bear', '#5a3a2c', '#c99a68', 6)]
    def put(k, p, r, s, c='Props_Hero'):
        for o in S[k]: q = dup(o, p, r, s, c, o.name + '_i')
    P = pack(66, .235); z = P[:, 2]
    for i, p in enumerate(P):
        top = z[i] > np.percentile(z, 45); ry = rnd.uniform(-.35, .35) if top else rnd.uniform(-1.2, 1.2); put(rnd.randrange(6), (p[0], p[1], p[2] - .035), (rnd.uniform(-.5, .12), ry, rnd.uniform(-.7, .7) - p[0] * .15), .60)
    put(1, (cx, cyy - .02, cz - .62), (.12, .10, -.25), .60)                                        # добыча в клешне: голова между пальцами
    # забытый заяц на ковре у лотка: сидит ровно на полу
    low = min(bottom(o) for o in S[2][:1]) * .60; put(2, (-1.62, YF - .78, .019 - low), (0, 0, -.75), .60, 'Props_Small')
