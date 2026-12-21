// Локации: крыша пятиэтажки, небо, верхние слои, космос, Луна
import * as THREE from 'three';
import {V, mat, metal, mesh, sph, cyl, rbox, tor, group, canvasTex, INK_THIN, INK_CLOUD, INK, rnd, mergeGeometries, lathe, fr} from './kit.js';

export const makeSky = () => {
  const m = new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, uniforms: {a: {value: new THREE.Color()}, b: {value: new THREE.Color()}, c: {value: new THREE.Color()}},
    vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 a; uniform vec3 b; uniform vec3 c; varying vec3 d; void main(){ float y=normalize(d).y; vec3 k=y>0.?mix(b,a,pow(clamp(y*1.5,0.,1.),.7)):mix(b,c,clamp(-y*2.,0.,1.)); gl_FragColor=vec4(k,1.); }'});
  const s = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), m); s.renderOrder = -10; s.frustumCulled = false; s.userData.set = (a, b, c) => { m.uniforms.a.value.setStyle(a, ''); m.uniforms.b.value.setStyle(b, ''); m.uniforms.c.value.setStyle(c, ''); }; return s;
};
const cloudM = mat('#ffffff', {roughness: 1, emissive: '#b9d6f7', emissiveIntensity: 0.32});
export const makeCloud = (seed) => {
  const gs = [], n = 6 + Math.floor(rnd(seed) * 3); for (let i = 0; i < n; i++) { const g = new THREE.SphereGeometry(1, 18, 12), s = 0.7 + rnd(seed + i * 3) * 0.7 - Math.abs(i - n / 2) * 0.1; g.scale(s * 1.15, s * 0.85, s); g.translate((i - n / 2) * 0.85, s * 0.35 + rnd(seed + i) * 0.35, (rnd(seed + i * 7) - 0.5) * 1.1); gs.push(g); }
  return mesh(mergeGeometries(gs), cloudM, {outline: INK_CLOUD, shadow: false, receive: false});
};

