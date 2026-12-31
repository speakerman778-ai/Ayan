const {chromium}=require('playwright'),fs=require('fs');
let sd=9;const R=(a,b)=>{sd=(sd*16807)%2147483647;return a+(b-a)*sd/2147483647};
const f=(d,c,o=1,x='')=>`<path d="${d}" fill="${c}" opacity="${o}" ${x}/>`;
const l=(d,c,w,o=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
let n=0;const clip=(d,inner)=>`<clipPath id="k${++n}"><path d="${d}"/></clipPath><g clip-path="url(#k${n})">${inner}</g>`;
// форма: база + тени внутри + тёплый контровой край
const s=(d,c,inner='',rim='')=>{let q=f(d,c)+clip(d,inner);if(rim){const m='m'+(++n);q+=clip(d,`<mask id="${m}" maskUnits="userSpaceOnUse" x="-500" y="-500" width="3000" height="3000"><rect x="-500" y="-500" width="3000" height="3000" fill="#fff"/><path d="${d}" fill="#000" transform="translate(8 7)"/></mask><rect x="-500" y="-500" width="3000" height="3000" fill="${rim}" mask="url(#${m})"/>`)}return q};
const C={ink:'#2a1d46',sk:'#f3b49f',skS:'#c77f8c',skL:'#ffd9b0'};

function view(){let g=`<rect x="0" y="330" width="1080" height="640" fill="url(#sky)"/><circle cx="338" cy="700" r="54" fill="#fff3cf"/><circle cx="338" cy="700" r="140" fill="#ffd98f" opacity=".45" filter="url(#b30)"/>`;
 const cl=(x,y,w,h,c,o)=>{let q='';const k=9;for(let i=0;i<k;i++){const t=(i+.5)/k,rad=h*(.22+.42*Math.sin(t*Math.PI))*R(.8,1.15);q+=`<circle cx="${x+w*t}" cy="${y-rad*.55*Math.sin(t*Math.PI)}" r="${rad}"/>`}return `<clipPath id="q${++n}"><rect x="${x-60}" y="${y-h*2}" width="${w+120}" height="${h*2}"/></clipPath><g clip-path="url(#q${n})" fill="${c}" opacity="${o}">${q}<rect x="${x+w*.03}" y="${y-h*.16}" width="${w*.94}" height="${h*.16}" rx="${h*.08}"/></g>`};
 g+=cl(360,640,560,190,'#e8737c',.75)+cl(420,650,470,130,'#ffa487',.9)+cl(-80,560,360,110,'#b9608a',.55)+cl(760,520,420,110,'#a8568a',.6)+cl(30,470,260,34,'#ff9d86',.6)+cl(470,430,340,30,'#e0788a',.5);
 g+=f('M 0 772 Q 150 752 330 776 T 700 768 T 1080 758 V 806 H 0Z','#8a4a86')+`<rect y="796" width="1080" height="180" fill="url(#sea)"/>`;
 for(let i=0;i<60;i++){const y=R(800,965),q=(y-800)/165;g+=`<rect x="${318+R(-1,1)*(40+q*170)}" y="${y}" width="${R(12,60)*(1+q)}" height="${2+q*4}" rx="2" fill="#fff0c0" opacity="${R(.4,.95)}"/>`}
 for(let i=0;i<34;i++)g+=`<rect x="${R(0,1080)}" y="${R(800,965)}" width="${R(20,90)}" height="3" rx="1.5" fill="#ffb596" opacity="${R(.15,.5)}"/>`;
 g+=l('M 0 420 Q 300 500 620 430 T 1100 440 M 0 452 Q 300 530 620 462 T 1100 474','#4a2b62',3.5,.8)+f('M 612 380 H 624 V 980 H 610Z','#4a2b62')+l('M 580 432 H 656 M 588 464 H 650','#4a2b62',6);
 for(const[x,y]of[[120,520],[165,500],[205,530]])g+=l(`M ${x-13} ${y-5} Q ${x-5} ${y-9} ${x} ${y} Q ${x+5} ${y-9} ${x+13} ${y-5}`,'#4a2b62',3.5);
 return g}

function train(){let g=`<rect width="1080" height="1920" fill="#5b3b74"/>`+view();
 // стена с окном
 g+=`<path fill-rule="evenodd" d="M 0 0 H 1080 V 1920 H 0Z M 46 392 Q 46 360 78 360 H 1002 Q 1034 360 1034 392 V 902 Q 1034 934 1002 934 H 78 Q 46 934 46 902Z" fill="url(#wall)"/>`;
 g+=`<rect x="34" y="348" width="1012" height="598" rx="42" fill="none" stroke="#a7657f" stroke-width="20"/><rect x="44" y="358" width="992" height="578" rx="34" fill="none" stroke="#ffc089" stroke-width="5"/>`;
 g+=f('M 46 906 H 1034 V 946 H 46Z','#ffbf8c')+f('M 46 926 H 1034 V 946 H 46Z','#a7657f');
 g+=f('M 640 366 L 800 366 L 560 930 L 400 930Z M 830 366 L 866 366 L 626 930 L 590 930Z','#fff',.09);
 // верх: реклама, поручень, ручки
 g+=`<rect width="1080" height="96" fill="#3a2759"/><rect y="96" width="1080" height="10" fill="#9b5f86"/>`;
 const ad=(x,w,c,inner)=>`<g transform="translate(${x} 150)"><rect width="${w}" height="150" rx="8" fill="${c}"/>${inner}</g>`;
 g+=ad(60,270,'#d9857f',f('M 0 150 Q 80 60 150 112 T 270 84 V 142 Q 270 150 262 150 H 8Z','#8a4a86')+`<circle cx="200" cy="48" r="24" fill="#ffd9a0"/><rect x="22" y="24" width="96" height="13" rx="6" fill="#ffe6c4"/><rect x="22" y="48" width="62" height="9" rx="4" fill="#ffe6c4" opacity=".7"/>`);
 g+=ad(372,330,'#4b7f8f',`<circle cx="75" cy="78" r="44" fill="#ffcf9a"/><path d="M 48 78 a 27 27 0 0 0 54 0Z" fill="#d9606a"/><rect x="146" y="36" width="150" height="16" rx="8" fill="#ffe6c4"/><rect x="146" y="68" width="112" height="10" rx="5" fill="#ffe6c4" opacity=".7"/><rect x="146" y="92" width="132" height="10" rx="5" fill="#ffe6c4" opacity=".7"/>`);
 g+=ad(744,276,'#7a5a9c',`<path d="M 40 112 L 92 40 L 144 112Z" fill="#f2a08a"/><path d="M 104 112 L 146 66 L 188 112Z" fill="#ffcf9a"/><rect x="26" y="122" width="150" height="10" rx="5" fill="#ffe6c4" opacity=".8"/>`);
 g+=`<rect y="322" width="1080" height="15" rx="7" fill="#c98a94"/><rect y="322" width="1080" height="5" fill="#ffd9ae"/>`;
 [[110,-5],[318,-7],[880,-6],[1010,-5]].forEach(([x,a])=>g+=`<g transform="translate(${x} 328) rotate(${a})"><rect x="-8" y="0" width="16" height="92" fill="#6b4684"/><rect x="-14" y="-10" width="28" height="22" rx="6" fill="#8a5c96"/><circle cx="0" cy="124" r="33" fill="none" stroke="#f7d2b4" stroke-width="12"/><path d="M -30 112 A 33 33 0 0 1 10 92" fill="none" stroke="#fff4dc" stroke-width="5"/></g>`);
 // сиденье
 g+=`<rect x="-20" y="962" width="1120" height="330" rx="34" fill="#2f6577"/>`+f('M -20 996 Q -20 962 14 962 H 1066 Q 1100 962 1100 996 V 1002 H -20Z','#7fb0a8');
 for(let y=1024;y<1290;y+=44)for(let x=(y/44|0)%2*26-10;x<1100;x+=52)g+=`<path d="M ${x} ${y} l 9 -9 l 9 9 l -9 9Z" fill="#478693" opacity=".75"/>`;
 g+=l('M 270 975 V 1270 M 812 975 V 1270','#214d61',6)+`<rect x="-20" y="1262" width="1120" height="112" rx="30" fill="#3a7886"/>`+f('M -20 1290 Q -10 1262 14 1262 H 1080 V 1278 H -20Z','#8cbcb0')+`<rect y="1360" width="1080" height="210" fill="#33234f"/>`;
 for(let i=0;i<16;i++)g+=`<rect x="${20+i*68}" y="1430" width="40" height="8" rx="4" fill="#4a3468"/><rect x="${20+i*68}" y="1452" width="40" height="8" rx="4" fill="#4a3468"/>`;
 g+=`<path d="M 0 1560 H 1080 V 1920 H 0Z" fill="#7c5277"/>`+f('M 0 1560 H 1080 V 1572 H 0Z','#54365f');
 for(let i=0;i<70;i++)g+=`<ellipse cx="${R(0,1080)}" cy="${R(1590,1915)}" rx="${R(3,8)}" ry="${R(1.5,3)}" fill="${i%2?'#9a6a88':'#633f68'}"/>`;
 return g}

function kai(){let g='';const J='#34315f',JS='#231f48',JL='#4b4780',P='#6d5a86',PS='#523f6d';
 // ноги
 for(const[x,m]of[[600,-1],[806,1]]){g+=`<g transform="translate(${x} 0) scale(${m} 1)">`+s('M -46 1390 L 44 1390 L 34 1650 L -40 1650Z',PS,f('M -60 1380 H 60 V 1452 Q 0 1476 -60 1452Z','#34284e'))+s('M -46 1626 H 42 L 50 1672 Q 74 1694 70 1724 H -52 Q -58 1680 -46 1626Z','#f4e3d6',f('M -70 1698 H 90 V 1740 H -70Z','#d2646a')+f('M -60 1610 H -14 V 1700 H -60Z','#c9a6b4')+l('M -8 1646 L 38 1640 M -6 1664 L 44 1660','#8a5f88',7))+'</g>'}
 g+=s('M 552 1210 C 530 1290 520 1350 532 1396 C 544 1436 660 1440 676 1398 C 690 1350 700 1300 706 1270 C 712 1300 720 1350 734 1398 C 752 1440 866 1436 876 1394 C 886 1346 876 1290 856 1210Z',P,f('M 672 1240 C 690 1300 668 1380 640 1440 H 706 V 1240Z M 850 1220 C 856 1300 850 1380 820 1440 H 900 V 1220Z',PS)+f('M 520 1240 Q 700 1330 890 1236 L 890 1200 H 520Z','#3f3060',.8)+f('M 520 1404 Q 604 1424 690 1404 V 1450 H 520Z M 722 1404 Q 806 1424 890 1404 V 1450 H 722Z','#43335e')+l('M 706 1272 V 1330','#3f3060',7)+l('M 560 1330 Q 600 1350 640 1326 M 770 1330 Q 810 1350 850 1322',PS,6),'#f0a58c');
 // куртка
 g+=s('M 640 850 C 590 862 556 890 544 950 C 528 1060 530 1180 540 1270 C 640 1306 780 1306 872 1266 C 884 1170 886 1050 862 940 C 848 890 810 862 762 850Z',J,f('M 800 850 C 780 1000 820 1120 790 1310 H 900 V 850Z',JS)+f('M 540 1180 Q 580 1130 600 1040 Q 612 1160 560 1290 H 520Z',JS)+l('M 700 960 V 1300','#17143a',7)+f('M 712 1040 H 722 V 1052 H 712Z M 712 1130 H 722 V 1142 H 712Z','#ffcf9a'),'#ff9d7e');
 // свитер и капюшон
 g+=s('M 650 846 Q 700 900 754 846 L 772 900 Q 704 990 632 900Z','#f0d9d2',f('M 700 850 H 790 V 990 H 700Z','#c6a3b8')+l('M 650 866 Q 702 920 756 866','#a987a6',5));
 g+=f('M 666 760 H 738 V 868 Q 702 898 666 868Z',C.skS);
 g+=s('M 640 838 C 596 850 590 900 628 948 L 690 1010 C 660 950 648 900 662 852Z',JL,'','#ffb08a')+s('M 766 838 C 810 850 818 900 776 948 L 712 1010 C 744 950 756 900 744 852Z',JL,f('M 780 840 H 830 V 1000 H 740Z',J));
 // рука справа в кармане
 g+=s('M 838 900 C 896 960 912 1080 896 1170 C 886 1220 838 1240 806 1222 C 800 1190 812 1170 830 1140 C 824 1060 812 990 838 900Z',J,f('M 868 900 H 930 V 1240 H 850 C 890 1120 880 1000 868 900Z',JS),'')+l('M 790 1190 Q 812 1216 836 1228','#17143a',7)+l('M 836 930 Q 818 1000 830 1130','#17143a',5,.8);
 return g}
function kaiHead(){const H='#2c2850',HS='#1d1938',HL='#5d5690';let g=`<g transform="translate(704 668) rotate(-4)">`;
 g+=f('M -108 -40 C -118 40 -104 84 -84 118 L -60 92 L 70 92 L 88 122 C 112 80 122 30 112 -40Z',HS);
 for(const m of[-1,1])g+=`<g transform="scale(${m} 1)">`+f('M 84 6 Q 114 -6 108 28 Q 102 54 80 48Z',m<0?C.sk:C.skS)+'</g>';
 g+=s('M -92 -30 C -95 34 -80 76 -42 104 Q -4 128 36 104 C 74 78 94 34 92 -30 C 88 -110 -88 -110 -92 -30Z',C.sk,f('M 50 -100 C 40 -20 78 30 28 130 H 120 V -100Z',C.skS,.75)+f('M -100 -110 H 100 V -14 L 70 -22 L 40 2 L 20 -20 L -30 14 L -46 -8 L -84 24 H -100Z',C.skS,.8)+`<ellipse cx="-56" cy="58" rx="27" ry="14" fill="#f0626e" opacity=".6"/><ellipse cx="38" cy="60" rx="27" ry="14" fill="#e0566a" opacity=".5"/>`+l('M -66 62 l 5 -10 M -56 63 l 5 -10 M -46 62 l 5 -10','#c9405a',3));
 // глаза: смотрит вниз-влево на неё
 for(const x of[-50,28]){const e=`M ${x-25} 22 C ${x-20} 2 ${x+18} -2 ${x+25} 18 C ${x+23} 40 ${x-20} 44 ${x-25} 22Z`;g+=f(e,'#fbeee6')+clip(e,`<ellipse cx="${x-9}" cy="26" rx="14.5" ry="18" fill="#2b5f86"/><ellipse cx="${x-9}" cy="35" rx="9.5" ry="7" fill="#8fd6dc"/><ellipse cx="${x-9}" cy="24" rx="6" ry="8" fill="#1a1436"/><circle cx="${x-14}" cy="17" r="4.4" fill="#fff"/>`+f(`M ${x-30} -10 H ${x+30} V 10 Q ${x} 6 ${x-30} 18Z`,'#8a5a80',.45))+f(`M ${x-29} 24 C ${x-22} -4 ${x+20} -8 ${x+29} 20 C ${x+18} 5 ${x-14} 6 ${x-29} 24Z`,C.ink)}
 
 g+=l('M -18 52 Q -24 58 -16 61','#9a4a62',4)+l('M -34 84 Q -26 78 -17 84 Q -8 90 0 83','#7a2f4c',5);
 g+=`<g transform="translate(52 66) rotate(-18)"><rect x="-21" y="-8" width="42" height="17" rx="8" fill="#ffe0b4"/><rect x="-7" y="-6" width="14" height="13" fill="#e0ac88"/></g>`;
 const hair='M -106 40 C -122 0 -130 -50 -112 -96 L -130 -92 C -116 -126 -96 -140 -78 -148 L -84 -168 C -56 -174 -30 -178 -14 -174 L 2 -192 C 18 -186 30 -178 38 -170 C 74 -164 98 -140 110 -112 L 126 -108 C 128 -60 124 0 108 42 L 98 8 L 88 28 C 84 4 82 -14 78 -34 C 72 -18 62 -8 48 0 C 50 -18 46 -34 38 -48 C 28 -24 10 -4 -14 8 C -12 -10 -16 -28 -22 -40 C -34 -16 -52 4 -76 16 C -78 2 -80 -10 -84 -22 C -90 0 -96 22 -106 40Z';
 g+=s(hair,H,f('M 40 -190 C 90 -120 60 -60 90 60 H 150 V -190Z',HS)+f('M -22 -40 C -14 -80 0 -110 14 -130 C 14 -90 20 -60 38 -48 L 10 -20Z',HS,.8)+f('M -84 -22 C -86 -60 -74 -90 -60 -108 C -60 -80 -44 -56 -22 -40 L -50 -14Z',HS,.6)+f('M -108 -84 C -88 -116 -48 -130 -10 -128 L -22 -112 L -36 -118 L -48 -100 L -62 -110 L -74 -90 L -86 -96 L -98 -76Z',HL,.9)+f('M 12 -170 C -8 -130 -22 -60 -14 8 C 6 -4 16 -14 24 -24 C 12 -70 18 -120 34 -168Z','#e9e2f2')+f('M 26 -166 C 14 -120 12 -70 24 -24 L 34 -40 C 24 -80 26 -120 40 -164Z','#a99ac4')+l('M -106 40 C -122 0 -130 -50 -112 -96 L -130 -92 C -116 -126 -96 -140 -78 -148 L -84 -168 C -56 -174 -30 -178 -14 -174 L 2 -192 L 38 -170','#ff9d7e',12));
 g+=l('M -70 -8 Q -54 -20 -34 -14 M 12 -16 Q 32 -26 52 -14','#17132e',5,.9);
 return g+'</g>'}

function ria(){const S='#cfc6e4',SS='#a294c8',SL='#fff6ee',RR='#c23a58',J='#d24a5c',JS='#9c2d52',JL='#ff8a7a';let g='';
 // волосы сзади
 g+=s('M 430 800 C 360 850 340 980 304 1090 C 300 1120 300 1140 300 1150 C 320 1160 334 1160 344 1150 C 350 1180 344 1200 336 1220 C 380 1210 410 1180 420 1150 L 520 1040 L 540 800Z',RR,f('M 420 760 H 580 V 1240 H 400Z','#7c2148'));
 // ноги
 const T='#3d2f5e',TS='#2a2046';
 for(const[x,m]of[[372,-1],[494,1]])g+=`<g transform="translate(${x} 0) scale(${m} 1)">`+s('M -38 1380 L 38 1380 L 32 1640 L -34 1640Z',T,f('M -60 1370 H 60 V 1446 Q 0 1464 -60 1446Z',TS)+f('M -50 1380 H -8 V 1660 H -50Z',TS,.7))+s('M -42 1570 H 40 L 44 1662 Q 64 1686 60 1724 H -44 Q -50 1652 -42 1570Z','#7a4460',f('M -60 1698 H 80 V 1740 H -60Z','#2a1d46')+f('M -50 1560 H -12 V 1700 H -50Z','#552a48')+l('M -4 1598 L 36 1594 M -4 1618 L 38 1614 M -2 1638 L 42 1634','#ffcf9a',5))+'</g>';
 // юбка
 g+=s('M 304 1196 C 280 1260 262 1340 280 1410 C 330 1440 400 1436 432 1424 C 480 1438 540 1432 576 1404 C 590 1340 580 1260 562 1192Z','#5c4b8c',f('M 270 1210 Q 430 1310 590 1210 V 1180 H 270Z','#33285a',.85)+f('M 268 1382 Q 350 1412 432 1396 Q 510 1408 590 1376 V 1450 H 268Z','#382c5e')+f('M 418 1290 C 424 1340 424 1380 420 1440 H 452 C 446 1380 444 1330 440 1280Z','#3f3268')+l('M 330 1286 Q 318 1340 324 1400 M 372 1296 Q 366 1350 368 1410 M 494 1292 Q 502 1350 502 1410 M 536 1280 Q 546 1340 544 1398','#463874',6)+l('M 274 1372 Q 350 1402 432 1386 Q 510 1398 584 1366','#ffb08a',5,.9),'#ffb08a');
 // бомбер
 g+=s('M 390 938 C 330 952 292 990 280 1050 C 268 1110 270 1180 284 1244 C 370 1276 490 1276 566 1244 C 580 1160 582 1040 560 960 C 520 930 440 926 390 938Z',J,f('M 500 930 C 520 1040 500 1140 520 1280 H 620 V 930Z',JS)+f('M 300 1200 Q 350 1160 360 1080 Q 380 1180 330 1280 H 280Z',JS)+f('M 280 1226 Q 420 1262 580 1222 V 1290 H 270Z','#2f2450'),JL);
 g+=s('M 410 936 C 420 1010 424 1090 424 1236 L 476 1238 C 480 1110 486 1020 500 936Z','#f6e4dc',f('M 456 930 H 510 V 1250 H 452Z','#cbaabc')+l('M 414 968 Q 456 1012 498 966','#a987a6',5));
 g+=l('M 408 940 C 420 1010 424 1090 424 1236 M 502 940 C 488 1020 480 1110 476 1238','#2f2450',15);
 g+=f('M 432 880 H 492 V 952 Q 462 976 428 950Z',C.skS)+l('M 428 926 Q 462 948 494 926','#2a1d46',13)+`<circle cx="462" cy="950" r="7" fill="#ffd98f"/>`;
 // рукава, ладони спрятаны
 g+=s('M 352 966 C 296 1000 274 1090 286 1160 C 294 1212 370 1240 440 1218 L 446 1156 C 400 1160 372 1146 366 1116 C 368 1060 380 1010 352 966Z',J,f('M 290 1130 C 320 1190 380 1200 450 1184 V 1250 H 270Z',JS)+l('M 330 1070 Q 330 1110 350 1140',JS,8),JL);
 g+=s('M 540 976 C 590 1010 596 1110 578 1172 C 560 1220 510 1232 452 1220 L 448 1160 C 490 1160 510 1146 514 1110 C 514 1060 512 1010 540 976Z',J,f('M 556 970 H 620 V 1250 H 450 V 1196 C 540 1200 570 1130 556 970Z',JS));
 g+=s('M 418 1150 Q 448 1140 478 1152 L 480 1226 Q 448 1238 416 1224Z','#2f2450',l('M 428 1150 V 1230 M 442 1148 V 1232 M 456 1148 V 1232 M 470 1152 V 1228','#584a86',4));
 return g}
function riaHead(){const S='#d3cae8',SS='#a598cb',SL='#fffaf0',RR='#c23a58';let g=`<g transform="translate(506 830) rotate(19)">`;
 g+=f('M -112 -50 C -126 40 -112 110 -96 150 C -60 130 -20 128 0 132 C 30 128 52 126 70 138 C 104 96 122 30 112 -50Z',SS);
 g+=s('M -90 -26 C -94 36 -80 74 -44 100 Q -4 124 34 100 C 74 74 92 36 90 -26 C 86 -106 -86 -106 -90 -26Z','#f8bfa8',f('M 46 -100 C 44 -10 74 40 20 130 H 120 V -100Z','#d58c94',.7)+f('M -100 -110 H 100 V 2 L 70 -10 L 40 10 L 6 -8 L -30 12 L -60 -6 L -80 40 H -100Z','#d58c94',.75)+`<ellipse cx="-52" cy="60" rx="29" ry="15" fill="#f2606e" opacity=".62"/><ellipse cx="42" cy="60" rx="28" ry="15" fill="#e4566a" opacity=".55"/>`+l('M -64 64 l 5 -10 M -53 65 l 5 -10 M -42 64 l 5 -10','#cf425c',3));
 for(const x of[-46,34])g+=f(`M ${x-29} 24 Q ${x} 50 ${x+29} 22 Q ${x} 40 ${x-29} 24Z`,C.ink)+l(`M ${x-22} 33 L ${x-31} 40 M ${x-10} 39 L ${x-14} 49 M ${x+22} 32 L ${x+31} 38 M ${x+10} 38 L ${x+14} 48`,C.ink,4.4)+l(`M ${x-22} 14 Q ${x} 22 ${x+22} 12`,'#b56a80',3);
 g+=l('M -70 -16 Q -48 -26 -28 -18 M 16 -18 Q 38 -28 58 -18','#8a7bb4',5)+l('M -8 54 Q -3 59 -8 62','#a04c64',3.6)+f('M -15 80 Q -4 74 8 80 Q 8 94 -3 95 Q -14 94 -15 80Z','#8c2f4e')+f('M -9 91 Q -3 86 4 91 Q -2 96 -9 91Z','#f08a8a');
 g+=`<circle cx="-22" cy="52" r="2.6" fill="#7a2f4c"/>`;
 const h='M -90 160 C -120 110 -128 20 -118 -50 C -108 -126 -60 -160 2 -160 C 70 -160 114 -116 116 -44 C 118 20 116 80 98 128 C 92 90 90 50 86 4 C 78 0 72 -6 66 -14 C 60 0 52 10 40 18 C 38 4 34 -6 28 -14 C 18 2 6 12 -10 18 C -10 4 -14 -8 -20 -16 C -30 2 -42 12 -58 16 C -58 4 -62 -6 -66 -14 C -76 20 -70 100 -90 160Z';
 g+=s(h,S,f('M 40 -170 C 90 -110 74 -50 92 140 H 140 V -170Z',SS)+f('M -66 -14 C -62 -50 -48 -84 -30 -104 C -36 -70 -30 -40 -20 -16 L -44 6Z',SS,.55)+f('M 28 -14 C 24 -50 30 -80 40 -104 C 46 -70 54 -40 66 -14 L 48 8Z',SS,.7)+f('M -20 -16 C -16 -50 -8 -74 2 -96 C 6 -60 14 -36 28 -14 L 0 8Z',SS,.35)+f('M -110 -66 C -84 -104 -40 -118 20 -116 L 10 -98 L -4 -106 L -18 -84 L -34 -98 L -46 -74 L -62 -88 L -74 -62 L -88 -74 L -102 -44Z',SL,.95)+f('M 34 -114 C 60 -110 78 -98 88 -82 L 78 -78 L 66 -92 L 56 -84Z',SL,.6)+f('M 98 128 C 92 90 90 50 86 4 L 100 20 V 128Z',RR)+l('M -90 160 C -120 110 -128 20 -118 -50 C -108 -126 -60 -160 2 -160 C 40 -160 60 -152 74 -140','#ffc79a',13));
 g+=l('M 2 -158 C -12 -186 -44 -196 -66 -184',S,11)+`<g transform="translate(-66 -40) rotate(-10)"><path d="M -4 -26 L 17 -26 L 7 -6 L 21 -6 L -12 30 L -3 4 L -18 4Z" fill="#ffc94f"/><path d="M 17 -26 L 7 -6 L 21 -6 L -12 30 L -5 8 L 4 -4 L -3 -4Z" fill="#e08a3c"/></g>`;
 g+='</g>';
 // пряди поверх бомбера
 g+=s('M 392 838 C 372 930 372 1000 340 1080 C 326 1112 312 1130 296 1146 C 330 1148 354 1132 366 1112 C 368 1136 364 1154 356 1170 C 392 1152 412 1110 416 1060 C 422 1000 420 950 432 900Z',S,f('M 420 860 C 400 960 410 1060 372 1160 H 440 V 860Z',SS)+l('M 398 900 C 386 980 384 1030 358 1092','#a598cb',4),'#ffc79a');
 return g}
const wire=()=>l('M 604 706 C 590 860 640 940 610 1030 C 590 1090 640 1110 652 1170','#fff4e4',5)+l('M 582 862 C 600 930 590 960 612 1020','#fff4e4',5)+`<circle cx="605" cy="703" r="9" fill="#fff4e4"/><circle cx="583" cy="862" r="9" fill="#fff4e4"/>`;

const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="256 232 680 1209"><defs>
<linearGradient id="sky" x2="0" y2="1"><stop offset="0" stop-color="#5d4a9a"/><stop offset=".3" stop-color="#c9628e"/><stop offset=".55" stop-color="#ff9676"/><stop offset=".72" stop-color="#ffd28a"/></linearGradient>
<linearGradient id="sea" x2="0" y2="1"><stop offset="0" stop-color="#f59a80"/><stop offset="1" stop-color="#6d4a8c"/></linearGradient>
<linearGradient id="wall" x2="0" y2="1"><stop offset="0" stop-color="#5a3c78"/><stop offset=".5" stop-color="#7d4f80"/><stop offset="1" stop-color="#4a3066"/></linearGradient>
<linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd08a" stop-opacity="0"/><stop offset=".22" stop-color="#ffd08a" stop-opacity=".7"/><stop offset="1" stop-color="#ff9a6a" stop-opacity=".1"/></linearGradient>
<radialGradient id="vig" cx=".48" cy=".46" r=".75"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#6a4a8c"/></radialGradient>
<filter id="b30" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="30"/></filter><filter id="b14" x="-.5" y="-.5" width="2" height="2"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="gr"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="4"/><feColorMatrix type="saturate" values="0"/></filter></defs>
${train()}<ellipse cx="600" cy="1724" rx="370" ry="26" fill="#3a2350" opacity=".6"/><path d="M 260 1262 H 900 V 1330 H 260Z" fill="#1d3f58" opacity=".45" filter="url(#b14)"/>
${kai()}${ria()}${kaiHead()}${riaHead()}${wire()}
<g style="mix-blend-mode:overlay"><path d="M -40 946 L 560 946 L 330 1920 L -40 1920Z" fill="url(#ray)"/><path d="M 720 946 L 850 946 L 640 1920 L 470 1920Z" fill="url(#ray)" opacity=".8"/></g>
<g style="mix-blend-mode:soft-light"><path d="M 60 1600 L 520 1600 L 380 1920 L -80 1920Z M 600 1600 L 900 1600 L 860 1920 L 480 1920Z" fill="#ffd08a"/></g>
<g style="mix-blend-mode:screen"><circle cx="338" cy="700" r="380" fill="#ff8a4a" opacity=".28" filter="url(#b30)"/>${Array.from({length:44},(_,i)=>`<circle cx="${i%2?R(256,330):R(890,934)}" cy="${R(420,1400)}" r="${R(1,3.2)}" fill="#ffd9a0" opacity="${R(.25,.85)}"/>`).join('')}</g>
<rect width="1080" height="1920" fill="url(#vig)" style="mix-blend-mode:multiply"/><rect width="1080" height="1920" filter="url(#gr)" opacity=".16" style="mix-blend-mode:soft-light"/></svg>`;
(async()=>{const k=+process.argv[2]||1,b=await chromium.launch(),g=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:k});await g.setContent(`<body style="margin:0;background:#000">${svg}`);await g.screenshot({path:'kadr.png'});await b.close()})();
