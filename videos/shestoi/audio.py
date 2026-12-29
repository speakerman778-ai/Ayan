"""Голоса + музыка и эффекты (синтез на numpy) -> mix.wav"""
import json,wave,numpy as np
SR=48000; T=json.load(open('timing.json')); dur=T['dur']; n=min(int(dur*SR),len(np.fromfile('voice.f32',np.float32))); rng=np.random.default_rng(7)
S={s['n']:s for s in T['shots']}; at=lambda name,k=0: S[name]['t0']+(S[name]['t1']-S[name]['t0'])*k
mus=np.zeros(n+SR*4,np.float32); fx=np.zeros_like(mus)
def t_(d): return np.arange(int(d*SR))/SR
def put(buf,t,x,g=1.0): i=max(0,int(t*SR)); j=min(len(buf),i+len(x)); buf[i:j]+=x[:j-i]*g
def env(x,a=.01,r=.1):
    e=np.ones(len(x)); na=int(a*SR); nr=int(r*SR); e[:na]=np.linspace(0,1,na); e[-nr:]*=np.linspace(1,0,nr); return x*e
def lp(x,f):  # низкие частоты: спектральный фильтр
    X=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/(1+(q/f)**4),len(x))
def noise(d): return rng.standard_normal(int(d*SR))
hz=lambda m:440*2**((m-69)/12)
def pluck(m,d=1.6): t=t_(d); f=hz(m); return env((np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)*np.exp(-t*6)+.15*np.sin(6*np.pi*f*t)*np.exp(-t*9))*np.exp(-t*3),.004,.1)
def pad(ms,d):
    t=t_(d); x=sum(np.sin(2*np.pi*hz(m)*t*(1+v))+.3*np.sin(4*np.pi*hz(m)*t*(1-v)) for m in ms for v in (-.002,.002)); return env(x/len(ms),min(1.2,d/3),min(1.2,d/3))
def melody(a,b,chords,beat,g,arp=True):
    t=a;i=0
    while t<b-.3:
        c=chords[i%len(chords)]; L=min(beat*4,b-t); put(mus,t,pad(c,L+.6),.09*g); put(mus,t,pad([c[0]-12],L+.3),.12*g)
        if arp:
            for k,m in enumerate([c[0],c[1],c[2],c[1]+12]):
                if k*beat<L: put(mus,t+k*beat,pluck(m+12),.1*g)
        t+=beat*4;i+=1
