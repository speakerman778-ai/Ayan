"""Голос + щелчки, сталь, кот, лёгкая музыка -> mix.wav. Сначала node timing.mjs"""
import json,subprocess,os,re,numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt
from scipy.io import wavfile
J=json.load(open('timing.json'));C=J['C'];DUR=J['DUR'];SH=J['SHOTS'];E=[s[0] for s in SH[1:]]+[DUR]
src=open('../ozero/sfx.py').read(); exec("import re,sys\n"+src[src.index('SR=48000'):src.index("C={k:float")]); exec(src[src.index('db=lambda'):src.index('L=np.zeros')])
N=int((DUR+.6)*SR); L=np.zeros(N);R=L.copy();ML=L.copy();MR=L.copy()
def put(x,t,p,pan=0,w=.12,mus=0):
    i=int(t*SR); a,b=(ML,MR) if mus else (L,R)
    if i<0: x=x[-i:]; i=0
    n=min(len(x),N-i)
    if n<=0: return
    x=x[:n]; s=np.roll(x,17)*w if n>17 else 0*x; a[i:i+n]+=(x*(1-.35*pan)+s)*db(p); b[i:i+n]+=(x*(1+.35*pan)-s)*db(p)
def env(n,a=.05,b=.08): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.minimum(1,(n/SR-t)/b)
def nzs(d,a,b): x=bp(rng.standard_normal(int(d*SR)),a,b); return x/np.abs(x).max()
def slide(a,b,p=-26,pan=0): d=b-a; t=T(d); x=nzs(d,3000,6500)*np.sin(np.pi*np.minimum(1,t/d))**2*(.6+.4*np.sin(2*np.pi*60*t)); put(x,a,p,pan,.4)
def holo(t,p=-24): slide(t,t+.45,p); put(click(3,False),t+.02,p-4,.2,.3)                                          # деталь едет к месту: шорох, без голограммы
def small(k,t,p=-13,pan=0): put(click(k%4),t,p,pan)
def mid(t,p=-12,pan=0,k=0): slide(t-.30,t-.07,-28,pan); put(click(k),t-.11,p-9,pan); put(panel(),t,p,pan)
def big(t,p=-10,pan=0,k=0): slide(t-.42,t-.08,-26,pan); put(click(k),t-.12,p-10,pan); put(heavy(),t,p,pan,.2); put(click(k+1 if k<3 else 0),t+.055,p-7,pan)
def whoosh(t,d=.32,p=-24): q=T(d); put(nzs(d,500,3800)*np.sin(np.pi*q/d)**2.5,t-d*.55,p,0,.5)
def ding(f,d=.35): q=T(d); return (np.sin(2*np.pi*f*q)+.4*np.sin(4.02*np.pi*f*q))*np.exp(-q*9)*np.minimum(1,q/.002)
def step(t,p=-24): put(norm(md(.09,[(130,0,.016),(420,-9,.010)])+nz(.09,500,3000,-14,.008),0),t,p)
def soft(t,p=-20,pan=0): put(norm(nz(.16,120,900,0,.035,.004)+md(.16,[(92,-4,.03)]),0),t,p,pan)            # плюш
def servo(a,b,p=-25,pan=0,f0=150,f1=230):                                                                        # моторчик клешни
    d=b-a; q=T(d); f=np.interp(q,[0,.12,d-.1,d],[f0*.6,f1,f1,f0*.7]); ph=2*np.pi*np.cumsum(f)/SR; put(norm(sum(np.sin(ph*h)/h for h in (1,2,3,5,7)),0)*env(len(q),.04,.05)+.18*nzs(d,1500,5000)*env(len(q),.04,.05),a,p,pan)
def boing(t,p=-20): q=T(.45); put(np.sin(2*np.pi*(210*q+60*np.sin(2*np.pi*13*q)/13))*np.exp(-q*7),t,p,.1)
def babble(a,b,p=-34,pan=0,k=5):                                                                                 # гул голосов без слов
    d=b-a; n=int(d*SR); q=np.arange(n)/SR; x=np.zeros(n)
    for i in range(k):
        f=120+90*rng.random(); am=np.clip(np.interp(q,np.arange(0,d+.4,.13),rng.random(len(np.arange(0,d+.4,.13)))*1.6-.5),0,1); s=np.sign(np.sin(2*np.pi*(f*q+3*np.sin(2*np.pi*.7*q+i)/2)))*.5; c=500+500*rng.random(); x+=am*bp(s,c,c*2.2)
    put(norm(x,0)*env(n,.15,.15),a,p,pan,.4)
