const {chromium}=require('playwright');
const OL='#1a1420',SW=6;
let gid=0;
const G=(a,b,dir='v')=>{const id='g'+(gid++);return [id,`<linearGradient id="${id}" x1="0" y1="0" x2="${dir=='h'?1:0}" y2="${dir=='v'?1:0}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`];};
// cartoon 3/4 case
const box=(c,open=false)=>{
 const W=360,H=190,DX=70,DY=-56,fx=-W/2-DX/2+10,fy=-10;
 const [fr,d1]=G(c.a,c.b),[sd,d2]=G(c.b,c.d),[tp,d3]=G(c.hi,c.a),[mt,d4]=G('#e8ecf2','#7a808c');
 let s=`<defs>${d1}${d2}${d3}${d4}</defs>`;
 s+=`<ellipse cx="${DX/2}" cy="${fy+H+14}" rx="${W/2+80}" ry="24" fill="#000" opacity="0.45"/>`;
 // lid open (behind)
 if(open){
  const lx=fx+DX,ly=fy+DY;
  s+=`<path d="M ${lx} ${ly} L ${lx+W} ${ly} L ${lx+W+30} ${ly-175} L ${lx+30} ${ly-175} Z" fill="${c.b}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  s+=`<path d="M ${lx+20} ${ly-14} L ${lx+W-20} ${ly-14} L ${lx+W+6} ${ly-160} L ${lx+46} ${ly-160} Z" fill="${c.d}" opacity="0.6"/>`;
  s+=`<path d="M ${lx+W} ${ly} L ${lx+W+DX*0} ${ly} L ${lx+W+30} ${ly-175} L ${lx+W+44} ${ly-170} L ${lx+W+12} ${ly+4} Z" fill="${c.d}" stroke="${OL}" stroke-width="4"/>`;
 }
 // side
 s+=`<path d="M ${fx+W} ${fy} L ${fx+W+DX} ${fy+DY} L ${fx+W+DX} ${fy+H+DY} L ${fx+W} ${fy+H} Z" fill="url(#${sd})" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>`;
 s+=`<g transform="translate(${fx+W+DX/2} ${fy+DY/2+H/2+6}) skewY(-38)"><rect x="-14" y="-26" width="28" height="52" rx="7" fill="#2a2a34" stroke="${OL}" stroke-width="4"/></g>`;
 // top / opening
 if(open) s+=`<path d="M ${fx} ${fy} L ${fx+DX} ${fy+DY} L ${fx+W+DX} ${fy+DY} L ${fx+W} ${fy} Z" fill="#1a1420" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/><path d="M ${fx+14} ${fy-4} L ${fx+DX+8} ${fy+DY+8} L ${fx+W+DX-10} ${fy+DY+8} L ${fx+W-6} ${fy-4} Z" fill="${c.d}"/>`;
 else {
  s+=`<path d="M ${fx} ${fy} L ${fx+DX} ${fy+DY} L ${fx+W+DX} ${fy+DY} L ${fx+W} ${fy} Z" fill="url(#${tp})" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  [0.3,0.7].forEach(u=>s+=`<path d="M ${fx+W*u} ${fy} L ${fx+W*u+DX} ${fy+DY}" stroke="${OL}" stroke-width="3" opacity="0.35"/>`);
 }
 // front
 s+=`<rect x="${fx}" y="${fy}" width="${W}" height="${H}" rx="10" fill="url(#${fr})" stroke="${OL}" stroke-width="${SW}"/>`;
 s+=`<rect x="${fx}" y="${fy}" width="${W}" height="46" rx="10" fill="${c.hi}" opacity="0.35"/><line x1="${fx}" y1="${fy+46}" x2="${fx+W}" y2="${fy+46}" stroke="${OL}" stroke-width="4"/>`;
 s+=`<rect x="${fx+18}" y="${fy+60}" width="${W-36}" height="${H-78}" rx="8" fill="none" stroke="${OL}" stroke-width="3" opacity="0.35"/>`;
 // corner guards
 [[fx,fy],[fx+W-34,fy],[fx,fy+H-34],[fx+W-34,fy+H-34]].forEach(([x,y])=>s+=`<rect x="${x-4}" y="${y-4}" width="42" height="42" rx="8" fill="url(#${mt})" stroke="${OL}" stroke-width="4"/><circle cx="${x+17}" cy="${y+17}" r="4" fill="${OL}"/>`);
 // latches
 [fx+100,fx+W-100].forEach(x=>s+=`<g transform="translate(${x} ${fy+46})"><rect x="-20" y="-22" width="40" height="22" rx="5" fill="#3a3a46" stroke="${OL}" stroke-width="4"/><rect x="-16" y="-4" width="32" height="46" rx="7" fill="url(#${mt})" stroke="${OL}" stroke-width="4"/><circle cx="0" cy="28" r="5" fill="${OL}"/></g>`);
 // front handle
 s+=`<path d="M ${fx+W/2-60} ${fy+H-30} L ${fx+W/2-50} ${fy+H-62} L ${fx+W/2+50} ${fy+H-62} L ${fx+W/2+60} ${fy+H-30}" fill="none" stroke="${OL}" stroke-width="16" stroke-linejoin="round"/><path d="M ${fx+W/2-60} ${fy+H-30} L ${fx+W/2-50} ${fy+H-62} L ${fx+W/2+50} ${fy+H-62} L ${fx+W/2+60} ${fy+H-30}" fill="none" stroke="#4a4a56" stroke-width="8" stroke-linejoin="round"/>`;
 // wear
 s+=`<path d="M ${fx+30} ${fy+120} l 18 -4 l 6 10 l -14 6 Z M ${fx+W-70} ${fy+80} l 14 -2 l 2 10 Z" fill="${c.hi}" opacity="0.5"/>`;
 return {s,fx,fy,W,H,DX,DY};
};
const can=(x,y,c,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-26" y="-110" width="52" height="110" rx="8" fill="${c}" stroke="${OL}" stroke-width="5"/><ellipse cx="0" cy="-110" rx="26" ry="8" fill="#c8ccd4" stroke="${OL}" stroke-width="4"/><path d="M 4 -88 L -10 -58 L 2 -58 L -6 -28 L 12 -64 L 0 -64 Z" fill="#fff36a" stroke="${OL}" stroke-width="3"/><rect x="-18" y="-104" width="7" height="94" rx="3" fill="#fff" opacity="0.35"/></g>`;
const coin=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="6" rx="34" ry="14" fill="#a8741a" stroke="${OL}" stroke-width="4"/><ellipse cx="0" cy="0" rx="34" ry="14" fill="#ffd24a" stroke="${OL}" stroke-width="4"/><text x="0" y="6" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="18" fill="#a8741a">₽</text></g>`;
const ITEMS={
 energy:(b)=>{const {fx,fy,W,DX,DY}=b;let s='';
  
  [[-130,'#3ad06a',-8],[-60,'#2a8aff',4],[10,'#ff3a6a',-4],[80,'#3ad06a',8],[-20,'#fbd75e',0]].forEach(([dx,c,r],k)=>s+=can(fx+W/2+DX/2+dx+20,fy+DY/2+(k==4?40:10),c,r));
  s+=`<path d="M ${fx+W+60} ${fy-220} L ${fx+W+20} ${fy-150} L ${fx+W+50} ${fy-150} L ${fx+W+10} ${fy-80} L ${fx+W+90} ${fy-170} L ${fx+W+60} ${fy-170} L ${fx+W+90} ${fy-220} Z" fill="#fff36a" stroke="${OL}" stroke-width="5"/>`;
  return s;},
 donut:(b)=>{const {fx,fy,W,DX,DY}=b;const cx=fx+W/2+DX/2,cy=fy+DY/2;let s='';
  [[-120,0],[-70,-10],[-20,4],[40,-6],[100,2],[-90,-34],[-30,-30],[30,-36],[80,-28],[-50,-58],[10,-62],[60,-56]].forEach(([dx,dy])=>s+=coin(cx+dx,cy+dy));
  s+=`<g transform="translate(${cx+20} ${cy-150}) rotate(-14)"><ellipse cx="0" cy="0" rx="120" ry="100" fill="#e8a65a" stroke="${OL}" stroke-width="6"/><path d="M -110 -10 Q -120 -90 0 -96 Q 120 -90 112 -6 Q 100 30 70 20 Q 40 50 10 26 Q -30 50 -60 22 Q -96 34 -110 -10 Z" fill="#ff7ab8" stroke="${OL}" stroke-width="5"/><ellipse cx="0" cy="-6" rx="36" ry="30" fill="#1a1420"/><ellipse cx="0" cy="-6" rx="30" ry="24" fill="#5a3a2a"/>${[[-70,-40,'#3ad0ff'],[-40,-70,'#fff36a'],[40,-66,'#3ad06a'],[70,-30,'#fff'],[-80,0,'#fff36a'],[60,4,'#3ad0ff'],[10,-80,'#fff'],[-20,40,'#3ad06a']].map(([x,y,c],k)=>`<rect x="${x}" y="${y}" width="18" height="6" rx="3" fill="${c}" transform="rotate(${k*37} ${x} ${y})"/>`).join('')}<ellipse cx="-50" cy="-60" rx="22" ry="8" fill="#fff" opacity="0.5" transform="rotate(-20 -50 -60)"/></g>`;
  [[-180,-230],[170,-260],[200,-120]].forEach(([dx,dy])=>s+=coin(cx+dx,cy+dy,0.8));
  return s;},
 sleepy:(b)=>{const {fx,fy,W,DX,DY}=b;const cx=fx+W/2+DX/2,cy=fy+DY/2;let s='';
  s+=`<path d="M ${cx-190} ${cy+10} Q ${cx-200} ${cy-90} ${cx-110} ${cy-100} Q ${cx} ${cy-120} ${cx+110} ${cy-100} Q ${cx+200} ${cy-90} ${cx+190} ${cy+10} Q ${cx} ${cy+40} ${cx-190} ${cy+10} Z" fill="#e8e4f2" stroke="${OL}" stroke-width="6"/>`;
  s+=`<path d="M ${cx-150} ${cy-40} Q ${cx} ${cy-70} ${cx+150} ${cy-40}" stroke="#b8b0d0" stroke-width="5" fill="none"/>`;
  s+=`<g transform="translate(${cx+30} ${cy-110}) rotate(-20)"><path d="M -90 20 Q -40 -40 60 -170 Q 80 -60 90 20 Z" fill="#5a6aff" stroke="${OL}" stroke-width="6"/>${[[-40,-10],[20,-60],[50,-120],[-10,-40]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#fff36a"/>`).join('')}<rect x="-100" y="10" width="200" height="36" rx="18" fill="#fff" stroke="${OL}" stroke-width="6"/><circle cx="62" cy="-176" r="26" fill="#fff" stroke="${OL}" stroke-width="6"/></g>`;
  s+=`<g transform="translate(${cx-150} ${cy+30})"><circle cx="0" cy="-50" r="46" fill="#ff5a5a" stroke="${OL}" stroke-width="5"/><circle cx="0" cy="-50" r="34" fill="#fff" stroke="${OL}" stroke-width="3"/><path d="M 0 -50 L 0 -74 M 0 -50 L 16 -42" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>${[-1,1].map(d=>`<circle cx="${d*30}" cy="-92" r="13" fill="#fbd75e" stroke="${OL}" stroke-width="4"/>`).join('')}</g>`;
  [[150,-230,70],[200,-310,54],[240,-370,40]].forEach(([dx,dy,f])=>s+=`<text x="${cx+dx}" y="${cy+dy}" font-family="Arial Black,Arial" font-weight="900" font-size="${f}" fill="#c8c0ff" stroke="${OL}" stroke-width="6" paint-order="stroke">Z</text>`);
  return s;},
 pelmeni:(b)=>{const {fx,fy,W,DX,DY}=b;const cx=fx+W/2+DX/2,cy=fy+DY/2;let s='';
  s+=`<g transform="translate(${cx} ${cy+10})"><ellipse cx="0" cy="0" rx="150" ry="30" fill="#000" opacity="0.3"/><path d="M -140 -150 L -125 -10 Q 0 20 125 -10 L 140 -150 Z" fill="#d84a3a" stroke="${OL}" stroke-width="6"/>${[-80,-20,40,100].map(x=>`<circle cx="${x}" cy="-70" r="14" fill="#fff" stroke="${OL}" stroke-width="3"/><circle cx="${x}" cy="-70" r="6" fill="#d84a3a"/>`).join('')}<path d="M -140 -100 Q 0 -80 140 -100" stroke="#fff" stroke-width="6" fill="none" opacity="0.4"/>${[-1,1].map(d=>`<path d="M ${d*140} -130 q ${d*40} 0 ${d*40} 30" stroke="${OL}" stroke-width="12" fill="none" stroke-linecap="round"/>`).join('')}<ellipse cx="0" cy="-150" rx="140" ry="32" fill="#f2e6c8" stroke="${OL}" stroke-width="6"/>`;
  [[-90,-160],[-40,-170],[10,-162],[60,-172],[100,-158],[-60,-190],[0,-196],[50,-192],[-20,-218],[30,-222]].forEach(([x,y],k)=>s+=`<g transform="translate(${x} ${y}) rotate(${(k%3-1)*20})"><path d="M -30 8 Q -32 -26 0 -28 Q 32 -26 30 8 Q 0 18 -30 8 Z" fill="#fbf4e0" stroke="${OL}" stroke-width="4"/><path d="M -22 -6 q 6 -6 10 0 q 6 -6 10 0 q 6 -6 10 0" stroke="#d8c8a0" stroke-width="3" fill="none"/></g>`);
  s+=`<g transform="translate(110 -230) rotate(30)"><rect x="-8" y="-120" width="16" height="140" rx="6" fill="#c8ccd4" stroke="${OL}" stroke-width="4"/><ellipse cx="0" cy="20" rx="22" ry="30" fill="#c8ccd4" stroke="${OL}" stroke-width="4"/></g>`;
  [[-80,0],[0,1],[80,2]].forEach(([x,k])=>s+=`<path d="M ${x} -260 q -24 -30 0 -60 q 24 -30 0 -60" stroke="#fff" stroke-width="10" fill="none" opacity="0.55" stroke-linecap="round"/>`);
  s+=`<path d="M -60 -230 q 10 -20 30 -10" stroke="#3a9a3a" stroke-width="7" fill="none"/></g>`;
  return s;},
 tapok:(b)=>{const {fx,fy,W,DX,DY}=b;const cx=fx+W/2+DX/2,cy=fy+DY/2;let s='';
  s+=`<g transform="translate(${cx-10} ${cy-170}) rotate(-22)"><path d="M -190 10 Q -200 -40 -150 -46 Q -80 -50 0 -62 Q 120 -82 180 -50 Q 220 -20 190 30 Q 150 70 40 56 Q -60 46 -150 54 Q -186 52 -190 10 Z" fill="#5a3418" stroke="${OL}" stroke-width="6"/><path d="M -176 0 Q -182 -30 -146 -34 Q -80 -38 0 -50 Q 110 -68 166 -42 Q 200 -16 176 22 Q 140 54 40 42 Q -60 32 -146 40 Q -172 38 -176 0 Z" fill="#a8683a"/>${Array.from({length:7}).map((_,k)=>`<path d="M ${-130+k*45} 30 l 8 -60" stroke="#8a4e26" stroke-width="4" opacity="0.6"/>`).join('')}<path d="M 30 -56 Q 60 -150 150 -110 Q 200 -80 184 -40 Q 120 -66 30 -56 Z" fill="#3a5ab0" stroke="${OL}" stroke-width="6"/><path d="M 60 -80 Q 100 -126 160 -96" stroke="#7a9aff" stroke-width="6" fill="none"/>${[70,110,150].map(x=>`<circle cx="${x}" cy="${-88+(x-110)*0.1}" r="5" fill="#fbd75e"/>`).join('')}</g>`;
  [[-230,-260],[-250,-180],[-220,-100]].forEach(([dx,dy])=>s+=`<path d="M ${cx+dx} ${cy+dy} l -60 -10" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.7"/>`);
  s+=`<g transform="translate(${cx+230} ${cy-120}) rotate(10) scale(0.8)"><path d="M -110 0 L -60 -40 L -40 -90 L 0 -50 L 50 -100 L 60 -40 L 120 -30 L 70 10 L 100 60 L 30 40 L 0 90 L -30 40 L -100 60 L -70 10 Z" fill="#fbd75e" stroke="${OL}" stroke-width="6"/><text x="0" y="16" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="46" fill="#d83a2a">ХЛОП!</text></g>`;
  return s;},
 rushb:(b)=>{const {fx,fy,W,DX,DY}=b;const cx=fx+W/2+DX/2,cy=fy+DY/2;let s='';
  s+=`<rect x="${cx-90}" y="${cy-330}" width="18" height="340" fill="#9aa0aa" stroke="${OL}" stroke-width="5"/>`;
  s+=`<g transform="translate(${cx-80} ${cy-300}) rotate(-6)"><path d="M -10 -60 L 200 -60 L 250 0 L 200 60 L -10 60 Z" fill="#2a8a4a" stroke="${OL}" stroke-width="6"/><path d="M 4 -46 L 192 -46 L 232 0 L 192 46 L 4 46 Z" fill="none" stroke="#fff" stroke-width="5"/><text x="105" y="26" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="70" fill="#fff">B</text></g>`;
  s+=`<g transform="translate(${cx+60} ${cy+4})">${[0,1].map(k=>`<g transform="translate(${k*90-40} ${-k*14}) rotate(${-8+k*10})"><path d="M -60 0 Q -60 -50 -20 -60 L 10 -60 Q 20 -30 60 -20 Q 80 -14 78 0 Z" fill="#fff" stroke="${OL}" stroke-width="5"/><path d="M -62 0 L 80 0 L 78 14 L -62 14 Z" fill="#d83a2a" stroke="${OL}" stroke-width="5"/><path d="M -10 -50 l 20 22 M 0 -56 l 20 22" stroke="${OL}" stroke-width="3"/><path d="M -40 -30 L 40 -14" stroke="#2a8aff" stroke-width="8"/></g>`).join('')}</g>`;
  [[-200,-120],[-220,-60],[-190,0]].forEach(([dx,dy])=>s+=`<path d="M ${cx+dx} ${cy+dy} l -50 0" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.6"/>`);
  return s;},
};
const CASES=[
 {id:'energy',n:'Энергетик',p:'49 ₽',open:true,c:{a:'#3ad06a',b:'#1e8a46',d:'#0e4a24',hi:'#b8ffcc'},bg:'#3ad06a'},
 {id:'donut',n:'Донат',p:'99 ₽',open:false,c:{a:'#ff7ab8',b:'#c83a7a',d:'#6a1a40',hi:'#ffd0e8'},bg:'#ff7ab8'},
 {id:'sleepy',n:'Сонный тиммейт',p:'59 ₽',open:false,c:{a:'#6a7aff',b:'#3a46c8',d:'#1a2066',hi:'#d0d6ff'},bg:'#6a7aff'},
 {id:'pelmeni',n:'Пельмени.exe',p:'79 ₽',open:false,c:{a:'#f2d28a',b:'#c8964a',d:'#6a4a1a',hi:'#fff4d0'},bg:'#ffb03a'},
 {id:'tapok',n:'Батин тапок',p:'129 ₽',open:false,c:{a:'#ff8a3a',b:'#c8521a',d:'#6a2408',hi:'#ffd8b0'},bg:'#ff8a3a'},
 {id:'rushb',n:'Раш Б',p:'149 ₽',open:false,c:{a:'#4ab0c8',b:'#1e6a8a',d:'#0a3044',hi:'#c8f0ff'},bg:'#4ab0c8'},
];
const art=(k)=>{const b=box(k.c,k.open);const it=ITEMS[k.id](b);
 // items inside open case drawn before front: handled by drawing box front after? For open, items are behind front -> reorder
 return k.open?(()=>{const parts=b.s.split('<rect x="'+b.fx+'" y="'+b.fy+'" width="'+b.W);return parts[0]+it+'<rect x="'+b.fx+'" y="'+b.fy+'" width="'+b.W+parts.slice(1).join('<rect x="'+b.fx+'" y="'+b.fy+'" width="'+b.W);})():b.s+it;};
const glow=(c)=>`<defs><radialGradient id="rg${c.replace('#','')}"><stop offset="0" stop-color="${c}" stop-opacity="0.45"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>`;
(async()=>{
 const out=process.argv[2];const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
 let s=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><rect width="1080" height="1920" fill="#161a2c"/>
 <text x="60" y="150" font-family="Arial Black,Arial" font-weight="900" font-size="72" fill="#fff">Кейсы</text>`;
 CASES.forEach((k,i)=>{const x=280+(i%2)*520,y=470+Math.floor(i/2)*560;
  s+=glow(k.bg)+`<rect x="${x-245}" y="${y-300}" width="490" height="530" rx="36" fill="#1e2340" stroke="#2c3256" stroke-width="3"/><ellipse cx="${x}" cy="${y-60}" rx="230" ry="210" fill="url(#rg${k.bg.replace('#','')})"/>`;
  s+=`<g transform="translate(${x-10} ${y-10}) scale(0.66)">${art(k)}</g>`;
  s+=`<text x="${x-215}" y="${y+180}" font-family="Arial,sans-serif" font-weight="700" font-size="38" fill="#fff">${k.n}</text>`;
  s+=`<defs><linearGradient id="pill" x1="0" x2="1"><stop offset="0" stop-color="#5a6aff"/><stop offset="1" stop-color="#9a5aff"/></linearGradient></defs><rect x="${x+50}" y="${y+138}" width="170" height="60" rx="30" fill="url(#pill)"/><text x="${x+135}" y="${y+180}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="34" fill="#fff">${k.p}</text>`;
  if(k.n.length>11) s=s.replace(`font-size="38" fill="#fff">${k.n}`,`font-size="30" fill="#fff">${k.n}`);
 });
 s+='</svg>';
 await p.setContent(`<html><body style="margin:0">${s}</body></html>`);await p.screenshot({path:out+'/cases_shop.png'});
 await p.setViewportSize({width:700,height:700});
 for(const k of CASES){await p.setContent(`<html><body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="700" height="700"><g transform="translate(340 450) scale(1)">${art(k)}</g></svg></body></html>`);await p.screenshot({path:`${out}/case_${k.id}.png`,omitBackground:true});}
 await b.close();})();
