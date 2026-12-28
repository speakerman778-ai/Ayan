// Снег с настоящей съёмки (папка sneg/): цвет, рельеф и высота с фото, а не формула. Комков-шариков не добавлять: выглядят пластилином.
import * as THREE from 'three';
import {V, rnd} from './kit.js';
import {fbm} from '../tubing/winter.js';

const KUS = 2; let TX, HA, HB; // метров в куске
const pix = async (u) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(i, 0, 0, 1024, 1024); const d = x.getImageData(0, 0, 1024, 1024).data, h = new Float32Array(1 << 20); for (let k = 0; k < h.length; k++) h[k] = d[k * 4] / 255; return h; };
export const loadSneg = async () => { if (TX) return; const L = new THREE.TextureLoader(), t = async (n, srgb) => { const q = await L.loadAsync(`./sneg/${n}.jpg`); q.wrapS = q.wrapT = THREE.RepeatWrapping; q.anisotropy = 8; q.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; return q; }; const [cA, nA, cB, nB, a, b] = await Promise.all([t('snow_01_c', 1), t('snow_01_n'), t('snow_02_c', 1), t('snow_02_n'), pix('./sneg/snow_01_h.png'), pix('./sneg/snow_02_h.png')]); TX = {cA, nA, cB, nB}; HA = a; HB = b; };
const smp = (h, x, z) => { let u = x / KUS * 1024 - .5, v = z / KUS * 1024 - .5; const i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, q = (a, b) => h[(b & 1023) * 1024 + (a & 1023)]; return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g; };
// высота с фото в метрах: tr 0 — чистый снег, 1 — вытоптанная дорожка с настоящими следами
export const snegY = (x, z, tr = 0) => (1 - tr) * (smp(HB, x, z) - .55) * .055 + tr * ((smp(HA, x, z) - .42) * .11 - .05);

