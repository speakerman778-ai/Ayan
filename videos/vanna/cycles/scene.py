"""Проба 5.65 c: сцена во дворе. Состояние кадра — функция set_frame(f), одна непрерывная камера."""
import sys, os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
from mathutils.bvhtree import BVHTree
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
G=lambda *a:None
# ---------- материалы
W_grey=m_wood('w_grey','#4a3220','#a98358',moss=.0); W_moss=m_wood('w_moss','#3a2716','#8f6b45',moss=1); W_warm=m_wood('w_warm','#5d2c10','#a4622f'); W_log=m_wood('w_log','#5a2c12','#b8743a',axis=0); W_fence=m_wood('w_fence','#4a3020','#a07a50','#3f8f86',peel=.5); W_trim=m_wood('w_trim','#6a4a2c','#b89468','#e9e2cf',peel=.40); W_green=m_wood('w_green','#5a3c22','#a07c50','#1f6a4c',peel=.44); W_tray=m_wood('w_tray','#6e3f1c','#c98c50',axis=1)
ENA=m_enamel(); COP=m_metal('copper','#b4602c','#6e2c10',.3); BRASS=m_metal('brass','#c8903a','#7a4a16',.28); STEEL=m_metal('steel','#8d8f8c','#4a4640',.36); CHROME=m_metal('chrome','#d8dade','#a09c94',.12,wear=.7); IRON=m_metal('iron','#3a3532','#5c2e16',.55); ROOF=m_metal('roof','#6a5f68','#7a4e3a',.6)
SKIN=m_skin('skin'); TEL=m_knit('tel',('#f0e9dc','#1b3f94',.052)); CUFF=m_knit('cuff',None,'#1b3f94'); RED=m_plain('red','#b3150f',.38,sc=40); REDW=m_knit('trunks',None,'#b81f18'); BLK=m_plain('blk','#0a0706',.16,bump=0); HAIR=m_plain('hair','#2a130a',.42,bump=0); WHITE=m_plain('white','#f1ece0',.5); YEL=m_plain('duck','#f2b10e',.3,bump=.05,**{'Subsurface Weight':.15,'Subsurface Scale':.02,'Coat Weight':.4}); ORG=m_plain('org','#e2590f',.35); RUB=m_plain('rubber','#17181a',.6)
L_ol=m_leaf('leaf_ol','#4b5208','#9aa02a'); L_dk=m_leaf('leaf_dk','#2f4a0c','#76871c'); L_gr=m_leaf('leaf_gr','#565a06','#b3a838'); L_cab=m_leaf('leaf_cab','#5c7f3a','#b4c47a',.3); P_red=m_leaf('pop','#c2160c','#f0401a',.4); P_wh=m_leaf('dais','#e9e4d4','#ffffff',.3); P_yel=m_leaf('sun','#e88a12','#ffc832',.4)
def m_ground():
    t=NT('ground'); v=t.coord(); n=t.noise(v,1.6,8,.6); f=t.noise(v,24,8,.7); col=t.mix(t.ramp(f,[(.3,0.0),(.7,1.0)]),'#5a3a1c','#a67a46'); col=t.mix(1,col,t.ramp(n,[(.3,.7),(.7,1.15)]),'MULTIPLY'); vo=t.add('TexVoronoi',{'Vector':v,'Scale':16}).outputs[0]; h=t.math('ADD',t.math('MULTIPLY',f,1.0),t.math('MULTIPLY',t.ramp(vo,[(0,1.0),(.45,0.0)]),.5)); t.pbr(col,.92,0,t.bump(h,.8,.03)); return t.m
def m_cap():
    t=NT('cap'); u=t.add('SeparateXYZ',{0:t.coord('UV')}).outputs; a=t.math('MULTIPLY',u[0],22); b=t.math('MULTIPLY',u[1],7.4); row=t.math('MULTIPLY',t.math('FLOOR',b),.5); fx=t.math('SUBTRACT',t.math('FRACT',t.math('ADD',a,row)),.5); fy=t.math('SUBTRACT',t.math('FRACT',b),.5); d=t.math('SQRT',t.math('ADD',t.math('MULTIPLY',fx,fx),t.math('MULTIPLY',fy,fy))); col=t.mix(t.ramp(d,[(.23,1.0),(.27,0.0)]),'#cf2f6a','#fff0ea'); v=t.coord(); h=t.noise(v,26,6,.6); t.pbr(col,.34,0,t.bump(h,.35,.008),**{'Subsurface Weight':.12,'Subsurface Scale':.02,'Coat Weight':.35,'Coat Roughness':.2,'Sheen Weight':.2}); return t.m
CAPM=m_cap()
def m_text(name,txt,bg,fg):
    from PIL import Image,ImageDraw,ImageFont
    im=Image.new('RGB',(512,192),bg); d=ImageDraw.Draw(im); f=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Black.otf',120); w=d.textlength(txt,font=f); d.text(((512-w)/2,22),txt,font=f,fill=fg); p=f'/tmp/{name}.png'; im.save(p); t=NT(name); i=t.add('TexImage'); i.image=D.images.load(p); t.pbr(i.outputs[0],.5); return t.m

# ---------- двор
gx=np.linspace(-9,9,150); gy=np.linspace(-6,14,150); V=[];
for y in gy:
    for x in gx: V.append((x,y,.035*noise.noise(Vector((x*1.3,y*1.3,0)))+.012*noise.noise(Vector((x*6,y*6,3)))+.25*max(0,(y-4)/10)))
obj('ground',V,[(j*150+i,j*150+i+1,(j+1)*150+i+1,(j+1)*150+i) for j in range(149) for i in range(149)],m_ground())
# камешки, веточки, опавшие листья
P=np.c_[rng.uniform(-2.6,2.6,520),rng.uniform(-3.4,2.4,520),np.zeros(520)]; ico=[(0,0,1),(.9,0,.3),(.2,.9,.3),(-.8,.5,.3),(-.7,-.6,.3),(.3,-.9,.3)]; cards('peb',P,rng.normal(size=(520,3)),rng.uniform(.006,.026,520),m_plain('peb','#8d6a45',.9),(ico,[(0,1,2),(0,2,3),(0,3,4),(0,4,5),(0,5,1)]),up=np.tile((0,0,1.),(520,1))+rng.normal(0,.2,(520,3)))
LEAF=([(0,0,0),(.32,.05,.3),(.36,.06,.55),(0,-.03,1),(-.36,.06,.55),(-.32,.05,.3),(0,-.06,.45)],[(0,1,6),(1,2,6),(2,3,6),(3,4,6),(4,5,6),(5,0,6)])
BLADE=([(-.03,0,0),(.03,0,0),(.05,.04,.35),(-.05,.04,.35),(.04,.17,.7),(-.04,.17,.7),(.0,.42,.96)],[(0,1,2,3),(3,2,4,5),(5,4,6)])
n=260; cards('fallen',np.c_[rng.uniform(-2.4,2.4,n),rng.uniform(-3,2,n),rng.uniform(.012,.03,n)],np.tile((0,0,1.),(n,1))+rng.normal(0,.25,(n,3)),rng.uniform(.03,.07,n),L_gr,LEAF,up=np.c_[rng.normal(size=(n,2)),rng.normal(0,.1,n)])
def grass(name,cx,cy,rx,ry,tufts,h,mat,skip=None):
    p=[];u=[];nn=[];s=[]
    for _ in range(tufts):
        x,y=cx+rng.uniform(-rx,rx),cy+rng.uniform(-ry,ry)
        if skip and skip(x,y): continue
        for _ in range(17): a=rng.uniform(0,TAU); l=rng.uniform(.15,.75); p.append((x+rng.normal(0,.035),y+rng.normal(0,.035),0)); u.append((math.cos(a)*l,math.sin(a)*l,1)); nn.append((-math.cos(a),-math.sin(a),l)); s.append(h*rng.uniform(.5,1.2))
    cards(name,p,nn,s,mat,BLADE,up=u)
