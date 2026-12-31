// Рия и Кай, ночь фейерверка. Всё рисуется кодом.
const cv=document.querySelector('canvas'),W=1080,H=1920,K=cv.width/W,x=cv.getContext('2d',{willReadFrequently:true});x.scale(K,K);
let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd(),TAU=Math.PI*2;
const INK='#1c1430';
const D=s=>new Path2D(s);
const cat=(P,n=22)=>{const o=[],q=[P[0],...P,P[P.length-1]];for(let i=1;i<q.length-2;i++)for(let j=0;j<n;j++){const t=j/n,[a,b,d,e]=[q[i-1],q[i],q[i+1],q[i+2]];o.push([0,1].map(k=>.5*(2*b[k]+(d[k]-a[k])*t+(2*a[k]-5*b[k]+4*d[k]-e[k])*t*t+(3*b[k]-a[k]-3*d[k]+e[k])*t*t*t)))}o.push(P[P.length-1]);return o};
const sides=(s,wf)=>{const A=[],B=[];s.forEach((p,i)=>{const a=s[Math.max(0,i-1)],b=s[Math.min(s.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=wf(i/(s.length-1));A.push([p[0]-dy/l*w,p[1]+dx/l*w]);B.push([p[0]+dy/l*w,p[1]-dx/l*w])});return[A,B]};
const poly=pts=>{const p=new Path2D();pts.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();return p};
const rib=(s,wf)=>{const[A,B]=sides(s,wf);return poly([...A,...B.reverse()])};
const tl=(P,w,col=INK,o=1,raw)=>{x.save();x.globalAlpha*=o;x.fillStyle=col;x.fill(rib(raw?P:cat(P),t=>w/2*Math.pow(Math.sin(Math.PI*Math.min(.97,Math.max(.03,t))),.75)));x.restore()};
const grad=(a,b,st)=>{const g=x.createLinearGradient(...a,...b);st.forEach(([t,k])=>g.addColorStop(t,k));return g};
const inside=(p,f)=>{x.save();x.clip(p);f();x.restore()};
const blurred=(b,f)=>{x.save();x.filter=`blur(${b*K}px)`;f();x.restore()};
const off=(p,dx,dy,col,o=1,bl=0)=>{const q=new Path2D();q.rect(-5000,-5000,10000,10000);q.addPath(p,new DOMMatrix([1,0,0,1,dx,dy]));inside(p,()=>{x.globalAlpha*=o;x.fillStyle=col;if(bl)x.filter=`blur(${bl*K}px)`;x.fill(q,'evenodd')})};
const glow=(X,Y,r,col,o)=>{x.save();x.globalCompositeOperation='screen';const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=o;x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r);x.restore()};
// целлулоидная заливка: база, резкие тени, глубокие тени, контровой свет, линия
const cel=(d,base,{sh=[],shc='#0008',deep=[],dc='#0008',hi=[],hc='#fff',rim,rc='#ffb7a0',ro=.95,lw=2.6,lc=INK,extra}={})=>{const p=typeof d==='string'?D(d):d;x.fillStyle=base;x.fill(p);inside(p,()=>{x.fillStyle=shc;sh.forEach(s=>x.fill(D(s)));x.fillStyle=dc;deep.forEach(s=>x.fill(D(s)));x.fillStyle=hc;hi.forEach(s=>x.fill(D(s)));extra&&extra()});if(rim)off(p,...rim,rc,ro,.6);if(lw){x.strokeStyle=lc;x.lineWidth=lw;x.lineJoin='round';x.stroke(p)}return p};

/* ---------- ВОЛОСЫ: общая масса без контура у каждой пряди ---------- */
const prof=t=>t<.22?.62+.38*Math.sin(t/.22*Math.PI/2):Math.pow(Math.max(0,1-(t-.22)/.78),1.02);
function hair(list,C,{y0=-220,y1=240,fork=1,hl=.36,shine=1,lw=4.6}={}){
 const S=[];
 for(const [P,w,k={}] of list){const s=cat(P);S.push({s,w,k});
  if(fork&&w>24&&!k.nofork)for(const m of k.one?[k.one]:[-1,1]){const n=P.length,amt=rr(.32,.62)*w*m,cut=rr(-.1,.14);const Q=P.map(([a,b],i)=>{const f=Math.pow(i/(n-1),1.5);return[a+amt*f+m*w*.16*(i/(n-1)),b-(i==n-1?(b-P[n-2][1])*cut:0)]});S.push({s:cat(Q),w:w*rr(.42,.62),k:{...k,sub:1}})}}
 const paths=S.map(({s,w})=>rib(s,t=>w/2*prof(t)));
 x.strokeStyle=C.l;x.lineWidth=lw;x.lineJoin='round';paths.forEach(p=>x.stroke(p));
 const U=new Path2D();paths.forEach(p=>U.addPath(p));
 x.save();x.clip(U,'nonzero');
 x.fillStyle=grad([0,y0],[0,y1],[[0,C.b],[.55,C.b],[1,C.t]]);x.fillRect(-900,-900,1800,1900);
 S.forEach(({s,w,k})=>{// тень с одной стороны пряди, у корня и под соседней
  const sh=s.map(([a,b],i)=>[a+(C.side||1)*w*.24*prof(i/(s.length-1)),b]);x.fillStyle=C.s;x.globalAlpha=k.sub?.5:.85;x.fill(rib(sh.slice(s.length*.12|0),t=>w*.23*Math.pow(Math.sin(Math.PI*Math.min(1,.12+t*.88)),.8)));x.globalAlpha=1});
 S.forEach(({s,w,k})=>{if(k.sub)return;const n=s.length,a=rr(.0,.03);// нижние глубокие клинья
  x.fillStyle=C.d;x.globalAlpha=.55;const q=s.slice(n*(.62+a)|0).map(([a,b])=>[a+(C.side||1)*w*.12,b]);if(q.length>3)x.fill(rib(q,t=>w*.13*(1-t)));x.globalAlpha=1});
 if(shine)S.forEach(({s,w,k})=>{if(k.noshine)return;const n=s.length,h=(k.hl||hl)+rr(-.02,.02),L=(k.sub?.1:.2)*rr(.75,1.2);const q=s.slice(Math.max(0,(h-L*.45)*n)|0,(h+L*.55)*n|0);if(q.length<4)return;x.fillStyle=C.h;x.globalAlpha=k.sub?.4:.9;x.fill(rib(q,t=>w*.3*Math.pow(Math.sin(Math.PI*Math.pow(t,.75)),1.25)));if(0){x.fillStyle=C.hh;x.globalAlpha=.55;x.fill(rib(q.slice(q.length*.25|0,q.length*.72|0),t=>w*.13*Math.sin(Math.PI*t)))}x.globalAlpha=1});
 S.forEach(({s,w,k})=>{// внутренние линии: появляются к кончику
  const[A,B]=sides(s,t=>w/2*prof(t)),n=s.length;const c=(Z,f,o)=>{const q=Z.slice(f*n|0);if(q.length>4)tl(q,2.2,C.l,o,1)};c(A,k.sub?.5:rr(.24,.4),k.sub?.3:.75);c(B,k.sub?.55:rr(.3,.5),k.sub?.3:.7);
  if(w>30)for(let i=0;i<2;i++){const m=rr(-.3,.3);tl(s.slice(n*rr(.05,.4)|0,n*rr(.6,.95)|0).map(([a,b],j)=>[a+w*m*prof(j/n),b]),1.3,i?C.s:C.h,.7,1)}});
 S.forEach(({s,w,k})=>{if(!k.rim||k.sub&&!k.rs)return;const[A,B]=sides(s,t=>w/2*prof(t)-2.6);tl(k.rim>0?A:B,k.rw||4.5,C.rim,.95,1)});
 x.restore()}
const wisps=(root,arr,C)=>arr.forEach(([P,w])=>tl([root,...P],w,C.l,.9));

/* ---------- ГЛАЗ ---------- */
function eye(X,Y,w,h,o){const{c1,c2,c3,open=1,gx=0,gy=0,far=0,girl}=o;x.save();x.translate(X,Y);const a=w/2,t=-h*.56*open,b=h*.4;
 const E=D(`M ${-a} ${h*.06} C ${-a*.8} ${t*.9} ${-a*.1} ${t*1.38} ${a*.42} ${t*1.12} C ${a*.82} ${t*.9} ${a*.98} ${-h*.06} ${a*.92} ${h*.12} C ${a*.78} ${b*.9} ${a*.3} ${b*1.06} ${-a*.05} ${b} C ${-a*.55} ${b*.92} ${-a*.86} ${h*.24} ${-a} ${h*.06} Z`);
 x.fillStyle='#e9e4f2';x.fill(E);
 inside(E,()=>{const iw=w*(far?.345:.31),ih=h*.53;x.save();x.translate(gx,gy);const I=new Path2D();I.ellipse(0,0,iw,ih,0,0,7);x.fillStyle=c1;x.fill(I);
  inside(I,()=>{x.fillStyle=grad([0,-ih],[0,ih],[[0,c1],[.42,c2],[1,c3]]);x.beginPath();x.ellipse(0,ih*.1,iw*.86,ih*.88,0,0,7);x.fill();
   for(let i=0;i<26;i++){const q=i/26*TAU;x.strokeStyle=i%2?c3:c1;x.globalAlpha=i%2?.45:.4;x.lineWidth=1.3;x.beginPath();x.moveTo(Math.cos(q)*iw*.45,Math.sin(q)*ih*.45);x.lineTo(Math.cos(q)*iw*.84,Math.sin(q)*ih*.84);x.stroke()}
   x.globalAlpha=.85;x.fillStyle=c3;x.beginPath();x.ellipse(0,ih*.62,iw*.6,ih*.24,0,0,7);x.fill();x.globalAlpha=1;
   x.fillStyle='#120a1e';x.beginPath();x.ellipse(0,0,iw*.4,ih*.42,0,0,7);x.fill();
   // отражение салюта в глазу
   for(let i=0;i<14;i++){const q=i/14*TAU,r0=iw*.16,r1=iw*(i%2?.5:.36);x.strokeStyle=i%2?'#ffd8a8':'#ff9fb8';x.lineWidth=1.5;x.globalAlpha=.95;x.beginPath();x.moveTo(iw*.32+Math.cos(q)*r0,ih*.2+Math.sin(q)*r0);x.lineTo(iw*.32+Math.cos(q)*r1,ih*.2+Math.sin(q)*r1);x.stroke()}x.globalAlpha=1});
  x.strokeStyle=c1;x.lineWidth=2.6;x.stroke(I);x.restore();
  x.fillStyle='#4b3468';x.globalAlpha=.5;x.fill(D(`M ${-a*1.1} ${-h} H ${a*1.1} V ${t*.35} Q ${a*.2} ${t*.72} ${-a*1.1} ${t*.02} Z`));x.globalAlpha=1;
  x.fillStyle='#fff';x.beginPath();x.ellipse(gx-w*.115,gy-h*.2,w*.075,h*.115,.35,0,7);x.fill();x.beginPath();x.arc(gx+w*.1,gy+h*.27,w*.03,0,7);x.fill()});
 // верхнее веко
 const g=girl?1:.78;x.fillStyle=INK;x.fill(D(`M ${-a*1.12} ${h*.14} C ${-a*.92} ${t*1.05} ${-a*.12} ${t*(1.38+.3*g)} ${a*.44} ${t*(1.12+.26*g)} C ${a*.86} ${t*1.02} ${a*1.03} ${-h*.1} ${a*.95} ${h*.06} C ${a*.8} ${t*.72} ${a*.5} ${t*1.04} ${a*.2} ${t*1.14} C ${-a*.3} ${t*1.22} ${-a*.82} ${t*.72} ${-a*1.12} ${h*.14} Z`));
 if(girl&&!far){x.fillStyle=INK;x.fill(D(`M ${-a*.98} ${h*.12} C ${-a*.9} ${t*.6} ${-a*.5} ${t*1.1} ${-a*.05} ${t*1.3} L ${-a*.05} ${t*1.56} C ${-a*.5} ${t*1.56} ${-a*.8} ${t*1.25} ${-a*.96} ${t*.86} Q ${-a*1.12} ${t*1.04} ${-a*1.36} ${t*1.06} Q ${-a*1.16} ${t*.84} ${-a*1.06} ${t*.5} Q ${-a*1.24} ${t*.56} ${-a*1.46} ${t*.46} Q ${-a*1.2} ${t*.24} ${-a*1.1} ${h*.04} Z`))}
 if(girl){const L=far?[[a*.8,t*.75,a*1.12,t*1.2],[a*.9,t*.4,a*1.24,t*.74]]:[];L.forEach(([p,q,r,s])=>{x.fillStyle=INK;x.beginPath();x.moveTo(p-3,q+5);x.quadraticCurveTo((p+r)/2,(q+s)/2+4,r,s);x.quadraticCurveTo((p+r)/2+5,(q+s)/2-4,p+6,q-5);x.fill()})}
 tl([[-a*.7,h*.33],[-a*.2,b+1.5],[a*.4,b*1.02]],2.4,'#6d3350');for(const i of girl?[0,1,2]:[])tl([[-a*(.62-i*.14),h*.33+i*2.5],[-a*(.72-i*.14),h*.44+i*2.5]],2,'#6d3350');
 tl([[-a*.86,t*1.12],[-a*.1,t*1.78],[a*.7,t*1.42]],2.2,'#8a4a62',.95);x.restore()}

/* ---------- ГОЛОВА 3/4 ---------- */
const FACE=D('M 106 -90 C 112 -52 107 -26 104 -4 C 103 8 112 20 110 40 C 108 66 94 96 68 124 C 56 137 44 142 30 137 C 0 126 -46 102 -74 68 C -90 42 -98 0 -104 -60 C -100 -150 80 -160 106 -90 Z');
function head(o){x.save();x.translate(o.x,o.y);x.rotate(o.rot*Math.PI/180);x.scale((o.m||1)*o.s,o.s);
 x.fillStyle=o.sk;x.fill(FACE);
 inside(FACE,()=>{blurred(12,()=>{x.fillStyle='#ff5c74';x.globalAlpha=o.bl;for(const[a,b,r]of[[-14,74,34],[90,68,20]]){x.beginPath();x.ellipse(a,b,r,15,-.05,0,7);x.fill()}});
  x.fillStyle=o.ss;o.shade.forEach(s=>x.fill(D(s)));
  blurred(5,()=>{x.fillStyle=o.sl;x.globalAlpha=.55;x.fill(D('M 60 -30 L 78 40 L 66 56 L 50 30 Z'))});
  if(o.girl)for(let i=0;i<4;i++)tl([[-28+i*8.5,79],[-23+i*8.5,69]],1.9,'#d8506a',.75);
  for(const[a,b]of o.girl?[[20,64],[96,58]]:[]){x.fillStyle='#fff';x.globalAlpha=.6;x.beginPath();x.ellipse(a-34,b+2,3.4,1.8,-.3,0,7);x.fill();x.globalAlpha=1}});
 if(o.rim)off(FACE,...o.rim,o.rc,.95,.8);
 tl([[106,-56],[104,-4],[111,32],[98,86],[68,124],[42,139],[14,131],[-40,104],[-76,66]],3.6);
 if(o.ear){cel('M -84 -8 C -108 -30 -124 -4 -113 26 C -106 50 -90 62 -78 50 Z',o.ss,{lw:2.4});tl([[-107,2],[-95,6],[-92,20],[-98,34]],2.4,'#7c3a56')}
 eye(-8,26,o.ew,o.eh,o.eye);eye(78,25,o.ew*.66,o.eh*.97,{...o.eye,far:1,gx:o.eye.gx*.6});
 x.fillStyle=o.ss;x.fill(D('M 70 56 L 79 70 L 66 75 L 60 70 Z'));tl([[72,60],[79,70],[69,75]],2.4,'#7c2f4a');
 o.mouth();o.hair();x.restore()}

/* ================= ФОН ================= */
x.fillStyle=grad([0,0],[0,H],[[0,'#0a0d2b'],[.3,'#152454'],[.55,'#2a4a78'],[.72,'#4a6f92'],[1,'#0f1a3c']]);x.fillRect(0,0,W,H);
for(let i=0;i<150;i++){x.fillStyle='#dfe9ff';x.globalAlpha=rr(.2,.9);x.beginPath();x.arc(rr(0,W),rr(0,900),rr(.6,1.9),0,7);x.fill()}x.globalAlpha=1;
// облака с подсветкой салютом
function cloud(cx,cy,w,h,c1,c2,o){for(let i=0;i<46;i++){const q=rnd(),X=cx+(q-.5)*w+rr(-10,10),top=Math.sin(q*Math.PI)*h,Y=cy-rnd()*top,r=rr(18,52)*(.5+Math.sin(q*Math.PI)*.7);const g=x.createRadialGradient(X-r*.35,Y-r*.5,r*.1,X,Y,r);g.addColorStop(0,c1);g.addColorStop(.7,c2);g.addColorStop(1,'rgba(20,34,80,0)');x.globalAlpha=o;x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,7);x.fill()}x.globalAlpha=1}
blurred(4,()=>{cloud(60,980,620,220,'#b98cb8','#40558c',.55);cloud(960,900,640,200,'#7d86bd','#33497e',.5);cloud(420,1080,900,170,'#c890a8','#40598c',.5)});
// салюты
function fw(X,Y,R,cols,n,o=1){glow(X,Y,R*1.7,cols[0],.55*o);x.save();x.globalCompositeOperation='screen';for(let i=0;i<n;i++){const q=i/n*TAU+rr(-.05,.05),v=R*(i%3==0?rr(.5,.75):rr(.86,1.04)),c=cols[i%cols.length],pts=[];for(let j=0;j<=18;j++){const t=j/18,e=1-Math.pow(1-t,2.1);pts.push([X+Math.cos(q)*v*e,Y+Math.sin(q)*v*e+R*.2*t*t])}
  for(let j=3;j<18;j++){x.strokeStyle=j>13?'#fff4dc':c;x.globalAlpha=o*Math.pow(j/18,1.5);x.lineWidth=1+3*(j/18);x.lineCap='round';x.beginPath();x.moveTo(...pts[j]);x.lineTo(...pts[j+1]);x.stroke()}
  const e=pts[18];x.globalAlpha=o;x.fillStyle='#fff';x.beginPath();x.arc(e[0],e[1],3.2,0,7);x.fill();for(let k=0;k<3;k++){x.fillStyle=c;x.globalAlpha=o*.8;x.beginPath();x.arc(e[0]+rr(-14,14),e[1]+rr(-6,24),rr(.8,2.2),0,7);x.fill()}}x.restore();glow(X,Y,R*.5,'#ffe9c8',.8*o)}