def laugh(a,b,p=-24):
    x=a
    while x<b-.2:
        for k in range(5):
            r=T(.10); f=250-14*k; put(norm(bp(sum(np.sin(2*np.pi*f*h*r)/h for h in range(1,14)),500,2400)*np.sin(np.pi*r/.10)**.7+.2*nzs(.10,1500,5000)*np.exp(-r*30),0),x+k*.145,p-k*.8,.1,.35)
        x+=.95
T_=J['T']; HI=J['HITS']
def meow(t,d=.6,p=-17,f0=520,f1=760,f2=430,pan=0):                                                               # «мяу»: гласная плывёт И-А-У
    q=T(d); u=q/d; f=np.interp(u,[0,.28,1],[f0,f1,f2])*(1+.012*np.sin(2*np.pi*6*q)); ph=2*np.pi*np.cumsum(f)/SR; x=sum(np.sin(ph*h)/h**.9 for h in range(1,12)); o=np.sin(np.pi*np.clip(u*1.05,0,1))**.8
    lo=bp(x,350,1200); hi=bp(x,1100,3200); m=np.interp(u,[0,.3,.7,1],[.3,1,.7,.1]); put(norm((lo+hi*m)*o,0),t,p,pan,.25)
def purr(a,b,p=-27):
    d=b-a; n=int(d*SR); q=np.arange(n)/SR; put(norm(nzs(d,60,420)*(.5+.5*np.sign(np.sin(2*np.pi*25*q))*np.abs(np.sin(2*np.pi*25*q))**.5)*(.6+.4*np.sin(2*np.pi*.55*q)),0)*env(n,.2,.2),a,p,0,.3)
def scratch(a,b,p=-20,metal=0):
    x=a
    while x<b: q=T(.13); put(norm(nzs(.13,1800,7500)*np.sin(np.pi*q/.13)**.7*(.6+.4*np.sin(2*np.pi*70*q))+(.5*np.sin(2*np.pi*2350*q)*np.exp(-q*12) if metal else 0),0),x,p-3*rng.random(),.25); x+=.21
