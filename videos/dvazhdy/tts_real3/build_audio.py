"""365 дней до Реала, серия 3: голос + музыка + эффекты -> public/real/soundtrack3.wav"""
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
# hook: tense
pad([note(45), note(52), note(57)], 0, 6.6, 0.12, 600)
# Palych: low warm
pad([note(48), note(55), note(60)], 6.6, 11.9, 0.1, 900)
# Liza: tender
for ch, a in [([65, 69, 72, 76], 11.9), ([64, 67, 71, 74], 14.6)]: pad([note(m) for m in ch], a, a + 2.9, 0.1, 2200, 0.6, 0.6)
t0 = 12.0
while t0 < 17.2: pluck(note(81 + [0, 4, 7, 4][int(t0 * 2) % 4]), t0, 0.04, 1.2); t0 += 0.5
# district + mum: playful
for ch, a in [([57, 60, 64], 17.2), ([53, 57, 60], 21.7)]: pad([note(m) for m in ch], a, a + 3.6, 0.1, 1200)
t0, i = 17.3, 0
while t0 < 24.7: pluck(note([69, 72, 76, 72][i % 4]), t0, 0.05); t0 += 0.5; i += 1
# penalties: drone + heartbeat
pad([note(28)], 24.8, 50.6, 0.13, 160, 0.5, 1.0)
pad([note(40), note(46)], 24.8, 50.6, 0.06, 500, 1.0, 1.0)
# flashback: dreamy
for ch, a in [([60, 64, 67, 71], 50.6), ([57, 60, 64, 67], 54.4)]: pad([note(m) for m in ch], a, a + 3.9, 0.1, 1800, 1.0, 1.0)
# ad: light
for ch, a in [([60, 64, 67], 58.2), ([62, 65, 69], 61.0), ([60, 64, 67], 64.5)]: pad([note(m) for m in ch], a, a + 3.6, 0.08, 1500)
# penalty 4: heartbeat then triumph
pad([note(28)], 68.4, 75.7, 0.14, 160, 0.5, 0.3)
for ch, a in [([60, 64, 67, 72], 75.7)]: pad([note(m) for m in ch], a, a + 1.8, 0.14, 2200, 0.05, 0.6)
# Liza
for ch, a in [([65, 69, 72, 76], 77.4)]: pad([note(m) for m in ch], a, a + 5.0, 0.1, 2200, 0.8, 0.8)
# Timur + Liza shout: tense
pad([note(40), note(46)], 82.5, 95.2, 0.13, 500, 0.4, 0.6)
# last kick: deep drone
pad([note(28)], 95.3, 101.2, 0.15, 160, 0.5, 1.0)
pad([note(52), note(53)], 96.5, 101.0, 0.05, 1600, 2.0, 0.5)
# choice + end
for ch, a in [([53, 57, 60, 65], 101.2), ([55, 59, 62, 67], 105.0), ([60, 64, 67, 72], 108.7)]: pad([note(m) for m in ch], a, a + 4.0, 0.12, 1700, 0.8, 0.9)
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
heart(25.0, 26.0, 0.25); heart(35.4, 36.2, 0.25); heart(44.7, 45.4, 0.25); heart(70.6, 75.1, 0.22, 90); heart(95.5, 101.0, 0.25, 100)
for k in (26.05, 36.2, 45.45, 75.25):
    place(sfx, whistle, k - 1.3, 0.12); place(sfx, thump, k - 0.02, 0.6)
for g in (26.55, 45.95): noise(g, 0.5, [300, 3000], 0.35); thud(g, 0.3)
place(sfx, thump, 36.68, 0.7); noise(36.75, 1.2, [300, 1500], 0.2)   # face hit + crowd oh
thud(75.75, 0.5); noise(75.8, 1.5, [400, 3000], 0.25)                # catch + cheer
thud(25.9, 0.4); thud(46.0, 0.35); thud(47.1, 0.3)                    # falls / knees
for a in np.arange(77.4, 78.6, 0.14): tap(a, 0.12)                    # Liza claps
tap(58.9, 0.3); pluck(note(84), 58.95, 0.25, 0.6, sfx); pluck(note(88), 59.07, 0.25, 0.8, sfx)
for a in np.arange(53.6, 57.0, 0.8): tap(a, 0.04)                     # loading ticks
noise(52.3, 0.8, [2000, 8000], 0.15, 'up')                            # flashback whoosh
noise(68.3, 0.6, [2000, 8000], 0.12, 'up')
for a in np.arange(17.3, 19.4, 0.12): tap(a + (a * 7 % 0.05), 0.05)  # crowd claps
mix = voice + (music * 0.9) * duck + sfx * 0.7
st = np.stack([mix, mix], 1); st /= np.abs(st).max() / 0.9
tmp = D / 'mix_raw.wav'; wavfile.write(tmp, SR, (st * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), str(OUT / 'soundtrack3.wav')], check=True)
print('ok', TOTAL)
