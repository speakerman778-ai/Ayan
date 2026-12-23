"""Управдом Аркадий: python arkady.py ВЫХОД"""
import sys, os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../krovat'); from blib import *
OUT=sys.argv[1]; r_=np.random.default_rng(11); SK=m('skin'); HD=empty('HEAD')
# голова: крепкий мужик, круглые щёки, мясистый нос, широкий подбородок
hd=blob('head',[((0,.006,.170),(.134,.136,.128)),((0,-.004,.115),(.140,.128,.104)),((0,-.014,.066),(.126,.118,.078)),((0,-.030,.036),(.090,.092,.050)),((0,-.128,.112),(.022,.026,.034)),((0,-.146,.094),(.0285,.0300,.0245)),((-.019,-.134,.088),(.0150,.0165,.0135)),((.019,-.134,.088),(.0150,.0165,.0135)),('c',(0,.010,-.06),(0,.006,.05),.052,.058)],SK,HD,.0036,40)
def ear(s):
    P=[((s*.142,.018,.112),(.011,.028,.040)),((s*.151,.004,.080),(.010,.013,.016))]; rim=[(s*(.153+.006*math.sin(k/9*math.pi)),.014-.029*math.cos(a)*(1 if math.cos(a)>0 else .95),.116+.038*math.sin(a)) for k,a in enumerate(np.radians(np.linspace(-15,235,10)))]
    for a,b in zip(rim,rim[1:]): P.append(('c',a,b,.0066,.0066))
    P.append(((s*.153,-.008,.104),(.005,.0055,.008))); return blob('ear',P,SK,HD,.0022,4)
ears=[ear(s) for s in (-1,1)]
bvh=BVHTree.FromPolygons([v.co for v in hd.data.vertices],[p.vertices for p in hd.data.polygons])
def face(x,z,off=0): h=bvh.ray_cast(Vector((x,-.5,z)),Vector((0,1,0))); return h[0]+h[1]*off,h[1]
HC=[hx(q) for q in ('#7a2e0c','#c4581c','#e08a3a')]
def col(k,co):
    if k=='hair':
        n=np.array([noise.noise(Vector((x*38,y*38,z*14))) for x,y,z in co]); n2=np.array([noise.noise(Vector((x*170,y*170,z*40))) for x,y,z in co]); w=np.clip(.5+n*.7+n2*.5,0,1)[:,None]; return HC[0]*(1-w)+HC[2]*w*.85
    if k!='skin': return COL(k,co)
    c=np.repeat(hx('#e2a27c')[None],len(co),0); mix=lambda c,h,w: c+(hx(h)-c)*np.clip(w,0,1)[:,None]; g=lambda p,s: np.exp(-(((co-np.array(p))**2).sum(1))/(2*s*s))
    for s in (-1,1): c=mix(c,'#d8604a',g((s*.082,-.094,.086),.021)*.38); c=mix(c,'#d0604e',g((s*.158,.0,.112),.03)*.42); c=mix(c,'#8f3f2c',g((s*.149,.004,.108),.0085)*.75); c=mix(c,'#b87864',g((s*.052,-.12,.120),.013)*.35)
    c=mix(c,'#d4503c',g((0,-.170,.092),.022)*.50); fr=np.clip((-co[:,1]-.02)/.06,0,1)
    st=np.clip((.074-co[:,2])/.030,0,1)*np.clip((co[:,2]+.02)/.02,0,1)*np.clip((.05-co[:,1])/.05,0,1); n=np.array([noise.noise(Vector(q*420)) for q in co]); c=mix(c,'#a8603c',st*np.clip(.28+n*.7,0,.6)); return c
EYE=[];BROW=[]
e0=blob('ey',[((0,0,0),(.0205,.0100,.0290))],m('blk'),None,.002,1); g0=[blob('gl',[((.0060,-.0092,.0115),(.0060,.0024,.0072))],m('glint'),None,.001,1),blob('gl',[((-.0060,-.0090,-.0120),(.0031,.0018,.0036))],m('glint'),None,.0008,1)]
for s in (-1,1):
    p,n_=face(s*.056,.137,.001); EYE.append((p,n_.to_track_quat('-Y','Z').to_euler())); p,n_=face(s*.059,.184,.004); BROW.append((p,n_.to_track_quat('-Y','Z').to_euler()))
