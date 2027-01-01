import * as T from 'three';import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';import {lockGeo,seed,rnd,rr} from './hair.js';import {sd} from './vhair.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),D=Math.PI/180,col=h=>new T.Color(h),CY=.05;
// точка над головой: направление (az вокруг, ph от макушки), off — слой
function S(az,ph,off,round=.7){const a=Math.sin(ph)*Math.sin(az),b=Math.cos(ph),c=Math.sin(ph)*Math.cos(az);let r=0;for(let s=.6;s>.002;s/=2)if(sd(a*(r+s),CY+b*(r+s),c*(r+s))<0)r+=s;r=Math.max(r+.02,round)+off;return V(a*r,CY+b*r,c*r)}
// прядь: от макушки по голове, потом свободно; way = список [dAz, вниз, наружу] после схода с головы
function lock({az,tw=0,ph,off=.03,p0=.1,root=0,free=[]}){const p=[],k=5;for(let i=0;i<=k;i++){const t=i/k;p.push(S((az+tw*t*t)*D+root*(1-t),p0+(ph-p0)*t,off*(.35+.65*Math.sin(t*2.2)/.81)))}const e=p[k].clone(),a=(az+tw)*D,o=V(Math.sin(a),0,Math.cos(a)),s=V(Math.cos(a),0,-Math.sin(a));for(const[sd2,dn,ou]of free)p.push(e.clone().addScaledVector(s,sd2).addScaledVector(o,ou).add(V(0,-dn,0)));return p}
function tex(){const c=document.createElement('canvas');c.width=1024;c.height=256;const x=c.getContext('2d');x.fillStyle='#ececf0';x.fillRect(0,0,1024,256);for(let i=0;i<520;i++){const X=rnd()*1024,w=rr(1,9),v=rnd();x.fillStyle=v<.6?`rgba(96,80,136,${rr(.05,.2)})`:`rgba(255,255,255,${rr(.15,.6)})`;x.beginPath();x.moveTo(X,0);x.lineTo(X+w,0);x.lineTo(X+w*.6+rr(-6,6),256);x.lineTo(X+w*.3,256);x.fill()}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const C3=(a,b,c)=>[col(a),col(b),col(c)];
function kit(em=.1){const G=[];const add=(o,w,c,x={})=>G.push(lockGeo(Array.isArray(o)?o:lock(o),w,{c0:c[0],c1:c[1],c2:c[2],thick:.24,seg:30,...x}));const mesh=under=>{const mt=new T.MeshStandardMaterial({vertexColors:true,map:tex(),roughness:.52,side:T.DoubleSide});mt.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*'+em.toFixed(3)+';')};const m=new T.Mesh(mergeGeometries(G),mt);m.castShadow=true;m.receiveShadow=true;const g=new T.Group();g.add(m);return g};return{add,mesh}}
// цвет Рии: [пряди, светлые пряди, внутренний слой, цветные, цветные яркие]
const RIA_CVET=[[['#a797cc','#dccdf0','#bfaee0'],['#c6b8e4','#f6effc','#dccff0'],['#5d4f86','#8f80b8','#75689f'],['#8c1734','#d8304f','#a81f3e'],['#a8203f','#f0566c','#c42f4c']],
[['#c98a3c','#f3cd7c','#e0a850'],['#dba455','#fbe3a4','#efc26c'],['#8a5426','#b67c3c','#9c6630'],['#c25a3c','#f08a64','#d86e4c'],['#cc6644','#f8a07a','#e07c58']],
[['#1a1622','#34293c','#4a2f42'],['#241c2c','#443448','#5c384c'],['#120e18','#221a28','#2e2030'],['#8c1230','#e0284c','#ff4a68'],['#a81838','#f04464','#ff6c84']],
[['#d8608c','#f8a6c4','#ee82aa'],['#e67ca2','#ffc8dc','#f79cbe'],['#8c3460','#c05a88','#a44674'],['#f0dce8','#ffffff','#ffe8f2'],['#f4e4ee','#ffffff','#ffeef6']],
[['#4c94c4','#a0d8f0','#70b8dc'],['#6cb0d8','#ccf0fc','#94d0ec'],['#285880','#4884b0','#386c98'],['#e4f0fa','#ffffff','#f0f8ff'],['#e8f4fc','#ffffff','#f4faff']]];
export function riaHair(){seed(77);const{add,mesh}=kit(),[A,B,U,R,R2]=(RIA_CVET[globalThis.RIA??2]).map(q=>C3(...q));const pk=()=>{const q=rnd();return q<.5?A:q<.88?B:R};
 // тёмный внутренний слой, чтобы не было дыр
 for(let i=0;i<44;i++){const az=48+264*i/43;add({az,ph:1.75,off:.0,free:[[0,.3,.0],[rr(-.05,.05),.62,-.04]]},.13,U)}for(let i=0;i<13;i++)add({az:-48+96*i/12,ph:.98,off:-.005,free:[[0,.06,.02]]},.12,U);
 // длинная спина
 for(let i=0;i<34;i++){const az=112+136*i/33,b=rr(-.12,.12);add({az,ph:1.8,off:rr(.03,.1),free:[[b*.4,.5,.05],[b,1.0,.12],[-b,1.5,.1],[b*1.5,1.9+rr(0,.35),.16]]},rr(.08,.15),i%6==2?R:pk(),{seg:40})}
 for(const s of[-1,1]){
  // каре: слои вокруг щёк, кончики загнуты
  for(let i=0;i<22;i++){const q=i/21,az=s*(50+80*q+rr(-3,3)),fl=rnd()<.5;add({az,ph:1.55,off:rr(.04,.13),free:[[s*rr(-.03,.03),.22,.05],[-s*(1-q)*rr(.02,.1),.42,fl?.1:.03],[-s*(1-q)*rr(.05,.2)+s*(fl?rr(.0,.1):0),rr(.52,.72),fl?rr(.18,.34):-.05]]},rr(.07,.13),i%6==3?R:rnd()<.55?A:B)}
  // щёчные пряди к подбородку
  [[38,.09,B,.5,.26],[44,.1,A,.62,.2],[33,.045,R2,.42,.22],[49,.11,B,.72,.15]].forEach(([a,w,c,l,inn],i)=>add({az:s*a,tw:s*6,ph:1.3,off:.07+i*.012,free:[[s*.05,.18,.04],[s*.03,l*.62,.05],[-s*inn,l+.12,.02]]},w,c));
  // длинные волнистые пряди на грудь
  for(let i=0;i<8;i++){const x=.5+i*.035,w=rr(.05,.1),o=rr(-.05,.05),L=rr(-.25,.2);add([V(s*.5,.42,.36),V(s*.7,-.12,.46),V(s*(x+.12),-.55,.62),V(s*(x-.06+o),-.95,.7),V(s*(x+.02+o),-1.35,.74),V(s*(x-.08+o),-1.75,.72+i*.006),V(s*(x+.14+o*2),-2.15+L,.72)],w,i%4==2?R:i%2?A:B,{seg:44,root:.3})}
  for(let i=0;i<7;i++)add({az:s*rr(60,125),ph:1.45,off:rr(.1,.15),free:[[s*.03,.2,.08],[s*rr(0,.12),.38,.22],[s*rr(.05,.2),rr(.36,.56),rr(.36,.52)]]},rr(.018,.04),rnd()<.7?B:R)}
 // чёлка слоями, пробор чуть сбоку
 const F=[[-44,-4,1.24,.12,A],[-36,-4,1.2,.13,B],[-27,-4,1.15,.13,A],[-18,-5,1.17,.12,B],[-9,-6,1.2,.12,A],[0,5,1.24,.12,B],[10,5,1.18,.13,A],[21,4,1.13,.13,B],[31,5,1.17,.13,A],[41,6,1.22,.12,B]];
 F.forEach(([az,tw,ph,w,c],i)=>{const d=Math.sign(tw);add({az,tw,ph,off:.05+(i%2)*.02,free:[[d*.02,.07,.035],[d*.07,.17+rr(0,.06),.03]]},w,c)});
 [[-42,-5,1.3,.055,B],[-33,-7,1.26,.05,A],[-24,-8,1.28,.045,R2],[-15,-9,1.27,.045,B],[-7,-9,1.33,.055,B],[1,7,1.36,.06,B],[9,9,1.3,.05,R2],[19,8,1.27,.045,B],[29,7,1.28,.05,A],[37,6,1.3,.045,R2],[45,5,1.3,.05,B]].forEach(([az,tw,ph,w,c],i)=>add({az,tw,ph,off:.09+(i%3)*.012,root:-Math.sign(tw)*.12,free:[[Math.sign(tw)*.05,.1,.05],[Math.sign(tw)*.14,.17+(i%3)*.04,.03]]},w,c));
 for(let i=0;i<8;i++)add({az:rr(-60,60),tw:rr(-9,9),ph:rr(.95,1.25),off:rr(.09,.13),root:rr(-.2,.2),free:[[rr(-.05,.05),.08,.05]]},rr(.02,.05),rnd()<.75?B:R);
 for(let i=0;i<26;i++)add({az:rr(60,300),tw:rr(-15,15),ph:rr(1.3,1.6),off:rr(.1,.15),root:rr(-.5,.5),free:[[rr(-.08,.08),.2,.05],[rr(-.12,.12),.4,.1]]},rr(.03,.08),pk());
 // антенны-петли
 add([V(0,.7,.02),V(-.05,.92,.05),V(-.2,1.1,.1),V(-.38,1.04,.16),V(-.44,.86,.2),V(-.4,.72,.24)],.032,B,{root:.8});add([V(.02,.7,.02),V(.03,.95,.04),V(.12,1.16,.08),V(.28,1.12,.13),V(.34,.95,.17)],.026,A,{root:.8});add([V(.03,.7,0),V(.16,.86,.05),V(.36,.9,.1),V(.52,.76,.16)],.028,B,{root:.8});return mesh()}
export function kaiHair(){seed(41);const{add,mesh}=kit(),A=C3('#15131e','#2c2834','#443a48'),B=C3('#1c1a26','#3a333f','#594b54'),U=C3('#12101a','#1d1a26','#262230'),W=C3('#c9cdea','#ffffff','#ffffff');const pk=()=>rnd()<.6?A:B;
 for(let i=0;i<40;i++){const az=44+272*i/39;add({az,ph:1.6,off:0,free:[[0,.08,.0],[0,.16,-.03]]},.13,U)}for(let i=0;i<13;i++)add({az:-48+96*i/12,ph:1.05,off:0,free:[[0,.05,.02]]},.12,U);
 // рваные слои по кругу
 for(let i=0;i<120;i++){const az=rr(42,318),d=rnd()<.5?-1:1,L=rr(.2,.5);add({az,tw:rr(-20,20),ph:rr(1.15,1.62),off:rr(.04,.17),root:rr(-.5,.5),free:[[d*.04,L*.4,.07],[d*rr(.05,.14),L*.8,rr(.08,.2)],[d*rr(.1,.26),L*rr(.8,1.1),rr(.1,.34)]]},rr(.04,.095),pk())}
 // пышная чёлка до глаз
 for(let i=0;i<34;i++){const az=-52+104*i/33+rr(-3,3),d=rnd()<.5?-1:1,e=Math.abs(az)/52;add({az,tw:rr(-14,14),ph:rr(1.08,1.24),off:rr(.05,.16),root:rr(-.5,.5),free:[[d*.03,.07,.07],[d*rr(.06,.12),.15+e*.08,.08],[d*rr(.12,.24),rr(.16,.24)+e*.18,rr(.02,.1)]]},rr(.04,.09),pk())}
 for(let i=0;i<30;i++){const d=rnd()<.5?-1:1;add({az:rr(-180,180),tw:rr(-30,30),ph:rr(.7,1.15),off:rr(.12,.2),root:rr(-.8,.8),free:[[d*.06,.05,.12],[d*rr(.12,.24),rr(.08,.22),rr(.16,.3)]]},rr(.03,.06),rnd()<.5?A:B)}
 [[14,-6,1.2,.06],[20,-4,1.24,.05],[8,-8,1.16,.04]].forEach(([az,tw,ph,w],i)=>add({az,tw,ph,off:.185+i*.008,root:.2,free:[[.02,.08,.06],[.07+i*.03,.18,.07],[.16+i*.04,.27+i*.03,.03]]},w,W));
 add([V(0,.74,0),V(.05,.98,0),V(.2,1.12,.03),V(.38,1.06,.07),V(.44,.92,.1)],.034,B,{root:.8});add([V(0,.74,0),V(-.08,.95,.02),V(-.26,1.02,.05),V(-.4,.92,.08)],.03,A,{root:.8});return mesh()}
export{kit,lock,S,C3};
