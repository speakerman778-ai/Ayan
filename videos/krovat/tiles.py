"""Фактуры для «Кровати» из процедурных материалов Blender: python tiles.py ВЫХОД [имя,имя]"""
import sys, os, time
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H+'/../vanna/cycles'); from lib import *
from PIL import Image
OUT=sys.argv[1]; ONLY=sys.argv[2].split(',') if len(sys.argv)>2 else None; os.makedirs(OUT,exist_ok=True); T0=time.time()
S=bpy.context.scene; S.render.engine='CYCLES'; c=S.cycles; c.device='CPU'; c.use_denoising=False; c.use_adaptive_sampling=False; S.render.bake.margin=0; S.render.bake.use_selected_to_active=False
for o in list(S.objects): D.objects.remove(o)
enc=lambda a:(np.clip(a,0,1)**(1/2.2)*255+.5).astype('uint8')
def base(n): t=NT(n); v=t.coord(); return t,v,t.add('SeparateXYZ',{0:v}).outputs
def M(t,op,a,b=0,c_=0): return t.math(op,a,b,c_)
def var(t,v,col,sc=6,a=.8,b=1.1,det=6): return t.mix(1,col,t.ramp(t.noise(v,sc,det,.62),[(.3,a),(.7,b)]),'MULTIPLY')
def weave(t,X,Y,f): return M(t,'ADD',M(t,'MULTIPLY',M(t,'SINE',M(t,'MULTIPLY',X,TAU*f)),M(t,'SINE',M(t,'MULTIPLY',Y,TAU*f))),0)
def pine(n,a,b,rough=.34):   # лакированная доска: годовые кольца, сучки
    t,v,x=base(n); w=t.map(v,(9,.55,9)); g=t.noise(w,1.3,5,.55,1.2); ring=M(t,'SINE',M(t,'MULTIPLY',g,55)); fine=t.noise(t.map(v,(160,3,160)),1,4); k=t.add('TexVoronoi',{'Vector':t.map(v,(5.5,2.2,5.5)),'Scale':1}).outputs[0]; kn=t.ramp(k,[(.05,1.0),(.10,.25),(.16,0.0)])
    col=t.mix(t.ramp(M(t,'ADD',M(t,'MULTIPLY',ring,.5),.5),[(.15,0.0),(.9,1.0)]),a,b); col=t.mix(M(t,'MULTIPLY',fine,.35),col,a); col=t.mix(kn,col,'#4a230e'); col=var(t,v,col,3,.86,1.08); t.pbr(col,M(t,'ADD',M(t,'MULTIPLY',fine,.18),rough-.06),0,t.bump(M(t,'ADD',M(t,'MULTIPLY',ring,.12),M(t,'MULTIPLY',fine,.4)),.22,.003)); return t.m
def ticking(n):              # матрас: полоски и плетение
    t,v,x=base(n); s=M(t,'SINE',M(t,'MULTIPLY',x[0],TAU*16)); k=t.ramp(M(t,'ADD',M(t,'MULTIPLY',s,.5),.5),[(.70,0.0),(.74,1.0)]); s2=t.ramp(M(t,'ADD',M(t,'MULTIPLY',M(t,'SINE',M(t,'MULTIPLY',x[0],TAU*48)),.5),.5),[(.9,0.0),(.93,.5)]); col=t.mix(k,t.mix(s2,'#e9e1cf','#8c9db5'),'#5878a4'); col=var(t,v,col); w=weave(t,x[0],x[1],220); t.pbr(col,.9,0,t.bump(M(t,'ADD',w,M(t,'MULTIPLY',t.noise(v,8,4),2)),.35,.002)); return t.m
