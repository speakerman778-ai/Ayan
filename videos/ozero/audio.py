"""Звук пробы: слоями — проявление, ход, стыковка, металл, болты. Времена из time.js"""
import re,sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000; rng=np.random.default_rng(6); src=open('time.js').read(); DUR=float(re.search(r'DUR = ([\d.]+)',src)[1])
C={k:float(v) for k,v in re.findall(r'(\w+): ([\d.]+)',src)}; N=int((DUR+1)*SR); dry=np.zeros((N,2)); wet=np.zeros((N,2)); PI2=2*np.pi
T=lambda d: np.arange(int(d*SR))/SR
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,min(b,23000)],'band',fs=SR,output='sos'),x)
def noise(d,a,b): x=bp(rng.standard_normal(int(d*SR)+2000),a,b)[2000:]; return x/np.abs(x).max()
def put(x,t,g=1,pan=0,w=.2):
    i=int(t*SR); 
    if i<0: x=x[-i:]; i=0
    x=x[:N-i]; s=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*1.414*g; dry[i:i+len(x)]+=s; wet[i:i+len(x)]+=s*w
def env(d,a,k): t=T(d); return np.minimum(1,t/a)*np.exp(-t*k)
# металл: негармоничные моды, у каждой своё затухание
def modes(f0,R,d,k,br=1.): t=T(d); y=sum(g*np.sin(PI2*f0*r*t+rng.random()*6)*np.exp(-t*k*(1+.55*r**.8)) for r,g in R)*np.minimum(1,t/.0008); return y/np.abs(y).max()*br
PLATE=[(1,1),(1.52,.7),(2.31,.55),(2.98,.5),(4.17,.35),(5.43,.28),(6.9,.18),(8.8,.12)]
def body(f,d=.4,k=11,drop=1.7): t=T(d); f_=f*(1+(drop-1)*np.exp(-t*42)); y=np.sin(PI2*np.cumsum(f_)/SR)*np.exp(-t*k)*np.minimum(1,t/.0015); return np.tanh(y*1.8)/.95
def click(d=.018,a=1800,b=11000,k=330): return noise(d,a,b)*np.exp(-T(d)*k)
def appear(t,d=.55,g=.1,pan=0,f=520): # мягкое стеклянное мерцание вверх
    x=T(d); y=sum(np.sin(PI2*np.cumsum(f*m*(1+.5*x/d))/SR+3*np.sin(PI2*6*x))*a for m,a in ((1,.5),(1.5,.35),(2,.3),(3.01,.16)))*np.sin(np.pi*x/d)**1.4; put(y+.5*noise(d,4500,12000)*np.sin(np.pi*x/d)**2*.5,t,g,pan,.7)
def glide(a,b,g=.2,pan=0,f=150): # ход: воздух с растущим фильтром и тихий сервопривод
    d=b-a; x=T(d); u=x/d; sp=30*u*u*(1-u)**2*.53; lo=noise(d,250,900); hi=noise(d,900,3600); y=lo*sp*.9+hi*sp**1.5*.45; fr=f*(1+1.1*u*u*(3-2*u)); se=np.sin(PI2*np.cumsum(fr)/SR+.8*np.sin(PI2*np.cumsum(fr*2)/SR))*sp*.32; put(y+se,a,g,pan,.35)
def dock(t,f,big=1,pan=0,ring=1.): # предщелчок, щелчок, тело, звон, защёлка
    put(click(.012,3000,14000,420),t-.075,.30*big,pan,.15); put(click(.022,1500,12000,260),t,.75*big,pan,.2); put(body(f,.5,10/big**.5),t,.95*big,pan*.4,.12); put(modes(f*4.6,PLATE,1.3,5.5),t+.001,.30*big*ring,pan,.55); put(modes(f*11.3,PLATE,.5,15),t+.002,.16*big*ring,pan,.4); put(click(.02,900,6000,240),t+.062,.42*big,pan,.2); put(modes(f*7.7,PLATE,.25,30),t+.062,.20*big,pan,.25)
def bolt(t,i): # трещотка ускоряется и упирается
    pan=.45*np.cos((i+.5)/12*PI2)
    for j in range(6): put(click(.009,2600,13000,520)+.4*np.pad(modes(2300+60*j,PLATE,.009,90),(0,0)),t-.30*(1-j/6)**1.15,.10+.03*j,pan,.12)
    f=330*2**([0,2,4,7,9,12,14,16,19,21,24,26][i]/12); put(click(.014,1800,12000,340),t,.52,pan,.2); put(body(170,.12,34),t,.50,pan*.5,.08); put(modes(f*4,[(1,1),(2.01,.35),(2.76,.3)],.55,9),t,.10,pan,.7); put(modes(1250,PLATE,.14,44),t+.002,.26,pan,.25)
