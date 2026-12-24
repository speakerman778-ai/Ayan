import sys,json
from faster_whisper import WhisperModel
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4)
import subprocess,numpy as np
A=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",sys.argv[1],"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True).stdout,np.float32)
s,_=m.transcribe(A,language='ru',word_timestamps=True,beam_size=5,initial_prompt='Папа умер. Включаю Квик ВПН. Дядя Слава. Открытки с Севера.')
W=[(w.word.strip(),round(w.start,2),round(w.end,2)) for g in s for w in g.words]
json.dump(W,open(sys.argv[2],'w'),ensure_ascii=False);print(' '.join(f'{w}@{a}-{b}' for w,a,b in W))
