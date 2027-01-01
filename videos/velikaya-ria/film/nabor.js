// набор для любых мест: всё лепится из кусков, куски одного вида склеиваются в одну сетку.
// Одинаковых вещей не бывает: у каждого куска свой оттенок, зерно фиксировано (seed), кадры не меняются.
import * as T from 'three';import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {seed,rnd,rr} from '../../../style-guide/bloki-3d/hair.js';import {cv,tex,col} from './chasti.js';import {detail} from './detal.js';
const PI=Math.PI,SZ={x:[3,1,1],y:[1,3,1],z:[1,1,3]};
/* ---- материалы ---- */
const MT={};
const mater=k=>{if(MT[k])return MT[k];const[b,ax]=k.split('_'),o={paint:{roughness:.78},wood:{roughness:.72},cloth:{roughness:.95},fur:{roughness:.95},stone:{roughness:.92},metal:{roughness:.42,metalness:.55},rust:{roughness:.85,metalness:.25},plast:{roughness:.34},mokr:{roughness:.16},food:{roughness:.6}}[b];
 if(b=='glow')return MT[k]=new T.MeshBasicMaterial({vertexColors:true});
 const m=new T.MeshStandardMaterial({vertexColors:true,...o});if(b=='wood'){m.userData.sz=SZ[ax||'x'];detail(m,'wood');m.customProgramCacheKey=()=>'nb'+k}else if(b=='rust')detail(m,'paint',1.9);else if(b!='mokr')detail(m,{metal:'paint',plast:'paint',food:'food'}[b]||b,b=='plast'?.5:1);return MT[k]=m};
/* ---- лепка ---- */
export class Nabor{constructor(){this.g=new T.Group();this.by={};this.m=new T.Matrix4();this.st=[]}
 // поставить начало координат и лепить внутри
 at(x,y,z,ry,f,rx=0,rz=0,k=1){this.st.push(this.m.clone());this.m.multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(k,k,k)));f(this);this.m=this.st.pop();return this}
 put(geo,x,y,z,c,{k='paint',rot,j=.07,sv=1}={},dl){const M=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(...(rot||[0,0,0]))),new T.Vector3(1,1,1)).premultiply(this.m);
  if(k=='wood'){const d=dl||[1,1,1],i=d.indexOf(Math.max(...d)),v=new T.Vector3(+(i==0),+(i==1),+(i==2)).transformDirection(M),a=[Math.abs(v.x),Math.abs(v.y),Math.abs(v.z)];k='wood_'+'xyz'[a.indexOf(Math.max(...a))]}
  let g=geo.index?geo.toNonIndexed():geo;for(const n in g.attributes)if(n!='position'&&n!='normal')g.deleteAttribute(n);g.applyMatrix4(M);const C=col(c),u=1+(rnd()*2-1)*j,w=1+(rnd()*2-1)*j*.35,n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=C.r*u*w*sv;a[i*3+1]=C.g*u*sv;a[i*3+2]=C.b*u/w*sv}g.setAttribute('color',new T.BufferAttribute(a,3));(this.by[k]=this.by[k]||[]).push(g);return this}
 b(w,h,d,x,y,z,c,o={}){const r=o.r??.03;return this.put(r?new RoundedBoxGeometry(w,h,d,r>.09?3:1,Math.min(r,w*.49,h*.49,d*.49)):new T.BoxGeometry(w,h,d),x,y,z,c,o,[w,h,d])}
 c(r1,r2,h,x,y,z,c,o={}){return this.put(new T.CylinderGeometry(r1,r2,h,o.n||18,1,!!o.op),x,y,z,c,o,[r1,h,r1])}
 s(r,x,y,z,c,o={}){const g=new T.SphereGeometry(r,o.n||14,o.n2||10);if(o.sc)g.scale(...o.sc);return this.put(g,x,y,z,c,o)}
 t(R,r,x,y,z,c,o={}){return this.put(new T.TorusGeometry(R,r,o.n||8,o.m||24,o.a||PI*2),x,y,z,c,o)}
 cone(r,h,x,y,z,c,o={}){return this.put(new T.ConeGeometry(r,h,o.n||10),x,y,z,c,o)}
 // труба, провод, шланг по точкам
 tr(p,r,c,o={}){const q=new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a)),false,'catmullrom',o.tn??.5);return this.put(new T.TubeGeometry(q,o.sg||p.length*8,r,o.n||7),0,0,0,c,o)}
 // провод провисает
 prov(a,b,pr,r=.03,c='#15121c',o={}){const p=[];for(let i=0;i<=10;i++){const u=i/10;p.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-Math.sin(u*PI)*pr,a[2]+(b[2]-a[2])*u])}return this.tr(p,r,c,{sg:20,n:5,...o})}
 // готовая сетка (картинка, вывеска) в текущем месте
 mesh(o,x=0,y=0,z=0,rot){o.position.set(x,y,z);if(rot)o.rotation.set(...rot);o.updateMatrix();o.matrix.premultiply(this.m);o.matrix.decompose(o.position,o.quaternion,o.scale);this.g.add(o);return o}
 kart(w,h,x,y,z,m,rot){const q=new T.Mesh(new T.PlaneGeometry(w,h),m);q.receiveShadow=!m.isMeshBasicMaterial;return this.mesh(q,x,y,z,rot)}
 gotovo({ten=true}={}){for(const k in this.by){const m=new T.Mesh(mergeGeometries(this.by[k]),mater(k));m.castShadow=ten&&k!='glow';m.receiveShadow=true;m.name=k;this.g.add(m)}this.by={};return this.g}}
