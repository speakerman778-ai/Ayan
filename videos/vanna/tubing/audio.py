"""Голос + синтезированные SFX и музыка -> mix.wav. Моменты — из film.js"""
import numpy as np, subprocess, re
SR=48000; DUR=89.5; N=int(SR*DUR); rng=np.random.default_rng(7)
sfx=np.zeros(N); mus=np.zeros(N)
T=lambda d: np.arange(int(d*SR))/SR
def put(x,t,g=1,b=None):
    b=sfx if b is None else b; i=int(t*SR)
    if i<0: x=x[-i:]; i=0
    x=x[:max(0,N-i)]; b[i:i+len(x)]+=x*g
def band(x,lo,hi):
    F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); m=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4); return np.fft.irfft(F*np.sqrt(m),len(x))
def noise(d,lo,hi): x=band(rng.standard_normal(int(d*SR)),lo,hi); return x/np.abs(x).max()
def env(t,a,r): return np.minimum(1,t/a)*np.exp(-np.maximum(0,t-a)/r)
def sweep(f0,f1,d,k=1): t=T(d); f=f0*(f1/f0)**((t/d)**k); return np.sin(2*np.pi*np.cumsum(f)/SR)
def whoosh(d=.32): t=T(d); return noise(d,300,5000)*np.sin(np.pi*t/d)**2
def clunk():
    t=T(.35); return .8*np.sin(2*np.pi*(150*np.exp(-t*18)+62)*t)*np.exp(-t*14)+.55*noise(.35,1800,9000)*np.exp(-t*70)+.35*(np.sin(2*np.pi*1870*t)+.6*np.sin(2*np.pi*2930*t))*np.exp(-t*24)
def holo():
    d=.8;t=T(d); return (sweep(420,1700,d)+.5*sweep(630,2550,d))*np.sin(np.pi*t/d)**1.4*(.6+.4*np.sin(2*np.pi*28*t))
def boom(d=1.2): t=T(d); return np.sin(2*np.pi*(95*np.exp(-t*7)+34)*t)*np.exp(-t*3.6)+.8*noise(d,40,1600)*np.exp(-t*4.5)
def rumble(a,b,g,fi=.12,fo=.2,lo=35,hi=420):
    d=b-a;t=T(d); x=noise(d,lo,hi)*(.8+.2*np.sin(2*np.pi*11*t))+.35*np.sin(2*np.pi*52*t)+.25*noise(d,900,3500); put(x*np.minimum(1,t/fi)*np.minimum(1,(d-t)/fo),a,g)
def pop(f=600): t=T(.09); return np.sin(2*np.pi*(f+f*9*t)*t)*np.exp(-t*38)
def squeak(): return np.concatenate([sweep(900,1650,.09),sweep(1500,1000,.11)])*np.hanning(int(.09*SR)+int(.11*SR))
def ding(f=1318,r=.35): t=T(1.); return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.01*t))*env(t,.003,r)
def splash(d=.5): t=T(d); return noise(d,500,7000)*env(t,.02,.13)
def beep(): t=T(.09); return np.sign(np.sin(2*np.pi*980*t))*.5*np.hanning(len(t))
src=open('film.js').read()
SN={k:float(v) for k,v in re.findall(r"(\w+): ([\d.]+)",re.search(r"SNAP = \{(.*?)\}",src).group(1))}
SH=[(float(a),float(b)) for a,b in re.findall(r"^  \[([\d.]+), [\d.]+, ([\d.]+), \(",src,re.M)]
for k,s in SN.items(): put(holo(),s-.85,.085); put(clunk(),s-.01,.6)
for c,_ in SH[1:]: put(whoosh(),c-.17,.10)
# двигатель и ветер: только в планах, где едем
def crunch(d): t=T(d); return noise(d,1500,8000)*(.6+.4*np.sign(np.sin(2*np.pi*17*t)))
runs=[]
for (a,v),(b,_) in zip(SH,SH[1:]+[(DUR,0)]):
    if not v or a>=77: continue
    if runs and abs(runs[-1][1]-a)<.01: runs[-1][1]=b; runs[-1][2].append((a,v))
    else: runs.append([a,b,[(a,v)]])
