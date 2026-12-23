from pathlib import Path
import os
ROOT=Path(__file__).resolve().parent
from cast import *
import moderngl as gl
import random, time, os, subprocess
from PIL import Image, ImageDraw, ImageFont
from collections import defaultdict
F=np.float32
def unit(x):
 return np.asarray(x)/(np.linalg.norm(x)+1e-15)
def V(*a):return np.array(a,dtype=F)
def cl(x):return min(1,max(0,x))
def ease(x):
 x=cl(x);return x*x*(3-2*x)
def mix(a,b,s):return a+(b-a)*s
def T(x=0,y=0,z=0):
 return np.array([[1,0,0,x],[0,1,0,y],[0,0,1,z],[0,0,0,1]],F)
def rot(a=0,axis=1):
 m=T();i,j=(axis+1)%3,(axis+2)%3;s,c=sin(a),cos(a);m[i,i]=m[j,j]=c;m[i,j]=-s;m[j,i]=s;return m
def X(a):return rot(a,0)
def Z(a):return rot(a,2)
def Y(a):return rot(a,1)
def scale(x,y,z):
 m=T();m[0,0]=x;m[1,1]=y;m[2,2]=z;return m
def frame(cam,target,fov,roll=0):
 d=unit(np.array(target)-cam);right=unit(np.cross(d,[0,1,0]));up=np.cross(right,d)
 r=cos(roll)*right+sin(roll)*up;u=cos(roll)*up-sin(roll)*right
 R=np.array([r,u,-d],F)
 m=T();m[:3,:3]=R;m[:3,3]=-R@cam
 f=1/tan(fov*pi/360)
 return np.array([[f*16/9,0,0,0],[0,f,0,0],[0,0,-1.00032,-.032],[0,0,-1,0]],F)@m,R.T
def geo(name):
 vs=[]
 def face(a,b,c,d,n=None):
  for i,j,t in [(a,b,(0,1)),(b,c,(1,1)),(c,d,(1,0)),(a,b,(0,1)),(c,d,(1,0)),(d,a,(0,0))]:
   if n is not None:vs.append([*i,*n,*t])
   else:vs.append([*i,*t])
 if name in ('cube','screen'):
  for j in (range(6) if name=='cube' else [0]):
   R=[Y(0),Y(pi*.5),Y(pi),Y(-pi*.5),X(pi*.5),X(-pi*.5)][j][:3,:3]
   face(*[R@[a,b,.5 if name=='cube' else 0] for a,b in [(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)]],R[:,2])
 elif name in ('tube','peg'):
  m=40 if name=='tube' else 9
  def vert(i,y):
   s,c=sin(i*tau/m),cos(i*tau/m);return [c,y,s,c,0,s]
  for i in range(m):
   face(vert(i,-.5),vert(i+1,-.5),vert(i+1,.5),vert(i,.5))
   for h in (-1,1):
    for p in [[0,h*.5,0],vert(i,h*.5)[:3],vert(i+1,h*.5)[:3]]:vs.append([*p,0,h,0,0,0])
 elif name in ('stone','rock'):
  from scipy.spatial import ConvexHull
  gen=np.random.default_rng(201 if name=='stone' else 24)
  a=gen.normal(size=(11 if name=='stone' else 29,3));a/=np.linalg.norm(a,axis=1)[:,None];a*=gen.uniform(.77,1.15,size=(len(a),1))
  hull=ConvexHull(a)
  for f,n in zip(hull.simplices,hull.equations):
   for v in a[f]:vs.append([*v,*n[:3],0,0])
 else:
  ring=name.startswith("ring")
  m,l=(56,10) if ring else (24,15)
  def vert(i,j):
   a=i*tau/m;b=j*(tau if ring else pi)/l-(0 if ring else pi/2)
   n=V(cos(a)*cos(b),sin(a)*cos(b),sin(b))
   p=V(cos(a),sin(a),0)+n*float(name[4:]) if ring else n
   return [*p,*n]
  for i in range(m):
   for j in range(l):face(vert(i,j),vert(i+1,j),vert(i+1,j+1),vert(i,j+1))
 return np.array(vs,F)
@lru_cache(None)
def color(c):
 return tuple(i/255 for i in bytes.fromhex(c))
class Set:
 def __init__(self):
  self.data=defaultdict(list);self.M=T();self.stack=[]
 def push(self,m):
  self.stack.append(self.M);self.M=self.M@m
 def pop(self):self.M=self.stack.pop()
 def add(self,name,m,c,kind=0,alpha=1,extra=0,tex=0):
  c=color(c) if type(c)==str else c
  key=(2 if kind in (8,10,11,12,13,14) else 1 if kind==7 else 0,name,tex)
  self.data[key].append((*((self.M@m).T.flat),*c,alpha,kind,extra))
 def thing(self,name,p,size,c,k=0,R=None,a=1,q=0,tex=0):
  m=T(*p)
  if R is not None:m=m@R
  m[:3,:3]*=size
  self.add(name,m,c,k,a,q,tex)
 def box(self,p,s,c,k=0,R=None):self.thing('cube',p,s,c,k,R)
 def orb(self,p,s,c,k=0,R=None):self.thing('ball',p,s,c,k,R)
 def cyl(self,p,r,h,c,k=2,R=None,low=False):self.thing('peg' if low else 'tube',p,(r,h,r),c,k,R)
 def bar(self,p,q,r,c,k=2,sq=False):
  p,q=np.array(p),np.array(q);d=q-p;h=np.linalg.norm(d);d=d/max(.00001,h)
  u=unit(np.cross(d,[0,0,1] if abs(d[2])<.95 else [1,0,0]));v=np.cross(u,d)
  m=T(*((p+q)*.5));m[:3,:3]=np.stack([u*r,d*h,v*r],1)
  self.add('cube' if sq else 'peg',m,c,k)
 def shadow(self,x,y,z,w,d,a=.6):
  self.thing('screen',(x,y,z),(w,d,1),'160e27',7,X(-pi/2),a)
 def glow(self,p,r,c,a=.7,k=10):self.thing('screen',p,(r,r,1),c,k,None,a)
