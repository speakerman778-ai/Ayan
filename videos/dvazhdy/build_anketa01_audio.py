"""«Анкета», серия 1: своя грозная мотивирующая музыка (фонк-бит) + сведение с голосом → public/shnurok/anketa01-mix.wav."""
import json, re, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, sosfiltfilt

SR = 44100
PUB = Path(__file__).parent / "public" / "shnurok"
W = json.load(open(PUB / "anketa01-words.json"))
rng = np.random.default_rng(3)


def norm(s):
    return re.sub(r"[^\w-]", "", s).lower()


def at(word, after=None):
    start = 0
    if after:
        start = next(i for i, w in enumerate(W) if norm(w["text"]) == after)
    return next(w["start"] for w in W[start:] if norm(w["text"]) == word)


def load(p):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(p), "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def filt(x, kind, f, o=2):
    return sosfilt(butter(o, np.asarray(f, float) / (SR / 2), btype=kind, output="sos"), x)


def place(buf, sig, t, g=1.0):
    i = int(t * SR)
    if i >= len(buf) or i + len(sig) <= 0:
        return
    s = sig[max(0, -i): len(buf) - i] if i >= 0 else sig[-i:]
    i = max(i, 0)
    buf[i: i + len(s)] += s * g


def hz(n):  # midi -> hz
    return 440 * 2 ** ((n - 69) / 12)


# ---------------------------------------------------------------- instruments
def kick808(f0=52, dur=0.9):
    n = int(dur * SR); t = np.arange(n) / SR
    f = f0 + 140 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * 3.2)
    x[: int(0.004 * SR)] += rng.normal(0, 0.6, int(0.004 * SR))
    return np.tanh(x * 2.2) * 0.9


def clap():
    n = int(0.28 * SR); t = np.arange(n) / SR
    e = np.exp(-t * 18)
    for d in (0.0, 0.012, 0.024):
        e += np.where(t > d, np.exp(-(t - d) * 120), 0) * 0.6
    return filt(rng.normal(0, 1, n), "bandpass", [900, 3500]) * e * 0.5 if False else filt(filt(rng.normal(0, 1, n), "high", 900), "low", 4000) * e * 0.45


def hat(open_=False):
    n = int((0.18 if open_ else 0.04) * SR); t = np.arange(n) / SR
    return filt(rng.normal(0, 1, n), "high", 7000) * np.exp(-t * (14 if open_ else 90)) * 0.25


def cowbell(note, dur=0.32):
    n = int(dur * SR); t = np.arange(n) / SR
    f = hz(note)
    x = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sign(np.sin(2 * np.pi * f * 1.48 * t)) * 0.5
    x = filt(x, "bandpass", [600, 3200])
    return x * np.exp(-t * 9) * 0.32


def pad(notes, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.zeros(n)
    for k, nt in enumerate(notes):
        for det in (-0.12, 0.0, 0.12):
            f = hz(nt) * 2 ** (det / 12)
            x += ((t * f + k * 0.3) % 1 * 2 - 1)
    x = filt(x, "low", 900, 4) / (len(notes) * 3)
    a = np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.6)
    return x * a * 0.5


