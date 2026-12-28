# Мелкие материалы: wood, steel, rust, cloth, leather, gunm, polymer, bark, det
from tx_lib import *
from tx_steny import metal_paint, rustc


def wood():
    t = Tile(1.2, 512, 4, 131); N = t.noise; r = t.r
    B = 8; W = 1.2 / B; k = np.minimum((t.y / W).astype(int), B - 1); v = t.y - (k + .5) * W; R = lambda a=1.: (r.standard_normal(B) * a).astype(f32)[k]
    # бревно: доска вырезана из колец. z — смещение от сердцевины
    z0 = r.uniform(.012, .075, B).astype(f32)[k]; y0 = r.uniform(-.05, .05, B).astype(f32)[k]
    meand = np.zeros_like(t.x); lift = meand.copy()
    for i in range(B):                                   # своё плавное искривление каждой доске
        s0 = int(i * t.n / B); w1 = t.blur(N(1.3, .25, 1, ay=30), .01); q = slice(s0, s0 + t.n // B + 1)
        meand[q] = np.roll(w1, r.integers(t.n), 1)[q] * .009; lift[q] = np.roll(w1, r.integers(t.n), 1)[q] * .013
    yy = v + y0 + meand; zz = z0 + lift
    # сучки: кольца огибают
    knot = np.zeros_like(t.x); kr = knot.copy(); bend = knot.copy()
    for _ in range(9):
        i = r.integers(B); cx = r.random() * 1.2; cy = (i + r.uniform(.25, .75)) * W; rr = r.uniform(.006, .015)
        dx = (t.x - cx + .6) % 1.2 - .6; dy = t.y - cy; inb = k == i
        d = np.sqrt((dx * .75) ** 2 + dy ** 2) / rr
        bend += np.exp(-(np.sqrt((dx * .33) ** 2 + dy ** 2) / (rr * 1.5)) ** 2) * rr * 1.5 * inb * np.tanh(dy / rr * 2)
        m = ss(1.1, .92, d) * inb; knot = np.maximum(knot, m); kr = np.where(m > .02, d, kr)
    rad = np.sqrt((yy - bend) ** 2 + zz ** 2) + N(.25, .02, .6, ax=12) * .0005
    step = .0052; ph = rad / step; ph = ph + .25 * np.sin(ph * .9 + R(3)); f = ph % 1
    ring = f ** 2.6 * ss(1, .93, f)                       # ранняя светлая -> поздняя тёмная
    fib = N(.05, .0012, .25, ax=30); fib2 = N(.02, .002, .3, ax=14)
    pore = np.maximum(N(.01, .0015, .2, ax=22) - 1.5, 0)
    crack = ss(2.75, 3.3, N(.035, .0014, .4, ax=34) + .5 * N(.5, .1))
    gap = W / 2 - np.abs(v) + N(.3, .01, .7, ax=3) * .0006
    g = ss(.0026, .0016, gap); ed = ss(.008, .002, gap)
    h = R(.0010) + v * R(.006) + ring * .00022 + fib * .00007 - pore * .00012 - crack * .0014 + knot * .0005 - ed ** 2 * .0016 - g * .008
    saw = N(.012, .002, .3, ay=20) * .00005; h += saw * (R() > 0)
    t1 = r.random(B).astype(f32)[k]; t2 = r.random(B).astype(f32)[k]
    c = np.stack([.40 + .09 * t1, .265 + .06 * t1 + .02 * t2, .145 + .035 * t1 + .03 * t2], -1) * (.80 + .3 * t2)[..., None]
    c = mixc(c, [.235, .125, .055], ring * .68)
    c *= (1 + .09 * fib + .05 * fib2 + .05 * N(.4, .03, .7, ax=4))[..., None]
    c = mixc(c, [.13, .062, .030], knot * (.55 + .4 * sat(.5 + .5 * np.sin(kr * 12)) * (kr < .97)) ); c = mixc(c, [.05, .028, .016], ss(.80, 1, kr) * knot * .8)
    grey = ss(-.6, 1.8, N(.5, .02, .7, ax=3) + R(.5)); c = mixc(c, [.27, .245, .215], grey * .42)   # выцветшее дерево
    dirt = ss(.2, 2.4, N(.3, .008, .6)); c = mixc(c, [.12, .095, .07], dirt * .32 + ed * .30)
    # гвозди по два на доску у двух опор
    nl = np.zeros_like(t.x); st = nl.copy()
    for i in range(B):
        for x in (.075, .675):
            for dy in (-.28, .28):
                cx = x + r.normal(0, .004); cy = (i + .5 + dy) * W + r.normal(0, .003)
                d = np.sqrt((t.x - cx) ** 2 + (t.y - cy) ** 2); nl = np.maximum(nl, ss(.0043, .0034, d))
                st = np.maximum(st, np.exp(-(np.sqrt(((t.x - cx) * .35) ** 2 + (t.y - cy) ** 2) / .0045) ** 2) * r.uniform(.3, 1))
    c = mixc(c, [.075, .045, .028], sat(st + .2 * fib * st) * .75); c = mixc(c, [.17, .115, .085], nl * .85)
    h = h * (1 - nl) + nl * (-.0006)
    c = mixc(c, [.02, .014, .009], sat(g + crack * .85 + pore * .16))
    ro = .74 + .05 * fib - .05 * ring - nl * .2 + dirt * .06
    save(t, 'wood', h, sat(c), ro, 64, 66, 1.35)


def steel():
    t = Tile(2, 512, 4, 137); N = t.noise
    h0 = N(.6, .12, 1.2) * .0008 + N(.014, .006, .3) * .00005
    h, c, ro, _ = metal_paint(t, h0, np.zeros_like(h0) + .12, [.61, .61, .605], 1.0, .8)
    save(t, 'steel', h, sat(c), ro, 58, 58, 1.6)


def rust():
    t = Tile(2, 512, 4, 139); N = t.noise
    a = N(.25, .008, .6); b = N(.05, .004, .45); fl = N(.12, .006, .6)
    pl = ss(.35, .45, fl) + ss(1.2, 1.3, fl); pit = np.maximum(N(.018, .004, .4) - 1.3, 0)
    h = a * .0004 + b * .00035 + pl * .0009 - pit * .0011 + N(.008, .003, .3) * .00012
    c = lerp(np.array([.085, .040, .027], f32), np.array([.235, .100, .046], f32), sat(.45 + .22 * a + .2 * b + .16 * N(.7, .1))[..., None])
    c = mixc(c, [.33, .165, .072], ss(.6, 2.2, N(.07, .004, .4) + .4 * N(.4, .05)) * .55)
    c = mixc(c, [.055, .034, .028], ss(.4, 1.8, N(.16, .008, .6)) * .55 + sat(pit * .6) * .5)
    run = ss(.6, 2.2, N(.09, .005, .5, ay=12)); c = mixc(c, [.20, .078, .032], run * .4)
    c *= (1 + .10 * N(.012, .003, .3))[..., None]; c *= t.ao(h, (.006,), 1.2)[..., None]
    save(t, 'rust', h, sat(c), .86 + .05 * b - .1 * ss(.4, 1.8, a), 66, 66, 1.3)


def cloth():
    t = Tile(.6, 512, 4, 149); N = t.noise
    # саржа + рипстоп-сетка + складки
    p = .6 / 170; X = t.x + N(.12, .01, .8) * .0009; Y = t.y + N(.12, .01, .8) * .0009
    wa = np.abs(np.sin(np.pi * X / p)); we = np.abs(np.sin(np.pi * Y / p)); ck = np.sin(np.pi * X / p) * np.sin(np.pi * Y / p) > 0
    ck = (((X // p) + (Y // p)) % 2 == 0)
    weave = np.where(ck, wa * (.55 + .45 * we), we * (.55 + .45 * wa)); yarn = np.where(ck, N(.02, .0015, .3, ay=14), N(.02, .0015, .3, ax=14))
    q = .6 / 60 * 1.0; rx = np.abs((X + q / 2) % q - q / 2); rq = np.abs((Y + q / 2) % q - q / 2); rip = np.maximum(np.exp(-(rx / .0009) ** 2), np.exp(-(rq / .0009) ** 2))
    f = N(.20, .02, 1.1, ax=1.6); fw = t.warp(f, N(.3, .05, 1) * .02, N(.3, .05, 1) * .02)
    fold = 1 - np.abs(fw) / 1.2; fold = np.sign(fold) * np.abs(fold) ** 1.3
    crease = np.maximum(N(.07, .006, .8), 0)
    h = fold * .0026 + crease * .0007 + weave * .00042 + rip * .00038 + N(.03, .004, .6) * .00016
    c = col([.42, .42, .415], h)
    n1, n2 = N(.17, .012, .75, ax=1.3), N(.13, .012, .75, ax=1.3)
    c *= (1 + .13 * (ss(.35, .45, n1) - .35) - .13 * (ss(.5, .6, n2) - .3))[..., None]
    c *= (.80 + .24 * weave + .05 * yarn + .05 * rip)[..., None]
    c *= (1 + .035 * N(.25, .02, .6))[..., None]; c = mixc(c, [.52, .52, .51], ss(.8, 1.3, fold + crease * .3) * .25)
    c *= t.ao(h, (.012,), .8)[..., None]
    save(t, 'cloth', h, sat(c), .88 - .05 * weave, 62, 66, 1.0)


def leather():
    t = Tile(.4, 256, 6, 151); N = t.noise
    dx, dy = N(.03, .003, .7) * .0014, N(.03, .003, .7) * .0014
    f1, f2, i = t.cells(72, 72, .95, dx, dy); g = ss(0, .0022, f2 - f1)
    g1, g2, _ = t.cells(9, 9, .95, dx * 5, dy * 5); w = np.exp(-((g2 - g1) / .0018) ** 2) * ss(-.3, 1, N(.12, .02))
    h = g * .00055 + t.rnd(72 * 72, i) * .00012 - w * .0008 + N(.1, .01, 1) * .0012
    wear = ss(.2, 2, N(.12, .004, .6) + g * .5)
    c = col([.30, .295, .285], h); c = mixc(c, [.50, .485, .46], wear * .4); c = mixc(c, [.10, .095, .09], (1 - g) * .6 + w * .5)
    c *= (1 + .05 * N(.06, .003, .5))[..., None]
    save(t, 'leather', h, sat(c), .58 - .14 * wear + .16 * (1 - g), 20, 24, 1.0)


def gunm():
    t = Tile(.3, 256, 6, 157); N = t.noise
    mic = N(.004, .0008, .2) ; br = N(.02, .001, .3, ax=18)
    scr = t.scratches(150, (.008, .09), (.0002, .0007), 0, .6, .06, (.1, .9))
    wear = ss(.4, 3.4, N(.05, .0012, .25) + .5 * N(.12, .02, .8) + scr * .8)
    h = mic * .000009 + br * .000006 - scr * .00005 + N(.05, .01, .9) * .00004
    c = col([.105, .108, .115], h); c *= (1 + .06 * N(.08, .004, .6) + .03 * br)[..., None]
    c = mixc(c, [.36, .355, .345], wear * .24 + scr * .36); c = mixc(c, [.06, .058, .056], ss(.6, 2.2, N(.05, .003, .6)) * .35)
    ro = .42 + .06 * N(.06, .003, .6) + .03 * mic - .10 * wear + scr * .05
    save(t, 'gunm', h, sat(c), ro, 20, 24, 1.0)


def polymer():
    t = Tile(.2, 256, 6, 163); N = t.noise
    f1, f2, i = t.cells(120, 120, .9, N(.01, .001, .5) * .0004, N(.01, .001, .5) * .0004); g = ss(0, .0009, f2 - f1)
    h = g * .00016 * (.6 + .6 * t.rnd(120 * 120, i)) + N(.05, .008, .9) * .00005
    scr = t.scratches(40, (.005, .05), (.0002, .0005), 0, 3.1, .06, (.1, .7)); h -= scr * .00005
    sh = ss(.4, 2.2, N(.06, .003, .6))
    c = col([.20, .20, .202], h); c *= (.84 + .16 * g + .035 * N(.05, .003, .5))[..., None]; c = mixc(c, [.33, .33, .325], scr * .4 + sh * .08)
    c = mixc(c, [.26, .25, .235], ss(.6, 2.4, N(.04, .002, .5)) * (1 - g) * .5)
    save(t, 'polymer', h, sat(c), .66 - .17 * sh + .05 * (1 - g), 18, 24, 1.0)


def bark():
    t = Tile(1, 256, 6, 167); N = t.noise; r = t.r
    # берёста: ствол вертикально, чечевички поперёк
    X, Y = t.x + N(.2, .02, .8) * .004, t.y + N(.2, .02, .8) * .006
    len_ = np.zeros_like(t.x)
    for _ in range(210):
        cx, cy = r.random(2); l = r.uniform(.010, .05) * (1 if r.random() < .86 else 2.6); th = r.uniform(.0016, .0042)
        dx = np.abs((X - cx + .5) % 1 - .5); dy = np.abs((Y - cy + .5) % 1 - .5)
        len_ = np.maximum(len_, ss(1.15, .75, np.sqrt((dx / l) ** 2 + (dy / th) ** 2)) * r.uniform(.45, 1))
    band = N(.10, .004, .6, ax=7); peel = ss(1.25, 1.33, band + .35 * N(.03, .004, .5, ax=3)); lip = np.exp(-((band + .0 - 1.25) / .12) ** 2)
    rough = ss(1.72, 1.95, N(.30, .02, .9, ax=1.8) + .22 * N(.03, .004, .5, ay=2))
    ridge = np.abs(N(.035, .004, .7, ay=2.5))
    h = N(.3, .05, 1.1) * .0016 + band * .00025 - peel * .0007 + len_ * .0011 + rough * (.0035 * ridge - .001) + N(.02, .003, .5, ax=6) * .00012
    c = col([.66, .64, .605], h); c *= (1 + .05 * N(.15, .01, .6, ax=6) + .035 * N(.02, .003, .4, ax=8))[..., None]
    c = mixc(c, [.50, .36, .255], peel * .62); c = mixc(c, [.40, .385, .36], ss(.2, 2.2, N(.25, .02, .7, ay=2)) * .5)
    c = mixc(c, [.055, .045, .040], len_ * .85); c = mixc(c, [.075, .062, .052], rough * .93); c = mixc(c, [.21, .185, .16], rough * ss(.8, 1.8, ridge) * .6)
    save(t, 'bark', h, sat(c), .66 + .22 * rough + .1 * len_ - .05 * peel, 26, 28, 1.2)


def det():
    t = Tile(.5, 256, 4, 173)
    a = .5 * t.noise(.03, .002, .25) + .8 * t.noise(.008, .0022, .1); a = down(a, t.over); a = np.clip(a / a.std() * .11 + .5, 0, 1); a += .5 - a.mean()
    im = np.clip(np.round(a * 255 + t.r.random(a.shape) - .5), 0, 255).astype(np.uint8)
    print('det', webp(np.stack([im] * 3, -1), f'{OUT}/tx_det.webp', 26))


ALL = dict(wood=wood, steel=steel, rust=rust, cloth=cloth, leather=leather, gunm=gunm, polymer=polymer, bark=bark, det=det)
if __name__ == '__main__':
    import sys
    for k in sys.argv[1:] or ALL: ALL[k]()
