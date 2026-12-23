"""Голос + синтезированные SFX и музыка -> mix.wav. Моменты из timing.json (node timing.mjs)"""
import json,os,numpy as np,subprocess
here=os.path.dirname(os.path.abspath(__file__)); src=open(here+'/../vanna/tubing/audio.py').read().split("src=open('film.js')")[0]
J=json.load(open(here+'/timing.json')); exec(src.replace('DUR=89.5',f"DUR={J['DUR']}"))
C=J['C'];SN=J['SNAP'];SH=J['SHOTS'];E=[s[0] for s in SH[1:]]+[DUR]
def dur(d): return int(d*SR)/SR
def fade(x,a=.06,b=.08): t=np.arange(len(x))/SR; return x*np.minimum(1,t/a)*np.minimum(1,(len(x)/SR-t)/b)
# предмет: вжух 3–6 кГц, затем глухой стук ровно в касание
def fly(x,g=.35,d=.34): t=T(d); put(noise(d,2500,6000)*(t/d)**2*np.minimum(1,(d-t)/.02),x-d,g)
def thud(x,g=.8,f=90,d=.3): t=T(d); put(np.sin(2*np.pi*(f*np.exp(-t*12)+f*.55)*t)*np.exp(-t*13)+.35*noise(d,300,3000)*np.exp(-t*45),x,g)
def land(x,g=.8,f=90,m=.4): fly(x,.30); thud(x,g,f); put(clunk(),x,g*m)
def tick(x,g=.3): put(noise(.03,1800,8000)*np.exp(-T(.03)*90),x,g)
def crack(d=.4): return noise(d,300,6000)*np.exp(-T(d)*11)
def pshh(x,g=.3): d=.35;t=T(d); put(noise(d,3000,4600)*np.minimum(1,t/.02)*np.exp(-t*7),x,g)
def ambience(a,b,g): # гул шахты, воздух, дальний мотор
    d=dur(b-a);t=T(d); put(fade(noise(d,50,120)*1.0+noise(d,700,900)*.18+.05*np.sin(2*np.pi*1400*t+1.5*np.sin(2*np.pi*.7*t)),.1,.1),a,g)
ambience(0,DUR,.16)
for (a,o),b in zip(SH[1:],SH[:-1]): put(whoosh(.36) if o['wipe'] else whoosh(.45),a-(.05 if o['wipe'] else .1),.30 if o['wipe'] else .07)
# хук: кровать, кухня, торшер
for k in ('bed','hook','lamp'): put(holo(),SN[k]-.95,.07)
land(SN['bed'],1.0,75,.4); land(SN['hook'],.9,95,.6); put(ding(1900,.12),SN['hook']+.02,.10); land(SN['lamp'],.4,130,.4); tick(SN['lamp']+.12,.5); put(ding(1318,.4),C['pol']+.3,.10)
# двери открывает руками, шаги с чемоданом
d=.42; put(fade(noise(d,200,1800)*(.6+.4*np.sin(2*np.pi*31*T(d)))),C['tz']-.12,.45); thud(C['tz']+.28,.6,80); put(squeak(),C['tz']+.02,.07)
for i in range(9): thud(C['no']+.25+i*.21,.20,120,.12)
for k in range(3): fly(C['pr1']+.24+k*.13,.18,.2); thud(C['pr1']+.24+k*.13,.7,95-10*k)
for x in (C['nog']+.35,C['nog']+1.0): d=.55;t=T(d); put(noise(d,90,520)*(.5+.5*np.sign(np.sin(2*np.pi*27*t)))*np.sin(np.pi*t/d),x,.22) # храп
# кувалда
for k,g in (('h1',.8),('h2',1.1)): d=.26; put(noise(d,400,2600)*np.sin(np.pi*T(d)/d)**2,SN[k]-.24,.45); thud(SN[k],g,70,.4); put(crack(),SN[k],g*.8); put(boom(.7),SN[k],g*.5)
for i in range(22): put(noise(.05,500,4200)*np.exp(-T(.05)*70),SN['h2']+.15+.9*rng.random()**.7,.10+.22*rng.random())
# раздвижная стена едет и встаёт
d=dur(SN['wall']-C['sta']); t=T(d); put(fade(noise(d,120,900)*(.7+.3*np.sin(2*np.pi*19*t))+.10*np.sin(2*np.pi*(260+60*t/d)*t)),C['sta'],.42); thud(SN['wall'],1.1,65,.5); put(clunk(),SN['wall'],.8); put(boom(.6),SN['wall'],.4)
for i in range(12): put(pop(420+45*i),C['st12']-.5+.06*i+.2,.16)
put(ding(1568,.3),C['st12']+.3,.12)
# перегруз: скрежет 950/1900 Гц, сирена прибора, лопаются нити
a=C['chet']-.05; b=SN['beam']; d=dur(b-a); t=T(d); w=.5+.5*np.sin(2*np.pi*1.7*t); put(fade((np.sin(2*np.pi*950*t+6*np.sin(2*np.pi*3.1*t))+.5*np.sin(2*np.pi*1900*t+9*np.sin(2*np.pi*2.3*t)))*w**2*.10+noise(d,60,300)*.55*(.6+.4*np.sin(2*np.pi*9*t)),.1,.05),a,.5)
for i in range(4): put(beep(),C['chet']+.25+i*.28,.10)
for i in range(11): x=C['tro']-.25+rng.random()*(C['p2']+1.0-C['tro']); put(noise(.05,900,9000)*np.exp(-T(.05)*80),x,.5); put(ding(620+500*rng.random(),.10),x,.09)
# шуруповёрт по болтам, балки
put(holo(),SN['beam']-.8,.07); land(SN['beam'],1.1,65,.7); land(SN['beam']+.08,.9,75,.7); put(boom(.8),SN['beam'],.5)
for i in range(4):
    x=C['bal']+.02+i*.42; d=.32;t=T(d); f=700+300*np.minimum(1,t/.08); put(fade(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.25+noise(d,1500,6000)*.3,.02,.02),x,.24); tick(x+.30,.6); put(clunk(),x+.31,.35)
