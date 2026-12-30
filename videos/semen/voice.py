"""Голос без изменений, в паузы между фразами добавлена тишина под действие -> tts/voice_fit.wav и words.json"""
import json,subprocess,numpy as np
from scipy.io import wavfile
SR=48000
GAP=[(10.45,.5),(20.70,.5),(30.05,.8),(36.40,.2),(43.85,.3),(50.12,.25),(61.90,.5),(65.75,.4),(73.20,.4),(77.72,.3),(107.55,.4),(109.25,.3),(115.40,.4),(119.63,.2),(124.0,.35),(128.85,.7),(131.2,.5)]
a=np.frombuffer(subprocess.run("ffmpeg -v error -i tts/voice.mp3 -af loudnorm=I=-16:TP=-1.5 -f f32le -ac 1 -ar 48000 -",shell=True,capture_output=True,check=True).stdout,np.float32)
out=[];p=0;f=int(.012*SR)
for e,g in GAP:
    i=int(e*SR); w=int(.06*SR); i=i-w+int(np.argmin(np.convolve(np.abs(a[i-w:i+w]),np.ones(480),'same'))); x=a[p:i].copy(); x[-f:]*=np.linspace(1,0,f)
    if p: x[:f]*=np.linspace(0,1,f)
    print(e,'тишина на стыке',round(float(np.abs(a[i-300:i+300]).max()),4)); out+=[x,np.zeros(int(g*SR),np.float32)]; p=i
x=a[p:].copy(); x[:f]*=np.linspace(0,1,f); out+=[x,np.zeros(int(1.0*SR),np.float32)]; y=np.concatenate(out); wavfile.write('tts/voice_fit.wav',SR,(np.clip(y,-1,1)*32767).astype(np.int16))
sh=lambda t:t+sum(g for e,g in GAP if t>=e)
J=[]
for w in json.load(open('tts/words_raw.json')):
    if w['text'][0]=='[' or w['text']=='pause]': continue
    J.append({'w':w['text'],'s':round(sh(w['start']),3),'e':round(sh(w['start'])+w['end']-w['start'],3)})
i=next(k for k,w in enumerate(J) if w['w']=='Квик'); J[i:i+2]=[{'w':'QuicVPN,','s':J[i]['s'],'e':J[i+1]['e']}]
for q,r in zip(J,J[1:]): q['e']=min(q['e'],r['s'])
json.dump(J,open('words.json','w'),ensure_ascii=False); print(len(J),J[-1],len(y)/SR,'после ускорения',len(y)/SR/1.06)
