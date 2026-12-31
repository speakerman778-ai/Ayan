# Склейка диалога «Великая Рия», серия 1: режет две дорожки по паузам и ставит реплики по порядку
import subprocess,json,os
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'audio')
SR=44100
import numpy as np
def load(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f'{A}/{f}_full.mp3','-af','loudnorm=I=-17:TP=-2:LRA=11','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32)
# кто, начало, конец в исходнике, пауза ПОСЛЕ реплики, сцена
L=[('ria',0,3.94,.35,1),('ivan',0,2.67,.55,1),
('ivan',4.23,16.22,.6,2),
('ivan',17.50,22.38,.25,3),('ria',5.57,6.62,.3,3),('ivan',23.55,25.90,.25,3),('ria',7.86,9.08,.6,3),
('ivan',27.0,29.96,.35,4),('ria',10.26,13.19,.7,4),
('ivan',31.07,33.56,.5,5),('ria',14.34,14.85,.55,5),('ivan',34.47,38.02,.7,5),
('ria',15.96,18.79,.45,6),('ivan',38.82,39.75,1.1,6),
('ivan',40.91,41.53,1.0,7),('ivan',42.83,49.64,.45,7),('ria',19.87,22.33,1.0,7),
('ivan',50.89,60.31,.35,8),('ria',23.41,25.54,.9,8),('ivan',61.38,62.96,.9,8),
('ivan',64.11,65.81,.6,9),('ria',26.64,29.54,.4,9),('ivan',66.91,71.59,.8,9),
('ria',30.54,34.56,.5,10),('ivan',72.58,73.68,.8,10),('ivan',74.84,77.9,1.2,10)]
src={k:load(k) for k in('ria','ivan')}; W={k:json.load(open(f'{A}/{k}_w.json')) for k in src}
out=[];t=0;meta=[]
for who,a,b,gap,sc in L:
    a0=max(0,a-.05);b0=b+.12
    s=src[who][int(a0*SR):int(b0*SR)].copy();n=int(.012*SR);s[:n]*=np.linspace(0,1,n);m=int(.06*SR);s[-m:]*=np.linspace(1,0,m)
    meta.append(dict(who=who,scene=sc,start=round(t,3),end=round(t+len(s)/SR,3),words=[[w,round(max(x,a)-a0+t,2),round(min(y,b0)-a0+t,2)] for w,x,y in W[who] if a-.3<=(x+y)/2<=b+.1]))
    out+=[s,np.zeros(int(gap*SR),np.float32)];t+=len(s)/SR+int(gap*SR)/SR
x=np.concatenate(out)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','192k',f'{A}/dialog.mp3'],input=x.tobytes(),check=True)
json.dump(meta,open(f'{A}/timeline.json','w'),ensure_ascii=False,indent=0)
for m in meta: print(m['scene'],m['who'],m['start'],m['end'],' '.join(w[0] for w in m['words']))
print('всего',round(len(x)/SR,1))