ld=tubes('lid',[[(-.024,-.003,.004),(-.010,-.007,-.006),(.010,-.007,-.006),(.024,-.003,.004)],[(-.024,-.003,.004),(-.029,-.003,.008)],[(.024,-.003,.004),(.029,-.003,.008)]],.003,m('hair'),None,7,12)
brs=[]
for s in (-1,1):
    q=[]
    for i in range(420): x=r_.uniform(-.031,.031); z=r_.uniform(-.0065,.0065)*(1-.45*abs(x)/.031)+.008*(1-(x/.031)**2); q.append([(x,-.001,z),(x+s*.007,-.010,z+.003),(x+s*.016,-.010,z+.004)])
    brs.append([tubes('brh',q,.0017,m('hair'),None,4,5),blob('brb',[('c',(-.030,.001,.001),(0,-.001,.009),.0062,.0078),('c',(0,-.001,.009),(.030,.001,.001),.0078,.0058)],m('hair'),None,.0018,2)])
mp,_=face(0,.036); ln=tubes('ml',[[(-.026,-.002,.002),(-.009,-.0055,-.002),(.009,-.0055,-.002),(.026,-.002,.002)]],.0026,m('mouth'),None,6,12)
# усы: пышные, концы закручены вверх
mu=[];mt=[]
for s in (-1,1):
    C=bez([Vector((s*.004,-.158,.066)),Vector((s*.030,-.158,.058)),Vector((s*.062,-.140,.050)),Vector((s*.092,-.118,.058)),Vector((s*.108,-.102,.082)),Vector((s*.102,-.104,.099))],40)
    C=[Vector(p) for p in C]; mu.append(blob('mu',[('c',C[i],C[i+3],.0165*(1-(i/39)**1.5)*(.72+.28*math.sin(min(1,i/9)*1.57))+.0022,.0165*(1-((i+3)/39)**1.5)+.0020) for i in range(0,37,3)],m('hair'),HD,.0026,4))
    for i in range(760):
        k=int(r_.integers(0,34)); w=.0180*(1-(k/39)**1.4)+.001; o_=Vector(r_.normal(0,1,3)).normalized()*w; o_.y=-abs(o_.y); e=min(39,k+int(r_.integers(5,12))); w2=(.0180*(1-(e/39)**1.4)+.0008)/w; mid=(k+e)//2; mt.append([C[k]+o_,C[mid]+o_*(1+w2)*.54,C[e]+o_*w2*r_.uniform(.6,1.2)])
M2=tubes('muh',mt,.0012,m('hair'),HD,3,6)
# виски и затылок под кепкой
hb=blob('hb',[((0,.048,.150),(.142,.106,.080)),((-.128,.012,.150),(.020,.034,.045)),((.128,.012,.150),(.020,.034,.045))],m('hair'),HD,.006,6); hv=BVHTree.FromPolygons([v.co for v in hb.data.vertices],[p.vertices for p in hb.data.polygons]); th=[]
for i in range(2600):
    a=r_.uniform(-2.2,2.2)+math.pi; d=Vector((math.sin(a),-math.cos(a),r_.uniform(-.5,.35))).normalized(); h=hv.ray_cast(Vector((0,.045,.15))+d*.6,-d)
    if h[0] is None or (h[0].y<.0 and abs(h[0].x)<.12): continue
    p,n_=h[0],h[1]; t=Vector((0,.25,-1)); t=(t-n_*t.dot(n_)).normalized(); L=r_.uniform(.020,.038); j=n_.cross(t)*r_.uniform(-.5,.5); th.append([p-n_*.002,p+(t+j)*L*.5+n_*.004,p+(t+j)*L+n_*r_.uniform(.001,.007)])
