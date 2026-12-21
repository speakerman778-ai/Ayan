// Быстрый рендер запечённой сцены: свет и фактуры уже в текстурах, здесь только блики, отражения, вода, огонь, пыль
import * as T from 'three';
const W = 1080, H = 1920, base = './data/';
const VS = `attribute vec3 col; attribute vec3 mp0,mp1,mn0,mn1; uniform vec2 arm; uniform float am,fr; varying vec3 vC,vP,vN,vO; varying vec2 vU;
void main(){ vec3 p=position,n=normal;
#ifdef MORPH
p+=mp0*arm.x+mp1*arm.y; n=normalize(n*(1.-arm.x-arm.y)+mn0*arm.x+mn1*arm.y);
#endif
#ifdef WATER
if(p.z>1.0885) p.z+=am*(sin(p.x*7.+fr*.42)+.6*cos(p.y*11.-fr*.36))*.6;
#endif
vC=col; vU=uv; vO=p; vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz; vN=mat3(modelMatrix)*n; gl_Position=projectionMatrix*viewMatrix*w; }`;
const FS = `precision highp float; precision highp sampler3D; uniform sampler3D lut; varying vec3 vC,vP,vN,vO; varying vec2 vU;
uniform sampler2D ma,ml,env,sky; uniform float UW,rough,spec,g,th,fl,fr,sc,da,seed; uniform vec3 fp,ep,sun; uniform vec4 fc0; uniform vec3 fc1; uniform float fst; uniform mat3 vr; uniform vec2 pr;
#include <common>
#include <tonemapping_pars_fragment>
vec2 eq(vec3 d){ return vec2(.5+atan(d.x,d.y)/6.2831853,.5+asin(clamp(d.z,-1.,1.))/3.14159265); }
vec3 E(vec3 d,float l){ return pow(textureLod(env,eq(d),l).rgb,vec3(2.2))/sc; }
float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ns(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
void out_(vec3 c,float a){ vec3 q=clamp((log2(max(c,1e-6))+10.)/15.,0.,1.); gl_FragColor=vec4(texture(lut,(q*47.+.5)/48.).rgb,a); } // точный AgX из Blender (lut.py)
float lod(float r){ return max(0.,log2(r*r*326.)); }
vec3 gg(vec3 N,vec3 V,vec3 L,float al,float w,vec3 f0){ vec3 Hh=normalize(L+V); float nl=max(dot(N,L),0.),nv=max(dot(N,V),.02),nh=max(dot(N,Hh),0.),a=min(1.,al+w),dn=nh*nh*(a*a-1.)+1.,D=a*a/(3.14159*dn*dn),k=.5/(nl*sqrt(nv*nv*(1.-a*a)+a*a)+nv*sqrt(nl*nl*(1.-a*a)+a*a)+1e-4); return (f0+(1.-f0)*pow(1.-max(dot(V,Hh),0.),5.))*D*k*nl; }
vec3 lights(vec3 P,vec3 N,vec3 V,vec3 Ls,float al,vec3 f0,float sh){ // солнце и два софтбокса сцены
 vec3 a=vec3(-3.2,-5.5,3.2)-P,b=vec3(3.4,-3.5,1.6)-P; float da2=dot(a,a),db2=dot(b,b);
 return gg(N,V,Ls,al,.01,f0)*7.5*vec3(1.,.63,.29)*sh+gg(N,V,normalize(a),al,.15,f0)*134./da2*vec3(1.,.79,.55)*mix(.4,1.,sh)+gg(N,V,normalize(b),al,.12,f0)*22./db2*vec3(1.,.645,.35); }
void main(){
#ifdef SKY
 vec3 d=normalize(vr*vec3((gl_FragCoord.xy/vec2(1080.,1920.)*2.-1.)*pr,-1.)); out_(pow(textureLod(sky,eq(d),0.).rgb,vec3(2.2))/.5,1.); return;
#endif
 vec3 N=normalize(vN),V=normalize(cameraPosition-vP); if(dot(N,V)<0.) N=-N; float nv=clamp(dot(N,V),0.,1.); vec3 R=reflect(-V,N); vec3 Ls=-normalize(sun); vec3 c; vec3 alb;
#ifdef FLAT
 if(fst==1.&&vP.z>.5&&vP.z<1.075) discard; // под водой контура не видно
 out_(fc0.rgb*fst,1.); return;
#endif
#ifdef FLAME
 float z=vU.y,f=(1.-pow(z,2.2))*fc0.a*(1.-pow(1.-pow(nv,.8),3.)); out_(mix(fc0.rgb,fc1,z)*fst,clamp(f,0.,1.)); return;
#endif
#ifdef FLASH
 out_(vec3(.267,1.,.238)*2.6,pow(nv,3.6)); return;
#endif
#ifdef DUST
 vec3 q=vec3(vO.x,vO.z,0.); float r=length(q),n=0.,a=.5; vec3 x=vec3(q.xy*2.2,seed*50.); for(int i=0;i<5;i++){ n+=ns(x)*a; a*=.6; x*=2.03; } n/=1.15; float k=min(max(1.-r+n*.9-.62,0.)*1.3,1.)*da*min(1.,max(0.,(1.-r)*4.)); out_(vec3(.66,.42,.22)*.85,min(1.,k*2.6)); return;
#endif
 float fre=.04+.96*pow(1.-nv,5.);
#ifdef DROP
 out_(E(R,1.)*(fre+.1)+vec3(.35,.45,.45)*.5,.35+.6*fre); return;
#endif
#ifdef WATER
 float top=smoothstep(.6,.95,abs(N.z)); gl_FragColor=vec4(mix(vec3(.68,.80,.74),vec3(.72,.87,.84),top)+fre*.15,1.); return;
#endif
#ifdef TEX
 alb=pow(texture2D(ma,vU).rgb,vec3(2.2)); vec3 li=pow(texture2D(ml,vU).rgb,vec3(2.2))/sc;
#ifdef FACE
 li=max(li,vec3(.75,.6,.5)*step(.25,alb.r));
#endif
#ifdef MORPH
 li=max(li,vec3(.5,.43,.37));
#endif
 c=alb*li;
#else
 c=pow(vC,vec3(2.2))/sc; alb=c/max(max(c.r,max(c.g,c.b)),.4)*.7;
#endif
#ifdef METAL
#ifndef TEX
 alb=fc1;
#endif
 float occ=1.;
#ifdef ENG
 occ=mix(1.,.35+.65*smoothstep(-.05,-.4,vO.z),smoothstep(.62,.7,ep.z)*step(ep.z,.72)*step(length(ep.xy),.1));
#endif
 c=(alb+(1.-alb)*pow(1.-nv,5.)*.6)*E(R,lod(rough))*occ+min(lights(vP,N,V,Ls,rough*rough,alb,occ)*mix(1.,occ,.5),12.);
#else
 { float nl=max(dot(N,Ls),0.),sh=1.;
#ifdef TEX
 sh=smoothstep(.25,.75,li.r/(2.39*nl+.4));
#endif
 c+=(E(R,lod(rough))*(.04+(max(1.-rough,.04)-.04)*pow(1.-nv,5.))+min(lights(vP,N,V,Ls,rough*rough,vec3(.04),sh),6.))*spec*(UW>0.&&vP.z<1.075&&vP.z>.5?.25:1.); }
#endif
#ifdef GROUND
 { vec3 e=ep+vec3(0.,0.,-.2)-vP; float t=dot(e,Ls); float ds=length(e-Ls*t)-.27; float s=(1.-smoothstep(-.09,.1+.05*t,ds))*step(0.,t); s*=1.-smoothstep(3.,5.,t); float ao=.45*(1.-smoothstep(.2,.55,length(e.xy)))*(1.-smoothstep(.2,.7,ep.z-.44)); c*=1.-max(s*.62,ao); }
#endif
 { vec3 l=fp-vP; float d2=dot(l,l); c+=alb*vec3(1.,.42,.16)*fl*.38*max(dot(N,l)/sqrt(d2),0.)/(39.5*max(d2,.03)); }
#ifdef FRONT
 float w=vO.z*.8+vO.x-th; if(w<-.013) discard; if(abs(w)<.013) c=vec3(.39,1.,.69)*5.;
#endif
#ifdef ENG
 if(g>0.){ float fa=1.-pow(nv,.7); c=mix(c,vec3(.078,.745,.144)*(1.5*fa+.3),.47*g); }
#endif
 out_(c,1.); }`;
