"""Проверка «ничего не проходит насквозь» для Blender.

Находит пары предметов, которые входят друг в друга, и меряет глубину в миллиметрах.
Ещё находит то, что должно лежать или держаться, но висит в воздухе.

В коде:
    import protyk
    r = protyk.prover(dopusk=0.0006)                          # все видимые сетки
    r = protyk.prover(kasanie=[("Ruka", "Telefon")])          # эти двое обязаны касаться
    r = protyk.prover(kadry=[1, 24, 48], mozhno=[("Gvozd", "Doska")])
Из командной строки:
    blender -b scena.blend -P protyk.py -- --dopusk 0.6 --kasanie Ruka:Telefon --mozhno Gvozd:Doska --kadry 1,24,48
Выход 3, если есть ошибки. Единицы сцены считаются метрами.
"""
import json
import sys

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

LUCHI = [Vector(v).normalized() for v in ((.31, .57, .76), (-.71, .22, .67), (.13, -.83, -.54))]


class Setka:
    def __init__(self, ob, dg):
        ev = ob.evaluated_get(dg)
        me = ev.to_mesh()
        me.calc_loop_triangles()
        mw = ev.matrix_world
        self.name = ob.name
        self.v = [mw @ q.co for q in me.vertices]
        self.t = [tuple(q.vertices) for q in me.loop_triangles]
        ev.to_mesh_clear()
        self.ok = bool(self.t)
        if not self.ok:
            return
        self.bvh = BVHTree.FromPolygons(self.v, self.t)
        self.lo = Vector([min(p[i] for p in self.v) for i in range(3)])
        self.hi = Vector([max(p[i] for p in self.v) for i in range(3)])
        # швы развёртки: вершины с одним местом считаем одной
        nom, wm = {}, []
        for p in self.v:
            wm.append(nom.setdefault((round(p.x, 5), round(p.y, 5), round(p.z, 5)), len(nom)))
        kr = {}
        for a, b, c in self.t:
            a, b, c = wm[a], wm[b], wm[c]
            for e in ((a, b), (b, c), (c, a)):
                if e[0] != e[1]:
                    e = tuple(sorted(e))
                    kr[e] = kr.get(e, 0) + 1
        # небольшой открытый край (срез запястья, низ штанины) счёту не мешает: решает голосование трёх лучей
        self.zakryta = sum(n == 1 for n in kr.values()) <= .02 * max(1, len(kr))

    def vnutri(self, p):
        """Внутри ли точка: по трём лучам, голосованием."""
        if any(p[i] < self.lo[i] or p[i] > self.hi[i] for i in range(3)):
            return False
        g = 0
        for d in LUCHI:
            o, n = p.copy(), 0
            while n < 64:
                q, _, _, _ = self.bvh.ray_cast(o, d)
                if q is None:
                    break
                n += 1
                o = q + d * 1e-6
            g += n & 1
        return g >= 2

    def tochki(self, lo, hi, predel):
        """Вершины и середины треугольников внутри общей коробки."""
        for p in self.v:
            if all(lo[i] <= p[i] <= hi[i] for i in range(3)):
                yield p
        for a, b, c in self.t:
            p = (self.v[a] + self.v[b] + self.v[c]) / 3
            if all(lo[i] <= p[i] <= hi[i] for i in range(3)):
                yield p


def para(A, B, dopusk, predel=6000):
    """Глубина входа A и B друг в друга и зазор между ними."""
    lo = Vector([max(A.lo[i], B.lo[i]) for i in range(3)])
    hi = Vector([min(A.hi[i], B.hi[i]) for i in range(3)])
    res = {"a": A.name, "b": B.name, "glubina": 0.0, "gde": None, "tochek": 0, "peresechenie": False}
    if any(lo[i] > hi[i] for i in range(3)):
        return res
    res["peresechenie"] = bool(A.bvh.overlap(B.bvh))
    for X, Y in ((A, B), (B, A)):
        if not Y.zakryta:
            continue
        T = list(X.tochki(lo, hi, predel))
        T = T[::max(1, len(T) // predel)]
        for p in T:
            q, n, _, d = Y.bvh.find_nearest(p)
            if q is None or d <= res["glubina"]:
                continue
            if Y.vnutri(p):
                res["tochek"] += 1
                res["glubina"] = d
                res["gde"] = [round(c, 4) for c in p]
    return res


def zazor(A, B):
    m = 1e9
    for X, Y in ((A, B), (B, A)):
        for p in X.v[::max(1, len(X.v) // 8000)]:
            _, _, _, d = Y.bvh.find_nearest(p, m)
            if d is not None and d < m:
                m = d
    return m


def prover(objects=None, dopusk=.0006, mozhno=(), kasanie=(), kasanie_dopusk=.001, kadry=None):
    sc = bpy.context.scene
    names = set(objects or [])
    obs = [o for o in sc.objects if o.type in {"MESH", "CURVE", "SURFACE", "FONT", "META"}
           and not o.hide_render and (not names or o.name in names)]
    skip = {frozenset(p) for p in mozhno}
    out = {"ok": True, "pass": True, "naskvoz": [], "visit": [], "ne_zakryty": [], "kadrov": 0}
    for k in (kadry or [None]):
        if k is not None:
            sc.frame_set(k)
        dg = bpy.context.evaluated_depsgraph_get()
        S = {o.name: s for o in obs for s in [Setka(o, dg)] if s.ok}
        out["kadrov"] += 1
        N = sorted(S)
        for i, a in enumerate(N):
            for b in N[i + 1:]:
                if frozenset((a, b)) in skip:
                    continue
                r = para(S[a], S[b], dopusk)
                ploho = r["glubina"] > dopusk
                if ploho:
                    out["naskvoz"].append({"a": a, "b": b, "mm": round(r["glubina"] * 1000, 2), "gde": r["gde"], "kadr": k})
                elif r["peresechenie"] and not (S[a].zakryta and S[b].zakryta):
                    out["ne_zakryty"].append({"a": a, "b": b, "kadr": k})
        for a, b in kasanie:
            z = zazor(S[a], S[b])
            if z > kasanie_dopusk and para(S[a], S[b], 0)["glubina"] == 0:
                out["visit"].append({"a": a, "b": b, "mm": round(z * 1000, 2), "kadr": k})
    out["naskvoz"].sort(key=lambda r: -r["mm"])
    out["pass"] = not out["naskvoz"] and not out["visit"]
    return out


if __name__ == "__main__":
    import argparse
    P = argparse.ArgumentParser()
    P.add_argument("--dopusk", type=float, default=.6, help="мм")
    P.add_argument("--objects", nargs="*")
    P.add_argument("--mozhno", nargs="*", default=[], help="А:Б, эти пары не проверять")
    P.add_argument("--kasanie", nargs="*", default=[], help="А:Б, должны касаться")
    P.add_argument("--kadry", default="")
    a = P.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    r = prover(a.objects, a.dopusk / 1000, [x.split(":") for x in a.mozhno], [x.split(":") for x in a.kasanie],
               kadry=[int(x) for x in a.kadry.split(",")] if a.kadry else None)
    print("@@JSON@@" + json.dumps(r, ensure_ascii=False))
    sys.exit(0 if r["pass"] else 3)
