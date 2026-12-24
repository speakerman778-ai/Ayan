# Звук серии 1: python3 sfx_film.py ГОЛОС.wav ВЫХОД.wav — всё синтез, времена от фраз words.json
import numpy as np,sys,json,wave
R=48000;d=json.load(open('words.json'));S=d['S'];D=d['DUR'];N=int(R*D);g=np.random.default_rng(11);o=np.zeros(N+R*3);T=np.arange(N)/R
XX=d['X'];BB=d['B'];x0=lambda n,x=0:XX[n][0]+x
s=lambda i,x=0:S[i][0]+x
e=lambda i,x=0:S[i][1]+x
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
def rip(at,L,k): x=X(L); add(nrm(nz(L,120,1500))*(x/L)**1.5*np.minimum(1,(L-x)/.02),at,.24*k); add(np.sin(2*np.pi*(58*x+6*np.sin(2*np.pi*13*x)))*(x/L)**2*np.minimum(1,(L-x)/.02),at,.16*k)
def glitch(at,L,k):
    t=0
    while t<L: q=.02+.05*g.random(); x=X(q); add(np.sign(np.sin(2*np.pi*(90+900*g.random())*x))*nrm(nz(q,300,6000)),at+t,.07*k); t+=q*(1+g.random())
def step(at,k,h=0):
    for dt,q,f in ((0,1,1),(.1,.35,1.25)): x=X(.22); add((nz(.22,250 if not h else 700,2600 if not h else 4200)*np.exp(-x/(.022 if not h else .012))*.5+np.sin(2*np.pi*(105 if not h else 260)*f*x)*np.exp(-x/.03)*.5),at+dt,.30*k*q)
def tick(at,k): x=X(.05); add((np.sin(2*np.pi*2300*x)+.6*np.sin(2*np.pi*3700*x))*np.exp(-x/.006),at,.13*k); add(np.sin(2*np.pi*420*x)*np.exp(-x/.012),at,.10*k)
def pop(at,k,f=520): x=X(.09); add(np.sin(2*np.pi*(f*x+30*x*x*8))*np.exp(-x/.022),at,.16*k)
def mark(at,L,k): x=X(L); add(nrm(nz(L,900,4200))*np.sin(np.pi*x/L)**.7,at,.09*k)
def ding(at,k,F=(622,659,311)):
    x=X(2.4)
    for f in F: add(np.sin(2*np.pi*f*x+1.5*np.sin(2*np.pi*5*x))*np.exp(-x/.8)*np.minimum(1,x/.02),at,.05*k)
# --- гул и лампа
for f,a in ((55,1),(82.5,.5),(110,.45),(165,.22)): o[:N]+=.026*a*np.sin(2*np.pi*f*T+a*9)*(1+.15*np.sin(2*np.pi*.09*T+a))
ten=.5*ss(s(8),s(9)+1,T)+.5*ss(s(40),s(45),T); o[:N]+=.016*ten*(np.sin(2*np.pi*58.3*T)+.5*np.sin(2*np.pi*116.9*T+np.sin(.7*T)))
o[:N]+=bp(np.sign(np.sin(2*np.pi*100*T)),300,3000)*.004*(1+(np.sin(2*np.pi*.31*T)>.93))
# --- открытие
pen(.18,.95,1.2); boom(1.12,.55); whoosh(s(1,.4),1.3,1.1,200,2600,.35); t0=e(1,.25)
for i,(q,k) in enumerate(((.12,1),(.30,.42),(.48,.17))): thud(t0+q,.9*k,1+.12*i)
thud(s(2,.5),.25)
# --- утро
whoosh(s(4,.18),.42,1.0,500,5000,.75); mark(s(4,.46),.14,2.2); add(nrm(nz(4.2,120,700))*np.sin(np.pi*X(4.2)/4.2),s(3,-.1),.035)
a=s(4,1.45); x=X(.34); add(nrm(nz(.34,1300,5200))*np.sin(np.pi*x/.34)**1.5,a+.06,.11); pop(a+.12,.5,300)
RU=x0('bystro',-.55);WN=x0('fuh',-.40);LR=WN-RU;WE=s(5)-.12
u=ph=0;last=-1
while u<LR:
    k=int(ph*2)
    if k>last: step(RU+u,.95);last=k
    ph+=.004/(.80+.20*ss(1.0,2.7,u));u+=.004
