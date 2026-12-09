"""365 дней до Реала, серия 5: голос + музыка + эффекты -> public/real/soundtrack3.wav"""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
D = Path(__file__).parent; OUT = D.parent / 'public' / 'tyap'
SR = 48000; TOTAL = json.load(open(D / 'timeline.json'))['total']; N = int(TOTAL * SR)
rng = np.random.default_rng(23)
def load(p):
    sr, x = wavfile.read(p); x = x.astype(np.float32) / 32768
    if x.ndim > 1: x = x.mean(axis=1)
    return x
filt = lambda x, k, f: sosfilt(butter(2, f, btype=k, fs=SR, output='sos'), x).astype(np.float32)
def place(buf, clip, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(clip)); buf[i:j] += clip[:j - i] * g
def fade(n, a=0.02, r=0.05):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, (t[-1] - t) / max(r, 1e-4))
note = lambda m: 440 * 2 ** ((m - 69) / 12)
voice = np.zeros(N, np.float32); place(voice, load(D / 'voice48.wav'), 0)
k = int(0.25 * SR); c = np.cumsum(np.concatenate([[0], voice ** 2]))
venv = np.sqrt(np.concatenate([(c[k:] - c[:-k]) / k, np.zeros(k - 1)]))[:N]
duck = 1 - 0.75 * np.clip(venv / (venv.max() * 0.25), 0, 1)
music = np.zeros(N, np.float32)
def pad(fr, a, b, g, cutoff=900, attack=1.0, release=1.0):
    n = int((b - a) * SR); t = np.arange(n) / SR; x = np.zeros(n, np.float32)
    for f in fr:
        for det in (-0.1, 0, 0.11):
            ph = rng.uniform(0, 6.28); ff = f * 2 ** (det / 12)
            for h in range(1, 7): x += np.sin(2 * np.pi * ff * h * t + ph * h) / h ** 1.4
    x = filt(x, 'low', cutoff) * np.minimum(1, t / attack) * np.minimum(1, (t[-1] - t) / release + 1e-3)
    place(music, x / (np.abs(x).max() + 1e-9), a, g)
def pluck(f, at, g, dur=0.9, buf=None):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (3 + h * 2)) / h for h in range(1, 6))
    place(music if buf is None else buf, (x * fade(n, 0.003, 0.1)).astype(np.float32), at, g)

# dark drone throughout, tense layers
pad([note(28), note(35)], 0, TOTAL, 0.13, 220, 1.0, 2.0)
pad([note(52), note(53)], 0, 9.4, 0.05, 1400, 0.3, 0.5)
for ch, a in [([45, 48, 52], 9.4), ([41, 45, 48], 13.9), ([43, 46, 50], 18.4), ([45, 48, 52], 25.1), ([41, 45, 48], 29.3)]: pad([note(m) for m in ch], a, a + 4.6, 0.08, 900, 0.6, 0.8)
pad([note(40), note(41)], 35.9, 46.0, 0.07, 700, 1.0, 0.6)
for ch, a in [([38, 45, 50], 46.0), ([40, 47, 52], 50.0)]: pad([note(m) for m in ch], a, a + 4.6, 0.08, 900, 0.3, 0.6)
for ch, a in [([45, 48, 52], 54.6), ([41, 44, 48], 59.4), ([40, 43, 47], 64.6)]: pad([note(m) for m in ch], a, a + 5.0, 0.09, 800, 0.4, 0.8)
for ch, a in [([41, 45, 48, 52], 75.2), ([43, 47, 50, 55], 80.0)]: pad([note(m) for m in ch], a, a + (5.0 if a < 80 else TOTAL - a), 0.1, 1500, 0.6, 1.0)
t0 = 0.0
while t0 < 9.4: pluck(note([64, 63][int(t0 * 2) % 2]), t0, 0.035, 0.5); t0 += 0.5
# sfx
sfx = np.zeros(N, np.float32)
_n = int(0.25 * SR); _t = np.arange(_n) / SR
thump = ((np.sin(2 * np.pi * (140 - 200 * _t) * _t) * np.exp(-_t / 0.04)) + filt(rng.standard_normal(_n).astype(np.float32), 'band', [800, 5000]) * np.exp(-_t / 0.01) * 0.6).astype(np.float32)
_n = int(0.6 * SR); _t = np.arange(_n) / SR
whistle = (np.sin(2 * np.pi * 2900 * _t + 8 * np.sin(2 * np.pi * 40 * _t)) * fade(_n, 0.02, 0.1)).astype(np.float32)
def thud(at, g):
    n = int(0.4 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (70 - 40 * t) * t) * np.exp(-t / 0.08) + filt(rng.standard_normal(n).astype(np.float32), 'low', 400) * np.exp(-t / 0.05) * 0.5
    place(sfx, x.astype(np.float32), at, g)
