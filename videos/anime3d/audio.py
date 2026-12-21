# rain, umbrella, soft piano + strings for the probe (own music, no samples)
import numpy as np, wave
SR=44100; D=14.2; n=int(SR*D); t=np.arange(n)/SR; rng=np.random.default_rng(4)
def filt(x,lo,hi):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); g=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4); return np.fft.irfft(X*g,len(x))
def st(x,a,b): return np.clip((x-a)/(b-a),0,1)
L=np.zeros(n);R=np.zeros(n)
cov=st(t,2.0,2.7)
for ch,s in((L,0),(R,1)):
    w=rng.standard_normal(n); open_=filt(w,500,9000); under=filt(w,120,1500)
    ch+=0.075*open_*(1-0.72*cov)+0.11*under*cov*0.8
    # drops tapping on the canopy
    k=int(150*D); 
    for i in range(k):
        a=rng.uniform(2.3,D-0.1); m=int(0.03*SR); j=int(a*SR); u=np.arange(m)/SR; ch[j:j+m]+=0.045*rng.random()**2*np.sin(2*np.pi*rng.uniform(320,900)*u)*np.exp(-u*170)
def add(x,a,p=0.5,g=1.0):
    j=int(a*SR); m=min(len(x),n-j); 
    if m>0: L[j:j+m]+=x[:m]*g*np.cos(p*np.pi/2)*1.3; R[j:j+m]+=x[:m]*g*np.sin(p*np.pi/2)*1.3
def piano(f,d=3.2):
    u=np.arange(int(SR*d))/SR; x=sum(np.sin(2*np.pi*f*h*(1+0.0003*h*h)*u)*np.exp(-u*(1.1+0.75*h))/h**1.5 for h in range(1,8)); return x*np.minimum(1,u/0.006)*np.minimum(1,(d-u)/0.1)
def pad(f,d):
    u=np.arange(int(SR*d))/SR; x=sum(np.sin(2*np.pi*f*c*h*u+h+c)/h**2 for h in range(1,5) for c in(0.997,1,1.003)); return x*np.minimum(1,u/1.0)*np.minimum(1,(d-u)/1.2)
N=lambda m:440*2**((m-69)/12)
# sad opening, then the theme opens up under the umbrella
for a,m,g in[(0.2,69,.6),(0.9,72,.5),(1.6,71,.5)]: add(piano(N(m)),a,.45,.07*g)
ch=[(4.2,[53,60,64,69]),(5.8,[55,62,67,71]),(7.4,[52,59,64,67]),(9.0,[57,64,67,72]),(10.6,[53,60,65,69]),(12.2,[48,60,64,67])]
for a,c in ch:
    for m in c: add(pad(N(m),2.7),a-.3,.5,.013)
    add(piano(N(c[0]-12),3.5),a,.4,.09)
    for i,m in enumerate([c[1],c[2],c[3],c[2]+12,c[3],c[2],c[3],c[2]+12]): add(piano(N(m+12),1.8),a+i*.2,.35+.05*i,.028)
for a,m in[(4.2,81),(5.0,79),(5.4,76),(5.8,79),(6.6,83),(7.4,84),(8.2,83),(8.6,79),(9.0,81),(9.8,76),(10.6,81),(11.4,84),(11.8,86),(12.2,88)]: add(piano(N(m),3),a,.6,.062)
# umbrella whoosh, eye sparkle, gusts, flashes
def whoosh(a,d,lo,hi,g):
    m=int(d*SR); e=np.sin(np.linspace(0,np.pi,m))**2; add(filt(rng.standard_normal(m),lo,hi)*e,a,.55,g)
whoosh(1.7,.9,200,1400,.3); whoosh(4.05,.5,500,5000,.16); whoosh(10.45,.5,500,5000,.16); whoosh(7.1,1.8,150,900,.24); whoosh(11.8,1.6,150,900,.2)
for i,m in enumerate([88,93,97,100]): add(piano(N(m),1.4),2.62+i*.05,.3+.12*i,.035)
u=np.arange(int(.09*SR))/SR; add(np.sin(2*np.pi*170*u)*np.exp(-u*55),2.5,.6,.3)
S=np.stack([L,R],1); S*=(np.minimum(1,t/.15)*np.minimum(1,(D-t)/.7))[:,None]; S=np.tanh(S/np.abs(S).max()*1.5)*.82
w=wave.open('out/proba.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((S*32767).astype('<i2').tobytes()); w.close()
