"""Голос + синтезированные SFX и музыка -> mix.wav. Моменты берутся из timing.json (node timing.mjs)"""
import json,os,numpy as np,subprocess
here=os.path.dirname(os.path.abspath(__file__)); src=open(here+'/../vanna/tubing/audio.py').read().split("src=open('film.js')")[0]
J=json.load(open(here+'/timing.json')); exec(src.replace('DUR=89.5',f"DUR={J['DUR']}"))
C=J['C'];SN=J['SNAP'];SH=J['SHOTS'];E=[s[0] for s in SH[1:]]+[DUR]
def dur(d): return int(d*SR)/SR
for s in SH[1:]: put(whoosh(),s[0]-.17,.07)
# рёв лунных ракет: низкий гул и треск, у земли громче; в море глохнет
def roar(a,b,g):
    d=dur(b-a);t=T(d);x=noise(d,28,240)*1.1+noise(d,240,1500)*.45*(.7+.3*np.sin(2*np.pi*13*t))+noise(d,1500,6000)*.10*(noise(d,2,14)>0)+.25*np.sin(2*np.pi*41*t+2*np.sin(2*np.pi*3*t)); put(x*np.minimum(1,t/.06)*np.minimum(1,(d-t)/.06),a,g)
for (a,o),b in zip(SH,E):
    if not o['th']: continue
    if a==C['tut']: b=SN['dry']
    roar(a,b,(.42 if o['w']=='g' else .22)*(.6 if 0<o['e']<12 else 1))
def wind(a,b,g): d=dur(b-a);t=T(d); put(noise(d,200,1100)*(.65+.35*np.sin(2*np.pi*.6*t))*np.minimum(1,t/.1)*np.minimum(1,(d-t)/.1),a,g)
for (a,o),b in zip(SH,E):
    if o['w'] in ('f','m','s'): wind(a,b,.10)
    if o['w']=='sea': d=dur(b-a);t=T(d); put(noise(d,150,2600)*(.55+.45*np.sin(2*np.pi*.32*t))*np.minimum(1,t/.08)*np.minimum(1,(d-t)/.08),a,.13)
crack=lambda: noise(.5,300,7000)*np.exp(-T(.5)*9)
x=SN['rk'][0]; put(holo(),x-1.1,.12); put(whoosh(.9),x-1.0,.4); [put(clunk(),x-.01+i*.02,.45) for i in range(4)]; put(boom(.9),x,.9)
# балкон срывает; обручи; талреп
put(boom(1.0),SN['tear'],.8); put(crack(),SN['tear'],.8); [put(noise(.05,500,5000)*np.exp(-T(.05)*70),SN['tear']+.2+rng.random()*.8,.25) for _ in range(14)]
for i in range(3): put(boom(.4),SN['band']-.12+i*.16,.5); put(clunk(),SN['band']-.12+i*.16,.9); put(ding(520,.10),SN['band']-.12+i*.16,.14)
for i in range(4): put(clunk(),C['kak']+.12+i*.17,.3)
# стёкла дрожат
for i in range(34): put(ding(2200+1500*rng.random(),.03),C['dro']+rng.random()*(C['vzl']-C['dro']),.045)
# топот, крен, свистки
for a,b in ((C['no1'],C['zav']),(C['ves'],C['vyr'])):
    x=a
    while x<b: put(boom(.12),x,.28); x+=.075+.03*rng.random()
    put(squeak(),a+.5,.10); put(squeak(),a+1.1,.10)
