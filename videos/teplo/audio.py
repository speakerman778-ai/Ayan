import numpy as np, json, subprocess
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
SR=48000; B=60/140; TOT=6.35; N=int(TOT*SR); rng=np.random.default_rng(3)
v=wavfile.read('v.wav')[1].astype(np.float32)/32768
vo=np.zeros(N,np.float32); mu=vo.copy(); fx=vo.copy()
def put(b,x,at,g=1):
    i=int(at*SR); x=x[:max(0,N-i)]; b[i:i+len(x)]+=x*g
def cut(a,b,g,fo=.03):
    x=v[int(a*SR):int(b*SR)].copy(); x*=g/ (np.abs(x).max()+1e-6); k=int(.006*SR); f=int(fo*SR); x[:k]*=np.linspace(0,1,k); x[-f:]*=np.linspace(1,0,f); return x
# word: src start, accent, end, target accent beat, level
WS=[(.05,.32,.86,1,.6),(1.42,1.66,2.2,3,.8),(2.45,2.69,3.0,4,.85),(3.39,3.61,3.92,5,.9),(4.13,4.36,4.66,6,.9),(4.83,5.07,5.36,7,.95)]
words=[]
for a,c,e,b,g in WS:
    st=b*B-(c-a); put(vo,cut(a,e,g),st); words.append(['ТЕПЛО!' if b>1 else 'ТЕПЛО...',st,b*B,b*B+e-c])
for k,h in enumerate((7.5,8.0)):           # stutter: теп-теп
    put(vo,cut(3.39,3.57,.9),h*B); words.append(['ТЕП',h*B,h*B,h*B+.18])
put(vo,cut(4.36,4.80,.95),8.5*B); words.append(['ЛО!',8.5*B,8.5*B,8.5*B+.4])
GA=4.42; put(vo,cut(5.95,6.62,.62),GA-.28); words.append(['ТЕПЛО?..',GA-.28,GA,GA+.38])
HS=4.98; put(vo,cut(6.89,7.78,1.0,.06),HS); words.append(['ГОРЯЧО!',HS,HS+.5,HS+.86])
f=lambda x,k,fr: sosfilt(butter(2,fr,btype=k,fs=SR,output='sos'),x).astype(np.float32)
T=lambda d: np.arange(int(d*SR))/SR
def kick(at,g): t=T(.25); put(mu,(np.sin(2*np.pi*(55*t+ 9*(1-np.exp(-t*28))))*np.exp(-t*14)).astype(np.float32),at,g)
def clap(at,g): put(mu,f(rng.standard_normal(int(.12*SR)),'band',[900,5000])*np.exp(-T(.12)*35),at,g)
def hat(at,g): put(mu,f(rng.standard_normal(int(.05*SR)),'high',7000)*np.exp(-T(.05)*80),at,g)
def pluck(m,at,g,d=.22):
    t=T(d); q=440*2**((m-69)/12); ph=2*np.pi*q*(t+.012*np.exp(-t*30)); put(mu,((np.sin(ph)+.4*np.sin(2*ph)+.2*np.sin(3*ph))*np.exp(-t*13)*np.minimum(1,t*300)).astype(np.float32),at,g)
def boing(at,g,q=230,up=1): t=T(.4); fr=q*(1+.5*np.sin(t*32)*np.exp(-t*7))*(1+up*t); put(fx,(np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t*8)).astype(np.float32),at,g)
def bub(at,g): t=T(.07); q=rng.uniform(350,800); put(fx,(np.sin(2*np.pi*(q*t+q*5*t*t))*np.exp(-t*35)).astype(np.float32),at,g)
def nz(at,d,band,g,up=False):
    t=np.linspace(0,1,int(d*SR)); e=t**2*(1-t**8) if up else np.minimum(1,t*30)*np.exp(-t*4); put(fx,f(rng.standard_normal(len(t)),'band',band)*e,at,g)
STOP=9*B
for i in range(9):
    kick(i*B,.75)
    if i%2: clap(i*B,.5)
    for h in (.5,): hat((i+h)*B,.25)
    ro=[45,45,48,50,45,45,48,52,53][i]; pluck(ro,i*B,.42); pluck(ro+12,(i+.5)*B,.28)
MEL=[69,72,76,72,74,76,79,76,69,72,76,79,81,79,81,84,86,88]
for i,m in enumerate(MEL): pluck(m,i*B/2,.16 if i>1 else .1,.18)
for w in words[:9]: boing(w[2],.16,200+25*words.index(w))
for i in range(30): bub(rng.uniform(0,STOP),.12)
for i in range(4): bub(STOP+.05+i*.16,.22)
nz(STOP+.05,.98,[300,1800],.22,True)              # gas roar grows
t=T(.35); put(fx,(np.sin(2*np.pi*np.cumsum(500*np.exp(-t*6)+60)/SR)*np.exp(-t*7)).astype(np.float32),STOP,.4)
J=5.42
t=T(.55); put(fx,(np.sin(2*np.pi*np.cumsum(300+2300*(t/.55)**1.4)/SR)*np.minimum(1,t*50)*np.linspace(1,0,len(t))).astype(np.float32),J,.22)
nz(J-.02,.7,[400,6000],.6); kick(J,1.1)
L=5.88                                            # lid
for d,g in((0,.5),(.1,.3),(.17,.2),(.22,.12)):
    t=T(.35); put(fx,sum(np.sin(2*np.pi*q*t)*np.exp(-t*k) for q,k in((820,9),(1730,13),(2640,18),(3410,24))).astype(np.float32)*.4,L+d,g)
kick(L,.8)
e=np.sqrt(np.convolve(vo**2,np.ones(2400)/2400,'same')); duck=1-.45*np.clip(e/.15,0,1)
mix=vo+mu*.55*duck+fx*.7*duck
st=np.stack([mix,mix],1); wavfile.write('raw.wav',SR,(st/np.abs(st).max()*.9*32767).astype(np.int16))
subprocess.run('ffmpeg -v error -y -i raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 pub/tw.wav',shell=True,check=True)
env=[float(min(1,np.sqrt((vo[int(i/30*SR):int((i+1)/30*SR)]**2).mean())/.22)) for i in range(int(TOT*30))]
json.dump(dict(total=TOT,words=words,env=env,stop=STOP,jump=J,lid=L,b=B),open('tw.json','w')); print(words)
