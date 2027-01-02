# python3 zvuk.py выход.wav: шумы «По пути» без музыки поверх audio/dialog.mp3; синтез берётся из ../velikaya-ria/zvuk.py
import os,re
H=os.path.dirname(os.path.abspath(__file__));s=open(H+'/../velikaya-ria/zvuk.py').read()
a=s[:s.index('def pl(')].replace('134.95','122.0');a=re.sub(r"H=os\.path\.dirname\(os\.path\.abspath\(__file__\)\)","H=H",a)
exec(a);exec(re.search(r'def pl\(.*?\n',s)[0])
rms=lambda x:x/np.sqrt(np.mean(x**2))
def fon(a,b,lo,hi,g,kr=.35,wob=0,p=.3):# ровный фон места, стерео, с мягкими краями
    n=int((b-a)*R);x=rms(nz((n+2)/R,lo,hi)[:n])*g;tt=np.arange(n)/R;x=x*np.clip(np.minimum(tt/kr,(b-a-tt)/kr),0,1)*(1+wob*np.sin(tt*.9)*np.sin(tt*.37+1));pl(a,x,1,-p);pl(a,np.roll(x,9001),1,p)
# --- 1. автобус 0-33.2 ---
n=int(33.3*R);tt=np.arange(n)/R;m=sum(np.sin(2*np.pi*f*tt+np.sin(tt*1.3)*2+k)*g for k,(f,g) in enumerate([(46,.25),(69,.3),(92,.35),(138,.2)]));m=rms(m)*.012*(1+.25*np.sin(tt*.8)*np.sin(tt*.31))*np.clip(np.minimum(tt/.05,(33.3-tt)/.35),0,1);pl(0,m,1)
fon(0,33.35,90,900,.009,.05,.3);fon(0,33.35,1500,6500,.006,.05)
for t in(4.4,8.9,13.95,18.5,22.9,26.9,31.0):pl(t,thump(62,.25),.14);pl(t+.13,thump(58,.25),.1);pl(t+.02,nz(.18,1800,5200)*env(.18,.004,.05),.03,.5)
for t in(6.6,12.0,20.9,29.0):pl(t,chime(2300,.25),.012,.6)
def dyh(t,g,p=0):pl(t,nz(1.1,300,1500)*np.sin(np.pi*T(1.1)/1.1)**2,g,p);pl(t+1.4,nz(1.3,220,1000)*np.sin(np.linspace(0,np.pi,int(1.3*R)))**2,g*.8,p)
def tkan(t,d,g,p=0):pl(t,nz(d,500,4200)*np.sin(np.linspace(0,np.pi,int(d*R)))**1.5*(.6+.4*np.sin(T(d)*40)),g,p)
pl(.0,whoosh(.35,1900),.3,-.2);pl(.06,thump(78,.3),.3);tkan(.1,.3,.12,-.3)
for t,g in((1.3,.12),(1.95,.12),(5.05,.1),(14.6,.2),(16.1,.16),(17.3,.2),(19.45,.16)):pl(t,whoosh(.28,1700),g,-.25)
pl(11.8,whoosh(.25,1300),.1,-.3);pl(14.85,thump(70,.3),.22)
for t in(23.6,23.92,27.16,27.4):pl(t,step(105),.2,-.3)
tkan(24.2,.5,.08,-.2);pl(25.25,chime(740,.9),.07,.4);pl(25.5,chime(587,1.1),.07,.4);pl(27.45,thump(66,.35),.3)
for t in(30.65,30.9):pl(t,step(95),.14,-.3)
tkan(30.9,.6,.14,-.25);pl(31.25,thump(82,.4),.36,-.25);pl(31.3,nz(.4,180,900)*env(.4,.03,.12),.12);pl(32.2,nz(.6,300,1400)*np.sin(np.linspace(0,np.pi,int(.6*R)))**2,.06,-.3)
# --- 2. комната ночью 33.2-57.6 ---
fon(33.1,57.7,70,420,.0055,.3);fon(33.1,57.7,300,1100,.005,.5,.8)
for i in range(24):pl(33.6+i,nz(.02,2400,5200)*env(.02,.001,.004),.03+.01*(i%2),.55)
STEP=[36.1,36.46,36.8,37.1]
for i,t in enumerate(STEP):pl(t,step(100),.2,-.35+.06*i)
tkan(37.75,.4,.08);tkan(43.6,.6,.16,.2);pl(44.2,thump(95,.3),.22,.2);pl(44.95,thump(82,.4),.38,-.15);pl(45.0,nz(.5,180,900)*env(.5,.03,.14),.14);tkan(45.55,.95,.2);tkan(47.0,.4,.07)
for i in range(3):pl(45.05+i*.17,chime(1500+i*230,.15),.012,.2)
def serd(t,g):pl(t,thump(74,.26),g*.3);pl(t+.18,thump(62,.24),g*.2)
t=47.2
while t<55:serd(t,.2+.45*min(1,max(0,(t-48)/4)));t+=.74 if t<50 else .6
pl(55.1,nz(2.0,260,1500)*np.sin(np.linspace(0,np.pi,int(2.0*R)))**1.2,.13,.2)
# --- 3. утро 57.6-73.4 ---
fon(57.5,73.5,200,900,.004,.3)
def ptitsa(t,f,p,g=.03):
    for k in range(3+int(rg.random()*3)):pl(t+k*.13,swp(f*(1+.1*rg.random()),f*(1.25+.2*rg.random()),.085)*np.sin(np.pi*T(.085)/.085)**2,g,p)
