"""Улица: панели домов, подъезд, машина, деревья, фонарь: python world.py ВЫХОД"""
import sys; from blib import *
import blib
OUT=sys.argv[1]; r_=np.random.default_rng(3); VC|={'leaf','glass','lampg','blade'}
FLAT.update(glass='#26343c',lampg='#fff2c8',leaf='#5f9a2c',blade='#5f8f2c')
MW,MH=2.111,1.833   # модуль фасада
def frame_(w,h,z,y,sash=2,mt='white',t=.040,x=0):
    o=[bx((w+.02,.05,t),(x,y,z+s*(h/2-t/2)),mt=mt,bev=.005,cell=.2) for s in (-1,1)]+[bx((t,.05,h),(x+s*(w/2-t/2),y,z),mt=mt,bev=.005,cell=.2) for s in (-1,1)]
    for i in range(1,sash): o.append(bx((t*.9,.045,h-.04),(x-w/2+w*i/sash+(.06 if sash==2 else 0),y,z),mt=mt,bev=.004,cell=.2))
    return o
def wall(hole,mt='panel'):
    x0,x1,z0,z1=hole; W2=MW/2-.012; o=[]
    for a,b,c,d in ((-W2,x0,0,MH),(x1,W2,0,MH),(x0,x1,0,z0),(x0,x1,z1,MH)):
        if b-a>.01 and d-c>.01: q=bx((b-a,.16,d-c-.0),((a+b)/2,.08,(c+d)/2),mt=mt,bev=0,cell=.12); o.append(q)
    b=[bx((MW,.10,.03),(0,.09,0),mt='pbk',bev=0,cell=0),bx((.03,.10,MH),(MW/2,.09,MH/2),mt='pbk',bev=0,cell=0)]; return o+b
def curtain(w,h,x,z,y,mt='sheet'):
    v=[];f=[];N=36
    for i in range(N+1):
        u=i/N; X=x-w/2+w*u; q=.016*math.sin(u*w*95)+.006*math.sin(u*31)
        for j in range(5): k=j/4; v.append((X*(1)+0,y+q*(1+.4*(1-k)),z-h/2+h*k))
        if i<N: f+=[(i*5+j,i*5+5+j,i*5+6+j,i*5+1+j) for j in range(4)]
    return obj('cu',v,f,m(mt))
def room_(w,h,z,x=0,y=.42): return bx((w+.8,.02,h+1.6),(x,y,z),mt='matte',bev=0,cell=.2)
def win(kind):
    o=wall((-.52,.52,.62,1.52)); o+=frame_(1.04,.90,1.07,.10,2); o.append(bx((1.0,.006,.86),(0,.105,1.07),mt='glass',bev=0,cell=.2)); o.append(bx((1.16,.13,.022),(0,-.035,.612),(-.08,0,0),'zinc',.003,.2)); 
    if kind==0: o+=[curtain(.34,.86,-.34,1.07,.20,'sheet'),curtain(.30,.86,.36,1.07,.20,'sheet')]
    if kind==1: o+=[curtain(.98,.86,0,1.07,.20,'tred')]; o+=[bx((.42,.20,.30),(.30,-.14,.38),mt='pgr',bev=.02,cell=.1),lat([(0,.004),(.02,.006),(.11,.002),(.115,0),(0,0)],'pbk',(.25,-.241,.38),(math.pi/2,0,0),30)]
    o.append(room_(1.04,.9,1.07)); return o
