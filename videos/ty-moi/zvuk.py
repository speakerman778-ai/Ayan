# python3 zvuk.py выход.wav: шумы «Ты мой» без музыки поверх audio/dialog.mp3; синтез берётся из ../velikaya-ria/zvuk.py
import os,re
H=os.path.dirname(os.path.abspath(__file__));s=open(H+'/../velikaya-ria/zvuk.py').read()
a=s[:s.index('def pl(')].replace('134.95','131.0');a=re.sub(r"H=os\.path\.dirname\(os\.path\.abspath\(__file__\)\)","H=H",a)
exec(a);exec(re.search(r'def pl\(.*?\n',s)[0])
rms=lambda x:x/np.sqrt(np.mean(x**2))
def fon(a,b,lo,hi,g,kr=.35,wob=0,p=.3):# ровный фон места, стерео, с мягкими краями
    n=int((b-a)*R);x=rms(nz((n+2)/R,lo,hi)[:n])*g;tt=np.arange(n)/R;x=x*np.clip(np.minimum(tt/kr,(b-a-tt)/kr),0,1)*(1+wob*np.sin(tt*.9)*np.sin(tt*.37+1));pl(a,x,1,-p);pl(a,np.roll(x,9001),1,p)
# --- 1. переулок 0-12.2 ---
fon(0,12.35,700,7500,.02,.15);fon(0,12.35,60,260,.006)
for t in rg.random(70)*12:pl(t,pop(900+rg.random()*1600),.02+.03*rg.random(),rg.random()*1.6-.8)
pl(.05,growl(1.5),.26,.2);pl(.25,thump(90,.25),.35,.3);pl(.9,whoosh(.6,1400),.35);pl(1.55,whoosh(.45,2600),.5,-.2)
pl(1.98,thump(44,1.1),.55);pl(1.98,nz(.9,120,3200)*env(.9,.003,.16),.34);pl(2.0,splat(.25),.6,.3);pl(2.03,growl(.55),.15,.4);pl(2.12,splash(.8),.4,.2)
for i in range(16):pl(2.3+i*.09+rg.random()*.05,pop(260+rg.random()*400),.07,rg.random()*1.6-.8)
pl(3.15,whoosh(.55,1500),.35);pl(3.75,splash(.5),.14);pl(8.1,whoosh(.45,1200),.14);pl(9.6,whoosh(.3),.1);pl(11.25,whoosh(.35,1800),.3);pl(11.55,splash(.5),.16)
for t in(7.97,8.27,8.32,8.62):pl(t,step(110)+nz(.1,1500,6000)*env(.1,.004,.03)*.5,.18)
pl(4.35,thump(150,.15),.08);pl(7.05,chime(988,1.2),.05)
# --- 2. автобус 12.2-33 ---
n=int(20.9*R);tt=np.arange(n)/R;m=sum(np.sin(2*np.pi*f*tt+np.sin(tt*1.3)*2+k)*g for k,(f,g) in enumerate([(46,.25),(69,.3),(92,.35),(138,.2)]));m=rms(m)*.012*(1+.25*np.sin(tt*.8)*np.sin(tt*.31))*np.clip(np.minimum(tt/.3,(20.9-tt)/.35),0,1);pl(12.2,m,1)
fon(12.2,33.05,90,900,.009,.3,.3);fon(12.2,33.05,1500,6500,.006,.3)
for t in(13.4,16.5,19.3,21.2,24.9,27.4,30.9):pl(t,thump(62,.25),.16);pl(t+.13,thump(58,.25),.11);pl(t+.02,nz(.18,1800,5200)*env(.18,.004,.05),.035,.5)
for t in(14.1,17.9,22.0,26.6,29.0):pl(t,chime(2300,.25),.012,.6)
pl(14.55,nz(.25,500,2600)*env(.25,.04,.08),.1,-.3);pl(20.1,whoosh(.45,1300),.1,-.2);pl(20.5,thump(120,.18),.16,-.1)
pl(22.15,nz(.6,1200,5000)*np.sin(np.linspace(0,np.pi,int(.6*R)))**2,.04);pl(25.2,chime(740,.9),.08,.4);pl(25.45,chime(587,1.1),.08,.4)
def dyh(t,g,p=0):pl(t,nz(1.1,300,1500)*np.sin(np.pi*T(1.1)/1.1)**2,g,p);pl(t+1.4,nz(1.3,220,1000)*np.sin(np.linspace(0,np.pi,int(1.3*R)))**2,g*.8,p)
for t in(21.0,24.0,27.0,30.2):dyh(t,.035,-.25)
# --- 3. комната ночью 33-62.5 ---
fon(33,62.6,70,420,.0055,.3);fon(33,62.6,300,1100,.005,.5,.8)
for i in range(29):pl(33.4+i,nz(.02,2400,5200)*env(.02,.001,.004),.035+.01*(i%2),.55)
for i in range(4):pl(35.9+i*.34,step(100),.22,-.35+.06*i)
pl(34.9,nz(.5,900,3800)*env(.5,.1,.12)*(1+.9*np.sin(2*np.pi*13*T(.5))),.04,-.3)
def tkan(t,d,g,p=0):pl(t,nz(d,500,4200)*np.sin(np.linspace(0,np.pi,int(d*R)))**1.5*(.6+.4*np.sin(T(d)*40)),g,p)
tkan(37.15,.4,.09);tkan(42.8,.6,.16,.2);pl(43.35,thump(95,.3),.25,.2);tkan(43.5,.5,.1,-.1);pl(44.1,thump(82,.4),.42,-.15);pl(44.15,nz(.5,180,900)*env(.5,.03,.14),.16);tkan(44.75,.95,.2);tkan(46.3,.4,.07)
for i in range(3):pl(44.2+i*.17,chime(1500+i*230,.15),.012,.2)
def serd(t,g):pl(t,thump(74,.26),g*.3);pl(t+.18,thump(62,.24),g*.2)
t=51.6
while t<62.2:
    serd(t,.2+.4*min(1,max(0,(t-52.2)/2))*(1 if t<57.4 else .85));t+=.78 if t<54 else .62