fw(250,360,300,['#ff7f8e','#ffb06a','#ff5f9e'],64);fw(940,190,170,['#6fd8e6','#8fb0ff'],42,.75);fw(70,800,120,['#ffd27a','#fff0b8'],34,.7);
// город и река
for(let l=0;l<3;l++)blurred(3.4-l,()=>{x.fillStyle=['#2b4474','#1c2f5c','#101d42'][l];let X=-20;while(X<W+20){const w=rr(36,104),h=rr(60,250)-l*36;const y=1330+l*36-h;x.fillStyle=['#2b4474','#1c2f5c','#101d42'][l];x.fillRect(X,y,w,h+60);for(let a=8;a<w-8;a+=13)for(let b=10;b<h;b+=17)if(rnd()<.34){x.fillStyle=['#ffd58a','#ffb09a','#a8e4f0'][rnd()*3|0];x.globalAlpha=.85;x.fillRect(X+a,y+b,5,7);x.globalAlpha=1}X+=w+rr(-4,12)}});
x.fillStyle=grad([0,1420],[0,1920],[[0,'#26406c'],[1,'#0b1434']]);x.fillRect(0,1424,W,500);
for(let i=0;i<150;i++){x.fillStyle=['#ff8fa0','#ffc98a','#7fc8dc'][rnd()*3|0];x.globalAlpha=rr(.15,.6);x.beginPath();x.ellipse(rr(0,W),rr(1428,1920),rr(8,46),rr(1,3),0,0,7);x.fill()}x.globalAlpha=1;

