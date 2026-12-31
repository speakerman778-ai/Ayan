"""Звук: python3 mix.py ГОЛОС.wav ВЫХОД.wav. Музыка Kevin MacLeod (CC BY 4.0), эффекты из библиотеки скилла (CC0) и синтез барабанов."""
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
B_=lambda a,b,f,*k:f(b0(a),b0(b) if b<174 else D,*k)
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
# 1
B_(0,8,drone,.10);knock(.05,.55);knock(.42,.5);heart(b0(2)+.3,.4);hit('cloth2',b0(3)+.1,.15);hit('metal-click',W(3,2),.25);whoosh(b0(4)+.1,.6,.08);boom(b0(5),.35);breath(W(6,1)-.1,.3,1.4);feet(b0(7),W(7,1),.14,.45);heart(b0(7)+.7,.5);heart(b0(7)+1.6,.55);boom(b0(8)+.05,.6);sting(b0(9)+1.2,.4);hit('creak2',b0(9)+.2,.25,.6);boom(b0(9)+2.6,.8)
# 2
B_(10,13,wind,.12);[boom(b0(10)+.3+.95*i,.28) for i in range(3)];crick(b0(10),b0(12),.010);[boom(b0(12)+.2+.9*i,.35) for i in range(4)];hit('creak1',b0(13)+.3,.18,.5);B_(14,15,wind,.14);sting(W(14,3)-.05,.25)
x=X(b0(16)-b0(15));add(nz(len(x)/R,900,7000)[:len(x)]*.6,b0(15),.05);[(hit('error-00%d'%(i%4+1),b0(16)+.18+.36*i,.12)) for i in range(6)];steps(b0(17),b0(17)+2.6,.0);[hit(f'footstep-concrete-00{i%5}',b0(17)+.24*i,.2) for i in range(11)];hit('door-close-1',b0(17)+3,.4);[hit(f'footstep-concrete-00{i%5}',b0(18)+.075*i,.17) for i in range(16)]
hit('glass-heavy-002',W(18,5)+.45,.6);hit('glass-light-003',W(18,5)+.52,.4);whoosh(b0(19)+.2,1.2,.05);B_(19,20,wind,.08)
# 3
B_(20,22,wind,.08);[knock(b0(22)+.36+.8*i,.35,1.1) for i in range(1)];hit('glass-heavy-001',b0(22)+1.28,.75);hit('glass-heavy-004',b0(22)+1.36,.5);alarm(b0(24),b0(29)+.12,.22);[boom(b0(k),.45) for k in (25,26,27)];heart(b0(23)+.2,.4);sting(b0(28)+.3,.3);hit('creak2',b0(28)+.5,.25,.45);whoosh(b0(28)+.4,2.2,.18,60,600)
boom(b0(29)+.1,1.0);hit('metal-heavy-001',b0(29)+.1,.7,.7);hit('glass-heavy-003',b0(29)+.14,.5);whoosh(b0(29)+.9,.9,.18,80,900);hit('glass-light-001',b0(30)+.4,.2);heart(b0(31)+.2,.45);heart(b0(31)+1.1,.45);hit('cloth3',b0(32)+1,.18);hit('cloth1',b0(32)+1.7,.14);scr(b0(33)+.2,2.3)
# 4
[pop(b0(34)+.48*i,.2) for i in R4];[hit('metal-light-00%d'%i,b0(36)+.3+.5*i,.10) for i in range(3)];hit('cloth4',b0(37)+1.25,.14);[hit('soft-medium-00%d'%i,b0(38)+.95+1.1*i,.22,1.7) for i in range(3)];hit('metal-latch',b0(39)+.4,.15);hit('glass-light-002',b0(41)+.3,.15);[pop(W(43,k),.2) for k in (0,1,3)];feet(b0(44),b0(45),.17,.42);hit('door-close-1',b0(44)+.1,.25);B_(45,46,wind,.12);heart(b0(46)+.3,.4);boom(b0(46)+.1,.35)
# 5
B_(47,51,crick,.010);B_(48,50,wind,.12);[pop(b0(51)+.1+.2*i,.16) for i in range(5)];[pop(b0(52)+.3+.34*i,.16) for i in range(5)];boom(b0(53)+.05,.75);sting(b0(53)+.1,.35);whoosh(b0(54)+.75,.4,.08)
hit('metal-light-003',b0(55)+.02,.7);ding(b0(55)+.02,.35);hit('metal-light-001',b0(55)+.3,.3);hit('metal-light-001',b0(55)+.5,.16);hit('creak2',b0(56)+.7,.4,.45);drone(b0(56),b0(61)-1,.12,37);[heart(b0(57)+.1+1.0*i,.55) for i in range(int((b0(61)-b0(57))/1.0))];[hit('switch-007',b0(58)+.25*i,.16) for i in range(int((b0(60)-b0(58))/.25))];scr(b0(60)+2.4,1.6,.2)
# 6
B_(61,71,drone,.09,39);knock(b0(63)-.05,.5);knock(b0(63)+.32,.45);[heart(b0(65)+.2+.95*i,.5) for i in R4];hit('creak1',b0(66)+.2,.25,.5);breath(b0(66)+.7,.22);whoosh(b0(67)+.1,1.6,.07);feet(b0(68)+.5,b0(69),.10,.62);hit('creak3',b0(69)+.3,.12,.7);[knock(b0(70)+.1+.35*i,.45) for i in range(4)];boom(b0(71),.4);breath(b0(71)+.2,.07,1.4,300,900)
# 7
[boom(b0(72)+.38*i,.25) for i in range(5)];hit('creak2',b0(72)+.8,.2,.5);[pop(b0(73)+.16*i,.14) for i in R4];breath(b0(74)+.1,.35,1.6);hit('cloth2',b0(75)+.1,.3);hit('cloth3',b0(75)+.5,.2);rain(b0(76),W(76,7),.8);[hit('soft-medium-00%d'%(i%5),b0(76)+.21*i,.16,1.8) for i in range(9)];hit('plank-medium-001',W(76,8),.2,1.4);knock(b0(77)+.2,.4);knock(b0(77)+.55,.4);boom(W(78,0)+.3,.55)
# 8
drone(b0(79),b0(90)-.4,.09,41);knock(b0(80)-.1,.4);heart(b0(84),.65);boom(b0(84),.5);heart(b0(84)+.9,.6);heart(b0(85)+.4,.45);[heart(b0(87)+1.1*i,.42) for i in range(int((b0(89)-b0(87))/1.1))];feet(b0(89),b0(90),.2,.48);birds(b0(90),b0(92),.09);hit('metal-latch',b0(90)+.1,.4);hit('creak1',b0(90)+.4,.35,.8);pop(b0(91)+.1,.2);hit('metal-click',b0(92)+.12,.4);hit('cloth1',b0(92)+.3,.12);ding(b0(92)+.8,.16)
# 9
[whoosh(b0(93)+.25+.5*i,1.1,.06) for i in range(3)];stamp(W(94,5));heart(b0(95)+.1,.5);boom(b0(95),.4);feet(b0(98),b0(99),.16,.42);[boom(b0(98)+.5+1.0*i,.3) for i in range(3)];hit('cloth2',b0(99)+.3,.1);hit('metal-click',b0(100)+.75,.2);whoosh(b0(101)+.4,1.1,.12);ding(b0(101)+1.4,.14);birds(b0(101),b0(102),.07);[pop(b0(102)+.3+.16*i,.14) for i in range(6)];boom(b0(103)+.02,.7);sting(b0(103)+.05,.3);scr(b0(103)+1.2,1.6,.2)
# 10
drone(b0(104),b0(119),.08,39);[knock(W(k)-.03,.85) for k in (105,106,107)];heart(b0(109)+.1,.45);[pop(b0(110)+.1,.1),pop(W(110,5),.18),boom(W(110,6)+.2,.4)];feet(b0(111),b0(112),.16,.42);whoosh(b0(112)+.2,1.6,.06);boom(b0(114),.4);heart(b0(113)+.2,.4);hit('soft-medium-002',b0(116)+.1,.3);ding(b0(118)+.1,.13);hit('metal-latch',b0(119)+.05,.4);hit('creak1',b0(119)+.2,.3,.85);pop(W(120,5)-.1,.2);whoosh(b0(121)+.1,1.5,.05);feet(b0(122),b0(122)+1,.1,.5);drone(b0(122),b0(124),.12,37);hit('creak2',b0(123)+1.8,.4,.45);sting(b0(123)+2.4,.35);heart(b0(123)+.6,.45);heart(b0(123)+1.6,.5)
# 11
hit('creak3',b0(124)+.4,.22,.55);hit('creak3',b0(124)+2.0,.18,.5);hit('creak1',b0(125)+.3,.14,.5);[heart(b0(124)+1.0*i+.2,.42) for i in R4];hit('cloth2',b0(127)+.3,.14);breath(b0(127)+1,.06,1.4,300,900);[hit('cloth%d'%(i+1),b0(128)+.3*i+.1,.16) for i in range(3)];crick(b0(129),b0(131)-.1,.008)
song(b0(131)+.25,b0(137)+1.65,.30);[boom(b0(132)+.42*i,.35) for i in R4];boom(b0(134)+.2,.7);hit('creak2',b0(134)+.1,.5,.4);drone(b0(134),b0(141),.14,35);[(hit('wood-heavy-00%d'%i,b0(135)+.05+.12*i,.7,.8),hit('metal-heavy-00%d'%i,b0(135)+.06+.12*i,.35)) for i in R4];boom(b0(135)+.1,.8);hit('creak3',b0(136)+.2,.5,.6);hit('metal-heavy-002',b0(136)+.3,.4,.6)
# 12
whoosh(W(137,4)+.05,.6,.25);song(W(137,4)+.2,b0(142)+1.0,.26,3.5);hit('metal-medium-001',b0(138)+.5,.5);hit('plate-heavy-001',b0(138)+.52,.3);boom(b0(138)+.5,.4);boom(b0(139)+.55,1.0);hit('wood-heavy-000',b0(139)+.55,.9,.6);[boom(b0(140)+.45*i,.4) for i in range(4)];feet(b0(141),b0(143),.12,.5);[boom(b0(141)+.3+.75*i,.35) for i in range(5)];[heart(b0(143)+.9*i,.6) for i in range(int((b0(147)-b0(143))/.9))];whoosh(b0(143)+.1,2.4,.08,100,700);breath(b0(144)+.5,.28,1.5);breath(b0(145)+.1,.42,1.7);breath(b0(146)+.3,.35,1.5,200,1200);hit('creak2',b0(143)+1,.18,.4)
feet(b0(147),b0(149)+.2,.17,.26);[pop(b0(147)+.238*i,.10) for i in range(8)];hit('soft-medium-000',b0(149)+1.0,.2)
# 13
B_(150,161,birds,.13);B_(150,153,wind,.05);feet(b0(151),b0(153),.09,.45);[hit('cloth%d'%(i%4+1),b0(153)+.6*i+.2,.12) for i in range(3)];hit('cloth3',b0(155)+.2,.25);[scr(b0(155)+.5,.7,.1)];ding(b0(155)+1.7,.16);ding(b0(157)+.1,.12);boom(W(158,1),.25);hit('cloth-belt',b0(159)+.8,.18);breath(b0(160)+.1,.08,.5,700,3000);breath(b0(160)+.6,.08,.5,700,3000)
# 14
B_(161,167,crick,.012);B_(161,165,wind,.09);steps(b0(161),b0(163),.11,.5);[boom(b0(161)+.77*i,.2) for i in range(3)];boom(b0(162)+.2,.3);hit('creak1',b0(164)+.2,.15,.6);[knock(b0(165)+.2+.33*i,.6,.9) for i in range(3)];[heart(b0(166)+.2+1.05*i,.42) for i in range(3)];breath(W(167,5)-.3,.05,.5);hit('metal-click',W(168,1),.2);heart(b0(169)+.3,.4);hit('metal-latch',W(171,1),.6);hit('metal-click',W(171,1)+.18,.5);hit('creak1',W(171,1)+.4,.3,.8);hit('cloth-belt',b0(172)+.3,.3);[hit('soft-heavy-000',b0(172)+.35,.35)]
B_(173,174,wind,.14);crick(b0(173),b0(173)+4.8,.012);hit('creak2',b0(173)+3,.35,.42);drone(b0(173),D-.3,.16,35);heart(b0(173)+2.2,.4);heart(b0(173)+3.4,.45);heart(b0(173)+4.6,.5);sting(W(173,11)+.75,.5);boom(W(173,11)+.75,.9);boom(b0(173)+7.7,.9)
# --- музыка : (файл, начало в треке, фраза от, фраза до, громкость)
E=lambda i:D if i is None else W(i)-.5
for f,o,a,b,v in [('classic-horror-1',3,0,10,.95),('darkest-child',4,10,20,1.05),('cipher',6,20,28,.8),('classic-horror-1',40,30,34,.9),('investigations',4,34,47,.85),('darkest-child',60,47,55,1),('darkest-child',120,61,72,1),('cipher',40,72,79,.85),('classic-horror-1',70,79,90,.9),('heartbreaking',0,90,101,1),('darkest-child',30,102,115,1),('investigations',50,115,121,.8),('classic-horror-1',20,121,127,.9),('heartbreaking',40,127,131,.8),('volatile-reaction',8,134,143,1.1),('darkest-child',90,147,150,1),('teller-of-the-tales',2,150,161,1.05),('darkest-child',10,161,167,.95),('heartbreaking',60,167,173,1.1),('classic-horror-1',30,173,None,1.05)]:
    t0=0 if a==0 else E(a);t1=E(b);n=int((t1-t0)*R);x=raw(B+f'audio/music/bgm-{f}.mp3',o,t1-t0+.1)[:n];q=np.arange(len(x))/R;L=len(x)/R;x=x/np.sqrt(np.mean(x**2)+1e-9)*.034*v*np.clip(q/(.4 if a==0 else 1.2),0,1)*np.clip((L-q)/(2.4 if b is None else 1.2),0,1);i=int(t0*R);mu[i:i+len(x)]+=x[:N-i]
w=wave.open(sys.argv[1]);v=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;v=np.pad(v,(0,max(0,N-len(v))))[:N]
h=R//50;m=N//h+1;e=np.sqrt(np.add.reduceat(v**2,np.arange(0,N,h))/h);g=np.zeros(len(e));y=0
for i,z in enumerate((e>.012)*1.): y+=(z-y)*(.35 if z>y else .06);g[i]=y
g=np.interp(np.arange(N),np.arange(len(g))*h,g);fx=fx[:N]
lim=lambda x,k:np.tanh(x/k)*k
out=v*1.0+mu*(1.15-.65*g)+lim(fx*.62,.42)*(1-.55*g)
k=.93/max(.93,np.abs(out).max());out=np.where(np.abs(out)>.8,np.sign(out)*(.8+.15*np.tanh((np.abs(out)-.8)/.15)),out)
on=g>.8;db=lambda x:round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1);print('под голосом: голос',db(v[on]),'музыка',db((mu*(1.15-.65*g))[on]),'эффекты',db((lim(fx*.62,.42)*(1-.55*g))[on]),'пик',round(np.abs(out).max(),2))
t=wave.open(sys.argv[2],'wb');t.setnchannels(1);t.setsampwidth(2);t.setframerate(R);t.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes())
