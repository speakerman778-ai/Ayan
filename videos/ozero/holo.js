// Плавная голограмма: проявляется рядом, мягко едет к месту, снизу вверх становится металлом и защёлкивается
import * as THREE from 'three'; import {clamp, ss, V} from '../vanna/film/kit.js';
export const ease = (k) => { k = clamp(k); return k * k * k * (k * (k * 6 - 15) + 10); };
const GV = `uniform float uB; varying float hY; varying vec3 n,w; void main(){ vec4 m=modelMatrix*vec4(position,1.); w=m.xyz; hY=m.y-uB; n=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*m; }`;
const HID = new THREE.MeshBasicMaterial({colorWrite: false, depthWrite: false});
export const makeHolo = (o, lo, hi) => {
  const U = {uB: {value: 0}, uR: {value: lo}, uS: {value: lo}, uE: {value: 0}, uG: {value: -9}, uT: {value: 0}}, L = []; o.traverse((m) => m.isMesh && L.push(m));
  const gm = new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: GV, fragmentShader: `uniform float uR,uS,uT; varying float hY; varying vec3 n,w; void main(){ if(hY>uR||hY<uS) discard; float f=pow(1.-abs(dot(normalize(n),normalize(cameraPosition-w))),1.7),l=smoothstep(.55,1.,sin(hY*95.-uT*9.)*.5+.5),e=exp(-(uR-hY)*26.); gl_FragColor=vec4(vec3(.02,1.,.16)*(.07+f*.75+l*.10)+vec3(.25,2.2,.7)*e,1.); }`});
  const lm = new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: GV.replace('normal)', 'position)'), fragmentShader: `uniform float uR,uS; varying float hY; void main(){ if(hY>uR||hY<uS) discard; gl_FragColor=vec4(.10,1.5,.42,1.)*.8; }`});
  const gs = [], cache = new Map();
  for (const m of L) {
    const src = m.material; if (!src.isMeshStandardMaterial) { m.userData.raw = src; }
    if (src.isMeshStandardMaterial && !cache.has(src)) { const c = src.clone(); c.userData = {...src.userData}; if (c.isMeshStandardMaterial) { const old = src.onBeforeCompile; c.onBeforeCompile = (s, r) => { old && old(s, r); Object.assign(s.uniforms, U); s.vertexShader = 'uniform float uB; varying float hY; varying vec3 hW;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n hW=(modelMatrix*vec4(transformed,1.)).xyz; hY=hW.y-uB;'); s.fragmentShader = 'uniform float uS,uE,uG; varying float hY; varying vec3 hW;\n' + s.fragmentShader.replace('void main() {', 'void main() { if(hY>uS) discard;').replace('#include <opaque_fragment>', 'outgoingLight+=vec3(.25,2.6,.8)*exp(-(uS-hY)*30.)*uE; { float q=(hW.x+hY*.6-uG)*7.; outgoingLight+=(outgoingLight*2.2+vec3(.10))*exp(-q*q); }\n#include <opaque_fragment>'); }; c.customProgramCacheKey = () => 'holo' + (old ? old.toString().length : 0) + (src.userData.ck || ''); } cache.set(src, c); }
    if (cache.has(src)) m.material = cache.get(src); if (m.isInstancedMesh) { m.userData.inst = 1; continue; } const g = new THREE.Mesh(m.geometry, gm); g.frustumCulled = false; g.renderOrder = 8; m.add(g); gs.push(g); if (m.geometry.attributes.position.count < 60000) { const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 38), lm); e.frustumCulled = false; e.renderOrder = 9; m.add(e); gs.push(e); }
  }
  const wp = V(), home = o.position.clone(), rot = o.rotation.clone();
  // A — проявление, S — касание, from — где висит, turn — доворот по оси z
  o.userData.run = (t, A, S, from, turn = 0, gx = 1.2) => {
    o.visible = t > A; if (!o.visible) return 0; const g0 = A + Math.min(.42, (S - A) * .35), q = ease((t - g0) / (S - .10 - g0)), sn = clamp((t - S + .10) / .10) ** 2, d = from.length(), rest = Math.min(.045, d * .2) / d, k = (1 - q) * (1 - rest) + rest * (1 - sn);
    o.position.copy(home).addScaledVector(from, k); o.position.y += .012 * Math.sin(t * 3) * (1 - q); o.rotation.set(rot.x, rot.y, rot.z + turn * k); o.updateMatrixWorld(true); o.getWorldPosition(wp);
    const h = hi - lo, s = ss(S - .42, S + .02, t); U.uB.value = wp.y; U.uT.value = t; U.uR.value = lo - .02 + (h + .3) * ss(A, A + .45, t); U.uS.value = s >= 1 ? 99 : lo - .01 + (h + .02) * s; U.uE.value = 1 - ss(S, S + .25, t); U.uG.value = t > S ? wp.x - gx - .9 + (2 * gx + 1.8) * (t - S) / .75 : -99;
    const solid = s >= 1; gs.forEach((x) => (x.visible = !solid)); L.forEach((m) => { if (m.userData.raw) m.material = s > .5 ? m.userData.raw : HID; if (m.userData.inst) m.visible = s > .5; m.castShadow = s > .5 && !m.material.transparent; }); return s; };
  return o;
};
