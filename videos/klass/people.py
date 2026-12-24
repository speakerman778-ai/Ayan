# python3 -I people.py ДАННЫЕ_MH/targets ДАННЫЕ_ПАКОВ/assets ВЫХОД — реалистичные люди из CC0-данных MakeHuman: форма, кожа, волосы, одежда, скелет, мимика
import gzip, struct, json, sys, os, random, itertools, shutil
import numpy as np
from PIL import Image, ImageFilter
T, A, O = sys.argv[1:4]; only = set(sys.argv[4].split(',')) if len(sys.argv) > 4 else None; os.makedirs(O, exist_ok=True)
def pack(f):
    b = gzip.decompress(open(f'{A}/{f}', 'rb').read()); n = struct.unpack('<I', b[4:8])[0]; h = json.loads(b[8:8 + n].decode()); D = {'Uint32Array': '<u4', 'Uint8Array': 'u1', 'Float32Array': '<f4', 'Uint16Array': '<u2', 'Int16Array': '<i2'}
    base = 8 + n; return h['meta'], {a['name']: np.frombuffer(b, D[a['type']], a['length'], base + a['offset']) for a in h['arrays']}
CAT = json.load(open(f'{A}/catalog.json')); BM, BA = pack('base.pack'); P0 = BA['positions'].reshape(-1, 3).astype(np.float64); NV = len(P0); BN = [b['name'] for b in BM['bones']]; NB = len(BN)
W = np.zeros((NV, NB), np.float32); wo = BA['wOff']
for i in range(NV): W[i, BA['wBone'][wo[i]:wo[i + 1]]] = BA['wVal'][wo[i]:wo[i + 1]]
_t = {}
def tgt(n):
    if n not in _t:
        d = np.zeros((NV, 3)); f = f'{T}/{n}.target'
        if not os.path.exists(f): raise SystemExit('нет цели ' + n)
        for l in open(f, encoding='utf8'):
            p = l.split()
            if len(p) == 4 and p[0][0] != '#':
                i = int(p[0])
                if i < NV: d[i] = [float(x) for x in p[1:]]
        _t[n] = d
    return _t[n]
def macro(v, g, young, mus, wei, hei):
    ages = [('child', 1 - young), ('young', young)]; tri = lambda x, a: [(f'min{a}', max(0, 1 - 2 * x)), (f'average{a}', 1 - abs(2 * x - 1)), (f'max{a}', max(0, 2 * x - 1))]
    if young > 1: ages = [('young', 2 - young), ('old', young - 1)]
    for a, wa in ages:
        if wa <= 0: continue
        v += wa * tgt(f'macrodetails/caucasian-{g}-{a}')
        for (m, wm), (w, ww) in itertools.product(tri(mus, 'muscle'), tri(wei, 'weight')):
            k = wa * wm * ww
            if k < 1e-6: continue
            v += k * tgt(f'macrodetails/universal-{g}-{a}-{m}-{w}')
            for h, wh in tri(hei, 'height'):
                if wh > 1e-6 and h != 'averageheight': v += k * wh * tgt(f'macrodetails/height/{g}-{a}-{m}-{w}-{h}')
def pairs(dirs):
    P = []
    for d in dirs:
        fs = {f[:-7] for f in os.listdir(f'{T}/{d}') if f.endswith('.target')}
        for f in sorted(fs):
            for a, b in (('decr', 'incr'), ('down', 'up'), ('in', 'out'), ('concave', 'convex')):
                if f.endswith('-' + a) and f[:-len(a)] + b in fs: P.append((f'{d}/{f}', f'{d}/{f[:-len(a)]}{b}'))
    return P
FP = pairs(['head', 'forehead', 'eyes', 'nose', 'mouth', 'chin', 'cheek', 'ears', 'eyebrows'])
def face(v, seed, amt):
    r = random.Random(seed); done = {}
    for a, b in FP:
        k = a.replace('/l-', '/').replace('/r-', '/')
        if k not in done: done[k] = r.gauss(0, 1) * amt if r.random() < .5 and 'head-age' not in a and 'back' not in a else 0
        s = max(-.75, min(.75, done[k]))
        if s: v += abs(s) * tgt(b if s > 0 else a)
