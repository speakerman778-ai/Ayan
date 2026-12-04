"""Whisper word timings -> script words (difflib alignment), subtitle phrases, 30 fps voice envelope."""
import json, re, difflib, numpy as np
from scipy.io import wavfile
from pathlib import Path
D = Path(__file__).parent
PUB = D.parent / 'public' / 'futbol2'
PUB.mkdir(parents=True, exist_ok=True)
wh = json.load(open(D / 'whisper.json'))
text = re.sub(r'\[[^\]]*\]', ' ', (D / 'script.txt').read_text())
script = [w for w in text.split() if re.search(r'[\wА-Яа-яЁё]', w)]
norm = lambda s: re.sub(r'[^а-яa-z0-9]', '', s.lower().replace('ё', 'е'))
A = [norm(w['w']) for w in wh]
B = [norm(w) for w in script]
times = [None] * len(script)
sm = difflib.SequenceMatcher(a=A, b=B, autojunk=False)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == 'equal':
        for d in range(i2 - i1):
            times[j1 + d] = (wh[i1 + d]['s'], wh[i1 + d]['e'])
    elif j2 > j1 and i2 > i1:  # replaced block: spread whisper span over script words
        s, e = wh[i1]['s'], wh[i2 - 1]['e']
        n = j2 - j1
        for d in range(n):
            times[j1 + d] = (s + (e - s) * d / n, s + (e - s) * (d + 1) / n)
        print('mapped', [w['w'] for w in wh[i1:i2]], '->', script[j1:j2])
# words whisper skipped: squeeze between neighbours
for j, t in enumerate(times):
    if t is None:
        prev = next((times[q][1] for q in range(j - 1, -1, -1) if times[q]), 0.0)
        nxt = next((times[q][0] for q in range(j + 1, len(times)) if times[q]), prev + 0.3)
        times[j] = (prev, max(prev + 0.12, min(nxt, prev + 0.3)))
        print('missing', script[j])
words = [{'text': w, 'start': round(t[0], 3), 'end': round(t[1], 3)} for w, t in zip(script, times)]
for i, w in enumerate(words):
    nxt = words[i + 1]['start'] if i + 1 < len(words) else w['end'] + 0.4
    w['end'] = round(max(w['start'] + 0.12, min(w['end'], nxt)), 3)
clauses, cur = [], []
for w in words:
    cur.append(w)
    if re.search(r'[.,!?…:»]$', w['text']):
        clauses.append(cur); cur = []
if cur: clauses.append(cur)
phrases = []
for c in clauses:
    n = -(-len(c) // 4)
    size = -(-len(c) // n)
    chunks = [c[k:k + size] for k in range(0, len(c), size)]
    for i in range(len(chunks) - 1):
        while len(chunks[i]) > 1 and len(norm(chunks[i][-1]['text'])) <= 2:
            chunks[i + 1].insert(0, chunks[i].pop())
    phrases += chunks
merged = []
for p in phrases:
    if merged and not re.search(r'[.!?…»]$', merged[-1][-1]['text']) and (len(p) == 1 or len(merged[-1]) == 1) and len(merged[-1]) + len(p) <= 4 and p[0]['start'] - merged[-1][-1]['end'] < 0.5:
        merged[-1] = merged[-1] + p
    else:
        merged.append(p)
json.dump({'phrases': merged, 'words': words}, open(PUB / 'words.json', 'w'), ensure_ascii=False)
sr, x = wavfile.read(D / 'voice48.wav'); x = x.astype(np.float32) / 32768
if x.ndim > 1: x = x.mean(1)
hop = sr // 30
env = np.array([np.sqrt((x[i:i + hop] ** 2).mean()) for i in range(0, len(x), hop)])
env = env / np.percentile(env, 95)
json.dump([round(float(min(1, v)), 3) for v in env], open(PUB / 'env.json', 'w'))
for p in merged:
    print(f"{p[0]['start']:6.2f}", ' '.join(w['text'] for w in p))
