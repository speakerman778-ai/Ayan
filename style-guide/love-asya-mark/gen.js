const {chromium}=require('playwright'),fs=require('fs');
const L='#3a2632',SK='#ffe3d2',SKS='#f4bfaa';
let id=0;
const p=(d,f,w=6,x='')=>`<path d="${d}" fill="${f}" stroke="${L}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const ln=(d,c=L,w=4,o=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const fl=(d,c,o=1)=>`<path d="${d}" fill="${c}" opacity="${o}"/>`;
const sh=(d,f,inner,w=6)=>{const i='c'+id++;return `<clipPath id="${i}"><path d="${d}"/></clipPath><path d="${d}" fill="${f}"/><g clip-path="url(#${i})">${inner}</g>${p(d,'none',w)}`};
const limb=(d,w,c)=>ln(d,L,w+12)+ln(d,c,w);
// рука: 4 пальца + большой
const hand=(x,y,r=0,m=1,s=1)=>{let g='';const F=[[-14,56],[-5,64],[4.5,63],[13.5,55]];
 const cap=(d,w)=>ln(d,L,w+7)+ln(d,SK,w);
 g+=cap('M 14 14 Q 28 24 27 42',10);
 F.forEach(([a,b])=>g+=cap(`M ${a} 30 L ${a*1.12} ${b}`,8.6));
 g+=`<path d="M -15 -14 L 15 -14 Q 21 14 18 34 Q 0 40 -18 34 Q -21 14 -15 -14Z" fill="${SK}"/>`+ln('M -15 -14 Q -21 14 -18.6 32',L,3.6)+ln('M 15 -14 Q 17 0 18 8',L,3.6)+ln('M 12 20 Q 10 28 12 34',SKS,3);
 return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${m*s} ${s})">${g}</g>`};
const eye=(x,y,m,dk,mid,lt,girl)=>{const i='e'+id++;const w='M -23 6 Q -21 -22 2 -24 Q 21 -23 23 0 Q 22 23 2 26 Q -19 25 -23 6 Z';
 return `<g transform="translate(${x} ${y}) scale(${m} ${girl?1:.9})"><clipPath id="${i}"><path d="${w}"/></clipPath><path d="${w}" fill="#fff"/><g clip-path="url(#${i})"><ellipse cx="0" cy="2" rx="16.5" ry="22" fill="${mid}"/><path d="M -16.5 2 A 16.5 22 0 0 1 16.5 2 Q 0 8 -16.5 2Z" fill="${dk}"/><ellipse cx="0" cy="15" rx="10" ry="6.5" fill="${lt}"/><ellipse cx="0" cy="2" rx="6.5" ry="9.5" fill="#241822"/><ellipse cx="0" cy="2" rx="16.5" ry="22" fill="none" stroke="${dk}" stroke-width="3"/><path d="M -30 -30 H 30 V -14 Q 0 -22 -30 -8Z" fill="#6b4a68" opacity=".28"/></g>
 <path d="${girl?'M -25 6 Q -23 -29 3 -30 Q 23 -29 30 -7 L 37 -13 Q 36 0 25 5 Q 20 -21 2 -22 Q -17 -21 -25 6Z':'M -24 3 Q -21 -27 3 -28 Q 22 -27 27 2 Q 18 -20 2 -21 Q -16 -20 -24 3Z'}" fill="${L}"/>${ln('M -11 26 Q 3 30 15 23',L,3)}
 <circle cx="${-6*m}" cy="-9" r="5.6" fill="#fff"/><circle cx="${6*m}" cy="11" r="2.8" fill="#fff"/></g>`};
