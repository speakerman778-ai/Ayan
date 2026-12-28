# Общие кирпичики для текстур: бесшовный шум, ячейки, линии, нормаль, запись WebP.
# Все карты периодические. Строка 0 — верх картинки, длины в метрах.
import io, os
import numpy as np
import scipy.fft as F
import scipy.ndimage as nd
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
f32 = np.float32


def sat(a): return np.clip(a, 0, 1)
def ss(a, b, x):
    t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t)
def lerp(a, b, t): return a + (b - a) * t
def hexl(h):
    c = np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    return srgb2lin(c).astype(f32)
def srgb2lin(c): return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def lin2srgb(c):
    c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)


class Tile:
    def __init__(s, metres, out, over=2, seed=1):
        s.m, s.out, s.over = metres, out, over
        s.n = n = out * over
        s.px = metres / n
        s.r = np.random.default_rng(seed)
        a = (np.arange(n, dtype=f32) + .5) * s.px
        s.x, s.y = np.meshgrid(a, a)
        s._fx = F.rfftfreq(n, s.px).astype(f32)[None, :]
        s._fy = F.fftfreq(n, s.px).astype(f32)[:, None]

    # шум с наклоном спектра H между длинами волн big..small (м); ax>1 тянет вдоль x
    def noise(s, big, small=0, H=.8, ax=1, ay=1):
        w = s.r.standard_normal((s.n, s.n), dtype=f32)
        f = np.sqrt((s._fx * ax) ** 2 + (s._fy * ay) ** 2)
        lo = 1 / big
        with np.errstate(divide='ignore', over='ignore'):
            g = np.where(f > 0, np.maximum(f, 1e-9) ** -(H + 1), 0)
        g = g * (1 - np.exp(-(f / lo) ** 4))
        if small: g = g * np.exp(-(f * small) ** 2)
        g[0, 0] = 0
        o = F.irfft2(F.rfft2(w, workers=2) * g.astype(f32), s=(s.n, s.n), workers=2)
        return (o / o.std()).astype(f32)

    def blur(s, a, sig, sy=None):
        sy = sig if sy is None else sy
        g = np.exp(-2 * np.pi ** 2 * ((s._fx * sig) ** 2 + (s._fy * sy) ** 2))
        return F.irfft2(F.rfft2(a, workers=2) * g, s=(s.n, s.n), workers=2).astype(f32)

    def warp(s, a, dx, dy, order=1):
        i = np.arange(s.n, dtype=f32)
        c = np.stack([np.broadcast_to(i[:, None] + dy / s.px, a.shape), np.broadcast_to(i[None, :] + dx / s.px, a.shape)])
        return nd.map_coordinates(a, c, order=order, mode='grid-wrap', output=f32)

    # ячейки: nx*ny центров; отдаёт F1, F2 (м) и номер ячейки. dx,dy — искажение (м)
    def cells(s, nx, ny, jit=.9, dx=0, dy=0, rad=1):
        px, py = s.r.random((2, ny, nx)).astype(f32) * jit + (1 - jit) / 2
        cx, cy = s.m / nx, s.m / ny
        X = (s.x + dx) / cx; Y = (s.y + dy) / cy
        ix = np.floor(X).astype(np.int32); iy = np.floor(Y).astype(np.int32)
        f1 = np.full(X.shape, 1e9, f32); f2 = f1.copy(); idn = np.zeros(X.shape, np.int32)
        for j in range(-rad, rad + 1):
            for i in range(-rad, rad + 1):
                a = (ix + i) % nx; b = (iy + j) % ny
                d = ((ix + i + px[b, a] - X) * cx) ** 2 + ((iy + j + py[b, a] - Y) * cy) ** 2
                m = d < f1
                f2 = np.where(m, f1, np.minimum(f2, d)); f1 = np.where(m, d, f1)
                idn = np.where(m, b * nx + a, idn)
        return np.sqrt(f1), np.sqrt(f2), idn

    def rnd(s, k, idn): return s.r.random(k).astype(f32)[idn]

    # ломаные: список (точки м [[x,y]..], ширина м, яркость 0..1); рисует с заворотом края
    def lines(s, items, k=1):
        im = Image.new('L', (s.n * k, s.n * k)); d = ImageDraw.Draw(im); q = k / s.px
        for pts, w, v in items:
            p = np.asarray(pts, float); wpx = max(1, int(round(w * q)))
            lo, hi = p.min(0) - w, p.max(0) + w
            for ox in (-s.m, 0, s.m):
                for oy in (-s.m, 0, s.m):
                    if hi[0] + ox < 0 or lo[0] + ox > s.m or hi[1] + oy < 0 or lo[1] + oy > s.m: continue
                    d.line([((a + ox) * q, (b + oy) * q) for a, b in p], fill=int(255 * v), width=wpx, joint='curve')
        if k > 1: im = im.resize((s.n, s.n), Image.BOX)
        return np.asarray(im, f32) / 255

    # случайные царапины
    def scratches(s, cnt, L, w, ang=None, spread=np.pi, bend=.15, v=(.3, 1)):
        it = []
        for _ in range(cnt):
            l = s.r.uniform(*L); a = s.r.uniform(-spread, spread) + (ang or 0)
            p = s.r.random(2) * s.m; pts = [p]
            for _ in range(6):
                a += s.r.normal(0, bend); p = p + np.array([np.cos(a), np.sin(a)]) * l / 6; pts.append(p)
            it.append((pts, s.r.uniform(*w), s.r.uniform(*v)))
        return s.lines(it)

    # потёки вниз: размазать источник вниз на длину L (м) с затуханием
    def drip(s, src, L, wob=0.0):
        a = src if not wob else src
        n = s.n; f = s._fy
        lam = 1 / L
        k = 1 / (1 + 2j * np.pi * f / lam)  # экспоненциальный хвост вниз
        o = F.irfft2(F.rfft2(a, workers=2) * k, s=(n, n), workers=2).astype(f32)
        if wob:
            o = s.warp(o, s.noise(.4, .03, ay=3) * wob, 0)
        return o

    # впадины (>0) и выступы (<0) на масштабе sig
    def cav(s, h, sig): return s.blur(h, sig) - h

    def ao(s, h, sigs, k=1.0):
        o = np.ones_like(h)
        for q in sigs: o *= np.exp(-np.maximum(s.cav(h, q), 0) / q * 2.2 * k)
        return o


