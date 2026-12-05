"""365 дней до Реала, серия 2: склейка голосов в voice48.wav + timeline.json."""
import json, re, subprocess, sys
import numpy as np
sys.path.insert(0, '.')
from lines import LINES, K, P, M, T, L
SR = 48000
def load(n):
    raw = subprocess.run(['ffmpeg','-v','error','-i',n+'.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(raw, np.float32)
A = {n: load(n) for n in 'KPMTL'}
WS = {'K': json.load(open('K_words.json')), **json.load(open('words_short.json'))}
src = lambda t: [w for w in re.sub(r'\[[^\]]*\]', ' ', t).split() if re.search(r'\w', w)]
KS = [0.0, 5.42, 9.2, 19.94, 25.94, 39.66, 48.26, 55.48, 59.46, 62.88, 72.59]
CL = {'K': [(max(0, KS[i]-0.12), KS[i+1]-0.3 if i < 9 else KS[i+1]) for i in range(10)],
      'P': [(0.2, 3.0), (4.1, 7.4), (7.9, 15.04)], 'M': [(0.1, 2.35)], 'T': [(0.1, 3.47)], 'L': [(0.4, 4.2)]}
WHO = {'K':'narr','P':'palych','M':'mom','T':'timur','L':'liza'}
EXTRA = {3: 3.0, 5: 1.0, 7: 2.0, 9: 1.5, 15: 1.0}  # extra gap before line i (action time)
idx = {n:0 for n in 'KPMTL'}; vmap = {K:'K',P:'P',M:'M',T:'T',L:'L'}
out = np.zeros(int(160*SR), np.float32); t = 0.3; segs = []
for li, (v, text) in enumerate(LINES):
    t += EXTRA.get(li, 0)
    n = vmap[v]; c0, c1 = CL[n][idx[n]]; idx[n] += 1
    clip = A[n][int(c0*SR):int(c1*SR)]
    fr = int(0.01*SR); e = np.sqrt(np.convolve(clip**2, np.ones(fr)/fr, 'same'))
    quiet = e < 0.01; keep = np.ones(len(clip), bool); i = 0; MAXSIL = int(0.5*SR)
    while i < len(clip):
        if quiet[i]:
            j = i
            while j < len(clip) and quiet[j]: j += 1
            if j - i > MAXSIL and i > 0 and j < len(clip): keep[i+MAXSIL//2:j-MAXSIL//2] = False
            i = j
        else: i += 1
    cum = np.cumsum(keep); clip = clip[keep]
    tm = lambda x: cum[min(len(cum)-1, max(0, int((x-c0)*SR)))]/SR
    words = src(text)
    ws = [w for w in WS[n] if c0 - 0.05 <= w[1] < c1]
    if len(ws) == len(words):
        times = [(w[1], w[2]) for w in ws]
    else:
        a0, a1 = ws[0][1], ws[-1][2]
        Lc = [len(w) + 2 for w in words]; tot = sum(Lc); acc = 0; times = []
        for l in Lc:
            times.append((a0 + (a1 - a0) * acc / tot, a0 + (a1 - a0) * (acc + l - 1) / tot)); acc += l
        print('spread', n, len(ws), len(words), text[:40])
    W = [[words[i], round(t + tm(times[i][0]), 3), round(t + tm(times[i][1]), 3)] for i in range(len(words))]
    out[int(t*SR):int(t*SR)+len(clip)] += clip
    segs.append({'who': WHO[n], 'start': round(t,3), 'end': round(t+len(clip)/SR,3), 'words': W})
    t += len(clip)/SR + 0.35
total = t + 4.5
out = out[:int(total*SR)]
from scipy.io import wavfile
wavfile.write('voice48.wav', SR, (np.clip(out,-1,1)*32767).astype(np.int16))
json.dump({'total': round(total,2), 'segs': segs}, open('timeline.json','w'), ensure_ascii=False, indent=1)
for i,s in enumerate(segs): print(i, s['who'], s['start'], s['end'], ' '.join(w[0] for w in s['words'])[:60])
print('total', total)
