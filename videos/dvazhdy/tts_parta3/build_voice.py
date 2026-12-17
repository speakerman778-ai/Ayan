"""Сосед по парте 3: lines.txt -> voice48.wav + ../src/series/love/parta3_words.json
n = Kup (scribe-aligned n_words.json), m e k: ElevenLabs word timings (raw_*.txt)"""
import json, subprocess
import numpy as np
from scipy.io import wavfile
SR = 48000
def load(p):
    raw = subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()
L = [l.split('|', 1) for l in open('lines.txt').read().strip().split('\n')]
NW = json.load(open('n_words.json'))
SP = 'mke'
RAW = {k: [[w, float(a), float(b)] for w, a, b in (l.split('|') for l in open(f'raw_{k}.txt').read().strip().split('\n'))] for k in SP}
cntw = lambda t: len([w for w in t.split() if any(c.isalnum() for c in w)])
CW = {k: [] for k in SP}; pos_ = {k: 0 for k in SP}
for spk, text in L:
    if spk == 'n': continue
    n = len(text.split()); CW[spk].append(RAW[spk][pos_[spk]:pos_[spk] + n]); pos_[spk] += n
for k in SP: assert pos_[k] == len(RAW[k]), (k, pos_[k], len(RAW[k]))
A = {k: load(f'{k}.mp3') for k in 'n' + SP}
FLAT = {'n': NW, **{k: [w for w in RAW[k] if any(c.isalnum() for c in w[0])] for k in SP}}
def bounds(spk, g):
    f = FLAT[spk]; i = f.index(g[0]); j = f.index(g[-1])
    a = g[0][1] - 0.12; b = g[-1][2] + 0.14
    if i > 0: a = max(a, f[i - 1][2] + 0.03)
    if j + 1 < len(f): b = min(b, f[j + 1][1] - 0.03)
    return max(0, a), b
cnt = {k: 0 for k in SP}; ni = 0
rms = lambda x: float(np.sqrt(np.mean(x[np.abs(x) > 0.01] ** 2)) + 1e-9) if np.any(np.abs(x) > 0.01) else 1e-3
ref = rms(A['n'])
out = [np.zeros(int(0.3 * SR), np.float32)]; words = []; lines = []; pos = 0.3; prev = None
# extra pauses after line i (s)
EX = {0: 0.6, 4: 0.3, 10: 0.4, 13: 0.2, 16: 0.5, 19: 0.4, 20: 0.5, 21: 0.6, 22: 0.4, 23: 0.3, 24: 0.3, 25: 0.4, 26: 0.3, 28: 0.6, 33: 0.3, 34: 0.5}
for li, (spk, text) in enumerate(L):
    if spk == 'n':
        n = cntw(text); g = NW[ni:ni + n]; ni += n
    else:
        g = [w for w in CW[spk][cnt[spk]] if any(c.isalnum() for c in w[0])]; cnt[spk] += 1
    gap = (0.25 if prev is None or prev == spk else 0.2) + EX.get(li - 1, 0)
    out.append(np.zeros(int(gap * SR), np.float32)); pos += gap
    a, b = bounds(spk, g)
    clip = A[spk][int(a * SR):int(b * SR)].copy()
    clip *= min(2.5, ref / rms(clip) * (1.0 if spk == 'n' else 1.05))
    f = int(0.015 * SR); clip[:f] *= np.linspace(0, 1, f); clip[-f:] *= np.linspace(1, 0, f)
    for w in g: words.append([w[0], round(pos + w[1] - a, 3), round(pos + w[2] - a, 3), spk, li])
    lines.append([spk, text, round(pos + g[0][1] - a, 3), round(pos + g[-1][2] - a, 3)])
    out.append(clip); pos += len(clip) / SR; prev = spk
assert ni == len(NW), (ni, len(NW))
v = np.concatenate(out)
wavfile.write('voice48.wav', SR, (np.clip(v, -1, 1) * 32767).astype(np.int16))
json.dump({'total': round(pos + 1.2, 2), 'words': words, 'lines': lines}, open('../src/series/love/parta3_words.json', 'w'), ensure_ascii=False)
print('total', round(pos, 2), 'words', len(words))
for i, l in enumerate(lines): print(i, l[0], l[2], l[3], l[1][:50])
