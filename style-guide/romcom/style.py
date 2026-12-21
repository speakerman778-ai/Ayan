"""style.py — единый стиль «ромком-аниме» для всех серий. Числа и правила: STYLE.md.
Единица длины в рисунке головы — HH (высота головы: макушка y=0, подбородок y=1, центр x=0).
Рисуем pycairo в 2x и уменьшаем: край 10–90% выходит ~1.5 px, как в референсе."""
import colorsys, math
import cairo, cv2, numpy as np

W, H, SS = 1080, 1920, 2

# ---------- палитра ----------
PAL = dict(
    skin='#FCF3EE', skin_low='#FBECE4', skin_sh='#E3BDB9', white='#F6F6F8', white_sh='#D8E6E1',
    lid='#5E4C4D', eyewhite='#FBFAFC', spark='#FAF9FC', blush='#EE8A7A', hatch='#D9606A',
    mouth_in='#D4979C', tongue='#EFBCBF', line_skin='#6B4A48',
    wall='#FCEDCC', wall_low='#FFE9BA', wood='#AF8742', wood_low='#654320')
# толщина линий в ЭКРАННЫХ пикселях кадра 1080: при наезде не меняется (замер ~1.0-1.2, взято x1.2 для телефона)
LINE = dict(face=1.45, hair=1.35, hair_in=1.1, cloth=1.35, fold=1.1, nose=2.0, mouth=1.3, brow=1.15, fine=1.0, min_px=1.0)
INK, INK_A = '#140808', .58          # одни чернила на все заливки: цвет линии = заливка x ~0.6

def rgb(c):
    return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float) / 255 if isinstance(c, str) else np.asarray(c, float)
def hexs(c): return '#%02X%02X%02X' % tuple(int(round(v * 255)) for v in np.clip(c, 0, 1))
def mix(c, t, to='#FFFFFF'): return rgb(c) * (1 - t) + rgb(to) * t
def _g(h): return np.interp(h % 360, [0, 60, 120, 165, 215, 272, 310, 360], [2, 1.8, 1.6, 1.6, 1.3, 1, 1.4, 2])
def shade(c, mat='cloth'):
    """единственный тон тени из базы; mat: skin | hair | cloth"""
    c = rgb(c); h, s, v = colorsys.rgb_to_hsv(*c)
    if mat == 'skin': return c * [.90, .77, .76]
    if s < .05: return c * [.86, .92, .895]
    k, q = (.80, 1.65) if mat == 'hair' else (.80, 1.0)
    g = _g(h * 360)
    if mat == 'cloth' and s < .25: g = max(g, 2.0)      # светлая ткань: насыщенность тени x2
    return np.clip(k * v ** q * (c / v) ** g, 0, 1)
def low(sh): sh = rgb(sh); return np.clip(.88 * sh * (sh / sh.max()) ** .35, 0, 1)
def hair_set(base):
    sh = shade(base, 'hair')
    return dict(base=rgb(base), crown=mix(base, .40), sh=sh, low=low(sh), spot=mix(base, .88), line=sh * .5)

# ---------- холст ----------
class Canvas:
    def __init__(s, w=W, h=H, ss=SS):
        s.w, s.h, s.ss = w, h, ss
        s.surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, w * ss, h * ss)
        s.c = cairo.Context(s.surf); s.c.scale(ss, ss); s.c.set_line_join(cairo.LINE_JOIN_ROUND); s.c.set_line_cap(cairo.LINE_CAP_ROUND)
    def paint_bg(s, img):
        """img: RGB float HxWx3"""
        a = np.dstack([img[..., ::-1], np.ones(img.shape[:2])]).clip(0, 1)
        a = np.ascontiguousarray((cv2.resize(a, (s.w * s.ss, s.h * s.ss)) * 255).round().astype(np.uint8))
        s._keep = a
        q = cairo.ImageSurface.create_for_data(a, cairo.FORMAT_ARGB32, s.w * s.ss, s.h * s.ss)
        s.c.save(); s.c.identity_matrix(); s.c.set_source_surface(q); s.c.paint(); s.c.restore()
    def bgr(s):
        s.surf.flush(); a = np.frombuffer(s.surf.get_data(), np.uint8).reshape(s.h * s.ss, -1, 4)[:, :s.w * s.ss, :3]
        return cv2.resize(a, (s.w, s.h), interpolation=cv2.INTER_AREA)
    def save(s, p): cv2.imwrite(p, s.bgr())