def drill(a,b,p=-24): servo(a,b,p,.1,180,320); d=b-a; put(nzs(d,2500,8000)*env(int(d*SR),.05,.05),a,p-8)
def weld(a,b,p=-25): d=b-a; n=int(d*SR); q=np.arange(n)/SR; g=np.repeat(rng.random(int(d*45)+2),int(SR/45)+1)[:n]; put(norm(nzs(d,1500,9000)*(.3+.7*(g>.35))+.25*np.sign(np.sin(2*np.pi*100*q)),0)*env(n,.03,.05),a,p)
def hiss(t,d=.7,p=-23): q=T(d); put(nzs(d,2500,11000)*np.exp(-q*4.5)*np.minimum(1,q/.01),t,p,0,.5)
def crack(t,p=-14): [put(norm(nz(.05,400,6000,0,.006),0),t+x,p-6*rng.random(),(-.4,.4)[k%2]) for k,x in enumerate((0,.07,.11,.24,.31,.52,.58,.9))]
def blip(t,f=1318,p=-24,d=.12): put(ding(f,d),t,p)
def room(a,b,lo,hi,p): put(nzs(b-a,lo,hi)*env(int((b-a)*SR),.2,.2),a,p,0,.6)
# фон: ночь, ветер за окном, часы; внутри бункера глухо
room(0,DUR,90,420,-47); room(C['prih']-.6,C['stv'],250,1100,-36); x=C['pya']-.4
while x<C['otv']-.3: put(click(2,False),x,-31,.5); put(click(1,False),x+.5,-33,.5); x+=1.0
for s,p in zip(SH[1:],SH[:-1]): whoosh(s[0],.22,-31)
# 0–16: кот орёт, дверь, ручка, скребёт
meow(.0,.75,-13,540,820,430); meow(1.05,.8,-12,560,880,420); q=T(1.1); put(np.sin(2*np.pi*(150*q+30*np.sin(2*np.pi*2.2*q)))*.4*env(len(q))*(np.sin(2*np.pi*31*q)>0),C['dost'],-30); put(heavy(),C['dost']+1.2,-13); put(click(1),C['dost']+1.24,-15); soft(C['pry']+.1,-20); put(click(0),C['ruc']-.05,-11); put(heavy(),C['ruc']+.28,-14); meow(C['ruc']+.3,.4,-18,600,800,520)
drill(C['poe']+.25,C['kru']-.1); holo(T_['knob'][0]); mid(T_['knob'][1],-12,.1,1); [put(norm(md(.09,[(900,0,.012)]),0),C['tep']+.15+k*.2,-24,.2) for k in range(4)]; scratch(C['skr']-.25,C['do_']-.05,-17); meow(C['do_']-.05,.7,-24,480,640,400)
# стальной лист, болты, лапа, порог, засовы
holo(T_['sheet'][0]); big(T_['sheet'][1],-9); put(norm(md(.8,[(410,0,.2),(930,-6,.13),(1710,-10,.08)]),0),T_['sheet'][1]+.02,-22); drill(C['zat']-.05,T_['bolt']-.1); [small(k,T_['bolt']+k*.09,-12,(-.3,.3)[k%2]) for k in range(6)]; scratch(C['skr2']-.05,C['togda']-1.5,-20,1); meow(C['togda']-1.2,.5,-22,500,560,400)
[soft(C['lapa']-1.5+k*.33,-22,(-.4,.4)[k%2]) for k in range(11)]; [put(ding(196+18*k,.3),C['tol2']+k*.12,-27) for k in range(5)]
holo(T_['sill'][0]); big(T_['sill'][1],-9,0,2); holo(T_['seal'][0],-24); mid(T_['seal'][1],-15); [(slide(x-.05,x+.1,-20),put(panel(),x+.12,-11,.2),put(click(k),x+.13,-11,.2)) for k,x in enumerate(T_['lock'])]; [put(ding(f,.35),C['zas']+.75+k*.08,-25) for k,f in enumerate((784,988,1175))]; [put(nzs(.12,900,4000)*np.hanning(int(.12*SR)),C['zas']+.85+k*.22,-27) for k in range(5)]
# балкон: кот, решётка, жидкий, ставня
[put(nzs(.10,900,3500)*np.hanning(int(.10*SR)),C['prih']-.6+k*.21,-25) for k in range(6)]; meow(C['bal']+.45,.55,-15,520,700,430); holo(T_['grid'][0]); big(T_['grid'][1],-10,0,1); [put(norm(md(.4,[(f,0,.12),(f*2.7,-8,.06)]),0),T_['grid'][1]+.05+k*.05,-24,.4*(k-2)/2) for k,f in enumerate((620,700,780,860,940))]
d=1.3; q=T(d); put(norm(np.sin(2*np.pi*(210*q+140*q*q+22*np.sin(2*np.pi*5*q)/5))*env(len(q))+.4*nzs(d,300,1400)*env(len(q)),0),C['proh']+.3,-25); soft(C['on']-.12,-13); boing(C['on']+.35,-20); boing(C['on']+.75,-25)
small(1,T_['shut'],-13); a,b=T_['shut'],T_['shutE']; x=a
while x<b: put(click(int(x*31)%4,False),x,-16); x+=.055
servo(a,b,-24,0,90,140); big(b,-7,0,1)
# капсула: сварка, стены, крыша, люк, штурвал, трещит пол
weld(C['vok']-.1,C['sten']); [(holo(T_[k][0],-23),big(T_[k][1],-10+i%2,(-.2,.2)[i%2],i%4)) for i,k in enumerate(('fl','back','side','front','roof','hatch'))]; hiss(T_['hatch'][1]+.1,.6,-25)
d=1.35; servo(T_['wheel'],T_['wheel']+d,-26,0,110,170); [put(click(k%4),T_['wheel']+k*.13,-16) for k in range(10)]; big(T_['wheel']+d,-9,0,3); meow(C['seif']+1.7,.5,-21,480,560,400)
q=T(1.2); put(norm(np.sin(2*np.pi*(62*q-9*q*q))*env(len(q))*(.6+.4*np.sin(2*np.pi*17*q)),0),C['no']+.35,-20); crack(T_['crack'],-11); put(heavy(),T_['crack'],-9); crack(T_['crack']+1.1,-19)
holo(T_['legs'][0]); drill(C['chet']-.2,C['gid']-.05,-27); [big(T_['legs'][1]+k*.05,-12-2*k,(-.5,.5,-.3,.3)[k],k) for k in range(4)]; hiss(T_['legs'][1]+.1); a,b=T_['lift'],T_['liftE']; servo(a,b,-19,0,70,150); hiss(a,.8,-24); hiss(b,.9,-21); put(panel(),b,-12)
[(soft(C['tep2']+.05+k*.62,-17),meow(C['tep2']+.0+k*.62,.3,-25,620,760,520)) for k in range(2)]; [put(ding(f,.3),C['dop']+.6+k*.1,-26) for k,f in enumerate((988,1175,988,1175))]
put(ding(147,.8),C['sm']-.2,-19); put(ding(139,.9),C['sm']+.25,-19); purr(C['sm']-.1,C['shk'],-29); a,b=T_['ward'],T_['wardE']; d=b-a; n=int(d*SR); q=np.arange(n)/SR; put(norm(nzs(d,90,700)*(.6+.4*np.sin(2*np.pi*9*q)),0)*env(n,.1,.1),a,-18); [step(a+k*.33,-21) for k in range(int(d/.33))]
# внутри: матрас, лампа, столик, чай, вентиляция, кот в трубе
[(holo(T_[k][0],-25)) for k in ('matr','scon','tbl','v1','v3','vgr','vfl','tv','cam','feed')]; soft(T_['matr'][1],-10); boing(T_['matr'][1]+.03,-23); small(1,T_['scon'][1],-12,-.3); put(ding(1568,.4),T_['scon'][1]+.06,-24); mid(T_['tbl'][1],-15,.4,2); put(norm(md(.3,[(2100,0,.05)]),0),T_['tbl'][1]+.07,-24,.4)
[put(nzs(.35,300,1500)*np.hanning(int(.35*SR)),C['dush']-.8+k*.62,-25) for k in range(3)]; big(T_['v1'][1],-11,-.3); put(norm(md(.7,[(210,0,.2),(560,-6,.12)]),0),T_['v1'][1]+.02,-21); room(T_['v1'][1]+.1,C['gov'],400,2200,-33); [put(ding(f,.5),C['ven']+.55+k*.1,-26) for k,f in enumerate((784,988,1318))]
[put(norm(md(.22,[(180,0,.05),(430,-5,.04)]),0),C['cher']+.35+k*.19,-19,-.3) for k in range(5)]; meow(C['myau']+.02,.62,-19,540,800,430); meow(C['myau']+.06+.55,.5,-29,540,800,430,.5); put(ding(196,.4),C['myau']+.75,-21)
big(T_['v3'][1],-10,-.3,1); [put(norm(md(.3,[(300+60*k,0,.06),(800,-6,.04)]),0),T_['v3'][1]+.07*k,-20) for k in range(3)]; mid(T_['vgr'][1],-13,-.2,1); mid(T_['vfl'][1],-13,-.2,3); d=1.7; room(C['sher']-.2,C['sher']+d,800,5000,-29); purr(C['sher']+.6,C['kota'],-31)
# экран, QuicVPN, птички, падение
drill(C['vesh']-.1,T_['tv'][0]+.2,-28); mid(T_['tv'][1],-12,.2,0); put(ding(420,.14),C['no2']-.02,-18); put(ding(330,.22),C['no2']+.13,-18); meow(C['otk']+.25,.45,-22,470,520,380); small(1,C['vpn']-.02,-13); [put(ding(f,.4),C['vpn']+.06+k*.08,-18) for k,f in enumerate((1046,1318,1568))]
def bird(t,p=-27,pan=0): [put((lambda q:np.sin(2*np.pi*((2600+300*k)*q+4500*q*q))*np.sin(np.pi*q/.07)**1.2)(T(.07)),t+k*.10,p,pan) for k in range(3)]
x=C['pti']-.1; k=0
while x<T_['fall']-.1: bird(x,-29,(-.5,.4,.1)[k%3]); x+=.52+.2*(k%2); k+=1
x=C['rov']-.1
while x<C['min']+.6: put(click(1,False),x,-23); x+=.09
put(ding(988,.6),C['min']+.72,-20); soft(T_['push'],-14); slide(T_['push'],T_['fall'],-24); put(heavy(),T_['fall'],-6); [put(norm(md(.5,[(f,0,.04),(f*1.6,-5,.03)]),0),T_['fall']+.02+.045*k,-20-k,(-.5,.5)[k%2]) for k,f in enumerate((2300,3100,2700,3900,2500,3300,4100))]; put(norm(nz(.5,2500,12000,0,.07),0),T_['fall'],-15); meow(T_['fall']+.75,.4,-23,500,600,420)
a,b=T_['foam'],T_['foamE']; [soft(a+(b-a)*k/14,-16-(k%3),(k%5-2)/3) for k in range(14)]; mid(T_['cam'][1],-13,.3,1); servo(T_['cam'][1]+.1,C['dat'],-29,.3,300,420); [(blip(T_['sens']+k*.07,1568+90*k,-24),) for k in range(6)]; mid(T_['feed'][1],-12,.2,2); [put(norm(nz(.03,900,5000,0,.006),0),T_['kib']+.05+k*.035+.01*rng.random(),-20-3*rng.random(),.1) for k in range(34)]; blip(C['nas']-.1,1976,-21,.3); [put(norm(nz(.05,700,4500,0,.010),0),C['nas']+1.35+k*.19,-20) for k in range(11)]; purr(C['nas']+1.3,C['pozd']-.3,-27)
# поздравляем
[put(ding(f,.8),C['pozd']-.08+k*.10,-16) for k,f in enumerate((523,659,784,1046,1318))]; put(norm(nz(.2,300,9000,0,.03),0),C['pozd']-.05,-11); put(norm(nz(.2,300,9000,0,.03),0),C['post']-.02,-14); [put(nzs(.14,2500,8000)*np.hanning(int(.14*SR)),C['pozd']+.5+k*.17,-31) for k in range(16)]
# тишина и финал
[blip(C['pya']-.15+k*.24,1760,-23,.12) for k in range(3)]; put(ding(98,1.2),C['tish']-.2,-24); put(ding(220,.7),C['ne']+.2,-26)
servo(T_['open']-.5,T_['open'],-24,0,110,170); hiss(T_['open'],.7,-21); put(panel(),T_['open'],-13); [(slide(x-.05,x+.08,-21),put(panel(),x+.1,-12,.2),put(click(k),x+.11,-12,.2)) for k,x in enumerate(T_['unl'])]
d=1.0; q=T(d); put(norm(np.sin(2*np.pi*(118*q+22*np.sin(2*np.pi*1.7*q)))*(.5+.5*np.sign(np.sin(2*np.pi*37*q)))*env(len(q),.1,.2),0),T_['door'],-24); [step(T_['door']+.35+k*.28,-23) for k in range(3)]; purr(C['kots']-.3,C['ty']-.05,-24); [soft(C['trog']+.35+k*.35,-25) for k in range(3)]; purr(C['or']+.6,DUR,-25)
# панели встают по очереди: стук на каждую; гвозди в порог
for k_,n_,p_ in (('fl',4,-17),('back',6,-15),('side',4,-16),('front',7,-15),('roof',5,-14)):
    a,b=T_[k_]
    for i in range(n_-1): x=a+.34+(b-a-.34)*i/(n_-1); put(panel(),x,p_-(i%2),(-.4,.4)[i%2]); put(click(i%4),x+.01,p_-3)