def col(rgb, like):
    return np.broadcast_to(np.asarray(rgb, f32), like.shape + (3,)).copy()
def mixc(c, rgb, t):
    if not isinstance(rgb, np.ndarray) or rgb.ndim == 1: rgb = np.asarray(rgb, f32)
    return c + (rgb - c) * t[..., None]


def down(a, k):
    if k == 1: return a
    n = a.shape[0] // k
    return a.reshape(n, k, n, k, *a.shape[2:]).mean((1, 3))


def webp(arr, path, kb):
    im = Image.fromarray(arr)
    lo, hi, best = 5, 97, None
    while lo <= hi:
        q = (lo + hi) // 2; b = io.BytesIO()
        im.save(b, 'WEBP', quality=q, method=4, use_sharp_yuv=True)
        if b.tell() <= kb * 1024: best = q; lo = q + 1
        else: hi = q - 1
    b = io.BytesIO(); im.save(b, 'WEBP', quality=best or 5, method=6, use_sharp_yuv=True)
    open(path, 'wb').write(b.getvalue())
    return best, len(b.getvalue()) // 1024


def save(t, name, h, c, rough, ckb, nkb, bump=1.0, tilt=None):
    """h — высота в метрах, c — линейное альбедо, rough 0..1, tilt — добавка к уклону (dx,dy)."""
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * t.px) * bump
    gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * t.px) * bump
    if tilt is not None: gx = gx + tilt[0]; gy = gy + tilt[1]
    q = 1 / np.sqrt(1 + gx * gx + gy * gy)
    n = np.stack([-gx * q, gy * q, q], -1)      # +Y вверх по картинке
    n = down(n, t.over); ln = np.sqrt((n ** 2).sum(-1))
    r = down(sat(rough), t.over)
    a2 = r ** 4 + np.minimum((1 - ln) * 1.0, .18)   # разброс нормали внутри пикселя -> шероховатость
    r = np.clip(a2, 0, 1) ** .25
    n = n / ln[..., None]
    cc = lin2srgb(down(c, t.over)) * 255
    d = t.r.random(cc.shape[:2])[..., None] - .5
    C = np.clip(np.round(cc + d), 0, 255).astype(np.uint8)
    N = np.stack([n[..., 0] * .5 + .5, n[..., 1] * .5 + .5, r], -1)
    N = np.clip(np.round(N * 255), 0, 255).astype(np.uint8)
    os.makedirs(OUT, exist_ok=True)
    a = webp(C, f'{OUT}/tx_{name}_c.webp', ckb); b = webp(N, f'{OUT}/tx_{name}_n.webp', nkb)
    lum = down(c, t.over).mean((0, 1))
    print(f'{name:8s} цвет q{a[0]} {a[1]}КБ  нормаль q{b[0]} {b[1]}КБ  альбедо {lum.round(3)} шерох {r.mean():.2f} уклон {np.abs(n[...,:2]).mean():.2f}', flush=True)
