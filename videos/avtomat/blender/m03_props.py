"""03 — пропсы, зелень и следы жизни: скамья, пальмы, стойки с канатом, лампы-шары, гирлянды, плющ, стаканчик, попкорн, провод."""
import math, random
import bpy
from mathutils import Vector
from lib import *


def leaf(b, base, d, up, L, W, mat, droop=.35, n=7):
    """изогнутый лист: черешок у base, рост вдоль d, лодочкой"""
    d = Vector(d).normalized(); s = d.cross(Vector(up)).normalized(); u = s.cross(d); V, F, U = [], [], []; base = Vector(base)
    for i in range(n + 1):
        t = i / n; w = W * math.sin(PI * min(1, t * 1.02 + .02)) ** .75 * (1 - .35 * t); c = base + d * L * t * (1 - .12 * t) - Vector((0, 0, 1)) * droop * L * t * t
        for q in (-1, -.5, 0, .5, 1): V.append(tuple(c + s * w * q + u * (abs(q) * w * .30 + .012 * math.sin(t * 19 + q * 2) * abs(q))))
    for i in range(n):
        for q in range(4): a = i * 5 + q; F.append([a, a + 1, a + 6, a + 5]); U.append([(q / 4, i / n), ((q + 1) / 4, i / n), ((q + 1) / 4, (i + 1) / n), (q / 4, (i + 1) / n)])
    b.raw(V, F, mat, uv=U)


def ficus(name, seed, h=2.0, k=26):
    r = random.Random(seed); b = Builder(name); p = [(0, 0), (.20, 0), (.24, .03), (.30, .36), (.33, .42), (.35, .43), (.35, .49), (.31, .50), (.29, .44), (0, .43)]
    b.lathe(p, f's{seed % 8}', seg=56); b.torus(.338, .012, (0, 0, .425), 'brass', seg=56); [b.torus(.225 + .02 * i, .006, (0, 0, .10 + .08 * i), 'brass', seg=48, res=8) for i in range(2)]; b.lathe([(0, 0), (.26, 0), (.27, .02), (.25, .025), (0, .02)], 'stone', (0, 0, -.0), seg=48)
    for i in range(40): a, q = r.random() * 6.28, r.random() ** .5 * .27; b.ball(.018 + .02 * r.random(), (q * math.cos(a), q * math.sin(a), .445), 'soil' if i % 4 else 'stone', (1, 1, .6), 8)
    for j in range(3):
        a = j * 2.1 + seed; e = (.10 * math.cos(a), .10 * math.sin(a)); top = (e[0] * 3.4, e[1] * 3.4, h * (.74 + .13 * j)); st = [(e[0], e[1], .42), (e[0] * 1.5, e[1] * 1.5, .42 + h * .22), (e[0] * 1.8, e[1] * 2.4, .42 + h * .45), top]; b.tube(st, lambda u: .022 * (1 - .6 * u), 'bark', 22, 10); c = catmull(st, 40)
        for i in range(k): t = .30 + .70 * i / k; q = c[int(t * 40)]; an = i * 2.4 + j; el = .15 + .7 * t; d = Vector((math.cos(an), math.sin(an), el)); sz = (.40 - .10 * t) * (.8 + .4 * r.random()); m = q + d.normalized() * .10; b.tube([q, m], .006, 'leaf', 3, 6); leaf(b, m, d, (0, 0, 1), sz, sz * .27, 'leaf', .30 + .3 * r.random())
    return b


