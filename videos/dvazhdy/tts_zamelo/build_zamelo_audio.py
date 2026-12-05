"""ЗАМЕЛО: voice + quiet synthesized SFX, no music. Writes public/zamelo/soundtrack.wav."""
import subprocess
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter

D = Path(__file__).parent
OUT = D.parent / 'public' / 'zamelo'
SR = 48000
TOTAL = 110.6
N = int(TOTAL * SR)
rng = np.random.default_rng(7)

sr, v = wavfile.read(D / 'voice48.wav')
voice = np.zeros(N, np.float32)
v = v.astype(np.float32) / 32768
voice[: len(v)] = v[:N]


def bp(x, lo, hi, order=2):
    b, a = butter(order, [lo / (SR / 2), hi / (SR / 2)], 'band')
    return lfilter(b, a, x).astype(np.float32)


def lp(x, hi, order=2):
    b, a = butter(order, hi / (SR / 2), 'low')
    return lfilter(b, a, x).astype(np.float32)


def hp(x, lo, order=2):
    b, a = butter(order, lo / (SR / 2), 'high')
    return lfilter(b, a, x).astype(np.float32)


def env(t0, t1, fade=0.4):
    tt = np.arange(N) / SR
    e = np.clip((tt - t0) / fade, 0, 1) * np.clip((t1 - tt) / fade, 0, 1)
    return e.astype(np.float32)


sfx = np.zeros(N, np.float32)


def place(sig, at, gain):
    i = int(at * SR)
    j = min(N, i + len(sig))
    if i < N:
        sfx[i:j] += sig[: j - i] * gain


tt = np.arange(N) / SR
# ---- wind bed (quiet, everywhere except end card), louder outside shots
noise = rng.standard_normal(N).astype(np.float32)
wind = bp(noise, 200, 900) * (0.6 + 0.4 * np.sin(tt * 0.35) * np.sin(tt * 0.13 + 1))
outside = env(0, 4.78) + env(45.48, 56.92, 0.2) + env(60.16, 68.42, 0.2) + env(92.64, 97.24, 0.2) + env(78, 82.2, 0.2) * 0.6
inside = 1 - np.clip(outside, 0, 1)
wind_g = (0.05 * outside + 0.018 * inside) * (1 - env(104.0, 120, 0.4))
sfx += wind * wind_g

# ---- snow pour into сени
pour = bp(rng.standard_normal(int(1.8 * SR)).astype(np.float32), 1200, 6000) * np.linspace(1, 0.2, int(1.8 * SR)).astype(np.float32)
place(pour, 19.5, 0.10)
# door creak
n = int(0.6 * SR)
k = np.arange(n) / SR
creak = np.sign(np.sin(2 * np.pi * (180 + 90 * np.sin(k * 9)) * k)) * np.exp(-k * 2)
place(bp(creak.astype(np.float32), 300, 2500), 18.25, 0.04)

# ---- stove crackle
def crackle(t0, t1, g):
    t = t0
    while t < t1:
        m = int(0.012 * SR)
        c = bp(rng.standard_normal(m).astype(np.float32), 1500, 7000) * np.exp(-np.arange(m) / (m / 4))
        place(c.astype(np.float32), t, g * (0.4 + rng.random()))
        t += 0.05 + rng.random() * 0.25


crackle(42.3, 45.4, 0.10)
crackle(70.52, 74.2, 0.06)
crackle(41.5, 42.4, 0.0)
place(lp(rng.standard_normal(int(0.5 * SR)).astype(np.float32), 400) * np.exp(-np.arange(int(0.5 * SR)) / (0.15 * SR)), 42.2, 0.25)  # whoomp ignite

# ---- phone: tap + "delivered" ding
n = int(0.08 * SR)
place((np.sin(2 * np.pi * 1800 * np.arange(n) / SR) * np.exp(-np.arange(n) / (0.015 * SR))).astype(np.float32), 35.4, 0.06)
n = int(0.5 * SR)
k = np.arange(n) / SR
ding = (np.sin(2 * np.pi * 1320 * k) + 0.5 * np.sin(2 * np.pi * 1980 * k)) * np.exp(-k * 7)
place(ding.astype(np.float32), 36.46, 0.07)
place(ding.astype(np.float32), 36.62, 0.05)

