"""Инструменты: геометрия из numpy, процедурные PBR-материалы, обводка, голограмма."""
import bpy, math, numpy as np
from mathutils import Vector, Matrix, noise
rng=np.random.default_rng(11)
D=bpy.data; TAU=math.tau

def link(o,parent=None):
    bpy.context.scene.collection.objects.link(o)
    if parent: o.parent=parent
    return o
def obj(name,verts,faces,mat=None,uv=None,smooth=True,parent=None,sub=0,bevel=0):
    m=D.meshes.new(name); m.from_pydata([tuple(map(float,v)) for v in verts],[],[tuple(int(i) for i in f) for f in faces])
    if uv is not None:
        l=m.uv_layers.new(name='UVMap'); uv=np.asarray(uv,float); idx=np.empty(len(m.loops),int); m.loops.foreach_get('vertex_index',idx); l.data.foreach_set('uv',uv[idx].ravel())
    if smooth: m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
    if mat: m.materials.append(mat)
    m.update(); o=link(D.objects.new(name,m),parent)
    if bevel: b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=2; b.limit_method='ANGLE'
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=sub; s.render_levels=sub
    return o
def empty(name,loc=(0,0,0),parent=None):
    o=D.objects.new(name,None); o.location=loc; return link(o,parent)
def grid_faces(nu,nv,closed_u=True):
    f=[]
    for j in range(nv-1):
        for i in range(nu if closed_u else nu-1):
            a=j*nu+i; b=j*nu+(i+1)%nu; f.append((a,b,b+nu,a+nu))
    return f
def box(name,size,loc=(0,0,0),rot=(0,0,0),mat=None,parent=None,bevel=.006,jit=0):
    x,y,z=[s/2 for s in size]; v=np.array([(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)],float)
    if jit: v+=rng.normal(0,jit,v.shape)
    o=obj(name,v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],mat,smooth=False,parent=parent,bevel=bevel); o.location=loc; o.rotation_euler=rot; return o
def lathe(name,prof,mat=None,seg=64,parent=None,sx=1,sy=1,loc=(0,0,0),fn=None,close=False):
    P=list(prof)+([prof[0]] if close else []); v=[];uv=[]
    for j,(r,z) in enumerate(P):
        for i in range(seg):
            a=TAU*i/seg; q=[r*math.cos(a)*sx,r*math.sin(a)*sy,z]
            if fn: q=fn(q,a,j/(len(P)-1))
            v.append(q); uv.append((i/seg,j/(len(P)-1)))
    o=obj(name,v,grid_faces(seg,len(P)),mat,uv,parent=parent); o.location=loc; return o
def bez(pts,n):
    """Катмулл-Ром через точки"""
    P=[np.array(p,float) for p in pts]; P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; out=[]; k=len(P)-3
    for s in range(n):
        u=s/(n-1)*k; i=min(int(u),k-1); t=u-i; a,b,c,d=P[i:i+4]
        out.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return np.array(out)
def loft(name,pts,rad,mat=None,seg=24,n=40,parent=None,fold=0,ff=9,cap=True,seed=0,flat=1):
    """Трубка переменного радиуса вдоль кривой; fold — глубина складок"""
    C=bez(pts,n); R=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(rad)),rad); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]
    N=np.cross(T[0],(0,0,1.0)); N=N if np.linalg.norm(N)>.05 else np.cross(T[0],(0,1.0,0)); N/=np.linalg.norm(N); v=[];uv=[]; L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]
    for j in range(n):
        N=N-T[j]*N.dot(T[j]); N/=np.linalg.norm(N); B=np.cross(T[j],N)
        for i in range(seg):
            a=TAU*i/seg; r=R[j]
            if fold: r+=fold*(noise.noise(Vector((math.cos(a)*1.3+seed,math.sin(a)*1.3,L[j]*ff*4)))+.6*math.sin(L[j]*ff*TAU+2.2*math.sin(a+seed)))*min(1,j/3,(n-1-j)/3)
            v.append(C[j]+N*math.cos(a)*r+B*math.sin(a)*r*flat); uv.append((i/seg,L[j]))
    f=grid_faces(seg,n)
    if cap: f+=[tuple(range(seg))[::-1],tuple((n-1)*seg+i for i in range(seg))]
    return obj(name,v,f,mat,uv,parent=parent)
