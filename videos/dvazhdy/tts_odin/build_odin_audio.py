"""«Когда остался один на один»: full soundtrack = voice + synthesized score + ambience + SFX.

Output: public/odin/soundtrack.wav (48 kHz stereo, loudness-normalised).
Music is generated here (no external tracks), SFX come from ElevenLabs (tts_odin/sfx_*.wav).
Times are in seconds on the film timeline (voice starts at 0).
"""
import subprocess
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

D = Path(__file__).parent
OUT = D.parent / 'public' / 'odin'
SR = 48000
TOTAL = 88.8
N = int(TOTAL * SR)
rng = np.random.default_rng(11)
t_all = np.arange(N) / SR


def load(name):
    sr, x = wavfile.read(D / name)
    x = x.astype(np.float32) / 32768
    if x.ndim > 1:
        x = x.mean(axis=1)
    assert sr == SR
    return x


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype='band', fs=SR, output='sos'), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, btype='low', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, btype='high', fs=SR, output='sos'), x)


# all event times below are on the staged (first take) timeline; W maps them onto the current voice
import json
_wp = np.array(json.load(open(OUT / 'warp.json')))  # [new, old]


def W(t_old):
    if t_old > _wp[-1, 1]:
        return float(_wp[-1, 0] + (t_old - _wp[-1, 1]))
    return float(np.interp(t_old, _wp[:, 1], _wp[:, 0]))


def place(buf, clip, at, gain=1.0):
    i = int(W(at) * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(clip))
    buf[i:j] += clip[: j - i] * gain


def env_ar(n, a=0.01, r=0.3):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)


def seg(a, b):
    m = np.zeros(N, np.float32)
    m[int(W(a) * SR):int(W(b) * SR)] = 1
    return m


def smooth(mask, sec=0.4):
    k = int(sec * SR)
    c = np.cumsum(np.concatenate([[0], mask]))
    out = (c[k:] - c[:-k]) / k
    return np.concatenate([out, np.full(k - 1, out[-1])])[:N].astype(np.float32)


# ------------------------------------------------------------------ voice
voice = np.zeros(N, np.float32)
v = load('voice48.wav')
place(voice, v, 0.0)
venv = np.sqrt(smooth(voice ** 2, 0.25))
duck = 1 - 0.55 * np.clip(venv / (venv.max() * 0.25), 0, 1)

# ------------------------------------------------------------------ score
music = np.zeros(N, np.float32)
note = lambda m: 440 * 2 ** ((m - 69) / 12)


def pad(freqs, a, b, gain, cutoff=900, attack=1.5, release=1.5):
    n = int((b - a) * SR)
    t = np.arange(n) / SR
    x = np.zeros(n, np.float32)
    for f in freqs:
        for det in (-0.12, 0.0, 0.13):
            ph = rng.uniform(0, 2 * np.pi)
            ff = f * 2 ** (det / 12)
            # soft saw: a few harmonics
            for h in range(1, 7):
                x += np.sin(2 * np.pi * ff * h * t + ph * h) / h ** 1.3
    x = lp(x, cutoff)
    e = np.minimum(1, t / attack) * np.minimum(1, (t[-1] - t) / release + 1e-3)
    x = x * e
    x /= np.abs(x).max() + 1e-9
    place(music, x, a, gain)


# 1) dark drone under the school part (D minor)
pad([note(38), note(45)], 0.0, 14.3, 0.20, cutoff=420, attack=0.6, release=1.0)
pad([note(38), note(45), note(50)], 14.0, 29.2, 0.20, cutoff=520)
# 2) after "всё изменилось": gym — lower tension bed
pad([note(36), note(43)], 29.0, 50.2, 0.17, cutoff=480)
pad([note(41), note(48)], 42.0, 50.2, 0.10, cutoff=700)
# 3) ring: tension rises
pad([note(38), note(44), note(50)], 50.0, 59.4, 0.22, cutoff=650, attack=0.5, release=0.3)
# 4) after the fall: silence, then a sad warm resolve on the line
for (chord, a, b) in [
    ([note(50), note(53), note(57)], 66.3, 71.0),       # Dm
    ([note(46), note(50), note(53)], 70.6, 75.4),       # Bb
    ([note(41), note(45), note(48)], 75.0, 79.8),       # F
    ([note(48), note(52), note(55)], 79.4, 84.4),       # C
    ([note(50), note(53), note(57), note(62)], 84.0, 88.5),  # Dm (final)
]:
    pad(chord, a, b, 0.16, cutoff=1500, attack=1.0, release=1.2)