def quilt(n):                # пододеяльник: лоскуты с узором, по UV в метрах
    t=NT(n); v=t.coord('UV'); x=t.add('SeparateXYZ',{0:v}).outputs; P=.20; cx=M(t,'DIVIDE',x[0],P); cy=M(t,'DIVIDE',x[1],P); ix=M(t,'FLOOR',cx); iy=M(t,'FLOOR',cy); fx=M(t,'SUBTRACT',M(t,'FRACT',cx),.5); fy=M(t,'SUBTRACT',M(t,'FRACT',cy),.5)
    r=t.add('TexWhiteNoise',{'Vector':t.add('CombineXYZ',{0:M(t,'FLOORED_MODULO',ix,5),1:M(t,'FLOORED_MODULO',iy,5)}).outputs[0]}).outputs[0]
    n_=t.add('ValToRGB',{0:r}); e=n_.color_ramp; e.interpolation='CONSTANT'; pal=['#d9482f','#f0e3c8','#2f7f8c','#eeb03a','#274a78','#e58a6a']
    while len(e.elements)<6: e.elements.new(.5)
    for i,q in enumerate(pal): e.elements[i].position=i/6; e.elements[i].color=hexc(q)
    A=n_.outputs[0]; r2=M(t,'FRACT',M(t,'MULTIPLY',r,7.31)); d=M(t,'SQRT',M(t,'ADD',M(t,'MULTIPLY',fx,fx),M(t,'MULTIPLY',fy,fy)))
    gx=M(t,'SUBTRACT',M(t,'FRACT',M(t,'MULTIPLY',cx,5)),.5); gy=M(t,'SUBTRACT',M(t,'FRACT',M(t,'MULTIPLY',cy,5)),.5); dot=t.ramp(M(t,'SQRT',M(t,'ADD',M(t,'MULTIPLY',gx,gx),M(t,'MULTIPLY',gy,gy))),[(.19,1.0),(.23,0.0)]); st=t.ramp(M(t,'ADD',M(t,'MULTIPLY',M(t,'SINE',M(t,'MULTIPLY',cx,TAU*6)),.5),.5),[(.62,0.0),(.68,1.0)]); pat=t.mix(M(t,'GREATER_THAN',r2,.5),dot,st); pat=t.mix(M(t,'GREATER_THAN',M(t,'FRACT',M(t,'MULTIPLY',r,3.7)),.33),(0,0,0,1),pat)
    col=t.mix(pat,A,'#fbf4e4'); m=M(t,'MAXIMUM',M(t,'ABSOLUTE',fx),M(t,'ABSOLUTE',fy)); seam=t.ramp(m,[(.475,0.0),(.497,1.0)]); th=M(t,'MULTIPLY',t.ramp(M(t,'ABSOLUTE',M(t,'SUBTRACT',m,.455)),[(.004,1.0),(.008,0.0)]),M(t,'GREATER_THAN',M(t,'SINE',M(t,'MULTIPLY',M(t,'ADD',cx,cy),TAU*14)),-.1)); col=t.mix(M(t,'MULTIPLY',seam,.55),col,'#3a2a22'); col=t.mix(M(t,'MULTIPLY',th,.8),col,'#fff6e2')
    col=t.mix(1,col,t.ramp(t.noise(v,7,6),[(.3,.84),(.7,1.08)]),'MULTIPLY'); w=weave(t,x[0],x[1],260); wr=t.noise(v,16,6,.6,.8); t.pbr(col,.88,0,t.bump(M(t,'ADD',M(t,'ADD',M(t,'MULTIPLY',w,.25),M(t,'MULTIPLY',wr,1.6)),M(t,'MULTIPLY',seam,-2.4)),.55,.004)); return t.m
