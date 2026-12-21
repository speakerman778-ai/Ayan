"""Запекание сцены Cycles в текстуры/цвета вершин + анимация по кадрам -> папка для быстрого WebGL-рендера.
python bake.py ВЫХОД [множитель сэмплов]"""
import sys, os, json, time
H=os.path.dirname(os.path.abspath(__file__)); OUT=sys.argv[1]; Q=float(sys.argv[2]) if len(sys.argv)>2 else 1; os.makedirs(OUT,exist_ok=True); T0=time.time()
P=H+'/../cycles/scene.py'; sys.path.insert(0,H+'/../cycles'); exec(compile(open(P).read().replace("if __name__=='__main__'","if 0").replace('os.path.abspath(__file__)','P'),P,'exec'),globals())
from PIL import Image
INK=D.materials['INK']  # в lib он создаётся позже импорта
say=lambda *a: print('BAKE',round(time.time()-T0),*a,flush=True); NF=170; SC=.2; RE=os.environ.get('REUSE','').split(',') if os.environ.get('REUSE') else None  # REUSE=tub,front — перепечь только их
if RE: OLD={(i['n'],i['k']):i for i in json.load(open(OUT+'/scene.json'))['items']}; OLDB=open(OUT+'/geo.bin','rb').read()
def enc(a,k): return (np.clip(a*k,0,1)**(1/2.2)*255+.5).astype('uint8')
# ---------- 1. анимация: матрицы всех, у кого что-то меняется
OB=[o for o in S.objects if o.type in('MESH','EMPTY')]; base={}; moving=set(); track=[]
nm={o:i for i,o in enumerate(OB)}
for f in range(NF):
    set_frame(f); M=[o.matrix_basis.copy() for o in OB]; HD=[o.hide_render for o in OB]; W=[np.array(o.matrix_world).T.ravel() for o in OB]
    for i in range(len(OB)):
        if f==0: base[i]=(M[i],HD[i])
        elif i not in moving and (HD[i]!=base[i][1] or max(abs(a-b) for r1,r2 in zip(M[i],base[i][0]) for a,b in zip(r1,r2))>1e-6): moving.add(i)
    kb=AR[0].data.shape_keys.key_blocks
    track.append(dict(W=W,H=HD,cam=[round(x,5) for x in np.array(CAM.matrix_world).T.ravel()],fov=math.degrees(cd.angle),g=GM[0][2].inputs[0].default_value/.47,th=TH.default_value,fl=D.lights[FLL.data.name].energy,arm=[kb['p1'].value,kb['p2'].value],dust=[o.color[3] for o in DU],
      am=.004+.022*(math.exp(-(f-IGN)/28) if f>=IGN else .4*math.exp(-(f-DOCK)/8) if f>=DOCK else 0)))
moving|={nm[WATER],nm[FRONT],nm[CAP],nm[torso]*0+nm[BOD]}
def node(o):
    while o is not None:
        if o in nm and nm[o] in moving: return o
        o=o.parent
    return None
