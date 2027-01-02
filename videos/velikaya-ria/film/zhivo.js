// живое движение: кривые по каналам, шаги с закреплённой стопой, пружинные волосы, столкновения коробками (OBB)
// всё считается от времени t: тот же кадр всегда выглядит одинаково
import * as T from 'three';
const cl=(u,a=0,b=1)=>Math.min(b,Math.max(a,u)),mix=(a,b,u)=>a+(b-a)*u;
const EZ={m:u=>{u=cl(u);return u*u*u*(u*(u*6-15)+10)},o:u=>1-Math.pow(1-cl(u),3),i:u=>{u=cl(u);return u*u},l:u=>cl(u),s:u=>u<=0?0:1-Math.exp(-4.2*u)*Math.cos(6.2*u)};
/* канал: начальное значение и ключи [когда, куда, за сколько, как]. m плавно, o быстро и мягко встал, i разгон, s пружина с перелётом */
export const ch=(v0,...K)=>t=>{let v=v0,p=v0;for(const[a,q,d=.25,e='m']of K){if(t<=a)break;v+=(q-p)*EZ[e]((t-a)/d);p=q}return v};
// плавный неповторяющийся шум -1..1
const hs=n=>{const q=Math.sin(n*127.1)*43758.5453;return q-Math.floor(q)};
export const shum=(t,s=0)=>{const i=Math.floor(t),f=t-i,u=f*f*(3-2*f);return mix(hs(i+s*57.3),hs(i+1+s*57.3),u)*2-1};
/* ---- шаги ----
 нач: {r:[x,z,поворот], l:[...]}, шаги: [нога, отрыв, касание, x, z, поворот, высота, бег 0..1]. Между шагами стопа стоит намертво. */
export const plan=(nach,shagi,zem=()=>0)=>{const by={r:[],l:[]};for(const s of shagi)by[s[0]].push(s);for(const k in by)by[k].sort((a,b)=>a[1]-b[1]);
 const f=t=>{const o={};for(const k of['r','l']){let[x,z,w]=nach[k],u=0,c=null,nx=null,last=-9;for(const s of by[k]){if(t<s[1]){nx=s;break}if(t>=s[2]){x=s[3];z=s[4];w=s[5];last=s[2];continue}c=s;u=(t-s[1])/(s[2]-s[1]);break}
   if(!c){const p0=nx?(nx[7]||0)*.75+.12:0,p=nx?p0*EZ.m((t-nx[1]+.09)/.09):0;o[k]={x,z,w,y:zem(x,z),p,stoit:1,last}}
   else{const b=c[7]||0,e=mix(EZ.m(u),u*u*(3-2*u)*.6+u*.4,b),X=mix(x,c[3],e),Z=mix(z,c[4],e),y=mix(zem(x,z),zem(c[3],c[4]),EZ.m(u*1.6))+c[6]*Math.pow(Math.sin(Math.PI*Math.pow(u,mix(1,.72,b))),.9),p0=b*.75+.12;
    o[k]={x:X,z:Z,w:mix(w,c[5],EZ.m(u)),y,p:p0*(1-EZ.m(u/.5))+b*.5*Math.sin(Math.PI*cl(u/.55))-(.12+b*.12)*Math.sin(Math.PI*cl((u-.5)/.5)),stoit:0,last}}}return o};
 f.kas=shagi.map(s=>({k:s[0],t:s[2],x:s[3],z:s[4],b:s[7]||0}));return f};
/* ---- ноги: таз задан, стопы стоят где сказано, колено считается ---- */
const M1=new T.Matrix4(),v=new T.Vector3(),Q1=new T.Quaternion(),Q2=new T.Quaternion(),EU=new T.Euler(),LA=.87,LB=.9,H0=.283;
export function nogi(R,F){R.root.updateMatrixWorld(true);M1.copy(R.hips.matrixWorld).invert();const k=R.root.scale.y;R.nedotyan=0;
 for(const n of['r','l']){const L=R.L[n],f=F[n],DM=(LA+LB)*.998;let p=f.p||0,d;const to=()=>{const z0=p>0?.5:p<0?-.5:0,c=Math.cos(p),s=Math.sin(p),oz=(z0+H0*s-z0*c)*k;v.set(f.x+Math.sin(f.w)*oz,f.y+(H0*c+z0*s)*k,f.z+Math.cos(f.w)*oz).applyMatrix4(M1).sub(L.hp.position);return v.length()};
  d=to();if(f.stoit)while(d>DM&&p<1.25){p+=.02;d=to()}if(d>DM){if(f.stoit)R.nedotyan=Math.max(R.nedotyan,d-DM);v.multiplyScalar(DM/d);d=DM}d=Math.max(d,.5);
  const c=Math.atan2(v.x,-v.y),y=-Math.hypot(v.x,v.y),fi=Math.atan2(-v.z,-y),b=Math.acos(cl((LA*LA+d*d-LB*LB)/(2*LA*d),-1,1)),th=Math.PI-Math.acos(cl((LA*LA+LB*LB-d*d)/(2*LA*LB),-1,1));
  L.hp.rotation.set(fi-b,0,c,'ZYX');L.kn.rotation.x=th;L.hp.updateMatrixWorld(true);L.kn.getWorldQuaternion(Q1).invert();Q2.setFromEuler(EU.set(p,f.w,0,'YXZ'));L.an.quaternion.copy(Q1.multiply(Q2));L.an.updateMatrixWorld(true);f.p1=p}}