def bal(kind):
    o=wall((-.62,.62,.10,1.52)); o+=frame_(.52,1.42,.81,.10,1,x=-.34)+frame_(.68,.90,1.07,.10,1,x=.28); o.append(bx((.68,.06,.50),(.28,.10,.36),mt='panel',bev=.004,cell=.15)); o+=[bx((.48,.006,1.3),(-.34,.105,.81),mt='glass',bev=0,cell=.2),bx((.64,.006,.86),(.28,.105,1.07),mt='glass',bev=0,cell=.2),curtain(.30,.86,.42,1.07,.20,'sheet'),room_(1.2,1.4,.81)]
    o.append(bx((1.62,.62,.075),(0,-.30,.0375),mt='panel',bev=.008,cell=.12)); D0=-.585
    if kind==0:
        for i in range(17): x=-.77+i*1.54/16; o.append(rod((x,D0,.07),(x,D0,.66),.0085,'iron',6))
        for s in (-1,1):
            for i in range(5): y=D0+.10*(i+.5); o.append(rod((s*.785,y,.07),(s*.785,y,.66),.0085,'iron',6))
            o.append(bx((.022,.60,.024),(s*.785,-.30,.67),mt='iron',bev=.004,cell=.2))
        o.append(bx((1.60,.026,.026),(0,D0,.67),mt='iron',bev=.004,cell=.2))
        for i in range(3): x=-.5+i*.5; o.append(bx((.36,.13,.12),(x,D0-.055,.60),mt='carG' if i%2 else 'tred',bev=.012,cell=.08))
        for i in range(90): 
            x=-.5+(i%3)*.5+r_.uniform(-.16,.16); y=D0-.055+r_.uniform(-.06,.05); z=.67+r_.uniform(0,.10); o.append(blob_leaf(x,y,z,i))
    else:
        o.append(bx((1.60,.03,.60),(0,D0,.37),mt='plas',bev=.006,cell=.1)); [o.append(bx((.03,.60,.60),(s*.785,-.30,.37),mt='plas',bev=.006,cell=.1)) for s in (-1,1)]
        o+=frame_(1.60,1.02,1.18,D0,4,t=.036); o.append(bx((1.56,.006,.98),(0,D0+.004,1.18),mt='glass',bev=0,cell=.2)); [o.append(bx((.006,.56,.98),(s*.785,-.30,1.18),mt='glass',bev=0,cell=.2)) for s in (-1,1)]; o.append(bx((1.66,.66,.03),(0,-.30,1.71),mt='zinc',bev=.004,cell=.15)); o.append(curtain(.6,.95,.4,1.18,D0+.08,'sheet'))
    return o
def blob_leaf(x,y,z,i): s=.03; a=r_.uniform(0,TAU); q=obj('lf',[(-s,0,0),(0,-s*.5,s*.8),(s,0,0),(0,s*.5,s*1.7)],[(0,1,2,3)],m('gloss' if i%4==0 else 'leaf')); q.location=(x,y,z); q.rotation_euler=(r_.uniform(-.6,.6),r_.uniform(-.6,.6),a); return q
def door():
    o=wall((-.50,.50,.12,1.42)); o+=[bx((.96,.05,1.28),(0,.10,.76),mt='carG',bev=.006,cell=.12)]; [o.append(bx((.36,.02,.50),(x,.072,z),mt='carG',bev=.006,cell=.12)) for x in (-.23,.23) for z in (.46,1.06)]; o.append(rod((.05,.03,.66),(.05,.03,.90),.012,'zinc')); o.append(bx((1.5,.86,.07),(0,-.40,1.60),mt='panel',bev=.008,cell=.12)); [o.append(rod((s*.66,-.76,0),(s*.66,-.76,1.57),.022,'iron')) for s in (-1,1)]
    for i in range(2): o.append(bx((1.5,.86-.26*i,.06),(0,-.40+.13*i,.03+.06*i),mt='curb',bev=.008,cell=.12))
    o.append(bx((.20,.03,.12),(-.68,-.0,1.0),mt='blue',bev=.004,cell=0)); return o
