"""Голос + синтезированные SFX и музыка -> mix.wav. Моменты берутся из timing.json (node timing.mjs)"""
import json,os,numpy as np,subprocess,sys
here=os.path.dirname(os.path.abspath(__file__)); src=open(here+'/../vanna/tubing/audio.py').read().split("src=open('film.js')")[0]
J=json.load(open(here+'/timing.json')); exec(src.replace('DUR=89.5',f"DUR={J['DUR']}"))
C=J['C'];SN=J['SNAP'];HIT=J['HIT'];FLY=J['FLY'];TURN=J['TURN'];SH=J['SHOTS']; E=[s[0] for s in SH[1:]]+[DUR]
def dur(d): return int(d*SR)/SR
for k,s in SN.items(): put(holo(),s-.85,.085); put(clunk(),s-.01,.6)
for s in SH[1:]: put(whoosh(),s[0]-.17,.08)
# воздуходувки: гул крыльчатки + струя, громче и выше со скоростью
def blower(a,b,g,f0,f1):
    d=dur(b-a);t=T(d);f=np.linspace(f0,f1,len(t));p=2*np.pi*np.cumsum(f)/SR; x=.30*np.sin(p)+.16*np.sin(2*p+.4)+.10*np.sin(3.01*p)+.55*noise(d,350,3800)*(.85+.15*np.sin(p/9)); put(x*np.minimum(1,t/.05)*np.minimum(1,(d-t)/.05),a,g)
rub=lambda d: noise(d,120,900)*(.8+.2*np.sin(2*np.pi*14*T(d)))
for (a,v,o),b in zip(SH,E):
    if v>1.5 or o.get('blow') or o.get('first') or o.get('spin') or o.get('roll'):
        q=min(1,abs(v)/34); blower(a,min(b,HIT) if o.get('crash') else b,.13 if o['w']=='room' else .15,250+190*q,265+215*q)
    if v>5: d=dur(b-a); put(rub(d)*np.minimum(1,T(d)/.05)*np.minimum(1,(d-T(d))/.05),a,.10+.10*min(1,v/38))
    if v>30: d=dur(b-a); put(noise(d,500,2600)*np.hanning(int(d*SR))**.4,a,.12)
