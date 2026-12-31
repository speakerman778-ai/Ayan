// фактура для всего мира: дерево, ткань, шерсть, камень, краска. Рисуется прямо в материале, по форме предмета
import * as T from 'three';
const K={wood:1,cloth:2,fur:3,stone:4,paint:5,food:6};
const W='a8683f 8a5230 5a3424 6a3f3c 7a4a34 c8794a b56a3f 8a5a3a 6a3a24 5a3440 4a2c3a'.split(' '),F='3f7f8c 387480 4c94a2 d8587a c84a6c f4e2ee e8a0b8 d8785a c8664a 6f9ad0 5fb8a8 ffc94f'.split(' '),U='e0a868 8a93ad 6f7894 5a6280 3a3444 8a5a40'.split(' '),FO='e09a4c e8b070 c98040 fff2ec ff9ab8 ffc850'.split(' ');
export const kind=c=>{const h=String(c).replace('#','').toLowerCase();return W.includes(h)?'wood':F.includes(h)?'cloth':U.includes(h)?'fur':FO.includes(h)?'food':'paint'};
const NS=`float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float dt(vec3 p,vec3 n){vec3 a=abs(n);vec2 q=a.y>.6?p.xz:a.x>.6?p.zy:p.xy;
#if KD==1
 vec3 s=SZ.x>SZ.y&&SZ.x>SZ.z?p.yzx:SZ.y>SZ.z?p.xzy:p.xyz;float g=n3(vec3(s.xy*5.,s.z*.55)+3.);return .5+.34*sin((g*7.+s.x*3.)*3.)*.6+.3*(n3(vec3(s.xy*30.,s.z*1.6))-.5);
#elif KD==2
 vec2 w=q*78.;float f=smoothstep(15.,5.,length(vP2));return .5+(sin(w.x)*sin(w.y)*.2)*f+.42*(n3(p*2.2)-.5)+.25*(n3(p*14.)-.5);
#elif KD==3
 vec3 s=vec3(q*vec2(15.,4.),1.);return .5+.62*(n3(s+n3(p*3.)*2.)-.5)+.35*(n3(p*2.)-.5);
#elif KD==4
 vec2 b=q*vec2(.9,1.5);b.x+=step(1.,mod(b.y,2.))*.5;vec2 c=fract(b);float m=smoothstep(.0,.07,c.x)*smoothstep(1.,.93,c.x)*smoothstep(.0,.1,c.y)*smoothstep(1.,.9,c.y);return mix(.02,.42+.35*h3(vec3(floor(b),1.)),m)+.25*(n3(p*6.)-.5);
#elif KD==6
 return .5+.25*(n3(p*9.)-.5)+.5*(n3(p*2.4)-.5)+.3*(n3(p*40.)-.5)+.55*clamp(p.y*.9,-.3,.45)*step(.2,p.y+.6);
#else
 return .5+.34*(n3(p*1.7)-.5)+.2*(n3(p*7.)-.5)+.14*(n3(p*26.)-.5);
#endif
}
`;
export function detail(m,k='paint',amp=1){if(m.userData.dt)return m;m.userData.dt=1;const A={wood:.62,cloth:.34,fur:.6,stone:.75,paint:.42,food:.45}[k]*amp,Bm={wood:.035,cloth:.004,fur:.035,stone:.07,paint:.012,food:.009}[k];
 m.defines={...(m.defines||{}),KD:K[k]};const old=m.onBeforeCompile;m.customProgramCacheKey=()=>'dt'+k+A;
 m.onBeforeCompile=(s,r)=>{old&&old(s,r);s.vertexShader='varying vec3 vP3,vN3,vP2;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP3=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));vN3=normal;vP2=(modelViewMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader='varying vec3 vP3,vN3,vP2;\nconst vec3 SZ=vec3('+(m.userData.sz||[1,2,1]).map(v=>v.toFixed(3)).join(',')+');\n'+NS+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float dv=dt(vP3,normalize(vN3));diffuseColor.rgb*=1.+(dv-.5)*${A.toFixed(3)};float ew=clamp(length(fwidth(normalize(vN3)))*-vP2.z*.05,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,min(diffuseColor.rgb*1.28+.03,vec3(1.)),ew*.75);`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float bx=dFdx(dv)*${Bm.toFixed(3)},by=dFdy(dv)*${Bm.toFixed(3)};vec3 r1=cross(sy,normal),r2=cross(normal,sx);float d=dot(sx,r1);vec3 gr=sign(d)*(bx*r1+by*r2);normal=normalize(abs(d)*normal-gr);}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(dv-.5)*.35,.08,1.);')};return m}
