"""Голос + звуки событий, музыки нет -> mix.wav. Сначала node timing.mjs"""
import json,subprocess,numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt
from scipy.io import wavfile
J=json.load(open('timing.json'));DUR=J['DUR'];D=np.array(J['D'])
src=open('../ozero/sfx.py').read(); exec("import re,sys\n"+src[src.index('SR=48000'):src.index("C={k:float")]); exec(src[src.index('db=lambda'):src.index('L=np.zeros')])
N=int((DUR+.6)*SR); L=np.zeros(N);R=L.copy();ML=L.copy();MR=L.copy()
s=open('../sneg/audio.py').read(); exec(s[s.index('def put('):s.index("E1=T_['roof']")]); K=T_; Dt=lambda t:float(np.interp(t,np.arange(len(D))/100,D))
def clang(t,p=-14,f=420,pan=0): put(norm(md(.5,[(f,0,.09),(f*2.3,-5,.06),(f*3.9,-10,.03)]),0),t,p,pan,.3); put(heavy(),t,p-4,pan,.2)
def wood(t,p=-14,pan=0): put(norm(md(.15,[(210,0,.025),(540,-7,.014)])+nz(.15,400,3000,-12,.01),0),t,p,pan)
def roll(a,b,p=-26,lo=90,hi=700): put(nzs(b-a,lo,hi)*env(int((b-a)*SR),.15,.25),a,p,0,.4)
def fire(a,b,p):
    room(a,b,90,520,p-3); x=a
    while x<b: put(norm(nz(.02,900,6000,0,.003),0),x,p+4-9*rng.random(),.3); x+=.06+.18*rng.random()
def chuff(t,p,low): d=.20; q=T(d); put(norm(nzs(d,180 if low else 320,2400 if low else 3600)*np.exp(-q*17)*np.minimum(1,q/.008),0),t,p,0,.4)
def horn(t,d,p,fs): # гудок: пар через свисток
    q=T(d); g=1-np.exp(-q*14); x=sum(np.sin(2*np.pi*f*np.cumsum(.94+.06*g)/SR+.05*np.sin(31*q))*(1,.35,.14)[h-1] for b in fs for h in (1,2,3) for f in (b*h,)); put((norm(x,0)+.22*nzs(d,700,6000))*env(len(q),.05,.22),t,p,0,.6)
wind(0,K['kup'][0],-36); wind(K['met']-.3,K['kup'][0]+.1,-25); wind(K['kup'][0],K['baba'],-35); wind(K['dyr'],DUR,-29)
# начало: колёса прикатились, едет, сложились
for x in K['kol']: roll(x-.4,x,-25); wood(x,-12); put(click(1),x+.03,-15)
roll(K['go0'],K['slom'],-22); x=K['go0']+.4
while x<K['slom']-.2: put(norm(md(.18,[(620,0,.03),(840,-5,.02)]),0),x,-29); wood(x+.1,-27); x+=.62
for k in range(6): wood(K['slom']-.02+k*.035,-9-k,(-.4,.4)[k%2])
put(heavy(),K['slom']+.14,-5); avalanche(K['slom']+.15,1.1,-10); whoosh(K['slom']+.3,.5,-20); avalanche(K['slom']+1.12,.6,-15); boing(K['slom']+.05,-22)
# домкраты, рама, посадка, хлопок, толкает
a,b=K['dom']; [put(click(k%4),a+(b-a)*k/8,-20) for k in range(8)]; servo(a,b,-31,0,70,100); a,b=K['rama']; roll(a,b,-20); clang(b,-12,180); clang(K['sel'][1],-9,130); [put(norm(nz(.07,300,4200,0,.01),0),x,-11) for x in (K['hlop'],K['hlop']+.38)]; [crunch(x,-23) for x in np.arange(14.3,15.0,.3)]
[crunch(x,-18) for x in np.arange(17.55,19.4,.24)]; put(norm(md(.5,[(95,0,.16),(143,-5,.1)]),0),18.5,-24)
# чайник
put(nzs(7.2,2200,7500)*env(int(7.2*SR),1.0,.5),19.6,-33,.2); x=20.0
while x<25.2: put(norm(md(.07,[(1650,0,.010),(2730,-5,.007)]),0),x,-23-3*rng.random(),.2); x+=.14+.05*rng.random()
[put(ding(f,.5),24.0+k*.08,-21) for k,f in enumerate((784,988,1318))]
# котёл, поршни, трубы, пар
clang(K['kot'][1],-8,150); clang(K['kot'][1]+.35,-15,520); put(ding(1568,.4),K['kot'][1]+.5,-24); clang(K['por'][1]-.1,-12,300,-.3); clang(K['por'][1]+.02,-12,330,.3); clang(K['rod'][1],-14,640); clang(K['rod'][1]+.1,-15,700); clang(K['par'][1]-.1,-15,480); clang(K['par'][1],-16,540); hiss(K['par'][1]+.05,1.3,-15)
[put(click(2,False),x,-17) for x in np.arange(26.6,27.8,.2)]
# ход поезда: пыхтение и стук по пути
def run(a,b,p,step_=1.42,low=0,rail=0):
    last=int(Dt(a)/step_); lr=int(Dt(a)/1.9)
    for x in np.arange(a,b,.01):
        n=int(Dt(x)/step_)
        if n!=last: last=n; chuff(x,p-(0,3,1.5,3)[n%4],low)
        m=int(Dt(x)/1.9)
        if rail and m!=lr: lr=m; put(norm(md(.10,[(190,0,.02),(430,-6,.012)]),0),x,p-5); put(norm(md(.10,[(170,0,.02),(390,-6,.012)]),0),x+.07,p-7)
