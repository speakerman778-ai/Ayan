"""Сосед сверху 1: lines.txt in order -> voice48.wav + ../src/series/love/sosed1_words.json
n = Kup (whisper-aligned n_words.json), other speakers: ElevenLabs word timings (char_words.json)"""
import json, subprocess
import numpy as np
from scipy.io import wavfile
SR = 48000
def load(p):
    raw = subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()
L = [l.split('|', 1) for l in open('lines.txt').read().strip().split('\n')]
CW = json.load(open('char_words.json')); NW = json.load(open('n_words.json'))
A = {k: load(f'{k}.mp3') for k in 'nvysbzt'}
cnt = {k: 0 for k in CW}; ni = 0
rms = lambda x: float(np.sqrt(np.mean(x[np.abs(x) > 0.01] ** 2)) + 1e-9) if np.any(np.abs(x) > 0.01) else 1e-3
ref = rms(A['n'])
out = []; words = []; lines = []; pos = 0.4; out.append(np.zeros(int(0.4 * SR), np.float32))
prev = None
EX = {3: 0.6, 6: 0.5, 7: 0.7, 8: 0.4, 12: 0.6, 18: 0.3, 19: 0.9, 20: 0.4, 24: 0.4, 28: 0.7, 35: 0.4, 42: 0.8, 44: 0.5, 45: 1.0, 48: 0.6, 49: 0.8, 50: 0.3, 51: 0.5}
for li, (spk, text) in enumerate(L):
    if spk == 'n':
        n = len([w for w in text.split() if any(c.isalnum() for c in w)])
        g = NW[ni:ni + n]; ni += n
    else:
        g = CW[spk][cnt[spk]]; cnt[spk] += 1
    gap = (0.3 if prev is None or prev == spk else 0.22) + EX.get(li - 1, 0)
    out.append(np.zeros(int(gap * SR), np.float32)); pos += gap
    a = max(0, g[0][1] - 0.06); b = g[-1][2] + 0.14
    clip = A[spk][int(a * SR):int(b * SR)].copy()
    clip *= min(2.5, ref / rms(clip) * (1.0 if spk == 'n' else 1.05))
    f = int(0.015 * SR); clip[:f] *= np.linspace(0, 1, f); clip[-f:] *= np.linspace(1, 0, f)
    for w in g: words.append([w[0], round(pos + w[1] - a, 3), round(pos + w[2] - a, 3), spk, li])
    lines.append([spk, text, round(pos + g[0][1] - a, 3), round(pos + g[-1][2] - a, 3)])
    out.append(clip); pos += len(clip) / SR
    prev = spk
assert ni == len(NW), (ni, len(NW))
v = np.concatenate(out)
wavfile.write('voice48.wav', SR, (np.clip(v, -1, 1) * 32767).astype(np.int16))
json.dump({'total': round(pos + 1.2, 2), 'words': words, 'lines': lines}, open('../src/series/love/sosed1_words.json', 'w'), ensure_ascii=False)
print('total', round(pos, 2), 'words', len(words))
for i, l in enumerate(lines): print(i, l[0], l[2], l[3], l[1][:40])
