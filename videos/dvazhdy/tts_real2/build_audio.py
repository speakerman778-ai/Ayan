"""365 дней до Реала, серия 2: голос + музыка + эффекты -> public/real/soundtrack2.wav"""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
D = Path(__file__).parent; F2 = D.parent / 'tts_fut2'; OUT = D.parent / 'public' / 'real'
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
# tense hook / bucket
pad([note(45), note(52), note(57)], 0, 5.0, 0.12, 600)
# playful training
for ch, a in [([57, 60, 64], 12.3), ([53, 57, 60], 16.6), ([55, 59, 62], 20.6)]: pad([note(m) for m in ch], a, a + 4.3, 0.1, 1200)
t0, i = 12.4, 0
while t0 < 25.3: pluck(note([69, 72, 76, 72][i % 4]), t0, 0.05); t0 += 0.5; i += 1
# warm evening
for ch, a in [([60, 64, 67], 25.5), ([57, 60, 64], 29.0), ([53, 57, 60], 31.6)]: pad([note(m) for m in ch], a, a + 3.9, 0.1, 1400)
# ad: light
for ch, a in [([60, 64, 67], 35.4), ([62, 65, 69], 39.4), ([60, 64, 67], 44.5)]: pad([note(m) for m in ch], a, a + 4.3, 0.08, 1500)
# montage: driving plucks
t0, i = 49.0, 0
while t0 < 59.4: pluck(note([64, 67, 71, 74][i % 4] + (0 if t0 < 54.3 else 2)), t0, 0.07); t0 += 0.35; i += 1
pad([note(40), note(47)], 49.0, 59.4, 0.12, 500)
# Liza: tender
for ch, a in [([65, 69, 72, 76], 59.5), ([64, 67, 71, 74], 63.5), ([62, 65, 69, 72], 67.7)]: pad([note(m) for m in ch], a, a + 4.4, 0.12, 2200, 0.8, 0.8)
t0 = 59.6
while t0 < 72.0: pluck(note(81 + [0, 4, 7, 4][int(t0 * 2) % 4]), t0, 0.04, 1.2); t0 += 0.5
# Timur / chat: tense low
pad([note(40), note(46)], 76.1, 84.0, 0.14, 500, 0.4, 0.6)
# challenge
pad([note(28)], 83.9, 95.5, 0.14, 160, 0.5, 1.0)
pad([note(52), note(53)], 86.0, 95.0, 0.05, 1600, 2.0, 0.5)
# choice + end
for ch, a in [([53, 57, 60, 65], 95.6), ([55, 59, 62, 67], 100.1), ([60, 64, 67, 72], 104.0)]: pad([note(m) for m in ch], a, a + 4.2, 0.12, 1700, 0.8, 0.9)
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
ring(0.4, 2.6, 0.12)
noise(2.2, 0.6, [200, 1200], 0.2)           # door creak-ish
noise(5.6, 0.9, [600, 5000], 0.5)           # water pour
noise(5.95, 0.5, [300, 4000], 0.6)          # splash
thud(6.55, 0.5)
for a in (12.9, 13.9, 14.8, 54.6, 65.1): place(sfx, thump, a - 0.05, 0.5)
thud(13.25, 0.5); thud(14.25, 0.45)
noise(15.45, 0.8, [300, 4000], 0.6); thud(15.45, 0.4)
noise(18.2, 0.3, [200, 2000], 0.1)
for a in np.arange(26.3, 27.3, 0.25): noise(a, 0.2, [1000, 4000], 0.05)
noise(32.0, 0.5, [200, 1200], 0.15)
tap(40.95, 0.3); pluck(note(84), 41.0, 0.25, 0.6, sfx); pluck(note(88), 41.12, 0.25, 0.8, sfx)
for a in np.arange(49.2, 52.8, 0.55): noise(a, 0.35, [100, 900], 0.12)
thud(53.55, 0.4)
thud(55.6, 0.35)
place(sfx, whistle, 57.0, 0.15)
for a in np.arange(59.6, 66.0, 0.19): thud(a, 0.05)
thud(65.9, 0.55)
for a in (68.6, 68.9, 69.2): tap(a, 0.1)
for a in np.arange(76.3, 79.5, 0.6): tap(a, 0.06)
for a in np.arange(80.0, 82.4, 0.12): tap(a, 0.05)
tap(82.45, 0.3)
for a in (84.1, 84.4, 84.7): thud(a, 0.15)
for a in np.arange(97.7, 99.1, 0.5): tap(a, 0.25)
mix = voice + (music * 0.9) * duck + sfx * 0.7
st = np.stack([mix, mix], 1); st /= np.abs(st).max() / 0.9
tmp = D / 'mix_raw.wav'; wavfile.write(tmp, SR, (st * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), str(OUT / 'soundtrack2.wav')], check=True)
print('ok', TOTAL)
