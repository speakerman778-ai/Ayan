/* ==== 1. переулок 0–12.2 ==== */
const ML=molot(KR,2.7),ZH=zhor();sc.add(ML,ZH.root);window.skryt=()=>{ML.visible=ZH.root.visible=kup.visible=KAP.visible=KLO.visible=false;pn=0;for(const s of PAR)s.visible=false;window.skryt2&&skryt2()};
const T0=1.95;// удар молотом
// Рия стоит у правой стены, Кай сидит слева у стены
const RA=igra('ria',{x:.3,z:-.6,ry:.55,hh:1.78,lean:-.16,rs:2.95,ro:.18,ls:.3,lo:.4,mp:-.55,mr:-.1,m:'grin',br:1,o:1.15,gx:.3,bl:1,horn:.8,tw:-.25},[
 [1.55,{lean:-.24,tw:-.45,hh:1.7,mp:-.85},.22],[1.74,{x:.5,z:-.4,lean:.42,tw:.42,rs:1.12,ro:.02,mp:1.35,hh:1.5,hx:-.2},.24,'i'],[T0+.02,{lean:.36,mp:1.42},.3,'s'],[1.74,{m:'krik'}],[2.35,{m:'grin',lean:.12,hh:1.76,tw:.2,hx:-.04},.6],
 [2.8,{x:.3,z:-.6},.5],[3.1,{rs:2.15,ro:.34,mp:-.95,mr:.75,tw:0,lean:-.03,hh:1.97},.75],[4.0,{m:'smirk',br:.5}]],{dy:3});
const RB=igra('ria',{x:.3,z:-.6,ry:.35,hh:1.97,lean:-.03,rs:2.15,ro:.34,mp:-.95,mr:.75,ls:.2,lo:.34,m:'smirk',br:.45,hy:.1,gx:.4,horn:.8},[
 [6.05,{hy:-.75,gx:-.9,tw:-.2},.55],[7.1,{horn:1.15},.5],[8.0,{ry:-.85,tw:0,hy:-.12,gx:-.25},.75],[8.1,{br:.9,lean:.09,hx:.02},.4],[8.85,{hz:.1},.3],[9.6,{lean:-.09,hx:-.16,m:'grin',hz:0,hh:2.0},.4],[9.7,{ls:.55,lo:.75},.45],[10.7,{horn:1.3},.2],[11.25,{rs:2.95,ro:.16,mp:-.15,mr:-.05,lean:-.13},.5,'o'],[11.6,{e:'happy'}]],{dy:2.3});
