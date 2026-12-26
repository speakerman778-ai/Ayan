#!/usr/bin/env python3
# sravni.py КАДРЫ... — сравнить свои кадры с цветом эталона. Нужны numpy и Pillow
import sys, numpy as np
from PIL import Image
A=np.stack([np.asarray(Image.open(f).convert('RGB').resize((144,256))) for f in sys.argv[1:]]).astype(float); L=A@[.2126,.7152,.0722]; p=np.percentile(L,[5,25,50,75,95]); mx,mn=A.max(-1),A.min(-1)
R=[('самые тёмные 5%',p[0],11,8),('тени 25%',p[1],29,12),('середина 50%',p[2],50,16),('света 75%',p[3],95,25),('самые светлые 95%',p[4],184,28),('средняя яркость',L.mean(),68,14),('насыщенность x100',((mx-mn)/(mx+1)).mean()*100,61,8)]
for n,v,e,d in R: print(f'{n:20} {v:6.0f}  эталон {e:4}  '+('ок' if abs(v-e)<=d else 'мало' if v<e else 'много'))
