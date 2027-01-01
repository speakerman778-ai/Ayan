# «Ты мой»: ставит реплики по времени в audio/dialog.wav, пишет timeline.json. Голоса не генерирует
import subprocess,json,os
import numpy as np
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'audio');SR=44100;END=131
load=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{A}/{f}_full.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
I,R='ivan','ria'
L=[('rabota',I,'rasskaz',.1,2.5,.25),('ponyal1',I,'rasskaz',3.07,4.5,4.0),('vlyub',I,'rasskaz',5.0,6.64,5.95),('ustav',R,'ria',.05,3.95,8.25),
('nesplyu',R,'ria',5.62,6.64,15.2),('demony',R,'ria',7.4,8.7,16.9),('ostan',I,'rasskaz',7.62,9.42,22.6),('shest',I,'rasskaz',9.94,11.1,25.7),('razbud',I,'rasskaz',11.8,13.32,29.2),
('dvig',R,'ria',9.84,10.76,37.0),('zharko',I,'kai',13.84,15.48,39.0),('sovrala',R,'ria',12.08,12.86,41.8),('kurtka',R,'ria',14.16,16.62,48.2),('ponyal',I,'kai',16.18,16.6,51.5),
('serdce',R,'ria',17.9,19.95,54.0),('vykl',R,'ria',20.7,21.62,57.0),('nemogu',I,'kai',17.45,18.05,58.8),
('derzhal',R,'ria',22.74,24.2,70.7),('aga',I,'kai',18.6,20.05,73.3),('vrat',I,'rasskaz',20.75,22.8,75.8),
('nesmey',R,'ria',25.25,27.12,86.6),('pochemu',I,'kai',23.24,23.86,89.4),('durak',R,'ria',28.2,30.46,91.0),
('yatebya',I,'kai',24.36,26.12,107.2),('molchi',R,'ria',31.6,32.16,110.2),('pervaya',R,'ria',33.0,34.72,111.5),
('ponyal2',R,'ria',35.82,36.3,122.0),('tymoy',R,'ria',37.42,37.95,123.2),('deneg',I,'rasskaz',26.62,28.2,125.3),('hvataet',I,'rasskaz',28.5,31.04,127.3)]
src={k:load(k) for k in(I,R)};W={k:json.load(open(f'{A}/{k}_w.json')) for k in(I,R)};x=np.zeros(END*SR,np.float32);meta=[]
def rms(s):
    q=s[:len(s)//2205*2205].reshape(-1,2205);e=np.sqrt((q**2).mean(1));return np.sqrt((e[e>e.max()*.25]**2).mean())
for id,tr,who,a,b,t in L:
    s=src[tr][int(a*SR):int((b+.05)*SR)].copy();k=.115/rms(s);k=min(k,.9/np.abs(s).max());s*=k;n=int(.01*SR);s[:n]*=np.linspace(0,1,n);m=int(.05*SR);s[-m:]*=np.linspace(1,0,m);i=int(t*SR);x[i:i+len(s)]+=s
    w=[[q,round(c-a+t,2),round(max(min(d,b)-a+t,c-a+t+.12),2)] for q,c,d in W[tr] if a-.06<=c<b]
    meta.append(dict(id=id,who=who,start=t,end=round(t+b-a,2),words=w));print(id,t,round(t+b-a,2),' '.join(q[0] for q in w),'усиление %.1f'%k)
assert all(p['end']<=q['start'] for p,q in zip(meta,meta[1:]))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-',f'{A}/dialog.mp3','-b:a','192k'],input=x.tobytes(),check=True)
json.dump(meta,open(f'{A}/timeline.json','w'),ensure_ascii=False,separators=(',',':'));print('речи',round(sum(m['end']-m['start'] for m in meta),1),'с')
