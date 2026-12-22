#!/usr/bin/env python3
"""Звук «47 раз» серии 1: дождь, эффекты, музыка (свой синтез, без сэмплов) + голоса, если есть.
python3 sound.py words.json OUT.wav [voices.wav]   voices.wav — готовая дорожка голосов во всю длину (mono 44100)"""
import json,sys,wave
import numpy as np
J=json.load(open(sys.argv[1])); SR=44100; D=J['total']; n=int(SR*D); T=np.arange(n)/SR; rng=np.random.default_rng(47)
S=lambda i:J['lines'][i-1][2]
E=lambda i:J['lines'][i-1][3]
W=lambda i,k:[w for w in J['words'] if w[4]==i-1][k][1]
N=lambda m:440*2**((m-69)/12)
fx=np.zeros((n,2)); mu=np.zeros((n,2))
def filt(x,lo,hi):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4),len(x))
def put(B,x,a,g=1.,p=.5):
    j=int(a*SR); x=x[max(0,-j):]; j=max(0,j); m=min(len(x),n-j)
    if m>0: B[j:j+m,0]+=x[:m]*g*np.cos(p*np.pi/2)*1.41; B[j:j+m,1]+=x[:m]*g*np.sin(p*np.pi/2)*1.41
U=lambda d:np.arange(int(SR*d))/SR
noise=lambda d,lo,hi:filt(rng.standard_normal(int(SR*d)),lo,hi)
def piano(f,d=3.2):
    u=U(d); return sum(np.sin(2*np.pi*f*h*(1+.0003*h*h)*u)*np.exp(-u*(1.1+.75*h))/h**1.5 for h in range(1,8))*np.minimum(1,u/.006)*np.minimum(1,(d-u)/.1)
def pad(f,d,at=1.):
    u=U(d); return sum(np.sin(2*np.pi*f*c*h*u+h+c)/h**2 for h in range(1,5) for c in(.997,1,1.003))*np.minimum(1,u/at)*np.minimum(1,(d-u)/min(1.2,d/2))
def env(pts): return np.interp(T,[p[0] for p in pts],[p[1] for p in pts])
def horn(a,d,g,p=.5,far=False):
    u=U(d); x=sum(np.sign(np.sin(2*np.pi*f*u))*.5+np.sin(2*np.pi*f*2*u)*.4 for f in(392,494)); x=filt(x,200,900 if far else 3500)*np.minimum(1,u/.03)*np.minimum(1,(d-u)/.12); put(fx,x,a,g,p)
def crash(a,g):
    u=U(2.2); put(fx,noise(2.2,60,2500)*np.exp(-u*5),a,g); put(fx,np.sin(2*np.pi*48*u)*np.exp(-u*3.5),a,g*1.2)
    for i in range(60): q=U(.25); put(fx,np.sin(2*np.pi*rng.uniform(2200,7500)*q)*np.exp(-q*rng.uniform(18,50)),a+.02+rng.exponential(.32),g*.12*rng.random(),rng.random())
def boom(a,g): u=U(2.4); put(fx,np.sin(2*np.pi*(40*u+22*(1-np.exp(-u*9))/9*6))*np.exp(-u*2.1),a,g)
def step(a,g,p=.5): u=U(.16); put(fx,noise(.16,90,900)*np.exp(-u*38)+.6*np.sin(2*np.pi*95*u)*np.exp(-u*45),a,g,p)
def steps(a,b,k,g0,g1,p=.5):
    for i in range(k): step(a+(b-a)*i/max(1,k-1),g0+(g1-g0)*i/max(1,k-1),p)
def heart(a,b,bpm,g0,g1):
    q=a
    while q<b:
        g=g0+(g1-g0)*(q-a)/(b-a)
        for o,k in((0,1),(.17,.7)): u=U(.22); put(fx,np.sin(2*np.pi*(52*u))*np.exp(-u*20)*np.minimum(1,u/.006),q+o,g*k)
        q+=60/bpm
