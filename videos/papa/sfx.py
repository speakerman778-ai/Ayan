# Звук: python3 sfx.py ГОЛОС.wav ВЫХОД.wav — всё синтез, времена от реплик words.json
import numpy as np,sys,json,wave
R=48000;d=json.load(open('words.json'));D=d['DUR'];N=int(R*D);g=np.random.default_rng(11);o=np.zeros(N+R*3);T=np.arange(N)/R
ss=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((x-a)/(b-a),0,1))
def bp(x,a,b): F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);return np.fft.irfft(F/(1+(a/np.maximum(f,1))**4)/(1+(f/b)**4),len(x))
def nz(t,a,b): return bp(g.standard_normal(int(R*t)),a,b)
def add(x,at,k): i=max(0,int(at*R)); o[i:i+len(x)]+=x*k
X=lambda t:np.arange(int(R*t))/R
nrm=lambda x:x/(np.abs(x).max()+1e-9)
def thud(at,k,p=1): x=X(.35); add(np.sin(2*np.pi*(85*p*x+3*(1-np.exp(-x/.03))))*np.exp(-x/.08),at,.5*k); add(nrm(nz(.35,350,3600))*np.exp(-x/.022),at,.3*k)
def boom(at,k): x=X(2.2); add(np.sin(2*np.pi*np.cumsum(38+80*np.exp(-x/.09))/R)*np.exp(-x/.55)*np.minimum(1,x/.004),at,.6*k); add(nrm(nz(2.2,60,900))*np.exp(-x/.25),at,.25*k)
def pulse(at,k): x=X(.4); ph=2*np.pi*np.cumsum(46+100*np.exp(-x/.05))/R; add((np.sin(ph)+.35*np.sin(2*ph))*np.exp(-x/.12)*np.minimum(1,x/.004),at,k)
def heart(a,b,k0,k1,bpm=65):
    t=a
    while t<b: k=k0+(k1-k0)*(t-a)/(b-a); pulse(t,.34*k); pulse(t+.2,.20*k); t+=60/bpm
def pen(at,L,k): x=X(L); add(nrm(nz(L,1700,6500))*(.35+.65*np.abs(np.sin(2*np.pi*7*x+2*np.sin(9*x))))*np.sin(np.pi*x/L)**.4,at,.16*k)
def whoosh(at,L,k,a=250,b=2400,up=.5): x=X(L)/L; add(nrm(nz(L,a,b))*np.where(x<up,(x/up)**2,((1-x)/(1-up))**1.5),at,.20*k)
def step(at,k,h=0):
    for dt,q,f in ((0,1,1),(.1,.35,1.25)): x=X(.22); add((nz(.22,250 if not h else 700,2600 if not h else 4200)*np.exp(-x/(.022 if not h else .012))*.5+np.sin(2*np.pi*(105 if not h else 260)*f*x)*np.exp(-x/.03)*.5),at+dt,.30*k*q)
def tick(at,k): x=X(.05); add((np.sin(2*np.pi*2300*x)+.6*np.sin(2*np.pi*3700*x))*np.exp(-x/.006),at,.13*k); add(np.sin(2*np.pi*420*x)*np.exp(-x/.012),at,.10*k)
def pop(at,k,f=520): x=X(.09); add(np.sin(2*np.pi*(f*x+30*x*x*8))*np.exp(-x/.022),at,.16*k)
def mark(at,L,k): x=X(L); add(nrm(nz(L,900,4200))*np.sin(np.pi*x/L)**.7,at,.09*k)
def ding(at,k,F=(622,659,311)):
    x=X(2.4)
    for f in F: add(np.sin(2*np.pi*f*x+1.5*np.sin(2*np.pi*5*x))*np.exp(-x/.8)*np.minimum(1,x/.02),at,.05*k)
XX=d['X']
x0=lambda n,x=0:XX[n][0]+x
x1=lambda n,x=0:XX[n][1]+x
def bell(at,k,L=.55):   # дверной звонок: дребезг
    x=X(L+.5); q=(.6+.4*np.sign(np.sin(2*np.pi*27*x)))*np.where(x<L,1,np.exp(-(x-L)/.10))*np.minimum(1,x/.004); add(sum(a*np.sin(2*np.pi*f*x) for f,a in ((1180,1),(2090,.6),(3170,.4),(4410,.2)))*q,at,.10*k)
