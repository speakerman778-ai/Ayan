// вид героев «как в референсе»: пышные широкие пряди, тяжёлый взгляд, маленький рот, чистая одежда. Включается сборкой с --define:REF=1
import * as T from 'three';import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';import {seed,rnd,rr} from '../../../style-guide/bloki-3d/hair.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),D=Math.PI/180,C=(...a)=>a.map(h=>new T.Color(h)),P=s=>new Path2D(s);
// радиус скруглённого квадрата головы по направлению
const Rg=a=>{const s=Math.abs(Math.sin(a)),c=Math.abs(Math.cos(a));return .62*Math.pow(Math.pow(s,5)+Math.pow(c,5),-.2)};
// широкая прядь: гладкий выпуклый лист, в середине полный, к концу длинный острый кончик
function leaf(pts,w,[c0,c1,c2],{seg=34,th=.24,C0=V(0,.1,0),root=.35,pk=.42,tip=1.15}={}){const cur=new T.CatmullRomCurve3(pts,false,'centripetal'),N=8,p=[],cl=[],uv=[],ix=[],u0=rnd();
 for(let i=0;i<=seg;i++){const t=i/seg,q=cur.getPoint(t),g=cur.getTangent(t),n=q.clone().sub(C0);n.y*=.6;n.addScaledVector(g,-n.dot(g)).normalize();const s=g.clone().cross(n).normalize(),W=w*(t<pk?root+(1-root)*Math.sin(t/pk*1.5708):Math.pow(Math.max(0,Math.cos((t-pk)/(1-pk)*1.5708)),tip))+.001,c=t<.4?c0.clone().lerp(c1,t/.4):c1.clone().lerp(c2,(t-.4)/.6);
  for(let j=0;j<=N;j++){const u=j/N*2-1,z=q.clone().addScaledVector(s,u*W).addScaledVector(n,(1-u*u)*W*th*Math.min(1,t/.55)),e=1-.42*Math.pow(Math.abs(u),5);p.push(z.x,z.y,z.z);cl.push(c.r*e,c.g*e,c.b*e);uv.push(u0+j/N*w*1.6,t*.8)}}
 for(let i=0;i<seg;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+N+1;ix.push(a,b,a+1,b,b+1,a+1)}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('color',new T.Float32BufferAttribute(cl,3));G.setAttribute('uv',new T.Float32BufferAttribute(uv,2));G.setIndex(ix);G.computeVertexNormals();return G}
