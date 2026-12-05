"""ОКНО НАПРОТИВ: voice + quiet synthesized SFX, no music. Writes public/okno/soundtrack.wav."""
import json
import subprocess
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter

D = Path(__file__).parent
OUT = D.parent / 'public' / 'okno'
SR = 48000
TOTAL = json.load(open(D / 'timeline.json'))['total']
N = int(TOTAL * SR)
rng = np.random.default_rng(11)

sr, v = wavfile.read(D / 'voice48.wav')
assert sr == SR
v = v.astype(np.float32) / 32768
if v.ndim > 1:
    v = v.mean(axis=1)
voice = np.zeros(N, np.float32)
voice[: min(N, len(v))] = v[:N]


def bp(x, lo, hi, order=2):
    b, a = butter(order, [lo / (SR / 2), hi / (SR / 2)], 'band')
    return lfilter(b, a, x).astype(np.float32)


def lp(x, hi, order=2):
    b, a = butter(order, hi / (SR / 2), 'low')
    return lfilter(b, a, x).astype(np.float32)


def hp(x, lo, order=2):
    b, a = butter(order, lo / (SR / 2), 'high')
    return lfilter(b, a, x).astype(np.float32)


tt = np.arange(N) / SR


def env(t0, t1, fade=0.3):
    e = np.clip((tt - t0) / fade, 0, 1) * np.clip((t1 - tt) / fade, 0, 1)
    return e.astype(np.float32)


sfx = np.zeros(N, np.float32)


def place(sig, at, gain):
    i = int(at * SR)
    j = min(N, i + len(sig))
    if 0 <= i < N:
        sfx[i:j] += sig[: j - i].astype(np.float32) * gain


def noise(sec):
    return rng.standard_normal(int(sec * SR)).astype(np.float32)


# ---- fridge hum (the flat), stops at 46.3 s
k = tt
hum = (np.sin(2 * np.pi * 50 * k) + 0.5 * np.sin(2 * np.pi * 100 * k) + 0.25 * np.sin(2 * np.pi * 150 * k)).astype(np.float32)
hum += lp(rng.standard_normal(N).astype(np.float32), 300) * 0.3
hum_g = np.clip((46.3 - tt) / 0.25, 0, 1) * (0.6 + 0.4 * np.sin(tt * 0.5) ** 2)
sfx += hum * hum_g.astype(np.float32) * 0.016

# ---- evening yard ambience (exterior shots): far traffic + soft air
EXT = [(4.0, 10.0), (12.1, 17.72), (24.7, 26.69), (48.2, 50.97), (57.5, 60.9), (113.2, 115.4), (123.4, TOTAL)]
outside = sum(env(a, b, 0.15) for a, b in EXT)
traffic = lp(rng.standard_normal(N).astype(np.float32), 260) * (0.7 + 0.3 * np.sin(tt * 0.31))
air = bp(rng.standard_normal(N).astype(np.float32), 400, 1800)
sfx += (traffic * 0.05 + air * 0.012) * outside
# distant room tone everywhere else (very quiet)
sfx += bp(rng.standard_normal(N).astype(np.float32), 120, 600) * 0.004 * (1 - np.clip(outside, 0, 1))


# ---- notification: soft two-tone
def ding(at, g=0.07, f=1320):
    n = int(0.6 * SR)
    kk = np.arange(n) / SR
    s = (np.sin(2 * np.pi * f * kk) + 0.4 * np.sin(2 * np.pi * f * 1.5 * kk)) * np.exp(-kk * 8)
    place(s, at, g)
    s2 = np.sin(2 * np.pi * f * 1.25 * kk) * np.exp(-kk * 8)
    place(s2, at + 0.11, g * 0.7)


for a in (3.3, 33.15, 46.2, 56.92, 66.55, 116.3, 119.55):
    ding(a)
ding(79.05, 0.06, 1560)  # delivered


def click(at, g=0.25, lo=2000, hi=8000, dec=0.004):
    m = int(0.04 * SR)
    place(bp(noise(0.04), lo, hi) * np.exp(-np.arange(m) / (dec * SR)), at, g)


# shutter clicks: selfie + two screenshots
for a in (0.45, 28.62, 29.52):
    click(a, 0.18)
    click(a + 0.06, 0.12)
