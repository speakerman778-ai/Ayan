"""Земля: шум на сфере (без швов и лучей у полюсов) -> earth.png, A — маска блеска океана. python earth.py ВЫХОД"""
import sys, numpy as np
from PIL import Image
W,H=4096,2048; u=(np.arange(W)+.5)/W*2*np.pi; v=(np.arange(H)+.5)/H*np.pi; G=np.random.default_rng(5).random((64,64,64)).astype('f4'); out=np.zeros((H,W,4),'uint8')
def ns(p):
    i=np.floor(p).astype('i4'); f=(p-i).astype('f4'); f=f*f*(3-2*f); r=0
    for a in (0,1):
        for b in (0,1):
            for c in (0,1): r=r+G[(i[0]+a)&63,(i[1]+b)&63,(i[2]+c)&63]*(f[0] if a else 1-f[0])*(f[1] if b else 1-f[1])*(f[2] if c else 1-f[2])
    return r
def fbm(p,s,o,n):
    r=0;a=.5
    for k in range(n): r=r+a*ns(p*s+o+k*7.3); s*=2.03; a*=.52
    return r
cl=lambda x: np.clip(x,0,1)
for y0 in range(0,H,256):
    vv=v[y0:y0+256][:,None]; p=np.stack([np.sin(vv)*np.cos(u)[None],np.cos(vv)*np.ones((1,W)),np.sin(vv)*np.sin(u)[None]]).astype('f4'); la=abs(p[1]); n=fbm(p,1.7,20.,7); n2=fbm(p,14.,3.,4); q=np.stack([fbm(p,2.4,31.,3),fbm(p,2.4,47.,3),fbm(p,2.4,59.,3)]); c=fbm(p*np.array([1,1.7,1],'f4')[:,None,None]+q*.9,3.4,11.,7)
    e=n+(n2-.48)*.10; land=cl((e+(ns(p*330)-.5)*.012+(ns(p*150)-.5)*.02-.493)*62); dry=cl((fbm(p,3.,70.,4)-.44)*7)*cl(1.5-la*2.1); h=cl((e-.50)*7); L=np.stack([52+128*dry,78+58*dry,30+54*dry],-1)*(.72+.6*n2)[...,None]+h[...,None]*26; sh=cl((e-.44)*16)[...,None]; O=np.array([8,34,84])+sh*np.array([22,88,70]); k=O+(L-O)*land[...,None]; ice=cl((la+(n2-.48)*.2-.90)*12)[...,None]; k=k*(1-ice)+236*ice; a=(cl((c-.51+(n2-.48)*.16)*7)*.95)[...,None]; k=k*(1-a)+248*a
    out[y0:y0+256,:,:3]=np.clip(k,0,255); out[y0:y0+256,:,3]=255*cl(a[...,0]+land+ice[...,0])
Image.fromarray(out[...,:3]).save(sys.argv[1]+'/earth.png'); Image.fromarray(out[...,3]).save(sys.argv[1]+'/earth_m.png')
