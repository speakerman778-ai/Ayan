"""Один зонт 3 -> public/love/zont3.wav"""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
D = Path(__file__).parent; OUT = D.parent / 'public' / 'love'
J = json.load(open(D.parent / 'src/series/love/zont3_words.json'))
SR = 48000; TOTAL = J['total']; N = int(TOTAL * SR); W = J['words']
T = lambda i: W[i][1]
LN = J['lines']
L = lambda i: LN[i][2]; LE = lambda i: LN[i][3]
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
def sizzle(at, dur, g):
    n = int(dur * SR); t = np.linspace(0, 1, n)
    x = filt(rng.standard_normal(n).astype(np.float32), 'high', 3500) * (0.6 + 0.4 * np.sin(t * 90) ** 2) * (1 - t)
    place(sfx, x.astype(np.float32), at, g)
def zap(at, g):
    for i in range(5): tap(at + i * 0.09 + rng.uniform(0, 0.03), g, rng.uniform(2500, 4500))
def powerdown(at, g):
    n = int(0.6 * SR); t = np.arange(n) / SR; f = 600 * np.exp(-t * 4) + 60
    place(sfx, (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3)).astype(np.float32), at, g)
def creak(at, dur, g):
    n = int(dur * SR); t = np.arange(n) / SR; f = 300 + 120 * np.sin(t * 7)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3
    place(sfx, (filt(x.astype(np.float32), 'band', [400, 2500]) * fade(n, 0.05, 0.2)).astype(np.float32), at, g)
def buzz(at, g):
    for i in range(2):
        n = int(0.25 * SR); t = np.arange(n) / SR
        place(sfx, (np.sign(np.sin(2 * np.pi * 150 * t)) * 0.3 * fade(n, 0.01, 0.03)).astype(np.float32), at + i * 0.35, g)
BAM = LN[5][2] + 1.3
SW = lambda li, k: [w for w in W if w[4] == li][k][1]
# music map
section(0.2, L(3), 0.09)                                             # village, light
pad([note(50), note(57), note(62)], L(3), L(9), 0.07, 900)           # goose chase
section(L(9), L(15), 0.10)                                           # grannies
section(L(15), L(21), 0.09, mel=False)                               # garden
pad([note(50), note(57), note(62)], L(21), L(22), 0.07, 900)
section(L(22), L(25), 0.09)                                          # hay
pad([note(45), note(52), note(57)], L(25), L(30), 0.06, 800)         # storm
section(L(30), L(35), 0.06, mel=False)
section(L(35), L(40), 0.07, mel=False, sad=True)                     # the story
section(L(40), L(47), 0.09)                                          # the hand
section(L(47), L(51), 0.10)                                          # morning
section(L(51), TOTAL, 0.10, sad=True)                                # photo
def honk(at, g, n=2):
    for i in range(n):
        m = int(0.22 * SR); t = np.arange(m) / SR; f = 420 + 60 * np.sin(t * 30)
        x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.4 + np.sin(2 * np.pi * 2 * np.cumsum(f) / SR) * 0.3
        place(sfx, (filt(x.astype(np.float32), 'band', [400, 3000]) * fade(m, 0.01, 0.06)).astype(np.float32), at + i * 0.28, g)
def hiss(at, dur, g): sizzle(at, dur, g)
def rain(a, b, g):
    noise(a, b - a, [800, 7000], g, 'flat', amb)
def thunder(at, g):
    n = int(2.5 * SR); t = np.arange(n) / SR
    x = filt(rng.standard_normal(n).astype(np.float32), 'low', 180) * (np.exp(-t * 1.6) + 0.5 * np.exp(-(t - 0.3) ** 2 * 20))
    place(sfx, (x / (np.abs(x).max() + 1e-9)).astype(np.float32), at, g)
def drip(at, g):
    n = int(0.12 * SR); t = np.arange(n) / SR; f = 900 + 1400 * t / 0.12
    place(sfx, (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30)).astype(np.float32), at, g)
# events
noise(0.2, 2.6, [100, 900], 0.15, 'dec')                              # bus leaves
hiss(SW(3, 4), 0.8, 0.2); honk(SW(3, 4) + 0.5, 0.25)
honk(L(4) + 0.2, 0.3, 3); honk(L(4) + 1.6, 0.25, 2)
whoosh(BAM - 0.5, 0.3, 0.5); thud(BAM, 0.5, 110); clatter(BAM + 0.02, 0.25); honk(BAM + 0.4, 0.15)
creak(L(9), 1.0, 0.1)
thud(L(13) + 0.25, 0.4, 120); splash(L(13) + 0.3, 0.3)
for i in range(4): tap(L(18) + 0.7 + i * 0.12, 0.15, 900)            # berries pour
honk(L(21) + 0.1, 0.3, 3)
noise(L(22), 0.9, [300, 3000], 0.15)                                 # hay
rain(L(25), L(30) + 0.5, 0.08); rain(L(30) + 0.5, L(47), 0.05)
thunder(L(25) + 0.4, 0.4)
for a in np.arange(L(25) + 1.0, L(29), 0.7): drip(a, 0.12)
for a in np.arange(L(29), LE(29), 0.35): thud(a, 0.08, 140)         # steps
creak(L(31) + 0.6, 0.9, 0.12)
noise(L(32) + 0.1, 0.35, [800, 5000], 0.2)                          # sneeze
noise(L(33), 1.0, [300, 2000], 0.1)                                  # pillows
thunder(L(37) + 0.4, 0.35); thunder(L(40), 0.45)
buzz(L(43) + 0.2, 0.1); ding(L(44), 0.1); ding(SW(44, 2), 0.08); ding(L(46), 0.1)
for a in np.arange(L(47), LE(47), 0.3): thud(a, 0.08, 160)
tap(L(49) + 0.5, 0.5, 1500); noise(L(49) + 0.5, 0.15, [1000, 6000], 0.3)   # high five
noise(L(50) + 0.3, 0.6, [1500, 6000], 0.08)                          # album pages
ding(L(52) + 1.0, 0.1, (1568,)); ding(L(54), 0.12)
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
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), str(OUT / 'zont3.wav')], check=True)
tmp.unlink(); print('ok', TOTAL)
