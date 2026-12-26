"""Голос + снежки, молотки, установка деталей, лёгкая музыка -> mix.wav. Сначала node timing.mjs"""
import json,subprocess,re,numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
J=json.load(open('timing.json'));T_=J['T'];DUR=J['DUR'];SH=J['SHOTS'];W=J['W']
src=open('../ozero/sfx.py').read(); exec("import re,sys\n"+src[src.index('SR=48000'):src.index("C={k:float")]); exec(src[src.index('db=lambda'):src.index('L=np.zeros')])
def at(w,n=1):
    k=0
    for q in W:
        if re.sub(r'[^\w-]','',q['w'].lower()).replace('ё','е')==w:
            k+=1
            if k==n: return q['s']
    raise KeyError(w)
N=int((DUR+.6)*SR); L=np.zeros(N);R=L.copy();ML=L.copy();MR=L.copy()
def put(x,t,p,pan=0,w=.12,mus=0):
    i=int(t*SR); a,b=(ML,MR) if mus else (L,R)
    if i<0: x=x[-i:]; i=0
    n=min(len(x),N-i)
    if n<=0: return
    x=x[:n]; s=np.roll(x,17)*w if n>17 else 0*x; a[i:i+n]+=(x*(1-.35*pan)+s)*db(p); b[i:i+n]+=(x*(1+.35*pan)-s)*db(p)
def env(n,a=.05,b=.08): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.minimum(1,(n/SR-t)/b)
def nzs(d,a,b): x=bp(rng.standard_normal(int(d*SR)),a,b); return x/np.abs(x).max()
def slide(a,b,p=-28,pan=0): d=b-a; t=T(d); put(nzs(d,2500,6000)*np.sin(np.pi*np.minimum(1,t/d))**2,a,p,pan,.4)
def whoosh(t,d=.3,p=-28,pan=0): q=T(d); put(nzs(d,500,3800)*np.sin(np.pi*q/d)**2.5,t-d*.55,p,pan,.5)
def ding(f,d=.35): q=T(d); return (np.sin(2*np.pi*f*q)+.4*np.sin(4.02*np.pi*f*q))*np.exp(-q*9)*np.minimum(1,q/.002)
def snow(t,p=-15,pan=0): put(norm(nz(.22,250,2600,0,.045,.003)+md(.22,[(95,-3,.03)]),0),t,p,pan,.3)          # снежок шлёпает
def step(t,p=-26,pan=0): put(norm(nz(.11,900,5000,0,.025,.006),0),t,p,pan)                                    # хруст шага
def tap(t,p=-17,pan=0): put(norm(md(.16,[(210,0,.02),(880,-5,.018),(2300,-9,.012)])+nz(.16,800,4000,-10,.006),0),t,p,pan)
def drill(a,b,p=-28): d=b-a; q=T(d); f=np.interp(q,[0,.12,d-.1,d],[150,300,300,170]); ph=2*np.pi*np.cumsum(f)/SR; put(norm(sum(np.sin(ph*h)/h for h in (1,2,3,5,7)),0)*env(len(q),.04,.06),a,p,.1)
def mid(t,p=-13,pan=0,k=0): slide(t-.32,t-.07,-30,pan); put(click(k),t-.1,p-9,pan); put(panel(),t,p,pan)
def big(t,p=-11,pan=0,k=0): slide(t-.42,t-.08,-28,pan); put(click(k),t-.12,p-10,pan); put(heavy(),t,p,pan,.2)
def boing(t,p=-19): q=T(.45); put(np.sin(2*np.pi*(210*q+60*np.sin(2*np.pi*13*q)/13))*np.exp(-q*7),t,p,.1)
def room(a,b,lo,hi,p): put(nzs(b-a,lo,hi)*env(int((b-a)*SR),.3,.3),a,p,0,.6)
room(0,DUR,120,520,-45)                                                                                        # зимний ветер
for s in SH[1:]: whoosh(s,.24,-33)
# первый снежок в Семёна и остальные броски
for t,d in ((.02,.55),(1.5,.65)): whoosh(t+.1,.35,-24); snow(t+d,-10 if t<1 else -16)
for a in (at('правда')+.15,at('правда')+.7,at('правда')+1.2,at('снег',2)-.1,at('снег',2)+.45,at('стремянку')+.1,at('стремянку')+.8): whoosh(a+.15,.3,-30); snow(a+.8,-18)
for i in range(7): snow(at('проталкивает')+.41+i*.16,-22,.3)
for i,h in enumerate(J['HITS']):
    (big if i in (1,3,4,5,8,13,14) else mid)(h,-12,(-.2,.2)[i%2],i%4)
for a,b in ((T_['board'][1]+.1,T_['board'][1]+.9),(at('заколачивает')+.1,at('ставит')-.3),(at('лента')-.6,at('лента')+.4)):
    x=a
    while x<b: tap(x); x+=.42