path=lambda x,y: abs(x-.25*math.sin(y*.9))<1.02 and y<1.6
grass('g1',0,0,5,3.4,900,.2,L_gr,path); grass('g2',0,3,7,2.6,700,.3,L_ol,lambda x,y:y<1.5); grass('g3',-1.15,-1.7,.32,1.1,50,.2,L_gr); grass('g4',1.3,-1.5,.35,1.2,60,.32,L_ol); grass('g5',0,1.75,1.7,.3,70,.26,L_dk)
def flower(x,y,h,mat,r,np_=11,core='#d99a10',tilt=(0,-.5,.8)):
    tubes('stem',[[(x,y,0),(x+rng.normal(0,.02),y,h*.5),(x+rng.normal(0,.03),y-.02,h)]],.006 if r<.08 else .014,L_dk); c=np.array((x,y-.02,h)); t=np.array(tilt)+rng.normal(0,.2,3); t/=np.linalg.norm(t); a=np.cross(t,(1,0,0)); a/=np.linalg.norm(a); b=np.cross(t,a); k=np_
    for ring in range(2 if r>.08 else 1): U=[a*math.cos(TAU*(i+ring*.5)/k)+b*math.sin(TAU*(i+ring*.5)/k)+t*(.12+.2*ring) for i in range(k)]; cards('pet',np.tile(c,(k,1)),np.tile(t,(k,1)),r*rng.uniform(.9,1.1,k),mat,([(-.08,0,.1),(.08,0,.1),(.2,.05,.6),(0,-.02,1),(-.2,.05,.6)],[(0,1,2,3,4)]),up=U)
    o=blob('core',[(tuple(c+t*r*.08),(r*.3,)*3)],None,vox=r*.09,smooth=2); o.data.materials.append(m_plain('core'+core,core,.8,bump=.6,sc=200) if 'core'+core not in D.materials else D.materials['core'+core])
for i in range(24): s=rng.choice((-1,1)); flower(s*rng.uniform(.98,1.7),rng.uniform(-2.4,.6),rng.uniform(.2,.36),P_wh,.042)
for i in range(16): s=rng.choice((-1,1)); flower(s*rng.uniform(1.05,2.0),rng.uniform(-1.2,1.6),rng.uniform(.4,.62),P_red,.06,6,'#1a1008')
for x,y,h in [(-1.35,.65,1.25),(-1.62,1.0,1.55),(-1.2,1.15,1.0),(-1.85,.35,1.35),(-1.0,.8,1.5),(-.86,1.15,1.78),(1.12,.95,1.62),(1.42,.75,1.05),(1.3,1.3,1.6)]:
    flower(x,y,h,P_yel,.17,17,'#2c1408'); k=9; cards('sl',[(x,y,h*(.2+.07*i)) for i in range(k)],[(0,0,1)]*k,rng.uniform(.24,.34,k),L_dk,LEAF,up=[(math.cos(i*2.4),math.sin(i*2.4),.25) for i in range(k)])
def cabbage(x,y,s):
    p=[];u=[];nn=[];z=[]
    for i in range(26): a=i*2.4; k=i/26; p.append((x+.03*math.cos(a)*s,y+.03*math.sin(a)*s,.03)); u.append((math.cos(a)*(1-k*.85),math.sin(a)*(1-k*.85),.25+k)); nn.append((-math.cos(a)*k,-math.sin(a)*k,1)); z.append(s*(.34-.17*k))
    cards('cab',p,nn,z,L_cab,([(0,0,0),(.3,.1,.25),(.5,.2,.6),(.28,.3,.95),(0,.22,1.02),(-.28,.3,.95),(-.5,.2,.6),(-.3,.1,.25),(0,-.02,.5)],[(i,(i+1)%8,8) for i in range(8)]),up=u)
for a in [(-1.0,-.95,.9),(-1.4,-.35,1.0),(1.12,-.55,1.0),(1.5,.1,1.1),(1.2,.6,.9),(-.95,-2.2,.8)]: cabbage(*a)
# забор
for i in range(26): x=-5.2+i*.2; h=1.15+rng.uniform(-.06,.06); box('pl',(.165,.028,h),(x,2.55+rng.normal(0,.008),h/2),(0,rng.normal(0,.015),0),W_fence,bevel=.008,jit=.003)
for z in (.35,.9): box('rail',(5.2,.05,.09),(-2.6,2.6,z),(0,0,0),W_grey)
# баня из брёвен
bx,by=2.0,3.1
for i in range(15):
    z=.14+i*.19; o=lathe('log',[(0,-1.9),(.085,-1.9),(.1,-1.88),(.102,0),(.1,1.88),(.085,1.9),(0,1.9)],None,20); o.data.materials.append(m_wood('w_logz','#5a2c12','#b8743a') if 'w_logz' not in D.materials else D.materials['w_logz']); o.rotation_euler=(rng.uniform(0,6),0,0); o.rotation_euler=(0,math.pi/2,rng.normal(0,.002)); o.location=(bx,by+rng.normal(0,.008),z)
    if i%2==0:
        for ex in (bx-1.72,): o2=o.copy(); link(o2); o2.scale=(1,1,.35); o2.rotation_euler=(math.pi/2,0,0); o2.location=(ex,by+.4,z+.095)
wx,wz=bx-.95,1.35
box('win',(.62,.05,.74),(wx,by-.1,wz),(0,0,0),m_plain('glass','#1b2a30',.06,bump=0)); box('curt',(.6,.01,.34),(wx,by-.13,wz+.18),(0,0,0),m_plain('lace','#e8e2d2',.9,bump=.8,sc=120))
for sx in (-1,1): box('t',(.1,.07,.92),(wx+sx*.36,by-.13,wz),(0,0,0),W_green)
for z,w in ((.46,1.0),(-.45,.92)): box('t',(w,.09,.11),(wx,by-.14,wz+z),(0,0,0),W_green)
for i in range(7): box('carv',(.09,.03,.09),(wx-.36+i*.12,by-.19,wz+.46),(0,math.pi/4,0),W_trim,bevel=.01); 
for sx in (-1,1):
    for k in range(5): box('carv',(.055,.03,.055),(wx+sx*.36,by-.175,wz-.3+k*.15),(0,math.pi/4,0),W_trim,bevel=.008)
box('gable',(.8,.05,.2),(wx,by-.13,wz+.6),(0,0,0),W_trim); box('m1',(.03,.05,.74),(wx,by-.14,wz),(0,0,0),W_trim); box('m2',(.62,.05,.03),(wx,by-.14,wz+.02),(0,0,0),W_trim)
for i in range(3): lathe('pot',[(0,0),(.05,0),(.07,.11),(.08,.11),(.08,.13),(.06,.13),(0,.12)],ORG,20,loc=(wx-.2+i*.2,by-.2,wz-.4)); k=26; q=rng.normal(size=(k,3)); q[:,2]=abs(q[:,2]); cards('ger',np.tile((wx-.2+i*.2,by-.2,wz-.27),(k,1)),q+(0,0,1),rng.uniform(.05,.1,k),L_dk,LEAF,up=q); cards('gerf',np.tile((wx-.2+i*.2,by-.2,wz-.2),(k,1))+q*.035,q,.035,P_red,LEAF,up=q)
box('roof',(4.6,1.7,.05),(bx,by+.35,3.35),(-.62,0,0),ROOF)
for i in range(10): box('seam',(.03,1.7,.05),(bx-2.2+i*.48,by+.33,3.39),(-.62,0,0),ROOF)
BR=m_plain('brick','#a14a30',.85,sc=30,bump=.6)
for j in range(9):
    for i in range(3): box('br',(.17,.4,.075),(bx-.9+i*.18+(j%2)*.05,by+.7,3.5+j*.088),(0,0,0),BR,bevel=.008,jit=.003)
# поленница
for r in range(7):
    for c in range(8):
        o=lathe('wd',[(0,-.2),(.06,-.2),(.068,-.19),(.068,.19),(.06,.2),(0,.2)],W_grey,12); o.rotation_euler=(math.pi/2,0,0); o.location=(bx-.35+c*.145+(r%2)*.07,by-.42,.08+r*.128); o.scale=(rng.uniform(.8,1.08),)*2+(1,)
# деревья
def tree(x,y,H,spread,leaves,ls,mat,trunk,apples=0,bark='#4a3526',lo=.35):
    BK=m_wood('bark'+bark+str(x),'#20140c',bark); br=[];tips=[]
    br.append(([(x,y,-.05),(x+.06,y,H*.3),(x-.03,y+.04,H*.62),(x+.05,y,H)],trunk))
    for i in range(15):
        z=H*(lo+.6*i/15); a=i*2.4+rng.uniform(-.3,.3); L=spread*(1.05-.5*i/15); q=[(x,y,z)]
        for k in (1,2,3): q.append((x+math.cos(a)*L*k/3+rng.normal(0,.05),y+math.sin(a)*L*k/3+rng.normal(0,.05),z+L*.35*(k/3)**.8-(.12*L if k==3 else 0)))
        br.append((q,trunk*.36))
        for k in range(5): p=np.array(q[1+k%3]); e=p+np.array((rng.normal(0,.3),rng.normal(0,.3),rng.normal(.05,.2)))*spread*.62; br.append(([tuple(p),tuple((p+e)/2+(0,0,.05)),tuple(e)],trunk*.13)); tips+=[(p+e)/2,e,p]
    for q,r in br: loft('br',q,[r,r*.85,r*.6,r*.35],BK,10,14,cap=False)
    T=np.array(tips); idx=rng.integers(0,len(T),leaves); P=T[idx]+rng.normal(0,.13*spread,(leaves,3)); U=rng.normal(size=(leaves,3)); U[:,2]-=.7; cards('leaves',P,rng.normal(size=(leaves,3)),rng.uniform(.6,1.25,leaves)*ls,mat,LEAF,up=U)
    for i in range(apples): p=T[rng.integers(0,len(T))]; lathe('apple',[(0,.052),(.02,.062),(.05,.05),(.065,.012),(.052,-.04),(.02,-.056),(0,-.05)],APP,18,loc=tuple(p+rng.normal(0,.07,3)-(0,0,.08)))
