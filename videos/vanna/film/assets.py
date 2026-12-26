"""Модели (Толик, тётя Зина, двигатель, кран, лапы, утка) и плитки материалов из Blender -> папка для film/*.js
python assets.py ВЫХОД [tiles|parts]"""
import sys, os, json, time, math
H=os.path.dirname(os.path.abspath(__file__)); OUT=sys.argv[1]; WHAT=sys.argv[2] if len(sys.argv)>2 else 'tiles,parts'; os.makedirs(OUT,exist_ok=True); T0=time.time()
P=H+'/../cycles/scene.py'; sys.path.insert(0,H+'/../cycles'); src=open(P).read().replace("if __name__=='__main__'","if 0").replace('os.path.abspath(__file__)','P')
exec(compile(src,P,'exec'),globals())
from PIL import Image
say=lambda *a: print('AST',round(time.time()-T0),*a,flush=True)
set_frame(150)
def enc(a): return (np.clip(a,0,1)**(1/2.2)*255+.5).astype('uint8')
c=S.cycles; c.use_denoising=False; c.use_adaptive_sampling=False; S.render.bake.margin=4; S.render.bake.use_selected_to_active=False
def sel(o):
    for q in bpy.context.view_layer.objects: q.select_set(False)
    o.hide_render=False; o.select_set(True); bpy.context.view_layer.objects.active=o
for o in list(S.objects): o.hide_render=True
# ---------- материалы, которых не было во дворе
def m_paint(name,col,dark='#3a3432',chip=.735,rough=.3):
    t=NT(name); v=t.coord(); q=t.math('ADD',t.noise(v,7,9,.66,.3),t.math('MULTIPLY',t.noise(v,1.7,2),.22)); mask=t.ramp(q,[(chip,1.0),(chip+.01,0.0)]); halo=t.ramp(q,[(chip-.05,0.0),(chip+.01,1.0)]); base=t.mix(1,col,t.ramp(t.noise(v,3,7,.6),[(.3,.74),(.7,1.08)]),'MULTIPLY'); st=t.ramp(t.noise(t.map(v,(16,1.2,16)),1,5,.6),[(.55,0.0),(.78,1.0)]); base=t.mix(t.math('MULTIPLY',st,.35),base,'#4a2a16'); base=t.mix(t.math('MULTIPLY',halo,.6),base,'#7a4522'); k=t.mix(mask,t.mix(t.noise(v,40,5),dark,'#8a8580'),base)
    t.pbr(k,t.math('ADD',t.math('MULTIPLY',t.noise(v,20,4),.2),rough-.08),0,t.bump(t.math('ADD',mask,t.math('MULTIPLY',t.noise(v,30,3),.1)),.6,.004)); return t.m
def m_dots(name,bg,fg):
    t=NT(name); u=t.add('SeparateXYZ',{0:t.coord('UV')}).outputs; a=t.math('MULTIPLY',u[0],8); b=t.math('MULTIPLY',u[1],8); fx=t.math('SUBTRACT',t.math('FRACT',t.math('ADD',a,t.math('MULTIPLY',t.math('FLOOR',b),.5))),.5); fy=t.math('SUBTRACT',t.math('FRACT',b),.5); d=t.math('SQRT',t.math('ADD',t.math('MULTIPLY',fx,fx),t.math('MULTIPLY',fy,fy))); col=t.mix(t.ramp(d,[(.24,1.0),(.27,0.0)]),bg,fg)
    w=t.math('MULTIPLY',t.math('SINE',t.math('MULTIPLY',u[0],TAU*90)),t.math('SINE',t.math('MULTIPLY',u[1],TAU*90))); col=t.mix(1,col,t.ramp(t.noise(t.coord(),9,5),[(.3,.78),(.7,1.08)]),'MULTIPLY'); t.pbr(col,.85,0,t.bump(w,.4,.002)); return t.m
