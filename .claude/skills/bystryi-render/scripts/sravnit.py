import sys,glob,os,numpy as np; from PIL import Image
a,b=sys.argv[1:3]; W=[]
for f in sorted(glob.glob(a+'/*.jpg')):
    x,y=[np.asarray(Image.open(d+'/'+os.path.basename(f)).convert('RGB'),'i2') for d in (a,b)]; d=np.abs(x-y).max(2); W.append((round(float((d>8).mean()*100),3),int(d.max()),round(float(d.mean()),3),os.path.basename(f)[1:7]))
print(a,b,'(>8 %, макс, средняя)',W)
w=max(W); f='/t%s.jpg'%w[3]; x,y=[Image.open(d+f).convert('RGB') for d in (a,b)]; d=np.abs(np.asarray(x,'i2')-np.asarray(y,'i2')).max(2); i=Image.new('RGB',(1620,960)); [i.paste(k.resize((540,960)),(n*540,0)) for n,k in enumerate((x,y,Image.fromarray(np.clip(d*8,0,255).astype('u1'))))]; i.save(a+'_d.jpg')
