"""Голос без изменений, в паузы между фразами добавлена тишина под действие -> tts/voice_fit.wav и words.json"""
import json,subprocess,numpy as np
from scipy.io import wavfile
SR=48000; GAP=[(4.37,.4),(10.35,.5),(14.67,.9),(19.99,.7),(25.39,.9),(32.85,.4),(39.90,.8),(42.04,1.0),(43.86,.7),(46.33,.9),(50.13,.8),(56.49,1.4),(64.87,.3),(69.05,.8),(74.30,.6),(81.62,.7),(87.20,1.1),(93.82,.6),(99.77,.9),(102.25,.4),(103.71,.4),(105.14,.6),(107.06,.7),(108.98,.5)]
a=np.frombuffer(subprocess.run("ffmpeg -v error -i tts/voice.mp3 -af loudnorm=I=-16:TP=-1.5 -f f32le -ac 1 -ar 48000 -",shell=True,capture_output=True,check=True).stdout,np.float32)
out=[];p=0
for e,g in GAP:
    i=int((e-.10)*SR); f=int(.012*SR); x=a[p:i].copy(); x[-f:]*=np.linspace(1,0,f)
    if p: x[:f]*=np.linspace(0,1,f)
    out+=[x,np.zeros(int(g*SR),np.float32)]; p=i
x=a[p:].copy(); x[:576]*=np.linspace(0,1,576); out.append(x); y=np.concatenate(out); wavfile.write('tts/voice_fit.wav',SR,(np.clip(y,-1,1)*32767).astype(np.int16))
sh=lambda t:t+sum(g for e,g in GAP if t>=e-.13)
W=json.load(open('tts/words_raw.json')); W=W if isinstance(W,list) else W['words']; J=[]
for w in W:
    if w['text'].startswith('[') or not w['text'].strip(): continue
    s=w['start']; near=[e for e,g in GAP if abs(s-e)<.14]; s=near[0]-.02 if near else s
    J.append({'w':w['text'],'s':round(sh(s),3),'e':round(sh(w['end']-.02 if not near else w['end']),3)})
i=next(k for k,w in enumerate(J) if w['w']=='Квик'); J[i:i+2]=[{'w':'QuicVPN,','s':J[i]['s'],'e':J[i+1]['e']}]
for p_,q in zip(J,J[1:]): p_['e']=min(p_['e'],q['s'])
json.dump(J,open('words.json','w'),ensure_ascii=False); print(len(J),J[-1],len(y)/SR)