const facade = (wall, dark) => canvasTex(512, 640, (c, w, h) => {
  c.fillStyle = wall; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(60,40,40,.45)'; c.lineWidth = 5;
  for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) { const x = i * 128, y = j * 128; c.strokeRect(x, y, 128, 128); c.fillStyle = '#fff'; c.fillRect(x + 26, y + 26, 76, 70); c.fillStyle = rnd(i * 7 + j * 3 + wall.length + dark) > 0.75 ? '#ffe08a' : '#4c86b8'; c.fillRect(x + 33, y + 33, 28, 56); c.fillRect(x + 67, y + 33, 28, 56); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 35, y + 35, 9, 50); if ((i + j) % 3 === 0) { c.fillStyle = ['#e3352b', '#2fa65a', '#2f7bff'][(i + dark) % 3]; c.fillRect(x + 14, y + 92, 100, 28); } }
});
export const makeRoof = () => {
  const G = new THREE.Group();
  const bit = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#b5614a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${rnd(i) > 0.5 ? '255,220,190' : '60,20,10'},.12)`; c.fillRect(rnd(i + 1) * w, rnd(i + 2) * h, 5, 4); } c.strokeStyle = 'rgba(70,25,18,.6)'; c.lineWidth = 6; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0, i * 128 + 4); c.lineTo(w, i * 128 + 4); c.stroke(); } }, [3, 3]);
  G.add(mesh(new THREE.BoxGeometry(18, 1, 13), mat('#fff', {map: bit, roughness: 0.95}), {p: [0, -0.5, -1.5]}));
  const con = mat('#e9dcc3', {roughness: 0.9}); G.add(mesh(rbox(18.4, 0.7, 0.4), con, {p: [0, 0.35, -8]}), mesh(rbox(0.4, 0.7, 13), con, {p: [-9.1, 0.35, -1.5]}), mesh(rbox(0.4, 0.7, 13), con, {p: [9.1, 0.35, -1.5]}));
  // будка с дверью, трубы, антенны
  G.add(mesh(rbox(2.6, 2.7, 2), mat('#f3c04b', {roughness: 0.9}), {p: [-5.6, 1.35, -5.4]}), mesh(rbox(3, 0.2, 2.4), mat('#8a3b2c'), {p: [-5.6, 2.8, -5.4]}), mesh(rbox(1.05, 2.1, 0.1), mat('#2a8f86'), {p: [-5.6, 1.05, -4.36]}), mesh(sph(0.07), metal('#ffd27a'), {p: [-5.22, 1.05, -4.27]}));
  [[4.6, -5.6], [5.7, -5.3]].forEach(([x, z]) => G.add(mesh(cyl(0.24, 0.24, 1.5), metal('#b8c4d0', {metalness: 0.5}), {p: [x, 0.75, z]}), mesh(new THREE.ConeGeometry(0.42, 0.32, 20), metal('#8d9bab', {metalness: 0.5}), {p: [x, 1.7, z]})));
  const ant = (x, z, h) => { const g = group(mesh(cyl(0.035, 0.035, h, 8), metal('#8d9bab'), {p: [0, h / 2, 0], outline: INK_THIN}), ...[0, 1, 2, 3].map((i) => mesh(cyl(0.022, 0.022, 1.2 - i * 0.22, 6), metal('#8d9bab'), {p: [0, h - 0.1 - i * 0.26, 0], r: [0, 0, 1.57], outline: INK_THIN}))); g.position.set(x, 0, z); G.add(g); }; ant(-2.5, -6.8, 3.4); ant(7.4, -6.5, 2.8); ant(2.4, -7, 2.4);
  // бельё на верёвке
  const cl = []; [-1.2, 5.0].forEach((x) => G.add(mesh(cyl(0.05, 0.05, 2.4, 10), mat('#7a4a2a'), {p: [x, 1.2, -4.4]}))); G.add(mesh(cyl(0.012, 0.012, 6.2, 5), mat('#fff'), {p: [1.9, 2.3, -4.4], r: [0, 0, 1.57], outline: false}));
  ['#ffffff', '#ff7ab8', '#4fd0e0', '#ffd21c'].forEach((c, i) => { const g = new THREE.PlaneGeometry(1.15, 1.35, 10, 10), m = mesh(g, mat(c, {side: THREE.DoubleSide, roughness: 0.9}), {p: [-0.25 + i * 1.42, 1.6, -4.4], outline: false}); m.userData.p0 = g.attributes.position.array.slice(); cl.push(m); G.add(m); });
  // дома вокруг, деревья
  [['#f0a35e', -15, -20, 0.25], ['#5fc4b8', -4.5, -25, 0], ['#f28fa0', 7, -23, -0.12], ['#ffd873', 17, -19, -0.4], ['#8fb7e8', -26, -14, 0.7], ['#e9dcc3', 27, -12, -0.8]].forEach(([c, x, z, r], i) => { const h = 13 + (i % 3) * 2.2, t = facade(c, i), m = mesh(new THREE.BoxGeometry(10, h, 6), mat('#fff', {map: t, roughness: 0.9}), {p: [x, h / 2 - 9.5, z], r: [0, r, 0], shadow: false}); G.add(m); const q = mesh(new THREE.BoxGeometry(10.6, 0.5, 6.6), mat('#7d4437'), {p: [x, h - 9.3, z], r: [0, r, 0], shadow: false}); G.add(q); });
  const leaf = [mat('#4fae4a', {roughness: 0.9}), mat('#7cc650', {roughness: 0.9})]; for (let i = 0; i < 16; i++) { const x = -22 + i * 3 + rnd(i) * 2, z = -11 - rnd(i + 3) * 5; G.add(mesh(new THREE.IcosahedronGeometry(1.9 + rnd(i + 8), 2), leaf[i % 2], {p: [x, -2.5 + rnd(i + 5) * 1.6, z], s: [1, 1.15, 1], shadow: false})); }
  G.add(mesh(new THREE.PlaneGeometry(160, 120), mat('#6fbf58'), {p: [0, -9.5, -20], r: [-1.57, 0, 0], outline: false, shadow: false}));
  // кирпичи под ванной, инструменты
  const brick = mat('#d9593b', {roughness: 0.9}), bricks = []; [[1.02, 0.42], [-1.02, 0.42], [1.02, -0.42], [-1.02, -0.42]].forEach(([x, z], k) => { for (let i = 0; i < 6; i++) { const b = mesh(rbox(0.5, 0.22, 0.32, 0.03), brick, {p: [x + (rnd(i + k * 7) - 0.5) * 0.07, 0.11 + i * 0.222, z], r: [0, (rnd(i * 3 + k) - 0.5) * 0.3 + (i % 2) * 0.25, 0]}); G.add(b); bricks.push(b); } });
  const box = group(mesh(rbox(0.9, 0.4, 0.45), mat('#e3352b'), {p: [0, 0.2, 0]}), mesh(tor(0.2, 0.03, 20), metal('#c9ced6'), {p: [0, 0.42, 0]}), mesh(cyl(0.035, 0.035, 0.7), metal('#c9ced6'), {p: [0.2, 0.45, 0], r: [0, 0, 1.2]})); box.position.set(2.7, 0, 1.0); box.rotation.y = -0.4; G.add(box);
  G.add(mesh(cyl(0.3, 0.24, 0.5), mat('#2f7bff'), {p: [-2.8, 0.25, 0.9]}), mesh(tor(0.3, 0.03), mat('#1c55c0'), {p: [-2.8, 0.5, 0.9], r: [1.57, 0, 0]}));
  G.userData.bricks = bricks;
  G.userData.tick = (t, wind = 1) => cl.forEach((m, k) => { const p = m.geometry.attributes.position, o = m.userData.p0; for (let i = 0; i < p.count; i++) { const y = (0.675 - o[i * 3 + 1]) / 1.35; p.setZ(i, y * (0.18 * Math.sin(t * 4 + o[i * 3] * 3 + k + y * 2) * wind + (wind - 1) * -0.35 * y)); } p.needsUpdate = true; m.geometry.computeVertexNormals(); });
  return G;
};

