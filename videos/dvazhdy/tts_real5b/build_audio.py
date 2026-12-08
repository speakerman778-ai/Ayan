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
# hook: tense
pad([note(40), note(47)], 0, 10.2, 0.13, 500, 0.4, 0.6)
pad([note(52), note(55)], 3.0, 10.2, 0.05, 1400, 1.5, 0.6)
# boys: light comic
for ch, a in [([57, 60, 64], 10.0), ([53, 57, 60], 13.2), ([55, 59, 62], 16.4), ([57, 60, 64], 20.4)]: pad([note(m) for m in ch], a, a + 4.2, 0.1, 1200)
t0, i = 10.1, 0
while t0 < 24.4: pluck(note([69, 72, 76, 72][i % 4]), t0, 0.045); t0 += 0.5; i += 1
# Bugai: threat
pad([note(33), note(40)], 24.6, 30.2, 0.16, 300, 0.3, 0.6)
# Liza: tender
for ch, a in [([65, 69, 72, 76], 30.2), ([64, 67, 71, 74], 32.9)]: pad([note(m) for m in ch], a, a + 2.8, 0.1, 2200, 0.6, 0.6)
t0 = 30.3
while t0 < 35.4: pluck(note(81 + [0, 4, 7, 4][int(t0 * 2) % 4]), t0, 0.04, 1.2); t0 += 0.5
# first half: drive
pad([note(28)], 35.6, 41.0, 0.15, 160, 0.3, 0.3)
pad([note(52), note(55), note(59)], 35.8, 41.0, 0.06, 1800, 0.5, 0.2)
# sad after goal
for ch, a in [([45, 48, 52], 41.2), ([41, 45, 48], 45.0)]: pad([note(m) for m in ch], a, a + 4.2, 0.1, 900, 0.6, 0.8)
# half-time: Palych, hope rising
for ch, a in [([45, 52], 49.3), ([48, 55, 60], 52.0), ([53, 57, 60, 65], 54.4)]: pad([note(m) for m in ch], a, a + 2.8, 0.1, 1200, 0.6, 0.6)
for ch, a in [([65, 69, 72, 76], 56.8), ([64, 67, 71, 74], 59.0)]: pad([note(m) for m in ch], a, a + 2.6, 0.09, 2200, 0.6, 0.6)
# second half: heroic
for ch, a in [([60, 64, 67, 72], 61.5), ([65, 69, 72, 77], 64.4), ([67, 71, 74, 79], 66.8), ([72, 76, 79, 84], 67.4)]: pad([note(m) for m in ch], a, a + 2.8, 0.12, 2400, 0.2, 0.8)
t0 = 64.4
while t0 < 67.3: pluck(note([72, 76, 79, 84][int(t0 * 4) % 4]), t0, 0.05); t0 += 0.25
# last minute: drone + heartbeat
pad([note(28)], 72.0, 81.6, 0.15, 160, 0.4, 0.3)
pad([note(52), note(53)], 77.3, 81.6, 0.06, 1600, 1.5, 0.2)
# choice
for ch, a in [([53, 57, 60, 65], 81.6), ([55, 59, 62, 67], 84.6), ([57, 60, 64, 69], 87.6)]: pad([note(m) for m in ch], a, a + 3.4, 0.12, 1700, 0.6, 0.9)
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
scratch(0.3, 2.8)                                              # chalk
for a in np.arange(24.8, 26.8, 0.4): thud(a, 0.2)              # team steps
for a in np.arange(25.0, 26.8, 0.55): thud(a, 0.35)            # Bugai steps
place(sfx, whistle, 35.8, 0.12)                                # kick-off
for a in np.arange(36.3, 40.3, 0.29): thud(a, 0.16)            # Bugai runs
thud(38.25, 0.5); noise(38.2, 0.4, [300, 3000], 0.3)           # Red knocked down
place(sfx, thump, 40.35, 0.6)                                  # shot
noise(40.9, 0.5, [200, 2000], 0.2)                             # ball in the tyres
scratch(49.8, 51.4)                                            # stick on the ground
tap(58.3, 0.25)                                                # bottle on the bench
place(sfx, whistle, 61.5, 0.12)
place(sfx, thump, 61.9, 0.5); thud(62.35, 0.4)                 # shot, catch
noise(63.5, 0.4, [800, 6000], 0.25, 'up'); place(sfx, thump, 63.7, 0.3)
noise(64.4, 0.9, [600, 4000], 0.12, 'dec')                     # ball flying
thud(65.3, 0.3); place(sfx, thump, 66.8, 0.6); noise(67.25, 0.5, [200, 2000], 0.25)
noise(67.4, 1.6, [400, 3000], 0.18)                            # cheering noise
thud(70.0, 0.2); tap(70.75, 0.3)                               # Liza jumps, poster
thud(73.05, 0.55); noise(73.0, 0.4, [300, 3000], 0.3)          # foul
for a in np.arange(73.4, 74.4, 0.25): thud(a, 0.14)
thud(76.2, 0.45)                                               # shove
for a in np.arange(80.0, 81.6, 0.29): thud(a, 0.2)
heart(80.0, 81.6, 0.25, 120)
noise(81.2, 0.4, [800, 6000], 0.25, 'up')
mix = voice + (music * 0.9) * duck + sfx * 0.7
st = np.stack([mix, mix], 1); st /= np.abs(st).max() / 0.9
tmp = D / 'mix_raw.wav'; wavfile.write(tmp, SR, (st * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), str(OUT / 'soundtrack5.wav')], check=True)
print('ok', TOTAL)
