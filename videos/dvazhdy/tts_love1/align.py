"""Тайминги слов через whisper + сопоставление со сценарием: python3 align.py A"""
import json, re, subprocess, sys, difflib
import numpy as np
from faster_whisper import WhisperModel
sys.path.insert(0, '.')
from lines import LINES
n = sys.argv[1]
src = lambda t: [w for w in re.sub(r'\[[^\]]*\]', ' ', t).split() if re.search(r'\w', w)]
norm = lambda w: re.sub(r'[^\w]', '', w.lower()).replace('ё', 'е')
script = [w for v, t in LINES if v == n for w in src(t)]
raw = subprocess.run(['ffmpeg','-v','error','-i',n+'.mp3','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
a = np.frombuffer(raw, np.float32)
m = WhisperModel('Systran/faster-whisper-small', device='cpu', compute_type='int8')
segs, _ = m.transcribe(a, language='ru', word_timestamps=True, initial_prompt=' '.join(script)[:400])
hw = [[w.word.strip(), w.start, w.end] for s in segs for w in s.words if re.search(r'\w', w.word)]
sm = difflib.SequenceMatcher(None, [norm(w) for w in script], [norm(w[0]) for w in hw], autojunk=False)
T = [None] * len(script)
for i, j, k in sm.get_matching_blocks():
    for q in range(k): T[i+q] = (hw[j+q][1], hw[j+q][2])
# fill gaps by interpolation between known neighbours
for i in range(len(T)):
    if T[i] is None:
        p = next((T[x] for x in range(i-1, -1, -1) if T[x]), (0, 0))
        nx = next(((x, T[x]) for x in range(i+1, len(T)) if T[x]), None)
        e = nx[1][0] if nx else p[1] + 0.5
        T[i] = (p[1] + 0.02, max(p[1] + 0.1, min(e - 0.02, p[1] + 0.5)))
miss = sum(1 for i,j,k in [] )
print('script', len(script), 'whisper', len(hw), 'matched', sum(b.size for b in sm.get_matching_blocks()))
json.dump({n: [[w, round(T[i][0],3), round(T[i][1],3)] for i, w in enumerate(script)]}, open(f'words_{n}.json','w'), ensure_ascii=False)
