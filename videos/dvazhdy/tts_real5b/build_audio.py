"""365 дней до Реала, серия 5: голос + музыка + эффекты -> public/real/soundtrack3.wav"""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
D = Path(__file__).parent; OUT = D.parent / 'public' / 'real'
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
# hook: comic
for ch, a in [([57, 60, 64], 0), ([53, 57, 60], 3.4), ([55, 59, 62], 6.8), ([57, 60, 64], 10.2)]: pad([note(m) for m in ch], a, a + 3.6, 0.1, 1200)
t0, i = 0.2, 0
while t0 < 13.4: pluck(note([69, 72, 76, 72][i % 4]), t0, 0.05); t0 += 0.5; i += 1
# Ronaldo / Messi / Six: hype
for ch, a in [([60, 64, 67], 13.6), ([62, 65, 69], 16.0), ([64, 67, 71], 18.4)]: pad([note(m) for m in ch], a, a + 2.6, 0.12, 2000, 0.1, 0.6)
t0, i = 13.6, 0
while t0 < 21.4: pluck(note([72, 76, 79, 76][i % 4]), t0, 0.06); t0 += 0.25; i += 1
# lineup: heroic
for ch, a in [([60, 64, 67, 72], 21.6), ([65, 69, 72, 77], 25.6), ([67, 71, 74, 79], 29.4)]: pad([note(m) for m in ch], a, a + 4.2, 0.12, 2200, 0.4, 0.8)
# Liza: tender
for ch, a in [([65, 69, 72, 76], 33.5), ([64, 67, 71, 74], 36.0)]: pad([note(m) for m in ch], a, a + 2.8, 0.1, 2200, 0.6, 0.6)
t0 = 33.6
while t0 < 38.4: pluck(note(81 + [0, 4, 7, 4][int(t0 * 2) % 4]), t0, 0.04, 1.2); t0 += 0.5
# Palych + dog
pad([note(45), note(52)], 38.5, 44.3, 0.1, 700, 0.6, 0.6)
for ch, a in [([57, 60, 64], 44.3), ([53, 57, 60], 46.4)]: pad([note(m) for m in ch], a, a + 2.3, 0.1, 1200)
# Timur: tense
pad([note(40), note(46)], 48.6, 55.2, 0.13, 500, 0.4, 0.6)
# match: drone + heartbeat
pad([note(28)], 55.3, 61.0, 0.15, 160, 0.4, 0.3)
pad([note(52), note(53)], 57.5, 61.0, 0.05, 1600, 1.5, 0.2)
# choice + end
for ch, a in [([53, 57, 60, 65], 61.0), ([55, 59, 62, 67], 64.0), ([60, 64, 67, 72], 67.0)]: pad([note(m) for m in ch], a, a + 3.2, 0.12, 1700, 0.6, 0.9)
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
KICK = 59.8
place(sfx, whistle, 55.5, 0.12)                                # kick-off whistle
for a in np.arange(56.0, 59.6, 0.3): thud(a, 0.14)             # running
heart(56.5, 59.6, 0.22, 110)
place(sfx, thump, KICK, 0.6)                                   # shot
noise(60.3, 0.7, [800, 6000], 0.25, 'up')                      # dive whoosh
noise(21.9, 0.6, [2000, 8000], 0.1, 'up')                      # lineup whoosh
for a in (22.3, 23.6, 24.8, 26.0, 27.2, 28.6): thud(a, 0.15)    # cards
for a in (45.1, 45.4): thud(a, 0.2)                            # dog sits
for a in np.arange(49.0, 50.6, 0.45): thud(a, 0.18)            # Timur team steps
tap(6.4, 0.15); tap(6.6, 0.12)                                 # phones hidden
mix = voice + (music * 0.9) * duck + sfx * 0.7
st = np.stack([mix, mix], 1); st /= np.abs(st).max() / 0.9
tmp = D / 'mix_raw.wav'; wavfile.write(tmp, SR, (st * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), str(OUT / 'soundtrack5.wav')], check=True)
print('ok', TOTAL)