APP=m_plain('apple','#b51d12',.22,bump=.04,sc=20,**{'Coat Weight':.4})
tree(-1.75,1.75,3.6,1.45,8500,.085,L_ol,.1,26); tree(1.95,1.95,3.7,1.15,5200,.08,L_gr,.07,14,'#c9c1b0',.5)
for i in range(9): x=-8+i*2+rng.uniform(-.5,.5); tree(x,rng.uniform(7,10),4.6,1.9,2600,.26,L_dk,.14,0,'#5a4a38')
# бельё
loft('rope',[(-3.4,2.1,2.0),(-1.2,2.15,1.84),(.6,2.2,2.02)],[.006,.006],WHITE,6,20)
for i,(c,w) in enumerate((('#e9e2d2',.5),('#c9553a',.42),('#e0a93a',.36))):
    x0=-1.35+i*.56; vv=[(x0+w*a/14,2.16+.03*math.sin(a*.9+i)*(b/14)+.02*math.sin(b*.5+a),1.87-.62*b/14-.02*math.sin(a/14*3.14)) for b in range(15) for a in range(15)]; o=obj('cloth',vv,[(b*15+a,b*15+a+1,b*15+a+16,b*15+a+15) for b in range(14) for a in range(14)],m_knit('cl'+c,None,c)); o.modifiers.new('s','SOLIDIFY').thickness=.004
# инвентарь
lathe('can',[(0,0),(.13,0),(.14,.02),(.13,.28),(.12,.29),(.115,.28),(.12,.02),(0,.02)],STEEL,40,loc=(-.98,.28,0)); o=loft('spout',[(-.86,.24,.05),(-.72,.2,.2),(-.6,.17,.34)],[.03,.022,.018],STEEL,16); lathe('rose',[(0,.03),(.05,.03),(.055,.02),(.018,-.02)],STEEL,24,loc=(-.6,.17,.35)); loft('hand',[(-.98,.28,.27),(-1.06,.3,.42),(-1.13,.32,.3),(-1.1,.31,.12)],[.01]*3,STEEL,10)
# пни-опоры
STX=[(-.62,-.27),(.62,-.27),(-.62,.27),(.62,.27)]
RINGS=m_wood('rings','#6a4525','#c79c62'); SPL=m_wood('bark2','#3c2616','#8a6440',moss=.45)
for i,(x,y) in enumerate(STX):
    h=.585; o=lathe('stump',[(0,0),(.15,0),(.142,.1),(.13,.3),(.135,h-.02),(.125,h),(0,h)],SPL,40,loc=(x,y,0),fn=lambda q,a,k:[q[0]*(1+.05*math.sin(a*9+i)+.03*math.sin(a*23)),q[1]*(1+.05*math.sin(a*9+i)+.03*math.sin(a*23)),q[2]]); lathe('stop',[(0,h+.004),(.12,h+.003),(.12,h-.01)],W_grey,32,loc=(x,y,0))
    k=16; a=rng.uniform(0,TAU,k); cards('stg',np.c_[x+.15*np.cos(a),y+.15*np.sin(a),np.zeros(k)],np.c_[np.cos(a),np.sin(a),0*a],rng.uniform(.08,.17,k),L_gr,BLADE,up=np.c_[np.cos(a)*.5,np.sin(a)*.5,1+0*a])

# ---------- ванна (всё, что трясётся, — дети ROOT)
ROOT=empty('ROOT'); Z0=.72; A,B=.86,.42
TP=[(-.23,0),(-.12,.015),(-.05,.09),(-.02,.24),(0,.5)]; TI=[(-.03,.5),(-.05,.24),(-.085,.12),(-.15,.05),(-.25,.035)]
def oval(name,prof,a0,a1,mat,seg=120,close=True):
    full=a1-a0>6.28; n=seg if full else seg+1; v=[];uv=[]
    for (r,z) in prof:
        for i in range(n): a=a0+(a1-a0)*i/seg; v.append((math.cos(a)*(A+r),math.sin(a)*(B+r),Z0+z)); uv.append((a/TAU,z))
    m=len(prof); f=[]
    for j in range(m if close else m-1):
        for i in range(n if full else n-1): b=(i+1)%n; k=(j+1)%m; f.append((j*n+i,j*n+b,k*n+b,k*n+i))
    if not full: f+=[tuple(j*n for j in range(m)),tuple(j*n+n-1 for j in range(m))[::-1]]
    o=obj(name,v,f,mat,uv,parent=ROOT); e=o.modifiers.new('e','EDGE_SPLIT'); e.split_angle=.9; return o
WALL=TP+TI; C0,C1=math.radians(-152),math.radians(-30)
oval('tub_back',WALL,C1,C0+TAU,ENA,100)
rim=[(-.035,.49),(.0,.49),(.045,.5),(.062,.525),(.05,.555),(.01,.57),(-.03,.56),(-.045,.53)]; oval('tub_rim',rim,0,TAU,ENA,140)
oval('tub_floor',[(-.86+.0,.0),(-.23,.0),(-.25,.035),(-.859,.035)],0,TAU,ENA,100,close=False) if False else None
fl=lathe('floor',[(0,.0),(1,.0),(1,.036),(0,.036)],ENA,80,parent=ROOT,sx=A-.225,sy=B-.225,loc=(0,0,Z0))
# передняя стенка со стирающим вайпом
WIPE=ENA.copy(); WIPE.name='wipe'; nt=WIPE.node_tree; outn=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0]; src=outn.inputs[0].links[0].from_socket
tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'],sx.inputs[0]); ad=nt.nodes.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; nt.links.new(sx.outputs[2],ad.inputs[0]); ad.inputs[1].default_value=.8; nt.links.new(sx.outputs[0],ad.inputs[2]); sb=nt.nodes.new('ShaderNodeMath'); sb.operation='SUBTRACT'; nt.links.new(ad.outputs[0],sb.inputs[0]); TH=sb.inputs[1]
gt=nt.nodes.new('ShaderNodeMath'); gt.operation='GREATER_THAN'; nt.links.new(sb.outputs[0],gt.inputs[0]); gt.inputs[1].default_value=0; ab=nt.nodes.new('ShaderNodeMath'); ab.operation='ABSOLUTE'; nt.links.new(sb.outputs[0],ab.inputs[0]); lt=nt.nodes.new('ShaderNodeMath'); lt.operation='LESS_THAN'; nt.links.new(ab.outputs[0],lt.inputs[0]); lt.inputs[1].default_value=.013
tr=nt.nodes.new('ShaderNodeBsdfTransparent'); em=nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value=hexc('#a8ffd8'); em.inputs[1].default_value=5; m1=nt.nodes.new('ShaderNodeMixShader'); nt.links.new(gt.outputs[0],m1.inputs[0]); nt.links.new(tr.outputs[0],m1.inputs[1]); nt.links.new(src,m1.inputs[2]); m2=nt.nodes.new('ShaderNodeMixShader'); nt.links.new(lt.outputs[0],m2.inputs[0]); nt.links.new(m1.outputs[0],m2.inputs[1]); nt.links.new(em.outputs[0],m2.inputs[2]); nt.links.new(m2.outputs[0],outn.inputs[0])
FRONT=oval('tub_front',WALL,C0,C1,WIPE,80)
MINT=m_emit('mint','#a8ffd8',2.2); EDGE=[]
for a in (C0,C1): q=[(math.cos(a)*(A+r),math.sin(a)*(B+r)-.002,Z0+z) for r,z in TP]; EDGE.append(tubes('edge',[q],.0028,MINT,ROOT,6,14,False))
q=[(math.cos(a)*(A-.2),math.sin(a)*(B-.2),Z0+.012) for a in np.linspace(C0,C1,14)]; EDGE.append(tubes('edge',[q],.0028,MINT,ROOT,6,50,False))
# ножки чугунные
for x,y in STX:
    o=blob('claw',[((0,0,.1),(.055,.045,.05)),('c',(0,0,.1),(0,-.02,.03),.04,.03),((0,-.03,.02),(.05,.055,.026)),*[('c',(k*.03,-.05,.02),(k*.04,-.085,.012),.016,.012) for k in (-1,0,1)]],BRASS,ROOT,.006,3); o.location=(x*.93,y*.86,Z0-.128); o.rotation_euler=(0,0,math.atan2(x,-y)*.6 if y<0 else math.pi-math.atan2(x,y)*.6)
