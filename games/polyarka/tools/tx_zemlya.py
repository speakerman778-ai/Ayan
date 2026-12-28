# Земля: snow, snowt, asph, floor
from tx_lib import *


def snow():
    t = Tile(4, 1024, 2, 11); N = t.noise
    # наст: пологие надувы + ветровая рябь с крутым подветренным боком + корка-чешуя
    big = N(1.6, .25, 1.2, ax=1.6) * .014
    wx, wy = N(.9, .1, 1) * .05, N(.9, .1, 1) * .05
    r = t.warp(N(.16, .05, 1.1, ay=3.2), wx, wy)
    r = t.warp(r, r * .018, 0)                       # заострить гребни по ветру
    patch = ss(-.6, .9, N(1.3, .3))
    h = big + r * .0032 * (.35 + .65 * patch)
    z = t.warp(N(.55, .02, .9, ax=2.6), wx * .6, wy * .6)  # пластины корки
    for k, v in enumerate((-.7, .15, .9)):
        e = N(.05, .006, .6) * .1
        h += .0026 * ss(v - .035, v + .035, z + e) * (.4 + .6 * patch)
    crumb = np.maximum(N(.03, .006, .5) - 1.1, 0)
    h += crumb * .0016 * (1 - patch * .6)
    h += N(.012, .003, .3) * .00042
    cav = sat(.5 + t.cav(h, .05) * 70)
    c = col([.845, .862, .885], h)
    c = mixc(c, [.69, .755, .84], cav * .5)
    c *= (1 + .012 * N(.5, .05) + .012 * N(.01, .003, .2))[..., None]
    sp = t.r.random(h.shape) > .9965                   # искры: повёрнутые кристаллы
    ro = .74 + .07 * N(.2, .01, .4) * .5 - .12 * patch
    ro = np.where(nd.binary_dilation(sp), .3, ro)
    j = np.where(sp, 1, 0) * .7
    tx = nd.maximum_filter(j, 2) * t.r.uniform(-1, 1, h.shape); ty = nd.maximum_filter(j, 2) * t.r.uniform(-1, 1, h.shape)
    save(t, 'snow', h, sat(c), ro, 150, 250, 1.0, (tx.astype(f32) * .5, ty.astype(f32) * .5))


