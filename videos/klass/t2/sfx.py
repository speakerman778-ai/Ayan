# Звук пробы: гул, скрип ручки, удар стула с отскоками, шорох листов, пульс. Всё синтез
import numpy as np, sys, wave
R=48000; D=8.2; N=int(R*D); t=np.arange(N)/R; g=np.random.default_rng(5); o=np.zeros(N)
def add(s,at,k): i=int(at*R); n=min(len(s),N-i); o[i:i+n]+=s[:n]*k
def bp(x,a,b): F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/R); F*=1/(1+(a/np.maximum(f,1))**4)/(1+(f/b)**4); return np.fft.irfft(F,len(x))
def nz(d,a,b): return bp(g.standard_normal(int(R*d)),a,b)
def ev(n,d,at=.002): x=np.arange(n)/R; return np.minimum(1,x/at)*np.exp(-x/d)
for f,a in ((55,1),(82.5,.5),(110,.45),(165,.25),(220,.12)): o+=.028*a*np.sin(2*np.pi*f*t+a*9)*(1+.12*np.sin(2*np.pi*.1*t))
o+=nz(D,60,300)*.008
hum=np.sign(np.sin(2*np.pi*100*t))*.5; o+=bp(hum,300,3000)*.006*(1+np.sin(2*np.pi*3.1*t)>.6)   # лампа
s=nz(.26,1800,6500); add(s*np.abs(np.sin(np.arange(len(s))/R*2*np.pi*9))*ev(len(s),.4),.12,.10)   # черта ручкой
w=nz(.9,250,2600); add(w*np.sin(np.linspace(0,np.pi,len(w)))**2,.42,.16)   # распад
def hit(at,k,p=1): n=int(R*.3); x=np.arange(n)/R; add(np.sin(2*np.pi*(95*p*x+3.2*(1-np.exp(-x/.03))))*ev(n,.07),at,.5*k); add(nz(.3,400,3800)*ev(n,.022),at,.32*k); add(np.sin(2*np.pi*620*p*x)*ev(n,.035),at,.10*k)
for i,(d,k) in enumerate(((0,1),(.18,.42),(.36,.17))): hit(.79+d,k,1+.12*i)
for i in range(7): s=nz(.12,1500,7000); add(s*ev(len(s),.04,.02),.6+.17*i+g.random()*.06,.05)
def pul(at,k): n=int(R*.45); x=np.arange(n)/R; ph=2*np.pi*np.cumsum(48+110*np.exp(-x/.06))/R; add((np.sin(ph)+.4*np.sin(2*ph))*ev(n,.13,.004),at,k)
for i in range(6): pul(2.2+.925*i,.20+.03*i); pul(2.42+.925*i,.11+.02*i)
r=nz(.75,300,4000); add(r*np.linspace(0,1,len(r))**3,5.35,.16); pul(6.22,.55); hit(6.22,.12,.6)
for f,a in ((622,.05),(659,.05),(311,.05)): n=int(R*1.9); x=np.arange(n)/R; add(np.sin(2*np.pi*f*x+2*np.sin(2*np.pi*5*x))*ev(n,.7,.02),6.22,a)
o=np.tanh(o*1.7); o*=.86/np.abs(o).max(); e=int(.12*R); o[-e:]*=np.linspace(1,0,e)
with wave.open(sys.argv[1],'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(R); f.writeframes((o*32767).astype('<i2').tobytes())
