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
# --- события по главам
fire(0,b0(5),1.0);crowd(0,2.4,.35);boom(.02,.55);steps(b0(2),b0(3),.16);whoosh(b0(3),.4);taiko(b0(5),.35);crick(b0(5),b0(6),.012);steps(b0(5),b0(6),.12);crowd(b0(6),b0(7),.55);[taiko(b0(6)+i*.55,.3) for i in range(6)];boom(W(6,7),.4);hit('draw-knife2',b0(7)+.1,.25);taiko(W(7,4),.45)
whoosh(b0(8),.6);boom(b0(8)+.1,.3);hit('impact-bell-heavy-001',b0(9),.10,.6);hit('wood-hit-01',b0(10)+.6,.1);[taiko(b0(12)+.6*i,.25) for i in range(4)]
hit('draw-knife1',W(13,2),.28);hit('plank-medium-000',W(13,3),.18);hit('metal-hit-01',W(13,5),.14,1.5);boom(b0(15),.4);hit('creak2',b0(15),.3);steps(b0(15),b0(16),.16,.3);[whoosh(b0(16)+.33*i,.3,.07) for i in range(4)];taiko(b0(18),.4);steps(b0(19),b0(20),.2,.24);crowd(b0(21),b0(22),.3);boom(W(21,4),.35)
wind(b0(22),b0(23),.05);hit('impact-bell-heavy-000',W(22,5),.12,.5);hit('impact-bell-heavy-001',W(22,10),.12,.5);whoosh(W(23,1)-.1,.3);hit('soft-heavy-000',W(23,6),.2);hit('soft-heavy-001',W(24,1),.2);boom(b0(25)+.45,.4);taiko(W(28),.55);hit('draw-knife3',W(28)+.1,.3);boom(W(29),.4);whoosh(b0(31)+.5,.25)
for t in np.arange(b0(32),b0(34),.45): hit(f'wood-heavy-00{int(t*7)%5}',t+.05*rg.random(),.2)
taiko(b0(34),.35);taiko(b0(35)+.6,.35);[taiko(b0(36)+i*.6,.32) for i in range(7)];steps(b0(36),b0(38),.2,.3);crowd(b0(38),b0(39),.45,.1);hit('draw-knife2',b0(39)+2,.12);crowd(b0(40),b0(42),.9,.05);[taiko(b0(40)+i*.32,.35) for i in range(9)];arrows(b0(41),b0(42),14);fire(b0(42),b0(43),.4);crowd(b0(43),b0(44),.9,.05);gallop(b0(43),b0(44));clash(b0(43)+.8,b0(44),6);boom(b0(43),.5)
steps(b0(44),b0(45),.2,.3);crowd(b0(44),b0(45),.5);wind(b0(45),b0(47),.08)
for i,t in enumerate(np.arange(b0(47),b0(48),.3)): hit(f'plank-medium-00{i%5}',t,.14)
heart(b0(48)+.2,.4);heart(b0(48)+1,.5);tw=W(49,1)-.1;hit('creak1',tw-.25,.4);whoosh(tw,.8,.25,120,1500);boom(tw+.75,.95);[hit(f'wood-heavy-00{i%5}',tw+.7+.09*i,.3) for i in range(8)];crowd(tw,b0(51),.8,.05);taiko(b0(50),.5)
for i in range(16): t=W(52,3)-.4+i*.17;hit(['stones-01','wood-hit-02','stones-02','soft-heavy-002','stones-03'][i%5],t,.26)
crowd(b0(52),b0(53),.7);[hit(f'creak{i%3+1}',b0(53)+.5*i,.32) for i in range(12)];tk=W(55,2)-.1;loop('loop-water-02',tk,b0(56),1.3,.05);hit('splash-01',tk+.35,.35);loop('ylmir-rain-3',tk+.3,b0(56),.9,.05);crowd(tk+.3,b0(56),.7,.05);steps(b0(56),b0(57),.14,.5);wind(b0(57),b0(58),.05);[fire(b0(a),b0(b),.35) for a,b in((57,60),(65,66),(68,71),(71,73))]
hit('soft-heavy-003',W(59)+.35,.25);[whoosh(b0(60)+.4*i,.2,.06) for i in range(4)];hit('soft-heavy-000',b0(61)+.3,.15);[hit('wood-hit-01',b0(62)+.25*i,.10,1.6) for i in range(6)];wind(b0(63),b0(65),.07);loop('loop-bubbles-1',b0(65),b0(66),.35);boom(W(66,2),.3);boom(W(67,2),.3);heart(b0(69)-.7,.4);boom(W(69,2),.55);hit('draw-knife1',W(70,2),.12)
[hit(f'metal-hit-0{i%2+1}',b0(71)+.45*i,.08) for i in range(8)];[hit(f'wood-heavy-00{i%5}',b0(72)+.4*i,.22) for i in range(6)];crick(b0(73),b0(83),.012);hit('creak3',b0(74)+.05,.35);steps(b0(74),b0(78),.13,.52);hit('metal-hit-02',W(78,2),.12)
t=b0(79)
while t<b0(83)-.3: heart(t,.62);t+=.62 if t<b0(80) else .75 if t<b0(81) else .9
fire(b0(76),b0(83),.22);whoosh(W(82,1)-.1,.4,.07);tf=W(83,4);whoosh(tf,.8,.3,150,1800);fire(tf,b0(85),1.5);boom(b0(84),.8);crowd(b0(84),b0(85),.4);wind(b0(85),b0(88),.08);steps(b0(88),b0(89),.2,.3);boom(W(89),.55)
loop('loop-water-03',b0(90),b0(91),.7);[hit('creak1',b0(90)+1.1*i,.12) for i in range(3)];rain(b0(91),b0(92),.8);[hit(f'wood-hit-0{i%3+1}',b0(92)+.35*i,.13) for i in range(5)];whoosh(b0(93)+.2,.7,.2);clash(b0(93)+.8,b0(94),5,.2);crowd(b0(93)+.4,b0(94),.6,.05);boom(W(94,5),.45);boom(b0(96),.35);wind(b0(96),b0(98),.08);hit('stones-02',b0(97)+1.0,.2);[hit('soft-heavy-001',b0(98)+.5*i,.18) for i in range(11)];hit('splash-03',b0(98)+4.6,.2)
boom(b0(99),.4);[taiko(b0(99)+.6*i,.28) for i in range(7)];crowd(b0(101),b0(104),.5);steps(b0(101),b0(104),.2,.3);whoosh(W(102),.3,.15);hit('knife-slice',W(102)+.05,.2);taiko(b0(104)+.5,.5);hit('draw-knife3',b0(104)+.1,.25)
hit('soft-heavy-002',W(106)+.2,.15);[whoosh(b0(107)+.5*i,.3,.05,2000,7000) for i in range(4)];crick(b0(108),b0(112),.012);steps(b0(108),b0(112),.12,.45);[hit('wood-hit-01',b0(111)+.3*i,.13) for i in range(4)];wind(b0(112),b0(113)+.2,.08);crowd(W(113)-.05,b0(115),1.1,.03);boom(W(113),.5);[hit(f'draw-knife{i%3+1}',b0(114)+.15+.25*i,.3) for i in range(4)];crowd(b0(115),b0(118),.7);[taiko(b0(115)+.35*i,.33) for i in range(11)];steps(b0(117),b0(118),.25,.13)
ts=W(118,3)+.1;whoosh(ts-.15,.25,.3,800,6000);hit('knife-slice',ts,.45);[whoosh(ts+.2+.35*i,.5,.07,2500,8000) for i in range(8)];tr=W(121)+.2;whoosh(tr-.6,.7,.2,150,1400);[hit(f'stones-0{i%3+1}',tr+.15*i,.32) for i in range(10)];boom(tr+1.1,.6)
[hit(f'wood-heavy-00{i%5}',b0(122)+.3*i,.24) for i in range(10)];hit('creak1',b0(123)+.2,.4);whoosh(b0(123)+.8,1.1,.2,150,1200);boom(b0(123)+1.95,.6);crowd(b0(123)+1.9,b0(131)+1.6,.75,.1);steps(b0(124),b0(126),.25,.12);[hit(f'plank-medium-00{i%5}',b0(124)+.21*i,.15) for i in range(18)];[whoosh(b0(126)+.12+.16*i,.4,.14) for i in range(6)];tm=W(127,1)-.1;whoosh(tm,.6,.3,150,1600);boom(tm,.5);fire(tm,b0(132),1.6);[hit(f'creak{i%3+1}',b0(130)+.22*i,.4) for i in range(5)];tb=W(131,1)-.1;boom(tb,.95);[hit(f'wood-heavy-00{i%5}',tb+.1*i,.32) for i in range(10)];boom(tb+1.1,.6)
wind(b0(132),b0(134),.06);hit('creak3',b0(134)+3,.2);whoosh(b0(135),.5);loop('loop-water-03',b0(137),b0(138),.7);[taiko(b0(138)+.1+.22*i,.4) for i in range(6)];crowd(b0(138),b0(139),.6);steps(W(140),b0(141),.16,.45);gallop(b0(141),b0(142));crowd(b0(141),b0(142),.8);te=W(141,4);fire(te,b0(142),1.3);boom(te,.6);tp=W(142,5);whoosh(tp,.8,.2,150,1400);boom(tp+.8,.8);hit('wood-heavy-002',tp+.8,.4);taiko(b0(143),.4)
hit('impact-bell-heavy-000',b0(145),.10,.6);wind(b0(146),b0(147),.06);hit('draw-knife2',W(147,6),.35);boom(W(147,6),.4);steps(b0(148),b0(149),.2,.3);crowd(b0(148),b0(149),.4);whoosh(b0(150)+.1,.7);whoosh(W(151),.6);hit('soft-heavy-001',W(152),.25);whoosh(W(152,3),.4,.18);boom(W(155,2),.35);[boom(W(k),.4) for k in(157,158,159)];wind(b0(161),b0(163),.07);steps(W(164),b0(165)-.8,.18,.5)
wind(b0(165),b0(172),.045);steps(b0(170)+.3,b0(171)-1,.05,.5)
boom(b0(172),.45);loop('loop-water-02',b0(172),b0(174),.45);[taiko(b0(174)+.25*i,.35) for i in range(4)];gallop(b0(175),b0(176),.3);crowd(b0(175),b0(176),.9,.05);clash(b0(175)+.4,b0(176),8,.22);arrows(b0(175),b0(176),7);wind(b0(176),b0(182),.07);[taiko(W(k),.6,54) for k in(178,179,180)];boom(W(181),.7);steps(b0(182),b0(183),.15,.5);hit('creak2',b0(182)+1.6,.25);fire(b0(183),b0(187),.18);wind(b0(187),b0(188),.09);heart(b0(187)+.4,.3);boom(b0(187)+1.7,.35)
hit('impact-bell-heavy-001',b0(188),.12,.5);fire(b0(191),b0(192),1.1);boom(b0(191),.6);steps(b0(193),b0(194)-.9,.14,.5);boom(W(194),.6)
# --- музыка: (файл, начало в треке, фраза от, фраза до, громкость)
E=lambda i:D if i is None else W(i)-.5
for f,o,a,b,v in [('teller-of-the-tales',2,0,32,1),('five-armies',0,32,58,1),('darkest-child',4,58,89,1.05),('teller-of-the-tales',88,90,105,1),('five-armies',62,105,132,1),('temple-of-the-manes',10,132,144,1.05),('heartbreaking',0,144,172,1),('five-armies',30,172,178,1.05),('heartbreaking',22,182,None,1.05)]:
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
