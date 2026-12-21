"""Голос + синтезированные SFX и музыка -> public/mix.wav. Все моменты совпадают с SNAP/SHOTS в src/film.js"""
import numpy as np, subprocess, re
SR=48000; DUR=82; N=SR*DUR; rng=np.random.default_rng(7)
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
src=open('src/film.js').read()
SN={k:float(v) for k,v in re.findall(r"(\w+): ([\d.]+)",re.search(r"SNAP = \{(.*?)\}",src).group(1))}
cuts=[float(x) for x in re.findall(r"^  \[([\d.]+), '",src,re.M)]
for k,s in SN.items(): put(holo(),s-.85,.085); put(clunk(),s-.01,.62 if k not in('plug','belt','kettle') else .42)
for c in cuts[1:]: put(whoosh(),c-.17,.11)
# двигатель
rumble(0,1.45,.34,.02,.1); rumble(5.45,7.05,.5,.05,.7); rumble(12.1,14.6,.6,.3,.2); rumble(14.4,30.1,.17); rumble(32.95,33.9,.4,.05,.1); rumble(34.05,37.6,.2); rumble(37.4,66.5,.055,.4,.3); rumble(69.95,74.15,.4,.2,.25)
put(pop(300),5.4,.6); put(boom(),5.9,.75); put(sweep(300,2600,1.0,.8)*np.linspace(1,0,int(SR*1.0))**1.5,5.95,.16); put(splash(),5.95,.35)
put(clunk(),7.76,.45); put(squeak(),7.95,.22)
rumble(14.45,18.1,.3,.1,.2,500,2600) # ветер
for i in range(12): put(splash(.25),14.7+i*.22,.12)
for i in range(6): put(whoosh(.36),22.35+i*.37,.3)
for i in range(5): put(sweep(520,300,.22)*np.hanning(int(.22*SR)),23.6+i*.24,.07)
put(sweep(180,240,.5)*np.hanning(int(.5*SR)),27.0,.1); put(sweep(240,180,.5)*np.hanning(int(.5*SR)),27.7,.1)
for i in range(5): put(beep(),29.55+i*.2,.09)
for i in range(4): put(noise(.12,60,900)*np.hanning(int(.12*SR)),29.95+i*.13,.35)
put(boom(.9),33.95,.6); put(noise(1,1500,9000)*np.exp(-T(1)*4),33.95,.22)
d=3.3;t=T(d);put(noise(d,1200,6500)*np.minimum(1,t/.3)*(.7+.3*np.sin(2*np.pi*7*t)),37.6,.16);put(pop(240),40.96,.7)
for i in range(6): put(beep(),38.5+i*.38,.06)
put(noise(.7,3000,11000)*np.exp(-T(.7)*5),42.36,.2)
for i in range(18): put(pop(420+rng.random()*900),42.95+i*.17+rng.random()*.05,.16)
for i in range(14): put(pop(700-i*28),47.05+i*.075,.25)
put(noise(.12,900,5000)*np.hanning(int(.12*SR)),48.8,.3)
d=2.9;t=T(d);put(noise(d,3500,12000)*(t/d),50.0,.1); put(noise(1.2,3500,12000)*np.exp(-T(1.2)*3),52.96,.16)
for i in range(4): put(beep(),51.2+i*.28,.07)
put(sweep(700,60,.75)*np.linspace(1,0,int(.75*SR)),55.75,.2)
for i in range(3): put(clunk(),57.5+i*.17,.2)
put(ding(1046),58.6,.12); put(ding(1568),58.7,.12)
t=T(.75); put((np.sin(2*np.pi*2350*t+4*np.sin(2*np.pi*7*t))+.4*noise(.75,2000,8000))*np.minimum(1,t/.25)*np.minimum(1,(.75-t)/.1),60.28,.075)
for i in range(7): put(whoosh(.4),60.9+i*.24,.22)
for i in range(12): put(ding(2200+rng.random()*1500,.05),64.05+i*.1+rng.random()*.03,.12); put(noise(.12,1500,9000)*np.exp(-T(.12)*40),64.05+i*.1,.2)
for i in range(7): put(ding(2200+rng.random()*1500,.05),65.3+i*.16,.07)
put(noise(.35,150,2200)*np.exp(-T(.35)*11),67.75,.55); d=.95; put(sweep(980,240,d)*np.sin(np.pi*T(d)/d)**.5*(1+.3*np.sin(2*np.pi*8*T(d)))*.7,68.15,.13)
put(whoosh(.7),70.0,.3); put(noise(.5,2500,9000)*np.exp(-T(.5)*7),71.9,.2)
put(boom(1.),74.2,.8); put(ding(1318),74.45,.1)
t=T(.6); put(np.sin(2*np.pi*np.cumsum(260+90*np.sin(2*np.pi*3*t)+60*np.sign(np.sin(2*np.pi*31*t)))/SR)*np.sin(np.pi*t/.6),75.25,.1) # скрип
d=6.4;t=T(d);put(noise(d,700,5000)*np.minimum(1,t/.4)*np.minimum(1,(d-t)/.3)*(.75+.25*np.sin(2*np.pi*13*t)),75.4,.07)
t=T(.5); put(np.sin(2*np.pi*np.cumsum(210+70*np.sin(2*np.pi*4*t)+50*np.sign(np.sin(2*np.pi*27*t)))/SR)*np.sin(np.pi*t/.5),76.85,.13); put(clunk(),77.3,.6); put(boom(.6),77.35,.3)
for i in range(5): put(whoosh(.2),78.55+i*.37,.2)
put(squeak(),81.0,.3); put(pop(300),80.95,.3)
# музыка 126 bpm: бас, стаккато, ударные; замирает на провале двигателя и перед соседкой
B=60/126; sw=lambda f,d,n: sum(np.sin(2*np.pi*f*k*T(d))/k for k in range(1,n+1))
ch=[(57,60,64),(53,57,60),(48,52,55),(55,59,62)]; hz=lambda m: 440*2**((m-69)/12)
quiet=lambda x:(5.9<x<8.3)or(76.5<x<78.4)or x>80.7
n=int(80.7/B)
for b in range(n):
    x=b*B; c=ch[(b//4)%4]
    if quiet(x): continue
    k=T(.22); put(np.sin(2*np.pi*(110*np.exp(-k*28)+46)*k)*np.exp(-k*14),x,.75,mus)
    if b%2: put(noise(.16,900,8000)*np.exp(-T(.16)*26),x,.32,mus)
    for h in (0,.5): put(noise(.05,7000,15000)*np.exp(-T(.05)*80),x+h*B,.13,mus)
    for h in (0,.5,.75): d=.2; put(band(sw(hz(c[0]-12),d,6),40,700)*np.exp(-T(d)*9),x+h*B,.22,mus)
    for j,h in enumerate((.25,.5,.75) if b%2 else (0,.5)):
        d=.16; put(sw(hz(c[(b+j)%3]+12),d,4)*np.exp(-T(d)*20),x+h*B,.085,mus)
    if b>66 and b%4==3: put(sw(hz(c[2]+24),.3,2)*np.exp(-T(.3)*9),x+.5*B,.06,mus)
v=np.frombuffer(subprocess.run(f"ffmpeg -v error -i tts/voice_fit.wav -f f32le -ac 1 -ar {SR} -",shell=True,capture_output=True,check=True).stdout,np.float32).astype(float); vo=np.zeros(N); vo[:len(v)]=v[:N]
e=np.convolve(np.abs(vo[::48]),np.ones(180)/180,'same'); e=np.repeat(np.clip(e/.05,0,1),48)[:N]
out=vo*1.05+sfx*.5*(1-.38*e)+mus*.3*(1-.5*e)
out[-int(.25*SR):]*=np.linspace(1,0,int(.25*SR)); out=np.tanh(out*.95)*.97
(out*32767).astype('<i2').tofile('/tmp/mix.s16'); subprocess.run(f"ffmpeg -v error -y -f s16le -ar {SR} -ac 1 -i /tmp/mix.s16 -af loudnorm=I=-14:TP=-1.2:LRA=9 -ar {SR} -ac 2 public/mix.wav",shell=True,check=True)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); a=e>.5; print('голос',rms(vo[a]),'фон под голосом',rms((out-vo)[a]))
