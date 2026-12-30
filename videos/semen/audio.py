"""Голос + стройка, лебёдка, кот, ветер, лёгкая музыка -> mix.wav. Сначала node timing.mjs"""
import json
J=json.load(open("timing.json"));C=J["C"];DUR=J["DUR"];T_=J["T"]
import json,subprocess,os,re,numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt
from scipy.io import wavfile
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
def drill(a,b,p=-24): servo(a,b,p,.1,180,320); d=b-a; put(nzs(d,2500,8000)*env(int(d*SR),.05,.05),a,p-8)
def hiss(t,d=.7,p=-23): q=T(d); put(nzs(d,2500,11000)*np.exp(-q*4.5)*np.minimum(1,q/.01),t,p,0,.5)
def blip(t,f=1318,p=-24,d=.12): put(ding(f,d),t,p)
def room(a,b,lo,hi,p): put(nzs(b-a,lo,hi)*env(int((b-a)*SR),.2,.2),a,p,0,.6)
def snow(t,p=-15,pan=0): put(norm(nz(.13,250,2600,0,.028,.004)+md(.13,[(105,-6,.025)]),0),t,p,pan); put(norm(nz(.10,2500,7000,0,.03),0),t+.02,p-13,pan)      # снежный кирпич: мягкий «пух» и скрип
def crunch(t,p=-22,pan=0): q=T(.17); put(norm(nzs(.17,900,4200)*np.sin(np.pi*q/.17)*(.55+.45*np.sin(2*np.pi*(95+80*q)*q)),0),t,p,pan)                   # шаг по снегу
def ice(t,p=-15,pan=0,f=1450): put(norm(md(.7,[(f,0,.10),(f*1.52,-4,.08),(f*2.31,-8,.05),(f*3.4,-12,.03)]),0),t,p,pan)                                      # лёд звенит
def crack(t,p=-14): [put(norm(nz(.05,400,6000,0,.006),0),t+x,p-6*rng.random(),(-.4,.4)[k%2]) for k,x in enumerate((0,.07,.11,.24,.31,.52))]
def avalanche(t,d=.9,p=-13): q=T(d); put(norm(nzs(d,70,1500)*np.exp(-q*4)*np.minimum(1,q/.02),0),t,p,0,.4); [snow(t+.1+k*.07,p-5-k%3,(-.4,.4)[k%2]) for k in range(9)]
def wind(a,b,p=-28):
    d=b-a; n=int(d*SR); q=np.arange(n)/SR; lo=nzs(d,180,700); hi=nzs(d,700,1700); m=.5+.5*np.sin(2*np.pi*.33*q+a)*np.sin(2*np.pi*.13*q); put(norm((lo*(1-.5*m)+hi*m*.8)*(.4+.6*m),0)*env(n,.4,.4),a,p,0,.6)
def shiver(a,b,p=-27):
    x=a
    while x<b: put(norm(md(.03,[(2100,0,.004),(3300,-5,.003)]),0),x,p-3*rng.random()); x+=.058
def drip(t,p=-20,pan=0): q=T(.12); put(np.sin(2*np.pi*(700*q+4200*q*q))*np.exp(-q*30)*np.minimum(1,q/.002),t,p,pan,.3)
def splash(a,b,p=-22): d=b-a; put(nzs(d,700,6500)*env(int(d*SR),.1,.15),a,p,.1,.5); [drip(a+.05+k*.09,p-3-3*rng.random(),(-.3,.3)[k%2]) for k in range(int(d/.09))]
def engine(a,b,p=-17,f=27):
    d=b-a; n=int(d*SR); q=np.arange(n)/SR; ff=f*(1+.05*np.sin(2*np.pi*.6*q)); ph=np.cumsum(ff)/SR; pul=np.exp(-((ph%1)*7)); x=bp(pul*rng.standard_normal(n),60,900)+.8*np.sin(2*np.pi*ph*2)*pul; put(norm(x,0)*env(n,.25,.3),a,p,0,.3)
def row(w,n,p=-15): [snow(w[0]+(w[1]-w[0])*(i+.6)/n,p-2*(i%2),(-.35,.35)[i%2]) for i in range(n)]
exec(re.search(r"^def meow.*?(?=^def scratch)",open('../kot/audio.py').read(),re.S|re.M).group(0))
W=json.load(open('words.json')); at=lambda w,n=0:[x['s'] for x in W if x['w'].lower().strip('.,:!?')==w][n]
Y=np.array(J['Y']); 
def rope(a,b,p=-27):                                                              # верёвка скрипит в руках
    x=a
    while x<b: q=T(.22); put(norm(nzs(.22,500,2600)*np.sin(np.pi*q/.22)*(.5+.5*np.sin(2*np.pi*(38+20*q)*q)),0),x,p-3*rng.random(),.2); x+=.42
