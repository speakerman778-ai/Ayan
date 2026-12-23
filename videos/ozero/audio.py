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
# металл как настоящая деталь: десятки мод пластины, у высоких затухание быстрее, удар возбуждает их неровно
def metal(f0,d,k,n=46,br=1.,sp=1.): 
    t=T(d); y=np.zeros(len(t))
    for q in range(n):
        r=(1+q*.41*sp)**1.32*(1+.035*rng.standard_normal()); f=f0*r
        if f>17500: break
        g=(rng.random()**.6)/(1+q*.045/br); y+=g*np.sin(PI2*f*t+rng.random()*6)*np.exp(-t*k*(1+(f/2600)**1.15))
    return y/np.abs(y).max()
def tk(d=.004,a=2500,b=16000): x=noise(d+.004,a,b); return x*np.exp(-T(d+.004)*900)      # сухой контакт, 1–2 мс
def thock(f,d=.10,k=38): t=T(d); return (np.sin(PI2*f*t)+.45*np.sin(PI2*f*1.58*t)+.25*np.sin(PI2*f*2.41*t))*np.exp(-t*k)*np.minimum(1,t/.0006)/1.5   # плотное тело без съезда тона
def appear(t,g=.05,pan=0,n=9,d=.30): # голограмма собирается: рассыпка мелких чётких щелчков
    for q in range(n): put(tk(.002,5200,17000)*(.5+.5*rng.random()),t+d*q/n,g*(.6+.6*q/n)*2.2,pan+.25*rng.uniform(-1,1),.15); put(metal(3600+260*q,.035,60,8),t+d*q/n,g*.45,pan,.2)
def slide(a,b,g=.16,pan=0,rate=95,lo=1500,hi=7000): # деталь едет по направляющей: зубчики и шорох металла
    d=b-a; x=T(d); u=x/d; sp=30*u*u*(1-u)**2*.53; ph=np.cumsum(rate*(.25+sp))/SR; fr=ph%1; teeth=np.exp(-fr*9); put(noise(d,lo,hi)*(teeth*.75+.25)*sp**1.2,a,g,pan,.12); put(noise(d,420,1100)*sp*.5,a,g*.7,pan,.1)
def dock(t,f,big=1.,pan=0,mf=420,ring=.55): # ход выбран — контакт — тело — металл — защёлка — фиксатор
    put(tk(.003,3500,16000),t-.034,.32*big,pan,.1); put(metal(2100,.05,48,18),t-.034,.10*big,pan,.1)
    put(tk(.006,1200,15000),t,.95*big,pan,.12); put(thock(f,.16,26),t,.95*big,pan*.4,.06); put(thock(f*2.6,.07,60),t,.42*big,pan,.08); put(metal(mf,ring,7.5,52),t,.50*big,pan,.25); put(metal(mf*3.3,.12,24,30),t,.30*big,pan,.15)
    put(tk(.004,2600,16000),t+.048,.62*big,pan,.12); put(metal(1500,.07,34,26),t+.048,.34*big,pan,.15); put(thock(f*3.4,.05,80),t+.048,.34*big,pan,.06); put(tk(.003,4200,17000),t+.079,.30*big,pan,.1)
def bolt(t,i): # трещотка ключа: зуб за зубом, затем короткий чистый упор
    pan=.5*np.cos((i+.5)/12*PI2); v=1+.12*rng.standard_normal()
    for j in range(5): a=t-.052*(1-j/5); put(tk(.002,3200,16000),a,.20*v,pan,.08); put(metal(3300+90*i,.018,110,12),a,.13*v,pan,.08)
    put(tk(.004,1800,16000),t,.62,pan,.1); put(thock(235+7*i,.06,70),t,.55,pan*.5,.05); put(metal(980+38*i,.16,24,34),t,.36,pan,.2); put(metal(2500+95*i,.30,13,5,1.),t,.09,pan,.35)
