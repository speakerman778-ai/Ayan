"""Гриша из Blender: python hero.py ВЫХОД"""
import sys; from blib import *
OUT=sys.argv[1]; r_=np.random.default_rng(5)
SK=m('skin'); HD=empty('HEAD')
# голова: вытянутый мальчишеский овал, вздёрнутый нос, острый подбородок
hd=blob('head',[((0,.004,.165),(.142,.138,.138)),((0,-.004,.122),(.137,.130,.108)),((0,-.012,.094),(.124,.122,.088)),((0,-.018,.076),(.108,.112,.074)),((0,-.129,.104),(.0175,.0265,.0150)),('c',(0,.006,-.05),(0,.006,.05),.034,.042)],SK,HD,.0036,40)
ears=[blob('ear',[((s*.140,.014,.115),(.014,.028,.040)),((s*.154,.006,.130),(.011,.020,.022)),((s*.149,.008,.088),(.009,.013,.014))],SK,HD,.0036,4) for s in (-1,1)]
bvh=BVHTree.FromPolygons([v.co for v in hd.data.vertices],[p.vertices for p in hd.data.polygons])
def face(x,z,off=0): h=bvh.ray_cast(Vector((x,-.5,z)),Vector((0,1,0))); return h[0]+h[1]*off,h[1]
FR=[]
for i in range(30):
    s=1 if i%2 else -1; x=s*abs(r_.normal(.052,.022)); z=r_.normal(.098,.011); FR.append((*face(x,z)[0],r_.uniform(.0021,.0036)))
for i in range(9): FR.append((*face(r_.normal(0,.014),r_.normal(.122,.008))[0],r_.uniform(.0018,.0028)))
def skin(k,co):
    if k!='skin': return COL(k,co)
    c=np.repeat(hx('#e8b08a')[None],len(co),0); mix=lambda c,h,w: c+(hx(h)-c)*w[:,None]; g=lambda p,s: np.exp(-(((co-np.array(p))**2).sum(1))/(2*s*s))
    fr=co[:,1]<.03
    for s in (-1,1): c=mix(c,'#e07a62',g((s*.080,-.098,.090),.017)*.26); c=mix(c,'#d9705c',g((s*.158,.0,.115),.03)*.5); c=mix(c,'#c98a78',g((s*.052,-.12,.118),.012)*.25)
    c=mix(c,'#df7660',g((0,-.146,.105),.013)*.45); c=mix(c,'#c56a58',g((0,-.12,.035),.014)*.35)
    for x,y,z,q in FR: d=np.sqrt(((co-np.array((x,y,z)))**2).sum(1)); c=mix(c,'#a85a30',np.clip(1.6-d/q*1.1,0,1)*.62)
    return c
EYE=[];LID=[];BROW=[]
e0=blob('ey',[((0,0,0),(.0235,.0100,.0335))],m('blk'),None,.002,1); g0=[blob('gl',[((.0065,-.0092,.0130),(.0066,.0024,.0080))],m('glint'),None,.001,1),blob('gl',[((-.0065,-.0090,-.0140),(.0034,.0018,.0040))],m('glint'),None,.0008,1)]
for s in (-1,1):
    p,n_=face(s*.056,.134,.001); EYE.append((p,n_.to_track_quat('-Y','Z').to_euler())); p,n_=face(s*.060,.187,.003); BROW.append((p,n_.to_track_quat('-Y','Z').to_euler()))
ld=tubes('lid',[[(-.026,-.003,.004),(-.010,-.007,-.006),(.010,-.007,-.006),(.026,-.003,.004)],[(-.026,-.003,.004),(-.031,-.003,.008)],[(.026,-.003,.004),(.031,-.003,.008)]],.003,m('hair'),None,7,12)
brs=[]
for s in (-1,1):
    q=[]
    for i in range(240): x=r_.uniform(-.023,.023); z=r_.uniform(-.0030,.0030)*(1-.45*abs(x)/.023)+.008*(1-(x/.023)**2); q.append([(x,-.001,z),(x+s*.006,-.006,z+.0015),(x+s*.013,-.005,z+.001)])
    brs.append([tubes('brh',q,.0014,m('hair'),None,4,5),blob('brb',[('c',(-.022,.001,.001),(0,.001,.008),.0036,.0044),('c',(0,.001,.008),(.022,.001,.001),.0044,.0034)],m('hair'),None,.0018,2)])