run(K['go'],K['stop1'],-15); run(K['go2'],K['zab']+1.2,-15); run(K['go3'],K['stop3'],-16,rail=1); run(K['go4'],K['stop4'],-15,rail=1); run(94,K['gora'],-16,rail=1); run(K['go5'],K['kup'][0],-13,low=1,rail=1); run(K['kup'][0],K['baba'],-29,low=1,rail=1)
fire(0,K['slom'],-38); fire(K['go'],K['go']+2.5,-33); put(ding(300,.3),K['go']-.05,-30); hiss(K['stop1']-.1,1.0,-19); [put(ding(f,.5),K['stop1']+.35+k*.2,-24) for k,f in enumerate((392,330))]
# прицеп, занос, сугробы, забор
roll(K['tend'][0],K['tend'][1],-20); clang(K['tend'][1],-9,210); [wood(K['tend'][1]+.05+k*.05,-20) for k in range(4)]; fire(K['tend'][1]+.2,K['go2'],-28)
slide(40.4,41.6,-20); slide(41.5,42.3,-20)
for k,x in enumerate(K['sug']): avalanche(x,.7,-10); put(heavy(),x,-14,(-.3,.3)[k%2])
for k in range(8): wood(K['zab']+k*.045,-7-k*.8,(-.5,.5)[k%2])
[wood(K['zab']+.9+k*.13,-20) for k in range(5)]
# метла, рельсы, железные колёса
for x in np.arange(46.15,47.7,.42): put(nzs(.26,1200,6500)*np.hanning(int(.26*SR)),x,-17,-.3)
put(ding(1046,.7),K['rel'][1]-.3,-25); [crunch(x,-22) for x in np.arange(45.1,46,.3)]
for k in range(4): x=K['zhel'][0]+.68+.14*k; clang(x,-11,260+30*k,(-.3,.3)[k%2]); roll(x-.55,x-.25,-26)
put(heavy(),K['stop3']-.1,-12); slide(K['stop3']-.7,K['stop3'],-18); hiss(K['stop3'],.8,-20); [put(ding(f,.5),K['stop3']+.2+k*.2,-24) for k,f in enumerate((392,330))]
slide(K['otv'][0],K['otv'][1]-.05,-24); clang(K['otv'][1],-7,165)
a,b=K['go4']+.3,K['stop4']-.4; put(nzs(b-a,120,2600)*env(int((b-a)*SR),.4,.5),a,-15,0,.5); [snow(x,-17-3*rng.random(),(-.5,.5)[k%2]) for k,x in enumerate(np.arange(a,b,.17))]; hiss(K['stop4'],.9,-19)
# бабушка, народ, кастрюли
[crunch(x,-23) for x in np.arange(61.5,64.2,.33)]; [put(nzs(.16,900,3800)*np.hanning(int(.16*SR)),62.05+k*.24,-20) for k in range(3)]
[crunch(x,-24,(-.4,.4)[k%2]) for k,x in enumerate(np.arange(64.8,67.3,.15))]; babble(65,70.2,-29,0,8)
for k in range(9): put(norm(md(.35,[(700+130*k,0,.05),(1710+170*k,-5,.03)]),0),K['kas']+.02+k*.09,-16-(k%3)*2,(-.4,.4)[k%2])
a,b=K['kuh']; roll(a,b,-19); clang(b,-9,190); [put(ding(f,.4),b+.15+k*.09,-27,.3) for k,f in enumerate((1568,1760,2093))]
fire(72.3,77,-25); [put(ding(f,.5),74.6+k*.09,-22) for k,f in enumerate((659,784,988))]; [crunch(x,-24,(-.4,.4)[k%2]) for k,x in enumerate(np.arange(77,79.7,.16))]; babble(77.2,80.2,-29,0,8)
# телефон
babble(80.2,K['on'],-37,0,6); put(ding(420,.14),80.9,-19); put(ding(330,.22),81.05,-19); put(ding(330,.22),82.9,-22); put(click(1,False),K['on']-1.0,-20); small(1,K['on'],-12); [put(ding(f,.4),K['on']+.06+k*.08,-18) for k,f in enumerate((1046,1318,1568))]; blip(K['prod']-.1,1568,-17,.25); blip(K['prod']+.02,2093,-18,.3)
whoosh(K['prod']+.1,.3,-22); wood(K['prod']+.3,-10); babble(K['prod']+.1,92,-27,0,9); laugh(K['prod']+.5,89.0,-26)
# пять вагонов, баня
for k in range(5): b=K['vag'][0]+1.15+.18*k; roll(b-.9,b,-23); clang(b,-10-k*.6,170+18*k,(-.3,.3)[k%2])
hiss(93.5,1.0,-22)
# гора, второй котёл, восемь колёс
for k,x in enumerate(np.arange(K['gora']+.6,K['stall']+1.0,.13)): chuff(x,-15-(k%3),1)
slide(K['stall']-.9,K['stall']+.9,-15); put(norm(md(.8,[(82,0,.25),(123,-4,.18)]),0),K['stall']+.4,-16); hiss(98.9,.8,-20)
clang(K['kot2'][1],-5,115); put(heavy(),K['kot2'][1],-6); clang(K['kot2'][1]+.4,-13,360); put(ding(988,.4),K['kot2'][1]+.6,-23)
for k in range(4): x=K['k8'][0]+.38+.12*k; clang(x,-11,250+35*k,(-.3,.3)[k%2])
clang(K['gud'][1]-.02,-12,300); horn(K['gud'][1],.85,-11,(147,185,220)); clang(K['bud'][1],-10,230); wood(K['bud'][1]+.05,-14)
[put(ding(f,.9),K['poz']-.05+k*.09,-17) for k,f in enumerate((523,659,784,1046))]; babble(K['poz'],108.5,-31,0,8); horn(K['poz']+1.7,.75,-15,(147,185,220))
# купе, звонок, бабушка
put(ding(1318,.3),114.1,-27); put(norm(md(.15,[(1900,0,.02),(2900,-6,.014)]),0),117.3,-22)
for k in range(2):
    for j in range(8): put(ding((1318,1046)[j%2],.09),K['zvon']+k*.75+j*.06,-15)
