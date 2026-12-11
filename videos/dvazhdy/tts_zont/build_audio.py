"""Один зонт 1 -> public/love/zont1.wav"""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
D = Path(__file__).parent; OUT = D.parent / 'public' / 'love'
J = json.load(open(D.parent / 'src/series/love/zont_words.json'))
SR = 48000; TOTAL = J['total']; N = int(TOTAL * SR); W = J['words']
T = lambda i: W[i][1]
rng = np.random.default_rng(7)
def load(p):
    sr, x = wavfile.read(p); x = x.astype(np.float32) / 32768
    return x.mean(axis=1) if x.ndim > 1 else x
filt = lambda x, k, f: sosfilt(butter(2, f, btype=k, fs=SR, output='sos'), x).astype(np.float32)
def place(buf, clip, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf) or i < 0: return
    j = min(len(buf), i + len(clip)); buf[i:j] += clip[:j - i] * g
def fade(n, a=0.02, r=0.05):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, (t[-1] - t) / max(r, 1e-4))
note = lambda m: 440 * 2 ** ((m - 69) / 12)
voice = np.zeros(N, np.float32); place(voice, load(D / 'voice48.wav'), 0)
k = int(0.25 * SR); c = np.cumsum(np.concatenate([[0], voice ** 2]))
venv = np.sqrt(np.concatenate([(c[k:] - c[:-k]) / k, np.zeros(k - 1)]))[:N]
duck = 1 - 0.6 * np.clip(venv / (venv.max() * 0.25), 0, 1)
music = np.zeros(N, np.float32); sfx = np.zeros(N, np.float32); amb = np.zeros(N, np.float32)
def pad(fr, a, b, g, cutoff=1400, attack=0.6, release=0.8):
    n = int((b - a) * SR); t = np.arange(n) / SR; x = np.zeros(n, np.float32)
    for f in fr:
        for det in (-0.08, 0, 0.09):
            ph = rng.uniform(0, 6.28); ff = f * 2 ** (det / 12)
            for h in range(1, 6): x += np.sin(2 * np.pi * ff * h * t + ph * h) / h ** 1.6
    x = filt(x, 'low', cutoff) * np.minimum(1, t / attack) * np.minimum(1, (t[-1] - t) / release + 1e-3)
    place(music, x / (np.abs(x).max() + 1e-9), a, g)
def keys(f, at, g, dur=1.4):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (2.2 + h * 1.5)) / h ** 1.2 for h in range(1, 6))
    place(music, (x * fade(n, 0.004, 0.2)).astype(np.float32), at, g)