# кран и труба
loft('tap',[(.86,.06,Z0+.55),(.86,.06,Z0+.76),(.8,.05,Z0+.84),(.68,.03,Z0+.83),(.64,.02,Z0+.74)],[.022,.022,.024,.024,.02],BRASS,20,46,ROOT); 
for s in (-1,1): lathe('vb',[(0,.05),(.02,.05),(.028,.03),(.02,0),(.02,-.03),(0,-.03)],BRASS,20,ROOT,loc=(.85,.06+s*.085,Z0+.62)); [tubes('vh',[[(.85+.045*math.cos(a),.06+s*.085+.045*math.sin(a),Z0+.675),(.85,.06+s*.085,Z0+.678),(.85-.045*math.cos(a),.06+s*.085-.045*math.sin(a),Z0+.675)]],.009,BRASS,ROOT,8,8,False) for a in (.4,1.97)]
# вода
def m_water():
    t=NT('water'); v=t.coord(); g=t.add('BsdfPrincipled',{'Base Color':'#dcf4f1','Roughness':.02,'IOR':1.2,'Transmission Weight':1,'Normal':t.bump(t.noise(v,9,3),.25,.02)}); tr=t.add('BsdfTransparent',{'Color':'#e6f8f5'}); lp=t.add('LightPath'); f=t.math('MAXIMUM',lp.outputs['Is Shadow Ray'],lp.outputs['Is Diffuse Ray']); m=t.add('MixShader',{0:f,1:g.outputs[0],2:tr.outputs[0]}); t.t.links.new(m.outputs[0],t.out.inputs[0]); return t.m
WZ=.37; ws=64; v=[]; lv=[(.045,-.27),(.07,-.17),(.13,-.1),(.24,-.062),(WZ,-.048)]
for z,r in lv: v+=[(math.cos(TAU*i/ws)*(A+r),math.sin(TAU*i/ws)*(B+r),Z0+z) for i in range(ws)]
for k in (.75,.5,.25): v+=[(math.cos(TAU*i/ws)*(A-.048)*k,math.sin(TAU*i/ws)*(B-.048)*k,Z0+WZ) for i in range(ws)]
WATER=obj('water',v,grid_faces(ws,8)+[tuple(range(ws))[::-1],tuple(7*ws+i for i in range(ws))],m_water(),parent=ROOT); W0=np.array(v)
# пена
fv=[];ff=[]; us=[(math.sin(math.pi*j/6)*math.cos(TAU*i/9),math.sin(math.pi*j/6)*math.sin(TAU*i/9),math.cos(math.pi*j/6)) for j in range(7) for i in range(9)]; uf=grid_faces(9,7); us=np.array(us)
for i in range(900):
    a=rng.uniform(0,TAU); r=math.sqrt(rng.uniform(0,1)); x,y=math.cos(a)*r*(A-.08),math.sin(a)*r*(B-.08); d=noise.noise(Vector((x*3.4,y*3.4,1.7)))+.25*(r-.5)
    if d<.02 or abs(x-.5)<.1 and abs(y+.02)<.1: continue
    s=rng.uniform(.008,.026)*(1+d); o=len(fv); fv+=list(us*s+(x,y,Z0+WZ+rng.uniform(0,.05)*(.4+d))); ff+=[tuple(o+q for q in f) for f in uf]
FOAM=obj('foam',fv,ff,m_plain('foam','#fbfaf6',.25,bump=0,**{'Subsurface Weight':.4,'Subsurface Scale':.02,'Coat Weight':.5}),parent=ROOT)
# утка
DUCK=empty('duck',(.5,-.04,Z0+WZ+.03),ROOT); blob('dk',[((0,0,0),(.075,.058,.045)),((-.06,0,.03),(.03,.03,.022),(0,.6,0)),((.045,0,.075),(.042,.04,.042)),((-.01,.05,.012),(.045,.016,.026)),((-.01,-.05,.012),(.045,.016,.026))],YEL,DUCK,.005,4); blob('bk',[((.09,0,.07),(.024,.022,.008)),((.088,0,.063),(.018,.018,.006))],ORG,DUCK,.003,2)
for s in (-1,1): blob('de',[((.075,s*.026,.09),(.007,.006,.009))],BLK,DUCK,.0015,1)
# полочка поперёк ванны: кнопка, кружка, мыло
TRAY=empty('tray',(.12,0,Z0+.585),ROOT)
for i in range(3): box('tr',(.075,.98,.022),(-.08+i*.08,0,0),(0,0,0),W_tray,TRAY,.005,.001)
for y in (-.36,.36): box('trb',(.235,.05,.02),(0,y,-.02),(0,0,0),W_tray,TRAY)
BXM=m_metal('bx','#8a5a2a','#4a2410',.4); box('bb',(.15,.12,.085),(.0,.03,.055),(0,0,-.12),BXM,TRAY,.01); 
for x in (-.06,.06):
    for y in (-.045,.045): lathe('bolt',[(0,.012),(.008,.01),(.01,0)],BRASS,6,TRAY,loc=(x,.03+y,.097))
lb=obj('label',[(-.055,-.0605,-.022),(.055,-.0605,-.022),(.055,-.0605,.02),(-.055,-.0605,.02)],[(0,1,2,3)],m_text('pusk','ПУСК','#15120f','#f4efe2'),[(0,0),(1,0),(1,1),(0,1)],smooth=False,parent=TRAY); lb.location=(0,.03,.055); lb.rotation_euler=(0,0,-.12); lb.location.x-=.0; 
lathe('bring',[(.05,0),(.055,.012),(.045,.02),(.04,0)],CHROME,40,TRAY,loc=(0,.035,.097)); BTN=lathe('btn',[(0,.045),(.03,.043),(.038,.034),(.04,0)],RED,40,TRAY,loc=(0,.035,.1))
lathe('mug',[(0,0),(.035,0),(.038,.01),(.04,.09),(.036,.092),(.034,.02),(0,.015)],WHITE,40,TRAY,loc=(.0,.27,.012)); loft('mh',[(.036,.27,.09),(.07,.27,.08),(.07,.27,.04),(.037,.27,.03)],[.007]*3,WHITE,10,20,TRAY); box('soap',(.075,.05,.028),(.0,-.31,.027),(0,0,.3),m_plain('soap','#d9a77a',.35,**{'Subsurface Weight':.3,'Subsurface Scale':.02}),TRAY,.012)
WIRE=loft('wire',[(.18,.06,Z0+.63),(.3,.2,Z0+.62),(.34,.47,Z0+.6),(.3,.5,Z0+.3),(.2,.3,Z0-.1),(.1,.12,Z0-.2)],[.008]*3,RED,10,60,ROOT)
# полотенце на борту
tv=[]; 
for b in range(26):
    for a in range(12): s=(b/25-.5)*.62; y=-(B+.05)+(.045 if s<-.03 else -.018 if s>.03 else .013)*1; z=Z0+.585-max(0,abs(s)-.03); tv.append((.52+a*.024+.004*math.sin(b*.6),y-.008*math.sin(a*.9+b*.25)*min(1,abs(s)*9)-(.0),z))
TOW=obj('towel',tv,[(b*12+a,b*12+a+1,b*12+a+13,b*12+a+12) for b in range(25) for a in range(11)],m_knit('towel',None,'#3b8f8a',90),parent=ROOT); TOW.modifiers.new('s','SOLIDIFY').thickness=.008; TOW.location=(0,-.012,0)

# ---------- двигатель
ENG=empty('ENG'); GH=[]
def eg(o): GH.append(o); return o
def ring(r,z,t,m): return eg(lathe('ring',[(r,z+t),(r+t*.8,z+t*.6),(r+t,z),(r+t*.8,z-t*.6),(r,z-t)],m,72,ENG))
bell=[(.12,0),(.2,-.03),(.235,-.1),(.245,-.2),(.225,-.3),(.2,-.36),(.215,-.42),(.23,-.44)]
eg(lathe('body',bell+[(.21,-.44),(.19,-.38),(.17,-.3),(.1,-.2),(0,-.18)],COP,96,ENG,fn=lambda q,a,k:[q[0]*(1-.012*(abs(math.sin(a*9))<.09)),q[1]*(1-.012*(abs(math.sin(a*9))<.09)),q[2]]))
for r,z,t,m in ((.2,-.03,.014,BRASS),(.243,-.12,.011,IRON),(.246,-.21,.013,BRASS),(.228,-.3,.011,IRON),(.2,-.365,.014,BRASS),(.224,-.435,.013,BRASS)): ring(r,z,t,m)
eg(lathe('plate',[(0,.05),(.26,.05),(.275,.04),(.275,.01),(.26,0),(.1,0)],STEEL,80,ENG))
for i in range(14): a=TAU*i/14; eg(lathe('b',[(0,.018),(.012,.016),(.015,0)],BRASS,6,ENG,loc=(.245*math.cos(a),.245*math.sin(a),.05))); 
for i in range(22): a=TAU*i/22; eg(lathe('rv',[(0,.009),(.006,.006),(.008,0)],BRASS,8,ENG,loc=(.256*math.cos(a),.256*math.sin(a),-.212))).rotation_euler=(0,math.pi/2,a)
for i in range(4):
    a=TAU*i/4+.5; c,s=math.cos(a),math.sin(a); eg(lathe('tank',[(0,.09),(.03,.085),(.048,.06),(.052,.03),(.052,-.09),(.045,-.12),(.02,-.14),(0,-.14)],COP if i%2 else BRASS,32,ENG,loc=(.305*c,.305*s,-.1))); 
    for z in (-.05,-.15): eg(lathe('tb',[(.053,.01),(.058,.007),(.058,-.007),(.053,-.01)],IRON,32,ENG,loc=(.305*c,.305*s,z)))
    eg(loft('pp',[(.305*c,.305*s,-.23),(.31*c,.31*s,-.3),(.27*c,.27*s,-.35),(.2*c,.2*s,-.345)],[.017]*3,BRASS,14,26,ENG)); b=a+.75; c,s=math.cos(b),math.sin(b); eg(loft('pv',[(.2*c,.2*s,.0),(.27*c,.27*s,-.06),(.275*c,.275*s,-.2),(.24*c,.24*s,-.3)],[.011]*3,CHROME if i%2 else COP,12,26,ENG))