say('анимация',len(OB),'объектов',len(moving),'подвижных')
# ---------- 2. состояние для запекания, небо и отражения
set_frame(150); hid=[FRONT,FALL]+DR+DU+BO+LF+EDGE+FC+FLASH+GH+GINK
for o in hid: o.hide_render=True
WATER.hide_render=True
def pano(name,loc,w,sp,only_sky=False,exp=SC):
    keep=[(o,o.hide_render) for o in S.objects]
    if only_sky: 
        for o in OB: o.hide_render=True
    c2=D.cameras.new('p'); c2.type='PANO'; c2.panorama_type='EQUIRECTANGULAR'; o=link(D.objects.new('p',c2)); o.location=loc; o.rotation_euler=(math.pi/2,0,0); S.camera=o; r.resolution_x,r.resolution_y,r.resolution_percentage=w,w//2,100; c.samples=sp; r.image_settings.file_format='OPEN_EXR'; r.filepath='/tmp/pano.exr'; bpy.ops.render.render(write_still=True)
    im=D.images.load('/tmp/pano.exr',check_existing=False); a=np.empty(w*(w//2)*4,'f'); im.pixels.foreach_get(a); a=a.reshape(w//2,w,4)[::-1,:,:3]; Image.fromarray(enc(a,exp)).save(f'{OUT}/{name}.png'); D.images.remove(im); D.objects.remove(o); S.camera=CAM
    for o,h in keep: o.hide_render=h
pano('sky',(0,-2,1),4096,2,True,.5); pano('env',(0,-1.2,.75),1024,48)
say('панорамы')
# ---------- 3. все меши -> настоящие, координаты объекта и случайное число — в атрибуты
METAL={'copper','brass','steel','chrome','iron','bx'}; ROUGH=dict(copper=.3,brass=.28,steel=.36,chrome=.14,iron=.5,bx=.4)
dg=bpy.context.evaluated_depsgraph_get(); arms={}
def morph(o,base_co):
    out=[]
    for k in ('p1','p2'):
        for q in ('p1','p2'): o.data.shape_keys.key_blocks[q].value=float(q==k)
        bpy.context.view_layer.update(); d=bpy.context.evaluated_depsgraph_get(); m=D.meshes.new_from_object(o.evaluated_get(d)); co=np.empty(len(m.vertices)*3); m.vertices.foreach_get('co',co); n=np.empty(len(m.vertices)*3); m.vertices.foreach_get('normal',n); out.append((co.reshape(-1,3),n.reshape(-1,3)))
    for q in ('p1','p2'): o.data.shape_keys.key_blocks[q].value=0
    bpy.context.view_layer.update(); return out
for o in (AR[0],AR[1]): arms[o.name]=morph(o,None)
new={}
for o in OB:
    if o.type!='MESH': continue
    dg=bpy.context.evaluated_depsgraph_get(); new[o]=D.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg)
for o,m in new.items():
    if o.data.shape_keys: o.shape_key_clear()
    o.modifiers.clear(); o.data=m; n=len(m.vertices); co=np.empty(n*3,'f'); m.vertices.foreach_get('co',co)
    m.attributes.new('oco','FLOAT_VECTOR','POINT').data.foreach_set('vector',co); m.attributes.new('orand','FLOAT','POINT').data.foreach_set('value',np.full(n,rng.random(),'f'))
    if not m.uv_layers: m.uv_layers.new(name='UVMap')
for m in D.materials:
    if not m.node_tree: continue
    t=m.node_tree
    for nd in list(t.nodes):
        out={'TEX_COORD':'Object','OBJECT_INFO':'Random'}.get(nd.type)
        if out and nd.outputs[out].links:
            a=t.nodes.new('ShaderNodeAttribute'); a.attribute_name='oco' if out=='Object' else 'orand'
            for l in list(nd.outputs[out].links): t.links.new(a.outputs['Vector' if out=='Object' else 'Fac'],l.to_socket)
CARDN={'leaves','g1','g2','g3','g4','g5','pet','sl','cab','ger','gerf','fallen','peb','stg','lf','cloth','ground','curt','label','towel'}
import bmesh
for o,m in new.items(): # нормали наружу: запекание, в отличие от рендера, видит только лицевую сторону
    if o.name.startswith('tub_') or o.name.split('.')[0] in CARDN or (o.data.materials and o.data.materials[0] is INK) or o in GINK or o in FC or o in FLASH or o is WATER: continue
    b=bmesh.new(); b.from_mesh(m); n0=[f.normal.copy() for f in b.faces]; bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(m); b.free()
    if o.name in arms: # нормали поз — в ту же сторону
        n=np.empty(len(m.vertices)*3); m.vertices.foreach_get('normal',n); n=n.reshape(-1,3); arms[o.name]=[(co_,no_*(1 if (no_*n).sum()>0 else -1)) for co_,no_ in arms[o.name]]
def base_name(o): return (o.data.materials[0].name if o.data.materials and o.data.materials[0] else '').split('.')[0]
for m in D.materials:
    if m.name.split('.')[0] in METAL|{'roof'}:
        for nd in m.node_tree.nodes:
            if nd.type=='BSDF_PRINCIPLED': nd.inputs['Metallic'].default_value=0
say('меши')
# ---------- 4. группы
CARD=('leaves','g1','g2','g3','g4','g5','pet','sl','cab','ger','gerf','fallen','peb','stg','stem','core','br','apple','flower')
TEXN={AR[0]:'armR',AL[0]:'armL',CAP:'cap',torso:'torso',nk:'torso'}; G={}
SKIP=set(DR[1:]+DU+[WATER]); inkm={INK,}
for o in new:
    if o in SKIP or not len(o.data.polygons): continue
    n=node(o); mt=base_name(o); nn=OB[nm[n]].name if n else ''; b=o.name.split('.')[0]
    if o.data.materials[0] is INK: k='ink'
    elif o in GINK: k='gink'
    elif o in FC: k='flame%d'%FC.index(o)
    elif o in FLASH: k='flash'
    elif o in DR: k='drop'
    elif mt in('mint','glint'): k='emit_'+mt
    elif o is FRONT: k='tex:front'
    elif o in TEXN: k='tex:'+TEXN[o]
    elif o in GH: k='tex:eng:%g'%ROUGH.get(mt,.4)
    elif mt in METAL: k='metal:%g'%ROUGH[mt]
    elif b=='ground': k='tex:ground'
    elif not n and b not in CARD and mt!='roof' or mt=='roof': k='tex:world'
    elif n is ROOT: k='tex:tub'
    else: k='vc'
    if o.name in arms: k+='|'+o.name
    G.setdefault((nn,k),[]).append(o)
say('групп',len(G))
J={}
for (nn,k),L in G.items():
    par=D.objects[nn].matrix_world.inverted() if nn else Matrix(); me=[]
    for o in L:
        o2=D.objects.new('j',o.data.copy()); link(o2); o2.data.transform(par@o.matrix_world); me.append(o2); o.hide_render=True; 
        if (par@o.matrix_world).determinant()<0: o2.data.flip_normals()
    if len(me)>1:
        with bpy.context.temp_override(active_object=me[0],object=me[0],selected_editable_objects=me,selected_objects=me): bpy.ops.object.join()
    j=me[0]; j.name='J|'+nn+'|'+k; j.matrix_world=D.objects[nn].matrix_world.copy() if nn else Matrix(); J[(nn,k)]=j
    # видимость при запекании: только спокойная сцена
    src=[o for o in L]; j.hide_render=any(o in hid for o in src); 
    if k.startswith(('ink','gink')):
        for q in ('diffuse','glossy','transmission','shadow'): setattr(j,'visible_'+q,False)
say('слито')
# ---------- 5. запекание
c.use_denoising=False; c.samples=1; r.bake.margin=6; c.use_adaptive_sampling=False; c.max_bounces=5; c.diffuse_bounces=3; c.use_fast_gi=False
def sel(js):
    for o in bpy.context.view_layer.objects: o.select_set(False)
    for j in js: j.hide_render=False; j.select_set(True)
    bpy.context.view_layer.objects.active=js[0]
def target(js,img):
    for j in js:
        for m in j.data.materials:
            t=m.node_tree; n=t.nodes.get('BKT') or t.nodes.new('ShaderNodeTexImage'); n.name='BKT'; n.image=img; t.nodes.active=n
def tex(name,js,ca,cl,sp,planar=None):
    done=planar and os.path.exists(f'{OUT}/{name}_l.png') or RE and name not in RE
    vis=[(j,j.hide_render) for j in js]; sel(js)
    for j in js:
        u=j.data.uv_layers.new(name='BK'); j.data.uv_layers.active=u
        j.data.uv_layers['UVMap'].active_render=True
    if planar:
        for j in js:
            idx=np.empty(len(j.data.loops),int); j.data.loops.foreach_get('vertex_index',idx); co=np.empty(len(j.data.vertices)*3); j.data.vertices.foreach_get('co',co); co=co.reshape(-1,3)[idx]; x0,x1,y0,y1=planar; j.data.uv_layers['BK'].data.foreach_set('uv',np.c_[(co[:,0]-x0)/(x1-x0),(co[:,1]-y0)/(y1-y0)].ravel())
    else:
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.0012); bpy.ops.object.mode_set(mode='OBJECT')
    for kind,w,s in (('a',ca,3),('l',cl,sp)):
        if not w or done: continue
        img=D.images.new(name+kind,w,w,float_buffer=True); img.colorspace_settings.name='Non-Color'; target(js,img); c.samples=max(1,int(s*Q)) if kind=='l' else s
        for _ in range(3): # первое запекание в запуске бывает пустым
            bpy.ops.object.bake(type='DIFFUSE',pass_filter={'COLOR'} if kind=='a' else {'DIRECT','INDIRECT'},uv_layer='BK',margin=6,use_clear=True)
            a=np.empty(w*w*4,'f'); img.pixels.foreach_get(a); a=a.reshape(w,w,4)[::-1,:,:3]
            if a.max()>.01: break
        say(name,kind,'макс',float(a.max())); Image.fromarray(enc(a,1 if kind=='a' else SC)).save(f'{OUT}/{name}_{kind}.png'); D.images.remove(img)
    for j,h in vis: j.hide_render=h
    say('текстура',name)