for n,o in (('win0',win(0)),('win1',win(1)),('bal0',bal(0)),('bal1',bal(1)),('door',door())): export(n,o,ao=12); [D.objects.remove(q) for q in o]
say('фасад')
# ---------- машина: хэтчбек
def car():
    L,Wd=2.70,1.10; X=np.linspace(-L/2,L/2,46); o=[]
    top=lambda y: np.interp(y,[-1.35,-1.30,-1.1,-.62,-.5,0,.8,1.18,1.30,1.35],[.36,.44,.49,.545,.555,.57,.58,.57,.50,.40]); bot=lambda y: np.interp(y,[-1.35,-1.2,-1.0,1.0,1.2,1.35],[.20,.15,.135,.135,.17,.24]); hw=lambda y: np.interp(y,[-1.35,-1.28,-1.0,0,1.0,1.28,1.35],[.36,.47,.535,.55,.54,.49,.40])
    v=[];f=[];K=28
    for y in X:
        a,b,w=top(y),bot(y),hw(y)
        for k in range(K): t=TAU*k/K; cx,cz=math.cos(t),math.sin(t); e=.32; v.append((w*math.copysign(abs(cx)**e,cx)*(1-.05*max(0,cz)),y,(a+b)/2+(a-b)/2*math.copysign(abs(cz)**(.42),cz)))
    f=grid_faces(K,len(X)); f+=[tuple(range(K))[::-1],tuple((len(X)-1)*K+i for i in range(K))]; b=obj('b',v,f,m('carR')); bm=bmesh.new(); bm.from_mesh(b.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(b.data); bm.free()
    for y in (-.84,.82):
        c=lathe('c',[(0,-.7),(.232,-.7),(.232,.7),(0,.7)],m('pbk'),48); c.rotation_euler=(0,math.pi/2,0); c.location=(0,y,.20); bm=bmesh.new(); bm.from_mesh(c.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(c.data); bm.free(); q=b.modifiers.new('x','BOOLEAN'); q.operation='DIFFERENCE'; q.object=c; q.solver='EXACT'; bpy.context.view_layer.update(); b=bake(b,m('carR')); D.objects.remove(c)
        ar=lat([(.205,-.40),(.236,-.40),(.236,.40),(.205,.40)],'pbk',(0,y,.20),(0,math.pi/2,0),40,close=True) if 0 else None
        o.append(bx((.80,.42,.34),(0,y,.24),mt='pbk',bev=.02,cell=0))
        for s in (-1,1):
            W_=[lat([(.13,-.07),(.18,-.085),(.198,-.06),(.200,0),(.198,.06),(.18,.085),(.13,.07)],'rub',(s*.46,y,.20),(0,math.pi/2,0),44,close=True),lat([(0,.035),(.03,.045),(.05,.030),(.115,.045),(.135,.075),(.138,.0),(0,.0)],'zinc',(s*.46,y,.20),(0,s*math.pi/2,0),44)]; [W_.append(lat([(0,.0012),(.016,.001),(.018,0),(0,0)],'pbk',(s*(.46+.042),y+.080*math.cos(a),.20+.080*math.sin(a)),(0,s*math.pi/2,0),14)) for a in np.arange(6)*TAU/6]; o+=W_
    finish(b,cell=.10,ang=40); o.append(b)
    # кабина: стекло целиком, поверх крыша и стойки
    P=[(-.62,.545),(-.22,.90),(.0,.945),(.55,.94),(.93,.86),(1.20,.565)]
    def cab(off,mt,sel=None):
        v=[];f=[]; pr=bez([(y,0,z) for y,z in P],40)[:,[0,2]]; n=len(pr)
        for y,z in pr: k=(z-.55)/.4; w=.505-.085*k+off; [v.append((x*w,y,z+off*(1 if k>.8 else .3)-(.0 if abs(x)<.9 else .012))) for x in (-1,-.86,-.5,0,.5,.86,1)]
        for i in range(n-1): f+=[(i*7+j,i*7+j+1,i*7+8+j,i*7+7+j) for j in range(6)]
        return v,f,pr
    v,f,pr=cab(0,'glass'); base=len(v); [v.append((s*.515,y,.55)) for y,_ in pr for s in (-1,1)]; n=len(pr)
    for i in range(n-1): f+=[(i*7,i*7+7,base+2*i+2,base+2*i),(i*7+6,base+2*i+1,base+2*i+3,i*7+13)]
    g=obj('g',v,f,m('glass')); bm=bmesh.new(); bm.from_mesh(g.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(g.data); bm.free(); finish(g,cell=0,ang=40); o.append(g)
    v,f,pr=cab(.008,'carR'); f=[q for i,q in enumerate(f) if .905<v[q[0]][2] or (i%6 in (0,5) )]; r=obj('r',v,f,m('carR')); q=r.modifiers.new('s','SOLIDIFY'); q.thickness=.014; r=bake(r,m('carR')); finish(r,cell=0,ang=40); o.append(r)
    for s in (-1,1):
        o.append(pipe([(s*.462,.10,.935),(s*.518,.12,.56)],[.018,.022],'carR',10,8)); o.append(pipe([(s*.455,.70,.915),(s*.515,.86,.56)],[.022,.05],'carR',10,8)); o.append(blob('mr',[((s*.585,-.40,.62),(.05,.035,.035))],m('pbk'),None,.006,4)); o.append(bx((.010,.12,.020),(s*.548,.02,.47),mt='pbk',bev=.004,cell=0)); o.append(bx((.012,2.0,.045),(s*.545,0,.30),mt='pbk',bev=.004,cell=.2)); o.append(blob('hl',[((s*.36,-1.315,.40),(.085,.035,.050))],m('lampg'),None,.006,4)); o.append(blob('tl',[((s*.42,1.315,.46),(.06,.032,.070))],m('lips'),None,.006,4))
    o.append(bx((1.0,.07,.10),(0,-1.335,.235),mt='pbk',bev=.02,cell=.1)); o.append(bx((1.0,.07,.10),(0,1.335,.27),mt='pbk',bev=.02,cell=.1)); o.append(bx((.34,.02,.075),(0,-1.375,.25),mt='white',bev=.004,cell=0)); o.append(bx((.46,.03,.05),(0,-1.335,.40),mt='pbk',bev=.01,cell=0)); return o
c_=car(); export('car',c_,ao=14); [D.objects.remove(q) for q in c_]
FLAT['lips']='#b81410'
# ---------- фонарь, урна, забор
lp=[lat([(0,3.6),(.022,3.6),(.030,1.2),(.048,1.1),(.052,.12),(.075,.10),(.08,0)],'zinc',seg=20),pipe([(0,0,3.55),(0,0,3.85),(.16,0,4.02),(.60,0,4.06)],[.022,.018],'zinc',12,24),bx((.42,.15,.06),(.74,0,4.05),(0,-.05,0),'pgr',.02,.1),bx((.32,.11,.015),(.75,0,4.015),(0,-.05,0),'lampg',.004,0)]; export('lamp',lp,ao=8); [D.objects.remove(q) for q in lp]
# ---------- деревья: ствол с ветвями и отдельные листья
def tree(k,H,R):
    P=[];o=[]; tips=[]; o.append(loft('tr',[(0,0,-.05),(.03,.02,H*.25),(-.03,.03,H*.5),(.02,-.02,H*.8)],[.13,.092,.075,.03],m('bark'),16,30,fold=.006,ff=2,seed=k)); cr=Vector((0,0,H*.66))
    for i in range(16):
        a=i*2.4+k; z=H*(.30+.030*i); q=Vector((math.cos(a),math.sin(a),.0))*R*r_.uniform(.62,.95)*(1-.35*max(0,i-10)/6); e=Vector((0,0,z))+q+Vector((0,0,R*r_.uniform(.25,.6))); mid=Vector((0,0,z))*.5+e*.5+Vector((0,0,.10)); o.append(loft('br',[(0,0,z),mid,e],[.036,.022,.008],m('bark'),7,10)); tips+=[e,mid.lerp(e,.5),mid.lerp(e,.75)]
    cl=[t+Vector(r_.normal(0,.10,3)) for t in tips]+[cr+Vector((r_.normal(0,.35)*R,r_.normal(0,.35)*R,r_.uniform(-.1,.9)*R)) for _ in range(12)]
    V=[];N=[];C=[];O=[];I=[]
    shape=[(0,0,0),(-.42,.10,.35),(0,0,.42),(.42,.10,.35),(-.30,.05,.75),(.30,.05,.75),(0,-.10,1.05)]; F=[(0,2,1),(0,3,2),(1,2,4),(2,3,5),(2,6,4),(2,5,6)]
    for c in cl:
        rr=r_.uniform(.22,.34)*R/.95; tone=r_.uniform(0,1)
        for _ in range(46):
            d=Vector(r_.normal(0,1,3)).normalized(); p=c+d*rr*r_.uniform(.35,1)**.6; n=(d+(p-cr).normalized()*1.1+Vector((0,0,.45))).normalized(); s=r_.uniform(.075,.12); up=(d*.6+Vector((r_.normal(0,.6),r_.normal(0,.6),-.5))).normalized(); M_=n.to_track_quat('Y','Z').to_matrix(); a=r_.uniform(0,TAU); b=len(V); dep=min(1,(p-cr).length/(R*1.05)); 
            for x,y,z in shape: q=Vector((x*math.cos(a)-(z-.5)*math.sin(a),y,x*math.sin(a)+(z-.5)*math.cos(a))); V.append(p+M_@(q*s)); N.append(n); t=.35*tone+.65*r_.random(); C.append(hx('#3f7a1c')*(1-t)+hx('#a6c13c')*t); O.append(.25+.75*dep**1.6)
            I+=[b+i for f_ in F for i in f_]
    export(f'tree{k}',o,ao=6); items.append(dict(part=f'tree{k}',cls='leaf',p=put((Y(np.array(V))*KK).astype('f')),n=put((Y(np.array(N))*127).astype('i1')),o=put((np.array(O)[:,None]*255).astype('u1')),i=put(np.array(I,'u4')),c=put((np.array(C)*255).astype('u1')))); [D.objects.remove(q) for q in o]; say('дерево',k,len(V))
for k,(H_,R_) in enumerate(((2.7,.95),(3.1,1.05),(2.3,.85))): tree(k,H_,R_)
save(OUT,'world')