# light switch, lamp button, phone taps
click(44.05, 0.4, 1200, 6000, 0.006)
click(44.1, 0.15, 400, 2000, 0.01)
click(53.86, 0.3, 1500, 7000, 0.005)
for i in range(7):
    click(55.5 + i * 0.075, 0.05, 2500, 9000, 0.003)
click(77.5, 0.12, 2000, 9000, 0.004)

# message sent whoosh
m = int(0.3 * SR)
place(bp(noise(0.3), 800, 5000) * np.sin(np.linspace(0, np.pi, m)) ** 2, 56.06, 0.05)

# ---- curtain rustle
m = int(0.9 * SR)
r = bp(noise(0.9), 1500, 7000) * (np.sin(np.linspace(0, np.pi, m)) ** 1.5) * (0.6 + 0.4 * np.abs(np.sin(np.linspace(0, 18, m))))
place(r, 27.45, 0.10)
# flashback: fabric of the cardigan
m = int(0.6 * SR)
place(bp(noise(0.6), 1000, 5000) * np.sin(np.linspace(0, np.pi, m)) ** 2, 35.25, 0.06)
# draft moves the curtains at night
m = int(1.8 * SR)
place(bp(noise(1.8), 600, 3000) * np.sin(np.linspace(0, np.pi, m)) ** 2, 121.2, 0.035)

# ---- soft steps: Sonya to the switch, crouch walk
for a in np.arange(71.65, 73.0, 0.52):
    m = int(0.12 * SR)
    place(lp(noise(0.12), 900) * np.exp(-np.arange(m) / (0.03 * SR)), a, 0.10)

# ---- Ares: connect chime
n = int(0.7 * SR)
kk = np.arange(n) / SR
chime = (np.sin(2 * np.pi * 880 * kk) * (kk < 0.12) + np.sin(2 * np.pi * 1320 * kk) * (kk >= 0.12)) * np.exp(-kk * 6)
place(chime, 77.6, 0.06)
# whoosh into the card + end card
for a in (81.5, 130.2):
    m = int(0.6 * SR)
    place(bp(noise(0.6), 300, 3000) * np.sin(np.linspace(0, np.pi, m)) ** 2, a, 0.07)

# ---- bathroom: water drips (not during the card)
for a in np.arange(73.4, 98.6, 1.25):
    if 81.4 < a < 84.6:
        continue
    n = int(0.15 * SR)
    kk = np.arange(n) / SR
    f = 900 + 500 * np.exp(-kk * 40)
    place(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-kk * 30), a, 0.05)

# ---- stairwell: distant siren, steps, lock, door creak
n = int(2.8 * SR)
kk = np.arange(n) / SR
f = 700 + 250 * np.sin(2 * np.pi * 0.9 * kk)
siren = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, kk / 0.5) * np.minimum(1, (2.8 - kk) / 0.6)
place(bp(siren.astype(np.float32), 400, 2000), 98.6, 0.02)
for a in np.arange(98.7, 99.7, 0.26):
    m = int(0.14 * SR)
    place(bp(noise(0.14), 150, 1500) * np.exp(-np.arange(m) / (0.03 * SR)), a, 0.12)
click(99.65, 0.25, 800, 4000, 0.01)
n = int(0.7 * SR)
kk = np.arange(n) / SR
creak = np.sign(np.sin(2 * np.pi * (160 + 80 * np.sin(kk * 7)) * kk)) * np.exp(-kk * 2.5)
place(bp(creak.astype(np.float32), 300, 2500), 99.72, 0.03)
# police car outside: short far siren chirp
n = int(1.2 * SR)
kk = np.arange(n) / SR
f = 650 + 300 * np.sin(2 * np.pi * 1.6 * kk)
place(bp(np.sin(2 * np.pi * np.cumsum(f) / SR).astype(np.float32), 400, 2000) * np.minimum(1, (1.2 - kk) / 0.4), 113.3, 0.02)

mix = voice + sfx
mix = hp(mix, 30)
mix /= np.abs(mix).max() + 1e-9
mix *= 0.89
stereo = np.stack([mix, mix], axis=1)
tmp = D / 'mix_raw.wav'
wavfile.write(tmp, SR, (stereo * 32767).astype(np.int16))
OUT.mkdir(parents=True, exist_ok=True)
subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), str(OUT / 'soundtrack.wav')], check=True)
print('ok', TOTAL)