def plaid(n):                # фланелевая пижама в клетку, UV в метрах
    t=NT(n); v=t.coord('UV'); x=t.add('SeparateXYZ',{0:v}).outputs; P=.104
    def b(u,a,w): return t.ramp(M(t,'ABSOLUTE',M(t,'SUBTRACT',M(t,'FRACT',M(t,'DIVIDE',u,P)),a)),[(w,1.0),(w+.012,0.0)])
    col=t.mix(M(t,'MULTIPLY',b(x[0],.5,.2),.5),'#cfe6d2','#2f8f7a'); col=t.mix(M(t,'MULTIPLY',b(x[1],.5,.2),.5),col,'#2f8f7a'); col=t.mix(M(t,'MULTIPLY',b(x[0],.12,.022),.75),col,'#d9482f'); col=t.mix(M(t,'MULTIPLY',b(x[1],.12,.022),.75),col,'#d9482f'); tw=M(t,'SINE',M(t,'MULTIPLY',M(t,'ADD',x[0],x[1]),TAU*144.231)); col=t.mix(1,col,t.ramp(M(t,'ADD',M(t,'MULTIPLY',tw,.5),.5),[(0,.88),(1,1.05)]),'MULTIPLY'); fz=t.noise(v,300,3); t.pbr(col,.92,0,t.bump(M(t,'ADD',M(t,'MULTIPLY',tw,.4),fz),.4,.002)); return t.m
def cotton(n,col,f=240,wr=1.2):
    t,v,x=base(n); w=weave(t,x[0],x[1],f); t.pbr(var(t,v,col,7,.88,1.06),.88,0,t.bump(M(t,'ADD',M(t,'MULTIPLY',w,.3),M(t,'MULTIPLY',t.noise(v,14,6,.6,.8),wr)),.5,.004)); return t.m
def plast(n,col,rough=.42,gr=1):   # шагреневый пластик с потёртостями
    t,v,x=base(n); q=t.noise(v,420,2); sc=t.ramp(t.noise(t.map(v,(5,70,70),rot=(.5,.6,.2)),1,3),[(.66,0.0),(.72,1.0)]); d=t.ramp(t.noise(v,5,8,.7),[(.5,0.0),(.75,.45)]); c1=t.mix(M(t,'MULTIPLY',sc,.22),col,'#ffffff'); c1=t.mix(d,c1,'#5b4a38'); t.pbr(c1,M(t,'ADD',M(t,'MULTIPLY',d,.4),rough),0,t.bump(M(t,'ADD',M(t,'MULTIPLY',q,.5*gr),M(t,'MULTIPLY',sc,-.5)),.25,.002)); return t.m
def rubber(n):
    t,v,x=base(n); d=t.ramp(t.noise(v,9,8,.7),[(.42,0.0),(.8,.6)]); t.pbr(t.mix(d,'#1b1b1c','#6d6254'),.82,0,t.bump(t.noise(v,120,5),.4,.003)); return t.m
def asphalt(n):
    t,v,x=base(n); vo=t.add('TexVoronoi',{'Vector':v,'Scale':85}); st=vo.outputs[0]; cc=t.add('SeparateColor',{0:vo.outputs[1]}).outputs[0]; col=t.mix(t.ramp(st,[(.22,1.0),(.5,0.0)]),'#2b2b2d',t.mix(cc,'#55534f','#8d8880')); col=var(t,v,col,1.3,.78,1.15,8); cr=t.ramp(t.add('TexVoronoi',{'Vector':t.add('VectorMath',{0:t.map(v,(1.1,1.1,1.1)),1:t.add('VectorMath',{0:t.add('TexNoise',{'Vector':v,'Scale':3,'Detail':6}).outputs[1],3:.5},operation='SCALE').outputs[0]},operation='ADD').outputs[0],'Scale':1},feature='DISTANCE_TO_EDGE').outputs[0],[(.002,1.0),(.009,0.0)]); pr=t.ramp(t.noise(v,1.1,3),[(.5,0.0),(.56,1.0)]); cr=M(t,'MULTIPLY',cr,pr); col=t.mix(cr,col,'#101010')
    t.pbr(col,M(t,'ADD',.74,M(t,'MULTIPLY',cc,.15)),0,t.bump(M(t,'SUBTRACT',t.ramp(st,[(.1,1.0),(.55,0.0)]),M(t,'MULTIPLY',cr,3)),.7,.006)); return t.m
