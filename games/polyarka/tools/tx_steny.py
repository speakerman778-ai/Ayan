# Стены: conc, brick, plast, corr, prof
from tx_lib import *
from tx_zemlya import cracks


def pits(t, n, rmin, rmax, p=2.2, dens=.5):
    # поры: степенное распределение размеров; отдаёт глубину 0..1 и маску
    f1, _, idn = t.cells(n, n, .85, t.noise(.03, .004, .6) * rmax * .12, t.noise(.03, .004, .6) * rmax * .12)
    u = t.rnd(n * n, idn); R = np.where(u < dens, rmin + (rmax - rmin) * (u / dens) ** (p * 3), 1e-6)
    d = sat(1 - (f1 / R) ** 2)
    return np.sqrt(d) * R / rmax, ss(0, .35, d)


def conc():
    t = Tile(3, 1024, 2, 71); N = t.noise; r = t.r
    # щиты опалубки: 1.5 м по ширине, 1 м по высоте, внутри фанера/доска
    P, Q = 1.5, 1.0
    ix = (t.x // P).astype(int); iy = (t.y // Q).astype(int); pid = ix + 2 * iy
    off = r.normal(0, .0011, 6).astype(f32)[pid]; tone = r.normal(0, 1, 6).astype(f32)[pid]
    jx = np.abs((t.x + P / 2) % P - P / 2); jy = np.abs((t.y + Q / 2) % Q - Q / 2)
    wv = N(.3, .01, .7) * .0009; jd = np.minimum(jx, jy) + wv
    fin = np.exp(-(jd / .0028) ** 2) * ss(-.9, .8, N(.25, .01, .7))
    h = N(1.2, .15, 1.1) * .0012 + off + fin * .0022 + N(.03, .005, .5) * .00013
    h += N(.02, .003, .5, ax=1, ay=14) * .00012 * (tone > 0) # след фанеры
    p1, m1 = pits(t, 46, .0025, .013, 2.0, .55); p2, m2 = pits(t, 150, .0018, .0055, 1.4, .30)
    zone = .35 + .65 * ss(-.8, 1, N(.8, .1)); h -= p1 * .0065 * zone + p2 * .003 * zone
    pm = sat(m1 + m2 * .8) * zone
    # раковины у шва
    honey = ss(2.15, 3.1, N(.35, .012, .65) + 1.0 * np.exp(-(jy / .05) ** 2)); f1, f2, idn = t.cells(260, 260, .95, N(.03, .004, .6) * .003, N(.03, .004, .6) * .003)
    h -= honey * (.0015 + .0045 * ss(.002, .007, f1) * t.rnd(260 * 260, idn))
    # отверстия тяжей, заделанные раствором
    tx = np.abs((t.x + P / 2) % (P / 2) - P / 4 - 0) ; ty = np.abs(t.y % Q - Q / 2)
    td = np.sqrt((tx) ** 2 + ty ** 2); tie = ss(.0135, .0115, td + N(.03, .005) * .0006); ring = np.exp(-((td - .0135) / .002) ** 2)
    h -= tie * .009 + ring * .0008
    ck, _ = cracks(t, 2, .28, .0021); ck *= ss(.1, .7, N(1.4, .4)); h -= ck * .002
    c = col([.385, .375, .355], h)
    c *= (1 + .085 * N(.9, .03, .8) + .045 * N(.2, .01, .6) + .025 * N(.02, .003, .3) + tone * .035)[..., None]
    # потёки: из швов и тяжей вниз
    src = np.maximum(np.exp(-(jy / .004) ** 2) * ss(.35, 1.8, N(.11, .006, .4, ay=6)), tie * .9 + honey * .5)
    d1 = sat(t.drip(src, .30, .004) * 26) * (.55 + .45 * N(.05, .008, .6, ay=8)); d1 = sat(d1)
    d2 = ss(.7, 2.2, N(.16, .008, .6, ay=9) + .5 * N(1, .2)); d2 = d2 * ss(-.5, 1, N(1.2, .2))
    c = mixc(c, [.17, .162, .148], d1 * .5 + d2 * .3)
    wash = ss(1.1, 2.4, N(.13, .01, .6, ay=6) + .4 * N(.8, .1)); c = mixc(c, [.56, .555, .54], wash * .5)
    ru = sat(t.drip(tie * ss(.2, .8, N(.9, .4)), .16, .003) * 14); c = mixc(c, [.24, .135, .07], ru * .35)
    c = mixc(c, [.13, .125, .115], sat(pm * .72 + ck * .9 + ring * .5 + honey * .35))
    c *= t.ao(h, (.006, .03), 1.1)[..., None]
    ro = .82 + .05 * N(.4, .01, .6) - .1 * d2 - .12 * wash * .5
    save(t, 'conc', h, sat(c), ro, 215, 250, 1.15)


def brick():
    t = Tile(2, 1024, 2, 83); N = t.noise; r = t.r
    rows, H, L = 26, 2 / 26, .25; g = .0048
    X = t.x + N(.35, .012, .8) * .0011; Y = t.y + N(.35, .012, .8) * .0011
    ry = (Y // H).astype(int) % rows; v = Y % H
    head = (ry % 13 == 5) | (ry % 13 == 11)
    W = np.where(head, L / 2, L); sh = np.where(ry % 2 == 1, L / 2, 0) + np.where(head, L / 4, 0)
    jit = r.normal(0, .0022, (rows, 16)).astype(f32)
    u0 = X + sh; bx = (u0 // W).astype(int); nb = np.where(head, 16, 8); bx = bx % nb
    idn = ry * 16 + bx; u = u0 % W
    k = rows * 16; R = lambda s=1.: (r.standard_normal(k) * s).astype(f32)[idn]
    U = lambda: r.random(k).astype(f32)[idn]
    du = np.minimum(u - R(.0010), W - u + R(.0010)); dv = np.minimum(v - R(.0008), H - v + R(.0008))
    rad = .006; ex = np.maximum(rad + g - du, 0); ey = np.maximum(rad + g - dv, 0)
    d = rad - np.sqrt(ex * ex + ey * ey)                      # >0 внутри кирпича
    d = d + N(.03, .004, .7) * .0011 - ss(1.5, 2.3, N(.05, .006, .8)) * .006
    m = ss(-.0008, .0016, d)
    cu, cv = u / W - .5, v / H - .5
    face = R(.0009) + cu * R(.0022) + cv * R(.0013) + N(.09, .01, .8) * .0005 + N(.012, .003, .4) * .00018
    face -= np.maximum(N(.02, .004, .5) - 1.9, 0) * .0014 + ss(.7, 0, d / .005) * .0012
    # скол лица (мороз)
    sp = ss(.965, .975, U()) * ss(-.6, .4, N(.12, .01, .8)); face -= sp * (.005 + .0012 * N(.03, .005, .7))
    mor = -.0052 + N(.03, .003, .55) * .0005 - ss(.4, 1.8, N(.25, .02)) * .002
    h = lerp(mor, face, m)
    # цвет: глина с разным обжигом
    a, b, e = U(), U(), U()
    base = np.stack([.255 + .10 * a, .100 + .05 * a + .012 * b, .066 + .032 * a + .012 * b], -1) * (.78 + .36 * b)[..., None]
    base = mixc(base, [.150, .066, .052], ss(.80, 1.0, e) * .85); base = mixc(base, [.40, .215, .13], ss(.10, .05, e) * .7)
    fire = ss(.2, 1.6, N(.11, .02, .8, ax=1.5) + (U() - .5) * 1.2); base = mixc(base, [.11, .062, .052], fire * .34)
    base *= (1 + .09 * N(.03, .004, .5) + .06 * N(.008, .003, .2))[..., None]
    base = mixc(base, [.42, .20, .12], sp * .5)
    f1, _, i2 = t.cells(330, 330); s2 = t.rnd(330 * 330, i2); fl = ss(.0022, .001, f1) * (s2 > .93)
    base = mixc(base, [.45, .36, .27], fl * .5)
    mc = col([.315, .30, .275], h) * (1 + .10 * N(.2, .01, .6) + .10 * N(.008, .003, .2))[..., None]
    smear = ss(1.0, 1.9, N(.05, .006, .7) + ss(.012, 0, d) * 1.0) * m; base = mixc(base, [.33, .30, .27], smear * .4)
    c = lerp(mc, base, m[..., None])
    soot = ss(-.6, 2.4, N(.45, .02, .7, ay=2) + .5 * N(.1, .01, .6, ay=6)); c = mixc(c, [.075, .063, .055], soot * .36)
    efl = ss(.3, 3.0, N(.3, .015, .6) + .45 * N(.02, .004, .4)); c = mixc(c, [.50, .46, .43], efl * .34)
    c *= t.ao(h, (.004, .014), 1.25)[..., None]
    ro = .84 + .05 * N(.05, .005, .5) - .06 * m
    save(t, 'brick', h, sat(c), ro, 220, 250, 1.0)


def plast():
    t = Tile(3, 1024, 2, 97); N = t.noise
    # старая краска по штукатурке; низ чище не делаем: плитка крутится где угодно
    troweled = N(.5, .06, 1.1, ax=1.5) * .0011
    roll = N(.014, .005, .3) * .00007 + N(.06, .012, .6) * .00016
    under = troweled + N(.05, .004, .5) * .00035
    f1, f2, _ = t.cells(34, 34, .95, N(.12, .006, .8) * .016, N(.12, .006, .8) * .016); cd = f2 - f1
    zone = N(.42, .05, .75)
    craq = np.exp(-(cd / .0016) ** 2) * ss(.45, 1.2, zone)              # сетка трещин краски
    big, _ = cracks(t, 2, .30, .0022); big *= ss(-.2, .5, N(1.6, .5))
    # отслоение: там, где сетка и трещины; край по ячейкам
    pn = zone * .9 + .45 * N(.10, .008, .7) + 1.1 * np.exp(-(cd / .006) ** 2) * ss(.5, 1.3, zone) + big * .9
    peel = ss(2.15, 2.22, pn); deep = ss(3.0, 3.1, pn)
    curl = t.blur(peel, .008) * (1 - peel)
    h = lerp(under + .0007 + roll + curl * .0016, under, peel) - craq * .0006 * (1 - peel) - big * .0016 - deep * .0022
    c = col([.665, .66, .645], h)
    c *= (1 + .035 * N(1.1, .06, .8) + .018 * N(.15, .01, .6) + .01 * N(.012, .004, .3))[..., None]
    pl = mixc(col([.47, .46, .435], h), [.34, .31, .275], deep) * (1 + .09 * N(.09, .006, .6))[..., None]
    c = lerp(c, pl, peel[..., None])
    st = N(.085, .006, .5, ay=14); st2 = N(.35, .03, .8, ay=5); run = ss(.4, 2.3, st * .75 + st2 * .75)
    src = sat(peel * .5 + big * .6); run2 = sat(t.drip(src, .22, .003) * 7) * (.6 + .4 * st)
    c = mixc(c, [.235, .22, .195], run * .36 + sat(run2) * .26)
    ru = sat(t.drip(deep, .12, .003) * 9); c = mixc(c, [.33, .20, .11], ru * .25)
    c = mixc(c, [.30, .285, .26], ss(.4, 2.6, N(.9, .02, .7)) * .28)
    c = mixc(c, [.15, .14, .125], sat(craq * .55 + big * .8 + ss(.15, .9, t.cav(h, .004) * 2600) * .10))
    scr = t.scratches(60, (.03, .3), (.0015, .003), v=(.1, .7)); c = mixc(c, [.48, .465, .44], scr * .5); h -= scr * .0002
    c *= t.ao(h, (.004,), 1.0)[..., None]
    ro = lerp(.56 + .06 * N(.3, .01, .6), .88, peel) + run * .12
    save(t, 'plast', h, sat(c), ro, 200, 240, 1.25)


def rustc(t):
    # цвет ржавчины: от рыжей пудры до тёмной окалины
    a = sat(.5 + .28 * t.noise(.12, .006, .6)); b = sat(.5 + .3 * t.noise(.03, .004, .4))
    c = lerp(np.array([.105, .040, .020], f32), np.array([.33, .125, .042], f32), a[..., None])
    return c * (.65 + .7 * b)[..., None]


def metal_paint(t, h0, edge, base, chips=1., runs=1., drop=.35, seedk=0, pore=.0):
    # общая отделка: краска, сколы на рёбрах, ржавчина и её потёки. edge 0..1 — выступы
    N = t.noise; s = t.m
    n1 = N(s * .13, s * .005, .45); n2 = N(s * .06, s * .003, .4)
    chip = ss(2.12, 2.26, n1 * .62 + n2 * .55 + edge * .75 * chips + .15 * N(s * .5, s * .1))
    halo = ss(1.45, 2.25, n1 * .62 + n2 * .45 + edge * .7 * chips) 
    scr = t.scratches(int(70 * chips), (.02 * s, .3 * s), (s / 1024, s / 420), 1.57 if False else 0, .5, .05, (.2, 1))
    scd = ss(.6, .9, scr)
    bare = np.maximum(chip, scd * .8)
    c = col(base, h0); c *= (1 + .035 * N(s * .5, s * .04, .8) + .02 * N(s * .02, s * .004, .3))[..., None]
    c = mixc(c, [base[0] * 1.13, base[1] * 1.13, base[2] * 1.12], scr * .5 * (1 - scd))
    grime = ss(-.2, 2.2, N(s * .12, s * .006, .6, ay=10) * .7 + N(s * .4, s * .05, .8, ay=3) * .7)
    c = mixc(c, [.23, .22, .20], grime * .30)
    run = sat(t.drip(bare, drop * s * .3, s * .002) * 9) * (.55 + .45 * N(s * .03, s * .004, .5, ay=10)) * runs
    c = mixc(c, [.33, .165, .075], sat(run) * .62); c = mixc(c, [.40, .235, .125], halo * (1 - chip) * .28)
    c = lerp(c, rustc(t), sat(bare * 1.05)[..., None])
    h = h0 - chip * .00035 * s / 2 - scr * .00008 + chip * N(s * .01, s * .003, .4) * .00012 + N(s * .012, s * .004, .4) * .00002 * s
    ro = .46 + .05 * N(s * .3, s * .01, .6) + grime * .16; ro = lerp(ro, .84, bare); ro = ro + sat(run) * .15 - scr * .06
    return h, c, ro, bare


def rib(x, pitch, fl, ft, depth, rad):
    # трапеция: низ fl, верх ft (доли шага), мягкие гибы
    k = 24; q = (np.arange(4096) + .5) / 4096
    sl = (1 - fl - ft) / 2; y = np.interp(q, [0, fl / 2, fl / 2 + sl, fl / 2 + sl + ft, 1 - fl / 2, 1], [0, 0, 1, 1, 0, 0])
    y = nd.gaussian_filter1d(y, rad / pitch * 4096, mode='wrap')
    return np.interp((x / pitch) % 1, q, y, period=1).astype(f32) * depth


def corr():
    t = Tile(2, 512, 4, 101); N = t.noise; P = 2 / 7
    dent = N(.45, .15, 1.2) * .0022
    pr = rib(t.x + N(1, .5) * .0008, P, .25, .25, .036, .004)
    e = np.gradient(rib(np.arange(t.n) * t.px, P, .25, .25, .036, .004), t.px); cu = -np.gradient(e, t.px)
    edge = np.broadcast_to(sat(nd.gaussian_filter1d(cu, 4, mode='wrap') / 90)[None, :], pr.shape)
    # бамп слабее настоящего: крупную форму движок часто строит сам
    h, c, ro, _ = metal_paint(t, pr + dent, edge * (.6 + .5 * N(.3, .02)), [.60, .60, .595], 1.0, 1.0)
    c *= (1 - .34 * ss(.018, 0, pr + N(.2, .03, ay=4) * .002))[..., None]
    save(t, 'corr', h, sat(c), ro, 62, 62, 1.0)


def prof():
    t = Tile(1.5, 512, 4, 103); N = t.noise; P = 1.5 / 11
    pr = rib(t.x, P, .52, .24, .018, .0022) + rib(t.x + P / 2, P / 2, .8, .1, 0, .001)
    small = np.exp(-(((t.x % P) - P * .06) / .003) ** 2) + np.exp(-(((t.x % P) - P * .94) / .003) ** 2); pr = pr + small * .0011
    # саморезы с шайбой: два ряда
    sc = np.zeros_like(pr); ring = sc.copy()
    X = (t.x + P * 1) % (P * 2) - P; 
    for y0, o in ((.33, 0), (1.08, P)):
        X = (t.x + o + P) % (P * 2) - P; d = np.sqrt(X ** 2 + (t.y - y0) ** 2)
        sc = np.maximum(sc, ss(.0055, .0045, d)); ring = np.maximum(ring, ss(.0092, .008, d))
    e = np.gradient(rib(np.arange(t.n) * t.px, P, .52, .24, .018, .0022), t.px); cu = -np.gradient(e, t.px)
    edge = np.broadcast_to(sat(nd.gaussian_filter1d(cu, 4, mode='wrap') / 160)[None, :], pr.shape)
    h, c, ro, _ = metal_paint(t, pr + N(.4, .1, 1.1) * .0009, edge * (.5 + .4 * N(.3, .02)), [.61, .61, .605], .75, .8)
    # нахлёст листов
    lap = (t.x - P * 2.62) % 1.5; c *= (1 - .5 * np.exp(-(lap / .0035) ** 2) - .5 * np.exp(-((1.5 - lap) / .001) ** 2))[..., None]; h += .0012 * ss(.16, 0, lap)
    h += ring * .002 + sc * .0042; c = mixc(c, [.05, .05, .05], (ring - sc) * .75); c = mixc(c, [.42, .42, .41], sc * .7)
    ru = sat(t.drip(ring, .10, .002) * 5) * (.5 + .5 * N(.02, .004, .5, ay=8)); c = mixc(c, [.34, .19, .095], sat(ru) * .4 * (1 - ring))
    c *= (1 - .26 * ss(.007, 0, pr))[..., None]
    save(t, 'prof', h, sat(c), ro, 60, 62, 1.0)


ALL = dict(conc=conc, brick=brick, plast=plast, corr=corr, prof=prof)
if __name__ == '__main__':
    import sys
    for k in sys.argv[1:] or ALL: ALL[k]()