/* ================= КАЙ: корпус ================= */
const T=(X,Y,s,ox,oy,f)=>{x.save();x.translate(X,Y);x.scale(s,s);x.translate(-ox,-oy);f();x.restore()};
const SKH='#f9cbb6',SKS='#b77a92',RIM='#ffb49c';
const BLK={b:'#1d2547',t:'#241d44',s:'#121633',d:'#0b0d24',h:'#4d679f',hh:'#8fb4dc',l:'#070816',rim:'#ffab98',side:-1},STR={b:'#d6def2',t:'#a6b0da',s:'#98a4d0',d:'#7480b4',h:'#fff',hh:'#fff',l:'#2a2c58',rim:'#ffd6c4',side:-1};
T(745,610,1.37,712,598,()=>{
 hair([[[[790,540],[848,650],[866,730],[904,790]],52],[[[770,560],[830,670],[846,750],[866,816]],50],[[[760,580],[812,690],[826,760],[830,826]],46]],BLK,{y0:500,y1:830,shine:0});
 cel('M 668 700 C 668 790 650 830 620 870 L 760 990 L 900 860 C 846 820 826 770 822 640 Z',SKH,{shc:SKS,sh:['M 640 690 L 690 728 Q 716 742 748 772 C 770 830 790 860 830 900 L 900 880 L 860 640 L 640 640Z'],rim:[4,2],rc:RIM});
 tl([[700,792],[716,840],[732,892]],2.6,'#7c3a56');tl([[668,868],[700,880],[722,900]],2.4,'#7c3a56',.8);
 // рубашка
 cel('M 640 850 C 600 1000 590 1300 600 1960 L 960 1960 L 930 860 L 850 830 Q 790 900 742 950 Q 690 910 664 838 Z','#c9d2ec',{shc:'#8490c2',sh:['M 790 900 Q 820 1040 800 1180 L 830 1250 L 806 1400 L 836 1600 V 1960 H 980 V 840Z','M 742 950 L 690 1080 L 712 1090 L 676 1210 L 720 1110 L 746 1010Z','M 600 1290 Q 680 1260 742 1300 Q 680 1290 610 1340Z'],dc:'#5f6aa2',deep:['M 868 860 Q 880 1100 858 1300 L 880 1960 H 980 V 840Z']});
 tl([[742,960],[737,1200],[744,1560]],2.4,'#4d5790');for(const Y of [1180,1330]){x.fillStyle='#eef1fb';x.strokeStyle='#4d5790';x.lineWidth=1.8;x.beginPath();x.arc(755,Y,7,0,7);x.fill();x.stroke()}
 // пиджак
 const J={shc:'#141735',dc:'#0b0c22',hc:'#39457c'};
 cel('M 850 822 C 960 850 1070 890 1110 960 L 1120 1960 L 850 1960 C 880 1500 900 1200 850 822Z','#252c58',{...J,sh:['M 930 860 C 960 960 930 1060 960 1160 C 980 1240 940 1330 960 1430 L 1000 1600 H 1140 V 900Z','M 880 1120 L 930 1180 L 896 1196 L 920 1300 L 876 1240Z'],deep:['M 1010 900 C 1030 1040 990 1120 1020 1250 C 1040 1360 1000 1440 1030 1600 H 1140 V 880Z'],hi:['M 900 858 Q 930 880 944 930 Q 916 880 884 862Z']});
 cel('M 842 806 C 900 830 930 880 940 940 L 902 965 L 925 1000 L 868 1280 C 880 1100 868 950 836 850Z','#303970',{...J,sh:['M 880 830 C 916 880 910 930 880 960 L 900 1000 L 862 1290 L 960 1200 L 960 860Z']});
 cel('M 664 826 C 560 860 470 900 440 1000 L 400 1960 L 640 1960 C 600 1500 600 1150 650 860Z','#2b3365',{...J,sh:['M 560 900 C 520 1000 560 1060 520 1150 C 500 1230 540 1290 510 1400 L 540 1600 H 660 L 610 1000Z','M 470 1010 Q 500 1060 486 1130 L 470 1090Z'],rim:[8,6],rc:RIM});
 cel('M 668 810 C 620 840 590 880 578 940 L 612 960 L 594 996 L 640 1270 C 632 1090 640 940 676 860Z','#39427c',{...J,sh:['M 650 840 C 610 900 640 930 630 970 L 616 1010 L 644 1280 L 690 1000Z'],rim:[5,5],rc:RIM});
 cel('M 664 792 L 742 948 L 676 985 Q 640 910 640 846Z','#eef0fb',{shc:'#98a3d0',sh:['M 664 792 L 742 948 L 716 962 Q 680 880 656 830Z'],rim:[4,2],rc:RIM});
 cel('M 846 780 L 742 948 L 830 990 Q 874 900 872 836Z','#b3bde0',{shc:'#7681b6',sh:['M 846 780 L 742 948 L 770 962 Q 820 880 858 830Z']});
 x.fillStyle='#ffd58a';x.strokeStyle=INK;x.lineWidth=2;x.beginPath();x.arc(908,916,6,0,7);x.fill();x.stroke();
});
// лицо Кая
head({x:745,y:610,rot:-11,s:1.75,m:-1,sk:SKH,ss:SKS,sl:'#ffe0cc',bl:.3,ear:1,rim:[-5,1],rc:'#ffd2b4',ew:62,eh:48,
 eye:{c1:'#10244e',c2:'#2f86b4',c3:'#a4f0f2',open:.68,gx:4,gy:5},
 shade:['M -120 -170 H 130 V -34 L 112 -6 L 100 -26 L 88 2 L 70 -22 L 54 6 L 34 -18 L 22 10 L -2 -16 L -26 8 L -42 -10 L -50 40 C -48 74 -20 104 26 142 L -120 150 Z'],
 mouth(){tl([[-42,-20],[-14,-33],[20,-24]],6,BLK.l);tl([[60,-25],[80,-34],[100,-24]],4.6,BLK.l);
  tl([[36,103],[54,107],[74,101],[81,95]],3.6,'#6a1f3c');tl([[50,117],[62,117]],2.2,'#9c5064',.8);
  x.save();x.translate(-26,80);x.rotate(-.35);cel('M -21 -8 H 21 Q 27 0 21 8 H -21 Q -27 0 -21 -8Z','#e8c8a4',{lw:2,shc:'#b98d88',sh:['M -30 2 H 30 V 12 H -30Z']});x.fillStyle='#c79a7c';x.fillRect(-7,-6,14,12);for(const i of[-15,-12,12,15]){x.fillStyle='#a67870';x.beginPath();x.arc(i,0,1.1,0,7);x.fill()}x.restore()},
 hair(){sd=31;const q=[-8,-206];
  x.fillStyle=BLK.s;x.fill(D('M 108 -80 C 116 -190 20 -214 -30 -210 C -110 -200 -150 -90 -110 6 L -88 -30 Q -60 -96 0 -112 Q 60 -116 108 -80Z'));
  hair([[[q,[-36,-216],[-92,-206],[-146,-172],[-178,-132]],46],[[q,[-68,-196],[-138,-154],[-176,-84],[-196,-30]],54],[[q,[-76,-178],[-150,-116],[-160,-26],[-176,34]],56],[[q,[-90,-160],[-136,-80],[-132,14],[-146,84]],56],[[q,[-60,-170],[-112,-90],[-112,0],[-108,72]],50]],BLK,{y0:-220,y1:120,hl:.4});
  hair([[[q,[32,-214],[78,-200],[124,-160],[150,-104]],46,{rim:-1,rs:0}],[[q,[52,-196],[112,-150],[138,-76],[134,-4]],50,{rim:-1}],[[q,[-54,-150],[-86,-80],[-82,-16],[-72,44]],42],[[q,[48,-172],[98,-112],[120,-50],[118,10]],42,{rim:-1,rw:3.6}],[[q,[36,-164],[80,-104],[102,-50],[100,-6]],42,{one:1}]],BLK,{y0:-220,y1:60,hl:.42});
  hair([[[q,[20,-160],[50,-104],[62,-48],[46,0]],46,{one:-1}],[[q,[-10,-158],[-20,-104],[-10,-52],[10,-14]],44,{one:1}],[[q,[-30,-152],[-58,-96],[-60,-40],[-44,2]],46,{one:-1}]],BLK,{y0:-220,y1:50,hl:.44});
  hair([[[q,[6,-156],[20,-100],[34,-44],[30,8]],24]],STR,{y0:-200,y1:40,hl:.45,fork:0});
  hair([[[[12,-206],[-14,-224],[-50,-232],[-84,-222]],24]],BLK,{y0:-300,y1:0,shine:0,fork:0,lw:3});
  wisps(q,[[[[-110,-190],[-184,-120],[-212,-60]],2.6],[[[90,-196],[146,-130],[156,-50]],2.6]],BLK)}});