const mNes=(R,t,p)=>{R.root.updateMatrixWorld(true);ML.visible=true;ladon(R,'r',ML.position);ML.rotation.set(p.mp,p.ry+p.tw,p.mr,'YXZ');ML.position.add(new T.Vector3(0,-.55,0).applyEuler(ML.rotation))};
const stA=plan({r:[-.42,-.72,.25],l:[1.1,-.2,.75]},[['l',1.55,1.84,1.2,.02,.75,.2],['l',2.72,3.0,1.0,-.56,.6,.16],['r',3.0,3.3,-.26,-.82,.4,.16]],nol),stB=plan({r:[-.26,-.82,.4],l:[1.0,-.56,.6]},[['l',7.95,8.25,.86,-.12,-.5,.18],['r',8.3,8.62,-.12,-.95,-.95,.18]],nol);
const R1=G(RA,stA,{vol:{k:1.25,veter:t=>[.14+.1*shum(t*1.7,3),.12]}}),R1b=G(RB,stB,{vol:{k:1.25,veter:t=>[.14+.1*shum(t*1.7,3),.12]}});
// Кай сидит на асфальте, опирается руками, смотрит снизу вверх
const KA1=igra('kai',{x:-3.3,z:1.0,ry:1.0,hh:.62,lean:-.34,tilt:.03,rs:-.72,ro:.34,ls:-.72,lo:.34,hx:-.04,hy:.12,o:1.25,zr:.8,gx:.35,gy:-.3,br:-.35,bu:1,m:'O',bl:.8},[[1.9,{lean:-.42,hx:-.1,e:'tiny'},.2,'o'],[2.9,{e:'',m:'flat',bu:.7},.4],[3.9,{hx:-.02,o:1.3},.5],[4.9,{m:'wob',bl:2.2,hz:.1,bu:1,zr:1.15},.5],[5.3,{gy:-.45},.3],[8.3,{bl:1.8,o:1.15,lean:-.38},.5],[9.7,{m:'u',hx:-.1},.4],[10.8,{m:'smile',bu:.5},.5]],{dy:2.6});
const K1=G(KA1,plan({r:[-2.24,2.2,1.0],l:[-1.74,1.34,1.0]},[],nol));
const ZT=.1,zhorPoza=t=>{const A=ZH.root;let x,y,z,rx=0,rz=0,k=.84;const u=cl((t-.05)/(T0-.05));x=mix(4.4,2.15,u);z=mix(-5.2,1.15,u);y=.2+3.1*Math.sin(PI*(.12+.72*u));const w=Math.sin(t*9);ZH.tl.rotation.set(.3+.25*u,0,.1);ZH.h.rotation.set(-.35+.1*w,0,-.08);ZH.ch.rotation.x=.2+.7*cl((t-.2)*2.2)+.05*w;ZH.A.forEach(a=>{a.sh.rotation.set(-1.6-1.0*u-.12*w*a.s,0,a.s*(.5+.25*u));a.el.rotation.set(-.9+.5*u,0,0)});
 if(t>T0){const a=t-T0;x+=6.2*a;z-=5.5*a;y=Math.max(.3,y+3.2*a-6*a*a);rx=-2.2*a;rz=-3.4*a;k*=1-EASE(cl((a-.12)/.5))}A.visible=t<T0+.62;A.position.set(x,y,z);A.rotation.set(rx,-.55,rz,'YXZ');A.scale.setScalar(Math.max(.01,k));
 // рассыпается: клочья и капли
 const a=t-T0;if(a>0&&a<1.9){KLO.visible=KAP.visible=true;for(let i=0;i<150;i++){const d=D0[i%60],b=a-.1-.3*hsh(i),s=1+hsh(i+9);if(b<0){setI(KLO,i,0,-50,0,.01);continue}const px=2.15+6.2*Math.min(a-b,.45)+d[0]*2.6*s*b+(hsh(i+3)-.5)*1.6,py=3.0+d[1]*3.2*b-4.5*b*b+(hsh(i+4)-.5)*2,pz=1.15-5.5*Math.min(a-b,.45)+d[2]*2.6*s*b;setI(KLO,i,px,Math.max(.06,py),pz,(.9+hsh(i))*cl(1.5-b),[i+b*5,i*2,b*4])}
  for(let i=0;i<60;i++){const d=D0[i],s=1+hsh(i+2);setI(KAP,i,2.1+d[0]*3.4*s*a,Math.max(.04,3.1+d[1]*3.6*a-9*a*a),1.1+d[2]*3.0*s*a-.8*a,.5+1.2*hsh(i+7)*cl(1.9-a))}KLO.instanceMatrix.needsUpdate=KAP.instanceMatrix.needsUpdate=true}};