def stamp_sole(L=.3, W=.112, px=.002):
    # подошва: рельеф протектора, носок вверх (−Y картинки)
    q = 3; n = int((L + .06) / px * q); a = (np.arange(n) + .5) * px / q - (L + .06) / 2
    x, y = np.meshgrid(a, a); y = -y
    v = y / L + .5                                      # 0 пятка .. 1 носок
    w = W / 2 * np.interp(v, [0, .06, .15, .3, .42, .6, .72, .86, .96, 1], [.35, .66, .74, .7, .66, .88, 1, .9, .5, .1])
    cx = .009 * np.sin((v - .3) * 3.0)
    d = np.minimum(w - np.abs(x - cx), np.minimum(y + L / 2, L / 2 - y))
    m = ss(-.0015, .0025, d)
    zig = np.abs(((x / .03) % 1) - .5) * .014
    lug = ss(.18, .32, np.abs(((y + zig) / .021) % 1 - .5))
    rim = ss(.011, .008, d)
    lug = np.maximum(lug, rim * .8); lug = np.where((v > .33) & (v < .43), .25, lug)
    k = nd.zoom
    return down(m[:n // q * q, :n // q * q], q).astype(f32), down(lug[:n // q * q, :n // q * q], q).astype(f32)


def put_steps(t, h, steps, depth):
    m, lug = stamp_sole(px=t.px); n = t.n
    base = t.blur(h, .09); trod = np.zeros_like(h)
    for x, y, a, mir, k in steps:
        M = nd.rotate(m[:, ::-1] if mir else m, a, order=1, reshape=True); G = nd.rotate(lug[:, ::-1] if mir else lug, a, order=1, reshape=True)
        M = sat(M); s = M.shape[0]
        iy = (int(y / t.px) + np.arange(s)) % n; ix = (int(x / t.px) + np.arange(s)) % n; I = np.ix_(iy, ix)
        rim = sat(nd.gaussian_filter(M, .012 / t.px) * 1.6) * (1 - M)
        old = h[I]; fl = base[I] - depth * k + .0055 * k * (1 - G)
        h[I] = old * (1 - M) + (fl * .8 + old * .2 - depth * .2) * M + rim * .004 * k
        trod[I] = np.maximum(trod[I] * (1 - M * .7), M)
    return h, trod


def snowt():
    t = Tile(4, 1024, 2, 23); N = t.noise; r = t.r
    h = N(.7, .08, 1.1) * .010 + N(.14, .03, .9) * .0028 + N(.03, .006, .6) * .0006
    # две старые колеи (вдоль Y), извилистые, местами затёртые
    wob = t.blur(N(3, 1.2, 1, ax=60), .02) * .10
    ruts = np.zeros_like(h)
    for x0, kk in ((.95, .55), (2.55, 1)):
        d = (t.x + wob - x0 + 2) % 4 - 2
        b = ss(.17, .10, np.abs(d)) ; b = b * kk * ss(-1.6, .4, N(.9, .06)); ruts = np.maximum(ruts, b)
        tr = ss(.2, .34, np.abs(((t.y + np.abs(d) * .7 + wob) / (4 / 60)) % 1 - .5)) * ss(.02, .03, np.abs(np.abs(d) - .055))
        fade = sat(.55 + .5 * N(.6, .1))
        h += -b * .014 + b * tr * .007 * fade + .007 * np.exp(-((np.abs(d) - .19) / .035) ** 2) * (.6 + .4 * N(.12, .02))
    st = []
    for _ in range(34):                                  # цепочки шагов
        x, y = r.random(2) * 4; a = r.uniform(0, 360); q = np.radians(a)
        f = np.array([-np.sin(q), -np.cos(q)]); s = np.array([np.cos(q), -np.sin(q)])
        for i in range(r.integers(3, 6)):
            p = np.array([x, y]) + f * i * .68 + s * (.09 if i % 2 else -.09) + r.normal(0, .02, 2)
            st.append((p[0] % 4, p[1] % 4, a + r.normal(0, 6) + (-5 if i % 2 else 5), i % 2, r.uniform(.45, 1)))
    r.shuffle(st)
    h, trod = put_steps(t, h, st, .013)
    # комки и крошка
    f1, _, idn = t.cells(130, 130, dx=N(.05, .005) * .003, dy=N(.05, .005) * .003)
    sz = t.rnd(130 * 130, idn); R = .003 + .011 * np.maximum(sz - .72, 0) / .28
    lump = np.sqrt(np.maximum(1 - (f1 / R) ** 2, 0)) * R * .7 * (sz > .72) * (1 - ruts * .7)
    h = h + lump + N(.02, .004, .4) * .0009
    pack = sat(trod * .75 + ruts * .8)
    cav = sat(.45 + t.cav(h, .03) * 60)
    dirt = sat(.02 + .13 * N(.5, .02, .6) + .30 * ruts + .16 * trod + cav * .30)
    c = col([.74, .755, .775], h)
    c = mixc(c, [.60, .66, .73], sat(cav * .7))          # сжатый снег: холоднее
    c = mixc(c, [.35, .325, .29], dirt * .62)
    c = mixc(c, [.80, .815, .83], sat(lump * 220) * .55)
    f1, _, idn = t.cells(260, 260); sz = t.rnd(260 * 260, idn)   # песок
    g = (f1 < .0012 + .0035 * np.maximum(sz - .93, 0) / .07) * (sz > .93) * (N(.8, .1) + ruts * 1.4 > .25)
    g = t.blur(g.astype(f32), .0008); c = mixc(c, [.15, .125, .10], g * .85); h += g * .0012
    c *= (1 + .035 * N(.02, .004, .3) + .025 * N(.7, .1))[..., None]
    ro = .72 - .3 * pack * ss(-.2, 1.4, N(.5, .03)) + .05 * N(.02, .004, .3)
    save(t, 'snowt', h, sat(c), ro, 220, 270, 1.0)


def cracks(t, nx, warp=.12, w=.004, seed_noise=None):
    N = t.noise
    dx, dy = N(.8, .008, .75) * warp, N(.8, .008, .75) * warp
    f1, f2, _ = t.cells(nx, nx, .95, dx, dy)
    d = f2 - f1
    return np.exp(-(d / w) ** 2), d


def asph():
    t = Tile(4, 1024, 2, 37); N = t.noise
    # щебень
    k = 520; f1, f2, idn = t.cells(k, k, .95); a = t.rnd(k * k, idn); b = t.rnd(k * k, idn)
    st = ss(0, .0035, f2 - f1) * (a > .3)
    worn = ss(-.5, 1.1, N(1.2, .1))
    h = st * (.0007 + .0011 * b) * (.55 + .6 * worn) + N(1.7, .3, 1.2) * .006 + N(.12, .01, .7) * .0006
    # заплата с ровной кромкой и битумным швом
    X, Y = t.x + N(.6, .02) * .008, t.y + N(.6, .02) * .008
    def rect(x0, x1, y0, y1): return np.minimum(np.minimum(X - x0, x1 - X), np.minimum(Y - y0, y1 - Y))
    dp = np.maximum(rect(.55, 1.75, 2.2, 3.05), rect(2.75, 3.35, .5, 1.75))
    pat = ss(-.003, .003, dp); seam = np.exp(-(dp / .013) ** 2)
    h = h + pat * (.0035 - st * .0006)
    # трещины
    c1, _ = cracks(t, 3, .16, .0045); c1 *= ss(-.7, .2, N(1.3, .3)) * (1 - pat * .9)
    c2, _ = cracks(t, 22, .03, .0028); c2 *= ss(.75, 1.5, N(1.4, .25)) * (1 - pat)
    ck = sat(np.maximum(c1, c2 * .9)); h -= ck * .006
    seal = t.blur(np.maximum(c1 - .3, 0) * ss(.5, .9, N(1.5, .5)), .012) * 2.6; seal = ss(.12, .3, seal + .06 * N(.05, .01))
    h = h * (1 - seal * .6) + seal * .0016
    # цвет сухого
    c = col([.082, .081, .080], h)
    stone = np.stack([.13 + .10 * b, .125 + .095 * b, .12 + .085 * b], -1)
    c = c + (stone - c) * (st * (.18 + .5 * worn) * (a > .45))[..., None]
    c *= (1 + .10 * N(1.0, .05, .8))[..., None]
    c = mixc(c, [.05, .05, .052], pat * .6)
    c = mixc(c, [.022, .022, .023], sat(ck * .9 + seam * .75 + seal * .85))
    dust = sat(.35 + t.cav(h, .02) * 260) * ss(-.4, 1, N(.9, .03)); c = mixc(c, [.17, .16, .145], dust * .32)
    # вода: по низинам; слякоть: каша со снегом
    lvl = .8 * N(.8, .06, .8) + .35 * N(.16, .02, .7) + t.cav(h, .012) * -260
    wet = ss(.9, -.7, lvl); pud = ss(-1.45, -1.95, lvl)
    lump = N(.05, .006, .6); lump2 = N(.14, .03, .9)
    sl = .8 * N(.6, .04, .75, ay=1.8) + .30 * N(.10, .012, .6) + .16 * lvl - .12 * st
    slush = ss(1.0, 2.0, sl) * .9; thin = ss(-.1, 1.5, sl) * (.75 + .25 * lump)
    h = h * (1 - pud * .93) + pud * t.blur(h, .05) * .9
    h = h + ss(1.1, 2.3, sl) * .011 + slush * (.0012 * lump + .003 * lump2) + N(.012, .003, .3) * .0002 * (1 - pud)
    c *= (1 - .48 * wet)[..., None]; c = mixc(c, [.034, .034, .034], pud * .5)
    c = mixc(c, [.27, .27, .27], sat(thin) * .34)
    sc = mixc(col([.43, .44, .45], h), [.24, .23, .215], sat(.4 - lump * .3 + .3 * N(.3, .02)))
    c = c + (sc - c) * (slush * .86)[..., None]
    ro = .84 - .44 * wet; ro = lerp(ro, .13, pud); ro = lerp(ro, .42 + .06 * lump, np.maximum(slush, thin * .4)); ro = lerp(ro, .5, seal * (1 - pud) * (1 - slush))
    save(t, 'asph', h, sat(c), ro, 220, 265, 1.0)


def floor():
    t = Tile(5, 1024, 2, 53); N = t.noise; r = t.r
    # затирочные круги + поры
    tw = np.zeros_like(t.x)
    for _ in range(60):
        cx, cy = r.random(2) * 5; R = r.uniform(.35, .8)
        dx = (t.x - cx + 2.5) % 5 - 2.5; dy = (t.y - cy + 2.5) % 5 - 2.5; d = np.sqrt(dx * dx + dy * dy)
        tw += np.sin(d * r.uniform(70, 160) + r.uniform(0, 6)) * np.exp(-((d - R) / .16) ** 2) * r.uniform(.3, 1)
    h = N(1.5, .2, 1.1) * .0012 + N(.06, .006, .6) * .00022 + tw * .00007
    pit = np.maximum(N(.03, .006, .4) - 2.7, 0); h -= pit * .0014
    # плиты 2.5 м, распиленный шов
    J = 2.5; jx = np.abs((t.x + J / 2) % J - J / 2); jy = np.abs((t.y + J / 2) % J - J / 2); jd = np.minimum(jx, jy) + N(.05, .006, .5) * .0012
    chip = ss(.9, 1.7, N(.10, .01, .6)) * .016
    joint = ss(.0062 , .0035, jd - chip * .6); edge = np.exp(-(jd / .05) ** 2)
    h -= joint * .007
    slab = t.r.random(4)[(t.x // J).astype(int) + 2 * (t.y // J).astype(int)]
    ck, _ = cracks(t, 3, .3, .0022); ck *= ss(-.1, .5, N(1.8, .4)); h -= ck * .0022
    c = col([.335, .325, .305], h)
    mott = N(1.2, .02, .75)
    c *= (1 + .10 * mott + .05 * N(.25, .015, .6) + .035 * tw + (slab - .5) * .13)[..., None]
    c = mixc(c, [.50, .49, .465], ss(.4, 2.4, N(.6, .008, .45)) * .6)      # меловые потёртости
    c = mixc(c, [.16, .15, .135], sat(edge * .35 + ss(.3, 2.2, N(1.4, .03, .8)) * .38 + pit * 2.5))
    # масло
    oil = np.full_like(h, -1)
    for _ in range(17):
        cx, cy = r.random(2) * 5; R = r.uniform(.02, .15) if r.random() < .75 else r.uniform(.15, .3)
        dx = (t.x - cx + 2.5) % 5 - 2.5; dy = (t.y - cy + 2.5) % 5 - 2.5
        oil = np.maximum(oil, (1 - np.sqrt(dx * dx + dy * dy) / R) * np.sqrt(R / .3) * r.uniform(.5, 1))
    dots = ss(2.9, 3.5, N(.035, .01, .8)) * .6
    oil = ss(.02, .42, oil + .13 * N(.12, .01, .8)) * (oil > -.6); oil = np.maximum(oil, dots)
    c = mixc(c, [.055, .047, .038], oil * .62)
    # следы шин погрузчика: дуги
    tm = np.zeros_like(h)
    for _ in range(9):
        a = r.uniform(0, 6.28); p = r.random(2) * 5; k = r.normal(0, .06); pts = [p]; L = r.uniform(1.2, 3.4)
        for i in range(24): a += k; p = p + np.array([np.cos(a), np.sin(a)]) * L / 24; pts.append(p)
        l = t.lines([(pts, r.uniform(.09, .14), r.uniform(.35, 1))]); tm = np.maximum(tm, l)
        q = np.array([-np.sin(a), np.cos(a)]) * .85
        if r.random() < .5: tm = np.maximum(tm, t.lines([([z + q for z in pts], .11, r.uniform(.25, .7))]))
    tm = t.blur(tm, .008) * ss(-1.1, .9, N(.35, .012, .6, ax=1)) * (.7 + .3 * N(.02, .005, .3))
    c = mixc(c, [.075, .072, .07], sat(tm * 1.3) * .62)
    scr = t.scratches(130, (.05, .7), (.002, .004), v=(.15, .8)); c = mixc(c, [.52, .51, .49], scr * .55); h -= scr * .00012
    c = mixc(c, [.05, .047, .042], sat(joint + ck * .75))
    ro = .52 + .09 * N(.5, .02, .6) - .12 * ss(-.2, 1.5, mott) + scr * .15 + .2 * pit - .24 * oil + sat(tm) * .08 + joint * .3
    save(t, 'floor', h, sat(c), np.clip(ro, .16, .95), 215, 230, 1.0)


ALL = dict(snow=snow, snowt=snowt, asph=asph, floor=floor)
if __name__ == '__main__':
    import sys
    for k in sys.argv[1:] or ALL: ALL[k]()