x.strokeStyle='#ffe2ae';x.lineWidth=5;x.beginPath();x.arc(938,690,13,0,7);x.stroke();x.strokeStyle='#8a5a50';x.lineWidth=1.6;x.beginPath();x.arc(938,690,16,0,7);x.stroke();
glow(560,560,330,'#ff8f7e',.22);

/* ================= РИЯ ================= */
const SIL={b:'#c3c9e8',t:'#9a94cc',s:'#8d92c6',d:'#6b69a6',h:'#eef3ff',hh:'#fff',l:'#352c5e',rim:'#ffd0bb',side:1},RED={b:'#a81f45',t:'#6a1038',s:'#74123a',d:'#4e0a2c',h:'#e8506a',hh:'#ff9a9a',l:'#2c0720',rim:'#ffb49c',side:1};
const SR='#ffd8c8',SRS='#bd7f98';
x.save();x.translate(400,1130);x.rotate(-13*Math.PI/180);x.scale(1.75,1.75);sd=77;
hair([[[[-40,-130],[-140,-30],[-150,90],[-210,230],[-250,330]],72],[[[-40,-130],[-120,-10],[-120,130],[-160,280],[-210,400]],72],[[[-30,-130],[-90,0],[-80,150],[-110,300],[-140,430]],66]],RED,{y0:-100,y1:400,hl:.55});
hair([[[[-20,-190],[-130,-130],[-168,0],[-200,140],[-280,250]],62,{rim:1}],[[[-20,-190],[-120,-110],[-150,30],[-176,170],[-240,300]],64],[[[-20,-180],[-104,-90],[-130,60],[-140,200],[-190,350]],62],[[[-20,-170],[-84,-70],[-104,90],[-110,230],[-150,390]],54]],SIL,{y0:-180,y1:360,hl:.44});
hair([[[[60,-120],[124,-10],[130,80],[140,150],[128,210]],40]],RED,{y0:-120,y1:200,hl:.5});x.restore();
T(400,1130,1.41,352,905,()=>{
 cel('M 330 1040 C 334 1120 310 1160 270 1200 L 420 1290 L 520 1190 C 470 1160 456 1120 452 1060 Z',SR,{shc:SRS,sh:['M 300 1000 H 470 V 1062 L 452 1094 Q 410 1130 366 1106 Q 350 1160 318 1190 L 270 1210Z'],rim:[-4,2],rc:'#ffdcc4'});
 tl([[352,1206],[384,1214],[404,1226]],2.4,'#7c3a56');tl([[424,1226],[452,1206],[480,1198]],2.4,'#7c3a56');
 cel('M 322 1118 Q 390 1168 463 1120 L 468 1142 Q 392 1192 312 1141Z','#17132c',{lw:2,hc:'#4c4a7c',hi:['M 400 1150 Q 440 1144 464 1124 L 465 1131 Q 440 1152 402 1158Z']});
 x.strokeStyle='#ffe2ae';x.lineWidth=2.6;x.beginPath();x.arc(398,1174,7,0,7);x.stroke();x.fillStyle='#ffd58a';x.fill(D('M 398 1181 l 7 11 l -7 13 l -7 -13Z'));x.strokeStyle=INK;x.lineWidth=1.4;x.stroke(D('M 398 1181 l 7 11 l -7 13 l -7 -13Z'));
 cel('M 262 1196 Q 390 1300 528 1186 L 590 1960 H 200 Z','#d3d5ec',{shc:'#9196c6',sh:['M 240 1190 L 330 1250 Q 320 1330 350 1440 L 330 1700 H 200Z','M 390 1262 Q 420 1330 400 1420 L 384 1350Z','M 470 1230 Q 470 1320 440 1400 L 456 1320Z']});tl([[266,1206],[390,1312],[524,1196]],3,'#6e6ba8');
 const J={shc:'#7a1440',dc:'#4a0c30',hc:'#e85a74'};
 cel('M 500 1172 C 590 1196 640 1240 654 1330 C 668 1500 660 1750 670 1960 H 500 C 530 1700 520 1400 476 1236 Z','#b3264e',{...J,sh:['M 540 1180 C 570 1260 540 1330 570 1420 L 590 1700 H 480 V 1200Z']});
 cel('M 292 1172 C 190 1200 110 1240 92 1350 C 60 1560 40 1780 36 1960 H 330 C 300 1700 290 1440 318 1240 Z','#a82049',{...J,sh:['M 230 1210 C 200 1280 250 1330 230 1420 L 330 1700 V 1200Z'],rim:[6,6],rc:RIM});
 for(const s of ['M 288 1168 C 262 1190 256 1230 276 1262 C 296 1320 292 1500 312 1700 L 336 1698 C 318 1480 336 1330 330 1258 C 318 1230 308 1200 318 1184Z','M 498 1168 C 530 1196 530 1226 512 1256 C 530 1400 540 1560 528 1720 L 506 1720 C 512 1520 500 1380 482 1262 C 494 1230 492 1200 480 1184Z'])cel(s,'#1c1a38',{lw:2.4,hc:'#45477c',extra(){for(let i=0;i<30;i++){tl([[250,1190+i*13],[340,1186+i*13]],2,'#3a3a6a',.7);tl([[470,1186+i*13],[540,1190+i*13]],2,'#3a3a6a',.7)}}});
});
// галстук
const tie=(d,st,o={})=>cel(d,'#2c6f9c',{shc:'#1a4470',rc:'#ffc2a8',rim:[4,2],...o,extra(){for(let i=-4;i<34;i++)tl([[560,1040+i*34],[900,960+i*34]],9,'#8fd0e4',.75);o.ov&&(x.fillStyle='#132c5899',x.fill(D(o.ov)))}});
tie('M 752 1118 L 822 1104 C 836 1230 832 1360 822 1500 L 742 1500 C 760 1370 758 1240 752 1118Z',0,{ov:'M 790 1100 L 830 1100 L 840 1500 L 790 1500 Q 806 1300 790 1100Z'});
tie('M 742 1072 L 818 1062 L 830 1112 L 756 1134 Z');
tie('M 760 1600 C 786 1700 776 1800 760 1930 H 846 C 854 1800 846 1700 824 1590Z',0,{ov:'M 760 1600 L 830 1590 L 836 1680 L 770 1690Z'});
// лицо Рии
head({x:400,y:1130,rot:-13,s:1.75,girl:1,sk:SR,ss:SRS,sl:'#ffe6d8',bl:.55,rim:[-3.5,1],rc:'#ffdcc4',ew:68,eh:60,
 eye:{girl:1,c1:'#4c0b2c',c2:'#cf3350',c3:'#ffbf7c',open:.84,gx:5,gy:-4},
 shade:['M -120 -170 H 130 V -30 L 114 -4 L 102 -24 L 90 2 L 74 -22 L 56 4 L 38 -20 L 20 8 L -2 -16 L -28 10 L -46 -4 L -60 60 L -58 78 L -110 60 Z','M -80 60 C -40 100 10 122 40 128 L 60 128 L 30 150 L -100 100Z'],
 mouth(){tl([[-40,-16],[-10,-31],[22,-26]],4.6,'#5d5690');tl([[62,-27],[82,-35],[101,-25]],3.8,'#5d5690');
  const M=D('M 44 100 Q 62 103 79 94 Q 76 110 63 112 Q 50 112 44 100Z');x.fillStyle='#6e1836';x.fill(M);inside(M,()=>{x.fillStyle='#e8667c';x.beginPath();x.ellipse(64,113,12,6,0,0,7);x.fill();x.fillStyle='#fff';x.fill(D('M 48 100 Q 63 104 76 96 L 74 100 Q 62 107 51 104Z'))});tl([[41,98],[62,103],[82,92]],3,'#5a1430');tl([[54,119],[68,118]],2.4,'#c06a80',.8);x.fillStyle='#5a2440';x.beginPath();x.arc(10,58,2.2,0,7);x.fill()},
 hair(){sd=53;const q=[32,-200];
  x.fillStyle=SIL.s;x.fill(D('M 108 -80 C 118 -170 74 -200 30 -200 C -20 -200 -80 -180 -112 -130 C -145 -70 -128 40 -110 70 L -88 0 Q -66 -84 0 -112 Q 60 -118 108 -80Z'));
  hair([[[q,[-34,-206],[-104,-160],[-142,-60],[-138,60],[-176,160]],66,{rim:1,rw:5}],[[q,[-40,-186],[-116,-110],[-128,10],[-116,120],[-158,230]],64],[[q,[-20,-170],[-92,-100],[-106,20],[-90,130],[-120,260]],54],[[q,[-10,-160],[-70,-90],[-86,10],[-72,100],[-90,190]],44]],SIL,{y0:-200,y1:240,hl:.34});
  hair([[[q,[84,-176],[126,-110],[134,-10],[122,80],[132,150]],32]],SIL,{y0:-200,y1:160,hl:.36});
  hair([[[q,[74,-162],[110,-108],[122,-50],[116,4]],38,{one:1}],[[q,[-10,-154],[-58,-94],[-74,-30],[-66,22]],44,{one:-1}],[[q,[62,-154],[94,-100],[104,-50],[96,-10]],40,{one:1}]],SIL,{y0:-200,y1:60,hl:.42});
  hair([[[q,[10,-146],[-26,-94],[-38,-44],[-26,-4]],46,{one:-1}],[[q,[50,-146],[70,-94],[74,-48],[64,-10]],40,{one:-1}],[[q,[32,-142],[22,-94],[22,-44],[34,2]],42,{one:1}]],SIL,{y0:-200,y1:50,hl:.42});
  hair([[[[2,-198],[36,-222],[74,-228],[106,-208]],17]],SIL,{y0:-240,y1:-100,shine:0,fork:0});
  wisps(q,[[[[-120,-170],[-170,-60],[-188,60]],2.4],[[[110,-150],[146,-60],[150,40]],2.4]],SIL);
  x.save();x.translate(-54,-66);x.rotate(.3);cel('M -6 -26 L 16 -26 L 6 -6 L 20 -6 L -12 30 L -3 4 L -18 4Z','#ffcf5e',{lw:2.4,shc:'#d8883e',sh:['M 16 -26 L 6 -6 L 20 -6 L -12 30 L -4 6 L 4 -4 L -2 -4 L 8 -26Z']});x.restore()}});