for t,f,p in((57.8,2700,.6),(59.0,3300,-.5),(60.2,2900,.7),(65.4,3500,-.6),(68.7,2800,.6),(72.5,3200,-.5)):ptitsa(t,f,p)
for t in(58.0,):dyh(t,.03,-.2)
pl(61.2,whoosh(.25),.3,-.1);tkan(61.25,.45,.14);pl(61.5,thump(95,.25),.22,-.3);pl(64.5,thump(140,.12),.05);tkan(69.4,.35,.08,-.2)
# --- 4. двор 73.4-90.8 ---
fon(73.3,90.9,250,1500,.012,.3,.7);fon(73.3,90.9,2500,7000,.0035,.4,.9)
for i in range(6):pl(73.35+(i+1)*1.75/6,step(120)+nz(.1,2200,7500)*env(.1,.006,.03)*.6,.24,-.6+.1*i)
for i in range(7):pl(74.2+i*2.3,thump(190,.12),.04,.6)
for t in(75.8,81.2,86.9,89.6):pl(t,whoosh(1.1,1600),.045,rg.random()-.5)
pl(80.15,whoosh(.4,1500),.16,.3);pl(80.8,chime(880,1.4),.06,.2);pl(80.95,chime(1174,1.4),.045,.3);pl(82.4,thump(84,.3),.24)
for t in(87.5,87.8):pl(t,step(115),.16,.3)
pl(88.05,whoosh(.3,1500),.12,.2);tkan(88.2,.3,.07,.2)
# --- 5. крыша 90.8-122 ---
fon(90.7,122,120,700,.0065,.3,.8);fon(90.7,122,50,170,.006,.4)
for t,p in((91.2,-.6),(97.9,.6),(103.3,-.5),(112.2,.6),(119.0,-.6)):pl(t,coo(),.05,p)
for i in range(4):serd(103.0+i*.66,.28+.05*i)
pl(107.3,chime(1318,.9),.05,-.2);pl(108.7,whoosh(.35,2200),.24);tkan(109.0,.35,.18);pl(109.35,thump(100,.2),.16);tkan(109.55,.6,.1)
for i in range(4):serd(110.3+i*.66,.5-.05*i)
pl(110.2,nz(.09,900,4200)*env(.09,.008,.02),.07);pl(112.72,nz(.07,1200,4800)*env(.07,.005,.015),.08);tkan(112.9,.5,.08);dyh(113.1,.05)
for i in range(13):pl(116.45+i*5.9/13,step(104),.15,-.25)
for i in range(12):pl(116.6+i*5.9/12,step(92),.15,.25)
for t,f,p in((114.3,2900,.7),(118.7,3300,-.6),(120.6,2800,.5)):ptitsa(t,f,p,.018)
# автор: музыки нет
mu[:]=0;fx*=np.interp(np.arange(N)/R,[0,121.2,122],[1,1,0])[:,None]
exec(s[s.index('# --- сведение'):].replace('1-.25*on','1-.5*on'))