pad([note(26)], 66.3, 88.5, 0.12, cutoff=200, attack=2.0, release=2.5)

# heartbeat pulses
def heartbeat(a, b, bpm, gain):
    t0 = a
    while t0 < b:
        for off, g in ((0, 1.0), (0.18, 0.7)):
            n = int(0.25 * SR)
            tt = np.arange(n) / SR
            x = np.sin(2 * np.pi * (55 - 25 * tt) * tt) * np.exp(-tt / 0.07)
            place(music, x.astype(np.float32), t0 + off, gain * g)
        t0 += 60 / bpm


heartbeat(14.2, 28.8, 62, 0.16)
heartbeat(50.2, 56.3, 82, 0.20)
heartbeat(56.3, 59.1, 120, 0.26)

# ostinato pluck in the gym (D–F–A–F), quiet
def pluck(f, at, gain, dur=0.5):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    x = (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt / 0.18)
    place(music, x.astype(np.float32), at, gain)


seq = [note(62), note(65), note(69), note(65)]
tt0 = 31.8
i = 0
while tt0 < 49.8:
    pluck(seq[i % 4], tt0, 0.05)
    tt0 += 0.3
    i += 1

# riser into the fall
n = int((59.25 - 56.4) * SR)
tt = np.arange(n) / SR
r = rng.standard_normal(n).astype(np.float32)
r = bp(r, 800, 6000) * (tt / tt[-1]) ** 2
sweep = np.sin(2 * np.pi * np.cumsum(200 + 900 * (tt / tt[-1]) ** 2) / SR) * (tt / tt[-1]) ** 2
place(music, (r * 0.5 + sweep * 0.3).astype(np.float32), 56.4, 0.25)

# final card: three soft piano-like notes
for f, at in ((note(74), 84.6), (note(77), 85.3), (note(81), 86.0)):
    pluck(f, at, 0.12, dur=2.2)

# ------------------------------------------------------------------ ambience
amb = np.zeros(N, np.float32)
school = load('sfx_school.wav')
gym = load('sfx_gym.wav')
murmur = bp(rng.standard_normal(N).astype(np.float32), 250, 1800) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.23 * t_all))
amb += murmur * 0.010 * smooth(seg(0, 28.98), 0.3)
fade = np.sin(np.linspace(0, np.pi, len(school))) ** 0.5
tt0 = 0.2
while tt0 < 28.5:
    place(amb, school * fade, tt0, 0.35)
    tt0 += rng.uniform(1.4, 2.6)
room = lp(rng.standard_normal(N).astype(np.float32), 300) * 0.02
gym_mask = smooth(seg(31.76, 60.8) + seg(63.1, 73.36) * 0.4, 0.15)
amb += room * gym_mask
fadeg = np.sin(np.linspace(0, np.pi, len(gym))) ** 0.5
tt0 = 31.9
while tt0 < 60.5:
    place(amb, gym * fadeg, tt0, 0.5)
    tt0 += rng.uniform(1.2, 2.2)
wind = lp(rng.standard_normal(N).astype(np.float32), 500) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.17 * t_all))
amb += wind * 0.03 * smooth(seg(28.98, 31.76) + seg(73.36, 84.2), 0.3)

# ------------------------------------------------------------------ SFX
sfx = np.zeros(N, np.float32)
bag = load('sfx_bag.wav')
hit = bag[: int(0.45 * SR)] * env_ar(int(0.45 * SR), 0.001, 0.2)
bell = load('sfx_bell.wav')
boom = load('sfx_boom.wav')
fall = load('sfx_fall.wav')


