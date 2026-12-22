// Загрузка моделей и фактур «Кровати»
import * as THREE from 'three';
import {V, TILE, tile, mesh, inked, group, loadTex} from '../vanna/film/kit.js';
export const NEW = {pine: [.6, 0], pined: [.6, 0], tick: [.5, 0], quilt: [1, 0], pj: [.208, 0], pilw: [.5, 0], sheet: [.5, 0], por: [.3, 0], pbk: [.3, 0], pgr: [.3, 0], rub: [.3, 0], asph: [1.6, 0], pav: [1, 0], curb: [.8, 0], panel: [1.6, 0], panel2: [1, 0], plas: [1.6, 0], grass: [1.4, 0], wallp: [.6, 0], parq: [1.2, 0], carpet: [1, 0], bark: [.5, 0], strap: [.2, 0], rope: [.2, 0], carR: [1, 0], carW: [1, 0], carG: [1, 0], denim: [.4, 0], zinc: [.5, 1], navy: [.3, 0], tred: [.4, 0]};
export const setupTiles = () => { for (const k in TILE) delete TILE[k]; Object.assign(TILE, NEW, {iron: [.5, 1], steel: [.6, 1], yellow: [.7, 0], blue: [.7, 0], white: [.7, 0], chrome: [.5, 1]}); };
const VC = {skin: [.46, 0], hair: [.52, 0], blk: [.08, 0], mouth: [.4, 0], gloss: [.3, 0], matte: [.6, 0], glint: [1, 0], lips: [.4, 0], glass: [.1, 0]}, MC = {}, PT = {}; export const META = {};
const FAB = {quilt: '#ffe9d0', pj: '#e8fff4', pilw: '#ffffff', navy: '#6f86d8', tick: '#ffffff', sheet: '#ffffff', tred: '#ff9a80', denim: '#a0b8ff'};
// ткань с ворсом: лёгкий светлый край; кожа — тёплый просвет на границе тени
export const fuzz = (m, col, k = .35) => { m.onBeforeCompile = (s) => { s.uniforms.fz = {value: new THREE.Color(col)}; s.uniforms.fk = {value: k}; s.fragmentShader = 'uniform vec3 fz; uniform float fk;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'float fq=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.); outgoingLight+=fz*fk*fq*(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse*1.5); \n#include <opaque_fragment>'); if (m.userData.wind) m.userData.wind(s); }; return m; };
export const skinMat = (m) => { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
 { float nl=dot(normal,directionalLights[0].direction); float sss=smoothstep(-.35,.15,nl)*(1.-smoothstep(.0,.45,nl)); reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*sss*vec3(.115,.030,.012); }
#endif
 float fr2=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.); reflectedLight.directDiffuse+=diffuseColor.rgb*fr2*vec3(.22,.12,.09)*reflectedLight.indirectDiffuse*3.;`); }; return m; };
export const kmat = (k) => MC[k] || (MC[k] = VC[k] ? (k === 'glint' ? new THREE.MeshBasicMaterial({color: new THREE.Color(1.7, 1.7, 1.7)}) : k === 'skin' ? skinMat(new THREE.MeshStandardMaterial({vertexColors: true, roughness: .46})) : new THREE.MeshStandardMaterial({vertexColors: true, roughness: VC[k][0]})) : FAB[k] ? fuzz(tile(k, {vertexColors: true}), FAB[k], .5) : tile(k, {vertexColors: true}));
const UV = ['quilt', 'pj', 'carpet'];
export const loadK = async (...names) => { for (const nm of names) { const J = await (await fetch(`./as/${nm}.json`)).json(), b = await (await fetch(`./as/${nm}.bin`)).arrayBuffer(); Object.assign(META, J.meta);
  for (const it of J.items) { const g = new THREE.BufferGeometry(), n = it.p[1] / 3, o = new Uint8Array(b, ...it.o), c = it.c && new Uint8Array(b, ...it.c), col = new Float32Array(n * 3); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b, ...it.p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b, ...it.n), 3, true)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, ...it.i), 1));
    for (let i = 0; i < n; i++) { const a = it.cls === 'hair' ? .35 + .65 * (o[i] / 255) ** .5 : .22 + .78 * (o[i] / 255) ** .75; for (let k = 0; k < 3; k++) col[i * 3 + k] = c ? (c[i * 3 + k] / 255) ** 2.2 * a : a; }
    if (it.uv) { const uv = new Float32Array(b, ...it.uv).slice(), s = NEW[it.cls][0]; for (let i = 0; i < uv.length; i++) uv[i] /= s; g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); (PT[it.part] = PT[it.part] || []).push([it.cls, g]); } } };
const BX = new Map();
export const kpart = (n, ink) => group(...PT[n].map(([k, g]) => { const uv = !!VC[k] || UV.includes(k); if (!uv) { if (!BX.has(g)) BX.set(g, mesh(g, kmat(k)).geometry); g = BX.get(g); } const m = mesh(g, kmat(k), {uv: true}); m.frustumCulled = false; m.castShadow = k !== 'glint'; return ink && !['glint', 'gloss', 'hair'].includes(k) ? inked(m) : m; }));
export const rawPart = (n) => PT[n];
export const setM = (o, [p, m]) => { o.position.set(...p); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().set(m[0], m[1], m[2], 0, m[3], m[4], m[5], 0, m[6], m[7], m[8], 0, 0, 0, 0, 1)); o.userData.q0 = o.quaternion.clone(); o.userData.p0 = o.position.clone(); return o; };