H2=tubes('hh',th,.0016,m('hair'),HD,3,5)
export('ahead',[hd,*ears,*mu,M2,hb,H2],HD,col=col); export('aeye',[e0,*g0],col=COL,ao=0); export('alid',[ld],ao=0,col=col); export('abrowL',brs[0],ao=0,col=col); export('abrowR',brs[1],ao=0,col=col); export('aline',[ln],ao=0)
META['aface']=dict(eye=[[Yv(p),rotm(e)] for p,e in EYE],brow=[[Yv(p),rotm(e)] for p,e in BROW],mouth=Yv(mp)); FX=np.linspace(-.066,.066,34); FZ=np.linspace(-.014,.086,26); META['afmap']=dict(x=[-.066*KK,.066*KK],y=[-.014*KK,.086*KK],n=[34,26],z=[round(-(bvh.ray_cast(Vector((x,-.5,z)),Vector((0,1,0)))[0] or Vector((0,-.03,0))).y*KK,5) for z in FZ for x in FX])
# кепка-восьмиклинка с пуговкой
cv=[];cf=[]; NA,NR=96,18
for j in range(NR+1):
    u=j/NR
    for i in range(NA):
        a=TAU*i/NA; seam=abs(math.sin(a*4)); R=(.152+.030*math.sin(min(1,u/.42)*math.pi*.5) if u<.42 else .182*max(0,math.cos((u-.42)/.58*1.5708))**.72+.0005); z=.226+.046*math.sin(min(1,u/.42)*1.5708)*1.0+(0 if u<.42 else .036*math.sin((u-.42)/.58*1.5708)); R*=1-.020*(1-seam)**6*(u>.10); fold=.0035*math.sin(a*11+u*5)*math.sin(u*3.14); cv.append((math.sin(a)*(R+fold)*1.0,.008-math.cos(a)*(R+fold)*(1.02 if math.cos(a)>0 else .98),z-(.016*max(0,math.cos(a))*u if u<.9 else .014*max(0,math.cos(a)))+.010*max(0,-math.cos(a))))
for j in range(NR):
    for i in range(NA): a=j*NA+i; b=j*NA+(i+1)%NA; cf.append((a,b,b+NA,a+NA))
cp=obj('cap',cv,cf,m('sockv'),parent=HD); q=cp.modifiers.new('s','SOLIDIFY'); q.thickness=.007; q.offset=0; cp=bake(cp,m('sockv'),HD); finish(cp,cell=0,ang=60)
vv=[];vf=[]
for i in range(41):
    a=(i/40*2-1)*1.05
    for j in range(9): k=j/8; R=.150+.062*k*max(0,math.cos(a*.98))**.6; vv.append((math.sin(a)*(.150+.020*k),.008-math.cos(a)*R-.0*k,.232-.020*k*k-.014*(math.sin(a)**2)*k+.004*math.cos(a)))
    if i<40: vf+=[(i*9+j,i*9+j+1,i*9+j+10,i*9+j+9) for j in range(8)]
vz=obj('viz',vv,vf,m('sockv'),parent=HD); q=vz.modifiers.new('s','SOLIDIFY'); q.thickness=.009; q.offset=0; q=vz.modifiers.new('u','SUBSURF'); q.levels=1; vz=bake(vz,m('sockv'),HD); finish(vz,cell=0,ang=70); bn=blob('bn',[((0,.008,.309),(.012,.012,.008))],m('sockv'),HD,.0018,3)
def capc(k,c):
    chk=lambda v,s: (np.abs(((v/s)%1)-.5)<.10).astype('f'); a=np.arctan2(c[:,0],-c[:,1]); q=np.repeat(hx('#5d6b4a')[None],len(c),0); w=np.maximum(chk(c[:,0],.040),chk(c[:,1],.040)); q=q+(hx('#c9b478')-q)*(w*.55)[:,None]; w=np.maximum(chk(c[:,0]+.02,.040),chk(c[:,1]+.02,.040)); return q+(hx('#8c3b24')-q)*(w*.45)[:,None]
