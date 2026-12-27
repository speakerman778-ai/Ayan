"""Черта -> public/love/cherta.wav"""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
D = Path(__file__).parent; OUT = Path('/tmp/claude-0/s/019094425821/scratchpad/ch/public/love')
J = json.load(open(D.parent / 'src/series/love/cherta_words.json'))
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
SW = lambda li, k: (lambda q: q[k][1] if k < len(q) else print('IDX', li, k, len(q)) or q[-1][1])([w for w in W if w[4] == li])
def crowd(at, dur, g, f0=210):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n, np.float32)
    for i in range(24):
        f = f0 * rng.uniform(0.8, 1.6); ph = rng.uniform(0, 6.28); d = rng.uniform(0, 0.25)
        env = np.clip((t - d) / 0.3, 0, 1) * np.clip((dur - t) / 0.5, 0, 1)
        glide = 1 + 0.25 * np.sin(np.pi * np.clip(t / dur, 0, 1)) + 0.02 * np.sin(t * rng.uniform(4, 7))
        x += (np.sin(2 * np.pi * f * np.cumsum(glide) / SR + ph) + 0.3 * np.sin(4 * np.pi * f * np.cumsum(glide) / SR)) * env
    x = filt(x.astype(np.float32), 'band', [150, 2500]) + filt(rng.standard_normal(n).astype(np.float32), 'band', [300, 3000]) * 0.15 * np.clip(t / 0.3, 0, 1) * np.clip((dur - t) / 0.5, 0, 1)
    place(sfx, (x / (np.abs(x).max() + 1e-9)).astype(np.float32), at, g)
def applause(at, dur, g):
    for i in range(int(dur * 60)):
        noise(at + rng.uniform(0, dur), 0.04, [800, 6000], g * rng.uniform(0.3, 1))
def bell(at, dur, g):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 1250 * t) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 22 * t))) * fade(n, 0.01, 0.1)
    place(sfx, filt(x.astype(np.float32), 'band', [600, 4000]), at, g)
def pop(at, g):
    thud(at, g, 110); noise(at, 0.25, [1500, 8000], g)
    for i in range(14): tap(at + 0.08 + rng.uniform(0, 0.5), g * 0.25, rng.uniform(2500, 5000))
def click(at, g): tap(at, g, 900); tap(at + 0.02, g * 0.6, 2400)
def feedback(at, dur, g):
    n = int(dur * SR); t = np.arange(n) / SR
    place(sfx, (np.sin(2 * np.pi * (2400 + 300 * t) * t) * fade(n, 0.2, 0.2)).astype(np.float32), at, g)
# creepy-sweet music box (A minor) + dark pads
BOX = [81, 84, 88, 86, 84, 81, 83, 79]
def box(a, b, g, step=0.42, low=0):
    t0 = a; i = 0
    while t0 < b - 0.2:
        keys(note(BOX[i % 8] - low), t0, g, 1.6); keys(note(BOX[i % 8] - low + 12), t0, g * 0.25, 0.8)
        t0 += step; i += 1
def drone(a, b, g, f=(45, 52)):
    pad([note(m) for m in f], a, b, g, 600, 1.2, 1.5)
def heart(a, b, g, bpm=58):
    t0 = a
    while t0 < b:
        thud(t0, g, 55); thud(t0 + 0.22, g * 0.7, 50); t0 += 60 / bpm
def snap(at, g):
    noise(at, 0.12, [1500, 7000], g); tap(at, g, 2600); tap(at + 0.03, g * 0.7, 1900)
def scribble(at, dur, g):
    for i in range(int(dur / 0.09)): noise(at + i * 0.09 + rng.uniform(0, 0.03), 0.07, [2500, 7000], g * rng.uniform(0.5, 1))
def pour(at, dur, g):
    n = int(dur * SR); t = np.arange(n) / SR
    x = filt(rng.standard_normal(n).astype(np.float32), 'band', [400, 2200]) * (0.7 + 0.3 * np.sin(t * 40)) * fade(n, 0.1, 0.3)
    place(sfx, x.astype(np.float32), at, g)
def jingle(at, g):
    for i in range(6): tap(at + i * 0.05 + rng.uniform(0, 0.02), g * rng.uniform(0.5, 1), rng.uniform(3000, 5200))
def typing(a, b, g):
    t0 = a
    while t0 < b: tap(t0, g, rng.uniform(1200, 1800)); t0 += rng.uniform(0.09, 0.16)
def chop(a, n_, g):
    for i in range(n_): thud(a + i * 0.32, g, 160); tap(a + i * 0.32, g * 0.5, 2200)

def chalk(at, dur, g):
    n = int(dur * SR); t = np.arange(n) / SR
    x = filt(rng.standard_normal(n).astype(np.float32), 'band', [1800, 6500]) * (0.55 + 0.45 * np.sin(t * 95 + 3 * np.sin(t * 13))) * fade(n, 0.03, 0.08)
    place(sfx, x.astype(np.float32), at, g)