def T(p): return [j for (n,k),j in J.items() if k.split('|')[0]==p or k.startswith(p+':')]
tex('world',T('tex:world'),4096,2048,40); tex('tub',T('tex:tub'),2048,1024,64); tex('front',T('tex:front'),2048,512,64)
tex('torso',T('tex:torso'),1024,512,64); tex('armR',T('tex:armR'),1024,512,64); tex('armL',T('tex:armL'),1024,512,64); tex('cap',T('tex:cap'),2048,512,64); tex('eng',T('tex:eng'),2048,0,0); tex('ground',T('tex:ground'),4096,2048,40,(-4,4,-4,4))
for (n,k),j in J.items():
    if RE or not k.startswith(('vc','metal')): continue
    h=j.hide_render; sel([j]); a=j.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); j.data.color_attributes.active_color=a; target([j],None); c.samples=int(96*Q) if k=='vc' else 6
    bpy.ops.object.bake(type='COMBINED' if k=='vc' else 'DIFFUSE',pass_filter={'DIFFUSE','TRANSMISSION','EMIT','DIRECT','INDIRECT','COLOR'} if k=='vc' else {'COLOR'},target='VERTEX_COLORS'); j.hide_render=h
say('вершины')
# ---------- 6. выгрузка
buf=bytearray(); items=[]
def put(a): o=len(buf); buf.extend(a.tobytes()); buf.extend(b'\0'*(-len(buf)%4)); return [o,int(a.size)]
def dump(m,n,k,mor=None):
    m.calc_loop_triangles(); L=np.empty(len(m.loop_triangles)*3,'i'); m.loop_triangles.foreach_get('loops',L); vi=np.empty(len(m.loops),'i'); m.loops.foreach_get('vertex_index',vi); co=np.empty(len(m.vertices)*3,'f'); m.vertices.foreach_get('co',co); co=co.reshape(-1,3); no=np.empty(len(m.loops)*3,'f'); m.corner_normals.foreach_get('vector',no); no=no.reshape(-1,3)
    uvn='BK' if 'BK' in m.uv_layers else 'UVMap' if 'UVMap' in m.uv_layers else None; uv=np.zeros((len(m.loops),2),'f')
    if uvn: u=np.empty(len(m.loops)*2,'f'); m.uv_layers[uvn].data.foreach_get('uv',u); uv=u.reshape(-1,2)
    cols=[vi[L][:,None].astype('f'),np.round(no[L],2),np.round(uv[L],5)]; key=np.concatenate(cols,1); _,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); s=L[first]
    it=dict(n=n,k=k,p=put(co[vi[s]].astype('f')),nr=put((no[s]*127).round().astype('i1')),uv=put(uv[s].astype('f')),i=put(inv.ravel().astype('u4')))
    if 'Col' in m.color_attributes: q=np.empty(len(m.vertices)*4,'f'); m.color_attributes['Col'].data.foreach_get('color',q); it['c']=put(enc(q.reshape(-1,4)[vi[s]][:,:3],SC if k=='vc' else 1))
    if RE and 'c' in OLD.get((n,k),{}):
        q=OLD[(n,k)]; ok=q['p'][1]==it['p'][1]; 
        if not ok: say('НЕ СОВПАЛО',n,k)
        it['c']=put(np.frombuffer(OLDB[q['c'][0]:q['c'][0]+q['c'][1]],'u1'))
    if mor: it['mp']=[put((mc[vi[s]]-co[vi[s]]).astype('f')) for mc,_ in mor]; it['mn']=[put(((mnn[vi[s]])*127).round().astype('i1')) for _,mnn in mor]
    items.append(it); return len(first)
tot=0
for (n,k),j in J.items(): tot+=dump(j.data,n,k,arms.get(k.split('|')[1]) if '|' in k else None)
dump(WATER.data,WATER.name,'water')
use={i['n'] for i in items if i['n']}|{o.name for o in DU}|{o.name for o in DR}; ids=[(nm[D.objects[u]],u) for u in sorted(use)]
fr=[dict(cam=t['cam'],fov=round(t['fov'],4),g=round(t['g'],4),th=round(t['th'],4),fl=round(t['fl'],3),arm=t['arm'],am=t['am'],dust=[round(x,4) for x in t['dust']],m={u:[round(float(x),5) for x in t['W'][i]] for i,u in ids if not t['H'][i]}) for t in track]
open(OUT+'/geo.bin','wb').write(buf); json.dump(dict(items=items,frames=fr,sc=SC,drops=[o.name for o in DR],dust=[o.name for o in DU],sun=[float(x) for x in SD]),open(OUT+'/scene.json','w'),default=float)
say('готово',tot,'вершин',len(buf)//1024,'КБ')
