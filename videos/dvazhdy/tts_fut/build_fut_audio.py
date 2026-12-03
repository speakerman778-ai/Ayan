"""«Запасной»: voice + synthesized score + ambience + SFX + Ares VPN banner audio -> public/futbol/soundtrack.wav"""
import subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

D = Path(__file__).parent
OUT = D.parent / 'public' / 'futbol'
SR = 48000
BANNER_AT = 92.78
TOTAL = BANNER_AT + 0.7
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


# 1) bench: sad A minor
pad([note(45), note(52), note(57), note(60)], 0.0, 14.4, 0.16, cutoff=700)
# 2) garages + night: warm, hopeful F - C - G - Am with a slow pluck line
prog = [([53, 57, 60], 14.1), ([48, 55, 60], 19.0), ([55, 59, 62], 24.0), ([57, 60, 64], 29.0)]
for chord, a in prog:
    pad([note(m) for m in chord], a, a + 5.4, 0.12, cutoff=1300)
arp = [69, 72, 76, 72]
t0 = 14.4
i = 0
while t0 < 40.2:
    pluck(note(arp[i % 4] + (0 if t0 < 24 else 2 if t0 < 29 else 0)), t0, 0.07 if t0 < 34.9 else 0.1)
    t0 += 0.6 if t0 < 34.9 else 0.45
    i += 1
# 3) the final: tension drone, then heartbeat that speeds up to the run-up
pad([note(40), note(47)], 40.2, 62.6, 0.17, cutoff=500, attack=0.4, release=0.4)
pad([note(52), note(53)], 53.2, 61.8, 0.06, cutoff=1600, attack=2.0, release=0.3)
heartbeat(53.3, 61.6, 80, 120, 0.45)
heartbeat(61.7, 64.4, 52, 52, 0.6)
# 4) goal: bright C major swell, then warm resolve for the moral
pad([note(48), note(55), note(60), note(64), note(67)], 66.42, 71.4, 0.2, cutoff=2600, attack=0.15)
pad([note(40), note(46)], 71.2, 82.6, 0.16, cutoff=500, attack=1.0, release=0.8)
pad([note(28)], 77.4, 85.4, 0.14, cutoff=160, attack=0.5, release=1.0)
heartbeat(77.6, 85.0, 60, 60, 0.4)
for chord, a in [([53, 57, 60, 65], 85.5), ([55, 59, 62, 67], 89.0)]:
    pad([note(m) for m in chord], a, a + 3.8, 0.13, cutoff=1800, attack=0.8, release=0.9)
pad([note(36)], 85.5, 92.7, 0.1, cutoff=200, attack=2.0, release=1.5)

# ------------------------------------------------------------------ ambience
amb = np.zeros(N, np.float32)
crowd = load('sfx_crowd.wav')
# long crowd bed: random overlapping slices of the clip + shaped noise
bed = np.zeros(N, np.float32)
pos = 0.0
while pos < TOTAL:
    a = rng.uniform(0, max(0.01, len(crowd) / SR - 1.2))
    piece = crowd[int(a * SR): int((a + 1.2) * SR)]
    place(bed, piece * fade(len(piece), 0.3, 0.3).astype(np.float32), pos, 0.8)
    pos += 0.8
noise = rng.standard_normal(N).astype(np.float32)
murmur = filt(noise, 'band', [250, 1800]) * 0.25
bed = bed + murmur
roar = filt(noise, 'band', [300, 4000]) * 0.9
roar_m = seg(66.35, 71.3, 0.1)
amb += bed * (seg(0, 14.2) * 0.25 + seg(40.3, 62.4, 1.0) * 0.18)
amb += roar * roar_m * 0.35 * (0.3 + 0.7 * np.exp(-np.maximum(0, np.arange(N) / SR - 66.4) / 2.5))
place(amb, load('sfx_roar.wav'), 66.42, 0.3)
place(amb, load('sfx_roar.wav'), 67.3, 0.2)
# night: crickets (amplitude-modulated high tones) + soft hum
tt = np.arange(N) / SR
cr = (np.sin(2 * np.pi * 4300 * tt) * (np.sin(2 * np.pi * 28 * tt) > 0.3) * (np.sin(2 * np.pi * 0.9 * tt) > -0.2)).astype(np.float32) * 0.025
cr += (np.sin(2 * np.pi * 3700 * tt + 1) * (np.sin(2 * np.pi * 23 * tt + 2) > 0.4) * (np.sin(2 * np.pi * 0.6 * tt + 1) > 0)).astype(np.float32) * 0.018
hum = filt(noise, 'low', 160) * 0.08
night = seg(14.1, 22.4) + seg(34.98, 40.36, 0.3) + seg(71.3, 71.31)
amb += (cr + hum) * night

# ------------------------------------------------------------------ SFX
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


# bench / coach: bottle clinks
for at in (0.6, 9.3, 12.6):
    clang(at, 0.05, 0.4)
# hundred kicks montage
t0 = 34.98
while t0 < 38.1:
    place(sfx, thump, t0, 0.5)
    clang(t0 + 0.54, 0.12, 0.6)
    t0 += 0.9
place(sfx, thump, 38.1, 0.7)
clang(38.1 + 0.77, 0.3)
# garages walk-in: ball bounces
for at in (14.6, 15.4, 16.2, 17.0):
    thud(at, 0.25)
# phone: buffering tick, VPN on ding, typing, button
for at in np.arange(27.4, 28.9, 0.5):
    tap(at, 0.08)
pluck(note(84), 29.0, 0.25, 0.6)
pluck(note(88), 29.12, 0.25, 0.8)
for at in np.arange(87.7, 88.6, 0.11):
    tap(at, 0.12)
tap(90.1, 0.3)
pluck(note(81), 90.15, 0.2, 0.6)
# striker falls
thud(45.3, 0.6)
place(sfx, whistle, 45.6, 0.5)
# last minute whistle
place(sfx, whistle, 53.3, 0.6)
# run-up footsteps (slow)
for at in (61.8, 62.15, 62.5):
    thud(at, 0.3)
# the kick in slow motion: low thump, rising whoosh, CLANG, drop, net
slow = np.interp(np.arange(0, len(thump) * 2) / 2, np.arange(len(thump)), thump).astype(np.float32)
place(sfx, slow, 62.9, 0.9)
whoosh(62.95, 64.5, 0.5)
clang(64.5, 0.3, 2.4)
whoosh(64.6, 65.5, 0.25, up=False)
thud(65.5, 0.4)
place(sfx, whistle, 66.6, 0.5)

# ------------------------------------------------------------------ banner audio
ban = np.zeros(N, np.float32)
# banner removed

pre_banner = 1 - seg(BANNER_AT - 0.2, TOTAL, 0.2)
mix = voice * 1.0 + (music * 0.9 + amb * 0.8) * duck * pre_banner + sfx * 0.6 * duck * pre_banner + ban * 0.8
st = np.stack([mix, mix], 1)
st /= np.abs(st).max() / 0.9
tmp = D / 'mix_raw.wav'
wavfile.write(tmp, SR, (st * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), str(OUT / 'soundtrack.wav')], check=True)
print('ok', TOTAL)