EX = {'smile': [('mouth-corner-puller', 1), ('eye-left-slit', .35), ('eye-right-slit', .35)], 'blink': [('eye-left-closure', 1), ('eye-right-closure', 1)], 'wide': [('eye-left-opened-up', 1), ('eye-right-opened-up', 1), ('eyebrows-left-up', .6), ('eyebrows-right-up', .6), ('eyebrows-left-inner-up', .6), ('eyebrows-right-inner-up', .6)], 'open': [('mouth-open', 1)], 'frown': [('eyebrows-left-down', 1), ('eyebrows-right-down', 1), ('mouth-depression', .7)], 'grin': [('mouth-corner-puller', .9), ('mouth-parling', .8)]}
def quads(sz, fv, fu, keep):
    tri = []; i = 0; sz = sz if sz is not None else [4] * (len(fv) // 4)
    for s in sz:
        s = int(s); a, u = fv[i:i + s], fu[i:i + s]; i += s
        if keep is not None and keep[a].any(): continue
        for k in range(1, s - 1):
            if a[k] != a[k + 1] and a[0] != a[k + 1]: tri.append(((a[0], u[0]), (a[k], u[k]), (a[k + 1], u[k + 1])))
    return tri
def emit(name, kind, V, Wv, uv, tri, morph, mat, out, bin_, col=None):
    m = {}; idx = []; vs = []
    for t in tri:
        for c in t:
            if c not in m: m[c] = len(vs); vs.append(c)
            idx.append(m[c])
    vi = np.array([c[0] for c in vs]); ui = np.array([c[1] for c in vs]); ix = np.array(idx, np.uint32).reshape(-1, 3)
    def nrm(V):
        f = V[vi[ix]]; n = np.cross(f[:, 1] - f[:, 0], f[:, 2] - f[:, 0]); N = np.zeros_like(V)
        for k in range(3): np.add.at(N, vi[ix[:, k]], n)
        return (N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12))[vi]
    w = Wv[vi]; o = np.argsort(-w, axis=1)[:, :4]; ww = np.take_along_axis(w, o, 1); ww = ww / np.maximum(ww.sum(1, keepdims=True), 1e-9); n0 = nrm(V); e = {'kind': kind, 'mat': mat, 'n': len(vs), 'a': {}, 'morph': {}}
    def put(k, a, d=None): a = np.ascontiguousarray(a); (e['a'] if d is None else d)[k] = [len(bin_), int(a.size), a.dtype.str[1:]]; bin_.extend(a.tobytes()); bin_.extend(b'\0' * (-len(bin_) % 4))
    put('position', V[vi].astype('<f4')); put('normal', n0.astype('<f4')); put('uv', uv[ui].astype('<f4')); put('skinIndex', o.astype('<u2')); put('skinWeight', ww.astype('<f4')); put('index', ix.reshape(-1).astype('<u4'))
    if col is not None: put('color', col[vi].astype('<f4'))
    for k, D in morph.items():
        if np.abs(D[vi]).max() > 1e-5: put(k, D[vi].astype('<f4'), e['morph']); put(k + '_n', (nrm(V + D) - n0).astype('<f4'), e['morph'])
    out.append(e)
def tex(n):
    d = f'{O}/tex/{n}'; os.makedirs(O + '/tex', exist_ok=True)
    if n and not os.path.exists(d): shutil.copy(f'{A}/textures/{n}', d)
    return n