x=T(DUR+1); put(noise(DUR+1,45,160),0,.030,0,.05)     # едва слышный фон глубины
d=C['gl']; x=T(d); put(noise(d,2600,9500)*(1-np.clip((x-d+.30)/.29,0,1))*np.minimum(1,x/.03)*(.75+.25*np.sin(PI2*23*x)),0,.075,.1,.08)   # тонкие струи под давлением
for i in range(11): t=.02+i*.10; put(tk(.003,2800,17000),t,.42,.2,.15); [put(tk(.002,4500,17000),t+.004+.028*rng.random(),.16,.2+.3*rng.uniform(-1,1),.1) for _ in range(5)]; put(metal(4300+500*rng.random(),.06,40,9),t,.09,.2,.2)   # стекло трескается
appear(C['fl0'],.05,.3); slide(C['fl0']+.38,C['fl']-.05,.20,.12,80); dock(C['fl'],92,1.,0,390,.75)
appear(C['gl0']+.10,.04,.3,7,.24); slide(C['gl0']+.27,C['gl']-.05,.16,.1,120,2200,9000); dock(C['gl'],128,.82,0,610,.55); put(metal(2250,.8,5.5,4,1.),C['gl']+.002,.10,0,.4)
appear(C['bo0'],.045,0,12,.34)
for i in range(12): bolt(C['bo']+i*C['step'],i)
for i in range(2): s=C['dog']+i*.16; dock(s-.22,190,.38,.35,900,.22); slide(s-.15,s-.01,.13,.35,170,2500,9000); dock(s,[118,104][i],.80,.3,[520,455][i],.5)
put(tk(.004,1500,14000),C['dog']+.33,.55,-.1,.1); put(thock(310,.05,75),C['dog']+.33,.35,-.1,.05); put(metal(1700,.09,30,16),C['dog']+.33,.16,-.1,.15)   # выключатель: в комнате загорелся свет
d=.95; x=T(d); put(noise(d,350,2600)*np.sin(np.pi*x/d)**3,C['wide']-.10,.09,0,.1)
appear(C['ba0'],.06,-.5,12,.36); appear(C['ba0']+.02,.06,.5,12,.36); slide(C['ba0']+.40,C['ba']-.05,.22,-.4,55,700,5000); slide(C['ba0']+.40,C['ba']-.05,.22,.4,58,700,5000)
for k,(p,o) in enumerate(((-.6,0),(.6,.018),(-.4,.040),(.4,.061))): dock(C['ba']+o,[66,70,74,79][k],.68,p,[205,222,240,262][k],1.1)
put(thock(50,.35,11),C['ba'],.85,0,.05)
put(tk(.008,500,9000),C['land'],.6,0,.1); put(thock(46,.45,9),C['land'],1.0,0,.06); put(thock(97,.2,20),C['land'],.6,0,.05); put(metal(160,.7,8,40),C['land'],.22,0,.2); put(noise(.55,900,7000)*env(.55,.012,8),C['land'],.16,0,.1)
for _ in range(26): put(tk(.002,1800,12000),C['land']+.03+.40*rng.random()**1.6,.05+.12*rng.random(),rng.uniform(-.7,.7),.1)
# помещение: короткий мягкий хвост
L=int(.45*SR); t=np.arange(L)/SR; ir=np.stack([bp(rng.standard_normal(L),300,9000)*np.exp(-t*16)*np.minimum(1,t/.012) for _ in range(2)],1); ir/=np.sqrt((ir**2).sum(0)); W=np.stack([fftconvolve(wet[:,k],ir[:,k])[:N] for k in (0,1)],1)
m=(dry+.75*W)[:int(DUR*SR)]; m=sosfilt(butter(2,30,'high',fs=SR,output='sos'),m,axis=0); m/=np.abs(m).max(); m=np.tanh(m*2.3)/np.tanh(2.3)*.84; f=int(.25*SR); m[-f:]*=np.linspace(1,0,f)[:,None]; wavfile.write('mix.wav',SR,(m*32767).astype(np.int16)); print('peak',np.abs(m).max(),'rms dB',20*np.log10(np.sqrt((m**2).mean())))
for k,v in C.items(): i=int(v*SR); print(k,v,round(20*np.log10(np.abs(m[i:i+4000]).max()+1e-9),1),end=' | ')
