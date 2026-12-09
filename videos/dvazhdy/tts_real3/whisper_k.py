import json, subprocess, numpy as np
from faster_whisper import WhisperModel
raw = subprocess.run(['ffmpeg','-v','error','-i','K.mp3','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
a = np.frombuffer(raw, np.float32)
m = WhisperModel('Systran/faster-whisper-small', device='cpu', compute_type='int8')
segs, _ = m.transcribe(a, language='ru', word_timestamps=True)
out = [[w.word.strip(), round(w.start,3), round(w.end,3)] for s in segs for w in s.words]
json.dump(out, open('K_words.json','w'), ensure_ascii=False)
print(len(out))
