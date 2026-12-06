"""«Фальшивый парень» ч.1: склейка голосов в voice48.wav + timeline.json по словам ElevenLabs."""
import json, re, subprocess, sys
import numpy as np
sys.path.insert(0, '.')
from lines import LINES
SR = 48000
def load(n):
    raw = subprocess.run(['ffmpeg','-v','error','-i',n+'.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(raw, np.float32)
src = lambda t: [w for w in re.sub(r'\[[^\]]*\]', ' ', t).split() if re.search(r'\w', w)]
WHO = {'K':'narr','V':'vlad','A':'anya','Z':'zina'}
A = {n: load(n) for n in 'KVAZ'}
WS = {n: json.load(open(f'words_{n}.json'))[n] for n in 'KVAZ'}
pos = {n: 0 for n in 'KVAZ'}
EXTRA = json.load(open('extra.json')) if __import__('os').path.exists('extra.json') else {}
out = np.zeros(int(240*SR), np.float32); t = 0.4; segs = []
for li, (n, text) in enumerate(LINES):
    t += EXTRA.get(str(li), 0)
    words = src(text); k = len(words); ws = WS[n][pos[n]:pos[n]+k]; pos[n] += k
    assert len(ws) == k, (li, n)
    c0 = max(0, ws[0][1] - 0.08); c1 = min(len(A[n])/SR, ws[-1][2] + 0.22)
    clip = A[n][int(c0*SR):int(c1*SR)].copy()
    # squeeze long inner silences to 0.45 s
    fr = int(0.01*SR); e = np.sqrt(np.convolve(clip**2, np.ones(fr)/fr, 'same'))
    quiet = e < 0.008; keep = np.ones(len(clip), bool); i = 0; MAXS = int(0.45*SR)
    while i < len(clip):
        if quiet[i]:
            j = i
            while j < len(clip) and quiet[j]: j += 1
            if j - i > MAXS and i > 0 and j < len(clip): keep[i+MAXS//2:j-MAXS//2] = False
            i = j
        else: i += 1
    cum = np.cumsum(keep); clip = clip[keep]
    tm = lambda x: cum[min(len(cum)-1, max(0, int((x-c0)*SR)))]/SR
    fade = int(0.01*SR); clip[:fade] *= np.linspace(0,1,fade); clip[-fade:] *= np.linspace(1,0,fade)
    W = [[words[i], round(t + tm(ws[i][1]), 3), round(t + tm(ws[i][2]), 3)] for i in range(k)]
    out[int(t*SR):int(t*SR)+len(clip)] += clip
    segs.append({'who': WHO[n], 'start': round(t,3), 'end': round(t+len(clip)/SR,3), 'words': W})
    t += len(clip)/SR + 0.35
total = t + 3.0
out = out[:int(total*SR)]
from scipy.io import wavfile
wavfile.write('voice48.wav', SR, (np.clip(out,-1,1)*32767).astype(np.int16))
json.dump({'total': round(total,2), 'segs': segs}, open('timeline.json','w'), ensure_ascii=False, indent=1)
for i,s in enumerate(segs): print(i, s['who'], s['start'], s['end'], ' '.join(w[0] for w in s['words'])[:50])
print('total', total)