pl(60.1,whoosh(.35,900),.05)
# --- 4. утро 62.5-78.6 ---
fon(62.5,78.7,200,900,.004,.4)
def ptitsa(t,f,p,g=.03):
    for k in range(3+int(rg.random()*3)):pl(t+k*.13,swp(f*(1+.1*rg.random()),f*(1.25+.2*rg.random()),.085)*np.sin(np.pi*T(.085)/.085)**2,g,p)
for t,f,p in((62.9,2700,.6),(64.3,3300,-.5),(66.4,2900,.7),(68.0,3500,-.6),(72.5,2800,.6),(75.2,3200,-.5),(77.2,2700,.6)):ptitsa(t,f,p)
for t in(63.2,66.2):dyh(t,.03,-.2)
pl(69.5,whoosh(.25),.3,-.1);tkan(69.6,.45,.14);pl(69.88,thump(95,.25),.22,-.3);pl(72.75,thump(140,.12),.06)
# --- 5. двор 78.6-100 ---
fon(78.6,100.1,250,1500,.012,.4,.7);fon(78.6,100.1,2500,7000,.0035,.5,.9)
from math import pi
for i in range(5):pl(78.95+i*.35,step(120)+nz(.1,2200,7500)*env(.1,.006,.03)*.6,.25,-.5+.09*i)
for i in range(7):pl(79.6+i*1.9,thump(190,.12),.045,.6)
pl(81.2,nz(.14,600,3000)*env(.14,.006,.04),.16);pl(82.9,chime(660,1.6),.07);pl(83.0,nz(.9,900,3200)*np.sin(np.linspace(0,np.pi,int(.9*R)))**2,.05)
for i in range(9):pl(83.0+i*.11,pop(380+50*i),.035,rg.random()-.5)
for i in range(8):serd(94.3+i*.7,.3-.015*i)
for t in(85.5,90.3,95.2,98.1):pl(t,whoosh(1.1,1600),.05,rg.random()-.5)
# --- 6. крыша 100-131 ---
fon(100,131,120,700,.0065,.4,.8);fon(100,131,50,170,.006,.6)
for t,p in((100.6,-.6),(102.2,.6),(106.0,-.5),(114.6,.6),(125.9,-.6),(128.6,.5)):pl(t,coo(),.05,p)
for i in range(9):pl(101.1+i*.1,nz(.07,500,3000)*env(.07,.01,.02),.05,-.6+.13*i)
b=nz(1.5,300,1700)*np.linspace(.6,1,int(1.5*R))*np.clip(np.minimum(T(1.5)/.1,(1.5-T(1.5))/.1),0,1);pl(104.22,b,.11);pl(105.7,chime(1240,.4),.04)
pl(108.62,whoosh(.3,2600),.3);pl(109.0,thump(160,.16)+nz(.16,700,3500)*env(.16,.002,.03)*.8,.42,.1);pl(114.0,whoosh(.4,1300),.1)
for i in range(4):serd(114.9+i*.62,.24+.05*i)
pl(117.25,whoosh(.35,2200),.3);tkan(117.5,.35,.2);pl(117.85,thump(100,.2),.2);tkan(118.05,.6,.12)
for i in range(4):serd(118.75+i*.66,.5-.05*i)
pl(118.7,nz(.09,900,4200)*env(.09,.008,.02),.07);pl(121.08,nz(.07,1200,4800)*env(.07,.005,.015),.08);tkan(121.3,.5,.08);dyh(121.4,.05)
pl(123.0,thump(130,.15),.07);tkan(124.6,.7,.08);pl(125.25,thump(110,.18),.14)
for t,f,p in((127.0,2900,.7),(129.9,3300,-.6)):ptitsa(t,f,p,.018)
# автор: музыки нет
mu[:]=0;fx*=np.interp(np.arange(N)/R,[0,130.1,131],[1,1,0])[:,None]
exec(s[s.index('# --- сведение'):].replace('1-.25*on','1-.5*on'))
