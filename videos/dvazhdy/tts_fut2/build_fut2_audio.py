"""«Запасной»: voice + synthesized score + ambience + SFX + Ares VPN banner audio -> public/futbol/soundtrack.wav"""
import subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

D = Path(__file__).parent
OUT = D.parent / 'public' / 'futbol2'
SR = 48000
TOTAL = 99.8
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
duck = 1 - 0.8 * np.clip(venv / (venv.max() * 0.25), 0, 1)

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



# score
pad([note(45), note(52), note(57), note(60)], 0.0, 11.6, 0.15, cutoff=700)
for chord, a in [([53, 57, 60], 11.3), ([48, 55, 60], 15.4)]:
    pad([note(m) for m in chord], a, a + 4.6, 0.11, cutoff=1300)
t0, i = 11.6, 0
while t0 < 20.9:
    pluck(note([69, 72, 76, 72][i % 4]), t0, 0.06); t0 += 0.6; i += 1
pad([note(40), note(47)], 20.9, 31.8, 0.15, cutoff=500, attack=0.6, release=0.8)
pad([note(52), note(53)], 26.0, 31.4, 0.05, cutoff=1600, attack=2.0, release=0.4)
for chord, a in [([57, 60, 64], 31.7), ([53, 57, 60], 36.8)]:
    pad([note(m) for m in chord], a, a + 5.2, 0.1, cutoff=1100)
t0, i = 40.1, 0
while t0 < 48.6:
    pluck(note([69, 72, 76, 79][i % 4] + (0 if t0 < 45.3 else -3)), t0, 0.08); t0 += 0.45 if t0 < 45.3 else 0.7; i += 1
pad([note(40), note(47)], 48.7, 69.2, 0.16, cutoff=500, attack=0.6, release=0.4)
pad([note(52), note(53)], 59.2, 68.9, 0.06, cutoff=1600, attack=2.0, release=0.3)
heartbeat(55.5, 68.9, 72, 124, 0.45)
heartbeat(69.0, 71.6, 52, 52, 0.6)
pad([note(48), note(55), note(60), note(64), note(67)], 74.44, 79.0, 0.2, cutoff=2600, attack=0.15)
for chord, a in [([53, 57, 60, 65], 77.4), ([55, 59, 62, 67], 81.5)]:
    pad([note(m) for m in chord], a, a + 5.2, 0.12, cutoff=1500, attack=1.0, release=1.0)
pad([note(40), note(46)], 86.5, 91.9, 0.16, cutoff=500, attack=0.6, release=0.6)
pad([note(28)], 88.0, 91.9, 0.14, cutoff=160, attack=0.5, release=0.6)
heartbeat(88.2, 91.6, 58, 58, 0.4)
for chord, a in [([53, 57, 60, 65], 91.9), ([55, 59, 62, 67], 95.4)]:
    pad([note(m) for m in chord], a, a + 3.8, 0.13, cutoff=1800, attack=0.8, release=0.9)
pad([note(36)], 91.9, 99.6, 0.1, cutoff=200, attack=2.0, release=1.5)

# ambience
amb = np.zeros(N, np.float32)
crowd = load('sfx_crowd.wav')
bed = np.zeros(N, np.float32)
pos = 0.0
while pos < TOTAL:
    a = rng.uniform(0, max(0.01, len(crowd) / SR - 1.2))
    piece = crowd[int(a * SR): int((a + 1.2) * SR)]
    place(bed, piece * fade(len(piece), 0.3, 0.3).astype(np.float32), pos, 0.8)
    pos += 0.8
noise = rng.standard_normal(N).astype(np.float32)
bed = bed + filt(noise, 'band', [250, 1800]) * 0.25
roar = filt(noise, 'band', [300, 4000]) * 0.9
amb += bed * (seg(0, 4.2) * 0.12 + seg(28.0, 31.7) * 0.12 + seg(48.7, 70.4, 1.0) * 0.18 + seg(75.0, 77.5) * 0.12 + seg(81.5, 86.6) * 0.1)
amb += roar * seg(73.3, 78.0, 0.1) * 0.35 * (0.3 + 0.7 * np.exp(-np.maximum(0, np.arange(N) / SR - 73.4) / 2.5))
place(amb, load('sfx_roar.wav'), 73.4, 0.3)
place(amb, load('sfx_roar.wav'), 74.5, 0.2)
tt = np.arange(N) / SR
cr = (np.sin(2 * np.pi * 4300 * tt) * (np.sin(2 * np.pi * 28 * tt) > 0.3) * (np.sin(2 * np.pi * 0.9 * tt) > -0.2)).astype(np.float32) * 0.025
cr += (np.sin(2 * np.pi * 3700 * tt + 1) * (np.sin(2 * np.pi * 23 * tt + 2) > 0.4) * (np.sin(2 * np.pi * 0.6 * tt + 1) > 0)).astype(np.float32) * 0.018
hum = filt(noise, 'low', 160) * 0.08
amb += (cr + hum) * (seg(11.3, 21.0) + seg(31.7, 36.8, 0.3) + seg(40.1, 41.7, 0.2))
rain = filt(np.roll(noise, 12345), 'band', [800, 6000]) * 0.06
amb += rain * seg(86.6, 91.9, 0.5)