put(click(1,False),K['zvon']+1.15,-18); put(ding(196,.7),K['dyr']-.05,-18); whoosh(K['dyr']+.6,1.0,-25); put(ding(147,1.0),DUR-1.5,-21)
v=np.frombuffer(subprocess.run(f"ffmpeg -v error -i tts/voice_fit.wav -f f32le -ac 1 -ar {SR} -",shell=True,capture_output=True,check=True).stdout,np.float32).astype(float)[:N]; vo=np.zeros(N); vo[:len(v)]=v
e=np.convolve(np.abs(vo[::48]),np.ones(160)/160,'same'); e=np.repeat(np.clip(e/.03,0,1),48); e=np.pad(e,(0,max(0,N-len(e))))[:N]; act=e>.5
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); L*=1.7; R*=1.7; S=.5*(L+R); k=1-.60*e
o=np.stack([vo+L*k,vo+R*k],1)[:int(DUR*SR)]; o[-int(.3*SR):]*=np.linspace(1,0,int(.3*SR))[:,None]
o=np.where(np.abs(o)>.8,np.sign(o)*(.8+.19*np.tanh((np.abs(o)-.8)/.19)),o); wavfile.write('mix.wav',SR,(o*32767).astype(np.int16))
print('голос',round(rms(vo[act]),1),'звуки под голосом',round(rms((S*k)[act]),1),'звуки в паузах',round(rms(S[~act]),1),'пик',round(20*np.log10(np.abs(o).max()),1))
w=int(4*SR); r=[round(rms((S*k)[i:i+w])) for i in range(0,len(S)-w,w)]; print('по 4 с:',r)
