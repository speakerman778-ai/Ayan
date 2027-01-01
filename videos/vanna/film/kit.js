// Набор нового стиля: материалы из Blender, контур только у героев, голограмма, дым, капли
import * as THREE from 'three';
import {mergeVertices, toCreasedNormals, mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const back = (k) => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
export const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const KACH = {k: 1};   // подробность геометрии: 1 — ближний план, .5 — дальние дома
export const fr = (x) => x - Math.floor(x);
export const G = {env: {value: null}, envK: {value: 1}, t: {value: 0}, sun: {value: V(1, 1, 1)}, cam: {value: V(0, 0, 0)}};   // общие uniform'ы

export const loadTex = (u, o = {}) => new Promise((ok, no) => new THREE.TextureLoader().load(u, (t) => { t.wrapS = t.wrapT = o.wrap || THREE.MirroredRepeatWrapping; t.anisotropy = 4; t.colorSpace = o.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; ok(t); }, undefined, no));
export const TILE = {enamel: [1.0, .3], copper: [.5, 1], brass: [.4, 1], steel: [.6, 1], chrome: [.5, 1], iron: [.5, 1], wood: [.6, 0], woodl: [.6, 0], red: [.7, 0], orange: [.7, 0], white: [.7, 0], blue: [.7, 0], yellow: [.7, 0], teal: [.7, 0], dark: [.7, 0], tel: [.208, 0], cuff: [.208, 0], trunks: [.208, 0], cap: [1, 0], robe: [1, 0], chute: [.4, 0], web: [.3, 0], tiles: [.6, 0], cells: [.6, 0], rego: [2, 0], rock: [.6, 0], skin: [.4, 0]};
const T = {};
export const loadTiles = () => Promise.all(Object.keys(TILE).map(async (n) => { const [a, r, k] = await Promise.all([loadTex(`./as/t_${n}_a.png`, {srgb: true, wrap: ['tel', 'cuff', 'cap', 'robe'].includes(n) ? THREE.RepeatWrapping : 0}), loadTex(`./as/t_${n}_r.png`), loadTex(`./as/t_${n}_n.png`)]); T[n] = {a, r, n: k}; }));
export const tile = (n, o = {}) => { const q = T[n], m = new THREE.MeshStandardMaterial({map: q.a, roughnessMap: q.r, normalMap: q.n, roughness: 1, metalness: TILE[n][1] === 1 ? 1 : 0, normalScale: new THREE.Vector2(.8, .8), ...o}); m.userData.box = (o.size || TILE[n][0]) * 1.8; delete m.size; return m; };
export const canvasTex = (w, h, draw, repeat) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; };
export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({color, roughness: 0.55, metalness: 0, ...o});
// развёртка «коробкой»: UV в метрах по главной оси нормали
const boxUV = (g, size, stretch) => {
  if (g.index) g = g.toNonIndexed(); if (!g.attributes.normal) g.computeVertexNormals(); const p = g.attributes.position, n = p.count, u = new Float32Array(n * 2), a = V(), b = V(), c = V(), o = rnd(n) * 3;
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); b.cross(c); const x = Math.abs(b.x), y = Math.abs(b.y), z = Math.abs(b.z); for (let j = i; j < i + 3; j++) { const X = p.getX(j), Y = p.getY(j), Z = p.getZ(j); let q, w; if (x >= y && x >= z) [q, w] = [Z, Y]; else if (y >= z) [q, w] = [Z, X]; else [q, w] = [X, Y]; if (stretch) [q, w] = [w, q]; u[j * 2] = q / size + o; u[j * 2 + 1] = w / size + o * 1.7; } }
  g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g;
};
// ---- контур героев: вывернутая оболочка, толщина в метрах, но не тоньше пары пикселей
export const INK = new THREE.ShaderMaterial({side: THREE.BackSide, uniforms: {w: {value: .0085}}, vertexShader: `uniform float w; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*normal); mv.xyz+=n*max(w,-mv.z*.00075); gl_Position=projectionMatrix*mv; }`, fragmentShader: `void main(){ gl_FragColor=vec4(.0082,.004,.003,1.); }`});
export const inked = (m) => { const h = new THREE.Mesh(m.geometry, INK); h.userData.hull = true; h.frustumCulled = false; m.add(h); return m; };
export const mesh = (geo, material, o = {}) => {
  if (material.userData.box && !o.uv) geo = boxUV(geo, material.userData.box, o.grain);
  const m = new THREE.Mesh(geo, material); m.castShadow = o.shadow !== false && !material.transparent; m.receiveShadow = o.receive !== false; m.userData.mat = material;
  if (o.p) m.position.set(...o.p); if (o.r) m.rotation.set(...o.r); if (o.s) Array.isArray(o.s) ? m.scale.set(...o.s) : m.scale.setScalar(o.s); return m;
};
export const rbox = (w, h, d, r = 0.03) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
export const cyl = (a, b, h, s = 40) => toCreasedNormals(new THREE.CylinderGeometry(a, b, h, s), 0.7);
export const sph = (r, s = 32) => new THREE.SphereGeometry(r, s, Math.round(s * 0.7));
export const cap = (r, l, s = 24) => new THREE.CapsuleGeometry(r, l, 8, s);
export const tor = (R, r, a = 64, b = 14) => new THREE.TorusGeometry(R, r, b, a);
export const tube = (pts, r, seg = 48, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), seg, r, 12, closed);
export const lathe = (pts, s = 56) => { let q = 0; pts.forEach((p, i) => { const n = pts[(i + 1) % pts.length]; q += (p[0] + n[0]) * (n[1] - p[1]); }); return toCreasedNormals(new THREE.LatheGeometry((q < 0 ? [...pts].reverse() : pts).map((p) => new THREE.Vector2(...p)), s), 0.6); };
export const group = (...c) => { const g = new THREE.Group(); c.forEach((x) => g.add(x)); return g; };
export {mergeGeometries};
export const ovalShell = (prof, A, B, a0 = 0, a1 = Math.PI * 2, seg = 110) => {
  const full = a1 - a0 > 6.28, P = [], U = [], I = [], n = prof.length;
  for (let i = 0; i <= seg; i++) { const t = a0 + ((a1 - a0) * i) / seg; prof.forEach(([r, y], j) => { P.push(Math.cos(t) * (A + r), y, Math.sin(t) * (B + r)); U.push(t, j / n + y); }); }
  for (let i = 0; i < seg; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + ((j + 1) % n), c = a + n, d = b + n; I.push(a, b, c, b, d, c); }
  if (!full) { const tri = THREE.ShapeUtils.triangulateShape(prof.map((p) => new THREE.Vector2(...p)), []); tri.forEach(([a, b, c]) => { I.push(a, c, b); const o = seg * n; I.push(o + a, o + b, o + c); }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const k = g.attributes; let s = 0;
  for (let i = 0; i < k.position.count; i += n) { let best = 0; prof.forEach((p, j) => { if (p[0] > prof[best][0]) best = j; }); s += k.normal.getX(i + best) * k.position.getX(i + best) + k.normal.getZ(i + best) * k.position.getZ(i + best); }
  if (s < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.setIndex(I); }
  return toCreasedNormals(g, 0.75);
};
const EQ = `vec2 eq(vec3 d){ return vec2(.5+atan(d.x,-d.z)/6.2831853,.5+asin(clamp(d.y,-1.,1.))/3.14159265); }`;   // y вверх; оси как у панорам Blender
const VI = `varying vec3 n; varying vec3 w; varying vec3 o; void main(){ vec4 q=vec4(position,1.); vec3 nn=normal;
    #ifdef USE_INSTANCING
    q=instanceMatrix*q; nn=mat3(instanceMatrix)*nn;
    #endif
    vec4 m=modelMatrix*q; n=normalize(mat3(modelMatrix)*nn); w=m.xyz; o=position; gl_Position=projectionMatrix*viewMatrix*m; }`;
// ---- стекло: отражение окружения по Френелю
export const glassMat = (color = '#dff2ee', base = 0.05, rim = 0.6) => new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: {...G, c: {value: new THREE.Color(color)}, b: {value: base}, k: {value: rim}}, vertexShader: VI,
  fragmentShader: `uniform sampler2D env; uniform float envK; uniform vec3 c,sun; uniform float b,k; varying vec3 n,w,o; ${EQ} void main(){ vec3 V=normalize(cameraPosition-w),N=normalize(n); if(dot(N,V)<0.) N=-N; float f=.04+.96*pow(1.-dot(N,V),4.); vec3 R=reflect(-V,N); vec3 e=textureLod(env,eq(R),2.).rgb*envK; float s=pow(max(dot(R,normalize(sun)),0.),900.)*14.+pow(max(dot(R,normalize(vec3(-.45,.5,.75))),0.),260.)*1.6; float a=clamp(b+f*k,0.,.9); gl_FragColor=vec4(mix(c*.55,e,.65)+s/max(a,.08),a); }`});