def boing(at, g):
    n = int(0.45 * SR); t = np.arange(n) / SR; f = 260 + 190 * np.sin(t * 30) * np.exp(-t * 6)
    place(sfx, (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)).astype(np.float32), at, g)
def steps(a, b, g, r=0.26):
    t0 = a
    while t0 < b: thud(t0, g, 95); tap(t0, g * 0.4, 700); t0 += r
def drop(at, g):  # record-stop before a joke
    powerdown(at, g)
# hook
chalk(0.0, SW(0, 6) - 0.1, 0.5); section(0.4, L(1) - 0.3, 0.06, mel=False)
drone(L(1) - 0.3, L(2) - 0.1, 0.1, (45, 52, 57)); box(L(1) - 0.1, L(2), 0.05, 0.34); heart(L(1) + 0.3, L(2), 0.28, 80)
ding(SW(1, 2), 0.1); boing(L(2) + 0.1, 0.12); heart(LE(2), L(3) - 0.1, 0.25, 100)
# Yulya
section(L(3) - 0.2, L(7) - 0.2, 0.075)
for i in range(4): snap(SW(3, 3) + i * 0.15, 0.13)
for k in (12, 13, 15): thud(SW(3, k), 0.25, 120); boing(SW(3, k), 0.07)
creak(L(4) + 0.2, 0.4, 0.05); whoosh(SW(4, 5) - 0.18, 0.2, 0.3); thud(SW(4, 5) + 0.1, 0.5, 75)
ding(L(5), 0.16, (1568, 2093)); scribble(L(6) + 0.05, 1.1, 0.16); jingle(SW(6, 7), 0.09)
# on purpose: quicker
section(L(7) - 0.2, L(8) - 0.2, 0.08); jingle(L(7), 0.08)
whoosh(SW(7, 10) - 0.16, 0.3, 0.28); thud(SW(7, 10) + 0.08, 0.55, 80); ding(SW(7, 10) + 0.1, 0.12)
whoosh(SW(7, 11) - 0.16, 0.3, 0.3); thud(SW(7, 11) + 0.12, 0.55, 90); ding(SW(7, 11) + 0.14, 0.13, (1480, 1976))
whoosh(SW(7, 12) - 0.2, 0.35, 0.3); thud(SW(7, 12) + 0.12, 0.95, 55); clatter(SW(7, 12) + 0.14, 0.08); ding(SW(7, 12) + 0.3, 0.13, (1661, 2217))
drone(L(8) - 0.2, L(9) - 0.2, 0.1, (45, 52, 57)); heart(L(8), LE(8), 0.25, 110)
for i in range(3): ding(SW(8, i), 0.15, (1318 * 1.12 ** i, 1760 * 1.12 ** i))
# lunch
section(L(9) - 0.2, SW(9, 11), 0.075); whoosh(L(9) + 0.2, 0.12, 0.5); click(SW(9, 4) - 0.05, 0.3); whoosh(SW(9, 4), 0.18, 0.35); snap(SW(9, 9), 0.2); ding(SW(9, 9) + 0.05, 0.1)
drop(SW(9, 11) - 0.1, 0.1); box(SW(9, 11), L(10) - 0.2, 0.045, 0.36); heart(SW(9, 14), L(10) - 0.1, 0.2, 84)
# last row
section(L(10) - 0.2, SW(10, 8), 0.06, mel=False); drone(SW(10, 8), L(12) - 0.3, 0.07, (45, 52))
PU = SW(10, 10) - 0.15; HI = SW(10, 15) - 0.12
for i in range(5): creak(PU + i * (HI - PU) / 5, (HI - PU) / 5 * 0.8, 0.13)
thud(HI, 1.0, 60); clatter(HI + 0.02, 0.1); box(L(11) - 0.1, L(12) - 0.4, 0.05, 0.36); jingle(LE(11) + 0.12, 0.1)
# exam and QuicVPN
section(L(12) - 0.2, SW(12, 8), 0.06, mel=False, sad=True); tap(SW(12, 2) - 0.05, 0.3); buzz(SW(12, 2) + 0.75, 0.22)
VN = SW(12, 8) + 0.22; click(VN, 0.5); ding(VN + 0.08, 0.2, (1046, 1568)); whoosh(VN + 0.1, 0.2, 0.5)
for i in range(7): tap(SW(12, 10) + 0.05 + i * 0.07, 0.2, 1200 + i * 160)
section(VN + 0.2, L(13) - 0.5, 0.1); heart(SW(12, 18), LE(12) + 0.4, 0.22, 78); jingle(SW(12, 26), 0.14); jingle(SW(12, 26) + 0.3, 0.1)
# Katya
section(L(13) - 0.4, SW(13, 8) - 0.15, 0.07); steps(L(13) - 0.3, SW(13, 5), 0.12); pop(SW(13, 6), 0.04)
drop(SW(13, 8) - 0.15, 0.14); drone(SW(13, 8), SW(13, 13) - 0.1, 0.13, (38, 44, 50)); heart(SW(13, 9), SW(13, 13) - 0.2, 0.35, 70)
steps(SW(13, 13), LE(13), 0.2, 0.17); whoosh(SW(13, 13), 0.2, 0.5); section(SW(13, 13), LE(13) + 0.1, 0.07, mel=False); jingle(LE(13) + 0.15, 0.1)
# ill
section(L(14) - 0.2, SW(14, 6), 0.06, mel=False, sad=True); noise(L(14) - 0.2, SW(14, 14) - L(14), [900, 4000], 0.035, env='flat', buf=amb)
bell(SW(14, 8), 0.28, 0.25); bell(SW(14, 8) + 0.4, 0.4, 0.25); creak(SW(14, 11), 0.5, 0.12)
section(SW(14, 12), SW(14, 16) - 0.2, 0.08); drop(SW(14, 16) - 0.25, 0.1); drone(SW(14, 16) - 0.2, L(16), 0.09, (45, 51, 57)); box(SW(14, 16), L(15), 0.045, 0.36); boing(L(15), 0.06)
section(L(16) - 0.1, SW(17, 7) - 0.1, 0.08); jingle(L(16), 0.08)
pour(L(17), 1.1, 0.12); pour(SW(17, 3), 0.9, 0.08); thud(WE17 := SW(17, 7) - 0.05, 0.4, 85); click(WE17, 0.2)
drone(SW(17, 7), L(18) - 0.3, 0.07, (45, 52)); snap(SW(17, 9), 0.2); scribble(SW(17, 12) - 0.05, 1.0, 0.16); jingle(SW(17, 12), 0.16); thud(LE(17) + 0.12, 0.8, 50); heart(LE(17) + 0.3, L(18) - 0.2, 0.3, 90)
# narrow half
section(L(18) - 0.2, L(20) - 0.2, 0.065); boing(SW(18, 6), 0.08)
for i in range(5): chalk(SW(18, 7) + i * 0.3, 0.2, 0.22); tap(SW(18, 7) + i * 0.3, 0.2, 900 + 120 * i)
drone(L(20) - 0.2, L(23) - 0.2, 0.08, (45, 52, 57)); box(L(20), L(23) - 0.3, 0.032, 0.42); chalk(SW(20, 2), 0.7, 0.35); ding(SW(20, 3), 0.12); heart(SW(22, 2), L(23) - 0.2, 0.3, 80)
# notebook
whoosh(L(23) + 0.2, 0.15, 0.3); box(L(23), SW(23, 11), 0.03, 0.3)
for i in range(9): tap(SW(23, 4) + i * 0.222, 0.25, 1000 + 90 * i)
drop(SW(23, 11) - 0.1, 0.1); drone(SW(23, 11), L(24) - 0.2, 0.1, (38, 45, 53)); whoosh(SW(23, 15) - 0.25, 0.25, 0.3); thud(SW(23, 15), 1.0, 50); thud(SW(23, 16), 0.7, 60); heart(SW(23, 17), L(24) - 0.2, 0.35, 96)
# finale: the warm theme, full
section(L(25) - 0.3, TOTAL, 0.115); ding(SW(25, 3), 0.12); chalk(SW(25, 4) - 0.1, LE(25) - SW(25, 4) + 0.1, 0.45); jingle(LE(25) + 0.1, 0.15)
ding(SW(26, 1), 0.08); noise(SW(27, 1), 0.9, [3000, 9000], 0.09); heart(L(27), LE(27), 0.25, 120); jingle(L(29), 0.08)
box(L(30), LE(30) + 0.2, 0.03, 0.36); jingle(LE(30) + 0.15, 0.16); jingle(LE(30) + 0.5, 0.12); ding(LE(30) + 0.2, 0.12, (1046, 1568))
# voice levelling: quiet lines (heroes) are brought up to the narration level
k2 = int(0.4 * SR); c2 = np.cumsum(np.concatenate([[0], voice ** 2]))
ve = np.sqrt(np.concatenate([np.zeros(k2 // 2), (c2[k2:] - c2[:-k2]) / k2, np.zeros(k2 - k2 // 2 - 1)]))[:N]
tgt = np.percentile(ve[ve > 1e-3], 70)
g = np.where(ve > tgt * 0.15, np.clip(tgt / (ve + 1e-6), 0.8, 2.5), 1.0)
gs = np.convolve(g, np.ones(int(0.05 * SR)) / int(0.05 * SR), mode='same').astype(np.float32)
voice = voice * gs
duck = 1 - 0.75 * np.clip(venv / (venv.max() * 0.2), 0, 1)
# background quieter than before: the voices must always be clear
mix = voice + music * 0.62 * duck + sfx * 0.4 + amb * 0.6 * duck
st = np.stack([mix, mix], 1); st /= np.abs(st).max() / 0.9
tmp = D / 'mix_raw.wav'; wavfile.write(tmp, SR, (st * 32767).astype(np.int16))
OUT.mkdir(parents=True, exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), str(OUT / 'cherta.wav')], check=True)
tmp.unlink(); print('ok', TOTAL)
