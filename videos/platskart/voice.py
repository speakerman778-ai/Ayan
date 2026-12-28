"""Голос Ивана без изменений, в несколько пауз между фразами добавлена тишина под действие -> tts/voice_fit.wav и words.json"""
import json,subprocess,numpy as np
from scipy.io import wavfile
SR=48000; GAP=[(5.70,.10),(19.27,.25),(23.2,.15),(33.35,.45),(50.02,.35),(62.45,.35),(70.88,.15),(83.3,.35),(96.55,.15),(109.3,.35),(120.0,.15)]
a=np.frombuffer(subprocess.run("ffmpeg -v error -i tts/voice.mp3 -af loudnorm=I=-16:TP=-1.5 -f f32le -ac 1 -ar 48000 -",shell=True,capture_output=True,check=True).stdout,np.float32)
out=[];p=0
for e,g in GAP:
    i=int(e*SR); f=int(.012*SR); x=a[p:i].copy(); x[-f:]*=np.linspace(1,0,f)
    if p: x[:f]*=np.linspace(0,1,f)
    out+=[x,np.zeros(int(g*SR),np.float32)]; p=i
x=a[p:].copy(); x[:576]*=np.linspace(0,1,576); out.append(x); y=np.concatenate(out); wavfile.write('tts/voice_fit.wav',SR,(np.clip(y,-1,1)*32767).astype(np.int16))
sh=lambda t:t+sum(g for e,g in GAP if t>=e-.05)
J=[{'w':w,'s':round(sh(s),3),'e':round(sh(e-.06),3)} for w,s,e in json.load(open('tts/words_raw.json')) if not w.startswith('[')]
i=next(k for k,w in enumerate(J) if w['w']=='Квик'); J[i:i+2]=[{'w':'QuicVPN,','s':J[i]['s'],'e':J[i+1]['e']}]
for p_,q in zip(J,J[1:]): p_['e']=min(p_['e'],q['s'])
json.dump(J,open('words.json','w'),ensure_ascii=False); print(len(J),J[-1],len(y)/SR)