// ---- капля воды: преломлённое окружение + блик
export const waterMat = () => new THREE.ShaderMaterial({uniforms: {...G}, vertexShader: VI, fragmentShader: `uniform sampler2D env; uniform float envK; uniform vec3 sun; varying vec3 n,w,o; ${EQ} void main(){ vec3 V=normalize(cameraPosition-w),N=normalize(n); float nv=max(dot(N,V),0.),f=.03+.97*pow(1.-nv,5.); vec3 R=reflect(-V,N),T=refract(-V,N,.75); T=refract(T,-reflect(T,N)*0.+N,1.); if(dot(T,T)<.1) T=-V; T=normalize(mix(T,-N,.35)); vec3 e=textureLod(env,eq(T),1.5).rgb*envK*vec3(.8,1.,1.02)*(.72+.28*nv)+vec3(.05,.17,.21); vec3 r=textureLod(env,eq(R),1.).rgb*envK; float s=pow(max(dot(R,normalize(sun)),0.),500.)*22.+pow(max(dot(R,normalize(vec3(-.45,.5,.75))),0.),200.)*3.; gl_FragColor=vec4(mix(e,r,f)+s,1.); }`});
// ---- голограмма
const ghostMat = new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: {...G}, vertexShader: VI, fragmentShader: `uniform float t; varying vec3 n,w,o; void main(){ float f=pow(1.-abs(dot(normalize(n),normalize(cameraPosition-w))),1.5); float l=smoothstep(.75,1.,sin(w.y*34.-t*14.)*.5+.5); gl_FragColor=vec4(vec3(.05,1.,.2)*(.35+f*1.5)+l*vec3(.03,.35,.1), .22+f*.6+l*.12); }`});
const ghostLine = new THREE.LineBasicMaterial({color: new THREE.Color(.5, 2.2, .7), transparent: true, opacity: 0.9}), flashMat = new THREE.MeshBasicMaterial({color: new THREE.Color(1.2, 4, 1.4)});
export const setMode = (part, mode) => {
  if (part.userData.mode === mode) return; part.userData.mode = mode; const list = []; part.traverse((m) => list.push(m));
  list.forEach((m) => { if (m.userData.edge) { m.visible = mode === 'ghost' || mode === 'edge'; return; } if (m.userData.hull) { m.visible = mode === 'solid' || mode === 'edge'; return; } if (!m.isMesh || m.userData.skip) return;
    if (mode === 'ghost' && !m.userData.edged && m.geometry.attributes.position.count < 9000) { m.userData.edged = true; const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 32), ghostLine); e.userData.edge = true; m.add(e); }
    m.material = mode === 'ghost' ? ghostMat : mode === 'flash' ? flashMat : m.userData.mat; m.castShadow = (mode === 'solid' || mode === 'edge') && !m.userData.mat.transparent; });
};
// ---- пулы частиц (функция времени, без накопления)
export class Pool {
  constructor(scene, geo, material, n, o = {}) { this.n = n; this.m = new THREE.InstancedMesh(geo, material, n); this.m.frustumCulled = false; this.m.castShadow = !!o.shadow; this.m.renderOrder = o.order || 0; scene.add(this.m); this.o = new THREE.Object3D(); this.i = 0; if (o.a) { this.a = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); geo.setAttribute('ia', this.a); } }
  start() { this.i = 0; }
  add(x, y, z, s, rx = 0, ry = 0, rz = 0, a = 1) { if (this.i >= this.n || s < 0.002) return; const o = this.o; o.position.set(x, y, z); o.rotation.set(rx, ry, rz); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); o.updateMatrix(); if (this.a) this.a.array[this.i] = a; this.m.setMatrixAt(this.i++, o.matrix); }
  end() { this.m.count = this.i; this.m.visible = this.i > 0; this.m.instanceMatrix.needsUpdate = true; if (this.a) this.a.needsUpdate = true; }
}
// клуб дыма/пыли: мягкая плашка лицом к камере, освещённая с одной стороны
export const smokeTex = () => { const N = 256, c = document.createElement('canvas'); c.width = N * 4; c.height = N; const x = c.getContext('2d'), d = x.createImageData(N * 4, N), h = (i, j, s) => rnd(i * 57 + j * 131 + s * 977), ns = (u, v, s) => { const X = Math.floor(u), Y = Math.floor(v), f = u - X, g = v - Y, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return (h(X, Y, s) * (1 - a) + h(X + 1, Y, s) * a) * (1 - b) + (h(X, Y + 1, s) * (1 - a) + h(X + 1, Y + 1, s) * a) * b; }, fb = (u, v, s) => { let r = 0, a = .5; for (let i = 0; i < 5; i++) { r += a * ns(u, v, s + i); u *= 2.03; v *= 2.03; a *= .55; } return r; };
  for (let k = 0; k < 4; k++) { const D = (px, py) => { const X = px / N * 2 - 1, Y = py / N * 2 - 1, r = Math.hypot(X, Y); return clamp((1 - r) * 1.5 + (fb(X * 2.2 + 9, Y * 2.2 + 9, k * 31) - .5) * 1.7 - .22) * clamp((1 - r) * 5); }; for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) { const a = D(px, py), L = clamp(.62 + (a - D(px + 16, py - 13)) * .75 - a * .12), i = (py * N * 4 + px + k * N) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = L * 255; d.data[i + 3] = clamp(a * 1.25) * 255; } } x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); return t; };
