"""Общее для моделей «Кровати»: материалы-метки, доски, хват, выгрузка с запечённым AO"""
import sys, os, json, time
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H+'/../vanna/cycles')
import lib; from lib import *
from mathutils.bvhtree import BVHTree
from mathutils import Euler
import bmesh
S=bpy.context.scene; S.render.engine='CYCLES'; cy=S.cycles; cy.device='CPU'; cy.use_denoising=False; cy.use_adaptive_sampling=False; S.render.bake.use_selected_to_active=False
for o in list(S.objects): D.objects.remove(o)
W=D.worlds.new('w'); S.world=W; W.light_settings.distance=.22
T0=time.time(); say=lambda *a: print(round(time.time()-T0),*a,flush=True)
_m={}
def m(n):
    if n not in _m: _m[n]=D.materials.new(n)
    return _m[n]
def finish(o,sm=None,cell=.07,ang=35):
    """Подразбивка для AO и сглаживание по углу"""
    b=bmesh.new(); b.from_mesh(o.data)
    if cell:
        for ax in range(3):
            c=[v.co[ax] for v in b.verts]; a,z=min(c),max(c); n=int((z-a)/cell)
            for i in range(1,n+1):
                no=[0,0,0]; no[ax]=1; co=[0,0,0]; co[ax]=a+(z-a)*i/(n+1); bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=co,plane_no=no,dist=1e-5)
    for f in b.faces: f.smooth=True
    for e in b.edges: e.smooth=len(e.link_faces)==2 and e.calc_face_angle(0)<math.radians(ang)
    b.to_mesh(o.data); b.free(); return o
def bx(size,loc=(0,0,0),rot=(0,0,0),mt='pine',bev=.008,cell=.07,parent=None,seg=3):
    x,y,z=[s/2 for s in size]; b=bmesh.new(); bmesh.ops.create_cube(b,size=1)
    for v in b.verts: v.co=Vector((v.co.x*size[0],v.co.y*size[1],v.co.z*size[2]))
    if bev: bmesh.ops.bevel(b,geom=b.edges[:],offset=min(bev,x*.95,y*.95,z*.95),segments=seg,affect='EDGES',profile=.5)
    me=D.meshes.new('bx'); b.to_mesh(me); b.free(); me.materials.append(m(mt)); o=link(D.objects.new('bx',me),parent); finish(o,cell=cell); o.location=loc; o.rotation_euler=rot; return o
def lat(prof,mt,loc=(0,0,0),rot=(0,0,0),seg=40,fn=None,parent=None,sx=1,sy=1,close=False):
    o=lathe('lat',prof,m(mt),seg,parent,sx,sy,fn=fn,close=close); b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-5); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(o.data); b.free(); finish(o,cell=0,ang=38); o.location=loc; o.rotation_euler=rot; return o
def rod(a,b,r,mt,seg=14,parent=None):
    a,b=Vector(a),Vector(b); d=b-a; L=d.length; o=lat([(0,0),(r*.8,0),(r,r*.2),(r,L*.33),(r,L*.66),(r,L-r*.2),(r*.8,L),(0,L)],mt,seg=seg,parent=parent); o.location=a; o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); return o
def pipe(pts,r,mt,seg=12,n=30,parent=None,flat=1): 
    o=loft('pipe',pts,r if isinstance(r,(list,tuple)) else [r,r],m(mt),seg,n,parent,flat=flat); b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(o.data); b.free(); finish(o,cell=0,ang=50); return o
def bolt(p,n,r=.009,mt='zinc',parent=None):
    q=Vector(n).to_track_quat('Z','Y').to_euler(); a=lat([(0,.004),(r*1.7,.004),(r*1.8,.002),(r*1.8,0),(0,0)],mt,p,q,18,parent=parent); b=lat([(0,.012),(r*.85,.012),(r,.010),(r,0)],mt,p,q,6,parent=parent); return [a,b]
