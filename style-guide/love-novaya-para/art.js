const c=document.querySelector('canvas'),W=1080,HH=1920,K=c.width/W;let x=c.getContext('2d',{willReadFrequently:true});x.scale(K,K);
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
const INK='#2b1830';
const cat=(P,n=14)=>{const o=[],q=[P[0],...P,P[P.length-1]];for(let i=1;i<q.length-2;i++)for(let j=0;j<n;j++){const t=j/n,[a,b,d,e]=[q[i-1],q[i],q[i+1],q[i+2]];o.push([0,1].map(k=>.5*(2*b[k]+(d[k]-a[k])*t+(2*a[k]-5*b[k]+4*d[k]-e[k])*t*t+(3*b[k]-a[k]-3*d[k]+e[k])*t*t*t)))}o.push(P[P.length-1]);return o};
const ribbon=(P,wf)=>{const s=cat(P),A=[],B=[];s.forEach((p,i)=>{const a=s[Math.max(0,i-1)],b=s[Math.min(s.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=wf(i/(s.length-1));A.push([p[0]-dy/l*w,p[1]+dx/l*w]);B.push([p[0]+dy/l*w,p[1]-dx/l*w])});return[A,B]};
const poly=(pts)=>{const p=new Path2D();pts.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();return p};
const tl=(P,w,col=INK,o=1)=>{const[A,B]=ribbon(P,t=>w/2*Math.pow(Math.sin(Math.PI*Math.min(.97,Math.max(.03,t))),.7));x.save();x.globalAlpha*=o;x.fillStyle=col;x.fill(poly([...A,...B.reverse()]));x.restore()};
const grad=(a,b,st)=>{const g=x.createLinearGradient(...a,...b);st.forEach(([t,k])=>g.addColorStop(t,k));return g};
const D=s=>new Path2D(s);
const inside=(p,f)=>{x.save();x.clip(p);f();x.restore()};
const off=(p,dx,dy,col,o=1,bl=0)=>{const q=new Path2D();q.rect(-4000,-4000,8000,8000);q.addPath(p,new DOMMatrix([1,0,0,1,dx,dy]));inside(p,()=>{x.globalAlpha=o;x.fillStyle=col;if(bl)x.filter=`blur(${bl*K}px)`;x.fill(q,'evenodd')})};
const shape=(p,fill,{rim=[-7,6],rc='#ffc58a',ro=.9,sh,so=.5,lw=3,extra}={})=>{x.fillStyle=fill;x.fill(p);if(sh)off(p,...sh,'#3a1a4a',so,10);if(extra)inside(p,extra);if(rim)off(p,...rim,rc,ro,.7);x.strokeStyle=INK;x.lineWidth=lw;x.lineJoin='round';x.stroke(p)};
const lock=(P,w,C,{hl=.36,rim=0,line=1.8,o=1}={})=>{const[A,B]=ribbon(P,t=>w/2*(t<.3?.72+.28*Math.sin(t/.3*1.57):Math.pow(Math.max(0,1-(t-.3)/.7),.72)));const p=poly([...A,...[...B].reverse()]);const a=P[0],b=P[P.length-1];
 hl+=rr(-.035,.035);x.save();x.globalAlpha=o;x.fillStyle=grad(a,b,[[0,C.r],[hl-.14,C.b],[hl-.05,C.b],[hl+.01,C.h],[hl+.05,C.h],[hl+.13,C.b],[.72,C.b],[1,C.t]]);x.fill(p);
 inside(p,()=>{off(p,w*.17,0,C.s,.55,1)});
 if(rim)off(p,rim*3,2.5,'#ffd3a0',.95,.4);x.restore();
 tl(A.filter((_,i)=>i%4==0||i==A.length-1),line*1.5,C.l);tl(B.filter((_,i)=>i%4==0||i==B.length-1),line*1.5,C.l);
 if(w>26){const m=cat(P).filter((_,i)=>i%6==0);tl(m.slice(1,-1).map(([a,b],i)=>[a+w*.12*Math.sin(i),b]),line,C.s,.8)}};
const glow=(X,Y,r,col,o)=>{x.save();x.globalCompositeOperation='screen';const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=o;x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r);x.restore()};

function eye(X,Y,w,h,{dk,mid,lt,open=1,gx=0,gy=0,far=0,girl}){x.save();x.translate(X,Y);const a=w/2,t=-h*.55*open,b=h*.42;
 const e=D(`M ${-a} ${h*.02} C ${-a*.72} ${t*1.12} ${a*.3} ${t*1.32} ${a*.9} ${t*.35} C ${a*1.02} ${h*.12} ${a*.6} ${b} ${0} ${b} C ${-a*.55} ${b} ${-a*.85} ${h*.22} ${-a} ${h*.02} Z`);
 x.fillStyle='#fff7f4';x.fill(e);inside(e,()=>{const iw=w*(far?.36:.31),ih=h*.52;x.save();x.translate(gx+a*.02,gy);const I=new Path2D();I.ellipse(0,0,iw,ih,0,0,7);x.fillStyle=grad([0,-ih],[0,ih],[[0,dk],[.45,mid],[1,lt]]);x.fill(I);
  inside(I,()=>{x.fillStyle=lt;x.globalAlpha=.55;x.beginPath();x.ellipse(0,ih*.62,iw*.7,ih*.36,0,0,7);x.fill();x.globalAlpha=.5;for(let i=0;i<13;i++){const q=.25+i*.22;x.strokeStyle=i%2?lt:dk;x.lineWidth=1;x.beginPath();x.moveTo(Math.cos(q)*iw*.45,Math.sin(q)*ih*.45);x.lineTo(Math.cos(q)*iw*.9,Math.sin(q)*ih*.9);x.stroke()}});
  x.strokeStyle=dk;x.lineWidth=2.4;x.stroke(I);x.fillStyle='#1c0c1c';x.beginPath();x.ellipse(0,-1,iw*.4,ih*.42,0,0,7);x.fill();x.restore();
  x.fillStyle='#4a2550';x.globalAlpha=.38;x.beginPath();x.moveTo(-a,-h);x.lineTo(a,-h);x.lineTo(a,t*.2);x.quadraticCurveTo(0,t*.62,-a,t*.1);x.fill();x.globalAlpha=1;
  x.fillStyle='#fff';x.beginPath();x.ellipse(gx-w*.1,gy-h*.17,w*.085,h*.13,.3,0,7);x.fill();x.beginPath();x.ellipse(gx+w*.12,gy+h*.2,w*.04,h*.055,0,0,7);x.fill()});
 const s=girl?1:.72;
 x.fillStyle=INK;x.fill(D(`M ${-a*1.06} ${h*.1} C ${-a*.8} ${t*1.35} ${a*.3} ${t*1.62} ${a*1.0} ${t*.3} C ${a*.35} ${t*1.14} ${-a*.55} ${t*1.0} ${-a*1.06} ${h*.1} Z`));
 if(!girl){}else if(!far){tl([[-a*.9,-h*.08],[-a*1.12,-h*.1],[-a*1.34*s-a*.1,-h*.3*s]],6*s);tl([[-a*.75,-h*.3*open],[-a*.98,-h*.4*open],[-a*1.14,-h*.6*open]],4.5*s)}else tl([[a*.85,t*.4],[a*1.06,t*.5],[a*1.26,t*.95]],4.5*s);
 tl([[-a*.62,h*.35],[-a*.1,b+1],[a*.55,h*.32]],2.6,'#7a3a48');tl([[-a*.8,t*1.15],[0,t*1.62],[a*.78,t*1.12]],2.2,'#a85a60',.9);x.restore()}

const FACE=D('M 108 -90 C 114 -50 107 -20 106 2 C 106 14 114 26 112 46 C 109 76 90 108 62 134 C 50 145 36 146 22 139 C -12 124 -52 98 -76 66 C -90 40 -98 0 -104 -60 C -100 -150 80 -160 108 -90 Z');
function head(o){const{lk,girl}=o;x.save();x.translate(o.x,o.y);x.rotate(o.rot*Math.PI/180);x.scale((o.m||1)*o.s,o.s);
 x.fillStyle=grad([-90,0],[120,40],girl?[[0,'#f3b7a4'],[.45,'#ffdccb'],[1,'#ffebdd']]:[[0,'#e2a28e'],[.45,'#f7cdb8'],[1,'#ffe2cf']]);x.fill(FACE);
 inside(FACE,()=>{// тень от чёлки
  x.save();x.filter=`blur(${1.2*K}px)`;x.fillStyle='#c9707a';x.globalAlpha=.5;x.fill(D(o.fsh));x.restore();
  x.save();x.filter=`blur(${9*K}px)`;x.fillStyle='#ff6f78';x.globalAlpha=girl?.5:.32;for(const[a,b,r]of[[-22,72,30],[88,68,19]]){x.beginPath();x.ellipse(a,b,r,13,0,0,7);x.fill()}x.restore();
  for(let i=0;i<4;i++)tl([[-34+i*9,77],[-29+i*9,67]],2,'#e0606a',.7)});
 off(FACE,-5,2,'#ffdcae',.85,1);
 tl([[108,-40],[106,0],[113,34],[103,82],[64,133],[40,144],[14,136],[-40,104],[-78,64]],4);
 // ухо
 if(o.ear){const E=D('M -84 -4 C -110 -26 -124 2 -112 30 C -104 52 -90 62 -78 50 Z');shape(E,'#efb39f',{rim:null,lw:2.4});tl([[-108,4],[-96,8],[-92,34]],2.4,'#9a4a50')}
 eye(-10,24,62,girl?52:46,o.eye);eye(76,24,40,girl?50:44,{...o.eye,far:1,gx:(o.eye.gx||0)*.6});
 const bc=lk.l;tl(o.br[0],6.5,bc);tl(o.br[1],5,bc);
 tl([[66,58],[73,70],[64,74]],2.8,'#9a4048');x.fillStyle='#fff3e6';x.beginPath();x.ellipse(69,62,2.2,3.4,0,0,7);x.fill();
 o.mouth();o.hair&&o.hair();x.restore()}
const FS='M -120 -170 H 130 V 0 L 112 6 L 100 -10 L 88 14 L 72 -14 L 52 14 L 34 -12 L 18 16 L -4 -12 L -30 16 L -48 -6 L -58 60 L -110 60 Z';
const SIL={r:'#a9a6cc',b:'#d9d9ef',h:'#ffffff',t:'#b3a6d8',s:'#9b93c4',l:'#5a4a7c'},RED={r:'#7d1535',b:'#c22a4c',h:'#ff7f86',t:'#7a1238',s:'#8d1a3c',l:'#4a0b26'},BLK={r:'#17162c',b:'#26284a',h:'#5c72b8',t:'#3a2a52',s:'#121124',l:'#0c0a1a'},STR={r:'#b9c4e6',b:'#dfe6fa',h:'#fff',t:'#aab4dc',s:'#93a0cf',l:'#2a2748'};

// ===== фон
x.fillStyle=grad([0,0],[0,1920],[[0,'#2c2466'],[.22,'#7a3b8c'],[.42,'#ea6d78'],[.58,'#ffb06a'],[.7,'#ffd99a'],[1,'#7a3a6a']]);x.fillRect(0,0,W,HH);
x.save();x.filter=`blur(${5*K}px)`;for(let i=0;i<26;i++){const X=rr(-80,1080),Y=rr(90,760),w=rr(120,340);x.fillStyle=i%3?'#ff9f8e':'#ffd0a0';x.globalAlpha=rr(.12,.4);x.beginPath();x.ellipse(X,Y,w,rr(6,24),-.06,0,7);x.fill()}x.restore();
glow(560,1010,760,'#ffce7a',.95);glow(560,1000,190,'#fff6d8',1);
for(let l=0;l<3;l++){x.save();x.filter=`blur(${(5-l)*K}px)`;const col=['#c0567c','#85386f','#4b2458'][l];let X=-40;while(X<1100){const w=rr(60,150),h=rr(120,360)-l*60+80,y=1130+l*110-h*.7;x.fillStyle=col;x.fillRect(X,y,w,900);for(let a=0;a<(w/22|0);a++)for(let b=0;b<9;b++)if(rnd()<.3){x.fillStyle=rnd()<.7?'#ffd98a':'#ffa8a0';x.globalAlpha=.8;x.fillRect(X+10+a*21,y+16+b*30,9,14);x.globalAlpha=1}X+=w+rr(-6,22)}x.restore()}
for(let i=0;i<34;i++){const X=rr(0,1080),Y=rr(900,1700),r=rr(10,44);x.save();x.globalCompositeOperation='screen';x.globalAlpha=rr(.12,.42);x.fillStyle=['#ff9d6a','#ff6a8a','#ffd98a'][i%3];x.beginPath();x.arc(X,Y,r,0,7);x.fill();x.restore()}

// ===== ОН: корпус
const hx=712,hy=598;
{sd=5;for(const q of [[[800,540],[850,640],[866,720],[902,772]],[[780,560],[834,660],[848,740],[872,800]],[[770,580],[822,680],[834,750],[846,806]]])lock(q,56,BLK,{hl:.2});
 const N=D('M 668 700 C 668 790 650 830 620 870 L 760 990 L 900 860 C 846 820 826 770 822 640 Z');shape(N,'#efb9a4',{rim:null,extra(){x.filter=`blur(${6*K}px)`;x.fillStyle='#a8505e';x.globalAlpha=.6;x.fill(D('M 640 690 Q 740 830 850 700 L 850 640 L 640 640Z'))}});tl([[700,800],[722,850],[735,900]],3,'#a85a5c');
 const S=D('M 640 850 C 600 1000 590 1300 600 1960 L 960 1960 L 930 860 L 850 830 Q 790 900 742 950 Q 690 910 664 838 Z');shape(S,grad([600,900],[960,1300],[[0,'#fff3ea'],[1,'#c9b4d6']]),{rim:null,extra(){x.fillStyle='#8f7ab8';x.globalAlpha=.4;x.fill(D('M 860 840 L 960 860 V 1960 H 830 Q 880 1300 800 960Z'));}});
 tl([[742,960],[736,1300],[742,1900]],3,'#6a5580');for(const Y of [1500,1640,1780]){x.fillStyle='#f3e6f6';x.strokeStyle='#6a5580';x.lineWidth=2;x.beginPath();x.arc(756,Y,8,0,7);x.fill();x.stroke()}
 const C1=D('M 850 822 C 960 850 1070 890 1110 960 L 1120 1960 L 850 1960 C 880 1500 900 1200 850 822Z');shape(C1,grad([850,900],[1100,1500],[[0,'#3b3a66'],[1,'#1d1a38']]),{rim:[-9,8],extra(){tl([[1000,1000],[985,1300],[1010,1700]],7,'#14122a',.8);tl([[930,1100],[950,1350],[935,1640]],5,'#5a5a92',.6)}});
 const LA=D('M 842 806 C 900 830 930 880 940 940 L 902 965 L 925 1000 L 868 1280 C 880 1100 868 950 836 850Z');shape(LA,'#4c4b80',{rim:[-6,5]});
 const C2=D('M 664 826 C 560 860 470 900 440 1000 L 400 1960 L 640 1960 C 600 1500 600 1150 650 860Z');shape(C2,grad([440,900],[640,1500],[[0,'#45427a'],[1,'#1d1a38']]),{rim:[8,6]});
 const LB=D('M 668 810 C 620 840 590 880 578 940 L 612 960 L 594 996 L 640 1270 C 632 1090 640 940 676 860Z');shape(LB,'#4c4b80',{rim:[5,5]});
 shape(D('M 664 792 L 742 948 L 676 985 Q 640 910 640 846Z'),'#fffaf4',{rim:null,sh:[14,-10],so:.3});shape(D('M 846 780 L 742 948 L 830 990 Q 874 900 872 836Z'),'#eadcf0',{rim:[-6,4],sh:[14,-8],so:.3});}

// его голова (зеркально)
const him={x:hx,y:hy,rot:-9,s:1.28,m:-1,lk:BLK,fsh:FS,ear:1,eye:{dk:'#17355e',mid:'#3f8fc4',lt:'#b6f0ff',open:.72,gx:5,gy:5},
 br:[[[-44,-22],[-14,-34],[20,-22]],[[60,-22],[80,-31],[100,-20]]],
 mouth(){tl([[28,106],[48,109],[72,100],[78,95]],4.2,'#7a2a38');tl([[44,119],[58,118]],2.4,'#b86a68',.8);
  // пластырь
  x.save();x.translate(-28,76);x.rotate(-.35);shape(D('M -21 -8 H 21 Q 27 0 21 8 H -21 Q -27 0 -21 -8Z'),'#f8dfb4',{rim:null,lw:2});x.fillStyle='#e6bd86';x.fillRect(-7,-7,14,14);x.restore()},
 hair(){const r=[-8,-212],L=(p,w,k={},C=BLK)=>lock([r,...p],w,C,k);
  x.fillStyle=BLK.r;x.fill(D('M 112 -70 C 112 -190 -60 -215 -118 -130 C -150 -70 -128 -10 -110 0 L -84 -40 L -60 -90 L 60 -110Z'));
  L([[-90,-160],[-138,-80],[-134,10],[-112,78]],62);L([[-70,-175],[-150,-120],[-168,-30],[-160,26]],52);L([[-60,-190],[-130,-170],[-182,-100],[-194,-50]],46,{hl:.5});
  L([[-34,-218],[-88,-210],[-140,-190],[-168,-160]],42,{hl:.5});L([[30,-216],[74,-204],[118,-176],[142,-128]],48,{hl:.45,rim:-1});L([[50,-190],[112,-150],[138,-80],[140,-20]],50,{rim:-1});
  L([[-70,-150],[-104,-80],[-104,-10],[-90,46]],50);L([[-50,-150],[-80,-80],[-78,-20],[-62,36]],46);
  L([[60,-170],[106,-110],[122,-40],[116,26]],44,{rim:-1});L([[46,-160],[88,-90],[102,-30],[92,12]],42);
  L([[20,-150],[52,-86],[66,-26],[54,10]],44);L([[-20,-140],[-34,-80],[-30,-24],[-12,8]],46);L([[4,-150],[18,-86],[30,-28],[24,14]],36,{},STR);
  lock([[-40,-216],[-10,-232],[24,-242],[50,-238]],22,BLK,{hl:.55});lock([[24,-212],[-14,-230],[-48,-238],[-78,-228]],24,BLK,{hl:.55})}};
head(him);
// серьга
x.strokeStyle='#ffe0a0';x.lineWidth=4;x.beginPath();x.arc(856,650,10,0,7);x.stroke();

// ===== ОНА: волосы сзади
const gx=352,gy=905,gs=1.24,gr=-11;
const inG=f=>{x.save();x.translate(gx,gy);x.rotate(gr*Math.PI/180);x.scale(gs,gs);f();x.restore()};
sd=21;inG(()=>{for(let i=0;i<9;i++){const k=i/8;lock([[-40,-120],[-150+k*60,-20],[-190+k*110+rr(-16,16),150],[-300+k*170,330+k*120],[-330+k*220,520+k*180]],74,RED,{hl:.5})}
 for(let i=0;i<8;i++){const k=i/7;lock([[-30,-160],[-160+k*40,-60],[-180+k*96+rr(-22,22),110],[-290+k*130+rr(-14,14),270+k*70],[-350+k*170,380+k*170]],64,SIL,{hl:.4,rim:0})}
 lock([[60,-120],[128,0],[140,90],[148,150],[138,205]],52,RED,{rim:-1})});
// шея
{const N=D('M 330 1040 C 334 1120 310 1160 270 1200 L 420 1290 L 520 1190 C 470 1160 456 1120 452 1060 Z');shape(N,'#ffd6c4',{rim:[-6,3],extra(){x.filter=`blur(${5*K}px)`;x.fillStyle='#c4606c';x.globalAlpha=.55;x.fill(D('M 300 1030 Q 400 1165 470 1050 L 470 1000 H 300Z'))}});
 // чокер
 const ch=D('M 322 1118 Q 390 1168 463 1120 L 468 1142 Q 392 1192 312 1141Z');shape(ch,'#221a30',{rim:[-3,3],lw:2});x.fillStyle='#ffd27a';x.strokeStyle=INK;x.lineWidth=2;x.beginPath();x.arc(398,1176,10,0,7);x.fill();x.stroke();
 // футболка
 const T=D('M 262 1196 Q 390 1300 528 1186 L 590 1960 H 200 Z');shape(T,grad([250,1200],[560,1700],[[0,'#d8c6e4'],[.6,'#fff6ee'],[1,'#ffe3cc']]),{rim:null,extra(){tl([[270,1212],[390,1322],[522,1204]],4,'#b89ac0');tl([[330,1420],[400,1450],[470,1430]],5,'#b89ac0',.7);tl([[320,1620],[380,1600],[470,1650]],5,'#b89ac0',.7)}});
 // бомбер
 const J1=D('M 500 1172 C 590 1196 640 1240 654 1330 C 668 1500 660 1750 670 1960 H 500 C 530 1700 520 1400 476 1236 Z');shape(J1,grad([500,1200],[660,1700],[[0,'#b52a4c'],[1,'#6c1238']]),{rim:[-9,6]});
 const J2=D('M 292 1172 C 190 1200 110 1240 92 1350 C 60 1560 40 1780 36 1960 H 330 C 300 1700 290 1440 318 1240 Z');shape(J2,grad([90,1250],[330,1800],[[0,'#8f1d42'],[.6,'#c43254'],[1,'#7a1638']]),{rim:null,sh:[26,-6],so:.55});
 for(const s of ['M 288 1168 C 262 1190 256 1230 276 1262 C 296 1320 292 1500 312 1700 L 336 1698 C 318 1480 336 1330 330 1258 C 318 1230 308 1200 318 1184Z','M 498 1168 C 530 1196 530 1226 512 1256 C 530 1400 540 1560 528 1720 L 506 1720 C 512 1520 500 1380 482 1262 C 494 1230 492 1200 480 1184Z'])shape(D(s),'#2a2038',{rim:[-4,3],lw:2.4});}

// галстук натянут
{const T=D('M 716 936 L 752 930 L 764 968 L 726 984 Z'),B=D('M 726 982 L 764 966 C 740 1050 700 1110 662 1160 L 612 1130 C 660 1090 700 1040 726 982Z');shape(B,grad([740,980],[630,1150],[[0,'#3f7fae'],[1,'#235078']]),{rim:[-6,3],extra(){for(let i=0;i<7;i++)tl([[600+i*24,1190-i*34],[690+i*20,1150-i*34]],6,'#a8dcf0',.6)}});shape(T,'#4a90be',{rim:[-4,3]});
 const E=D('M 622 1236 C 640 1290 630 1360 616 1420 L 652 1462 L 684 1412 C 690 1340 684 1290 668 1232Z');shape(E,grad([640,1240],[650,1450],[[0,'#235078'],[1,'#4a90be']]),{rim:[-5,3],extra(){for(let i=0;i<7;i++)tl([[606,1270+i*34],[700,1246+i*34]],6,'#a8dcf0',.6)}})}

// голова
const her={x:gx,y:gy,rot:gr,s:gs,girl:1,lk:SIL,fsh:FS,eye:{girl:1,dk:'#5e0d2c',mid:'#d8344e',lt:'#ffc37a',open:.94,gx:5,gy:-4},
 br:[[[-44,-14],[-12,-32],[22,-27]],[[62,-28],[82,-36],[102,-24]]],
 mouth(){const M=D('M 30 99 Q 52 108 76 92 Q 70 116 52 117 Q 38 116 30 99Z');x.fillStyle='#8e2338';x.fill(M);inside(M,()=>{x.fillStyle='#ff8d8d';x.beginPath();x.ellipse(54,117,15,8,0,0,7);x.fill();x.fillStyle='#fff';x.fill(D('M 36 101 Q 54 108 72 95 L 70 101 Q 54 111 40 106Z'))});tl([[27,97],[52,108],[79,89]],3.6,'#6a1a30');x.fillStyle='#6a2a3a';x.beginPath();x.arc(8,54,2.6,0,7);x.fill()},
 hair(){x.fillStyle=SIL.r;x.fill(D('M 114 -70 C 118 -170 74 -206 30 -204 C -20 -206 -80 -180 -112 -130 C -145 -70 -128 40 -110 70 L -84 0 L -60 -90 L 30 -130 L 90 -110Z'));const r=[34,-202],L=(p,w,k={},C=SIL)=>lock([r,...p],w,C,k);
  L([[-60,-190],[-132,-110],[-146,0],[-134,130],[-168,240]],70);L([[-44,-186],[-110,-140],[-134,-40],[-118,80],[-130,190]],62);L([[-40,-168],[-96,-110],[-112,0],[-96,110],[-116,210],[-100,280]],50);
  L([[84,-160],[124,-100],[134,0],[128,100],[150,200]],34,{rim:-1});
  L([[74,-150],[108,-96],[122,-36],[116,14]],40,{rim:-1});L([[-14,-150],[-62,-90],[-82,0],[-70,90],[-78,170]],40);
  L([[62,-140],[90,-80],[98,-30],[88,6]],38);L([[-8,-140],[-42,-80],[-56,-20],[-42,14]],42);L([[14,-134],[-6,-76],[-14,-26],[-2,8]],42);L([[34,-130],[28,-76],[30,-24],[38,8]],38);L([[46,-130],[62,-76],[68,-28],[62,8]],34);
  lock([[4,-204],[34,-222],[70,-228],[100,-212]],20,SIL,{hl:.55});
  // заколка-молния
  x.save();x.translate(-52,-62);x.rotate(.3);shape(D('M -6 -26 L 16 -26 L 6 -6 L 20 -6 L -12 30 L -3 4 L -18 4Z'),'#ffd25e',{rim:null,lw:2.6});x.restore()}};
head(her);

// ===== рука с галстуком
{const S=D('M 118 1290 C 170 1220 270 1270 306 1360 C 350 1450 410 1500 452 1510 C 490 1440 530 1360 566 1290 L 668 1334 C 640 1450 590 1590 530 1668 C 480 1720 400 1712 330 1660 C 220 1580 130 1460 118 1290Z');
 shape(S,grad([140,1300],[600,1640],[[0,'#a3264a'],[.5,'#cf3a5a'],[1,'#e2546a']]),{rim:[-8,-5],sh:[10,-26],so:.6,extra(){tl([[330,1430],[400,1530],[420,1640]],7,'#6c1238',.8);tl([[452,1512],[440,1570],[470,1640]],8,'#6c1238',.8);tl([[190,1330],[250,1420],[330,1500]],6,'#ff9a96',.5);tl([[520,1480],[560,1500],[585,1490]],6,'#7a1638',.7)}});
 const F=D('M 560 1272 L 676 1320 L 660 1360 L 545 1312Z');shape(F,'#2a2038',{rim:[-4,3],extra(){for(let i=0;i<8;i++)tl([[572+i*13,1278+i*5],[558+i*13,1318+i*5]],3,'#5a4a70')}});
 const sk=grad([590,1130],[700,1280],[[0,'#ffd9c8'],[1,'#ffbfa6']]);
 // тыл кисти
 shape(D('M 580 1278 C 570 1230 574 1180 600 1150 L 690 1160 C 706 1210 694 1270 668 1314Z'),sk,{rim:[-5,2],lw:3});
 // 4 согнутых пальца поверх галстука
 [[596,1140,0],[600,1171,1],[602,1201,2],[600,1230,3]].forEach(([X,Y,i])=>{const w=[92,98,94,80][i];shape(D(`M ${X+w-8} ${Y-15} C ${X+w+6} ${Y-10} ${X+w+6} ${Y+13} ${X+w-10} ${Y+16} L ${X+10} ${Y+15} C ${X-9} ${Y+13} ${X-10} ${Y-13} ${X+8} ${Y-16} Z`),sk,{rim:[-4,3],lw:2.8});tl([[X+w*.52,Y-11],[X+w*.56,Y],[X+w*.53,Y+10]],2,'#c4706a',.7);});
 // большой палец
 shape(D('M 580 1262 C 556 1220 556 1160 582 1118 C 592 1102 614 1108 612 1128 C 606 1160 606 1200 616 1236Z'),sk,{rim:null,sh:[8,-4],so:.25,lw:2.8});shape(D('M 588 1118 q 10 -10 18 0 q 2 12 -4 20 q -12 2 -17 -4Z'),'#c22a4c',{rim:null,lw:1.6})}

// ===== свет
glow(1000,420,520,'#ff9a5a',.35);glow(560,980,420,'#ffb060',.33);
for(let i=0;i<40;i++){const X=rr(0,1080),Y=rr(300,1850),r=rr(2,6);if((Math.hypot(X-630,Y-600)<190)||(Math.hypot(X-400,Y-960)<170))continue;glow(X,Y,r*4,'#ffd08a',.9);x.fillStyle='#fff3d0';x.globalAlpha=.8;x.beginPath();x.arc(X,Y,r*.5,0,7);x.fill();x.globalAlpha=1}
x.save();x.globalCompositeOperation='multiply';const v=x.createRadialGradient(560,900,500,560,960,1250);v.addColorStop(0,'#fff');v.addColorStop(1,'#7a5a9a');x.fillStyle=v;x.fillRect(0,0,W,HH);x.restore();