fly(SN['roy'],.35,.45); thud(SN['roy'],1.1,60,.5)
for f in (131,165,196,262,330): put(ding(f,.7),SN['roy']+.02,.10)
# телефон, вайфай, подсматривающий, VPN
for i in range(3): put(pop(900),C['wyb']+.25+i*.38,.12)
for i in range(4): put(ding(880,.05),C['che']+.25+i*.34,.07)
for i in range(4): put(beep(),C['pr3']+.35+i*.36,.07)
put(np.concatenate([beep(),beep()]),C['sai']+.15,.10)
put(pop(700),SN['vpn'],.5); [put(ding(f),SN['vpn']+.06+i*.09,g) for i,(f,g) in enumerate(((1046,.14),(1568,.16),(2093,.12)))]
put(np.concatenate([beep(),beep()]),C['pod']+.15,.10); thud(C['pod']+.35,.4,110)
# мебель
for k in ('div','kov','kni','kam'): put(holo(),SN[k]-.7,.05)
land(SN['div'],.9,75,.15); d=.45; put(noise(d,200,1500)*np.sin(np.pi*T(d)/d),SN['kov']-.42,.45); thud(SN['kov']+.04,.5,85); land(SN['kni']-.18,.7,95,.2); thud(SN['kni'],.5,140,.15); land(SN['kam']-.28,.9,65,.2)
d=.35;t=T(d); put(noise(d,1800,8000)*np.exp(-t*8),SN['kam']-.12,.45); put(noise(.6,100,900)*np.hanning(int(.6*SR)),SN['kam'],.45)
def fire(a,b,g):
    d=dur(b-a); put(fade(noise(d,80,500)*.5,.1,.1),a,g)
    for _ in range(int(d*9)): put(noise(.02,1200,7000)*np.exp(-T(.02)*160),a+rng.random()*d,g*(1+3*rng.random()))
