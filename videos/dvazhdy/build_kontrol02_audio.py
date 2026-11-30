"""«Теплоконтроль», серия 2: SFX + music + mix → public/shnurok/kontrol02-mix.wav."""
import json, subprocess, re
from pathlib import Path
import numpy as np
from scipy.io import wavfile
import build_ep01_audio as A
import build_pcclub_audio as P
import build_ovoshch_audio as O

PUB = Path(__file__).parent / "public" / "shnurok"
W = json.load(open(PUB / "kontrol02-words.json"))
DUR = float(int(W[-1]["end"] + 3.2) + 1)
for m in (A, P, O):
    m.DUR = DUR
    m.N = int(DUR * A.SR)
N, SR = A.N, A.SR
place, span, noise, lp, hp, bp, env, pluck, pad, hz = A.place, A.span, A.noise, A.lp, A.hp, A.bp, A.env, A.pluck, A.pad, A.hz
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
    tmp = PUB / "tmpk2.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(PUB / "kontrol02-voice.mp3"), "-ac", "1", "-ar", str(SR), str(tmp)], check=True)
    _, x = wavfile.read(tmp)
    tmp.unlink()
    v = np.zeros(N, np.float32)
    x = x.astype(np.float32) / 32768
    v[: min(N, len(x))] = x[:N]
    venv = lp(np.abs(v), 4)
    venv /= venv.max() + 1e-9
    duck = lp(1 - 0.85 * np.clip(venv * 8, 0, 1), 3)

    t_hit0 = at("первым") + 0.1
    t_74 = at("семьдесят")
    t_bridge = at("мост")
    t_punch = at("бью")
    t_fall = at("падает")
    t_boom = at("взрывается")
    t_whistle = at("свисток")
    t_run = at("бегут")
    t_turn = at("оборачиваюсь")
    t_still = at("арман", after="шарф")
    t_gar = at("в", after="встаёт")
    t_pour = at("наливает")
    t_clap = at("старшие")
    t_hands = at("а", after="плечу")
    t_home = at("дома")
    t_plate = at("ставит")
    t_school = at("утром")
    t_silent = at("молчу")
    t_nosdal = at("арман", after="льду")
    t_eve = at("вечером")
    t_bro = at("младшему")
    t_pod = at("серый", after="жить")
    t_hosp = at("больница")
    t_smile = at("улыбается")
    t_choice = at("что", after="саду")
    t_ad = at("а", after="комментариях")
    t_tap = at("включай")
    t_card = at("бот", after="vpn")

    s = np.zeros(N, np.float32)
    wind = lp(noise(N), 500) * (0.6 + 0.4 * np.sin(tt * 0.7))
    s += wind * 0.12 * (span(0, t_gar, 0.5) + 0.6 * span(t_gar, t_home, 0.5) + 0.7 * span(t_school, t_hosp, 0.5))
    # hook punch + bridge punch
    for th, g in ((t_hit0, 0.8), (t_punch, 1.0)):
        place(s, P.whoosh(0.3), th - 0.25, 0.6)
        place(s, A.thud() * g, th, 1.0)
        place(s, lp(noise(int(0.08 * SR)), 2500) * np.exp(-np.arange(int(0.08 * SR)) / (SR * 0.02)) * 0.8 * g, th, 0.9)
    # Arman hits the railing: metal clang
    place(s, O.clang() * 0.7, t_fall + 0.35, 0.8)
    # brawl: crowd roar, scattered thuds, snow crunch
    s += P.crowd(0.5) * span(t_boom, t_run + 1.5, 0.3)
    rng = np.random.default_rng(7)
    for k in range(18):
        place(s, A.thud() * (0.3 + 0.4 * rng.random()), t_boom + 0.3 + rng.random() * (t_whistle - t_boom - 0.3), 0.6)
    # militia whistle trill + UAZ siren wail
    n = int(1.4 * SR); q = np.arange(n) / SR
    trill = np.sin(2 * np.pi * (2900 + 120 * np.sign(np.sin(2 * np.pi * 28 * q))) * q) * env(n, 0.02, 0.2) * 0.5
    place(s, trill, t_whistle, 0.9)
    n = int(3.0 * SR); q = np.arange(n) / SR
    f = 650 + 350 * (0.5 - 0.5 * np.cos(2 * np.pi * q / 1.5))
    siren = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.3, 0.8) * 0.25
    place(s, siren, t_whistle + 0.6, 0.6)
    # running steps on snow
    for k in range(14):
        place(s, lp(noise(int(0.06 * SR)), 900) * np.exp(-np.arange(int(0.06 * SR)) / (SR * 0.02)) * 0.5, t_run + k * 0.17, 0.6)
    # garages: fire crackle + tea pouring + shoulder pats
    for k in range(int((t_home - t_gar) * 9)):
        place(s, hp(noise(int(0.01 * SR)), 1500) * 0.25 * rng.random(), t_gar + rng.random() * (t_home - t_gar), 0.5)
    s += lp(noise(N), 300) * 0.05 * span(t_gar, t_home, 0.4)
    n = int(1.6 * SR)
    place(s, bp(noise(n), 400, 2200) * env(n, 0.1, 0.4) * 0.35, t_pour + 0.6, 0.6)
    for k in range(5):
        place(s, A.thud() * 0.35, t_clap + 0.2 + k * 0.32, 0.6)
    # home: wall clock ticking + plate clink
    for k in range(int((t_school - t_home) / 1.0)):
        place(s, lp(noise(int(0.015 * SR)), 5000) * 0.2, t_home + k * 1.0, 0.5)
    place(s, A.chime(2637) * 0.4, t_plate + 0.8, 0.6)
    # school: idling UAZ engine
    s += (np.sin(2 * np.pi * 38 * tt) * 0.5 + lp(noise(N), 120) * 0.6) * 0.06 * span(t_school, t_nosdal, 0.5)
    # behind the garages: bulb buzz
    s += (np.sin(2 * np.pi * 100 * tt) * 0.03 + np.sin(2 * np.pi * 200 * tt) * 0.015) * span(t_eve, t_pod, 0.3)
    # hospital room tone
    s += lp(noise(N), 200) * 0.03 * span(t_hosp, t_ad, 0.5)
    # ad
    place(s, A.thud() * 0.5, t_tap + 0.25, 0.8)
    place(s, A.chime(1975.5), t_tap + 0.3, 0.6)
    place(s, A.chime(1318.5) * 0.6, t_card, 0.6)
    hb = O.heartbeat(t_bridge + 4, t_punch - 0.1, 80, 130) * 0.9 + O.heartbeat(t_hands, t_home - 0.3, 100, 120) * 0.7 + O.heartbeat(t_bro - 0.5, t_pod, 90, 130) * 0.8 + O.heartbeat(t_choice - 0.5, t_ad, 80, 110) * 0.7

    mus = music([(0.0, t_gar, "tense"), (t_gar, t_school, "sad"), (t_school, t_hosp, "tense"), (t_hosp, t_ad, "sad"), (t_ad, DUR, "warm")])
    mus *= 1 - 0.45 * np.clip(venv * 6, 0, 1)
    mus *= 1 - span(t_still - 0.5, t_still + 2.0, 0.3) * 0.9
    mus *= 1 - span(t_nosdal - 0.2, t_nosdal + 1.6, 0.2) * 0.9

    def nm(a, p):
        m = np.abs(a).max()
        return a / m * p if m > 0 else a

    mix = nm(v, 0.9) + nm(s, 0.3) + nm(mus, 0.13) + nm(hb, 0.3)
    mix *= np.clip((DUR - tt) / 0.6, 0, 1)
    mix = np.tanh(mix * 1.05) / np.tanh(1.05)
    wavfile.write(PUB / "kontrol02-mix.wav", SR, (np.stack([mix, mix], 1) * 32767).astype(np.int16))
    print("ok", DUR)


if __name__ == "__main__":
    main()
