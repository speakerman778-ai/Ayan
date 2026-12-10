"""Kup narration + Dasha lines (Nataly) -> voice48.wav, words.json (src/series/love/zont_words.json)"""
import json, subprocess, re
import numpy as np
from scipy.io import wavfile
SR = 48000
def load(p):
    raw = subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()
K = load('kup.mp3'); D = load('dasha.mp3')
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
DW = [w for w in json.load(open('dasha_words.json')) if not w[0].startswith('[') and not w[0].endswith(']')]
out = []; words = []; pos = 0.0; kpos = 0.0
def put(x): out.append(x)
for (i0,i1),(da,db) in LINES:
    a = near(W[i0][1]); b = near(W[i1 + 1][1])
    print(i0, i1, round(a,2), round(b,2))
    seg = K[int(kpos*SR):int(a*SR)]
    for w in W:
        if w[1] >= kpos - 0.01 and w[2] <= a + 0.05 and not (W.index(w) >= i0): pass
    for j,w in enumerate(W):
        if kpos - 0.05 <= w[1] < a and not any(p0 <= j <= p1 for (p0,p1),_ in LINES): words.append([w[0], round(pos + w[1]-kpos,3), round(pos + w[2]-kpos,3), 'n'])
    put(seg); pos += len(seg)/SR
    gap = np.zeros(int(0.12*SR), np.float32); put(gap); pos += 0.12
    clip = D[int(da*SR):int(db*SR)] * 1.0
    for w in DW:
        if da <= w[1] < db: words.append([w[0], round(pos + w[1]-da,3), round(pos + w[2]-da,3), 'd'])
    put(clip); pos += len(clip)/SR
    put(gap); pos += 0.12
    kpos = b
seg = K[int(kpos*SR):]
for j,w in enumerate(W):
    if w[1] >= kpos - 0.05: words.append([w[0], round(pos + w[1]-kpos,3), round(pos + w[2]-kpos,3), 'n'])
put(seg); pos += len(seg)/SR
v = np.concatenate(out)
# level match: Dasha clips to the narration RMS
wavfile.write('voice48.wav', SR, (np.clip(v,-1,1)*32767).astype(np.int16))
words.sort(key=lambda w: w[1])
json.dump({'total': round(pos + 0.6, 2), 'words': words}, open('../src/series/love/zont_words.json','w'), ensure_ascii=False)
print('total', pos, 'words', len(words), sum(1 for w in words if w[3]=='d'))
