// Режиссура: всё состояние кадра — функция времени t (секунды)
import * as THREE from 'three';
import {V, clamp, lerp, ss, back, rnd, fr, mat, tile, mesh, sph, Pool, smokePool, setMode, setGhostTime, glassMat, waterMat, group, loadTiles, G as U} from './kit.js';
import {makeRocket, A, B} from './rocket.js';
import {makePerson, makeDuck, loadParts} from './people.js';
import {makeSky, makeCloud, loadClouds, makeYard, makeEarth, makeMoonBall, makeStars, makeMoonGround, envTex, envScene, loadEnvTex} from './worlds.js';
import {makePost} from './post.js';

// момент «щелчка» каждой детали
export const SNAP = {engine: 4.2, frame: 10.0, engine2: 10.75, dome: 19.75, fins: 26.05, stage: 32.55, plug: 40.95, o2: 42.35, tank: 47.0, belt: 48.85, coil: 52.95, rad: 54.15, solar: 57.45, kettle: 60.25, shield: 63.55, legs: 72.35};
export const STEPS = [[10.0, 'СТАЛЬНАЯ РАМА'], [19.75, 'ОБТЕКАТЕЛЬ'], [26.05, 'СТАБИЛИЗАТОРЫ'], [32.55, 'ЕЩЁ ОДНА СТУПЕНЬ'], [40.95, 'ГЕРМЕТИЗАЦИЯ'], [47.0, 'НАСОС И РЕМЕНЬ'], [52.95, 'ОХЛАЖДЕНИЕ'], [57.45, 'ПИТАНИЕ'], [63.55, 'ЗАЩИТНЫЙ ЭКРАН'], [72.35, 'ПОСАДОЧНЫЕ НОЖКИ']];
const orb = (az, el, d, l, f = 34) => { const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180; return {p: [l[0] + Math.sin(a) * Math.cos(e) * d, l[1] + Math.sin(e) * d, l[2] + Math.cos(a) * Math.cos(e) * d], l, f}; };

// [начало, локация, разрез, камера(u — доля плана, t), опции]
export const SHOTS = [
  [0, 'sky', 1, (u) => orb(26 - u * 14, 7, 11.8 - u * 1.6, [0, 0.55, 0]), {tease: 1}],
  [1.4, 'roof', 0, (u) => orb(26 - u * 12, 9, 13.2 - u * 2.2, [0, 2.3, 0])],
  [2.7, 'roof', 0, (u) => orb(-22 + u * 14, -1, 9.2, [0, 1.75, 0])],
  [4.75, 'roof', 1, (u) => orb(14 - u * 5, 9, 6.0 - u * 1.3, [-0.45, 3.0, 0.2])],
  [5.75, 'roof', 0, (u) => orb(-18, 1, 13 + u * 2, [0, 2.9, 0])],
  [7.05, 'roof', 1, (u) => orb(10, 6, 7.4 - u * 1.6, [-0.3, 2.75, 0])],
  [8.35, 'roof', 0, (u) => orb(-34 + u * 16, -3, 8.8, [0, 1.75, 0])],
  [10.65, 'roof', 1, (u) => orb(20 - u * 14, 5, 10.4 - u * 1.4, [0, 2.0, 0])],
  [12.75, 'roof', 0, (u, t) => { const y = liftY(t); return {p: [-4.5, 1.6, 12.5], l: [0, 1.9 + (y - 1.68) * 0.8, 0], f: 37}; }],
  [14.45, 'sky', 1, (u) => orb(24 - u * 16, 12, 10.6, [0, 0.75, 0]), {wind: 'rough'}],
  [16.55, 'sky', 0, (u) => orb(30 + u * 12, 3, 8.6 - u, [1.1, 0.45, 0]), {wind: 'rough', dangle: 1}],
  [18.05, 'sky', 1, (u) => orb(-20 + u * 16, 15 - u * 6, 11.6 - u, [0, 1.35, 0])],
  [20.45, 'sky', 0, (u) => orb(-6 + u * 26, 6, 13.5, [0, 1.1, 0]), {wind: 'smooth'}],
  [22.3, 'sky', 0, (u) => orb(10, 6, 14, [0, 0.9, 0])],
  [23.55, 'sky', 1, (u) => orb(16, 6, 5.4, [-0.4, 1.35, 0.1]), {local: 1}],
  [24.7, 'sky', 0, (u) => orb(-32 + u * 30, 2, 12.5 - u, [0, 0.45, 0])],
  [26.55, 'sky', 0, (u) => orb(18, -14, 7.2, [0, -0.75, 0])],
  [27.95, 'sky', 1, (u) => orb(-14 + u * 10, 5, 12.6, [0, 0.8, 0])],
  [28.95, 'sky', 0, (u) => orb(20 - u * 8, 4, 13, [0, 0.4, 0])],
  [30.55, 'high', 0, (u) => orb(-24 + u * 18, 6, 18.5, [0, -0.75, 0])],
  [32.95, 'high', 0, (u) => orb(16, 14 + u * 6, 17.5, [0, -0.9, 0])],
  [33.95, 'high', 0, (u) => orb(20 + u * 16, 40, 15, [0, -1.2, 0])],
  [35.85, 'high', 0, (u) => orb(-20 + u * 16, 4, 13.5, [0, 0.9, 0])],
  [37.55, 'space', 1, (u) => orb(12 - u * 8, 24, 8.0 - u * 1.3, [0.0, 0.85, 0.1])],
  [39.75, 'space', 1, (u) => orb(-8 + u * 6, 22, 6.9 - u * 0.5, [0.02, 0.9, 0.1])],
  [41.5, 'space', 1, (u) => orb(-6 + u * 14, 7, 6.6, [0.0, 1.45, 0])],
  [42.7, 'space', 1, (u) => orb(-16 + u * 12, 5, 8.2 - u * 1.4, [0, 1.4, 0])],
  [44.4, 'space', 1, (u) => orb(20 - u * 8, 6, 5.5, [-0.45, 1.65, 0])],
  [46.1, 'space', 1, (u) => orb(4 + u * 10, 8, 8.2 - u * 0.6, [0.15, 1.35, 0])],
  [48.05, 'space', 1, (u) => orb(10 - u * 6, 6, 4.9 - u * 0.4, [-0.55, 1.25, 0])],
  [49.5, 'space', 0, (u) => orb(-30 + u * 16, 5, 13, [0, 0.8, 0]), {sun: 1}],
  [51.0, 'space', 1, (u) => orb(12, 7, 5.6 - u * 0.5, [-0.35, 1.45, 0]), {sun: 1}],
  [52.35, 'space', 0, (u) => orb(-20 + u * 14, 4, 9, [0, 0.75, 0])],
  [53.6, 'space', 0, (u) => orb(150 + u * 24, 12, 14.5, [0, 0.8, 0])],
  [55.65, 'space', 1, (u) => orb(12 - u * 6, 6, 6.0, [-0.2, 1.6, 0])],
  [56.95, 'space', 0, (u) => orb(24 - u * 16, 9, 21, [0, 0.8, 0])],
  [58.55, 'space', 1, (u) => orb(-10 + u * 8, 6, 6.4, [-0.1, 1.65, 0])],
  [59.85, 'space', 1, (u) => orb(14, 12, 3.9 - u * 0.3, [0.2, 1.45, 0.4])],
  [60.85, 'space', 0, (u) => orb(-28 + u * 10, 9, 17, [0, 0.9, 0])],
  [62.55, 'space', 0, (u) => orb(26 - u * 20, 5, 10.5, [0, 0.75, 0])],
  [64.0, 'space', 1, (u) => orb(20 + u * 10, 16, 5.6 - u * 0.4, [1.3, 0.75, 0.3]), {nofin: 1}],
  [65.2, 'space', 0, (u) => orb(-20 + u * 14, 6, 15, [0, 0.8, 0])],
  [66.5, 'moon', 0, (u, t) => orb(24, -4, 20, [0, landY(t) - 1.0, 0], 38)],
  [67.45, 'moon', 0, (u, t) => orb(-14 + u * 10, 4, 14.5, [0.3, landY(t) + 1.9, 0])],
  [69.1, 'moon', 1, (u, t) => orb(12, 6, 6.2, [-0.3, landY(t) + 1.5, 0])],
  [69.95, 'moon', 0, (u, t) => orb(-24 + u * 12, 5, 17, [0, landY(t) + 0.3, 0])],
  [71.75, 'moon', 0, (u, t) => orb(30 - u * 14, -8, 9.6, [0, landY(t) - 0.8, 0])],
  [73.0, 'moon', 0, (u, t) => ({p: [-6.5, 1.5, 13], l: [0, 2.6 + (landY(t) - 2) * 0.55, 0], f: 36})],
  [75.2, 'moon', 1, (u, t) => orb(16 - u * 8, 7, 8.4, [-0.3, 3.5, 0])],
  [76.65, 'moon', 0, (u) => orb(-4 + u * 6, 14, 7.6 - u * 0.9, [2.65, 0.95, 1.9])],
  [78.45, 'moon', 0, (u) => orb(-12 + u * 8, 4, 5.6 - u * 0.7, [2.75, 1.25, 1.9])],
  [79.7, 'moon', 0, (u) => orb(12 - u * 5, 6, 14 - u * 0.7, [1.5, 2.2, 0.7])],
  [80.75, 'moon', 0, (u) => orb(16, 8, 5.2 - u * 0.5, [-0.35, 3.45, 0.3])],
];
export const DUR = 82;
function liftY(t) { const k = Math.max(0, t - 13.35); return 1.68 + k * k * 7.5; }
function landY(t) { if (t < 69.95) return 30 - (t - 66.5) * 3.6; const k = clamp((t - 69.95) / 4.25), y0 = 30 - 3.45 * 3.6; const b = t - 74.2; return 2.0 + (y0 - 2) * (1 - k) ** 2.2 - (b > 0 ? 0.22 * Math.exp(-b * 5) * Math.sin(b * 16) : 0); }
export const shotAt = (t) => { let i = SHOTS.length - 1; while (i > 0 && SHOTS[i][0] > t + 1e-4) i--; return i; };