/* ================= РУКА ================= */
T(782,1550,1.4,645,1190,()=>{
 cel('M 118 1290 C 170 1220 270 1270 306 1360 C 350 1450 410 1500 452 1510 C 490 1440 530 1360 566 1290 L 668 1334 C 640 1450 590 1590 530 1668 C 480 1720 400 1712 330 1660 C 220 1580 130 1460 118 1290Z','#c02c52',{shc:'#7a1440',dc:'#4a0c30',hc:'#ee6a80',sh:['M 118 1290 C 130 1460 220 1580 330 1660 L 400 1720 L 470 1700 C 400 1620 330 1590 280 1500 C 230 1420 190 1360 180 1270Z','M 452 1510 C 500 1430 540 1360 580 1296 L 610 1308 C 590 1370 560 1400 566 1450 C 540 1480 520 1520 470 1560Z'],deep:['M 452 1510 C 480 1480 500 1440 520 1400 C 516 1450 490 1510 456 1540Z'],hi:['M 640 1330 C 625 1400 606 1460 586 1510 C 600 1450 610 1390 618 1326Z'],rim:[5,6],rc:RIM});
 cel('M 556 1268 Q 620 1290 680 1318 L 662 1366 Q 600 1330 540 1314Z','#1c1a38',{lw:2.4,rim:[4,2],rc:RIM,extra(){for(let i=0;i<13;i++)tl([[564+i*9,1268+i*4],[548+i*9,1320+i*4]],2.4,'#4a4c84')}});
 // кисть: тыл, пальцы сжали галстук, большой палец поверх
 cel('M 584 1282 C 574 1236 574 1180 600 1142 L 690 1152 C 706 1210 694 1270 666 1318Z',SR,{shc:SRS,sh:['M 584 1290 L 670 1320 L 700 1200 L 690 1250 Q 640 1262 600 1240Z'],lw:2.4});
 [[600,1136,90,-3],[606,1166,96,0],[605,1196,91,3],[598,1224,79,7]].forEach(([X,Y,w,r],i)=>{x.save();x.translate(X,Y);x.rotate(r*Math.PI/180);cel(`M ${w-12} -15 C ${w+3} -14 ${w+7} 4 ${w-4} 13 C ${w-12} 18 ${w*.6} 15 8 15 C -9 13 -10 -12 7 -15 C ${w*.35} -18 ${w*.6} -13 ${w-12} -15Z`,SR,{shc:SRS,sh:[`M -10 6 Q ${w*.5} 5 ${w+8} 2 V 20 H -10Z`],lw:2.3,rim:[3,3],rc:'#ffe0cc'});tl([[w*.58,-11],[w*.62,-3],[w*.59,5]],1.9,'#a35570',.8);x.restore()});
 cel('M 584 1276 C 562 1230 560 1172 582 1122 C 590 1104 612 1106 613 1126 C 610 1160 612 1200 630 1236 C 626 1262 606 1280 584 1276Z',SR,{lw:0,shc:SRS,sh:['M 606 1110 C 600 1160 600 1210 626 1250 L 640 1230 L 620 1110Z']});tl([[588,1282],[565,1220],[567,1160],[583,1121],[598,1108],[613,1124],[611,1168],[629,1234]],3.4);
 cel('M 587 1121 Q 597 1108 607 1118 Q 610 1132 602 1143 Q 590 1145 585 1136 Z','#b3264e',{lw:1.6,hc:'#ff9aa8',hi:['M 590 1122 q 4 -6 8 -6 l -4 16 l -4 0Z']});
});