// ---- планеты
const noise = (() => { const h = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }; return (x, y, w) => { const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), W = (k) => ((k % w) + w) % w; return (h(W(X), Y) * (1 - u) + h(W(X + 1), Y) * u) * (1 - v) + (h(W(X), Y + 1) * (1 - u) + h(W(X + 1), Y + 1) * u) * v; }; })();
const fbm = (x, y, w) => { let s = 0, a = 0.5; for (let i = 0; i < 5; i++) { s += a * noise(x, y, w); x *= 2; y *= 2; w *= 2; a /= 2; } return s; };
const pixTex = (w, h, f) => canvasTex(w, h, (c) => { const d = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [r, g, b] = f(x / w, y / h), i = (y * w + x) * 4; d.data[i] = r; d.data[i + 1] = g; d.data[i + 2] = b; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); });
export const makeEarth = () => {
  const t = pixTex(2048, 1024, (u, v) => { const n = fbm(u * 8, v * 5 + 3, 8), c = fbm(u * 12 + 40, v * 12, 12), ice = Math.abs(v - 0.5) > 0.42; let k = n > 0.53 ? (n > 0.6 ? [196, 160, 84] : [74, 160, 70]) : n > 0.5 ? [90, 200, 220] : [24, 92, 200]; if (ice) k = [240, 248, 255]; const a = Math.min(1, Math.max(0, (c - 0.535) * 16)); return k.map((q) => q * (1 - a) + 250 * a); });
  const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), mat('#b4b8c4', {map: t, roughness: 0.9, emissive: '#16305c', emissiveIntensity: 0.35})); g.add(m); g.userData.globe = m;
  g.add(new THREE.Mesh(new THREE.SphereGeometry(1.035, 64, 48), new THREE.ShaderMaterial({side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying float f; void main(){ vec4 m=modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*normal); f=dot(n,normalize(m.xyz)); gl_Position=projectionMatrix*m; }', fragmentShader: 'varying float f; void main(){ gl_FragColor=vec4(.3,.7,1.,pow(clamp(f*3.4,0.,1.),1.6)); }'}))); return g;
};
const craters = Array.from({length: 46}, (_, i) => [rnd(i * 3), 0.1 + rnd(i * 3 + 1) * 0.8, 0.012 + rnd(i * 3 + 2) ** 3 * 0.075]);
export const makeMoonBall = () => new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), mat('#fff', {roughness: 1, emissive: '#55566a', emissiveIntensity: 0.4, map: pixTex(1024, 512, (u, v) => { let k = 205 + (fbm(u * 14, v * 8, 14) - 0.5) * 120; craters.forEach(([a, b, r]) => { let dx = Math.abs(u - a); dx = Math.min(dx, 1 - dx) * 2 * Math.sin(v * 3.1416); const d = Math.hypot(dx, v - b) / r; if (d < 1) k -= 38 * (1 - d * d * 0.5); else if (d < 1.25) k += 26; }); return [k, k, k * 1.03]; })}));
export const makeStars = () => { const p = [], c = []; for (let i = 0; i < 1500; i++) { const a = rnd(i) * 6.283, z = rnd(i + 5000) * 2 - 1, r = Math.sqrt(1 - z * z); p.push(r * Math.cos(a) * 300, z * 300, r * Math.sin(a) * 300); const b = 0.35 + rnd(i + 900) * 0.65, w = rnd(i + 77); c.push(b * (w > 0.8 ? 1 : 0.85), b * 0.92, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const s = new THREE.Points(g, new THREE.PointsMaterial({size: 4.2, sizeAttenuation: false, vertexColors: true, toneMapped: false})); s.frustumCulled = false; return s; };

export const makeMoonGround = () => {
  const G = new THREE.Group(), g = new THREE.PlaneGeometry(120, 120, 230, 230); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  const cr = [[-6, -5, 2.6], [7, -9, 3.6], [-14, -16, 5], [3.6, 7.5, 1.5], [-5, 6, 1.2], [15, 2, 3], [-13, 3, 2.6], [1, -18, 4], [22, -20, 6], [-26, -8, 5]];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d0 = Math.hypot(x, z); let y = (fbm(x * 0.12 + 50, z * 0.12 + 50, 999) - 0.5) * Math.min(1, Math.max(0, (d0 - 4) / 8)) * 3.2 + Math.max(0, d0 - 24) ** 1.35 * 0.12 * fbm(x * 0.07 + 90, z * 0.07 + 90, 999); cr.forEach(([a, b, r]) => { const d = Math.hypot(x - a, z - b) / r; if (d < 1) y += (d * d - 1) * r * 0.32 + 0.12 * r; else if (d < 1.5) y += (1.5 - d) * 0.24 * r; }); p.setY(i, y); }
  g.computeVertexNormals(); const tex = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#cfcbd6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(${rnd(i) > 0.55 ? '255,255,255' : '80,75,105'},.16)`; c.beginPath(); c.arc(rnd(i + 1) * w, rnd(i + 2) * h, 1 + rnd(i + 3) * 5, 0, 7); c.fill(); } }, [14, 14]);
  G.add(mesh(g, mat('#b3b0c2', {map: tex, roughness: 1}), {outline: false, shadow: false}));
  const rm = mat('#a9a5b6', {roughness: 1}); for (let i = 0; i < 26; i++) { const a = rnd(i) * 6.28, r = 4.5 + rnd(i + 40) * 12, s = 0.15 + rnd(i + 60) * 0.4; if (Math.sin(a) > 0.1) continue; G.add(mesh(new THREE.IcosahedronGeometry(s, 1), rm, {p: [Math.cos(a) * r, s * 0.35, Math.sin(a) * r], r: [i, i * 2, 0], s: [1.2, 0.8, 1]})); }
  // люк соседки снизу
  const h = new THREE.Group(); h.position.set(2.75, 0, 1.9); h.add(mesh(lathe([[0.62, 0], [0.86, 0], [0.86, 0.14], [0.8, 0.2], [0.62, 0.2]], 40), metal('#6f7f96')), mesh(new THREE.CircleGeometry(0.64, 32), new THREE.MeshBasicMaterial({color: '#2a1408'}), {r: [-1.57, 0, 0], p: [0, 0.03, 0], outline: false}));
  const lid = new THREE.Group(); lid.position.set(0.72, 0.22, -0.05); lid.add(mesh(cyl(0.74, 0.74, 0.09, 36), mat('#2a8f86'), {p: [-0.72, 0, 0]}), mesh(tor(0.17, 0.035, 20), metal('#ffd27a'), {p: [-0.72, 0.07, 0], r: [1.57, 0, 0]}), mesh(new THREE.PlaneGeometry(0.62, 0.3), mat('#fff', {map: canvasTex(256, 128, (c) => { c.fillStyle = '#ffd21c'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#17181f'; c.font = '900 74px Inter'; c.textAlign = 'center'; c.fillText('КВ. 1', 128, 90); })}), {p: [-0.72, -0.05, 0], r: [1.57, 0, 0], outline: false, shadow: false})); h.add(lid);
  G.add(h); G.userData.lid = lid; G.userData.hatch = h; return G;
};
