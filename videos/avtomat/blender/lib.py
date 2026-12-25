"""Сборщик деталей: каждая вещь собирается из скруглённых частей и становится одним объектом с несколькими материалами."""
import bpy, bmesh, math, random
import numpy as np
from mathutils import Matrix, Vector, Euler

FONT = '/usr/share/fonts/opentype/inter/Inter-Black.otf'
PI = math.pi
_font = None
_box_cache = {}


def coll(name, parent=None):
    c = bpy.data.collections.get(name)
    if not c:
        c = bpy.data.collections.new(name)
        (parent or bpy.context.scene.collection).children.link(c)
    return c


def T(x=0, y=0, z=0, rx=0, ry=0, rz=0, s=1):
    m = Matrix.Translation((x, y, z)) @ Euler((rx, ry, rz)).to_matrix().to_4x4()
    return m @ Matrix.Diagonal((*(s if isinstance(s, (tuple, list)) else (s, s, s)), 1))


def catmull(pts, n, closed=False):
    P = [Vector(p) for p in pts]
    if len(P) == 2 and not closed:
        return [P[0].lerp(P[1], i / n) for i in range(n + 1)]
    m = len(P)
    segs = m if closed else m - 1
    g = (lambda i: P[i % m]) if closed else (lambda i: P[max(0, min(m - 1, i))])
    out = []
    for q in range(n + (0 if closed else 1)):
        u = q / n * segs
        i = min(int(u), segs - 1)
        t = u - i
        a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out


