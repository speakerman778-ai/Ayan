"""3D-места «Лишнего в классе»: python sets.py class|hall|street ПАПКА [пиксели] [лучи] -> ИМЯ.bin/json + карты света ИМЯ_day/night.png
Координаты как в three.js: X вправо, Y вверх, доска на Z=0. Имя материала: ТКАНЬ@СЛОЙ; F_* — картинка на всю грань, E_* — светится, c_#hex — ровный цвет"""
import bpy, bmesh, sys, json, math, random, numpy as np
from mathutils import Vector, Matrix
NAME,OUT=sys.argv[1:3];RES=int(sys.argv[3]) if len(sys.argv)>3 else 1024;SPP=int(sys.argv[4]) if len(sys.argv)>4 else 32
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU'
B=lambda x,y,z:Vector((x,-z,y))
ALB=dict(wall=(.50,.52,.47),floor=(.42,.30,.20),hfloor=(.36,.33,.29),ceil=(.72,.70,.66),wood=(.55,.35,.19),dwood=(.30,.18,.10),metal=(.28,.31,.35),white=(.78,.75,.68),locker=(.26,.31,.36),snow=(.85,.88,.92),curtain=(.72,.50,.22),F_board=(.06,.14,.10),bark=(.12,.09,.07),brick=(.55,.40,.28))
mats={};bm=bmesh.new();uvl=bm.loops.layers.uv.new('U0');fit={}
def M(n):
    if n in mats: return mats[n]
    m=bpy.data.materials.new(n);k=n.split('@')[0];col=ALB.get(k,(.5,.45,.4))
    if k.startswith('c_#'): col=tuple((int(k[3+i:5+i],16)/255)**2.2 for i in (0,2,4))
    m.use_nodes=True;b=m.node_tree.nodes.get('Principled BSDF') or m.node_tree.nodes.new('ShaderNodeBsdfPrincipled');b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=1
    if k.startswith('E_'): b.inputs['Emission Color'].default_value=(1,.95,.86,1);b.inputs['Emission Strength'].default_value=0
    m['i']=len(mats);mats[n]=m;return m
def add(vs,fs,mat,uvfit=None):
    M(mat);mi=list(mats).index(mat);V=[bm.verts.new(B(*v)) for v in vs]
    for f in fs:
        q=bm.faces.new([V[i] for i in f]);q.material_index=mi;q.normal_update();n=q.normal;N=(abs(n.x),abs(n.z),abs(n.y))
        P=[vs[i] for i in f]
        if N[1]>=max(N[0],N[2]): U=[(p[0],p[2]) for p in P]
        elif N[0]>=N[2]: U=[(p[2]*(1 if n.x<0 else -1),p[1]) for p in P]
        else: U=[(p[0]*(1 if n.y<0 else -1),p[1]) for p in P]
        if mat.startswith('F_'):
            a=[min(u[i] for u in U) for i in (0,1)];b=[max(u[i] for u in U) for i in (0,1)];U=[((u[0]-a[0])/max(1e-6,b[0]-a[0]),(u[1]-a[1])/max(1e-6,b[1]-a[1])) for u in U]
        for l,u in zip(q.loops,U): l[uvl].uv=u
FC=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
def box(x,y,z,w,h,d,mat,rot=0,bev=0,faces=None,tilt=0):
    """центр x,z; y — низ"""
    P=[(sx*w/2,sy*h,sz*d/2) for sx in(-1,1) for sy in(0,1) for sz in(-1,1)];c,s=math.cos(rot),math.sin(rot);ct,st=math.cos(tilt),math.sin(tilt)
    if bev:
        b=min(bev,w/3,h/3,d/3);P=[];F=[]
        # скруглённая доска: восьмиугольный профиль по высоте
        for yy,q in ((0,b),(b,0),(h-b,0),(h,b)): P+=[(sx*(w/2-q)-0,yy,sz*(d/2-q)) for sx,sz in((-1,-1),(1,-1),(1,1),(-1,1))]
        F=[(0,1,2,3),(15,14,13,12)]+[(r*4+i,(r+1)*4+i,(r+1)*4+(i+1)%4,r*4+(i+1)%4) for r in range(3) for i in range(4)]
    else: F=FC if faces is None else [FC[i] for i in faces]
    P=[(a,b*ct-e*st,b*st+e*ct) for a,b,e in P]
    add([(x+a*c+b2*s,y+b,z-a*s+b2*c) for a,b,b2 in P],F,mat)