export('acap',[cp,vz,bn],HD,col=capc,occ=[hd,hb])
# торс: рубашка, вязаная жилетка с ромбами, галстук
prof=[(0,.0,-.07),(0,.000,.03),(0,-.004,.13),(0,.008,.25),(0,.006,.335),(0,.002,.372)]; to=loft('torso',prof,[.140,.156,.152,.128,.096,.054],m('pilw'),80,70,None,fold=.0036,ff=5,flat=.86,seed=2)
tv=BVHTree.FromPolygons([v.co for v in to.data.vertices],[p.vertices for p in to.data.polygons]); fr=lambda x,z,o=0: (lambda h:h[0]+h[1]*o)(tv.ray_cast(Vector((x,-.6,z)),Vector((0,1,0))))
v=[];f=[]; NA,NZ_=120,44
for j in range(NZ_+1):
    z=-.074+.432*j/NZ_
    for i in range(NA):
        a=TAU*i/NA; d=Vector((math.sin(a),-math.cos(a),0)); h=tv.ray_cast(Vector((0,.004,z))+d*.5,-d); p=(h[0] if h[0] else Vector((0,0,z)))+d*(.0085+(.004 if j<3 else 0)); v.append(p)
def keep(i,j):
    p=(v[j*NA+i]+v[(j+1)*NA+(i+1)%NA])*.5; vn=.345-abs(p.x)*2.6 if p.y<0 else 9; arm=((p.y-.004)/.066)**2+((p.z-.288)/.078)**2<1 and abs(p.x)>.075
    return not (p.y<0 and p.z>.180+abs(p.x)*2.75) and not arm and p.z<.352
for j in range(NZ_):
    for i in range(NA):
        if keep(i,j): f.append((j*NA+i,j*NA+(i+1)%NA,(j+1)*NA+(i+1)%NA,(j+1)*NA+i))
ve=obj('vest',v,f,m('sockv')); b=bmesh.new(); b.from_mesh(ve.data); bmesh.ops.delete(b,geom=[q for q in b.verts if not q.link_faces],context='VERTS'); [bmesh.ops.smooth_vert(b,verts=[q for q in b.verts if q.is_boundary],factor=.5,use_axis_x=True,use_axis_y=True,use_axis_z=True) for _ in range(6)]; b.to_mesh(ve.data); b.free(); q=ve.modifiers.new('s','SOLIDIFY'); q.thickness=.010; q.offset=1; q=ve.modifiers.new('u','SUBSURF'); q.levels=1; ve=bake(ve,m('sockv')); finish(ve,cell=0,ang=70)
def vestc(k,c):
    if k!='sockv': return COL(k,c)
    a=np.arctan2(c[:,0],-c[:,1])*.15; q=np.repeat(hx('#d9962a')[None],len(c),0); u=(a/.062)%1-.5; w=((c[:,2]-.02)/.086)%1-.5; d=np.abs(u)+np.abs(w); q=np.where((d<.36)[:,None],hx('#a8331f'),q); q=np.where((np.abs(np.abs(u)-np.abs(w))<.035)[:,None],hx('#f3e6c4'),q); return np.where((c[:,2]<-.052)[:,None],hx('#7a3b1c'),q)
co=[]
for s in (-1,1):
    v=[];uv=[];f=[]
    for i in range(15):
        u=i/14; a=math.pi*(1-u*.93); b_=Vector((s*math.sin(a)*.058,-math.cos(a)*.052+.004,.380-.030*u**2)); w=.038+.030*u**3; out=Vector((s*math.sin(a),-math.cos(a),0)); tip=b_+out*(w*.72+.008)+Vector((s*.010*u,-.010*u,-w*.70)); top=b_+Vector((0,0,.010))
        for j,k in enumerate((0,.25,.55,1)): p=top.lerp(tip,k)+out*.012*math.sin(k*math.pi); v.append(p); uv.append((u*.2,k*.06))
        if i<14: f+=[(i*4+j,i*4+j+4,i*4+j+5,i*4+j+1) for j in range(3)]
    c_=obj('col',v,f,m('pilw'),uv); q=c_.modifiers.new('s','SOLIDIFY'); q.thickness=.007; q.offset=0; q=c_.modifiers.new('u','SUBSURF'); q.levels=2; co.append(bake(c_,m('pilw')))