let stex; export const smokePool = (scene, n, col, op = .8, emis = 0) => new Pool(scene, new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {m: {value: stex || (stex = smokeTex())}, c: {value: new THREE.Color(col)}, op: {value: op}, k: {value: 1}}, vertexShader: `attribute float ia; varying vec2 u; varying float id,al; void main(){ vec3 p=instanceMatrix[3].xyz; float s=length(instanceMatrix[0].xyz)*1.75; id=mod(floor(fract(sin(float(gl_InstanceID)*12.9)*43758.5)*4.),4.); float a=fract(sin(float(gl_InstanceID)*7.7)*4375.5)*6.283; vec2 q=position.xy*mat2(cos(a*.25-.8),-sin(a*.25-.8),sin(a*.25-.8),cos(a*.25-.8)); vec4 m=viewMatrix*vec4(p,1.); m.xy+=q*s; u=position.xy*.5+.5; al=ia; gl_Position=projectionMatrix*m; }`, fragmentShader: `uniform sampler2D m; uniform vec3 c; uniform float op,k; varying vec2 u; varying float id,al; void main(){ vec4 q=texture2D(m,vec2((u.x*.98+.01+id)/4.,u.y)); gl_FragColor=vec4(c*q.r*k,q.a*op*al); }`}), n, {order: 12, a: 1});
export const between = (m, a, b) => { m.position.copy(a).lerp(b, 0.5); const d = b.clone().sub(a), l = d.length(); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.divideScalar(l || 1)); m.scale.set(1, l, 1); };
// ---- совместимость с режиссурой v1
export const metal = (color, o = {}) => new THREE.MeshStandardMaterial({color, roughness: .32, metalness: 1, ...o});
export const setGhostTime = (t) => { G.t.value = t; };
export const softMat = (c, a, soft = 1) => new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: {c: {value: new THREE.Color(...c)}, a: {value: a}, z: {value: 1}}, vertexShader: VI, fragmentShader: `uniform vec3 c; uniform float a,z; varying vec3 n,w,o; void main(){ float v=abs(dot(normalize(n),normalize(cameraPosition-w))); gl_FragColor=vec4(c,a*z*pow(v,${soft.toFixed(2)})); }`});