def cyl(p,q,r,mat,n=10,r2=None,caps=True):
    p,q=Vector(p),Vector(q);d=(q-p).normalized();u=d.orthogonal().normalized();v=d.cross(u);r2=r if r2 is None else r2;P=[]
    for c,rr in((p,r),(q,r2)): P+=[tuple(c+(u*math.cos(i/n*6.28318)+v*math.sin(i/n*6.28318))*rr) for i in range(n)]
    F=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+([tuple(range(n))[::-1],tuple(range(n,2*n))] if caps else []);add(P,F,mat)
def sheet(f,nu,nv,mat):
    add([f(i/nu,j/nv) for j in range(nv+1) for i in range(nu+1)],[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)],mat)
lights={'day':[],'night':[]}
def area(k,p,rot,sx,sy,pw,col=(1,1,1),spread=180):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=pw;l.color=col;l.spread=math.radians(spread);o=bpy.data.objects.new('a',l);sc.collection.objects.link(o);o.location=B(*p);d=B(*rot);o.rotation_euler=d.to_track_quat('-Z','Y').to_euler();o.hide_render=True;lights[k].append(o)
def sun(k,d,pw,col,ang=1.5):
    l=bpy.data.lights.new('s','SUN');l.energy=pw;l.color=col;l.angle=math.radians(ang);o=bpy.data.objects.new('s',l);sc.collection.objects.link(o);o.rotation_euler=B(*d).to_track_quat('-Z','Y').to_euler();o.hide_render=True;lights[k].append(o)
R=random.Random(7)
def desk(x,z,L,rot=0):
    c,s=math.cos(rot),math.sin(rot);g=lambda a,b:(x+a*c+b*s,z-a*s+b*c)
    box(x,.735,z,.66,.03,.50,'wood@'+L,rot,.008);X,Z=g(0,-.2);box(X,.40,Z,.60,.30,.02,'wood@'+L,rot)
    for a in(-.29,.29):
        for b in(-.2,.2): X,Z=g(a,b);cyl((X,0,Z),(X,.735,Z),.014,'metal@'+L,8)
        p,q=g(a,-.2),g(a,.2);cyl((p[0],.12,p[1]),(q[0],.12,q[1]),.012,'metal@'+L,8);cyl((p[0],.62,p[1]),(q[0],.62,q[1]),.012,'metal@'+L,8)
def chair(x,z,L,rot=0):
    """спинка смотрит в +Z"""
    c,s=math.cos(rot),math.sin(rot);g=lambda a,b:(x+a*c+b*s,z-a*s+b*c)
    box(x,.44,z,.40,.025,.40,'wood@'+L,rot,.008);X,Z=g(0,.20);box(X,.68,Z,.40,.20,.02,'wood@'+L,rot,.007)
    for a in(-.18,.18):
        p,q=g(a,-.17),g(a,.18);cyl((p[0],0,p[1]),(p[0],.44,p[1]),.012,'metal@'+L,8);cyl((q[0],0,q[1]),(q[0],.86,q[1]),.012,'metal@'+L,8);cyl((p[0],.2,p[1]),(q[0],.2,q[1]),.01,'metal@'+L,8)