mp,_=face(0,.054); mo=[blob('mth',[((x*.0125,.0,.006*abs(x)-.004*(1-abs(x))),(.0090,.0055,.0085*(1-.45*abs(x)))) for x in np.linspace(-1,1,9)],m('mouth'),None,.0014,3)]; tth=[blob('tt',[('c',(-.009,-.0042,.0035),(.009,-.0042,.0035),.0030,.0030)],m('gloss'),None,.0009,2),blob('tg',[((0,-.0035,-.0080),(.0085,.0032,.0040))],m('lips'),None,.0010,2)]
ln=tubes('ml',[[(-.022,-.001,.002),(-.008,-.0045,-.002),(.008,-.0045,-.002),(.022,-.001,.002)]],.0024,m('mouth'),None,6,12)
# волосы: основа + пряди-клинья и тонкие волоски; растрёпаны со сна
hb=blob('hb',[((0,.026,.200),(.145,.134,.118)),((0,-.045,.246),(.098,.060,.050)),((-.118,.030,.178),(.026,.052,.05)),((.118,.030,.178),(.026,.052,.05)),((0,.082,.13),(.114,.062,.09))],m('hair'),HD,.006,6)
hv=BVHTree.FromPolygons([v.co for v in hb.data.vertices],[p.vertices for p in hb.data.polygons]); big=[];thin=[]; cw=Vector((.02,.05,.31))
def on(d,o=Vector((0,.03,.18))): h=hv.ray_cast(o+d*.6,-d); return h[0],h[1]
for i in range(620):
    a=r_.uniform(0,TAU); u=r_.uniform(-.28,1); d=Vector((math.cos(a)*math.sqrt(1-u*u) if abs(u)<1 else 0,math.sin(a)*math.sqrt(max(0,1-u*u)),u)); p,n_=on(d)
    if p is None or (p.y<-.030 and p.z<.290) or (abs(p.x)>.105 and p.z<.165 and p.y<.055): continue
    t=(p-cw); t=(t-n_*t.dot(n_)); t=t.normalized() if t.length>.01 else Vector((1,0,0)); sw=n_.cross(t); L=r_.uniform(.055,.095)*(.72 if abs(p.x)>.10 and p.y<.06 else 1); w=.35*math.sin(a*3)+r_.uniform(-.35,.35); lift=r_.uniform(.03,.26)*(1.6 if p.z>.29 else 1); t=(t+sw*w).normalized(); L*=(.42 if p.y<-.02 and p.z<.315 else 1); big.append([p-n_*.004,p+t*L*.45+n_*(L*lift*.7+.002),p+t*L*.95+n_*L*lift-Vector((0,0,.008))])
    for k in range(12): j=Vector(r_.normal(0,.0055,3)); thin.append([p+j-n_*.004,p+j+t*L*.5+n_*(L*lift*.75+.005),p+j*1.6+t*L*r_.uniform(.9,1.12)+n_*L*lift*r_.uniform(.9,1.2)-Vector((0,0,.009))])
for i in range(24): # чёлка на лоб, торчащие вихры
    x=-.105+i*.0091; p=Vector((x,-.094+2.0*x*x,.287-abs(x)*.10)); L=r_.uniform(.014,.024); d=Vector((.7+x*3,-.8,-.25)).normalized(); big.append([p,p+d*L*.5+Vector((0,-.020,.004)),p+d*L+Vector((.006,-.010,0))]); 
    for k in range(16): j=Vector(r_.normal(0,.006,3)); thin.append([p+j,p+j+d*L*.5+Vector((0,-.022,.004)),p+j+d*L*r_.uniform(.95,1.15)+Vector((.006,-.012,0))])
