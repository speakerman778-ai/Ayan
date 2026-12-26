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
T_=J['T']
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
E1=T_['roof'][1]; TP=T_['pane'][1]
inn=[]                                                                                                                          # отрезки внутри дома: ветер глуше
for i,s in enumerate(SH): inn.append((s[0],E[i],1 if (s[1] in ('warm','dark','sofa','freeze','hop','rug','lamp','stove','cozy','tea','fridge','phone','joy','eye')) else 0))
g=[]; 
for a,b,k in inn:
    if g and g[-1][2]==k: g[-1][1]=b
    else: g.append([a,b,k])
for a,b,k in g:
    if k: room(a,b,90,380,-45)
    else: wind(max(0,a-.1),min(DUR,b+.1),-33 if a>20 else -28)
for s,p in zip(SH[1:],SH[:-1]): whoosh(s[0],.22,-32)
# дверь, мороз, мусор
put(heavy(),0,-9); put(click(1),.04,-11); [put(norm(md(.12,[(150,0,.02),(420,-8,.012)]),0),x,-15) for x in (.42,.62,.98,1.16)]; put(norm(md(.2,[(900,0,.03),(1500,-6,.02)]),0),1.18,-24); shiver(C['dost']-.05,C['prav']-.4); wind(C['prav']-.3,C['a'],-23); [put(ding(f,.35),C['min']-.02+k*.09,-23) for k,f in enumerate((523,415,330))]
put(panel(),C['a']-.35,-20); [step(C['a']+.1+k*.36,-22) for k in range(3)]; soft(C['vysh']+.55,-22); shiver(C['sho']+.65,C['lep']-.6,-25)
# стены из снега
row(T_['w1'],9,-17); [crunch(T_['w1'][0]-.3+k*.31,-25) for k in range(7)]; wind(C['veter']-.4,C['stav']-.6,-19); row(T_['w2'],6,-14); row(T_['w3'],6,-15); row(T_['w4'],7,-14); [put(ding(f,.4),T_['w4'][1]+k*.08,-24) for k,f in enumerate((659,784,988))]; wind(C['tep']-.2,C['klad']-.4,-23); avalanche(C['pryam']+1.15,.5,-19); row(T_['roof'],11,-14); snow(E1,-9)
[put(ding(f,.45),C['teplo']+k*.08,-23) for k,f in enumerate((784,988,1175))]; put(ding(130,.9),C['temno']-.05,-20); shiver(C['temno']+1.3,C['temno']+2.2,-31)
# окно, Семёныч, лопата
snow(T_['plug'],-11); slide(T_['pane'][0],TP,-20); ice(TP,-11); [crunch(C['okno2']+.05+k*.3,-26) for k in range(4)]; put(ding(196,.5),C['sem'],-20); [crunch(C['us']+k*.36,-22) for k in range(4)]; put(norm(md(.3,[(320,0,.05),(1250,-7,.05)]),0),C['lopata']+.05,-17); put(ding(165,.6),C['nrav'],-21)
for x in (T_['hit1'],T_['hit2']): whoosh(x-.06,.28,-19); put(norm(md(.25,[(260,0,.04),(980,-6,.05)]),0),x,-13); avalanche(x,.8,-12)
row(T_['cor'],7,-14); splash(C['pol2']-.05,C['led']-.35,-22); crack(T_['ice'][1]-.3,-24); [ice(T_['ice'][0]+.2+k*.16,-24,(-.3,.3)[k%2],1700+170*k) for k in range(4)]
whoosh(T_['ring']-.05,.26,-19); ice(T_['ring'],-9,0,1180); ice(T_['ring']+.02,-14,.2,1770); [put(norm(md(1.1,[(1180,0,.35),(1770,-6,.25)]),0),T_['ring']+.03,-20)]; whoosh(T_['bon']-.05,.26,-19); ice(T_['bon'],-9,0,1320); boing(T_['bon']+.05,-19)
[crunch(C['sem2']-.2+k*.42,-21,.2) for k in range(6)]; put(ding(784,.3),C['sem2']+1.75,-24); a=C['vozv']-.45; engine(a,C['pod']-.55,-17); [put(ding(f,.28),C['vozv']+1.35+k*.0,-22) for k,f in enumerate((349,440))]
# столбы, трактор под домом
splash(C['pod']-.5,C['pod']+.45,-22); a,b=T_['legs']; servo(a,b,-24,0,60,110); crack(a+.1,-19); [ice(a+.25+k*.3,-18,(-.4,.4)[k%2],1000+140*k) for k in range(4)]; put(heavy(),b,-10); engine(C['trak']-.95,C['mash']+.3,-16); engine(C['mash']+.3,C['nav']-.2,-23)
# лестница, горка, двор
a,b=T_['steps']; [(snow(a+(b-a)*k/8,-15),ice(a+(b-a)*k/8,-22,(-.3,.3)[k%2],1100+110*k)) for k in range(8)]; slide(T_['slide'][0],T_['slide'][1],-19); ice(T_['slide'][1],-16)
d=C['nag']-C['gor']; put(nzs(d+.3,500,3200)*env(int((d+.3)*SR),.1,.2),C['gor']-.05,-23); babble(C['nag']-.3,C['tur']-1.0,-29,0,7); laugh(C['vat']-.6,C['tur']-1.0,-26); [whoosh(C['nag']+.3+k*.62,.5,-24) for k in range(6)]
x=T_['turn']; slide(x-.45,x-.05,-24); put(panel(),x,-10); put(click(2),x+.03,-12); blip(x+.3,1568,-20,.2)
# быт: диван, ковёр, лампа, печка, капель
soft(T_['sofa']+.95,-15); ice(T_['sofa']+.97,-23); shiver(C['sid']-.05,C['minutu']-.2,-24); boing(C['minutu']-.05,-20); a,b=T_['rug']; put(nzs(b-a,250,1600)*env(int((b-a)*SR),.05,.1),a,-22); soft(b,-15); small(1,T_['lamp'],-13,-.3); put(ding(1318,.4),T_['lamp']+.05,-24); slide(C['pech']-.5,T_['stove'],-20,.3); put(heavy(),T_['stove'],-11,.3)
def fire(a,b,p):
    room(a,b,90,520,p-3); x=a
    while x<b: put(norm(nz(.02,900,6000,0,.003),0),x,p+6-9*rng.random(),.3); x+=.05+.16*rng.random()