/* ---- волосы: пружина, которую тянут рывки головы, наклон и ветер ---- */
export function volosy(f,t,U,{k=1,veter=()=>[0,0]}={}){const h=1/60,n=78,i1=Math.round(t/h);let x=0,z=0,vx=0,vz=0,p0=null,a0=null;
 for(let i=i1-n;i<=i1;i++){const q=f(Math.max(0,i*h)),Y=q.ry+q.tw+q.hy,P=q.lean+q.hx,R=q.tilt+q.hz,sn=Math.sin(q.ry),cs=Math.cos(q.ry),u=Math.sin(q.lean)*2.6,w=Math.sin(-q.tilt)*2.6,p=[q.x+sn*u+cs*w,q.z+cs*u-sn*w,Y,P,(q.hh||2)];if(!p0){p0=p;a0=[0,0,0,0];x=-R*.3;z=-P*.25;continue}
  const V=p.map((c,j)=>(c-p0[j])/h),c=Math.cos(Y),s=Math.sin(Y),lx=V[0]*c-V[1]*s,lz=V[0]*s+V[1]*c,ax=(lx-a0[0])/h,az=(lz-a0[1])/h,ay=(V[2]-a0[2])/h,ap=(V[3]-a0[3])/h,W=veter(i*h);
  const ex=-R*.34-lx*.028-V[2]*.055+W[0],ez=-P*.3-lz*.032-Math.abs(V[2])*.02+W[1],w2=150,dz=7.5;
  vx+=(-w2*(x-ex)-dz*vx-cl(ax,-60,60)*.05-cl(ay,-60,60)*.05)*h;vz+=(-w2*(z-ez)-dz*vz-cl(az,-60,60)*.05-cl(ap,-60,60)*.08)*h;x+=vx*h;z+=vz*h;p0=p;a0=[lx,lz,V[2],V[3]]}
 U.x=cl(x*k,-.6,.6);U.y=cl(z*k,-.5,.6);U.w=t%60;U.z=.4}
/* ---- столкновения ---- */
const A=new T.Vector3(),B=new T.Vector3();
// коробка детали в её собственных осях, контур не считается
export const obmer=(ref,gs)=>{ref.updateWorldMatrix(true,true);const inv=ref.matrixWorld.clone().invert(),b=new T.Box3();for(const g of gs)g.traverse(o=>{if(!o.isMesh||o.material.side==T.BackSide||o.geometry.type=='CylinderGeometry')return;o.geometry.computeBoundingBox();b.union(o.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)))});return{ref,c:b.getCenter(new T.Vector3()),h:b.getSize(new T.Vector3()).multiplyScalar(.5)}};
export const obb=q=>{const e=q.ref.matrixWorld.elements,a=[0,4,8].map(i=>new T.Vector3(e[i],e[i+1],e[i+2])),l=a.map(x=>x.length());return{c:q.c.clone().applyMatrix4(q.ref.matrixWorld),a:a.map((x,i)=>x.divideScalar(l[i])),h:[q.h.x*l[0],q.h.y*l[1],q.h.z*l[2]]}};
// глубина захода (больше 0: пересеклись, меньше 0: зазор)
export function peres(a,b){const d=B.copy(b.c).sub(a.c).clone();let m=1e9;const ax=[...a.a,...b.a];for(const p of a.a)for(const q of b.a){const c=A.copy(p).cross(q);if(c.lengthSq()>1e-4)ax.push(c.clone().normalize())}
 for(const n of ax){const ra=a.a.reduce((s,x,i)=>s+Math.abs(x.dot(n))*a.h[i],0),rb=b.a.reduce((s,x,i)=>s+Math.abs(x.dot(n))*b.h[i],0),o=ra+rb-Math.abs(d.dot(n));if(o<m)m=o}return m}
