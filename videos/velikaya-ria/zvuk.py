# python3 zvuk.py выход.wav — шумы и музыка по таймингу голоса, поверх audio/dialog.mp3 (исходное время, без ускорения)
import numpy as np,json,subprocess,sys,os
R=44100;H=os.path.dirname(os.path.abspath(__file__));N=int(134.95*R);rg=np.random.default_rng(5)
TL={m['id']:m for m in json.load(open(H+'/audio/timeline.json'))};w=lambda i,k:TL[i]['words'][k][1]
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',H+'/audio/dialog.mp3','-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout,np.float32)[:N];v=np.pad(v,(0,N-len(v)))
fx=np.zeros((N,2));mu=np.zeros((N,2))
def put(b,t,s,g=1,p=0):
    i=int(t*R);
    if i<0:s=s[-i:];i=0
    n=min(len(s),N-i)
    if n>0:b[i:i+n,0]+=s[:n]*g*(1-max(0,p)*.7);b[i:i+n,1]+=s[:n]*g*(1+min(0,p)*.7)
T=lambda d:np.arange(int(d*R))/R
def filt(x,lo,hi):# полоса через спектр
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);X*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4);return np.fft.irfft(X,len(x))
nz=lambda d,lo,hi:(lambda x:x/(np.abs(x).max()+1e-9))(filt(rg.standard_normal(int(d*R)),lo,hi))
swp=lambda f0,f1,d,k=1:np.sin(2*np.pi*np.cumsum(f0+(f1-f0)*(T(d)/d)**k)/R)
env=lambda d,a,r:np.minimum(1,T(d)/a)*np.exp(-np.maximum(0,T(d)-a)/r)
def whoosh(d=.32,hi=3500):t=T(d)/d;return nz(d,350,hi)*np.sin(np.pi*t)**2*.8
def thump(f=95,d=.32):return swp(f*1.8,f*.55,d,.4)*env(d,.003,.08)+nz(d,100,900)*env(d,.002,.03)*.4
def splash(d=.7):return nz(d,700,6000)*env(d,.01,.16)*.6+sum(np.pad(swp(300+900*rg.random(),900+900*rg.random(),.05)*env(.05,.005,.02),(int(o*R),int(d*R)-int(o*R)-int(.05*R)))*.25 for o in rg.random(9)*(d-.1))
def chime(b=880,d=1.1):return sum(np.sin(2*np.pi*b*q*T(d))*env(d,.01,.35/(i+1))*.5/(i+1) for i,q in enumerate([1,1.498,2.01,3.02]))
def pop(f=520):return swp(f,f*2.1,.09)*env(.09,.004,.035)
def poof():return nz(.35,200,2600)*env(.35,.01,.09)*.7+np.pad(pop(300),(0,int(.35*R)-int(.09*R)))*.5
def horn(f=392,d=.6):t=T(d);return np.tanh(2*sum(np.sin(2*np.pi*f*k*q*t)/k for k in(1,2,3,4)for q in(1,1.26)))*np.minimum(1,np.minimum(t/.02,(d-t)/.05))*.35
def growl(d):t=T(d);a=.55+.45*np.sin(2*np.pi*27*t+2*np.sin(2*np.pi*3*t));return np.tanh(1.8*(nz(d,70,420)*a+.4*np.sin(2*np.pi*62*t)*a))*np.sin(np.pi*np.clip(t/d,0,1))**.4*.6
def bark(f=760):d=.14;return np.tanh(3*swp(f*.8,f*1.35,d)*np.sin(np.pi*T(d)/d)**.6+.6*nz(d,900,3500)*env(d,.01,.04))*np.sin(np.pi*T(d)/d)**.5*.6
def coo():d=.42;t=T(d);return np.sin(2*np.pi*(330+55*np.sin(2*np.pi*14*t))*t*.98)*np.sin(np.pi*t/d)*.5
def brake(d=.75):t=T(d);return (np.sin(2*np.pi*np.cumsum(1500-500*t/d+30*np.sin(2*np.pi*60*t))/R)*.35+nz(d,1100,5200)*.5)*np.sin(np.pi*t/d)**.7*.6
def step(f=130):return thump(f,.1)*.5+nz(.1,1200,5000)*env(.1,.002,.012)*.4
def splat(d=.12):return nz(d,900,5000)*env(d,.004,.03)*.7
def yawn():d=1.0;t=T(d);f=130+70*np.sin(np.pi*t/d);x=np.sin(2*np.pi*np.cumsum(f)/R);return (np.tanh(2*x)*.5+nz(d,200,1200)*.35)*np.sin(np.pi*t/d)**.8*.7
def fall(n,d):x=np.zeros(int((d+.4)*R));[x.__iadd__(np.pad(chime(300+400*rg.random(),.18)*.5+thump(140,.18)*.5,(int(i*d/n*R),len(x)-int(i*d/n*R)-int(.18*R)))*.4) for i in range(n)];return x
def pl(t,s,g=.3,p=0):put(fx,t,s,g,p)
hc=lambda t,g=.12:pl(t,chime(988),g)
# --- шумы ---
pl(0,thump(80,.45),.75);pl(0,splash(.9),.4);pl(0,whoosh(.3),.3);pl(.52,thump(110),.35);pl(.85,thump(320,.2),.18,.3)
for t in(1.12,2.76):pl(t-.12,whoosh(.26),.2)
pl(2.85,whoosh(.2),.18);pl(4.3,nz(.35,500,7000)*np.sin(np.linspace(0,60,int(.35*R))),.16);pl(4.36,swp(1400,200,.35)*env(.35,.05,.2),.12)
s=w('sbila',6)-.02
for i in range(6):pl(s-.17-i*.25,step(),.22)
pl(s,thump(80,.4),.6);pl(s,splash(),.35);pl(s+.45,thump(110),.3)
for i in range(4):pl(7.4+i*.42,pop(900+rg.random()*300),.07)
hc(w('napal',1));pl(11.35,whoosh(.3),.22);pl(w('demon',0)-.05,thump(90),.3);k=w('demon',1)-.04;pl(k,thump(55,.6),.65);hc(k,.2);pl(k,growl(.8),.18)
d5=w('drakon',6)-.08;d9=w('drakon',8)-.05;pl(13.85,whoosh(.35),.25);pl(13.98,thump(60,.5),.5);pl(d5+.05,fall(12,1.0),.3);pl(d5-.1,whoosh(),.2);pl(d9+.12,thump(120),.45);pl(d9+.25,pop(400),.16)
r6=w('rozhki',6);r8=w('rozhki',8)-.08;pl(18.85,whoosh(.25),.16);hc(r6-.05,.2)
for i in range(3):pl(r8+i*(24.2-r8)/3-.08,whoosh(.2),.17);hc(r8+i*(24.2-r8)/3,.09)
pl(24.2,thump(100),.5);pl(24.25,poof(),.2)
for i in range(6):pl(24.4+i*.25,step(),.22)
m7=w('mesyac',7)-.08;pl(m7-.08,whoosh(),.16)
for i in range(14):pl(m7+.05+i*.054,nz(.03,2000,7000)*env(.03,.001,.008),.09)
for i in range(1):pl(m7+.85,nz(.55,90,500)*np.sin(np.linspace(0,np.pi,int(.55*R))),.12)
pl(w('bulka',1),poof(),.32);pl(29.98,whoosh(.2),.12);hc(w('golub1',0),.16);pl(33.6,coo(),.22);pl(34.5,chime(700,.5),.05);z=w('pizza',2)-.06;pl(z+.32,poof(),.32)
for i in(0,1):pl(37.0+i*.16,whoosh(.25),.14,-.6+1.2*i);pl(37.3+i*.16,thump(220,.15),.2);
pl(37.65,coo(),.14);hc(w('golub2',0),.14);pl(38.55,whoosh(.18),.16);pl(38.72,pop(600),.12);hc(w('krov',0),.16)
for i in range(7):pl(42.72+i*.425,step(150),.16)
s4=w('sobak',4)-.06;s5=w('sobak',5);pl(s4+.02,bark(1100),.3);pl(s5+.03,whoosh(.3),.3);pl(s5+.42,thump(120),.35);hc(46.6);pl(49.9,whoosh(.2),.1);pl(w('botinok',3)+.3,step(),.2);pl(w('botinok',3)+.55,step(),.2);pl(54.4,bark(1150),.4);pl(54.62,bark(1050),.34)
pl(55.02,chime(1046,.8),.12);pl(55.12,chime(1318,.8),.12);pl(55.22,chime(1568,1),.12);pl(55.8,thump(110),.35);t5=w('tort',5)-.06;pl(t5+.4,poof(),.4);pl(58.15,thump(60,.5),.3);hc(60.85,.16);pl(62.72,whoosh(.2),.3);pl(62.9,thump(70,.4),.5);pl(63.4,whoosh(.2),.15)
u5=w('uhodi',5);pl(u5+.35,thump(55,.8),.3)
for i in range(4):pl(68.95+i*.24,step(110),.2)
dv=w('dver',1)+.1;pl(dv,thump(62,.6),.9);pl(dv,nz(.3,150,2500)*env(.3,.002,.05),.4)
for i in range(1,5):pl(71.9+i*.6,nz(.03,2500,6000)*env(.03,.001,.006),.09)
pl(75.5,nz(.35,300,1800)*np.sin(np.linspace(0,np.pi,int(.35*R))),.16)
for i,t in enumerate((4,6,8)):pl(w('polov',t)-.02,chime([523,659,784][i],1.6),.13)
pl(w('polov',12),nz(.25,1500,7000)*env(.25,.03,.08),.12);pl(86.5,whoosh(.4),.2)
# дождь
n=int((133.62-86.62)*R);rn=nz(n/R,900,7500);rn=rn/np.sqrt(np.mean(rn**2))*.02;rn*=np.minimum(1,np.minimum(np.arange(n)/R/.4,(n-np.arange(n))/R/1.2));lvl=np.interp(86.62+np.arange(n)/R,[86,104.5,106,133],[1,1,.6,.6]);put(fx,86.62,rn*lvl,1,-.3);put(fx,86.62,np.roll(rn,9001)*lvl,1,.3)
for i in range(7):pl(86.7+i*.273,splat(),.26);pl(86.7+i*.273,step(120),.16)
pl(89.0,splat(.2),.25);pl(89.45,growl(1.5),.5);pl(91.0,growl(.95),.6);pl(92.0,growl(1.6),.32)
v5=w('vdrug',4)-.12;pl(v5-.3,whoosh(.4),.4);pl(v5+.12,thump(70,.45),.7);pl(v5+.12,splash(.4),.2)
for i in range(26):pl(94.6+i*.09,nz(.03,1200,4500)*env(.03,.001,.008),.1)
pl(98.62,whoosh(.2),.12);pl(w('netrogai',4)+.55,growl(.7),.14);pl(w('zevnul',1)-.1,yawn(),.5);z3=w('zevnul',3)
for i in range(6):pl(z3+.1+i*.28,step(80),.22*(1-i*.12))
pl(108.05,thump(58,.35),.18);pl(108.5,thump(58,.35),.14)# сердце
for i in range(4):pl(109.5+i*.62,thump(56,.25),.14);pl(109.66+i*.62,thump(50,.25),.09)
pl(112.2,whoosh(.2),.14);h5=w('ha',5);hc(h5,.25);pl(h5,swp(300,1200,.5)*env(.5,.2,.15),.08);k=w('mashiny',2)-.03;pl(k,chime(988,1.8),.4);pl(k,chime(1318,1.8),.25);pl(k,thump(48,.9),.8);pl(k-.35,whoosh(.4,6000),.35)
m5=w('mashiny',5)-.1;pl(m5-.15,brake(),.4,-.7);pl(m5+.08,brake(.8),.4,.7);pl(m5+.3,brake(.7),.3,.7);pl(m5+.75,horn(392,.28),.3,-.6);pl(m5+1.05,horn(330,.45),.32,.6);pl(m5+1.5,horn(440,.2),.25,.4)
pl(w('krasny',2),chime(1174,.5),.1);pl(122.2,whoosh(.2),.1);hc(w('sporim',5),.14);pl(w('sporim',5)-.1,whoosh(.2),.2);pl(128.4,whoosh(.2),.16);pl(128.52,thump(160,.18),.6);pl(128.53,chime(784,1.4),.2)
for i in range(6):pl(130.05+i*.42,splat(),.14)
pl(133.6,thump(55,.8),.8);pl(133.6,chime(988,1.2),.25);pl(133.97,pop(700),.15)
# --- музыка ---
hz=lambda n:440*2**((n-69)/12)
def pluck(n,d=.35):t=T(d);return (np.sin(2*np.pi*hz(n)*t)+.4*np.sin(4*np.pi*hz(n)*t)*np.exp(-t*14))*np.exp(-t*11)*np.minimum(1,t/.003)
def piano(n,d=1.8):t=T(d);return sum(np.sin(2*np.pi*hz(n)*k*t*(1+.0003*k*k))*np.exp(-t*(1.6+k*.9))/k**1.4 for k in range(1,6))*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.05)
def pad(n,d):t=T(d);return sum(np.sin(2*np.pi*hz(n)*q*t) for q in(.998,1.002))*np.minimum(1,np.minimum(t/.5,(d-t)/.5))*.5
kick=swp(130,42,.22,.4)*env(.22,.002,.07);hat=nz(.05,6000,14000)*env(.05,.001,.012);sn=nz(.16,900,6000)*env(.16,.002,.045)
def groove(a,b,bpm,ch,mel,g=1,dr=1):
    q=60/bpm;i=0;t=a
    while t<b-.02:
        c=ch[(i//8)%len(ch)];st=i%8
        if st==0:put(mu,t,pluck(c[0]-12,.6),.2*g)
        if st==4:put(mu,t,pluck(c[0]-5,.5),.16*g)
        if st in(2,6):[put(mu,t,pluck(n,.22),.07*g,(-.3,.3,0)[j%3]) for j,n in enumerate(c[1:])]
        m=mel[i%len(mel)]
        if m is not None:put(mu,t,pluck(c[1+m%3]+12*(1+m//3),.4),.085*g,.25)
        if dr:
            if st in(0,5):put(mu,t,kick,.3*g)
            if st==4:put(mu,t,sn,.09*g)
            put(mu,t+(.02 if i%2 else 0),hat,.035*g)
        i+=1;t=a+i*q/2
Q=None;A=[(57,60,64,67),(53,57,60,64),(48,55,60,64),(55,59,62,67)];Bm=[(48,55,60,64),(57,60,64,67),(53,57,60,65),(55,59,62,67)]
groove(0,4.3,132,A,[0,Q,2,1,Q,3,2,Q]);groove(7.2,11.4,112,Bm,[0,Q,1,Q,2,Q,1,0]);groove(11.45,24.1,126,A,[0,1,2,3,Q,2,1,Q,3,Q,2,Q,1,2,0,Q],1.05)
groove(24.2,42.5,108,Bm,[0,Q,2,Q,1,Q,Q,3,Q,2,Q,1,0,Q,Q,Q]);groove(42.6,54.2,116,Bm,[2,Q,1,Q,0,Q,1,2,3,Q,Q,2,1,Q,Q,Q]);groove(55.0,58.05,120,Bm,[3,2,3,4,3,2,1,0])
def soft(a,b,step,ch,g=1,arp=1):
    i=0
    while a+i*step<b-.3:
        c=ch[i%len(ch)];t=a+i*step;d=min(step+.5,b-t+.3);[put(mu,t,pad(n,d),.028*g,(-.4,.4,0,.2)[j%4]) for j,n in enumerate(c)]
        if arp:[put(mu,t+k*step/4,piano(n+12,min(2,b-t-k*step/4+.4)),.075*g,.15*(-1)**k) for k,n in enumerate((c[1],c[2],c[3],c[2])) if b-t-k*step/4>.2]
        i+=1
D=[(45,57,60,64),(41,53,57,60),(48,55,60,64),(43,55,59,62)]
soft(64.4,72.4,2.0,D,.9);soft(73.6,86.4,2.1,[(41,57,60,64),(43,55,59,62),(45,57,60,64),(48,55,60,67)],1.15)
for t in np.arange(86.7,92,.36):put(mu,t,pluck(33,.3),.22);put(mu,t+.18,pluck(33,.2),.12)
[put(mu,86.6,pad(n,16),.05) for n in(33,40,45,46)];soft(104.9,115.5,2.2,[(41,57,60,64),(48,55,60,64),(43,55,59,62),(45,57,60,64)],1.1)
[put(mu,k,pad(n,5.6),.07) for n in(41,53,57,60,64,67)];groove(119.8,128.0,112,Bm,[0,Q,2,Q,3,Q,2,1,Q,1,Q,2,Q,0,Q,Q],.8);groove(128.55,133.5,112,[(53,57,60,65),(55,59,62,67),(48,55,60,64)],[2,3,4,Q,3,Q,2,Q],1.05);[put(mu,133.6,piano(n,1.3),.14) for n in(48,55,60,64,72)]
# --- сведение: музыка уходит под голос ---
e=np.abs(v);c=np.cumsum(np.pad(e,(1,0)));ww=int(.12*R);e=(c[np.minimum(np.arange(N)+ww,N)]-c[np.maximum(np.arange(N)-ww,0)])/(2*ww);on=np.clip(e/.02,0,1);duck=1-.5*on
m=v[:,None]*1.0+mu*(duck[:,None])*.62+fx*(1-.25*on)[:,None]*.9;m=np.tanh(m*1.05)/np.tanh(1.05)
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','2','-i','-','-c:a','pcm_s16le',sys.argv[1]],stdin=subprocess.PIPE);p.communicate(m.astype(np.float32).tobytes())
db=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-9);print('голос %.1f музыка %.1f шумы %.1f дБ'%(db(v[on>.5]),db(mu*.62),db(fx)))
