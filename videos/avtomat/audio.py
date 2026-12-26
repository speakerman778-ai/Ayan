"""Голос + щелчки, клешня, зал, лёгкая музыка -> mix.wav. Сначала node timing.mjs"""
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
def holo(t,p=-21): put(click(3,False),t+.03,p,.2,.3)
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
# воздух зала: гул, шаги; ночью — тишина и холодильный гул автомата; дома — часы
def seg(w,a,b): return
nA,nB=C['noch']-.15,C['utr']-.15; H0=C['dom']-.15
for a,b,p in ((0,nA,-40),(nB,H0,-40)): n=int((b-a)*SR); q=np.arange(n)/SR; put(nzs(b-a,180,1100)*env(n,.3,.2)*(.8+.2*np.sin(2*np.pi*.23*q)),a,p,0,.7)
for a,b in ((0,C['tish']),(C['no'],C['pri']),(C['che'],C['str']-.2),(C['vech']-.1,C['neo']-.4),(C['utr'],C['kid2']),(C['pry'],C['sam'])): babble(a,b,-36)
n=int((nB-nA)*SR); q=np.arange(n)/SR; put((np.sin(2*np.pi*100*q)+.4*np.sin(2*np.pi*200*q))*env(n,.2,.2),nA,-39)
n=int((DUR-H0)*SR); put(nzs(DUR-H0,120,500)*env(n,.2,.2),H0,-47)
x=H0+.3
while x<DUR-.2: put(click(2,False),x,-36,.5); put(click(1,False),x+.5,-38,.5); x+=1.0
for s,p in zip(SH[1:],SH[:-1]):
    if s[2]: whoosh(s[0],.24,-28)
# начало: клешня несёт
servo(0,1.6,-26); put(ding(1568,.3),.05,-22); put(click(1),.02,-16); [put(ding(f,.3),C['mozh']-.1+k*.08,-25) for k,f in enumerate((784,988,1175))]
[soft(C['krov']+.1+k*.16,-24,(-.4,.4)[k%2]) for k in range(4)]; put(ding(1318,.3),C['tep'],-26); put(ding(1568,.3),C['tep']+.7,-26)
put(norm(md(.12,[(420,0,.02),(1500,-6,.012)]),0),C['pop']+.05,-19); [soft(C['pop']+.3+k*.24,-23) for k in range(5)]; put(norm(md(.14,[(300,0,.03),(1100,-6,.015)]),0),C['okn']+.1,-17); boing(C['okn']+1.2,-23)
# хватает
servo(C['pyat']-.15,J['GRAB0']-.05,-22,.1); put(panel(),J['GRAB0'],-11); put(click(2),J['GRAB0']+.06,-14); servo(J['GRAB0']+.12,C['poe']-.15,-24)
for k in range(5): slide(C['poe']+.1+k*.30,C['poe']+.36+k*.30,-31,(-.4,.4)[k%2])
slide(J['TIE']-.5,J['TIE']-.05,-25); put(click(0),J['TIE'],-13); put(norm(md(.08,[(700,0,.015)]),0),J['TIE']+.02,-19); put(ding(1318,.4),J['TIE']+.15,-23)
q=T(1.0); [put(nzs(1.0,90,420)*np.sin(np.pi*q)**2,C['tish']+.35+k*1.15,-30) for k in range(2)]
# играют, трясут
[put(click(1+k%3),C['no']+.15+k*.21,-22,.3) for k in range(9)]; put(ding(196,.4),C['nik']+.25,-24); put(ding(165,.5),C['nik']+.55,-24)
a,b=C['lyu']-.1,C['pri']-.25; x=a
k=0
while x<b: put(heavy(),x,-19 if x<C['try_'] else -15,(-.4,.4)[k%2]); put(norm(nz(.15,1800,6500,0,.03),0),x+.03,-28); x+=.185; k+=1
babble(a,b,-29)
for k in range(9): soft(C['let_']+k*.28,-16-(k%3)*2,(-.6,.6,-.2)[k%3])
d=1.9;q=T(d); put(nzs(d,200,1500)*(.5+.5*np.sin(2*np.pi*1.8*q))*env(len(q),.1,.1),C['let_'],-24); put(norm(md(.25,[(110,0,.05),(300,-6,.03)]),0),C['nos']+1.12,-10); d=.7;q=T(d); put(np.sin(2*np.pi*(900*q-420*q*q))*np.sin(np.pi*q/d)*.5,C['nos']+1.4,-31)
# броски: взмах, шлёп в лоток, дверца
for s in SH:
    for h in (s[5] or []): whoosh(h,.2,-23); soft(h+.42,-17,-.3)
    if s[6]: put(norm(md(.14,[(310,0,.03),(1200,-7,.015)]),0),s[6],-14,-.3); put(ding(1568,.3),s[6]+.35,-24)
