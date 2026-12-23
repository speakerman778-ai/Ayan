"""Голос + сухие щелчки (замеры референса) + вода, огонь, лёгкая музыка -> mix.wav. Сначала node timing.mjs"""
import json,subprocess,os,re,numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt
from scipy.io import wavfile
J=json.load(open('timing.json'));C=J['C'];S=J['S'];DUR=J['DUR'];OUT=J['OUT'];SH=J['SHOTS'];E=[s[0] for s in SH[1:]]+[DUR]
src=open('sfx.py').read(); exec("import re,sys\n"+src[src.index('SR=48000'):src.index("C={k:float")]); exec(src[src.index('db=lambda'):src.index('L=np.zeros')])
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
def splash(t,d=1.4,p=-11): q=T(d); put(nzs(d,250,6500)*np.minimum(1,q/.012)*(np.exp(-q*4.2)+.25*np.exp(-q*1.6)),t,p,0,.6); put(norm(np.sin(2*np.pi*(70+40*np.exp(-q*14))*q)*np.exp(-q*9),0),t,p-2)
def blub(t,p=-24,pan=0): d=.09+.05*rng.random(); q=T(d); f=280+260*rng.random(); put(np.sin(2*np.pi*(f*q+f*1.4*q*q/d/2))*np.exp(-q*26)*np.minimum(1,q/.004),t,p,pan,.3)
def blubs(a,b,n,p=-28):
    for _ in range(n): blub(a+(b-a)*rng.random(),p-5*rng.random(),rng.uniform(-1,1))
def ding(f,d=.35): q=T(d); return (np.sin(2*np.pi*f*q)+.4*np.sin(4.02*np.pi*f*q))*np.exp(-q*9)*np.minimum(1,q/.002)
def step(t,p=-24): put(norm(md(.09,[(130,0,.016),(420,-9,.010)])+nz(.09,500,3000,-14,.008),0),t,p)
# места: под водой глухой гул, на берегу ветер и птицы, внутри тише
i=0
while i<len(SH):
    j=i
    while j+1<len(SH) and SH[j+1][1]==SH[i][1] and SH[j+1][3]==SH[i][3]: j+=1
    a,b,w,inn=SH[i][0],E[j],SH[i][1],SH[i][3]; n=int((b-a)*SR); q=np.arange(n)/SR
    if w=='u': put(nzs(b-a,45,190)*env(n)*(.8+.2*np.sin(2*np.pi*.4*q)),a,-31 if not inn else -37,0,.5)
    else: put(nzs(b-a,250,1400)*env(n)*(.7+.3*np.sin(2*np.pi*.3*q)),a,-41,0,.6)
    if w!='u':
        x=a+.25
        while x<b-.3:
            f=3100+1100*rng.random()
            for k in range(2+int(3*rng.random())): d=.07; r=T(d); put(np.sin(2*np.pi*(f+700*np.sin(2*np.pi*11*r))*r)*np.sin(np.pi*r/d)**2,x+k*.10,-37,rng.uniform(-1,1),.3)
            x+=.9+1.1*rng.random()
    i=j+1
for s,p in zip(SH[1:],SH[:-1]):
    if s[2]: whoosh(s[0],.26,-27)
