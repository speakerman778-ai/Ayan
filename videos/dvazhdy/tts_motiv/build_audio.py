"""Мотивация «Представь»: голос автора (Николай) + музыка синтезом + звуки -> public/motiv/soundtrack.wav"""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
D = Path(__file__).parent; OUT = D.parent / 'public' / 'motiv'
SR = 48000; TOTAL = json.load(open(D / 'timeline.json'))['total']; N = int(TOTAL * SR)
rng = np.random.default_rng(7)
filt = lambda x, k, f: sosfilt(butter(2, f, btype=k, fs=SR, output='sos'), x).astype(np.float32)
def place(buf, clip, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(clip)); buf[i:j] += clip[:j - i] * g
def fade(n, a=0.02, r=0.05):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, (t[-1] - t) / max(r, 1e-4))
note = lambda m: 440 * 2 ** ((m - 69) / 12)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(D / 'voice_nikolay.mp3'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
voice = np.zeros(N, np.float32); v = np.frombuffer(raw, np.float32); voice[:min(N, len(v))] = v[:N]
k = int(0.3 * SR); c = np.cumsum(np.concatenate([[0], voice ** 2]))
venv = np.sqrt(np.concatenate([(c[k:] - c[:-k]) / k, np.zeros(k - 1)]))[:N]
duck = 1 - 0.55 * np.clip(venv / (venv.max() * 0.25), 0, 1)
music = np.zeros(N, np.float32)
def pad(fr, a, b, g, cutoff=900, attack=1.0, release=1.0):
    n = int((b - a) * SR); t = np.arange(n) / SR; x = np.zeros(n, np.float32)
    for f in fr:
        for det in (-0.08, 0, 0.09):
            ph = rng.uniform(0, 6.28); ff = f * 2 ** (det / 12)
            for h in range(1, 7): x += np.sin(2 * np.pi * ff * h * t + ph * h) / h ** 1.5
    x = filt(x, 'low', cutoff) * np.minimum(1, t / attack) * np.minimum(1, (t[-1] - t) / release + 1e-3)
    place(music, x / (np.abs(x).max() + 1e-9), a, g)
def piano(f, at, g, dur=2.2):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * h * t * (1 + 0.0004 * h)) * np.exp(-t * (1.6 + h * 1.1)) / h ** 1.2 for h in range(1, 8))
    place(music, (x * fade(n, 0.004, 0.3)).astype(np.float32), at, g)
def boom(at, g):
    n = int(1.6 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (55 - 20 * t) * t) * np.exp(-t / 0.5) + filt(rng.standard_normal(n).astype(np.float32), 'low', 300) * np.exp(-t / 0.2) * 0.4
    place(music, x.astype(np.float32), at, g)
# progression (A minor -> F -> C -> G), 4 beats of 0.75 s per chord = 3.0 s
PROG = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
ARP = [0, 1, 2, 1, 2, 1]
def section(a, b, gp, ga, cut=1600, octv=12, step=0.5):
    t0 = a; i = 0
    while t0 < b - 0.2:
        ch = PROG[int((t0 - a) / 3.0) % 4]
        if (t0 - a) % 3.0 < 1e-6 or i == 0:
            pad([note(m - 12) for m in ch], t0, min(b, t0 + 3.2), gp, cut, 0.6, 0.6)
        if ga: piano(note(ch[ARP[i % 6]] + octv), t0, ga)
        t0 = round(t0 + step, 3); i += 1
# intro: soft piano
section(0.0, 14.3, 0.07, 0.07)
# family: warm, fuller
section(14.3, 34.7, 0.09, 0.085)
# you: lift + bass
section(34.7, 46.9, 0.11, 0.1, 2200, 24, 0.25)
pad([note(33)], 34.7, 46.9, 0.08, 200, 0.5, 0.8)
# the cost: cold, sparse
pad([note(45), note(52)], 46.9, 62.3, 0.08, 600, 0.3, 1.0)
for a in np.arange(49.1, 62.0, 1.5): piano(note(69), a, 0.05, 1.4)
# climax: full
boom(62.3, 0.35)
section(62.3, 74.0, 0.13, 0.11, 2600, 12, 0.375)
pad([note(33)], 62.3, 74.0, 0.1, 200, 0.5, 0.8)
# ending: hopeful build
section(74.0, TOTAL, 0.1, 0.09, 2000, 24, 0.375)
boom(80.4, 0.25)
# sfx
sfx = np.zeros(N, np.float32)
def beep(at, n=3):
    for k in range(n):
        m = int(0.08 * SR); t = np.arange(m) / SR
        place(sfx, (np.sin(2 * np.pi * 2600 * t) * fade(m, 0.003, 0.01)).astype(np.float32), at + k * 0.16, 0.12)
def noise(at, dur, band, g, env='dec'):
    n = int(dur * SR); t = np.linspace(0, 1, n)
    x = filt(rng.standard_normal(n).astype(np.float32), 'band', band)
    e = np.exp(-t * 4) if env == 'dec' else (t ** 2 if env == 'up' else np.ones(n))
    place(sfx, (x * e * fade(n, 0.2, 0.3)).astype(np.float32), at, g)
beep(4.2); beep(4.75)                                   # alarm
noise(3.6, 0.6, [2000, 8000], 0.08, 'up')               # whoosh into the future
noise(14.0, 0.5, [2000, 8000], 0.06, 'up')
noise(14.4, 3.6, [80, 600], 0.08, 'flat')               # car
noise(36.6, 3.2, [80, 600], 0.09, 'flat')
noise(41.6, 1.8, [300, 2000], 0.05, 'flat')             # plane
noise(46.8, 0.8, [2000, 8000], 0.08, 'up')
noise(58.6, 3.7, [1500, 9000], 0.06, 'flat')            # rain
noise(29.0, 2.8, [200, 1200], 0.04, 'flat')             # water
mix = voice * 1.0 + music * 0.8 * duck + sfx
st = np.stack([mix, mix], 1); st /= np.abs(st).max() / 0.9
tmp = D / 'mix_raw.wav'; wavfile.write(tmp, SR, (st * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), str(OUT / 'soundtrack.wav')], check=True)
tmp.unlink()
print('ok', TOTAL)