for a,L in ((-.4,.055),(.3,.075),(1.1,.060),(2.4,.055)):
    p,n_=on(Vector((math.sin(a)*.45,.25*math.cos(a)+.2,.85)).normalized()); q=(n_+Vector((math.sin(a)*.5,.2,.3))).normalized(); big.append([p-n_*.01,p+q*L*.6,p+q*L+Vector((math.sin(a)*.03,.02,-.01))]); thin+=[[p+Vector(r_.normal(0,.006,3)),p+q*L*.6+Vector(r_.normal(0,.006,3)),p+q*L*1.05+Vector((math.sin(a)*.03,.02,-.01))+Vector(r_.normal(0,.009,3))] for _ in range(24)]
H1=tubes('hr',big,.0072,m('hair'),HD,7,9); H2=tubes('ht',thin,.0013,m('hair'),HD,3,6)
hc=[hx(q) for q in ('#6a2c10','#9a4a1c','#7d3a16','#b86228')]
def hair(k,co):
    if k!='hair': return skin(k,co)
    n=np.array([noise.noise(Vector((x*38,y*38,z*9))) for x,y,z in co]); n2=np.array([noise.noise(Vector((x*160,y*160,z*22))) for x,y,z in co]); w=np.clip(.45+n*.7+n2*.45,0,1)[:,None]; return hc[0]*(1-w)+hc[3]*w*.9
# маска для сна, сдвинутая на лоб
def mfn(q,a,k): return q
mv=[];mf=[];mu=[]; NX,NZ=40,16
rx=lambda a,z: (bvh.ray_cast(Vector((math.sin(a)*.6,.01-math.cos(a)*.6,z)),Vector((-math.sin(a),math.cos(a),0)))[0])
for j in range(NZ+1):
    for i in range(NX+1):
        u=i/NX*2-1; v=j/NZ*2-1; a=u*1.12; ed=max(0,1-abs(u)**5)*max(0,1-abs(v)**5); hh=.030*(1-.35*abs(u)**3)+.004; z=.244+v*hh-.010*math.exp(-(u/.16)**2)*(-1 if v>0 else 1)*0+(.010*math.exp(-(u/.14)**2) if v<0 else 0)*abs(v); p=rx(a,z); n_=Vector((math.sin(a),-math.cos(a),.25)).normalized(); mv.append(p+n_*(.014+.012*ed**.5))
for j in range(NZ):
    for i in range(NX): a=j*(NX+1)+i; mf.append((a,a+1,a+NX+2,a+NX+1))
mk=obj('mask',mv,mf,m('navy'),parent=HD); s_=mk.modifiers.new('s','SOLIDIFY'); s_.thickness=.008; s_.offset=-1; mk=bake(mk,m('navy'),HD); finish(mk,cell=0,ang=70)
rim=[mv[i] for i in range(NX+1)]+[mv[j*(NX+1)+NX] for j in range(1,NZ+1)]+[mv[NZ*(NX+1)+i] for i in range(NX-1,-1,-1)]+[mv[j*(NX+1)] for j in range(NZ-1,0,-1)]; pp=tubes('pip',[rim+rim[:1]],.0034,m('tred'),HD,8,150,taper=False)
ey=[]
for s in (-1,1):
    c=[]
    for i in range(9): u=(s*.5)+(-.24+.06*i); a=u*1.12; z=.248-.010*math.sin(i/8*math.pi); p=rx(a,z); n_=Vector((math.sin(a),-math.cos(a),.25)).normalized(); c.append(p+n_*.0275)
    ey.append(c); 
    for i in (1,4,7): d=Vector(((i-4)*.0022,-.001,-.011)); ey.append([c[i],c[i]+d*.5,c[i]+d])
