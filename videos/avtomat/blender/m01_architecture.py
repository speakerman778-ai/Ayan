"""01 — архитектура: мраморный пол, три этажа галерей, лавки с товаром, колонны, эскалатор, стеклянная крыша."""
import bpy, math, random
from mathutils import Vector
from lib import *

FH, SL, AX, YB, BW, DP = 4.3, .40, 5.2, 9.0, 4.6, 2.2   # высота этажа, плита, полширины атриума, край задней галереи, ширина лавки, глубина галереи
Y0 = -9.2


# ---------- товар: каждая вещь — отдельная связанная сетка
def products():
    P = {}
    def add(k, b): P.setdefault(k, []).append(b.make('Lib_Hidden'))
    for i in range(4):
        b = Builder(f'Prod_Jar_{i}'); r = .075 + .012 * i
        b.lathe([(0, 0), (r * .85, 0), (r, .015), (r, .15), (r * .82, .175), (r * .82, .19), (0, .19)], f'p{(i * 3) % 8}', seg=28); b.cyl(r * .9, .035, (0, 0, .205), 'brass', seg=28); b.ball(.016, (0, 0, .236), 'brass', seg=12)
        b.lathe([(r + .001, .045), (r + .003, .047), (r + .003, .118), (r + .001, .12)], 'cream', seg=28); add('jar', b)
    for i in range(5):
        b = Builder(f'Prod_Book_{i}'); w, h, d = .035 + .012 * (i % 3), .21 + .02 * (i % 4), .16; m = f'p{(i * 5 + 1) % 8}'
        b.box((.005, d, h), (-w / 2, 0, h / 2), m, .0015); b.box((.005, d, h), (w / 2, 0, h / 2), m, .0015); b.box((w, .006, h), (0, -d / 2, h / 2), m, .002); b.box((w - .006, d - .014, h - .014), (0, .002, h / 2), 'cream', .001)
        for z in (.2, .78): b.box((w + .002, .008, .008), (0, -d / 2 - .001, h * z), 'brass', .001)
        add('book', b)
    for i in range(4):
        b = Builder(f'Prod_Gift_{i}'); s = .16 + .03 * i; h = s * (.6 + .12 * i); m, q = f'p{(i * 2 + 1) % 8}', f'p{(i * 2 + 4) % 8}'
        b.box((s, s, h), (0, 0, h / 2), m, .006); b.box((s + .012, s + .012, .045), (0, 0, h), m, .006); b.box((.028, s + .018, h + .02), (0, 0, h / 2 + .008), q, .003); b.box((s + .018, .028, h + .02), (0, 0, h / 2 + .008), q, .003)
        for a in (-1, 1): b.tube([(0, 0, h + .02), (a * .05, .02, h + .075), (a * .09, .0, h + .055), (a * .05, -.02, h + .025), (0, 0, h + .025)], .008, q, 20, 8)
        add('gift', b)
    for i in range(4):
        b = Builder(f'Prod_Hat_{i}'); m = f'c{(i * 3 + 1) % 8}'; r = .10
        b.lathe([(0, .02), (r, .02), (r * 1.75, .005 + .012 * (i % 2)), (r * 1.78, .012 + .012 * (i % 2)), (r * 1.02, .034), (r * .98, .10), (r * .88, .145), (r * .4, .155 - .02 * (i % 2)), (0, .15 - .02 * (i % 2))], m, seg=36); b.torus(r * 1.0, .013, (0, 0, .05), f'p{(i + 2) % 8}', seg=36, res=8); b.ball(.018, (r, 0, .06), 'brass', seg=12); add('hat', b)
    for i in range(4):
        b = Builder(f'Prod_Bottle_{i}'); r = .04 + .006 * i
        b.lathe([(0, 0), (r * .8, 0), (r, .01), (r, .15 + .02 * i), (r * .75, .19 + .02 * i), (.014, .22 + .02 * i), (.014, .27 + .02 * i), (.018, .272 + .02 * i), (.018, .285 + .02 * i), (0, .285 + .02 * i)], f'p{(i * 3 + 2) % 8}', seg=24); b.cyl(.015, .03, (0, 0, .29 + .02 * i), 'oak', seg=14); b.lathe([(r + .0005, .04), (r + .002, .042), (r + .002, .12), (r + .0005, .122)], 'cream', seg=24); add('bottle', b)
    for i in range(3):
        b = Builder(f'Prod_Vase_{i}'); b.lathe([(0, 0), (.05, 0), (.085 + .01 * i, .08), (.07, .17), (.035, .22), (.05, .26), (.042, .262), (.028, .22), (0, .2)], f'p{(i * 2 + 3) % 8}', seg=32)
        for k in range(7):
            a = k * .9; e = (math.cos(a) * .10, math.sin(a) * .10, .40 + .03 * (k % 3)); b.tube([(0, 0, .2), (e[0] * .4, e[1] * .4, .32), e], .004, 'leaf', 8, 6)
            for p in range(5): q = p * 1.257; b.ball(.026, (e[0] + .026 * math.cos(q), e[1] + .026 * math.sin(q), e[2]), f'p{(k + i) % 8}', (1, 1, .5), 10)
            b.ball(.014, (e[0], e[1], e[2] + .008), 'p1', seg=10)
        add('vase', b)
    return P