def rustle(a,d=.4,g=.05,p=.5): put(fx,noise(d,1500,8000)*np.sin(np.linspace(0,np.pi,int(SR*d)))**2,a,g,p)
def clink(a,g=.06,f=2300,p=.6): u=U(.5); put(fx,sum(np.sin(2*np.pi*f*r*u)*np.exp(-u*(12+6*i)) for i,r in enumerate((1,1.51,2.37))),a,g,p)
def key(a,g=.12): u=U(.05); put(fx,noise(.05,900,6000)*np.exp(-u*90),a,g); put(fx,noise(.05,900,5000)*np.exp(-u*110),a+.07,g*.6)
def breath(a,d,g,inn): e=np.sin(np.linspace(0,np.pi,int(SR*d)))**1.5; put(fx,noise(d,700 if inn else 400,4200 if inn else 2200)*e,a,g)
def creak(a,d,g):
    u=U(d); f=170+70*np.sin(2*np.pi*.7*u)+30*u; ph=np.cumsum(f)/SR; x=((ph%1)-.5)*(.5+.5*np.sin(2*np.pi*(9+5*u)*u)); put(fx,filt(x,300,2600)*np.sin(np.linspace(0,np.pi,len(u)))**.6,a,g,.45)
def ding(a,g):
    for o,m in((0,88),(.42,84)): put(fx,piano(N(m),1.8)+.4*piano(N(m+12),1.8),a+o,g)
def whoosh(a,d,g): put(fx,noise(d,200,2600)*np.sin(np.linspace(0,np.pi,int(SR*d)))**2,a,g)
CR=max(E(1)+.15,3.2); WK=CR+1.; H2=E(19)+2.6; END=E(44)+.2; C=E(35)+2.7; OP=E(35)+10.9; RM=E(35)+13
# ---- rain: outside the window; loud on the road; faint in the secret room; cut on black
r=env([(0,.0),(.6,.0),(1.3,1.6),(CR,1.8),(CR+.05,0),(WK,0),(WK+.6,.5),(H2+.6,.5),(H2+.7,1.4),(H2+3.9,1.4),(H2+4.1,.5),(E(22),.5),(E(22)+.6,.95),(S(23)-.2,.95),(S(24),.55),(C,.5),(C+1,.3),(OP+1.5,.12),(E(41)+.3,.10),(END-.02,.08),(END,0),(D,0)])
for c in(0,1): fx[:,c]+=filt(rng.standard_normal(n),350,6500)*.05*r
for i in range(int(D*9)):
    a=rng.uniform(WK,END-.2); u=U(.03); put(fx,np.sin(2*np.pi*rng.uniform(500,1500)*u)*np.exp(-u*190),a,.05*rng.random()**2*float(np.interp(a,T[::4410],r[::4410])),rng.random())