const load = (u, o = {}) => new Promise((ok, no) => new T.TextureLoader().load(base + u, (t) => { t.colorSpace = T.NoColorSpace; t.wrapS = o.rep ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.anisotropy = 4; if (o.nomip) { t.generateMipmaps = false; t.minFilter = T.LinearFilter; } ok(t); }, undefined, no));
let R3, S, cam, J, nodes = {}, U, dyn = [], drops = [], dust = [];
window.init = async () => {
  const lt = new T.Data3DTexture(new Uint8Array(await (await fetch(base + 'lut.bin')).arrayBuffer()), 48, 48, 48); lt.format = T.RGBAFormat; lt.minFilter = lt.magFilter = T.LinearFilter; lt.wrapS = lt.wrapT = lt.wrapR = T.ClampToEdgeWrapping; lt.needsUpdate = true;
  J = await (await fetch(base + 'scene.json')).json(); const buf = await (await fetch(base + 'geo.bin')).arrayBuffer();
  R3 = new T.WebGLRenderer({canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true}); R3.setSize(W, H, false); R3.autoClear = true; R3.toneMapping = T.NoToneMapping; R3.outputColorSpace = T.LinearSRGBColorSpace; R3.sortObjects = true; R3.toneMappingExposure = 2 ** .42;
  S = new T.Scene(); cam = new T.PerspectiveCamera(50, W / H, .02, 60); cam.matrixAutoUpdate = false;
  const v = (x, d) => ({value: x}); U = {lut: v(lt), arm: v(new T.Vector2()), am: v(0), fr: v(0), env: v(await load('env.png', {rep: 1})), sky: v(await load('sky.png', {rep: 1, nomip: 1})), g: v(0), th: v(0), fl: v(0), sc: v(J.sc), fp: v(new T.Vector3()), ep: v(new T.Vector3(0, 0, -9)), sun: v(new T.Vector3(...J.sun)), vr: v(new T.Matrix3()), pr: v(new T.Vector2()), toneMappingExposure: v(2 ** .42)};
  const tx = {}, tex = async (n) => tx[n] || (tx[n] = await load(n + '.png'));
  const mat = (def, u = {}, o = {}) => new T.ShaderMaterial({vertexShader: VS, fragmentShader: FS, defines: Object.fromEntries(def.map((d) => [d, 1])), uniforms: {...U, ma: v(null), ml: v(null), rough: v(.6), spec: v(.5), da: v(0), seed: v(0), fc0: v(new T.Vector4()), fc1: v(new T.Vector3()), fst: v(1), UW: v(0), ...Object.fromEntries(Object.entries(u).map(([k, x]) => [k, v(x)]))}, side: T.DoubleSide, toneMapped: false, ...o});
  const tr = {transparent: true, depthWrite: false}, lin = (h) => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
  const FC = [['#ff8a1e', '#ff4a08', 1.5, .8], ['#ffc04a', '#ff7a18', 2.6, .85], ['#fff0c8', '#ffc258', 6, .95]];
  const TP = {ground: [.9, 0], world: [.7, .35], tub: [.16, 1.15], front: [.16, 1.15], torso: [.9, .3], armR: [.9, .3], armL: [.9, .3], cap: [.3, 1]};
  const at = (g, n, C, [o, l], s, nn) => g.setAttribute(n, new T.BufferAttribute(new C(buf, o, l), s, nn));
  for (const it of J.items) {
    const g = new T.BufferGeometry(); at(g, 'position', Float32Array, it.p, 3); at(g, 'normal', Int8Array, it.nr, 3, true); at(g, 'uv', Float32Array, it.uv, 2); if (it.c) at(g, 'col', Uint8Array, it.c, 3, true); g.setIndex(new T.BufferAttribute(new Uint32Array(buf, it.i[0], it.i[1]), 1));
    const k = it.k.split('|')[0], p = k.split(':'), mo = !!it.mp; if (mo) [0, 1].forEach((q) => { at(g, 'mp' + q, Float32Array, it.mp[q], 3); at(g, 'mn' + q, Int8Array, it.mn[q], 3, true); });
    let m, ro = 0; const X = mo ? ['MORPH'] : [];
    if (k === 'ink' || k === 'gink') m = mat([...X, 'FLAT'], {fc0: new T.Vector4(...(k === 'ink' ? lin('#170d0a') : lin('#7dff8e')), 1), fst: k === 'ink' ? 1 : 1.6}, {side: T.FrontSide});
    else if (k.startsWith('emit')) m = mat(['FLAT'], {fc0: new T.Vector4(...lin(k.endsWith('mint') ? '#a8ffd8' : '#ffffff'), 1), fst: k.endsWith('mint') ? 2.2 : 1.4});
    else if (k.startsWith('flame')) { const i = +k[5], f = FC[i]; m = mat(['FLAME'], {fc0: new T.Vector4(...lin(f[0]), f[3]), fc1: new T.Vector3(...lin(f[1])), fst: f[2]}, {...tr, side: T.FrontSide}); ro = 20 + i; }
    else if (k === 'flash') { m = mat(['FLASH'], {}, tr); ro = 30; } else if (k === 'drop') { m = mat(['DROP'], {}, tr); ro = 15; } else if (k === 'water') { m = mat(['WATER'], {}, {...tr, side: T.FrontSide, blending: T.MultiplyBlending, premultipliedAlpha: true}); ro = 10; }
    else if (p[0] === 'tex') { const e = p[1] === 'eng', d = [...X, 'TEX']; if (e) d.push('METAL', 'ENG'); if (p[1] === 'ground') d.push('GROUND'); if (p[1] === 'front') d.push('FRONT'); const q = e ? [+p[2], 1] : TP[p[1]]; m = mat(d, {ma: await tex(p[1] + '_a'), ml: await tex(p[1] + '_l'), rough: q[0], spec: q[1], UW: +['tub', 'torso'].includes(p[1])}); if (p[1] === 'torso') m.defines.FACE = 1; }
    else if (p[0] === 'metal') { const a = g.attributes.col.array, q = [0, 0, 0]; for (let i = 0; i < a.length; i++) q[i % 3] += (a[i] / 255) ** 2.2; m = mat(['METAL'], {rough: +p[1], fc1: new T.Vector3(...q.map((x) => x * 3 / a.length))}); } else m = mat(X, {rough: .5, spec: .35});
    const add = (name) => { const o = new T.Mesh(g, m); o.matrixAutoUpdate = false; o.frustumCulled = false; o.renderOrder = ro; S.add(o); if (name) (nodes[name] = nodes[name] || []).push(o); return o; };
    if (k === 'drop') J.drops.forEach(add); else add(it.n);
  }
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3)); q.setAttribute('normal', new T.Float32BufferAttribute([0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0], 3)); q.setAttribute('uv', new T.Float32BufferAttribute(8, 2)); q.setIndex([0, 1, 2, 0, 2, 3]);
  J.dust.forEach((n, i) => { const o = new T.Mesh(q, mat(['DUST'], {seed: (i * .618) % 1}, tr)); o.matrixAutoUpdate = false; o.frustumCulled = false; o.renderOrder = 12; S.add(o); nodes[n] = [o]; dust.push(o); });
  const s = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({vertexShader: 'varying vec3 vC,vP,vN,vO; varying vec2 vU; void main(){vC=vP=vN=vO=vec3(0.);vU=vec2(0.);gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: FS, defines: {SKY: 1}, uniforms: {...U, ma: v(null), ml: v(null), rough: v(0), spec: v(0), da: v(0), seed: v(0), fc0: v(new T.Vector4()), fc1: v(new T.Vector3()), fst: v(1)}, depthWrite: false, depthFunc: T.LessEqualDepth, toneMapped: false})); s.frustumCulled = false; s.renderOrder = -10; S.add(s);
  return J.items.length;
};
window.draw = (f) => {
  const F = J.frames[f]; cam.matrix.fromArray(F.cam); cam.matrixWorld.copy(cam.matrix); cam.matrixWorldInverse.copy(cam.matrix).invert(); cam.matrixWorldAutoUpdate = false; cam.fov = F.fov; cam.updateProjectionMatrix();
  U.vr.value.setFromMatrix4(cam.matrix); const h = Math.tan(F.fov * Math.PI / 360); U.pr.value.set(h * W / H, h); U.arm.value.set(...F.arm); U.am.value = F.am; U.fr.value = f; U.g.value = F.g; U.th.value = F.th; U.fl.value = F.fl;
  for (const [n, L] of Object.entries(nodes)) { const m = F.m[n]; for (const o of L) { o.visible = !!m; if (m) { o.matrix.fromArray(m); o.matrixWorld.copy(o.matrix); o.matrixWorldAutoUpdate = false; } } }
  dust.forEach((o, i) => { o.material.uniforms.da.value = F.dust[i]; });
  const e = F.m['ENG']; if (e) { U.ep.value.set(e[12], e[13], e[14]); const d = f < 98 ? .6 : .9; U.fp.value.set(e[12] - e[8] * d, e[13] - e[9] * d, e[14] - e[10] * d); }
  R3.render(S, cam); return R3.getContext().getError();
};
window.grab = () => document.getElementById('c').toDataURL('image/jpeg', .97);