def make_shop(kind, name, col, P, lamp):
    """лавка целиком: рама, двери, стёкла, витрина, полки с товаром, лампы, вывеска, маркиза"""
    C = f'Shop_{name}'; c = coll(C, coll('Lib_Hidden')); H, W, D = FH - SL, BW, 2.0; g0 = W - .56
    b = Builder(f'{C}_Shell'); b.box((W, .08, H), (0, D, H / 2), 'plaster2', .01)
    for s in (-1, 1): b.box((.08, D, H), (s * (W / 2 - .05), D / 2, H / 2), 'plaster2', .01)
    b.box((W, D, .06), (0, D / 2, H - .04), 'plaster', .01); b.box((W, D, .03), (0, D / 2, .015), 'oak', .004)
    for i in range(9): b.box((.006, D, .004), (-W / 2 + (i + 1) * W / 10, D / 2, .031), 'walnut', .001)
    b.box((W, .30, H - 2.72), (0, .05, 2.72 + (H - 2.72) / 2), f's{col}', .02)                                     # фриз под вывеску
    b.profile([(0, 0), (-.05, .0), (-.07, .03), (-.12, .05), (-.13, .09), (-.17, .11), (-.17, .14), (0, .14)], W, 'plaster', (0, -.10, H - .16))
    b.profile([(0, 0), (-.03, 0), (-.05, .03), (-.05, .06), (0, .06)], W, 'brass', (0, -.10, 2.72))
    for s in (-1, 1):                                                                                             # пилястры: база, филёнка, капитель
        x = s * (W / 2 - .14); b.box((.28, .26, H), (x, .02, H / 2), 'stone', .015); b.box((.34, .32, .22), (x, .02, .11), 'stone', .02); b.box((.36, .34, .05), (x, .02, .235), 'brass', .012); b.box((.17, .03, 1.85), (x, -.115, 1.42), 'stone', .012); b.box((.12, .022, 1.76), (x, -.128, 1.42), f's{col}', .008); b.box((.34, .32, .08), (x, .02, 2.60), 'stone', .025); b.box((.36, .34, .04), (x, .02, 2.67), 'brass', .012)
    b.make(C)
    f = Builder(f'{C}_Frame'); zt = 2.70; z0 = .46; dw = 1.0                                                          # дверь по центру, по бокам витрины
    for x in (-g0 / 2, -dw / 2 - .05, dw / 2 + .05, g0 / 2): f.box((.07, .09, zt), (x, .02, zt / 2), 'walnut', .012)
    f.box((g0, .09, .08), (0, .02, zt - .04), 'walnut', .012); f.box((g0, .08, .06), (0, .02, 2.22), 'walnut', .012)
    for s in (-1, 1):
        w = g0 / 2 - dw / 2 - .05; x = s * (dw / 2 + .05 + w / 2); f.box((w, .12, z0), (x, .03, z0 / 2), f's{col}', .012); f.box((w - .18, .03, z0 - .18), (x, -.035, z0 / 2), f's{col}', .02); f.box((w + .02, .22, .05), (x, -.02, z0 + .02), 'walnut', .014)
        f.box((.025, .05, 1.70), (x, .02, 1.36), 'walnut', .008); f.plate(w - .05, 1.70, 'glass', (x, .02, 1.36)); f.plate(w - .05, .38, 'glass', (x, .02, 2.46))
        f.push(T(s * .02 + s * dw / 4, .02, 0)); q = dw / 2 - .02                                                   # створка двери
        for a in (-1, 1): f.box((.06, .055, 2.14), (a * (q / 2 - .03), 0, 1.12), 'walnut', .01)
        for z, h in ((.17, .26), (1.02, .07), (2.15, .08)): f.box((q, .05, h), (0, 0, z), 'walnut', .01)
        f.box((q - .10, .012, .16), (0, -.030, .17), 'brass', .004); f.plate(q - .1, 1.9, 'glass', (0, 0, 1.2)); f.tube([(-s * (q / 2 - .035), -.03, .92), (-s * (q / 2 - .035), -.085, .95), (-s * (q / 2 - .035), -.085, 1.30), (-s * (q / 2 - .035), -.03, 1.33)], .012, 'brass', 20, 10)
        for z in (.4, 1.1, 1.9): f.cyl(.012, .09, (s * q / 2, -.02, z), 'brass', seg=12)
        f.pop()
    f.plate(dw, .38, 'glass', (0, .02, 2.46)); f.box((dw - .1, .30, .015), (0, -.2, .008), 'rubber', .004); f.make(C)
    s = Builder(f'{C}_Sign'); s.box((2.9, .12, .62), (0, -.17, 3.12), f's{(col + 3) % 8}', .035); s.box((2.78, .03, .50), (0, -.232, 3.12), 'walnut', .02)
    for a in (-1, 1): s.box((3.0, .15, .035), (0, -.17, 3.12 + a * .325), 'brass', .01); s.box((.035, .15, .66), (a * 1.47, -.17, 3.12), 'brass', .01)
    s.text(name, .42, .045, 'g_sign', (0, -.27, 3.12), width=2.4)
    for a in (-1, 1):                                                                                             # гусиные шейки над вывеской
        s.tube([(a * .85, -.12, 3.55), (a * .85, -.32, 3.68), (a * .85, -.50, 3.60), (a * .85, -.52, 3.52)], .011, 'brass', 20, 10); s.lathe([(.02, .09), (.03, .08), (.09, .0), (.085, .0), (.028, .07), (0, .075)], f's{col}', (a * .85, -.52, 3.44), seg=28); s.ball(.03, (a * .85, -.52, 3.455), 'g_warm', seg=14); s.cyl(.035, .015, (a * .85, -.115, 3.55), 'brass', (PI / 2, 0, 0), seg=20)
    s.make(C)
    a = Builder(f'{C}_Awning'); n = 12; w = (W - .62) / n                                                         # маркиза с фестонами, на кронштейнах
    for i in range(n):
        x = -(W - .62) / 2 + (i + .5) * w; m = 'c3' if i % 2 else f'c{col}'; V, F = [], []; pr = [(-.16, 2.70), (-.34, 2.64), (-.52, 2.55), (-.66, 2.44), (-.68, 2.40)]
        for k, (y, z) in enumerate(pr):
            for q in range(5): V.append((x + w * (q / 4 - .5) * .985, y, z - .012 * math.sin(PI * q / 4) * (k > 0)))
        for q in range(5): V.append((x + w * (q / 4 - .5) * .985, -.685, 2.36 - .055 * math.sin(PI * q / 4)))
        for k in range(5):
            for q in range(4): i0 = k * 5 + q; F.append([i0, i0 + 5, i0 + 6, i0 + 1])
        a.raw(V, F, m)
    a.cyl(.014, W - .6, (0, -.675, 2.405), 'brass', (0, PI / 2, 0), seg=14); [a.tube([(q * (W / 2 - .42), -.12, 2.30), (q * (W / 2 - .42), -.40, 2.32), (q * (W / 2 - .42), -.66, 2.40)], .011, 'brass', 12, 8) for q in (-1, 1)]; o = a.make(C); md = o.modifiers.new('Solidify', 'SOLIDIFY'); md.thickness = .004
    r = Builder(f'{C}_Shelves'); rows = [.55, .98, 1.41, 1.84, 2.27]                                               # стеллаж в глубине
    for x in (-2.0, -.68, .68, 2.0): r.box((.05, .34, 2.6), (x, D - .24, 1.33), 'walnut', .008)
    for z in rows + [2.62]: r.box((4.05, .34, .035), (0, D - .24, z - .018), 'walnut', .008); r.box((4.0, .012, .012), (0, D - .40, z - .045), 'g_strip', .003)
    r.box((4.05, .36, .30), (0, D - .24, .18), 'walnut', .012); [r.box((1.2, .02, .18), (x, D - .43, .18), 'oak', .01) for x in (-1.34, 0, 1.34)]; [r.ball(.018, (x, D - .45, .18), 'brass', seg=12) for x in (-1.34, 0, 1.34)]
    r.box((1.5, .5, .86), (0, .95, .43), 'oak', .015); r.box((1.6, .6, .05), (0, .95, .885), 'walnut', .012); [r.box((.66, .02, .6), (x, .69, .45), f's{col}', .015) for x in (-.36, .36)]                 # прилавок
    r.lathe([(0, 0), (.09, 0), (.10, .02), (.03, .04), (.02, .14), (.075, .16), (.085, .19), (0, .19)], 'brass', (.5, .95, .91), seg=28)
    for s2 in (-1, 1): r.box((1.35, .5, .05), (s2 * 1.28, .36, z0 + .02), 'oak', .01); r.box((.55, .3, .16), (s2 * 1.28, .42, z0 + .125), f's{col}', .015)  # подиум витрины
    r.make(C); rnd = random.Random(col * 7 + len(name)); K = P[kind]
    for z in rows:
        x = -1.93
        while x < 1.9:
            k = rnd.choice(K); w = k.dimensions.x
            if any(abs(x + w / 2 - q) < w / 2 + .04 for q in (-.68, .68)): x += .05; continue
            if x + w > 1.95: break
            if rnd.random() > .08:
                o = dup(k, (x + w / 2, D - .25, z), (0, 0, rnd.uniform(-.25, .25) if kind != 'book' else 0), collection=C)
                if o.dimensions.z > .39: o.scale = (.85,) * 3
            x += w + (.004 if kind == 'book' else .035)
    for s2 in (-1, 1):
        for i in range(4): k = rnd.choice(K); dup(k, (s2 * 1.28 + (i - 1.5) * .30, .30 if i in (0, 3) else .42, z0 + (.046 if i in (0, 3) else .206)), (0, 0, rnd.uniform(-.5, .5)), 1.25, C)
    for i in range(3): dup(rnd.choice(K), (-.55 + i * .32, .95 + .05 * (i % 2), .911), (0, 0, rnd.random()), 1.0, C)
    ld = bpy.data.lights.new(C + '_Light', 'AREA'); ld.shape, ld.size, ld.size_y, ld.energy, ld.color = 'RECTANGLE', 3.6, .9, 95, (1, .72, .42); lo = bpy.data.objects.new(C + '_Light', ld); lo.location = (0, .85, H - .12); lo.rotation_euler = (.35, 0, 0); lo.visible_glossy = False; c.objects.link(lo)
    for x in (-1.3, 0, 1.3): dup(lamp, (x, .75, H - .07), collection=C)
    return c


