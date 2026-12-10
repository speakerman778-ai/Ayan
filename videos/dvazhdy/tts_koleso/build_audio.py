"""Колесо ночи, серия 1: голос + тихий эмбиент + эффекты -> public/koleso/soundtrack1.wav"""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
D = Path(__file__).parent; OUT = D.parent / 'public' / 'koleso'; OUT.mkdir(exist_ok=True)
SR = 48000; TOTAL = 91.3; N = int(TOTAL * SR)
rng = np.random.default_rng(7)
def load(p):
    sr, x = wavfile.read(p); x = x.astype(np.float32) / 32768
    if x.ndim > 1: x = x.mean(axis=1)
    return x
filt = lambda x, k, f: sosfilt(butter(2, f, btype=k, fs=SR, output='sos'), x).astype(np.float32)
def place(buf, clip, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(clip)); buf[i:j] += clip[:j - i] * g
note = lambda m: 440 * 2 ** ((m - 69) / 12)
voice = np.zeros(N, np.float32); place(voice, load(D / 'voice48.wav'), 0)
k = int(0.25 * SR); c = np.cumsum(np.concatenate([[0], voice ** 2]))
venv = np.sqrt(np.concatenate([(c[k:] - c[:-k]) / k, np.zeros(k - 1)]))[:N]
duck = 1 - 0.7 * np.clip(venv / (venv.max() * 0.25), 0, 1)
music = np.zeros(N, np.float32)
def pad(fr, a, b, g, cutoff=900):
    n = int((b - a) * SR); t = np.arange(n) / SR; x = np.zeros(n, np.float32)
    for f in fr:
        for det in (-0.1, 0, 0.11):
            ph = rng.uniform(0, 6.28); ff = f * 2 ** (det / 12)
            for h in range(1, 6): x += np.sin(2 * np.pi * ff * h * t + ph * h) / h ** 1.4
    x = filt(x, 'low', cutoff) * np.minimum(1, t / 0.8) * np.minimum(1, (t[-1] - t) / 0.8 + 1e-3)
    place(music, x / (np.abs(x).max() + 1e-9), a, g)
pad([note(33), note(40)], 0, TOTAL, 0.12, 250)
for ch, a, b in [([45, 48, 52], 0, 19.3), ([41, 45, 48], 19.3, 27.9), ([40, 43, 46], 27.9, 38.9), ([45, 49, 52], 38.9, 50.1), ([38, 41, 44], 50.1, 59.9), ([41, 45, 48], 59.9, 73.8), ([40, 43, 46], 73.8, 81.5), ([45, 48, 52], 81.5, TOTAL)]:
    pad([note(m) for m in ch], a, b, 0.07, 1000)
sfx = np.zeros(N, np.float32)
S = {n: load(D / f'{n}.wav') for n in 'wheel bark slap mask gate shower clang ping lights'.split()}
def thud(at, g):
    n = int(0.4 * SR); t = np.arange(n) / SR
    place(sfx, (np.sin(2 * np.pi * (70 - 40 * t) * t) * np.exp(-t / 0.08)).astype(np.float32), at, g)
for a in np.arange(0, 5.0, 0.95): place(sfx, S['wheel'], a, 0.5)
for a in (5.3, 6.3, 7.3, 8.3): place(sfx, S['wheel'], a, 0.45)
for a in (10.5, 11.5, 12.5, 13.5): place(sfx, S['wheel'], a, 0.45)
for a in (7.96, 9.18, 12.62, 14.1, 17.9, 53.06, 61.36): thud(a, 0.6)
place(sfx, S['ping'], 26.36, 0.4)
place(sfx, S['mask'], 31.2, 0.8); place(sfx, S['mask'], 32.3, 0.6)
for a in np.arange(33.5, 35.5, 0.28): thud(a, 0.25)
place(sfx, S['shower'], 36.0, 0.7); place(sfx, S['shower'], 37.0, 0.5); place(sfx, S['shower'], 38.0, 0.4)
place(sfx, S['bark'], 39.3, 0.8)
place(sfx, S['slap'], 47.5, 1.0); place(sfx, S['clang'], 47.8, 0.7)
place(sfx, S['lights'], 51.2, 0.8)
place(sfx, S['gate'], 56.5, 1.0)
place(sfx, S['gate'], 68.4, 0.5)
place(sfx, S['ping'], 74.5, 0.6); place(sfx, S['ping'], 78.4, 0.5)
for a in np.arange(81.5, TOTAL - 1, 0.95): place(sfx, S['wheel'], a, 0.2)
mix = voice + music * duck + sfx * 0.55
st = np.stack([mix, mix], 1); st /= np.abs(st).max() / 0.9
tmp = D / 'mix_raw.wav'; wavfile.write(tmp, SR, (st * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), str(OUT / 'soundtrack1.wav')], check=True)
tmp.unlink(); print('ok')