const EASE=ease,perOn=(P,zh)=>t=>{SETS.per.userData.tick(t+40);krovT(t);KR.envMap??=sc.environment;if(zh)zhorPoza(t);else ZH.root.visible=false;if(P)mNes(ria,t,P(t));red.position.set(2.4,5.4,2.4);red.intensity=zh?5*cl((t-1.2)*3)*cl(3-t):2.2*(P?P(t).horn:.4);otraz(t)};
shot(0,1.5,'per','per',cam([2.5,1.3,7.6],[3.1,2.9,-2],56,[1.5,1.2,7.2],[2.1,3.3,.2],56),{zem:nol,rain:1,on:perOn(null,1)});
shot(1.5,3.7,'per','per',cam([-.6,2.4,13.2],[.9,3.7,0],48,[-.3,2.5,12.4],[1.2,3.5,0],48),{R:R1,zem:nol,rain:1,on:perOn(RA,1)});
shot(3.7,5.62,'per','per',cu(-3.1,1.0,.62,6.6,{h:2.5,ly:2.05,f:38,push:.1}),{K:K1,zem:nol,rain:1,on:perOn(null,0)});
shot(5.62,7.9,'per','per',cam([-1.5,1.6,7.4],[.35,3.65,-.6],42,[-1.3,1.7,6.7],[.35,3.8,-.6],40),{R:R1b,zem:nol,rain:1,on:perOn(RB,0)});
shot(7.9,10.0,'per','per',cam([-.9,3.0,8.4],[.05,3.85,-.6],38,[-.8,3.1,7.8],[.05,3.9,-.6],38),{R:R1b,zem:nol,rain:1,on:perOn(RB,0)});
shot(10.0,12.2,'per','per',cam([-1.2,2.7,14.6],[-1.2,3.5,0],45,[-1.2,2.7,14.0],[-1.2,3.6,0],45),{R:R1b,K:K1,zem:nol,rain:1,on:perOn(RB,0)});
/* ==== 2. ночной автобус 12.2–33 ==== */
const PL=20.55;// голова легла на плечо
const RBU=igra('ria',{x:-4.02,z:.15,ry:.06,hh:1.37,lean:.02,rs:1.2,ro:-.1,ls:1.14,lo:.02,o:.5,m:'flat',br:-.2,bl:1.1,horn:.12},[
 [12.4,{o:.3,hx:.16},1.0],[13.6,{o:.12,hx:.34,lean:.08},.9],[14.55,{hx:-.06,o:1.15,lean:-.02,hz:.02,br:.3},.22,'o'],[14.95,{hy:.42,gx:.7,br:.7},.3],[15.3,{o:.95,horn:.5},.3],[16.4,{o:.55},.5],[16.85,{hx:-.14,br:.5,o:.75,horn:.6},.35],[17.7,{gx:0,hy:.15,m:'smirk'},.5],[18.3,{o:.4,br:0,horn:.25,m:'flat'},.7],[18.9,{o:.16,hx:.2},.7],[19.6,{hx:.06,o:.35},.35],[19.95,{o:.06,hx:.14,br:-.25},.4],[20.02,{x:-4.56},.2],[20.4,{x:-4.11},.34],[20.05,{z:.167,ry:.241,tilt:-.392,lean:.115,hz:-.3,hx:.063,hy:.12,ls:1.144,lo:.064,rs:1.2,ro:-.12},.55,'i'],[20.35,{e:'shut',o:0}],[20.9,{m:'smile',bl:1.5,horn:.16},.5]],{dy:1.5});
const KBU=igra('kai',{x:-.183,z:.146,ry:.012,hh:1.42,lean:-.03,rs:1.04,ro:-.02,ls:1.04,lo:0,hx:.06,gx:.2,o:.7,m:'flat',bl:.8,tilt:.03,hz:.0},[
 [12.6,{o:.45},.8],[14.8,{hy:-.38,gx:-.8,o:.9},.45],[16.2,{m:'flat',bu:.3},.3],[18.1,{hy:-.1,gx:-.1,hx:.1,o:.6},.6],[PL,{o:1.45,gx:-1,hy:-.3,hz:.05,lean:-.05,bu:1,bl:2.2,shr:.05,shl:.03},.16,'o'],[PL+.05,{m:'wob',zr:.7,tih:.75},.2],[22.4,{gx:.5,gy:-.3,hy:.12,hx:-.06,o:1.1,zr:.85},.5],[23.9,{gx:.9,hy:.2,bu:.6},.5],[24.7,{gx:-.9,hy:-.28,hx:.1,gy:.35,m:'flat'},.5],[28.5,{gx:-1,gy:.45,hy:-.34,hx:.12,o:.85,zr:1.1,bu:.5,bl:1.8},.6],[30.7,{m:'smile',o:.7},.5],[31.6,{gx:.05,gy:.1,hy:-.1,hx:.0},.7]],{dy:1.7});
