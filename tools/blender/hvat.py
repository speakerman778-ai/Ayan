"""Рука, которая держит предмет по-настоящему.

Пальцы сгибаются сустав за суставом, пока не лягут на предмет. Мякоть в месте касания
сплющивается, поэтому внутрь предмета ничего не входит. Единицы: метры.

    from hvat import korobka, ruka
    tel = korobka((0, 0, 0), (.036, .0042, .075), .008)      # центр, половины размеров, скругление
    r = ruka(tel, POZA)                                       # {"setka": объект, "nogti": [...], "kosti": ...}
"""
import math

import bpy
import numpy as np

V = lambda *a: np.array(a, float)
ed = lambda v: v / np.linalg.norm(v)


def korobka(c, h, r=.004):
    """Расстояние до скруглённой коробки: минус внутри, плюс снаружи."""
    c, h = np.array(c, float), np.array(h, float)
    r = min(r, min(h) * .98)

    def f(p):
        q = np.abs(p - c) - (h - r)
        return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
    return f


def cilindr(a, b, r):
    """Трубка, ручка, бутылка: расстояние до капсулы."""
    a, b = np.array(a, float), np.array(b, float)

    def f(p):
        d = b - a
        t = np.clip(((p - a) @ d) / (d @ d), 0, 1)[..., None]
        return np.linalg.norm(p - a - t * d, axis=-1) - r
    return f


def konus(p, a, b, ra, rb):
    d = b - a
    t = np.clip(((p - a) @ d) / (d @ d), 0, 1)
    return np.linalg.norm(p - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)


def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def povorot(v, os, u):
    return v * math.cos(u) + np.cross(os, v) * math.sin(u) + os * (os @ v) * (1 - math.cos(u))


def sognut(pal, predmet, myakot=.0011, shag=3.):
    """Согнуть палец до касания. pal: start, dir, k (куда гнётся), L, R, pred (пределы в градусах).
    Перебирает позы и берёт ту, где подушечка лежит на предмете, а палец его обхватывает."""
    d0, n = ed(pal["dir"]), len(pal["L"])
    os = ed(np.cross(d0, pal["k"]))
    t = np.linspace(.3, 1, 12)
    best = [None]

    def dalshe(i, p, d, T, U, Z):
        L, ra, rb = pal["L"][i], pal["R"][i], pal["R"][i + 1]
        for u in np.arange(pal["pred"][i][0], pal["pred"][i][1] + .1, shag):
            e = povorot(d, os, math.radians(u))
            g = float((predmet(p + np.outer(t * L, e)) - (ra + (rb - ra) * t)).min())
            if g < -myakot:
                if i and U and u > 60:
                    break
                continue
            q = p + e * L
            T2, U2, Z2 = T + [q], U + [float(u)], Z + [max(0, g)]
            if i < n - 1:
                dalshe(i + 1, q, e, T2, U2, Z2)
                continue
            pod = max(0, float(predmet((q - e * L * .1)[None])[0] - rb))
            neest = sum(max(0, U2[j] - U2[j - 1] - 15) for j in range(2, n))   # кончик гнётся не сильнее середины
            ball = -pod * 1500 - 250 * sum(Z2[:-1]) - .02 * neest + .012 * sum(U2[1:]) - .01 * max(0, -U2[0])
            if best[0] is None or ball > best[0][0]:
                best[0] = (ball, T2, U2)

    dalshe(0, pal["start"].copy(), d0, [pal["start"].copy()], [], [])
    if best[0] is None:
        raise ValueError("палец с самого начала внутри предмета: отодвинь start")
    _, T, U = best[0]
    # точная доводка: последний сустав дожимаем до лёгкого нажима
    p, d = T[-2], ed(T[-2] - T[-3]) if n > 1 else d0
    L, ra, rb = pal["L"][-1], pal["R"][-2], pal["R"][-1]
    for u in np.arange(U[-1], min(U[-1] + 12, pal["pred"][-1][1]), .25):
        q = p + povorot(d, os, math.radians(u)) * L
        if float((predmet(p + np.outer(t, q - p)) - (ra + (rb - ra) * t)).min()) < -myakot:
            break
        T[-1], U[-1] = q, u
    return T, [round(u, 1) for u in U], os