for a,b in ((at('прикручивает'),at('козырек')+.4),(at('обшивает')-.2,at('сталью')+.4),(at('вытяжка')-.1,at('три',2)-.2),(at('решетку'),at('решетку')+.5)): drill(a,b)
snow(at('снег',4)+.3,-18); put(norm(nz(.3,600,5000,0,.07,.01),0),at('шиворот')-.1,-18); boing(at('зонт')+.1,-22); tap(at('зонт')-.6,-22)
for a in (T_['fling'],T_['fling']+1.1,T_['barrow']+.7,T_['barrow']+2.3): boing(a,-19)
x=T_['barrow']
while x<T_['barrow']+.7: tap(x,-27,.4); x+=.16
for a in (T_['barrow']+1.0,T_['barrow']+2.4,T_['barrow']+3.2): snow(a,-17,.3)
x=T_['belt']
while x<at('остается')-.3: put(click(int(x*13)%4,False),x,-30,-.3); x+=.19 if x<at('снег',6) else .42
slide(T_['slide'],T_['slide']+1.0,-20); [snow(T_['slide']+.35+k*.07,-19+(k%3),(k%5-2)/3) for k in range(12)]
d=at('замерзает')-T_['stove'][1]; q=T(d); c=nzs(d,900,6000)*(rng.random(len(q))>.996); put(c*env(len(q),.2,.4),T_['stove'][1],-20)
[put(norm(md(.25,[(2600+330*k,0,.05),(5200,-8,.03)]),0),T_['frost']+k*.09,-26) for k in range(8)]
x=at('петрович',6)
while x<at('остается')-.4: put(nzs(.32,3000,9000)*np.sin(np.pi*T(.32)/.32)**2,x,-24,.3,.4); x+=.55
for i in range(9): mid(T_['ribs'][0]+.1+i*(T_['ribs'][1]-T_['ribs'][0])/9,-18,(-.4,.4)[i%2],i%4)
for i in range(12): put(panel(),T_['panels'][0]+.15+i*(T_['panels'][1]-T_['panels'][0])/12,-17,(-.4,.4)[i%2])
[put(click(k%4),T_['wheel']+k*.11,-18) for k in range(8)]
[put(ding(f,.6),T_['garland'][1]+k*.09,-24) for k,f in enumerate((784,988,1175,1568))]
x=T_['samovar'][1]
while x<T_['samovar'][1]+1.2: put(nzs(.3,3000,9000)*np.hanning(int(.3*SR)),x,-34); x+=.35
# телефон
put(ding(880,.2),at('достает')+.3,-24); put(ding(196,.45),at('открывается')-.2,-18); put(ding(185,.45),at('открывается')+.05,-18)
put(click(1),at('quicvpn')-.05,-13); [put(ding(f,.5),at('quicvpn')+.05+k*.09,-20) for k,f in enumerate((784,1046,1318))]
[put(ding(f,.3),at('пошло')+k*.07,-23) for k,f in enumerate((659,880))]; put(click(2),at('закрывает')+.15,-17)
# вытяжка и охрана
whoosh(T_['shot']+.2,.4,-22,-.4); snow(T_['shot']+.55,-11)
for a in (T_['heat'],T_['search'][1]): put(norm(md(.5,[(120,0,.2),(240,-7,.15)]),0),a,-22)
put(ding(1568,.1),T_['sensor'][1]+.1,-22); put(ding(1568,.1),T_['sensor'][1]+.3,-22)
d=1.6; q=T(d); put(np.sin(2*np.pi*np.cumsum(620+260*np.sin(2*np.pi*1.3*q))/SR)*env(len(q),.1,.3),T_['siren'][1]+.05,-27)
[put(ding(f,.5),T_['flag'][1]+k*.11,-18) for k,f in enumerate((523,659,784,1046))]
# утро: птицы, скрип люка, шаги, стук, дверь, снежок
for t in (0.2,.45,1.6,1.8,3.4,5.6,5.8,8.1): 
    q=T(.14); put(np.sin(2*np.pi*(3200*q+5200*q*q))*np.hanning(len(q)),T_['morning']+t,-30,(-.6,.6)[int(t)%2])
