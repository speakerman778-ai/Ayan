"""Голос + поезд, металл, быт, лёгкая музыка -> mix.wav. Сначала timing.json (build.sh)"""
import json,subprocess,re,numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt
from scipy.io import wavfile
J=json.load(open('timing.json'));C=J['C'];DUR=J['DUR'];SH=J['SHOTS'];E=[s[0] for s in SH[1:]]+[DUR];VV=np.array(J['V'])
src=open('../ozero/sfx.py').read(); exec("import re,sys\n"+src[src.index('SR=48000'):src.index("C={k:float")]); exec(src[src.index('db=lambda'):src.index('L=np.zeros')])
_s=open('../sneg/audio.py').read(); exec(_s[_s.index('N=int('):_s.index("E1=T_['roof']")])
IN=lambda t: next((1 if (o.get('in') or o.get('room')) else 0) for (a,o),b in zip(SH,E) if a<=t<b)
dk=lambda t: J['T']['tma']<t<J['T']['svet']
# --- поезд: гул, стук колёс на стыках (внутри глуше), ветер снаружи
n=N; q=np.arange(n)/SR; sp=np.interp(q,np.arange(len(VV))/10,VV); ins=np.repeat([IN(min(DUR-.01,i/50)) for i in range(int(n/SR*50)+1)],SR//50)[:n]; ins=np.convolve(ins,np.ones(2400)/2400,'same')
hum=bp(rng.standard_normal(n),45,170); hum/=np.abs(hum).max(); wnd=bp(rng.standard_normal(n),350,1500); wnd/=np.abs(wnd).max(); k=np.clip(sp/11,0,1.15)
quiet=np.interp(q,[C['tiho']-.6,C['tiho']-.1,C['tol2']+2.2,C['pot3']],[1,.22,.22,1])
for A in (L,R): A+=(hum*k*db(-21)*(1-.35*ins)+wnd*k*db(-25)*(1-.85*ins))*quiet
def rail(t,p,o): put(norm(md(.16,[(96,0,.030),(210,-6,.018),(1150,-15,.007)])+nz(.16,300,2600 if o else 900,-9 if o else -16,.014),0),t,p,0,.25)
d=np.cumsum(sp)/SR; x=0.; i=0
while i<n:
    j=np.searchsorted(d,x)
    if j>=n: break
    t=j/SR; o=IN(min(t,DUR-.01)); g=(-19 if o else -15)+20*np.log10(quiet[j])
    if sp[j]>1.2: gap=min(.17,1.35/sp[j]); [rail(t+a,g+b,not o) for a,b in ((0,0),(gap,-2),(gap*2.7,-3),(gap*3.7,-5))]
    x+=9.0 if sp[j]>1 else .5; i=j+1
for s,p in zip(SH[1:],SH[:-1]):
    if not s[1].get('fly'): whoosh(s[0],.22,-31)
    else: whoosh(s[0]+s[1]['fly']*.5,s[1]['fly'],-27)
def spray(a,b,p=-18): put(nzs(b-a,2200,11000)*env(int((b-a)*SR),.03,.08)*(.7+.3*np.sin(2*np.pi*37*T(b-a))),a,p,.1,.4)      # болгарка по металлу
def saw(a,b,p=-19): servo(a,b,p-3,.1,300,410); spray(a+.12,b,p); put(norm(md(.5,[(2350,0,.12),(3170,-5,.09)]),0),b,p-6)
def clang(t,p=-13,f=430,pan=0): put(norm(md(.8,[(f,0,.13),(f*1.71,-4,.10),(f*2.63,-8,.06),(f*4.1,-13,.03)]),0),t,p,pan)
def ratchet(a,b,p=-23,st=.105):
    x=a
    while x<b: put(norm(md(.03,[(1900,0,.004),(3100,-5,.003)]),0),x,p); x+=st
def wood(t,p=-17,pan=0): put(norm(md(.14,[(210,0,.026),(470,-6,.016),(980,-13,.008)])+nz(.14,300,2500,-14,.012),0),t,p,pan)
def slam(t,p=-9): put(heavy(),t,p); wood(t+.004,p-3); clang(t+.01,p-13,620)
def horn(t,d=1.0,p=-17): r=T(d); put(sum(np.sin(2*np.pi*f*r*(1+.002*np.sin(2*np.pi*5*r)))/(1+i)+.4*np.sin(4*np.pi*f*r) for i,f in enumerate((311,370,466)))*np.minimum(1,r/.06)*np.minimum(1,(d-r)/.18),t,p,0,.5)
def chug(a,b,p): put(nzs(b-a,3000,9000)*env(int((b-a)*SR),.1,.2),a,p)
T_=J['T']; X=T_
# хук: билет, ложится
put(nzs(.18,1800,7000)*np.hanning(int(.18*SR)),.10,-18); put(norm(nz(.05,1500,8000,0,.008),0),.12,-14); soft(1.35,-13); [put(norm(md(.12,[(330,0,.03),(700,-6,.02)]),0),1.45+k*.13,-22) for k in range(3)]; horn(3.1,1.1,-20)
# спотыкаются, кипяток
h=C['spot']; [step(C['prav']+k*.42,-21) for k in range(6)]; put(heavy(),h,-13); boing(h+.02,-18); splash(h+.10,h+.62,-15); [put(norm(md(.35,[(2700,0,.05),(4100,-5,.03)]),0),h+a,-16) for a in (.28,.52)]; hiss(h+.35,.8,-22); babble(h,C['pot']-.3,-27,.2,4)
# вырез, каркас, выезд
a,b=X['cut']; saw(a,a+(b-a)*.55,-16); saw(a+(b-a)*.6,b,-15); slam(X['plug']+.05,-10); put(heavy(),X['plug']+.85,-9); avalanche(X['plug']+.85,.6,-16)
a,b=X['kar']; [(clang(a+(b-a)*(i+.7)/7,-18,(520,610,700)[i%3],(-.4,.4)[i%2]),small(i,a+(b-a)*(i+.7)/7,-16)) for i in range(7)]; mid(X['obsh'][1],-12); a,b=X['ex1']; servo(a,b,-19,0,90,150); big(b,-9)
r=T(.5); put(norm(bp(np.sin(2*np.pi*(190*r-60*r*r))*(1+.4*np.sin(2*np.pi*27*r)),120,900),0)*np.hanning(len(r)),C['pol']-.1,-24)                       # потягивается
horn(C['ton']-.45,1.3,-17); put(ding(110,1.2),C['ton']+.2,-18)
# направляющие и привод, задвигается
a,b=X['rel']; slide(a,b-.1,-18); clang(b-.05,-14,380); mid(b,-12); ratchet(C['ust']+.1,X['mot'][0]-.05,-20); a,b=X['mot']; slide(a,b-.05,-20); big(b,-11); blip(b+.22,1318,-19); blip(b+.33,1760,-19)
a,b=X['ex2']; servo(a,b,-22,0,110,180); a,b=X['zad']; blip(a-.12,1760,-20,.1); servo(a,b,-15,0,120,205); big(b,-9); put(nzs(1.5,60,420)*np.hanning(int(1.5*SR)),X['ton']-.4,-14); room(X['ton'],C['nar'],70,260,-27)
a,b=X['skl']; put(norm(sum(np.sin(2*np.pi*(260+90*T(b-a))*T(b-a)*h)/h for h in (1,2,3))*(.5+.5*np.sin(2*np.pi*23*T(b-a))),0)*env(int((b-a)*SR),.05,.1),a,-24); put(panel(),b,-11); boing(b+.02,-16); soft(b,-16)
# кровать, гостиная
slide(*X['krov'],-19); wood(X['krov'][1],-13); ratchet(X['krep'][0]+.25,X['krep'][1]+.7,-19); a,b=X['ex3']; servo(a,b,-18,0,110,190); big(b,-10); a,b=X['kov']; put(nzs(b-a,250,1700)*env(int((b-a)*SR),.05,.1),a,-19); soft(b,-14); slide(*X['div'],-18); put(heavy(),X['div'][1],-11); soft(X['div'][1]+.02,-13); wood(X['stl'][1],-14); [wood(X['stl'][1]+.35+k*.1,-20) for k in range(2)]; [put(ding(f,.5),X['stl'][1]+.15+k*.08,-21) for k,f in enumerate((659,784,988))]
# ночь: шаги, дверь, перегородка, тишина
[put(ding(f,1.0),C['noch']-.1+k*.16,-25) for k,f in enumerate((587,440))]; [step(C['noch']+.2+k*.45,-21) for k in range(9)]; [slam(x,-8-i*2) for i,x in enumerate(X['hl'])]; [put(norm(nzs(.35,250,900)*np.sin(2*np.pi*7*T(.35)),0)*np.hanning(int(.35*SR)),x-.55,-25) for x in X['hl']]
a,b=X['ps']; [clang(a+(b-a)*k/2,-17,560+80*k) for k in range(3)]; mid(b,-13); a,b=X['pv']; [soft(a+(b-a)*k/7,-19,(-.3,.3)[k%2]) for k in range(8)]; a,b=X['pk']; slide(a,b-.1,-20); soft(b,-11); [small(k,b+.05+k*.06,-20) for k in range(5)]; small(1,X['dov'][1],-18); a,b=X['zakr']; hiss(a,b-a+.2,-29); put(click(2),b+.05,-17)
r=T(1.0); [put(norm(bp(rng.standard_normal(len(r)),130,520)*(.5+.5*np.sin(2*np.pi*31*r)),0)*np.hanning(len(r)),x,-27) for x in (C['tiho']+.5,C['prov']-.9)]                 # похрапывает
babble(C['prov']-.2,C['pot3']-.3,-34,0,1)
# кухня
for k_,p in (('tu',-13),('pl',-11),('ho',-10)): a,b=X[k_]; slide(a,b,-19); put(heavy(),b,p); wood(b+.01,p-6)
a,b=X['vy']; clang(b,-15,520); mid(b,-13); room(b+.2,C['no2'],300,1500,-37); small(2,b+.45,-17)
# чайник закипает, свет гаснет
a=C['no2']; r=T(C['gas']-a+.15); put(norm(np.sin(2*np.pi*np.cumsum(900+900*np.clip(r/len(r)*SR,0,1)**2)/SR)+.4*nzs(len(r)/SR,1500,6000)[:len(r)],0)*np.clip(r/r[-1],0,1)**2,a,-19); put(nzs(len(r)/SR,150,800)*np.clip(r/r[-1],0,1),a,-24)
t=X['tma']; put(panel(),t,-11); q2=T(1.0); put(np.sin(2*np.pi*np.cumsum(220*np.exp(-q2*2.6)+30)/SR)*np.exp(-q2*2.2),t,-20); put(norm(nz(.03,2000,9000,0,.004),0),t-.02,-12)
# генератор, аккумуляторы
a,b=X['gen']; [clang(a+.5+k*.3,-15,360+60*k) for k in range(3)]; mid(a+1.0,-12); ratchet(a+1.2,b+.1,-19); q2=T(1.7); put(np.sin(2*np.pi*np.cumsum(60+230*np.clip(q2/1.3,0,1))/SR)*env(len(q2),.3,.3)+.3*np.sin(4*np.pi*np.cumsum(60+230*np.clip(q2/1.3,0,1))/SR)*env(len(q2),.3,.3),b-.1,-22); a=X['ak'][0]+.3; [mid(a+i*.15+.33,-13-i%2) for i in range(4)]; [blip(X['ak'][1]+.15+i*.08,880*2**(i*3/12),-19,.14) for i in range(4)]
# скорость и картошка
a,b=X['razg']; q2=T(b-a+.8); put(np.sin(2*np.pi*np.cumsum(140+260*np.clip(q2/(b-a),0,1))/SR)*env(len(q2),.3,.4),a,-24); whoosh(a+.9,1.4,-17); a,b=C['tem']-.1,C['vech']-.1; put(nzs(b-a,2500,9500)*env(int((b-a)*SR),.05,.2)*(.8+.2*np.sin(2*np.pi*11*T(b-a))),a,-21); [put(norm(nz(.02,1500,8000,0,.003),0),a+(b-a)*rng.random(),-20-5*rng.random()) for _ in range(34)]; [(whoosh(C['tem']+k*.72+.25,.2,-24),put(norm(md(.10,[(900,0,.012),(2100,-6,.01)]),0),C['tem']+k*.72+.54,-19)) for k in range(3)]
# телефон, серия
soft(C['vech'],-17); put(ding(420,.14),C['nogr']+.10,-18); put(ding(330,.22),C['nogr']+.25,-18); small(1,X['vpn'],-13); [put(ding(f,.4),X['vpn']+.06+k*.08,-17) for k,f in enumerate((1046,1318,1568))]; [put(ding(f,.45),X['film']+.05+k*.12,-19) for k,f in enumerate((523,659,784,1046))]
# толпа с курицей
[step(C['tol3']+.1+k*.17,-19,) for k in range(16)]; babble(C['tol3']+.2,C['pot4']-.1,-23,0,7); laugh(C['kur']-.3,C['mest']-.4,-27); [soft(C['prih']+.4+k*.33,-20,(-.4,.4)[k%2]) for k in range(4)]; boing(C['mest']+.35,-20)
# переход, багажный: столовая, душ, бак
a,b=X['per']; [put(norm(nz(.10,500,3500,0,.02),0),a+(b-a)*k/16,-17,(-.4,.4)[k%2]) for k in range(16)]; slide(a,b,-19); big(b,-10); clang(b+.03,-14,410); a,b=X['kr']; clang(a+.05,-14,240); whoosh(a+.45,.7,-18); a,b=X['st']; [wood(a+.4+k*.075,-16,(-.4,.4)[k%2]) for k in range(9)]; put(heavy(),b,-10); a,b=X['du']; slide(a,b,-19); big(b,-11); splash(b+.05,b+.7,-24); a,b=X['ba']; whoosh(b-.1,.4,-19); put(heavy(),b,-8); clang(b+.01,-15,190); splash(b+.1,b+.9,-22)
babble(C['edim']-.5,C['no3']-.3,-27,0,6); [put(norm(md(.18,[(3100,0,.03),(4700,-6,.02)]),0),C['edim']-.2+k*.41,-22,(-.4,.4)[k%2]) for k in range(6)]; laugh(C['stm']-.2,C['no3']-.3,-27)
# несётся, станция, тормоза
whoosh(C['no3']+.5,1.4,-14); horn(C['tor']+.75,1.3,-20); [put(ding(130,.5),C['sta']-.4+k*.35,-17) for k in range(3)]
a=X['kol'][0]; ratchet(a-.1,X['dis'][0]-.05,-20,.05); clang(a+.5,-15,300); slide(X['dis'][0],X['dis'][1]-.2,-18); [(clang(X['dis'][1]-.2+i*.18,-12,480+90*i),mid(X['dis'][1]-.2+i*.18,-12)) for i in range(2)]; [mid(X['sup'][1]+i*.12,-13) for i in range(2)]; servo(X['bash'][0],X['bash'][1],-18,0,140,220); put(heavy(),X['bash'][1],-8)
a,b=X['isk'][0],X['stop']; r=T(b-a); f=np.interp(r,[0,r[-1]*.7,r[-1]],[2350,1900,900]); ph=np.cumsum(f)/SR; put(norm((np.sin(2*np.pi*ph)+.5*np.sin(2*np.pi*ph*1.503)+.3*np.sin(2*np.pi*ph*2.01))*(.6+.4*np.sin(2*np.pi*43*r))+.8*nzs(len(r)/SR,1500,8000)[:len(r)],0)*env(len(r),.15,.25),a,-20,0,.4); put(heavy(),b,-9); hiss(b+.05,1.2,-17); babble(C['ost'],C['vokz']-.2,-27,.2,3); put(ding(784,.7),C['vokz']-.2,-20); put(ding(1046,.8),C['vokz']-.05,-20)
# спальня, баня, полы, балкон
a,b=X['sp']; put(heavy(),b,-11); soft(b+.02,-12); a,b=X['gl']; servo(a,b-.05,-24); put(norm(md(.7,[(1900,0,.10),(2900,-4,.08),(4300,-9,.05)]),0),b,-15); a,b=X['bn']; put(heavy(),b,-10); wood(b+.02,-12); hiss(b+.05,1.0,-17); a,b=X['tp']; put(norm(np.sin(2*np.pi*50*T(b-a+.6))+.5*np.sin(2*np.pi*150*T(b-a+.6)),0)*env(int((b-a+.6)*SR),.3,.3),a,-23); [blip(a+k*.12,700+60*k,-25,.1) for k in range(6)]; a,b=X['bk']; slide(a,b,-18); big(b,-10); clang(b,-15,500)
[put(ding(f,.9),C['pozd']-.05+k*.09,-15) for k,f in enumerate((523,659,784,1046,1318))]; horn(C['pozd']+.75,.8,-21)
# финал
[step(C['tol4']+k*.38,-20) for k in range(4)]; put(nzs(.16,1800,7000)*np.hanning(int(.16*SR)),C['bil']-.45,-18); put(ding(392,.9),C['bil']+.55,-20); put(ding(370,1.1),C['bil']+.72,-20); wood(C['verh']+.62,-12); boing(C['verh']+.66,-15); put(ding(98,1.4),C['verh']+.62,-14)
# музыка: мягкие щипки и бас, 112 уд/мин; замирает на бедах, в финале молчит
B=60/112; hz=lambda m:440*2**((m-69)/12)
def pl(m,d=.55,b=7): q=T(d); return sum(np.sin(2*np.pi*hz(m)*h*q)*np.exp(-q*(b+4*h))/h**1.3 for h in range(1,7))*np.minimum(1,q/.002)*np.minimum(1,(d-q)/.02)
def bass(m,d=.42): q=T(d); return (np.sin(2*np.pi*hz(m)*q)+.35*np.sin(4*np.pi*hz(m)*q))*np.exp(-q*5)*np.minimum(1,q/.005)*np.minimum(1,(d-q)/.02)
CHD=[(57,60,64,67),(53,57,60,64),(60,64,67,71),(55,59,62,67)]; ql=[(0,C['prav']-.2),(C['ton']-.3,C['ust']-.2),(C['ton'],C['ust']-.2),(C['no'],C['pot2']-.2),(C['noch']-.2,C['pereg']-.3),(C['tiho']-.4,C['pot3']-.2),(X['tma'],X['svet']),(C['ser'],X['vpn']),(C['mest']-.2,C['pot4']-.1),(C['no3'],C['men']-.4),(C['tol4'],DUR)]
for b in range(int(DUR/B)):
    t=b*B; c=CHD[(b//4)%4]; quiet=any(p<=t<q for p,q in ql); lv=0 if t<C['pot'] else 1 if t<C['pot3'] else 2
    if quiet:
        if b%2==0 and t<C['u']-.8: put(bass(c[0]-24,.5),t,-15,mus=1)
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
for k in ('ex1','zad','ho','bash','sp'): i=int(T_[k][1]*SR); print(k,round(20*np.log10(np.abs((L+R)[i:i+4000]/2).max()+1e-9),1))
