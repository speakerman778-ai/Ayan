"""365 дней до Реала, серия 3: склейка голосов в voice48.wav + timeline.json. Лиза (L) — пока без голоса: тишина + слова по оценке."""
import json, re, subprocess, sys, os
import numpy as np
sys.path.insert(0, '.')
from lines import LINES, K, P, T, L
SR = 48000
def load(n):
    raw = subprocess.run(['ffmpeg','-v','error','-i',n+'.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(raw, np.float32)
HAS_L = os.path.exists('L.mp3')
A = {n: load(n) for n in ('KPTL' if HAS_L else 'KPT')}
KW = [w for w in json.load(open('K_words.json')) if re.search(r'\w', w[0])]
WS = {'K': KW, **json.load(open('words_P.json')), **json.load(open('words_T.json'))}
if HAS_L: WS.update(json.load(open('words_L.json')))
src = lambda t: [w for w in re.sub(r'\[[^\]]*\]', ' ', t).split() if re.search(r'\w', w)]
norm = lambda w: re.sub(r'[^\w]', '', w.lower()).replace('ё', 'е')
# K line boundaries: find each line's first two words in the whisper stream
klines = [t for v, t in LINES if v == K]
starts = []; j = 0
for t in klines:
    a, b = [norm(x) for x in src(t)[:2]]
    while not (norm(KW[j][0]) == a and norm(KW[j+1][0]) == b): j += 1
    starts.append(j); j += 1
ends = [s - 1 for s in starts[1:]] + [len(KW) - 1]
CL = {'K': [(max(0, KW[s][1] - 0.12), KW[e][2] + 0.25, s, e) for s, e in zip(starts, ends)],
      'P': [(0.1, 4.3, 0, 7)], 'T': [(0.05, 2.0, 0, 1), (4.3, 8.48, 2, 8)]}
if HAS_L:
    LW = WS['L']; CL['L'] = json.load(open('L_clips.json'))
WHO = {'K':'narr','P':'palych','T':'timur','L':'liza'}
EXTRA = {1: 1.5, 2: 1.0, 4: 3.0, 5: 0.6, 6: 3.5, 7: 3.0, 8: 1.2, 9: 2.0, 10: 1.5, 11: 1.5, 12: 0.8, 13: 0.5, 14: 4.0}
idx = {n:0 for n in 'KPTL'}; vmap = {K:'K',P:'P',T:'T',L:'L'}
out = np.zeros(int(200*SR), np.float32); t = 0.3; segs = []
for li, (v, text) in enumerate(LINES):
    t += EXTRA.get(li, 0)
    n = vmap[v]; words = src(text)
    if n == 'L':
        # placeholder length: keeps Film3 timings valid
        W = []; tt = t + 0.2
        for w in words:
            d = 0.12 + 0.065 * len(w); W.append([w, round(tt, 3), round(tt + d, 3)]); tt += d + (0.5 if re.search(r'[.!?…]$', w) else 0.08)
        if not HAS_L:
            segs.append({'who': WHO[n], 'start': round(t,3), 'end': round(tt,3), 'words': W, 'silent': True})
            t = tt + 0.35; idx[n] += 1; continue
        ph_end = t + [4.85, 3.4, 5.985][idx[n]]
    c0, c1, w0, w1 = CL[n][idx[n]]; idx[n] += 1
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
    ws = WS[n][w0:w1+1]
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
    if n == 'L': t = max(t, ph_end + 0.35)
total = t + 4.5
out = out[:int(total*SR)]
from scipy.io import wavfile
wavfile.write('voice48.wav', SR, (np.clip(out,-1,1)*32767).astype(np.int16))
json.dump({'total': round(total,2), 'segs': segs}, open('timeline.json','w'), ensure_ascii=False, indent=1)
for i,s in enumerate(segs): print(i, s['who'], s['start'], s['end'], ' '.join(w[0] for w in s['words'])[:60])
print('total', total)