def tubes(name,paths,r,mat,parent=None,seg=5,n=6,taper=True):
    """Много тонких прядей одним мешем"""
    V=[];F=[]
    for p in paths:
        C=bez(p,n); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; N=np.cross(T[0],(.3,.2,.9)); N/=np.linalg.norm(N); o=len(V)
        for j in range(n):
            N=N-T[j]*N.dot(T[j]); N/=np.linalg.norm(N); B=np.cross(T[j],N); q=r*((1-(j/(n-1))**2*.85) if taper else 1)
            for i in range(seg): a=TAU*i/seg; V.append(C[j]+(N*math.cos(a)+B*math.sin(a))*q)
        F+=[tuple(o+i for i in f) for f in grid_faces(seg,n)]
    return obj(name,V,F,mat,parent=parent)
def blob(name,parts,mat=None,parent=None,vox=.008,smooth=8):
    """Органика: набор эллипсоидов/капсул -> воксельный ремеш -> сглаживание. part: (центр,радиусы[,поворот]) или ('c',a,b,ra,rb)"""
    V=[];F=[]
    def ell(M,s=20):
        o=len(V)
        for j in range(s//2+1):
            p=math.pi*j/(s//2)
            for i in range(s): a=TAU*i/s; V.append(M@Vector((math.sin(p)*math.cos(a),math.sin(p)*math.sin(a),math.cos(p))))
        F.extend(tuple(o+i for i in f)[::-1] for f in grid_faces(s,s//2+1))
    for p in parts:
        if p[0]=='c':
            a,b=Vector(p[1]),Vector(p[2]); n=max(2,int((b-a).length/(min(p[3],p[4])*.35))+1)
            for k in range(n+1): t=k/n; r=p[3]+(p[4]-p[3])*t; ell(Matrix.Translation(a.lerp(b,t))@Matrix.Scale(r,4),12)
        else:
            R=p[2] if len(p)>2 else (0,0,0); from mathutils import Euler
            ell(Matrix.Translation(Vector(p[0]))@Euler(R).to_matrix().to_4x4()@Matrix.Diagonal((*p[1],1)))
    o=obj(name,V,F,None,parent=None); r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=vox; s=o.modifiers.new('s','SMOOTH'); s.iterations=smooth; s.factor=.5
    return bake(o,mat,parent)
def bake(o,mat=None,parent=None):
    dg=bpy.context.evaluated_depsgraph_get(); m=D.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=m; m.materials.clear()
    if mat: m.materials.append(mat)
    m.polygons.foreach_set('use_smooth',[True]*len(m.polygons)); 
    if parent: o.parent=parent
    return o
def cards(name,P,Nrm,size,mat,shape,parent=None,up=None,var=None):
    """Тысячи листьев/травинок одним мешем. shape: (verts Nx3, faces) в локальных осях; up — направление роста"""
    S,Fs=shape; S=np.array(S,float); n=len(P); P=np.asarray(P,float); Z=np.asarray(up,float); Z/=np.linalg.norm(Z,axis=1)[:,None]; Y=np.asarray(Nrm,float); Y=Y-Z*(Y*Z).sum(1)[:,None]; Y/=np.linalg.norm(Y,axis=1)[:,None]+1e-9; X=np.cross(Z,Y); s=np.broadcast_to(np.asarray(size,float),(n,))
    V=P[:,None]+s[:,None,None]*(X[:,None]*S[None,:,0:1]+Y[:,None]*S[None,:,1:2]+Z[:,None]*S[None,:,2:3]); k=len(S); F=[tuple(o*k+i for i in f) for o in range(n) for f in Fs]
    v=np.repeat(rng.random(n) if var is None else var,k); uv=np.c_[v,np.tile(S[:,2],n)]
    return obj(name,V.reshape(-1,3),F,mat,uv,parent=parent)

# ---------- материалы
class NT:
    def __init__(s,name):
        s.m=D.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.n=s.t.nodes; s.n.clear(); s.out=s.n.new('ShaderNodeOutputMaterial')
    def add(s,typ,inp=None,**kw):
        n=s.n.new('ShaderNode'+typ)
        for k,v in kw.items(): setattr(n,k,v)
        for k,v in (inp or {}).items(): s.set(n,k,v)
        return n
    def set(s,n,k,v):
        i=n.inputs[k]
        if hasattr(v,'bl_idname') and 'Node' in v.bl_idname and not hasattr(v,'is_output'): v=v.outputs[0]
        if hasattr(v,'is_output'): s.t.links.new(v,i)
        else:
            if isinstance(v,str): v=hexc(v)
            i.default_value=v
    def coord(s,k='Object'): return s.add('TexCoord').outputs[k]
    def map(s,v,scale=(1,1,1),loc=(0,0,0),rot=(0,0,0)): return s.add('Mapping',{'Vector':v,'Scale':scale,'Location':loc,'Rotation':rot}).outputs[0]
    def noise(s,v,sc,det=4,rough=.55,dist=0): return s.add('TexNoise',{'Vector':v,'Scale':sc,'Detail':det,'Roughness':rough,'Distortion':dist}).outputs[0]
    def ramp(s,f,stops):
        n=s.add('ValToRGB',{0:f}); e=n.color_ramp.elements
        while len(e)<len(stops): e.new(.5)
        for i,(p,c) in enumerate(stops): e[i].position=p; e[i].color=hexc(c) if isinstance(c,str) else (c,c,c,1)
        return n.outputs[0]
    def math(s,op,a,b=0,c=0): return s.add('Math',{0:a,1:b,2:c},operation=op).outputs[0]
    def mix(s,f,a,b,mode='MIX'):
        n=s.add('Mix',data_type='RGBA',blend_type=mode); s.set(n,0,f); s.set(n,6,a); s.set(n,7,b); return n.outputs[2]
    def bump(s,h,st=.4,dist=.01,nrm=None):
        d={'Height':h,'Strength':st,'Distance':dist}
        if nrm is not None: d['Normal']=nrm
        return s.add('Bump',d).outputs[0]
    def pbr(s,color,rough=.6,metal=0,normal=None,**kw):
        d={'Base Color':color,'Roughness':rough,'Metallic':metal}; 
        if normal is not None: d['Normal']=normal
        d.update(kw); b=s.add('BsdfPrincipled',d); s.t.links.new(b.outputs[0],s.out.inputs[0]); return b
def lin(c): return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
def hexc(h): h=h.lstrip('#'); return tuple(lin(int(h[i:i+2],16)/255) for i in (0,2,4))+(1,)

def m_plain(name,c,rough=.5,metal=0,bump=.15,sc=60,**kw):
    t=NT(name); v=t.coord(); n=t.noise(v,sc,5); d=t.ramp(t.noise(v,sc*.13,5),[(.3,.72),(.7,1.12)]); t.pbr(t.mix(1,c,d,'MULTIPLY'),t.math('ADD',t.math('MULTIPLY',n,.25),rough-.12),metal,t.bump(n,bump,.004),**kw); return t.m
def m_wood(name,dark,light,paint=None,axis=2,peel=.5,sc=1,moss=0):
    """Доска: волокна, трещины, сучки, облезлая краска с рельефной кромкой"""
    t=NT(name); inf=t.add('ObjectInfo'); v=t.add('VectorMath',{0:t.coord(),1:t.add('CombineXYZ',{0:t.math('MULTIPLY',inf.outputs['Random'],37),1:t.math('MULTIPLY',inf.outputs['Random'],11),2:t.math('MULTIPLY',inf.outputs['Random'],23)}).outputs[0]},operation='ADD').outputs[0]
    s=[26*sc]*3; s[axis]=1.5*sc; g=t.noise(t.map(v,s),1,8,.68,.5); s2=[120*sc]*3; s2[axis]=3*sc; fine=t.noise(t.map(v,s2),1,3); big=t.noise(v,3.5*sc,4)
    col=t.ramp(g,[(.28,dark),(.5,light),(.72,dark)]); col=t.mix(t.math('MULTIPLY',fine,.55),col,dark); crack=t.ramp(g,[(.30,0.0),(.37,1.0)]); col=t.mix(1,col,crack if False else t.ramp(g,[(.27,.18),(.36,1.0)]),'MULTIPLY'); col=t.mix(1,col,t.ramp(inf.outputs['Random'],[(0,.72),(1,1.15)]),'MULTIPLY')
    h=t.math('ADD',t.math('MULTIPLY',g,.8),t.math('MULTIPLY',fine,.25)); rough=.78
    if paint:
        s3=[9*sc]*3; s3[axis]=1.8*sc; pn=t.math('ADD',t.math('MULTIPLY',t.noise(t.map(v,s3),1,9,.72,.6),.7),t.math('MULTIPLY',g,.3)); mask=t.ramp(pn,[(peel-.012,0.0),(peel+.012,1.0)]); pc=t.mix(t.math('MULTIPLY',big,.8),paint,t.mix(.45,paint,'#1c3a38')); edge=t.ramp(pn,[(peel-.05,1.0),(peel-.005,.35),(peel+.01,1.0)])
        col=t.mix(1,t.mix(mask,col,pc),edge,'MULTIPLY'); h=t.math('ADD',h,t.math('MULTIPLY',mask,.7))
    if moss: mm=t.ramp(t.math('ADD',t.noise(v,16,8,.7),t.math('MULTIPLY',t.add('SeparateXYZ',{0:t.add('NewGeometry').outputs['Normal']}).outputs[2],.18)),[(.66-moss*.2,0.0),(.72-moss*.2,1.0)]); col=t.mix(mm,col,t.mix(fine,'#3d4a12','#8a9a2c')); h=t.math('ADD',h,t.math('MULTIPLY',mm,t.noise(v,140,3)))
    t.pbr(col,rough,0,t.bump(h,.75,.012)); return t.m
def m_enamel(name='enamel'):
    """Старая чугунная ванна: эмаль, сколы до чугуна, ржавые потёки"""
    t=NT(name); v=t.coord(); chip=t.math('ADD',t.noise(v,7,9,.66,.3),t.math('MULTIPLY',t.noise(v,1.7,2),.22)); mask=t.ramp(chip,[(.735,1.0),(.745,0.0)]); halo=t.ramp(chip,[(.66,0.0),(.745,1.0)])
    st=t.noise(t.map(v,(14,14,1.1)),1,5,.6); rust=t.math('MULTIPLY',t.ramp(st,[(.56,0.0),(.76,1.0)]),.55); base=t.mix(t.ramp(t.noise(v,2.2,6),[(.35,0.0),(.75,.55)]),'#f3efe4','#cfc6b0'); col=t.mix(rust,base,'#9a5a26'); col=t.mix(t.math('MULTIPLY',halo,.75),col,'#a4602c'); iron=t.mix(t.noise(v,40,5),'#1d1815','#6b3416'); col=t.mix(mask,iron,col)
    rough=t.mix(mask,(.75,.75,.75,1),t.mix(t.noise(v,5,5),(.08,.08,.08,1),(.32,.32,.32,1))); t.pbr(col,rough,0,t.bump(t.math('ADD',t.math('MULTIPLY',mask,1.0),t.math('MULTIPLY',t.noise(v,9,3),.12)),.6,.006),**{'Coat Weight':.35,'Coat Roughness':.06}); return t.m
def m_metal(name,c,c2,rough=.32,brush=(1,1,1),wear=.55):
    t=NT(name); v=t.coord(); b=t.noise(t.map(v,tuple(60*q for q in brush)),1,4); pat=t.ramp(t.noise(v,6,8,.68),[(wear-.12,0.0),(wear+.12,1.0)]); scr=t.ramp(t.noise(t.map(v,(3,60,60),rot=(.4,.7,.3)),1,2),[(.66,0.0),(.7,1.0)]); col=t.mix(pat,c,c2); col=t.mix(t.math('MULTIPLY',scr,.4),col,'#fff0d8')
    t.pbr(col,t.math('ADD',t.math('MULTIPLY',b,.22),t.math('ADD',t.math('MULTIPLY',pat,.25),rough-.12)),1,t.bump(t.math('ADD',t.math('MULTIPLY',b,.3),t.math('MULTIPLY',pat,.4)),.3,.004)); return t.m
def m_skin(name,c='#e2a57c',red='#c9604a'):
    t=NT(name); v=t.coord(); mott=t.noise(v,14,6); col=t.mix(t.ramp(mott,[(.4,0.0),(.75,.45)]),c,red); pores=t.add('TexVoronoi',{'Vector':v,'Scale':260}).outputs[0]
    t.pbr(col,t.math('ADD',t.math('MULTIPLY',t.noise(v,30,4),.2),.36),0,t.bump(t.math('ADD',t.math('MULTIPLY',pores,.5),t.math('MULTIPLY',t.noise(v,45,4),.5)),.16,.003),**{'Subsurface Weight':.22,'Subsurface Radius':(.05,.018,.009),'Subsurface Scale':.6,'Coat Weight':.05}); return t.m
def m_knit(name,stripes=None,plain='#1f4a9e',dens=230):
    """Трикотаж: петли по UV; stripes=(цвет1,цвет2,период в метрах)"""
    t=NT(name); uv=t.add('SeparateXYZ',{0:t.coord('UV')}); U,W=uv.outputs[0],uv.outputs[1]; v=t.coord()
    if stripes: a,b,p=stripes; s=t.math('SINE',t.math('MULTIPLY',W,TAU/p)); col=t.mix(t.ramp(t.math('ADD',t.math('MULTIPLY',s,.5),.5),[(.52,0.0),(.56,1.0)]),a,b)
    else: col=t.mix(0,plain,plain)
    rib=t.math('SINE',t.math('MULTIPLY',U,TAU*60)); row=t.math('SINE',t.math('ADD',t.math('MULTIPLY',W,TAU*dens),t.math('MULTIPLY',rib,1.2))); h=t.math('ADD',t.math('MULTIPLY',rib,.5),t.math('MULTIPLY',row,.35)); fz=t.noise(v,220,3); col=t.mix(1,col,t.ramp(t.math('ADD',t.math('MULTIPLY',h,.35),.5),[(.1,.62),(.8,1.08)]),'MULTIPLY'); col=t.mix(1,col,t.ramp(t.noise(v,9,5),[(.3,.78),(.7,1.08)]),'MULTIPLY')
    t.pbr(col,.86,0,t.bump(t.math('ADD',h,t.math('MULTIPLY',fz,.8)),.5,.0025),**{'Sheen Weight':.5,'Sheen Roughness':.45}); return t.m
def m_leaf(name,a,b,trans=.45):
    """Лист: просвечивает на солнце; оттенок — из UV.x"""
    t=NT(name); uv=t.add('SeparateXYZ',{0:t.coord('UV')}).outputs; col=t.mix(uv[0],a,b); vein=t.ramp(t.noise(t.coord(),90,2),[(.3,.8),(.7,1.1)]); col=t.mix(1,col,vein,'MULTIPLY'); p=t.add('BsdfPrincipled',{'Base Color':col,'Roughness':.42}); tr=t.add('BsdfTranslucent',{'Color':t.mix(.35,col,'#d9e84a')}); m=t.add('MixShader',{0:trans,1:p.outputs[0],2:tr.outputs[0]}); t.t.links.new(m.outputs[0],t.out.inputs[0]); return t.m
def m_emit(name,c,st): t=NT(name); e=t.add('Emission',{'Color':c,'Strength':st}); t.t.links.new(e.outputs[0],t.out.inputs[0]); return t.m
INK=None
def ink(o,w=.0045):
    """Контур: вывернутая оболочка, видна только камере"""
    global INK
    if INK is None:
        t=NT('INK'); g=t.add('NewGeometry'); e=t.add('Emission',{'Color':'#170d0a','Strength':1}); m=t.add('MixShader',{0:g.outputs['Backfacing'],1:e.outputs[0],2:t.add('BsdfTransparent').outputs[0]}); t.t.links.new(m.outputs[0],t.out.inputs[0]); INK=t.m
    c=o.copy(); c.name=o.name+'_ink'; link(c); c.parent=o; c.matrix_parent_inverse.identity(); c.location=(0,0,0); c.rotation_euler=(0,0,0); c.scale=(1,1,1); c.animation_data_clear()
    c.data=o.data.copy(); c.data.materials.clear(); c.data.materials.append(INK); d=c.modifiers.new('d','DISPLACE'); d.strength=w; d.mid_level=0; c.data.flip_normals(); d.strength=-w
    for k in ('diffuse','glossy','transmission','shadow','volume_scatter'): setattr(c,'visible_'+k,False)
    return c