class Engine:
 def __init__(self,w,h,factor=1):
  options={'require':330}
  if os.getenv('RC_GL'):options['backend']=os.environ['RC_GL']
  c=self.c=gl.create_standalone_context(**options)
  self.size=(w,h);self.high=(int(w*factor),int(h*factor));self.mesh={};self.textures={};self.fb={}
  self.shader=c.program(vertex_shader=(ROOT/'vertex.glsl').read_text(encoding='utf-8'),fragment_shader=(ROOT/'pixel.glsl').read_text(encoding='utf-8'))
  self.sh=self.shader
  self.rgb=c.texture(self.high,4,dtype='f2')
  self.depth=c.depth_texture(self.high);self.depth.compare_func=''
  self.f=c.framebuffer([self.rgb],self.depth)
  self.out=c.simple_framebuffer(self.size,components=4)
  self.post=c.program(vertex_shader="""#version 330
  out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}""",fragment_shader=(ROOT/'post.glsl').read_text(encoding='utf-8'))
  self.quad=c.vertex_array(self.post,[])
  self.post['film']=0;self.post['depth']=1;self.post['letter']=2
  c.blend_func=gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA
  self.blank=c.texture((1,1),4,b'\0'*4)
 def tex(self,i,arr):
  shape=arr.shape[1],arr.shape[0]
  if i not in self.textures or self.textures[i].size!=shape:
   if i in self.textures:self.textures[i].release()
   self.textures[i]=self.c.texture(shape,4)
  self.textures[i].write(arr)
  return self.textures[i]
 def compile(self,obj,static=False):
  c=self.c;out=[]
  for key,data in sorted(obj.data.items()):
   layer,name,tex=key
   if name not in self.mesh:self.mesh[name]=c.buffer(geo(name).tobytes())
   a=np.asarray(data,F)
   if static or key not in self.fb or self.fb[key][0].size<a.nbytes:
    buf=c.buffer(reserve=a.nbytes if static else max(102400,a.nbytes))
    vao=c.vertex_array(self.sh,[(self.mesh[name],'3f 3f 2f','pos','nor','uv'),(buf,'16f 4f 2f /i','model','color','attr')])
    if not static:self.fb[key]=(buf,vao)
   else:buf,vao=self.fb[key]
   buf.write(a)
   out.append((layer,vao,len(a),tex,buf))
  return out
 def render(self,world,items,cam,aim,fov,roll,t,day,fx,focus,blur,caption,capscale,flash=0,zoom=0):
  c=self.c;sh=self.sh;m,r=frame(np.array(cam),aim,fov,roll)
  self.f.use();self.f.clear(.16,.17,.28)
  for key,v in [('VP',m.T.copy()),('viewR',r.T.copy())]:sh[key].write(v.tobytes())
  for key,v in [('eye',tuple(cam)),('now',t),('day',day),('fx',fx)]:sh[key].value=v
  c.enable_only(gl.DEPTH_TEST|gl.BLEND)
  self.blank.use()
  draws=world+self.compile(items)
  for layer in (0,1,2):
   self.f.depth_mask=layer==0
   for l,vao,num,tex,buf in draws:
    if layer!=l:continue
    if tex:self.textures[tex].use()
    vao.render(instances=num)
  self.f.depth_mask=True
  c.disable(gl.DEPTH_TEST|gl.BLEND)
  self.out.use();self.rgb.use(0);self.depth.use(1)
  (self.tex(-1,caption) if caption is not None else self.blank).use(2)
  for key,v in [('focus',focus),('blur',blur),('capscale',capscale),('flash',flash),('zoom',zoom),('now',t)]:self.post[key].value=v
  self.quad.render(vertices=3)
  return self.out.read(components=3,alignment=1)

@lru_cache(None)
def font_at(size):
    choices = [os.getenv("RC_FONT"), "ariblk.ttf", "Montserrat-Black.ttf",
               "Inter-Black.ttf", "DejaVuSans-Bold.ttf", "LiberationSans-Bold.ttf"]
    for face in choices:
        if face:
            try:
                font=ImageFont.truetype(face,size)
                if len({bytes(font.getmask(x)) for x in "ЖщЯё"})==4:
                    return font
            except OSError:
                pass
    raise RuntimeError("Set RC_FONT to a Cyrillic bold TTF/OTF file")

@lru_cache(160)
def textimg(txt):
    img=Image.new("RGBA",(1080,180))
    draw=ImageDraw.Draw(img)
    for size in range(83,62,-1):
        font=font_at(size)
        if draw.textlength(txt,font=font)+18 <= 936:
            break
    else:
        raise ValueError("Split caption group: "+txt)
    for dy,fill,st,w in [(6,"#17101e","#241b24",9),(0,"#fffefe","#150f18",8)]:
        draw.text((540,83+dy),txt,font=font,fill=fill,stroke_fill=st,stroke_width=w,anchor="mm")
    return np.asarray(img)