class Builder:
    def __init__(self, name):
        self.name, self.v, self.f, self.mi, self.uv, self.mats, self.n = name, [], [], [], [], [], 0
        self.stack = [Matrix()]

    # ---- положение
    def push(self, m): self.stack.append(self.stack[-1] @ m); return self
    def pop(self): self.stack.pop(); return self

    def raw(self, V, F, mat, m=None, uv=None):
        M = self.stack[-1] @ m if m is not None else self.stack[-1]
        A = np.asarray(V, float).reshape(-1, 3)
        R = np.array(M.to_3x3())
        A = A @ R.T + np.array(M.translation)
        flip = np.linalg.det(R) < 0
        if mat not in self.mats: self.mats.append(mat)
        k = self.mats.index(mat)
        self.v.append(A)
        for i, f in enumerate(F):
            q = [j + self.n for j in f]
            self.f.append(q[::-1] if flip else q)
            self.mi.append(k)
            u = uv[i] if uv is not None else [(0, 0)] * len(f)
            self.uv.append(u[::-1] if flip else u)
        self.n += len(A)
        return self

    # ---- детали
    def box(self, size, loc=(0, 0, 0), mat='steel', b=.008, rot=(0, 0, 0), seg=2):
        size = tuple(abs(s) for s in size)
        b = min(b, min(size) * .45)
        key = (tuple(round(s, 4) for s in size), round(b, 4), seg)
        if key not in _box_cache:
            bm = bmesh.new()
            bmesh.ops.create_cube(bm, size=1)
            for v in bm.verts: v.co = Vector([v.co[i] * size[i] for i in range(3)])
            if b > 0:
                bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=seg, profile=.6, affect='EDGES')
            bm.verts.index_update()
            _box_cache[key] = ([tuple(v.co) for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces])
            bm.free()
        V, F = _box_cache[key]
        return self.raw(V, F, mat, T(*loc, *rot))

    def lathe(self, prof, mat='steel', loc=(0, 0, 0), rot=(0, 0, 0), seg=40, s=1):
        """prof — [(радиус, высота)] снизу вверх, ось z"""
        V, F, n = [], [], len(prof)
        for i in range(seg):
            a = 2 * PI * i / seg
            V += [(r * math.cos(a), r * math.sin(a), z) for r, z in prof]
        for i in range(seg):
            j = (i + 1) % seg
            for k in range(n - 1):
                q = [i * n + k, j * n + k, j * n + k + 1, i * n + k + 1]
                if prof[k][0] < 1e-6: q = [q[0], q[2], q[3]]
                elif prof[k + 1][0] < 1e-6: q = [q[0], q[1], q[2]]
                F.append(q)
        return self.raw(V, F, mat, T(*loc, *rot, s))

    def cyl(self, r, h, loc=(0, 0, 0), mat='steel', rot=(0, 0, 0), b=.004, seg=32, r2=None):
        """цилиндр с фаской, центр в середине"""
        r2 = r if r2 is None else r2
        b = min(b, h * .4, r * .4)
        c = b * .35
        return self.lathe([(0, -h / 2), (r - b, -h / 2), (r - c, -h / 2 + c), (r, -h / 2 + b), (r2, h / 2 - b), (r2 - c, h / 2 - c), (r2 - b, h / 2), (0, h / 2)], mat, loc, rot, seg)

    def ball(self, r, loc=(0, 0, 0), mat='steel', s=(1, 1, 1), seg=24, rot=(0, 0, 0)):
        n = seg // 2
        return self.raw(*_ball(n, seg), mat, T(*loc, *rot) @ Matrix.Diagonal((r * s[0], r * s[1], r * s[2], 1)))

    def tube(self, pts, r, mat='steel', n=24, res=12, closed=False, smooth=True, cap=True):
        P = catmull(pts, n, closed) if smooth else [Vector(p) for p in pts]
        m, V, F, N = len(P), [], [], None
        for i, p in enumerate(P):
            t = (P[(i + 1) % m] - P[i - 1]) if closed else (P[min(m - 1, i + 1)] - P[max(0, i - 1)])
            t.normalize()
            if N is None:
                N = t.orthogonal().normalized()
            N = (N - t * N.dot(t)).normalized()
            B = t.cross(N)
            q = r(i / max(1, m - 1)) if callable(r) else r
            V += [tuple(p + (N * math.cos(2 * PI * k / res) + B * math.sin(2 * PI * k / res)) * q) for k in range(res)]
        for i in range(m if closed else m - 1):
            j = (i + 1) % m
            for k in range(res):
                l = (k + 1) % res
                F.append([i * res + k, i * res + l, j * res + l, j * res + k])
        if cap and not closed:
            F += [list(range(res))[::-1], [(m - 1) * res + k for k in range(res)]]
        return self.raw(V, F, mat)

    def torus(self, R, r, loc=(0, 0, 0), mat='brass', rot=(0, 0, 0), seg=48, res=12):
        V, F = [], []
        for i in range(seg):
            a = 2 * PI * i / seg
            for k in range(res):
                q = 2 * PI * k / res
                V.append(((R + r * math.cos(q)) * math.cos(a), (R + r * math.cos(q)) * math.sin(a), r * math.sin(q)))
        for i in range(seg):
            for k in range(res):
                j, l = (i + 1) % seg, (k + 1) % res
                F.append([i * res + k, j * res + k, j * res + l, i * res + l])
        return self.raw(V, F, mat, T(*loc, *rot))

    def profile(self, P, length, mat='plaster', loc=(0, 0, 0), rot=(0, 0, 0)):
        """карниз, плинтус: замкнутый профиль P в плоскости (y,z), тянется по x, центр в середине"""
        n = len(P)
        a = sum(P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1] for i in range(n))
        if a < 0: P = P[::-1]
        V = [(-length / 2, y, z) for y, z in P] + [(length / 2, y, z) for y, z in P]
        F = [[i, (i + 1) % n, (i + 1) % n + n, i + n][::-1] for i in range(n)] + [list(range(n))[::-1], list(range(n, 2 * n))]
        F = [f[::-1] for f in F]
        return self.raw(V, F, mat, T(*loc, *rot))

    def plate(self, w, h, mat, loc=(0, 0, 0), rot=(0, 0, 0)):
        """тонкий лист лицом в -y, развёртка 0..1"""
        return self.raw([(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], [[0, 1, 2, 3]], mat, T(*loc, *rot), [[(0, 0), (1, 0), (1, 1), (0, 1)]])

    def bolt(self, loc, rot=(0, 0, 0), r=.014, mat='steel', washer='brass'):
        self.push(T(*loc, *rot))
        self.cyl(r * 1.55, r * .35, (0, 0, r * .17), washer, seg=20, b=.001)
        self.cyl(r, r * .75, (0, 0, r * .7), mat, seg=6, b=r * .15)
        return self.pop()

    def text(self, s, size, depth, mat, loc=(0, 0, 0), rot=(PI / 2, 0, 0), bev=.006, width=None):
        """объёмные буквы, лицом в -y, центр в loc"""
        global _font
        _font = _font or bpy.data.fonts.load(FONT)
        cu = bpy.data.curves.new('txt', 'FONT')
        cu.font, cu.body, cu.size, cu.extrude, cu.bevel_depth, cu.bevel_resolution = _font, s, size, depth / 2, bev, 1
        cu.align_x, cu.align_y, cu.resolution_u = 'CENTER', 'CENTER', 5
        ob = bpy.data.objects.new('txt', cu)
        bpy.context.scene.collection.objects.link(ob)
        me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        V = np.array([v.co for v in me.vertices])
        lo, hi = V.min(0), V.max(0)
        V -= (lo + hi) / 2
        if width and hi[0] - lo[0] > width: V[:, :2] *= width / (hi[0] - lo[0])
        F = [list(p.vertices) for p in me.polygons]
        bpy.data.objects.remove(ob); bpy.data.curves.remove(cu); bpy.data.meshes.remove(me)
        return self.raw(V, F, mat, T(*loc, *rot))

    # ---- готовый объект
    def mesh(self, angle=38):
        from materials import MAT
        me = bpy.data.meshes.new(self.name)
        V = np.concatenate(self.v)
        me.from_pydata(V.tolist(), [], self.f)
        me.polygons.foreach_set('material_index', self.mi)
        me.polygons.foreach_set('use_smooth', [True] * len(self.f))
        l = me.uv_layers.new(name='UV')
        l.data.foreach_set('uv', np.array([c for u in self.uv for p in u for c in p], np.float32))
        for m in self.mats: me.materials.append(MAT(m))
        me.set_sharp_from_angle(angle=math.radians(angle))
        me.update()
        return me

    def make(self, collection, loc=(0, 0, 0), rot=(0, 0, 0), s=1, angle=38):
        ob = bpy.data.objects.new(self.name, self.mesh(angle))
        ob.location, ob.rotation_euler, ob.scale = loc, rot, (s, s, s)
        coll(collection).objects.link(ob)
        return ob


def _ball(n, seg):
    V = [(0, 0, -1)]
    for i in range(1, n):
        a = PI * i / n
        V += [(math.sin(a) * math.cos(2 * PI * k / seg), math.sin(a) * math.sin(2 * PI * k / seg), -math.cos(a)) for k in range(seg)]
    V.append((0, 0, 1))
    F = [[0, 1 + (k + 1) % seg, 1 + k] for k in range(seg)]
    for i in range(n - 2):
        for k in range(seg):
            l = (k + 1) % seg
            F.append([1 + i * seg + k, 1 + i * seg + l, 1 + (i + 1) * seg + l, 1 + (i + 1) * seg + k])
    e, o = len(V) - 1, 1 + (n - 2) * seg
    F += [[o + k, o + (k + 1) % seg, e] for k in range(seg)]
    return V, F


def dup(ob, loc, rot=(0, 0, 0), s=1, collection=None, name=None):
    """связанная копия: та же сетка, память не растёт"""
    q = bpy.data.objects.new(name or ob.name, ob.data)
    q.location, q.rotation_euler, q.scale = loc, rot, (s if isinstance(s, (tuple, list)) else (s, s, s))
    (coll(collection) if collection else ob.users_collection[0]).objects.link(q)
    return q


def inst(c, loc, rot=(0, 0, 0), collection='Architecture', name=None):
    """экземпляр целой коллекции (лавка со всем содержимым)"""
    e = bpy.data.objects.new(name or c.name, None)
    e.instance_type, e.instance_collection = 'COLLECTION', c
    e.location, e.rotation_euler = loc, rot
    coll(collection).objects.link(e)
    return e


def bottom(ob):
    """нижняя точка сетки объекта — чтобы поставить ровно на опору"""
    V = np.empty(len(ob.data.vertices) * 3, np.float32)
    ob.data.vertices.foreach_get('co', V)
    M = np.array(ob.matrix_basis)
    return float((V.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3])[:, 2].min())


def seat(ob, z):
    """опустить/поднять объект так, чтобы низ лёг на высоту z"""
    ob.location.z += z - bottom(ob)
    return ob