def build():
    r = random.Random(5); A, B, G = 'Props_Small', 'Props_Hero', 'Foliage'; FH, AX, YB = 4.3, 5.2, 9.0
    # --- фикусы: ставим по нижней точке
    pl = [ficus('Ficus_A', 5).make(G), ficus('Ficus_B', 2, 1.7, 22).make(G), ficus('Ficus_C', 4, 2.3, 28).make(G)]
    for i, (k, x, y, rz, s) in enumerate([(2, -2.95, 2.2, .4, 1.15), (0, 2.02, 2.7, 2.0, .95), (1, -4.55, -2.6, 1., 1.1), (0, -4.5, 6.6, 3., 1.2), (2, 4.72, -1.2, 2.2, 1.1), (1, 1.55, 8.3, .4, 1.1), (1, -1.6, 8.3, 2.4, 1.1)]):
        o = dup(pl[k], (x, y, 0), (0, 0, rz), s, G, f'Ficus_{i}'); seat(o, .0002)
    [bpy.data.objects.remove(o) for o in pl]
    # --- плющ в ящиках на перилах
    b = Builder('Ivy_Box'); b.box((1.0, .22, .20), (0, -.16, .92), 'oak', .014); [b.box((1.03, .235, .022), (0, -.16, z), 'brass', .006) for z in (.85, .99)]; b.box((.94, .16, .02), (0, -.16, 1.015), 'soil', .006); [b.tube([(x, -.08, .97), (x, .03, 1.09), (x, .11, 1.09), (x, .12, 1.03)], .010, 'brass', 14, 8) for x in (-.36, .36)]
    for i in range(20):
        x = -.46 + .92 * i / 19; L = .35 + .95 * r.random(); p = [(x, -.17, 1.02), (x + .02, -.27, 1.08), (x + .06 * r.uniform(-1, 1), -.33, .95), (x + .12 * r.uniform(-1, 1), -.32, 1.0 - L * .6), (x + .16 * r.uniform(-1, 1), -.30, .98 - L)]; b.tube(p, .004, 'leaf2', 18, 5); c = catmull(p, 30)
        for j in range(2, 30, 1): q = c[j]; an = r.uniform(-1.2, 1.2) - PI / 2; s = .045 + .035 * r.random(); leaf(b, q, (math.cos(an), math.sin(an), r.uniform(-.7, .3)), (0, 0, 1), s * 1.5, s * .62, 'leaf2', .2, 4)
    iv = b.make(G, (-3.75, YB, FH)); 
    for x, z in ((-1.1, 1), (1.1, 1), (-3.0, 2), (0, 2), (3.0, 2)): dup(iv, (x, YB, z * FH), collection=G)
    for s in (-1, 1): [dup(iv, (s * AX, y, z * FH), (0, 0, s * -PI / 2), collection=G) for y in (6.6, 2.2) for z in (1, 2)]
    # --- скамья из реек, литые ножки
    b = Builder('Bench'); L = 1.9
    for i in range(6): b.box((L, .062, .034), (0, -.21 + i * .078, .455 - .006 * abs(i - 2.5)), 'oak', .009)
    for i in range(4): b.box((L, .030, .062), (0, .235 + .022 * i, .56 + i * .082), 'oak', .009, (.24, 0, 0))
    for x in (-.78, 0, .78): b.tube([(x, -.24, 0), (x, -.22, .22), (x, -.20, .40), (x, 0, .43), (x, .17, .42), (x, .22, .50), (x, .32, .88)], .019, 'iron', 30, 10); b.tube([(x, .24, 0), (x, .20, .20), (x, .15, .41)], .019, 'iron', 14, 10); [b.lathe([(0, 0), (.04, 0), (.04, .01), (.022, .025), (0, .025)], 'iron', (x, y, 0), seg=20) for y in (-.24, .24)]; [b.bolt((x, -.21 + i * .078, .472 - .006 * abs(i - 2.5)), r=.007) for i in range(6)]
    for s in (-1, 1): b.tube([(s * .92, .30, .72), (s * .92, .10, .70), (s * .92, -.18, .68), (s * .92, -.24, .60), (s * .92, -.21, .46)], .018, 'iron', 24, 10); b.box((.05, .34, .03), (s * .92, .0, .705), 'walnut', .012)
    bn = seat(b.make(B, (-3.25, 3.9, 0), (0, 0, .95)), .0002); dup(bn, (-3.9, .9, bn.location.z), (0, 0, 1.45), collection=B)
    # стаканчик, газета и перчатки на сиденье (высота доски .472)
    M = bn.matrix_basis; seat_z = .4722
    def on(bd, x, y, rz, z=seat_z): o = bd.make(A); p = M @ Vector((x, y, 0)); o.location = (p.x, p.y, 0); o.rotation_euler = (0, 0, bn.rotation_euler.z + rz); bpy.context.view_layer.update(); return seat(o, bn.location.z + z)
    b = Builder('Coffee_Cup'); b.lathe([(0, 0), (.028, 0), (.040, .105), (.0385, .105), (0, .100)], 'cream', seg=36); b.lathe([(.0335, .035), (.0375, .036), (.0405, .078), (.0385, .079)], 'card', seg=36); b.lathe([(.041, .100), (.0435, .103), (.0435, .110), (.038, .116), (.037, .123), (.030, .123), (.029, .118), (0, .118)], 'plastic', seg=36); on(b, .55, -.02, 0)
    b = Builder('Newspaper')
    for i in range(5): b.raw(*(lambda n, z: ([(-.17 + .34 * u / 8, y, z + .010 * math.sin(u * .7 + i) * .3 + .0012 * i) for u in range(9) for y in (-.12, .12)], [[u * 2, u * 2 + 2, u * 2 + 3, u * 2 + 1] for u in range(8)]))(8, 0), 'paper', T(.006 * i, .004 * i, .004, 0, 0, .05 * i), uv=[[(u / 8, 0), ((u + 1) / 8, 0), ((u + 1) / 8, 1), (u / 8, 1)] for u in range(8)])
    on(b, .0, -.03, .3)
    # --- стойки с бархатным канатом полукругом у автомата
    b = Builder('Stanchion'); b.lathe([(0, 0), (.165, 0), (.165, .012), (.15, .028), (.09, .045), (.035, .06), (.026, .075), (0, .075)], 'brass', seg=56); b.lathe([(.022, .06), (.022, .90), (.034, .905), (.034, .96), (.022, .965), (.022, .985), (0, .985)], 'brass', seg=28); b.torus(.026, .007, (0, 0, .12)); b.ball(.042, (0, 0, 1.02), 'brass', seg=28)
    for a in range(4): b.torus(.018, .005, (.045 * math.cos(a * PI / 2), .045 * math.sin(a * PI / 2), .93), 'brass', (PI / 2, 0, a * PI / 2), 20, 8)
    so = b.make(B); pts = [(2.60, -1.35), (2.62, -.10), (2.45, 1.15)]; pr = [(p[0], p[1]) for p in pts]; pl2 = [(-2.62, .55), (-2.5, 1.75)]
    for i, p in enumerate(pr + pl2): seat(dup(so, (*p, 0), (0, 0, i * .4), collection=B, name=f'Stanchion_{i}'), .0002)
    bpy.data.objects.remove(so); b = Builder('Velvet_Rope')
    for s in (pr, pl2):
        for p, q in zip(s, s[1:]):
            P, Q = Vector((*p, .925)), Vector((*q, .925)); d = (Q - P).normalized(); a, c = P + d * .09, Q - d * .09; mid = (a + c) / 2 - Vector((0, 0, .30)); b.tube([a, a.lerp(mid, .5) - Vector((0, 0, .075)), mid, c.lerp(mid, .5) - Vector((0, 0, .075)), c], .021, 'velvet', 44, 14)
            for e, g in ((a, d), (c, -d)): b.tube([e - g * .045, e - g * .012 + Vector((0, 0, -.004)), e + g * .035 - Vector((0, 0, .03))], .026, 'brass', 8, 14); b.torus(.016, .005, e - g * .055, 'brass', (PI / 2, 0, math.atan2(g.y, g.x)), 18, 8)
    b.make(B)
    # --- указатель на треноге
    b = Builder('Wayfinder'); b.lathe([(0, 0), (.24, 0), (.24, .015), (.22, .03), (.04, .05), (.03, .07), (0, .07)], 'iron', seg=48); b.cyl(.024, 2.3, (0, 0, 1.2), 'brass', seg=24); b.ball(.05, (0, 0, 2.38), 'brass')
    for i, (t, s) in enumerate((('ЧАЙ', -1), ('ПИЦЦА · 3 ЭТАЖ', 1), ('ВЫХОД', -1))):
        z, w = 2.14 - i * .24, .92; b.push(T(s * .16, -.035, z, 0, .0, 0)); V = [(-w / 2, 0, -.085), (w / 2, 0, -.085), (w / 2 + .10, 0, 0), (w / 2, 0, .085), (-w / 2, 0, .085)]; V = V if s > 0 else [(-v[0], v[1], v[2]) for v in V][::-1]
        b.raw([(v[0], y, v[2]) for y in (-.016, .016) for v in V], [[0, 1, 2, 3, 4], [9, 8, 7, 6, 5]] + [[k, 5 + k, 5 + (k + 1) % 5, (k + 1) % 5] for k in range(5)], f's{[4, 0, 2][i]}'); b.text(t, .10, .006, 'cream', (0, -.021, 0), width=.80, bev=.001); [b.bolt((-s * .16 + q * .0, -.018, zz), (PI / 2, 0, 0), .009) for q in (0,) for zz in (-.05, .05)]; b.pop()
    seat(b.make(B, (-2.42, .75, 0), (0, 0, .12)), .0002)
    # --- урна
    b = Builder('Trash_Bin'); b.lathe([(0, 0), (.17, 0), (.18, .02), (.20, .60), (.215, .62), (.215, .65), (.19, .66), (.13, .70), (.12, .69), (.12, .60), (0, .58)], 'iron', seg=56); [b.box((.022, .012, .50), (.196 * math.cos(a), .196 * math.sin(a), .32), 'oak', .004, (0, 0, a + PI / 2)) for a in [i * PI / 12 for i in range(24)]]; [b.torus(q, .008, (0, 0, z), 'brass', seg=56, res=8) for q, z in ((.205, .09), (.210, .55))]; seat(b.make(A, (-4.62, -.75, 0)), .0002)
    # --- люстры-шары на разной высоте
    b = Builder('Globe_Lamp'); b.ball(.30, (0, 0, 0), 'g_globe', seg=48); b.lathe([(.10, .285), (.13, .29), (.11, .33), (.05, .37), (.03, .42), (0, .42)], 'brass', seg=36); b.torus(.303, .011, (0, 0, 0), 'brass', seg=72); b.torus(.303, .008, (0, 0, 0), 'brass', (PI / 2, 0, 0), 72, 8); b.lathe([(0, -.35), (.02, -.345), (.035, -.32), (.06, -.295), (0, -.29)], 'brass', seg=24); b.cyl(.008, 9, (0, 0, 4.9), 'rubber', seg=8); g = b.make('Lighting')
    for i, (x, y, z, s) in enumerate([(-1.6, 5.4, 9.2, 1.25), (1.0, 6.6, 7.4, 1.0), (-3.2, 3.6, 7.3, .95), (2.7, 4.2, 9.9, 1.1), (-.3, 3.0, 10.4, .9), (-3.0, 7.6, 10.9, .9), (3.6, 7.4, 8.4, .8)]): dup(g, (x, y, z), (0, 0, i), s, 'Lighting', f'Globe_Lamp_{i}')
    bpy.data.objects.remove(g)
    # --- гирлянды между галереями
    b = Builder('Garland')
    for i, (p, q, sag) in enumerate([((-5.15, 1.2, 8.35), (5.15, 3.4, 8.35), 1.3), ((-5.15, 5.2, 8.35), (5.15, 2.6, 8.35), 1.0), ((-5.15, 6.8, 4.05 + 4.3), (5.15, 7.8, 8.35), 1.2)]):
        p, q = Vector(p), Vector(q); pt = [p.lerp(q, k / 8) - Vector((0, 0, sag * 4 * (k / 8) * (1 - k / 8))) for k in range(9)]; b.tube(pt, .008, 'rubber', 80, 6); c = catmull(pt, 34)
        for v in c[1:-1]: b.cyl(.016, .05, (v.x, v.y, v.z - .03), 'plastic', seg=12); b.torus(.016, .003, (v.x, v.y, v.z - .055), 'brass', seg=14, res=6); b.ball(.033, (v.x, v.y, v.z - .092), 'g_bulb', (1, 1, 1.25), 16)
        for e in (p, q): b.cyl(.04, .03, (e.x, e.y, e.z), 'brass', (0, PI / 2, 0), seg=20)
    b.make('Lighting')
    # --- мелочь на полу: попкорн, купюра, билетики, провод автомата с вилкой и люком
    b = Builder('Popcorn_Spill')
    for i in range(44):
        a = r.random() * 6.28; d = abs(r.gauss(0, .28)); x, y = 1.05 + d * math.cos(a) * 1.4, -2.75 + d * math.sin(a); s = .011 + .006 * r.random()
        for k in range(5): b.ball(s, (x + r.uniform(-1, 1) * s, y + r.uniform(-1, 1) * s, s * (1 + .5 * r.random())), 'popcorn', (1, 1, .9), 8)
    b.make(A); b = Builder('Popcorn_Box'); b.push(T(1.35, -2.90, .062, PI / 2 - .10, 0, .7))
    w0, w1, h = .055, .078, .17; V = [(-w0, -w0, 0), (w0, -w0, 0), (w0, w0, 0), (-w0, w0, 0), (-w1, -w1, h), (w1, -w1, h), (w1, w1, h), (-w1, w1, h)]
    for s in range(4):
        a, c = s, (s + 1) % 4
        for k in range(6): f0, f1 = k / 6, (k + 1) / 6; L = lambda i, j, f: tuple(V[i][q] + (V[j][q] - V[i][q]) * f for q in range(3)); b.raw([L(a, c, f0), L(a, c, f1), L(a + 4, c + 4, f1), tuple(np_add(L(a + 4, c + 4, (f0 + f1) / 2), (0, 0, .012))), L(a + 4, c + 4, f0)], [[0, 1, 2, 3, 4], [4, 3, 2, 1, 0]], 'c0' if k % 2 else 'cream')
    b.raw(V[:4], [[3, 2, 1, 0]], 'cream'); [b.ball(.014, (r.uniform(-.05, .05), r.uniform(-.05, .05), .13 + .04 * r.random()), 'popcorn', seg=8) for _ in range(40)]; b.pop(); seat(b.make(A), .0005)
    for i, (n, w, h, x, y, a, m) in enumerate([('Banknote', .157, .065, .72, -2.02, .5, 'note'), ('Ticket_A', .09, .04, -.35, -2.35, -.4, 'paper'), ('Ticket_B', .09, .04, .15, -2.75, 1.1, 'paper'), ('Flyer', .15, .21, -2.35, -2.35, .35, 'paper')]):
        b = Builder(n); q = 10; V = [(-w / 2 + w * u / q, -h / 2 + h * v / 4, .010 * math.sin(u * .75 + i) ** 2 * (w / .15) + .003 * (v - 2) ** 2 * .3) for u in range(q + 1) for v in range(5)]; F = [[u * 5 + v, (u + 1) * 5 + v, (u + 1) * 5 + v + 1, u * 5 + v + 1] for u in range(q) for v in range(4)]; b.raw(V, F, m, uv=[[(u / q, v / 4), ((u + 1) / q, v / 4), ((u + 1) / q, (v + 1) / 4), (u / q, (v + 1) / 4)] for u in range(q) for v in range(4)]); o = b.make(A, (x, y, 0), (0, 0, a)); md = o.modifiers.new('Solidify', 'SOLIDIFY'); md.thickness = .0006; seat(o, .0205 if math.hypot(x, y) < 2.3 else .001)
    b = Builder('Power_Cable'); b.tube([(1.2, 1.44, .14), (1.35, 1.60, .05), (1.75, 1.72, .012), (2.05, 1.35, .012), (2.30, 1.50, .012), (2.62, 1.20, .012), (2.78, .85, .012), (2.72, .55, .03)], .011, 'rubber', 120, 10); b.box((.05, .075, .045), (2.72, .50, .042), 'plastic', .012, (.0, 0, 0)); b.box((.20, .20, .014), (2.72, .46, .008), 'brass', .005); [b.bolt((2.72 + s * .08, .46 + q * .08, .014), r=.006) for s in (-1, 1) for q in (-1, 1)]; b.make(A)
    # --- объёмные стрелки и афиша-штендер
    b = Builder('A_Board')
    for s in (-1, 1): b.push(T(0, s * .20, 0, s * .20, 0, 0)); [b.box((.05, .035, 1.12), (x, 0, .56), 'walnut', .008) for x in (-.33, .33)]; [b.box((.66, .035, .05), (0, 0, z), 'walnut', .008) for z in (.16, 1.09)]; b.box((.62, .012, .90), (0, 0, .625), 's4', .003); b.pop()
    b.push(T(0, -.20, 0, -.20)); b.text('ПИЦЦА', .17, .006, 'cream', (0, -.010, .92), width=.50, bev=.001); b.text('3 ЭТАЖ', .12, .006, 'p1', (0, -.010, .34), width=.42, bev=.001); b.lathe([(0, 0), (.15, 0), (.16, .006), (.155, .014), (.14, .010), (0, .010)], 'card', (0, -.008, .63), (PI / 2, 0, 0), 40); b.lathe([(0, .010), (.138, .011), (.130, .015), (0, .015)], 'p1', (0, -.008, .63), (PI / 2, 0, 0), 40); [b.cyl(.024, .006, (.085 * math.cos(a), -.026, .63 + .085 * math.sin(a)), 'p0', (PI / 2, 0, 0), seg=18) for a in [i * 1.257 for i in range(5)]]; b.pop(); [b.tube([(x, -.13, .42), (x, 0, .38), (x, .13, .42)], .004, 'brass', 10, 6) for x in (-.33, .33)]; seat(b.make(B, (2.12, -2.35, 0), (0, 0, -.30)), .0002)


def np_add(a, b): return [p + q for p, q in zip(a, b)]
