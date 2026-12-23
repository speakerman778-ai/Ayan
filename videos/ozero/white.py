"""Герой на чистом белом: вычитает фон по двум кадрам с разной яркостью фона. python3 white.py ПАПКА ВЫХОД N ширина_кадра"""
import sys,glob,numpy as np
from PIL import Image
d,out,N,w=sys.argv[1],sys.argv[2],int(sys.argv[3]),float(sys.argv[4]); L=[]
for i in range(N):
    a,b=[np.asarray(Image.open(glob.glob(f'{d}/t{i:02d}.{q}0.jpg')[0]).convert('RGB')).astype(float) for q in '05']; k=(b-a).mean(2); al=1-np.clip(k/np.median(k[:60]),0,1); al=np.clip((al-.12)/.80,0,1)[...,None]
    bg=np.median(a[:60].reshape(-1,3),0); im=np.clip(a-(1-al)*bg+(1-al)*255,0,255); im[al[...,0]<.02]=255; h,W=im.shape[:2]; c=int(W*(1-w)/2); L.append(im[:,c:W-c])
r=np.concatenate(L,1); ys=np.where((r.min(2)<240).any(1))[0]; p=70; r=r[max(0,ys[0]-p):ys[-1]+p]; Image.fromarray(r.astype(np.uint8)).save(out,quality=94); print(r.shape)
