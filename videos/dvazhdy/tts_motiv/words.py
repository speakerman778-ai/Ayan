"""Тайминги слов авторской озвучки (Николай) через Whisper -> timeline.json"""
import json, subprocess, numpy as np, re
from faster_whisper import WhisperModel
raw = subprocess.run(['ffmpeg','-v','error','-i','voice_nikolay.mp3','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
a = np.frombuffer(raw, np.float32)
m = WhisperModel('Systran/faster-whisper-medium', device='cpu', compute_type='int8')
segs, _ = m.transcribe(a, language='ru', word_timestamps=True)
W = [[w.word.strip(), round(w.start,3), round(w.end,3)] for s in segs for w in s.words if re.search(r'\w', w.word)]
FIX = {'в': None}
out=[]; cur=[]
for i,w in enumerate(W):
    cur.append(w)
    if re.search(r'[.!?]$', w[0]) or i == len(W)-1:
        out.append({'who':'narr','start':cur[0][1],'end':cur[-1][2],'words':cur}); cur=[]
total = len(a)/16000 + 0.5
json.dump({'total': round(total,2), 'segs': out}, open('timeline.json','w'), ensure_ascii=False, indent=1)
for s in out: print(s['start'], s['end'], ' '.join(w[0] for w in s['words']))