def books(x0,x1,y,z,L,d=.2,axis='x',hm=.30):
    x=x0
    while x<x1-.03:
        w=.02+.03*R.random();h=hm*(.62+.32*R.random());col=R.choice(['#c65146','#4f7fae','#e0b154','#6da273','#8d6bb0','#e9e2d2','#a5673f','#3f6b8f']);t=.12*R.random() if R.random()>.9 else 0
        if axis=='x': box(x+w/2,y,z,w*.94,h,d,f'c_{col}@{L}')
        else: box(z,y,x+w/2,d,h,w*.94,f'c_{col}@{L}')
        x+=w
def radiator(x,z,y,n,axis,L):
    for i in range(n):
        o=(i-(n-1)/2)*.085
        if axis=='z': box(x,y,z+o,.11,.55,.07,'white@'+L,0,.02)
        else: box(x+o,y,z,.07,.55,.11,'white@'+L,0,.02)
    for yy in(y+.06,y+.47):
        if axis=='z': cyl((x,yy,z-n*.045-.15),(x,yy,z+n*.045),.016,'white@'+L,8)
        else: cyl((x-n*.045-.15,yy,z),(x+n*.045,yy,z),.016,'white@'+L,8)
def lamp(x,z,L='A',y=2.72,lx=1.25,lz=.16):
    box(x,y,z,lx,.06,lz,'white@'+L);box(x,y-.022,z,lx-.06,.022,lz-.05,'E_lamp@'+L)
    for a in(-.45,.45): cyl((x+a*lx,y+.06,z),(x+a*lx,3.1,z),.006,'metal@'+L,6)
def window(axis,at,c,y0,y1,w,L,sgn):
    """рама в проёме стены; at — плоскость стены, sgn — куда улица"""
    f=.06
    def b(a,y,wa,h,dep,m,o=0):
        if axis=='x': box(at+sgn*(.14+o),y,c+a,dep,h,wa,m)
        else: box(c+a,y,at+sgn*(.14+o),wa,h,dep,m)
    b(0,y0,w,f,.08,'white@'+L);b(0,y1-f,w,f,.08,'white@'+L);b(0,y0+(y1-y0)*.70,w-.1,.05,.07,'white@'+L)
    for a in(-w/2+f/2,w/2-f/2): b(a,y0+f,f,y1-y0-2*f,.08,'white@'+L)
    b(0,y0+f,.055,y1-y0-2*f,.07,'white@'+L);b(0,y0-.05,w+.16,.05,.36,'white@'+L,-.2)
def curtain(x,z,y0,y1,w,L):
    sheet(lambda u,v:(x+.035*math.sin(u*w*46+z)*(1.15-.4*v)-.0,y0+(y1-y0)*v,z+(u-.5)*w*(1.05-.22*v+.0)),28,6,'curtain@'+L)
def wallx(x,z0,z1,h,holes,mat,sgn,th=.3):
    """стена вдоль Z на x, проёмы [(z,ширина,y0,y1)], комната в сторону -sgn"""
    zs=[z0];X=x+sgn*th/2
    for c,w,y0,y1 in holes:
        a,b=c-w/2,c+w/2;box(X,0,(zs[-1]+a)/2,th,h,a-zs[-1],mat);
        if y0>0: box(X,0,c,th,y0,w,mat)
        box(X,y1,c,th,h-y1,w,mat);zs.append(b)
    box(X,0,(zs[-1]+z1)/2,th,h,z1-zs[-1],mat)
def wallz(z,x0,x1,h,holes,mat,sgn,th=.3):
    xs=[x0];Z=z+sgn*th/2
    for c,w,y0,y1 in holes:
        a,b=c-w/2,c+w/2;box((xs[-1]+a)/2,0,Z,a-xs[-1],h,th,mat)
        if y0>0: box(c,0,Z,w,y0,th,mat)
        box(c,y1,Z,w,h-y1,th,mat);xs.append(b)
    box((xs[-1]+x1)/2,0,Z,x1-xs[-1],h,th,mat)