emb=tubes('emb',ey,.0021,m('gloss'),HD,6,14,taper=False)
sv=[]
for i in range(26): a=1.12+(TAU-2.24)*i/25; q=Vector((math.sin(a),-math.cos(a),0)); h=hv.ray_cast(Vector((0,.03,.244))+q*.5,-q); h2=bvh.ray_cast(Vector((0,.01,.244))+q*.5,-q); P=[x[0] for x in (h,h2) if x[0]]; p=max(P,key=lambda t:(t-Vector((0,.02,.244))).length); sv.append(p+q*.006)
sv[0]=rx(1.10,.244)+Vector((.008,0,0)); sv[-1]=rx(-1.10,.244)+Vector((-.008,0,0)); v=[];f=[]; sv=bez(sv,90)
for i,p in enumerate(sv): v+=[Vector(p)+Vector((0,0,-.011)),Vector(p)+Vector((0,0,.011))]; f+= [(2*i,2*i+2,2*i+3,2*i+1)] if i<len(sv)-1 else []
st=obj('strap',v,f,m('tred'),parent=HD); q=st.modifiers.new('s','SOLIDIFY'); q.thickness=.005; q.offset=0; st=bake(st,m('tred'),HD); finish(st,cell=0,ang=50)
export('head',[hd,*ears,hb,H1,H2],HD,col=hair,occ=[mk]); export('mask',[mk,pp,emb,st],HD,occ=[hd,hb])
export('eye',[e0,*g0],col=COL,ao=0); export('lid',[ld],ao=0); export('browL',brs[0],ao=0,col=hair); export('browR',brs[1],ao=0,col=hair); export('mouth',mo+tth,ao=0); export('line',[ln],ao=0)
META['face']=dict(eye=[[Yv(p),rotm(e)] for p,e in EYE],brow=[[Yv(p),rotm(e)] for p,e in BROW],mouth=Yv(mp)); FX=np.linspace(-.066,.066,34); FZ=np.linspace(.004,.104,26); META['fmap']=dict(x=[-.066*KK,.066*KK],y=[.004*KK,.104*KK],n=[34,26],z=[round(-(bvh.ray_cast(Vector((x,-.5,z)),Vector((0,1,0)))[0] or Vector((0,-.03,0))).y*KK,5) for z in FZ for x in FX])
# ---------- торс: пижамная рубашка с планкой, воротником и пуговицами
to=loft('torso',[(0,.0,-.07),(0,.004,.03),(0,.010,.14),(0,.012,.26),(0,.006,.335),(0,.002,.372)],[.128,.136,.124,.114,.088,.048],m('pj'),80,70,None,fold=.0042,ff=5,flat=.82,seed=2)
tv=BVHTree.FromPolygons([v.co for v in to.data.vertices],[p.vertices for p in to.data.polygons]); fr=lambda x,z,o=0: (lambda h:h[0]+h[1]*o)(tv.ray_cast(Vector((x,-.6,z)),Vector((0,1,0))))
v=[];f=[]
for i in range(34): z=.325-.36*i/33; v+=[fr(-.016,z,.0045),fr(.016,z,.0055)]; f+=[(2*i,2*i+1,2*i+3,2*i+2)] if i<33 else []
pl=obj('pl',v,f,m('pj'),[(p.x+.4,p.z) for p in v]); q=pl.modifiers.new('s','SOLIDIFY'); q.thickness=.006; pl=bake(pl,m('pj')); finish(pl,cell=0,ang=50)
bt=[]
for z in (.285,.215,.145,.075,.005):
    p=fr(0,z,.0075); bt.append(lat([(0,.0035),(.006,.0030),(.0088,.0045),(.0100,.0025),(.0095,0),(0,0)],'gloss',p,Vector((0,-1,.12)).to_track_quat('Z','Y').to_euler(),20))
