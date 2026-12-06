"""«Фальшивый парень» ч.1: голос + лёгкая музыка + эффекты -> public/love/soundtrack1.wav"""
import json
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
D = Path(__file__).parent; OUT = D.parent / 'public' / 'love'; OUT.mkdir(parents=True, exist_ok=True)
SR = 48000; TOTAL = json.load(open(D / 'timeline.json'))['total']; N = int(TOTAL * SR)
rng = np.random.default_rng(7)
def load(p):
    sr, x = wavfile.read(p); x = x.astype(np.float32) / 32768
    return x.mean(axis=1) if x.ndim > 1 else x
filt = lambda x, k, f: sosfilt(butter(2, f, btype=k, fs=SR, output='sos'), x).astype(np.float32)
def place(buf, clip, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(clip)); buf[i:j] += clip[:j - i] * g
def env(n, a=0.003, d=4.0):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t * d)
note = lambda m: 440 * 2 ** ((m - 69) / 12)
voice = np.zeros(N, np.float32); place(voice, load(D / 'voice48.wav'), 0)
k = int(0.25 * SR); c = np.cumsum(np.concatenate([[0], voice ** 2]))
venv = np.sqrt(np.concatenate([(c[k:] - c[:-k]) / k, np.zeros(k - 1)]))[:N]
duck = 1 - 0.6 * np.clip(venv / (venv.max() * 0.25), 0, 1)
music = np.zeros(N, np.float32); sfx = np.zeros(N, np.float32)
def pluck(f, at, g, dur=0.8):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (4 + h * 3)) / h ** 1.2 for h in range(1, 6))
    place(music, (x * np.minimum(1, t / 0.003)).astype(np.float32), at, g)
def pad(ms, a, b, g):
    n = int((b - a) * SR); t = np.arange(n) / SR; x = np.zeros(n, np.float32)
    for m in ms:
        for det in (-0.08, 0.09): x += np.sin(2 * np.pi * note(m) * 2 ** (det / 12) * t)
    x = filt(x, 'low', 1400) * np.minimum(1, t / 0.8) * np.minimum(1, (t[-1] - t) / 0.8 + 1e-3)
    place(music, x / (np.abs(x).max() + 1e-9), a, g)
# light romcom loop: I-V-vi-IV in C, plucked eighths + bass, slower in the tea scene
prog = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]
bar = 2.0
def loop(a, b, g=0.05, slow=False):
    t0 = a; i = 0
    while t0 < b - 0.1:
        ch = prog[(i // (4 if slow else 8)) % 4]
        step = 0.5 if slow else 0.25
        pluck(note(ch[[0, 1, 2, 1][i % 4]] + 12), t0, g)
        if i % (2 if slow else 4) == 0: pluck(note(ch[0] - 12), t0, g * 1.4, 1.2)
        t0 += step; i += 1
loop(0.0, 15.1)
pad([64, 67, 71], 15.1, 21.9, 0.05)       # volcano flashback
loop(21.9, 57.4)
loop(57.4, 84.5)
pad([60, 64, 67, 72], 84.5, 90.3, 0.06)   # ad
loop(90.3, 94.6)
loop(94.6, 117.0, 0.045, slow=True)       # tea scene: tender
pad([65, 69, 72, 76], 109.6, 117.0, 0.06)
loop(117.0, TOTAL, 0.05)
# sfx
def noise(n): return rng.standard_normal(n).astype(np.float32)
def splat(at):
    n = int(0.35 * SR); x = filt(noise(n), 'low', 700) * env(n, 0.002, 9); place(sfx, x, at, 0.5)
def ding(at, f=1568, g=0.18):
    n = int(0.6 * SR); t = np.arange(n) / SR; place(sfx, (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.01 * t)) * env(n, 0.002, 6), at, g)
def click(at, g=0.25):
    n = int(0.05 * SR); place(sfx, filt(noise(n), 'high', 2000) * env(n, 0.001, 60), at, g)
def shutter(at):
    click(at, 0.35); click(at + 0.07, 0.25)
def pop(at, g=0.25):
    n = int(0.12 * SR); t = np.arange(n) / SR; f = 500 + 900 * t / t[-1]; place(sfx, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 25), at, g)
splat(17.15)
ding(28.3); ding(28.55, 2093)
# pop(37.3)                      # «милый» heart pop
shutter(79.6)
click(85.95, 0.3)              # finger tap on helmet
ding(86.95, 1760); ding(87.1, 2349)   # delivered
pop(103.6, 0.2)
mix = voice + music * duck + sfx
mix /= max(1.0, np.abs(mix).max() / 0.95)
wavfile.write(OUT / 'soundtrack1.wav', SR, (mix * 32767).astype(np.int16))
print('ok', round(TOTAL, 2))