def doorleaf(axis,at,c,w,L,sgn,F):
    if axis=='x': box(at+sgn*.05,0,c,.045,2.05,w,F+'@'+L)
    else: box(c,0,at+sgn*.05,w,2.05,.045,F+'@'+L)
H=3.1
if NAME=='class':
    box(0,-.1,4.3,7,.1,8.6,'floor@A',faces=[3]);box(0,H,4.3,7,.1,8.6,'ceil@A',faces=[2])
    WZ=[1.9,4.3,6.7]
    wallx(3.5,0,8.6,H,[(z,1.75,.92,2.68) for z in WZ],'wall@W',1);wallx(-3.5,0,8.6,H,[(1.15,.98,0,2.08)],'wall@L',-1)
    box(0,0,-.15,7.6,H,.3,'wall@B',faces=[1,3,5,4,0]);box(0,0,8.75,7.6,H,.3,'wall@K')
    for z in WZ:
        window('x',3.5,z,.92,2.68,1.75,'W',1);radiator(3.38,z,.2,13,'z','W')
        for s in(-1,1): curtain(3.36,z+s*.93,.75,2.86,.44,'W')
        cyl((3.36,2.87,z-1.25),(3.36,2.87,z+1.25),.014,'dwood@W',8)
    # доска
    box(0,.95,.02,3.7,1.35,.03,'dwood@B');box(0,1.0,.045,3.6,1.25,.01,'F_board@B',faces=[5]);box(0,.93,.09,3.6,.025,.12,'dwood@B')
    for i,x in enumerate((-1.2,-1.05,.9)): box(x,.955,.09,.07,.015,.015,'c_#f4f4ee@B',.3*i)
    box(1.3,.955,.09,.16,.05,.07,'c_#7a4a3a@B')
    # стол учительницы
    X,Z=2.35,1.25;box(X,.74,Z,1.4,.035,.65,'wood@T',0,.008);box(X,.08,Z+.28,1.36,.62,.02,'wood@T')
    for s in(-1,1): box(X+s*.52,.08,Z,.34,.65,.56,'wood@T')
    for i,(w,c) in enumerate(((.24,'#7d2426'),(.22,'#3f6b8f'),(.23,'#e0b154'))): box(X+.38,.775+i*.03,Z,w,.028,.31,f'c_{c}@T',.1*i)
    cyl((X-.4,.775,Z-.1),(X-.4,.875,Z-.1),.035,'c_#4f7fae@T',14)
    for i in range(4): cyl((X-.4,.8,Z-.1),(X-.4+.03*math.cos(i*2),.96,Z-.1+.03*math.sin(i*2)),.004,f'c_{["#d8382f","#2f59c4","#e0b154","#3a3339"][i]}@T',6)
    chair(X,.72,'T',math.pi)
    # парты: первый ряд ближе к доске
    ROW=[('R1',2.7,(-.87,0,.87)),('R2',3.85,(-1.32,-.44,.44,1.32)),('R3',5.0,(-2.05,-1.23,-.41,.41,1.23,2.05))]
    for L,z,xs in ROW:
        for x in xs:
            G=L=='R2' and x==-.44;desk(x,z,'G' if G else L)
            if not G: chair(x,z+.55,L+'c')
            if R.random()>.0 and not G: box(x+.05,.766,z+.05,.36,.008,.25,f'c_#f6f1e4@{L}',.1*(R.random()-.5))
    # дверь
    doorleaf('x',-3.5,1.15,.94,'D',-1,'F_door')
    for s in(-1,1): box(-3.49,0,1.15+s*.54,.05,2.16,.10,'dwood@L')
    box(-3.49,2.08,1.15,.05,.10,1.18,'dwood@L')
    # задняя стена: фото, шкаф, цветы, картина, карта на левой стене
    box(.55,1.42,8.57,1.36,.94,.04,'dwood@K');box(.55,1.46,8.545,1.28,.86,.01,'F_photo@K',faces=[4])
    sx,sz=-2.55,8.4;box(sx,0,sz+.17,1.5,2.05,.02,'dwood@K')
    for s in(-1,1): box(sx+s*.745,0,sz,.03,2.05,.36,'dwood@K')
    for j in range(6): box(sx,.02+j*.40,sz,1.46,.025,.35,'dwood@K')
    for j in range(5): books(sx-.70,sx+.70-.25*R.random(),.045+j*.40,sz,'K')
    box(-1.05,1.45,8.575,1.1,.8,.03,'white@K');box(-1.05,1.49,8.555,1.02,.72,.01,'F_leaf@K',faces=[4])
    lx=-3.28
    box(lx,0,6.6,.42,.80,1.9,'wood@L',0,.01);[box(lx+.215,.06,6.6+a*.47,.012,.68,.43,'dwood@L') for a in(-1.45,-.48,.48,1.45)]
    box(-3.48,1.35,4.3,.03,1.2,1.75,'white@L');box(-3.46,1.38,4.3,.01,1.14,1.69,'F_map@L',faces=[1])
    def plant(x,y,z,L,k=1,sd=0):
        cyl((x,y,z),(x,y+.18*k,z),.075*k,'c_#c96f45@'+L,14,.105*k);cyl((x,y+.165*k,z),(x,y+.17*k,z),.09*k,'c_#3b2a20@'+L,12)
        for i in range(15):
            a=i*2.4+sd;l=(.26+.16*R.random())*k;o=.25+.75*R.random()
            sheet(lambda u,v:(x+math.cos(a)*l*o*u*.9-math.sin(a)*(v-.5)*.075*k*math.sin(3.05*min(1,u+.06)),y+.17*k+l*(1.35*u-.75*o*u*u),z+math.sin(a)*l*o*u*.9+math.cos(a)*(v-.5)*.075*k*math.sin(3.05*min(1,u+.06))),7,2,('c_#5f9e55@' if i%2 else 'c_#7dbb6a@')+L)
    plant(lx,.80,6.0,'L',1.1);plant(lx,.80,7.15,'L',.85,2);plant(3.42,.92,3.85,'W',.9,1);plant(2.75,.0,8.15,'K',1.9,3)
    books(6.35,6.85,.80,lx,'L',.2,'z',.27)
    cyl((lx,.80,5.95+.55),(lx,.82,6.5),.08,'dwood@L',16);cyl((lx,.82,6.5),(lx,.93,6.5),.01,'metal@L')
    for z,x in((1.6,-1.7),(1.6,1.7),(4.3,-1.7),(4.3,1.7),(7.0,-1.7),(7.0,1.7)):
        lamp(x,z);area('night',(x,2.68,z),(0,-1,0),1.15,.12,62,(1,.97,.93));area('day',(x,2.68,z),(0,-1,0),1.15,.12,16,(1,.97,.92))
    for a in(-3.49,3.49): box(a*.998,0,4.3,.025,.10,8.6,'dwood@A') if a>0 else (box(a*.998,0,.3,.025,.10,.6,'dwood@A'),box(a*.998,0,5.15,.025,.10,6.9,'dwood@A'))
    box(0,0,.01,7,.10,.025,'dwood@A');box(0,0,8.59,7,.10,.025,'dwood@A')
    for y in(2.96,2.88): cyl((3.44,y,0),(3.44,y,8.6),.022,'white@W',8)
    box(2.5,2.0,.02,.34,.34,.02,'white@B');box(2.5,1.5,.012,.5,.36,.006,'F_paper@B',faces=[5])
    for z in WZ: area('day',(4.1,1.95,z),(-1,-.25,0),1.7,1.8,120,(.78,.88,1),150);area('night',(4.1,2.0,z),(-1,-.35,0),1.7,1.8,24,(.35,.52,1),150)
    sun('day',(-.80,-.52,.32),4.2,(1,.90,.76))
    area('day',(-4.4,1.3,1.15),(1,0,0),.9,1.8,10,(1,.9,.7))
