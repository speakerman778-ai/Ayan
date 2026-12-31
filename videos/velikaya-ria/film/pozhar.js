// горящий дом: кирпичный фасад, пролом двери, огонь в окнах, искры, дым
import * as T from 'three';import {B,std,glow} from './mir.js';import {cv,tex} from './chasti.js';import {seed,rnd,rr} from '../../../style-guide/bloki-3d/hair.js';
const FL=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:{value:0}},vertexShader:'attribute vec4 a;varying vec2 v;varying float s;void main(){v=uv;s=a.w;vec4 m=modelViewMatrix*vec4(a.xyz,1.);m.xy+=(position.xy+vec2(0.,.5))*vec2(1.,1.9)*fract(a.w*7.13)*1.5+position.xy*1.1;gl_Position=projectionMatrix*m;}',
 fragmentShader:`uniform float t;varying vec2 v;varying float s;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=v;p.x+=(n(vec2(p.x*2.+s*9.,p.y*3.-t*3.-s*5.))-.5)*.55*p.y;float w=.4*pow(1.-p.y,.6)*smoothstep(0.,.12,p.y+.05);float d=w-abs(p.x-.5)-n(vec2(p.x*6.,p.y*5.-t*5.+s*3.))*.16*p.y;if(d<0.)discard;vec3 c=vec3(.8,.07,.012);c=mix(c,vec3(1.15,.26,.02),step(.05,d));c=mix(c,vec3(1.5,.72,.12),step(.13,d));gl_FragColor=vec4(c,.96);}`});
