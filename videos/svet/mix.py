"""Звук: python3 mix.py ГОЛОС.wav ВЫХОД.wav. Без музыки (просьба автора 2027-01-01), эффекты из библиотеки скилла (CC0) и синтез барабанов."""
import json,subprocess,sys,wave,numpy as np
R=48000;J=json.load(open('words.json'));S=J['S'];D=J['DUR'];N=int(D*R);B='../../.claude/skills/directing-stickman-videos/assets/b-audio-library/'
C={a['id']:a for a in json.load(open(B+'catalog.json'))['assets']};rg=np.random.default_rng(5);memo={}
def raw(p,ss=0,t=None): return np.frombuffer(subprocess.run(['ffmpeg','-v','error']+(['-ss',str(ss)] if ss else [])+['-i',p]+(['-t',str(t)] if t else [])+['-f','f32le','-ac','1','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32).astype(np.float64)
def snd(k):
    if k not in memo:
        c=[i for i in C if i.endswith(k)];assert c,k
        if C[c[0]]['license']['id']!='CC0-1.0': raise SystemExit('не CC0: '+c[0])
        x=raw(B+C[c[0]]['path']);memo[k]=x/(np.abs(x).max()+1e-9)
    return memo[k]
fx=np.zeros(N+R*4);mu=np.zeros(N)
def add(x,t,k): i=max(0,int(t*R));x=x[:len(fx)-i];fx[i:i+len(x)]+=x*k
def hit(k,t,v=.2,rate=1): x=snd(k);x=np.interp(np.arange(0,len(x)-1,rate),np.arange(len(x)),x) if rate!=1 else x;add(x,t,v)
def loop(k,a,b,v,fi=.25,fo=.4):
    x=snd(k);x=x/(np.sqrt(np.mean(x**2))+1e-9)*.1;n=int((b-a)*R);f=min(int(.15*R),len(x)//4);y=np.zeros(n+len(x));p=0;w=np.ones(len(x));w[:f]=np.linspace(0,1,f);w[-f:]=np.linspace(1,0,f)
    while p<n: y[p:p+len(x)]+=x*w;p+=len(x)-f
    y=y[:n];q=np.arange(n)/R;add(y*np.clip(q/fi,0,1)*np.clip((b-a-q)/fo,0,1),a,v)
X=lambda t:np.arange(int(R*t))/R
def bp(x,a,b): F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);return np.fft.irfft(F/(1+(a/np.maximum(f,1))**4)/(1+(f/b)**4),len(x))
def nz(t,a,b): x=bp(rg.standard_normal(int(R*t)),a,b);return x/np.abs(x).max()
def taiko(t,v=.4,f=62): x=X(1.6);add(np.sin(2*np.pi*np.cumsum(f+70*np.exp(-x/.03))/R)*np.exp(-x/.34)+.35*nz(1.6,150,1200)*np.exp(-x/.03),t,v)
def boom(t,v=.5): x=X(2.6);add(np.sin(2*np.pi*np.cumsum(36+70*np.exp(-x/.09))/R)*np.exp(-x/.7)+.5*nz(2.6,50,700)*np.exp(-x/.35),t,v)
def heart(t,v=.5):
    for d,k in((0,1),(.2,.6)): x=X(.4);add(np.sin(2*np.pi*np.cumsum(46+90*np.exp(-x/.05))/R)*np.exp(-x/.11),t+d,v*k)
def whoosh(t,L=.5,v=.12,a=300,b=3000): x=X(L)/L;add(nz(L,a,b)*np.sin(np.pi*x)**2,t,v)
def wind(a,b,v): n=b-a;x=X(n);add(nz(n,120,700)*(.6+.4*np.sin(x*1.3))*np.clip(x/.5,0,1)*np.clip((n-x)/.6,0,1),a,v)
def crick(a,b,v):
    x=X(b-a);add(np.sin(2*np.pi*4300*x)*(np.sin(2*np.pi*31*x)>0)*(np.sin(2*np.pi*1.4*x)>.1)*np.clip(x/.4,0,1)*np.clip((b-a-x)/.4,0,1),a,v)
W=lambda i,w=0:S[i]['w'][w][1]
b0=lambda i:0 if i==0 else W(i)-.14
def steps(a,b,v=.12,d=.42):
    t=a;i=0
    while t<b: hit(f'footstep-grass-00{i%5}',t,v);t+=d;i+=1
def gallop(a,b,v=.2): loop('horse-trotting-trot',a,b,v*5)
def clash(a,b,n,v=.16):
    for i in range(n): hit(['metal-hit-01','knife-slice','metal-hit-02','knife-slice2'][i%4],a+(b-a)*(i+rg.random()*.6)/n,v)
def arrows(a,b,n):
    for i in range(n): t=a+(b-a)*(i+rg.random())/n;whoosh(t,.28,.09,900,5000);hit(f'wood-hit-0{i%3+1}',t+.33,.10)
fire=lambda a,b,v:loop('antum-fire-fire-1',a,b,v)
crowd=lambda a,b,v,fi=.3:loop('crowd-shouting-0',a,b,v,fi)
rain=lambda a,b,v:loop('ylmir-rain-1',a,b,v)
birds=lambda a,b,v:loop('birds-isaiah658-0',a,b,v,.6,.6)
def buzz(a,b,v):  # гул самолёта: винт
    x=X(b-a);n=b-a;s=sum(np.sin(2*np.pi*92*k*x+.6*np.sin(2*np.pi*.7*x))/k for k in range(1,7));add(s*(.7+.3*np.sin(2*np.pi*23*x))*np.clip(x/.6,0,1)*np.clip((n-x)/.7,0,1)/2.4+.25*nz(n,200,1800)*np.clip(x/.6,0,1)*np.clip((n-x)/.7,0,1),a,v)
def jet(a,b,v): n=b-a;x=X(n);add(nz(n,90,1400)*np.sin(np.pi*x/n)**1.2,a,v)
def shot(t,v=.5): x=X(1.3);add(nz(1.3,90,7000)*np.exp(-x/.035)+.55*nz(1.3,60,900)*np.exp(-x/.24)+.6*np.sin(2*np.pi*np.cumsum(50+110*np.exp(-x/.03))/R)*np.exp(-x/.09),t,v)
def paper(t,v=.18,k=[0]): k[0]+=1;hit(f'paper-stationery-stationery-{k[0]*7%44+1:02d}',t,v)
def clk(t,v=.18): hit('camera-camera-0%d'%(int(t*7)%3+1),t,v)
stamp=lambda t:(boom(t,.55),hit('wood-heavy-002',t,.5))
ding=lambda t,v=.10:hit('impact-bell-heavy-001',t,v,.6)
pop=lambda t,v=.12:hit('soft-medium-00%d'%(int(t*5)%5),t,v)
sea=lambda a,b,v=.6:loop('loop-water-03',a,b,v*.65)
B_=lambda a,b,f,*k:f(b0(a),b0(b) if b<145 else D,*k)
def breath(t,v=.2,L=1.5,a=350,b=1800): x=X(L)/L;add(nz(L,a,b)*np.sin(np.pi*x**.7)**2,t,v)
def knock(t,v=.6,r=.75): hit('wood-heavy-001',t,v,r);x=X(.4);add(np.sin(2*np.pi*np.cumsum(95+60*np.exp(-x/.02))/R)*np.exp(-x/.07),t,v*.7)
def alarm(a,b,v): x=X(b-a);f=np.where((x*2.1)%1<.5,880,660);s=np.sign(np.sin(2*np.pi*np.cumsum(f)/R));add(bp(s,300,5000)*np.clip(x/.02,0,1),a,v)
def drone(a,b,v,f=41): n=b-a;x=X(n);add((np.sin(2*np.pi*f*x)+.6*np.sin(2*np.pi*f*1.498*x+.8*np.sin(x*.7))+.35*nz(n,60,260))*np.clip(x/1.2,0,1)*np.clip((n-x)/.8,0,1),a,v)
def feet(a,b,v=.12,d=.5):
    t=a;i=0
    while t<b: hit(f'footstep-carpet-00{(0,1,3)[i%3]}',t,v,.95+.02*(i%3));t+=d;i+=1
def scr(a,L,v=.22):
    for i in range(int(L/.34)): hit(f'scratch-00{i%5+1}',a+i*.34,v)
def song(a,b,v,fo=.3):  # робот: музыкальная шкатулка, одна и та же мелодия
    M=[76,79,84,83,79,76,74,76, 77,81,84,81,79,77,76,74];y=np.zeros(int((b-a)*R)+R);d=.235
    for i in range(int((b-a)/d)):
        x=X(.55);f=440*2**((M[i%16]-69+(.18 if i%5==3 else 0))/12);s=(np.sin(2*np.pi*f*x)+.45*np.sin(2*np.pi*f*2.76*x)*np.exp(-x/.05)+.25*np.sign(np.sin(2*np.pi*f*x)))*np.exp(-x/.16);k=int(i*d*R);y[k:k+len(s)]+=s[:len(y)-k]
    q=np.arange(len(y))/R;add(y*np.clip((b-a-q)/fo,0,1),a,v)
def sting(t,v=.35): x=X(2.2);s=sum(np.sin(2*np.pi*f*x*(1+.004*np.sin(2*np.pi*5.5*x+i))) for i,f in enumerate((311,330,466,494,698)))/5;add(s*np.clip(x/.03,0,1)*np.exp(-x/.7),t,v)
R4=range(4)

def strike(t,v=.5): x=X(.9);add(nz(.9,1800,9000)*np.clip(x/.01,0,1)*(np.exp(-x/.05)+.5*np.exp(-np.abs(x-.22)/.14)),t,v)
def burn(a,b,v=.10): n=b-a;x=X(n);add(nz(n,300,3000)*(.5+.5*rg.random(len(x))**6)*np.clip(x/.1,0,1)*np.clip((n-x)/.1,0,1),a,v)
def out(t,v=.14): x=X(.8);add(nz(.8,1500,7000)*np.exp(-x/.22),t,v)
def hum(a,b,v): x=X(b-a);n=b-a;add((np.sin(2*np.pi*100*x)+.4*np.sin(2*np.pi*200*x)+.2*np.sin(2*np.pi*300*x))*np.clip(x/.03,0,1)*np.clip((n-x)/.05,0,1),a,v)
def room(a,b,v=.05): n=b-a;x=X(n);add(nz(n,50,320)*np.clip(x/.6,0,1)*np.clip((n-x)/.6,0,1),a,v)
# 1
hum(0,b0(2)+1,.05);drone(0,b0(6),.12,41);heart(.5,.4);[heart(b0(1)+.3+.95*i,.45) for i in range(2)];whoosh(b0(2)+.1,.6,.1);hit('switch-007',b0(2)+1,.7);hum(b0(3),b0(5)+3.9,.05);sting(b0(3)+.5,.35);boom(b0(3)+.3,.5);[pop(b0(4)+.2+.35*i,.2) for i in range(3)];[pop(b0(5)+.1+.3*i,.16) for i in range(3)];boom(W(5,5)-.05,.95);sting(W(5,5),.5);hit('switch-007',b0(5)+3.9,.6)
# 2
B_(6,13,wind,.13);B_(6,10,crick,.008);boom(b0(6)+.6,.45);hit('creak2',b0(6)+.7,.3,.45);[hit(f'footstep-concrete-00{i%5}',b0(7)+.55*i,.3) for i in range(9)];whoosh(b0(9)+.1,1,.16,90,900);boom(b0(9)+.3,.6);[boom(b0(9)+1.2+.6*i,.4) for i in range(2)];whoosh(b0(10)+.4,1.6,.16,80,900);sting(b0(10)+1.1,.45);boom(b0(10)+2.1,.8);hit('plate-heavy-001',b0(11)+.36,.35);boom(b0(12)+.1,.4);[hit('error-001',b0(12)+1.2+1.1*i,.12) for i in range(2)]
# 3-4
B_(13,19,room,.10);B_(13,18,drone,.07,39);[heart(b0(13)+.2+1.1*i,.35) for i in range(3)];ding(b0(16)+.2,.14);breath(b0(17)+.5,.10,1.4,300,900);breath(b0(18)+2.6,.10,1.4,300,900)
B_(19,24,wind,.07);hit('metal-click',b0(20)+.9,.35);[pop(b0(21)+.7*i,.25) for i in range(4)];drone(b0(21),b0(22),.14,37);sting(b0(21)+2.1,.3);hit('wood-heavy-001',b0(22)+.5,.5);hit('plate-heavy-001',b0(23)+.1,.14);hum(b0(23),b0(24),.02);[hit('cloth%d'%(i%4+1),b0(24)+.45*i,.3) for i in range(5)];[hit('glass-light-00%d'%(i%3+1),b0(25)+.3+.4*i,.14) for i in range(3)];pop(b0(25)+1.5,.25);[breath(b0(26)+.3+.85*i,.10,.5,700,3000) for i in range(3)]
# 5
B_(24,34,room,.09);breath(b0(27)+.2,.10,1.5,300,900);hit('cloth2',b0(27)+.1,.2);[hit('metal-light-00%d'%i,b0(28)+.2+.5*i,.14) for i in range(3)];[pop(W(29,i)-.04,.22) for i in range(3)];hit('cloth3',b0(30)+1.3,.2);pop(b0(30)+2.3,.2);[breath(b0(31)+.1+.22*i,.11,.2,900,3500) for i in range(7)];[breath(b0(32)+.2+.24*i,.08,.2,800,3200) for i in range(5)];hit('glass-light-002',b0(33)+.5,.2)
x=X(b0(39)-b0(34));add(nz(len(x)/R,900,7000)[:len(x)]*.6*(.6+.4*np.sin(x*5)),b0(34),.06);hit('error-002',b0(34)+.1,.14);hit('error-003',b0(36)-.1,.1);whoosh(b0(36)+.2,1.2,.06)
# 6
B_(39,49,room,.09);scr(b0(39)+.1,1.2,.12);pop(W(39,2),.2);[ding(b0(40)+.1+.5*i,.07) for i in range(5)];boom(b0(41)+.1,.35);boom(W(42),.5);hit('creak1',b0(43)+.1,.3);hit('wood-heavy-002',b0(43)+.9,.25);[pop(b0(44)+.35+.14*i,.16) for i in range(5)];hit('soft-medium-002',b0(45)+.1,.25);hit('cloth-belt',b0(46)+.3,.25);ding(b0(48)+.3,.10)
# 7
B_(49,53,wind,.14);B_(49,53,crick,.008);drone(b0(49),b0(53),.08,39);feet(b0(50),b0(51),.14,.55);[hit('metal-light-00%d'%(i%3),b0(51)+.28+.575*i,.28,.7) for i in range(4)];steps(b0(52),b0(53),.10,.5)
hum(b0(53)+.75,b0(62)+.78,.07);boom(b0(53)+.75,.9);hit('switch-007',b0(53)+.75,.6);sting(b0(53)+.8,.35);[hit('switch-007',b0(54)+.28*i,.2) for i in range(4)];[pop(b0(56)+1+.2*i,.22) for i in range(2)];[heart(b0(55)+.95*i,.5) for i in range(4)];whoosh(b0(58)+.1,1.2,.18,70,800);boom(b0(58)+.6,.95);sting(b0(58)+.6,.45)
# 8
drone(b0(58),b0(62)+.78,.14,36);hit('creak2',b0(60)+.1,.4,.45);hit('cloth2',b0(61)+.2,.3);whoosh(b0(62)+.1,.5,.2);hit('glass-heavy-001',b0(62)+.78,.9);hit('glass-heavy-003',b0(62)+.86,.6);hit('glass-light-003',b0(63)+.2,.3);hit('glass-light-001',b0(63)+.6,.2);B_(63,70,wind,.11);heart(b0(63)+.4,.5);heart(b0(64)+.3,.45);heart(b0(65)+.2,.3);boom(b0(67)+.3,.35);feet(b0(68),b0(70),.16,.42)
# 9
B_(70,87,sea,.55);B_(70,87,wind,.10);hit('creak3',b0(70)+.2,.3,.7);hit('creak1',b0(71)+.2,.3,.7);hit('soft-medium-002',b0(73)+.3,.25);strike(b0(74),.35);burn(b0(74)+.2,b0(75),.07);[pop(b0(74)+.5+.4*i,.22) for i in range(4)];strike(b0(75)+.1,.6);burn(b0(75)+.4,b0(79),.08);hit('creak2',b0(76)+.1,.4,.8);sting(b0(77)+.1,.4);boom(b0(77)+.1,.7);boom(W(78)-.05,.8);out(b0(79),.25);boom(b0(79)+.1,.3)
strike(b0(80),.6);burn(b0(80)+.3,b0(84),.08);whoosh(b0(81),.9,.16);hit('plank-medium-001',b0(81)+.92,.55);[boom(b0(82)+.45*i,.6) for i in range(3)];drone(b0(82),b0(84),.16,35);sting(b0(83)+.2,.3);out(b0(84),.25);strike(b0(85),.5);whoosh(b0(85)+.2,1.1,.25,400,3000);out(b0(85)+.75,.25);[scr(b0(86)+.1+.12*i,.34,.25) for i in range(3)]
# 10
B_(87,96,wind,.13);B_(87,90,crick,.01);steps(b0(87),b0(89),.16,.5);ding(b0(89)+.7,.12);boom(b0(90)+.5,.5);heart(b0(90)+1.2,.45);drone(b0(91),b0(96),.15,37);boom(b0(92)+1.1,.6);[hit('creak2',b0(93)+.1+.26*i,.16,.45+.05*(i%3)) for i in range(8)];boom(b0(94)+.1,.8);sting(b0(94)+.1,.4);whoosh(b0(95)+.2,1.5,.2,70,700);hit('creak3',b0(95)+.4,.4,.45);heart(b0(95)+1.5,.55);heart(b0(95)+2.2,.6)
# 11
B_(96,106,wind,.13);drone(b0(97),b0(106),.14,40);steps(b0(98),b0(100)+.2,.26,.2);whoosh(b0(99)+.1,1.8,.2,80,900);boom(b0(100)+.5,.6);hit('soft-heavy-000',b0(100)+.5,.6);[hit('wood-heavy-00%d'%(i%3),b0(101)+.15*i*(1+.14*i),.3/(1+.3*i),1.5) for i in range(6)];hit('creak2',b0(102)+.2,.45,.4);whoosh(b0(102)+.1,1.5,.18,70,700);boom(b0(103)+.1,.8);[boom(b0(104)+.42*i,.5) for i in range(5)];hit('cloth2',b0(104)+.3,.3);[heart(b0(104)+.3+.62*i,.6) for i in range(5)]
breath(b0(106)+.2,.10,1.0,300,900);B_(107,119,wind,.10);boom(b0(108)+.1,.5);whoosh(b0(109),.8,.18,90,900);[boom(b0(110)+.2+.5*i,.45) for i in range(5)];hit('creak3',b0(110)+.5,.3,.45)
# 12
heart(b0(111)+.3,.35);ding(b0(112)+.9,.20);ding(b0(112)+1.3,.14);hum(b0(113),b0(116),.05);drone(b0(113),b0(116),.13,38);[boom(b0(113)+.3+.7*i,.4) for i in range(4)];sting(b0(114)+1,.35);whoosh(b0(115)+.1,.7,.2);boom(b0(115)+.75,.9);hum(b0(116),b0(117),.05);burn(b0(117),b0(118),.07);B_(117,118,sea,.4);[heart(b0(118)+.2+1.1*i,.35) for i in range(3)];breath(b0(118)+1.6,.09,.5,700,3000);breath(b0(118)+2.2,.09,.5,700,3000)
# 13
B_(119,128,wind,.09);whoosh(b0(119)+.1,1.4,.08);[whoosh(b0(120)+.1+.25*i,.5,.08,200,1500) for i in range(5)];breath(b0(121)+.6,.14,1.2,300,1000);breath(b0(125)+1.4,.08,.5,700,3000);strike(b0(128)+.1,.6);burn(b0(128)+.4,b0(134),.08);ding(b0(129)+.2,.16);ding(b0(131)+.2,.14);ding(b0(132)+.3,.14);hit('cloth3',b0(132)+.3,.14);hit('cloth1',b0(132)+1.3,.12);out(b0(134),.25);breath(b0(134)+1.2,.09,1.3,300,900)
# 14
B_(135,144,room,.12);feet(b0(135),b0(136),.16,.6);[breath(b0(136)+.5*i,.05,1.2,250,800) for i in range(6)];[pop(b0(138)+k,.10) for k in (.1,1.2)];hit('wood-heavy-002',b0(140)+1,.25);hit('cloth2',b0(141)+.3,.18);hit('soft-medium-002',b0(142)+.2,.2);hit('soft-medium-000',b0(143)+1.7,.35)
room(b0(144),D-.3,.10);breath(b0(144)+.8,.07,1.5,250,800);breath(b0(144)+3.1,.07,1.5,250,800);z=W(144,8);hit('cloth2',z+.35,.45);hit('cloth3',z+1.0,.35);hit('cloth1',z+1.8,.28);ding(z+2.6,.10)
w=wave.open(sys.argv[1]);v=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;v=np.pad(v,(0,max(0,N-len(v))))[:N]
h=R//50;m=N//h+1;e=np.sqrt(np.add.reduceat(v**2,np.arange(0,N,h))/h);g=np.zeros(len(e));y=0
for i,z in enumerate((e>.012)*1.): y+=(z-y)*(.35 if z>y else .06);g[i]=y
g=np.interp(np.arange(N),np.arange(len(g))*h,g);fx=fx[:N]
lim=lambda x,k:np.tanh(x/k)*k
out=v*1.0+mu+lim(fx*.72,.42)*(1-.55*g)
k=.93/max(.93,np.abs(out).max());out=np.where(np.abs(out)>.8,np.sign(out)*(.8+.15*np.tanh((np.abs(out)-.8)/.15)),out)
on=g>.8;db=lambda x:round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1);print('под голосом: голос',db(v[on]),'музыка',db((mu)[on]),'эффекты',db((lim(fx*.72,.42)*(1-.55*g))[on]),'пик',round(np.abs(out).max(),2))
t=wave.open(sys.argv[2],'wb');t.setnchannels(1);t.setsampwidth(2);t.setframerate(R);t.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes())
