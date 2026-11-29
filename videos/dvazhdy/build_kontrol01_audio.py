"""«Теплоконтроль», серия 1: SFX + music + mix → public/shnurok/stena01-mix.wav."""
import json, subprocess, re
from pathlib import Path
import numpy as np
from scipy.io import wavfile
import build_ep01_audio as A
import build_pcclub_audio as P
import build_ovoshch_audio as O

PUB = Path(__file__).parent / "public" / "shnurok"
W = json.load(open(PUB / "kontrol01-words.json"))
DUR = float(int(W[-1]["end"] + 3.2) + 1)
for m in (A, P, O):
    m.DUR = DUR
    m.N = int(DUR * A.SR)
N, SR = A.N, A.SR
place, span, noise, lp, bp, env, pluck, pad, hz = A.place, A.span, A.noise, A.lp, A.bp, A.env, A.pluck, A.pad, A.hz
tt = np.arange(N) / SR


def norm(s):
    return re.sub(r"[^\w-]", "", s).lower()


def at(word, after=None):
    start = 0
    if after:
        start = next(i for i, w in enumerate(W) if norm(w["text"]) == after)
    return next(w["start"] for w in W[start:] if norm(w["text"]) == word)


def music(sections):
    """sections: list of (t0, t1, mood) with mood in tense/warm/sad."""
    out = np.zeros(N, np.float32)
    beat = 60 / 92
    bar = beat * 4
    moods = {
        "tense": [("A", ["A", "C", "E"]), ("F", ["F", "A", "C"]), ("D", ["D", "F", "A"]), ("E", ["E", "G", "B"])],
        "warm": [("C", ["C", "E", "G"]), ("G", ["G", "B", "D"]), ("A", ["A", "C", "E"]), ("F", ["F", "A", "C"])],
        "sad": [("A", ["A", "C", "E"]), ("F", ["F", "A", "C"]), ("C", ["C", "E", "G"]), ("G", ["G", "B", "D"])],
    }
    for t0, t1, mood in sections:
        t, i = t0, 0
        while t < t1 - 0.3:
            root, ch = moods[mood][i % 4]
            place(out, pad(hz(root, 2), bar + 0.8) * (0.45 if mood != "warm" else 0.3), t)
            pat = [0, 1, 2, 1, 0, 2, 1, 2] if mood == "warm" else [0, None, 2, None, 1, None, None, None]
            for k, ix in enumerate(pat):
                if ix is None or t + k * beat / 2 > t1:
                    continue
                place(out, pluck(hz(ch[ix], 4 if k % 4 else 3)) * (0.45 if k % 2 else 0.65), t + k * beat / 2)
            t += bar
            i += 1
    return lp(out, 4500)