def m_tiles(name):
    t=NT(name); v=t.coord(); b=t.add('TexBrick',{'Vector':t.map(v,(1,1,1)),'Color1':'#1f7f9e','Color2':'#3aa8c4','Mortar':'#c9bfae','Scale':1.0,'Mortar Size':.006,'Mortar Smooth':.1,'Bias':0,'Brick Width':.1,'Row Height':.1},offset=0.0,squash=1.0); cr=t.ramp(t.add('TexVoronoi',{'Vector':t.map(v,(9,9,9)),'Scale':1},feature='DISTANCE_TO_EDGE').outputs[0],[(0,.55),(.02,1.0)]); col=t.mix(1,b.outputs[0],cr,'MULTIPLY'); col=t.mix(1,col,t.ramp(t.noise(v,6,6),[(.3,.8),(.7,1.1)]),'MULTIPLY'); t.pbr(col,t.math('ADD',.14,t.math('MULTIPLY',b.outputs[1],.6)),0,t.bump(t.math('SUBTRACT',1,b.outputs[1]),.7,.006)); return t.m
def m_cells(name):
    t=NT(name); v=t.coord(); b=t.add('TexBrick',{'Vector':v,'Color1':'#0d1f52','Color2':'#17306e','Mortar':'#b9bcc2','Scale':1.0,'Mortar Size':.003,'Brick Width':.1,'Row Height':.1},offset=0.0,squash=1.0); u=t.add('SeparateXYZ',{0:v}).outputs; ln=t.ramp(t.math('ABSOLUTE',t.math('SINE',t.math('MULTIPLY',u[1],math.pi*60))),[(.03,.55),(.09,0.0)]); col=t.mix(ln,b.outputs[0],'#a9b0c0'); col=t.mix(1,col,t.ramp(t.noise(v,14,5),[(.3,.8),(.7,1.25)]),'MULTIPLY'); t.pbr(col,.16,0); return t.m
def m_rego(name,a='#6f6a66',b='#a8a29a'):
    t=NT(name); v=t.coord(); n=t.noise(v,2.2,9,.62); f=t.noise(v,30,8,.72); col=t.mix(t.ramp(n,[(.32,0.0),(.68,1.0)]),a,b); col=t.mix(1,col,t.ramp(f,[(.25,.62),(.7,1.12)]),'MULTIPLY'); cr=t.ramp(t.add('TexVoronoi',{'Vector':v,'Scale':6}).outputs[0],[(0.0,.0),(.2,.35),(.3,1.0),(.42,.7)]); cr2=t.ramp(t.add('TexVoronoi',{'Vector':v,'Scale':17}).outputs[0],[(0.0,.2),(.2,.5),(.28,1.0),(.4,.75)]); h=t.math('ADD',t.math('ADD',t.math('MULTIPLY',f,.5),t.math('MULTIPLY',cr,.7)),t.math('MULTIPLY',cr2,.4)); t.pbr(col,.95,0,t.bump(h,.9,.03)); return t.m
def m_cloth_web(name,col):
    t=NT(name); v=t.coord(); u=t.add('SeparateXYZ',{0:v}).outputs; w=t.math('MULTIPLY',t.math('SINE',t.math('MULTIPLY',u[0],TAU*70)),t.math('SINE',t.math('MULTIPLY',u[1],TAU*70))); col=t.mix(1,col,t.ramp(t.noise(v,8,6),[(.3,.7),(.7,1.1)]),'MULTIPLY'); t.pbr(col,.8,0,t.bump(w,.6,.004)); return t.m
