"""Один зонт 9 -> public/love/zont9.wav"""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
D = Path(__file__).parent; OUT = D.parent / 'public' / 'love'
J = json.load(open(D.parent / 'src/series/love/zont9_words.json'))
SR = 48000; TOTAL = J['total']; N = int(TOTAL * SR); W = J['words']
T = lambda i: W[i][1]
LN = J['lines']
L = lambda i: LN[i][2]; LE = lambda i: LN[i][3]
OUTRO = LE(26)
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
SW = lambda li, k: [w for w in W if w[4] == li][k][1]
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
SW = lambda li, k: [w for w in W if w[4] == li][k][1]
# music map
section(0.2, L(4) - 0.2, 0.08)                                   # the rival arrives: light loop
pad([note(45), note(52), note(57)], L(4) - 0.2, L(6) - 0.1, 0.05, 800)   # Tim looks at the snow
section(L(6) - 0.1, L(10) - 0.3, 0.07, mel=False)               # war council
section(L(10) - 0.2, L(17) - 0.1, 0.09)                          # the rink
section(L(17) - 0.1, SW(19, 7), 0.09, mel=False)                 # she slides
pad([note(48), note(55), note(60)], L(22) - 0.3, L(24) - 0.2, 0.05, 700)  # silence, «ты мне нравишься»
section(L(24) - 0.2, TOTAL, 0.09)                               # to the end
# events
for i in range(8): noise(0.4 + i * 0.36, 0.12, [300, 2500], 0.04)          # steps in the snow
ding(SW(1, 4), 0.05, (1568, 2093))                                       # the wrapper ring
whoosh(L(6) - 0.1, 0.1)
for i in range(4): noise(L(6) + i * 0.15, 0.2, [300, 2000], 0.03)        # rustle in the drift
thud(SW(9, 3) + 0.4, 0.08, 120)                                          # Lyova lands
def skate(at, dur, g):
    n = int(dur * SR); t = np.linspace(0, 1, n)
    x = filt(rng.standard_normal(n).astype(np.float32), 'band', [2500, 7000]) * (0.5 + 0.5 * np.sin(t * dur * 5) ** 2)
    place(sfx, (x * fade(n, 0.1, 0.3)).astype(np.float32), at, g)
skate(SW(10, 2), LE(10) - SW(10, 2) + 0.4, 0.05)
skate(L(13), 5.0, 0.04)
skate(L(17), LE(17) - L(17) + 0.5, 0.07)
for i in range(3): tap(L(11) + 0.3 + i * 0.4, 0.06, 600)
for i in range(2): tap(SW(15, 7) + i * 0.3, 0.05, 1400)                  # sips
whoosh(SW(19, 0), 0.12); thud(SW(19, 7), 0.35, 60); clatter(SW(19, 2), 0.08)
click(SW(22, 3) + 0.2, 0.08)
whoosh(L(25), 0.08); skate(L(25), 1.2, 0.05)
skate(OUTRO + 0.1, 2.4, 0.05)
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
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), str(OUT / 'zont9.wav')], check=True)
tmp.unlink(); print('ok', TOTAL)