d=C['otd']-C['che']; x=C['che']-.1
while x<C['gor']+.9: step(x,-24-4*rng.random()); x+=.075
babble(C['etot'],C['etot']+2.4,-29); [put(ding(f,.5),C['vse']+k*.09 if 'vse' in C else C['otd']+.6+k*.09,-22) for k,f in enumerate((784,988,1175,1568))]
for k in range(14): put(norm(nz(.05,2500,8000,0,.018,.006),0),C['smo']-.2+k*.12,-29,.2)
# стена из зайцев
A,Bz=J['WB']; [soft(A+(Bz-A)*i/33+.32,-16-(i%3),((i%8)-3.5)/6) for i in range(33)]; [put(click(i%4,False),A+(Bz-A)*i/33+.32,-26,((i%8)-3.5)/6) for i in range(0,33,2)]
F=J['FURN']; holo(F['bed'][0]); big(F['bed'][1],-10,-.1); holo(F['lamp'][0]); mid(F['lamp'][1],-12,-.4,1); put(click(1),F['lamp'][1]+.14,-15,-.4); put(ding(1318,.4),F['lamp'][1]+.17,-23); holo(F['ket'][0]); mid(F['ket'][1],-12,.4,2); put(click(0),C['roz']+.15,-13,.4); put(norm(nz(.10,3000,9000,0,.02),0),C['roz']+.17,-22,.4)
# чайник: шум, свист
a,b=C['avs'],C['vyr']-.1; n=int((b-a)*SR); q=np.arange(n)/SR; put(nzs(b-a,300,2600)*env(n,.6,.15)*(.7+.3*np.sin(2*np.pi*13*q)),a,-29,.3); a=C['tolk']-.1; d=C['zap']-a+.3; q=T(d); put(np.sin(2*np.pi*(1500*q+260*q*q/d+4*np.sin(2*np.pi*6*q)/6))*env(len(q),.5,.2),a,-34,.3)
[put(norm(nzs(.13,500,2200)*np.hanning(int(.13*SR)),0),C['zap']+.15+k*.2,-27) for k in range(5)]
a,b=C['sna']-.1,C['vyr']-.3; babble(a,b,-26); n=int((b-a)*SR); put(nzs(b-a,80,520)*env(n,.15,.1),a,-29); [put(nz(.02,1500,7000,0,.004),a+(b-a)*rng.random(),-27-8*rng.random()) for _ in range(20)]
# пила, форточка, вентилятор
a,b=J['CUT']; d=b-a; q=T(d); put(norm(sum(np.sign(np.sin(2*np.pi*(178*h*q+2*np.sin(2*np.pi*3*q))))/h for h in (1,2)),0)*.35*env(len(q),.06,.05)+nzs(d,2500,9000)*env(len(q),.06,.05)*.5,a,-22,.1); put(norm(md(.7,[(740,0,.16),(1310,-4,.11),(2100,-9,.07)]),0),b+.02,-17,.3); put(norm(md(.6,[(690,0,.13),(1250,-4,.09)]),0),b+.62,-23,.5)
F=J['FAN']; holo(F[0]); big(F[1],-9,.1,1); [small(k,F[1]+.08+k*.045,-19,.2) for k in range(6)]
a,b=F[1]+.2,C['vech']-.1; n=int((b-a)*SR); q=np.arange(n)/SR; put(nzs(b-a,150,1300)*(.65+.35*np.sin(2*np.pi*13.5*q))*env(n,.5,.2),a,-28); [put(ding(f,.6),C['zapa']+k*.13,-24) for k,f in enumerate((659,784,988,1318))]; [put(norm(nzs(.22,700,3200)*np.hanning(int(.22*SR)),0),C['tre']+.62+k*.3,-26) for k in range(2)]
# телефон и QuicVPN
[put(ding(880,.06),C['wifi']-.2+k*.3,-27) for k in range(4)]; put(ding(420,.14),C['neo'],-19); put(ding(330,.2),C['neo']+.14,-19); small(1,C['vpn']+.02,-13); [put(ding(f,.4),C['vpn']+.10+k*.08,-19) for k,f in enumerate((1046,1318,1568))]
for a,b in ((C['vpn']+.5,C['noch']-.2),(C['noch']-.1,C['ohr']-.75)): laugh(a+.9 if a<C['noch']-.2 else a,b,-25)
a,b=C['noch']-.1,J['OFF']; x=a
while x<b: put(norm(md(.10,[(150,0,.02),(500,-8,.012)]),0),x,-21,(-.3,.3)[int(x*7)%2]); x+=.23
# охранник
x=C['ohr']-.6
while x<C['zam']-.2: step(x,-17); x+=.5
put(click(2),C['ohr']-.75,-18,-.4); q=T(2.0); put(np.sin(2*np.pi*(55*q))*np.sin(np.pi*q/2)**2,C['ohr'],-22); put(panel(),C['zam']+.05,-15)
for k in range(9):
    for j,p in ((0,-14),(.17,-18)): put(norm(np.sin(2*np.pi*(52+22*np.exp(-T(.2)*30))*T(.2))*np.exp(-T(.2)*17),0),C['ohr2']+k*.62+j,p)
