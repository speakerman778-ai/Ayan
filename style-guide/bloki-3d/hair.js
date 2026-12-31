import * as T from 'three';
let sd=5;export const seed=v=>sd=v;export const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;export const rr=(a,b)=>a+(b-a)*rnd();
const V=(x,y,z)=>new T.Vector3(x,y,z);
// одна прядь: изогнутый лист, сужается к кончику
export function lockGeo(pts,w,{thick=.32,c0,c1,c2,seg=26,C=V(0,.05,0),root=.55}={}){
 const cur=new T.CatmullRomCurve3(pts),N=6,pos=[],col=[],uv=[],idx=[],u0=rnd();
 for(let i=0;i<=seg;i++){const t=i/seg,p=cur.getPoint(t),tg=cur.getTangent(t);let n=p.clone().sub(C);n.y*=.55;n.sub(tg.clone().multiplyScalar(n.dot(tg))).normalize();const s=tg.clone().cross(n).normalize();
  const W=w*(t<.3?root+(1-root)*Math.sin(t/.3*1.57):Math.pow(Math.max(0,1-(t-.3)/.7),.8))+.0012;
  const c=t<.45?c0.clone().lerp(c1,Math.min(1,t/.38)):c1.clone().lerp(c2,(t-.45)/.55);
  for(let j=0;j<=N;j++){const u=j/N*2-1,q=p.clone().addScaledVector(s,u*W).addScaledVector(n,(1-u*u)*W*thick);pos.push(q.x,q.y,q.z);const e=1-.38*Math.pow(Math.abs(u),4);col.push(c.r*e,c.g*e,c.b*e);uv.push(u0+(j/N)*Math.max(.12,w*2.6),t*.9)}}
 for(let i=0;i<seg;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+N+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
export function strandTex(){const c=document.createElement('canvas');c.width=1024;c.height=64;const x=c.getContext('2d');x.fillStyle='#f0f0f0';x.fillRect(0,0,1024,64);for(let i=0;i<1100;i++){const X=rnd()*1024,v=rnd();x.fillStyle=v<.55?`rgba(90,80,120,${rr(.04,.2)})`:`rgba(255,255,255,${rr(.1,.6)})`;x.fillRect(X,0,rr(.7,3.2),64)}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const E=(az,ph,r,cy=.1)=>V(r*.98*Math.sin(ph)*Math.sin(az),cy+r*.93*Math.cos(ph),r*.95*Math.sin(ph)*Math.cos(az));
// прядь по голове от макушки, потом свободно вниз
export function headLock(o){const{az,tw=0,ph,r=.74,hang=.3,flare=0,curl=0,ph0=.08,side=0}=o,p=[];const k=5;for(let i=0;i<=k;i++){const t=i/k;p.push(E(az+tw*t*t,ph0+(ph-ph0)*t,r*(.93+.07*Math.sin(t*3.1)+.02*t)))}
 const e=p[p.length-1],a=az+tw,out=V(Math.sin(a),0,Math.cos(a)),sd2=V(Math.cos(a),0,-Math.sin(a));const m=3;for(let i=1;i<=m;i++){const t=i/m;p.push(e.clone().add(V(0,-hang*t+curl*t*t*hang,0)).addScaledVector(out,flare*t*t).addScaledVector(sd2,side*t*t))}return p}
