"""Раскадровки огня: python3 -I tools/ogon.py папка_с_raw куда  (три полосы друг под другом: жар, свет, плотность; 8x8 кадров)"""
import sys, numpy as np
from PIL import Image
src, out = sys.argv[1:3]
for n in ('boom', 'fire', 'smoke'):
    a = np.fromfile(f'{src}/{n}.raw', np.uint8).reshape(-1, 128, 128, 3).astype(np.float32)
    if n == 'fire':  # зацикливание: конец плавно переходит в кадры до начала
        F = 64; k = len(a) - F; b = a[k:].copy()
        for i in range(k): w = (i + 1) / (k + 1); b[F - k + i] = b[F - k + i] * (1 - w) + a[i] * w
        a = b
    a = a[:64]; at = np.zeros((1024 * 3, 1024), np.uint8)
    for i, f in enumerate(a):
        y, x = i // 8 * 128, i % 8 * 128
        for c in range(3): at[c * 1024 + y:c * 1024 + y + 128, x:x + 128] = f[..., c]
    Image.fromarray(at).save(f'{out}/fx_{n}.webp', quality=72, method=6)