# голограмма: примешивание зелени в каждый материал двигателя + светящийся контур
GM=[]
for m0 in {o.data.materials[0].name for o in GH}:
    m=D.materials[m0].copy(); t=m.node_tree; o=[n for n in t.nodes if n.type=='OUTPUT_MATERIAL'][0]; s=o.inputs[0].links[0].from_socket; e=t.nodes.new('ShaderNodeEmission'); lw=t.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35; mp=t.nodes.new('ShaderNodeMath'); mp.operation='MULTIPLY_ADD'; t.links.new(lw.outputs['Facing'],mp.inputs[0]); mp.inputs[1].default_value=1.5; mp.inputs[2].default_value=.3; t.links.new(mp.outputs[0],e.inputs[1]); e.inputs[0].default_value=hexc('#4fe06a'); mx=t.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value=0; t.links.new(s,mx.inputs[1]); t.links.new(e.outputs[0],mx.inputs[2]); t.links.new(mx.outputs[0],o.inputs[0]); GM.append((m0,m,mx))
for o in GH: o.data.materials[0]=next(m for n,m,_ in GM if n==o.data.materials[0].name)
gi=NT('gink'); g=gi.add('NewGeometry'); mm=gi.add('MixShader',{0:g.outputs['Backfacing'],1:gi.add('Emission',{'Color':'#7dff8e','Strength':1.6}).outputs[0],2:gi.add('BsdfTransparent').outputs[0]}); gi.t.links.new(mm.outputs[0],gi.out.inputs[0]); GINK=[]
for o in GH: k=ink(o,.0055); k.data.materials[0]=gi.m; GINK.append(k)
# пламя
def m_flame(name,c0,c1,st,al):
    t=NT(name); z=t.add('SeparateXYZ',{0:t.coord('UV')}).outputs[1]; e=t.add('Emission',{'Color':t.mix(z,c0,c1),'Strength':st}); f=t.math('MULTIPLY',t.math('SUBTRACT',1,t.math('POWER',z,2.2)),al); lw=t.add('LayerWeight',{0:.4}).outputs['Facing']; f=t.math('MULTIPLY',f,t.math('SUBTRACT',1,t.math('POWER',lw,3))); m=t.add('MixShader',{0:f,1:t.add('BsdfTransparent').outputs[0],2:e.outputs[0]}); t.t.links.new(m.outputs[0],t.out.inputs[0]); return t.m
FL=empty('FL',(0,0,-.43),ENG); FC=[]
for r,l,c0,c1,st,al in ((.24,1.35,'#ff8a1e','#ff4a08',2.2,.55),(.17,1.0,'#ffc04a','#ff7a18',4,.8),(.1,.7,'#fff0c8','#ffc258',9,.95)): o=lathe('fl',[(r*.8,0),(r*1.0,-.1*l),(r*.92,-.35*l),(r*.6,-.7*l),(.004,-l)],m_flame('fl%g'%r,c0,c1,st,al),14,FL); o.visible_shadow=False; o.visible_diffuse=False; FC.append(o)
ld=D.lights.new('fl','POINT'); ld.color=(1,.55,.2); ld.shadow_soft_size=.12; FLL=link(D.objects.new('fll',ld),ENG); FLL.location=(0,0,-.75)
FLASHM=NT('flash'); lw=FLASHM.add('LayerWeight',{0:.5}).outputs['Facing']; e=FLASHM.add('Emission',{'Color':'#8dff86','Strength':2.6}); m=FLASHM.add('MixShader',{0:FLASHM.math('POWER',FLASHM.math('SUBTRACT',1,lw),3.6),1:FLASHM.add('BsdfTransparent').outputs[0],2:e.outputs[0]}); FLASHM.t.links.new(m.outputs[0],FLASHM.out.inputs[0]); FLASH=[]
for x in (-.24,.24): o=lathe('flash',[(math.sin(a),math.cos(a)) for a in np.linspace(0,math.pi,20)],FLASHM.m,32,loc=(x,-.2,.7)); o.visible_shadow=False; FLASH.append(o)

# ---------- Толик (лицом к -Y, начало в тазу)
HR=1.0; HPOS=Vector((-.4,.03,Z0+.27)); HERO=empty('HERO',HPOS,ROOT); HERO.rotation_euler=(0,0,HR); BOD=empty('BOD',(0,0,0),HERO); MI=HERO.matrix_basis.copy()
from mathutils import Euler
MW=Matrix.Translation(HPOS)@Euler((0,0,HR)).to_matrix().to_4x4(); LOC=lambda x,y,z: tuple(MW.inverted()@Vector((x,y,z)))
box('bench',(.3,.42,.03),(-.42,.02,Z0+.15),(0,0,.0),W_tray,ROOT); 
for y in (-.12,.16): box('bl',(.26,.03,.12),(-.42,y,Z0+.08),(0,0,0),W_tray,ROOT)
torso=loft('torso',[(0,.0,-.05),(0,.005,.06),(0,.01,.18),(0,.01,.3),(0,.005,.37),(0,0,.41)],[.14,.158,.155,.15,.118,.062],TEL,72,60,BOD,fold=.0035,ff=5,flat=.84); ink(torso)
nk=loft('coll',[(0,0,.392),(0,0,.416)],[.074,.068],CUFF,40,8,BOD); 
sh=blob('shorts',[((0,0,-.02),(.158,.135,.08)),('c',(-.075,-.03,-.03),(-.095,-.17,-.0),.088,.08),('c',(.075,-.03,-.03),(.095,-.17,-.0),.088,.08)],REDW,HERO,.008,8); ink(sh)
for s in (-1,1):
    lg=blob('leg',[('c',(s*.085,-.12,-.0),(s*.1,-.3,.06),.066,.058),('c',(s*.1,-.3,.06),(s*.1,-.44,-.12),.057,.04),((s*.1,-.485,-.145),(.045,.075,.032)),*[((s*(.072+.017*k),-.555+.006*k,-.148),(.012-.001*k,.02,.013)) for k in range(5)]],SKIN,HERO,.006,5); ink(lg)
HEAD=empty('HEAD',(0,0,.4),BOD)
hd=blob('head',[((0,0,.15),(.152,.142,.15)),((0,-.012,.085),(.143,.13,.088)),((-.07,-.05,.09),(.068,.07,.062)),((.07,-.05,.09),(.068,.07,.062)),((0,-.05,.035),(.07,.075,.032)),((0,-.147,.108),(.021,.022,.018)),((-.012,-.143,.1),(.012,.012,.01)),((.012,-.143,.1),(.012,.012,.01)),('c',(0,0,-.03),(0,0,.05),.058,.066)],SKIN,HEAD,.006,14); hi=ink(hd)
for s in (-1,1): e=blob('ear',[((s*.157,.012,.115),(.016,.027,.038)),((s*.168,.005,.128),(.01,.018,.02)),((s*.165,.006,.09),(.01,.013,.013))],SKIN,HEAD,.004,3); ink(e,.0035)
dg=bpy.context.evaluated_depsgraph_get(); bvh=BVHTree.FromPolygons([v.co for v in hd.data.vertices],[p.vertices for p in hd.data.polygons])
def face(x,z,off=0):
    h=bvh.ray_cast(Vector((x,-.5,z)),Vector((0,1,0))); return h[0]+h[1]*off,h[1]
