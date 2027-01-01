// мягкая мебель: подушка проминается точно под телом и медленно возвращается. Всё считается от позы, без памяти между кадрами
import * as T from 'three';import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';import {B,std} from './mir.js';import {obb} from './zhivo.js';
// брусок со скруглением и частой сеткой сверху
const bulka=(w,h,d,r,a=30,b=22)=>{const g=new T.BoxGeometry(w,h,d,a,4,b);g.deleteAttribute('uv');g.deleteAttribute('normal');const m=mergeVertices(g,1e-4),p=m.attributes.position,q=new T.Vector3(),c=new T.Vector3();
 for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);c.set(Math.min(w/2-r,Math.max(r-w/2,q.x)),Math.min(h/2-r,Math.max(r-h/2,q.y)),Math.min(d/2-r,Math.max(r-d/2,q.z)));const n=q.clone().sub(c),l=n.length();if(l>1e-5)q.copy(c).addScaledVector(n,r/l);if(q.y>0)q.y+=.05*(1-(2*q.x/w)**2)*(1-(2*q.z/d)**2);p.setXYZ(i,q.x,q.y,q.z)}
 const uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[2*i]=p.getX(i)/w+.5;uv[2*i+1]=(p.getZ(i)+p.getY(i))/d+.5}m.setAttribute('uv',new T.BufferAttribute(uv,2));m.computeVertexNormals();return m};
/* нажимы: [{o: obb детали, dx, dz, k}], k 0..1 сила следа. Сетка уходит ровно до низа детали и плавно поднимается вокруг */
const P=new T.Vector3(),Q=new T.Vector3(),W=new T.Vector3();
const niz=(o,x,y,z)=>{const v=[0,1,2].sort((a,b)=>Math.abs(o.a[b].y)-Math.abs(o.a[a].y))[0],[u,w]=[0,1,2].filter(i=>i!=v),s=Math.sign(o.a[v].y);let e=0;P.set(x,y,z);for(let i=0;i<7;i++){Q.copy(P).sub(o.c);const a=Q.dot(o.a[u]),b=Q.dot(o.a[w]),ca=Math.max(-o.h[u],Math.min(o.h[u],a)),cb=Math.max(-o.h[w],Math.min(o.h[w],b));W.copy(o.c).addScaledVector(o.a[u],ca).addScaledVector(o.a[w],cb).addScaledVector(o.a[v],-s*o.h[v]);e=Math.hypot(a-ca,b-cb);P.y=W.y}return[W.y,e]};
export const mnut=(m,nazh)=>{const g=m.geometry,p=g.attributes.position,o=g.userData.o??=p.array.slice(),h=m.userData.h;m.updateWorldMatrix(true,false);const KX=m.matrixWorld.elements[0],X=m.matrixWorld.elements[12],Y=m.matrixWorld.elements[13],Z=m.matrixWorld.elements[14];
 for(let i=0;i<p.count;i++){const x=o[3*i],y=o[3*i+1],z=o[3*i+2];let D=0,T0=h/2+.05;for(const n of nazh){const[yb,e]=niz(n.o,X+x*KX-(n.dx||0),Y+T0,Z+z-(n.dz||0)),top=Y+T0-(n.k??1)*Math.max(0,Y+T0-yb);const d=Math.max(0,Y+y-top),f=e<=.05?1:Math.exp(-(((e-.05)/.3)**2));if(d*f>D)D=d*f}
  p.array[3*i+1]=y-D*Math.max(0,Math.min(1,(y+h/2)/(h*.55)))}
 p.needsUpdate=true;g.computeVertexNormals()};
// насколько тело вошло в подушку: больше 0 значит сетка торчит сквозь тело
export const skvoz=(m,o)=>{const p=m.geometry.attributes.position,e=m.matrixWorld.elements;let w=-9;for(let i=0;i<p.count;i++){if(p.getY(i)<0)continue;const[yb,d]=niz(o,e[12]+p.getX(i),e[13]+p.getY(i),e[14]+p.getZ(i));if(d<.02)w=Math.max(w,e[13]+p.getY(i)-yb)}return w};
/* диван под рост героев: перед сиденья z=0, верх y=1.05, спинка начинается на z=-1.05 */
export function divan(n=3,c='#3f7f8c',sv='#4c94a2',br='#387480',bv='#45909e'){const g=new T.Group(),w=n*1.9,mk=(k)=>std(k);B(g,w,.42,1.55,0,.45,-.8,c,.1);B(g,w,1.9,.5,0,1.35,-1.65,c,.2);for(const s of[-1,1]){B(g,.55,1.35,1.85,s*(w/2+.27),.88,-.9,br,.2);B(g,.6,.12,1.7,s*(w/2+.27),1.56,-.9,bv,.06)}for(const x of[-w/2,w/2])for(const z of[-.2,-1.6])B(g,.16,.26,.16,x,.13,z,'#5a3424',.03);
 B(g,w,.03,.03,0,.64,-.005,'#2b5a64');const pod=[],mt=std(sv);mt.userData.kd='cloth';const t0=new T.Group();B(t0,1,1,1,0,0,0,mt);
 for(let i=0;i<n;i++){const m=new T.Mesh(bulka(1.86,.42,1.15,.12),mt);m.position.set((i-(n-1)/2)*1.9,.84,-.57);m.castShadow=m.receiveShadow=true;m.userData.h=.42;g.add(m);pod.push(m);B(g,1.8,1.15,.38,(i-(n-1)/2)*1.9,1.68,-1.28,mt,.16,[-.1,0,0])}
 g.userData.pod=pod;g.userData.verh=1.05;g.userData.nazhim=l=>pod.forEach(m=>mnut(m,l));g.userData.skvoz=o=>Math.max(...pod.map(m=>skvoz(m,o)));return g}