if NAME=='hall':
    LN=12;OFF=(-12,0,12)
    def module(ox,main):
        S='A' if main else 'X';b=lambda x,*a,**k:box(x+ox,*a,**k)
        b(6,-.1,1.6,LN,.1,3.2,'hfloor@'+S,faces=[3]);b(6,H,1.6,LN,.1,3.2,'ceil@'+S,faces=[2]);wallz(0,ox,ox+LN,H,[(1.3+0+ox,.98,0,2.1),(5.9+ox,1.9,.95,2.6),(8.55+ox,.98,0,2.1)],'wall@'+S,-1)
        for x,n in((1.3,'11'),(8.55,'12')):
            doorleaf('z',0,x+ox,.96,S,-1,'F_door'+n)
            for s in(-1,1): b(x+s*.54,0,.01,.10,2.16,.05,'dwood@'+S)
            b(x,2.1,.01,1.18,.10,.05,'dwood@'+S);b(x+.0,1.72,-.02,.20,.11,.012,'F_n'+n+'@'+S,faces=[5])
        for x in(2.55,3.05,3.55,10.0,10.5):
            b(x,.06,.24,.47,1.88,.46,'locker@'+S,0,.012);b(x,.10,.475,.42,1.80,.012,'F_locker@'+S,0)
            b(x+.15,1.0,.50,.02,.12,.03,'metal@'+S)
        window('z',0,5.9+ox,.95,2.6,1.9,S,-1);radiator(5.9+ox,.14,.2,14,'x',S)
        b(4.40,1.25,.02,1.05,.85,.03,'dwood@'+S);b(4.40,1.29,.038,.97,.77,.008,'F_notice@'+S,faces=[5])
        # лавка, урна, огнетушитель
        b(7.35,.42,.32,1.2,.035,.34,'wood@'+S,0,.01)
        for a in(-.5,.5):
            for c in(.2,.44): cyl((7.35+a+ox,0,c),(7.35+a+ox,.42,c),.014,'metal@'+S,8)
        cyl((9.45+ox,0,.22),(9.45+ox,.42,.22),.13,'metal@'+S,16,.15);cyl((11.35+ox,.95,.12),(11.35+ox,1.38,.12),.065,'c_#c0392f@'+S,16);cyl((11.35+ox,1.38,.12),(11.35+ox,1.46,.12),.03,'metal@'+S,10);b(11.35,1.6,.012,.24,.24,.006,'c_#c0392f@'+S)
        for x in(2,6,10): lamp(x+ox,1.6,S,2.74,1.3,.17);area('day',(x+ox,2.70,1.6),(0,-1,0),1.2,.12,34,(1,.94,.82))
        for y,r in((2.95,.035),(2.86,.022)): cyl((ox,y,.09),(ox+LN,y,.09),r,'white@'+S,10)
        for i in range(6): b(i*2+1,2.82,.05,.03,.18,.1,'metal@'+S)
        b(6,0,.012,LN,.11,.024,'dwood@'+S)
        area('day',(5.9+ox,1.9,-.55),(0,-.25,1),1.9,1.7,170,(.78,.88,1),150)
    for o in OFF: module(o,o==0)
    sun('day',(.42,-.60,.80),4.6,(1,.90,.76));area('day',(6,1.6,6.5),(0,0,-1),36,3,300,(1,.95,.88))