# будильник
for i in range(9): put(ding(1760,.04)+ding(2217,.04),C['pros']+.05+i*.085,.07)
for i in range(5): put(noise(.03,2500,9000)*np.exp(-T(.03)*120),C['dos']+.1+i*.35,.35)
# ножки цепляются за ковёр, бумаги
d=.5;put(noise(d,90,700)*np.sin(np.pi*T(d)/d),C['pr1']+(C['edu']-C['pr1'])*.46,.5); put(boom(.5),C['pr1']+(C['edu']-C['pr1'])*.5,.35)
for i in range(14): put(noise(.16,1800,9000)*np.hanning(int(.16*SR)),C['edu']-.1+i*.13,.13)
for i in range(5): put(whoosh(.40),C['no1']+.1+i*.45,.2); put(sweep(620,400,.28)*np.hanning(int(.28*SR)),C['no1']+.2+i*.45,.05); put(squeak(),C['no1']+.3+i*.5,.06)
# стена
put(boom(1.1),HIT,1.0); put(noise(.7,150,4500)*np.exp(-T(.7)*6),HIT,.9)
for i in range(16): put(noise(.04,900,6000)*np.exp(-T(.04)*80),HIT+.18+rng.random()*.9,.22)
# верёвка, поворот, полёт, куст
d=.5;put(noise(d,500,3000)*np.hanning(int(d*SR)),C['pri']+.3,.2)
d=.9;t=T(d);put((np.sin(2*np.pi*(760+50*np.sin(2*np.pi*9*t))*t)*.3+noise(d,900,3200))*np.sin(np.pi*t/d),TURN,.22)
put(sweep(300,1200,.45)*np.hanning(int(.45*SR)),FLY,.14); put(sweep(1300,320,.55),FLY+.4,.07)
put(boom(.6),FLY+.92,.6); put(noise(.9,900,8000)*np.exp(-T(.9)*4.5),FLY+.92,.7)
for i in range(6): put(noise(.12,1500,8000)*np.hanning(int(.12*SR)),FLY+1.2+i*.17,.18)
for i in range(2): put(clunk(),C['rem']+.32+i*.16,.4)
# телефон, автобус, перехват, VPN
for x in (C['pov']+.2,C['pov']+.8): put(ding(1568,.06),x,.08)
for a,b in ((C['che'],C['p5']),(SN['vpn']+.42,C['shi']+.55),(C['i2'],C['no3'])): rumble(a,b,.16,.1,.1,30,260)
for i in range(6): put(ding(880,.05),C['che']+.1+i*.3,.07)
for i in range(5): put(beep(),C['pod']+i*.32,.09)
put(pop(700),SN['vpn'],.5); [put(ding(f),SN['vpn']+.08+i*.1,g) for i,(f,g) in enumerate(((1046,.14),(1568,.16),(2093,.12)))]; put(boom(.8),SN['vpn']+.44,.28)
for i in range(3): put(ding(2600,.04),C['shi']+.75+i*.3,.09)
put(np.concatenate([beep(),beep()]),C['i2']+.2,.12)
# спуск, тормоз, подъём
for i in range(4): put(beep(),C['ost']+i*.24,.1)
def brk(a,b,g): d=dur(b-a);t=T(d); put((.35*np.sin(2*np.pi*(1180-160*t/d)*t)+noise(d,1400,7500))*np.minimum(1,t/.06)*np.linspace(1,.25,len(t)),a,g)
brk(C['tor']+.15,C['per']-.1,.26); brk(C['per']-.1,C['bez']-.25,.22); put(squeak(),C['bez']-.3,.25)
d=dur(C['p7']-C['tya']);put(sweep(420,250,d),C['tya'],.09)
for x in (C['mat']+.15,C['obe']+.3,C['obe']+.46): put(whoosh(.45),x,.5)
put(boom(.6),C['mat']+.95,.35); put(clunk(),C['obe']+1.0,.5); put(clunk(),C['obe']+1.2,.4)
d=.9;put(sweep(260,720,d)*(T(d)/d),C['t4'],.08)
for i in range(8): put(beep()*.7,C['do2']+.05+i*.36,.05)
brk(C['to2'],C['sve']-.1,.2); put(ding(1318),C['sve']+.05,.12); put(ding(1975),C['sve']+.15,.1)
# свисток, грустный хвост
def whistle(d): t=T(d); return np.sin(2*np.pi*2350*t+3.2*np.sin(2*np.pi*34*t))*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.03)
put(whistle(.16),C['fiz']-.05,.13); put(whistle(.42),C['fiz']+.15,.13)
for i,f in enumerate((392,370,349,330)): t=T(.36 if i<3 else .9); put((np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*2*f*t)+.33*np.sin(2*np.pi*3*f*t))*np.minimum(1,t/.03)*np.exp(-t*(1.6 if i<3 else 2.2))*(1+.25*np.sin(2*np.pi*6*t)),C['end']+.45+i*.32,.10)
# музыка 122 bpm; замирает на провалах
B=60/122; saw=lambda f,d,n: sum(np.sin(2*np.pi*f*k*T(d))/k for k in range(1,n+1)); hz=lambda m: 440*2**((m-69)/12)
ch=[(55,59,62),(52,55,59),(48,52,55),(50,54,57)]; qz=[(HIT-.05,C['p3']),(FLY+.3,C['p4']),(C['ost']-.1,C['p6']),(C['tya'],C['p7']),(C['pr3'],DUR)]
for b in range(int(DUR/B)):
    x=b*B; c=ch[(b//4)%4]
    if any(a<x<z for a,z in qz): continue
    k=T(.22); put(np.sin(2*np.pi*(110*np.exp(-k*28)+46)*k)*np.exp(-k*14),x,.72,mus)
    if b%2: put(noise(.16,900,8000)*np.exp(-T(.16)*26),x,.30,mus)
    for h in (0,.5): put(noise(.05,7000,15000)*np.exp(-T(.05)*80),x+h*B,.12,mus)
    for h in (0,.5,.75): put(band(saw(hz(c[0]-12),.2,6),40,700)*np.exp(-T(.2)*9),x+h*B,.22,mus)
    for j,h in enumerate((.25,.5,.75) if b%2 else (0,.5)): put(saw(hz(c[(b+j)%3]+12),.16,4)*np.exp(-T(.16)*20),x+h*B,.08,mus)
    if b%4==3 and b>24: put(saw(hz(c[2]+24),.3,2)*np.exp(-T(.3)*9),x+.5*B,.055,mus)
vf=here+'/tts/voice_fit.wav'; vo=np.zeros(N)
if os.path.exists(vf): v=np.frombuffer(subprocess.run(f"ffmpeg -v error -i {vf} -f f32le -ac 1 -ar {SR} -",shell=True,capture_output=True,check=True).stdout,np.float32).astype(float)[:N]; vo[:len(v)]=v
else: print('ГОЛОСА НЕТ: только эффекты и музыка')
e=np.convolve(np.abs(vo[::48]),np.ones(180)/180,'same'); e=np.repeat(np.clip(e/.05,0,1),48); e=np.pad(e,(0,max(0,N-len(e))))[:N]
out=vo*1.05+sfx*.5*(1-.40*e)+mus*.3*(1-.5*e); out[-int(.25*SR):]*=np.linspace(1,0,int(.25*SR)); out=np.tanh(out*.95)*.97; tmp=os.environ.get('TMPDIR','/tmp')+'/mix.s16'
(out*32767).astype('<i2').tofile(tmp); subprocess.run(f"ffmpeg -v error -y -f s16le -ar {SR} -ac 1 -i {tmp} -af loudnorm=I=-14:TP=-1.2:LRA=9 -ar {SR} -ac 2 {here}/mix.wav",shell=True,check=True)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); a=e>.5
if a.any(): print('голос',rms(vo[a]),'фон под голосом',rms((out-vo)[a]))
print('готово',DUR)