# имя: (материал, размер плитки в метрах, по UV?)
W_r=m_wood('w_rt','#5d2c10','#b8743a',axis=1); W_l=m_wood('w_lt','#7a5230','#c79c6a',axis=1)
TL=dict(enamel=(ENA,1.0,0),copper=(COP,.5,0),brass=(BRASS,.4,0),steel=(STEEL,.6,0),chrome=(CHROME,.5,0),iron=(IRON,.5,0),wood=(W_r,.6,0),woodl=(W_l,.6,0),
 red=(m_paint('p_red','#a81c12'),.7,0),orange=(m_paint('p_or','#c8541a'),.7,0),white=(m_paint('p_wh','#e6e0d2',chip=.75),.7,0),blue=(m_paint('p_bl','#1f4f9e'),.7,0),yellow=(m_paint('p_ye','#dda015'),.7,0),teal=(m_paint('p_te','#1f6f68'),.7,0),dark=(m_paint('p_dk','#26262a',chip=.76,rough=.5),.7,0),
 tel=(TEL,.208,1),cuff=(CUFF,.208,1),trunks=(REDW,.208,1),cap=(CAPM,1,1),robe=(m_dots('robe','#4a2a8c','#e3a81c'),1,1),chute=(m_cloth_web('chute','#c9b79a'),.4,0),web=(m_cloth_web('web','#d9a018'),.3,0),
 tiles=(m_tiles('tiles_'),.6,0),cells=(m_cells('cells_'),.6,0),rego=(m_rego('rego'),2.0,0),rock=(m_rego('rock_','#4a3a30','#86705c'),.6,0),skin=(SKIN,.4,0))
if 'tiles' in WHAT:
    only=os.environ.get('ONLY','').split(',') if os.environ.get('ONLY') else None; first=True
    for n,(m,sz,uvm) in TL.items():
        if only and n not in only: continue
        R=1024; w=1.0 if n=='cap' else sz; v=[(0,0,0),(w,0,0),(w,w,0),(0,w,0)]; uv=[(0,0),(1,0),(1,sz),(0,sz)] if uvm else [(0,0),(1,0),(1,1),(0,1)]
        o=obj('T'+n,v,[(0,1,2,3)],m,uv,smooth=False); u=o.data.uv_layers.new(name='BK'); u.data.foreach_set('uv',[0,0,1,0,1,1,0,1]); o.data.uv_layers.active=u; o.data.uv_layers['UVMap'].active_render=True; sel(o)
        t=m.node_tree; nd=t.nodes.new('ShaderNodeTexImage'); t.nodes.active=nd; nd.select=True; ps=[q for q in t.nodes if q.type=='BSDF_PRINCIPLED']
        for q in ps: q.inputs['Metallic'].default_value=0; q.inputs['Subsurface Weight'].default_value=0
        for k,ty,sp in (('a','DIFFUSE',4),('r','ROUGHNESS',2),('n','NORMAL',4)):
            img=D.images.new(n+k,R,R,float_buffer=True); img.colorspace_settings.name='Non-Color'; nd.image=img; c.samples=sp
            for _ in range(3):
                bpy.ops.object.bake(type=ty,uv_layer='BK',margin=0,use_clear=True,**(dict(pass_filter={'COLOR'}) if k=='a' else {}))
                a=np.empty(R*R*4,'f'); img.pixels.foreach_get(a); a=a.reshape(R,R,4)[::-1,:,:3]
                if a.max()>.01: break
            Image.fromarray(enc(a) if k=='a' else (np.clip(a,0,1)*255+.5).astype('uint8')).save(f'{OUT}/t_{n}_{k}.png' if k!='r' else f'{OUT}/t_{n}_r.png'); D.images.remove(img)
        o.hide_render=True; say('плитка',n,a.shape)