const NZ = 'float mH(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }';
// sdvig: {value: метры} — общий сдвиг рисунка вдоль x, когда земля едет мимо (поезд).
// Материал для всего снега. На земле вершинам дать атрибут tr (0..1): где протоптано.
export const snegMat = ({rel = .8, iskry = 1, glub = .10, sdvig = {value: 0}} = {}) => { const m = new THREE.MeshStandardMaterial({color: '#e6eeff', roughness: .82}), U = {...Object.fromEntries(Object.entries(TX).map(([k, v]) => [k, {value: v}])), mR: {value: rel}, mI: {value: iskry}, mG: {value: glub}, mD: sdvig};
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float tr; uniform float mD; varying float mTr; varying vec3 mW,mN;').replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 q=vec4(transformed,1.); vec3 k=objectNormal;
      #ifdef USE_INSTANCING
      q=instanceMatrix*q; k=mat3(instanceMatrix)*k;
      #endif
      mW=(modelMatrix*q).xyz; mW.x+=mD; mN=mat3(modelMatrix)*k; mTr=tr; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float mTr; varying vec3 mW,mN; uniform sampler2D cA,nA,cB,nB; uniform float mR,mI,mG; vec3 mw; vec2 u1,u2,u3; ${NZ}`)
      .replace('#include <map_fragment>', `vec3 mq=normalize(mN); mw=pow(abs(mq),vec3(4.)); mw/=mw.x+mw.y+mw.z; u1=vec2(mW.z,mW.y)/2.; u2=vec2(mW.x,-mW.z)/2.; u3=vec2(mW.x,mW.y)/2.;
      vec3 mc=texture2D(cB,u1).rgb*mw.x+mix(texture2D(cB,u2).rgb,texture2D(cA,u2).rgb,mTr)*mw.y+texture2D(cB,u3).rgb*mw.z; diffuseColor.rgb*=mc;`)
      .replace('#include <normal_fragment_maps>', `{ vec2 a=texture2D(nB,u1).xy*2.-1.,b=mix(texture2D(nB,u2).xy,texture2D(nA,u2).xy,mTr)*2.-1.,c=texture2D(nB,u3).xy*2.-1.;
        vec2 a2=texture2D(nB,u1*4.7+.31).xy*2.-1.,b2=texture2D(nB,u2*4.7+.17).xy*2.-1.,c2=texture2D(nB,u3*4.7+.23).xy*2.-1.; a+=a2*.55; b+=b2*.55; c+=c2*.55;
        vec3 d=vec3(0.,a.y,a.x)*mw.x+vec3(b.x,0.,-b.y)*mw.y+vec3(c.x,c.y,0.)*mw.z; normal=normalize(normal+mR*mat3(viewMatrix)*d); }`)
      .replace('#include <opaque_fragment>', `{ float px=length(fwidth(mW)); outgoingLight+=vec3(.42,.58,1.)*mG*(1.-smoothstep(.0,.5,dot(outgoingLight,vec3(.33))));
        vec3 q=mW*260.,c=floor(q); float k=step(.9975,mH(c+3.))*smoothstep(.45,.1,length(q-c-.5)); k*=smoothstep(.45,.95,mH(c+floor(cameraPosition*11.)))*smoothstep(.2,.6,outgoingLight.r); outgoingLight+=vec3(2.2,2.3,2.6)*k*mI*(1.-smoothstep(.0015,.005,px)); }
      #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'sneg-foto'; return m;
};
// Земля: вокруг (cx, cz) сетка густая, дальше редкая. y(x, z) — крупная форма двора, tr(x, z) — где натоптано
export const zemlya = (mat, {cx = 0, cz = 0, R = 16, n = 620, y = () => 0, tr = () => 0} = {}) => { const g = new THREE.PlaneGeometry(1, 1, n, n), p = g.attributes.position, T = new Float32Array(p.count), w = (q) => Math.sign(q) * Math.abs(q) ** 2.1 * R; for (let i = 0; i < p.count; i++) { const x = cx + w(p.getX(i) * 2), z = cz - w(p.getY(i) * 2), k = T[i] = tr(x, z); p.setXYZ(i, x, y(x, z) + snegY(x, z, k), z); } g.setAttribute('tr', new THREE.BufferAttribute(T, 1)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = m.castShadow = true; m.frustumCulled = false; return m; };
// Снежная шапка на крыше, перилах, подоконнике: длина по x, ширина по z, край рыхлый и чуть свисает
export const shapka = (mat, L, W, H, seed = 1, svis = .25) => { const nx = Math.min(420, Math.round(40 + L * 60)), nz = 34, P = [], I = []; for (let i = 0; i <= nx; i++) { const u = i / nx, x = (u - .5) * L, en = Math.min(1, Math.min(u, 1 - u) * L / (H * 1.1)), e = Math.sqrt(1 - (1 - en) ** 2), h = H * (.62 + .75 * fbm(x * 1.7 + seed * 9, seed, 3)) * (.12 + .88 * e); for (let j = 0; j <= nz; j++) { const a = Math.PI * j / nz, c = Math.cos(a), s = Math.sin(a), f = Math.sign(c) * Math.abs(c) ** .42, q = s ** .62, z = f * W / 2 * (1 + .10 * (fbm(x * 4 + seed, j > nz / 2 ? 3 : 8, 3) - .5)) * (.75 + .25 * e), k = q * h - svis * h * Math.abs(f) ** 7 * (.3 + 1.2 * fbm(x * 3.1 + seed * 3, 5 + (f > 0 ? 1 : 0), 3)); P.push(x, k + (snegY(x + seed, z * 1.7 + j * .02)) * .55 * q, z); } } for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = i * (nz + 1) + j, b = a + nz + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; };

// ---- снегопад: отдельные хлопья неправильной формы, близкие мягко не в резкости, при падении чуть вытянуты
// u.t секунды, u.c камера, u.w ветер м/с, u.am густота 0..1, u.h высота кадра в точках, u.fo где резко, u.hi/u.lo цвет на свету и в тени
export const makeSnezhinki = (S, {n = 2600, box = [6, 5, 9], r = .0042} = {}) => { const g = new THREE.BufferGeometry(), a = new Float32Array(n * 3), b = new Float32Array(n * 4); for (let i = 0; i < n; i++) { a.set([rnd(i) * box[0], rnd(i + .3) * box[1], rnd(i + .6) * box[2]], i * 3); b.set([rnd(i + 1.1), rnd(i + 2.2), rnd(i + 3.3), rnd(i + 4.4)], i * 4); } g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('ir', new THREE.BufferAttribute(b, 4));
  const u = {t: {value: 0}, c: {value: V(0, 0, 0)}, w: {value: V(.22, -.62, .06)}, am: {value: 1}, h: {value: 1920}, r: {value: r}, fo: {value: 4}, B: {value: V(...box)}, hi: {value: new THREE.Color(1, .93, .86)}, lo: {value: new THREE.Color(.55, .66, .92)}};
  const m = new THREE.Points(g, new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: u, vertexShader: `attribute vec4 ir; uniform float t,am,h,r,fo; uniform vec3 c,w,B; varying float o,bl; varying vec2 id;
void main(){ vec3 p=position+w*t*(.65+.7*ir.x)+vec3(.09*sin(t*(1.1+ir.y)+ir.x*40.),0.,.09*cos(t*(.9+ir.z)+ir.y*60.)); p=mod(p-c+B*.5,B)-B*.5+c; vec4 q=viewMatrix*vec4(p,1.); float z=max(-q.z,.05),s=h*projectionMatrix[1][1]*r*(.5+1.3*ir.z*ir.z*ir.z)/z,k=min(abs(1./z-1./fo)*h*.006,h*.011); bl=k/(s+k); id=ir.wx*7.; o=step(ir.w,am)*smoothstep(.45,1.0,z)*smoothstep(B.z*.52,B.z*.38,z)*mix(.95,.30,smoothstep(.2,.9,bl)); gl_Position=projectionMatrix*q; gl_PointSize=max(1.8,(s+k)*1.25); }`,
    fragmentShader: `uniform vec3 hi,lo; varying float o,bl; varying vec2 id; float H(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); } float N(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y); }
void main(){ vec2 d=(gl_PointCoord*2.-1.)*1.25; d.y*=.88; float n=N(d*2.1+id*9.)*.6+N(d*5.+id*5.)*.4,R=length(d)*(1.+(n-.5)*.75*(1.-bl)),a=smoothstep(1.,mix(.55,.0,bl),R)*o*(.72+.28*n); if(a<.01) discard; gl_FragColor=vec4(mix(lo,hi,clamp(.55+.35*(d.x*-.6-d.y*.8)+.5*(n-.5),0.,1.)),a); }`})); m.frustumCulled = false; m.renderOrder = 15; S.add(m); return {m, u}; };