export function pozhar(){const g=new T.Group();seed(31);
 const br=tex(cv(1024,1024,x=>{x.fillStyle='#4a2e34';x.fillRect(0,0,1024,1024);for(let r=0;r<16;r++)for(let c=-1;c<8;c++){const l=rr(26,40);x.fillStyle=`hsl(${rr(4,16)},${rr(28,42)}%,${l}%)`;x.fillRect(c*128+(r%2)*64+4,r*64+4,120,56)}}));br.wrapS=br.wrapT=T.RepeatWrapping;br.repeat.set(.16,.16);const bm=std('#fff',{map:br});
 // стена из кусков вокруг проёмов
 const sh=new T.Shape();sh.moveTo(-11,0);sh.lineTo(11,0);sh.lineTo(11,17);sh.lineTo(-11,17);sh.lineTo(-11,0);const hole=(x,y,w,h)=>{const p=new T.Path();p.moveTo(x-w/2,y);p.lineTo(x+w/2,y);p.lineTo(x+w/2,y+h);p.lineTo(x-w/2,y+h);p.lineTo(x-w/2,y);sh.holes.push(p)};hole(0,.02,4.4,7);const W=[[-6.3,2.6],[6.3,2.6],[-6.3,10.2],[0,10.2],[6.3,10.2]];W.forEach(([x,y])=>hole(x,y,3.2,3.8));
 const wall=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.7,bevelEnabled:false}),bm);wall.position.z=-4.7;wall.castShadow=wall.receiveShadow=true;g.add(wall);
 B(g,60,.2,40,0,-.1,6,std('#4a4658'));B(g,24,.35,4,0,.1,-2.2,std('#77707e'));for(let i=0;i<4;i++)B(g,5.4,.22,.8,0,.35+.0*i,-3.2,std('#8a828c'));
 // внутри: раскалённый свет и балки
 const hot=new T.Mesh(new T.PlaneGeometry(22,17),new T.MeshBasicMaterial({map:tex(cv(256,256,x=>{const q=x.createLinearGradient(0,256,0,0);q.addColorStop(0,'#e07018');q.addColorStop(.45,'#a02c0c');q.addColorStop(1,'#2c0a0a');x.fillStyle=q;x.fillRect(0,0,256,256)}))}));hot.position.set(0,8.5,-8.5);g.add(hot);
 for(const[x,r]of[[-1.3,.5],[1.5,-.35],[-6,.4],[6.5,-.5]])B(g,.45,9,.45,x,4,-7,'#2a1614',.05,[0,0,r]);
 const fr='#f0dcc8',bk='#33201e';for(const[x,y]of W){for(const s of[-1,1])B(g,.3,4.3,.35,x+s*1.72,y+1.9,-3.9,fr,.04);B(g,3.8,.3,.4,x,y+3.95,-3.9,fr,.04);B(g,4.1,.32,.8,x,y-.12,-3.75,fr,.05);B(g,.16,3.8,.16,x,y+1.9,-4.2,bk);if(rnd()<.7)B(g,3.2,.16,.16,x,y+2.1,-4.2,bk,0,[0,0,rr(-.1,.1)]);
  const so=new T.Mesh(new T.PlaneGeometry(4.6,4.2),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(cv(128,128,q=>{const r=q.createRadialGradient(64,120,6,64,110,72);r.addColorStop(0,'rgba(16,8,10,.95)');r.addColorStop(1,'rgba(16,8,10,0)');q.fillStyle=r;q.fillRect(0,0,128,128)}))}));so.position.set(x,y+5.6,-3.95);g.add(so)}
 for(const s of[-1,1])B(g,.5,7.4,.6,s*2.4,3.6,-3.85,'#d8b898',.05);B(g,5.6,.6,.8,0,7.3,-3.8,'#d8b898',.06);B(g,2.1,6.4,.22,-3.3,3.2,-2.7,'#7a3a2a',.05,[0,1.15,.07]);
 B(g,22.6,.7,1.3,0,16.9,-4,'#5a3a3a',.08);B(g,23,.35,1,0,8.7,-3.85,'#c8a48c',.05);
 // обломки и угли
 for(let i=0;i<46;i++){const x=rr(-8,8),z=rr(-2.6,4.6),hotc=rnd()<.4;if(Math.abs(x)<2.6&&z>-1)continue;B(g,rr(.2,.9),rr(.12,.35),rr(.2,.6),x,.14,z,hotc?glow('#ff5a1a',2,'#401008'):'#3a2826',.03,[rr(-.3,.3),rr(0,3),rr(-.3,.3)])}
 // огонь
 const P=[];const add=(x,y,z,n,sx,sy)=>{for(let i=0;i<n;i++)P.push([x+rr(-sx,sx),y+rr(0,sy),z+rr(-.2,.2),rnd()])};W.forEach(([x,y])=>add(x,y+.4,-4.6,9,1.4,2));add(0,.6,-6.6,18,2.6,4);W.forEach(([x,y])=>add(x,y+3.9,-3.8,4,1.3,.5));for(let x=-10;x<11;x+=1.3)add(x,17,-4.4,3,.6,.9);for(const[x,z]of[[-5.4,-1.4],[5.2,-1.2],[-7,2],[7.2,1.4],[3.6,-2.6]])add(x,.3,z,5,.6,.3);
 const pl=new T.InstancedBufferGeometry();const q=new T.PlaneGeometry(1.5,1.5);pl.index=q.index;pl.attributes.position=q.attributes.position;pl.attributes.uv=q.attributes.uv;pl.setAttribute('a',new T.InstancedBufferAttribute(new Float32Array(P.flat()),4));pl.instanceCount=P.length;const f=new T.Mesh(pl,FL);f.frustumCulled=false;f.renderOrder=2;g.add(f);
 const L=[[0,4,-3,34],[-6,5,-1.5,20],[6,5,-1.5,20]].map(([x,y,z,k])=>{const l=new T.PointLight('#ff7a28',k,24,1.5);l.position.set(x,y,z);l.userData.k=k;g.add(l);return l});
 g.userData.L=L;g.userData.tick=t=>{FL.uniforms.t.value=t;L.forEach((l,i)=>l.intensity=l.userData.k*(.85+.15*Math.sin(t*13+i*2)*Math.sin(t*7.3+i)))};return g}
