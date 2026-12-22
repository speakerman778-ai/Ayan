"""Кровать и апгрейды: python bed.py ВЫХОД. Метры Blender, вперёд -Y, сиденье z=0"""
import sys; from blib import *
OUT=sys.argv[1]; r_=np.random.default_rng(9)
HW,YF,YB,ZM=.42,-1.05,.34,-.065   # полуширина, изножье, изголовье, верх матраса
# ---------- рама
fr=[]
for s in (-1,1): fr.append(bx((.035,YB-YF,.115),(s*(HW+.0),(YF+YB)/2,-.265),mt='pine',bev=.010)); 
for i in range(9): fr.append(bx((HW*2-.03,.075,.016),(0,YF+.09+i*(YB-YF-.18)/8,-.232),mt='pined',bev=.004))
for y in (YF+.02,YB-.02): fr.append(bx((HW*2,.03,.09),(0,y,-.27),mt='pine',bev=.008))
for s in (-1,1):
    for y in (YF+.10,YB-.10): fr+=bolt((s*(HW+.0175),y,-.265),(s,0,0),.008)
leg=lambda x,y,top,mt='pine': lat([(0,top),(.026,top),(.030,top-.006),(.030,-.33),(.026,-.338),(.031,-.352),(.026,-.366),(.022,-.40),(.027,-.455),(.021,-.485),(.021,-.50),(0,-.50)],mt,(x,y,0),seg=28)
post=lambda x,y,z: [lat([(0,z+.066),(.012,z+.064),(.026,z+.050),(.030,z+.034),(.025,z+.016),(.014,z+.006),(.022,z),(.028,z-.008),(.028,z-.09),(.023,z-.10),(.029,z-.115),(.023,z-.13),(.028,z-.15),(.030,z-.17),(.030,-.33),(0,-.33)],'pine',(x,y,0),seg=30)]
def board(y,top,arch,zlo,n):
    o=[]; 
    for s in (-1,1): o+=post(s*HW,y,top-.02)
    # верхняя перекладина дугой
    v=[];f=[];N=26
    for i in range(N+1):
        x=-HW+.015+(2*HW-.03)*i/N; z=top-.055+arch*math.cos(x/HW*math.pi/2)
        for (a,b) in ((-.016,-.032),(.016,-.032),(.016,.030),(-.016,.030)): v.append((x,y+a,z+b))
        if i<N: f+=[(i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j) for j in range(4)]
    f+=[(3,2,1,0),(N*4,N*4+1,N*4+2,N*4+3)]; q=obj('ar',v,f,m('pine')); b=q.modifiers.new('b','BEVEL'); b.width=.008; b.segments=3; b.limit_method='ANGLE'; b.angle_limit=.9; q=bake(q,m('pine')); bm=bmesh.new(); bm.from_mesh(q.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(q.data); bm.free(); finish(q,cell=0,ang=40); o.append(q)
    o.append(bx((2*HW-.03,.028,.055),(0,y,zlo),mt='pine',bev=.008))
    for i in range(n): x=-HW+(i+1)*2*HW/(n+1); h=top-.055+arch*math.cos(x/HW*math.pi/2)-.02-zlo; o.append(bx((.052,.016,h),(x,y,zlo+h/2),mt='pined',bev=.005))
    return o
HB=board(YB,.40,.075,-.10,6); FB=board(YF,.045,.035,-.205,6)
legF=[leg(s*HW,YF,-.33) for s in (-1,1)]; legR=[leg(s*HW,YB,-.33) for s in (-1,1)]
# ---------- матрас: скругление, кант, утяжки
def soft(size,loc,mt,puff,sub=5,corner=.045):
    b=bmesh.new(); bmesh.ops.create_cube(b,size=1); 
    for v in b.verts: v.co=Vector((v.co.x*size[0],v.co.y*size[1],v.co.z*size[2]))
    bmesh.ops.bevel(b,geom=b.edges[:],offset=corner,segments=5,affect='EDGES',profile=.55); me=D.meshes.new('s'); b.to_mesh(me); b.free(); o=link(D.objects.new('s',me)); me.materials.append(m(mt)); finish(o,cell=.022,ang=180)
    for v in o.data.vertices: v.co=Vector(puff(v.co))
    o.location=loc; return o
MX,MY,MZ=HW*2-.05,YB-YF-.05,.15; MC=(0,(YF+YB)/2,ZM-MZ/2)
def mpuff(p):
    if p.z>.05: p.z+=-.010*sum(math.exp(-((p.x-x)**2+(p.y-y)**2)/.0011) for x in (-.24,0,.24) for y in np.arange(-.54,.6,.27))+.005*noise.noise(p*7)
    k=abs(p.z)<.06 and (abs(p.x)>MX/2-.02 or abs(p.y)>MY/2-.02); return p+Vector((math.copysign(.006*math.cos(p.z*40),p.x) if k and abs(p.x)>MX/2-.02 else 0,0,0))
MT=soft((MX,MY,MZ),MC,'tick',mpuff); PT=[]
for z in (-.052,.052):
    c=[]; a,b_,R=MX/2+.002,MY/2+.002,.05
    for (cx,cy_,a0) in ((a-R,b_-R,0),(-a+R,b_-R,1),(-a+R,-b_+R,2),(a-R,-b_+R,3)): c+=[(cx+R*math.cos((a0+k/5)*math.pi/2),MC[1]+cy_+R*math.sin((a0+k/5)*math.pi/2),MC[2]+z) for k in range(6)]
    PT.append(tubes('kant',[c+c[:1]],.0055,m('navy'),None,8,160,taper=False)); finish(PT[-1],cell=0,ang=180)
# подушка за спиной
def pil(p): 
    u,w=p.x/.29,p.z/.17; k=max(0,(1-min(1,abs(u))**3.2)*(1-min(1,abs(w))**3.2)); p=Vector((p.x*(1-.05*w*w),p.y*(.16+1.25*k**.55)+.012*math.sin(p.x*30+p.z*12)*k*(1 if p.y<0 else 0),p.z*(1-.07*u*u))); 
    if p.y<0: p.y+=.045*math.exp(-(p.x**2/.022+(p.z-.02)**2/.02))+.006*noise.noise(p*16)
    return p
PL=soft((.60,.12,.36),(0,.245,.125),'pilw',pil,corner=.03); PL.rotation_euler=(.10,0,0); finish(PL,cell=0,ang=180)
bpy.context.view_layer.update()
# ---------- одеяло: симуляция ткани поверх ног и матраса
def drape(name,base_z,cols,y0,y1,w,frames=46,zc=-.10,xc=.30):
    NX,NY=int(w/.0165),int((y1-y0)/.0165); v=[];uv=[]
    for j in range(NY+1):
        for i in range(NX+1): x=-w/2+w*i/NX; y=y0+(y1-y0)*j/NY; v.append((x,y,base_z+.26+.02*math.sin(x*9+y*4))); uv.append((x+1,y+1.7))
    o=obj(name,v,grid_faces(NX+1,NY+1,False),m('quilt'),uv); vg=o.vertex_groups.new(name='pin'); vg.add([(NY)*(NX+1)+i for i in range(NX+1) if abs(i/NX-.5)<.16],.9,'REPLACE')
    for q in cols: c=q.modifiers.new('c','COLLISION'); q.collision.thickness_outer=.012; q.collision.cloth_friction=12; q.collision.damping=.4
    c=o.modifiers.new('cl','CLOTH'); s=c.settings; s.quality=7; s.mass=.45; s.tension_stiffness=22; s.compression_stiffness=22; s.shear_stiffness=8; s.bending_stiffness=1.4; s.air_damping=2.2; c.collision_settings.distance_min=.012; c.collision_settings.use_self_collision=False; c.collision_settings.collision_quality=3; c.point_cache.frame_start=1; c.point_cache.frame_end=frames
    for f in range(1,frames+1): S.frame_set(f)
    o=bake(o,m('quilt')); [q.modifiers.remove(q.modifiers['c']) for q in cols]; bpy.context.view_layer.update()
    # стёжка: клетки 0.2 м пухлые, швы утоплены
    me=o.data; no=[p.normal.copy() for p in me.vertices]; up=np.array(uv)
    for k,p in enumerate(me.vertices): a,b=up[k]/.2; q=(abs(math.sin(math.pi*a))*abs(math.sin(math.pi*b)))**.42; p.co+=no[k]*(.004+.017*q)*(1 if no[k].z>-.2 else 1)
    if sum(q.z for q in no)<0: say('нормали вниз')
    for p in me.vertices: # не входить в раму и матрас
        if p.co.z<zc and abs(p.co.x)>xc: k=min(1,(zc-p.co.z)/.07); p.co.x=math.copysign(max(abs(p.co.x),.412+.046*k*k*(3-2*k)+.014),p.co.x)
    sd=o.modifiers.new('s','SOLIDIFY'); sd.thickness=.013; sd.offset=-1; sb=o.modifiers.new('u','SUBSURF'); sb.levels=1; o=bake(o,m('quilt')); return o
cap_=lambda pts,r: blob('cg',[('c',pts[i],pts[i+1],r[i],r[i+1]) for i in range(len(pts)-1)],None,None,.012,3)
LG=[cap_([(s*.075,.0,.005),(s*.092,-.26,.075),(s*.098,-.50,.0)],[.075,.064,.05]) for s in (-1,1)]+[cap_([(s*.10,-.505,.0),(s*.112,-.535,.085)],[.045,.034]) for s in (-1,1)]
cm=bx((MX+.03,MY,MZ),MC,bev=.05,cell=.05); cr=bx((HW*2+.066,YB-YF,.19),(0,(YF+YB)/2,-.265),bev=.02,cell=.05); cf=bx((HW*2+.06,.05,.36),(0,YF,-.18),bev=.02,cell=.05)
QA=drape('quilt',.05,[cm,cf,cr]+LG,-1.03,-.10,1.42); say('одеяло',len(QA.data.vertices),'z',min(p.co.z for p in QA.data.vertices),max(p.co.z for p in QA.data.vertices))
for q in LG: q.location.z-=.158
cm.location.z=-3; cf.location.z=-3; sl=bx((HW*2+.05,YB-YF-.02,.12),(0,(YF+YB)/2,-.270),bev=.02,cell=.05); bpy.context.view_layer.update()
QB=drape('quiltB',-.12,[sl,cr]+LG,-1.00,-.10,1.34,zc=-.215); say('одеяло 2',min(p.co.z for p in QB.data.vertices),max(p.co.z for p in QB.data.vertices))
for q in LG+[cm,cf,cr,sl]: D.objects.remove(q)
bpy.context.view_layer.update()
# ---------- воздуходувка: ось вдоль +Y (выхлоп назад), улитка, мотор, решётка, ручка, труба
def blower():
    o=[]; X=(0,math.pi/2,0)
    o.append(lat([(0,.058),(.050,.058),(.066,.050),(.074,.034),(.076,.0),(.074,-.034),(.066,-.050),(.050,-.058),(0,-.058)],'por',rot=X,seg=56))
    for s in (-1,1): # решётка всасывания
        o.append(lat([(.052,.0),(.055,.006),(.060,.006),(.062,0)],'pbk',(s*.057,0,0),(0,s*math.pi/2,0),48)); o.append(lat([(0,.004),(.013,.007),(.017,.003),(.017,0),(0,0)],'pbk',(s*.058,0,0),(0,s*math.pi/2,0),24))
        o.append(lat([(0,0),(.052,0),(.052,-.001),(0,-.001)],'pbk',(s*.0578,0,0),(0,s*math.pi/2,0),40))
        for k in range(3): o.append(lat([(.021+.0105*k,0),(.021+.0105*k,.004),(.024+.0105*k,.004),(.024+.0105*k,0)],'pgr',(s*.058,0,0),(0,s*math.pi/2,0),40))
        for k in range(8): a=k*TAU/8; o.append(rod((s*.0605,.014*math.cos(a),.014*math.sin(a)),(s*.0605,.055*math.cos(a),.055*math.sin(a)),.0018,'pbk',6))
    # раструб от улитки к трубе, гофра, сопло
    o.append(pipe([(0,.0,.040),(0,.06,.042),(0,.115,.036),(0,.15,.034)],[.034,.037,.034,.031],'por',36,24)); ring=lambda y,r,w,mt: lat([(r-.004,-w),(r,-w*.7),(r,w*.7),(r-.004,w)],mt,(0,y,.034),(-math.pi/2,0,0),40)
    o.append(ring(.158,.037,.014,'pbk')); o.append(lat([(.028,0),(.030,.01)]+[(.0305+(.0022 if k%2 else 0),.012+k*.004) for k in range(14)]+[(.0295,.075),(.0270,.20),(.0255,.285),(.0240,.30),(.0215,.302),(.0215,.285),(.024,.19),(.026,0)],'pbk',(0,.165,.034),(-math.pi/2,0,0),44)); o.append(ring(.375,.0300,.006,'por'))
    # мотор спереди, рёбра, бачок, ручка с курком, шнур стартера
    o.append(bx((.092,.062,.082),(0,-.076,-.012),mt='pbk',bev=.014,cell=.03))
    for k in range(5): o.append(bx((.098,.005,.060),(0,-.056-.011*k,-.010),mt='pgr',bev=.0018,cell=.05,seg=2))
    o.append(blob('tank',[((0,-.030,-.078),(.040,.052,.026)),((0,-.045,-.080),(.040,.045,.024))],m('pgr'),None,.005,5)); o.append(lat([(0,.014),(.013,.014),(.0145,.011),(.0145,0),(0,0)],'pbk',(.030,-.082,-.066),(math.pi/2,0,0),16,fn=lambda q,a,k:[q[0]*(1+.05*math.sin(a*8)),q[1]*(1+.05*math.sin(a*8)),q[2]]))
    o.append(pipe([(0,-.088,.022),(0,-.092,.070),(0,-.060,.108),(0,-.005,.116),(0,.045,.104),(0,.060,.066)],[.013,.0125,.0135,.0140,.0130,.0125],'pbk',18,44,flat=1.25)); o.append(bx((.010,.024,.016),(0,-.036,.094),(.3,0,0),'por',.004,.05))
    for s in (-1,1):
        for a in (.6,2.2,3.9,5.3): o+=bolt((s*.055,.0655*math.cos(a),.0655*math.sin(a)),(s,0,0),.0042)
    o.append(bx((.0025,.052,.018),(.0745*0+.0585,.0,-.0),(0,0,0),'pgr',.001,.05)) if 0 else None
    return [q for q in o if q]
BL=blower(); BP=[(s*.19,YB+.20,z) for z in (.17,.475) for s in (-1,1)]
# стойка для воздуходувок
RK=[]; yr=YB+.115
for s in (-1,1):
    RK.append(bx((.034,.034,.92),(s*.33,yr,.12),mt='zinc',bev=.004,cell=.08)); RK.append(bx((.012,.30,.040),(s*(HW+.024),YB-.015,-.265),mt='zinc',bev=.003)); RK.append(bx((.13,.034,.034),(s*(HW-.035),yr,-.265),mt='zinc',bev=.004)); RK+=bolt((s*(HW+.030),YB-.13,-.265),(s,0,0),.009)+bolt((s*(HW+.030),YB-.07,-.265),(s,0,0),.009)
    RK.append(rod((s*.33,yr+.0,.56),(s*.405,YB+.012,.30),.010,'zinc'))
for z in (.17,.475):
    RK.append(bx((.70,.030,.030),(0,yr,z-.045),mt='zinc',bev=.004,cell=.08))
    for s in (-1,1): RK+=bolt((s*.33,yr-.017,z-.045),(0,-1,0),.008)
for x,y,z in BP: # хомут вокруг мотора и кронштейн
    RK.append(bx((.110,.022,.006),(x,yr+.012,z-.062),mt='zinc',bev=.002)); 
    for s in (-1,1): RK.append(bx((.005,.022,.105),(x+s*.0545,yr+.012,z-.012),mt='zinc',bev=.002)); RK+=bolt((x+s*.057,yr+.012,z-.046),(s,0,0),.006)
    RK.append(bx((.110,.022,.006),(x,yr+.012,z+.038),mt='strap',bev=.002))
hose=[pipe([(s*.19,YB+.12,.40),(s*.10,YB+.10,.33),(s*.05,YB+.10,.05),(s*.16,YB+.09,-.16),(s*.30,YB+.06,-.25)],[.006,.006],'pbk',10,50) for s in (-1,1)]
# ---------- колёса: тележечные ролики
def wheel(r,w,tyre,hub,sp=0):
    o=[lat([(r*.72,-w*.42),(r*.86,-w*.5),(r*.96,-w*.38),(r,-w*.18),(r,w*.18),(r*.96,w*.38),(r*.86,w*.5),(r*.72,w*.42)],tyre,rot=(0,math.pi/2,0),seg=56,close=True)]
    o.append(lat([(0,-w*.46),(r*.2,-w*.46),(r*.24,-w*.30),(r*.62,-w*.26),(r*.74,-w*.40),(r*.74,w*.40),(r*.62,w*.26),(r*.24,w*.30),(r*.2,w*.46),(0,w*.46)],hub,rot=(0,math.pi/2,0),seg=48))
    for k in range(sp): a=k*TAU/sp; [o.append(lat([(0,.0006),(r*.11,.0006),(r*.12,0),(0,0)],'pbk',(s*(w*.275),r*.43*math.cos(a),r*.43*math.sin(a)),(0,s*math.pi/2,0),18)) for s in (-1,1)]
    return o
CW=wheel(.050,.030,'rub','pgr',5)
CF=[lat([(0,.0),(.034,0),(.036,-.003),(.036,-.007),(.030,-.012),(0,-.012)],'zinc',seg=30),lat([(0,.02),(.011,.02),(.011,0),(0,0)],'zinc',seg=16)]
for s in (-1,1): CF.append(bx((.005,.036,.062),(s*.0225,.018,-.040),(-.42,0,0),'zinc',.0018,.05)); CF+=bolt((s*.025,.030,-.066),(s,0,0),.0065)
CF.append(bx((.050,.044,.005),(0,.004,-.013),mt='zinc',bev=.0018))
# большое колесо от тачки: шина с грунтозацепами, диск, кронштейн
R2=.135; TW=[]
def tread(q,a,k): 
    rr=math.hypot(q[0],q[1]); 
    if rr>R2*.93: s=1-.030*(math.sin(a*30+q[2]*70*(1 if q[2]>0 else -1))>.35); return [q[0]*s,q[1]*s,q[2]]
    return q
pr=[(R2*.64+.036*1.02-.040*math.cos(a)*1.0,.028*math.sin(a)) for a in []]
TW.append(lat([(.094,-.020),(.104,-.028),(.118,-.031),(.129,-.027),(.134,-.016),(.1355,0),(.134,.016),(.129,.027),(.118,.031),(.104,.028),(.094,.020)],'rub',rot=(0,math.pi/2,0),seg=240,fn=tread,close=True))
TW.append(lat([(0,-.034),(.018,-.034),(.020,-.030),(.022,-.010),(.080,-.006),(.092,-.020),(.098,-.022),(.098,.022),(.092,.020),(.080,.006),(.022,.010),(.020,.030),(.018,.034),(0,.034)],'carR',rot=(0,math.pi/2,0),seg=60))
for k in range(6):
    a=k*TAU/6; [TW.append(lat([(0,.0008),(.013,.0008),(.0145,.0),(0,0)],'pbk',(s*.0085,.050*math.cos(a),.050*math.sin(a)),(0,s*math.pi/2,0),18)) for s in (-1,1)]
for s in (-1,1): TW+=bolt((s*.034,0,0),(s,0,0),.010)
# задняя ось: сквозная труба и щёки к раме; координаты кровати
ZA=-.475; YA=.215; AX=[rod((-.56,YA,ZA),(.56,YA,ZA),.014,'zinc',20)]
for s in (-1,1): AX.append(bx((.010,.060,.27),(s*(HW+.026),YA,-.375),mt='zinc',bev=.003)); AX+=bolt((s*(HW+.031),YA,-.255),(s,0,0),.010)+bolt((s*(HW+.031),YA,-.285),(s,0,0),.010); AX.append(lat([(.014,-.012),(.024,-.012),(.026,-.008),(.026,.008),(.024,.012),(.014,.012)],'zinc',(s*(HW+.026),YA,ZA),(0,math.pi/2,0),24)); AX+=bolt((s*.562,YA,ZA),(s,0,0),.013)
# руль: поворотная доска, шкворень, поперечина рамы; ноль — в шкворне
YS=YF+.14; ZS=-.415; PLK=[bx((1.06,.105,.030),(0,0,0),mt='pined',bev=.006),lat([(0,.020),(.030,.020),(.032,.016),(.032,.0),(0,0)],'zinc',(0,0,.015),seg=30)]+bolt((0,0,-.015),(0,0,-1),.013)
for s in (-1,1): PLK.append(lat([(.009,-.005),(.014,-.005),(.015,0),(.014,.005),(.009,.005)],'zinc',(s*.50,-.02,.022),(math.pi/2,0,0),20)); 
SB=[lat([(0,0),(.040,0),(.040,-.085),(0,-.085)],'zinc',(0,YS,-.350),seg=30),bx((HW*2-.01,.10,.055),(0,YS,-.350),mt='pined',bev=.006),lat([(0,.0),(.040,0),(.042,-.004),(.042,-.018),(0,-.018)],'zinc',(0,YS,-.3765),seg=32)]
for s in (-1,1): SB+=bolt((s*.33,YS-.025,-.3225),(0,0,1),.008)
# ---------- боковые ремни к раме, с матрасом и без
def bst(pts,s): return pipe([(s*x,y,z) for x,y,z in pts],[.0032,.0032],'strap',10,40,flat=5.5)
def clip(s): return [bx((.012,.050,.040),(s*.4445,.045,-.235),mt='zinc',bev=.003,cell=.05)]+bolt((s*.450,.045,-.235),(s,0,0),.007)
BSA=[];BSB=[]
for s_ in (-1,1): BSA+=[bst([(.128,.010,.085),(.200,.018,.045),(.330,.035,-.052),(.418,.044,-.080),(.4365,.045,-.150),(.4385,.045,-.225)],s_)]+clip(s_); BSB+=[bst([(.128,.010,-.073),(.210,.018,-.105),(.350,.038,-.182),(.428,.045,-.197),(.4385,.045,-.225)],s_)]+clip(s_)
# ---------- тормоз: рычаг на шкворне, две доски-колодки перед задними колёсами. Ноль — ось рычага
PY,PZ=-.045,-.445; BK=[rod((-.565,0,0),(.565,0,0),.012,'zinc',18)]; BKF=[]
for s_ in (-1,1):
    BKF.append(bx((.008,.050,.250),(s_*(HW+.024),PY,-.350),mt='zinc',bev=.003)); BKF+=bolt((s_*(HW+.028),PY,-.255),(s_,0,0),.008); BKF.append(lat([(.012,-.010),(.021,-.010),(.022,-.007),(.022,.007),(.021,.010),(.012,.010)],'zinc',(s_*(HW+.024),PY,PZ),(0,math.pi/2,0),24))
    BK.append(bx((.105,.030,.175),(s_*.514,.088,.022),(-.10,0,0),'pine',.006,.05)); BK.append(bx((.070,.012,.110),(s_*.514,.109,.022),(-.10,0,0),'rub',.003,.05))
    for d in (-.030,.030): BK.append(rod((s_*.514+d,0,0),(s_*.514+d,.080,.030),.0085,'zinc',12)); BK+=bolt((s_*.514+d,.071,.055),(0,-1,.1),.0065)
hp=[(.565,0,0),(.585,-.02,.10),(.590,-.045,.36),(.560,-.066,.50),(.445,-.078,.585),(.375,-.082,.640),(.350,-.085,.70)]; BK.append(pipe(hp,[.0115,.0115],'zinc',16,70)); BK.append(rod((.3575,-.0843,.672),(.330,-.088,.765),.0150,'pined',20))
BPT=dict(brake=Yv((0,PY,PZ)),brkA=Yv((.345,-.0865,.715)),brkD=Yv((-.0275,-.0037,.093)))
META['pt']=dict(**BPT,blow=[Yv(p) for p in BP],caster=[Yv(p) for p in ((-HW,YF,-.505),(HW,YF,-.505),(-HW,YB,-.505),(HW,YB,-.505))],axle=Yv((0,YA,ZA)),steer=Yv((0,YS,ZS)),wheelR=R2*KK,casterR=.05*KK,casterC=Yv((0,.030,-.066)))
export('frame',fr,occ=[MT,*HB,*FB]); export('hboard',HB,occ=[PL,MT]); export('fboard',FB,occ=[MT,QA]); export('legF',legF,occ=fr); export('legR',legR,occ=fr)
export('mattress',[MT,*PT],occ=[QA,*fr,PL]); export('pillow',[PL],occ=[MT,*HB]); export('quilt',[QA],occ=[MT,*FB])
export('blower',BL,ao=30); export('rack',RK+hose,occ=HB); export('cwheel',CW,occ=CF); export('cfork',CF,occ=CW); export('bwheel',TW); export('axle',AX); export('plank',PLK); export('sbase',SB)
export('bstA',BSA,occ=[MT]); export('bstB',BSB,occ=fr); export('brk',BK,ao=30); export('brkF',BKF,ao=30); export('quiltB',[QB],occ=fr)
save(OUT,'bed')
