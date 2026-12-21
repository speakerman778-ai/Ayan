// Набор: материалы, обводка, текстуры, голограмма, частицы
import * as THREE from 'three';
import {mergeVertices, toCreasedNormals, mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const back = (k) => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
export const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const fr = (x) => x - Math.floor(x);

export const canvasTex = (w, h, draw, repeat) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
};
export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({color, roughness: 0.62, metalness: 0, ...o});
export const metal = (color, o = {}) => mat(color, {roughness: 0.34, metalness: 0.85, ...o});

// ---- обводка: вывернутая оболочка постоянной экранной толщины
const outlineMat = (color, px) => new THREE.ShaderMaterial({
  side: THREE.BackSide, uniforms: {c: {value: new THREE.Color(color)}, w: {value: px}},
  vertexShader: `uniform float w; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.);
    vec3 n=normalize(normalMatrix*normal); mv.xyz+=n*w*0.00031*clamp(-mv.z,1.,40.); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform vec3 c; void main(){ gl_FragColor=vec4(c,1.); }`,
});
export const INK = outlineMat('#1a1012', 5.5), INK_THIN = outlineMat('#1a1012', 3), INK_CLOUD = outlineMat('#7fa8d8', 4);
const INK_GHOST = outlineMat('#00ff66', 5);

const hullOf = (g) => {
  let h = new THREE.BufferGeometry(); h.setAttribute('position', g.attributes.position.clone());
  if (g.index) h.setIndex(g.index.clone());
  h = mergeVertices(h, 1e-3); h.computeVertexNormals(); return h;
};
export const mesh = (geo, material, o = {}) => {
  const m = new THREE.Mesh(geo, material);
  m.castShadow = o.shadow !== false; m.receiveShadow = o.receive !== false;
  if (o.outline !== false) {
    const h = new THREE.Mesh(hullOf(geo), o.outline || INK); h.userData.hull = true; h.userData.ink = h.material; m.add(h);
  }
  m.userData.mat = material;
  if (o.p) m.position.set(...o.p);
  if (o.r) m.rotation.set(...o.r);
  if (o.s) Array.isArray(o.s) ? m.scale.set(...o.s) : m.scale.setScalar(o.s);
  return m;
};
export const rbox = (w, h, d, r = 0.03) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
export const cyl = (a, b, h, s = 24) => toCreasedNormals(new THREE.CylinderGeometry(a, b, h, s), 0.7);
export const sph = (r, s = 24) => new THREE.SphereGeometry(r, s, Math.round(s * 0.7));
export const cap = (r, l, s = 14) => new THREE.CapsuleGeometry(r, l, 6, s);
export const tor = (R, r, a = 40, b = 10) => new THREE.TorusGeometry(R, r, b, a);
export const tube = (pts, r, seg = 40, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), seg, r, 8, closed);
export const lathe = (pts, s = 32) => { let q = 0; pts.forEach((p, i) => { const n = pts[(i + 1) % pts.length]; q += (p[0] + n[0]) * (n[1] - p[1]); }); return latheRaw(q < 0 ? [...pts].reverse() : pts, s); };
const latheRaw = (pts, s) => toCreasedNormals(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), s), 0.6);
export const group = (...c) => { const g = new THREE.Group(); c.forEach((x) => g.add(x)); return g; };
export {mergeGeometries};

// ---- овальная оболочка: профиль [offset, y], вырез от a0 до a1
export const ovalShell = (prof, A, B, a0 = 0, a1 = Math.PI * 2, seg = 72) => {
  const full = a1 - a0 > 6.28, P = [], U = [], I = [], n = prof.length;
  for (let i = 0; i <= seg; i++) {
    const t = a0 + ((a1 - a0) * i) / seg;
    prof.forEach(([r, y], j) => { P.push(Math.cos(t) * (A + r), y, Math.sin(t) * (B + r)); U.push((t * 1.2) / 1, j / n + y); });
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < n; j++) {
    const a = i * n + j, b = i * n + ((j + 1) % n), c = a + n, d = b + n; I.push(a, b, c, b, d, c);
  }
  if (!full) {
    const tri = THREE.ShapeUtils.triangulateShape(prof.map((p) => new THREE.Vector2(...p)), []);
    tri.forEach(([a, b, c]) => { I.push(a, c, b); const o = seg * n; I.push(o + a, o + b, o + c); });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  // ориентация наружу
  g.computeVertexNormals(); const k = g.attributes, m = 0;
  let s = 0; for (let i = 0; i < k.position.count; i += n) { let best = 0; prof.forEach((p, j) => { if (p[0] > prof[best][0]) best = j; }); s += k.normal.getX(i + best) * k.position.getX(i + best) + k.normal.getZ(i + best) * k.position.getZ(i + best); }
  if (s < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.setIndex(I); }
  return toCreasedNormals(g, 0.75);
};

// ---- стекло
export const glassMat = (color = '#bfeaff', base = 0.07, rim = 0.6) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide,
  uniforms: {c: {value: new THREE.Color(color)}, b: {value: base}, k: {value: rim}},
  vertexShader: `varying vec3 n; varying vec3 v; varying vec3 o; void main(){ vec4 q=vec4(position,1.); vec3 nn=normal;
    #ifdef USE_INSTANCING
    q=instanceMatrix*q; nn=mat3(instanceMatrix)*nn;
    #endif
    vec4 m=modelViewMatrix*q; n=normalize(normalMatrix*nn); v=normalize(-m.xyz); o=position; gl_Position=projectionMatrix*m; }`,
  fragmentShader: `uniform vec3 c; uniform float b; uniform float k; varying vec3 n; varying vec3 v; varying vec3 o;
    void main(){ vec3 N=normalize(n); float d=abs(dot(N,v)); float f=pow(1.-d,2.6);
    float s=smoothstep(.965,.985,dot(N,normalize(vec3(-.45,.45,.77)))) + .7*smoothstep(.985,.99,dot(N,normalize(vec3(-.62,.2,.75))));
    gl_FragColor=vec4(mix(c,vec3(1.),clamp(s,0.,1.)), clamp(b+f*k+s*.75,0.,.95)); }`,
});