# ---- effects
horn(.7,CR-.75,.13); crash(CR-.02,.75)
for i in range(4): breath(WK+.05+i*.62,.3,.16-.025*i,True); breath(WK+.36+i*.62,.3,.12-.02*i,False)
heart(WK,S(2)+1,112,.4,.1); rustle(WK+.05,.5,.12); rustle(S(3)-.15,.45,.1); breath(S(4)-1.0,.8,.09,False); rustle(E(4)+.9,.4,.07); put(fx,noise(.42,1800,7000)*np.sin(np.linspace(0,np.pi,int(SR*.42))),E(4)+2.45,.1); boom(S(5)+.1,.7)
steps(E(6)+.4,E(6)+1.1,2,.12,.12,.6); rustle(E(6)+1.0,.4,.08); rustle(S(11)-.2,.35,.07)
for i in range(4): whoosh(S(11)+1.6+i*(S(12)-.5-S(11)-1.)/3.55,.22,.05)
for a in np.arange(S(14)-1.9,E(14)+.4,.63): put(fx,noise(.12,1500,7000)*np.exp(-U(.12)*30),a,.045,.2)
sz=noise(E(14)-S(14)+3,3000,9000); put(fx,sz*np.minimum(1,np.minimum(U(E(14)-S(14)+3)/.6,(E(14)-S(14)+3-U(E(14)-S(14)+3))/.6))[:len(sz)],S(14)-2,.018,.2)
steps(S(15)-1.3,S(15)-.4,3,.16,.16,.4); clink(S(15)+.12,.08); clink(S(17)+.2,.07,1500,.45); rustle(S(18)-.6,.4,.05)
horn(H2,.9,.10,.7,True); heart(H2+.6,S(22),125,.45,.35)
for q in(.7,2.1): whoosh(H2+q-.1,.5,.18)
horn(H2+2.1,.7,.12); crash(H2+3.4,.5); steps(S(20)-.35,S(20)+.2,3,.18,.18,.4); boom(S(22)-.05,.35); boom(S(23)+W(23,2)-S(23),.4)
for i in range(9): key(W(25,3)+i*.38,.10+.01*i)
steps(S(29)-1.3,S(29)-.5,3,.14,.14,.6); rustle(E(31)+.4,.6,.10); rustle(E(32)+1.7,.5,.06)
ding(S(35)-1.3,.16); steps(E(35)+.4,E(35)+2.6,6,.2,.07,.35)
steps(E(35)+5.9,E(35)+9.9,8,.17,.17,.5); creak(E(35)+10.85,1.6,.16); breath(RM+.3,.5,.1,True); steps(E(36)+.7,E(36)+1.7,3,.13,.13)
key(E(36)+3.6); key(E(36)+3.85); [key(E(36)+5.4+i*.17,.05) for i in range(10)]; key(E(36)+8.1); put(fx,sum(np.sign(np.sin(2*np.pi*f*U(.28)))*np.exp(-U(.28)*9) for f in(196,185)),E(36)+9.05,.05); rustle(E(45)+.3,.3,.06); V4=E(46)+.3; key(V4+.95,.16); whoosh(V4+.9,.7,.12); [put(fx,piano(N(m),1.6),V4+1.0+i*.09,.07) for i,m in enumerate((76,81,88))]; key(V4+2.2)
put(fx,noise(E(41)+.4-S(37)+.7,2500,7000),S(37)-.7,.006); put(fx,noise(.6,300,6000)*np.repeat(rng.random(30),int(SR*.02))[:int(SR*.6)] if int(SR*.6)<=30*int(SR*.02) else 0,S(37)-.7,.05)
steps(E(39)+.35,S(40)-.1,4,.06,.12,.75); steps(S(40)+.6,E(40),4,.1,.14,.7); heart(E(40)+.05,S(44),84,.35,.75); steps(S(41)+.4,E(41)+.6,5,.12,.26,.6)
u=U(.5); boom(END+.12,.55); put(fx,noise(.5,80,1400)*np.exp(-u*16),END+.12,.9); u=U(.08); put(fx,noise(.08,900,5000)*np.exp(-u*70),END+.32,.3)
# ---- music
def drone(a,b,g,m=33):
    d=b-a; put(mu,pad(N(m),d,2)+.6*pad(N(m+7),d,3)+.25*pad(N(m+13),d,4),a,g)
def tick(a,b,p,g):
    for i,q in enumerate(np.arange(a,b,p)): put(mu,piano(N([69,72,76,71][i%4]),1.4),q,g,.3+.1*(i%4))
drone(WK+.5,S(5),.022); drone(S(5),S(5)+5,.03,31)
PR=[[53,60,64,69],[55,62,67,71],[52,59,64,67],[57,64,67,72]]
def song(a,b,g,bar=3.2,mel=None,light=False):
    i=0
    while a+i*bar<b-.3:
        c=PR[i%4]; q=a+i*bar; d=min(bar+.8,b-q+.6)
        if d>1:
            for m in c: put(mu,pad(N(m),d),q-.2,.011*g)
        put(mu,piano(N(c[0]-12),3),q,.075*g,.4)
        for k in range(8):
            if q+k*bar/8<b and not(light and k%2): put(mu,piano(N([c[1],c[2],c[3],c[2]+12][k%4]+12),1.8),q+k*bar/8,.024*g,.35+.05*k)
        if mel:
            for o,m in mel[i%len(mel)]:
                if q+o*bar<b: put(mu,piano(N(m),3),q+o*bar,.055*g,.6)
        i+=1
