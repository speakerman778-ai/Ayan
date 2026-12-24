# звук сцены «вспомнил и побежал»: шаги, бег со сбивающимся темпом, дыхание (шум вдох-выдох)
import numpy as np,wave,sys
R=48000;D=13.6;g=np.random.default_rng(3);o=np.zeros(int(R*D)+R)
def bp(x,a,b): F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);return np.fft.irfft(F/(1+(a/np.maximum(f,1))**4)/(1+(f/b)**4),len(x))
ss=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((x-a)/(b-a),0,1))
EV=[(i*.68,.7) for i in range(5)]; ph=0;last=-1;u=0
while u<4.4:
    k=int(ph*2)
    if k>last: EV.append((4.7+u,1.15));last=k
    ph+=.002/(.80+.22*ss(1.6,4.2,u));u+=.002
EV+=[(9.12,1.0),(9.3,.5)]
for t,g0 in EV:
    for dt,k,fr in ((0,1,1),(.10,.35,1.25)):
        n=int(R*.22);x=np.arange(n)/R;s=bp(g.standard_normal(n),250,2600)*np.exp(-x/.024)*.5+np.sin(2*np.pi*105*fr*x)*np.exp(-x/.03)*.55;j=int((t+dt)*R);o[j:j+n]+=s*k*g0*(1+.1*g.standard_normal())
o=o[:int(R*D)];w=o.copy()
for d,k in ((.031,.22),(.067,.15),(.113,.09)): m=int(d*R);w[m:]+=o[:-m]*k
w*=.6/np.abs(w).max(); T=np.arange(len(w))/R; n=g.standard_normal(len(w)); ex=bp(n,450,2300);inn=bp(n,1300,5200); ex/=ex.std();inn/=inn.std()
v=np.where(T<9.1,(T-4.7),(T-9.1)); q=np.sin(v*9.4); amp=np.where(T<4.7,0,np.where(T<9.1,ss(6.0,8.8,T)*.75,1-.25*ss(11,13.5,T))); w+=amp*(np.maximum(q,0)**1.4*ex*.085+np.maximum(-q,0)**1.6*inn*.045)
i=int(3.2*R);m=int(.32*R);x=np.arange(m)/m;w[i:i+m]+=inn[i:i+m]*np.sin(np.pi*x)**1.5*.07  # короткий вдох: вспомнил
w*=.8/np.abs(w).max()
with wave.open(sys.argv[1],'wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(R);f.writeframes((w*32767).astype('<i2').tobytes())