# начало
put(ding(1568,.3),C['vos']-.05,-22); blubs(C['dno'],C['nich'],9); splash(C['dno']-.10,.7,-18); put(ding(1046,.4),C['poe'],-22); put(ding(1568,.5),C['poe']+.09,-22)
a=C['stal']-.35; d=J['FALL']-a-.25; q=T(d); put(nzs(d,90,700)*(.55+.45*np.sin(2*np.pi*17*q))*env(len(q)),a,-19); [step(a+.12+k*.2,-22) for k in range(6)]
splash(J['FALL']-.02,1.9,-11); put(heavy(),J['FALL'],-11)
for k in range(3): put(norm(nzs(.5,200,1200)*np.hanning(int(.5*SR)),0),C['tot']+.15+k*.55,-27)
blubs(C['vnu'],C['tves'],14,-29)
# балласт и посадка
holo(S['bal'][0]); [slide(S['bal'][1]-.55,S['bal'][1]-.1,-28,s) for s in (-1,1)]
for k,o in enumerate((0,.018,.040,.061)): put(heavy(),S['bal'][1]+o,-11-k*.8,(-1,1,-.7,.7)[k],.2)
put(click(0),S['bal'][1]-.12,-20); blubs(S['bal'][1],J['LAND'],24,-28); put(heavy(),J['LAND'],-8.5); put(nzs(.6,120,900)*np.exp(-T(.6)*7),J['LAND']+.01,-18); [small(1,J['LAND']+.09+.05*k,-24) for k in range(3)]
# трещины, струи
for k in range(12): put(click(k%4,False),C['star']+.08+k*.115+.03*rng.random(),-16-rng.random()*5,rng.uniform(-.6,.6),.3)
for k in range(5): put(norm(md(.12,[(2300+500*k,0,.02),(3900,-5,.012)]),0),C['tre']+k*.22,-19)
a=C['tre'];b=S['gl'][1]-.1; n=int((b-a)*SR); put(nzs(b-a,1400,7000)*env(n,.2,.12),a,-28,0,.4)
# иллюминатор
holo(S['fl'][0]); big(S['fl'][1],-9.5); holo(S['gl'][0]); mid(S['gl'][1],-10,.1,1); holo(S['bo'][0])
for i,t in enumerate(J['BO']): put(click(1+i%3),t,-14+3*(i==11),.8*np.cos((i+.5)/12*2*np.pi)); put(click(3,False),t-.030,-24)
for k in range(2): put(click(2),S['dog']+k*.16-.09,-21,.3); put(panel(),S['dog']+k*.16,-12,.3)
put(ding(1318,.3),C['der']+.1,-22); put(ding(1760,.4),C['der']+.18,-22); blubs(C['itep'],C['tdv'],7,-31)
# дверь, шлюз
for k in range(3): put(norm(md(.12,[(95,0,.03),(240,-6,.02)]),0),C['tdv']+.2+k*.38,-13); put(click(2,False),C['tdv']+.22+k*.38,-25)
holo(S['dec'][0]); mid(S['door'][1],-11,-.3,2)
for k in range(5): small(k,S['dec'][1]-.24+k*.055,-19,rng.uniform(-.7,.7))
holo(S['lock'][0]); big(S['lock'][1],-9.5,-.2,2)
a=C['vpu']-.05;b=C['dav']+.55; n=int((b-a)*SR); q=np.arange(n)/SR; x=nzs(b-a,200,2600)*env(n,.1,.1)*(.7+.3*np.sin(2*np.pi*(6+5*q)*q)); put(x,a,-19,-.2); blubs(a,b,16,-25)
t=C['ion']-.30; slide(t-.1,t+.35,-24,-.2); put(panel(),t+.36,-15,-.2); [blub(C['ion']+.2+k*.17,-24) for k in range(12)]; [step(C['ion']+.5+k*.375,-25) for k in range(5)]
# холод, печка, трубы
for k in range(22): put(click(k%4,False),C['led']+.10+k*.052,-31,.1)
holo(S['stv'][0]); big(S['stv'][1],-10,-.2)
def fire(a,b,p):
    n=int((b-a)*SR); put(nzs(b-a,80,520)*env(n,.15,.1),a,p)
    for _ in range(int((b-a)*11)): put(nz(.02,1500,7000,0,.004),a+(b-a)*rng.random(),p+3-9*rng.random(),rng.uniform(-.4,.4))
fire(S['stv'][1],C['vyv']-.1,-29); holo(S['pipe'][0]); big(S['pipe'][1],-10); [small(k,S['pipe'][1]+.07+k*.05,-19) for k in range(4)]
q=T(.42); 
for x in (C['poo']+.35,C['poo']+.95): 
    for k in range(2): r=T(.13); put(norm(sum(np.sin(2*np.pi*(250-60*r)*h*r+.6*np.sin(2*np.pi*27*r))/h for h in range(1,9))*np.sin(np.pi*r/.13),0),x+k*.17,-26,-.2)