d=.9; q=T(d); put(norm(np.sin(2*np.pi*(150*q+70*q*q+18*np.sin(2*np.pi*7*q)/7)),0)*env(len(q),.1,.2),T_['open']+.6,-27)
[step(T_['open']+1.0+k*.3,-22) for k in range(4)]; tap(T_['bucket']+.35,-20)
for k in range(3): tap(T_['knock']+.1+k*.33,-12)
d=.8; q=T(d); put(norm(np.sin(2*np.pi*(210*q+90*q*q+20*np.sin(2*np.pi*6*q)/6)),0)*env(len(q),.1,.2),T_['door2']+.2,-26)
whoosh(T_['door2']+3.0,.4,-25); snow(T_['door2']+3.5,-13)
# музыка: мягкие щипки и бас, 112 уд/мин; замирает на бедах, утром молчит
B=60/112; hz=lambda m:440*2**((m-69)/12)
def pl(m,d=.55,b=7): q=T(d); return sum(np.sin(2*np.pi*hz(m)*h*q)*np.exp(-q*(b+4*h))/h**1.3 for h in range(1,7))*np.minimum(1,q/.002)*np.minimum(1,(d-q)/.02)
def bass(m,d=.42): q=T(d); return (np.sin(2*np.pi*hz(m)*q)+.35*np.sin(4*np.pi*hz(m)*q))*np.exp(-q*5)*np.minimum(1,q/.005)*np.minimum(1,(d-q)/.02)
CHD=[(57,60,64,67),(53,57,60,64),(60,64,67,71),(55,59,62,67)]
ql=[(at('правда')-.1,at('поэтому')),(at('только')-.1,at('тогда')),(at('петрович',3)-.1,at('поэтому',2)),(at('но')-.1,at('поэтому',3)),(at('и',5) if False else at('съезжает')-.3,at('тогда',2)),(at('замерзает')-.2,at('остается')),(at('но',2)-.1,at('quicvpn')),(T_['shot']-.6,at('добавляем'))]
morn=T_['morning']
for b in range(int(DUR/B)):
    t=b*B; c=CHD[(b//4)%4]
    if t>=morn: break
    if any(p<=t<q for p,q in ql):
        if b%2==0: put(bass(c[0]-24,.5),t,-15,mus=1)
        continue
    lv=0 if t<at('теперь',2) else 1 if t<at('остается') else 2
    q=T(.16); put(np.sin(2*np.pi*(48*q+3.0*(1-np.exp(-q*32))))*np.exp(-q*20),t,-8 if b%2==0 else -15,mus=1); put(bass(c[0]-12),t,-11,mus=1); put(bass(c[0]-12+(7 if b%4==3 else 0),.25),t+B*.75,-15,mus=1)
    if b%2: put(nz(.09,1800,9000,0,.02),t,-19,mus=1)
    for h in range(2): put(nz(.03,7000,14000,0,.006),t+h*B/2,-25,.3,mus=1)
    pat=[(0,0),(.5,2),(.75,1)] if b%2==0 else [(.25,3),(.5,1),(.75,2)]
    for h,k in pat: put(pl(c[k]+12),t+h*B,-14,(-.5,.5)[k%2],.3,1)
    if lv and b%4==0: [put(pl(m,1.6,1.5),t,-20,(-.6,0,.6,.3)[k],.3,1) for k,m in enumerate(c)]
    if lv==2 and b%4 in (1,3): put(pl(c[(b//2)%4]+24,.5,6),t+B/2,-19,.4,.3,1)
for k,(t,m) in enumerate(((morn+.2,72),(morn+1.6,76),(morn+3.0,79),(morn+5.2,76),(morn+7.4,72))): put(pl(m,2.0,1.2),t,-18,(-.4,.4)[k%2],.3,1)   # тихое утро
[put(pl(m,1.6,1.5),DUR-1.3+k*.08,-14,0,.3,1) for k,m in enumerate((60,64,67,72))]
v=np.frombuffer(subprocess.run(f"ffmpeg -v error -i tts/voice_fit.wav -f f32le -ac 1 -ar {SR} -",shell=True,capture_output=True,check=True).stdout,np.float32).astype(float)[:N]; vo=np.zeros(N); vo[:len(v)]=v
e=np.convolve(np.abs(vo[::48]),np.ones(160)/160,'same'); e=np.repeat(np.clip(e/.03,0,1),48); e=np.pad(e,(0,max(0,N-len(e))))[:N]; act=e>.5
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); m=.5*(ML+MR); g=db(rms(vo[act])-15.6-rms(m[act])); duck=1-.30*e
o=np.stack([vo+(L*(1-.12*e))+ML*g*duck, vo+(R*(1-.12*e))+MR*g*duck],1); n=int(DUR*SR); o=o[:n]; o[-int(.3*SR):]*=np.linspace(1,0,int(.3*SR))[:,None]
o=np.where(np.abs(o)>.8,np.sign(o)*(.8+.19*np.tanh((np.abs(o)-.8)/.19)),o); wavfile.write('mix.wav',SR,(o*32767).astype(np.int16))
print('голос',round(rms(vo[act]),1),'музыка',round(rms((m*g*duck)[act]),1),'пик',round(20*np.log10(np.abs(o).max()),1),'длина',DUR)