if 'parts' not in WHAT: sys.exit()
# ---------- новые детали
for o in list(S.objects): o.hide_render=True
for s,md in ((1,'open'),(1,'grip')): globals()['HAND_'+md]=hand('X'+md,md,s)
FOOT=blob('foot',[('c',(0,0,.06),(0,-.01,0),.04,.038),((0,-.045,-.025),(.045,.075,.032)),*[((.028-.017*k,-.115+.006*k,-.028),(.012-.001*k,.02,.013)) for k in range(5)]],SKIN,None,.006,5)
# тётя Зина
ZH=empty('ZH'); zh=blob('zh',[((0,0,.15),(.155,.145,.15)),((0,-.012,.075),(.15,.135,.09)),((-.08,-.05,.075),(.07,.07,.062)),((.08,-.05,.075),(.07,.07,.062)),((0,-.05,.02),(.075,.08,.035)),((0,-.15,.112),(.024,.028,.021)),('c',(0,0,-.04),(0,0,.05),.062,.07)],SKIN,ZH,.006,14)
ears=[blob('zear',[((s*.16,.012,.115),(.016,.027,.038)),((s*.168,.005,.128),(.01,.018,.02))],SKIN,ZH,.004,3) for s in (-1,1)]; er=[blob('zer',[((s*.176,-.004,.062),(.014,.014,.016))],YEL,ZH,.003,2) for s in (-1,1)]
HZ=m_plain('hairz','#7a2c12',.42,bump=0); q=[]
hairb=blob('zhb',[((0,.03,.185),(.163,.15,.14)),((-.12,.0,.14),(.05,.07,.08)),((.12,.0,.14),(.05,.07,.08))],HZ,ZH,.007,6)
CU=[m_plain('cu%d'%i,k,.35,bump=.3,sc=90) for i,k in enumerate(('#c2487a','#2f8f9a','#d99a18'))]
def curler(p,ax,i):
    o=lathe('cur',[(0,-.062),(.026,-.062),(.036,-.055),(.036,-.03),(.033,-.028),(.033,.028),(.036,.03),(.036,.055),(.026,.062),(0,.062)],CU[i%3],26,ZH,fn=lambda q,a,k:[q[0]*(1+.05*math.sin(a*12)),q[1]*(1+.05*math.sin(a*12)),q[2]]); o.location=p; o.rotation_euler=ax
    h=lathe('curh',[(.036,-.045),(.044,-.03),(.047,0),(.044,.03),(.036,.045)],HZ,26,ZH,fn=lambda q,a,k:[q[0]*(1+.04*math.sin(a*3+k*50)),q[1],q[2]]); h.location=p; h.rotation_euler=ax
for i,(x,y,z) in enumerate([(-.105,-.085,.265),(0,-.1,.3),(.105,-.085,.265),(-.08,.02,.325),(.08,.02,.325),(-.1,.13,.27),(.1,.13,.27),(0,.12,.31)]): curler((x,y,z),(0,math.pi/2,0),i)
for s in (-1,1): curler((s*.175,.01,.2),(.1,0,0),1+s)
dg=bpy.context.evaluated_depsgraph_get(); bvh=BVHTree.FromPolygons([v.co for v in zh.data.vertices],[p.vertices for p in zh.data.polygons])
ZBR=[]; ZE=[]
for s in (-1,1):
    p,n_=face(s*.058,.185,.004); b=empty('zbrow',p,ZH); b.rotation_euler=n_.to_track_quat('-Y','Z').to_euler(); q=[]
    for i in range(170): x=rng.uniform(-.036,.036); z=rng.uniform(-.0045,.0045)+.008*(1-(x/.036)**2); q.append([(x,-.001,z),(x+s*.006,-.006,z+.0015),(x+s*.013,-.006,z+.001)])
    tubes('zb',q,.0014,HZ,b,4,5); blob('zbb',[('c',(-.034,.001,0),(0,.001,.008),.005,.006),('c',(0,.001,.008),(.034,.001,0),.006,.005)],HZ,b,.0025,2); ZBR.append(b)
    p,n_=face(s*.056,.142,.001); ZE.append((p,n_.to_track_quat('-Y','Z').to_euler()))
