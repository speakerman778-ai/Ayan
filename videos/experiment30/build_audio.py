"""Soundtrack for episode 1 of «30 дней»: ElevenLabs voice + synthesized music + SFX.

Run:  python3 build_audio.py
Out:  ../dvazhdy/public/experiment30/soundtrack.wav  (48 kHz stereo)
All times are seconds of the voice track (voice/words.json).
"""
import subprocess
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).parent
OUT = ROOT.parent / "dvazhdy" / "public" / "experiment30" / "soundtrack.wav"
SR = 48000
TOTAL = 67.4
N = int(TOTAL * SR)
rng = np.random.default_rng(3)

# ---------------------------------------------------------------- voice
wav = ROOT / "voice" / "nikolay.wav"
if not wav.exists():
    subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", str(ROOT / "voice" / "nikolay.mp3"), "-ar", str(SR), "-ac", "1", str(wav)], check=True)
with wave.open(str(wav)) as w:
    v = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
voice = np.zeros(N, np.float32)
voice[: min(N, len(v))] = v[:N]

music = np.zeros(N, np.float32)
sfx = np.zeros(N, np.float32)


def t_(d):
    return np.arange(int(d * SR)) / SR


def put(buf, at, x, gain=1.0):
    i = int(at * SR)
    if i >= N:
        return
    x = x[: N - i]
    buf[i : i + len(x)] += x * gain


def lp(x, a):
    """one-pole low-pass, a in (0,1): smaller = darker"""
    y = np.empty_like(x)
    acc = 0.0
    for i, s in enumerate(x):
        acc += a * (s - acc)
        y[i] = acc
    return y


def env(d, att=0.005, rel=None):
    tt = t_(d)
    e = np.minimum(1, tt / att)
    if rel:
        e *= np.exp(-tt / rel)
    return e


# ---------------------------------------------------------------- sfx library
def cash():
    tt = t_(0.9)
    bell = (np.sin(2 * np.pi * 1318 * tt) + 0.7 * np.sin(2 * np.pi * 1760 * tt) * (tt > 0.08)) * np.exp(-tt * 5)
    click = rng.normal(0, 1, len(tt)) * np.exp(-tt * 90)
    return (0.35 * bell + 0.25 * click).astype(np.float32)


def tick():
    tt = t_(0.03)
    return (np.sin(2 * np.pi * 2400 * tt) * np.exp(-tt * 200)).astype(np.float32)


def thud():
    tt = t_(0.8)
    f = 90 * np.exp(-tt * 3) + 40
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-tt * 4.5)).astype(np.float32)


def popfx(f=700):
    tt = t_(0.18)
    fr = f * (1 + 1.5 * np.exp(-tt * 40))
    return (np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-tt * 22)).astype(np.float32)


def whoosh(d=0.35):
    n = rng.normal(0, 1, int(d * SR)).astype(np.float32)
    tt = t_(d)
    return lp(n, 0.08) * np.sin(np.pi * tt / d) ** 2


def ding(f):
    tt = t_(1.0)
    return ((np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * 2 * f * tt)) * np.exp(-tt * 4)).astype(np.float32)


def key():
    tt = t_(0.04)
    return (rng.normal(0, 1, len(tt)) * np.exp(-tt * 160)).astype(np.float32)


def scribble():
    d = 0.45
    n = rng.normal(0, 1, int(d * SR)).astype(np.float32)
    tt = t_(d)
    return np.diff(n, prepend=0) * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * tt)) * np.sin(np.pi * tt / d)


def bwomp():
    out = np.zeros(int(1.4 * SR), np.float32)
    for i, f in enumerate([233, 220, 196]):
        tt = t_(0.42 if i < 2 else 0.9)
        x = np.sign(np.sin(2 * np.pi * f * tt)) * 0.3 + np.sin(2 * np.pi * f * tt)
        x = lp(x.astype(np.float32), 0.12) * env(len(tt) / SR, 0.02, 0.5)
        s = int(i * 0.38 * SR)
        out[s : s + len(x)] += x[: len(out) - s]
    return out


def riser(d):
    tt = t_(d)
    f = 200 + 900 * (tt / d) ** 2
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR)
    n = np.diff(rng.normal(0, 1, len(tt)), prepend=0)
    return ((0.4 * tone + 0.3 * n) * (tt / d) ** 2).astype(np.float32)


def hit():
    tt = t_(2.0)
    x = thud()[: len(tt)] if len(thud()) >= len(tt) else np.pad(thud(), (0, len(tt) - len(thud())))
    chord = sum(np.sin(2 * np.pi * f * tt) for f in [220, 277.2, 329.6, 440]) * np.exp(-tt * 1.6) * 0.25
    return (x + chord).astype(np.float32)


# ---------------------------------------------------------------- sfx timeline
for at in [0.32, 0.95, 8.0, 10.0]:
    put(sfx, at, cash(), 0.5)
for k in range(10):
    put(sfx, 1.9 + k * 0.06, tick(), 0.25)
put(sfx, 4.88, scribble(), 0.25)
put(sfx, 13.2, thud(), 0.7)
for at in [17.36, 18.5, 21.2, 21.92]:
    put(sfx, at, popfx(600 + 120 * (at - 17)), 0.35)
