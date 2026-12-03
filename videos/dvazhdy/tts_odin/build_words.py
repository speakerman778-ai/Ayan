"""Map script words onto Whisper timings, group into subtitle phrases, and export a per-frame voice envelope for lip sync."""
import json, re, numpy as np
from scipy.io import wavfile
from pathlib import Path
D = Path(__file__).parent
PUB = D.parent / 'public' / 'odin'
wh = json.load(open(D / 'whisper.json'))
script = (D / 'script.txt').read_text().split()
norm = lambda s: re.sub(r'[^а-яa-z0-9]', '', s.lower().replace('ё', 'е'))
assert len(wh) == len(script), (len(wh), len(script))
for a, b in zip(wh, script):
    if norm(a['w']) != norm(b):
        print('whisper heard', a['w'], 'for', b)  # timing still valid, text comes from the script
words = [{'text': b, 'start': a['s'], 'end': a['e']} for a, b in zip(wh, script)]
# smooth ends: a word ends no later than the next starts, and lasts >= 0.12 s
for i, w in enumerate(words):
    nxt = words[i + 1]['start'] if i + 1 < len(words) else w['end'] + 0.4
    w['end'] = round(max(w['start'] + 0.12, min(w['end'], nxt)), 3)
# phrases: split into clauses at punctuation, then into balanced chunks of <= 4 words;
# glue a lone word to its neighbour when the pause between them is short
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
    for i in range(len(chunks) - 1):  # never end a line on a preposition / conjunction
        while len(chunks[i]) > 1 and len(norm(chunks[i][-1]['text'])) <= 2:
            chunks[i + 1].insert(0, chunks[i].pop())
    phrases += chunks
merged = []
for p in phrases:
    if merged and not re.search(r'[.!?…»]$', merged[-1][-1]['text']) and (len(p) == 1 or len(merged[-1]) == 1) and len(merged[-1]) + len(p) <= 4 and p[0]['start'] - merged[-1][-1]['end'] < 0.5:
        merged[-1] = merged[-1] + p
    else:
        merged.append(p)
# time warp: film shots were staged on the first take (Pavel); map new voice time -> staged time
old = json.load(open(D / 'whisper_pavel.json'))
pairs = [[0.0, 0.0]] + [[w['s'], o['s']] for w, o in zip(wh, old)]
pairs.append([wh[-1]['e'] + 4.8, old[-1]['e'] + 4.8])
for i in range(1, len(pairs)):
    pairs[i][0] = max(pairs[i][0], pairs[i - 1][0] + 0.01)
json.dump(pairs, open(PUB / 'warp.json', 'w'))
json.dump({'phrases': merged}, open(PUB / 'words.json', 'w'), ensure_ascii=False)
# envelope at 30 fps
sr, x = wavfile.read(D / 'voice48.wav'); x = x.astype(np.float32) / 32768
hop = sr // 30
env = np.array([np.sqrt((x[i:i + hop] ** 2).mean()) for i in range(0, len(x), hop)])
env = env / np.percentile(env, 95)
json.dump([round(float(min(1, v)), 3) for v in env], open(PUB / 'env.json', 'w'))
print(len(merged), 'phrases;', ' | '.join(' '.join(w['text'] for w in p) for p in merged))