fire(T_['stove']+.1,C['krome'],-29); fire(C['krome'],C['ryad']-.9,-34); [put(ding(f,.4),C['spech']+.15+k*.08,-25) for k,f in enumerate((659,784,988))]
x=C['krome']; k=0
while x<C['ryad']-1: drip(x,-19-(k%3)*2,(-.4,.3,.1)[k%3]); x+=.27+.13*(k%2); k+=1
drip(C['kap']+.62,-11)
a,b=T_['fr']; slide(a,b,-17,-.2); put(heavy(),b,-10,-.2); q=T(C['pish']-b); put(norm(np.sin(2*np.pi*50*q)+.5*np.sin(2*np.pi*100*q)+.25*np.sin(2*np.pi*150*q),0)*env(len(q),.3,.5),b,-31,-.2); fire(C['gre']-.1,C['hol2'],-31)
# телефон
x=C['pish']-.1; k=0
while x<C['soob']-.1: put(click(1,False),x,-23); x+=.095+.03*(k%3); k+=1
put(ding(420,.14),C['soob']+.12,-18); put(ding(330,.22),C['soob']+.27,-18); small(1,T_['vpn'],-13); [put(ding(f,.4),T_['vpn']+.06+k*.08,-18) for k,f in enumerate((1046,1318,1568))]; blip(T_['ans'],1568,-17,.25); blip(T_['ans']+.11,2093,-18,.3)
# соль, дом тает, новые этажи
babble(C['dov']-.1,C['sem3']-.2,-31,0,6); [crunch(C['sem3']-.05+k*.36,-22,-.2) for k in range(4)]; a,b=T_['salt']; put(nzs(b-a,3000,9000)*env(int((b-a)*SR),.1,.3),a,-29,-.2); hiss(a+.2,1.6,-27); a,b=T_['sink']; servo(a,b,-28,0,90,45); [drip(a+k*.12,-26,(-.4,.4)[k%2]) for k in range(16)]; put(heavy(),b,-10); avalanche(b,.7,-17)
row(T_['f1'],9,-13); row(T_['f2'],9,-13); a,b=T_['side']; [ice(a+(b-a)*k/5,-21,(-.3,.3)[k%2],1000+130*k) for k in range(5)]; row(T_['tower'],11,-14); ice(T_['tower'][1],-14,0,1650); put(panel(),T_['balk'],-11); ice(T_['balk'],-16); a,b=T_['lift']; slide(a,b-.35,-20); ice(b-.35,-15,0,1250); servo(b-.3,C['fon']+.0,-24,0,150,260); a,b=T_['lan']; [put(ding(988*2**((0,4,7,12,16,19)[k%6]/12),.3),a+(b-a)*k/12,-24,(k%5-2)/3) for k in range(12)]; soft(T_['man'],-13); snow(T_['man']+.1,-14)
[put(ding(f,.8),C['got']-.05+k*.09,-17) for k,f in enumerate((523,659,784,1046))]; laugh(C['gor2'],C['vid']-.1,-27); [whoosh(C['got']+.2+k*.6,.5,-25) for k in range(4)]; put(ding(220,.5),C['vid']+.5,-20)
put(nzs(.35,400,2200)*np.hanning(int(.35*SR)),T_['hat']-.05,-20); put(ding(392,.9),C['shap'],-21); put(ding(494,.9),C['shap']+.12,-22)
# вечер, Люда, дверь
[put(ding(f,1.2),C['vech']-.1+k*.2,-24) for k,f in enumerate((659,587,440))]; [crunch(C['prih']-.05+k*.40,-19) for k in range(4)]; [step(C['ber']-.7+k*.4,-21) for k in range(2)]; put(norm(md(.12,[(700,0,.02),(1900,-6,.02)]),0),T_['grab'],-15); put(click(1),T_['open']-.05,-9); d=1.0; q=T(d); put(norm(np.sin(2*np.pi*(150*q+26*np.sin(2*np.pi*1.7*q)))*(.5+.5*np.sign(np.sin(2*np.pi*41*q)))*env(len(q),.1,.2),0),T_['open']+.05,-23); avalanche(C['otkr']+.55,.4,-20)
put(ding(110,1.3),C['tol']+.55,-19); wind(C['tol'],DUR,-25)
# второй ракурс внутри плана, салют, кот, снег с козырька, искры
for i,s in enumerate(SH):
    d=E[i]-s[0]
    if d>1.28: whoosh(s[0]+d*.52,.18,-35)
