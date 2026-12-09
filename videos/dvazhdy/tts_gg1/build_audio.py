"""365 дней до Реала, серия 5: голос + музыка + эффекты -> public/real/soundtrack3.wav"""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
D = Path(__file__).parent; OUT = D.parent / 'public' / 'gamer'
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

# hook: comic win
for ch, a in [([60, 64, 67, 72], 0.0), ([65, 69, 72, 77], 1.5)]: pad([note(m) for m in ch], a, a + 1.6, 0.11, 2400, 0.05, 0.4)
t0 = 0.1
while t0 < 3.0: pluck(note([72, 76, 79, 84][int(t0 * 4) % 4]), t0, 0.05); t0 += 0.25
pad([note(40)], 3.6, 5.0, 0.1, 400, 0.1, 0.4)
# yard: light comic
for ch, a in [([57, 60, 64], 5.0), ([55, 59, 62], 7.4), ([53, 57, 60], 9.6)]: pad([note(m) for m in ch], a, a + 2.6, 0.09, 1200)
t0 = 5.1
while t0 < 7.1: pluck(note([69, 72, 76, 72][int(t0 * 2) % 4]), t0, 0.045); t0 += 0.5
t0 = 7.6
while t0 < 11.4: pluck(note([64, 60, 57, 60][int(t0 * 2) % 4]), t0, 0.04); t0 += 0.5
# notice: tense
pad([note(33), note(40)], 13.4, 19.9, 0.14, 400, 0.4, 0.4)
pad([note(52), note(53)], 15.5, 19.9, 0.05, 1500, 1.5, 0.3)
# sale: sad
for ch, a in [([45, 48, 52], 19.9), ([41, 45, 48], 22.0)]: pad([note(m) for m in ch], a, a + 2.4, 0.1, 900, 0.5, 0.6)
# morning + mum
pad([note(50), note(57)], 24.3, 27.6, 0.08, 700, 0.3, 0.4)
for ch, a in [([55, 59, 62, 67], 27.6), ([57, 60, 64, 69], 29.2)]: pad([note(m) for m in ch], a, a + 1.8, 0.1, 1800, 0.3, 0.5)
# dawn field: hope
for ch, a in [([53, 57, 60, 65], 31.0), ([48, 52, 55, 60], 34.0), ([50, 53, 57, 62], 37.0)]: pad([note(m) for m in ch], a, a + 3.2, 0.09, 1400, 0.8, 0.8)
pad([note(40), note(47)], 40.2, 43.3, 0.08, 600, 0.2, 0.4)
for ch, a in [([55, 59, 62, 67], 43.3)]: pad([note(m) for m in ch], a, a + 2.4, 0.1, 1800, 0.4, 0.8)
# choice
for ch, a in [([53, 57, 60, 65], 45.5), ([55, 59, 62, 67], 51.5), ([57, 60, 64, 69], 55.5), ([53, 57, 60, 65], 59.5)]: pad([note(m) for m in ch], a, a + (6.0 if a < 59 else TOTAL - a), 0.11, 1700, 0.6, 0.9)
for a in (48.0, 51.7, 55.6): pluck(note(76), a, 0.08, 1.2); pluck(note(83), a + 0.08, 0.05, 1.2)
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

for a in np.arange(0.2, 1.4, 0.08): tap(a, 0.12)                 # keyboard mash
noise(0.5, 0.7, [800, 5000], 0.18)                             # crowd in game
thud(1.0, 0.25)                                                # bounce in chair
noise(2.9, 0.35, [600, 3000], 0.15, 'up')                      # chair creak
thud(3.35, 0.8); place(sfx, thump, 3.35, 0.4); noise(3.35, 0.5, [200, 2500], 0.35)
tap(3.55, 0.5); tap(3.62, 0.3); tap(3.72, 0.4); tap(3.9, 0.3)   # cans
for a in np.arange(5.3, 6.3, 0.27): thud(a, 0.12)              # steps
noise(6.9, 0.3, [600, 4000], 0.2, 'up')                        # whoosh
thud(7.35, 0.75); noise(7.35, 0.4, [200, 2000], 0.3)
for a in (7.8, 8.4): thud(a, 0.12)                             # ball rolls
noise(7.6, 1.6, [800, 4000], 0.08)                             # laughs
noise(13.75, 0.35, [1500, 8000], 0.3)                          # paper tear
tap(21.55, 0.6); noise(21.55, 0.12, [2000, 9000], 0.3)         # camera shutter
for a in np.arange(22.2, 23.6, 0.12): tap(a, 0.1)              # typing
noise(24.3, 0.6, [200, 1500], 0.2); thud(24.45, 0.25)          # door
for a in np.arange(24.6, 25.3, 0.35): thud(a, 0.12)
for a in np.arange(31.2, 33.0, 0.4): thud(a, 0.1)
place(sfx, thump, 40.9, 0.35); noise(40.95, 0.5, [600, 3000], 0.12)
place(sfx, thump, 41.45, 0.7); thud(41.45, 0.4)                # bonk
thud(41.85, 0.7); noise(41.85, 0.4, [200, 2000], 0.3)          # fall
thud(42.2, 0.3); thud(42.55, 0.2); noise(42.5, 0.5, [300, 2500], 0.2)  # bounces, net
noise(41.5, 0.8, [3000, 8000], 0.06)                           # birds scatter
thud(43.3, 0.2)
noise(45.3, 0.4, [800, 6000], 0.25, 'up')
mix = voice + (music * 0.9) * duck + sfx * 0.7
st = np.stack([mix, mix], 1); st /= np.abs(st).max() / 0.9
tmp = D / 'mix_raw.wav'; wavfile.write(tmp, SR, (st * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), str(OUT / 'soundtrack1.wav')], check=True)
print('ok', TOTAL)