def sub(note, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    return np.tanh(np.sin(2 * np.pi * hz(note) * t) * 1.6) * np.minimum(1, t / 0.02) * np.exp(-t * 0.8) * 0.5


def riser(dur):
    n = int(dur * SR); t = np.arange(n) / SR
    k = t / dur
    x = rng.normal(0, 1, n)
    out = np.zeros(n)
    seg = int(0.05 * SR)
    for i in range(0, n, seg):
        f = 400 + 7000 * k[i] ** 2
        out[i:i + seg] = filt(x[i:i + seg], "bandpass", [f * 0.7, min(f * 1.3, SR / 2 - 100)])
    return out * k ** 2 * 0.35


def boom(dur=2.5):
    n = int(dur * SR); t = np.arange(n) / SR
    return np.tanh(np.sin(2 * np.pi * (38 + 60 * np.exp(-t * 6)) * t) * 2) * np.exp(-t * 1.4) * 0.8 + filt(rng.normal(0, 1, n), "low", 300) * np.exp(-t * 3) * 0.3


# ---------------------------------------------------------------- arrangement
def main():
    v = load(PUB / "anketa01-voice-fast.mp3")
    DUR = len(v) / SR + 3.0
    N = int(DUR * SR)
    t_school = at("пятый")
    t_home = at("я", after="зрителями")
    t_pc = at("через", after="стример")
    t_today = at("сегодня")
    t_chat = at("чат")
    t_small = at("а", after="подхватывает")
    t_choice = at("пятьдесят", after="певицей")
    t_q = at("что", after="певицей")

    BPM = 140
    beat = 60 / BPM
    bar = beat * 4
    # D minor: Dm  Bb  Gm  A
    prog = [([50, 53, 57], 38), ([46, 50, 53], 34), ([43, 46, 50], 31), ([45, 49, 52], 33)]
    bell = [74, 72, 69, 72, 74, 77, 76, 72, 69, 67, 69, 72, 74, 72, 69, 65]

    mus = np.zeros(N, np.float32)
    drums = np.zeros(N, np.float32)

    def section(t0, t1, level):
        """level 0 pad only, 1 + hats/bell, 2 + kick (half), 3 full drop, 4 max."""
        t = t0
        i = 0
        while t < t1 - 0.05:
            chord, root = prog[i % 4]
            place(mus, pad(chord, bar + 0.3), t, 1.4 if level < 3 else 0.8)
            if level >= 2:
                place(mus, sub(root, bar * 0.9), t, 0.9)
            for s in range(16):
                ts = t + s * beat / 4
                if ts >= t1:
                    break
                if level >= 1 and s % 2 == 0:
                    place(drums, hat(), ts, 0.6 if level >= 3 else 0.5)
                if level >= 4 and s % 2 == 1:
                    place(drums, hat(), ts, 0.4)
                if level >= 3 and s in (6, 14) and (i % 2 == 1):
                    place(drums, hat(True), ts, 0.5)
                if level >= 1 and s % 2 == 0:
                    place(mus, cowbell(bell[(s // 2 + i * 8) % 16]), ts, 0.45 if level == 1 else 0.5)
                if level >= 2 and s in ((0, 10) if level >= 3 else (0,)):
                    place(drums, kick808(hz(root - 12) if False else 50), ts, 0.9)
                if level >= 3 and s in (8,):
                    place(drums, clap(), ts, 1.0)
            # hat roll at the end of every 4th bar
            if level >= 3 and i % 4 == 3:
                for k in range(8):
                    place(drums, hat(), t + bar - beat + k * beat / 8, 0.45)
            t += bar
            i += 1

    first = 4.0
    section(first, t_home, 1)
    section(t_home, t_pc, 2)
    section(t_pc, t_today, 3)
    section(t_today, t_chat, 1)
    section(t_chat, t_small, 4)
    section(t_small, t_choice, 0)
    section(t_choice, DUR - 1.0, 0)
    # heartbeat kicks under the small-print reveal
    tt_ = t_small
    while tt_ < t_choice:
        place(drums, kick808(48, 0.5), tt_, 0.45)
        place(drums, kick808(48, 0.5), tt_ + 0.28, 0.3)
        tt_ += 1.0
    # transitions
    for tr in (t_pc, t_chat):
        place(mus, riser(3.0), tr - 3.0, 1.0)
        place(drums, boom(), tr, 0.9)
    place(drums, boom(), 0.05, 0.6)
    place(drums, boom(3.5), t_q, 0.8)

    # ---------------------------------------------------------------- sound effects
    sfx = np.zeros(N, np.float32)
    tt0 = np.arange(N) / SR

    def chime(f, dur=0.6):
        n = int(dur * SR); t = np.arange(n) / SR
        return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t * 6) * 0.5

    def ping():
        return chime(1760, 0.18) * 0.6

    def laugh(dur=2.2):
        n = int(dur * SR); t = np.arange(n) / SR
        out = np.zeros(n)
        for v in range(7):
            f0 = 220 + v * 45
            am = (np.sin(2 * np.pi * (5 + v * 0.7) * t + v) > 0.2).astype(float)
            out += filt(rng.normal(0, 1, n), "bandpass", [f0, f0 * 4]) * am * (0.6 + 0.4 * np.sin(t * 2 + v))
        return out / 7 * np.minimum(1, t / 0.15) * np.minimum(1, (dur - t) / 0.5)

    def thud():
        n = int(0.25 * SR); t = np.arange(n) / SR
        return np.sin(2 * np.pi * (80 + 60 * np.exp(-t * 30)) * t) * np.exp(-t * 18) * 0.8 + filt(rng.normal(0, 1, n), "low", 600) * np.exp(-t * 25) * 0.3

    def coin():
        return chime(2400, 0.25) + chime(3100, 0.25) * 0.6

    def ti(i):
        return W[i]["start"]

    place(sfx, chime(1318) + chime(1975) * 0.7, ti(9), 0.9)          # hook donation
    place(sfx, laugh(2.6), ti(50) - 0.1, 0.8)                         # the class laughs
    place(sfx, laugh(1.4), ti(46), 0.35)                              # teacher laughs
    n = int((ti(141) - ti(137)) * SR)
    place(sfx, filt(rng.normal(0, 1, n), "bandpass", [300, 1800]) * np.minimum(1, np.arange(n) / SR / 0.5) * 0.35, ti(137), 1.0)  # fan whine
    n = int(2.0 * SR)
    place(sfx, filt(rng.normal(0, 1, n), "high", 2000) * np.exp(-np.arange(n) / SR * 1.5) * 0.4, ti(146), 1.0)  # smoke hiss
    for k in range(5):
        place(sfx, coin(), ti(168) + 0.3 + k * 0.22, 0.6)               # piggy bank
    for k in range(3):
        place(sfx, thud(), ti(180) + k * 0.8, 0.7)                     # upgrade boxes
    for k in range(4):
        place(sfx, thud(), ti(208) + k * 0.35, 0.8)                    # moving boxes
    place(sfx, chime(1318) + chime(1975) * 0.7, ti(267), 1.0)         # the donation
    for k in range(10):
        place(sfx, ping(), ti(278) + 0.2 + k * 0.32, 0.5)               # chat
    for k in range(16):
        place(sfx, ping(), ti(297) + k * 0.18, 0.4)                     # «ВСЛУХ!» flood
    place(sfx, chime(880, 1.2) * 0.8, ti(308), 0.6)                    # small print
    music = mus + drums + sfx * 1.6
    music /= np.abs(music).max() + 1e-9
    # duck under the voice
    vv = np.zeros(N, np.float32); vv[: len(v)] = v
    env = sosfiltfilt(butter(2, 3 / (SR / 2), output="sos"), np.abs(vv))
    env /= env.max() + 1e-9
    duck = 1 - 0.55 * np.clip(env * 10, 0, 1)
    tt = np.arange(N) / SR
    music *= duck * 0.3
    music *= np.clip((DUR - tt) / 1.5, 0, 1)
    mix = vv / (np.abs(vv).max() + 1e-9) * 0.92 + music
    mix = np.tanh(mix * 1.05) / np.tanh(1.05)
    wavfile.write(PUB / "anketa01-mix.wav", SR, (np.stack([mix, mix], 1) * 32767).astype(np.int16))
    wavfile.write(PUB / "anketa01-music-own.wav", SR, (music / (np.abs(music).max() + 1e-9) * 0.9 * 32767).astype(np.int16))
    print("ok", round(DUR, 2), "sections", [round(x, 1) for x in (t_home, t_pc, t_today, t_chat, t_small, t_choice)])


if __name__ == "__main__":
    main()