def metal(at, gain):
    n = int(0.6 * SR)
    tt = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * tt) for f in (310, 487, 822, 1290)) * np.exp(-tt / 0.15)
    place(sfx, x.astype(np.float32) / 4, at, gain)


def burst(at, gain, lo=1500, hi=8000, dur=0.05):
    n = int(dur * SR)
    x = bp(rng.standard_normal(n).astype(np.float32), lo, hi) * env_ar(n, 0.001, dur / 3)
    place(sfx, x, at, gain)


def whoosh(at, gain, dur=0.35):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    x = rng.standard_normal(n).astype(np.float32)
    x = bp(x, 400, 3000) * np.sin(np.pi * tt / dur) ** 2
    place(sfx, x, at, gain)


def step(at, gain):
    n = int(0.12 * SR)
    tt = np.arange(n) / SR
    x = lp(rng.standard_normal(n).astype(np.float32), 900) * np.exp(-tt / 0.03)
    place(sfx, x, at, gain)


# school
place(sfx, hit, 3.80, 0.75)
metal(3.82, 0.35)
burst(4.30, 0.5, 800, 5000, 0.06)
place(sfx, boom, 10.40, 2.2)
# neon flicker
for at in (30.38, 30.58, 30.68):
    n = int(0.12 * SR)
    tt = np.arange(n) / SR
    place(sfx, (np.sign(np.sin(2 * np.pi * 100 * tt)) * 0.3 * np.exp(-tt / 0.06)).astype(np.float32), at, 0.12)
    burst(at, 0.25, 2000, 9000, 0.02)
# Matvey on the heavy bag
for h in (0.12, 0.7, 1.25, 1.62, 2.0):
    place(sfx, hit, 31.76 + h, 0.55)
# Vlad's weak bag hits
for at in (39.35, 39.98, 40.62, 41.25):
    place(sfx, hit, at, 0.28)
# glove bump
place(sfx, hit, 49.59, 0.4)
# rope clicks of the athlete (stop when the room freezes)
for a, b in ((31.76, 34.1), (60.78, 61.1)):
    tt0 = a
    while tt0 < b:
        burst(tt0, 0.18, 2500, 9000, 0.015)
        tt0 += 1 / 2.6
# bell
place(sfx, bell, 55.95, 1.1)
place(sfx, bell, 56.30, 0.6)
# sparring
whoosh(57.47, 0.6)
step(57.55, 0.35)
whoosh(58.16, 0.7)
step(58.25, 0.35)
place(sfx, hit, 58.71, 0.4)
# the fall
place(sfx, fall, 59.20, 1.0)
place(sfx, boom, 59.24, 3.0)
n = int(1.5 * SR)
tt = np.arange(n) / SR
place(sfx, (np.sin(2 * np.pi * (60 * np.exp(-tt * 1.5)) * tt) * np.exp(-tt / 0.5)).astype(np.float32), 59.24, 0.5)
# mouthguard
burst(65.05, 0.25, 1000, 4000, 0.04)
# footsteps leaving
tt0 = 71.8
while tt0 < 73.3:
    step(tt0, 0.35)
    tt0 += 0.34
tt0 = 73.5
while tt0 < 83.5:
    step(tt0, 0.22)
    tt0 += 0.44

# ------------------------------------------------------------------ mix
silence = 1 - 0.92 * smooth(seg(60.95, 66.3), 0.25)  # "весь зал просто замолчал"
mix = voice * 1.0 + music * duck * 0.55 + amb * silence * 0.9 + sfx * 0.9
mix = hp(mix, 30)
mix /= np.abs(mix).max() + 1e-9
mix *= 0.89
stereo = np.stack([mix, mix], axis=1)
tmp = D / 'mix_raw.wav'
wavfile.write(tmp, SR, (stereo * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), str(OUT / 'soundtrack.wav')], check=True)
print('ok', TOTAL)