export function tela(R){if(R.T)return R.T;const sv=[];R.root.traverse(o=>{sv.push([o,o.rotation.clone()]);o.rotation.set(0,0,0)});const o={telo:obmer(R.up,[R.tors]),golova:obmer(R.head,[R.golova])};for(const[k,n]of[['r','П'],['l','Л']]){const a=R.A[k],L=R.L[k];const P=o['плечо'+n]=obmer(a.sh,[a.sh]),b=P.c.y-P.h.y,e=-.42;o['рука'+n]={ref:a.sh,c:new T.Vector3(P.c.x,(b+e)/2,P.c.z),h:new T.Vector3(P.h.x,(e-b)/2,P.h.z)};o['бедро'+n]=obmer(L.hp,[L.hp.children[0]]);o['голень'+n]=obmer(L.kn,[L.kn.children[0]]);o['стопа'+n]=obmer(L.an,[L.an])}sv.forEach(([q,r])=>q.rotation.copy(r));R.root.updateMatrixWorld(true);return R.T=o}
// отвести руку наружу ровно настолько, чтобы она не входила в тело, голову и ноги
export function razvedi(R,zap=.012){const Z=tela(R);R.up.updateMatrixWorld(true);const gl=obb(Z.golova),pr=['telo','бедроП','бедроЛ','голеньП','голеньЛ'].map(n=>obb(Z[n]));for(const[k,n]of[['r','П'],['l','Л']]){const a=R.A[k],q=Z['рука'+n],w=Z['плечо'+n];if(a.zamok)continue;for(let i=0;i<60;i++){const o=obb(q);if(pr.every(p=>peres(o,p)<(typeof REF!='undefined'?.014:0))&&peres(obb(w),gl)<0)break;a.sh.rotation.z+=a.s*.02;a.sh.updateMatrixWorld(true)}}}
// навести прямую руку на точку мира
const konec=(a,V)=>a.sh.localToWorld(V.set(a.s*.48,-1.97,0)),PL=new T.Vector3(),KN=new T.Vector3();
export function tselsya(R,k,p){const a=R.A[k],T0=new T.Vector3(...p);R.up.updateMatrixWorld(true);const er=()=>{a.sh.updateMatrixWorld(true);a.sh.localToWorld(PL.set(a.s*.48,0,0));konec(a,KN);return KN.clone().sub(PL).normalize().angleTo(T0.clone().sub(PL).normalize())};let e=er(),st=.4;while(st>.002){let ok=0;for(const[x,z]of[[st,0],[-st,0],[0,st],[0,-st]]){a.sh.rotation.x+=x;a.sh.rotation.z+=z;const n=er();if(n<e-1e-6){e=n;ok=1;break}a.sh.rotation.x-=x;a.sh.rotation.z-=z}if(!ok)st/=2}er();return e}
// упереть руку в предмет: поверхности встретились и стоп
export function upris(R,k,box,zn=1){const a=R.A[k],q=tela(R)['рука'+(k=='r'?'П':'Л')],b=obb(box);const d=()=>{a.sh.updateMatrixWorld(true);return peres(obb(q),b)};for(let st=.1;st>.001;st/=2)for(let i=0;i<14;i++){const in_=d()>.004;a.sh.rotation.z+=(in_?1:-1)*zn*a.s*st;if((d()>.004)!=in_)break}for(let i=0;i<20&&d()>.004;i++)a.sh.rotation.z+=zn*a.s*.002;return d()}
/* ---- опора: рука упёрлась в поверхность и стоит намертво ----
 точка p и нормаль n поверхности, w: 0 рука свободна, 1 держит контакт. Рука не тянется: недостающее добирает корпус (таз), ступни потом ставит nogi.
 Считается по внешней грани кисти, поэтому при наклоне рука перекатывается по ребру, а не входит в стену. */