def find(k, i): return next(x for x in CAT[k] if x['id'] == i)
HEADB = [BN.index(n) for n in BN if n.split('.')[0] in ('head', 'jaw', 'eye', 'special01', 'special03', 'special04', 'special05', 'special06') or n.startswith(('levator', 'oculi', 'orbicularis', 'oris', 'risorius', 'temporalis', 'tongue'))]
_e = np.unique(np.sort(np.concatenate([np.stack([BA['faceVerts'].reshape(-1, 4)[:, i], BA['faceVerts'].reshape(-1, 4)[:, (i + 1) % 4]], 1) for i in range(4)]), 1), axis=0); _d = np.maximum(np.bincount(_e.ravel(), minlength=NV), 1)
def smooth(v): r = np.zeros_like(v); np.add.at(r, _e[:, 0], v[_e[:, 1]]); np.add.at(r, _e[:, 1], v[_e[:, 0]]); r /= _d[:, None]; return np.where((np.bincount(_e.ravel(), minlength=NV) > 0)[:, None], r, v)
def comps(sz, fv, V):   # части одежды: верх / низ
    p = np.arange(len(V)); i = 0
    def f(a):
        while p[a] != a: p[a] = p[p[a]]; a = p[a]
        return a
    F = []
    for s in sz: s = int(s); q = fv[i:i + s]; F.append(q); i += s; [p.__setitem__(f(q[k]), f(q[0])) for k in range(1, s)]
    R = np.array([f(q[0]) for q in F]); return R, {r: V[np.array([f(x) for x in range(len(V))]) == r] for r in np.unique(R)}
