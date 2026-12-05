"""Окно напротив: склейка голосов в voice48.wav + timeline.json (реплики, слова, сцены)."""
import json, re, subprocess, sys
import numpy as np
sys.path.insert(0, '.')
from lines import LINES, K, S, P
SR = 48000
def load(n):
    raw = subprocess.run(['ffmpeg','-v','error','-i',n+'.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(raw, np.float32)
A = {'K': load('K'), 'S': load('S'), 'P': load('P')}
wh = json.load(open('whisper.json'))
WS = {'K': wh['K'], 'S': json.load(open('S_words.json')), 'P': json.load(open('P_words.json'))}
src = lambda t: [w for w in re.sub(r'\[[^\]]*\]', ' ', t).split() if re.search(r'\w', w)]
# clips per line: (voice, t0, t1) in source file
CL = {'S': [(0,6.6),(8.0,12.2),(12.8,15.9),(16.2,19.1),(19.8,21.6)], 'P': [(0,5.4)],
      'K': [(0,10.9),(12.5,21.8),(23.1,35.5),(36.6,45.2),(46.4,61.0),(62.1,66.5),(67.2,76.0),(76.8,82.0),(83.1,98.0),(98.7,105.0),(105.9,114.4)]}
GAP = {'K':0.35,'S':0.35,'P':0.35}
idx = {'K':0,'S':0,'P':0}; vmap={K:'K',S:'S',P:'P'}
out = np.zeros(int(170*SR), np.float32); t = 0.4; segs=[]; kw=0
for v, text in LINES:
    n = vmap[v]; c0, c1 = CL[n][idx[n]]; idx[n]+=1
    clip = A[n][int(c0*SR):int(c1*SR)]
    # compress silences longer than MAXSIL down to MAXSIL; build time map
    fr = int(0.01*SR); e = np.sqrt(np.convolve(clip**2, np.ones(fr)/fr, 'same'))
    quiet = e < 0.01; keep = np.ones(len(clip), bool); i = 0; MAXSIL = int(0.55*SR)
    while i < len(clip):
        if quiet[i]:
            j = i
            while j < len(clip) and quiet[j]: j += 1
            if j - i > MAXSIL and i > 0 and j < len(clip): keep[i+MAXSIL//2:j-MAXSIL//2] = False
            i = j
        else: i += 1
    cum = np.cumsum(keep); clip = clip[keep]
    tm = lambda x: cum[min(len(cum)-1, max(0, int((x-c0)*SR)))]/SR + c0
    words = src(text)
    if n=='K':
        ws = WS['K'][kw:kw+len(words)]; kw += len(words)
    else:
        ws = [w for w in WS[n] if c0 <= w[1] < c1]
    assert len(ws)==len(words), (n, text, len(ws), len(words))
    W = [[words[i], round(t+tm(ws[i][1])-c0,3), round(t+tm(ws[i][2])-c0,3)] for i in range(len(words))]
    out[int(t*SR):int(t*SR)+len(clip)] += clip
    segs.append({'who': {'K':'narr','S':'sonya','P':'papa'}[n], 'start': round(t,3), 'end': round(t+len(clip)/SR,3), 'words': W})
    t += len(clip)/SR + GAP[n] + (2.6 if len(segs)==10 else 0)
total = t + 4.5
out = out[:int(total*SR)]
from scipy.io import wavfile
wavfile.write('voice48.wav', SR, (np.clip(out,-1,1)*32767).astype(np.int16))
json.dump({'total': round(total,2), 'segs': segs}, open('timeline.json','w'), ensure_ascii=False, indent=1)
for i,s in enumerate(segs): print(i, s['who'], s['start'], s['end'], ' '.join(w[0] for w in s['words'])[:60])
print('total', total)