def main():
    tmp = PUB / "tmpk1.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(PUB / "kontrol01-voice.mp3"), "-ac", "1", "-ar", str(SR), str(tmp)], check=True)
    _, x = wavfile.read(tmp)
    tmp.unlink()
    v = np.zeros(N, np.float32)
    x = x.astype(np.float32) / 32768
    v[: min(N, len(x))] = x[:N]
    venv = lp(np.abs(v), 4)
    venv /= venv.max() + 1e-9
    duck = lp(1 - 0.85 * np.clip(venv * 8, 0, 1), 3)

    t_hit0 = at("удар") + 0.2
    t_74 = at("семьдесят")
    t_eld = at("старшие")
    t_greet = at("здоровались")
    t_eve = at("вечером")
    t_flk = at("фонарь")
    t_hit = at("удар", after="мигал")
    t_knee = at("я", after="мигал") + 1.6
    t_up = at("но", after="звенело")
    t_home = at("дома")
    t_night = at("ночью")
    t_knock = at("постучали")
    t_note = at("кинул")
    t_bridge = at("мы", after="заречье")
    t_arman = at("и", after="нас")
    t_bek = at("бек", after="сада")
    t_choice = at("что", after="начинай")
    t_ad = at("а", after="комментариях")
    t_tap = at("включай")
    t_card = at("бот", after="vpn")

    s = np.zeros(N, np.float32)
    # winter wind outdoors
    wind = lp(noise(N), 500) * (0.6 + 0.4 * np.sin(tt * 0.7))
    s += wind * 0.12 * (span(0, t_home, 0.5) + span(t_bridge, t_ad, 0.5))
    # lamp buzz + flicker clicks
    buzz = np.sin(2 * np.pi * 100 * tt) * 0.03 + np.sin(2 * np.pi * 200 * tt) * 0.015
    s += buzz * (span(0, t_74, 0.3) + span(t_eve, t_home, 0.3))
    for k in range(10):
        place(s, lp(noise(int(0.02 * SR)), 3000) * 0.4, t_flk + k * 0.19, 0.5)
    # punches
    for th, g in ((t_hit0, 0.8), (t_hit, 1.0)):
        place(s, P.whoosh(0.3), th - 0.25, 0.6)
        place(s, A.thud() * g, th, 1.0)
        place(s, lp(noise(int(0.08 * SR)), 2500) * np.exp(-np.arange(int(0.08 * SR)) / (SR * 0.02)) * 0.8 * g, th, 0.9)
    # ear ringing
    n = int((t_up - t_hit + 0.8) * SR); q = np.arange(n) / SR
    ring = np.sin(2 * np.pi * 3600 * q) * np.exp(-q * 0.6) * 0.18
    place(s, ring, t_hit + 0.15, 0.5)
    # knee on snow
    place(s, lp(noise(int(0.2 * SR)), 800) * 0.5, at("упал") + 0.2, 0.7)
    # adult greeting steps
    for k in range(6):
        place(s, lp(noise(int(0.05 * SR)), 900) * np.exp(-np.arange(int(0.05 * SR)) / (SR * 0.015)) * 0.4, t_greet - 1.4 + k * 0.35, 0.5)
    # home: clock ticking
    for k in range(int((t_night - t_home) / 1.0)):
        place(s, lp(noise(int(0.015 * SR)), 5000) * 0.2, t_home + k * 1.0, 0.5)
    # knock on the window + paper
    for k in range(3):
        place(s, A.thud() * 0.6, t_knock + k * 0.2, 0.8)
    place(s, lp(noise(int(0.4 * SR)), 4000) * env(int(0.4 * SR), 0.02, 0.3) * 0.3, t_note + 0.3, 0.5)
    # bridge crowd murmur
    s += P.crowd(0.2) * span(t_bridge, t_choice, 0.6) * duck
    # ad
    place(s, A.thud() * 0.5, t_tap + 0.25, 0.8)
    place(s, A.chime(1975.5), t_tap + 0.3, 0.6)
    place(s, A.chime(1318.5) * 0.6, t_card, 0.6)
    hb = O.heartbeat(t_eve, t_hit - 0.1, 80, 130) * 0.9 + O.heartbeat(t_bek - 1.5, t_choice + 3, 90, 140) * 0.8

    mus = music([(0.0, t_home, "tense"), (t_home, t_night, "sad"), (t_night, t_ad, "tense"), (t_ad, DUR, "warm")])
    mus *= 1 - 0.45 * np.clip(venv * 6, 0, 1)
    mus *= 1 - span(t_flk, t_up, 0.3) * 0.95

    def nm(a, p):
        m = np.abs(a).max()
        return a / m * p if m > 0 else a

    mix = nm(v, 0.9) + nm(s, 0.3) + nm(mus, 0.13) + nm(hb, 0.3)
    mix *= np.clip((DUR - tt) / 0.6, 0, 1)
    mix = np.tanh(mix * 1.05) / np.tanh(1.05)
    wavfile.write(PUB / "kontrol01-mix.wav", SR, (np.stack([mix, mix], 1) * 32767).astype(np.int16))
    print("ok", DUR)


if __name__ == "__main__":
    main()