def chime(L_,t,p=-22,d=.4,s=.08): [put(ding(f,d),t+k*s,p) for k,f in enumerate(L_)]
def sparks(t,d,p=-20): q=T(d); put(norm(nzs(d,3500,12000)*(.5+.5*rng.random(len(q))),0)*env(len(q),.02,.2),t,p,.3); [put(norm(nz(.03,2500,9000,0,.004),0),t+d*rng.random(),p+3-6*rng.random(),.4*rng.random()) for _ in range(int(d*22))]
def squeal(a,b,p=-20): d=b-a; q=T(d); f=1500-520*q/d+40*np.sin(2*np.pi*23*q); ph=2*np.pi*np.cumsum(f)/SR; put(norm(np.sin(ph)+.5*np.sin(2.01*ph)+.6*nzs(d,1200,6000),0)*env(len(q),.03,.12),a,p,.2)
def boom(t,p=-6): put(norm(md(.8,[(52,0,.16),(83,-4,.10),(130,-9,.05)])+nz(.8,50,700,-4,.12),0),t,p,0,.3); put(heavy(),t,p-4)
def lift(col,a,b,p=-29,f=75):                                                     # мотор: высота тона идёт за скоростью
    i0,i1=int(a/.05),int(b/.05); v=np.abs(np.gradient(Y[:,col],.05)); on=v>.35; i=i0
    while i<min(i1,len(on)):
        if on[i]:
            j=i
            while j<min(i1,len(on)) and on[j]: j+=1
            if j-i>5: servo(i*.05,j*.05,p,0,f,f+min(110,14*v[i:j].max()))
            i=j
        i+=1
for a,b,p in ((0,T_['bat'][0],-26),(T_['bat'][0],T_['roof'],-31),(T_['roof'],T_['roof']+2,-24),(T_['roof']+2,C['minus']-.4,-31),(C['minus']-.4,T_['pe'],-23),(T_['pe'],T_['brk'],-33),(T_['brk'],T_['t4'][0],-25),(T_['t4'][0],C['vkl'],-34),(C['vkl'],DUR,-27)): wind(a,b+.3,p)
for t,h in J['K'][1:]: whoosh(t-.25,.34,-34)
# ведро, хлеб, кот
rope(.05,T_['vniz'],-22); q=T(.9); put(norm(np.sin(2*np.pi*(640*q-90*q*q)+3*np.sin(2*np.pi*3*q))*np.exp(-q*3),0),.1,-33); soft(T_['vniz']+.02,-13); put(norm(md(.3,[(410,0,.05),(930,-6,.04)]),0),T_['vniz'],-19); whoosh(T_['bat'][0]+.2,.3,-24); soft(T_['bat'][1],-14); rope(T_['bat'][1]+.4,T_['vverh']-.5,-25); whoosh(T_['kus']-.1,.22,-22); soft(T_['kus'],-15)
[put(norm(nz(.05,900,5000,0,.012),0),T_['kus']+.35+k*.32,-20) for k in range(5)]; meow(T_['kus']+1.05,.35,-27,480,560,420)
put(norm(md(.2,[(210,0,.03),(520,-6,.02)]),0),T_['kry2'],-9); put(click(2),T_['kry2']+.02,-11); rope(T_['kry2']+.15,C['kon'],-24); soft(T_['kot'][0]+.28,-14); meow(T_['kot'][0]+.55,.4,-24,520,700,460); [put(ding(f,.3),C['kon']-.2+k*.12,-23) for k,f in enumerate((392,349,311))]
# лебёдка
big(T_['leb'],-9); put(panel(),T_['leb']+.45,-14); small(2,T_['tyan']-.1,-13); engine(T_['tyan'],T_['mimo']+.2,-21,34); servo(T_['tyan'],T_['mimo'],-24,0,120,260); whoosh(T_['mimo'],.5,-15); meow(T_['mimo']+.15,.9,-17,620,1050,700); snow(T_['roof'],-9); avalanche(T_['roof'],.9,-14); put(heavy(),T_['roof'],-10); meow(T_['roof']+.75,.4,-25,470,540,390)
# рельсы, тормоз
a,b=T_['rel']; [mid(a+(b-a)*i/6+.3,-13-(i%2),(-.3,.3)[i%2],i%4) for i in range(6)]; drill(a+.1,b,-28); big(b+.3,-11); big(T_['tor'][1],-10); lift(0,T_['ved3'],T_['kab'][0][0],-26,80); squeal(T_['brm']-.05,T_['brm']+.35,-27); put(click(1),T_['brm']+.38,-14); chime((784,988),T_['brm']+.5,-25); soft(T_['smet'],-18); [put(ding(2300+300*k,.18),T_['sdach']+k*.05,-26) for k in range(4)]
# кабина
for i,(a,b) in enumerate(T_['kab']): (big if i in(0,2) else mid)(b,-10 if i in(0,2) else -12,(-.2,.2)[i%2],i%4)
[small(k%4,T_['kab'][5][1]+.08+k*.13,-12) for k in range(3)]; lift(1,T_['kab'][5][1],T_['brk'],-28,70); whoosh(T_['kov'][0]+.1,.35,-24); soft(T_['kov'][1],-12); put(ding(196,.5),at('лифт'),-24)
# балкон кренится, опоры, бетон
t=T_['tilt']; d=1.0; q=T(d); put(norm(np.sin(2*np.pi*(120*q+22*np.sin(2*np.pi*1.4*q)))*(.5+.5*np.sign(np.sin(2*np.pi*31*q)))*env(len(q),.1,.2),0),t,-17); crack(t+.2,-18); boom(t+.85,-17); a,b=T_['op']; servo(a,b,-24,0,60,130); boom(b,-10); big(b+.12,-11,.2); a,b=T_['fun']; mid(a-.1,-14); splash(a,b,-21); put(nzs(b-a,120,900)*env(int((b-a)*SR),.1,.2),a,-24); chime((523,659),b+.25,-25)
# мороз, печка
shiver(C['minus']+.2,T_['te'][0]-.3,-25); ice(C['minus'],-17,0,1650); [put(ding(f,.14),C['zdor']+.1+k*.35,-25) for k,f in enumerate((620,740,620))]; a,b=T_['te']; mid(b,-13); drill(a+.15,b+.3,-27); [ice(T_['st'][1]+k*.1,-17,(-.2,.2)[k],1450+200*k) for k in range(2)]; mid(T_['pe']-.3,-13); small(0,T_['pe'],-13)
def fire(a,b,p):
    room(a,b,90,520,p-3); x=a
    while x<b: put(norm(nz(.02,900,6000,0,.003),0),x,p+6-9*rng.random(),.3); x+=.05+.16*rng.random()
