const {chromium}=require('playwright');const fs=require('fs');
const C=[
 {n:'ПЛАМЯ',a:'#ff6a2a',b:'#7a1a08',g:'#ffb03a',e:'flame'},
 {n:'ЛЁД',a:'#5ad0ff',b:'#0a3a6a',g:'#c8f0ff',e:'flake'},
 {n:'НЕОН',a:'#ff3ad8',b:'#3a0a5a',g:'#3affe8',e:'bolt'},
 {n:'ТАЙГА',a:'#6ac24a',b:'#1a3a14',g:'#e8d27a',e:'tree'},
 {n:'ЗОЛОТО',a:'#ffd24a',b:'#5a3a08',g:'#fff2a8',e:'crown'},
 {n:'НОЧЬ',a:'#8a7aff',b:'#0e0a2a',g:'#d8d0ff',e:'moon'},
];
const emb={
 flame:(c)=>`<path d="M0 -70 C 40 -30 50 10 30 40 C 20 60 -20 60 -30 40 C -45 15 -30 -10 -10 -20 C -15 0 0 10 5 0 C 15 -20 5 -45 0 -70 Z" fill="${c.g}" stroke="#1a1208" stroke-width="6"/>`,
 flake:(c)=>[0,60,120].map(r=>`<g transform="rotate(${r})"><line x1="0" y1="-65" x2="0" y2="65" stroke="${c.g}" stroke-width="12" stroke-linecap="round"/><path d="M -18 -45 L 0 -30 L 18 -45 M -18 45 L 0 30 L 18 45" stroke="${c.g}" stroke-width="8" fill="none" stroke-linecap="round"/></g>`).join(''),
 bolt:(c)=>`<path d="M 15 -70 L -35 10 L 0 10 L -15 70 L 40 -15 L 5 -15 Z" fill="${c.g}" stroke="#1a1208" stroke-width="6" stroke-linejoin="round"/>`,
 tree:(c)=>`<path d="M 0 -70 L 40 -15 L 20 -15 L 50 25 L 15 25 L 15 60 L -15 60 L -15 25 L -50 25 L -20 -15 L -40 -15 Z" fill="${c.g}" stroke="#1a1208" stroke-width="6" stroke-linejoin="round"/>`,
 crown:(c)=>`<path d="M -60 40 L -65 -35 L -30 0 L 0 -55 L 30 0 L 65 -35 L 60 40 Z" fill="${c.g}" stroke="#1a1208" stroke-width="6" stroke-linejoin="round"/><circle cx="0" cy="18" r="10" fill="${c.a}"/>`,
 moon:(c)=>`<path d="M 25 -60 A 65 65 0 1 0 55 35 A 50 50 0 1 1 25 -60 Z" fill="${c.g}" stroke="#1a1208" stroke-width="6"/><circle cx="35" cy="-15" r="6" fill="${c.g}"/><circle cx="55" cy="-40" r="4" fill="${c.g}"/>`,
};
const kase=(c,i)=>`
<defs>
 <linearGradient id="f${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/></linearGradient>
 <linearGradient id="m${i}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a3e46"/><stop offset="0.5" stop-color="#8a909c"/><stop offset="1" stop-color="#3a3e46"/></linearGradient>
 <radialGradient id="gl${i}"><stop offset="0" stop-color="${c.a}" stop-opacity="0.55"/><stop offset="1" stop-color="${c.a}" stop-opacity="0"/></radialGradient>
</defs>
<ellipse cx="0" cy="20" rx="260" ry="200" fill="url(#gl${i})"/>
<ellipse cx="0" cy="175" rx="200" ry="22" fill="#000" opacity="0.45"/>
<path d="M -190 -60 L -170 -120 L 170 -120 L 190 -60 Z" fill="url(#m${i})" stroke="#14161a" stroke-width="7" stroke-linejoin="round"/>
<path d="M -200 -60 L 200 -60 L 185 165 L -185 165 Z" fill="url(#f${i})" stroke="#14161a" stroke-width="8" stroke-linejoin="round"/>
<path d="M -200 -60 L 200 -60 L 198 -30 L -198 -30 Z" fill="url(#m${i})" stroke="#14161a" stroke-width="6"/>
${[-1,1].map(s=>`<rect x="${s*150-16}" y="-80" width="32" height="70" rx="6" fill="#c8ccd4" stroke="#14161a" stroke-width="5"/><circle cx="${s*150}" cy="-28" r="7" fill="#14161a"/>`).join('')}
${[-1,1].map(s=>`<path d="M ${s*196} -30 L ${s*186} 165" stroke="${c.g}" stroke-width="5" opacity="0.6"/>`).join('')}
<path d="M -185 120 L 185 120 L 185 165 L -185 165 Z" fill="#000" opacity="0.25"/>
${Array.from({length:6}).map((_,k)=>`<path d="M ${-160+k*55} 165 L ${-130+k*55} 120 L ${-110+k*55} 120 L ${-140+k*55} 165 Z" fill="${c.g}" opacity="0.35"/>`).join('')}
<g transform="translate(0 35)"><circle r="78" fill="#14161a" opacity="0.5"/><circle r="72" fill="none" stroke="${c.g}" stroke-width="5" opacity="0.8"/>${emb[c.e](c)}</g>
<path d="M -175 -20 L -120 -20 L -170 100 Z" fill="#fff" opacity="0.12"/>
`;
(async()=>{
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
 // sheet
 let s=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><defs><radialGradient id="bg" cx="50%" cy="40%" r="80%"><stop offset="0" stop-color="#2a2e38"/><stop offset="1" stop-color="#0c0d12"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#bg)"/>
 <text x="540" y="170" text-anchor="middle" font-family="Roboto Condensed, Arial Narrow, sans-serif" font-weight="700" font-size="96" fill="#f2efe8">КЕЙСЫ</text>`;
 C.forEach((c,i)=>{const x=280+(i%2)*520,y=480+Math.floor(i/2)*520;
  s+=`<g transform="translate(${x} ${y}) scale(1.05)">${kase(c,i)}</g><text x="${x}" y="${y+250}" text-anchor="middle" font-family="Roboto Condensed, Arial Narrow, sans-serif" font-weight="700" font-size="52" fill="${c.a}" stroke="#0c0d12" stroke-width="8" paint-order="stroke">КЕЙС «${c.n}»</text>`});
 s+='</svg>';
 await p.setContent(`<html><body style="margin:0">${s}</body></html>`);await p.screenshot({path:process.argv[2]+'/cases_sheet.png'});
 await p.setViewportSize({width:600,height:500});
 const names=['plamya','lyod','neon','taiga','zoloto','noch'];
 for(let i=0;i<C.length;i++){await p.setContent(`<html><body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="600" height="500"><g transform="translate(300 230)">${kase(C[i],i)}</g></svg></body></html>`);await p.screenshot({path:`${process.argv[2]}/case_${names[i]}.png`,omitBackground:true});}
 await b.close();})();