# ---------- выгрузка: Y вверх, вперёд +Z, масштаб 1.8
KK=1.8; buf=bytearray(); items=[]; META={}
VC={'nail','sockv','skin','hair','blk','mouth','gloss','glint','matte','lips'}; UVC={'quilt','pj','carpet'}
def put(a): o=len(buf); buf.extend(a.tobytes()); buf.extend(b'\0'*(-len(buf)%4)); return [o,int(a.size)]
Y=lambda a: np.c_[a[:,0],a[:,2],-a[:,1]]
def export(name,objs,origin=None,occ=(),col=None,ao=40):
    """objs → по материалам одним мешем; occ — кто ещё затеняет; col(co)->цвет для классов с цветом вершин"""
    bpy.context.view_layer.update(); inv=(origin.matrix_world.inverted() if origin else Matrix()); G={}
    for o in objs: G.setdefault(o.data.materials[0].name.split('.')[0],[]).append(o)
    for o in S.objects: o.hide_render=o not in occ
    J=[]
    for k,L in G.items():
        b=bmesh.new(); ul=b.loops.layers.uv.new('u') 
        for o in L:
            dg=bpy.context.evaluated_depsgraph_get(); e=D.meshes.new_from_object(o.evaluated_get(dg)); M=inv@o.matrix_world; b2=bmesh.new(); b2.from_mesh(e); src=b2.loops.layers.uv.active; vm=[b.verts.new(M@v.co) for v in b2.verts]; fl=M.determinant()<0
            for f in b2.faces:
                vs=[vm[v.index] for v in f.verts]; lp=list(f.loops)
                if fl: vs=vs[::-1]; lp=lp[::-1]
                try: nf=b.faces.new(vs)
                except ValueError: continue
                nf.smooth=f.smooth
                if src:
                    for a_,c_ in zip(nf.loops,lp): a_[ul].uv=c_[src].uv
            b2.edges.ensure_lookup_table()
            for ed in b2.edges:
                if not ed.smooth:
                    q=b.edges.get((vm[ed.verts[0].index],vm[ed.verts[1].index]))
                    if q: q.smooth=False
            b2.free(); D.meshes.remove(e)
        me=D.meshes.new('j'); b.to_mesh(me); b.free(); me.materials.append(m('bk')); j=link(D.objects.new('j',me)); 
        if origin: j.matrix_world=origin.matrix_world
        J.append((k,j))
    bpy.context.view_layer.update()
    for k,j in J:
        me=j.data; a=me.color_attributes.new('O','FLOAT_COLOR','POINT'); me.color_attributes.active_color=a; cy.samples=ao; bpy.context.view_layer.update()
        for q in bpy.context.view_layer.objects:
            if q: q.select_set(False)
        j.select_set(True); bpy.context.view_layer.objects.active=j; oc=np.ones(len(me.vertices)*4,'f')
        if ao:
            for _ in range(2):
                bpy.ops.object.bake(type='AO',target='VERTEX_COLORS'); me.color_attributes['O'].data.foreach_get('color',oc)
                if oc.reshape(-1,4)[:,0].max()>.01: break
        oc=oc.reshape(-1,4)[:,:1]; me.calc_loop_triangles(); n=len(me.loop_triangles); Lp=np.empty(n*3,'i'); me.loop_triangles.foreach_get('loops',Lp); vi=np.empty(len(me.loops),'i'); me.loops.foreach_get('vertex_index',vi); co=np.empty(len(me.vertices)*3,'f'); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); no=np.empty(len(me.loops)*3,'f'); me.corner_normals.foreach_get('vector',no); no=no.reshape(-1,3); u=np.zeros(len(me.loops)*2,'f'); me.uv_layers[0].data.foreach_get('uv',u); uv=u.reshape(-1,2)
        if k not in UVC: uv=uv*0
        key=np.concatenate([vi[Lp][:,None].astype('f'),np.round(no[Lp],2),np.round(uv[Lp],4)],1); _,first,iv=np.unique(key,axis=0,return_index=True,return_inverse=True); s=Lp[first]; it=dict(part=name,cls=k,p=put((Y(co[vi[s]])*KK).astype('f')),n=put((Y(no[s])*127).round().astype('i1')),o=put((np.clip(oc[vi[s]],0,1)*255).astype('u1')),i=put(iv.ravel().astype('u4')))
        if k in UVC: it['uv']=put(uv[s].astype('f'))
        if k in VC: q=(col or COL)(k,co[vi[s]]); it['c']=put((np.clip(q,0,1)*255).astype('u1'))
        items.append(it); say(name,k,len(first),'AO',round(float(oc.mean()),2))
    for _,j in J: D.objects.remove(j)
hx=lambda h: np.array([int(h.lstrip('#')[i:i+2],16)/255 for i in (0,2,4)])
FLAT=dict(hair='#7a3416',blk='#0a0706',mouth='#3a0c0a',gloss='#f2f2f2',glint='#ffffff',matte='#dddddd',lips='#b8604e',skin='#e6ad86',nail='#f3c4ac')
def COL(k,co): return np.repeat(hx(FLAT[k])[None],len(co),0)
def save(out,name): open(f'{out}/{name}.bin','wb').write(buf); json.dump(dict(items=items,meta=META),open(f'{out}/{name}.json','w')); say('ГОТОВО',len(buf)//1024,'КБ')
Yv=lambda v:[v[0]*KK,v[2]*KK,-v[1]*KK]
M3=np.array([[1,0,0],[0,0,1],[0,-1,0.]])
def rotm(e): return (M3@np.array(e.to_matrix() if hasattr(e,'to_matrix') else e)@M3.T).ravel().round(5).tolist()