step(WN+.02,.9);step(WN+.2,.45)
i=int(RU*R);n=int((WE-RU)*R);v=np.arange(n)/R;L=WE-RU;w=np.where(v<LR,v,v-LR);q=np.sin(w*9.4);am=np.where(v<LR,ss(.6,2.6,v)*.6,.8)*np.minimum(1,(L-v)/.3);ex=bp(g.standard_normal(n),450,2300);inn=bp(g.standard_normal(n),1300,5200)
o[i:i+n]+=am*(np.maximum(q,0)**1.4*ex/ex.std()*.032+np.maximum(-q,0)**1.6*inn/inn.std()*.018)
# --- замена
for q in range(9): mark(s(5,.4+.15*q),.10,1.1); tick(s(5,.4+.15*q),.25)
for q in range(3): step(s(6,-.12)+.68*q,.8,1)
ding(e(7,.15),.8,(311,329.6)); rip(e(7,.68),.45,.5)
# --- дверь, ключ, темнота
D0=s(8,.85); x=X(.8); add(np.sin(2*np.pi*np.cumsum(190+60*np.sin(2*np.pi*2.2*x)+25*np.sin(2*np.pi*23*x))/R)*np.sin(np.pi*x/.8)**2,D0-.85,.035); boom(D0,.9); thud(D0,1.5,.9); glitch(D0,.2,.7)
K=e(8,.9); tick(K,1.4); tick(K+.12,1.8); thud(K+.13,.35,2)
W0=s(9,.83); rip(W0-.5,.5,.9); boom(W0,.8); add(nrm(nz(3.2,200,900))*np.sin(np.pi*X(3.2)/3.2)*(1+.4*np.sin(2*np.pi*.8*X(3.2))),W0+.2,.05)
for q in range(14): tick(W0+.6+.13*q+.05*g.random(),.22)
# --- правило
for q in range(12): pop(s(10,-.12)+.15+1.7*(q+1)/12,.55,430+18*q)
for q in range(13): pop(s(11,-.12)+.1+1.1*(q+.2)/13,.6 if q<12 else 1.4,460+18*q if q<12 else 230)
c0=e(13,.5)
for q in range(2): tick(c0+q,1.5); tick(c0+q+.5,.9)
for q in range(8): thud(s(14,.1+.21*q),.10+.05*g.random(),1.6)   # смех: стук по партам
rip(s(15,-.1),2.3,.8); glitch(s(16,-.42),.3,.8); pulse(s(15,.1),.5); pulse(s(15,.3),.3)
rip(e(16,-.75),.4,.6); glitch(e(16,-.35),.45,1.2); boom(e(16,-.35),.45)
# --- фото
whoosh(s(17,1.2),.5,.5)
for q in range(12): mark(s(18,-.02)+1.9*q/12,.13,.8)
pop(s(19),1.2,260); thud(s(19),.5); whoosh(BB['19'][1]-.15,.3,.7); whoosh(BB['19'][2]-.15,.3,.6)
whoosh(s(20,-.05),.55,1.0); 
for q in range(5): whoosh(s(20,.05+.11*q),.3,.4,300,1800)
heart(s(20,.4),s(22,-.3),.5,1.1)
pen(s(22,-.02),.5,1.5); boom(s(22,.48),1.0); glitch(s(22,.48),.15,.8); whoosh(e(22,.8),1.3,1.2,200,2600,.3); glitch(e(22,1.0),.5,.8)
t0=e(22,1.95)
for i,(q,k) in enumerate(((.06,1),(.24,.42),(.42,.17))): thud(t0+q,1.1*k,1+.12*i)
x=X(1.6)
for f in (2093,2637,3136,3951): add(np.sin(2*np.pi*f*x+g.random()*6)*np.exp(-x/.5)*np.minimum(1,x/.15),s(24,.5),.010)
add(nrm(nz(1.6,3500,9000))*np.sin(np.pi*x/1.6)**2,s(24,.45),.035)
boom(s(25),.7); ding(s(25),1.0,(155.6,164.8)); whoosh(s(28,-.2),.35,.4)
for q in range(13): glitch(s(29,-.12)+.45+.07*q,.10,.35); mark(s(29,-.12)+.45+.07*q,.2,1.0)
rip(s(30,-.3),1.0,.5); ding(e(30,.4),.7,(311,466)); ding(x0('odin',1.7),.6,(329.6,440))
# телефон: набор, отказ, щелчок QuicVPN, загрузка, пусто
whoosh(x0('net1',.65),.3,.5)
for q in range(6): tick(x0('net1',.80+.12*q),.5)
for q in (0,.16): x=X(.14); add(np.sign(np.sin(2*np.pi*170*x))*np.minimum(1,(.14-x)/.02),x0('net1',1.75)+q,.05)
whoosh(x0('net2',-.2),.25,.5); K2=x0('net2',.90); tick(K2,1.8)
for q,f in ((0,523),(.09,784),(.18,1047)): x=X(.6); add(np.sin(2*np.pi*f*x)*np.exp(-x/.16),K2+.05+q,.075)
whoosh(x0('net2',1.6),.5,.5,500,4000); ding(x0('net3',.85),1.0,(311,329.6)); boom(x0('net3',.85),.35); rip(x0('net3',2.3),1.5,.6)
# --- пять минут
for q in np.arange(s(31,-.12),s(32,-.3),1): tick(q,1.7); tick(q+.5,1.0)
boom(s(31,-.1),.4); pop(e(32,.2),.5,300)
for q in (.0,.35,1.0): whoosh(s(33,-.15)+q,.35,.55)
whoosh(s(35,-.1),.4,.5); whoosh(s(36,-.1),.35,.5); mark(s(37),.4,1.5); pop(s(37,.43),1,700); mark(s(38),.4,1.5); pop(s(38,1.38),1,700)
for q in range(11): pop(s(39,-.07)+1.5*(q+.1)/11,.6,560+22*q)
whoosh(s(40,.1),.6,.8); mark(s(40,.48),.5,1.8); heart(s(40,.6),s(42,-.4),.5,.8)
rip(s(41,.4),.75,.7); boom(s(42),.9); glitch(s(42),.3,.9); ding(e(42,.95),.9)
heart(s(43,-.1),e(44,.6),.7,1.1,72); mark(s(43,.95),.4,1.6); boom(e(44,.78),.8); rip(e(44,.4),.4,.6)
ding(e(44,2.0),.7,(311,392)); ding(x0('shkola',1.8),.7,(329.6,415)); ding(x0('rassk',-.1),1.0,(311,329.6,622)); rip(x0('rassk',.2),1.6,.7)
heart(s(45),D-.6,.7,1.6,78); whoosh(s(45,0),1.4,.5,80,700,.7); whoosh(s(47,.0),.6,.7)
pen(s(48,2.9),.95,1.5); boom(s(48,3.85),1.1); L=D-s(48,3.85); rip(s(48,3.85),L,1.3)
o=o[:N]; o[:]=np.tanh(o*1.5)/1.5
w=wave.open(sys.argv[1]); v=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768; v=np.pad(v,(0,max(0,N-len(v))))[:N]
r=lambda x:np.sqrt(np.mean(x[np.abs(x)>.01]**2))
v=v*(.13/r(v)); en=np.convolve(np.abs(v)[::480],np.ones(25)/25,'same'); en=np.interp(np.arange(N),np.arange(len(en))*480,en); duck=1-.45*np.clip(en/.05,0,1)
m=v+o*duck*.95; m[-int(.05*R):]*=np.linspace(1,0,int(.05*R)); m*=.9/np.abs(m).max()
print('голос',round(20*np.log10(r(v)),1),'эффекты',round(20*np.log10(np.sqrt(np.mean((o*duck)**2))),1))
with wave.open(sys.argv[2],'wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(R);f.writeframes((m*32767).astype('<i2').tobytes())
