"""«Запасной»: voice + synthesized score + ambience + SFX + Ares VPN banner audio -> public/futbol/soundtrack.wav"""
import subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

D = Path(__file__).parent
OUT = D.parent / 'public' / 'names'
SR = 48000
TOTAL = 67.6
N = int(TOTAL * SR)
rng = np.random.default_rng(17)


def load(name):
    sr, x = wavfile.read(D / name)
    x = x.astype(np.float32) / 32768
    if x.ndim > 1:
        x = x.mean(axis=1)
    assert sr == SR, (name, sr)
    return x


def filt(x, kind, f, order=2):
    return sosfilt(butter(order, f, btype=kind, fs=SR, output='sos'), x).astype(np.float32)


def place(buf, clip, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(clip))
    buf[i:j] += clip[: j - i] * gain


def fade(n, a=0.02, r=0.05):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, (t[-1] - t) / max(r, 1e-4))


def seg(a, b, ramp=0.6):
    m = np.zeros(N, np.float32)
    i, j = int(a * SR), int(min(b, TOTAL) * SR)
    m[i:j] = fade(j - i, ramp, ramp)
    return m


note = lambda m: 440 * 2 ** ((m - 69) / 12)

# ------------------------------------------------------------------ voice + ducking
voice = np.zeros(N, np.float32)
place(voice, load('voice48.wav'), 0.0)
k = int(0.25 * SR)
c = np.cumsum(np.concatenate([[0], voice ** 2]))
venv = np.sqrt(np.concatenate([(c[k:] - c[:-k]) / k, np.zeros(k - 1)]))[:N]
duck = 1 - 0.7 * np.clip(venv / (venv.max() * 0.25), 0, 1)

# ------------------------------------------------------------------ score
music = np.zeros(N, np.float32)


def pad(freqs, a, b, gain, cutoff=900, attack=1.2, release=1.2):
    n = int((b - a) * SR)
    t = np.arange(n) / SR
    x = np.zeros(n, np.float32)
    for f in freqs:
        for det in (-0.1, 0.0, 0.11):
            ph = rng.uniform(0, 2 * np.pi)
            ff = f * 2 ** (det / 12)
            for h in range(1, 7):
                x += np.sin(2 * np.pi * ff * h * t + ph * h) / h ** 1.4
    x = filt(x, 'low', cutoff)
    x = x * np.minimum(1, t / attack) * np.minimum(1, (t[-1] - t) / release + 1e-3)
    x /= np.abs(x).max() + 1e-9
    place(music, x, a, gain)


def pluck(f, at, gain, dur=0.9):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (3 + h * 2)) / h for h in range(1, 6))
    place(music, (x * fade(n, 0.003, 0.1)).astype(np.float32), at, gain)


def heartbeat(a, b, bpm0, bpm1, gain):
    t0 = a
    while t0 < b:
        for off, g in ((0, 1.0), (0.17, 0.65)):
            n = int(0.25 * SR)
            tt = np.arange(n) / SR
            x = np.sin(2 * np.pi * (58 - 26 * tt) * tt) * np.exp(-tt / 0.07)
            place(music, x.astype(np.float32), t0 + off, gain * g)
        bpm = bpm0 + (bpm1 - bpm0) * (t0 - a) / (b - a)
        t0 += 60 / bpm



# light, playful score: C - G - Am - F, bouncy plucks
prog = [[48, 52, 55], [43, 50, 55], [45, 52, 57], [41, 48, 53]]
bar = 2.4
t0 = 4.4
i = 0
while t0 < 62.4:
    ch = prog[i % 4]
    pad([note(m + 12) for m in ch], t0, t0 + bar + 0.3, 0.07, cutoff=1400, attack=0.2, release=0.4)
    for j in range(8):
        pluck(note(ch[j % 3] + 24 + (12 if j in (3, 7) else 0)), t0 + j * bar / 8, 0.045 if j % 2 else 0.065, 0.5)
    pluck(note(ch[0]), t0, 0.12, 0.9)
    pluck(note(ch[0]), t0 + bar / 2, 0.08, 0.9)
    t0 += bar
    i += 1
# ending chords
for chord, a in [([48, 52, 55, 60], 62.5), ([53, 57, 60, 65], 64.9)]:
    pad([note(m + 12) for m in chord], a, a + 2.8, 0.1, cutoff=1800, attack=0.3, release=1.0)

sfx = np.zeros(N, np.float32)
def tap(at, gain=0.25, f=1800):
    n = int(0.05 * SR)
    t = np.arange(n) / SR
    place(sfx, (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.01)).astype(np.float32), at, gain)
def popsnd(at, gain=0.3):
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    place(sfx, (np.sin(2 * np.pi * (500 + 1400 * t / 0.12) * t) * np.exp(-t / 0.04)).astype(np.float32), at, gain)
def whoosh(a, b, gain):
    n = int((b - a) * SR)
    tt = np.linspace(0, 1, n)
    x = filt(rng.standard_normal(n).astype(np.float32), 'band', [500, 3500])
    place(sfx, (x * np.sin(tt * np.pi) ** 2).astype(np.float32), a, gain)
def ding(at, gain=0.2, m=84):
    pluck(note(m), at, gain, 0.7); pluck(note(m + 7), at + 0.08, gain * 0.8, 0.8)
def buzz(at, gain=0.15):
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    place(sfx, (np.sign(np.sin(2 * np.pi * 110 * t)) * np.exp(-t / 0.15) * 0.5).astype(np.float32), at, gain)

# roulette ticks: one per segment passing the pointer
ease = lambda x: 1 - (1 - np.clip(x, 0, 1)) ** 3
total = 4 / 8 * 360 + 5 * 360
prev = 0
for f in range(0, int(3.5 * 1000)):
    T = f / 1000
    a = total * ease((T - 0.1) / 3.4)
    if int(a // 45) > prev:
        prev = int(a // 45); tap(T, 0.22, 2400)
ding(3.55, 0.3, 79)
whoosh(3.6, 4.0, 0.15)
# section tags: wrong buzz for consequences, ding for pluses
for a in (4.56, 14.24, 23.12, 33.2):
    buzz(a, 0.12); whoosh(a - 0.15, a + 0.2, 0.12)
for a in (40.96, 54.64):
    ding(a, 0.22); whoosh(a - 0.15, a + 0.2, 0.12)
for a in (7.36, 7.58, 7.8, 10.48, 12.4, 16.56, 17.24, 17.92, 21.08, 28.5, 31.0, 36.08, 37.68, 37.8, 37.92, 44.96, 47.6, 57.2, 61.6):
    popsnd(a, 0.22)
for a in np.arange(27.25, 27.9, 0.2):
    tap(a, 0.2, 900)
tap(32.2, 0.3, 300)
tap(52.88, 0.3); pluck(note(84), 52.95, 0.2, 0.6); pluck(note(88), 53.07, 0.2, 0.8)
tap(61.4, 0.35, 600); ding(61.6, 0.2, 88)
for a in np.arange(62.5, 66.6, 0.13):
    tap(a, 0.08, 2400)

mix = voice * 1.0 + music * 0.9 * duck + sfx * 0.7 * duck
st = np.stack([mix, mix], 1)
st /= np.abs(st).max() / 0.9
tmp = D / 'mix_raw.wav'
wavfile.write(tmp, SR, (st * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), str(OUT / 'soundtrack.wav')], check=True)
print('ok', TOTAL)