EYE=[];LID=[];BROW=[]
for s in (-1,1):
    p,n_=face(s*.056,.142,.001); e=empty('eye',p,HEAD); e.rotation_euler=n_.to_track_quat('-Y','Z').to_euler(); blob('ey',[((0,0,.0),(.0145,.0085,.0235))],BLK,e,.0022,1); blob('gl',[((.004,-.0085,.0095),(.0042,.002,.0052))],m_emit('glint','#ffffff',1.4) if s<0 else D.materials['glint'],e,.001,1); EYE.append(e)
    ld_=tubes('lid',[[(-.019,-.003,.002),(-.008,-.006,-.004),(.008,-.006,-.004),(.019,-.003,.002)]],.0032,HAIR,HEAD,7,12); ld_.location=p; ld_.rotation_euler=e.rotation_euler; LID.append(ld_)
    p,n_=face(s*.058,.184,.004); b=empty('brow',p,HEAD); b.rotation_euler=n_.to_track_quat('-Y','Z').to_euler(); BROW.append((b,b.rotation_euler.copy(),b.location.copy(),s)); q=[]
    for i in range(260): x=rng.uniform(-.034,.034); z=rng.uniform(-.0075,.0075)*(1-.3*abs(x)/.034); d=s*1; q.append([(x,-.001,z),(x+d*.006,-.006,z+.0015),(x+d*.013,-.006,z+.001)])
    tubes('brh',q,.0014,HAIR,b,4,5); blob('brb',[('c',(-.033,.001,0),(.033,.001,0),.0082,.0072)],HAIR,b,.003,2)
# усы прядями
q=[]
for i in range(1100):
    s=1 if i%2 else -1; u=rng.uniform(0,1)**.8; x=s*(.004+.064*u); z0=.083-.008*u*u+rng.uniform(-.008,.008)*(1-.55*u); p,n_=face(x,z0,.001); L=rng.uniform(.018,.03); d=Vector((s*(.45+.6*u),-.35,-1+.95*u)).normalized(); q.append([p,p+d*L*.5+n_*.010,p+d*L+n_*.008+Vector((s*.002,0,.004*u))])
MO=tubes('mous',q,.0016,HAIR,HEAD,4,5); 
q=[]
for i in range(120): # щетина
    x=rng.uniform(-.115,.115); z=rng.uniform(.015,.075)+.25*max(0,abs(x)-.06)
    if abs(x)<.03 and z>.05: continue
    p,n_=face(x,z,0); q.append([p,p+n_*.002+Vector((0,-.001,-.0035)),p+n_*.002+Vector((0,-.001,-.007))])
tubes('stub',q,.0013,HAIR,HEAD,4,4)
MCL=m_plain('mouth','#3a0c0a',.4,bump=0); p,n_=face(0,.05,.0); MOUTH=blob('mth',[((0,0,0),(.016,.006,.016))],MCL,HEAD,.002,1); MOUTH.location=p; LINE=tubes('ml',[[(-.022,-.001,.001),(-.008,-.004,-.002),(.008,-.004,-.002),(.022,-.001,.001)]],.0024,MCL,HEAD,6,12); LINE.location=p
# волосы на висках, шапочка для душа
q=[]
for i in range(420): s=1 if i%2 else -1; a=rng.uniform(-.35,1.2); p0=Vector((s*.15*math.cos(a*.8),.145*math.sin(a),.16+rng.uniform(-.02,.03))); q.append([p0*1.0,p0*1.03+Vector((0,-.002,-.02)),p0*1.0+Vector((0,.002,-.042))])
tubes('hair',q,.0022,HAIR,HEAD,4,5)
def capfn(q,a,k):
    pl=math.sin(a*34)*.0065*min(1,(k/.55)**2)*(1 if k<.8 else 1.3)+.006*noise.noise(Vector((q[0]*14,q[1]*14,q[2]*14))); r=math.hypot(q[0],q[1])+1e-6; w=0 if k<.86 else (k-.86)/.14; pl+=w*.012*math.sin(a*23+1.5); return [q[0]*(1+pl/r),q[1]*(1+pl/r),q[2]+w*.006*math.sin(a*23)]
CP=[(.0,.215),(.05,.212),(.1,.198),(.145,.168),(.175,.125),(.189,.08),(.19,.045),(.182,.018),(.168,.0),(.163,-.008),(.172,-.02),(.19,-.034)]; CP=[tuple(x) for x in np.array(bez([(a,b,0) for a,b in CP],64))[:,:2]]; CP=[(max(0,a),b) for a,b in CP]
CAP=lathe('cap',CP,CAPM,340,HEAD,1,.96,(0,.016,.215),capfn); CAP.rotation_euler=(-.25,0,0); ink(CAP)
# руки: рукав + кисть
def hand(name,mode,s):
    c={'press':1.15,'grip':1.3,'open':.35}[mode]; parts=[((0,-.03,0),(.032,.04,.02)),((0,-.055,.002),(.033,.02,.018))]
    for k in range(4):
        x=(k-1.5)*.0175; L=[.03,.035,.033,.026][k]; a=Vector((x,-.066,.002)); d=Vector((x*.25,-1,-.12*c)).normalized(); b=a+d*L; e=b+Vector((0,-math.cos(c),-math.sin(c)))*L*.85; parts+=[('c',a,b,.0112,.0105),('c',b,e,.0105,.0092)]
    parts+=[('c',(s*.022,-.02,-.004),(s*.047,-.048,-.012),.013,.0115),('c',(s*.047,-.048,-.012),(s*.04,-.078,-.02 if mode!='open' else -.006),.0115,.0098),('c',(0,.03,0),(0,-.01,0),.022,.025)]
    h=blob(name,parts,SKIN,BOD,.0042,5); ink(h,.0038); return h
def arm(name,poses,s,mode):
    """Поза = точка запястья (мир), направление кисти. Все позы — shape keys одной сетки"""
    shd=np.array((s*.132,.0,.335)); o0=None; H=[]
    for i,(w,hdir) in enumerate(poses):
        w=np.array(LOC(*w)); d=w-shd; L=np.linalg.norm(d); a=.205; y=math.sqrt(max(.0004,a*a-(min(L,.4)/2)**2)); pole=np.array((s*.8,.35,-.75)); dn=d/L; pole=pole-dn*pole.dot(dn); pole/=np.linalg.norm(pole); el=(shd+w)/2+pole*y
        o=loft(name,[shd,shd*.45+el*.55+pole*.012,el,el*.5+w*.5+pole*.006,w],[.07,.064,.058,.05,.04],TEL,48,56,BOD,fold=.0042,ff=6,seed=s*3+1); H.append((Vector(w),Vector(hdir)))
        if o0 is None: o0=o; o0.shape_key_add(name='Basis')
        else:
            k=o0.shape_key_add(name='p%d'%i); co=np.empty(len(o.data.vertices)*3); o.data.vertices.foreach_get('co',co); k.data.foreach_set('co',co); D.objects.remove(o)
    ki=ink(o0); return o0,ki,hand(name+'_h',mode,s),H
rimz=Z0+.59
AR=arm('armR',[((.0,.12,rimz+.03),(1,-.3,-.15)),((.03,.05,rimz+.20),(1,-.25,-.35)),((.035,.05,rimz+.155),(1,-.25,-.42))],1,'press')
AL=arm('armL',[((-.55,-.37,rimz+.025),(.25,-1,-.25))],-1,'grip')
def setarm(A_,w):
    o,ki,h,H=A_
    for q in (o,ki):
        if q.data.shape_keys:
            for i in range(1,len(H)): q.data.shape_keys.key_blocks['p%d'%i].value=w[i]
    p=sum((H[i][0]*w[i] for i in range(len(H))),Vector()); d=sum((H[i][1]*w[i] for i in range(len(H))),Vector()); d=(Euler((0,0,-HR)).to_matrix()@d).normalized(); h.location=p; h.rotation_euler=d.to_track_quat('-Y','Z').to_euler()

# ---------- летящее: капли, пыль, болты, листья
DR=[lathe('dr',[(math.sin(a)*(1-.25*math.cos(a)),math.cos(a)*1.3) for a in np.linspace(0,math.pi,9)],m_water() if i==0 else D.materials['water.001' if 'water.001' in D.materials else 'water'],12) for i in range(70)]
def m_dust():
    t=NT('dust'); v=t.coord(); r=t.add('VectorMath',{0:v},operation='LENGTH').outputs['Value']; inf=t.add('ObjectInfo').outputs; n=t.noise(t.add('VectorMath',{0:v,1:t.add('CombineXYZ',{0:t.math('MULTIPLY',inf['Random'],50)}).outputs[0]},operation='ADD').outputs[0],2.2,6,.62); a=t.math('MULTIPLY',t.math('MAXIMUM',t.math('SUBTRACT',t.math('ADD',t.math('SUBTRACT',1,r),t.math('MULTIPLY',n,.9)),.62),0),1.3); a=t.math('MULTIPLY',t.math('MINIMUM',a,1),inf['Alpha']); a=t.math('MULTIPLY',a,t.math('MINIMUM',1,t.math('MULTIPLY',t.math('SUBTRACT',1,r),4))); a=t.math('MAXIMUM',a,0); b=t.add('AddShader'); s1=t.add('BsdfDiffuse',{'Color':'#d8b98c'}); s2=t.add('Emission',{'Color':'#c49a66','Strength':.38}); t.t.links.new(s1.outputs[0],b.inputs[0]); t.t.links.new(s2.outputs[0],b.inputs[1]); m=t.add('MixShader',{0:a,1:t.add('BsdfTransparent').outputs[0],2:b.outputs[0]}); t.t.links.new(m.outputs[0],t.out.inputs[0]); return t.m