# ---------- пути ----------
# точка: (x, y) — плавная; (x, y, 1) — острый угол
def bez(pts, closed=False):
    P = [(p[0], p[1]) for p in pts]; K = [len(p) > 2 and bool(p[2]) for p in pts]; n = len(P); out = []
    for i in range(n if closed else n - 1):
        b, d = P[i], P[(i + 1) % n]
        a = b if K[i] or (i == 0 and not closed) else P[i - 1]
        e = d if K[(i + 1) % n] or (i + 2 > n - 1 and not closed) else P[(i + 2) % n]
        L = math.hypot(d[0] - b[0], d[1] - b[1])
        def tan(u, v):
            t = (v[0] - u[0], v[1] - u[1]); m = math.hypot(*t) or 1; return t[0] / m * L / 3, t[1] / m * L / 3
        t0, t1 = tan(a, d), tan(b, e)
        out.append((b, (b[0] + t0[0], b[1] + t0[1]), (d[0] - t1[0], d[1] - t1[1]), d))
    return out
def path(c, pts, closed=True):
    B = bez(pts, closed); c.move_to(*B[0][0])
    for _, p, q, d in B: c.curve_to(*p, *q, *d)
    if closed: c.close_path()
def sample(pts, closed=False, n=18):
    r = []
    for a, p, q, d in bez(pts, closed):
        for t in np.linspace(0, 1, n, endpoint=False):
            u = 1 - t; r.append([u**3 * a[k] + 3*u*u*t * p[k] + 3*u*t*t * q[k] + t**3 * d[k] for k in (0, 1)])
    r.append(list(pts[0][:2]) if closed else list(pts[-1][:2])); return np.array(r)
def grad(y0, y1, *cols):
    g = cairo.LinearGradient(0, y0, 0, y1)
    for i, k in enumerate(cols):
        o, k = k if isinstance(k, tuple) and len(k) == 2 else (i / (len(cols) - 1), k); g.add_color_stop_rgb(o, *np.clip(rgb(k), 0, 1))
    return g
def src(c, f):
    c.set_source(f) if isinstance(f, cairo.Pattern) else c.set_source_rgb(*np.clip(rgb(f), 0, 1))
def fill(c, pts, f): path(c, pts); src(c, f); c.fill()
def px(c, v):  # толщина в текущих единицах с нижним пределом в px кадра
    k = math.sqrt(abs(np.linalg.det([c.user_to_device_distance(1, 0), c.user_to_device_distance(0, 1)]))) / SS
    return v / k if v >= .5 else max(v, LINE['min_px'] / k)
def line(c, pts, w, col, t0=.0, t1=.0, closed=False, a=1, mn=True):
    """перо: w >= 0.5 — экранные px и чернила INK (col=None или любой, кроме румянца); меньше — доли единицы; t0/t1 — сужение концов"""
    if w >= .5 and not (isinstance(col, str) and col == PAL['hatch']): col, a = INK, INK_A * a
    p = sample(pts, closed); d = np.gradient(p, axis=0); m = np.hypot(*d.T)[:, None]; m[m == 0] = 1; nrm = np.stack([-d[:, 1], d[:, 0]], 1) / m
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; s /= s[-1]
    q = np.ones(len(p))
    if t0: q = np.minimum(q, (s / t0) ** .6)
    if t1: q = np.minimum(q, ((1 - s) / t1) ** .6)
    hw = ((px(c, w) if mn else w) / 2 * np.clip(q, .12, 1))[:, None]
    o = np.vstack([p + nrm * hw, (p - nrm * hw)[::-1]]); c.move_to(*o[0])
    for z in o[1:]: c.line_to(*z)
    c.close_path(); c.set_source_rgba(*np.clip(rgb(col), 0, 1), a); c.fill()