/* ---- стены ---- */
const rep=(t,x,y)=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(x,y);return t};
const TX={};const razT=(n,f)=>TX[n]||(TX[n]=f());
// стена с фактурой: рисунок повторяется, но сверху ложатся крупные пятна и потёки, поэтому повтора не видно
export const stena=(vid,c,c2,w,h,m=6)=>{const t=razT(vid+c+c2,()=>tex(cv(1024,1024,x=>{x.fillStyle=c2;x.fillRect(0,0,1024,1024);const C=col(c);const zern=(n,o)=>{for(let i=0;i<n;i++){x.fillStyle=rnd()<.5?`rgba(0,0,0,${rr(.02,o)})`:`rgba(255,255,255,${rr(.02,o)})`;x.fillRect(rnd()*1024,rnd()*1024,rr(1,5),rr(1,5))}};
  if(vid=='kirp'){for(let y=0;y<16;y++)for(let i=-1;i<8;i++){const u=rr(.72,1.14),v=rr(.94,1.06),X=i*128+(y%2)*64+4,Y=y*64+4;x.fillStyle=`rgb(${[C.r*u,C.g*u*v,C.b*u].map(a=>Math.min(255,Math.round(255*Math.pow(a,1/2.2)))).join(',')})`;x.beginPath();x.roundRect(X,Y,120,56,5);x.fill();x.fillStyle='rgba(255,255,255,.10)';x.fillRect(X+4,Y+2,112,4);x.fillStyle='rgba(0,0,0,.2)';x.fillRect(X+4,Y+50,112,5);if(rnd()<.2){x.fillStyle=c2;x.beginPath();x.moveTo(X+rr(0,90),Y);x.lineTo(X+rr(60,120),Y);x.lineTo(X+rr(40,110),Y+rr(8,26));x.fill()}}zern(9000,.12)}
  else if(vid=='shtuk'){x.fillStyle=c;x.fillRect(0,0,1024,1024);zern(16000,.07);x.strokeStyle='rgba(0,0,0,.22)';for(let i=0;i<7;i++){let a=rnd()*1024,b=rnd()*1024;x.lineWidth=rr(1,3);x.beginPath();x.moveTo(a,b);for(let k=0;k<9;k++)x.lineTo(a+=rr(-36,36),b+=rr(0,46));x.stroke()}}
  else if(vid=='plitka'){for(let a=0;a<8;a++)for(let b=0;b<8;b++){const u=rr(.84,1.1);x.fillStyle=`rgb(${[C.r*u,C.g*u,C.b*u].map(q=>Math.min(255,Math.round(255*Math.pow(q,1/2.2)))).join(',')})`;x.fillRect(a*128+4,b*128+4,120,120);x.fillStyle='rgba(255,255,255,.14)';x.fillRect(a*128+8,b*128+8,112,5)}zern(5000,.08)}
  else if(vid=='asf'){x.fillStyle=c;x.fillRect(0,0,1024,1024);zern(30000,.16);x.strokeStyle='rgba(8,6,14,.75)';for(let i=0;i<6;i++){let a=rnd()*1024,b=rnd()*1024;x.lineWidth=rr(1.5,4);x.beginPath();x.moveTo(a,b);for(let k=0;k<12;k++)x.lineTo(a+=rr(-50,50),b+=rr(-50,50));x.stroke()}for(let i=0;i<3;i++){x.fillStyle='rgba(20,16,28,.35)';x.fillRect(rnd()*900,rnd()*900,rr(90,260),rr(90,200))}}
  else if(vid=='rezina'){x.fillStyle=c;x.fillRect(0,0,1024,1024);for(let i=0;i<1024;i+=32){x.fillStyle='rgba(0,0,0,.35)';x.fillRect(i,0,10,1024);x.fillStyle='rgba(255,255,255,.07)';x.fillRect(i+12,0,4,1024)}zern(9000,.1)}})));
 const q=t.clone();q.needsUpdate=true;rep(q,w/m,h/m);const mt=new T.MeshStandardMaterial({map:q,bumpMap:q,bumpScale:vid=='kirp'?3:1.4,roughness:vid=='plitka'?.4:.88});detail(mt,'paint',1.5);return mt};