song(S(6)-.5,E(13)+.5,.75,3.4,[[(0,76),(.5,72)],[(0,74),(.5,71)],[(0,71),(.62,67)],[(0,72),(.5,76)]],True)
song(S(14)-1.8,H2-.1,.9,3.0,[[(0,81),(.25,79),(.5,76)],[(0,79),(.5,83)],[(0,76),(.5,79)],[(0,81),(.5,84)]])
drone(H2,S(22),.05,34); tick(H2+4.1,S(22),.42,.03)
drone(S(23)-.2,S(29)-1,.018,33); song(S(24)+.5,S(29)-1,.6,4.0,[[(0,72)],[(0,71),(.5,74)],[(0,67)],[(0,69),(.5,72)]],True)
KS=S(35)-1.35
song(S(29)-.6,E(31)+.2,.75,3.6,[[(0,76),(.5,72)],[(0,74),(.5,79)]],True)
song(E(31)+.3,KS,1.35,3.2,[[(0,81),(.25,79),(.375,76),(.5,79),(.75,83)],[(0,84),(.25,83),(.4,79),(.5,81),(.75,76)],[(0,81),(.25,84),(.375,86),(.5,88)],[(0,86),(.4,84),(.75,81)]])
drone(KS+.6,OP,.04,31); tick(C+.5,OP-.1,.8,.022)   # the music stops at the opened door
drone(S(37)-1,E(40),.022,30); drone(S(41)-.1,E(41)+.2,.045,31)
u=U(1.1); put(mu,filt(np.cumsum(rng.standard_normal(len(u)))*0+rng.standard_normal(len(u)),300,5000)*(u/1.1)**3,E(41)-.8,.12)
mu[int((END)*SR):]*=0; mu[int(KS*SR):int((KS+.5)*SR)]*=0
for i,m in enumerate([57,60,64,69]): put(mu,piano(N(m),4),E(44)+1.3+i*.16,.06,.4+.05*i)
# reverb: short room from decaying noise
ir=rng.standard_normal((int(SR*1.6),2))*np.exp(-np.arange(int(SR*1.6))/SR*4.2)[:,None]
def verb(x,w):
    k=1<<int(np.ceil(np.log2(n+len(ir)))); y=np.stack([np.fft.irfft(np.fft.rfft(x[:,c],k)*np.fft.rfft(ir[:,c],k),k)[:n] for c in(0,1)],1); return x+w*y/np.sqrt((ir**2).sum()/2)
mu=verb(mu,.35); mu[int(OP*SR):int((OP+.02)*SR)]*=.0; fx=verb(fx,.10); mask=np.ones(n); mask[int((END-.005)*SR):int((END+.1)*SR)]=0; fx*=mask[:,None]; 
mix=fx*1.0+mu*1.6
if len(sys.argv)>3:
    w=wave.open(sys.argv[3]); v=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768; v=np.pad(v,(0,max(0,n-len(v))))[:n]
    e=np.sqrt(np.convolve(v**2,np.ones(2205)/2205,'same')); e=np.minimum(1,np.interp(T,T[::441],np.maximum.accumulate(e[::441]*0)+e[::441])/.05); mix*=(1-.45*np.convolve(e,np.ones(8820)/8820,'same'))[:,None]; mix+=v[:,None]*1.0
mix=np.tanh(mix*1.15)*.9
w=wave.open(sys.argv[2],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix,-1,1)*32767).astype('<i2').tobytes()); w.close()
f=lambda a,b:round(float(np.sqrt((mix[int(a*SR):int(b*SR)]**2).mean())),3)
print('rms road',f(1,CR),'black',f(CR+.5,WK),'bed',f(20,30),'kitchen',f(60,75),'kiss',f(146,152),'corridor',f(C,OP),'room',f(OP+2,OP+4),'end',f(D-2,D),'peak',round(float(np.abs(mix).max()),2))