if NAME=='street':
    sheet(lambda u,v:((u-.5)*60,.10*math.sin(u*31)*math.cos(v*23)-.05,-32+44*v),60,44,'snow@A')
    sheet(lambda u,v:(-.9+1.8*u+.6*math.sin(v*4),.075+.012*math.sin(v*90+u*9),-19+31*v),6,60,'hfloor@A')
    box(0,0,-24,30,9.6,8,'brick@A');box(0,9.6,-24,31,.35,9,'white@A');box(0,9.95,-24,30.4,.18,8.6,'snow@A')
    for j in range(3):
        for i in range(10):
            if j==0 and i in(4,5): continue
            x=-13.5+i*3;box(x,1.4+j*2.9,-19.98,1.9,1.8,.08,'white@A');box(x,1.5+j*2.9,-19.93,1.7,1.6,.04,'F_win@A',faces=[5]);box(x,1.32+j*2.9,-19.9,2.0,.10,.3,'snow@A')
    box(0,0,-19.4,4.6,3.0,1.2,'white@A');box(0,.2,-18.78,1.9,2.3,.05,'F_door11@A');box(0,3.0,-19.2,5,.25,1.9,'snow@A')
    for i in range(3): box(0,0,-18.4+i*.35,3-.2*i,.36-.12*i,.4,'hfloor@A')
    def tree(x,z,h,sd):
        r=random.Random(sd)
        def g(p,d,l,w,n):
            q=p+d*l;cyl(p,q,w,'bark@A',6,w*.68,False)
            if n<4 and w<.05: box(*( (p+q)/2+Vector((0,w*.7,0)) ),l*.7*abs(d.x)+w,w*.5,l*.7*abs(d.z)+w,'snow@A')
            if n:
                for k in range(3 if n>2 else 2):
                    a=r.random()*6.28;t=.45+.35*r.random();e=(d+Vector((math.cos(a)*t,.12,math.sin(a)*t))).normalized();g(q-d*l*.12*k,e,l*(.66+.12*r.random()),w*.62,n-1)
        g(Vector((x,-.1,z)),Vector((.03,1,.02)).normalized(),h*.3,h*.028,5)
    for i,(x,z,h) in enumerate(((-3.6,-7,6.5),(4.2,-9,7.2),(-7.5,-13,7),(8.5,-15,7.5),(-12,-9,7),(12.5,-8,6.6),(3.0,-3.2,5.6))): tree(x,z,h,i+3)
    for s in(-1,1):
        for i in range(12):
            x=s*(1.9+i*.9);box(x,0,-15.5,.05,1.15,.05,'metal@A');box(x+.45*s,.95,-15.5,.9,.04,.03,'metal@A');box(x+.45*s,.25,-15.5,.9,.04,.03,'metal@A')
            for k in range(4): box(x+s*.18*(k+1),.25,-15.5,.02,.8,.02,'metal@A')
    cyl((-1.9,0,-10.5),(-1.9,4.2,-10.5),.05,'metal@A');box(-1.9,4.2,-10.3,.22,.10,.55,'metal@A')
    box(1.9,.42,-8.5,1.5,.05,.4,'wood@A');box(1.9,.47,-8.5,1.5,.07,.4,'snow@A');[box(1.9+a,0,-8.5,.08,.42,.36,'metal@A') for a in(-.6,.6)]
    sun('day',(.62,-.52,-.42),3.4,(1,.90,.76),3);sc.world=bpy.data.worlds.new('w');sc.world.use_nodes=True;bg=[n for n in sc.world.node_tree.nodes if n.type=='BACKGROUND'];bg=bg[0] if bg else None
    if bg: bg.inputs[0].default_value=(.55,.72,1,1);bg.inputs[1].default_value=1.0