/* ---- картинки за стеклом, вывески, плакаты ---- */
export const vyv=(w,h,f,k=0)=>{const t=tex(cv(w,h,f));return k?new T.MeshBasicMaterial({map:t,color:new T.Color(k,k,k)}):new T.MeshStandardMaterial({map:t,roughness:.7})};
const pal=(a)=>a[rnd()*a.length|0];
// комната в окне: у каждой свой хозяин
export const komnata=(kto,k=1.15)=>vyv(300,400,x=>{const sv={povar:['#ffcf7a','#d98a3c'],babka:['#ffc48a','#b8663c'],tv:['#4a6ac0','#1c2450'],kot:['#ffb86a','#a85a34'],deti:['#ffd08a','#c8705a'],knigi:['#f4c68a','#8a5a3a'],student:['#8ad0d8','#2c5a78'],pusto:['#2a2c4a','#14152a'],vanna:['#c8f0e4','#5aa09a']}[kto];
 const g=x.createLinearGradient(0,0,0,400);g.addColorStop(0,sv[0]);g.addColorStop(1,sv[1]);x.fillStyle=g;x.fillRect(0,0,300,400);x.fillStyle='rgba(0,0,0,.12)';for(let i=0;i<300;i+=24)x.fillRect(i,0,10,300);
 const T1='rgba(40,18,24,.86)';const e=(c,a,b,r,s=r)=>{x.fillStyle=c;x.beginPath();x.ellipse(a,b,r,s,0,0,7);x.fill()},r=(c,a,b,w,h,q=4)=>{x.fillStyle=c;x.beginPath();x.roundRect(a,b,w,h,q);x.fill()};
 if(kto!='pusto'){const l=x.createRadialGradient(150,60,4,150,60,190);l.addColorStop(0,'rgba(255,255,230,.95)');l.addColorStop(.12,'rgba(255,240,190,.6)');l.addColorStop(1,'rgba(255,220,150,0)');x.fillStyle=l;x.fillRect(0,0,300,400)}
 if(kto=='povar'){r('#7a3a24',0,120,300,10);for(let i=0;i<9;i++)r(pal(['#c84a3a','#4a8a7a','#e8c05a','#f0e0c8']),8+i*33,120-rr(28,52),rr(16,26),52,3);e(T1,160,230,40,46);r('#fff6ea',122,150,78,46,18);r('#f4ece0',105,270,112,140,20);r('#8a4a30',0,350,300,60);e('#3a3440',70,345,52,16);x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=8;for(const a of[50,78])x.stroke(new Path2D(`M ${a} 320 q 18 -30 0 -60 t 0 -60`))}
 if(kto=='babka'){r('#8a4a3a',20,90,80,60);r('#f0e4d0',28,98,64,44);e(T1,170,240,46,50);e('#d8d4dc',170,214,50,34);e('#d8d4dc',170,180,22,20);r('#7a4a6a',110,285,120,130,30);r('#5a8a5a',30,330,40,70);e('#c8485a',50,322,26,20)}
 if(kto=='tv'){r('#101428',60,160,180,120,8);r('#9ac8ff',70,170,160,96,4);r('#e8f4ff',90,190,50,40);r('#5a7ae0',150,185,60,66);e('#0c1024',100,350,42,46);r('#0c1024',50,385,110,40,20);e('#0c1024',215,360,36,40)}
 if(kto=='kot'){r('#8a4a30',0,300,300,100);e('#2a2028',150,270,54,46);e('#2a2028',150,206,36,32);x.fillStyle='#2a2028';x.fill(new Path2D('M 116 200 L 122 160 L 146 184Z M 184 200 L 178 160 L 154 184Z'));e('#ffe05a',138,206,6,9);e('#ffe05a',162,206,6,9);r('#4a8a5a',20,220,18,80);e('#5aa86a',30,210,30,26)}
 if(kto=='deti'){for(const[a,b,q]of[[90,290,1],[200,260,1.2]]){e(T1,a,b,32*q,34*q);r(a<100?'#4a7ac0':'#c84a6a',a-34*q,b+30*q,68*q,120,16)}for(let i=0;i<6;i++)e(pal(['#ff6a7a','#ffd257','#6fd8c0']),30+i*48,60+Math.sin(i)*12,12)}
 if(kto=='knigi'){for(let y=0;y<4;y++){r('#5a3424',10,96+y*78,280,8);let a=14;while(a<270){const w=rr(10,24),h=rr(44,66);r(pal(['#a83a3a','#3a5a8a','#d8a84a','#4a7a5a','#e8dcc8','#7a4a8a']),a,96+y*78-h,w,h,2);a+=w+2}}}
 if(kto=='student'){r('#183a50',30,300,240,14);r('#0e1830',100,210,110,78);r('#d8fff8',106,216,98,64);e('#0c1828',155,300,40,44);r('#0c1828',100,335,110,80,24);r('#c84a6a',30,70,60,80);r('#f0d05a',220,90,46,60)}
 if(kto=='vanna'){for(let a=0;a<300;a+=40)for(let b=0;b<400;b+=40){x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=3;x.strokeRect(a,b,40,40)}r('#f4fffb',70,200,160,200,20);r('#ff8a9a',90,210,50,90)}},kto=='pusto'?.55:k);