fire(SN['kam'],C['p4'],.11); fire(C['sos2'],C['itu'],.08); fire(C['tep2'],DUR,.07)
for i in range(4): put(squeak(),C['pr4']+.35+i*.42,.05)
# таль: цепь и второй этаж
x=C['p4']+.05
while x<SN['fl']-.1: tick(x,.35); put(ding(1100+300*rng.random(),.03),x,.08); x+=.07
put(holo(),C['p4']+.05,.07); d=dur(SN['fl']-C['p4']); put(fade(noise(d,45,220)*(T(d)/d)),C['p4'],.4); thud(SN['fl'],1.2,55,.6); put(boom(1.1),SN['fl'],.8); [put(clunk(),SN['fl']+.10+i*.05,.6) for i in range(4)]; thud(SN['fl']+.5,.6,90)
put(ding(1568,.3),SN['fl']+.3,.10)
# спальня, ванна, окно
d=.7;t=T(d); put(noise(d,90,520)*(.5+.5*np.sign(np.sin(2*np.pi*27*t)))*np.sin(np.pi*t/d),C['nav']+.3,.20)
put(splash(.5),C['van']-.10,.35); [put(pop(500+300*rng.random()),C['van']+.05+rng.random()*.6,.08) for _ in range(9)]; put(squeak(),C['van']+.35,.13)
# экскурсия: ахают, плачут
def voicey(f0,f1,d): t=T(d); f=f0*(f1/f0)**(t/d)*(1+.012*np.sin(2*np.pi*6*t)); p=2*np.pi*np.cumsum(f)/SR; return fade(band(sum(np.sin(k*p)/k for k in range(1,12)),350,1500),.05,.12)
for i,f in enumerate((210,150,240,135)): put(voicey(f,f*1.25,.5),C['sos2']+.25+i*.12,.07); put(voicey(f*1.5,f,.7),C['pla']-.1+i*.17,.08)
# лифт починили
put(ding(1046,.5),SN['ding'],.35); put(ding(1318,.6),SN['ding']+.16,.30); pshh(SN['ding']+.18,.35); d=.45; put(fade(noise(d,150,900)),SN['ding']+.15,.35)
g=SN['go']; thud(g,1.1,55,.6); put(clunk(),g,.8); put(squeak(),g+.05,.10); [put(clunk(),g+.08+i*.07,.35) for i in range(4)]
d=dur(DUR-g);t=T(d); f=np.minimum(1,t/1.2); put(fade(noise(d,50,160)*.8+.16*np.sin(2*np.pi*np.cumsum(70+70*f)/SR)+.05*np.sin(2*np.pi*np.cumsum(500+900*f)/SR),.2,.3),g,.32)
x=g+.8
while x<DUR-.3: thud(x,.14,120,.12); x+=.62
for i in range(9): thud(C['tep2']+.05+i*.15,.20,110,.12)
put(ding(1046,.4),C['ezd']-.05,.14); pshh(C['ezd'],.18)
for i,q in enumerate((392,370,349,330)): t=T(.32 if i<3 else .9); put((np.sin(2*np.pi*q*t)+.5*np.sin(4*np.pi*q*t)+.33*np.sin(6*np.pi*q*t))*np.minimum(1,t/.03)*np.exp(-t*(1.6 if i<3 else 2.4)),C['end']+.15+i*.28,.09)
# оборот камеры: вихрь
for k in ('h2','fl'):
    d=1.0;t=T(d); put(noise(d,350,2600)*np.exp(-t*3)*(.55+.45*np.sin(2*np.pi*np.cumsum(9*(1-t/d)+1)/SR))*np.minimum(1,t/.03),SN[k]+.03,.55); put(sweep(520,110,d)*np.exp(-t*3.5),SN[k]+.03,.10)
# музыка: лёгкий пиццикато-бит, 118 bpm; замирает на провалах
B=60/118; hz=lambda m: 440*2**((m-69)/12)
def pluck(m,d=.28): t=T(d); return sum(np.sin(2*np.pi*hz(m)*k*t)*np.exp(-t*(9+5*k))/k for k in range(1,6))
ch=[(57,60,64),(62,65,69),(55,59,62),(60,64,67)]; qz=[(C['pr1'],C['p1']),(C['chet']-.05,SN['beam']),(C['pr3'],C['p3']),(C['pr4'],C['p4']),(C['itu'],SN['ding']),(C['vam']-.15,DUR)]
for b in range(int(DUR/B)):
    x=b*B; c=ch[(b//4)%4]
    if any(p<x<q for p,q in qz): continue
    k=T(.2); put(np.sin(2*np.pi*(100*np.exp(-k*28)+48)*k)*np.exp(-k*16),x,.55 if b%2==0 else .25,mus)
    if b%2: put(noise(.12,1200,8000)*np.exp(-T(.12)*34),x,.22,mus)
    put(noise(.04,7000,15000)*np.exp(-T(.04)*90),x+B/2,.10,mus); put(pluck(c[0]-12),x,.34,mus)
    for j,h in enumerate((.5,.75) if b%2 else (.25,.5)): put(pluck(c[(b+j)%3]+12,.2),x+h*B,.20,mus)
v=np.frombuffer(subprocess.run(f"ffmpeg -v error -i {here}/tts/voice_fit.wav -f f32le -ac 1 -ar {SR} -",shell=True,capture_output=True,check=True).stdout,np.float32).astype(float)[:N]; vo=np.zeros(N); vo[:len(v)]=v
e=np.convolve(np.abs(vo[::48]),np.ones(180)/180,'same'); e=np.repeat(np.clip(e/.05,0,1),48); e=np.pad(e,(0,max(0,N-len(e))))[:N]
out=vo*1.05+sfx*.42*(1-.45*e)+mus*.20*(1-.5*e); out[-int(.25*SR):]*=np.linspace(1,0,int(.25*SR)); out=np.tanh(out*.95)*.97; tmp=os.environ.get('TMPDIR','/tmp')+'/mix.s16'
(out*32767).astype('<i2').tofile(tmp); subprocess.run(f"ffmpeg -v error -y -f s16le -ar {SR} -ac 1 -i {tmp} -af loudnorm=I=-14:TP=-1.2:LRA=9 -ar {SR} -ac 2 {here}/mix.wav",shell=True,check=True)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); a=e>.5
print('голос',rms(vo[a]),'фон под голосом',rms((out-vo)[a]),'готово',DUR)