def buzz(at,L,k): x=X(L); add((np.sin(2*np.pi*158*x)+.5*np.sin(2*np.pi*316*x)+.3*np.sign(np.sin(2*np.pi*79*x)))*np.minimum(1,np.minimum(x,L-x)/.02),at,.085*k)
def paper(at,L,k): x=X(L); add(nrm(nz(L,1500,8000))*np.sin(np.pi*x/L)**1.3*(.6+.4*np.sin(2*np.pi*31*x)),at,.13*k)
def riser(at,L,k): x=X(L); add(np.sin(2*np.pi*np.cumsum(70+130*(x/L)**2)/R)*(x/L)**2*np.minimum(1,(L-x)/.02),at,.13*k); add(nrm(nz(L,300,2500))*(x/L)**3*np.minimum(1,(L-x)/.02),at,.10*k)
def note(at,f,k,L=2.6): x=X(L); add(sum(a*np.sin(2*np.pi*f*h*x) for h,a in ((1,1),(2,.35),(3,.12),(4.02,.06)))*np.exp(-x/(.28*L))*np.minimum(1,x/.004),at,.075*k)
def creak(at,L,k): x=X(L); f=150+90*np.sin(2*np.pi*.9*x)+30*np.sin(2*np.pi*4.3*x); add(np.sign(np.sin(2*np.pi*np.cumsum(f)/R))*(.3+.7*(np.sin(2*np.pi*19*x)>0))*np.sin(np.pi*x/L)**.6*.4,at,.05*k)
# --- гул, холодильник, часы
for f,a in ((55,1),(82.5,.5),(110,.45),(164.8,.22)): o[:N]+=.022*a*np.sin(2*np.pi*f*T+a*9)*(1+.15*np.sin(2*np.pi*.09*T+a))
ten=.35*ss(x0('s3'),x0('w2'),T)+.35*ss(x0('a3'),x0('b3'),T)+.5*ss(x0('v2'),x0('e1'),T); o[:N]+=.017*ten*(np.sin(2*np.pi*58.3*T)+.5*np.sin(2*np.pi*116.9*T+np.sin(.7*T)))
for q in np.arange(.5,x0('e1',-3),1): tick(q,.35 if int(q)%2 else .5)
# --- музыка: редкое пианино, ля минор; к финалу выше и чаще
P=[(220,261.6,329.6),(174.6,220,261.6),(146.8,220,293.7),(164.8,207.7,246.9)];t=.1;i=0
while t<x0('e1',-3.2):
    c=P[(i//4)%4]; note(t,c[(0,1,2,1)[i%4]]*(1 if i%8<4 else 2),.55 if i%4 else .8); note(t,c[0]/2,.45 if i%4==0 else 0); t+=.95 if t<x0('b1') else .72; i+=1
# --- начало
buzz(.0,.18,1);buzz(.26,.18,1);ding(.1,.6,(622,784));boom(x1('p1',.05),.45);tick(x0('d1',-.35),1.6);boom(x1('d2',.1),.6);whoosh(x0('d1',1.1),.4,.5)
for n in('q3','q5'): whoosh(x0(n,-.2),.35,.5)
for q in range(3): pop(x0('q3',1.45+.38*q),.7,430+60*q)
for q in range(6): pop(x0('q4',-.05+.18*q),.7,520+40*q)
thud(x0('q4',1.05),.7)
for n in('d3','d4','d5'): tick(x0(n,-.15),1.3)
tick(x0('d3',1.35+.65),1.8);thud(x0('d3',1.35+.66),.45,2);mark(x0('d4',1.75),.3,1.6);pop(x0('d4',1.85),1,640);whoosh(x0('d5',-.3),.4,.6)
x=X(1.0);add(nrm(nz(1.0,500,5000))*np.exp(-x/.18),x0('s3',1.22),.07);boom(x0('s3',1.35),.45)
# --- календари
for q in range(10): paper(x0('w2',.02+.165*q),.15,.7)
boom(x0('w2',1.75),.5)
for q in range(10): paper(x0('b2',.05+.13*q),.14,.7)
boom(x0('b2',1.4),.7)
# --- телефон и QuicVPN
for q in range(14): tick(x0('n1',.05+.115*q),.45)
for q in(0,.16): x=X(.14);add(np.sign(np.sin(2*np.pi*170*x))*np.minimum(1,(.14-x)/.02),x0('n2',.24)+q,.05)
K2=x0('n3',.63);tick(K2,1.8)
for q,f in((0,523),(.09,784),(.18,1047)): x=X(.6);add(np.sin(2*np.pi*f*x)*np.exp(-x/.16),K2+.05+q,.075)
whoosh(x0('n4',-.05),.5,.6,500,4000);pop(x0('n4',.4),.8,700);boom(x0('a1'),.45);whoosh(x0('a2',-.1),.5,.7)
mark(x0('a3',1.23),.42,1.8);boom(x0('a3',2.15),.9);whoosh(x0('b1',-.1),.5,.7);thud(x0('b1',1.06),1.5,.8);boom(x0('b1',1.07),.5)
# --- улица: снег, ветер
L=x0('c1')-x0('b3');add(nrm(nz(L,150,900))*np.sin(np.pi*X(L)/L)**.5,x0('b3',-.2),.06)
for q in range(5): step(x0('b3',-.1)+.65*q,.8,1);paper(x0('b3',-.1)+.65*q,.2,.45)
whoosh(x0('c1',-.2),.35,.5)
for q in range(2): thud(x0('c2',.05+.5*q),.5,1.3)
whoosh(x0('c3',.05),.35,.6)
for q in range(5): paper(x0('c5',-.1+.30*q),.14,.8)
# --- открытка
paper(x0('c9',-.1),.35,1.2);whoosh(x0('c9',.8),.55,.9);ding(x0('c9',1.4),.8,(311,329.6))
for a,b in(('v1',.0),('v1',.6),('v1',1.05),('v2',.0),('v2',.5)): pen(x0(a,b),.45,1.0)
boom(x1('v2',.35),1.0);heart(x1('v2',.5),x0('e1',-3.3),.6,.9)
# --- звонок
B0=x1('c11',.75);bell(B0,1.2);bell(B0+.62,1.2);boom(B0,.5);bell(x0('e1',.0),.55);riser(x0('e1',.2),x0('e2',.9)-x0('e1',.2),.7)
for q in range(7): step(x0('e2',-.30+.33*q),.9)
heart(x0('e2',.4),x0('f1'),.8,1.1,84);boom(x0('e3',-.1),.6);tick(x0('e5',.0),1.1);thud(x0('e6',-.1),.6);boom(x0('e6',-.05),.5);whoosh(x0('e6',.95),.35,.5)
riser(x0('m2',.4),x1('m2',.92)-x0('m2',.4),.6);tick(x1('m2',.92),2.2);tick(x1('m2',1.04),2.2);thud(x1('m2',1.05),1.0,1.9);boom(x1('m2',1.07),.8)
F=x0('f1',-.1)
for q in(0,.95,1.9): buzz(F+q,.5,1.3)
ding(x0('f1',1.0),.9,(622,784));boom(x0('f2',.0),.7);heart(x0('f2'),x0('d6',-.2),.8,1.0,72);tick(x0('d6',-.3),1.7);ding(x0('f3',.2),.7,(311,329.6))
# --- дверь открывается, обрыв
heart(x0('d6',.7),x1('d7',.5),.8,1.3,66);tick(x0('d7',-.32),1.6);creak(x0('d7',-.25),2.0,1.3);boom(x1('d7',.5),1.2);riser(x1('d7',.6),D-x1('d7',.6)-.35,1.0);o[int((D-.35)*R):]*=0
ding(D-.0,0)

o=o[:N]; o[:]=np.tanh(o*1.5)/1.5
w=wave.open(sys.argv[1]); v=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768; v=np.pad(v,(0,max(0,N-len(v))))[:N]
r=lambda x:np.sqrt(np.mean(x[np.abs(x)>.01]**2))
v=v*(.13/r(v)); en=np.convolve(np.abs(v)[::480],np.ones(25)/25,'same'); en=np.interp(np.arange(N),np.arange(len(en))*480,en); duck=1-.45*np.clip(en/.05,0,1)
m=v+o*duck*.95; m[-int(.05*R):]*=np.linspace(1,0,int(.05*R)); m*=.9/np.abs(m).max()
print('голос',round(20*np.log10(r(v)),1),'эффекты',round(20*np.log10(np.sqrt(np.mean((o*duck)**2))),1))
with wave.open(sys.argv[2],'wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(R);f.writeframes((m*32767).astype('<i2').tobytes())