const blush=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="19" ry="10" fill="#ff8f8f" opacity=".42"/>`+[-8,0,8].map(a=>ln(`M ${x+a+3} ${y-5} L ${x+a-3} ${y+5}`,'#e8706f',2.6,.75)).join('');
const FACE='M -94 -20 C -97 38 -72 78 -32 102 Q 0 121 32 102 C 72 78 97 38 94 -20 C 92 -104 -92 -104 -94 -20 Z';

function girl(){const H='#f3dfc0',HS='#dcbd94',HH='#fff6e4',C='#ee7d67',CS='#d4624f',K='#6d5060',KS='#573e4d';let g='';
 // волосы сзади
 g+=sh('M 0 -142 C -92 -146 -142 -82 -140 0 C -140 50 -156 82 -138 126 Q -122 150 -98 138 Q -78 158 -50 144 L 50 144 Q 80 158 100 138 Q 126 148 140 122 C 154 80 140 48 140 0 C 142 -82 92 -146 0 -142 Z',HS,fl('M -160 90 Q 0 60 160 90 V 170 H -160Z','#c79f78',.55));
 // ноги, ботинки
 for(const m of [-1,1])g+=`<g transform="translate(${m*50} 0) scale(${m} 1)">`+p('M -24 800 L 24 800 L 21 1010 L -20 1010Z','#fff4e6')+ln('M -14 960 Q 0 966 14 960','#dcc9b8',3)+sh('M -27 985 L 27 985 L 28 1036 Q 56 1050 58 1080 L 58 1090 L -30 1090 Q -33 1040 -27 985Z','#a05a40',fl('M -40 1074 H 70 V 1100 H -40Z','#5e3428')+fl('M -40 980 H -10 V 1076 H -40Z','#86472f'))+ln('M 2 1010 L 24 1006 M 3 1024 L 27 1021 M 6 1038 L 32 1037','#ffe0c0',4)+'</g>';
 // юбка
 g+=sh('M -92 410 L 92 410 Q 130 640 166 850 Q 84 880 0 872 Q -84 880 -166 850 Q -130 640 -92 410Z',K,fl('M -60 420 Q -92 660 -112 880 L -62 880 Q -50 640 -38 420Z',KS)+fl('M 24 420 Q 28 660 34 880 L 84 880 Q 66 640 50 420Z',KS)+ln('M -160 826 Q 0 860 160 826','#f3dfc0',5,.9)+[-120,-72,-24,24,72,120].map(x=>`<circle cx="${x}" cy="${817+Math.cos(x/80)*14}" r="5" fill="#ee7d67"/>`).join(''));
 // шея
 g+=p('M -23 90 L -25 172 L 25 172 L 23 90Z',SK)+fl('M -20 98 Q 0 128 20 98 L 20 118 Q 0 142 -20 116Z',SKS);
 // правая рука вниз (слева на экране)
 g+=hand(-150,452,6,1,1.0)+limb('M -92 206 Q -138 300 -148 418',62,C)+ln('M -128 300 Q -134 350 -138 392',CS,5)+ln('M -176 432 Q -150 442 -120 434',L,5)+ln('M -170 416 L -170 428 M -154 420 L -154 432 M -138 420 L -138 430',CS,5);
 // свитер
 const rib=(y,a,b,n)=>Array.from({length:n},(_,i)=>{const x=a+(b-a)*i/(n-1);return ln(`M ${x} ${y} l 0 24`,CS,5)}).join('');
 g+=sh('M -44 158 Q -96 166 -120 206 Q -112 330 -118 446 Q 0 466 118 446 Q 112 330 120 206 Q 96 166 44 158 Q 0 176 -44 158Z',C,fl('M -130 180 Q -84 320 -100 470 H -140Z',CS)+ln('M -120 414 Q 0 434 120 414',CS,5)+rib(424,-104,104,14)+[-52,0,52].map(x=>[230,280,330,380].map(y=>ln(`M ${x-13} ${y-14} L ${x} ${y} L ${x+13} ${y-14}`,'#f9a48f',5)).join('')).join(''));
 g+=p('M -44 150 Q 0 178 44 150 Q 52 168 46 180 Q 0 206 -46 180 Q -52 168 -44 150Z',C)+[-30,-15,0,15,30].map(x=>ln(`M ${x} ${171-x*x/90} l 0 12`,CS,4)).join('');
 // книга и левая рука
 g+=`<g transform="translate(34 318) rotate(-9)">`+p('M -62 -78 H 60 V 82 H -62Z','#fff7e8')+sh('M -70 -82 H 54 V 78 H -70Z','#4f9a92',fl('M -70 -82 H -52 V 78 H -70Z','#3a7d78')+ln('M -40 -66 H 40 V 62 H -40Z','#bfe6d6',3))+fl('M 0 -10 C -30 -36 -20 -58 0 -42 C 20 -58 30 -36 0 -10Z','#f3dfc0')+'</g>';
 g+=limb('M 96 208 Q 158 300 138 376 Q 118 402 62 382',60,C)+ln('M 96 210 L 90 212',C,64)+ln('M 118 330 Q 126 356 108 368',CS,5)+ln('M 46 352 Q 34 380 46 410',L,5)+ln('M 58 356 L 70 358 M 54 372 L 68 374 M 54 388 L 68 390',CS,5);
 g+=hand(42,382,98,-1,1.0);
 // лицо
 g+=sh(FACE,SK,fl('M -100 -60 H 100 V -22 Q 60 0 30 -14 Q 0 4 -34 -12 Q -64 2 -100 -20Z',SKS,.75));
 g+=blush(-60,60)+blush(60,60)+eye(-42,22,-1,'#1c5a5c','#48a79c','#b9f0dc',1)+eye(42,22,1,'#1c5a5c','#48a79c','#b9f0dc',1);
 g+=ln('M -2 52 Q 3 55 1 57','#c9796a',4)+p('M -13 74 Q 0 79 13 74 Q 10 91 0 91 Q -10 91 -13 74Z','#c8504e',4)+fl('M -7 87 Q 0 82 7 87 Q 4 90 0 90 Q -4 90 -7 87Z','#ff9d92');
 // чёлка и боковые пряди
 g+=sh('M -118 -40 C -126 20 -128 74 -106 128 C -98 104 -78 60 -84 -20Z',H,fl('M -120 60 H -70 V 130 H -120Z',HS,.7));
 g+=sh('M 0 -146 C -92 -148 -136 -86 -126 -6 Q -112 6 -100 -8 Q -96 -26 -92 -34 Q -88 -4 -74 4 Q -50 -6 -44 -42 Q -36 -10 -16 -4 Q 4 -18 6 -46 Q 18 -12 40 -4 Q 58 -18 60 -44 Q 72 -8 92 2 Q 98 -14 98 -30 Q 104 -6 116 2 Q 126 2 128 -12 C 134 -88 92 -148 0 -146Z',H,
  fl('M -132 -20 Q -110 -30 -92 -34 L -74 20 H -140Z',HS,.55)+fl('M -44 -46 Q -36 -10 -16 -2 L -20 -30Z',HS,.8)+fl('M 6 -50 Q 18 -12 40 -2 L 30 -34Z',HS,.8)+fl('M 60 -50 Q 72 -8 92 4 L 84 -30Z',HS,.8)+fl('M -96 -84 Q -50 -112 -8 -104 L -14 -92 L -26 -99 L -34 -86 L -48 -95 L -58 -80 L -72 -86 L -88 -68Z',HH)+fl('M 14 -103 Q 54 -104 84 -78 L 74 -72 L 62 -84 L 52 -78 L 38 -92 L 28 -86Z',HH)+ln('M 8 -140 Q -30 -110 -46 -60 M 14 -140 Q 40 -104 58 -60','#cfa97e',3.5));
 g+=ln('M -60 -26 Q -44 -36 -27 -30','#a67c52',5)+ln('M 27 -30 Q 44 -36 60 -26','#a67c52',5);
 // косичка
 [[108,8,17],[113,36,18],[116,65,18],[117,94,17],[116,121,16],[113,146,14]].forEach(([x,y,r],i)=>g+=p(`M ${x-r} ${y-14} Q ${x-r-5} ${y+10} ${x} ${y+20} Q ${x+r+5} ${y+10} ${x+r} ${y-14} Q ${x} ${y+2} ${x-r} ${y-14}Z`,i%2?H:'#ecd2ac',4.5));
 g+=p('M 104 172 Q 96 200 112 218 Q 130 202 122 172Z',H,4.5)+p('M 113 168 L 88 156 L 90 184Z M 113 168 L 138 156 L 136 184Z',C,4.5)+`<circle cx="113" cy="169" r="8" fill="${C}" stroke="${L}" stroke-width="4"/>`;
 // листик-заколка
 g+=`<g transform="translate(-92 -46) rotate(-28)">`+p('M -22 0 Q 0 -20 24 0 Q 0 20 -22 0Z','#4f9a92',4.5)+ln('M -14 0 H 14','#bfe6d6',3)+'</g>';
 return g}

function boy(){const H='#36405f',HS='#262e49',HH='#8495c4',C='#8a9463',CS='#6f7a4c',T='#fbf4e6',TS='#e2d5c2',J='#4b4f63',JS='#3b3e50';let g='';
 g+=p('M 0 -138 C -84 -140 -122 -80 -116 -8 Q -116 50 -104 96 Q -88 92 -80 80 Q -74 100 -58 112 L 58 112 Q 74 100 80 80 Q 88 92 104 96 Q 116 50 116 -8 C 122 -80 84 -140 0 -138Z',HS);
 // полы пальто сзади
 g+=p('M -130 400 L 130 400 L 160 850 L -160 850Z','#59633b');
 for(const m of [-1,1])g+=`<g transform="translate(${m*52} 0) scale(${m} 1)">`+sh('M -50 500 L 44 500 Q 46 860 34 1206 L -30 1206 Q -34 860 -50 500Z',J,fl('M -60 500 H -22 Q -14 900 -12 1210 H -60Z',JS)+ln('M 4 880 Q 20 888 36 882 M -4 896 Q 16 906 34 900',JS,4))+p('M -34 1184 H 38 V 1210 H -34Z','#5c6178',5)+sh('M -30 1212 L 32 1212 Q 38 1230 62 1238 Q 72 1250 68 1270 H -34 Q -38 1236 -30 1212Z',T,fl('M -50 1256 H 80 V 1280 H -50Z','#d9825f'))+ln('M 6 1224 L 28 1220 M 14 1236 L 38 1232',L,3.5)+'</g>';
 g+=fl('M -90 500 H 90 L 88 590 Q 40 610 0 604 Q -40 610 -88 590Z',J)+ln('M 0 530 L 0 604',L,5)+ln('M -10 536 Q -14 570 0 584',JS,4);
 g+=p('M -31 86 L -31 190 L 31 190 L 31 86Z',SK);
 g+=sh('M -40 122 Q 0 140 40 122 L 48 178 L 116 520 H -116 L -48 178Z',T,fl('M -48 146 Q 0 166 48 146 V 164 Q 0 182 -48 162Z',TS)+fl('M -120 170 H -56 V 530 H -120Z',TS)+ln('M -30 330 Q -10 342 6 336 M 30 420 Q 10 432 -8 428',TS,4))+p('M -80 506 H 80 V 532 H -80Z','#8a5236',5)+p('M -15 502 H 15 V 536 H -15Z','#f0c66a',4);
 // рука в кармане (справа)
 // пальто полы
 for(const m of [-1,1])g+=`<g transform="scale(${m} 1)">`+sh('M 46 146 Q 112 156 142 196 Q 146 400 156 560 Q 166 720 176 872 Q 118 890 74 880 Q 74 600 60 420 Q 54 300 34 190Z',C,fl(m>0?'M 120 200 Q 120 560 146 890 H 200 V 200Z':'M 46 150 Q 66 500 74 890 H 104 Q 92 480 76 200Z',CS)+ln('M 76 862 Q 120 872 176 854',CS,4))+'</g>';
 [400,480].forEach(y=>g+=`<circle cx="-84" cy="${y}" r="9" fill="#6b4632" stroke="${L}" stroke-width="4"/>`);
 g+=limb('M 124 218 Q 186 340 180 420 Q 170 500 132 540',64,C)+ln('M 124 220 L 118 226',C,66)+ln('M 152 400 Q 164 440 144 470',CS,5);
 g+=`<g transform="rotate(-14 122 560)">`+p('M 72 548 H 166 V 582 H 72Z','#99a472',5)+'</g>';
 // машет рукой (слева)
 g+=hand(-228,166,174,-1,1.16);
 g+=limb('M -120 222 Q -200 330 -226 322 Q -246 300 -230 208',62,C)+ln('M -120 224 L -112 230',C,66)+ln('M -196 300 Q -204 286 -204 262',CS,5)+ln('M -262 208 Q -230 220 -198 204',L,5)+ln('M -262 226 Q -230 238 -198 222',CS,4);
 for(const m of [-1,1])g+=`<g transform="scale(${m} 1)">`+p('M 38 134 Q 74 142 92 170 L 100 232 L 76 238 L 84 262 L 56 346 Q 50 250 32 178Z','#99a472',5)+'</g>';
 // шарф? нет: наушники на шее
 // уши, лицо
 for(const m of [-1,1])g+=`<g transform="scale(${m} 1)">`+p('M 88 4 Q 112 -8 110 22 Q 106 48 86 44Z',SK,5)+ln('M 98 12 Q 100 24 92 32',SKS,4)+'</g>';
 g+=sh('M -92 -20 C -95 38 -72 82 -34 106 Q 0 126 34 106 C 72 82 95 38 92 -20 C 90 -104 -90 -104 -92 -20 Z',SK,fl('M -100 -130 H 100 V -18 Q 60 2 34 -20 Q 0 -40 -34 -20 Q -60 2 -100 -18Z',SKS,.75));
 g+=blush(-60,62)+blush(60,62)+eye(-41,24,-1,'#7a4214','#cf8a35','#ffdf9c')+eye(41,24,1,'#7a4214','#cf8a35','#ffdf9c');
 g+=ln('M -64 -16 Q -46 -28 -24 -20',HS,7)+ln('M 24 -20 Q 46 -30 64 -20',HS,7)+ln('M -2 52 Q 5 57 0 60','#c9796a',4)+ln('M -17 82 Q 4 94 19 78',L,5)+`<circle cx="40" cy="86" r="3.4" fill="#8a4a3a"/>`;
 // волосы: пробор, волнистые занавески
 g+=sh('M 14 -122 C 4 -168 -78 -158 -104 -108 C -136 -78 -130 -30 -122 8 Q -118 32 -104 40 Q -106 18 -96 4 Q -88 22 -78 26 Q -82 0 -66 -14 Q -58 -2 -48 0 Q -48 -30 -22 -50 Q 4 -72 10 -98 Q 22 -68 40 -48 Q 60 -28 60 -2 Q 70 -6 76 -16 Q 88 4 82 26 Q 96 18 100 2 Q 108 18 106 40 Q 122 28 124 4 C 134 -40 132 -84 100 -112 C 76 -150 34 -152 14 -122Z',H,
  fl('M -140 -20 Q -100 -10 -66 -14 L -40 10 L -110 60Z',HS,.7)+fl('M 140 -20 Q 100 -10 70 -18 L 50 10 L 110 60Z',HS,.7)+fl('M -104 -74 Q -76 -112 -34 -112 L -42 -98 L -54 -102 L -62 -86 L -76 -90 L -84 -70Z',HH)+fl('M 40 -108 Q 78 -106 98 -76 L 88 -72 L 78 -84 L 68 -80 L 56 -94Z',HH)+ln('M 6 -112 Q -40 -92 -62 -30 M 18 -110 Q 58 -84 76 -30',HS,4));
 g+=ln('M 12 -124 Q 0 -158 -20 -160 M 16 -124 Q 24 -152 40 -156',L,6);
 return g}
const tag=(x,y,n,s,c)=>`<g transform="translate(${x} ${y})"><rect x="-170" y="-46" width="340" height="96" rx="20" fill="#fffaf0" stroke="${L}" stroke-width="5"/><rect x="-154" y="-30" width="10" height="64" rx="5" fill="${c}"/><text x="4" y="-2" text-anchor="middle" font-size="42" font-weight="800">${n}</text><text x="4" y="34" text-anchor="middle" font-size="25" font-weight="600" fill="#8a6a70">${s}</text></g>`;
const petals=Array.from({length:22},(_,i)=>`<path transform="translate(${(i*337)%1080} ${(i*521)%1500+60}) rotate(${i*47}) scale(${.7+i%3*.3})" d="M 0 -12 Q 14 0 0 14 Q -14 0 0 -12Z" fill="${i%2?'#ffc4bb':'#fff'}" opacity=".8"/>`).join('');
const svg=vb=>`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="${vb}" font-family="Inter,Roboto,DejaVu Sans,sans-serif" fill="${L}"><defs><linearGradient id="bg" x2="0" y2="1"><stop offset="0" stop-color="#cfe6e6"/><stop offset=".55" stop-color="#ffeedd"/><stop offset="1" stop-color="#ffd3c2"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#bg)"/><circle cx="540" cy="760" r="470" fill="#fffaf0" opacity=".6"/><rect y="1610" width="1080" height="310" fill="#eab9a4"/><path d="M0 1610H1080" stroke="#d39c88" stroke-width="6"/>${petals}<ellipse cx="310" cy="1698" rx="170" ry="24" fill="#8a5a5a" opacity=".3"/><ellipse cx="755" cy="1698" rx="180" ry="24" fill="#8a5a5a" opacity=".3"/><g transform="translate(755 430)">${boy()}</g><g transform="translate(300 610)">${girl()}</g>${tag(300,1800,'АСЯ','20 лет','#ee7d67')}${tag(755,1800,'МАРК','21 год','#8a9463')}</svg>`;
(async()=>{const b=await chromium.launch();const g=await b.newPage({viewport:{width:1080,height:1920}});
for(const [n,v] of [['geroi','0 0 1080 1920'],['lica','130 250 830 830']]){let s=svg(v);if(n=='lica')s=s.replace('height="1920" viewBox','height="1080" viewBox');await g.setViewportSize({width:1080,height:n=='lica'?1080:1920});await g.setContent(`<body style="margin:0">${s}`);await g.screenshot({path:n+'.png'})}
await b.close()})();