fire(T_['pe']+.1,T_['och'],-31); chime((659,784,988),T_['pe']+.6,-25)
babble(T_['och'],T_['phone']-.2,-30,0,6); [soft(T_['och']+.4+i*.1,-24) for i in range(7)]
# телефон и сериал
for k in range(6): blip(T_['phone']+.9+k*.55,520,-31,.07)
put(ding(330,.22),at('грузится')+.3,-23); small(1,T_['vpn'],-13); chime((1046,1318,1568),T_['vpn']+.06,-20)
for k in range(9): put(ding((440,523,494,587,523,440,392,440,523)[k],.5),T_['vpn']+.85+k*.33,-30,-.2)
lift(1,C['nikt']-1,T_['dv'][0],-31,70); laugh(C['nikt']+1.0,C['nikt']+2.4,-30)
a,b=T_['rel2']; [mid(a+(b-a)*i/6+.3,-15,(.2,.4)[i%2],i%4) for i in range(6)]; big(T_['k2'][1],-11,.3); lift(2,T_['k2'][1],T_['brk'],-31,95)
# суббота
a,b=T_['dv']; [step(a+k*.115+.5,-20) for k in range(12)]; babble(a-.4,T_['iskr'],-28,0,8); sparks(T_['iskr'],1.1,-19); squeal(T_['iskr']-.05,T_['brk'],-22); put(norm(md(.4,[(240,0,.06),(980,-5,.05)]),0),T_['brk'],-10); servo(T_['brk'],T_['mimo2']+.2,-22,0,90,340); whoosh(T_['mimo2'],.6,-13); babble(T_['brk'],T_['crash'],-22,0,8); boom(T_['crash'],-8); avalanche(T_['crash'],1.2,-13); [put(norm(md(.2,[(500+90*k,0,.03)]),0),T_['crash']+.35+k*.21,-22) for k in range(3)]; meow(C['kotR']-.0,.5,-22,460,520,380); servo(T_['tel']-.7,T_['tel']+.4,-27,0,80,150)
# четыре тормоза, противовес, кнопка
[(mid(x,-12,(-.3,.3)[k%2],k),drill(x-.15,x+.02,-26)) for k,x in enumerate(T_['t4'])]; whoosh(T_['pro'][0]+.2,.35,-20); boom(T_['pro'][1],-14); mid(T_['knp'][1],-13); soft(T_['koln'],-22); small(3,T_['nazh'],-9)
x=T_['nazh']+.05
while x<T_['otd'][0]-.8: put(norm(np.sign(np.sin(2*np.pi*(700 if int((x-T_['nazh'])/.285)%2 else 540)*T(.27)))*env(int(.27*SR),.01,.02),0),x,-31); x+=.285
[mid(x,-14,(-.2,.2)[k%2],k%4) for k,x in enumerate(T_['otd'])]; chime((988,1318),T_['otd'][3]+.03,-21); [slide(x-.4,x-.05,-25) for x in T_['otd'][:3]]
# праздник, выключение
chime((523,659,784,1046),C['poz']-.05,-16,.8,.09); babble(C['poz'],C['vkl']-.6,-28,0,8); laugh(C['poz']+.6,C['poz']+2.4,-27); lift(1,C['poz'],C['vkl'],-31,80); put(heavy(),C['vkl'],-8); small(0,C['vkl'],-9); q=T(.9); put(np.sin(2*np.pi*(180*q-85*q*q))*np.exp(-q*3)*.8,C['vkl']+.03,-18); chime((1046,1046),at('шесть')+.5,-24,.12,.18)
[step(x+k*.23,-24) for x in T_['lest'][:5] for k in range(2)]; d=.7; q=T(d); put(norm(np.sin(2*np.pi*(170*q+22*np.sin(2*np.pi*1.7*q)))*(.5+.5*np.sign(np.sin(2*np.pi*41*q)))*env(len(q),.1,.2),0),T_['vyh']-.4,-24); put(heavy(),T_['vyh']+.25,-19); x=T_['vyh']+.4
while x<DUR-.2: crunch(x,-17); x+=.604
meow(DUR-1.05,.4,-24,470,540,400,.4)
# музыка: мягкие щипки и бас, 112 уд/мин; замирает на бедах, в финале молчит
B=60/116; hz=lambda m:440*2**((m-69)/12)
def pl(m,d=.55,b=7): q=T(d); return sum(np.sin(2*np.pi*hz(m)*h*q)*np.exp(-q*(b+4*h))/h**1.3 for h in range(1,7))*np.minimum(1,q/.002)*np.minimum(1,(d-q)/.02)
def bass(m,d=.42): q=T(d); return (np.sin(2*np.pi*hz(m)*q)+.35*np.sin(4*np.pi*hz(m)*q))*np.exp(-q*5)*np.minimum(1,q/.005)*np.minimum(1,(d-q)/.02)
CHD=[(57,60,64,67),(53,57,60,64),(60,64,67,71),(55,59,62,67)]; ql=[(0,.0),(T_['mimo']+.0,T_['rel'][0]-.1),(T_['tilt']-.1,T_['op'][0]-.1),(C['minus']-.1,T_['te'][0]-.1),(T_['phone']+1.6,T_['vpn']),(T_['iskr']-.1,T_['t4'][0]-.2),(T_['nazh'],T_['otd'][0]-.8),(C['vkl']-.25,DUR)]
for b in range(int(DUR/B)):
    t=b*B; c=CHD[(b//4)%4]; quiet=any(p<=t<q for p,q in ql); lv=0 if t<T_['rel'][0] else 1 if t<T_['vpn'] else 2
    if quiet:
        if b%2==0 and t<C['vkl']-.25: put(bass(c[0]-24,.5),t,-15,mus=1)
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
o=np.stack([vo+(L*(1-.66*e))+ML*g*duck, vo+(R*(1-.66*e))+MR*g*duck],1); n=int(DUR*SR); o=o[:n]; o[-int(.3*SR):]*=np.linspace(1,0,int(.3*SR))[:,None]
o=np.where(np.abs(o)>.8,np.sign(o)*(.8+.19*np.tanh((np.abs(o)-.8)/.19)),o); wavfile.write('mix.wav',SR,(o*32767).astype(np.int16))
print('голос',round(rms(vo[act]),1),'музыка',round(rms((m*g*duck)[act]),1),'пик',round(20*np.log10(np.abs(o).max()),1),'длина',DUR)
