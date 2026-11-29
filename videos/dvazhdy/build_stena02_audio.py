"""«Стена», серия 2: SFX + music + mix → public/shnurok/stena01-mix.wav."""
import json, subprocess, re
from pathlib import Path
import numpy as np
from scipy.io import wavfile
import build_ep01_audio as A
import build_pcclub_audio as P
import build_ovoshch_audio as O

PUB = Path(__file__).parent / "public" / "shnurok"
W = json.load(open(PUB / "stena02-words.json"))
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
    tmp = PUB / "tmpst2.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(PUB / "stena02-voice.mp3"), "-ac", "1", "-ar", str(SR), str(tmp)], check=True)
    _, x = wavfile.read(tmp)
    tmp.unlink()
    v = np.zeros(N, np.float32)
    x = x.astype(np.float32) / 32768
    v[: min(N, len(x))] = x[:N]
    venv = lp(np.abs(v), 4)
    venv /= venv.max() + 1e-9
    duck = lp(1 - 0.85 * np.clip(venv * 8, 0, 1), 3)

    def steps(t0, t1, every, vol=0.5):
        n = int(0.06 * SR)
        k = 0
        while t0 + k * every < t1:
            place(s, lp(noise(n), 900) * np.exp(-np.arange(n) / (SR * 0.02)) * vol, t0 + k * every, 0.7)
            k += 1

    t_kick = at("удар") + 0.15
    t_hit = at("ладонь") + 0.1
    t_saved = at("отбил")
    t_wh = at("свисток")
    t_mom = at("а", after="меня")
    t_morning = at("утром")
    t_cut = at("режет")
    t_vpn = at("включаю")
    t_tap = at("одна")
    t_load = at("и", after="кнопка")
    t_card = at("ares", after="грузится")
    t_300 = at("триста")
    t_c1 = at("это", after="просмотров"); t_c2 = at("красавчик"); t_c3 = at("жирный")
    t_off = at("выключаю") + 0.5
    t_eve = at("а", after="телефон")
    t_ring = at("звонок")
    t_talk = at("видели")
    t_3km = at("три", after="возьмём")
    t_door = at("в", after="один")
    t_knock = at("стучат")
    t_open = at("на", after="стучат")
    t_week = at("неделя")
    t_fall1 = at("падаю", after="первый")
    t_d3 = at("третий")
    t_sat = at("суббота")
    t_go = at("свисток", after="нападающий")
    t_dark = at("темнеет")
    t_fall = at("падаю", after="темнеет")
    t_turn = at("разворачивается")
    t_tome = at("ко")
    t_coach = at("тренер", after="ко")
    t_who = at("кого")

    global s
    s = np.zeros(N, np.float32)
    # 1. penalty
    s += P.crowd(0.6) * span(0, t_wh + 3, 0.4) * duck
    steps(0.1, t_kick - 0.1, 0.28, 0.6)
    place(s, O.kick(), t_kick, 1.0)
    place(s, P.whoosh(1.5) * 0.5, t_kick + 0.2, 0.5)
    place(s, A.thud(), t_hit, 1.0)
    place(s, P.crowd(1)[: int(3 * SR)] * env(int(3 * SR), 0.05, 2.0) * 0.9, t_saved - 0.2, 0.9)
    # 2. whistle + champions
    place(s, O.whistle(1.0), t_wh, 0.8)
    place(s, P.crowd(1)[: int(5 * SR)] * env(int(5 * SR), 0.1, 3.0) * 0.8, t_wh + 0.6, 0.9)
    steps(t_mom, t_mom + 3.2, 0.24, 0.5)
    # 3. classroom murmur, phone
    s += P.crowd(0.12) * span(t_morning, t_vpn, 0.4) * duck
    place(s, A.chime(880) * 0.6, t_cut, 0.5)
    place(s, A.chime(660) * 0.6, t_cut + 0.15, 0.5)
    # 4. ad
    place(s, A.thud() * 0.5, t_tap + 0.25, 0.8)
    place(s, A.chime(1975.5), t_tap + 0.3, 0.6)
    place(s, P.whoosh(0.4), t_load, 0.6)
    place(s, A.chime(1318.5) * 0.6, t_card, 0.6)
    # 5. comments pings, phone off
    for tc in (t_c1, t_c2):
        place(s, A.chime(1567.98) * 0.5, tc, 0.5)
    place(s, A.chime(330) * 0.6, t_c3, 0.6)
    place(s, A.thud() * 0.4, t_off, 0.6)
    # 6. phone ringing
    for k in range(4):
        tr = t_ring + k * 0.55
        if tr > t_talk - 0.3:
            break
        for j in range(6):
            place(s, A.chime(1318.5 if j % 2 else 1046.5) * 0.35, tr + j * 0.05, 0.4)
    # 8. knock knock + door creak
    for k in range(3):
        place(s, A.thud() * 0.8, t_knock + k * 0.22, 0.9)
    n = int(0.9 * SR); q = np.arange(n) / SR
    creak = np.sin(2 * np.pi * (220 + 120 * q + 30 * np.sin(q * 30)) * q) * np.exp(-q * 2) * 0.25
    place(s, creak, t_open - 0.2, 0.6)
    s += lp(noise(N), 600) * 0.03 * span(t_door, t_week, 0.4)  # night wind
    # 9. training: steps, fall
    steps(t_week + 0.3, t_fall1, 0.3, 0.45)
    place(s, A.thud(), t_fall1, 0.9)
    steps(t_d3, t_sat - 0.3, 0.3, 0.45)
    # 10-11. trial
    s += P.crowd(0.35) * span(t_sat, t_who + 1, 0.5) * duck
    place(s, O.whistle(0.8), t_go, 0.9)
    steps(t_go + 0.2, t_fall, 0.2, 0.6)
    place(s, A.thud(), t_fall, 1.0)
    steps(t_turn, t_tome + 0.3, 0.22, 0.5)
    # clock ticks at the coach
    for k in range(int((t_who - t_coach) / 0.5)):
        place(s, lp(noise(int(0.02 * SR)), 5000) * 0.25, t_coach + k * 0.5, 0.5)
    hb = O.heartbeat(t_dark - 0.3, t_turn + 0.5, 95, 150) * 0.9 + O.heartbeat(t_coach, DUR - 0.4, 80, 120) * 0.7

    mus = music([(0.0, t_morning, "tense"), (t_morning, t_300, "warm"), (t_300, t_eve, "sad"), (t_eve, t_door, "tense"), (t_door, t_week, "sad"), (t_week, t_sat, "warm"), (t_sat, t_dark, "tense"), (t_turn, t_coach, "warm"), (t_coach, DUR, "tense")])
    mus *= 1 - 0.45 * np.clip(venv * 6, 0, 1)
    mus *= 1 - span(t_kick, t_hit, 0.2) * 0.7
    mus *= 1 - span(t_dark, t_turn, 0.3) * 0.9

    def nm(a, p):
        m = np.abs(a).max()
        return a / m * p if m > 0 else a

    mix = nm(v, 0.9) + nm(s, 0.3) + nm(mus, 0.14) + nm(hb, 0.28)
    mix *= np.clip((DUR - tt) / 0.6, 0, 1)
    mix = np.tanh(mix * 1.05) / np.tanh(1.05)
    wavfile.write(PUB / "stena02-mix.wav", SR, (np.stack([mix, mix], 1) * 32767).astype(np.int16))
    print("ok", DUR)


if __name__ == "__main__":
    main()