def person(name, c):
    v = P0.copy(); macro(v, c['g'], c.get('young', .8), c.get('mus', .5), c.get('wei', .45), c.get('hei', .5)); face(v, c['seed'], c.get('amt', .3))
    for k, x in c.get('mod', {}).items(): v += x * tgt(k)
    # наш стиль: голова крупнее, лицо сглажено, веки сомкнуты — глаза ставит human.js
    for n in ('eye-left-closure', 'eye-right-closure'): v += 1.0 * tgt('expression/units/caucasian/' + n)
    hj = np.mean([v[i] for i in BM['joints']['head____head']], 0) if 'head____head' in BM['joints'] else None; eL, eR = [v[BM['joints'][f'eye.{q}____head']].mean(0) for q in 'LR']; hw = W[:, HEADB].sum(1).clip(0, 1)
    front = lambda c, r: np.exp(-(((v - c) / r) ** 2).sum(1)) * (v[:, 2] > c[2] - .3); eyew = np.maximum(front(eL, [.34, .26, .6]), front(eR, [.34, .26, .6])).clip(0, 1); eyew = np.clip(eyew * 1.8, 0, 1); body = BA['faceVerts'].max() + 1
    for it in range(60): L_ = smooth(v); a = eyew * .7 + (hw * .16 if it < c.get('soft', 7) else 0); v += (L_ - v) * np.clip(a, 0, .8)[:, None] * (np.arange(NV) < body)[:, None]
    k = c.get('head', 1.2); v = v + (v - hj) * (k - 1) * hw[:, None]; anc = {}
    for q, e in (('L', eL), ('R', eR)): e = hj + (e - hj) * k; d = np.where((np.arange(NV) < body) & (np.abs(v[:, 0] - e[0]) < .12) & (np.abs(v[:, 1] - e[1]) < .12), v[:, 2], -99); anc[q] = [float(e[0]), float(e[1]), float(np.sort(d)[-3:].mean())]
    ex = {k: sum(w * tgt('expression/units/caucasian/' + n) for n, w in L) for k, L in EX.items()}; parts = []; bin_ = bytearray(); hide = np.zeros(NV, bool); fl = v[BA['faceVerts']][:, 1].min(); prox = []
    def fit(meta, a):
        sc = [1, 1, 1]
        for q in range(3):
            if meta['scale'][q]: p, r, d = meta['scale'][q]; sc[q] = abs(v[p][q] - v[r][q]) / d
        rf = a['refs'].reshape(-1, 3); w = a['weights'].reshape(-1, 3)[:, :, None]; return (v[rf] * w).sum(1) + a['offsets'].reshape(-1, 3) * sc, (W[rf] * w).sum(1).clip(0), {k: (D[rf] * w).sum(1) for k, D in ex.items()}
    L = [(k, find(k, c[k])) for k in ('hair', 'outfits', 'shoes') if c.get(k)] + [('teeth', CAT['teeth'][0]), ('tongue', CAT['tongue'])]
    for k, it in L:
        meta, a = pack(it['file']); V, w, m = fit(meta, a); lay = {'outfits': 0, 'shoes': 1}.get(k)
        if lay is not None and len(a['deleteVerts']): hide[a['deleteVerts'][a['deleteVerts'] < NV]] = True
        mt = dict(it.get('material') or meta.get('material') or {}); mt['tint'] = c.get(k + '_tint'); mt['solid_on'] = c.get(k + '_solid')
        for q in ('diffuse', 'normal', 'dye', 'solid'):
            if mt.get(q): tex(mt[q])
        prox.append((k, V, w, m, a, mt))
    # цвет кожи вершинами: губы, румянец на щеках, носу и ушах
    lip = sum(np.linalg.norm(tgt('mouth/mouth-' + n), axis=1) for n in ('lowerlip-volume-incr', 'upperlip-volume-incr')); lip = np.clip(lip / np.percentile(lip[lip > 1e-4], 70), 0, 1) ** 1.2; col = np.ones((NV, 3)); fr_ = lambda p, r: np.exp(-(((v - p) / r) ** 2).sum(1))
    eL2, eR2 = [np.array(anc[q]) for q in 'LR']; bl = np.maximum(fr_(eL2 + [.12, -.42, -.1], .30), fr_(eR2 + [-.12, -.42, -.1], .30)); ns = fr_((eL2 + eR2) / 2 + [0, -.42, .35], .2); g_ = c.get('blush', .5); col *= 1 - np.outer(np.clip(bl + ns * .8, 0, 1) * g_, [.03, .20, .20]); col *= 1 - np.outer(lip * c.get('lips', .7), [.18, .46, .42])
    toM = lambda V: (V - [0, fl, 0]) * .1
    sk = find('skins', c['skin'])['material']; tex(sk['diffuse']); emit(name, 'body', toM(v), W, BA['uvs'].reshape(-1, 2), quads(None, BA['faceVerts'], BA['faceUVs'], hide), {k: D * .1 for k, D in ex.items()}, {'diffuse': sk['diffuse'], 'tone': c['tone']}, parts, bin_, col)
    for k, V, w, m, a, mt in prox: 
        if k == 'outfits':
            R, G = comps(a['faceSizes'], a['faceVerts'], toM(V)); H_ = (v[BA['faceVerts']][:, 1].max() - fl) * .1; st = np.concatenate([[0], np.cumsum(a['faceSizes'].astype(int))])
            for kind, sel in (('top', lambda y: y > H_ * .62), ('low', lambda y: y <= H_ * .62)):
                q = [i for i in range(len(R)) if sel(G[R[i]][:, 1].mean())]
                if q: ii = np.concatenate([np.arange(st[i], st[i + 1]) for i in q]); emit(name, kind, toM(V), w, a['uvs'].reshape(-1, 2), quads(a['faceSizes'][q], a['faceVerts'][ii], a['faceUVs'][ii], None), {}, {**mt, 'tint': c.get(kind)}, parts, bin_)
        else: emit(name, k, toM(V), w, a['uvs'].reshape(-1, 2), quads(a['faceSizes'], a['faceVerts'], a['faceUVs'], None), {q: D * .1 for q, D in m.items()} if k not in ('shoes', 'hair') else {}, mt, parts, bin_)
    J = {k: toM(v[i].mean(0)).tolist() for k, i in BM['joints'].items()}; bones = [{'name': b['name'], 'parent': b['parent'], 'head': J[b['head']], 'tail': J[b['tail']]} for b in BM['bones']]
    json.dump({'eyes': {q: toM(np.array(e)).tolist() for q, e in anc.items()}, 'look': c, 'parts': parts, 'bones': bones, 'height': float((v[BA['faceVerts']][:, 1].max() - fl) * .1)}, open(f'{O}/{name}.json', 'w')); open(f'{O}/{name}.bin', 'wb').write(bin_); print(name, round((v[BA['faceVerts']][:, 1].max() - fl) * .1, 2), 'м', len(bin_) // 1000, 'КБ', flush=True)
C = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cast.json')))
for n, c in C.items():
    if not only or n in only: person(n, c)
