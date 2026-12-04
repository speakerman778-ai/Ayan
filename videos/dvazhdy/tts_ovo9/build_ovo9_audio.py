"""«Запасной»: voice + synthesized score + ambience + SFX + Ares VPN banner audio -> public/futbol/soundtrack.wav"""
import subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

D = Path(__file__).parent
OUT = D.parent / 'public' / 'ovo9'
SR = 48000
TOTAL = 95.0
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



pad([note(40), note(47)], 0.0, 18.6, 0.15, cutoff=500, attack=1.0, release=0.8)
pad([note(52), note(55)], 5.0, 13.4, 0.05, cutoff=1200, attack=2.0, release=0.6)
pad([note(28)], 13.4, 18.4, 0.12, cutoff=160, attack=0.4, release=0.8)
heartbeat(5.2, 13.2, 62, 62, 0.35)
pad([note(45), note(52)], 18.6, 31.9, 0.13, cutoff=700, attack=0.6, release=0.6)
heartbeat(18.8, 26.8, 84, 96, 0.35)
for chord, a in [([57, 60, 64], 31.9), ([53, 57, 60], 38.3)]:
    pad([note(m) for m in chord], a, a + 6.6, 0.09, cutoff=1100)
t0, i = 45.1, 0
while t0 < 52.8:
    pluck(note([69, 72, 76, 79][i % 4]), t0, 0.06); t0 += 0.4; i += 1
pad([note(40), note(47)], 52.8, 66.0, 0.15, cutoff=600, attack=0.5, release=0.5)
pad([note(48), note(55), note(60), note(64), note(67)], 56.9, 64.4, 0.14, cutoff=2400, attack=0.15, release=1.0)
pad([note(40), note(46)], 66.0, 83.0, 0.17, cutoff=500, attack=0.5, release=0.5)
heartbeat(66.2, 70.3, 100, 130, 0.45)
heartbeat(71.3, 83.0, 56, 72, 0.5)
pad([note(28)], 74.0, 83.0, 0.13, cutoff=160, attack=0.4, release=1.0)
for chord, a in [([45, 52, 57, 60], 83.0), ([41, 48, 53, 57], 88.4)]:
    pad([note(m) for m in chord], a, a + 6.0, 0.12, cutoff=1300, attack=0.8, release=1.2)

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
amb += bed * (seg(0, 18.6) * 0.05 + seg(18.6, 45.1, 0.6) * 0.18 + seg(45.1, 52.9) * 0.08 + seg(52.9, 94.8, 0.6) * 0.18)
amb += roar * (seg(56.9, 62.0, 0.2) + seg(70.36, 72.0, 0.2)) * 0.3
place(amb, load('sfx_roar.wav'), 57.0, 0.25)
place(amb, load('sfx_roar.wav'), 61.6, 0.25)
hum = filt(noise, 'low', 160) * 0.08
amb += hum * seg(0, 18.6)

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



thud(15.94, 0.8)
for at in np.arange(13.7, 15.9, 0.45):
    thud(at, 0.12)
place(sfx, whistle, 18.7, 0.4)
for at in (35.0, 35.5, 37.18, 39.3, 39.9):
    tap(at, 0.15)
for at in np.arange(40.84, 44.9, 0.6):
    tap(at, 0.06)
tap(47.6, 0.3); pluck(note(84), 47.68, 0.25, 0.6); pluck(note(88), 47.8, 0.25, 0.8)
pluck(note(88), 49.4, 0.2, 0.5); pluck(note(91), 49.55, 0.2, 0.6)
place(sfx, whistle, 54.2, 0.5)
for at in np.arange(54.3, 56.4, 0.3):
    thud(at, 0.15)
place(sfx, whistle, 56.82, 0.6)
whoosh(56.6, 56.95, 0.3)
for at in np.arange(66.2, 69.1, 0.25):
    thud(at, 0.15)
thud(69.16, 0.7)
place(sfx, whistle, 70.36, 0.7)
clang(74.08, 0.0)
n = int(0.25 * SR)
place(sfx, (filt(rng.standard_normal(n).astype(np.float32), 'band', [800, 5000]) * np.exp(-np.arange(n) / SR / 0.03)).astype(np.float32), 74.08, 0.6)
place(sfx, (filt(rng.standard_normal(n).astype(np.float32), 'band', [800, 5000]) * np.exp(-np.arange(n) / SR / 0.03)).astype(np.float32), 74.2, 0.4)
for at in (85.1, 88.5):
    pluck(note(76), at, 0.2, 0.6)

mix = voice * 1.0 + (music * 0.9 + amb * 0.8) * duck + sfx * 0.6 * duck
st = np.stack([mix, mix], 1)
st /= np.abs(st).max() / 0.9
tmp = D / 'mix_raw.wav'
wavfile.write(tmp, SR, (st * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), str(OUT / 'soundtrack.wav')], check=True)
print('ok', TOTAL)