co=[]
for s in (-1,1): # отложной воротник двумя крыльями
    v=[];uv=[];f=[]
    for i in range(15):
        u=i/14; a=math.pi*(1-u*.93); b=Vector((s*math.sin(a)*.051,-math.cos(a)*.046+.004,.380-.030*u**2)); w=.036+.030*u**3; out=Vector((s*math.sin(a),-math.cos(a),0)); tip=b+out*(w*.72+.006)+Vector((s*.010*u,-.010*u,-w*.70)); top=b+Vector((0,0,.010))
        for j,k in enumerate((0,.25,.55,1)): p=top.lerp(tip,k)+out*.012*math.sin(k*math.pi); v.append(p); uv.append((u*.2,k*.06))
        if i<14: f+=[(i*4+j,i*4+j+4,i*4+j+5,i*4+j+1) for j in range(3)]
    c_=obj('col',v,f,m('pj'),uv); q=c_.modifiers.new('s','SOLIDIFY'); q.thickness=.007; q.offset=0; q=c_.modifiers.new('u','SUBSURF'); q.levels=2; c_=bake(c_,m('pj')); co.append(c_)
nk=blob('nk',[('c',(0,.004,.30),(0,.004,.42),.036,.034),((0,-.02,.345),(.044,.044,.03))],SK,None,.005,4)
export('torso',[to,pl,*bt,*co],occ=[nk]); export('neck',[nk],col=lambda k,c: np.repeat(hx('#e2a67f')[None],len(c),0),occ=[to,*co])
# ---------- кисти. Хват: пальцы кольцом вокруг оси X в точке GR, радиус предмета .0125
GR=(0,-.070,-.024); RR=.0232
def hand(mode,s=1):
    P=[((0,-.026,.002),(.032,.036,.0185)),((s*.018,-.018,-.004),(.019,.026,.017)),('c',(0,.034,0),(0,-.008,0),.022,.025)]
    for k in range(4):
        x=(k-1.5)*.0172; L=[.90,1.0,.97,.84][k]; r0=.0108-.0006*abs(k-1.2)
        if mode=='grip':
            pts=[Vector((x,GR[1]+RR*math.cos(a),GR[2]+RR*math.sin(a))) for a in np.radians(np.linspace(112,-168*L,9))]
            pts=[Vector((x,-.044,.004))]+pts
        else: c=.30; a=Vector((x,-.052,.002)); d=Vector((x*4.2,-1,-.05)).normalized(); l=.036*L; b=a+d*l; e=b+Vector((x*3*l,-math.cos(c)*l,-math.sin(c)*l))*.95; pts=[a,b,e]
        for i in range(len(pts)-1): P.append(('c',pts[i],pts[i+1],r0-.0008*i/len(pts)*2,r0-.0008*(i+1)/len(pts)*2))
    if mode=='grip': T=[(.026,-.020,-.006),(.040,-.046,-.022),(.030,-.066,-.050),(.008,-.076,-.058)]
    else: T=[(.022,-.016,-.004),(.046,-.040,-.010),(.054,-.066,-.012)]
    for i in range(len(T)-1): P.append(('c',Vector((s*T[i][0],*T[i][1:])),Vector((s*T[i+1][0],*T[i+1][1:])),.0128-.0009*i,.0119-.0009*i))
    return blob('h'+mode,P,SK,None,.0032,4)
nail=lambda k,c: (lambda q: q+(hx('#dd8a72')-q)*np.clip(-(c[:,1]+.05)/.05,0,1)[:,None]*.35)(np.repeat(hx('#e6ad86')[None],len(c),0))
for md in ('open','grip'): export('hand'+md,[hand(md)],col=nail)
META['grip']=Yv(GR)
cf=lathe('cuff',[(.036,.0),(.042,.004),(.043,.030),(.040,.034),(.034,.030),(.033,.004)],m('pj'),40,None,close=True); cf.rotation_euler=(-math.pi/2,0,0); cf.location=(0,.002,0); finish(cf,cell=0,ang=45); export('cuff',[cf])
ft=blob('foot',[('c',(0,0,.07),(0,-.01,0),.036,.036),((0,-.042,-.022),(.040,.070,.030)),*[((.026-.0155*k,-.108+.006*k,-.028),(.0125-.0012*k,.019,.013)) for k in range(5)]],SK,None,.0045,5); export('foot',[ft],col=nail)
save(OUT,'hero')