def shape(c, pts, light, shadow=None, shadows=(), lw=None, lc=None):
    """заливка + ОДНА жёсткая тень (маски обрезаны формой) + тонкий цветной контур"""
    fill(c, pts, light)
    if shadows:
        c.save(); path(c, pts); c.clip()
        for q in shadows: fill(c, q, shadow)
        c.restore()
    if lw: line(c, pts, lw, lc, closed=True)
def glow(c, x, y, r, col, a):
    g = cairo.RadialGradient(x, y, 0, x, y, r); k = rgb(col)
    for t in np.linspace(0, 1, 9): g.add_color_stop_rgba(t, *k, a * (math.exp(-(t * 2.6) ** 2 / 2) - math.exp(-3.38)) )
    c.set_source(g); c.rectangle(x - r, y - r, 2 * r, 2 * r); c.fill()
def oval(c, x, y, rx, ry, rot, f):
    c.save(); c.translate(x, y); c.rotate(math.radians(rot)); c.scale(rx, ry); c.arc(0, 0, 1, 0, 7); c.restore(); src(c, f); c.fill()
def hair_spots(c, spots, col, s=.009, a=.45):
    """ряд овалов-бликов с ореолом: [(x, y, rx, ry, rot)]; вызывать внутри clip волос"""
    for x, y, rx, ry, r in spots:
        c.save(); c.translate(x, y); c.rotate(math.radians(r)); c.scale(1, (ry + s * 2.6) / (rx + s * 2.6)); glow(c, 0, 0, rx + s * 2.6, col, a); c.restore()
    for z in spots: oval(c, *z, col)
def blush(c, x, y, w, k=1., hatch=4):
    """w — ширина глаза; пятно-гаусс + косые штрихи"""
    c.save(); c.translate(x, y); c.scale(1, .58); glow(c, 0, 0, .33 * w * 2.6, PAL['blush'], .55 * k); c.restore()
def hatch(c, x, y, w, n=4, L=.34, ang=-32, a=.9):
    for i in range(n):
        o = (i - (n - 1) / 2) * .2 * w; dx, dy = L * w / 2 * math.cos(math.radians(ang)), L * w / 2 * math.sin(math.radians(ang)); j = (-1) ** i * .03 * w
        line(c, [(x + o - dx, y - dy + j), (x + o, y + j - .008 * w), (x + o + dx, y + dy + j)], LINE['fine'], PAL['hatch'], .3, .3, a=a)

# ---------- палитра глаза ----------
def iris_pal(h, s=.62, dh=18):
    """палитра радужки из тона h (0..360): тёмный верх -> яркий низ, рисунок сдвинут на dh"""
    f = lambda hh, ss, v: colorsys.hsv_to_rgb((hh % 360) / 360, ss, v)
    return dict(base=[(0, f(h, s * 1.2, .20)), (.3, f(h, s * 1.15, .27)), (.5, f(h, s * 1.1, .42)), (.72, f(h, s, .66)), (.9, f(h, s * .85, .83)), (1, f(h, s * .75, .90))],
                facet=[(0, f(h + dh * .5, s * .8, .62)), (.5, f(h + dh, s * .62, .88)), (1, f(h + dh, s * .36, 1))],
                pupil=f(h, s * 1.2, .23), glow=f(h + dh, .10, 1), line=f(h, s * 1.2, .20))
# ---------- фоны ----------
def _grid(): Y, X = np.mgrid[0:H, 0:W].astype(np.float32); return X, Y
def vgrad(*st):
    y = np.linspace(0, 1, H); T = [a for a, _ in st]; C = np.array([rgb(b) for _, b in st])
    return np.repeat(np.stack([np.interp(y, T, C[:, i]) for i in range(3)], 1)[:, None], W, 1).astype(np.float32)