DM=m_dust(); DU=[]
for i in range(34): o=obj('du',[(-1,0,-1),(1,0,-1),(1,0,1),(-1,0,1)],[(0,1,2,3)],DM,smooth=False); o.visible_shadow=False; o.visible_glossy=False; DU.append(o)
BO=[box('chip',(.05+rng.uniform(0,.12),.02,.03),(0,0,-5),(0,0,0),W_grey,bevel=.004) if i%2 else lathe('bolt',[(0,.03),(.018,.03),(.018,.015),(.009,.014),(.009,-.03),(0,-.03)],BRASS,8,loc=(0,0,-5)) for i in range(14)]
LF=[cards('lf',[(0,0,0)],[(0,1,0)],.07,L_gr,LEAF,up=[(0,0,1)],var=np.array([.6])) for i in range(16)]

# ---------- свет, небо, камера
sun=D.lights.new('sun','SUN'); sun.energy=7.5; sun.angle=.03; sun.color=hexc('#ffd092')[:3]; so=link(D.objects.new('sun',sun)); SD=Vector((-.84,-.36,-.46)); so.rotation_euler=SD.to_track_quat('-Z','Y').to_euler()
def area(p,t,size,e,c): l=D.lights.new('a','AREA'); l.size=size; l.energy=e; l.color=hexc(c)[:3]; o=link(D.objects.new('a',l)); o.location=p; o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; o.visible_glossy=True; return o
area((-3.2,-5.5,3.2),(0,0,1),4,420,'#ffe6c4'); area((3.4,-3.5,1.6),(0,0,1),2.5,70,'#ffd2a0')
w=D.worlds.new('w'); S.world=w; w.use_nodes=True; t=w.node_tree; t.nodes.clear(); X=NT.__new__(NT); X.t=t; X.n=t.nodes; tc=X.add('TexCoord').outputs['Generated']; z=X.add('SeparateXYZ',{0:tc}).outputs[2]; cl=X.noise(X.map(tc,(1.6,1.6,3.4),loc=(.3,0,.1)),2.1,8,.56,.3); sky=X.mix(X.ramp(z,[(.0,0.0),(.55,1.0)]),'#c9cfe6','#6c8ad2'); col=X.mix(X.ramp(cl,[(.45,0.0),(.6,1.0)]),sky,'#f4ecec'); bg=X.add('Background',{'Color':col,'Strength':1.25}); wo=t.nodes.new('ShaderNodeOutputWorld'); t.links.new(bg.outputs[0],wo.inputs[0])
cd=D.cameras.new('c'); CAM=link(D.objects.new('c',cd)); S.camera=CAM; cd.sensor_fit='VERTICAL'; cd.clip_start=.02
r=S.render; r.engine='CYCLES'; c=S.cycles; c.device='CPU'; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_input_passes='RGB_ALBEDO_NORMAL'; c.denoising_prefilter='FAST'; c.max_bounces=6; c.diffuse_bounces=2; c.glossy_bounces=3; c.transmission_bounces=6; c.transparent_max_bounces=14; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=3; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; r.use_persistent_data=True; r.resolution_x=1080; r.resolution_y=1920
S.view_settings.view_transform='Filmic' if False else 'AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.42

# ---------- анимация
ss=lambda a,b,x:(lambda k:k*k*(3-2*k))(min(1,max(0,(x-a)/(b-a))))
CK=[(0,(-1.35,-4.0,.62),(0,0,1.0),47,-1.5),(5,(-1.3,-3.85,.6),(0,0,.98),47,-1),(30,(-.62,-2.6,.36),(0,0,.74),50,2.5),(50,(-.45,-2.5,.38),(0,0,.74),50,2.5),(66,(.12,-2.75,1.62),(-.08,0,1.17),43,0),(86,(.22,-2.55,1.58),(-.06,0,1.19),43,0),(101,(.7,-4.5,.62),(.1,0,1.25),54,-1.5),(117,(.6,-4.4,.6),(.08,0,1.62),56,-1.5),(126,(.5,-4.3,.65),(.05,0,1.5),55,-1),(142,(-.25,-2.45,1.62),(-.2,0,1.3),42,0),(170,(-.35,-2.1,1.58),(-.24,0,1.33),41,0)]
def cam(f):
    i=max(k for k in range(len(CK)-1) if CK[k][0]<=f); a,b=CK[i],CK[i+1]; k=ss(a[0],b[0],f) if b[0]-a[0] in (25,16,15) else (f-a[0])/(b[0]-a[0]); L=lambda p,q:Vector(p).lerp(Vector(q),k); return L(a[1],b[1]),L(a[2],b[2]),a[3]+(b[3]-a[3])*k,a[4]+(b[4]-a[4])*k
DOCK,ZEL,PRESS,IGN,RIP=46,24,84,86,98; HIT=156
FALL=lathe('fall',[(0,.052),(.02,.062),(.05,.05),(.065,.012),(.052,-.04),(.02,-.056),(0,-.05)],APP,28); tubes('fs',[[(0,0,.05),(.004,0,.075),(.012,0,.095)]],.004,HAIR,FALL); CAPS=CAP.scale.copy()
def epath(f):
    if f<DOCK: # въезжает слева уже настоящим, потом зеленеет и заходит снизу
        k=ss(-3,27,f); a=Vector((-2.3,-1.0,.52)); b=Vector((-.12,-.75,.50)); p=a.lerp(b,k); q=ss(33,DOCK,f); p=p.lerp(Vector((0,0,.5)),ss(33,41,f)); p.z=.5+.165*ss(40,DOCK,f); return p,Euler((.10*(1-q),-.35*(1-k),(1-q)*1.6))
    if f<RIP: j=(ss(IGN,IGN+4,f))*.006; return Vector((j*math.sin(f*2.9),j*math.cos(f*3.7),.665)),Euler((0,0,0))
    k=(f-RIP)/30*2.0; pts=[(0,0,.665),(.10,-.5,.56),(.55,-1.0,.75),(.78,-1.0,1.35),(.45,-.6,2.1),(.05,.6,3.2),(.35,3.5,5.6),(.9,9,10)]; C=bez(pts,121); u=min(119,(k**1.25)*62); i=int(u); p=C[i]*(1-u+i)+C[i+1]*(u-i); d=C[i+1]-C[i]; d=Vector(d).normalized(); mix=ss(.05,.5,k)*.85; d=Vector((0,0,1)).lerp(d,mix).normalized(); return Vector(p),d.to_track_quat('Z','Y').to_euler()