LIP=m_plain('lip','#a01226',.3,bump=0); pz,_=face(0,.05,.0); zm=blob('zm',[((0,0,0),(.022,.007,.02))],MCL,None,.002,1); zl=lathe('zl',[(.022,.0),(.026,.006),(.031,.004),(.032,0),(.031,-.004),(.026,-.006)],LIP,40,None,close=True)
ROBE=TL['robe'][0]; zb=lathe('zb0',[(0,.42),(.065,.42),(.1,.385),(.145,.34),(.155,.24),(.15,.14),(.165,.05),(.2,-.1),(.235,-.3),(.24,-.36),(.232,-.365),(0,-.36)],ROBE,96,None,1,.86,fn=lambda q,a,k:[q[0]*(1+.05*max(0,k-.45)*math.sin(a*9)),q[1]*(1+.05*max(0,k-.45)*math.sin(a*9)),q[2]])
zbelt=lathe('zbelt',[(.158,.02),(.17,.012),(.172,-.012),(.16,-.02)],YEL,64,None,1,.88,loc=(0,0,.1)); zr=lathe('zring',[(.155,.0),(.18,.004),(.186,.02),(.18,.036),(.155,.04)],STEEL,72,None,loc=(0,0,.375))
# ---------- выгрузка
desc=lambda o:[q for q in o.children_recursive if q.type=='MESH' and not q.name.endswith('_ink') and 'ink' not in q.name]
HD=[o for o in desc(HEAD) if o.name.split('.')[0] in (('head','ear','hair') if os.environ.get('CLEAN') else ('head','ear','mous','stub','hair'))]   # CLEAN=1: лицо без усов и щетины (Семён)
K=lambda n:n.name.split('.')[0]
PARTS=dict(head=(HEAD,HD),cap=(CAP,[CAP]),browL=(BROW[0][0],desc(BROW[0][0])),browR=(BROW[1][0],desc(BROW[1][0])),eye=(EYE[0],desc(EYE[0])),lid=(LID[0],[LID[0]]),mouth=(MOUTH,[MOUTH]),line=(LINE,[LINE]),
 torso=(BOD,[torso,nk]),shorts=(HERO,[sh]),handO=(HAND_open,[HAND_open]),handG=(HAND_grip,[HAND_grip]),foot=(FOOT,[FOOT]),duck=(DUCK,desc(DUCK)),engine=(ENG,[o for o in GH]),
 tap=(ROOT,[o for o in desc(ROOT) if K(o) in('tap','vb','vh')]),claw=([o for o in desc(ROOT) if K(o)=='claw'][0],[[o for o in desc(ROOT) if K(o)=='claw'][0]]),button=(TRAY,[o for o in desc(TRAY) if K(o) not in('btn',)]),btn=(BTN,[BTN]),
 zhead=(ZH,[zh,*ears,*er,hairb]+[o for o in desc(ZH) if K(o) in('cur','curh')]),zbrowL=(ZBR[0],desc(ZBR[0])),zbrowR=(ZBR[1],desc(ZBR[1])),zmouth=(zm,[zm]),zlips=(zl,[zl]),zbody=(zb,[zb,zbelt]),zring=(zr,[zr]))
CLS=lambda n: next((v for k,v in dict(skin='skin',hair='hair',tel='tel',cuff='cuff',trunks='trunks',cap='cap',robe='robe',copper='copper',brass='brass',steel='steel',chrome='chrome',iron='iron',bx='bx',glint='glint',blk='blk',mouth='mouth',duck='gloss',cu='gloss',lip='gloss',red='gloss').items() if n.startswith(k)),'matte')
buf=bytearray(); items=[]; KK=1.8
def put(a): o=len(buf); buf.extend(a.tobytes()); buf.extend(b'\0'*(-len(buf)%4)); return [o,int(a.size)]
bpy.context.view_layer.update()
for m in D.materials:
    if m.node_tree:
        for q in m.node_tree.nodes:
            if q.type=='BSDF_PRINCIPLED': q.inputs['Metallic'].default_value=0
keepo=set(sum([L for _,L in PARTS.values()],[]))
for o in list(S.objects):
    if o.type=='MESH' and o not in keepo: D.objects.remove(o)
