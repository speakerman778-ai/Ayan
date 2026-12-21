"""Сверка кадра с числами STYLE.md: python3 check.py кадр.png [кадр референса ...]"""
import sys, cv2, numpy as np
def stats(p):
    im = cv2.imread(p); h, w = im.shape[:2]
    if w > h: im = im[:int(h * .82)]                                 # без водяного знака
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); V = hsv[..., 2] / 2.55; S = hsv[..., 1] / 2.55
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)
    # тонкие линии: чёрная шляпка (closing - кадр) выделяет тёмное уже ~7 px
    b = cv2.morphologyEx(g, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)) - g; m = b > 25
    w1 = []
    for row, mm in zip(b, m):
        i = np.flatnonzero(np.diff(np.r_[0, mm.view(np.uint8), 0])); 
        for a, z in zip(i[::2], i[1::2]):
            if z - a <= 6: seg = row[max(0, a - 3):z + 3]; w1.append(seg.sum() / seg.max())
    dark = 100 * (g < 25).mean()
    return dict(V_med=np.median(V), V_p5=np.percentile(V, 5), S_med=np.median(S), line_px=np.median(w1), black_pct=dark)
for p in sys.argv[1:]: print(p.split('/')[-1], {k: round(float(v), 2) for k, v in stats(p).items()})