d=dur(1.3);put(sweep(170,70,d)*(.6+.4*np.sin(2*np.pi*17*T(d)))*np.hanning(int(d*SR))**.5,C['zav'],.30)
def whistle(d): t=T(d); return np.sin(2*np.pi*2350*t+3.2*np.sin(2*np.pi*34*t))*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.03)
put(whistle(.7),C['p2']+.75,.17); put(whistle(.45),C['sv1']+.05,.15); put(whistle(.22),C['sv2']+.05,.15); put(whistle(.28),C['sv2']+.34,.15)
# гроза
for x,g in ((.12,.9),(.62,1.0),(.95,.7)): put(crack(),C['vle']+x,g*.8); d=dur(2.2); put(noise(d,24,170)*np.exp(-T(d)*1.5),C['vle']+x+.04,g)
# телефон, вайфай, перехват, VPN
put(ding(1568,.06),C['p3']+.75,.10); [put(ding(880,.05),C['che']+.1+i*.3,.07) for i in range(5)]; [put(beep(),C['kud']+i*.26,.08) for i in range(4)]
put(pop(700),SN['vpn'],.5); [put(ding(f),SN['vpn']+.08+i*.1,g) for i,(f,g) in enumerate(((1046,.14),(1568,.16),(2093,.12)))]; put(boom(.8),C['on'],.3); put(holo(),C['on'],.08); put(np.concatenate([beep(),beep()]),C['pod']+.2,.12)
# топливо кончилось, простыни, купол, вода
for i in range(5): put(boom(.22),C['tut']+.08+i*.10,.5-.07*i)
d=.8;put(sweep(300,60,d)*(1-T(d)/d),SN['dry'],.20); put(whoosh(.8),SN['dry']+.3,.3)
for i in range(9): put(noise(.16,300,3000)*np.hanning(int(.16*SR)),C['p5']+.2+i*.27,.28)
put(whoosh(.8),C['odi']-.5,.6); put(boom(.8),C['odi']-.05,.7)
a=C['sad']+.25; d=dur(2.6);t=T(d); put(boom(1.2),a,.9); put(noise(d,120,5200)*np.minimum(1,t/.05)*np.exp(-t*1.7),a,.9)
def gull(g,x): d=.34;t=T(d); put(np.sin(2*np.pi*np.cumsum(1500-900*(t/d)**2+120*np.sin(2*np.pi*11*t))/SR)*np.hanning(int(d*SR)),x,g)
for x in (C['bab']+.3,C['bab']+.75,C['udo']+.4,C['udo']+1.0): gull(.07,x)
# яма: ветер, грустный хвост
wind(C['pr3'],DUR,.10)
for i,f in enumerate((392,370,349,330)): t=T(.36 if i<3 else .9); put((np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)+.33*np.sin(6*np.pi*f*t))*np.minimum(1,t/.03)*np.exp(-t*(1.6 if i<3 else 2.2))*(1+.25*np.sin(12*np.pi*t)),C['end']+.35+i*.32,.10)
# музыка 126 bpm; замирает на провалах
B=60/126; saw=lambda f,d,n: sum(np.sin(2*np.pi*f*k*T(d))/k for k in range(1,n+1)); hz=lambda m: 440*2**((m-69)/12)
ch=[(57,60,64),(53,57,60),(48,52,55),(55,59,62)]; qz=[(SN['tear']-.05,C['p1']),(C['zav'],C['p2']),(C['vle'],C['p3']),(C['tut'],C['p5']),(C['pr3'],DUR)]
for b in range(int(DUR/B)):
    x=b*B; c=ch[(b//4)%4]
    if any(p<x<q for p,q in qz): continue
    k=T(.22); put(np.sin(2*np.pi*(110*np.exp(-k*28)+46)*k)*np.exp(-k*14),x,.72,mus)
    if b%2: put(noise(.16,900,8000)*np.exp(-T(.16)*26),x,.30,mus)
    for h in (0,.5): put(noise(.05,7000,15000)*np.exp(-T(.05)*80),x+h*B,.12,mus)
    for h in (0,.5,.75): put(band(saw(hz(c[0]-12),.2,6),40,700)*np.exp(-T(.2)*9),x+h*B,.22,mus)
    for j,h in enumerate((.25,.5,.75) if b%2 else (0,.5)): put(saw(hz(c[(b+j)%3]+12),.16,4)*np.exp(-T(.16)*20),x+h*B,.08,mus)
vf=here+'/tts/voice_fit.wav'; vo=np.zeros(N)
if os.path.exists(vf): v=np.frombuffer(subprocess.run(f"ffmpeg -v error -i {vf} -f f32le -ac 1 -ar {SR} -",shell=True,capture_output=True,check=True).stdout,np.float32).astype(float)[:N]; vo[:len(v)]=v
else: print('ГОЛОСА НЕТ: только эффекты и музыка')
e=np.convolve(np.abs(vo[::48]),np.ones(180)/180,'same'); e=np.repeat(np.clip(e/.05,0,1),48); e=np.pad(e,(0,max(0,N-len(e))))[:N]
out=vo*1.05+sfx*.5*(1-.45*e)+mus*.3*(1-.5*e); out[-int(.25*SR):]*=np.linspace(1,0,int(.25*SR)); out=np.tanh(out*.95)*.97; tmp=os.environ.get('TMPDIR','/tmp')+'/mix.s16'
(out*32767).astype('<i2').tofile(tmp); subprocess.run(f"ffmpeg -v error -y -f s16le -ar {SR} -ac 1 -i {tmp} -af loudnorm=I=-14:TP=-1.2:LRA=9 -ar {SR} -ac 2 {here}/mix.wav",shell=True,check=True)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); a=e>.5
if a.any(): print('голос',rms(vo[a]),'фон под голосом',rms((out-vo)[a]))
print('готово',DUR)