for a,b,_ in runs:
    rumble(a,b,.30,.06,.12); put(crunch(b-a)*np.minimum(1,T(b-a)/.1),a,.035)
    put(noise(b-a,400,2600)*np.hanning(int((b-a)*SR))**.3,a,.05+.05*(a>58))
# электричка
d=1.35;t=T(d); put(noise(d,80,900)*np.sin(np.pi*t/d),4.3,.4); [put(clunk(),4.4+i*.19,.13) for i in range(6)]; put((np.sin(2*np.pi*392*t)+np.sin(2*np.pi*494*t))*np.sin(np.pi*t/d)**.6,4.35,.05)
# первый запуск
rumble(6.55,7.5,.42,.2,.05); d=.95;t=T(d); put(sweep(180,520,d)*(t/d)**2,6.55,.14)
put(pop(300),7.5,.7); put(noise(.18,1500,9000)*np.exp(-T(.18)*28),7.5,.5); put(boom(.8),7.52,.4); d=1.9; put(sweep(900,240,d)*np.linspace(1,0,int(d*SR))**1.2,7.55,.11); rumble(7.5,9.3,.4,.02,1.0)
put(noise(.5,200,3000)*np.exp(-T(.5)*9),10.12,.6); put(squeak(),10.45,.2)
# болты
for i in range(4):
    for k in range(5): put(noise(.03,1800,8000)*np.exp(-T(.03)*90),13.5+i*.16+k*.06,.3)
