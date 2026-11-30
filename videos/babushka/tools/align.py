"""Word timings for voice.mp3 without an ASR model.

The detected silences in the recording are matched to word boundaries in the
known script (dynamic programming: steady speech rate, pauses prefer
punctuation). Inside each speech chunk words are spread by syllable count.
Output: public/words.json  [{w, s, e, br}] (br = sentence/phrase break after word)
"""
import json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO = ROOT / "public" / "voice.mp3"
SCRIPT = (ROOT / "script.txt").read_text(encoding="utf-8")

def silences(noise="-38dB", d="0.2"):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(AUDIO), "-af",
        f"silencedetect=noise={noise}:d={d}", "-f", "null", "-"],
        capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", out)]
    en = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", out)]
    dur = float(re.search(r"Duration: (\d+):(\d+):([0-9.]+)", out).group(3)) + \
        60 * float(re.search(r"Duration: (\d+):(\d+)", out).group(2))
    return list(zip(st, en)), dur

text = re.sub(r"\[[^\]]+\]", " ", SCRIPT)
raw = text.split()
words = []
for t in raw:
    if not re.search(r"[\wА-Яа-яЁё]", t):
        if words: words[-1]["p"] += t
        continue
    words.append({"w": t, "p": ""})
for w in words:
    tail = re.sub(r"^.*?[\wЁё»]*$", "", w["w"])
    full = w["w"] + w["p"]
    if re.search(r"[.?!…]\W*$", full): w["k"] = 0.0
    elif re.search(r"[,:—;]\W*$", full) or w["p"]: w["k"] = 0.25
    else: w["k"] = 1.2
    core = re.sub(r"[^\wЁё-]", "", w["w"])
    syl = len(re.findall(r"[аеёиоуыэюяАЕЁИОУЫЭЮЯ]", core))
    if core.upper() == "VPN": syl = 3
    if core == "Ares": syl = 2
    w["syl"] = max(syl, 1) + 0.6  # per-word overhead
words[-1]["k"] = 0.0

sil, dur = silences()
# speech intervals
iv, t = [], 0.0
for a, b in sil:
    if a - t > 0.05: iv.append((t, a))
    t = b
if dur - t > 0.05: iv.append((t, dur))
speech = sum(b - a for a, b in iv)
rate = speech / sum(w["syl"] for w in words)  # sec per syllable unit

N, K = len(words), len(iv)
INF = float("inf")
cum = [0.0]
for w in words: cum.append(cum[-1] + w["syl"])
dp = [[INF] * (N + 1) for _ in range(K + 1)]
bk = [[None] * (N + 1) for _ in range(K + 1)]
dp[0][0] = 0
for k in range(K):
    for i in range(N):
        if dp[k][i] == INF: continue
        for k2 in range(k + 1, min(K, k + 5) + 1):
            sd = sum(b - a for a, b in iv[k:k2])
            for i2 in range(i + 1, min(N, i + 30) + 1):
                pred = (cum[i2] - cum[i]) * rate
                if pred > sd * 2.5 + 1: break
                c = ((sd - pred) / (pred + 0.4)) ** 2 * 4 + words[i2 - 1]["k"] + 0.45 * (k2 - k - 1)
                v = dp[k][i] + c
                if v < dp[k2][i2]:
                    dp[k2][i2] = v; bk[k2][i2] = (k, i)
assert dp[K][N] < INF, "alignment failed"
chunks, k, i = [], K, N
while k:
    pk, pi = bk[k][i]; chunks.append((pk, k, pi, i)); k, i = pk, pi
chunks.reverse()
out = []
for k0, k1, i0, i1 in chunks:
    segs = iv[k0:k1]
    tot = sum(b - a for a, b in segs)
    unit = tot / (cum[i1] - cum[i0])
    def at(x):  # speech-time offset -> real time
        for a, b in segs:
            if x <= b - a + 1e-9: return a + x
            x -= b - a
        return segs[-1][1]
    for j in range(i0, i1):
        s = at((cum[j] - cum[i0]) * unit); e = at((cum[j + 1] - cum[i0]) * unit)
        w = words[j]
        out.append({"w": re.sub(r"^[«(\"—-]+|[»)\".,!?:;…—-]+$", "", w["w"]) or w["w"],
                    "s": round(s, 3), "e": round(e, 3),
                    "br": 2 if w["k"] == 0 else (1 if w["k"] < 1 else 0)})
    print(f"{segs[0][0]:6.2f}-{segs[-1][1]:6.2f}  " + " ".join(words[j]['w'] for j in range(i0, i1)))
(ROOT / "public" / "words.json").write_text(json.dumps({"duration": dur, "words": out}, ensure_ascii=False, indent=1), encoding="utf-8")
print("words:", len(out), "rate:", round(rate, 3))
