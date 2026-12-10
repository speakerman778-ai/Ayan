"""Рулетка кошмаров 1 -> public/roul/soundtrack1.wav"""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
D = Path(__file__).parent; OUT = D.parent / 'public' / 'roul'
SR = 48000; TOTAL = json.load(open(D.parent / 'src/series/roul/words.json'))['total']; N = int(TOTAL * SR)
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


pad([note(28), note(35)], 0, TOTAL, 0.14, 220, 1.0, 2.0)
pad([note(52), note(53)], 6.9, 21.6, 0.05, 1200, 1.0, 0.5)
for ch, a, b in [([45,48,52],21.6,30.5),([44,47,50],30.5,38.9),([41,44,48],38.9,41.7),([45,49,52],44.9,52.6),([40,43,47],52.6,57.3)]: pad([note(m) for m in ch], a, b, 0.08, 900, 0.4, 0.6)
pad([note(57),note(60),note(64)], 0, 6.9, 0.06, 2000, 0.1, 0.5)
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


# wheels ticking, slowing down
t0=0.05; dt=0.06
while t0<3.0: tap(t0,0.18); t0+=dt; dt*=1.07
place(sfx, thump, 2.2, 0.4); place(sfx, thump, 3.0, 0.5)
for a in (3.0,3.25,3.5): tap(a,0.4)
ring(9.7, 10.3, 0.08)                                  # message
for a in np.arange(13.7, 15.4, 0.5): thud(a, 0.12)     # steps
noise(15.5, 1.4, [200, 1500], 0.12)                    # door creak
for a in np.arange(17.0, 21.6, 0.31): noise(a, 0.05, [3000, 8000], 0.03)   # lamp buzz
heart(19.0, 21.6, 0.18, 90)
place(sfx, thump, 22.08, 0.5); noise(22.1, 1.2, [60, 400], 0.25)
for a in np.arange(23.9, 25.5, 0.2): thud(a, 0.13)     # running
noise(26.56, 4.0, [1500, 7000], 0.09)                  # shower water
heart(28.2, 30.6, 0.22, 100)
place(sfx, thump, 30.64, 0.5); noise(30.64, 0.8, [200, 2000], 0.2)
for a in np.arange(32.0, 33.6, 0.2): thud(a, 0.13)
for a in np.arange(34.6, 38.9, 0.35): noise(a + rng.uniform(0, .1), 0.25, [1200, 5000], 0.07)   # chains
noise(36.4, 2.2, [40, 300], 0.35, 'up')               # Viy rumble
place(sfx, thump, 37.44, 0.6); thud(37.44, 0.7)
heart(38.9, 41.7, 0.25, 120)
thud(42.95, 1.0); place(sfx, thump, 42.95, 0.8); noise(42.95, 0.8, [200, 4000], 0.35)
for a in (44.9, 45.4, 45.9): thud(a, 0.3)
noise(46.4, 0.3, [800, 6000], 0.2, 'up'); place(sfx, thump, 46.75, 0.9); thud(46.75, 0.8)
thud(48.5, 1.0); place(sfx, thump, 48.5, 0.8); noise(48.5, 1.0, [100, 3000], 0.35)
noise(50.1, 0.5, [1000, 6000], 0.25); noise(50.3, 2.2, [1500, 7000], 0.12)
ring(51.3, 51.9, 0.12); place(sfx, thump, 51.3, 0.7)
noise(52.7, 2.0, [40, 300], 0.3)
pad([note(30), note(31)], 55.3, 57.3, 0.12, 300, 0.2, 0.5)
t0=57.3; dt=0.06
while t0<61.0: tap(t0,0.15); t0+=dt; dt=min(dt*1.02,0.15)
mix = voice + (music * 0.9) * duck + sfx * 0.7
st = np.stack([mix, mix], 1); st /= np.abs(st).max() / 0.9
tmp = D / 'mix_raw.wav'; wavfile.write(tmp, SR, (st * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), str(OUT / 'soundtrack1.wav')], check=True)
print('ok', TOTAL)
