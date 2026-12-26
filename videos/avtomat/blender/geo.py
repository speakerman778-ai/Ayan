"""Геометрия сцены для движка: python geo.py сцена.blend ВЫХОД(без расширения). Куски по клеткам зала, стёкла выброшены, мелочь упрощена. Координаты ролика: x, z, -y."""
import sys, json, collections, re
import bpy, numpy as np
bpy.ops.wm.open_mainfile(filepath=sys.argv[1]); out = sys.argv[2]; D = bpy.data; dg = bpy.context.evaluated_depsgraph_get(); C = {}
RATIO = [('Prod_Vase', .16), ('Prod_Hat', .3), ('Prod_Book', .5), ('Prod_', .3), ('Ivy_Box', .42), ('Ficus', .6), ('Shop_Pendant', .4), ('Garland', .5), ('Popcorn', .4), ('Stanchion', .5), ('Escalator_Step', .6)]
def base(m):
    try: v = m.diffuse_color; p = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); s = p.inputs['Base Color']; e = p.inputs['Emission Strength'].default_value
    except Exception: return (.3, .2, .12)
    c = [.35, .24, .14]
    def hunt(n, d=0):
        if d > 7: return None
        if n.type == 'MIX' and not n.inputs[7].is_linked and d > 0 and not n.inputs[6].is_linked: return n.inputs[6].default_value[:3]
        for i in n.inputs:
            for l in i.links:
                r = hunt(l.from_node, d + 1)
                if r: return r
    if s.is_linked: c = hunt(s.links[0].from_node) or c
    else: c = s.default_value[:3]
    k = .45 + min(e, 3) * .6; return tuple(min(4, x * k) for x in c)
MC = {}
def mesh(ob):
    o = ob.original; k = (o.data.name, len(ob.data.vertices))
    if k in C: return C[k]
    r = next((r for n, r in RATIO if o.name.startswith(n) or o.data.name.startswith(n)), 1); me = bpy.data.meshes.new_from_object(ob, depsgraph=dg)
    if r < 1:
        t = D.objects.new('t', me); bpy.context.scene.collection.objects.link(t); m = t.modifiers.new('d', 'DECIMATE'); m.ratio = r; dd = bpy.context.evaluated_depsgraph_get(); me2 = bpy.data.meshes.new_from_object(t.evaluated_get(dd), depsgraph=dd); D.objects.remove(t); me = me2
    me.calc_loop_triangles(); n = len(me.vertices); V = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', V); T = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', T); mi = np.empty(len(me.loop_triangles), np.int32); me.loop_triangles.foreach_get('material_index', mi); T = T.reshape(-1, 3)
    gl = np.array([bool(m) and 'Glass' in m.name and 'Eye' not in m.name for m in me.materials] or [False]); col = np.array([MC.setdefault(m.name, base(m)) if m else (.3, .2, .1) for m in me.materials] or [(.3, .2, .1)], np.float32); keep = ~gl[np.minimum(mi, len(gl) - 1)]; T, mi = T[keep], mi[keep]
    # цвет на вершину: у границ материалов вершины раздваиваются
    key = T.astype(np.int64) * 64 + mi[:, None]; u, inv = np.unique(key.ravel(), return_inverse=True); C[k] = (V.reshape(-1, 3)[u // 64], col[np.minimum(u % 64, len(col) - 1)], inv.reshape(-1, 3).astype(np.uint32)); return C[k]
G = collections.defaultdict(lambda: [[], [], [], 0]); L = [(i.object.original, i.object, np.array(i.matrix_world)) for i in dg.object_instances if i.object.type == 'MESH' and i.show_self]
L = [(o, None, M, (o.data.name)) for o, _, M in L]; obs = {}
for o, _, M, n in L: obs.setdefault((o.name), o)
E = {k: mesh(o.evaluated_get(dg)) for k, o in obs.items()}
for o, _, M, n in L:
    V, c, T = E[o.name]
    if not len(T): continue
    P = V @ M[:3, :3].T + M[:3, 3]; nm = o.name; big = np.ptp(P, 0).max() > 7
    mach = nm.startswith(('Machine_', 'Claw')); key = 'machine' if mach else 'big' if big else 'c%d_%d_%d' % tuple(np.floor((P.mean(0) + (2.3, 0, 0)) / (4.6, 4.6, 4.3)).astype(int))
    if np.linalg.det(M[:3, :3]) < 0: T = T[:, ::-1]
    g = G[key]; g[0].append(np.stack([P[:, 0], P[:, 2], -P[:, 1]], 1)); g[1].append(c); g[2].append(T + g[3]); g[3] += len(P)
J, f, off = [], open(out + '.bin', 'wb'), 0
for k, (a, b, c, n) in G.items():
    P = np.concatenate(a).astype('<f4'); c8 = (np.sqrt(np.clip(np.concatenate(b), 0, 4) / 4) * 255).astype(np.uint8); c8 = np.concatenate([c8, np.full((len(c8), 1), 255, np.uint8)], 1); I = np.concatenate(c).astype('<u4'); J.append(dict(k=k, o=off, nv=len(P), ni=I.size, lo=P.min(0).tolist(), hi=P.max(0).tolist())); f.write(P.tobytes()); f.write(c8.tobytes()); f.write(I.tobytes()); off += P.nbytes + c8.nbytes + I.nbytes
json.dump(J, open(out + '.json', 'w')); print(len(J), 'кусков, вершин', sum(q['nv'] for q in J), 'треугольников', sum(q['ni'] for q in J) // 3, 'МБ', off / 1e6)
for q in sorted(J, key=lambda q: -q['ni'])[:8]: print(q['k'], q['nv'], q['ni'] // 3)