# ---- сборка, развёртка под свет, запекание
bm.normal_update();me=bpy.data.meshes.new(NAME);bm.to_mesh(me);ob=bpy.data.objects.new(NAME,me);sc.collection.objects.link(ob)
for n in mats: me.materials.append(mats[n])
bpy.context.view_layer.objects.active=ob;ob.select_set(True);me.uv_layers.new(name='U1');me.uv_layers.active=me.uv_layers['U1']
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.quads_convert_to_tris();bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.0016,area_weight=0,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT')
if NAME=='hall':   # соседние копии нужны только для света: их развёртку убираем в угол
    names=list(mats);U=me.uv_layers['U1'].data;side={i for i,n in enumerate(names) if n.endswith('@X')}
    bpy.ops.object.mode_set(mode='EDIT');b2=bmesh.from_edit_mesh(me);L1=b2.loops.layers.uv['U1']
    for f in b2.faces: f.select=f.material_index not in side
    bmesh.update_edit_mesh(me);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(margin=.0016,rotate=True)
    for f in b2.faces:
        if f.material_index in side:
            for l in f.loops: l[L1].uv=(-3,-3)
    bmesh.update_edit_mesh(me);bpy.ops.object.mode_set(mode='OBJECT')
sc.cycles.samples=SPP;sc.cycles.max_bounces=6;sc.cycles.diffuse_bounces=6;sc.cycles.sample_clamp_indirect=6;sc.render.bake.margin=6;sc.render.bake.use_clear=True
img=bpy.data.images.new('lm',RES,RES,float_buffer=True,alpha=True);img.colorspace_settings.name='Non-Color'
for m in mats.values(): n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=img;m.node_tree.nodes.active=n
def blur(a,w):
    for ax in(0,1):
        s=np.zeros_like(a);W=np.zeros(a.shape[:2]+(1,),np.float32)
        for d,k in w: q=np.roll(a,d,ax);s+=q*k
        a=s
    return a