const E1=new T.Vector3(),E2=new T.Vector3(),Q3=new T.Quaternion(),Q4=new T.Quaternion(),Q5=new T.Quaternion();
const kist=(R,k)=>{const q=tela(R)['рука'+(k=='r'?'П':'Л')];return{x:q.c.x,y:q.c.y-q.h.y,z:q.c.z,hx:q.h.x,hz:q.h.z}};
const vylet=(a,K,N)=>{const e=a.sh.matrixWorld.elements;return Math.abs(e[0]*N.x+e[1]*N.y+e[2]*N.z)*K.hx+Math.abs(e[8]*N.x+e[9]*N.y+e[10]*N.z)*K.hz};
export const ladon=(R,k,V=new T.Vector3())=>{const K=kist(R,k);return R.A[k].sh.localToWorld(V.set(K.x,K.y,K.z))};
export function opora(R,k,{p,n},w,podlet=.3){const a=R.A[k];a.zamok=w>0;if(w<=0)return 0;const K=kist(R,k),N=new T.Vector3(...n),H=new T.Vector3(...p).addScaledVector(N,podlet*(1-w)),S=new T.Vector3(),e=new T.Vector3(),D=new T.Vector3();let sd=0;
 R.root.updateMatrixWorld(true);a.sh.getWorldQuaternion(Q3);const q0=Q3.clone();
 for(let i=0;i<7;i++){a.sh.getWorldPosition(S);ladon(R,k,e);E1.copy(e).sub(S).normalize();E2.copy(H).addScaledVector(N,vylet(a,K,N));D.copy(E2).sub(S).normalize();Q4.setFromUnitVectors(E1,D).multiply(a.sh.getWorldQuaternion(Q5));a.sh.parent.getWorldQuaternion(Q5).invert();a.sh.quaternion.copy(Q5.clone().multiply(Q4));a.sh.updateMatrixWorld(true);}
 {const q1=a.sh.getWorldQuaternion(new T.Quaternion());ladon(R,k,e);E2.copy(H).addScaledVector(N,vylet(a,K,N)).sub(e);const s=w*w*(3-2*w);E1.copy(E2).multiplyScalar(s).applyQuaternion(R.root.getWorldQuaternion(Q5).invert()).divideScalar(R.root.scale.y);R.hips.position.add(E1);sd=E2.length()*s;a.sh.parent.updateWorldMatrix(true,false);a.sh.parent.getWorldQuaternion(Q5).invert();a.sh.quaternion.copy(Q5.multiply(q0.slerp(q1,w)));R.hips.updateMatrixWorld(true)}
 return R.sdvig=sd}
// расстояние от кисти до плоскости: 0 касание, меньше 0 вошла
export const doPl=(R,k,{p,n})=>{const N=new T.Vector3(...n);return ladon(R,k).sub(E1.set(...p)).dot(N)-vylet(R.A[k],kist(R,k),N)};
/* ---- предмет в руке ---- прижат к грани кисти в сторону dir, стоит ровно; r: радиус предмета, dy: высота центра относительно кисти */
export const vruke=(R,k,dir,r,dy,V=new T.Vector3())=>{const N=E2.set(...dir).clone();ladon(R,k,V);return V.addScaledVector(N,r+vylet(R.A[k],kist(R,k),N)).add(E1.set(0,dy,0))};
/* состояния предмета: [[время, имя, (t)=>матрица], ...]. При смене хозяина мировое место сохраняется: разница запоминается и гаснет за d секунд */
export const predmet=(st,d=.12)=>{const km=st.map(()=>null),P=new T.Vector3(),Q=new T.Quaternion(),S=new T.Vector3(),raz=m=>{m.decompose(P,Q,S);return[P.clone(),Q.clone(),S.clone()]};
 return t=>{let i=0;while(i+1<st.length&&t>=st[i+1][0])i++;const m=st[i][2](t),M=raz(m);if(i){const k=km[i]??=(()=>{const a=raz(st[i-1][2](st[i][0])),b=raz(st[i][2](st[i][0]));return{p:a[0].sub(b[0]),q:a[1].multiply(b[1].invert())}})(),u=1-EZ.m((t-st[i][0])/d);if(u>0){M[0].addScaledVector(k.p,u);M[1].premultiply(new T.Quaternion().slerp(k.q,u))}}return{m:new T.Matrix4().compose(...M),st:st[i][1],skachok:i&&km[i]?km[i].p.length():0}}};
// свободное падение с отскоком: высота и время покоя
export const padenie=(y0,v0,pol,e=.3,g=22)=>t=>{if(t<=0)return y0;let y=y0,v=v0;for(let i=0;i<5;i++){const tk=(v+Math.sqrt(Math.max(0,v*v+2*g*(y-pol))))/g;if(t<tk)return y+v*t-g*t*t/2;t-=tk;v=(g*tk-v)*e;y=pol;if(v<.25)break}return pol};
