# шаги для пробы походки
import numpy as np,wave,sys
R=48000;D=float(sys.argv[2]);g=np.random.default_rng(3);o=np.zeros(int(R*D)+R)
def bp(x,a,b): F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);return np.fft.irfft(F/(1+(a/np.maximum(f,1))**4)/(1+(f/b)**4),len(x))
# (начало, конец, шаг, каблук, сила): ходьба, бег, раздумья без шагов, учительница
EV=[(a+i*st,h,g0,st) for a,b,st,h,g0 in ((0,4.05,.68,0,.7),(4.08,7.05,.33,0,1.25),(11.6,D-.05,.68,1,.9)) for i in range(int((b-a)/st)+1) if a+i*st<b]
for t,h,g0,st in EV:
    for dt,k,fr in ((0,1,1),)if st<.4 else((0,1,1),(.11,.40,1.25)):
        n=int(R*.22);x=np.arange(n)/R;s=bp(g.standard_normal(n),900 if h else 250,6500 if h else 2600)*np.exp(-x/(.012 if h else .024))*(.75 if h else .5)+np.sin(2*np.pi*(190 if h else 105)*fr*x)*np.exp(-x/.03)*.55
        j=int((t+dt)*R);o[j:j+n]+=s*k*g0*(1+.12*g.standard_normal())
o=o[:int(R*D)];e=int(.03*R);w=o.copy()
for d,k in ((.031,.22),(.067,.15),(.113,.09)): m=int(d*R);w[m:]+=o[:-m]*k
w*=.6/np.abs(w).max()
with wave.open(sys.argv[1],'wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(R);f.writeframes((w*32767).astype('<i2').tobytes())
