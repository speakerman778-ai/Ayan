"""365 дней до Реала: склейка голосов в voice48.wav + timeline.json."""
import json, re, subprocess, sys
import numpy as np
sys.path.insert(0, '.')
from lines import LINES, K, M, T, P
SR = 48000
def load(n):
    raw = subprocess.run(['ffmpeg','-v','error','-i',n+'.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(raw, np.float32)
A = {n: load(n) for n in 'KMTP'}
short = json.load(open('words_short.json'))
WS = {'K': json.load(open('K_words.json')), **short}
src = lambda t: [w for w in re.sub(r'\[[^\]]*\]', ' ', t).split() if re.search(r'\w', w)]
CL = {'K': [(0,4.45),(6.5,16.7),(17.3,26.2),(26.7,35.8),(36.3,39.4),(40.3,51.95),(52.3,64.0),(64.6,71.95),(72.5,76.0),(76.3,93.2)],
      'M': [(0,3.5)], 'T': [(0.6,4.7),(6.1,12.0)], 'P': [(0,4.9),(6.0,11.6)]}
WHO = {'K':'narr','M':'mom','T':'timur','P':'palych'}
idx = {n:0 for n in 'KMTP'}; vmap = {K:'K',M:'M',T:'T',P:'P'}
out = np.zeros(int(140*SR), np.float32); t = 0.3; segs = []
for v, text in LINES:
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
    else:  # spread source words over the recognised span by character length
        a0, a1 = ws[0][1], ws[-1][2]
        L = [len(w) + 2 for w in words]; tot = sum(L); acc = 0; times = []
        for l in L:
            times.append((a0 + (a1 - a0) * acc / tot, a0 + (a1 - a0) * (acc + l - 1) / tot)); acc += l
        print('spread', n, len(ws), len(words), text[:40])
    W = [[words[i], round(t + tm(times[i][0]), 3), round(t + tm(times[i][1]), 3)] for i in range(len(words))]
    out[int(t*SR):int(t*SR)+len(clip)] += clip
    segs.append({'who': WHO[n], 'start': round(t,3), 'end': round(t+len(clip)/SR,3), 'words': W})
    t += len(clip)/SR + 0.35 + (1.6 if len(segs) == 9 else 0)
total = t + 4.5
out = out[:int(total*SR)]
from scipy.io import wavfile
wavfile.write('voice48.wav', SR, (np.clip(out,-1,1)*32767).astype(np.int16))
json.dump({'total': round(total,2), 'segs': segs}, open('timeline.json','w'), ensure_ascii=False, indent=1)
for i,s in enumerate(segs): print(i, s['who'], s['start'], s['end'], ' '.join(w[0] for w in s['words'])[:70])
print('total', total)