# ---- bear crunch steps on snow
t = 49.0
while t < 53.6:
    m = int(0.18 * SR)
    c = bp(rng.standard_normal(m).astype(np.float32), 500, 3000) * np.exp(-np.arange(m) / (0.05 * SR))
    place(c.astype(np.float32), t, 0.16)
    t += 0.48
t = 66.9
while t < 69.6:
    m = int(0.18 * SR)
    c = bp(rng.standard_normal(m).astype(np.float32), 500, 3000) * np.exp(-np.arange(m) / (0.05 * SR))
    place(c.astype(np.float32), t, 0.12 * max(0.2, 1 - (t - 66.9) / 3))
    t += 0.4
# sniffing
for s0 in (54.3, 54.9, 55.5, 56.1):
    m = int(0.22 * SR)
    c = bp(rng.standard_normal(m).astype(np.float32), 600, 2500) * np.sin(np.linspace(0, np.pi, m))
    place(c.astype(np.float32), s0, 0.07)

# ---- beam creak/crack
n = int(1.4 * SR)
k = np.arange(n) / SR
groan = np.sin(2 * np.pi * (70 + 30 * np.sin(k * 3)) * k + 3 * np.sin(2 * np.pi * 11 * k)) * np.minimum(1, k * 6) * np.exp(-k * 1.2)
place(lp(groan.astype(np.float32), 900), 60.1, 0.22)
m = int(0.12 * SR)
place((bp(rng.standard_normal(m).astype(np.float32), 800, 5000) * np.exp(-np.arange(m) / (0.02 * SR))).astype(np.float32), 60.2, 0.35)

# ---- distant motor hum
def motor(t0, t1, g):
    m = int((t1 - t0) * SR)
    k = np.arange(m) / SR
    f = 62 + 4 * np.sin(k * 1.7)
    ph = 2 * np.pi * np.cumsum(f) / SR
    sig = np.sign(np.sin(ph)) * 0.6 + np.sin(2 * ph) * 0.4
    sig = lp(sig.astype(np.float32), 500) * np.minimum(1, k / 1.2) * np.minimum(1, (t1 - t0 - k) / 1.0)
    place(sig.astype(np.float32), t0, g)


motor(64.4, 69.0, 0.09)
motor(92.5, 97.5, 0.10)

# ---- lamp click
m = int(0.03 * SR)
place((bp(rng.standard_normal(m).astype(np.float32), 2000, 8000) * np.exp(-np.arange(m) / (0.005 * SR))).astype(np.float32), 69.66, 0.3)

# ---- knocks on glass
def knock(at, g):
    m = int(0.12 * SR)
    k = np.arange(m) / SR
    s = (np.sin(2 * np.pi * 230 * k) + 0.6 * np.sin(2 * np.pi * 870 * k)) * np.exp(-k * 45)
    s += bp(rng.standard_normal(m).astype(np.float32), 1000, 5000) * np.exp(-k * 120) * 0.5
    place(s.astype(np.float32), at, g)


for a in (74.28, 75.06, 75.32):
    knock(a, 0.35)
for a in (101.0, 101.26):
    knock(a, 0.18)

# ---- low drone under the scariest bits (not music, just air pressure)
drone = lp(rng.standard_normal(N).astype(np.float32), 120)
dg = env(48.8, 64.5, 1.5) + env(74.2, 97.3, 1.5)
sfx += drone * dg * 0.06

# ---- ending whoosh into Ares card
m = int(0.6 * SR)
place((bp(rng.standard_normal(m).astype(np.float32), 300, 3000) * np.sin(np.linspace(0, np.pi, m)) ** 2).astype(np.float32), 103.95, 0.08)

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
