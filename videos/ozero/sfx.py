"""Звуки установки деталей по замерам видео-референса: 4 вида, свой синтез, без эха. python3 sfx.py ВЫХОД.wav"""
import re,sys,numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
SR=48000; rng=np.random.default_rng(11); T=lambda d: np.arange(int(d*SR))/SR
C={k:float(v) for k,v in re.findall(r'(\w+): ([\d.]+)',open('time.js').read())}; DUR=float(re.search(r'DUR = ([\d.]+)',open('time.js').read())[1])
db=lambda x: 10**(x/20)
def bp(x,a,b): return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def nz(d,a,b,g,tau,at=.0003): t=T(d); x=bp(rng.standard_normal(len(t)),a,b); x/=np.abs(x).max(); return x*np.exp(-t/tau)*np.minimum(1,t/at)*db(g)
def md(d,L,j=.04): t=T(d); k=1+rng.uniform(-j,j); return sum(db(g)*np.exp(-t/tau)*np.sin(2*np.pi*f*k*(1+rng.uniform(-.008,.008))*t) for f,g,tau in L)
def norm(x,p): return x/np.abs(x).max()*db(p)
CL=[[(3800,-4,.0045),(4800,0,.006),(6900,-8,.0025),(1400,-10,.006)],[(4150,0,.005),(6000,-3,.004),(1300,-10,.006)],[(3700,0,.005),(5400,-3,.004),(1200,-10,.006)],[(5400,0,.004),(7800,-4,.003),(1500,-10,.006)]]
def click(k=0,two=True):
    x=md(.045,CL[k])+nz(.045,3000,9000,0,.0015)
    if two: i=int(.014*SR); x[i:]+=.4*x[:-i].copy()
    x[-400:]*=np.linspace(1,0,400); return norm(x,0)
def panel(): x=md(.18,[(130,0,.012),(1150,-6,.020),(3000,-10,.015)])+nz(.18,1000,5000,-10,.004); c=click()*db(-5); i=int(.015*SR); x[i:i+len(c)]+=c; return norm(x,0)
def heavy(): t=T(.30); f=93+27*np.exp(-t/.006); x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.030)+md(.30,[(185,-8,.020),(1100,-5,.033),(3340,-10,.030),(4640,-11,.035)])+nz(.30,800,5000,-8,.005); l=nz(.03,6500,10000,-9,.003); i=int(.063*SR); x[i:i+len(l)]+=l; x[-1500:]*=np.linspace(1,0,1500); return norm(x,0)
L=np.zeros(int((DUR+.6)*SR)); R=L.copy()
def put(x,t,p,pan=0,w=.12):
    i=int(t*SR); 
    if i<0: return
    s=np.roll(x,17)*w; n=len(x); L[i:i+n]+=(x*(1-.35*pan)+s)*db(p); R[i:i+n]+=(x*(1+.35*pan)-s)*db(p)
def slide(a,b,p=-27,pan=0): d=b-a; t=T(d); x=bp(rng.standard_normal(len(t)),3000,6500); x*=np.sin(np.pi*np.minimum(1,(t/d)))**2*(.6+.4*np.sin(2*np.pi*60*t)); put(x/np.abs(x).max(),a,p,pan,.4)
for i in range(8): put(click(i%4,False),.03+i*.13+.02*rng.random(),-19-rng.random()*4,.3,.3)     # стекло трещит
for at in ('fl0','gl0','bo0','ba0'): put(click(3,False),C[at]+.03,-20,.2,.3)                      # голограмма собралась
slide(C['fl']-.42,C['fl']-.08); put(click(0),C['fl']-.120,-15,.2); put(heavy(),C['fl'],-4,0,.2)
slide(C['gl']-.36,C['gl']-.08); put(click(1),C['gl']-.150,-16); put(panel(),C['gl'],-5,.1)
for i in range(12):
    t=C['bo']+i*C['step']; last=i==11; put(click(1+i%3),t,-7+2*last,.8*np.cos((i+.5)/12*2*np.pi)); put(click(3,False),t-.030,-18,0)
    if last: put(norm(md(.06,[(1150,0,.015)]),0),t,-12)
for i in range(2): t=C['dog']+i*.16; put(click(2),t-.09,-15,.3); put(panel(),t,-6,.3)
put(click(2),C['dog']+.33,-10,-.2)
for s in (-1,1): slide(C['ba']-.55,C['ba']-.10,-28,s)
put(click(0),C['ba']-.12,-14)
for k,o in enumerate((0,.018,.040,.061)): put(heavy(),C['ba']+o,-3-k*.8,(-1,1,-.7,.7)[k],.2)
put(heavy(),C['land'],-2,0,.15); put(nz(.25,300,3000,0,.05,.004),C['land']+.01,-22)
bed=bp(rng.standard_normal(len(L)),60,250); bed*=db(-42)/bed.std(); y=np.stack([L+bed,R+bed],1); y=np.tanh(y*1.4)/np.tanh(1.4); y*=.89/np.abs(y).max(); wavfile.write(sys.argv[1],SR,(y*32767).astype(np.int16))