am,f,c,g,dm,e=[57,60,64],[53,57,60],[60,64,67],[55,59,62],[50,53,57],[52,56,59]
C,G,Am,F=[60,64,67],[55,59,62],[57,60,64],[53,57,60]
melody(0,at('grom_mock'),[am,f,c,g],.55,1)
melody(at('grom_mock'),at('roof_wide'),[dm,am],.6,.8,False)
melody(at('roof_wide'),at('parade_wide'),[f,c,dm,am],.66,1.1)
melody(at('parade_wide'),at('grom_push'),[C,G,Am,F],.3,1.0)          # марш праздника
for i in range(int((at('grom_push')-at('parade_wide'))/.6)): put(fx,at('parade_wide')+i*.6,env(np.sin(2*np.pi*np.cumsum(110*np.exp(-t_(.25)*18)+45)/SR),.002,.05),.22)
melody(at('art_ok'),at('art_quit'),[am],.9,.7,False)
melody(at('grom_down'),at('grom_beg'),[dm,e],.35,.9)
melody(at('grom_beg'),at('art_rise'),[am,f,c,g],.66,1)
melody(at('art_rise'),at('black'),[F,G,Am,Am],.4,1.5)
def boom(d=1.8): t=t_(d); return env(np.sin(2*np.pi*np.cumsum(120*np.exp(-t*7)+32)/SR)*np.exp(-t*2.4)+lp(noise(d),900)*np.exp(-t*7)*1.6,.002,.2)
def whoosh(d=.7,f=1800): x=lp(noise(d),f); return x*np.sin(np.linspace(0,np.pi,len(x)))**3*3
def shimmer(d=1.6): t=t_(d); return env(sum(np.sin(2*np.pi*hz(m)*t+rng.random()*6)*(.5+.5*np.sin(2*np.pi*(7+i)*t)) for i,m in enumerate([81,85,88,93]))/4*np.exp(-t*1.2),.3,.3)
def splash(d=1.4): t=t_(d); x=noise(d); return env((x-lp(x,700))*np.exp(-t*3.2)+lp(noise(d),500)*np.exp(-t*4)*2,.005,.2)
def cheer(d): x=lp(noise(d),2500)-lp(noise(d),300); t=t_(d); return env(x*(1+.4*np.sin(t*9)+.3*np.sin(t*4.3)),.5,.3)
put(fx,0,whoosh(1.0),.25); put(fx,at('art_hook',.1),shimmer(),.2)
put(fx,at('fall'),env(np.sin(2*np.pi*np.cumsum(np.linspace(1400,250,int(.5*at('fall',1)*SR-.5*at('fall')*SR)))/SR),.05,.05),.12)
put(fx,at('fall',.5),boom(),.55); put(fx,at('fall',.5),splash(),.3)
for x in ('team','grom_mock','roof_wide','parade_wide','art_stage'): put(fx,S[x]['t0']-.3,whoosh(.6),.12)
put(fx,at('roof_wide'),lp(noise(at('parade_wide')-at('roof_wide')),350)*.5,.1)  # ночной ветер
put(fx,at('parade_wide'),cheer(at('grom_push')-at('parade_wide')),.06)
put(fx,at('grom_push',.15),boom(.6),.25)
put(fx,at('art_quit',.05),boom(2.2),.6); put(fx,at('art_quit',.05),shimmer(2.0),.28)
for i,k in enumerate((.38,.52,.66)): put(fx,at('drop',k),boom(1.0),.45)
put(fx,at('drop'),cheer(.9)[::-1],.08)
a,b=at('siren'),at('grom_beg'); t=t_(b-a); put(fx,a,env(np.sin(2*np.pi*np.cumsum(620+240*np.sin(2*np.pi*.55*t))/SR),.3,1.2),.07)
a,b=at('shadow'),at('grom_beg'); t=t_(b-a); put(fx,a,env(lp(noise(b-a),110)*5+np.sin(2*np.pi*41*t)+.6*np.sin(2*np.pi*43.5*t),1.0,.6),.22)
put(fx,at('vera_hand',.05),shimmer(2.4),.22); put(fx,at('art_rise'),whoosh(2.0,1200),.3); put(fx,at('art_rise'),shimmer(3),.18)
put(fx,at('black'),boom(1.0),.7)
# тишина перед ударами
for t in (at('fall',.5),at('art_quit',.05),at('black')): i=int((t-.07)*SR); mus[i:int(t*SR)]*=0; fx[i:int(t*SR)]*=0
# голос: компрессор и выравнивание тихих реплик, чтобы шёпот был слышен с телефона
import subprocess
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','voice.f32','-af','highpass=f=90,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-24dB:ratio=4:attack=5:release=150,speechnorm=e=8:c=2:r=0.0005:f=0.0005:p=0.95','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)[:n]; v=v*(.95/np.abs(v).max())
# музыка приседает под голос
k=SR//100; rms=np.array([np.abs(v[i:i+k]).mean() for i in range(0,n,k)]); duck=np.repeat(np.convolve((rms>.01).astype(float),np.ones(25)/25,'same'),k)[:n]
y=v*1.15+mus[:n]*.6*(1-.65*duck)+fx[:n]*.7*(1-.5*duck); y=np.tanh(y*1.3)*.93
with wave.open('mix.wav','wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype(np.int16).tobytes())
print(len(y)/SR, np.abs(y).max())