/* окно лицом к +z: рама, откос, подоконник, своя комната, шторы, вещи на подоконнике */
export const okno=(N,x,y,z,w,h,{kto='pusto',rama='#d8cfc4',shtora,otkr=0,reshetka=0,gorshki=0,otkos='#8a7a78'}={})=>N.at(x,y,z,0,N=>{N.kart(w,h,0,0,.02,komnata(kto));
 for(const s of[-1,1])N.b(.16,h+.3,.5,s*(w/2+.05),0,.16,rama,{r:.03}),N.b(.3,h+.7,.16,s*(w/2+.24),0,.2,otkos,{k:'stone',r:.02});N.b(w+.3,.16,.5,0,h/2+.05,.16,rama);N.b(w+.9,.34,.2,0,h/2+.34,.22,otkos,{k:'stone',r:.02});N.b(w+.7,.14,.8,0,-h/2-.06,.36,otkos,{k:'stone'});
 N.b(.1,h,.12,w*.06,0,.14,rama);N.b(w,.09,.12,0,h*.2,.14,rama);
 if(shtora)for(const s of[-1,1])for(let i=0;i<5;i++)N.c(.085,.1,h*.98,s*(w/2-.1-i*.14-rr(0,.03)),0,.08,shtora,{k:'cloth',n:8,j:.14});
 if(reshetka){for(let i=0;i<5;i++)N.c(.035,.035,h+.1,-w/2+w*(i+.5)/5,0,.5,'#2c2a38',{k:'metal',n:6});for(const s of[-1,1])N.b(w+.1,.07,.07,0,s*h*.42,.5,'#2c2a38',{k:'metal'})}
 for(let i=0;i<gorshki;i++){const X=-w/2+.35+i*(w-.6)/Math.max(1,gorshki-1||1),c=pal(['#a8583a','#c87a4a','#7a8a9a']);N.c(.17,.12,.28,X,-h/2+.16,.5,c,{k:'stone',n:12});for(let k=0;k<7;k++)N.s(rr(.08,.15),X+rr(-.16,.16),-h/2+.4+rr(0,.3),.5+rr(-.12,.12),pal(['#4a8a4a','#6aa85a','#3a6a42']),{n:6,n2:5});if(rnd()<.6)N.s(.1,X+.04,-h/2+.74,.55,pal(['#ff6a7a','#ffc857','#f4f0ff']),{n:6,n2:5})}
 if(otkr)N.b(w*.5,h*.96,.07,-w*.5-.2,0,.55,rama,{rot:[0,.9,0]})});
