"""Пересдача на двоих 1: lines.txt -> voice48.wav + ../src/series/love/peres1_words.json
n = Kup (whisper-aligned n_words.json), v k m p: ElevenLabs word timings (raw_*.txt)"""
import json, subprocess
import numpy as np
from scipy.io import wavfile
SR = 48000
def load(p):
    raw = subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()
L = [l.split('|', 1) for l in open('lines.txt').read().strip().split('\n')]
NW = json.load(open('n_words.json'))
SP = 'vkmp'
RAW = {k: [[w, float(a), float(b)] for w, a, b in (l.split('|') for l in open(f'raw_{k}.txt').read().strip().split('\n'))] for k in SP}
cntw = lambda t: len([w for w in t.split() if any(c.isalnum() for c in w)])
CW = {k: [] for k in SP}; pos_ = {k: 0 for k in SP}
for spk, text in L:
    if spk == 'n': continue
    n = len(text.split()); CW[spk].append(RAW[spk][pos_[spk]:pos_[spk] + n]); pos_[spk] += n
for k in SP: assert pos_[k] == len(RAW[k]), (k, pos_[k], len(RAW[k]))
A = {k: load(f'{k}.mp3') for k in 'n' + SP}
cnt = {k: 0 for k in SP}; ni = 0
rms = lambda x: float(np.sqrt(np.mean(x[np.abs(x) > 0.01] ** 2)) + 1e-9) if np.any(np.abs(x) > 0.01) else 1e-3
ref = rms(A['n'])
out = [np.zeros(int(0.3 * SR), np.float32)]; words = []; lines = []; pos = 0.3; prev = None
# extra pauses after line i (s)
EX = {6: 0.4, 22: 0.3, 1: 0.3, 4: 0.3, 10: 0.5, 11: 0.5, 14: 0.4, 24: 0.4, 30: 0.3, 32: 0.5, 36: 0.4, 42: 0.5, 44: 0.3, 46: 0.4, 48: 0.5, 50: 0.3, 52: 0.3, 53: 0.4, 54: 0.6}
for li, (spk, text) in enumerate(L):
    if spk == 'n':
        n = cntw(text); g = NW[ni:ni + n]; ni += n
    else:
        g = [w for w in CW[spk][cnt[spk]] if any(c.isalnum() for c in w[0])]; cnt[spk] += 1
    gap = (0.25 if prev is None or prev == spk else 0.2) + EX.get(li - 1, 0)
    out.append(np.zeros(int(gap * SR), np.float32)); pos += gap
    a = max(0, g[0][1] - 0.06); b = g[-1][2] + 0.14
    clip = A[spk][int(a * SR):int(b * SR)].copy()
    clip *= min(2.5, ref / rms(clip) * (1.0 if spk == 'n' else 1.05))
    f = int(0.015 * SR); clip[:f] *= np.linspace(0, 1, f); clip[-f:] *= np.linspace(1, 0, f)
    for w in g: words.append([w[0], round(pos + w[1] - a, 3), round(pos + w[2] - a, 3), spk, li])
    lines.append([spk, text, round(pos + g[0][1] - a, 3), round(pos + g[-1][2] - a, 3)])
    out.append(clip); pos += len(clip) / SR; prev = spk
assert ni == len(NW), (ni, len(NW))
v = np.concatenate(out)
wavfile.write('voice48.wav', SR, (np.clip(v, -1, 1) * 32767).astype(np.int16))
json.dump({'total': round(pos + 1.2, 2), 'words': words, 'lines': lines}, open('../src/series/love/peres1_words.json', 'w'), ensure_ascii=False)
print('total', round(pos, 2), 'words', len(words))
for i, l in enumerate(lines): print(i, l[0], l[2], l[3], l[1][:50])
