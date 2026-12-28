import sys,json,subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4)
for i in sys.argv[1:]:
    s,_=m.transcribe(np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'tts/{i}.mp3','-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.float32),language='ru',word_timestamps=True,beam_size=5,initial_prompt='Масасигэ. Акасака. Сёгунат. Го-Дайго. Кусуноки. Тихая. Нитта Ёсисада. Асикага Такаудзи. Минато.')
    json.dump([(w.word.strip(),round(w.start,2),round(w.end,2)) for g in s for w in g.words],open(f'tts/{i}.w.json','w'),ensure_ascii=False)