def bg_plain(): return vgrad((0, '#FBEBCA'), (.7, '#FBEBCA'), (1, '#FAE4B7'))
def bg_blur(draw, hh, far=1.):
    """интерьер: draw(ctx) рисует БЕЗ контуров, потом размытие 0.006*HH (дальние предметы far=1.5)"""
    k = Canvas(ss=1); k.c.set_source_rgb(1, 1, 1); k.c.paint(); draw(k.c)
    return cv2.GaussianBlur(k.bgr()[..., ::-1].astype(np.float32) / 255, (0, 0), .006 * hh * far)
def bg_romance(seed=3, bubbles=14, dots=420, shift=(0, 0)):
    """розовый -> кремовый, «дырочные» и мыльные пузыри, искры. shift — сдвиг камеры, px"""
    rng = np.random.default_rng(seed); X, Y = _grid(); X = X - shift[0]; Y = Y - shift[1]
    im = vgrad((0, '#E46FD4'), (.31, '#E47ABF'), (.42, '#E9A7B0'), (.48, '#EBCDA8'), (.60, '#EAE6B4'), (.71, '#EAE6B4'), (.92, '#E7B1C7'), (1, '#E59EC8'))
    st = lambda a, b, v: np.clip((v - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((v - a) / (b - a), 0, 1))
    over = lambda im, c, a: im * (1 - a[..., None]) + rgb(c) * a[..., None]
    A = np.zeros((H, W), np.float32); cut = np.ones_like(A); B = []
    while len(B) < bubbles:
        r = rng.uniform(55, 215); b = (rng.uniform(0, W), H * np.clip(rng.normal(.55, .2), .1, .95), r)
        if all(math.hypot(b[0] - q[0], b[1] - q[1]) > .75 * (r + q[2]) for q in B) or rng.random() < .04: B.append(b)
    for x, y, r in B[::2]:
        d = np.hypot(X - x, Y - y) - r; g = (22 + .38 * r) * .75; A = 1 - (1 - A) * (1 - .92 * np.exp(-np.clip(d, 0, None) ** 2 / (2 * g * g))); cut *= st(-2, 2, d)
    im = over(im, '#EEEDDC', A * cut)
    for x, y, r in B[1::2]:
        d = np.hypot(X - x, Y - y) / r; im = over(im, '#FDFAF5', (.10 + .85 * np.clip(d, 0, 1) ** 5) * st(1 + 1.5 / r, 1 - 1.5 / r, d))
    k = np.zeros((H, W), np.float32)
    for _ in range(dots): cv2.circle(k, (int(rng.uniform(0, W) * 8), int(rng.uniform(0, H) * 8)), int(min(6, 1.3 * rng.lognormal(.3, .5)) * 8), float(rng.uniform(.5, 1)), -1, cv2.LINE_AA, 3)
    k = np.maximum(k, cv2.GaussianBlur(k, (0, 0), 4) * 1.2).clip(0, 1); return (1 - (1 - im) * (1 - k[..., None])).astype(np.float32)
def backlit(img, mask, k=.85): return img * (1 - mask[..., None] * (1 - k))

# ---------- глаз: веко режет радужку сверху ----------
def eye(c, x, y, w, h, pal, m=1, spark=-1, open_=1., look=0., second=False, linecol=None):
    """x,y — внутренний угол; w,h — ширина и высота; m=-1 зеркалит форму (не блики).
    second=True — только линии века для повтора поверх чёлки"""
    c.save(); c.translate(x, y); c.scale(w * m, h); o = 1 - open_
    top = [(-.02, .20, 1), (.14, .055 + o * .5), (.40, -.02 + o * .8), (.68, .015 + o * .8), (.90, .15 + o * .6), (1.04, .36 + o * .2, 1)]
    out = [(-.03, .185, 1), (.12, .005 + o * .5), (.40, -.095 + o * .8), (.70, -.065 + o * .8), (.95, .085 + o * .6), (1.13, .33 + o * .2, 1)]
    if second:
        line(c, out, 1.0, None, .1, .1); line(c, [(p[0], p[1]) for p in top[1:-1]], 1.0, None, .3, .3, a=.6)
    white = [] if second else top + [(1.00, .56), (.93, .78), (.78, .945), (.52, .985), (.28, .93), (.12, .74), (.03, .46)]
    if second:
        line(c, [(.06, -.16 + o * .4), (.36, -.255 + o * .5), (.70, -.215 + o * .5), (.98, -.05 + o * .4)], 1.0, None, .3, .4); c.restore(); return
    fill(c, white, PAL['eyewhite'])
    c.save(); path(c, white); c.clip()
    iw, ix = .68, .16 + look * m
    c.translate(ix, -.03); c.scale(iw, 1.0)
    I = [(.50, -.04), (.80, .05), (.97, .30), (1, .52), (.955, .74), (.85, .90), (.79, .965, 1), (.5, .975), (.21, .965, 1), (.15, .90), (.045, .74), (0, .52), (.03, .30), (.20, .05)]
    fill(c, I, grad(0, 1, *pal['base'])); c.save(); path(c, I); c.clip()
    # рисунок радужки (свой): светлая чаша, в ней три лепестка-дуги и тёмный ромб зрачка
    fill(c, [(.12, .53, 1), (.30, .475), (.50, .46), (.70, .475), (.88, .53, 1), (.86, .72), (.71, .885), (.5, .935), (.29, .885), (.14, .72)], grad(.46, .94, *pal['facet']))
    fill(c, [(.22, .50, 1), (.36, .40), (.5, .36), (.64, .40), (.78, .50, 1), (.70, .655), (.5, .72), (.30, .655)], grad(.36, .72, pal['base'][1][1], pal['base'][3][1]))
    fill(c, [(.5, .30, 1), (.60, .48), (.5, .665, 1), (.40, .48)], pal['pupil'])
    for a0, a1 in ((28, 62), (70, 110), (118, 152)):
        q = lambda r, a: (.5 + r * .40 * math.cos(math.radians(a)), .50 + r * .37 * math.sin(math.radians(a)))
        fill(c, [(*q(.78, a0), 1), q(1.0, (a0 + a1) / 2), (*q(.78, a1), 1), q(.86, (a0 + a1) / 2)], pal['glow'])
    c.restore()
    line(c, I, .012, pal['line'], closed=True)
    s = spark * m; bx = .5 + .36 * s
    # большой блик прорывает контур радужки
    oval(c, bx, .245, .165, .115, -14 * s, PAL['spark']); oval(c, .5 - .27 * s, .40, .055, .040, 0, PAL['spark'])
    c.restore()
    fill(c, out + top[::-1], PAL['lid'])
    fill(c, [(1.00, .22, 1), (1.13, .33, 1), (1.085, .50), (.985, .66, 1), (1.045, .48), (1.03, .36)], PAL['lid'])      # один чистый росчерк во внешнем углу
    line(c, [(.70, .985), (.82, .955), (.93, .86)], .010, '#8A6C68', .4, .5)
    line(c, [(.06, -.16 + o * .4), (.36, -.255 + o * .5), (.70, -.215 + o * .5), (.98, -.05 + o * .4)], .010, linecol if linecol is not None else '#9A7B74', .3, .4)
    c.restore()

def lock(c, L, R, light, sh=None, dark=None, lc=None, w=None):
    """прядь: L и R — кривые от корня к кончику (общая последняя точка); dark — контуры тени"""
    P = [(*L[0][:2], 1)] + L[1:-1] + [(*L[-1][:2], 1)] + R[-2:0:-1] + [(*R[0][:2], 1)]
    fill(c, P, light)
    if dark: 
        c.save(); path(c, P); c.clip()
        for d in dark: fill(c, d, sh)
        c.restore()
    if lc is not None:
        for q in (L, R): line(c, q, w or LINE['hair'], lc, .05, .03)