# sfx
sfx = np.zeros(N, np.float32)
kick = load('sfx_kick.wav')
whistle = load('sfx_whistle.wav')
thump = kick[: int(0.25 * SR)] * fade(int(0.25 * SR), 0.002, 0.08).astype(np.float32)
def clang(at, gain, dur=1.6):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in ((523, 2.2), (1307, 3.0), (2093, 4.5), (2950, 6)))
    place(sfx, (x * fade(n, 0.001, 0.2) / 3).astype(np.float32), at, gain)


def thud(at, gain):
    n = int(0.4 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (70 - 40 * t) * t) * np.exp(-t / 0.08) + filt(rng.standard_normal(n).astype(np.float32), 'low', 400) * np.exp(-t / 0.05) * 0.5
    place(sfx, x.astype(np.float32), at, gain)


def whoosh(a, b, gain, up=True):
    n = int((b - a) * SR)
    t = np.linspace(0, 1, n)
    x = filt(rng.standard_normal(n).astype(np.float32), 'band', [400, 3000])
    env = (t if up else 1 - t) ** 2 * fade(n, 0.05, 0.05)
    place(sfx, (x * env).astype(np.float32), a, gain)


def tap(at, gain=0.25):
    n = int(0.05 * SR)
    t = np.arange(n) / SR
    place(sfx, (np.sin(2 * np.pi * 1800 * t) * np.exp(-t / 0.01)).astype(np.float32), at, gain)



for at in np.arange(0.3, 4.0, 0.55):
    thud(at, 0.12)
n = int(0.86 * SR)
place(sfx, (filt(rng.standard_normal(n).astype(np.float32), 'band', [1500, 5000]) * fade(n, 0.03, 0.1) * (0.6 + 0.4 * np.sin(np.arange(n) / SR * 60))).astype(np.float32), 5.64, 0.25)
thud(8.35, 0.2)
for at in (9.7, 10.3):
    thud(at, 0.25)
for at in np.arange(12.4, 14.4, 0.33):
    thud(at, 0.1)
thud(16.0, 0.2); thud(16.2, 0.2)
for at in np.arange(34.0, 36.6, 0.5):
    tap(at, 0.08)
pluck(note(84), 39.68, 0.25, 0.6)
pluck(note(88), 39.8, 0.25, 0.8)
for at in np.arange(41.9, 45.3, 0.45):
    place(sfx, thump, at, 0.2)
clang(46.0, 0.15, 0.8)
place(sfx, whistle, 51.4, 0.25)
place(sfx, whistle, 58.3, 0.6)
for at in (69.0, 69.4, 69.8, 70.2):
    thud(at, 0.3)
slow = np.interp(np.arange(0, len(thump) * 2) / 2, np.arange(len(thump)), thump).astype(np.float32)
place(sfx, slow, 70.64, 0.9)
whoosh(70.7, 71.8, 0.4)
thud(72.3, 0.5)
whoosh(72.9, 73.4, 0.25, up=False)
place(sfx, whistle, 74.6, 0.5)
for at in np.arange(76.0, 77.4, 0.5):
    thud(at, 0.15)
for at in np.arange(81.7, 83.0, 0.4):
    thud(at, 0.12)
thud(86.7, 0.3)
for at in np.arange(95.3, 96.2, 0.11):
    tap(at, 0.12)
tap(97.7, 0.3)
pluck(note(81), 97.75, 0.2, 0.6)

mix = voice * 1.0 + (music * 0.9 + amb * 0.8) * duck + sfx * 0.6 * duck
st = np.stack([mix, mix], 1)
st /= np.abs(st).max() / 0.9
tmp = D / 'mix_raw.wav'
wavfile.write(tmp, SR, (st * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), str(OUT / 'soundtrack.wav')], check=True)
print('ok', TOTAL)