put(norm(md(.08,[(1200,0,.012)]),0),C['dol']+.5,-24); put(ding(196,.5),C['igr']+.45,-21); put(ding(147,.8),C['igr']+.7,-21)
[put(ding(f,.4),C['utr']-.05+k*.09,-23) for k,f in enumerate((784,988,1175))]; put(ding(294,.5),C['razd']-.1,-21); put(ding(247,.5),C['razd']+.12,-21); put(ding(196,.8),C['razd']+.34,-21); put(heavy(),C['pon']+.02,-15)
[step(C['bab']-.75+k*.3,-22) for k in range(6)]; put(norm(nzs(.35,2500,8000)*np.hanning(int(.35*SR)),0),C['dos']+.15,-26); d=.55; q=T(d); put(norm(sum(np.sin(2*np.pi*190*h*q)/h for h in (1,2,3)),0)*env(len(q)),C['dos']+.85,-25,.3); put(ding(1568,.3),C['dos']+1.45,-19); put(ding(2093,.4),C['dos']+1.53,-19)
# шнурок, погоня, рывок
d=J['SNAP']-C['shn2'] if 'shn2' in C else .5; d=min(max(d,.3),.8); q=T(d); put(nzs(d,900,4200)*(q/d)**2*(.6+.4*np.sin(2*np.pi*34*q)),J['SNAP']-d,-22); put(click(0),J['SNAP'],-9); put(norm(nz(.14,1200,9000,0,.02),0),J['SNAP'],-14); boing(J['SNAP']+.04,-19)
servo(C['kle']-.05,C['kle']+.65,-21); servo(C['vle']-.05,C['vle']+.65,-20,-.4,160,260); servo(C['vpr']-.05,C['vpr']+.65,-20,.4,160,275); servo(C['stop']-.45,C['stop']-.02,-22); put(panel(),C['stop'],-12); [step(C['vle']+.1+k*.09,-20) for k in range(5)]; [step(C['vpr']+.1+k*.09,-20) for k in range(5)]
servo(J['GRAB1']-.45,J['GRAB1']-.05,-19,0,190,320); big(J['GRAB1'],-8,0,2); babble(J['GRAB1']+.1,H0-.05,-24); [put(ding(f,.5),J['GRAB1']+.25+k*.09,-18) for k,f in enumerate((784,988,1175,1568,1976))]
# дом бабушки
[put(norm(nzs(.16,900,5000)*np.hanning(int(.16*SR)),0),C['dom']+k*.225,-28) for k in range(11)]; put(norm(md(.14,[(230,0,.03),(1500,-10,.02)]),0),C['sta2']+.55,-15); put(norm(md(.3,[(2300,0,.05),(3400,-5,.04)]),0),C['sta2']+.60,-26); put(ding(1318,.4),C['tep3'],-27); put(ding(1568,.4),C['tep3']+.8,-27); put(ding(1976,.5),C['sal']+.1,-28)
q=T(.9); put(np.sin(2*np.pi*(98*q))*np.sin(np.pi*q/.9)**2,C['a']-.1,-24); put(heavy(),C['muz']+.02,-13); put(ding(147,.9),C['muz']+.1,-20); put(norm(md(.12,[(2500,0,.03)]),0),C['ty']-.35,-28)
for k,f in enumerate((392,370,349)): pass
# музыка: мягкие щипки и бас, 112 уд/мин; замирает на бедах, в финале молчит
B=60/112; hz=lambda m:440*2**((m-69)/12)
def pl(m,d=.55,b=7): q=T(d); return sum(np.sin(2*np.pi*hz(m)*h*q)*np.exp(-q*(b+4*h))/h**1.3 for h in range(1,7))*np.minimum(1,q/.002)*np.minimum(1,(d-q)/.02)
def bass(m,d=.42): q=T(d); return (np.sin(2*np.pi*hz(m)*q)+.35*np.sin(4*np.pi*hz(m)*q))*np.exp(-q*5)*np.minimum(1,q/.005)*np.minimum(1,(d-q)/.02)
CHD=[(57,60,64,67),(53,57,60,64),(60,64,67,71),(55,59,62,67)]; ql=[(C['tish']-.1,C['no']-.1),(C['neo']-.3,C['vpn']),(C['ohr']-.8,C['utr']-.2),(C['pon'],C['pry']),(C['ost']-.2,C['bab']-.6),(C['stop']-.2,J['GRAB1']),(C['a']-.2,DUR)]
for b in range(int(DUR/B)):
    t=b*B; c=CHD[(b//4)%4]; quiet=any(p<=t<q for p,q in ql); lv=0 if t<C['no'] else 1 if t<C['str'] else 2
    if quiet:
        if b%2==0 and t<C['a']: put(bass(c[0]-24,.5),t,-15,mus=1)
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
for k,t in (('хват',J['GRAB0']),('кровать',J['FURN']['bed'][1]),('вентилятор',J['FAN'][1]),('шнурок',J['SNAP']),('рывок',J['GRAB1'])): i=int(t*SR); print(k,round(20*np.log10(np.abs((L+R)[i:i+4000]/2).max()+1e-9),1))