# карусель
for i in range(6): put(whoosh(.42),16.5+i*.46,.26); put(sweep(620,380,.3)*np.hanning(int(.3*SR)),16.6+i*.46,.05)
# дно протирается
d=3.1;t=T(d); put(noise(d,2200,9000)*(t/d)*(.6+.4*np.sin(2*np.pi*23*t)),25.35,.22); put(sweep(500,1500,d)*(t/d)**2,25.35,.03)
for i in range(4): put(beep(),27.0+i*.33,.09)
d=1.9; put(noise(d,3000,11000)*np.sin(np.pi*T(d)/d),31.35,.06)
# кочка и полёт
put(boom(.9),37.2,.8); put(sweep(300,1100,.7)*np.hanning(int(.7*SR)),37.3,.13); put(sweep(1300,260,1.35)*np.linspace(.4,1,int(1.35*SR)),38.1,.09); put(boom(.7),39.56,.6); put(noise(.7,200,3500)*np.exp(-T(.7)*6),39.56,.6); put(clunk(),40.5,.4); put(squeak(),40.55,.2)
# телефон, перехват
for i in range(3): put(ding(1568,.08),45.7+i*.55,.08)
for i in range(6): put(ding(880,.05),48.4+i*.33,.09)
for i in range(7): put(beep(),50.55+i*.36,.11)
for i in range(4): put(noise(.3,900,5000)*np.hanning(int(.3*SR)),50.6+i*.35,.25)
put(pop(700),54.36,.5); put(ding(1046),54.45,.14); put(ding(1568),54.55,.16); put(ding(2093),54.65,.12); put(boom(.8),54.55,.3)
for i in range(5): put(ding(2600,.04),56.1+i*.3,.09)
for i in range(6): put(beep()*.8,57.6+i*.3,.07)
# ветер в лицо, потом обтекатель
d=4.2;t=T(d); put(noise(d,350,3200)*np.minimum(1,t/.8)*(.75+.25*np.sin(2*np.pi*9*t)),59.8,.40)
for i in range(14): put(noise(.07,120,700)*np.hanning(int(.07*SR)),60.9+i*.2,.3)
d=3.;put(noise(d,2500,9000)*np.sin(np.pi*T(d)/d),66.7,.07)
d=3.;put(sweep(300,900,d),68.2,.035)
put(squeak(),71.6,.25)
for i in range(5): put(clunk(),72.6+i*.24,.2)
# трамплин
d=1.2;put(sweep(200,700,d)*(T(d)/d),74.35,.1); put(boom(1.),75.55,.7); d=2.4;t=T(d);put(noise(d,300,2200)*np.sin(np.pi*t/d),75.6,.3); rumble(75.5,78.3,.22,.05,.5)
put(noise(.4,150,2500)*np.exp(-T(.4)*9),78.5,.8); put(boom(.5),78.52,.35); d=2.9;put(noise(d,300,1500)*np.sin(np.pi*T(d)/d),78.8,.10)
put(boom(.9),81.7,.75); put(noise(1.,200,4000)*np.exp(-T(1.)*4.5),81.7,.6); d=.8;put(sweep(500,180,d)*np.hanning(int(d*SR)),82.3,.05)
d=.5;put(noise(d,60,500)*(T(d)/d),84.55,.5); put(boom(.6),85.,.55); put(noise(.6,300,5000)*np.exp(-T(.6)*7),85.,.5)
put(clunk(),86.5,.12)
for i,f in enumerate((392,370,349,330)): t=T(.42 if i<3 else .9); put((np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*2*f*t)+.33*np.sin(2*np.pi*3*f*t))*np.minimum(1,t/.03)*np.exp(-t*(1.6 if i<3 else 2.2))*(1+.25*np.sin(2*np.pi*6*t)),87.15+i*.42,.10)
# музыка 126 bpm: бас, стаккато, ударные; замирает на провале двигателя и перед соседкой
B=60/126; sw=lambda f,d,n: sum(np.sin(2*np.pi*f*k*T(d))/k for k in range(1,n+1))
ch=[(57,60,64),(53,57,60),(48,52,55),(55,59,62)]; hz=lambda m: 440*2**((m-69)/12)
quiet=lambda x:(7.5<x<10.2)or(39.5<x<41)or(71.4<x<74.3)or x>83.2
n=int(83.2/B)
for b in range(n):
    x=b*B; c=ch[(b//4)%4]
    if quiet(x): continue
    k=T(.22); put(np.sin(2*np.pi*(110*np.exp(-k*28)+46)*k)*np.exp(-k*14),x,.75,mus)
    if b%2: put(noise(.16,900,8000)*np.exp(-T(.16)*26),x,.32,mus)
    for h in (0,.5): put(noise(.05,7000,15000)*np.exp(-T(.05)*80),x+h*B,.13,mus)
    for h in (0,.5,.75): d=.2; put(band(sw(hz(c[0]-12),d,6),40,700)*np.exp(-T(d)*9),x+h*B,.22,mus)
    for j,h in enumerate((.25,.5,.75) if b%2 else (0,.5)):
        d=.16; put(sw(hz(c[(b+j)%3]+12),d,4)*np.exp(-T(d)*20),x+h*B,.085,mus)
    if b%2==0:
        for h in (0,.25,.5,.75): put(ding(hz(c[(b//2+int(h*4))%3]+36),.07),x+h*B,.018,mus) # бубенчики
    if b>40 and b%4==3: put(sw(hz(c[2]+24),.3,2)*np.exp(-T(.3)*9),x+.5*B,.06,mus)
v=np.frombuffer(subprocess.run(f"ffmpeg -v error -i tts/voice_fit.wav -f f32le -ac 1 -ar {SR} -",shell=True,capture_output=True,check=True).stdout,np.float32).astype(float); vo=np.zeros(N); vo[:len(v)]=v[:N]
e=np.convolve(np.abs(vo[::48]),np.ones(180)/180,'same'); e=np.repeat(np.clip(e/.05,0,1),48)[:N]
out=vo*1.05+sfx*.5*(1-.38*e)+mus*.3*(1-.5*e)
out[-int(.25*SR):]*=np.linspace(1,0,int(.25*SR)); out=np.tanh(out*.95)*.97
(out*32767).astype('<i2').tofile('/tmp/mix.s16'); subprocess.run(f"ffmpeg -v error -y -f s16le -ar {SR} -ac 1 -i /tmp/mix.s16 -af loudnorm=I=-14:TP=-1.2:LRA=9 -ar {SR} -ac 2 mix.wav",shell=True,check=True)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); a=e>.5; print('голос',rms(vo[a]),'фон под голосом',rms((out-vo)[a]))