def brickw(n,w,h,c1,c2,mo,ms,rough=.85,dist=.01,off=.5,crack=0):
    t,v,x=base(n); b=t.add('TexBrick',{'Vector':v,'Color1':c1,'Color2':c2,'Mortar':mo,'Scale':1.0,'Mortar Size':ms,'Mortar Smooth':.25,'Bias':0,'Brick Width':w,'Row Height':h},offset=off,squash=1.0); col=var(t,v,b.outputs[0],18,.74,1.12,8); col=var(t,v,col,1.7,.85,1.08); t.pbr(col,rough,0,t.bump(M(t,'ADD',M(t,'MULTIPLY',b.outputs[1],-1.6),M(t,'MULTIPLY',t.noise(v,70,7,.7),.5)),.7,dist)); return t.m
def concrete(n,a,b,sc=1,agg=.5):
    t,v,x=base(n); k=t.noise(v,2.4*sc,9,.68); st=t.ramp(t.noise(t.map(v,(11,1.1,1.1)),1,6,.65),[(.52,0.0),(.8,.5)]); col=t.mix(t.ramp(k,[(.32,0.0),(.7,1.0)]),a,b); col=t.mix(st,col,'#6b5f52'); f=t.noise(v,90*sc,6,.7); col=t.mix(1,col,t.ramp(f,[(.25,.82),(.75,1.08)]),'MULTIPLY'); hole=t.ramp(t.add('TexVoronoi',{'Vector':v,'Scale':26*sc}).outputs[0],[(.06,1.0),(.10,0.0)]); t.pbr(col,.9,0,t.bump(M(t,'SUBTRACT',M(t,'MULTIPLY',f,agg),M(t,'MULTIPLY',hole,.7)),.55,.006)); return t.m
def grass(n):
    t,v,x=base(n); k=t.noise(v,2.2,8,.65); f=t.noise(t.map(v,(70,26,26),rot=(0,0,.6)),1,7,.7); f2=t.noise(t.map(v,(26,80,26),rot=(0,0,-.4)),1,6,.7); h=M(t,'MAXIMUM',f,f2); col=t.mix(t.ramp(h,[(.38,0.0),(.72,1.0)]),'#1c3409','#7ea336'); col=t.mix(t.ramp(k,[(.55,0.0),(.72,.5)]),col,'#8a7a3a'); t.pbr(col,.9,0,t.bump(h,1,.02)); return t.m
def wallp(n):                # обои: полоса и ромбики
    t,v,x=base(n); s=t.ramp(M(t,'ADD',M(t,'MULTIPLY',M(t,'SINE',M(t,'MULTIPLY',x[0],TAU*6.6667)),.5),.5),[(.48,0.0),(.52,1.0)]); fx=M(t,'ABSOLUTE',M(t,'SUBTRACT',M(t,'FRACT',M(t,'MULTIPLY',x[0],6.6667)),.25)); fy=M(t,'ABSOLUTE',M(t,'SUBTRACT',M(t,'FRACT',M(t,'MULTIPLY',x[1],6.6667)),.5)); di=t.ramp(M(t,'ADD',M(t,'MULTIPLY',fx,1.6),fy),[(.12,1.0),(.14,0.0)]); col=t.mix(s,'#6f9db0','#7fadbd'); col=t.mix(M(t,'MULTIPLY',di,.7),col,'#e9dfc4'); col=var(t,v,col,1.6,.9,1.05); t.pbr(col,.8,0,t.bump(M(t,'ADD',M(t,'MULTIPLY',t.noise(v,160,4),.6),M(t,'MULTIPLY',di,.5)),.4,.002)); return t.m
def parquet(n):
    t,v,x=base(n); b=t.add('TexBrick',{'Vector':v,'Color1':'#8a5026','Color2':'#c08347','Mortar':'#24120a','Scale':1.0,'Mortar Size':.0012,'Mortar Smooth':.1,'Bias':0,'Brick Width':.30,'Row Height':.06},offset=.37,squash=1.0); g=t.noise(t.map(v,(3.5,70,70)),1,8,.65,.4); col=t.mix(1,b.outputs[0],t.ramp(g,[(.3,.62),(.65,1.12)]),'MULTIPLY'); t.pbr(col,M(t,'ADD',.2,M(t,'MULTIPLY',t.noise(v,5,6,.7),.28)),0,t.bump(M(t,'SUBTRACT',M(t,'MULTIPLY',g,.25),b.outputs[1]),.35,.003)); return t.m
