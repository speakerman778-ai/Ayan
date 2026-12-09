const {chromium}=require('playwright');
const C=[
 {n:'ПЛАМЯ',id:'plamya',a:'#e2541e',b:'#6a1606',d:'#3a0a02',g:'#ffb03a',e:'flame'},
 {n:'ЛЁД',id:'lyod',a:'#3aa8e0',b:'#0a3a6a',d:'#061e38',g:'#c8f0ff',e:'flake'},
 {n:'НЕОН',id:'neon',a:'#c42ab8',b:'#3a0a5a',d:'#1e0632',g:'#3affe8',e:'bolt'},
 {n:'ТАЙГА',id:'taiga',a:'#4e8a34',b:'#1a3a14',d:'#0c1e0a',g:'#e8d27a',e:'tree'},
 {n:'ЗОЛОТО',id:'zoloto',a:'#d8a62a',b:'#5a3a08',d:'#2e1c04',g:'#fff2a8',e:'crown'},
 {n:'НОЧЬ',id:'noch',a:'#5a4ad0',b:'#160e40',d:'#0a0620',g:'#d8d0ff',e:'moon'},
];
const OL='#0c0d10';
const emb={
 flame:(c)=>`<path d="M0 -70 C 40 -30 50 10 30 40 C 20 60 -20 60 -30 40 C -45 15 -30 -10 -10 -20 C -15 0 0 10 5 0 C 15 -20 5 -45 0 -70 Z" fill="${c.g}" stroke="${OL}" stroke-width="5"/><path d="M0 -20 C 18 0 18 25 5 38 C -10 40 -18 25 -8 10 C -4 18 6 10 0 -20 Z" fill="#fff6d0"/>`,
 flake:(c)=>[0,60,120].map(r=>`<g transform="rotate(${r})"><line x1="0" y1="-62" x2="0" y2="62" stroke="${c.g}" stroke-width="11" stroke-linecap="round"/><path d="M -16 -44 L 0 -30 L 16 -44 M -16 44 L 0 30 L 16 44" stroke="${c.g}" stroke-width="7" fill="none" stroke-linecap="round"/></g>`).join(''),
 bolt:(c)=>`<path d="M 15 -70 L -35 10 L 0 10 L -15 70 L 40 -15 L 5 -15 Z" fill="${c.g}" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>`,
 tree:(c)=>`<path d="M 0 -70 L 40 -15 L 20 -15 L 50 25 L 15 25 L 15 60 L -15 60 L -15 25 L -50 25 L -20 -15 L -40 -15 Z" fill="${c.g}" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>`,
 crown:(c)=>`<path d="M -60 40 L -65 -35 L -30 0 L 0 -55 L 30 0 L 65 -35 L 60 40 Z" fill="${c.g}" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>${[-30,0,30].map(x=>`<circle cx="${x}" cy="20" r="8" fill="${c.a}" stroke="${OL}" stroke-width="3"/>`).join('')}`,
 moon:(c)=>`<path d="M 25 -60 A 65 65 0 1 0 55 35 A 50 50 0 1 1 25 -60 Z" fill="${c.g}" stroke="${OL}" stroke-width="5"/><path d="M 40 -20 l 4 10 l 10 4 l -10 4 l -4 10 l -4 -10 l -10 -4 l 10 -4 Z" fill="${c.g}"/>`,
};
// 3/4 box: front face W x H, top depth, side depth (oblique to upper-right)
const W=420,H=250,DX=70,DY=-60;
const kase=(c,i)=>{
 const fx=-W/2-DX/2,fy=-H/2+20; // front top-left
 const P=(x,y)=>`${x},${y}`;
 const front=`M ${P(fx,fy)} L ${P(fx+W,fy)} L ${P(fx+W,fy+H)} L ${P(fx,fy+H)} Z`;
 const top=`M ${P(fx,fy)} L ${P(fx+DX,fy+DY)} L ${P(fx+W+DX,fy+DY)} L ${P(fx+W,fy)} Z`;
 const side=`M ${P(fx+W,fy)} L ${P(fx+W+DX,fy+DY)} L ${P(fx+W+DX,fy+H+DY)} L ${P(fx+W,fy+H)} Z`;
 const lidH=70; // lid band on front
 let s=`<defs>
 <linearGradient id="fr${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.g}"/><stop offset="0.25" stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/></linearGradient>
 <linearGradient id="tp${i}" x1="0" y1="1" x2="0.3" y2="0"><stop offset="0" stop-color="${c.a}"/><stop offset="1" stop-color="#ffffff" stop-opacity="0.9"/></linearGradient>
 <linearGradient id="sd${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.b}"/><stop offset="1" stop-color="${c.d}"/></linearGradient>
 <linearGradient id="mt${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8dce4"/><stop offset="0.45" stop-color="#7a808c"/><stop offset="0.55" stop-color="#5a606a"/><stop offset="1" stop-color="#2a2e36"/></linearGradient>
 <linearGradient id="mh${i}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a3e46"/><stop offset="0.5" stop-color="#b8bcc6"/><stop offset="1" stop-color="#3a3e46"/></linearGradient>
 <radialGradient id="gl${i}" cx="50%" cy="55%"><stop offset="0" stop-color="${c.g}" stop-opacity="0.6"/><stop offset="0.5" stop-color="${c.a}" stop-opacity="0.25"/><stop offset="1" stop-color="${c.a}" stop-opacity="0"/></radialGradient>
 <filter id="nz${i}" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${i+3}"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.18 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
 <filter id="sc${i}" x="0" y="0" width="1" height="1"><feTurbulence type="turbulence" baseFrequency="0.4 0.06" numOctaves="2" seed="${i*7+1}"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1.6 0.55"/><feComposite in2="SourceGraphic" operator="in"/></filter>
 <clipPath id="cf${i}"><path d="${front}"/></clipPath>
 <filter id="bl${i}" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="14"/></filter>
</defs>
<ellipse cx="0" cy="0" rx="300" ry="220" fill="url(#gl${i})"/>
<ellipse cx="${DX/3}" cy="${fy+H+12}" rx="${W/2+70}" ry="26" fill="#000" opacity="0.6" filter="url(#bl${i})"/>
<!-- side -->
<path d="${side}" fill="url(#sd${i})" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>
<path d="M ${P(fx+W,fy+lidH)} L ${P(fx+W+DX,fy+lidH+DY)}" stroke="${OL}" stroke-width="5"/>
<path d="M ${P(fx+W,fy)} L ${P(fx+W+DX,fy+DY)} L ${P(fx+W+DX,fy+lidH+DY)} L ${P(fx+W,fy+lidH)} Z" fill="url(#mt${i})" opacity="0.85"/>
${[0.35,0.65].map(u=>`<path d="M ${P(fx+W+DX*u,fy+DY*u+lidH+14)} L ${P(fx+W+DX*u,fy+DY*u+H-14)}" stroke="${OL}" stroke-width="10" opacity="0.5"/><path d="M ${P(fx+W+DX*u+3,fy+DY*u+lidH+14)} L ${P(fx+W+DX*u+3,fy+DY*u+H-14)}" stroke="#fff" stroke-width="3" opacity="0.15"/>`).join('')}
<!-- side handle -->
<g transform="translate(${fx+W+DX/2} ${fy+DY/2+150}) skewY(-40)"><rect x="-16" y="-30" width="32" height="60" rx="8" fill="#1a1c22" stroke="${OL}" stroke-width="4"/><rect x="-10" y="-22" width="20" height="44" rx="5" fill="url(#mh${i})"/></g>
<!-- top -->
<path d="${top}" fill="url(#mt${i})" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>
<path d="${top}" fill="${c.a}" opacity="0.18"/>
${[0.25,0.5,0.75].map(u=>`<path d="M ${P(fx+W*u,fy)} L ${P(fx+W*u+DX,fy+DY)}" stroke="${OL}" stroke-width="4" opacity="0.45"/><path d="M ${P(fx+W*u+5,fy)} L ${P(fx+W*u+DX+5,fy+DY)}" stroke="#fff" stroke-width="2" opacity="0.4"/>`).join('')}
<!-- top carry handle -->
<g transform="translate(${fx+W/2+DX/2} ${fy+DY/2})"><path d="M -70 6 L -60 -22 Q 0 -40 60 -22 L 70 6" fill="none" stroke="${OL}" stroke-width="20" stroke-linecap="round"/><path d="M -70 6 L -60 -22 Q 0 -40 60 -22 L 70 6" fill="none" stroke="#3a3e46" stroke-width="12" stroke-linecap="round"/><path d="M -55 -22 Q 0 -36 55 -22" fill="none" stroke="#a8acb6" stroke-width="3"/>${[-70,70].map(x=>`<ellipse cx="${x}" cy="8" rx="16" ry="8" fill="#5a606a" stroke="${OL}" stroke-width="4"/>`).join('')}</g>
<!-- front -->
<path d="${front}" fill="url(#fr${i})" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>
<g clip-path="url(#cf${i})">
 <rect x="${fx}" y="${fy}" width="${W}" height="${H}" fill="#fff" filter="url(#nz${i})"/>
 <rect x="${fx}" y="${fy}" width="${W}" height="${H}" fill="#fff" filter="url(#sc${i})" opacity="0.18"/>
 <rect x="${fx}" y="${fy}" width="${W}" height="${lidH}" fill="url(#mt${i})"/>
 <rect x="${fx}" y="${fy}" width="${W}" height="${lidH}" fill="${c.a}" opacity="0.2"/>
 <line x1="${fx}" y1="${fy+lidH}" x2="${fx+W}" y2="${fy+lidH}" stroke="${OL}" stroke-width="6"/>
 <line x1="${fx}" y1="${fy+lidH+5}" x2="${fx+W}" y2="${fy+lidH+5}" stroke="#fff" stroke-width="2" opacity="0.3"/>
 <!-- vertical ribs -->
 ${[-1,1].map(sd=>`<rect x="${(sd<0?fx+18:fx+W-48)}" y="${fy+lidH}" width="30" height="${H-lidH}" fill="${OL}" opacity="0.28"/><rect x="${(sd<0?fx+18:fx+W-48)}" y="${fy+lidH}" width="4" height="${H-lidH}" fill="#fff" opacity="0.18"/>`).join('')}
 <!-- bottom hazard band -->
 <rect x="${fx}" y="${fy+H-34}" width="${W}" height="34" fill="${OL}" opacity="0.55"/>
 ${Array.from({length:14}).map((_,k)=>`<path d="M ${fx-20+k*34} ${fy+H} L ${fx+k*34} ${fy+H-34} L ${fx+14+k*34} ${fy+H-34} L ${fx-6+k*34} ${fy+H} Z" fill="${c.g}" opacity="0.5"/>`).join('')}
 <!-- gloss -->
 <path d="M ${fx} ${fy+lidH} L ${fx+90} ${fy+lidH} L ${fx} ${fy+H-60} Z" fill="#fff" opacity="0.1"/>
 <!-- chips -->
 ${[[0.12,0.9],[0.83,0.42],[0.9,0.95],[0.3,0.36]].map(([u,v],k)=>`<path d="M ${fx+W*u} ${fy+H*v} l 10 -4 l 6 6 l -4 8 l -12 0 Z" fill="#9aa0aa" stroke="${OL}" stroke-width="1.5" opacity="0.8"/>`).join('')}
</g>
<!-- rivets on corners -->
${[[fx+10,fy+10],[fx+W-10,fy+10],[fx+10,fy+H-10],[fx+W-10,fy+H-10],[fx+10,fy+lidH+12],[fx+W-10,fy+lidH+12]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#c8ccd4" stroke="${OL}" stroke-width="3"/><circle cx="${x-2}" cy="${y-2}" r="2" fill="#fff"/>`).join('')}
<!-- corner guards -->
${[[fx,fy,1,1],[fx+W,fy,-1,1],[fx,fy+H,1,-1],[fx+W,fy+H,-1,-1]].map(([x,y,sx,sy])=>`<path d="M ${x} ${y} l ${sx*34} 0 l ${-sx*6} ${sy*8} l ${-sx*20} 0 l 0 ${sy*20} l ${-sx*8} ${sy*6} Z" fill="url(#mh${i})" stroke="${OL}" stroke-width="3"/>`).join('')}
<!-- latches -->
${[fx+95,fx+W-95].map(x=>`<g transform="translate(${x} ${fy+lidH})"><rect x="-24" y="-34" width="48" height="30" rx="5" fill="#2a2e36" stroke="${OL}" stroke-width="4"/><rect x="-18" y="-6" width="36" height="52" rx="6" fill="url(#mh${i})" stroke="${OL}" stroke-width="4"/><rect x="-10" y="4" width="20" height="8" rx="3" fill="${OL}"/><circle cx="0" cy="34" r="5" fill="${OL}"/><rect x="-14" y="-2" width="5" height="44" rx="2" fill="#fff" opacity="0.35"/></g>`).join('')}
<!-- emblem plate -->
<g transform="translate(${fx+W/2} ${fy+lidH+(H-lidH-34)/2+4})">
 <rect x="-62" y="-62" width="124" height="124" rx="16" fill="${OL}" opacity="0.55"/>
 <rect x="-56" y="-56" width="112" height="112" rx="13" fill="${c.d}" stroke="${c.g}" stroke-width="4"/>
 ${[[-46,-46],[46,-46],[-46,46],[46,46]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="#c8ccd4"/>`).join('')}
 <g transform="scale(0.68)">${emb[c.e](c)}</g>
</g>
<!-- label sticker on lid -->
<g transform="translate(${fx+W/2} ${fy+lidH/2}) rotate(-1.5)">
 <rect x="-96" y="-20" width="192" height="40" rx="4" fill="#f2efe6" stroke="${OL}" stroke-width="3"/>
 <rect x="-96" y="-20" width="22" height="40" fill="${c.a}"/>
 <text x="12" y="10" text-anchor="middle" font-family="Roboto Condensed, Arial Narrow, sans-serif" font-weight="700" font-size="25" fill="#1a1a1a" letter-spacing="1">${c.n}</text>
 <path d="M 70 -20 l 26 0 l 0 14 Z" fill="#d8d2c4"/>
</g>
<!-- rim light on edges -->
<path d="M ${P(fx,fy)} L ${P(fx+DX,fy+DY)} L ${P(fx+W+DX,fy+DY)}" fill="none" stroke="#fff" stroke-width="2.5" opacity="0.6"/>
<path d="M ${P(fx+W+DX,fy+DY)} L ${P(fx+W+DX,fy+H+DY)}" fill="none" stroke="${c.g}" stroke-width="3" opacity="0.6"/>
`;
 return s;};
(async()=>{
 const out=process.argv[2];
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
 let s=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><defs><radialGradient id="bg" cx="50%" cy="40%" r="80%"><stop offset="0" stop-color="#2a2e38"/><stop offset="1" stop-color="#0a0b10"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#bg)"/>
 <text x="540" y="170" text-anchor="middle" font-family="Roboto Condensed, Arial Narrow, sans-serif" font-weight="700" font-size="96" fill="#f2efe8">КЕЙСЫ</text>`;
 C.forEach((c,i)=>{const x=275+(i%2)*530,y=490+Math.floor(i/2)*520;
  s+=`<g transform="translate(${x} ${y}) scale(1.0)">${kase(c,i)}</g><text x="${x}" y="${y+225}" text-anchor="middle" font-family="Roboto Condensed, Arial Narrow, sans-serif" font-weight="700" font-size="50" fill="${c.g}" stroke="#0a0b10" stroke-width="8" paint-order="stroke">КЕЙС «${c.n}»</text>`});
 s+='</svg>';
 await p.setContent(`<html><body style="margin:0">${s}</body></html>`);await p.screenshot({path:out+'/cases_sheet.png'});
 await p.setViewportSize({width:800,height:640});
 for(let i=0;i<C.length;i++){await p.setContent(`<html><body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="800" height="640"><g transform="translate(400 330) scale(1.2)">${kase(C[i],i)}</g></svg></body></html>`);await p.screenshot({path:`${out}/case_${C[i].id}.png`,omitBackground:true});}
 await b.close();})();
