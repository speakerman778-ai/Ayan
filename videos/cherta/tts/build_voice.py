import json,subprocess,re
import numpy as np
from scipy.io import wavfile
SR=48000
def load(p): return np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
L=[l.split('|',1) for l in open('lines.txt').read().strip().split('\n')]
def merge(w):
    o=[]
    for x in w:
        if x[0].startswith('-') and o: o[-1][0]+=x[0]; o[-1][2]=x[2]
        elif any(c.isalnum() for c in x[0]): o.append(list(x))
    return o
N=[w for w in merge(json.load(open('n_wh.json'))) if w[1]<106.2]; Y=json.load(open('y_wh.json'))
A={'n':load('n.mp3'),'y':load('y.mp3')}
def env(x):
    h=480; n=len(x)//h; return np.sqrt((x[:n*h].reshape(n,h)**2).mean(1))
EN={k:env(v) for k,v in A.items()}
def tight(k,a,b,lo,hi):
    """speech edges by loudness between the neighbours' words"""
    e=EN[k]; th=0.012; i0,i1=int(lo*100),min(len(e),int(hi*100)); ia,ib=int(a*100),int(b*100)
    v=[i for i in range(i0,i1) if e[i]>th]
    return v
toks=lambda t:[w for w in t.split() if any(c.isalnum() for c in w)]
rms=lambda x: float(np.sqrt(np.mean(x[np.abs(x)>0.01]**2)))
ref=rms(A['n'])
# gap before line i (s)
G={0:0.12,1:0.18,2:0.55,3:0.75,4:0.45,5:0.35,6:0.35,7:0.45,8:0.3,9:0.5,10:0.6,11:0.45,12:0.6,13:0.75,14:1.0,15:0.55,16:0.3,17:0.7,18:0.75,19:0.45,20:0.3,21:0.25,22:0.2,23:0.7,24:0.95,25:0.5,26:0.5,27:0.35,28:0.35,29:0.35,30:0.35}
# silences inside n.mp3 (end of silence = true start of speech)
sil=[tuple(map(float,x.split())) for x in subprocess.run("ffmpeg -nostdin -i n.mp3 -af silencedetect=-38dB:0.2 -f null - 2>&1 | grep -o 'silence_\\(start\\|end\\): [0-9.]*' | paste - - | awk '{print $2,$4}'",shell=True,capture_output=True,text=True).stdout.strip().split('\n')]
silY=[tuple(map(float,x.split())) for x in subprocess.run("ffmpeg -nostdin -i y.mp3 -af silencedetect=-38dB:0.12 -f null - 2>&1 | grep -o 'silence_\\(start\\|end\\): [0-9.]*' | paste - - | awk '{print $2,$4}'",shell=True,capture_output=True,text=True).stdout.strip().split('\n')]
pos={'n':0,'y':0}; W={'n':N,'y':Y}; seg=[]
for i,(sp,tx) in enumerate(L):
    k='y' if sp=='y' else 'n'; q=toks(tx); g=[list(x) for x in W[k][pos[k]:pos[k]+len(q)]]; pos[k]+=len(q)
    for a,b in zip(q,g):
        if re.sub(r'\W','',a).lower()[:4]!=re.sub(r'\W','',b[0]).lower()[:4]: print('check',i,a,b[0])
    seg.append([sp,k,q,g,tx])
assert pos['n']==len(N) and pos['y']==len(Y),(pos,len(N),len(Y))
# cut points: silence nearest to each boundary
def cut(k,t,S): 
    c=min(S,key=lambda s:min(abs(s[0]-t),abs(s[1]-t),abs((s[0]+s[1])/2-t))); return c
out=[];words=[];lines=[];p=0.
for i,(sp,k,q,g,tx) in enumerate(seg):
    S=sil if k=='n' else silY
    pr=[x for x in seg[:i] if x[1]==k]; nx=[x for x in seg[i+1:] if x[1]==k]
    a=0. if not pr else cut(k,(pr[-1][3][-1][2]+g[0][1])/2,S)[1]-0.05
    b=len(A[k])/SR if not nx else cut(k,(g[-1][2]+nx[0][3][0][1])/2,S)[0]+0.1
    if k=='n' and not nx: b=106.35
    a=max(0,a); g[0][1]=max(g[0][1],a+0.03); g[-1][2]=min(g[-1][2],b)
    c=A[k][int(a*SR):int(b*SR)].copy(); c*=min(2.5,ref/rms(c)*(1.08 if k=='y' else 1)) if k=='y' else 1
    f=int(.012*SR); c[:f]*=np.linspace(0,1,f); c[-f:]*=np.linspace(1,0,f)
    out.append(np.zeros(int(G[i]*SR),np.float32)); p+=G[i]
    for w,x in zip(q,g): words.append([w,round(p+max(0,x[1]-a),3),round(p+x[2]-a,3),sp,i])
    lines.append([sp,tx,words[-len(q)][1],words[-1][2]]); out.append(c); p+=len(c)/SR
    print(i,sp,f'{lines[-1][2]:.2f}-{lines[-1][3]:.2f}',f'src {a:.2f}-{b:.2f}',tx[:44])
v=np.concatenate(out); wavfile.write('voice48.wav',SR,(np.clip(v,-1,1)*32767).astype(np.int16))
tot=round(p+2.4,2); json.dump({'total':tot,'words':words,'lines':lines},open('../../lv/videos/dvazhdy/src/series/love/cherta_words.json','w'),ensure_ascii=False); print('total',tot,'final',tot/1.06)