def carpet(n):               # ковёр с узором, UV 0..1
    t=NT(n); v=t.coord('UV'); x=t.add('SeparateXYZ',{0:v}).outputs; ax=M(t,'ABSOLUTE',M(t,'SUBTRACT',x[0],.5)); ay=M(t,'ABSOLUTE',M(t,'SUBTRACT',x[1],.5)); m=M(t,'MAXIMUM',ax,ay); d=M(t,'ADD',ax,ay); w=M(t,'ADD',M(t,'MULTIPLY',M(t,'SINE',M(t,'MULTIPLY',d,TAU*11)),.5),.5); col=t.mix(t.ramp(w,[(.45,0.0),(.55,1.0)]),'#8e1f1c','#b5472a'); dd=M(t,'ADD',M(t,'MULTIPLY',M(t,'MULTIPLY',M(t,'SINE',M(t,'MULTIPLY',x[0],TAU*12)),M(t,'SINE',M(t,'MULTIPLY',x[1],TAU*12))),.5),.5); col=t.mix(t.ramp(dd,[(.86,0.0),(.9,1.0)]),col,'#e8c884'); b1=t.ramp(M(t,'ABSOLUTE',M(t,'SUBTRACT',m,.40)),[(.035,1.0),(.04,0.0)]); z=M(t,'ADD',M(t,'MULTIPLY',M(t,'SINE',M(t,'MULTIPLY',M(t,'ADD',x[0],x[1]),TAU*18)),.5),.5); col=t.mix(b1,col,t.mix(t.ramp(z,[(.45,0.0),(.55,1.0)]),'#1e2c4c','#d8b46a')); b2=t.ramp(M(t,'ABSOLUTE',M(t,'SUBTRACT',m,.355)),[(.006,1.0),(.008,0.0)]); col=t.mix(b2,col,'#f0e2c0'); pile=t.noise(v,240,4,.7); col=t.mix(1,col,t.ramp(pile,[(.25,.6),(.75,1.15)]),'MULTIPLY'); t.pbr(col,.96,0,t.bump(pile,1,.004)); return t.m
def bark(n):
    t,v,x=base(n); g=t.noise(t.map(v,(22,3.2,22)),1,9,.7,.8); t.pbr(t.mix(t.ramp(g,[(.3,0.0),(.65,1.0)]),'#20160f','#7a6650'),.92,0,t.bump(g,1,.02)); return t.m
def strap(n,col):
    t,v,x=base(n); w=weave(t,x[0],x[1],150); r=M(t,'SINE',M(t,'MULTIPLY',x[0],TAU*60)); t.pbr(var(t,v,col,9,.75,1.1),.7,0,t.bump(M(t,'ADD',w,M(t,'MULTIPLY',r,.5)),.7,.003)); return t.m
def carp(n,col):             # автоэмаль с пылью
    t,v,x=base(n); d=t.ramp(t.noise(v,3,8,.7),[(.45,0.0),(.8,.25)]); t.pbr(t.mix(d,col,'#a79a86'),M(t,'ADD',.16,M(t,'MULTIPLY',d,1.2)),0); return t.m
def track(n):
    t,v,x=base(n); vo=t.add('TexVoronoi',{'Vector':v,'Scale':150}); cc=t.add('SeparateColor',{0:vo.outputs[1]}).outputs[0]; col=var(t,v,t.mix(cc,'#8e3420','#c4583a'),2,.82,1.1,8); t.pbr(col,.92,0,t.bump(t.ramp(vo.outputs[0],[(.1,1.0),(.55,0.0)]),.6,.004)); return t.m