def build():
    rnd = random.Random(4); hid = coll('Lib_Hidden'); P = products()
    # --- лампа-подвес для лавок
    l = Builder('Shop_Pendant'); l.cyl(.05, .03, (0, 0, -.015), 'brass'); l.cyl(.006, .75, (0, 0, -.40), 'rubber', seg=8); l.lathe([(.02, .16), (.03, .15), (.05, .12), (.17, .0), (.165, .0), (.045, .11), (0, .13)], 'brass', (0, 0, -.92), seg=36); l.ball(.05, (0, 0, -.87), 'g_warm', seg=20); l.ball(.025, (0, 0, -.765), 'brass', seg=14); lamp = l.make('Lib_Hidden')
    sh = [make_shop('jar', 'ЧАЙ', 4, P, lamp), make_shop('book', 'КНИГИ', 2, P, lamp), make_shop('hat', 'ШЛЯПЫ', 6, P, lamp), make_shop('vase', 'ЦВЕТЫ', 7, P, lamp), make_shop('gift', 'ПОДАРКИ', 0, P, lamp), make_shop('bottle', 'СИРОПЫ', 5, P, lamp)]
    order = [[0, 4, 1], [3, 2, 5], [1, 0, 4]]; XB = AX + DP
    for f in range(3):
        for i in range(3): inst(sh[order[f][i]], ((i - 1) * BW, YB + DP, f * FH), name=f'Shop_Back_{f}_{i}')
        for i in range(4):
            y = -6.9 + i * BW + .1
            inst(sh[(i * 2 + f + 3) % 6], (-XB, y, f * FH), (0, 0, PI / 2), name=f'Shop_Left_{f}_{i}'); inst(sh[(i + f * 2 + 1) % 6], (XB, y, f * FH), (0, 0, -PI / 2), name=f'Shop_Right_{f}_{i}')
        for s in (-1, 1): b = Builder(f'Corner_Pier_{f}'); b.box((.62, .62, FH - SL), (0, 0, (FH - SL) / 2), 'stone', .03); b.box((.70, .70, .22), (0, 0, .11), 'stone', .02); b.box((.72, .72, .05), (0, 0, .24), 'brass', .012); b.box((.72, .72, .10), (0, 0, FH - SL - .10), 'stone', .03); b.make('Architecture', (s * (XB - .22), YB + DP - .10, f * FH))
    # --- пол: плитки с фаской и швом, латунная окантовка, круглая вставка под автоматом
    b = Builder('Floor_Screed'); b.box((17, 23, .06), (0, 1.8, -.055), 'grout', .01); b.make('Architecture')
    t = Builder('Floor_Tile'); t.box((.994, .994, .03), (0, 0, 0), 'floor', .0035, seg=2); o = t.make('Architecture', (-8, Y0 + .5, -.015)); 
    for i, (n, v) in enumerate(((17, (1, 0, 0)), (21, (0, 1, 0)))): m = o.modifiers.new(f'Array_{i}', 'ARRAY'); m.count = n; m.use_relative_offset = False; m.use_constant_offset = True; m.constant_offset_displace = v
    b = Builder('Floor_Cabochon'); b.box((.15, .15, .006), (0, 0, 0), 'walnut_stone', .002, (0, 0, PI / 4)); o = b.make('Architecture', (-7.5, Y0 + 1, -.0018))
    for i, (n, v) in enumerate(((16, (1, 0, 0)), (20, (0, 1, 0)))): m = o.modifiers.new(f'Array_{i}', 'ARRAY'); m.count = n; m.use_relative_offset = False; m.use_constant_offset = True; m.constant_offset_displace = v
    b = Builder('Floor_Inlay')
    for r in (2.35, 2.47): b.torus(r, .012, (0, 0, .0), 'brass', seg=140, res=8)
    b.make('Architecture', (0, 0, 0))
    b = Builder('Machine_Rug'); b.lathe([(0, 0), (2.33, 0), (2.33, .012), (2.31, .018), (0, .018)], 'carpet', seg=120); b.torus(2.30, .014, (0, 0, .018), 'p1', seg=140, res=8); b.torus(2.12, .008, (0, 0, .019), 'p1', seg=140, res=6); b.make('Architecture', (0, 0, .001))
    # --- галереи: плиты, карниз, подсветка, потолок с кессонами и спотами
    def edge(n, L, loc, rz, gaps=()):   # край длиной L, лицо в -y
        b = Builder(n); z = 0
        b.profile([(.30, 0), (.0, 0), (-.04, -.02), (-.04, -.09), (-.01, -.12), (-.01, -.28), (-.05, -.31), (-.05, -.35), (-.02, -.40), (.30, -.40)], L, 'plaster'); b.box((L, .02, .028), (0, -.018, -.295), 'g_strip', .005); b.box((L, .10, .03), (0, .03, .012), 'brass', .008)
        for i in range(int(L / .46)): b.box((.30, .02, .10), (-L / 2 + .23 + i * .46, -.015, -.20), 's0', .012); b.ball(.022, (-L / 2 + .46 + i * .46, -.015, -.20), 'brass', (1, .6, 1), 12)
        seg = [(-L / 2, L / 2)]
        for a, c in gaps: seg = [(-L / 2, a), (c, L / 2)]
        for a, c in seg:
            w = c - a; b.cyl(.030, w, ((a + c) / 2, .06, 1.08), 'brass', (0, PI / 2, 0), seg=18); b.box((w, .012, .03), ((a + c) / 2, .06, 1.035), 'steel', .003); k = max(1, round(w / 1.15))
            for i in range(k + 1):
                x = a + .04 + (w - .08) * i / k; b.box((.045, .022, 1.02), (x, .06, .53), 'steel', .005); b.box((.10, .11, .016), (x, .06, .032), 'steel', .004); b.ball(.028, (x, .06, 1.06), 'brass', seg=14)
                for z in (.22, .84):
                    for q in (-1, 1): 
                        if 0 <= i + (q - 1) // 2 < k: b.box((.05, .034, .05), (x + q * .045, .06, z), 'chrome', .008); b.cyl(.008, .008, (x + q * .045, .04, z), 'brass', (PI / 2, 0, 0), seg=10)
                if i < k: b.plate((w - .08) / k - .06, .86, 'glass', (x + (w - .08) / k / 2, .06, .53))
        b.make('Architecture', loc, (0, 0, rz))
    for f in (1, 2, 3):
        z = f * FH; b = Builder(f'Gallery_Slab_{f}'); b.box((2 * XB + 4.4, DP + 2.1, .34), (0, YB + .3 + (DP + 2.1) / 2, -.22), 'plaster', .01); b.box((2 * XB, DP - .3, .05), (0, YB + .3 + (DP - .3) / 2, -.025), 'stone', .006)
        for s in (-1, 1): b.box((DP + 2.1, YB - Y0 + .3, .34), (s * (AX + .3 + (DP + 2.1) / 2), (YB + Y0 + .3) / 2, -.22), 'plaster', .01); b.box((DP - .3, YB - Y0, .05), (s * (AX + .3 + (DP - .3) / 2), (YB + Y0) / 2, -.025), 'stone', .006)
        def coffer(x, y, w, d):
            for q in (-1, 1): b.box((w, .07, .05), (x, y + q * d / 2, -.41), 'oak', .012); b.box((.07, d, .05), (x + q * w / 2, y, -.41), 'oak', .012)
            b.torus(.085, .014, (x, y, -.395), 'brass', seg=28, res=8); b.cyl(.07, .01, (x, y, -.396), 'g_spot', seg=24)
        for i in range(9): coffer(-6.1 + i * 1.525, YB + 1.15, 1.25, 1.35)
        for s in (-1, 1):
            for i in range(11): coffer(s * (AX + 1.15), YB - .8 - i * 1.6, 1.35, 1.3)
        b.make('Architecture', (0, 0, z)); edge(f'Gallery_Edge_Back_{f}', 2 * AX, (0, YB, z), 0, ((2.42, 4.18),) if f == 1 else ()); [edge(f'Gallery_Edge_Side_{f}_{s}', YB - Y0, (s * AX, (YB + Y0) / 2, z), s * -PI / 2) for s in (-1, 1)]
    # --- колонны с каннелюрами на всю высоту
    b = Builder('Column'); H = 3 * FH; r = .19; V, F = [], []; seg = 96
    for z, k in ((.42, 0), (.50, 1), (H - .62, 1), (H - .54, 0)):
        for i in range(seg): a = 2 * PI * i / seg; q = r - .014 * k * max(0, math.sin(a * 16)) ** .7; V.append((q * math.cos(a), q * math.sin(a), z))
    for j in range(3): F += [[j * seg + i, j * seg + (i + 1) % seg, (j + 1) * seg + (i + 1) % seg, (j + 1) * seg + i] for i in range(seg)]
    b.raw(V, F, 'stone'); b.box((.56, .56, .16), (0, 0, .08), 'stone', .015); b.lathe([(0, .16), (.27, .16), (.285, .19), (.27, .225), (.235, .24), (.235, .27), (.25, .29), (.24, .325), (.21, .34), (.21, .42), (0, .42)], 'stone', seg=48); b.torus(.235, .014, (0, 0, .255), 'brass')
    for f in (1, 2): b.lathe([(.18, -.62), (.21, -.60), (.215, -.56), (.20, -.54), (.24, -.48), (.29, -.42), (.29, -.02), (.18, 0)], 'plaster', (0, 0, f * FH), seg=48); b.torus(.215, .012, (0, 0, f * FH - .58), 'brass')
    b.lathe([(.18, 0), (.21, .02), (.20, .08), (.26, .16), (.31, .22), (.31, .26), (0, .26)], 'plaster', (0, 0, H - .66), seg=48)
    c = b.make('Architecture', (-AX + .02, YB - .02, 0))
    for x, y in [(AX - .02, YB - .02), (-2.3, YB), (2.3, YB)] + [(s * AX, YB - BW * i) for s in (-1, 1) for i in (1, 2, 3)]: dup(c, (x, y, 0))
    # --- стеклянная крыша: фермы, прогоны, стёкла
    zr = 3 * FH + .9; b = Builder('Roof_Truss')
    for z, q in ((0, .09), (.62, .07)): b.box((2 * AX + .5, q, q), (0, 0, z), 'iron', .012)
    n = 12
    for i in range(n + 1):
        x = -AX + i * 2 * AX / n; b.box((.04, .04, .56), (x, 0, .31), 'iron', .006); b.box((.16, .11, .13), (x, 0, 0), 'iron', .012); [b.bolt((x + q * .045, -.056, 0), (PI / 2, 0, 0), .012) for q in (-1, 1)]
        if i < n: x2 = x + 2 * AX / n; b.tube([(x, 0, .0 if i % 2 else .60), (x2, 0, .60 if i % 2 else .0)], .020, 'iron', 1, 8)
    tr = b.make('Architecture', (0, Y0 + .4, zr)); [dup(tr, (0, Y0 + .4 + i * 2.27, zr)) for i in range(1, 9)]
    b = Builder('Roof_Glazing')
    for i in range(9): b.box((.055, YB - Y0 + .6, .09), (-AX + i * 2 * AX / 8, (YB + Y0) / 2, .70), 'iron', .008)
    for j in range(13): b.box((2 * AX, .035, .05), (0, Y0 + j * (YB - Y0) / 12, .72), 'iron', .006)
    for i in range(8):
        for j in range(12): b.raw([(-.62, -.74, 0), (.62, -.74, 0), (.62, .74, 0), (-.62, .74, 0)], [[0, 1, 2, 3]], 'glass', T(-AX + (i + .5) * 2 * AX / 8, Y0 + (j + .5) * (YB - Y0) / 12, .745))
    b.make('Architecture', (0, 0, zr)); b = Builder('Roof_Cornice')
    pr = [(.3, -.05), (0, -.05), (-.05, 0), (-.05, .25), (-.12, .32), (-.12, .55), (-.05, .62), (-.05, .85), (.3, .85)]; b.profile(pr, 2 * AX, 'plaster', (0, YB, 3 * FH)); [b.profile(pr, YB - Y0, 'plaster', (s * AX, (YB + Y0) / 2, 3 * FH), (0, 0, s * -PI / 2)) for s in (-1, 1)]; b.box((2 * AX - .1, .02, .03), (0, YB - .115, 3 * FH + .58), 'g_strip', .006); b.make('Architecture')
    # --- эскалатор: ступени с насечкой, гребёнка, стеклянные борта, поручень
    ex, y0, y1 = 3.3, 1.7, 8.75; run = y1 - y0; an = math.atan2(FH, run); st = Builder('Escalator_Step'); w = 1.02
    st.box((w, .40, .03), (0, 0, -.015), 'steel', .004); st.box((w, .03, .22), (0, -.19, -.12), 'steel', .006)
    for i in range(34): st.box((.012, .39, .010), (-w / 2 + .02 + i * (w - .04) / 33, 0, .003), 'steel', .0015, seg=1); st.box((.012, .010, .20), (-w / 2 + .02 + i * (w - .04) / 33, -.208, -.12), 'iron', .0015, seg=1)
    for q in (-1, 1): st.box((.035, .39, .012), (q * (w / 2 - .02), 0, .004), 'p1', .003)
    st.box((w, .035, .012), (0, -.18, .004), 'p1', .003); so = st.make('Architecture', (ex, y0, .24)); n = 18
    for i in range(1, n): k = i / n; dup(so, (ex, y0 + run * k, .02 + FH * k))
    so.location = (ex, y0 - .02, .012); b = Builder('Escalator_Body'); path = lambda dz: [(0, y0 - 1.0, dz), (0, y0 - .35, dz), (0, y0 + .25, dz + .12), (0, y1 - .25, FH + dz - .12), (0, y1 + .35, FH + dz), (0, y1 + .55, FH + dz)]
    L = math.hypot(run, FH); mid = (0, (y0 + y1) / 2, FH / 2)
    for s in (-1, 1):
        x = s * .64; b.box((.20, L + .5, .34), (x, mid[1], mid[2] - .02), 'steel', .03, (an, 0, 0)); b.box((.24, L + .4, .03), (x, mid[1], mid[2] + .16), 'brass', .01, (an, 0, 0)); b.box((.02, L, .025), (s * .533, mid[1], mid[2] + .09), 'g_strip', .005, (an, 0, 0)); b.box((.24, 1.1, .36), (x, y0 - .55, .17), 'steel', .03); b.box((.26, 1.12, .03), (x, y0 - .55, .355), 'brass', .01)
        c1, s1 = math.cos(an), math.sin(an); m = 6
        for i in range(m):
            k0, k1 = i / m + .004, (i + 1) / m - .004; q = lambda k, h: (x, y0 + run * k, FH * k + h); b.raw([q(k0, .20), q(k1, .20), q(k1, .98), q(k0, .98)], [[0, 1, 2, 3]], 'glass'); b.box((.05, .035, .05), q((i + 1) / m if i < m - 1 else .985, .22), 'chrome', .008)
        b.raw([(x, y0 - .95, .37), (x, y0, .37), (x, y0, 1.0), (x, y0 - .95, 1.0)], [[0, 1, 2, 3]], 'glass')
        h = [(x, y0 - .75, .42), (x, y0 - 1.05, .50), (x, y0 - 1.16, .74), (x, y0 - 1.02, .97), (x, y0 - .7, 1.03), (x, y0 - .1, 1.05), (x, y0 + .5, 1.05 + .30), (x, y0 + run * .5, 1.03 + FH * .5), (x, y1 - .5, FH + .74), (x, y1 + .05, FH + 1.03)]; b.tube(h, .042, 'rubber', 90, 14); b.tube([(p[0], p[1] + (.03 if i < 4 else 0), p[2] - .05 + (.09 if i < 2 else 0)) for i, p in enumerate(h)], .022, 'chrome', 90, 10)
    b.box((1.06, L, .20), (0, mid[1], mid[2] - .30), 'plaster', .02, (an, 0, 0)); b.box((1.30, L + .3, .05), (0, mid[1] + .1, mid[2] - .43), 'plaster', .015, (an, 0, 0)); b.box((1.05, .95, .02), (0, y0 - .68, .012), 'steel', .004); [b.box((1.0, .008, .006), (0, y0 - 1.1 + i * .04, .025), 'iron', .001, seg=1) for i in range(20)]
    for i in range(8): b.box((.10, .03, .03), (-.42 + i * .12, y0 - .21, .03), 'p1', .006) if i % 2 else None
    b.make('Architecture', (ex, 0, 0))
