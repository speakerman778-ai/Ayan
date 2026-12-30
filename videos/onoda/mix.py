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
B_=lambda a,b,f,*k:f(b0(a),b0(b) if b<175 else D,*k)
# --- события по главам
# 1–2
boom(.02,.5);B_(0,2,birds,.10);B_(0,2,wind,.05);steps(.3,b0(2),.10,.5);[hit('metal-latch',b0(2)+.4,.22),hit('metal-click',W(2,5),.28),hit('cloth2',b0(2)+1.2,.12)];B_(3,5,crick,.012);heart(b0(4)+.2,.45);whoosh(b0(5),.5,.10);B_(5,6,birds,.16)
[hit('switch-007',b0(6)+.3+i*1.7/29,.10) for i in range(29)];boom(b0(6)+2.05,.4);[(paper(b0(7)+.12*i,.2),pop(b0(7)+.12*i+.2)) for i in range(5)];B_(8,9,buzz,.10);[paper(b0(8)+.35*i,.12) for i in range(5)];paper(b0(9)+.2,.2);heart(b0(10)+.3,.4);heart(b0(10)+1.4,.5);boom(W(10),.4);ding(b0(11));paper(b0(11)+.1,.2)
B_(12,13,buzz,.07);B_(12,13,fire,1.0);boom(b0(12)+.5,.6);boom(b0(12)+1.7,.5);pop(W(13,1));B_(14,15,crick,.012);steps(b0(14),W(14,7)-.1,.16,.2);boom(b0(14)+.7,.4);hit('cloth3',W(14,7),.15);paper(b0(15)+.1,.2);whoosh(b0(15)+.4,1.4,.07);pop(b0(15)+2.1,.2);sea(b0(16),W(16,5)-.1,.5);boom(W(16,3)-.1,.7);boom(W(16,5),.7);fire(W(16,3),b0(17),1.0)
steps(b0(17),b0(17)+.8,.0);boom(b0(18)+.6,.45);boom(b0(19)+.7,.45);hit('draw-knife2',b0(19)+.1,.3);[pop(W(21),.2),pop(W(21,3),.2)];hit('book-open',b0(23)+.05,.35);hit('book-flip2',b0(23)+1.1,.3);hit('draw-knife1',W(24,4),.25);hit('cloth1',b0(24)+.7,.15);boom(W(24,5),.3)
# 3
sea(b0(25),b0(26),.7);B_(25,26,rain,.4);hit('creak1',b0(25)+.6,.12);B_(26,27,crowd,.18);sea(b0(27),b0(28),.6);B_(28,29,birds,.12);sea(b0(29),b0(30),.9);boom(b0(29),.5);steps(b0(29),b0(30),.2,.17);B_(29,30,crowd,.45);[boom(b0(29)+.9*i,.4) for i in range(4)]
[boom(b0(30)+t,.6) for t in(.1,.7,1.2)];B_(30,31,fire,.6);B_(30,31,crowd,.5,.05);[shot(b0(30)+.35*i,.16) for i in range(5)];B_(31,32,rain,.45);steps(b0(31),b0(32),.12,.5);steps(b0(32),b0(33),.15,.33);B_(32,33,crick,.01);[(taiko(b0(k),.42),pop(b0(k)+.1)) for k in(33,34,35,36)];steps(b0(37),b0(38),.13,.4);B_(37,38,wind,.05);B_(38,39,fire,.35);B_(38,39,crick,.012)
# 4
B_(39,40,birds,.10);boom(b0(39)+.6,.35);paper(b0(40)+1.3,.25);B_(40,41,birds,.10);paper(b0(41)+.05,.25);stamp(W(41,2)-.05);paper(b0(43)+.3,.18);[shot(b0(44)+t,.42) for t in(.15,.5,.72,1.05,1.4,1.75)];steps(b0(44),b0(45),.16,.2);pop(b0(45)+.8,.25);boom(W(46,1)-.05,.6);B_(47,48,buzz,.13);[paper(W(47,6)+.3*i,.16) for i in range(5)]
paper(b0(48)+.05,.25);t=W(48,5);hit('scratch-002',t-.1,.2);hit('scratch-004',t+.25,.2);stamp(t+.7);[paper(b0(49)+.8*i,.14) for i in range(3)];[paper(b0(50)+.55*i+.35,.2) for i in range(4)];stamp(W(51,2)+.05)
# 5
B_(52,54,birds,.12);steps(b0(52),b0(52)+3,.10,.5);hit('chop',b0(53)+.5,.10);pop(b0(53)+1.1,.12);B_(54,55,crick,.012);steps(b0(54),b0(55),.16,.2);steps(b0(55),W(55,4)-.1,.14,.4);B_(55,56,crick,.01);fire(W(55,4),b0(56),.5);B_(56,57,birds,.10);[hit('cloth%d'%(i%4+1),W(56,6)+.35*i,.16) for i in range(4)];steps(W(56,8),b0(57),.14,.4);B_(57,58,rain,1.0);hit('thunder-01',b0(57)+.1,.4);B_(58,59,rain,.45);[hit('cloth%d'%(i%4+1),b0(58)+.9*i+.3,.13) for i in range(4)];[hit('soft-medium-002',b0(59)+.18*i,.2) for i in range(5)]
hit('metal-latch',b0(60)+.2,.3);whoosh(b0(60)+.4,.9,.08,2500,9000);ding(b0(60)+1.2,.05);[hit('metal-light-00%d'%(i%5),b0(61)+.07*i+.1,.14) for i in range(13)];steps(b0(62),b0(63),.2,.3);B_(63,64,wind,.07);B_(63,64,birds,.08)
# 6
[pop(b0(64)+.42*i,.2) for i in range(4)];B_(65,66,wind,.05);steps(b0(66)+.3,b0(67),.10,.45);B_(66,67,crick,.012);B_(66,67,fire,.2);B_(67,68,rain,.5);steps(b0(67),W(67,6),.13,.42);[clk(b0(68)+.3*i,.28) for i in range(11)];B_(68,69,crowd,.3);boom(W(69,3)-.1,.6);[pop(W(70,5)+.25*i,.22) for i in range(3)];B_(71,72,buzz,.12);[paper(b0(71)+.6*i,.13) for i in range(5)];paper(b0(72)+.5,.28);[pop(b0(73)+.1),boom(W(73,8)-.1,.35)];B_(74,76,crick,.012);heart(b0(77)+1.5,.45);heart(b0(77)+2.4,.5);boom(W(77,4),.4)
# 7
boom(b0(78),.5);B_(78,79,wind,.09);B_(79,80,birds,.18);B_(80,81,birds,.14);steps(b0(81),W(81,4)-.1,.11,.4);shot(W(81,10)-.05,.8);heart(b0(82)+.1,.4);heart(b0(82)+1.1,.4);[hit('knife-slice2',b0(83)+.8*i+.2,.09) for i in range(4)];B_(83,84,birds,.08);[hit('switch-007',b0(84)+.8+i/15,.07) for i in range(30)];boom(W(84,4),.6);B_(84,87,wind,.08);ding(b0(86)+.2,.10)
# 8
B_(87,88,rain,.35);steps(b0(87),b0(88),.13,.42);[shot(b0(88)+t,.45) for t in(.1,.45,.9)];shot(W(88,3),.7);B_(89,90,crick,.012);B_(89,90,fire,.25);steps(b0(90),b0(91),.16,.24);B_(90,92,birds,.1);B_(91,92,crowd,.12);[shot(b0(92)+t,.75) for t in(.05,.35,.62,.86)];boom(b0(93)+.7,.7);hit('soft-heavy-003',b0(93)+.8,.4);hit('metal-hit-01',b0(93)+1.0,.12);B_(93,95,rain,.6);hit('thunder-01',b0(94)+.3,.3);paper(b0(95)+.1,.25);stamp(W(95,8)+.05);B_(96,97,crick,.01);B_(96,97,fire,.35);[hit('cloth-belt',b0(96)+1.2*i+.5,.12) for i in range(5)]
# 9
loop('loop-highway',b0(97),b0(98),.35);steps(b0(97),b0(98),.12,.2);jet(b0(98)-.05,b0(99)+.3,.5);boom(b0(98),.7);[pop(b0(99)+.5+1.05*i,.16) for i in range(2)];whoosh(b0(100)+.05,1.6,.3,150,2500);[hit('wood-heavy-00%d'%(i%5),b0(100)+.25+.21*i,.12) for i in range(12)];jet(b0(101),b0(102),.28);B_(101,102,birds,.08);[hit('switch-00%d'%(i%7+1),b0(102)+.4*i,.09) for i in range(3)]
x=X(b0(103)-b0(102));add((np.sin(2*np.pi*520*x+3*np.sin(2*np.pi*3.1*x))*.4+nz(len(x)/R,700,3200)[:len(x)])*(.5+.5*np.sin(2*np.pi*2.3*x))*np.clip(x/.2,0,1)*np.clip((x[-1]-x)/.3,0,1),b0(102),.035)
paper(b0(103)+.1,.28);[pop(W(105,k),.18) for k in(2,3,5)];boom(W(106,4),.5);heart(b0(107)+.2,.45);heart(b0(107)+1.3,.5);heart(b0(107)+2.4,.5);[paper(b0(108)+.16*i,.10) for i in range(14)];boom(W(108,7),.45);boom(W(108,8),.7)
# 10
ding(b0(109)+.1);B_(109,110,birds,.08);fire(b0(110)+.3,b0(111),1.3);whoosh(b0(110)+.3,.7,.2,150,1400);whoosh(b0(110)+1.2,.7,.2,150,1400);B_(111,112,wind,.06);B_(111,112,fire,.4);steps(b0(112),b0(113),.18,.22);taiko(b0(112)+.2,.35);[shot(b0(113)+t,.8) for t in(.02,.28,.5,.72)];boom(b0(114)+.75,.75);hit('soft-heavy-003',b0(114)+.8,.4);B_(114,115,wind,.1);paper(b0(115)+.1,.15);B_(116,117,fire,.35);B_(116,120,crick,.013);steps(b0(118),b0(119),.12,.5);B_(119,120,wind,.09)
# 11
loop('loop-highway',b0(120),b0(121)+1.8,.25);pop(W(120,10),.18);[pop(W(121,6)+.2*i,.12) for i in range(6)];[(pop(W(122,k)-.1,.25),whoosh(W(122,k)-.25,.25,.08)) for k in(7,9,11)];steps(b0(124),b0(125),.14,.2);B_(124,125,buzz,.05);steps(b0(125),b0(126),.13,.38);B_(125,126,birds,.2);[pop(b0(126)+.55*i,.22) for i in range(4)];ding(b0(126)+1.7,.12)
# 12
B_(127,140,crick,.012);B_(127,140,fire,.35);boom(b0(129),.4);steps(b0(129),b0(130),.14,.55);heart(b0(130)+.1,.5);heart(b0(130)+.95,.55);heart(b0(130)+1.8,.55);hit('metal-click',b0(132)+.05,.35);hit('cloth3',b0(134)+.5,.2);hit('metal-latch',b0(134)+1.4,.15);boom(W(137,3),.4);pop(W(139),.2)
# 13
jet(b0(140),b0(141),.35);paper(W(140,3),.25);[clk(b0(141)+.25*i,.2) for i in range(5)];whoosh(b0(141),.35,.12);boom(b0(141)+.35,.35);[hit('switch-007',b0(142)+.22*i,.12) for i in range(9)];ding(W(142,5),.10);[hit('book-place1',b0(144)+.4,.3),hit('book-close',b0(144)+1.1,.3)];hit('book-flip1',b0(143)+.8,.2);jet(b0(145),W(145,6)+.3,.2);sea(W(145,6),b0(146),.7);hit('creak1',W(145,6)+1,.12);taiko(b0(146),.4);B_(146,150,birds,.09);steps(b0(147),W(147,10)-.1,.15,.55);hit('soft-heavy-001',W(147,10),.3);paper(b0(148)+.2,.25);B_(150,152,wind,.08)
# 14
heart(b0(152)+.4,.3);B_(153,155,rain,.4);boom(b0(155),.35);boom(b0(155)+.5,.45);hit('metal-latch',b0(156)+1.4,.25);shot(b0(157)+.75,.6);[hit('metal-light-00%d'%(i%5),W(158,2)-.1+.05*i,.10) for i in range(20)];[hit('metal-medium-00%d'%i,W(158,4)+.08*i,.2) for i in range(4)];hit('draw-knife2',W(158,6),.3);ding(W(158,6)+.2,.07);loop('applause-clapping-church-crowd-immersive',b0(160),b0(161),1.0);[clk(b0(160)+.35*i,.16) for i in range(6)];B_(161,162,wind,.09);steps(b0(162),W(162,9)-.2,.12,.45);crowd(W(162,9)-.2,b0(163),.7,.1)
# 15
loop('loop-highway',b0(163),b0(164),.5);steps(b0(163),b0(164),.12,.2);B_(164,165,birds,.12);[hit('soft-medium-001',b0(164)+.8*i,.1) for i in range(3)];B_(165,166,birds,.2);B_(166,167,fire,.15);ding(b0(166)+.2,.12);pop(b0(167),.12);B_(168,169,birds,.12);[hit('chop',b0(168)+.5*i+.3,.06) for i in range(4)];B_(169,170,wind,.2);steps(b0(169),W(169,8)-.5,.16,.5);n=b0(170)-W(169,8)+.6;x=X(n);add(nz(n,40,600)*np.clip(x/.8,0,1)*np.clip((n-x)/.5,0,1),W(169,8)-.6,.7);boom(W(169,8),.7);B_(170,171,crowd,.10)
x=X(b0(172)-b0(171));add(nz(len(x)/R,700,3200)[:len(x)]*(.5+.5*np.sin(2*np.pi*2.3*x))*np.clip(x/.2,0,1)*np.clip((x[-1]-x)/.3,0,1),b0(171),.05);B_(172,174,crick,.012);B_(172,174,fire,.25);heart(b0(173)+3.2,.35);boom(b0(174)+.1,.45);B_(174,175,wind,.08)
# --- музыка : (файл, начало в треке, фраза от, фраза до, громкость)
E=lambda i:D if i is None else W(i)-.5
for f,o,a,b,v in [('darkest-child',4,0,11,1.05),('five-armies',0,11,39,1),('teller-of-the-tales',2,39,64,1),('heartbreaking',0,64,78,1),('darkest-child',60,78,97,1),('five-armies',62,97,109,.95),('darkest-child',130,109,115,1.05),('heartbreaking',30,115,120,1),('teller-of-the-tales',88,120,127,1.05),('temple-of-the-manes',10,127,140,1),('teller-of-the-tales',120,140,146,1),('heartbreaking',0,146,163,1),('teller-of-the-tales',150,163,170,1),('heartbreaking',50,170,None,1.05)]:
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