a=C['drug']-.05;b=C['tep2']-.12;n=int((b-a)*SR);q=np.arange(n)/SR; put((nzs(b-a,200,1600)*(.6+.4*np.sin(2*np.pi*14*q))+.10*np.sin(2*np.pi*110*q))*env(n,.1,.1),a,-24)
fire(C['tep2'],C['no']-.12,-26); put(click(2,False),C['ogo']+.2,-24); put(ding(1568,.3),C['pir'],-23)
# стена, купол, мебель
t=S['wall']; q=T(.5); put(nzs(.5,120,1100)*(.6+.4*np.sin(2*np.pi*23*q))*env(len(q),.03,.05),t,-17,.2); put(heavy(),t+.50,-12,.2); holo(S['dome'][0]); big(S['dome'][1],-8.5,.2,1); [small(k,S['dome'][1]+.08+k*.045,-18,.3) for k in range(5)]
holo(S['sofa'][0]); mid(S['sofa'][1],-12,.2); holo(S['floor'][0]); [small(k,S['floor'][1]-.05+k*.06,-19) for k in range(4)]; put(ding(880,.3),S['floor'][1]+.1,-25); mid(S['lamp'][1],-14,-.1,3); put(click(1,False),S['lamp'][1]+.12,-18); put(ding(1318,.4),S['lamp'][1]+.14,-24)
q=T(1.3); put(nzs(1.3,120,700)*np.sin(np.pi*q/1.3)**2*(.7+.3*np.sin(2*np.pi*3*q)),C['nad'],-22,.3)
# второй этаж
t=S['roof']; slide(t-.05,t+.6,-20); put(panel(),t,-14); holo(S['fl2'][0]); big(S['fl2'][1],-8,0,3); put(heavy(),S['fl2'][1]+.17,-10); [small(k,S['fl2'][1]+.25+k*.05,-17) for k in range(4)]
holo(S['bed'][0]); mid(S['bed'][1],-12,-.2); holo(S['tub'][0]); mid(S['tub'][1],-12,.2,2); put(norm(md(.35,[(780,0,.08),(1270,-6,.05)]),0),S['tub'][1],-21,.2); blubs(S['tub'][1],S['tub'][1]+.7,8,-27); holo(S['rf2'][0]); big(S['rf2'][1],-10,0,1); [small(k,S['rf2'][1]+.07+k*.05,-19) for k in range(5)]
# всплывает, плита
a=J['UP2']-.1; q=T(.7); put(norm(sum(np.sin(2*np.pi*(62+14*np.sin(2*np.pi*1.4*q))*h*q)/h**.8 for h in range(1,14))*env(len(q)),0),a,-23); put(heavy(),J['UP2'],-14); blubs(J['UP2'],J['LAND2'],46,-27)
holo(S['slab'][0]); big(S['slab'][1],-9); put(heavy(),J['LAND2'],-8); put(nzs(.7,100,900)*np.exp(-T(.7)*6),J['LAND2']+.01,-17); holo(S['deck'][0]); mid(S['deck'][1],-11); [small(k,S['deck'][1]-.2+k*.045,-19,rng.uniform(-.8,.8)) for k in range(9)]; holo(S['lant'][0]); [small(k,S['lant'][1]+k*.05,-15,-.8+.3*k) for k in range(6)]; put(ding(1046,.4),S['lant'][1]+.33,-23); holo(S['gard'][0]); mid(S['gard'][1],-13,.2,3)
# кафе, телефон
[put(ding(880,.06),C['otk']+.42+k*.36,-27) for k in range(3)]; put(ding(620,.14),C['pods']+.05,-22); put(ding(520,.16),C['pods']+.2,-22); small(1,C['vpn']+.02,-13); [put(ding(f,.4),C['vpn']+.10+k*.08,-19) for k,f in enumerate((1046,1318,1568))]
put(ding(420,.14),C['podn'],-20); put(ding(330,.2),C['podn']+.14,-20); put(panel(),C['podn']+.02,-16); [step(C['uvi']-.3+k*.0,-60) for k in range(1)]
# копия Аркадия
a=C['chn'];b=C['toch']+.1;n=int((b-a)*SR);q=np.arange(n)/SR; put((.5*np.sin(2*np.pi*190*q)+.3*np.sin(2*np.pi*383*q)+.4*nzs(b-a,300,1500))*env(n,.1,.1),a,-31,.4)
x=a
while x<b: put(click(2,False),x,-29,.4); x+=.11
put(heavy(),C['toch']+.45,-11,.3); a=C['ego']-.05; put(norm(md(.5,[(85,0,.10),(160,-6,.06)]),0),a,-13,.2); q=T(J['POP']-a+OUT-J['POP']); d=len(q)/SR; put(nzs(d,150,2400)*(q/d)**2*env(len(q),.02,.03),a,-15,.2); blubs(a,OUT,34,-23); splash(OUT-.03,2.0,-10); put(heavy(),OUT,-10); d=.8;q=T(d); put(np.sin(2*np.pi*(240*q+420*q*q))*np.sin(np.pi*q/d)**2,OUT+.05,-26,.2)
splash(OUT+2.42,.5,-26)
# лифт, дворец, покупатель
holo(S['lift'][0]); big(S['lift'][1],-8.5,-.2,2); [small(k,S['lift'][1]+.07+k*.045,-18,-.3) for k in range(6)]; a=S['lift'][1]+.2;b=C['pri']-.05;n=int((b-a)*SR);q=np.arange(n)/SR; put((np.sin(2*np.pi*(130*q+45*q*q))+.4*nzs(b-a,300,1800))*env(n,.1,.05),a,-27,-.2); put(ding(1046,.5),b,-17); put(ding(1318,.6),b+.13,-18)
[put(ding(f,.7),C['sta2']+.1+k*.10,-23) for k,f in enumerate((523,659,784,1046))]; put(ding(1568,.2),C['dva']-.05,-21); put(ding(2093,.35),C['dva']+.05,-21)
[put(norm(md(.10,[(150,0,.02)]),0),C['otk2']+k*.17,-19) for k in range(2)]
# финал
for x in (C['nedl']-.2,): q=T(1.0); put(nzs(1.0,90,500)*(.5+.5*np.sign(np.sin(2*np.pi*26*q)))*np.sin(np.pi*q)**2,x,-22,.2)
q=T(1.6); put(nzs(1.6,2000,7000)*(q/1.6)**2,J['LIT'],-31)
k0=C['viz']; [put(norm(md(.10,[(520,0,.012),(1700,-5,.012),(3100,-9,.008)])+nz(.10,1000,5000,-10,.003),0),x,-10,.3) for x in (C['stu']-.42,C['stu']-.21,C['stu'])]
for k,f in enumerate((392,370,349,311)): q=T(.30 if k<3 else .8); put(norm(sum(np.sin(2*np.pi*f*h*q)/h for h in range(1,7))*np.minimum(1,q/.03)*np.exp(-q*(1.5 if k<3 else 2.6)),0),C['zem']+.75+k*.24,-23)
# музыка: мягкие щипки и бас, 112 уд/мин; замирает на бедах, в финале молчит
B=60/112; hz=lambda m:440*2**((m-69)/12)
def pl(m,d=.55,b=7): q=T(d); return sum(np.sin(2*np.pi*hz(m)*h*q)*np.exp(-q*(b+4*h))/h**1.3 for h in range(1,7))*np.minimum(1,q/.002)*np.minimum(1,(d-q)/.02)
def bass(m,d=.42): q=T(d); return (np.sin(2*np.pi*hz(m)*q)+.35*np.sin(4*np.pi*hz(m)*q))*np.exp(-q*5)*np.minimum(1,q/.005)*np.minimum(1,(d-q)/.02)
CHD=[(57,60,64,67),(53,57,60,64),(60,64,67,71),(55,59,62,67)]; ql=[(C['star'],C['tst']),(C['tdv'],C['tpr']),(C['led'],C['tpe']),(C['pra'],C['tza']),(C['pods'],C['vpn']),(C['uvi']-.2,C['chn']),(C['ego'],C['tstr']),(C['sve']-.2,DUR)]
for b in range(int(DUR/B)):
    t=b*B; c=CHD[(b//4)%4]; quiet=any(p<=t<q for p,q in ql); lv=0 if t<C['tpr'] else 1 if t<C['kaf'] else 2
    if quiet:
        if b%2==0 and t<C['zdr']: put(bass(c[0]-24,.5),t,-15,mus=1)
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
for k,t in (('фланец',S['fl'][1]),('посадка',J['LAND']),('плюх',J['FALL']),('вылет',OUT),('этаж',S['fl2'][1])): i=int(t*SR); print(k,round(20*np.log10(np.abs((L+R)[i:i+4000]/2).max()+1e-9),1))