tie=blob('tie',[((0,fr(0,.318).y-.014,.322),(.016,.012,.015)),*[((0,fr(0,z).y-.009,z),(.012+.010*k,.007,.012)) for k,z in zip(np.linspace(0,1,9),np.linspace(.302,.205,9))]],m('navy'),None,.0024,4)
nk=blob('nk',[('c',(0,.004,.30),(0,.004,.42),.052,.052),((0,-.02,.345),(.05,.046,.03))],SK,None,.005,4)
export('atorso',[to,ve,tie,*co],col=vestc,occ=[nk]); export('aneck',[nk],col=lambda k,c: np.repeat(hx('#dc9c78')[None],len(c),0),occ=[to,*co])
# кулак: пальцы плотно вокруг древка, кончики спрятаны в ладонь, большой палец поверх — просвета нет
GR=(0,-.066,-.0215); RR=.0190; P=[((0,-.026,.002),(.034,.038,.0200)),((.018,-.018,-.006),(.021,.028,.019)),('c',(0,.034,0),(0,-.008,0),.025,.027),((0,-.040,-.012),(.033,.018,.018))]; NL=[]
for k in range(4):
    x=(k-1.5)*.0180; L=[.94,1.0,.98,.90][k]; r0=.0118-.0006*abs(k-1.2); pts=[Vector((x,-.040,.004))]+[Vector((x,GR[1]+RR*math.cos(a),GR[2]+RR*math.sin(a))) for a in np.radians(np.linspace(108,-205*L,11))]
    for i in range(len(pts)-1): P.append(('c',pts[i],pts[i+1],r0-.0008*i/len(pts)*2,r0-.0008*(i+1)/len(pts)*2))
T=[(.026,-.018,-.008),(.036,-.040,-.030),(.022,-.066,-.0515),(.000,-.080,-.0500)]
for i in range(3): P.append(('c',Vector(T[i]),Vector(T[i+1]),.0138-.0008*i,.0130-.0008*i))
a,b_=Vector(T[2]),Vector(T[3]); t_=(b_-a).normalized(); o_=b_-Vector((b_.x,GR[1],GR[2])); o_=(o_-t_*o_.dot(t_)).normalized(); q=blob('nl',[((0,0,0),(.0068,.0090,.0021))],m('nail'),None,.0010,3); x_=t_.cross(o_); q.matrix_world=Matrix.Translation(b_+o_*.0098)@Matrix((x_,t_,o_)).transposed().to_4x4()
nc=lambda k,c: COL(k,c) if k!='skin' else np.repeat(hx('#e0a07a')[None],len(c),0)+(hx('#d2745c')-hx('#e0a07a'))*np.clip(-(c[:,1]+.05)/.05,0,1)[:,None]*.35
export('ahandgrip',[blob('hg',P,SK,None,.0024,4),q],col=nc); META['agrip']=Yv(GR)
# свисток на шнурке, связка ключей
wh=[lat([(0,-.012),(.0150,-.012),(.0165,-.010),(.0165,.010),(.0150,.012),(0,.012)],'zinc',(0,0,0),(0,math.pi/2,0),32),bx((.020,.030,.010),(0,-.018,.011),mt='zinc',bev=.002,cell=0),bx((.012,.006,.003),(0,-.006,.0165),mt='pbk',bev=0,cell=0)]; export('awhistle',wh,ao=8)
ky=[lat([(.026,-.002),(.030,-.002),(.030,.002),(.026,.002)],'zinc',(0,0,0),(math.pi/2,0,0),36,close=True)]
for i in range(7):
    a=(i-3)*.24; g=empty('k'); g.location=(math.sin(a)*.028,(i%3-1)*.004,-math.cos(a)*.028); g.rotation_euler=(0,-a*.6,0); mt=('zinc','carR','zinc','yellow','zinc','carG','zinc')[i]
    for o in (lat([(.005,-.0018),(.0115,-.0018),(.0115,.0018),(.005,.0018)],mt,(0,0,-.008),(math.pi/2,0,0),20,close=True),bx((.0056,.0034,.040),(0,0,-.038),mt='zinc',bev=.001,cell=0),bx((.010,.003,.005),(.004,0,-.050),mt='zinc',bev=0,cell=0),bx((.008,.003,.004),(.004,0,-.042),mt='zinc',bev=0,cell=0)): o.parent=g; ky.append(o)
export('akeys',ky,ao=8); save(OUT,'arkady')