def bub(t,g=.1,f=600,pan=0,d=.09): x=T(d); put(np.sin(PI2*np.cumsum(f*(1+1.3*(x/d)**2))/SR)*np.sin(np.pi*np.minimum(1,x/d))**.7*np.exp(-x*14),t,g,pan,.5)
def swarm(t,d,n,g):
    for _ in range(n): bub(t+d*rng.random()**1.5,g*(.3+rng.random()),350+1100*rng.random(),rng.uniform(-.7,.7),.04+.08*rng.random())
# вода вокруг
x=T(DUR+1); a=noise(DUR+1,38,190)*(.8+.2*np.sin(PI2*.13*x)); put(a,0,.13,0,.1); put(noise(DUR+1,250,700)*(.6+.4*np.sin(PI2*.21*x+1)),0,.022,0,.2); swarm(0,DUR,70,.030)
# струи из трещин стихают, когда стекло встало; треск
d=C['gl']; x=T(d); put(noise(d,1300,6500)*(1-np.clip((x-d+.35)/.34,0,1))*np.minimum(1,x/.05)*(.8+.2*np.sin(PI2*17*x)),0,.13,.1,.2)
for i in range(11): t=.02+i*.10; put(click(.03,2200,14000,190),t,.26,.2,.35); put(modes(3100+400*rng.random(),[(1,1),(1.7,.5)],.12,40),t,.07,.2,.4)
appear(C['fl0'],.6,.10,.3,440); glide(C['fl0']+.35,C['fl']-.03,.42,.12,120); dock(C['fl'],78,1.,0,1.); swarm(C['fl'],.7,26,.09)
# рама со стеклом: резиновый вздох и чистый звон
appear(C['gl0'],.5,.085,.3,590); glide(C['gl0']+.3,C['gl']-.03,.34,.1,165); dock(C['gl'],104,.8,0,.7); put(noise(.16,180,1400)*np.sin(np.pi*T(.16)/.16)**2,C['gl']-.13,.34,0,.15); put(modes(1480,[(1,1),(2.32,.4),(4.25,.2)],1.5,3.2),C['gl']+.01,.11,0,.8); swarm(C['gl'],.6,18,.08)
appear(C['bo0'],.6,.06,0,780)
for i in range(12): bolt(C['bo']+i*C['step'],i); bub(C['bo']+i*C['step']+.08,.06,900+60*i)
for i in range(2):
    s=C['dog']+i*.16; appear(s-.75,.4,.04,.4,880); dock(s-.22,150,.35,.35,.6); glide(s-.16,s,.22,.35,260); dock(s,[96,84][i],.72,.3,.9)
# свет зажёгся: тёплый аккорд
for k,f in enumerate((262,330,392,523,659)): x=T(1.7); put(np.sin(PI2*f*x+.5*np.sin(PI2*f*2*x))*np.minimum(1,x/.05)*np.exp(-x*2.1),C['dog']+.30+k*.055,.055,(k-2)*.2,.8)
d=1.7; x=T(d); put(noise(d,200,1100)*np.sin(np.pi*x/d)**2,C['wide']-.2,.17,0,.4)
# баки: четыре сразу
appear(C['ba0'],.8,.10,0,290); glide(C['ba0']+.4,C['ba']-.03,.55,0,70)
for k,(p,o) in enumerate(((-.6,0),(.6,.012),(-.4,.03),(.4,.042))): dock(C['ba']+o,[58,62,66,70][k],.62,p,1.)
put(body(44,.9,5,1.5),C['ba'],.8,0,.1); put(modes(172,PLATE,2.2,2.4),C['ba']+.004,.20,0,.6); swarm(C['ba'],.9,46,.10)
put(body(38,1.0,5,1.7),C['land'],1.0,0,.12); put(body(82,.35,13),C['land'],.5); put(noise(1.2,160,1500)*env(1.2,.03,3.6),C['land'],.34,0,.4); put(noise(.5,60,320)*env(.5,.01,9),C['land'],.5); [put(click(.02,500,3500,200),C['land']+.02+.35*rng.random(),.14,rng.uniform(-.6,.6),.3) for _ in range(14)]
# помещение: короткий мягкий хвост
L=int(1.5*SR); t=np.arange(L)/SR; ir=np.stack([bp(rng.standard_normal(L),180,5200)*np.exp(-t*4.6)*np.minimum(1,t/.012) for _ in range(2)],1); ir/=np.sqrt((ir**2).sum(0)); W=np.stack([fftconvolve(wet[:,k],ir[:,k])[:N] for k in (0,1)],1)
m=(dry+.75*W)[:int(DUR*SR)]; m=sosfilt(butter(2,30,'high',fs=SR,output='sos'),m,axis=0); m/=np.abs(m).max(); m=np.tanh(m*1.9)/np.tanh(1.9)*.84; f=int(.25*SR); m[-f:]*=np.linspace(1,0,f)[:,None]; wavfile.write('mix.wav',SR,(m*32767).astype(np.int16)); print('peak',np.abs(m).max(),'rms dB',20*np.log10(np.sqrt((m**2).mean())))
for k,v in C.items(): i=int(v*SR); print(k,v,round(20*np.log10(np.abs(m[i:i+4000]).max()+1e-9),1),end=' | ')