def denim(n): return cotton(n,'#33507c',170,.8)
TL=dict(pine=(pine('pine','#a8682f','#dca25e'),.6,0),pined=(pine('pined','#5a2f16','#9a5a2c'),.6,0),tick=(ticking('tick'),.5,0),quilt=(quilt('quilt'),1.0,1),pj=(plaid('pj'),.208,1),pilw=(cotton('pilw','#f3ecdc'),.5,0),sheet=(cotton('sheet','#dfe6ee'),.5,0),por=(plast('por','#e0561a'),.3,0),pbk=(plast('pbk','#1d1e22',.5),.3,0),pgr=(plast('pgr','#b9b4a8',.45),.3,0),rub=(rubber('rub'),.3,0),
 asph=(asphalt('asph'),1.6,0),pav=(brickw('pav',.2,.1,'#8d7f74','#a39a90','#3b352f',.004),1.0,0),curb=(concrete('curb','#8f8a82','#b8b2a6',2),.8,0),panel=(concrete('panel','#b9ad97','#d8cdb6',.7,.8),1.6,0),panel2=(brickw('panel2',.125,.0625,'#a5533a','#bd6a48','#c9bfae',.004,.88,.008),1.0,0),plas=(concrete('plas','#dcc58d','#ecdcae',.8,.7),1.6,0),grass=(grass('grass'),1.4,0),wallp=(wallp('wallp'),.6,0),parq=(parquet('parq'),1.2,0),carpet=(carpet('carpet'),1,1),bark=(bark('bark'),.5,0),strap=(strap('strap','#c8361f'),.2,0),rope=(strap('rope','#c9a266'),.2,0),
 carR=(carp('carR','#a51f1a'),1,0),carW=(carp('carW','#d8d6cf'),1,0),carG=(carp('carG','#3f6f6a'),1,0),denim=(denim('denim'),.4,0),zinc=(m_metal('zinc','#a9adb0','#7f8487',.36),.5,1),navy=(cotton('navy','#1f2c55',200,.8),.3,0),tred=(cotton('tred','#b8261d',200,1),.4,0),track=(track('track'),1.2,0),suit=(cotton('suit','#23407e',300,.7),.3,0))
for n,(m,sz,uvm) in TL.items():
    if ONLY and n not in ONLY: continue
    R=2048 if n in ('asph','quilt','pav') else 1024; w=sz; o=obj('T',[(0,0,0),(w,0,0),(w,w,0),(0,w,0)],[(0,1,2,3)],m,[(0,0),(w,0),(w,w),(0,w)],smooth=False); u=o.data.uv_layers.new(name='BK'); u.data.foreach_set('uv',[0,0,1,0,1,1,0,1]); o.data.uv_layers.active=u; o.data.uv_layers['UVMap'].active_render=True
    bpy.context.view_layer.update()
    o.select_set(True); bpy.context.view_layer.objects.active=o; t=m.node_tree; nd=t.nodes.new('ShaderNodeTexImage'); t.nodes.active=nd; nd.select=True
    for q in t.nodes:
        if q.type=='BSDF_PRINCIPLED': q.inputs['Metallic'].default_value=0
    for k,ty,sp in (('a','DIFFUSE',4),('r','ROUGHNESS',2),('n','NORMAL',4)):
        img=D.images.new(n+k,R,R,float_buffer=True); img.colorspace_settings.name='Non-Color'; nd.image=img; c.samples=sp
        for _ in range(3):
            bpy.ops.object.bake(type=ty,uv_layer='BK',margin=0,use_clear=True,**(dict(pass_filter={'COLOR'}) if k=='a' else {})); a=np.empty(R*R*4,'f'); img.pixels.foreach_get(a); a=a.reshape(R,R,4)[::-1,:,:3]
            if a.max()>.01: break
        Image.fromarray(enc(a) if k=='a' else (np.clip(a,0,1)*255+.5).astype('uint8')).save(f'{OUT}/t_{n}_{k}.png'); D.images.remove(img)
    D.objects.remove(o); print(n,round(time.time()-T0),flush=True)
print('ГОТОВО',flush=True)