# light romantic loop: C G Am F, 84 bpm, piano arpeggio + soft pad
BEAT = 60 / 84; BAR = BEAT * 4
PROG = [[48, 55, 60, 64, 67], [43, 50, 55, 59, 62], [45, 52, 57, 60, 64], [41, 48, 53, 57, 60]]
MEL = [76, 74, 72, 74, 79, 77, 76, 72]
def section(a, b, g=0.1, mel=True, sad=False):
    bar = 0; t0 = a
    while t0 < b - 0.2:
        ch = PROG[bar % 4] if not sad else [[45, 52, 57, 60, 64], [41, 48, 53, 57, 60], [43, 50, 55, 59, 62], [40, 47, 52, 55, 59]][bar % 4]
        pad([note(m) for m in ch[:3]], t0, min(b, t0 + BAR + 0.3), g * 0.35, 1200)
        for i, m in enumerate([ch[0], ch[2], ch[3], ch[4], ch[3], ch[2], ch[3], ch[4]]):
            at = t0 + i * BEAT / 2
            if at < b - 0.1: keys(note(m + 12), at, g * 0.45)
        if mel and bar % 2 == 0:
            for i, m in enumerate(MEL[(bar // 2 % 2) * 4:(bar // 2 % 2) * 4 + 4]):
                at = t0 + i * BEAT
                if at < b - 0.1: keys(note(m), at, g * 0.5, 1.8)
        t0 += BAR; bar += 1
# sfx
def thud(at, g, f=70):
    n = int(0.4 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (f - 40 * t) * t) * np.exp(-t / 0.08) + filt(rng.standard_normal(n).astype(np.float32), 'low', 400) * np.exp(-t / 0.05) * 0.5
    place(sfx, x.astype(np.float32), at, g)
def noise(at, dur, band, g, env='dec', buf=None):
    n = int(dur * SR); t = np.linspace(0, 1, n)
    x = filt(rng.standard_normal(n).astype(np.float32), 'band', band)
    e = np.exp(-t * 4) if env == 'dec' else t ** 2 if env == 'up' else np.ones(n)
    place(sfx if buf is None else buf, (x * e * fade(n, 0.05 if env == 'flat' else 0.01, 0.3 if env == 'flat' else 0.05)).astype(np.float32), at, g)
def tap(at, g=0.2, f=1800):
    n = int(0.05 * SR); t = np.arange(n) / SR
    place(sfx, (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.01)).astype(np.float32), at, g)
def ding(at, g, fs=(1318, 1760)):
    for i, f in enumerate(fs):
        n = int(0.6 * SR); t = np.arange(n) / SR
        place(sfx, (np.sin(2 * np.pi * f * t) * np.exp(-t * 6)).astype(np.float32), at + i * 0.1, g)
def splash(at, g):
    noise(at, 0.9, [300, 6000], g); thud(at, g * 0.8, 90)
    for i in range(10): noise(at + 0.15 + rng.uniform(0, 0.6), 0.08, [1500, 7000], g * 0.25)
def clatter(at, g):
    for i in range(8):
        a = at + i * 0.07 + rng.uniform(0, 0.04); n = int(0.25 * SR); t = np.arange(n) / SR
        f = rng.uniform(1800, 3800)
        place(sfx, (np.sin(2 * np.pi * f * t) * np.exp(-t * 18) + filt(rng.standard_normal(n).astype(np.float32), 'high', 3000) * np.exp(-t * 40) * 0.6).astype(np.float32), a, g * (1 - i * 0.08))
def whoosh(at, g, dur=0.35):
    n = int(dur * SR); t = np.linspace(0, 1, n)
    x = filt(rng.standard_normal(n).astype(np.float32), 'band', [800, 5000]) * np.sin(np.pi * t) ** 2
    place(sfx, x.astype(np.float32), at, g)
# rain ambience
def rain(a, b, g):
    n = int((b - a) * SR); t = np.arange(n) / SR
    x = filt(rng.standard_normal(n).astype(np.float32), 'band', [400, 7000]) * 0.5 + filt(rng.standard_normal(n).astype(np.float32), 'low', 300) * 0.4
    d = np.zeros(n, np.float32); idx = rng.integers(0, n - 200, int((b - a) * 60)); d[idx] = rng.uniform(0.3, 1, len(idx))
    x += filt(d, 'band', [2000, 6000]) * 3
    place(amb, (x * np.minimum(1, t / 0.5) * np.minimum(1, (t[-1] - t) / 0.5)).astype(np.float32), a, g)
rain(0, T(90), 0.16)
rain(T(214) - 0.1, T(244), 0.0)
# music map
section(0.2, T(21) - 0.2, 0.07, mel=False)                # hook: light tension
pad([note(45), note(52)], T(21), T(44), 0.08, 600)        # flashback
section(T(44), T(103), 0.10)
section(T(103), T(203), 0.12)
section(T(203), T(244), 0.09, sad=True)
section(T(244), T(313), 0.12)
pad([note(57), note(60), note(64)], T(313), T(342), 0.07, 1800)
pad([note(56), note(59), note(62)], T(342), T(352), 0.08, 900)
for i in range(8): tap(T(352) + i * BEAT / 2, 0.12, 1000)
section(T(356), TOTAL, 0.13)
# events
for a in np.arange(0.9, 2.0, 0.27): thud(a, 0.12, 110)   # backing steps
noise(0.6, 0.5, [600, 4000], 0.25)                        # umbrella flips
splash(2.15, 0.7)
thud(T(26), 0.4); clatter(T(30) - 0.6, 0.35); splash(T(30), 0.4)
ding(T(37) + 0.2, 0.15); [ding(T(39) + i * 0.4, 0.08, (1568,)) for i in range(3)]
splash(T(44), 0.2)
noise(T(52), 0.5, [500, 3000], 0.3, 'up'); thud(T(52) + 0.5, 0.3, 140)   # umbrella opens
noise(T(59), 3.0, [30, 400], 0.9); thud(T(59), 1.0, 50); noise(T(59), 0.4, [1000, 8000], 0.4)   # thunder
for a in np.arange(T(62), T(78), 0.36): thud(a, 0.08, 120)
for a in np.arange(T(86), T(89) + 0.5, 0.22): splash(a, 0.08)
noise(T(91), 2.5, [2000, 8000], 0.05, 'flat')               # pencil
for a in np.arange(T(103), T(107) + 0.5, 0.4): thud(a, 0.08, 120)
noise(T(139), 1.0, [200, 1200], 0.1)                        # gulp
noise(T(141), T(152) - T(141), [40, 250], 0.18, 'flat')     # bus engine
noise(T(152), 1.2, [1500, 5000], 0.35, 'dec'); thud(T(152) + 0.3, 0.6); splash(T(152) + 0.3, 0.25)
noise(T(152) + 1.2, T(175) - T(152), [40, 250], 0.15, 'flat')
noise(T(176), 2.5, [1500, 4000], 0.05, 'flat')              # finger on glass
noise(T(186), 0.12, [2000, 9000], 0.4); tap(T(186), 0.3, 900)   # camera
for i in range(4): tap(T(190) + i * 0.9, 0.2, 2200)
noise(T(209), 4, [40, 250], 0.2, 'flat')                   # bus passes
for a in np.arange(T(244), T(253), 0.5): thud(a, 0.07, 120)
ding(T(253) + 0.4, 0.2, (988, 784))                         # doorbell
noise(T(257), 0.8, [300, 2000], 0.2); thud(T(257) + 0.6, 0.3)
clatter(T(281), 0.3); thud(T(281) + 0.2, 0.9, 60)
for a in np.arange(T(287) - 0.6, T(287) + 0.4, 0.15): thud(a, 0.12, 130)
thud(T(311) + 0.3, 0.5, 60)
for i in range(int((T(334) + 0.4 - T(324)) / 0.16)): tap(T(324) + i * 0.16, 0.12, 2400 + (i % 3) * 200)
whoosh(T(335) + 0.3, 0.4)
ding(T(346), 0.15, (1760,))
noise(T(347), 1.0, [200, 2000], 0.25)
whoosh(T(356), 0.3, 0.6)
# voice levelling: quiet lines (heroes) are brought up to the narration level
k2 = int(0.4 * SR); c2 = np.cumsum(np.concatenate([[0], voice ** 2]))
ve = np.sqrt(np.concatenate([np.zeros(k2 // 2), (c2[k2:] - c2[:-k2]) / k2, np.zeros(k2 - k2 // 2 - 1)]))[:N]
tgt = np.percentile(ve[ve > 1e-3], 70)
g = np.where(ve > tgt * 0.15, np.clip(tgt / (ve + 1e-6), 0.8, 2.5), 1.0)
gs = np.convolve(g, np.ones(int(0.05 * SR)) / int(0.05 * SR), mode='same').astype(np.float32)
voice = voice * gs
duck = 1 - 0.75 * np.clip(venv / (venv.max() * 0.2), 0, 1)
# background quieter than before: the voices must always be clear
mix = voice + music * 0.55 * duck + sfx * 0.4 + amb * 0.6 * duck
st = np.stack([mix, mix], 1); st /= np.abs(st).max() / 0.9
tmp = D / 'mix_raw.wav'; wavfile.write(tmp, SR, (st * 32767).astype(np.int16))
OUT.mkdir(parents=True, exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), str(OUT / 'zont1.wav')], check=True)
tmp.unlink(); print('ok', TOTAL)
