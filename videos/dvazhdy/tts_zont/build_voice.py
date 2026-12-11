"""Kup narration + Dasha lines (Klara) + Tim lines (Vladik) -> voice48.wav, words.json (src/series/love/zont_words.json)"""
import json, subprocess, re
import numpy as np
from scipy.io import wavfile
SR = 48000
def load(p):
    raw = subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()
K = load('kup.mp3'); D = load('dasha2.mp3'); TM = load('tim.mp3')
W = json.load(open('words_kup.json'))
fix = {256:(112.45,112.94),257:(113.36,113.7),258:(113.7,114.2),259:(114.2,114.4),260:(114.4,114.76),261:(115.19,115.5),262:(115.85,116.0),263:(116.14,116.3),264:(116.3,116.66),265:(116.66,117.09)}
for i,(a,b) in fix.items(): W[i][1], W[i][2] = a, b
sil = []
for line in subprocess.run(['ffmpeg','-v','info','-i','kup.mp3','-af','silencedetect=n=-38dB:d=0.08','-f','null','-'],capture_output=True,text=True).stderr.split('\n'):
    m = re.search(r'silence_start: ([\d.]+)', line)
    if m: sil.append([float(m.group(1)), None])
    m = re.search(r'silence_end: ([\d.]+)', line)
    if m: sil[-1][1] = float(m.group(1))
sil = [s for s in sil if s[1]]
big = [s for s in sil if s[1] - s[0] >= 0.18]
def near(t):
    return min(((s[0] + s[1]) / 2 for s in big), key=lambda m: abs(m - t))
# Kup word ranges spoken by Dasha  ->  Dasha clip (start, end) in dasha.mp3, with her words
LINES = [((9,10),(0.15,1.0)),((57,58),(2.18,3.1)),((60,61),(3.86,4.9)),((97,102),(5.48,7.42)),((108,113),(8.0,9.8)),((120,121),(10.42,11.25)),((135,138),(11.8,13.0)),
 ((164,170),(13.62,16.18)),((180,182),(16.68,18.08)),((196,202),(18.6,21.95)),((232,236),(22.44,24.88)),((253,256),(25.3,27.48)),((266,267),(27.95,28.84)),
 ((283,286),(29.47,32.18)),((295,296),(32.6,33.42)),((301,308),(33.96,37.6)),((324,334),(37.95,42.5))]
DW0 = [w for w in json.load(open('dasha_words.json')) if not w[0].startswith('[') and not w[0].endswith(']')]
DW = json.load(open('dasha2_words.json')); TW = json.load(open('tim_words.json'))
assert len(DW) == len(DW0)
# same lines, new take: word groups by the old clip ranges
SEGS = []; k = 0
for (i0,i1),(da,db) in LINES:
    n = sum(1 for w in DW0 if da <= w[1] < db)
    g = DW[k:k+n]; k += n
    SEGS.append(((i0,i1), D, g, 'd'))
TL = [((84,85),TW[0:2]),((114,116),TW[2:5]),((117,119),TW[5:8])]
for r, g in TL: SEGS.append((r, TM, g, 't'))
SEGS.sort(key=lambda q: q[0][0])
rms = lambda x: float(np.sqrt(np.mean(x**2)) + 1e-9)
kr = rms(K[K != 0][:SR*60])
out = []; words = []; pos = 0.0; kpos = 0.0; last = -1
def put(x): out.append(x)
for (i0,i1), src, g, spk in SEGS:
    a = near(W[i0][1]); b = near(W[i1 + 1][1])
    if spk == 't': b = min((s[0] + s[1]) / 2 for s in big if (s[0] + s[1]) / 2 >= W[i1][2] - 0.1)
    seg = K[int(kpos*SR):int(a*SR)]
    for j in range(last + 1, i0):
        w = W[j]; ws = max(w[1], kpos); we = max(w[2], ws + 0.08)
        words.append([w[0], round(pos + ws-kpos,3), round(pos + we-kpos,3), 'n'])
    last = i1
    put(seg); pos += len(seg)/SR
    gap = np.zeros(int(0.12*SR), np.float32); put(gap); pos += 0.12
    da = max(0, g[0][1] - 0.06); db = g[-1][2] + 0.12
    clip = src[int(da*SR):int(db*SR)].copy()
    clip *= min(2.0, kr / rms(clip[np.abs(clip) > 0.01] if np.any(np.abs(clip) > 0.01) else clip) * 0.95)
    n = len(clip); f = int(0.02*SR); clip[:f] *= np.linspace(0,1,f); clip[-f:] *= np.linspace(1,0,f)
    for w in g: words.append([w[0], round(pos + w[1]-da,3), round(pos + w[2]-da,3), spk])
    put(clip); pos += n/SR
    put(gap); pos += 0.12
    kpos = b
seg = K[int(kpos*SR):]
for j,w in enumerate(W):
    if j > last: words.append([w[0], round(pos + w[1]-kpos,3), round(pos + w[2]-kpos,3), 'n'])
put(seg); pos += len(seg)/SR
v = np.concatenate(out)
# level match: Dasha clips to the narration RMS
wavfile.write('voice48.wav', SR, (np.clip(v,-1,1)*32767).astype(np.int16))
words.sort(key=lambda w: w[1])
json.dump({'total': round(pos + 0.6, 2), 'words': words}, open('../src/series/love/zont_words.json','w'), ensure_ascii=False)
print('total', pos, 'words', len(words), sum(1 for w in words if w[3]=='d'), sum(1 for w in words if w[3]=='t'))