for o in S.objects: o.hide_render=True
AOW=D.worlds.get('w'); AOW.light_settings.distance=.25
for pn,(par,L) in PARTS.items():
    G={}; inv=par.matrix_world.inverted()
    for o in L: G.setdefault(CLS(o.data.materials[0].name),[]).append(o)
    J=[]
    for k,os_ in G.items():
        me=[]
        for o in os_:
            dg=bpy.context.evaluated_depsgraph_get(); m=D.meshes.new_from_object(o.evaluated_get(dg)); m.transform(inv@o.matrix_world); q=D.objects.new('j',m); link(q); me.append(q)
            if not m.uv_layers: m.uv_layers.new(name='UVMap')
        if len(me)>1:
            with bpy.context.temp_override(active_object=me[0],object=me[0],selected_editable_objects=me,selected_objects=me): bpy.ops.object.join()
        J.append((k,me[0]))
    for k,j in J:
        import bmesh; b=bmesh.new(); b.from_mesh(j.data); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(j.data); b.free(); j.hide_render=False
    for k,j in J:
        cols={}
        for nm_,ty,sp in (('C','DIFFUSE',4),('O','AO',48)):
            a=j.data.color_attributes.new(nm_,'FLOAT_COLOR','POINT'); j.data.color_attributes.active_color=a; c.samples=sp; sel(j)
            for _ in range(2):
                bpy.ops.object.bake(type=ty,target='VERTEX_COLORS',**(dict(pass_filter={'COLOR'}) if nm_=='C' else {})); q=np.empty(len(j.data.vertices)*4,'f'); j.data.color_attributes[nm_].data.foreach_get('color',q)
                if q.reshape(-1,4)[:,:3].max()>.001: break
            cols[nm_]=q.reshape(-1,4)[:,:3]
        m=j.data; m.calc_loop_triangles(); Lp=np.empty(len(m.loop_triangles)*3,'i'); m.loop_triangles.foreach_get('loops',Lp); vi=np.empty(len(m.loops),'i'); m.loops.foreach_get('vertex_index',vi); co=np.empty(len(m.vertices)*3,'f'); m.vertices.foreach_get('co',co); co=co.reshape(-1,3); no=np.empty(len(m.loops)*3,'f'); m.corner_normals.foreach_get('vector',no); no=no.reshape(-1,3); u=np.empty(len(m.loops)*2,'f'); m.uv_layers[0].data.foreach_get('uv',u); uv=u.reshape(-1,2)
        uk=uv if k in('tel','cuff','cap','robe') else uv*0; key=np.concatenate([vi[Lp][:,None].astype('f'),np.round(no[Lp],2),np.round(uk[Lp],4)],1); _,first,inv_=np.unique(key,axis=0,return_index=True,return_inverse=True); s=Lp[first]; Y=lambda a: np.c_[a[:,0],a[:,2],-a[:,1]]
        items.append(dict(part=pn,cls=k,p=put((Y(co[vi[s]])*KK).astype('f')),n=put((Y(no[s])*127).round().astype('i1')),uv=put(uk[s].astype('f')),c=put(enc(cols['C'][vi[s]])),o=put((np.clip(cols['O'][vi[s]][:,:1],0,1)*255).astype('u1')),i=put(inv_.ravel().astype('u4')))); say(pn,k,len(first),'цвет',cols['C'].mean(0).round(3),'AO',round(float(cols['O'].mean()),2))
    for k,j in J: D.objects.remove(j)
Yv=lambda v:[v[0]*KK,v[2]*KK,-v[1]*KK]
M3=np.array([[1,0,0],[0,0,1],[0,-1,0.]])
def rot(e): return (M3@np.array(e.to_matrix() if hasattr(e,'to_matrix') else e)@M3.T).ravel().round(5).tolist()
face_=dict(eye=[[Yv(e.location),rot(e.rotation_euler)] for e in EYE],brow=[[Yv(l0),rot(r0)] for _,r0,l0,_ in BROW],mouth=Yv(MOUTH.location),cap=[Yv(CAP.location),rot(CAP.rotation_euler)],zeye=[[Yv(p),rot(e)] for p,e in ZE],zbrow=[[Yv(b.location),rot(b.rotation_euler)] for b in ZBR],zmouth=Yv(pz))
open(OUT+'/parts.bin','wb').write(buf); json.dump(dict(items=items,face=face_),open(OUT+'/parts.json','w')); say('готово',len(buf)//1024,'КБ')