function nit(){const c=document.createElement('canvas');c.width=1024;c.height=64;const x=c.getContext('2d');x.fillStyle='#e2dfe6';x.fillRect(0,0,1024,64);for(let i=0;i<300;i++){const X=rnd()*1024,w=rr(2,22),v=rnd();x.fillStyle=v<.5?`rgba(70,58,84,${rr(.02,.1)})`:`rgba(255,255,255,${rr(.03,.16)})`;x.fillRect(X,0,w,64)}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function kit(em){const G=[];return{l:(p,w,c,o)=>G.push(leaf(p,w,c,o)),mesh:()=>{const mt=new T.MeshStandardMaterial({vertexColors:true,map:nit(),roughness:.6,side:T.DoubleSide});mt.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*'+em.toFixed(3)+';')};const m=new T.Mesh(mergeGeometries(G),mt);m.castShadow=m.receiveShadow=true;const g=new T.Group();g.add(m);return g}}}
// точка: az в градусах, r доля от головы + отступ, y
const A=(az,k,y)=>{const a=az*D,r=Rg(a)*k;return V(Math.sin(a)*r,y,Math.cos(a)*r)},KR=(a=0)=>V(Math.sin(a*D)*.04,.8,Math.cos(a*D)*.04+.02);
export function riaHair2(){seed(23);const{l,mesh}=kit(.1),B=C('#1d1822','#54485c','#76606e'),S=C('#2a2230','#6e6076','#927888'),U=C('#0e0b12','#1b151f','#241a26'),R=C('#5c0c20','#b8233c','#dc4a5c');const pk=i=>i%3?B:S;
 for(let i=0;i<30;i++){const a=50+260*i/29;l([KR(a),A(a,.6,.78),A(a,1.02,.5),A(a,1.08,.05),A(a,1.06,-.24),A(a,.98,-.42)],.17,U,{tip:1})}
 for(let i=0;i<9;i++){const a=-44+88*i/8;l([KR(a),A(a,.55,.78),A(a,1.0,.56),A(a,1.05,.36),A(a,1.05,.26)],.15,U,{tip:.6})}
 // каре: купол, к подбородку расходится треугольником, концы наружу
 for(let i=0;i<34;i++){const a=60+240*i/33+rr(-3,3),f=rr(0,1),d=rr(-1,1)*6;l([KR(a),A(a,.5,.97),A(a+d*.3,.96,.78),A(a+d*.6,1.2,.38),A(a+d*.8,1.36,0),A(a+d,1.48,-.28),A(a+d*1.3,1.72+.25*f,-.5-rr(0,.08)),A(a+d*1.6,2.0+.55*f,-.54-rr(-.1,.1))],rr(.11,.19),i%9==4?R:pk(i),{pk:.55})}
 for(let i=0;i<16;i++){const a=62+236*i/15+rr(-6,6),f=rr(0,1);l([KR(a),A(a,.52,1.03),A(a,1.0,.85),A(a+3,1.28,.44),A(a+5,1.45,.08),A(a+8,1.66+.2*f,-.14),A(a+11,2.0+.4*f,-.2-rr(0,.12))],rr(.06,.1),pk(i+1),{pk:.55})}
 // спина
 for(let i=0;i<14;i++){const a=128+104*i/13,b=rr(-5,5);l([A(a,1.0,.2),A(a,1.1,-.3),A(a+b,1.15,-.8),A(a-b,1.2,-1.3),A(a+b,1.2,-1.8),A(a+b*2,1.3,-2.15-rr(0,.3))],rr(.1,.16),i%6==3?R:pk(i),{root:.7})}
 for(const s of[-1,1]){const q=(x,y,z)=>V(s*x,y,z);
  // от виска вдоль щеки и крючком к подбородку
  [[0,.12,S,-.56,.2],[.07,.12,B,-.5,.3],[.15,.13,S,-.42,.42],[-.05,.045,R,-.5,.26],[-.07,.07,B,-.3,.33],[.02,.06,B,-.14,.42]].forEach(([o,w,c,y,x],i)=>l([q(.03,.8,.05),q(.24,.97,.33),q(.46+o,.7,.62),q(.58+o,.34+(y+.5)*.3,.72),q(.66+o,y+.36,.76),q(.62+o,y+.1,.79),q((x+.62+o)/2,y-.04,.8),q(x,y-.05,.78)],w,c,{pk:.5}));
  // наружу от щеки, как крылья
  [[0,.15,B],[.12,.13,S],[.24,.1,B],[.05,.045,R]].forEach(([o,w,c],i)=>l([q(.05,.8,0),q(.34,.95,.12),q(.62,.72,.24),q(.8,.34,.36),q(.9,-.02,.44),q(1.0+o*.3,-.3,.48),q(1.2+o*.6,-.46-i*.03,.5),q(1.46+o*.8,-.46-i*.05,.48)],w,c,{pk:.55}));
  // тонкие хвосты из-под каре на грудь
  [[0,.085,B,0],[.07,.07,S,.08],[-.05,.04,R,-.05],[.12,.06,B,.16]].forEach(([o,w,c,e],i)=>l([q(.5+o,-.36,.42),q(.5+o,-.62,.6),q(.56+o,-1.0,.78),q(.6+o*.6,-1.4,.82),q(.5+o*.6,-1.78,.82),q(.5+o*1.2,-2.08-e,.8),q(.72+o*2,-2.26-e,.78)],w,c,{root:.6}));
  l([q(.54,-.5,.56),q(.58,-.8,.76),q(.7,-1.02,.82),q(.92,-1.12,.8)],.05,S,{root:.6});
  l([q(.02,.8,.02),q(.24,1.12,.06),q(.62,1.02,.12),q(.96,.62,.18),q(1.2,.16,.24),q(1.5,-.14,.3)],.024,S,{root:.9,th:.5})}
 const M=(a,w,c,z=0)=>l(a.map((q,i)=>V(q[0],q[1],(q[2]??.05)+(i?z:0))),w,c,{pk:.5});
 // чёлка: занавес в стороны, посередине две встречные волны
 for(const s of[-1,1]){M([[0,.8],[s*.2,.97,.36],[s*.4,.7,.64],[s*.52,.42,.75],[s*.56,.2,.77],[s*.52,.06,.74]],.14,B);M([[0,.8],[s*.13,.98,.4],[s*.28,.7,.68],[s*.37,.42,.79],[s*.37,.22,.8],[s*.3,.09,.77]],.14,s>0?S:B,.01)}
 M([[0,.8],[.05,.97,.42],[.15,.7,.72],[.22,.42,.84],[.15,.18,.85],[-.03,-.02,.79]],.14,S,.03);M([[0,.8],[-.05,.97,.42],[-.14,.7,.72],[-.2,.42,.84],[-.12,.18,.84],[.05,.04,.79]],.13,B,.0);
 M([[0,.8],[-.03,.96,.4],[-.06,.7,.69],[-.05,.44,.81],[-.02,.24,.81],[.0,.12,.78]],.13,S,-.03);M([[0,.8],[.07,.96,.4],[.2,.7,.68],[.27,.44,.78],[.26,.25,.79],[.2,.12,.76]],.1,B,-.02);M([[0,.8],[-.02,.98,.44],[-.08,.7,.76],[-.08,.44,.88],[.03,.24,.88],[.17,.13,.84]],.045,R,.03);M([[0,.8],[.1,.98,.44],[.28,.7,.74],[.36,.44,.85],[.34,.24,.85],[.24,.1,.81]],.045,R,.02);
 l([V(0,.78,.02),V(-.06,1.04,.04),V(-.2,1.22,.08),V(-.38,1.18,.12),V(-.46,1.02,.16)],.034,S,{root:.9,th:.5});l([V(.02,.78,.02),V(.05,1.02,.06),V(.2,1.16,.1),V(.42,1.12,.16),V(.58,.94,.22)],.04,B,{root:.9,th:.5});return mesh()}
export function kaiHair2(){seed(8);const{l,mesh}=kit(.06),A1=C('#12121c','#343747','#4d5066'),B=C('#181924','#454a5e','#62677f'),U=C('#08070b','#131118','#1a171f'),W=C('#8f93ad','#dfe2f2','#ffffff');const pk=()=>rnd()<.55?A1:B;
 for(let i=0;i<28;i++){const a=i/28*360;const fr=Math.cos(a*D)>.5;l([KR(a),A(a,.55,.84),A(a,1.06,.62),A(a,1.12,fr?.42:.2),A(a,1.08,fr?.26:-.15)],.19,U,{tip:.6})}
 // нижний ярус: рваные концы наружу
 for(let i=0;i<34;i++){const a=44+272*i/33+rr(-4,4),d=rr(-1,1)*16,f=rr(0,1);l([KR(a),A(a,.6,1),A(a,1.22,.88),A(a+d*.3,1.5,.5),A(a+d*.6,1.58,.16),A(a+d,1.62+.15*f,-.08),A(a+d*1.6,1.75+.35*f,-.2-rr(-.1,.14))],rr(.1,.17),pk())}
 // верхний ярус: пышная шапка, кончики вразлёт
 for(let i=0;i<34;i++){const a=34+292*i/33+rr(-7,7),d=(rnd()<.5?-1:1)*rr(8,26),h=rr(0,.12);l([KR(a),A(a,.62,1.08+h),A(a,1.3,1.04+h),A(a+d*.4,1.72,.76),A(a+d*.8,1.9,.46),A(a+d*1.3,2.16,.34+rr(-.12,.2)),A(a+d*1.7,2.36,.3+rr(-.12,.24))],rr(.075,.14),pk())}
 // чёлка: крупные пряди до бровей, концы вбок
 for(let i=0;i<15;i++){const u=i/14*2-1,s=rnd()<.62?-1:1,e=Math.abs(u),z=rr(0,.06);l([V(u*.03,.8,.05),V(u*.3,1.04,.4),V(u*.6,.9,.74+z),V(u*.78+s*.02,.58,.9+z),V(u*.84+s*.07,.32,.88+z),V(u*.86+s*.17,.2-e*.14,.82+z),V(u*.88+s*.32,.1-e*.2+rr(-.05,.07),.78+z)],rr(.075,.125),pk(),{pk:.5})}
 for(let i=0;i<11;i++){const u=rr(-1,1),s=rnd()<.5?-1:1;l([V(0,.8,.03),V(u*.34,1.1,.42),V(u*.72,1.02,.84),V(u*.92+s*.08,.72,1.04),V(u*.96+s*.22,.46,1.04),V(u*.98+s*.42,.34,.98)],rr(.05,.09),pk(),{pk:.5})}
 l([V(0,.8,.04),V(.16,1.08,.42),V(.34,.94,.84),V(.42,.62,1.0),V(.38,.36,.99),V(.22,.16,.9)],.075,W,{pk:.5});l([V(0,.8,.04),V(.2,1.07,.42),V(.44,.92,.82),V(.54,.6,.97),V(.52,.34,.95),V(.42,.14,.88)],.045,W,{pk:.5});
 for(let i=0;i<16;i++){const a=rr(25,335),d=(rnd()<.5?-1:1)*rr(14,34),y=rr(.5,1);l([KR(a),A(a,.7,1.2),A(a+d*.3,1.5,1.24),A(a+d*.7,1.95,y+.2),A(a+d,2.3,y-.06),A(a+d*1.4,2.6,y-.16)],rr(.04,.07),pk(),{th:.4})}
 for(const[x,y,w]of[[-.5,1.3,.05],[.55,1.24,.04],[-.2,1.42,.035]])l([V(0,.8,0),V(x*.1,1.1,.02),V(x*.6,y,.06),V(x*1.3,y-.06,.12),V(x*1.8,y-.28,.18)],w,A1,{root:.9,th:.5});return mesh()}
/* лицо. Те же поля f, что в rig.js */
const S='#17101a',E=(x,a,b,rx,ry)=>{x.beginPath();x.ellipse(a,b,rx,ry,0,0,7);x.fill()};
export function face2(x,f,who,mouth){const g=who=='ria';x.clearRect(0,0,1024,1024);x.lineCap='round';x.lineJoin='round';
 for(const[X,m]of[[g?296:300,-1],[g?728:724,1]]){const o=f.wink&&m>0?0:f.o;x.save();x.translate(X,558);x.scale(m*(g?1.38:1.42),g?1.34:1.34);
  const a=(g?.3:.13)*Math.min(1.5,f.bl),b=x.createRadialGradient(0,0,4,0,0,95);b.addColorStop(0,`rgba(235,90,110,${a})`);b.addColorStop(1,'rgba(235,90,110,0)');x.save();x.translate(20,84);x.scale(1,.42);x.fillStyle=b;x.fillRect(-100,-100,200,200);x.restore();
  // испуг: угловатый контур, точка вместо зрачка. krik: ещё и складки
  if(f.e=='shok'||f.e=='krik'){const k=f.e=='krik';x.fillStyle=g?'#fdf4f2':'#f1eef2';x.strokeStyle=S;x.lineWidth=k?12:10;const q=k?P('M -74 -52 L 88 -30 L 78 44 L -30 62 L -78 26Z'):P('M -84 -30 L 92 -50 L 86 40 L 26 66 L -62 50Z');x.fill(q);x.stroke(q);x.lineWidth=17;x.stroke(P(k?'M -80 -54 L 94 -30':'M -88 -28 L 98 -52'));x.fillStyle=S;E(x,m*f.gx*26+4,2+f.gy*16,k?11:14,k?12:16);
   x.lineWidth=7;x.stroke(P(k?'M -96 -6 L -112 30 M -70 84 Q 0 92 52 74 M -50 108 Q 6 112 40 98 M 102 62 L 122 104':'M -40 86 Q 12 94 60 80'));if(k){x.lineWidth=8;x.stroke(P('M -128 -84 L -104 -58 M -140 -56 L -116 -40'))}
   x.save();x.translate(4,k?-112:-130);x.rotate(k?.34:-.16);x.lineWidth=g?9:16;x.stroke(P('M -70 8 Q 6 -14 74 6'));x.restore();if(g&&!k){x.fillStyle=S;x.fill(P('M 88 -52 L 132 -84 Q 126 -54 104 -40Z'));x.fill(P('M 52 -48 Q 66 -84 88 -98 Q 86 -70 80 -46Z'))}x.restore();continue}
  const shut=f.e=='happy'||f.e=='shut'||o<.16;
  if(shut){x.strokeStyle=S;x.lineWidth=13;const u=f.e=='happy';x.stroke(P(u?'M -88 26 Q 0 -44 92 18':'M -88 8 Q 0 54 96 0'));if(g){x.lineWidth=8;x.stroke(P(u?'M 88 16 L 124 -4 M 72 2 L 104 -24':'M 92 2 L 130 -2 M 76 20 L 112 28'))}}
  else if(f.e=='tight'){x.strokeStyle=S;x.lineWidth=14;x.stroke(P('M 70 -34 L -44 6 L 72 42'))}
  else{// веко прямое и тяжёлое: чем меньше o, тем ниже оно лежит
   const ly=-46*Math.max(.1,Math.min(1.3,o*(g?.72:.5)))+10,wide=f.e=='tiny';
   const e=g?P(`M -98 ${ly+22} Q -40 ${ly-12} 100 ${ly-4} C 104 30 74 64 14 66 C -46 66 -84 40 -98 ${ly+22}Z`):P(`M -98 ${ly+12} L 100 ${ly-2} C 104 34 84 60 18 62 C -50 62 -86 42 -98 ${ly+12}Z`);
   x.fillStyle=g?'#fdf6f4':'#e9e8ee';x.fill(e);x.save();x.clip(e);const gx=m*f.gx*30,gy=f.gy*16,s=(wide?.5:1)*(f.zr||1);x.translate(gx+2,gy+10);x.scale(s,s);
   const q=x.createLinearGradient(0,-60,0,62);if(g){q.addColorStop(0,'#1c060e');q.addColorStop(.5,'#6e1a28');q.addColorStop(1,'#c05a4c')}else{q.addColorStop(0,'#0b0d1a');q.addColorStop(.6,'#151c33');q.addColorStop(1,'#33486c')}x.fillStyle=q;E(x,0,0,g?62:54,g?60:56);x.strokeStyle=g?'#22070f':'#090b15';x.lineWidth=7;x.stroke();x.fillStyle=g?'#1a050c':'#05070f';E(x,0,-4,g?26:24,g?28:28);
   x.fillStyle='#fff';if(!wide){x.save();x.translate(m*-4,-4);if(g)x.fill(P('M 0 -27 Q 4 -4 24 0 Q 4 4 0 27 Q -4 4 -24 0 Q -4 -4 0 -27Z'));else E(x,-6,-8,9,9);x.restore();E(x,m*24,12,6,6)}if(f.wet){E(x,m*10,38,15,8);E(x,m*-26,24,7,6)}x.restore();
   x.save();x.clip(e);x.fillStyle=g?'rgba(50,12,34,.34)':'rgba(10,10,30,.4)';x.fillRect(-120,ly-14,240,g?34:30);x.restore();
   x.fillStyle=S;if(g){x.fill(P(`M -106 ${ly+30} Q -44 ${ly-20} 98 ${ly-16} L 132 ${ly-44} Q 130 ${ly-16} 116 ${ly+2} L 142 ${ly-6} Q 128 ${ly+20} 102 ${ly+22} Q 100 ${ly+4} 86 ${ly} Q -40 ${ly-2} -106 ${ly+30}Z`));x.fill(P(`M 54 ${ly-14} Q 70 ${ly-44} 92 ${ly-62} Q 90 ${ly-34} 84 ${ly-10}Z`));
     x.strokeStyle='#a8344a';x.lineWidth=5;x.stroke(P(`M -76 ${ly-10} Q -10 ${ly-42} 62 ${ly-34}`));x.lineWidth=6;x.strokeStyle='#c8506a';x.stroke(P('M -44 74 Q 20 86 74 58'));x.strokeStyle=S;x.lineWidth=5;for(const[a,b,c,d]of[[12,78,14,98],[42,74,52,94],[68,62,84,78]])x.stroke(P(`M ${a} ${b} L ${c} ${d}`))}
   else{x.strokeStyle=S;x.lineWidth=16;x.stroke(P(`M -102 ${ly+12} Q 0 ${ly-4} 108 ${ly-4}`));x.lineWidth=9;x.stroke(P(`M 104 ${ly} Q 104 34 66 54`));x.lineWidth=4;x.strokeStyle='rgba(40,20,36,.75)';x.stroke(P('M -46 78 Q 10 92 66 76 M -26 94 Q 14 102 50 92'))}}
  // бровь
  x.save();x.translate(6,-122-f.bu*30);x.rotate(-.34*f.br);x.strokeStyle=g?'#3a2430':'#17121c';x.lineWidth=g?7:13;x.stroke(P('M -62 8 Q 6 -14 70 6'));x.restore();
  if(f.tear>0){const y=80+((f.tear*1.7)%1)*170;x.fillStyle='#bfe9ff';x.strokeStyle='#6fb4dc';x.lineWidth=5;const t=P(`M 40 ${y-26} Q 64 ${y+6} 40 ${y+20} Q 16 ${y+6} 40 ${y-26}Z`);x.fill(t);x.stroke(t)}x.restore()}
 // рот маленький
 if(f.e=='krik'){const o=f.m=='flat'||f.m=='press'?.55:1,M=P(`M 404 ${742-34*o} L 500 ${716-20*o} L 632 ${728-30*o} L 650 ${760+46*o} L 560 ${770+62*o} L 396 ${764+54*o}Z`);x.fillStyle='#3a0a16';x.fill(M);x.save();x.clip(M);x.fillStyle='#f4eef0';x.strokeStyle=S;x.lineWidth=6;const t=P(`M 380 690 H 670 L 656 ${742-4*o} L 610 ${758-4*o} L 572 ${740-2*o} L 528 ${762-4*o} L 488 ${742-2*o} L 446 ${764-4*o} L 400 ${744}Z`),b=P(`M 380 860 H 670 L 644 ${786+18*o} L 596 ${772+18*o} L 548 ${790+18*o} L 498 ${774+18*o} L 450 ${790+18*o} L 400 ${776+18*o}Z`);for(const q of[t,b]){x.fill(q);x.stroke(q)}x.restore();x.strokeStyle=S;x.lineWidth=12;x.stroke(M);x.lineWidth=7;x.stroke(P('M 372 690 L 350 748 L 366 826 M 676 686 L 696 748 L 676 822'));return}
 if(f.e=='shok'){const o=f.m=='flat'?.4:f.m=='press'?.3:1;x.fillStyle='#2a0a14';E(x,514,752,40,10+28*o);return}
 const k=(g?.5:.56)*(f.m=='A'||f.m=='E'?1.35:1);x.save();x.translate(514*(1-k),752*(1-k)-(g?8:0));x.scale(k,k);mouth(x,{...f},who);x.restore()}
/* одежда: чистая, крупная, без пятен */
const fon=(x,w,c)=>{x.fillStyle=c;x.fillRect(0,0,w,w);const g=x.createLinearGradient(0,0,0,w);g.addColorStop(0,'rgba(255,235,230,.1)');g.addColorStop(1,'rgba(10,0,20,.16)');x.fillStyle=g;x.fillRect(0,0,w,w)},rez=(x,w,y,h,c)=>{x.fillStyle=c;x.fillRect(0,y,w,h);x.fillStyle='rgba(0,0,0,.22)';for(let i=0;i<w;i+=w/46)x.fillRect(i,y,w/110,h);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(0,y-4,w,4)};
export const RIA_T=x=>{fon(x,1024,'#eadfde');x.fillStyle='#fbf7f6';x.fill(P('M 330 0 H 694 L 520 430 H 504Z'));x.fillStyle='#dccfd2';x.fill(P('M 330 0 L 400 0 L 512 300 L 512 430 L 504 430Z'));x.strokeStyle='#c9b9bd';x.lineWidth=6;x.stroke(P('M 400 0 L 512 190 L 624 0'));
 x.strokeStyle='#a81f38';x.lineWidth=20;x.stroke(P('M 322 0 L 506 440 V 1024 M 702 0 L 518 440'));x.strokeStyle='rgba(120,80,90,.4)';x.lineWidth=5;x.stroke(P('M 296 0 L 480 444 V 900 M 728 0 L 544 440 V 900'));
 x.fillStyle='#c21f3a';x.fill(P('M 512 96 L 410 62 L 398 176 L 502 140 L 430 350 L 490 322 L 512 160 L 534 322 L 594 350 L 522 140 L 626 176 L 614 62Z'));x.fillStyle='#8f1529';x.beginPath();x.roundRect(486,90,52,60,14);x.fill();
 for(const y of[540,680,820]){x.fillStyle='#3a222a';x.beginPath();x.arc(536,y,20,0,7);x.fill();x.fillStyle='#8a6a72';x.beginPath();x.arc(531,y-5,7,0,7);x.fill()}rez(x,1024,920,104,'#a81f38');x.strokeStyle='rgba(120,80,90,.45)';x.lineWidth=7;x.stroke(P('M 130 700 H 310 M 714 700 H 894'))};
export const KAI_T=x=>{fon(x,1024,'#4a5a88');x.fillStyle='#e9e6ea';x.fill(P('M 372 0 H 652 L 628 1024 H 396Z'));x.fillStyle='#cfcad4';x.fill(P('M 372 0 L 396 1024 H 430 L 412 0Z'));x.strokeStyle='#b6b0bf';x.lineWidth=7;x.stroke(P('M 410 0 Q 512 110 614 0 M 392 0 Q 512 142 632 0'));
 x.fillStyle='#394873';x.fill(P('M 372 0 L 250 0 L 206 200 L 286 236 L 246 300 L 396 560Z M 652 0 L 774 0 L 818 200 L 738 236 L 778 300 L 628 560Z'));x.strokeStyle='#12172a';x.lineWidth=8;x.stroke(P('M 250 0 L 206 200 L 286 236 L 246 300 L 396 560 V 1024 M 774 0 L 818 200 L 738 236 L 778 300 L 628 560 V 1024'));x.strokeStyle='rgba(8,10,26,.7)';x.stroke(P('M 110 720 H 300 M 724 720 H 914'));rez(x,1024,940,84,'#2b3658');x.fillStyle='#e9e6ea';x.fillRect(398,940,228,84)};
export const gladko=(c,o)=>x=>{fon(x,512,c);o&&o(x)};
export const SPINA=c=>x=>{fon(x,1024,c);rez(x,1024,920,104,c);x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=7;x.stroke(P('M 60 190 Q 512 250 964 190'))};