def _setka(name, F, lo, hi, h, smooth=0):
    from skimage.measure import marching_cubes
    X = [np.arange(lo[i], hi[i], h) for i in range(3)]
    G = np.stack(np.meshgrid(*X, indexing="ij"), -1)
    D = np.concatenate([F(s) for s in np.array_split(G, max(1, len(X[0]) // 16))])
    v, f, n, _ = marching_cubes(D.astype(np.float32), 0, spacing=(h, h, h))
    v = v + lo
    m = bpy.data.meshes.new(name)
    m.from_pydata(v.tolist(), [], f[:, ::-1].tolist())
    m.update()
    for p in m.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new(name, m)
    bpy.context.scene.collection.objects.link(o)
    return o


def ruka(predmet, P, h=.0009, name="Ruka", derzhit=True):
    """P: palcy (список), ladon (капсулы a, b, ra, rb), noготь. derzhit=False: как было бы без проверки."""
    K, ugly = [], []
    for f in P["palcy"]:
        if derzhit:
            T, U, os = sognut(f, predmet)
        else:
            T, d, os, U = [f["start"]], ed(f["dir"]), ed(np.cross(ed(f["dir"]), f["k"])), f["grubo"]
            for L, u in zip(f["L"], U):
                d = povorot(d, os, math.radians(u))
                T.append(T[-1] + d * L)
        K.append((T, f["R"], os))
        ugly.append(U)

    def F(p):
        D = None
        for a, b, ra, rb in P["ladon"]:
            x = konus(p, a, b, ra, rb)
            D = x if D is None else smin(D, x, .012)
        res = D
        for T, R, os in K:
            x = None
            for i in range(len(T) - 1):
                c = konus(p, T[i], T[i + 1], R[i], R[i + 1])
                x = c if x is None else smin(x, c, .0035)
            # складки на сгибах
            for i in range(1, len(T) - 1):
                a, b = ed(T[i] - T[i - 1]), ed(T[i + 1] - T[i])
                n = ed(a + b)
                q = np.abs((p - T[i]) @ n)
                near = np.linalg.norm(p - T[i], axis=-1) < R[i] * 1.6
                x = x + near * .00035 * np.exp(-(q / .0009) ** 2)
            res = np.minimum(res, smin(D, x, .009))
        if derzhit:
            res = np.maximum(res, .00025 - predmet(p))      # мякоть плющится о предмет
        return res

    A = np.array([q for T, _, _ in K for q in T] + [q for c in P["ladon"] for q in c[:2]])
    o = _setka(name, F, A.min(0) - .035, A.max(0) + .035, h)

    N = []
    for (T, R, os), f in zip(K, P["palcy"]):
        d = ed(T[-1] - T[-2])
        up = ed(np.cross(os, d)) * -1                       # тыльная сторона
        c, r = T[-1] - d * R[-1] * .15, R[-1]
        n = _nogot(name + "_nogot", c, d, up, os, r)
        N.append(n)
    return {"setka": o, "nogti": N, "kosti": K, "ugly": ugly}


def _nogot(name, c, d, up, sb, r):
    """Ноготь: выпуклая пластинка по кривизне пальца, утоплена в кожу краями."""
    nu, nv = 13, 17
    v, f = [], []
    for s in (0, 1):
        for i in range(nv):
            t = i / (nv - 1)
            w = 1.02 * (1 - .16 * (2 * t - 1) ** 4) * (.55 + .45 * min(1, math.sqrt(max(0, 1 - ((t - .5) / .505) ** 6))))
            for j in range(nu):
                a = (j / (nu - 1) * 2 - 1) * w
                q = c + d * ((t - .5) * r * 1.75 + r * .12) + sb * math.sin(a) * r * .97 + up * (math.cos(a) * r * 1.0 - r * .0 + (.0006 if not s else -.0004) - .16 * r * max(0, t - .45) ** 2 * 4)
                v.append(q.tolist())
    M = nu * nv
    for s in (0, 1):
        for i in range(nv - 1):
            for j in range(nu - 1):
                a = s * M + i * nu + j
                q = (a, a + 1, a + nu + 1, a + nu)
                f.append(q if s else q[::-1])
    k = [j for j in range(nu)] + [i * nu + nu - 1 for i in range(1, nv)] + [(nv - 1) * nu + j for j in range(nu - 2, -1, -1)] + [i * nu for i in range(nv - 2, 0, -1)]
    for a, b in zip(k, k[1:] + k[:1]):
        f.append((a, b, b + M, a + M))
    m = bpy.data.meshes.new(name)
    m.from_pydata(v, [], f)
    m.validate()
    m.update()
    for p in m.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new(name, m)
    bpy.context.scene.collection.objects.link(o)
    return o