def set_frame(f):
    p,tg,fov,roll=cam(f); sh=(.02*math.exp(-(f-IGN)/16)+.035*math.exp(-max(0,f-RIP)/7)*(f>=RIP)) if f>=IGN else (.006*math.exp(-(f-DOCK)/3) if f>=DOCK else 0); CAM.location=p+Vector((sh*math.sin(f*2.7),0,sh*math.cos(f*3.9)))*.8; q=(tg-CAM.location).to_track_quat('-Z','Y'); CAM.rotation_euler=(q.to_matrix()@Matrix.Rotation(math.radians(roll),3,'Z')).to_euler(); cd.angle=math.radians(fov)
    # двигатель
    e,rot=epath(f); ENG.location=e; ENG.rotation_euler=rot; ENG.scale=(1,1,1); g=ss(ZEL,ZEL+5,f)*(1-ss(54,60,f)); ENGV=e.z<6
    for _,_,mx in GM: mx.inputs[0].default_value=.47*g
    for k in GINK: k.hide_render=g<.35
    fl=0 if f<IGN else (ss(IGN-1,IGN+3,f) if f<RIP else 1.0); on=fl>0; 
    for i,o in enumerate(FC): o.hide_render=not on; w=1+.10*math.sin(f*2.1+i*2)+.06*math.sin(f*5.3+i); L=fl*(.33 if f<RIP else .8); o.scale=(.95+.05*math.sin(f*3+i),.95+.05*math.cos(f*3.3+i),max(.01,L*w)); o.rotation_euler=(0,0,f*.7+i)
    ld.energy=0 if not on else fl*(55+12*math.sin(f*2.3)); FLL.location=(0,0,-.6 if f<RIP else -.9)
    for i,o in enumerate(FLASH): k=(f-DOCK-i*3)/4; o.hide_render=not(0<=k<1.3); o.scale=(.02+.075*max(0,k)**.5,)*3 if k>=0 else (.01,)*3
    # ванна: вздрагивание
    y=.012*math.exp(-(f-DOCK)/4)*math.sin((f-DOCK)*1.3) if f>=DOCK else 0; tl=0
    if f>=IGN: j=.004 if f<RIP else 0; ROOT.location=(j*math.sin(f*3.1),j*math.cos(f*2.3),j*abs(math.sin(f*4.1))+.022*ss(IGN,IGN+5,f)*(1-ss(RIP,RIP+3,f)))
    else: ROOT.location=(0,0,y)
    if f>=RIP: k=(f-RIP)/30; tl=.045*math.exp(-k*4)*math.sin(k*17)
    ROOT.rotation_euler=(0,tl,0)
    # вода и пена
    am=.004+.022*(math.exp(-(f-IGN)/28) if f>=IGN else .4*math.exp(-(f-DOCK)/8) if f>=DOCK else 0); v=W0.copy(); m=v[:,2]>Z0+WZ-.001; v[m,2]+=am*(np.sin(v[m,0]*7+f*.42)+.6*np.cos(v[m,1]*11-f*.36))*.6; WATER.data.vertices.foreach_set('co',v.ravel()); WATER.data.update(); FOAM.location=(0,0,am*math.sin(f*.4)*.6); DUCK.location=(.5,-.04,Z0+WZ+.035+am*1.2*math.sin(f*.42+3)); DUCK.rotation_euler=(.1*math.sin(f*.2)+am*6*math.sin(f*.5),am*7*math.cos(f*.43),2.9+.15*math.sin(f*.06)+.3*ss(130,150,f))
    # вайп стенки
    TH.default_value=-1.2+3.6*ss(56,64,f)-3.6*ss(91,98,f); op=TH.default_value; FRONT.hide_render=op>2.1
    for o in EDGE: o.hide_render=not(63<=f<=92)
    TOW.hide_render=False; BTN.location.z=.1-.02*(ss(PRESS-2,PRESS,f)*(1-ss(PRESS+4,PRESS+7,f)))
    WIRE.hide_render=f>=RIP+1
    # Толик
    a=ss(70,79,f)*(1-ss(90,97,f)); b=ss(PRESS-3,PRESS,f)*(1-ss(PRESS+4,PRESS+6,f)); w=[1-a,a*(1-b),a*b]; setarm(AR,w); setarm(AL,[1])
    s=1+.008*math.sin(f*.2); BOD.scale=(s,s,1); sc=ss(IGN,IGN+4,f)*(1-ss(126,131,f)); BOD.rotation_euler=(.1*a-.10*sc,0,.0)
    yaw,pit,ro=-.62,.0,0.; yaw+=.25*ss(2,9,f)*(1-ss(50,60,f)); pit+=.38*ss(5,12,f)*(1-ss(50,60,f)); lk=ss(66,74,f)*(1-ss(PRESS+2,PRESS+6,f)); yaw+=.22*lk; pit+=.30*lk; yaw+=.35*sc*math.sin(f*.5)*.3; pit-=.12*sc
    up=ss(RIP+2,RIP+9,f)*(1-ss(124,132,f)); yaw+=.95*up; pit-=.3*up; dn=ss(138,143,f)*(1-ss(148,153,f)); pit+=.36*dn; yaw+=.2*dn; HEAD.rotation_euler=(pit,ro+.02*math.sin(f*.11)+.07*ss(159,164,f),yaw)
    hq=(f-HIT)/30; hb=math.exp(-max(0,hq)*9)*(hq>=0); HEAD.rotation_euler.x+=.24*hb; HEAD.location=(0,0,.4-.022*hb); CAP.scale=(CAPS[0]*(1+.10*hb),CAPS[1]*(1+.10*hb),CAPS[2]*(1-.26*hb*math.cos(hq*26))); FALL.hide_render=f<HIT-18
    FALL.location=(-.43,.0,1.855+4.9*hq*hq) if hq<0 else (-.43-.55*hq,-1.15*hq,1.855+1.9*hq-4.9*hq*hq); FALL.rotation_euler=(max(0,hq)*9+.3,hq*5,0)
    bl=any(abs(f-c)<=1 for c in (14,62,135,157)) ; wide=1+.2*sc
    for e_,l in zip(EYE,LID): e_.scale=(1,1,.001) if bl else (wide,1,wide); e_.hide_render=bl; [setattr(k,'hide_render',bl) for k in e_.children]; l.hide_render=not bl
    fr=.9*ss(66,72,f)*(1-ss(IGN,IGN+3,f)); br=sc*1.0+.35*ss(5,12,f)*(1-ss(50,58,f)); flat=ss(130,136,f)
    for bb,r0,l0,s in BROW: bb.location=l0+Vector((-s*.006*fr,0,.016*br-.008*fr+(.010*ss(159,163,f) if s>0 else 0))); bb.rotation_euler=(r0[0],r0[1]+s*(.34*fr-.22*br)*1,r0[2])
    MOUTH.hide_render=sc<.25; LINE.hide_render=sc>=.25; MOUTH.scale=(1,1,.5+.9*sc)
    # капли, пыль, щепки, листья
    for i,o in enumerate(DR):
        q=np.random.default_rng(i); t=(f-RIP-q.uniform(-10,4))/30; an=q.uniform(0,TAU); ok=0<t<.85; o.hide_render=not ok
        if ok: o.location=(math.cos(an)*(A*.85+t*q.uniform(.1,1)),math.sin(an)*(B*.85+t*q.uniform(.1,.9)),Z0+.56+t*q.uniform(1.5,2.9)-4.9*t*t); z=q.uniform(.006,.016); o.scale=(z,z,z*1.2)
    cd_=CAM.rotation_euler
    for i,o in enumerate(DU):
        q=np.random.default_rng(100+i); t=(f-IGN-i*.55)/q.uniform(26,48); ok=0<t<1; o.hide_render=not ok
        if ok: an=q.uniform(0,TAU); d=.25+(1-(1-t)**2)*q.uniform(.5,1.5); o.location=(math.cos(an)*d,math.sin(an)*d*.7+.1,.1+t*q.uniform(.1,.5)); z=(.12+.5*t**.6)*q.uniform(.7,1.2); o.scale=(z,z,z*.8); o.rotation_euler=(cd_[0]-math.pi/2,0,cd_[2]); o.color=(1,1,1,.5*min(1,t*7)*(1-t)**1.3)
    for i,o in enumerate(BO):
        q=np.random.default_rng(200+i); t=(f-RIP)/30; an=q.uniform(-2.9,-.2); v=q.uniform(.7,2.1); z=.6+q.uniform(1.6,3.6)*t-4.9*t*t; o.hide_render=not(0<=t and z>-.05); o.location=(math.cos(an)*(.2+v*t),math.sin(an)*(.2+v*t*.7),max(.02,z)); o.rotation_euler=(t*q.uniform(5,16),t*q.uniform(5,16),i)
    for i,o in enumerate(LF):
        q=np.random.default_rng(300+i); t=((f/30*.28+q.uniform(0,1))%1); g_=ss(IGN,IGN+8,f)*(1-ss(130,150,f)); o.location=(q.uniform(-1.5,1.5)+.18*math.sin(t*9+i)+g_*.3*math.sin(f*.3+i),q.uniform(-1.3,1.2),2.7-t*2.7+g_*.25); o.rotation_euler=(t*8+i,t*5,t*6)
    bpy.context.view_layer.update()
if __name__=='__main__':
    import time; a=sys.argv; out=a[1]; fr=eval(a[2]); sc=int(a[3]); c.samples=int(a[4]); r.resolution_percentage=sc; r.image_settings.file_format='PNG'; r.image_settings.color_depth='16' if len(a)>5 else '8'
    if os.environ.get('FAST'): c.max_bounces=4; c.diffuse_bounces=1; c.glossy_bounces=2; c.transmission_bounces=4; c.transparent_max_bounces=8; c.adaptive_threshold=.08   # втрое быстрее, на глаз почти то же
    if os.environ.get('FAST')=='2': S.world.light_settings.distance=1.5; S.world.light_settings.ao_factor=.55; c.use_fast_gi=True; c.fast_gi_method='REPLACE'; c.ao_bounces_render=1; c.max_bounces=2; c.diffuse_bounces=0; c.glossy_bounces=1; c.transmission_bounces=2; c.transparent_max_bounces=20; c.adaptive_threshold=.1   # почти без трассировки: выбор автора
    for f in fr:
        p=f'{out}/{f:04d}.png'
        if os.path.exists(p): continue
        T=time.time(); set_frame(f); r.filepath=p; bpy.ops.render.render(write_still=True); print('FRAME',f,round(time.time()-T,1),flush=True)
