/* проба вида по разбору референса (style-guide/rb-stil/razbor-referensa.md). Только с PROBA=1, время 200–205 */
import mC from './shrift/m800c.woff2';import mL from './shrift/m800l.woff2';
for(const[u,r]of[[mC,'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'],[mL,'U+0000-00FF,U+2013-2026']]){const f=new FontFace('Mont',`url(${u})`,{weight:'800',unicodeRange:r});await f.load();document.fonts.add(f)}
for(const q of S)q.b=Math.min(q.b,200);MORG.ria.push(201.25,204.6);MORG.kai.push(201.5,203.95);
// жёсткий свет сбоку, заполняющего почти нет, за спиной холодная кромка. f: заполняющий, bt: насколько притушен фон
MOOD.ulz={bg:grad('#2a1030','#6a1c34','#e0683c'),h:['#b8606c','#30101c',.5],k:['#fff0ea',3.4,[-9,5.5,7]],r:['#7a8cff',3.4,[9,7,-6]],s:['#ff5a2a',1.9,[9,3,4]],ex:.94,t:['#ff7a6a','#4a1a5a',.25],fog:['#7a2838',20,80],f:.1,bt:.36,bl:.42};
MOOD.krs={...MOOD.ulz,h:['#a83a3a','#20060c',.5],k:['#ff9a5c',4.4,[8,4,7]],r:['#4a70ff',4.2,[-9,7,-6]],s:['#ff3a2a',1.2,[-8,3,2]],t:['#ff4a3a','#3a0a20',.3],f:.06,bt:.3,bl:.4};
MOOD.sin={bg:grad('#020208','#070920','#1c1030'),h:['#5a68b8','#08060f',.5],k:['#f2f4ff',3.5,[1,5,10]],r:['#5a78ff',4.2,[-4,7,-9]],s:['#7a8cff',.7,[9,3,-4.5]],ex:1.0,t:['#6a78e8','#1a0a30',.25],fog:['#0a0a1c',12,44],f:.1,bt:.4,bl:.6,dim:1};
const vz=(a,b,k)=>key.color.set(a).lerp(new T.Color(b),k);
// 1. идёт на нас, тычет пальцем. Свет за полторы секунды из оранжевого становится розово-белым
const aS=plan(par(0,-6.2,0),hod(199.6,2.1,6,[0,-6.2],[0,-.6],0,'l',.26),nol);
const aR=G(igra('ria',{lean:.1,o:1,br:.9,rs:.3,re:.25,ro:.12,ls:-.25,lo:.14,le:.3,m:'flat'},[[199.7,{rs:-.35,ls:.5},.3],[200.02,{rs:.4,ls:-.3},.32],[200.35,{rs:1.34,re:.06,ro:.16,ls:-.3,lean:.2,hx:-.08},.26],[200.95,{rs:1.28,lean:.14,hz:.09},.2],[201.12,{rs:1.5,lean:.22},.16]]),aS,{po:1,vol:{k:1.2}});
shot(200,201.4,'street','ulz',u=>{const t=200+1.4*u,z=aR(t).z;return{p:[-.5,3.3,z+mix(9.9,8.6,ease(u))],l:[-.3,mix(3.3,3.6,ease(u)),z],f:40}},{R:aR,zem:nol,on:t=>{vz('#ff8a3c','#fff0ea',ease((t-200)/1.0));key.intensity=mix(2.6,3.4,ease(t-200))}});
// 2. он попался: отшатнулся
const bS=plan(par(0,-4,0),hod(201.55,.5,2,[0,-4],[0,-4.9],0,'r',.14),nol);
const bK=G(igra('kai',{o:.8,hy:.5,gx:.8,rs:.05,ro:.08,ls:.05,lo:.08,m:'flat'},[[201.42,{hy:0,gx:0},.16],[201.52,{e:'shok',lean:-.16,hx:-.1,ro:.34,lo:.34,re:.5,le:.5,rs:.35,ls:.35},.18],[201.85,{lean:-.08,hx:0,gx:-.5},.22]]),bS,{po:1,vol:{k:1.5}});
shot(201.4,202.2,'street','krs',cam([-.3,4.1,2.2],[0,4.15,-4],38,[-.2,4.1,1.4],[0,4.25,-4.4],38),{K:bK,zem:nol});
// 3. её лицо во весь экран
const cR=G(igra('ria',{o:.95,br:.7,lean:.1,rs:.1,ls:.1,ro:.1,lo:.1,hy:-.35,hz:.05,m:'flat'},[[202.22,{hy:0,hz:-.05,br:1,o:.85},.22],[202.55,{hx:-.07,lean:.2},.3]]),plan(par(0,-4,.9),[],nol),{po:1,ry:.9,vol:{k:1.6}});
shot(202.2,203,'street','sin',u=>{const d=mix(5.9,4.3,ease(u));return{p:[Math.sin(.9)*d+.35,4.0,-4+Math.cos(.9)*d],l:[.35,3.98,-3.75],f:38}},{R:cR,zem:nol});
// 4. признался криком, кадр завален
const dS=plan(par(0,-4,1.0),[],nol),dK=G(igra('kai',{e:'krik',lean:-.05,rs:.5,re:1.1,ro:.25,ls:.5,le:1.1,lo:.25,hz:-.06,m:'flat'},[[203.02,{rs:1.15,ls:1.15,ro:.5,lo:.5,lean:.16,hx:-.1,hz:.08},.18],[203.45,{hz:-.1,hy:.14,lean:.1},.16],[203.66,{hz:.07,hy:-.1},.16]],{}),dS,{po:1,ry:1,dr:.55,vol:{k:2.2}});
shot(203,203.85,'street','sin',u=>{const d=mix(7.4,6.3,ease(u));return{p:[Math.sin(1.0)*d,2.9,-4+Math.cos(1.0)*d],l:[0,4.0,-4],f:40,kr:.2}},{K:dK,zem:nol});
// 5. она уже уводит его: идёт впереди, подмигивает и машет
const eS=plan(par(-1.15,-6.4,0),hod(203.5,2.1,6,[-1.15,-6.4],[-1.15,-2.2],0,'r',.24),nol),eT=plan(par(2.8,-8.9,0),hod(203.7,2.1,6,[2.8,-8.9],[2.8,-4.9],0,'l',.22),nol);
const eR=G(igra('ria',{o:1,br:-.1,rs:.3,ro:.12,ls:-.2,lo:.12,m:'smile',hy:.3,hz:.05},[[203.95,{hy:-.02,rs:2.55,ro:.3},.34],[204.28,{ro:.52},.17],[204.46,{ro:.26},.17],[204.64,{ro:.52},.17],[204.3,{wink:1,hz:.14},.2],[204.82,{ro:.28},.17]]),eS,{po:1,vol:{k:1.3}});
const eK=G(igra('kai',{o:.75,hx:.1,rs:.2,ro:.08,ls:-.2,lo:.08,lean:.06,m:'flat'},[[204.0,{rs:-.25,ls:.25},.34],[204.36,{rs:.25,ls:-.25,hx:0,hy:-.2,gx:-.5},.34],[204.72,{rs:-.2,ls:.2},.34]]),eT,{po:1,vol:{k:1.2}});
shot(203.85,205,'street','ulz',u=>({p:[.35,3.3,mix(15.4,14.8,ease(u))],l:[.35,mix(3.5,3.6,u),-5],f:42}),{R:eR,K:eK,zem:nol,on:()=>{fill.intensity=.45}});
window.RK=[ria,kai];