for i in range(7): put(norm(md(.18,[(700+45*i,0,.05),(1900,-8,.03)]),0),T_['grid'][0]+.30+i*.055,-21,(i-3)/5)
for x in (0,.24,.48): put(norm(md(.16,[(240,0,.03),(1450,-5,.02),(3100,-10,.012)]),0),T_['sill'][1]+x,-12,.2)
# музыка: мягкие щипки и бас, 112 уд/мин; замирает на бедах, в финале молчит
B=60/112; hz=lambda m:440*2**((m-69)/12)
def pl(m,d=.55,b=7): q=T(d); return sum(np.sin(2*np.pi*hz(m)*h*q)*np.exp(-q*(b+4*h))/h**1.3 for h in range(1,7))*np.minimum(1,q/.002)*np.minimum(1,(d-q)/.02)
def bass(m,d=.42): q=T(d); return (np.sin(2*np.pi*hz(m)*q)+.35*np.sin(4*np.pi*hz(m)*q))*np.exp(-q*5)*np.minimum(1,q/.005)*np.minimum(1,(d-q)/.02)
CHD=[(57,60,64,67),(53,57,60,64),(60,64,67,71),(55,59,62,67)]; ql=[(C['lapa']-2.2,C['tol2']),(C['on']-.1,C['okno']-.3),(C['no']-.1,C['chet']-.4),(C['sm']-.4,C['shk']-.1),(C['gov']-.4,C['poe3']),(C['no2']-.1,C['vpn']),(T_['fall'],C['dob']),(C['pya']-.6,DUR)]
for b in range(int(DUR/B)):
    t=b*B; c=CHD[(b//4)%4]; quiet=any(p<=t<q for p,q in ql); lv=0 if t<C['obs'] else 1 if t<C['vok'] else 2
    if quiet:
        if b%2==0 and t<C['tish']: put(bass(c[0]-24,.5),t,-15,mus=1)
        continue
    q=T(.16); put(np.sin(2*np.pi*(48*q+3.0*(1-np.exp(-q*32))))*np.exp(-q*20),t,-8 if b%2==0 else -15,mus=1); put(bass(c[0]-12),t,-11,mus=1); put(bass(c[0]-12+(7 if b%4==3 else 0),.25),t+B*.75,-15,mus=1)
    if b%2: put(nz(.09,1800,9000,0,.02),t,-19,mus=1)
    for h in range(2): put(nz(.03,7000,14000,0,.006),t+h*B/2,-25,.3,mus=1)
    pat=[(0,0),(.5,2),(.75,1)] if b%2==0 else [(.25,3),(.5,1),(.75,2)]
    for h,k in pat: put(pl(c[k]+12),t+h*B,-14,(-.5,.5)[k%2],.3,1)
    if lv and b%4==0: [put(pl(m,1.6,1.5),t,-20,(-.6,0,.6,.3)[k],.3,1) for k,m in enumerate(c)]
    if lv==2 and b%4 in (1,3): put(pl(c[(b//2)%4]+24,.5,6),t+B/2,-19,.4,.3,1)
v=np.frombuffer(subprocess.run(f"ffmpeg -v error -i tts/voice_fit.wav -f f32le -ac 1 -ar {SR} -",shell=True,capture_output=True,check=True).stdout,np.float32).astype(float)[:N]; vo=np.zeros(N); vo[:len(v)]=v
e=np.convolve(np.abs(vo[::48]),np.ones(160)/160,'same'); e=np.repeat(np.clip(e/.03,0,1),48); e=np.pad(e,(0,max(0,N-len(e))))[:N]; act=e>.5
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); m=.5*(ML+MR); g=db(rms(vo[act])-15.6-rms(m[act])); duck=1-.30*e
o=np.stack([vo+(L*(1-.12*e))+ML*g*duck, vo+(R*(1-.12*e))+MR*g*duck],1); n=int(DUR*SR); o=o[:n]; o[-int(.3*SR):]*=np.linspace(1,0,int(.3*SR))[:,None]
o=np.where(np.abs(o)>.8,np.sign(o)*(.8+.19*np.tanh((np.abs(o)-.8)/.19)),o); wavfile.write('mix.wav',SR,(o*32767).astype(np.int16))
print('голос',round(rms(vo[act]),1),'музыка',round(rms((m*g*duck)[act]),1),'пик',round(20*np.log10(np.abs(o).max()),1),'длина',DUR)
for k in ('sheet','front','legs','v3','feed'): i=int(T_[k][1]*SR); print(k,round(20*np.log10(np.abs((L+R)[i:i+4000]/2).max()+1e-9),1))