def noise(at, dur, band, g, env='dec'):
    n = int(dur * SR); t = np.linspace(0, 1, n)
    x = filt(rng.standard_normal(n).astype(np.float32), 'band', band)
    e = np.exp(-t * 4) if env == 'dec' else t ** 2
    place(sfx, (x * e * fade(n, 0.01, 0.05)).astype(np.float32), at, g)
def ring(a, b, g):
    n = int((b - a) * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 2400 * t) * (np.sin(2 * np.pi * 16 * t) > 0) * (np.sin(2 * np.pi * 2 * t) > -0.3)
    place(sfx, x.astype(np.float32) * fade(n), a, g)
def tap(at, g=0.25):
    n = int(0.05 * SR); t = np.arange(n) / SR
    place(sfx, (np.sin(2 * np.pi * 1800 * t) * np.exp(-t / 0.01)).astype(np.float32), at, g)
def heart(a, b, g, bpm=110):
    t0 = a
    while t0 < b: thud(t0, g); thud(t0 + 0.18, g * 0.6); t0 += 60 / bpm
def scratch(a, b):
    t0 = a
    while t0 < b: noise(t0, 0.14, [2500, 9000], 0.12, 'dec'); t0 += 0.17

for a in np.arange(0.1, 9.4, 0.17): thud(a + rng.uniform(0, 0.05), 0.09)      # many running feet
noise(0.5, 8.5, [300, 2500], 0.05)                                            # crowd rumble
place(sfx, thump, 6.6, 0.25)
noise(18.6, 1.2, [400, 3000], 0.08); thud(19.85, 0.55); noise(19.85, 0.3, [300, 3000], 0.25)
for a in (22.5, 23.3, 24.1): place(sfx, thump, a, 0.5); thud(a, 0.3)        # bag hits
for a in np.arange(38.2, 43.0, 0.16): thud(a + rng.uniform(0, 0.05), 0.09)
noise(38.4, 4.6, [300, 2500], 0.06)
noise(43.3, 1.2, [100, 600], 0.1)
thud(46.15, 0.8); place(sfx, thump, 46.15, 0.3)                              # fist on desk
ring(47.6, 48.8, 0.06)
for a in np.arange(51.9, 54.5, 0.45): thud(a, 0.1)                           # investigators' steps
thud(59.45, 0.9); place(sfx, thump, 59.45, 0.6)                              # gavel
thud(64.6, 0.6); noise(64.6, 1.2, [60, 400], 0.25)
heart(64.8, 66.6, 0.22, 70)
for a in np.arange(67.0, 74.5, 0.8): thud(a, 0.08)                           # steps in corridor
noise(85.0, 0.4, [800, 6000], 0.2, 'up')
mix = voice + (music * 0.9) * duck + sfx * 0.7
st = np.stack([mix, mix], 1); st /= np.abs(st).max() / 0.9
tmp = D / 'mix_raw.wav'; wavfile.write(tmp, SR, (st * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), str(OUT / 'soundtrack1.wav')], check=True)
print('ok', TOTAL)