for k,Ls in lights.items():
    if not Ls: continue
    for o in lights['day']+lights['night']: o.hide_render=o not in Ls
    bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=6)
    a=np.empty(RES*RES*4,np.float32);img.pixels.foreach_get(a);a=a.reshape(RES,RES,4);al=(a[...,3:]>.5).astype(np.float32);G=[(-2,.06),(-1,.24),(0,.4),(1,.24),(2,.06)];rgb=blur(a[...,:3]*al,G)/np.maximum(blur(al,G),1e-3)
    print(k,'средний свет',rgb[al[...,0]>0].mean(0),'95%',np.percentile(rgb[al[...,0]>0],95))
    q=np.clip((rgb/4),0,1)**(1/2.2);im=bpy.data.images.new('o'+k,RES,RES);im.colorspace_settings.name='Non-Color';o=np.ones((RES,RES,4),np.float32);o[...,:3]=q;im.pixels.foreach_set(o.ravel());im.filepath_raw=f'{OUT}/{NAME}_{k}.png';im.file_format='PNG';im.save()
me.calc_loop_triangles();names=list(mats);LT=me.loop_triangles;nT=len(LT);L=np.empty(nT*3,np.int32);LT.foreach_get('loops',L);mi=np.empty(nT,np.int32);LT.foreach_get('material_index',mi);vi=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',vi);co=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3)
fn=np.empty(len(me.polygons)*3,np.float32);me.polygons.foreach_get('normal',fn);pi=np.empty(nT,np.int32);LT.foreach_get('polygon_index',pi);fn=fn.reshape(-1,3)[pi]
uv=[]
for n in('U0','U1'): u=np.empty(len(me.loops)*2,np.float32);me.uv_layers[n].data.foreach_get('uv',u);uv.append(u.reshape(-1,2)[L])
P=co[vi[L]][:,[0,2,1]]*np.array([1,1,-1],np.float32);N=np.repeat(fn,3,0)[:,[0,2,1]]*np.array([1,1,-1],np.float32);D=np.concatenate([P,N,uv[0],uv[1]],1).astype(np.float32);parts=[];out=[];o=0
for i,n in enumerate(names):
    if n.endswith('@X'): continue
    k=np.repeat(mi==i,3);q=D[k]
    if len(q): out.append(q);parts.append([n,o,len(q)]);o+=len(q)
np.concatenate(out).tofile(f'{OUT}/{NAME}.bin');json.dump(parts,open(f'{OUT}/{NAME}.json','w'));print(NAME,'вершин',o,'частей',len(parts))