export const createFilm = async (canvas, words, SC = 1) => {
  const W = 1080, H = 1920, r = new THREE.WebGLRenderer({canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
  r.setPixelRatio(1); r.setSize(W * SC, H * SC, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace;
  const lut = new Uint8Array(await (await fetch('./bk/lut.bin')).arrayBuffer()), post = makePost(r, W * SC, H * SC, lut);
  const [envYard] = await Promise.all([loadEnvTex('./bk/env.png'), loadTiles(), loadParts(), loadClouds()]);
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, W / H, 0.1, 900), YS = V(.84, .46, -.36).normalize();
  // отражения: двор — запечённая панорама, небо и космос — функции; софтбоксы дают блики на металле
  const box = (v, x, y, z, w, k) => { const d = v.x * x + v.y * y + v.z * z; return k * ss(w - .05, w + .05, d); }, N3 = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; }, b1 = N3(-.6, .45, .75), b2 = N3(.75, .2, .62), b3 = N3(.2, .85, .3);
  const envSky = envTex((v) => { const y = v.y, k = Math.pow(clamp(y * 1.5), .6), c = y > 0 ? [lerp(.85, .10, k), lerp(1.15, .30, k), lerp(1.5, .95, k)] : [lerp(.85, .42, clamp(-y * 2)), lerp(1.1, .58, clamp(-y * 2)), lerp(1.4, .82, clamp(-y * 2))], n = .5 + .5 * Math.sin(v.x * 9 + 3 * Math.sin(v.z * 7)) * Math.cos(v.y * 11 + v.x * 4), cl = ss(.55, .85, n) * 1.6, s = box(v, ...b1, .86, 3.4) + box(v, ...b2, .93, 2.4); return [c[0] + cl + s, c[1] + cl * .97 + s * .9, c[2] + cl * .92 + s * .78]; });
  const envSpace = envTex((v) => { const e = ss(-.35, -.8, v.y), s = box(v, ...b1, .88, 4.6) + box(v, ...b3, .95, 2.6), q = box(v, ...b2, .93, 2.2); return [.018 + e * .16 + s + q * .45, .024 + e * .42 + s * .95 + q * .75, .05 + e * 1.0 + s * .86 + q * 1.3]; });
  const envMoon = envTex((v) => { const e = ss(.02, -.5, v.y), s = box(v, ...b1, .88, 4.6) + box(v, ...b3, .95, 2.2); return [.02 + e * .62 + s, .024 + e * .58 + s * .95, .045 + e * .55 + s * .87]; });
  const pm = new THREE.PMREMGenerator(r), mkE = (t) => ({t, p: pm.fromScene(envScene(t), 0).texture}), ENV = {roof: mkE(envYard), sky: mkE(envSky), space: mkE(envSpace), moon: mkE(envMoon)}; ENV.high = ENV.sky;
  const key = new THREE.DirectionalLight('#ffffff', 3), hemi = new THREE.HemisphereLight('#bfe0ff', '#b98a6a', 0), rim = new THREE.DirectionalLight('#6fc0ff', 0), fill = new THREE.DirectionalLight('#fff', 0), lampL = new THREE.PointLight('#ffc878', 0, 7, 1.6), fireL = new THREE.PointLight('#ff8a38', 0, 14, 1.7); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, {left: -6.5, right: 6.5, top: 6.5, bottom: -6.5, near: 1, far: 50}); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.025; key.shadow.radius = 2.5; S.add(key, key.target, hemi, rim, rim.target, fill, fill.target, lampL, fireL);
  const sky = await makeSky(), roof = await makeYard(YS), earth = await makeEarth(), moon = makeMoonBall(), stars = makeStars(), ground = makeMoonGround(); S.add(sky, roof, earth, moon, stars, ground);
  const clouds = Array.from({length: 26}, (_, i) => { const c = makeCloud(i * 13 + 5); S.add(c); return c; });
  const glowT = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), d = x.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const q = Math.hypot((i % 256) / 127.5 - 1, Math.floor(i / 256) / 127.5 - 1), v = Math.max(0, 1 - q) ** 2.6; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = 255 * v; d.data[i * 4 + 3] = 255; } x.putImageData(d, 0, 0); return new THREE.CanvasTexture(c); })();
  const spr = (c) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({map: glowT, color: new THREE.Color(...c), blending: THREE.AdditiveBlending, depthWrite: false})); q.renderOrder = 30; S.add(q); return q; }, sunS = spr([3.2, 2.1, .95]), sunC = spr([60, 52, 40]), glow = spr([1.5, .62, .2]);
  const R = makeRocket(); S.add(R); const P = R.userData.P;
  const hero = makePerson(false), zina = makePerson(true), duck = makeDuck(); R.add(hero, duck); S.add(zina);
  P.belt.removeFromParent(); hero.userData.body.add(P.belt); P.belt.position.set(0, 0.28, 0);
  const mop = group(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.7, 12), tile('woodl')), mesh(new THREE.CapsuleGeometry(0.07, 0.42, 6, 14), tile('wood'), {p: [0, 0.85, 0], r: [0, 0, 1.57]}), ...Array.from({length: 13}, (_, i) => mesh(new THREE.CapsuleGeometry(0.035, 0.30, 4, 10), tile('chute'), {p: [(i - 6) * 0.045, 1.05, (i % 2 - .5) * .06], r: [(i % 2 - .5) * .3, 0, -(i - 6) * 0.05]}))); zina.userData.body.add(mop);
  // частицы
  const WM = waterMat(), puffs = smokePool(S, 260, '#ffffff', .85), dust = smokePool(S, 170, '#b8b2ac', .8), drops = new Pool(S, sph(1, 14), WM, 200), bub = new Pool(S, sph(1, 14), glassMat('#e6f8f6', 0.05, 0.9), 90, {order: 10});
  const eMat = (c) => new THREE.MeshBasicMaterial({color: new THREE.Color(...c)}), spark = new Pool(S, new THREE.OctahedronGeometry(1, 0), eMat([9, 5, 1.6]), 260), gsp = new Pool(S, new THREE.OctahedronGeometry(1, 0), eMat([1.2, 5, 1.8]), 120), trail = new Pool(S, new THREE.ConeGeometry(1, 1, 14, 1, true), new THREE.MeshBasicMaterial({color: new THREE.Color(5, 1.7, .4), transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending}), 40);
  const rg = new THREE.IcosahedronGeometry(1, 3); { const p = rg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = .85 + .13 * Math.sin(x * 4 + y * 3) + .12 * Math.sin(z * 5 - x * 3) + .06 * Math.sin(y * 11 + z * 9); p.setXYZ(i, x * q, y * q, z * q); } rg.computeVertexNormals(); } const rocks = new Pool(S, rg, tile('rock'), 40, {shadow: true});
  const lfg = new THREE.BufferGeometry(); lfg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, .34, .06, .4, 0, -.04, 1, -.34, .06, .4], 3)); lfg.setIndex([0, 1, 2, 0, 2, 3]); lfg.computeVertexNormals(); const leaves = new Pool(S, lfg, new THREE.MeshStandardMaterial({color: '#8f9426', roughness: .5, side: THREE.DoubleSide, emissive: '#3f4208', emissiveIntensity: .6}), 40, {shadow: true});
  const apple = mesh(new THREE.LatheGeometry([[.002, .052], [.02, .062], [.05, .05], [.065, .012], [.052, -.04], [.02, -.056], [.002, -.05]].map(([a, b]) => new THREE.Vector2(a * 1.9, b * 1.9)), 28), mat('#a81408', {roughness: .25})); apple.add(mesh(new THREE.CylinderGeometry(.006, .009, .09, 8), tile('wood'), {p: [.01, .13, 0], r: [0, 0, -.3]})); S.add(apple);
  const waves = Array.from({length: 8}, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 8, 40, 1.5), new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending})); S.add(m); return m; });
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 1, 24, 1, true), glassMat('#8fd6e6', .4, .6)), puddle = mesh(new THREE.SphereGeometry(1, 48, 12, 0, 6.2832, 0, 1.57), WM, {shadow: false}); S.add(stream, puddle);
  // потоки воздуха
  const airMat = (bad) => new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {t: {value: 0}, k: {value: 1}}, vertexShader: 'attribute float ph; varying float y; varying float u2; varying float p; void main(){ y=position.y; u2=uv.x; p=ph; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float t; uniform float k; varying float y; varying float u2; varying float p; void main(){ float d=fract(u2*3.2-t*1.9+p); float a=smoothstep(0.,.12,d)*smoothstep(1.,.35,d); float h=${bad ? 'smoothstep(3.6,1.4,y)*smoothstep(-2.6,-.2,y)' : '0.18*smoothstep(4.2,3.,y)*smoothstep(1.5,2.8,y)'}; vec3 c=mix(vec3(.12,.62,1.7),vec3(2.4,.16,.05),clamp(h*1.25,0.,1.)); c=mix(c,vec3(1.),.35*smoothstep(.55,.85,1.-abs(d-.45)*2.)); gl_FragColor=vec4(c,(a*.55+.04)*k*smoothstep(0.,.06,u2)*smoothstep(1.,.92,u2)); }`});
  const airSet = (bad) => { const g = new THREE.Group(), m = airMat(bad); for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283 + 0.14; if (Math.sin(a) > 0.8) continue; const pts = [], q = 0.4 + 0.5 * rnd(i * 3 + 1); for (let j = 0; j <= 26; j++) { const y = 7.2 - j * 0.46; let s; if (bad) { s = y > 1.7 ? lerp(q, 0.5 + q * 0.9, ss(4.2, 1.7, y)) : lerp(0.5 + q * 0.9, 1.34, ss(1.7, 1.2, y)); if (y < 1.1) s += 0.13 * Math.sin(y * 6 + i * 2) * Math.min(1, 1.3 - y); } else { const h = clamp((y - 1.2) / 2.1), f = Math.sqrt(Math.max(0, 1 - h ** 2.1)); s = y > 3.3 ? 0.13 + 0.25 * ss(3.3, 6.5, y) * q : Math.max(0.13, f + 0.14 * f + 0.1); } pts.push(V(Math.cos(a) * s * (A + 0.05), y, Math.sin(a) * s * (B + 0.2))); } const t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.032, 6); t.setAttribute('ph', new THREE.Float32BufferAttribute(new Float32Array(t.attributes.position.count).fill(rnd(i * 11)), 1)); const me = new THREE.Mesh(t, m); me.renderOrder = 9; g.add(me); } S.add(g); g.userData.m = m; return g; };
  const airBad = airSet(true), airGood = airSet(false);

  // открытие рта по слогам озвучки соседки
  const mouthAt = (t) => { for (const w of words) if (t >= w.s && t <= w.e) { const n = (w.w.match(/[аеёиоуыэюя]/gi) || [1]).length; return 0.25 + 0.75 * Math.abs(Math.sin(((t - w.s) / (w.e - w.s)) * Math.PI * n)); } return 0; };
  const shakeEv = [[5.45, 0.05, 0.3], [5.9, 0.2, 1.0], [10.0, 0.06, 0.3], [19.75, 0.07, 0.3], [26.05, 0.06, 0.3], [32.55, 0.09, 0.35], [33.95, 0.12, 0.5], [40.95, 0.03, 0.25], [47.0, 0.03, 0.25], [48.85, 0.03, 0.25], [54.15, 0.05, 0.3], [57.45, 0.05, 0.3], [63.55, 0.06, 0.3], [64.2, 0.05, 1.0], [72.35, 0.05, 0.3], [74.2, 0.18, 0.6], [77.35, 0.08, 0.35], [78.5, 0.06, 1.8]];
  const q0 = V(0, 0, 0), heroPos = V(-0.68, 0.58, 0.05), heroRy = 1.0;
  const toBody = (x, y, z, px, ry) => V(x, y, z).sub(px).applyAxisAngle(V(0, 1, 0), -ry);
  let state = {};

  const update = (t) => {
    const si = shotAt(t), sh = SHOTS[si], next = SHOTS[si + 1] ? SHOTS[si + 1][0] : DUR, u = clamp((t - sh[0]) / (next - sh[0])), env = sh[1], cut = !!sh[2], o = sh[4] || {};
    setGhostTime(t); hemi.intensity = 0; R.userData.cut(cut); const space = env === 'space' || env === 'moon';
    // --- мир
    roof.visible = env === 'roof'; ground.visible = env === 'moon'; stars.visible = space; clouds.forEach((c) => (c.visible = env === 'sky' || env === 'high')); earth.visible = env === 'high' || space; moon.visible = env === 'space' || !!o.tease; 
    { const q = sky.userData.u, sv = (o, ...v) => o.value.set(...v); q.k.value = env === 'roof' ? 1 : 0; q.sk.value = env === 'sky' ? .45 : env === 'high' ? .3 : 0; if (env === 'sky') { sv(q.a, .012, .075, .36); sv(q.b, .16, .36, .74); sv(q.c, .24, .42, .70); } else if (env === 'high') { sv(q.a, .003, .008, .045); sv(q.b, .05, .19, .62); sv(q.c, .07, .22, .6); } else { sv(q.a, .0015, .0018, .005); sv(q.b, .003, .004, .011); sv(q.c, .002, .0025, .007); } }
    const E = ENV[env]; U.env.value = E.t; U.envK.value = env === 'roof' || space ? 1 : .55; S.environment = E.p; S.environmentIntensity = env === 'roof' ? 1 : space ? .8 : .5;
    if (env === 'roof') { key.color.setRGB(1, .63, .29); key.intensity = 7.5; fill.color.setRGB(1, .79, .55); fill.intensity = 2.5; rim.color.setRGB(1, .65, .35); rim.intensity = 1.1; } else if (space) { key.color.setRGB(1, .93, .82); key.intensity = 5.2; fill.color.setRGB(.55, .7, 1); fill.intensity = .75; rim.color.setRGB(.30, .58, 1); rim.intensity = 5; } else { key.color.setRGB(1, .80, .54); key.intensity = 4.6; fill.color.setRGB(.75, .88, 1); fill.intensity = .7; rim.color.setRGB(1, .74, .44); rim.intensity = 3.2; }
    // --- ракета
    R.position.set(0, 0, 0); R.rotation.set(0, 0, 0); let thrust = 0;
    if (env === 'roof') { R.position.y = liftY(t); if (t > 5.45 && t < 5.95) { thrust = ss(5.45, 5.6, t); R.position.x = Math.sin(t * 90) * 0.02; } if (t > 5.9 && t < 7.05) { const k = t - 5.9; R.rotation.z = 0.12 * Math.sin(k * 14) * Math.exp(-k * 3); } if (t > 12.1) { thrust = ss(12.1, 12.7, t); R.position.x = Math.sin(t * 80) * 0.018; R.rotation.z = Math.sin(t * 60) * 0.006; } }
    else if (env !== 'moon') { thrust = 1; R.position.set(Math.sin(t * 1.3) * 0.1, Math.sin(t * 2.1) * 0.09, 0); R.rotation.z = Math.sin(t * 1.7) * 0.03; if (env === 'space') { thrust = 0.55; R.rotation.x = Math.sin(t * 0.9) * 0.03; } }
    let tilt = 0;
    if (t >= 20.45 && t < 26.55 && env === 'sky') { const k = ss(22.2, 23.2, t) * (1 - ss(26.0, 26.5, t)); const sp = 7.5; R.rotation.y = t > 22.2 ? sp * (t - 22.2) * 0.5 * ss(22.2, 23, t) : 0; if (t > 24.7) { const te = Math.min(t, 26.05); const f = (te - 24.7) / 1.35; R.rotation.y = 0.9 * (1 - f) ** 2 * 4 + 0.0; } tilt = 0.42 * k * Math.sin(t * 5.2); if (t > 24.7) tilt *= 0.7; R.rotation.z += tilt; }
    if (t >= 26.55 && t < 28.95) { tilt = 0.2 * Math.cos((t - 26.55) * 3.6) * (1 - ss(27.4, 28.4, t)); R.rotation.z += tilt; R.userData.bell.rotation.z = -tilt * 1.9; } else R.userData.bell.rotation.z = 0;
    if (t >= 28.95 && t < 30.55) thrust = t < 29.9 ? 1 : clamp(1 - (t - 29.9) * 2.4) * (Math.sin(t * 60) > -0.2 ? 1 : 0.25);
    if (t >= 30.55 && t < 32.95) { thrust = 0; R.position.y -= 0.25 * ss(30.5, 32, t); }
    if (t >= 32.95 && t < 34.0) thrust = 0;
    if (env === 'moon') { R.position.set(0, landY(t), 0); thrust = t < 69.95 ? 0 : t < 74.15 ? 0.45 + 0.65 * ss(70.6, 71.2, t) * (1 - ss(73, 74.1, t)) : 0; if (t < 70.9) R.rotation.z = t < 69.95 ? 0.28 * Math.sin(t * 1.4) : 1.9 * (1 - back((t - 69.95) / 0.95)); }
    const bootK = t > 74.2 ? Math.exp(-(t - 74.2) * 5) * Math.sin((t - 74.2) * 16) : 0; R.scale.set(1 + bootK * 0.05, 1 - bootK * 0.08, 1 + bootK * 0.05);
    // --- детали: голограмма -> вспышка -> готово
    const PRE = 0.85; const part = (k, snap, from = [0, 0, 0], on = true, off = 1e9) => { const g = P[k]; if (!on || t < snap - PRE || t >= off) { g.visible = false; return; } g.visible = true; const m = t < snap ? 'ghost' : t < snap + 0.07 ? 'flash' : 'solid'; setMode(g, m); const e = t < snap ? 1 - ss(0, 1, (t - snap + PRE) / (PRE * 0.92)) : 0; if (!g.userData.p0) g.userData.p0 = g.position.clone(); g.position.set(g.userData.p0.x + from[0] * e, g.userData.p0.y + from[1] * e, g.userData.p0.z + from[2] * e); const pop = t >= snap ? 1 + 0.09 * Math.exp(-(t - snap) * 11) * Math.cos((t - snap) * 30) : 1; g.scale.setScalar(pop); };
    const TE = !!o.tease;
    P.engine.rotation.set(0, 0, 0);
    if (TE) { P.engine.visible = true; setMode(P.engine, 'solid'); P.engine.position.y = 0; P.engine.scale.setScalar(1); } else if (t < 7.6) { part('engine', SNAP.engine, [0, -0.9, 0]); if (t > 5.92) { const k = t - 5.92; P.engine.position.set(k * k * 2.6 + Math.sin(k * 15) * 0.35 * k, k < 0.12 ? -k * 1.5 : -0.2 + k * k * 9 - k * 0.3, 1.2 * Math.min(1, k * 3) + k); P.engine.rotation.set(0, k * 6, Math.sin(k * 13) * 0.9 - 0.4 * k); if (k > 1.1) P.engine.visible = false; } } else part('engine', SNAP.engine2, [0, -0.9, 0]);
    part('frame', TE ? -9 : SNAP.frame, [0, -0.9, 0]); part('dome', SNAP.dome, [0, 1.7, 0]); part('fins', TE ? -9 : SNAP.fins); if (!TE && t < SNAP.fins) R.userData.fins.forEach((f, i) => { const e = 1 - ss(0, 1, (t - SNAP.fins + PRE - i * 0.05) / 0.7), a = [0.62, Math.PI - 0.62, -0.62, Math.PI + 0.62][i]; f.position.set(Math.cos(a) * (A - 0.02 + e * 1.4), 0.25, Math.sin(a) * (B - 0.02 + e * 1.4)); }); else R.userData.fins.forEach((f, i) => { const a = [0.62, Math.PI - 0.62, -0.62, Math.PI + 0.62][i]; f.position.set(Math.cos(a) * (A - 0.02), 0.25, Math.sin(a) * (B - 0.02)); });
    R.userData.fins[0].visible = !o.nofin;
    part('stage', SNAP.stage, [0, -2.8, 0], !TE, 35.9); P.stage.rotation.set(0, 0, 0); if (t > 33.95 && t < 35.9) { const k = t - 33.95; P.stage.position.y = -0.3 * Math.min(1, k * 8) - k * k * 2.9; P.stage.position.x = -k * k * 0.5; P.stage.rotation.set(k * 0.35, 0, k * 0.5); }
    part('plug', SNAP.plug, [0, 1.1, 0]); part('o2', SNAP.o2, [0.5, 0.9, 0]); part('tank', SNAP.tank, [0.8, 0.5, 0]); part('belt', SNAP.belt, [0, 0, 0.5], true, 75.55); P.belt.userData.p0 && (P.belt.position.x = 0); part('coil', SNAP.coil, [0, 0.7, 0]); part('rad', SNAP.rad, [0, 0, -1.1]); part('solar', SNAP.solar); part('kettle', SNAP.kettle, [0, 0.6, 0.2]); part('shield', SNAP.shield, [0, -0.8, 0]); part('chute', 67.75, [0, 0, 0], true, 70.0); if (P.chute.visible) setMode(P.chute, 'solid');
    P.button.visible = t < 40; 
    R.userData.unfold(t < 57.45 ? 0.02 : t < 66.4 ? back((t - 57.45) / 0.9) : 0.02);
    // ножки
    const legK = t < 71.5 ? 0 : t < 71.9 ? 0 : ss(71.9, 72.35, t); R.userData.legs(legK); setMode(P.legs, t > 71.5 && t < 72.35 ? 'ghost' : t >= 72.35 && t < 72.42 ? 'flash' : 'solid'); if (t > 71.5 && t < 72.35) R.userData.legs(1);
    // купол-крышка
    R.userData.hinge.rotation.z = t > 75.25 ? 1.75 * back((t - 75.25) / 0.6) : 0;
    // пламя
    const sOn = t >= 32.95 && t < 33.85 ? ss(32.95, 33.1, t) : 0; R.userData.sflames.forEach((f, i) => f.userData.set(sOn, t + i)); const fl = t >= 5.92 && t < 7.05 ? 0.9 : thrust * (t >= 34.0 && t < 35.85 ? ss(34.05, 34.3, t) : 1); R.userData.flame.userData.set(P.engine.visible && !(P.stage.visible && t < 34) ? fl : 0, t);
    // перегрев: ванна краснеет
    const heat = ss(49.6, 51.3, t) * (1 - ss(52.95, 54.3, t)); R.userData.enamel.emissive.setRGB(1, .13, .012); R.userData.enamel.emissiveIntensity = heat * (1.5 + 0.25 * Math.sin(t * 9)); R.userData.enamel.color.set('#ffffff').lerp(new THREE.Color('#8a2a14'), heat);
    // свет в кабине
    const dark = t > 55.65 && t < 58.55 ? (t < 56.35 ? (Math.sin(t * 47) > 0.1 ? 0.2 : 1) : 1) : 0; const lampOn = t > SNAP.dome && space && !dark ? 1 : 0; if (lampOn || !space) R.userData.bulb.color.setRGB(7, 4.6, 2.1); else R.userData.bulb.color.setRGB(.05, .045, .035); lampL.visible = !!lampOn; lampL.intensity = lampOn ? 2 : 0;
    if (dark && t < 56.95) { key.intensity *= 1 - 0.86 * dark; fill.intensity *= .5; S.environmentIntensity *= 0.35; rim.intensity *= 0.7; }
    R.updateMatrixWorld(); lampL.position.copy(R.localToWorld(V(0.1, 2.35, 0.3)));
    // --- вода
    const lvl = TE ? 0.62 : t < 14.6 ? 0.62 : t < 18 ? lerp(0.62, 0.16, ss(14.8, 17.2, t)) : t < 37 ? 0.34 : t < 42.8 ? 0.34 : t < 46 ? lerp(0.34, 0, ss(42.9, 44.6, t)) : 0; R.userData.water(lvl, t, 0.02 + (env === 'roof' && t > 5.4 && t < 7 ? 0.05 : 0) + (Math.abs(tilt) > 0.03 ? 0.05 : 0), TE || t < 14.6 ? 1 : 1 - ss(14.8, 16.4, t)); R.userData.tank(t < 47.05 ? 0 : t < 75.2 ? 0.05 + 0.9 * ss(47.05, 48.1, t) : 0.95 * (1 - ss(75.2, 78, t)));

    // яблоко с дерева: бьёт по шапочке в 7.76
    apple.visible = env === 'roof' && t > 7.3 && t < 9.2; if (apple.visible) { const k = t - 7.76, c = V(-.74, 2.13, .03).add(R.position); apple.position.set(c.x + (k > 0 ? -k * 1.1 : 0), c.y + (k < 0 ? 8.8 * k * k : 2.6 * k - 8.8 * k * k), c.z + (k > 0 ? k * 1.9 : 0)); apple.position.y = Math.max(.4, apple.position.y); apple.rotation.set(Math.max(0, k) * 9 + .3, k * 5, .2); }
    // --- герой
    const hp = heroPos.clone(), HP = {t, armL: toBody(-1.1, 1.22, 0.62, heroPos, heroRy), armR: V(0.2, 0.05, 0.4), yaw: -0.55, smile: 0.4}; let hry = heroRy; hero.rotation.set(0, hry, 0);
    if (TE) Object.assign(HP, {armL: V(-0.6, 0.95 + Math.sin(t * 16) * 0.08, 0.2), armR: V(0.62, 0.9 + Math.cos(t * 16) * 0.08, 0.1), open: 0.8, smile: 1, brow: 1, wide: 1.1});
    else if (t < 2.7) Object.assign(HP, {yaw: -0.75 + 0.5 * ss(1.6, 2.4, t), smile: 0.8, brow: 0.5});
    else if (t < 4.75) Object.assign(HP, {pitch: 0.38, yaw: -0.35, side: -0.12, brow: 0.7, smile: 0.6});
    else if (t < 5.75) { const k = ss(5.05, 5.4, t); Object.assign(HP, {armL: toBody(-1.12, 1.75 - 0.38 * k, 0.6, heroPos, heroRy), smile: 1, frown: 0.7, yaw: -0.6, pitch: 0.12}); P.button.children[1].position.y = 0.17 - 0.05 * ss(5.36, 5.42, t); }
    else if (t < 7.05) Object.assign(HP, {armL: V(-0.55, 0.75, 0.1), armR: V(0.55, 0.75, 0.1), open: 1, brow: 1.2, wide: 1.25, yaw: -0.7});
    else if (t < 8.35) Object.assign(HP, {yaw: -0.45 + 0.55 * ss(7.9, 8.1, t), brow: 0.2 + 0.8 * ss(7.76, 7.85, t), smile: 0, pitch: 0.05, roll: 0.1 * ss(7.8, 7.95, t), hit: t > 7.76 ? Math.exp(-(t - 7.76) * 9) : 0});
    else if (t < 10.65) Object.assign(HP, {pitch: 0.35, frown: 0.4, smile: 0.2});
    else if (t < 14.45) Object.assign(HP, {smile: 1, brow: 0.6, open: t > 12.2 ? 0.6 : 0, pitch: t > 12.7 ? -0.15 : 0, armR: V(0.45, 0.8 + 0.05 * Math.sin(t * 20), 0.2)});
    else if (t < 16.55) Object.assign(HP, {open: 0.9, wide: 1.25, brow: 1, lean: -0.15, roll: Math.sin(t * 23) * 0.07, armL: toBody(-1.1, 1.22, 0.62, heroPos, heroRy), armR: V(0.35, 0.95 + Math.sin(t * 25) * 0.08, 0)});
    else if (o.dangle) { const w = Math.sin(t * 9); hp.set(1.72, 0.32 + 0.35 * (1 - ss(16.55, 16.9, t)), 0.62); hry = 0.5; Object.assign(HP, {stand: true, legKick: 0.3, side: 0.14 * w, armL: V(-0.34, 0.98, -0.14), armR: V(0.08, 1.02, -0.32), open: 1, wide: 1.3, brow: 1.2, yaw: 0.1, pitch: -0.1}); }
    else if (t < 20.45) Object.assign(HP, {pitch: -0.3 * (1 - ss(19.7, 20, t)), brow: 1 - 0.7 * ss(19.7, 20, t), smile: ss(19.7, 20, t), open: 0.3 * (1 - ss(19.7, 20, t))});
    else if (t < 22.3) Object.assign(HP, {smile: 1, armR: V(0.45, 0.75, 0.35)});
    else if (t < 24.7) Object.assign(HP, {roll: Math.sin(t * 9) * 0.3, side: Math.sin(t * 9 - 0.6) * 0.18, open: 0.7 + 0.2 * Math.sin(t * 12), wide: 1.2, brow: 1, sweaty: 0.8, armR: V(0.6, 0.5 + 0.3 * Math.sin(t * 9), 0.2)});
    else if (t < 28.95) Object.assign(HP, {frown: 0.5, smile: 0.5});
    else if (t < 32.6) Object.assign(HP, {brow: 1, open: 0.4, smile: 0});
    else if (t < 37.55) Object.assign(HP, {smile: 0.9, brow: 0.4});
    else if (t < 39.75) Object.assign(HP, {open: 0.75, wide: 1.2, brow: 1.1, yaw: 0.15, pitch: 0.3, armL: V(-0.36, 0.50, 0.36), armR: V(0.10, 0.42, 0.42)});
    else if (t < 41.5) Object.assign(HP, {frown: 0.8, pitch: 0.42, yaw: 0.1, lean: 0.3 * ss(40, 40.8, t), armL: V(-0.15, 0.2 + 0.1 * (1 - ss(40.6, 40.95, t)), 0.68), armR: V(0.3, 0.3, 0.5)});
    else if (t < 42.7) Object.assign(HP, {yaw: 0.35 - 0.7 * ss(42.35, 42.5, t), brow: 0.6, smile: ss(42.3, 42.6, t), open: 0.3 * (1 - ss(42.3, 42.6, t))});
    else if (t < 48.85) { const f = ss(42.9, 44.2, t) * (1 - ss(48.55, 48.85, t)); hp.y += f * (0.42 + 0.06 * Math.sin(t * 2)); hp.x += f * 0.12; Object.assign(HP, {side: f * 0.22 * Math.sin(t * 1.5), roll: f * 0.1, armL: V(-0.6, 0.55 + 0.15 * Math.sin(t * 3), 0.25), armR: V(0.6, 0.6 + 0.15 * Math.cos(t * 2.6), 0.25), legKick: 0.05, brow: 0.9, open: t < 46 ? 0.5 : 0.15, wide: 1.1, smile: 0.3}); }
    else if (t < 49.5) Object.assign(HP, {smile: 1, brow: -0.2});
    else if (t < 52.35) Object.assign(HP, {sweaty: 1, open: 0.55 + 0.15 * Math.sin(t * 11), brow: 0.9, smile: 0, roll: 0.12, armR: V(0.1 + 0.12 * Math.sin(t * 18), 0.62, 0.42)});
    else if (t < 55.65) Object.assign(HP, {smile: 0.8});
    else if (t < 56.95) Object.assign(HP, {pitch: -0.35, yaw: -0.2, brow: 1, wide: 1.3, open: 0.35, smile: 0});
    else if (t < 60.85) Object.assign(HP, {smile: 1, brow: 0.5, open: t > 58.8 && t < 59.5 ? 0.5 : 0, yaw: t > 59.85 ? 0.0 : -0.45, pitch: t > 59.85 ? 0.2 : 0, armR: t > 59.85 ? V(0.3, 0.45, 0.5) : V(0.55, 0.95, 0.15)});
    else if (t < 63.5) Object.assign(HP, {open: 0.8, wide: 1.25, brow: 1.1, armL: V(-0.42, 0.95, 0.3), armR: V(0.42, 0.95, 0.3)});
    else if (t < 66.5) Object.assign(HP, {smile: 1});
    else if (t < 69.1) Object.assign(HP, {brow: 0.8, smile: 0.5, pitch: -0.2});
    else if (t < 69.95) Object.assign(HP, {yaw: -0.6, frown: 0, brow: -0.1, smile: 0, pitch: 0.05, armR: V(0.55, 0.45, 0.35), armL: V(-0.6, 0.45, 0.35)});
    else if (t < 74.2) Object.assign(HP, {frown: 0.8, smile: 0.3});
    else if (t < 76.65) { const k = back((t - 75.6) / 0.4) * (t > 75.6 ? 1 : 0); hp.y += 0.32 * k; Object.assign(HP, {smile: 1, open: 0.7, brow: 0.8, armL: V(-0.6, 0.55 + 0.6 * k, 0.1), armR: V(0.6, 0.55 + 0.6 * k + 0.06 * Math.sin(t * 16), 0.1)}); }
    else if (t < 80.75) Object.assign(HP, {yaw: 0.1, pitch: 0.28, open: 0.5, wide: 1.3, brow: 1.2, sweaty: 0.9, smile: 0}); 
    else { const k = ss(80.85, 81.25, t); hp.y -= 0.2 * k; Object.assign(HP, {yaw: -0.5 + 0.9 * ss(81.35, 81.45, t) - 0.9 * ss(81.6, 81.7, t), brow: 1, wide: 1.2, smile: 0, open: 0, sweaty: 0.9}); }
    hero.position.copy(hp); hero.rotation.y = hry; hero.userData.pose(HP);
    // утка
    { let x = 0.35, y = 0.16 + Math.max(lvl, 0.02) + 0.1 + Math.sin(t * 4) * 0.02, z = 0.28, a = -0.7 + Math.sin(t * 1.3) * 0.3, rz = Math.sin(t * 3.4) * 0.08; if (t > 14.45 && t < 18) y += 0; if (t > 37.55 && t < 41) { x = lerp(0.4, 0.68, ss(37.6, 38.6, t)); z = 0.2; rz = Math.sin(t * 45) * 0.12; y = 0.5; if (t > 40.3) { x = 0.3; } } if (t > 42.8 && t < 66) { const f = ss(42.9, 44.4, t); x = lerp(0.35, 0.15, f); y = lerp(0.5, 1.5 + 0.12 * Math.sin(t * 1.4), f); z = 0.35; a = t * 0.8; rz = 0.4 * Math.sin(t); } if (t > 59.85 && t < 60.85) { x = 0.12; y = 1.62; z = 0.45; a = -0.6; } if (t >= 66) { x = 0.12; y = 1.3; z = 0.83; a = -0.9; } duck.position.set(x, y, z); duck.rotation.set(0, a, rz); }
    // соседка
    zina.visible = env === 'moon' && t > 77.2; if (zina.visible) { const k = back((t - 77.3) / 0.45), yell = t > 78.45 && t < 80.6, m = mouthAt(t); zina.position.set(2.75, lerp(-1.7, 0.50, k), 1.9); zina.rotation.y = t < 78.45 ? -0.2 : t < 79.7 ? -0.25 : -0.75; const mx = 0.6, my = 0.72 + (yell ? 0.13 * Math.sin(t * 17) : 0), mz = 0.16; zina.userData.pose({t, frown: 1.1, brow: 0, open: yell ? m : 0, smile: yell ? 0.5 : 0, wide: yell ? 1.15 : 1, pitch: t > 79.7 ? -0.3 : -0.08, yaw: 0, roll: yell ? Math.sin(t * 14) * 0.05 : 0, lean: yell ? 0.08 + 0.05 * Math.sin(t * 12) : 0, armR: V(mx, my, mz), armL: V(-0.42, 0.05, 0.12)}); mop.position.set(mx + 0.02, my + 0.45, mz); mop.rotation.z = -0.2 + (yell ? 0.22 * Math.sin(t * 17) : 0); }
    ground.userData.lid.rotation.z = -1.95 * back((t - 77.0) / 0.4) * (t > 77.0 ? 1 : 0);
    // парашют
    if (P.chute.visible) { const k = t - 67.75, op = back(k / 0.35), fall = ss(68.15, 69.2, t), {canopy, lines} = P.chute.userData; canopy.position.set(1.0 * fall, 3.1 + 1.25 * op - 0.75 * fall, 0.7 * fall); canopy.scale.set(op * (1 - 0.35 * fall) + 0.01, op * (1.05 - 0.75 * fall) + 0.01, op * (1 - 0.2 * fall) + 0.01); canopy.rotation.set(0.5 * fall, k * 0.3, -1.1 * fall); canopy.updateMatrix(); const p = lines.geometry.attributes.position; for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283, q = V(Math.cos(a) * 1.04, 0.34, Math.sin(a) * 1.04).applyMatrix4(canopy.matrix); p.setXYZ(i * 2, 0, 3.15, 0); p.setXYZ(i * 2 + 1, q.x, q.y, q.z); } p.needsUpdate = true; }

    // --- камера
    const c = sh[3](u, t), cp = V(...c.p), cl = V(...c.l); if (o.local) { R.localToWorld(cp); R.localToWorld(cl); }
    let sx = 0, sy = 0; shakeEv.forEach(([a, s, d]) => { if (t >= a && t < a + d) { const k = s * (1 - (t - a) / d); sx += k * Math.sin(t * 97); sy += k * Math.cos(t * 113); } }); if (env === 'roof' && t > 12.2) { const k = 0.05 * ss(12.2, 12.7, t); sx += k * Math.sin(t * 88); sy += k * Math.cos(t * 101); } if (env === 'sky') { sx += 0.012 * Math.sin(t * 71); sy += 0.012 * Math.cos(t * 83); }
    cam.fov = window.BANNER ? 2 * Math.atan(Math.tan(c.f * Math.PI / 360) * 1.1) * 180 / Math.PI : c.f; cam.up.set(0, 1, 0); if (o.local) cam.up.applyQuaternion(R.quaternion).lerp(V(0, 1, 0), 0.4).normalize(); cam.position.copy(cp).add(V(sx, sy, 0)); cam.lookAt(cl.x + sx * 0.6, cl.y + sy * 0.6, cl.z); cam.setViewOffset(W, H, 0, window.BANNER ? -115 : 90, W, H); /* BANNER: место под баннер сверху */ cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const kt = R.position; const kd = env === 'roof' ? YS.clone().multiplyScalar(20) : env === 'space' ? V(-11, 10, 11) : env === 'moon' ? V(-11, 10, 9) : V(10, 14, 9); key.target.position.copy(kt); key.position.copy(kt).add(kd); rim.target.position.copy(kt); rim.position.copy(kt).add(env === 'roof' ? V(3.4, .6, 3.5) : space ? V(8, 3, -9) : V(-9, 5, -8)); fill.target.position.copy(kt); fill.position.copy(kt).add(env === 'roof' ? V(-3.2, 2.2, 5.5) : space ? V(7, 1, 8) : V(-7, 2, 9)); U.sun.value.copy(kd).normalize(); sky.userData.u.sun.value.copy(V(-9, 5, -8)); [earth.userData.sun, moon.userData.sun].forEach((q) => q.value.copy(env === 'high' ? V(-6, 9, 4) : TE ? V(-7, 5, 12) : V(-11, 9, 5)).normalize());
    sky.position.copy(cam.position); stars.position.copy(cam.position); stars.rotation.y = t * 0.004;

    // небесные тела — позиция в экранных осях камеры
    const place = (m, x, y, d, s) => { const v = V(x, y, -1).multiplyScalar(d).applyQuaternion(cam.quaternion).add(cam.position); m.position.copy(v); m.scale.setScalar(s); };
    if (env === 'high') { earth.position.set(0, -150, -60); earth.scale.setScalar(125); earth.userData.globe.rotation.set(0.7, t * 0.03, 0.2); } else if (env === 'space') { place(earth, 0.03, -0.62, 200, 88); earth.userData.globe.rotation.set(0.5, 1.2 + t * 0.03, 0.2); } else if (env === 'moon') { place(earth, t > 75 ? -0.09 : 0.1, 0.225, 260, 13); earth.userData.globe.rotation.set(0.3, 2.2, 0.3); }
    if (moon.visible) { if (TE) place(moon, 0.08, 0.215, 240, 17); else place(moon, o.sun ? 0.11 : -0.1, 0.225, 260, 6 + ss(37, 66, t) * 11); moon.rotation.y = 0.6; }
    sunS.visible = sunC.visible = env === 'space' && !!o.sun; if (sunS.visible) { place(sunS, -0.1, 0.21, 200, 70 + 4 * Math.sin(t * 8)); place(sunC, -0.1, 0.21, 199, 13); }
    clouds.forEach((k, i) => { if (env !== 'sky' && env !== 'high') return; const far = i < 19, sp = env === 'high' ? 6 : 15, span = far ? 60 : 46, z = far ? -10 - rnd(i + 40) * 30 : -5.5, y = span / 2 - fr(rnd(i) + (t * sp * (far ? 14 / (14 - z) * 1.6 : 1)) / span) * span; let x = (rnd(i + 20) - 0.5) * (far ? 44 : 18); if (Math.abs(x) < 3.2 && !far) x += x < 0 ? -4 : 4; k.position.set(x, y, z); const s = (far ? 2.2 : 1.3) + rnd(i + 60) * 1.8; k.scale.set(s, s, 1); const q = k.userData.u; q.op.value = (far ? .95 : .85) * ss(span / 2, span / 2 - 4, Math.abs(y)); q.hz.value = far ? clamp((-z - 10) / 60) : 0; if (env === 'high') { k.visible = i < 7 && t < 33.9; } });

    // --- частицы
    [puffs, dust, drops, bub, spark, gsp, rocks, trail, leaves].forEach((p) => p.start());
    const L = (x, y, z) => R.localToWorld(V(x, y, z)); const add = (p, v, s, ...e) => p.add(v.x, v.y, v.z, s, ...e);
    if (env === 'roof') { // дым старта
      const jet = (t0, n, dur, str) => { for (let i = 0; i < n; i++) { const b = t0 + (i / n) * dur, k = (t - b) / 1.5; if (k <= 0 || k >= 1) continue; const a = rnd(i) * 6.283, d = 0.5 + (1 - (1 - k) ** 2.2) * (2 + rnd(i + 9) * 2.4) * str; puffs.add(Math.cos(a) * d, 0.55 + k * (0.5 + rnd(i + 4)), Math.sin(a) * d * 0.8, (0.22 + 0.75 * Math.sqrt(k)) * (0.8 + rnd(i + 3) * 0.6), 0, 0, 0, Math.min(1, k * 8) * (1 - k) ** 1.3); } };
      jet(5.45, 56, 0.75, 0.9); jet(12.1, 150, 2.2, 1.25);
      for (let i = 0; i < 22; i++) { const k = fr(t * .13 + rnd(i)), w = 1 + 2 * ss(5.4, 6, t) * ss(8, 6.6, t) + 3 * ss(12.3, 13, t); leaves.add(-4.5 + rnd(i + 5) * 9 + Math.sin(k * 14 + i) * .35 + k * w * .5, 5.4 - k * 5.4, 1.8 - rnd(i + 9) * 5, .10 + .05 * rnd(i + 3), k * 13 + i, k * 9, k * 7 * (i % 2 ? 1 : -1)); }
      if (t > 5.92 && t < 7.8) for (let i = 0; i < 48; i++) { const b = i * 0.023, k = (t - 5.92 - b) / 0.95; if (k <= 0 || k >= 1) continue; puffs.add(b * b * 2.6 + Math.sin(b * 15) * 0.35 * b, 1.68 - 0.9 + b * b * 9, 1.2 * Math.min(1, b * 3) + b, 0.2 + .42 * k, 0, 0, 0, (1 - k) ** 1.4); }
      if (t > 5.9 && t < 6.9) for (let i = 0; i < 26; i++) { const k = t - 5.92 - rnd(i) * 0.1, a = rnd(i + 5) * 6.283; if (k > 0) add(drops, V(Math.cos(a) * (1 + k * 2.2), 2.75 + k * (3 + rnd(i) * 2) - k * k * 7, Math.sin(a) * (0.6 + k * 1.6)), 0.05 + rnd(i + 2) * 0.05); }
    }
    if (o.wind === 'rough' && t < 18) for (let i = 0; i < 90; i++) { const per = 0.75, k = fr(t / per + rnd(i)), a = rnd(i + 7) * 6.283; if (t - k * per < 14.6 || t > 17.4) continue; const s = 0.95 + 0.6 * Math.sin(k * 2.2); add(drops, L(Math.cos(a) * A * s, 1.0 + 1.1 * Math.sin(Math.min(1, k * 2.6) * 1.57) - k * k * 6.5, Math.sin(a) * B * s * 1.1), [0.05 + rnd(i) * 0.07, (0.05 + rnd(i) * 0.07) * (1.2 + k), 0.05 + rnd(i) * 0.07]); }
    if (TE) for (let i = 0; i < 26; i++) { const k = fr(t / 0.8 + rnd(i)), a = rnd(i + 7) * 6.283; add(drops, L(Math.cos(a) * A * (0.95 + k * 0.35), 1.2 + 0.4 * Math.sin(k * 3) - k * k * 4, Math.sin(a) * B * (1 + k * 0.4)), 0.04 + rnd(i) * 0.05); }
    // разделение ступени
    if (t > 33.95 && t < 34.7) for (let i = 0; i < 40; i++) { const k = t - 33.95, a = rnd(i) * 6.283, d = 1 + k * (2 + rnd(i + 3) * 4); add(puffs, L(Math.cos(a) * d, -0.6 - k * 2 * rnd(i + 5), Math.sin(a) * d), (.16 + k * .55) * (0.5 + rnd(i + 1)), 0, 0, 0, .55 * (1 - k / .75) ** 1.5); }
    // воздух редеет
    if (t >= 35.85 && t < 37.55) for (let i = 0; i < 70; i++) { if (rnd(i + 2) > 1.05 - ((t - 35.85) / 1.7) * 0.95) continue; const y = 7 - fr(rnd(i) + t * 0.55) * 14; add(bub, V((rnd(i + 5) - 0.5) * 9, y, 2.4 - rnd(i + 9) * 5), 0.07 + rnd(i + 1) * 0.12); }
    // воздух уходит в слив
    if (t >= 37.55 && t < 40.95) for (let i = 0; i < 60; i++) { const k = fr(t / 0.8 + rnd(i)), a = rnd(i + 4) * 6.283 + k * 5, rr = (1 - k) ** 1.4 * (0.75 + rnd(i) * 0.5), h = 0.16 + (1 - k) ** 1.6 * (0.7 + rnd(i + 8) * 1.1); add(bub, L(0.72 - 0.25 * (1 - k) + Math.cos(a) * rr, h, 0.12 + Math.sin(a) * rr * 0.6), (0.035 + rnd(i + 1) * 0.06) * (0.4 + (1 - k))); if (i < 26) { const q = fr(t * 2 + rnd(i)); add(bub, L(0.72 + (rnd(i) - 0.5) * q * 0.8, -0.1 - q * 2.4, 0.12 + (rnd(i + 3) - 0.5) * q), 0.05 + q * 0.09); } }
    // шары воды в невесомости -> бак
    if (t > 42.8 && t < 48.2) for (let i = 0; i < 26; i++) { const g = ss(42.85 + rnd(i) * 1.2, 43.9 + rnd(i) * 1.2, t), x = (rnd(i + 3) - 0.5) * 2.3, z = x < 0.1 ? -0.3 - rnd(i + 5) * 0.25 : (rnd(i + 5) - 0.5) * 1.0, y = 1.25 + rnd(i + 7) * 1.15, w = Math.max(0.35, 1 - ((y - 1.2) / 2) ** 2); let p = V(x * w * g + x * (1 - g) + 0.08 * Math.sin(t * 1.3 + i), lerp(0.3, y, g) + 0.07 * Math.sin(t * 1.7 + i * 2), z * w + 0.06 * Math.cos(t + i)); let s = (0.055 + rnd(i + 1) ** 2 * 0.15) * g; const k = ss(47.0 + rnd(i + 11) * 0.55, 47.4 + rnd(i + 11) * 0.55, t); p.lerp(V(0.6, 1.58, 0.22), k * k); s *= 1 - 0.8 * k; if (k >= 0.99) s = 0; const wb = 1 + 0.12 * Math.sin(t * 6 + i); add(drops, L(p.x, p.y, p.z), [s * wb, s / wb, s]); }
    // чайник парит
    if (t > 60.3 && t < 60.85) for (let i = 0; i < 12; i++) { const k = fr(t * 1.1 + i / 12); add(puffs, L(0.86 + 0.05 * Math.sin(k * 7 + i), 1.52 + k * 0.55, 0.72), 0.05 + .09 * k, 0, 0, 0, .3 * Math.sin(k * 3.14)); }
    // метеориты
    if (t > 60.7 && t < 66.4) { const wide = t < 62.55 || t > 65.2, close = t >= 64.0 && t < 65.2; if (wide) for (let i = 0; i < 15; i++) { const k = fr(t * 0.75 + rnd(i)), hit = P.shield.visible && t > 65; let a = V(12 - k * 24, 10 - k * 17 + (rnd(i + 2) - 0.5) * 11, (rnd(i + 4) - 0.5) * 8 - 2); if (Math.hypot(a.x, a.y - 0.8) < 3 && Math.abs(a.z) < 2) a.z = i % 2 ? -4 : 3.4; const s = 0.09 + rnd(i + 6) * 0.17; add(rocks, a, s, t * 5 + i, t * 3, 0); trail.add(a.x + s * 2.1, a.y + s * 1.5, a.z, [s * 0.75, s * 4.5, s * 0.75], 0, 0, -0.95); }
      if (close || t > 65.2) for (let i = 0; i < 7; i++) { const T = close ? 0.42 : 0.6, k = fr(t / T + i * 0.37), id = i + Math.floor(t / T + i * 0.37) * 7, a = close ? 0.1 + rnd(id) * 0.33 : (rnd(id) - 0.3) * 1.6, y = 0.4 + rnd(id + 3) * 0.55, hx = Math.cos(a) * (A + 0.27), hz = Math.sin(a) * (B + 0.27); if (k < 0.4) { const d = (1 - k / 0.4) * 3.2; add(rocks, L(hx + d, y + d * 0.35, hz + d * 0.1), 0.075, t * 9, i); const q = L(hx + d + 0.2, y + d * 0.35 + 0.08, hz + d * 0.1); trail.add(q.x, q.y, q.z, [0.055, 0.4, 0.055], 0, 0, -1.2); } else for (let j = 0; j < 14; j++) { const e = (k - 0.4) / 0.6, b = rnd(id * 3 + j) * 6.283, d = e ** 0.6 * (0.3 + rnd(j + id) * 0.7); add(spark, L(hx + 0.05 + d * 0.5, y + Math.sin(b) * d, hz + Math.cos(b) * d), 0.055 * (1 - e)); } } }
    // искры «щелчка»
    const at = {engine: [0, -0.7, 0, 0.5], frame: [0, 0, 0, 1.6], engine2: [0, -0.7, 0, 0.5], dome: [0, 1.2, 0, 1.6], fins: [0, 0.2, 0, 1.8], stage: [0, -0.6, 0, 1.1], plug: [0.72, 0.2, 0.12, 0.2], o2: [0.34, 1.4, -0.4, 0.4], tank: [1, 1.4, 0.1, 0.35], belt: [-0.6, 0.75, 0.15, 0.3], coil: [0, 0.6, 0, 1.6], rad: [0, 0.7, -0.8, 1.9], solar: [0, 0.8, 0, 2], kettle: [0.55, 1.35, 0.7, 0.25], shield: [0, 0.7, 0, 1.9], legs: [0, -1.4, 0, 1.3]};
    Object.entries(SNAP).forEach(([k, s]) => { const e = (t - s) / 0.42; if (e < 0 || e >= 1) return; const [x, y, z, q] = at[k]; for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.283, d = q * (0.9 + e ** 0.5 * (0.35 + rnd(i) * 0.5)); add(gsp, L(x + Math.cos(a) * d, y + (rnd(i + 3) - 0.5) * q * 0.7 + (rnd(i + 6) - 0.3) * e * 0.6, z + Math.sin(a) * d * 0.75), (0.035 + 0.03 * Math.min(1, q)) * (1 - e)); } });
    // тепло от радиаторов
    waves.forEach((w, i) => { w.visible = t > 54.15 && t < 55.65; if (!w.visible) return; const s = i % 2 ? 1 : -1, k = fr((t - 54.15) * 0.9 + (i >> 1) / 4), p = L(s * (1.9 + k * 1.3), 0.9, -1.3 - k * 1.8); w.position.copy(p); w.lookAt(L(s * 9, 0.9, -11)); w.rotateX(0); w.rotateZ(-0.75 + 1.57 * 0); w.scale.setScalar(0.45 + k * 0.7); w.material.opacity = 0.8 * (1 - k) * Math.min(1, k * 6); w.material.color.setRGB(3.2, lerp(.5, 1.5, k), lerp(.12, .3, k)); });
    // лунная пыль
    if (env === 'moon') { const T0 = 73.1; for (let i = 0; i < 110; i++) { const b = T0 + (i / 110) * 1.1, k = (t - b) / 1.7; if (k <= 0 || k >= 1) continue; const a = rnd(i) * 6.283, d = 0.8 + (1 - (1 - k) ** 2) * (3 + rnd(i + 3) * 3); dust.add(Math.cos(a) * d, 0.12 + k * 0.7 * rnd(i + 5), Math.sin(a) * d, (.25 + .7 * k) * (0.6 + rnd(i + 1)), 0, 0, 0, Math.min(1, k * 6) * (1 - k) ** 1.4); } }
    puffs.m.material.uniforms.c.value.setRGB(...(env === 'roof' ? [1.5, 1.12, .78] : space ? [1.3, 1.3, 1.35] : [1.5, 1.35, 1.2])); dust.m.material.uniforms.c.value.setRGB(1.15, 1.08, 1.0);
    // протечка
    const leak = env === 'moon' && t > 75.2; stream.visible = puddle.visible = leak; if (leak) { const e = ss(75.2, 75.6, t), y1 = R.position.y - 0.2, x = 1.35, z = 0.75; stream.scale.set(1 + 0.12 * Math.sin(t * 40), y1 * e, 1); stream.position.set(x, y1 - (y1 * e) / 2, z); const g = ss(75.5, 77, t); puddle.scale.set(0.3 + 0.85 * g, .05, 0.25 + 0.65 * g); puddle.position.set(1.75, 0.0, 1.05); puddle.rotation.y = -0.65; for (let i = 0; i < 22; i++) { const k = fr(t * 2.2 + rnd(i)), a = rnd(i + 3) * 6.283; if (e > 0.9) drops.add(x + Math.cos(a) * k * 0.6, 0.05 + 1.3 * k * (1 - k), z + Math.sin(a) * k * 0.6, 0.045 * (1 - k * 0.6)); } if (t > 76.2) for (let i = 0; i < 14; i++) { const k = fr(t * 1.8 + rnd(i + 30)); drops.add(2.2 + 0.4 * k + (rnd(i) - 0.5) * 0.2, 0.12 + 0.55 * k * (1 - k) * 2, 1.45 + 0.3 * k + (rnd(i + 2) - 0.5) * 0.35, 0.05); } if (zina.visible) for (let i = 0; i < 12; i++) { const k = fr(t * 1.5 + rnd(i + 50)), a = rnd(i + 60) * 6.283; drops.add(2.75 + Math.cos(a) * (0.55 + k * 0.2), zina.position.y + 1.1 - k * k * 1.3, 1.9 + Math.sin(a) * (0.55 + k * 0.2), 0.04); } }
    [puffs, dust, drops, bub, spark, gsp, rocks, trail, leaves].forEach((p) => p.end());
    airBad.visible = o.wind === 'rough' && !o.dangle; airGood.visible = o.wind === 'smooth'; [airBad, airGood].forEach((g) => { g.userData.m.uniforms.t.value = t; g.position.copy(R.position); });
    glow.visible = R.userData.flame.visible || sOn > 0; if (glow.visible) { glow.position.copy(sOn ? L(0, -4, 0) : R.userData.bell.localToWorld(V(0, -1.3, 0))); glow.scale.setScalar(sOn ? 8 : 5.5 * (0.6 + thrust * 0.5)); glow.material.opacity = (space ? 0.4 : 0.42) * (1 + .12 * Math.sin(t * 71)); fireL.position.copy(glow.position); } fireL.visible = glow.visible; fireL.intensity = glow.visible ? (12 + 3 * Math.sin(t * 67)) * (sOn ? 1.6 : clamp(thrust + (t > 5.9 && t < 7 ? 1 : 0))) : 0; if (env === 'roof') { const q = roof.userData.fire; q.fp.value.copy(glow.visible ? glow.position : V(0, -99, 0)); q.fp.value.y = Math.max(.75, q.fp.value.y); q.fl.value = glow.visible ? fireL.intensity * 1.5 : 0; }
    post.render(S, cam, {t, space});
    const pr = (x, y, z) => { const v = L(x, y, z).project(cam); return [(v.x * 0.5 + 0.5) * W, (0.5 - v.y * 0.5) * H]; };
    state = {t, env, cut, shot: si, tilt, thrust, project: pr, u, bell: R.userData.bell.rotation.z, wing: R.rotation.z}; return state;
  };
  return {update, r};
};
