"""Сосед сверху 1 -> public/love/sosed1.wav"""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
D = Path(__file__).parent; OUT = D.parent / 'public' / 'love'
J = json.load(open(D.parent / 'src/series/love/sosed1_words.json'))
SR = 48000; TOTAL = J['total']; N = int(TOTAL * SR); W = J['words']
T = lambda i: W[i][1]
LN = J['lines']; L = lambda i: LN[i][2]; LE = lambda i: LN[i][3]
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
# «Прямо в рот.» (16.0–16.66) removed by the author: the voice is silenced there with 20 ms fades
def mute(buf, a, b, f=0.02):
    i, j, n = int(a * SR), int(b * SR), int(f * SR)
    buf[i:j] = 0
    buf[i - n:i] *= np.linspace(1, 0, n, dtype=np.float32); buf[j:j + n] *= np.linspace(0, 1, n, dtype=np.float32)
mute(voice, 15.85, 16.95)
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
# --- Сосед сверху ---
def drip(at, g=0.35):
    n = int(0.25 * SR); t = np.arange(n) / SR
    f = 900 + 1400 * np.exp(-t / 0.03)
    place(sfx, (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.06)).astype(np.float32), at, g)
def knock(at, g=0.4): thud(at, g, 110); tap(at, g * 0.3, 900)
def water(a, b, g):  # hiss of a fountain
    n = int((b - a) * SR); t = np.arange(n) / SR
    x = filt(rng.standard_normal(n).astype(np.float32), 'band', [600, 6000]) + filt(rng.standard_normal(n).astype(np.float32), 'low', 400) * 0.5
    place(amb, (x * np.minimum(1, t / 0.15) * np.minimum(1, (t[-1] - t) / 0.4)).astype(np.float32), a, g)
def pluck(f, at, g, dur=1.6):  # guitar-ish string
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (1.8 + h * 1.2)) / h ** 0.9 for h in range(1, 8))
    place(music, (x * fade(n, 0.002, 0.2)).astype(np.float32), at, g)
SONG = [64, 67, 69, 67, 64, 62, 64, 60]  # «the same melody» on a guitar
def song(a, b, g, rate=0.42):
    t0 = a; i = 0
    while t0 < b - 0.2:
        m = SONG[i % len(SONG)]
        pluck(note(m), t0, g)
        if i % 4 == 0: pluck(note([48, 45, 41, 43][(i // 4) % 4]), t0, g * 0.6, 2.4)
        t0 += rate; i += 1
# music map
song(0.2, L(4), 0.07)                                     # muffled guitar from above, round and round
song(L(5), L(6), 0.05)
pad([note(57), note(60), note(64)], L(8), L(9), 0.08, 1200)
section(L(9), L(15), 0.09, mel=False)
pad([note(50), note(57), note(62)], L(15), L(20), 0.07, 900)  # fountain tension
section(L(20), L(25), 0.10)
pad([note(44), note(51)], L(25), L(29), 0.07, 700)        # baba Toma
section(L(29), L(30), 0.08, mel=False)
song(L(30) + 2.6, LE(31) + 0.3, 0.12)                     # he plays it in class
section(L(32), L(35), 0.09)
pad([note(44), note(51), note(56)], L(35), L(37), 0.08, 800)  # jealousy
pad([note(43), note(50)], L(37), L(43), 0.08, 700)        # brother
song(L(44), LE(48) + 0.3, 0.11, 0.5)                      # the song at night
section(L(49), L(50), 0.1, mel=False)
section(L(52), TOTAL, 0.12)
# events
drip(L(1), 0.45); drip(L(6), 0.45); drip(L(50), 0.5); drip(LE(51) + 0.1, 0.3)
for i in range(3): knock(L(4) + i * 0.17, 0.4)
noise(L(7), 0.3, [300, 3000], 0.15)
clatter(L(8) + 0.3, 0.1)
for a in np.arange(L(8) + 1.6, LE(8), 0.32): thud(a, 0.08, 130)  # steps on the stairs
ding(L(9) - 0.3, 0.15, (988, 784)); noise(L(9) + 0.4, 0.6, [300, 2000], 0.15)  # bell, door
water(L(11), L(20) - 0.2, 0.18)
noise(L(19) + 0.25, 0.8, [800, 7000], 0.35)               # fountain in the face
clatter(L(20) - 0.4, 0.12)                                 # wrench
noise(L(25) + 0.6, 0.25, [1500, 5000], 0.2); tap(L(25) + 0.6, 0.2, 1200)  # peephole cover
noise(L(28) + 0.8, 0.4, [300, 2000], 0.12); thud(L(28) + 1.0, 0.3)     # door closes
noise(L(33), 0.9, [300, 2500], 0.08)
tap(L(35) + 1.6, 0.4, 2400); whoosh(L(35) + 1.6, 0.25)     # the pen cap flies off
for i in range(3): tap(L(42) + 0.3 + i * 0.12, 0.25, 600)  # cracking knuckles
whoosh(L(42) + 1.8, 0.25)                                  # pillow
noise(L(46), LE(46) - L(46), [2500, 7000], 0.04, 'flat')   # pen on paper
whoosh(L(52), 0.3, 0.5)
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
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), str(OUT / 'sosed1.wav')], check=True)
tmp.unlink(); print('ok', TOTAL)
