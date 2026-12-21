"""Облака: объёмная плотность -> 4 спрайта (R — свет, A — прозрачность). python clouds.py ВЫХОД"""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import zoom, gaussian_filter, gaussian_filter1d
W,H,Z=448,320,112; out=[]
for k in range(4):
    rng=np.random.default_rng(40+k); n=np.zeros((Z,H,W),'f'); a=.5
    for c in (64,32,16,8,4): g=rng.random((Z//c+2,H//c+2,W//c+2)).astype('f'); n+=a*zoom(g,c,order=1)[:Z,:H,:W]; a*=.56
    n=(n-n.mean())/n.std(); z,y,x=np.meshgrid(np.linspace(-1,1,Z),np.linspace(-1,1,H),np.linspace(-1.4,1.4,W),indexing='ij'); d=np.full(n.shape,-9.,'f')
    for i in range(11): cx=(i-5)*.17+rng.normal(0,.05); r=.30+.24*rng.random()*(1-abs(i-5)/7); cy=.36-r*.75-rng.random()*.30*(1-abs(cx)/1.0); cz=rng.normal(0,.22); d=np.maximum(d,1-np.sqrt((x-cx)**2+(y-cy)**2+((z-cz)*.8)**2)/r)
    q=np.clip((gaussian_filter(d,3)+.17*n-.10)*3.2,0,1)*np.clip((.52-y+.05*n)*7,0,1)*np.clip((1.33-abs(x))*8,0,1); T=np.ones((Z,W),'f'); L=np.zeros_like(q)
    for j in range(H): # свет сверху-справа-спереди
        T=np.roll(T,-1,1) if j%2 else T; T=np.roll(T,1,0) if j%3==0 else T; L[:,j]=T; T=np.clip(T*np.exp(-q[:,j]*.055)+.002,0,1); T=gaussian_filter(T,.7)
    L=gaussian_filter1d(L,1.6,axis=1); L=.72*L+.28*np.clip(.5-y*.9,0,1); al=1-np.exp(-q*.13); tr=np.cumprod(1-al,0); w=al*np.concatenate([np.ones((1,H,W)),tr[:-1]]); A=1-tr[-1]; C=(w*L).sum(0)/np.maximum(A,1e-3); out.append(np.dstack([C,C,C,A]))
im=np.concatenate(out,1); Image.fromarray((np.clip(im,0,1)*255).astype('uint8'),'RGBA').save(sys.argv[1]+'/clouds.png')