avalanche(1.12,.7,-15); snow(1.24,-13)
def bang(t,p,pan):
    q=T(.55); put(np.sin(2*np.pi*(320*q+900*q*q))*np.hanning(len(q))*.6+nzs(.55,1500,5000)*np.hanning(len(q))*.4,t-.5,p-13,pan); put(norm(md(.7,[(62,0,.13),(98,-4,.09)])+nz(.7,60,900,-3,.09),0),t,p,pan,.4)
    [put(norm(nz(.03,2500,9000,0,.004),0),t+.18+1.0*rng.random()**1.4,p-11-6*rng.random(),pan+.4*(rng.random()-.5)) for _ in range(22)]
for i,t in enumerate(J['SAL']): bang(t,-17 if t<C['prih'] else -23,(-.5,.45,0)[i%3])
exec(re.search(r"^def meow.*?(?=^def purr)",open('../kot/audio.py').read(),re.S|re.M).group(0))
meow(.42,.42,-23,560,820,460,-.4); meow(C['temno']+.62,.55,-17,520,760,430,.3); meow(C['vozv']+1.45,.45,-24,470,540,390); meow(C['gor']+.35,.7,-20,600,950,520,.2); meow(C['nas']+1.1,.35,-26,560,760,470)
for t in (T_['bon'],T_['ice'][1],T_['legs'][1],T_['slide'][1],T_['tower'][1],T_['f2'][1]): [put(ding(f,.5),t+.05+k*.045,-27,(-.4,.4)[k%2]) for k,f in enumerate((2093,2637,3136,3520,4186))]
for m in J['MARK']: q=T(.10); put(np.sin(2*np.pi*(620*q+3200*q*q))*np.exp(-q*22),m[0],-27)
# музыка: мягкие щипки и бас, 112 уд/мин; замирает на бедах, в финале молчит
B=60/112; hz=lambda m:440*2**((m-69)/12)
def pl(m,d=.55,b=7): q=T(d); return sum(np.sin(2*np.pi*hz(m)*h*q)*np.exp(-q*(b+4*h))/h**1.3 for h in range(1,7))*np.minimum(1,q/.002)*np.minimum(1,(d-q)/.02)
def bass(m,d=.42): q=T(d); return (np.sin(2*np.pi*hz(m)*q)+.35*np.sin(4*np.pi*hz(m)*q))*np.exp(-q*5)*np.minimum(1,q/.005)*np.minimum(1,(d-q)/.02)
CHD=[(57,60,64,67),(53,57,60,64),(60,64,67,71),(55,59,62,67)]; ql=[(0,C['a']-.2),(C['temno']-.1,C['vst']-.1),(C['nrav']-.6,C['tnov']-.3),(C['sem2']-.3,C['vozv']-.2),(C['krome']-.1,C['ryad']-.8),(C['soob']-.1,T_['vpn']),(C['sol']-.2,C['str']-.4),(C['sem4']-.2,C['vech']-.3),(C['smo2'],DUR)]
for b in range(int(DUR/B)):
    t=b*B; c=CHD[(b//4)%4]; quiet=any(p<=t<q for p,q in ql); lv=0 if t<C['stav'] else 1 if t<C['pod'] else 2
    if quiet:
        if b%2==0 and t<C['ber']: put(bass(c[0]-24,.5),t,-15,mus=1)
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
for k in ('w1','pane','legs','fr','sink'): i=int(T_[k][1]*SR); print(k,round(20*np.log10(np.abs((L+R)[i:i+4000]/2).max()+1e-9),1))
