import numpy as np,soundfile as sf,soxr,subprocess
from scipy.signal import butter,sosfilt,fftconvolve
from math import *
from functools import lru_cache
S=48000
length=0
N=0
R=np.random.default_rng(678)
def db(x):return 10**(x/20)
def band(y,f,b='lowpass',o=2):return sosfilt(butter(o,f,b,fs=S,output='sos'),y)
def tone(f):return 440*2**((f-69)/12)
def t_(d):return np.arange(int(d*S))/S
def noise(t,l=0,h=18000):
 x=R.standard_normal(len(t))
 if l>0:x=band(x,l,'highpass')
 y=band(x,h)
 return y/np.std(y)
def norm(y):return y/(.000001+np.max(abs(y)))
def env(t,attack=.006,decay=.25,rel=.06):return (1-np.exp(-t/attack))*np.exp(-t/decay)*np.minimum(1,(t[-1]-t)/rel)
def add(to,x,y,g,pan=0):
 i=int(x*S);j=min(len(y),N-i)
 if i>=N or j<=max(-i,0):return
 for ch in range(2):
  to[ch,max(i,0):i+j]+=y[max(-i,0):j]*g*sqrt(1+pan*(2*ch-1))
def room(y,wet=.12,lo=280,hi=4800,rt=.7):
 v=y.copy()
 for ch in range(2):
  t=t_(rt)
  ir=band(noise(t,lo,hi),hi)*np.exp(-t*6./rt)
  ir[:int(.028*S)]=0
  ir/=np.sqrt((ir*ir).sum())
  v[ch]+=wet*fftconvolve(y[ch],ir)[:N]
 return v
def sinw(f,t):return np.sin(tau*f*t)
def chirp(t,f,v):return np.sin(tau*(f*t+.5*v*t*t))
def pitch(t,f):return np.sin(np.cumsum(f)*tau/S)
def note(m,mode='pluck',d=.5):
 t=t_(d);f=tone(m)
 if mode=='pluck':
  h=np.arange(1,11)
  sig=sum((sin(i*1.18)+.18)*np.sin(tau*f*i*(1+.00042*i)*t+sin(i)*.19)*np.exp(-t*(2.2+i*2.58))/i**.89 for i in h)
  sig+=noise(t,f,3700)*np.exp(-t*105)*.056
  return norm(sig*env(t,.0017,1.3))
 if mode=='wood':
  sig=sinw(f,t)+.42*sinw(f*3.985,t)*np.exp(-25*t)+.22*sinw(f*8.63,t)*np.exp(-37*t)+.31*sinw(f*2,t)
  return norm(sig*env(t,.001,.119))
 if mode=='chime':
  sig=sinw(f,t)+.39*sinw(f*1.997,t)+.23*sinw(f*2.983,t)*np.exp(-4*t)+.18*sinw(f*4.15,t)*np.exp(-9*t)
  return norm(sig*env(t,.0008,.32))
 if mode=='bass':
  sig=sinw(f,t)+.65*sinw(f*2,t)+.259*sinw(f*3,t)+.142*sinw(f*4,t)+.075*sinw(f*6,t)
  return norm(sig*env(t,.006,.19))
 if mode=='pad':
  sig=sum(sinw(f*v,t)+.3*sinw(2*f*v,t)+.1*sinw(3*f*v,t) for v in [.995,1,1.007])
  return norm(sig*env(t,.148,1.85,.28))
music=np.zeros((2,N));foley=music.copy();voice=music.copy()
def mus(x,y,g,p=0):add(music,x,y,g,p)
def sfx(x,y,g,p=0):add(foley,x,norm(y),g,p)
def tick(f):
 t=t_(.16)
 return norm((noise(t,750,6500)*.51+sinw(f,t)+.43*sinw(f*2.37,t))*env(t,.0004,.013))
def hat(d=.12):
 t=t_(d)
 return norm(noise(t,6200,14500)*env(t,.002,d*.207))
def kick():
 t=t_(.31)
 return norm((pitch(t,59+115*np.exp(-43*t))+.121*noise(t,350,2550)*np.exp(-70*t))*env(t,.002,.072))
def drum():
 t=t_(.246)
 return norm((noise(t,600,7800)*.53+sinw(194,t)+.41*sinw(337,t))*env(t,.001,.052))

def reset(frames,seed):
 global N,R,music,foley,voice
 N=frames*1600
 R=np.random.default_rng(seed)
 music=np.zeros((2,N));foley=music.copy();voice=music.copy()
def whoosh(x,g=.13,d=.43,p=0):
 t=t_(d);u=t/d;h=np.sin(pi*u)**3.1
 y=noise(t,156,870)*h+noise(t,1360,4340)*h*h*.15+.67*chirp(t,295,-194/d)*h
 sfx(x-d*.56,y,g,p)
def clank(x,g=.22,p=0):
 t=t_(.43)
 v=noise(t,160,4200)*np.exp(-t*103)+sinw(206,t)*np.exp(-t*42)*1.6+sum(.27*sinw(f,t)*np.exp(-t*(13+f*.003)) for f in [516,1250,2019,2724,4103])
 sfx(x,v*env(t,.00018,1.3),g,p)
def clunk(x,g):
 clank(x,g);clank(x+.056,g*.48,.24)
 t=t_(.39)
 sfx(x,(noise(t,30,186)+2.51*chirp(t,137,-430))*env(t,.00085,.061),g*.68)
def squeak(x,d=.447,g=.07):
 t=t_(d)
 f=(791+sinw(6.3,t)*54+212*t/d)*(.91+.05*sinw(18,t))
 sfx(x,(pitch(t,f)+.43*pitch(t,f*2.1)+.9*noise(t,665,2200))*np.sin(pi*t/d)**.9,g,-.26)
def tweet(x,g,f0=2600,p=.15):
 for j in range(4):
  d=[.103,.073,.082,.154][j]
  t=t_(d);u=t/d
  f=f0*(1+.135*j+.201*np.sin(pi*u*1.11)+.047*np.sin(9*pi*u)-.111*u)
  sfx(x+[0,.13,.208,.32][j],(pitch(t,f)+.159*pitch(t,f*2.013))*np.sin(pi*u)**1.7,g*(1-j*.127),p)
def sigh(x,d=.56,g=.155):
 t=t_(d)
 sfx(x,noise(t,1098,8610)*env(t,.014,d*.51,.22)*(.83+.13*sinw(6,t)),g,.17)
def foot(x,p,g):
 t=t_(.18)
 y=(noise(t,73,346)+noise(t,1240,7600)*.25)*env(t,.0024,.046)
 sfx(x,y,g,p)
def burst(x):
 t=t_(2.34)
 y=(noise(t,28,134)+.57*noise(t,65,429)*np.exp(-2*t)+.15*noise(t,1478,6900)*np.exp(-5*t)+1.12*pitch(t,35+110*np.exp(-t*16)))*env(t,.001,.542)
 sfx(x,y,.46)
 for i in range(37):
  d=R.uniform(0,1.47)
  sfx(x+d,tick(R.uniform(240,1100)),.15*exp(-d*1.3),R.uniform(-.83,.83))
def flute(x,f1,f2,g=.1,d=.207):
 t=t_(d)
 sfx(x,chirp(t,f1,(f2-f1)/d)*np.sin(pi*t/d)**1.8,g)