/* кондиционер: вентилятор крутится отдельно */
export const kondey=(N,x,y,z,v)=>N.at(x,y,z,0,N=>{N.b(1.7,1.15,.7,0,0,.4,'#c8c6c4',{k:'rust',r:.06});N.t(.42,.035,-.28,0,.77,'#55525e',{k:'metal'});N.t(.26,.025,-.28,0,.77,'#55525e',{k:'metal'});for(let i=0;i<6;i++)N.b(.02,.84,.02,-.28,0,.77,'#55525e',{r:0,rot:[0,0,i*PI/6]});for(let i=0;i<5;i++)N.b(.4,.03,.02,.5,-.3+i*.14,.76,'#8a8890',{r:0});for(const s of[-.6,.6])N.b(.08,.6,.08,s,-.75,.15,'#4a4450',{k:'rust'}),N.b(.08,.08,.8,s,-.62,.4,'#4a4450',{k:'rust'});N.tr([[.7,-.3,.2],[1.05,-.6,.1],[1.05,-2.2,.08],[1.1,-3.4,.08]],.045,'#d8d4cc');if(v){const f=new T.Group();for(let i=0;i<4;i++){const q=new T.Mesh(new T.BoxGeometry(.12,.66,.02),new T.MeshStandardMaterial({color:'#2e2c38'}));q.rotation.z=i*PI/4;f.add(q)}N.mesh(f,-.28,0,.7);v.push(f)}});
// мешок с мусором: мятый, завязан
export const meshok=(N,x,z,k=1,c='#1c1a26')=>N.at(x,0,z,rr(0,6),N=>{for(let i=0;i<9;i++)N.s(rr(.34,.5)*k,rr(-.3,.3)*k,rr(.3,.62)*k,rr(-.3,.3)*k,c,{k:'mokr',n:9,n2:7,j:.25});N.cone(.16*k,.34*k,0,1.16*k,0,c,{k:'mokr',n:7});N.t(.09*k,.03*k,0,1.05*k,0,'#d8485a',{rot:[PI/2,0,0]})});
// ящик из реек, внутри видно
export const yashchik=(N,x,y,z,ry,c='#9a6a3e',vn)=>N.at(x,y,z,ry,N=>{for(let i=0;i<3;i++)for(const s of[-1,1])N.b(1.5,.2,.06,0,.16+i*.27,s*.5,c,{k:'wood',j:.2,r:.015}),N.b(.06,.2,1,s*.72,.16+i*.27,0,c,{k:'wood',j:.2,r:.015});N.b(1.44,.05,.96,0,.06,0,c,{k:'wood'});for(const a of[-1,1])for(const b of[-1,1])N.b(.1,.84,.1,a*.66,.44,b*.43,c,{k:'wood'});vn&&vn(N)});
export {seed,rnd,rr,cv,tex,rep,pal};
