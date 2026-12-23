"""Сухая установка детали: вошла в паз -> щелчок -> фиксатор. Без эха и гула. python3 clicks.py ПАПКА"""
import sys,numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
SR=48000; rng=np.random.default_rng(3); T=lambda d: np.arange(int(d*SR))/SR
def hp(x,f): return sosfilt(butter(2,f,'high',fs=SR,output='sos'),x)
def bp(x,a,b): return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
# щелчок: импульс возбуждает несколько коротких резонансов корпуса; (частота, громкость, затухание мс)
def snap(R,d=.06,nz=.5):
    t=T(d); y=sum(g*np.sin(2*np.pi*f*t)*np.exp(-t*1000/ms) for f,g,ms in R); n=hp(rng.standard_normal(len(t)),3000)*np.exp(-t/.0011)*nz; y=y+n; y[:4]*=np.linspace(.3,1,4); return y/np.abs(y).max()
# вход в паз: короткое сухое трение с зубчиками, обрывается перед щелчком
def rub(d,a,b,teeth): t=T(d); u=t/d; ph=(np.cumsum(teeth*(.6+.8*u))/SR)%1; y=bp(rng.standard_normal(len(t)),a,b)*(.25+.75*np.exp(-ph*7))*u**.8*np.minimum(1,(1-u)/.06); return y/np.abs(y).max()
V={ # лёгкий и звонкий; металл, как затвор; крупная деталь, тяжёлый замок
 1:dict(a=[(1450,.8,5),(2600,1,4),(4300,.8,3),(7100,.6,2),(520,.5,8)],b=[(2100,.8,4),(3900,1,3),(6400,.7,2),(900,.4,6)],bolt=[(2300,.8,3),(4100,1,2.5),(7600,.6,1.8),(700,.45,6)],rub=(2200,9000,120),gap=.030,w=0),
 2:dict(a=[(870,.8,9),(1730,1,8),(2950,.9,6),(4850,.7,4),(8200,.5,2.5),(310,.7,12)],b=[(1320,.8,7),(2480,1,6),(4400,.8,4),(7300,.5,2.5),(420,.5,9)],bolt=[(1250,.7,6),(2750,1,5),(5200,.8,3),(8800,.5,2),(480,.5,8)],rub=(1600,7500,85),gap=.055,w=.25),
 4:dict(a=[(132,1.25,24),(265,.8,16),(610,.45,9),(1500,.10,4),(6800,.55,5),(9300,.6,4),(12100,.4,3)],b=[(210,.8,14),(520,.45,8),(7600,.8,4.5),(10400,.7,3),(13200,.4,2.5)],bolt=[(240,.8,11),(560,.4,7),(7200,.75,4),(9900,.7,3)],rub=(5500,13000,95),gap=.046,w=0),   # как в присланном примере: низ и сухой верх, без середины
 3:dict(a=[(190,1,17),(430,.9,12),(980,.8,8),(2050,.8,6),(3900,.7,3.5),(7200,.5,2)],b=[(340,.9,11),(1150,.8,7),(2600,.9,5),(5100,.6,3)],bolt=[(620,.8,8),(1500,.9,6),(3300,.9,4),(6800,.5,2)],rub=(900,5200,60),gap=.085,w=.45)}
def make(k):
    v=V[k]; y=np.zeros(int(3.1*SR))
    def put(x,t,g): i=int(t*SR); y[i:i+len(x)]+=x*g
    def fix(t,g=1.): put(rub(.13,*v['rub']),t-.150,.20*g); put(snap(v['a'],.09),t,.95*g); put(snap(v['b'],.06),t+v['gap'],.62*g)
    fix(.35); fix(1.05,.9)
    for i in range(6):
        t=1.62+i*.105
        for j in range(3): put(snap([(3600+150*i,1,1.6),(6900,.6,1.1)],.012,.6),t-.058+.016*j,.16+.04*j)
        put(snap([(f*(1+.012*i),g,m) for f,g,m in v['bolt']],.05),t,.62)
    fix(2.62,1.05); y=np.tanh(y*1.5)/np.tanh(1.5); return y/np.abs(y).max()*.89
if __name__=='__main__':
    for k in V: y=make(k); wavfile.write(f'{sys.argv[1]}/shchelchok_{k}.wav',SR,(y*32767).astype(np.int16)); q=y[int(.35*SR):]; e=lambda a,b: 20*np.log10(np.sqrt((q[int(a*SR):int(b*SR)]**2).mean())+1e-9); print(k,'щелчок',round(e(0,.01),1),'дБ; через 30 мс после фиксатора',round(e(v0:=V[k]['gap']+.05,v0+.03),1),'дБ')