/* ================= СВЕТ И ПОСТ ================= */
for(let i=0;i<46;i++){const X=rr(0,W),Y=rr(100,1900);if(Math.hypot(X-660,Y-640)<230||Math.hypot(X-450,Y-1160)<230)continue;const r=rr(1.4,4),c=['#ffb07a','#ff8fa0','#ffe0a8'][i%3];glow(X,Y,r*6,c,.8);x.fillStyle='#fff0d8';x.beginPath();x.arc(X,Y,r*.6,0,7);x.fill()}
// лепестки перед камерой
for(const[X,Y,r,s]of[[70,1560,.5,2.6],[980,1360,-.8,2],[130,620,1.2,1.3],[1010,980,.3,1.4],[60,1240,2,1.2]])blurred(s*2.2,()=>{x.translate(X,Y);x.rotate(r);x.scale(s,s);x.fillStyle='#ffb3c4';x.globalAlpha=.75;x.fill(D('M 0 -18 C 18 -14 20 10 0 20 C -18 8 -16 -12 0 -18Z'))});
const buf=document.createElement('canvas');buf.width=W/2;buf.height=H/2;const bx=buf.getContext('2d',{willReadFrequently:true});bx.filter='brightness(.72) contrast(1.9) blur(11px)';bx.drawImage(cv,0,0,W/2,H/2);
x.save();x.globalCompositeOperation='screen';x.globalAlpha=.34;x.drawImage(buf,0,0,W,H);x.restore();
glow(230,380,900,'#ff7f86',.2);
x.save();x.globalCompositeOperation='soft-light';x.fillStyle=grad([0,0],[W,H],[[0,'#ff9f90'],[.5,'#8a86c8'],[1,'#1c4a8c']]);x.globalAlpha=.3;x.fillRect(0,0,W,H);x.restore();
x.save();x.globalCompositeOperation='multiply';const vg=x.createRadialGradient(520,900,560,540,960,1240);vg.addColorStop(0,'#fff');vg.addColorStop(1,'#7478ac');x.fillStyle=vg;x.fillRect(0,0,W,H);x.restore();
const nz=document.createElement('canvas');nz.width=nz.height=256;const nc=nz.getContext('2d'),im=nc.createImageData(256,256);for(let i=0;i<im.data.length;i+=4){const v=rnd()*255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}nc.putImageData(im,0,0);x.save();x.globalCompositeOperation='overlay';x.globalAlpha=.06;x.fillStyle=x.createPattern(nz,'repeat');x.fillRect(0,0,W,H);x.restore();