const pB=(r,l)=>plan({r,l},[],nol),R2=G(RBU,pB([-4.56,1.2,-.05],[-3.46,1.15,.22])),K2=G(KBU,pB([-.82,1.25,-.1],[.3,1.2,.16]));
// табло с остановками поверх «17 ДЕПО»
const TAB=(()=>{const c=document.createElement('canvas');c.width=520;c.height=180;const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(2.6,.9),new T.MeshBasicMaterial({map:t,color:new T.Color(1.5,1.5,1.5),fog:false}));m.visible=false;SETS.bus.add(m);let k='';return{m,pishi:(a,b)=>{if(k==a+b)return;k=a+b;x.fillStyle='#14121c';x.fillRect(0,0,520,180);x.textAlign='center';x.fillStyle='#8a5a20';x.font='900 40px monospace';x.fillText(b,260,52);x.fillStyle='#ffb03a';x.font='900 84px monospace';x.fillText(a,260,140,490);t.needsUpdate=true}}})();{let q;SETS.bus.traverse(o=>{if(!q&&o.isMesh&&o.geometry.type=='PlaneGeometry'&&Math.abs(o.position.y-7.2)<.01&&Math.abs(o.position.x+.35)<.01)q=o});if(q)TAB.m.position.copy(q.position).add(new T.Vector3(0,0,.02))}
const OST=['САДОВАЯ','РЫНОК','ШКОЛА 9','МОСТ','ЗАВОД','ПАРК','ДЕПО'],UH={babushka:25.9,shkolnik:26.5,muzykant:26.5,student:27.1,rabochiy:27.7};
const busOn=(t,b=t)=>{SETS.bus.userData.tick(b);TAB.m.visible=true;const i=t<22.9?0:t<25.5?1:Math.min(6,1+Math.floor((t-25.3)/.5));TAB.pishi(t<22.9?'САДОВАЯ':OST[i],t<22.2?'17  СЛЕДУЮЩАЯ':t<22.9?'17  НАША':'17  СЛЕДУЮЩАЯ');const P=SETS.bus.userData.P;for(const k in UH)P[k].root.visible=t<UH[k];SETS.bus.traverse(o=>{if(o.userData.shar)o.visible=t<UH.shkolnik});hand(ria,'l').add(kup);kup.visible=t<40},bo=t=>busOn(t),pu=t=>{const u=t-25.2;busOn(t,25.2+u*6)};
shot(12.2,14.8,'bus','bus',cam([-1.0,5.9,14.2],[-2.0,3.7,0],47,[-1.05,5.8,13.5],[-2.0,3.7,0],47),{R:R2,K:K2,zem:nol,on:bo});
shot(14.8,18.9,'bus','bus',cam([-2.6,4.5,8.4],[-3.8,3.75,.2],40,[-2.7,4.4,7.6],[-3.8,3.8,.2],40),{R:R2,K:K2,zem:nol,on:bo});
shot(18.9,22.1,'bus','bus',cam([-1.2,5.4,12.6],[-2.05,3.7,0],43,[-1.25,5.3,12.1],[-2.05,3.65,0],43),{R:R2,K:K2,zem:nol,on:bo});
shot(22.1,25.2,'bus','bus',cam([.9,5.2,8.6],[-.9,4.1,.1],42,[1.0,5.1,8.0],[-.9,4.1,.1],42),{R:R2,K:K2,zem:nol,on:bo});
shot(25.2,28.3,'bus','bus',cam([-1.1,6.3,13.6],[-2.05,3.9,0],46),{R:R2,K:K2,zem:nol,on:pu});
shot(28.3,33,'bus','bus',cam([-3.2,4.9,10.2],[-1.9,3.75,.1],44,[-3.0,4.8,9.2],[-1.85,3.75,.1],44),{R:R2,K:K2,zem:nol,on:bo});