// ---- голограмма #00ff66
const ghostMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: {t: {value: 0}},
  vertexShader: `varying vec3 n; varying vec3 v; varying vec3 w; void main(){ vec4 m=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-m.xyz); w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*m; }`,
  fragmentShader: `uniform float t; varying vec3 n; varying vec3 v; varying vec3 w; void main(){ float f=pow(1.-abs(dot(normalize(n),v)),1.6);
    float l=smoothstep(.75,1.,sin(w.y*34.-t*14.)*.5+.5); gl_FragColor=vec4(vec3(0.,1.,.4)*(.75+f*.6)+l*.15, .2+f*.6+l*.16); }`,
});
const ghostLine = new THREE.LineBasicMaterial({color: '#7dffb0', toneMapped: false, transparent: true, opacity: 0.95});
const flashMat = new THREE.MeshBasicMaterial({color: '#f2fff6', toneMapped: false});
export const setGhostTime = (t) => { ghostMat.uniforms.t.value = t; };
// режим детали: 'solid' | 'ghost' | 'flash'
export const setMode = (part, mode) => {
  if (part.userData.mode === mode) return; part.userData.mode = mode;
  const list = []; part.traverse((m) => list.push(m));
  list.forEach((m) => {
    if (m.userData.edge) { m.visible = mode === 'ghost'; return; }
    if (m.userData.hull) { m.material = mode === 'solid' ? m.userData.ink : INK_GHOST; m.visible = mode !== 'ghost'; return; }
    if (!m.isMesh || m.userData.skip) return;
    if (mode === 'ghost' && !m.userData.edged) {
      m.userData.edged = true; const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 28), ghostLine); e.userData.edge = true; m.add(e);
    }
    m.material = mode === 'ghost' ? ghostMat : mode === 'flash' ? flashMat : m.userData.mat;
    m.castShadow = mode === 'solid' && m.userData.mat.type === 'MeshStandardMaterial';
  });
};

// ---- пулы частиц (всё — функция времени, без накопления)
export class Pool {
  constructor(scene, geo, material, n, o = {}) {
    this.n = n; this.m = new THREE.InstancedMesh(geo, material, n); this.m.frustumCulled = false; this.m.castShadow = !!o.shadow; scene.add(this.m);
    if (o.outline) { this.h = new THREE.InstancedMesh(geo, o.outline, n); this.h.frustumCulled = false; this.h.instanceMatrix = this.m.instanceMatrix; scene.add(this.h); }
    this.o = new THREE.Object3D(); this.i = 0;
  }
  start() { this.i = 0; }
  add(x, y, z, s, rx = 0, ry = 0, rz = 0) {
    if (this.i >= this.n || s < 0.002) return; const o = this.o; o.position.set(x, y, z); o.rotation.set(rx, ry, rz);
    Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); o.updateMatrix(); this.m.setMatrixAt(this.i++, o.matrix);
  }
  end() { this.m.count = this.i; this.m.visible = this.i > 0; this.m.instanceMatrix.needsUpdate = true; if (this.h) { this.h.count = this.i; this.h.visible = this.i > 0; } }
}
// обводка для instanced
export const inkInst = (color, px) => new THREE.ShaderMaterial({
  side: THREE.BackSide, uniforms: {c: {value: new THREE.Color(color)}, w: {value: px}},
  vertexShader: `uniform float w; void main(){ vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);
    vec3 n=normalize(normalMatrix*mat3(instanceMatrix)*normal); mv.xyz+=n*w*0.00031*clamp(-mv.z,1.,40.); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform vec3 c; void main(){ gl_FragColor=vec4(c,1.); }`,
});
// стержень между двумя точками
export const between = (m, a, b) => { m.position.copy(a).lerp(b, 0.5); const d = b.clone().sub(a), l = d.length(); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.divideScalar(l || 1)); m.scale.set(1, l, 1); };
