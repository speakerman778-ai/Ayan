"""Сложить файлы сцены в две пачки: upakovka.py ПАПКА"""
import sys,os,json,struct,shutil
o=sys.argv[1]; F=sorted(os.path.relpath(os.path.join(r,f),o) for k in('as','bk','sneg','fon') for r,_,fs in os.walk(f'{o}/{k}') for f in fs); P=[[],[]]; Z=[0,0]
for f in sorted(F,key=lambda f:-os.path.getsize(f'{o}/{f}')): i=Z[1]<Z[0]; P[i].append(f); Z[i]+=os.path.getsize(f'{o}/{f}')
for i,L in enumerate(P):
    J=[];B=b''
    for f in L: d=open(f'{o}/{f}','rb').read(); J.append([f,len(B),len(d)]); B+=d
    j=json.dumps(J).encode(); open(f'{o}/pak{i+1}.bin','wb').write(struct.pack('<I',len(j))+j+B); print('пачка',i+1,len(L),'файлов',round(len(B)/1e6,1),'МБ')
for k in('as','bk','sneg','fon'): shutil.rmtree(f'{o}/{k}')