for a, b in [(22.9, 27.3), (40.1, 41.5), (43.2, 48.4), (58.6, 61.4)]:
    tt = a
    while tt < b:
        put(sfx, tt, key(), 0.12)
        tt += 0.07 + rng.random() * 0.09
put(sfx, 25.9, whoosh(1.3), 0.35)
put(sfx, 29.1, tick(), 0.6)
put(sfx, 29.2, cash(), 0.45)
put(sfx, 29.25, popfx(900), 0.35)
for at, f in [(30.64, 880), (32.32, 988), (33.28, 1175)]:
    put(sfx, at, ding(f), 0.35)
put(sfx, 35.0, bwomp(), 0.28)
for at in [41.6, 42.56]:
    put(sfx, at, popfx(800), 0.4)
for i in range(5):
    put(sfx, 43.6 + i * 0.42, popfx(650 + i * 60), 0.3)
put(sfx, 52.88, thud(), 0.75)
for i in range(29):
    put(sfx, 54.56 + 0.045 * (i + 1), tick(), 0.18)
put(sfx, 61.5, riser(2.7), 0.35)
put(sfx, 64.25, hit(), 0.55)
# soft whooshes on the cuts
CUTS = [1.75, 3.25, 5.6, 7.9, 9.95, 11.7, 13.6, 14.85, 17.0, 19.9, 22.85, 23.84, 24.88, 27.36, 29.75, 30.6, 32.3, 33.25, 34.5, 37.0, 38.6, 40.1, 41.55, 43.2, 45.1, 46.4, 48.5, 51.3, 53.6, 56.0, 58.6, 61.5, 64.2]
for c in CUTS:
    put(sfx, c - 0.12, whoosh(0.28), 0.12)

# ---------------------------------------------------------------- music (100 bpm, A minor: Am F C G)
BEAT = 0.6
BAR = BEAT * 4
ROOTS = [110.0, 87.31, 130.81, 98.0]
CHORDS = [[220, 261.6, 329.6], [174.6, 220, 261.6], [261.6, 329.6, 392], [196, 246.9, 293.7]]


def section(t):
    """0..1 intensity per section"""
    if t < 14.8:
        return 0.45
    if t < 34.5:
        return 0.8
    if t < 37.0:
        return 0.15
    if t < 48.5:
        return 1.0
    if t < 53.6:
        return 0.3
    if t < 64.2:
        return 0.55 + 0.45 * (t - 53.6) / 10.6
    return 0.25


kick_s = thud()[: int(0.35 * SR)] * np.linspace(1, 0, int(0.35 * SR))
hat_n = np.diff(rng.normal(0, 1, int(0.05 * SR)), prepend=0).astype(np.float32) * np.exp(-t_(0.05) * 80)
nb = int(TOTAL / BEAT) + 1
for b in range(nb):
    at = b * BEAT
    I = section(at)
    ci = int(at / (BAR * 2)) % 4
    if I > 0.2:
        put(music, at, kick_s, 0.55 * I)
    if I >= 0.8:
        put(music, at + BEAT / 2, hat_n, 0.18)
    # bass: eighth-note pulse
    for h in range(2):
        tt = t_(BEAT / 2)
        f = ROOTS[ci] * (2 if (b % 4 == 3 and h == 1) else 1)
        x = np.sign(np.sin(2 * np.pi * f * tt)) * 0.5 + np.sin(2 * np.pi * f * tt)
        x = lp(x.astype(np.float32), 0.06) * env(BEAT / 2, 0.01, 0.2)
        put(music, at + h * BEAT / 2, x, 0.32 * max(I, 0.35))
    # arp in the energetic parts
    if I >= 0.8:
        for h in range(4):
            f = CHORDS[ci][h % 3] * 2
            tt = t_(BEAT / 4)
            put(music, at + h * BEAT / 4, (np.sin(2 * np.pi * f * tt) * np.exp(-tt * 14)).astype(np.float32), 0.07 * I)
# pad: one chord per two bars, always on, carries the drops
for i in range(int(TOTAL / (BAR * 2)) + 1):
    at = i * BAR * 2
    tt = t_(BAR * 2)
    ch = CHORDS[i % 4]
    if 34.5 <= at + BAR < 37.5 or 48.5 <= at + BAR < 53.6:
        ch = [f * 0.94 for f in ch]  # darker, slightly flat colour in the disappointing moments
    x = sum(np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 1.003 * tt) for f in ch)
    e = np.minimum(1, tt / 0.6) * np.minimum(1, (BAR * 2 - tt) / 0.6)
    put(music, at, (x * e).astype(np.float32), 0.035)

music[: int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))
music[-int(2.5 * SR) :] *= np.linspace(1, 0, int(2.5 * SR))

# duck music under the voice
venv = np.convolve(np.abs(voice), np.ones(2400) / 2400, mode="same")
duck = 1 - 0.45 * np.clip(venv / 0.05, 0, 1)
mix = voice * 1.0 + music * duck * 0.55 + sfx * 0.6
peak = np.max(np.abs(mix))
mix = mix / peak * 0.89
st = np.stack([mix, mix], axis=1)
OUT.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(OUT), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((st * 32767).astype(np.int16).tobytes())
print("ok", OUT, round(TOTAL, 2), "s, peak before norm", round(float(peak), 3))
