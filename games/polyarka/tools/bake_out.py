# шумоподавление по граням, заливка полей, упаковка
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
src, dst, name = sys.argv[1:4]; j = json.load(open(src + '.json')); W, H = j['W'], j['H']; nx, ny, nz = j['p']
a = np.fromfile(src + '.out', np.float32); lm = a[:W * H * 4].reshape(H, W, 4); pr = a[W * H * 4:].reshape(ny, nz, nx, 4).copy(); R = 4.0
out = np.zeros((H, W, 4), np.float32); done = np.zeros((H, W), bool)
def fill(c, ok):
    if ok.all() or not ok.any(): return c
    i = nd.distance_transform_edt(~ok, return_distances=False, return_indices=True); return c[tuple(i)]
for x, y, w, h in j['faces']:
    c = lm[y:y + h, x:x + w].copy(); ok = (c[..., 3] >= 0) & np.isfinite(c[..., :3].sum(-1)); c[~ok] = 0; c = fill(c, ok)
    if not ok.any(): c[:] = 0
    g = np.log(c[..., :3] + .01)
    for s in (1, 2):  # двусторонний фильтр
        num = np.zeros_like(g); den = np.zeros(g.shape[:2] + (1,), np.float32)
        p = np.pad(g, ((2 * s,) * 2, (2 * s,) * 2, (0, 0)), 'edge')
        for dy in range(-2, 3):
            for dx in range(-2, 3):
                q = p[2 * s + dy * s:2 * s + dy * s + h, 2 * s + dx * s:2 * s + dx * s + w]; k = np.exp(-(dx * dx + dy * dy) / 3.) * np.exp(-((q - g).mean(-1, keepdims=True) ** 2) / .03); num += q * k; den += k
        g = num / den
    c[..., :3] = np.exp(g) - .01; c[..., 3] = nd.gaussian_filter(c[..., 3], .45, mode='nearest')
    y0, y1, x0, x1 = max(0, y - 1), min(H, y + h + 2), max(0, x - 1), min(W, x + w + 2); e = np.pad(c, ((y - y0, y1 - y - h), (x - x0, x1 - x - w), (0, 0)), 'edge'); m = ~done[y0:y1, x0:x1]; m[y - y0:y - y0 + h, x - x0:x - x0 + w] = True; out[y0:y1, x0:x1][m] = e[m]; done[y0:y1, x0:x1] = True
out = fill(out, done); q = lambda v: (np.sqrt(np.clip(v / R, 0, 1)) * 255 + .5).astype(np.uint8)
Image.fromarray(q(out[..., :3])).save(f'{dst}/lm_{name}.webp', quality=90, method=5); Image.fromarray((np.clip(out[..., 3], 0, 1) * 255 + .5).astype(np.uint8)).convert('RGB').save(f'{dst}/sun_{name}.webp', quality=82, method=5)
ok = pr[..., 3] >= 0; pr = fill(pr, ok); P = np.concatenate([q(pr[..., :3]), (np.clip(pr[..., 3:], 0, 1) * 255 + .5).astype(np.uint8)], -1); P.tofile(f'{dst}/pr_{name}.bin')
print(name, 'средний свет', out[done][:, :3].mean(0).round(3), 'солнце', out[done][:, 3].mean().round(3), 'пробы', P.nbytes)
