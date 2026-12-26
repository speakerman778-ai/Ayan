"""Проверка: слова, которые глушит фон (голос громче фона меньше чем на 4 дБ)"""
import json,subprocess,numpy as np
from scipy.io import wavfile
x=wavfile.read('mix.wav')[1]/32768; v=np.frombuffer(subprocess.run("ffmpeg -v error -i tts/voice_fit.wav -f f32le -ac 1 -ar 48000 -",shell=True,capture_output=True).stdout,np.float32); n=min(len(v),len(x)); r=x[:n].mean(1)-v[:n]; db=lambda a:20*np.log10(np.sqrt((a**2).mean())+1e-9) if len(a) else 0
W=json.load(open('words.json')); print([(w['w'],round(w['s'],1),round(float(d),1)) for w in W if (d:=db(v[int(w['s']*48000):int(w['e']*48000)])-db(r[int(w['s']*48000):int(w['e']*48000)]))<4])
for w in W:
    if w['w'] in('А','В','этаж.','ветра.'): print(w)
