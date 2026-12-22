// «Ватрушка»: режиссура. Всё состояние кадра — функция времени t
import * as THREE from 'three';
import {V, clamp, lerp, ss, back, rnd, fr, G as U, loadTiles, smokePool, Pool, mesh, mat, tile, inked, setMode, setGhostTime, glassMat} from '../film/kit.js';
import {loadParts, makePerson} from '../film/people.js'; import {makePost} from '../film/post.js'; import {envTex, envScene} from '../film/worlds.js';
import {makeForest, makeGround, makeLamp, makeNight, groundY, L} from './winter.js'; import {makeSled, winterSet, makeBelts, makeHelmet} from './sled.js';
import {mound, makeHouse, makeRamp, makeTrain, makeShovel, makePhone} from './props.js';
export const SNAP = {ropes: 2.3, frame: 12.4, engine2: 13.35, runners: 20.9, sheet: 30.95, seat: 41.85, belts: 42.45, helmet: 43.35, shield: 54.55, screen: 66.15, chute: 78.45};
export const STEPS = [[12.4, 'РАМА И БОЛТЫ'], [20.9, 'ДВА ПОЛОЗА'], [30.95, 'ГЛАДКИЙ ЛИСТ'], [41.85, 'СИДЕНЬЕ И РЕМНИ'], [54.55, 'QUICVPN'], [66.15, 'ОБТЕКАТЕЛЬ'], [78.45, 'ПАРАШЮТ']];
export const DUR = 89.5, BREAK = 7.5, BUMP = 37.2, LIFT = 75.6, LAND = 81.7, POP = 85.0;
const orb = (az, el, d, l, f = 34) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return {p: [l[0] + Math.sin(a) * Math.cos(e) * d, l[1] + Math.sin(e) * d, l[2] + Math.cos(a) * Math.cos(e) * d], l, f}; };
export const flyY = (t) => { if (t < LIFT) return 2.4 * ss(LIFT - .42, LIFT + .1, t); const k = t - LIFT; if (t < 78.5) return 2.0 + 11.5 * (1 - (1 - k / 2.9) ** 2); return lerp(13.5, 1.25, clamp((t - 78.5) / (LAND - 78.5)) ** 1.15); };
// [начало, путь D0, скорость м/с, камера(u,t), опции]
export const SHOTS = [
  [0, 0, 30, (u) => ({p: [7.4 - u * .9, 3.2 - u * .3, 7.8 - u * .7], l: [-.1, 1.2, -1.1]}), {v: [120, 134]}],
  [1.5, 17, 0, (u) => orb(112 - u * 30, 14, 7.6 - u * .8, [0, 1.0, -1.0]), {}],
  [3.1, 5, 34, (u) => ({p: [-1.9 + u * .8, 2.5, -7.4 + u * .6], l: [.1, 1.25, 1.5]}), {v: [120, 140]}],
  [4.3, 30, 34, (u) => ({p: [7.0, 1.9, 3.2 - u * 1.6], l: [-.8, 1.45, -.2]}), {v: [140, 154], train: 1}],
  [5.65, 41, 0, (u) => orb(52 - u * 14, 9, 7.4 - u * .8, [0, 1.0, -.6]), {}],
  [7.0, 41, 0, (u) => orb(112 - u * 8, 14, 5.4, [.15, 1.05, -.9]), {}],
  [8.0, 41, 0, (u) => orb(18 + u * 10, 8, 9.6, [.5, 1.5, 0]), {}],
  [9.55, 41, 0, (u) => orb(16, 4, 4.4 - u * .3, [0, 1.55, 0]), {}],
  [10.95, 17, 0, (u) => orb(66 - u * 24, 3, 8.2, [0, 1.4, -.6]), {}],
  [12.75, 17, 0, (u) => orb(118 - u * 18, 12, 5.6 - u * .4, [.1, .95, -1.35]), {}],
  [14.75, 3, 26, (u) => orb(38 - u * 16, 9, 8.2, [0, 1.15, -.5]), {v: [40, 62]}],
  [16.35, 33, 26, (u) => orb(20 + u * 14, 52, 9.0, [0, .6, 0]), {v: [62, 70], spin: 1}],
  [17.9, 50, 26, (u) => orb(10, 9, 7.2 - u * .6, [0, 1.25, 0]), {v: [70, 74], spin: 1}],
  [19.45, 17, 0, (u) => orb(62 - u * 20, 2, 8.2 - u * .6, [0, 1.45, -.2]), {}],
  [21.35, 11, 28, (u) => orb(48 - u * 8, 7, 6.4, [.3, 1.05, 0]), {v: [70, 76]}],
  [22.75, 40, 30, (u) => orb(-22 + u * 14, 8, 8.8, [0, 1.2, -.4]), {v: [76, 82]}],
  [23.95, 7, 34, (u) => ({p: [2.2 - u * .8, 2.3, -7.6], l: [0, 1.15, 2]}), {v: [82, 92]}],
  [25.35, 22, 34, (u) => orb(76 - u * 14, 9, 5.3, [.3, .85, -.1]), {v: [92, 96], wear: [.1, .62]}],
  [27.0, 44, 34, (u) => orb(54 - u * 10, 9, 6.6 - u * .4, [.2, 1.05, 0]), {v: [92, 78], wear: [.62, 1]}],
  [28.5, 17, 0, (u) => orb(58 - u * 26, 1, 8.2 - u * .5, [0, 1.45, 0]), {}],
  [31.35, 9, 32, (u) => orb(40 - u * 14, 5, 7.0, [.1, 1.3, .1]), {v: [70, 88]}],
  [33.25, 25, 34, (u) => orb(-34 + u * 18, 10, 9.0 - u, [0, 1.25, -.4]), {v: [80, 96]}],
  [34.95, 4, 38, (u) => ({p: [-2.3 + u, 2.6, -7.8], l: [0, 1.2, 2.4]}), {v: [96, 100], bump: 1}],
  [36.45, 28, 34, (u) => ({p: [9.0, 1.9, 2.6], l: [0, 2.0 + .5 * u, -.2], f: 39}), {v: [100, 104], bump: 1, top: 7}],
  [38.05, 2, 34, (u) => orb(30 - u * 10, 3, 7.4, [0, 4.0 - u * .8, -1.0], 36), {v: [104, 112]}],
  [39.55, 41, 0, (u) => orb(20 - u * 8, 7, 6.6 - u * .6, [0, 1.05, -.2]), {}],
  [40.95, 17, 0, (u) => orb(54 - u * 22, 10, 7.0 - u * .5, [0, 1.55, -.3]), {}],
  [42.65, 17, 0, (u) => orb(16 - u * 12, 4, 3.9 - u * .3, [0, 1.75, 0]), {}],
  [44.05, 6, 32, (u) => orb(-26 + u * 12, 7, 6.4 - u * .5, [0, 1.4, -.2]), {v: [90, 98]}],
  [45.55, 22, 32, (u) => ({p: [.12, 2.16 - u * .03, -.46 + u * .07], l: [.12, 1.655, .42], f: 41}), {over: 1, scr: 'wifi'}],
  [48.1, 41, 0, (u) => orb(-14 + u * 16, 4, 6.6 - u * .8, [0, 1.35, 0]), {zina: 'hack', house: [1.0, -5.0, 0]}],
  [49.75, 41, 0, (u) => orb(16 - u * 8, 3, 3.5 - u * .2, [0, 1.6, 0]), {zina: 'hack', house: [1.0, -5.0, 0]}],
  [50.45, 12, 30, (u) => orb(12, 14, 9.4, [0, 1.1, -.3]), {v: [98, 104], swerve: 1}],
  [52.0, 36, 26, (u) => ({p: [-1.6, 2.7, -7.6], l: [0, 1.4, 3]}), {v: [104, 110], house: [.2, 40, Math.PI], ahead: 1}],
  [53.1, 22, 30, (u) => ({p: [.12, 2.16 - u * .03, -.44 + u * .06], l: [.12, 1.655, .42], f: 41}), {over: 1, scr: 'vpn'}],
  [54.5, 47, 30, (u) => orb(34 - u * 10, 8, 9.2 - u * .8, [0, 1.15, -.4]), {v: [98, 104]}],
  [55.95, 12, 32, (u) => orb(-30 + u * 16, 6, 8.2, [0, 1.15, -.4]), {v: [104, 112], sig: 1}],
  [57.5, 41, 0, (u) => orb(-8 + u * 14, 4, 4.4 - u * .5, [0, 1.6, 0]), {zina: 'deny', house: [1.0, -5.0, 0]}],
  [59.75, 5, 42, (u) => orb(28 - u * 12, 8, 7.8 - u, [0, 1.3, -.3]), {v: [120, 142], wind: 1}],
  [61.35, 31, 42, (u) => orb(7 - u * 5, 3, 3.5 - u * .3, [0, 1.75, 0]), {v: [142, 150], wind: 1}],
  [62.75, 50, 42, (u) => orb(-24 + u * 8, 2, 3.9, [0, 1.7, 0]), {v: [150, 152], wind: 1}],
  [64.0, 17, 0, (u) => orb(58 - u * 30, 8, 6.4 - u * .5, [0, 1.2, 0]), {}],
  [66.7, 8, 44, (u) => ({p: [6.6, 2.2, 3.4 - u], l: [0, 1.35, .1]}), {v: [150, 165], air: 1}],
  [68.25, 26, 50, (u) => ({p: [1.9 - u, 2.6, -7.8], l: [0, 1.25, 2.4]}), {v: [165, 188], air: 1}],
  [69.75, 2, 54, (u) => orb(-32 + u * 14, 8, 8.4, [0, 1.2, -.4]), {v: [188, 200]}],
  [71.05, 40, 54, (u) => orb(10 - u * 6, 3, 4.0 - u * .5, [0, 1.75, 0]), {v: [200, 202]}],
  [72.4, 20, 54, (u) => orb(70 - u * 16, 12, 6.8 - u * .4, [0, 1.35, .1]), {v: [202, 204]}],
  [74.0, 31, 40, (u) => ({p: [-1.4, 3.0 + 1.6 * ss(.7, 1, u), -7.4], l: [0, 1.4 + 1.5 * ss(.75, 1, u), 4]}), {v: [204, 206], ramp: 1}],
  [75.45, 5, 34, (u, t) => ({p: [9.2, flyY(t) * .72 + 1.2, 5.2], l: [0, flyY(t) + 1.0, -.2], f: 38}), {v: [206, 180], fly: 1, ramp: 1}],
  [77.1, 24, 26, (u, t) => ({p: [-4.2, flyY(t) + 3.7, 6.8], l: [0, flyY(t) + .9, -.4], f: 38}), {v: [180, 150], fly: 1}],
  [78.4, 40, 12, (u, t) => ({p: [4.6, flyY(t) - 1.2, 11.5], l: [0, flyY(t) + 2.7, 0], f: 40}), {v: [120, 44], fly: 1}],
  [80.15, 41, 0, (u, t) => ({p: [6.4, 2.6, 13.0], l: [0, 1.9 + (flyY(t) - 1.2) * .55, 0], f: 38}), {v: [44, -11], drift: 1, house: [-3.6, -8.5, .35]}],
  [82.1, 41, 0, (u) => orb(14 - u * 6, 7, 8.4 - u * .8, [0, 1.7, 0]), {drift: 1, house: [-3.6, -8.5, .35]}],
  [84.45, 41, 0, (u, t) => orb(8 - u * 8, 5, 10.2 - u * .9, [.95, 1.6, .5]), {drift: 1, house: [-3.6, -8.5, .35]}],
  [87.0, 41, 0, (u) => orb(-6 + u * 5, 3, 7.3 - u * .6, [1.0, 1.75, .8]), {drift: 1, house: [-3.6, -8.5, .35]}],
];
export const shotAt = (t) => { let i = SHOTS.length - 1; while (i > 0 && SHOTS[i][0] > t + 1e-4) i--; return i; };

export const createFilm = async (gl, words, SC) => {
  const W = 1080, H = 1920, r = new THREE.WebGLRenderer({canvas: gl, antialias: false, preserveDrawingBuffer: true}); r.setPixelRatio(1); r.setSize(W * SC, H * SC, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace;
  const lut = new Uint8Array(await (await fetch('./bk/lut.bin')).arrayBuffer()), post = makePost(r, W * SC, H * SC, lut, {mb: true}); await Promise.all([loadTiles(), loadParts()]);
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, W / H, .1, 700); S.fog = new THREE.FogExp2(new THREE.Color(.018, .046, .135), .034);
  const md = V(0, 0, 1), sky = makeNight(md); S.add(sky);
  const env = envTex((v) => { const b = (x, y, z, w, k) => { const l = Math.hypot(x, y, z), d = (v.x * x + v.y * y + v.z * z) / l; return k * ss(w - .06, w + .06, d); }, u = clamp(v.y * .5 + .5), c = b(-.5, .7, .6, .86, 2.2), o = b(.9, .35, .25, .93, 3.6), f = b(0, .1, -1, .9, 1.5); return [.05 + .05 * u + c * .62 + o + f, .10 + .12 * u + c * .82 + o * .55 + f * .45, .24 + .28 * u + c * 1.1 + o * .18 + f * .12]; }), pm = new THREE.PMREMGenerator(r); U.env.value = env; S.environment = pm.fromScene(envScene(env), 0).texture; S.environmentIntensity = .26;
  const key = new THREE.DirectionalLight(new THREE.Color(.42, .62, 1), 1.7); key.castShadow = true; key.shadow.mapSize.set(1536, 1536); Object.assign(key.shadow.camera, {left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 34}); key.shadow.bias = -.0005; key.shadow.normalBias = .03; key.shadow.radius = 3;
  const face = new THREE.SpotLight(new THREE.Color(1, .74, .50), 1, 0, .20, .7, 0), fire = new THREE.PointLight(new THREE.Color(1, .42, .12), 9, 9, 1.7), lampL = [0, 1].map(() => { const l = new THREE.PointLight(new THREE.Color(1, .56, .20), 9, 8, 1.6); S.add(l); return l; }); S.add(key, key.target, face, face.target, fire);
  const ground = makeGround(), forest = makeForest(S); S.add(ground); ground.renderOrder = 1;
  const gt = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,255,255,.34)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })(), glow = (s, c, o) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({map: gt, color: new THREE.Color(...c), blending: THREE.AdditiveBlending, depthWrite: false, opacity: o, fog: false})); q.scale.setScalar(s); q.renderOrder = 30; S.add(q); return q; };
  const lamps = [0, 1, 2, 3, 4].map((i) => { const s = i % 2 ? -1 : 1, l = makeLamp(s); S.add(l); return {l, s, z: i * 12 + 14.4, g: glow(2.0, [1.6, .8, .25], .55)}; });
  // герои и предметы
  const R = new THREE.Group(), sled = makeSled(), P = sled.userData.P, ws = winterSet(), hero = makePerson(false, ws), belts = makeBelts(), helmet = makeHelmet(), phone = makePhone(); R.add(sled); S.add(R); hero.userData.body.add(belts, phone); hero.userData.head.add(helmet); P.belts = belts; P.helmet = helmet; phone.scale.setScalar(.80);
  const snowHat = mound(.30, .13, 6, 24); snowHat.position.set(0, .66, -.03); hero.userData.head.add(snowHat); const shL = [-1, 1].map((s) => { const m = mound(.13, .06, 7 + s, 16); m.position.set(s * .24, .665, 0); hero.userData.body.add(m); return m; });
  const zina = makePerson(true), Z = zina.userData; Z.head.children.forEach((c) => { if (c.material && c.material.transparent) c.visible = false; }); S.add(zina); const zph = makePhone(), shovel = makeShovel(), zSnow = mound(.34, .16, 9, 26), shawl = inked(mesh(new THREE.TorusGeometry(.245, .105, 14, 44), mat('#8c2f6b', {roughness: .95}), {uv: true, p: [0, .665, .0], r: [Math.PI / 2, 0, 0], s: [1.05, 1, 1.1]})); Z.body.add(zph, shovel, shawl); zSnow.position.set(0, .66, 0); Z.head.add(zSnow); zph.scale.setScalar(.80);
  const house = makeHouse(), ramp = makeRamp(), train = makeTrain(), drift = mound(3.1, 1.75, 2, 80), hole = mound(.95, .55, 4, 40), kick = mound(1.2, .55, 8, 30), seatSnow = mound(1.15, .62, 11, 40), hl = new THREE.PointLight(new THREE.Color(1, .6, .25), 14, 12, 1.6); S.add(house, ramp, train, drift, hole, kick, seatSnow, hl);
  const fg = glow(3.2, [1.5, .45, .08], .5), fg2 = glow(1.0, [5, 2.6, .8], .5), flash = glow(6, [1.2, .9, 2.6], 0);
  // частицы
  const puff = smokePool(S, 420, '#ffffff', .8), melt = smokePool(S, 60, '#ffffff', .55), chunk = new Pool(S, new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({color: '#dfeaff', roughness: .6}), 640, {shadow: true}), flake = new Pool(S, new THREE.SphereGeometry(1, 6, 5), new THREE.MeshBasicMaterial({color: new THREE.Color(.75, .9, 1.25), transparent: true, opacity: .75, fog: false}), 420), spark = new Pool(S, new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({color: new THREE.Color(9, 4, 1)}), 200), gsp = new Pool(S, new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({color: new THREE.Color(1.2, 5, 1.8)}), 120), rub = new Pool(S, new THREE.BoxGeometry(1, .4, 1.6), mat('#17171b'), 60);
  puff.m.material.uniforms.c.value.setRGB(.34, .47, .82); melt.m.material.uniforms.c.value.setRGB(.42, .20, .10);
  const airM = new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {t: {value: 0}}, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float t; varying vec2 u; void main(){ float d=fract(u.x*2.4-t*2.3); float a=smoothstep(0.,.15,d)*smoothstep(1.,.3,d); gl_FragColor=vec4(vec3(.25,.95,2.1),a*.6*smoothstep(0.,.08,u.x)*smoothstep(1.,.85,u.x)); }'}), air = new THREE.Group(); for (let i = 0; i < 13; i++) { const a = lerp(-1.45, 1.45, i / 12), pts = []; for (let j = 0; j <= 20; j++) { const z = 3.8 - j * .36, q = ss(2.4, .4, z), h = .62 + .10 * (i % 2); pts.push(V(Math.sin(a) * lerp(.35, 1.22, q), .55 + Math.cos(a) * lerp(.55, 1.62 + h * .1, q) + (i % 2) * .12, z)); } air.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 50, .016, 6), airM)); } R.add(air);
  const shakeEv = [[2.3, .05, .3], [6.6, .04, .9], [7.5, .10, .5], [8.9, .06, .5], [12.4, .07, .35], [13.35, .06, .3], [20.9, .06, .3], [30.95, .06, .3], [37.2, .22, .6], [39.6, .16, .5], [40.55, .05, .3], [41.85, .06, .3], [42.45, .03, .25], [43.35, .05, .3], [50.5, .05, .8], [54.55, .08, .4], [66.15, .07, .35], [75.5, .18, .6], [78.5, .12, .5], [81.7, .22, .7], [85.0, .12, .5]];
  const M = new THREE.Matrix4(), keep = new THREE.Matrix4(), q0 = V(0, 0, 0);

  const update = (t) => {
    const si = shotAt(t), sh = SHOTS[si], end = SHOTS[si + 1] ? SHOTS[si + 1][0] : DUR, u = clamp((t - sh[0]) / (end - sh[0])), v = sh[2], D = sh[1] + v * (t - sh[0]), o = sh[4], C = sh[3](u, t), ride = v > 0, lt = t - sh[0];
    setGhostTime(t); const static_ = !ride;
    // --- машина
    const H0 = t < 1.5 || (t >= 3.1 && t < 5.65) ? 0 : t < SNAP.frame - .01 ? 0 : t < SNAP.runners || (t >= 25.35 && t < 28.5) ? .10 : .33, vib = ride && !o.fly ? 1 : 0, lift = (sn) => .55 * ss(sn - 1.2, sn - .7, t) * (1 - ss(sn + .1, sn + .35, t));
    R.position.set(0, H0 - .03 + vib * .018 * Math.sin(t * 31), 0); R.rotation.set(vib * (-.035 + .010 * Math.sin(t * 23)), 0, vib * (.02 * Math.sin(t * 2.3) + .012 * Math.sin(t * 19))); R.position.x = vib * .12 * Math.sin(t * 1.9);
    for (const s of [SNAP.frame, SNAP.runners, SNAP.sheet]) R.position.y += static_ ? lift(s) : 0;
    if (o.spin) R.rotation.y = (t - 16.35) * 6.2 + 1.2 * ss(16.35, 17, t);
    if (t < 1.5) R.rotation.y = .10;
    if (o.swerve) { const k = ss(.1, .55, lt); R.rotation.y = -.75 * k + .25 * Math.sin(lt * 9) * k; R.position.x = -1.1 * ss(.2, 1.4, lt) + .25 * Math.sin(lt * 7); R.rotation.z = .16 * Math.sin(lt * 8) * k; }
    if (o.ahead) R.rotation.y = .10 * Math.sin(lt * 9);
    const bk = t - BUMP; if (t >= 36.45 && t < 38.05) { const j = ss(-.12, .0, bk) * Math.exp(-Math.max(0, bk) * 2.6); R.position.y += .55 * j; R.rotation.x -= .30 * j * Math.cos(Math.max(0, bk) * 7); }
    if (t >= 38.05 && t < 39.55) R.position.z = 2.5 + lt * 5;
    if (t >= 39.55 && t < 40.95) { const k = back((t - 39.95) / .6); R.position.set(-1.0 + .0 * k, H0, lerp(-13, -2.1, k)); if (t < 39.95) R.position.z = -13; R.rotation.y = -.15; }
    let tw = 0; if (o.fly || (o.ramp && t > 75.1) || o.drift) { R.position.y = H0 - .03 + flyY(t); const f = o.fly ? 1 : 0; R.rotation.x = t < LIFT ? -.42 * ss(75.1, 75.4, t) : lerp(-.42, .16, ss(LIFT, 77.6, t)) * (1 - ss(78.5, 79.2, t)) + .10 * Math.sin(t * 2.2) * ss(78.6, 79.2, t) * (1 - ss(81.3, 81.7, t)); R.rotation.z = .10 * Math.sin(t * 1.7) * (1 - ss(81.3, 81.7, t)); R.position.x = o.drift ? 0 : .3 * Math.sin(t * 1.3) * f; if (o.drift && t < LAND) R.position.z = lerp(-3.2, 0, ss(80.1, 81.7, t)); if (t >= LAND) { const k = t - LAND; R.position.y = 1.48 - .28 * ss(0, .3, k) + .16 * Math.exp(-k * 4) * Math.sin(k * 13); R.rotation.set(-.05 + .08 * Math.exp(-k * 3) * Math.sin(k * 11), 0, -.05); if (t > 84.6) R.position.y += .05 * Math.sin(t * 38) * ss(84.6, 84.95, t) * (1 - ss(85.0, 85.4, t)); } }
    // --- детали: голограмма -> вспышка -> готово
    const PRE = .85, part = (k, s, from = [0, 0, 0], on = true) => { const g = P[k]; if (!on || t < s - PRE) { g.visible = false; return; } g.visible = true; setMode(g, t < s ? 'ghost' : t < s + .07 ? 'flash' : 'solid'); const e = t < s ? 1 - ss(0, 1, (t - s + PRE) / (PRE * .92)) : 0; if (!g.userData.p0) g.userData.p0 = g.position.clone(); g.position.set(g.userData.p0.x + from[0] * e, g.userData.p0.y + from[1] * e, g.userData.p0.z + from[2] * e); g.scale.setScalar((t >= s ? 1 + .07 * Math.exp(-(t - s) * 11) * Math.cos((t - s) * 30) : 1) * (g.userData.k || 1)); };
    const E = P.engine; E.rotation.set(0, 0, 0); E.scale.setScalar(1); let burn = ride ? 1 : 0;
    const ropeOn = t < SNAP.frame - 1; P.ropes.visible = P.ropes2.visible = ropeOn; P.ropes.scale.setScalar(1);
    if (t < 1.5 || (t >= 3.1 && t < 5.65)) { E.visible = true; setMode(E, 'solid'); setMode(P.ropes, 'solid'); setMode(P.ropes2, 'solid'); E.position.set(0, .66, -1.13); P.ropes2.position.set(0, 0, 0); }
    else if (t < 3.1) { E.userData.p0 = V(0, .66, -1.13); part('engine', SNAP.ropes - .35, [0, .3, -1.6]); part('ropes', SNAP.ropes); part('ropes2', SNAP.ropes); }
    else if (t < 10.95) { // первый запуск: верёвка рвётся, двигатель уезжает
      E.visible = true; setMode(E, 'solid'); setMode(P.ropes, 'solid'); burn = t < 6.55 ? 0 : t < BREAK ? ss(6.55, 6.8, t) * .8 : 1.1; const jit = burn * (t < BREAK ? .02 : 0), k = t - BREAK; P.ropes2.visible = k < 0; E.position.set(Math.sin(t * 90) * jit, .66 + jit * Math.sin(t * 71), -1.13 - .10 * ss(6.6, 7.4, t));
      if (k >= 0) { const s = Math.min(k, 3); E.position.set(1.5 * ss(0, .45, s) + .35 * Math.sin(s * 9) * s, .66 + .5 * s + .25 * Math.sin(s * 11), -1.23 + 5.2 * s * s + .4 * s); E.rotation.set(-.12, -.25 + .4 * Math.sin(s * 8), s * 2.4); if (s > 1.55) E.visible = false; }
      if (t > 9.55) { burn = 0; E.visible = false; } R.position.x += t < BREAK ? jit * .5 * Math.sin(t * 80) : 0; R.rotation.y = k > 0 ? -.5 * (1 - Math.exp(-k * 2.5)) : 0; if (k > 0) R.position.y += .10 * Math.exp(-k * 5) * Math.abs(Math.sin(k * 12)); }
    else { E.userData.p0 = V(0, .66, -1.13); part('engine', SNAP.engine2, [0, 1.3, -.6]); }
    part('frame', SNAP.frame, [0, -.75, 0]); P.bolts.visible = t > SNAP.engine2; if (P.bolts.visible) { setMode(P.bolts, 'solid'); sled.userData.bolts.forEach((h, i) => { const k = ss(13.45 + i * .16, 13.9 + i * .16, t); h.position.x = h.userData.s * (.52 + .75 * (1 - k)); h.userData.b.rotation.y = k * 22; }); }
    part('runners', SNAP.runners, [0, -.8, 0]); part('sheet', SNAP.sheet, [0, -.5, 1.8]); part('seat', SNAP.seat, [0, .9, -1.2]); part('belts', SNAP.belts, [0, 0, .7]); part('helmet', SNAP.helmet, [0, .8, 0]); ws.cap.visible = t < SNAP.helmet; part('screen', SNAP.screen, [0, .3, 1.6]);
    if (t > LAND + .15) P.runners.visible = P.sheet.visible = P.frame.visible = false;
    const chK = ss(78.45, 78.95, t); P.chute.visible = t > 78.4 && t < 84.45; if (P.chute.visible) { setMode(P.chute, 'solid'); const col = ss(LAND, LAND + 1.3, t); P.chute.scale.set((.12 + .88 * back(chK)) * (1 + .5 * col), Math.max(.06, (.3 + .7 * chK) * (1 - .97 * col)), (.12 + .88 * back(chK)) * (1 + .3 * col)); P.chute.rotation.set(-.25 * (1 - chK) - .9 * col * .2, 0, .05 * Math.sin(t * 2.4)); P.chute.position.set(0, .1 * col, -2.6 * col - .3); if (col > .92) P.chute.visible = false; }
    const shK = ss(SNAP.shield, SNAP.shield + .3, t) * (1 - ss(57.2, 57.5, t)); P.shield.visible = shK > 0 && t > 54.5 && !o.zina; P.shield.material.uniforms.k.value = shK * (1 + 1.6 * Math.exp(-(t - SNAP.shield) * 5)); { const z = .2 + .8 * back((t - SNAP.shield) / .4); P.shield.scale.set(1.75 * z, 1.75 * z, 2.5 * z); }
    if (o.fly) burn = t < 77.3 ? 1 : t < 78.4 ? .7 * (Math.sin(t * 50) > -.3 ? 1 : .3) : 0; if (o.drift) burn = 0; if (o.wear) burn = 1;
    sled.userData.flame.userData.set(E.visible && P.engine.userData.mode !== 'ghost' ? burn * (1 + (v > 40 ? .15 : 0)) : 0, t);
    // --- видимость декораций
    R.visible = !o.zina; zina.visible = !!o.zina || (!!o.drift && t > POP - .05); house.visible = !!o.house; if (o.house) { const [x, z, a] = o.house, zz = o.ahead ? z - v * lt : z; house.position.set(x, -.1, zz); house.rotation.y = a; const q = V(-1.35, 1.6, 3.6).applyAxisAngle(V(0, 1, 0), a); hl.position.copy(house.position).add(q); } hl.visible = true; hl.intensity = o.house ? 14 : 0;
    ramp.visible = !!o.ramp; if (o.ramp) ramp.position.set(0, 0, o.fly ? -10 - v * (t - LIFT) * 1 : 0 - v * (t - 75.35)); train.visible = !!o.train; train.position.set(-7.4, 0, 7 - lt * 9);
    drift.visible = !!o.drift; drift.position.set(0, -.12, 0); { const k = t - LAND, w = k > 0 ? Math.exp(-k * 4) * Math.sin(k * 14) : 0; drift.scale.set(1 + .04 * w, 1 - .10 * w - .06 * ss(0, .3, k), 1 + .04 * w); } hole.visible = !!o.drift && t > POP - .5; const pk = back((t - POP) / .38); hole.position.set(1.45, .35 + .15 * ss(POP - .5, POP, t), 1.75); hole.scale.setScalar(1 + .02 * Math.sin(t * 40) * (t < POP + .3 ? 1 : 0));
    kick.visible = !!o.bump; if (o.bump) kick.position.set(0, -.12, 1.0 - v * (t - BUMP)); seatSnow.visible = t >= 39.55 && t < 40.95; seatSnow.position.set(0, -.05, .05);
    // --- лес, снег, фонари
    cam.position.set(...C.p); if (o.over) { cam.position.add(R.position); cam.position.y -= .33; C.l[0] += R.position.x; C.l[1] += R.position.y - .33; } cam.fov = C.f || 34; cam.updateProjectionMatrix(); const dirZ = C.l[2] - C.p[2], z0 = dirZ < -2.5 ? -47 : dirZ > 2.5 ? -11 : -30, side = Math.max(0, Math.abs(C.p[0]) + 3.1 - 3.9), pR = C.p[0] > 1.5 && !o.over ? side : 0, pL = (C.p[0] < -1.5 ? side : 0) + (o.train ? 6.5 : 0);
    const hz = o.house, clear = hz ? (x, z) => Math.abs(z - house.position.z) < 5.4 && Math.abs(x - house.position.x) < 5.2 || (o.drift && Math.hypot(x, z) < 5) || (hz && z > house.position.z && Math.abs(x - house.position.x) < 3.4 && z < 3) : o.drift ? (x, z) => Math.hypot(x, z) < 5 : null;
    cam.lookAt(...C.l); cam.updateMatrixWorld(); forest(D, z0, pL, pR, cam, clear); const md2 = (a, m) => ((a % m) + m) % m; ground.position.z = z0 + L + md2(-D - z0, L);
    const near = [], c0 = sh[3](0, sh[0]).p[0]; lamps.forEach((q) => { const z = z0 + md2(q.z - D - z0, L), x = q.s * 2.75; q.l.position.set(x, groundY(x, q.z) - .25, z); q.l.visible = !(Math.abs(c0) > 2.2 && c0 * q.s > 0) && !(o.train && q.s < 0) && !(hz && Math.abs(z - house.position.z) < 3) && !(o.over && z < 0) && !(o.drift && Math.abs(z) < 4.5) && Math.hypot(x - cam.position.x, z - cam.position.z) > 1.7; q.g.visible = q.l.visible; q.l.updateMatrixWorld(true); q.g.position.copy(q.l.userData.lamp.getWorldPosition(V())); near.push([q.l.visible ? Math.abs(z + .5) : 99, q.g.position]); }); near.sort((a, b) => a[0] - b[0]); lampL.forEach((l, i) => { l.position.copy(near[i][1]); l.intensity = near[i][0] > 50 ? 0 : 9; });
    // --- герой
    const HP = {t, big: 1.7, armL: V(-.55, .13, .36), armR: V(.55, .13, .36), gripL: true, gripR: true, smile: .7, brow: .3, yaw: .1}; let free = null, hp = V(0, .80, -.12), hr = [0, 0, 0]; const hold = () => { HP.armR = V(.16, .40, .44); HP.gripR = true; };
    phone.visible = (t >= 44.05 && t < 48.1) || (t >= 50.45 && t < 57.5); if (phone.visible) { hold(); phone.position.set(.12, .56, .50); phone.rotation.set(-.35, Math.PI, 0); HP.pitch = .22; phone.userData.show(o.scr === 'vpn' ? (t < 54.35 ? 'off' : 'on') : t > SNAP.shield ? 'on' : 'wifi'); }
    if (t < 1.5) Object.assign(HP, {yaw: .42, open: 1.2 + .3 * Math.sin(t * 13), smile: .9, wide: 1.18, brow: 1, lean: -.1});
    else if (t < 3.1) Object.assign(HP, {yaw: .9, pitch: .1, smile: .8, brow: .6, lean: .05});
    else if (t < 5.65) Object.assign(HP, t < 4.3 ? {armL: V(-.6, .95 + .06 * Math.sin(t * 15), .1), gripL: false} : {yaw: -.9 * ss(4.4, 4.7, t), armL: V(-.62, .98 + .09 * Math.sin(t * 14), .1), gripL: false, open: 1, smile: 1, brow: 1});
    else if (t < 7.0) { const k = ss(6.3, 6.5, t); Object.assign(HP, {yaw: .3, frown: .5 * (1 - k), smile: 1, lean: .08 - .16 * k, brow: k, open: .7 * k}); }
    else if (t < 8.0) { const k = ss(7.5, 7.6, t); Object.assign(HP, {yaw: .9 * k + .3, open: .4 + .9 * k, wide: 1 + .2 * k, brow: 1, smile: .3, lean: -.12 - .1 * k * Math.exp(-(t - 7.5) * 4)}); }
    else if (t < 9.55) Object.assign(HP, {yaw: .75 - .55 * ss(8, 9, t), pitch: -.12, open: 1.1 - .7 * ss(8.8, 9.4, t), wide: 1.2, brow: 1.1, smile: 0, armR: V(.62, .85 + .05 * Math.sin(t * 12), .35), gripR: false});
    else if (t < 10.95) { const hit = t > 10.12 ? Math.exp(-(t - 10.12) * 7) : 0; Object.assign(HP, {yaw: .1, smile: 0, brow: .1 + .7 * ss(10.12, 10.2, t), frown: .4 * ss(10.4, 10.6, t), hit, pitch: .04 + .25 * hit, open: .5 * ss(10.12, 10.2, t) * (1 - ss(10.4, 10.6, t))}); }
    else if (t < 14.75) Object.assign(HP, {yaw: t < 12.75 ? .35 : .9, pitch: .28, smile: .5 + .5 * ss(12.4, 12.6, t), frown: .3, lean: .06});
    else if (t < 16.35) Object.assign(HP, {open: .9, smile: 1, brow: .8, armL: V(-.6, 1.0 + .07 * Math.sin(t * 15), .1), gripL: false});
    else if (t < 19.45) Object.assign(HP, {open: .9 + .3 * Math.sin(t * 9), wide: 1.25, brow: 1, smile: 0, roll: .28 * Math.sin(t * 6), side: .14 * Math.sin(t * 6 - .5)});
    else if (t < 21.35) Object.assign(HP, {yaw: .4, pitch: .2, roll: .18 * Math.sin(t * 5) * (1 - ss(20.6, 20.9, t)), smile: ss(20.9, 21, t), brow: .5});
    else if (t < 25.35) Object.assign(HP, {smile: 1, open: .5, brow: .5, armR: t > 22.75 ? V(.6, .98 + .06 * Math.sin(t * 14), .1) : HP.armR, gripR: t < 22.75});
    else if (t < 28.5) Object.assign(HP, {yaw: .6, pitch: .32, open: t > 26.9 ? 1 : .3, smile: 0, wide: 1.2, brow: 1, sweaty: .7, lean: .05});
    else if (t < 31.35) Object.assign(HP, {yaw: .4, pitch: .2, smile: .3 + .7 * ss(30.9, 31.1, t), brow: .5});
    else if (t < 36.45) Object.assign(HP, {smile: 1, open: .9, brow: .8, wide: 1.1, armL: V(-.6, 1.02 + .06 * Math.sin(t * 15), .05), gripL: false});
    else if (t < 38.05) { if (bk > 0) { free = V(0, .8 + H0 + .4 + 6.4 * bk - 3.6 * bk * bk, -.12 - .75 * bk); hr = [-2.2 * bk, 0, .4 * bk]; Object.assign(HP, {armL: V(-.62, .9 + .15 * Math.sin(t * 21), .1), armR: V(.62, .9 + .15 * Math.cos(t * 21), .1), gripL: false, gripR: false, open: 1.5, wide: 1.3, brow: 1.2, smile: 0, legKick: .12}); } else Object.assign(HP, {smile: 1, open: .8, brow: .7}); }
    else if (t < 39.55) { free = V(-.1, 3.5 + 1.0 * lt - 1.25 * lt * lt, -1); hr = [.30 - .25 * lt, .3, .25 * Math.sin(lt * 4)]; Object.assign(HP, {armL: V(-.62, .92 + .17 * Math.sin(t * 19), .12), armR: V(.62, .92 + .17 * Math.cos(t * 17), .12), gripL: false, gripR: false, open: 1.5, wide: 1.3, brow: 1.2, smile: 0, legKick: .14, pitch: .2}); }
    else if (t < 40.95) { const k = Math.exp(-lt * 6) * Math.sin(lt * 20); free = V(0, .52 + .1 * k, 0); hr = [-.08, 0, 0]; Object.assign(HP, {armL: V(-.45, .02, .30), armR: V(.45, .02, .30), smile: 0, frown: .5 * (1 - ss(40.4, 40.5, t)), brow: ss(40.45, 40.55, t), open: .7 * ss(40.45, 40.55, t), yaw: -.7 * ss(40.5, 40.7, t), hit: Math.exp(-lt * 7) * .8}); if (t > 40.5) free.z += .12 * Math.exp(-(t - 40.5) * 4) * Math.sin((t - 40.5) * 18); }
    else if (t < 44.05) { const k = ss(43.1, 43.3, t); Object.assign(HP, {smile: 1, yaw: .2, brow: .4, lean: -.03, hit: t > 43.35 ? .6 * Math.exp(-(t - 43.35) * 8) : 0}); if (t > 43.45) Object.assign(HP, {armR: V(.42, .80, .42), gripR: true, open: .5}); }
    else if (t < 45.55) Object.assign(HP, {smile: 1, yaw: .1 - .3 * ss(44.8, 45.2, t), pitch: .25 - .2 * ss(44.8, 45.2, t), brow: .4});
    else if (o.over) Object.assign(HP, {armL: o.scr === 'vpn' ? V(lerp(-.40, -.03, ss(53.7, 54.15, t) * (1 - ss(54.38, 54.5, t))), lerp(.15, .44, ss(53.7, 54.15, t) * (1 - ss(54.38, 54.5, t))), .43) : HP.armL, gripL: o.scr !== 'vpn', yaw: 0});
    else if (t < 53.1) Object.assign(HP, {open: 1.1, wide: 1.25, brow: 1.1, smile: 0, roll: .14 * Math.sin(t * 9), side: .16 * Math.sin(t * 8), yaw: -.2, pitch: .1, sweaty: .6});
    else if (t < 57.5) Object.assign(HP, {smile: 1, open: .4, brow: .6, pitch: 0, armL: V(-.6, 1.0 + .05 * Math.sin(t * 13), .1), gripL: false});
    else if (o.wind) { const k = ss(60.3, 61.0, t); Object.assign(HP, {shut: k > .5, open: .5 + .5 * k + .25 * Math.sin(t * 33) * k, smile: 1.1 * k, brow: .6, frown: .7 * k, lean: -.16 * k, pitch: -.10 * k + .03 * Math.sin(t * 37), roll: .05 * Math.sin(t * 29), armL: t > 62.75 ? V(-.18, .92, .42) : HP.armL, gripL: t < 62.75}); }
    else if (t < 66.7) Object.assign(HP, {shut: t < 64.5, brow: .5, frown: .3 * (1 - ss(66, 66.2, t)), smile: ss(66.1, 66.3, t), open: .5 * ss(66.1, 66.3, t), yaw: .2});
    else if (t < 71.05) Object.assign(HP, {smile: 1, open: .8 + .3 * Math.sin(t * 11), brow: .8, wide: 1.1});
    else if (t < 72.4) { const k = ss(71.5, 71.8, t); Object.assign(HP, {smile: 1 - k, open: .6 * (1 - k) + .25 * k, brow: .4 + .8 * k, wide: 1 + .28 * k, yaw: .05, sweaty: k, armL: V(-.3, .3, .5)}); }
    else if (t < 74.0) Object.assign(HP, {pitch: .42, yaw: .5 * Math.sin(lt * 5), open: .9, smile: 0, wide: 1.25, brow: 1.1, sweaty: 1, legKick: .16, lean: .10, armR: V(.45, .1 + .1 * Math.sin(t * 17), .5)});
    else if (o.ramp && !o.fly) Object.assign(HP, {open: 1.4, wide: 1.3, brow: 1.2});
    else if (o.fly) { const k = ss(78.5, 79.0, t); Object.assign(HP, {open: 1.5 - 1.0 * k, wide: 1.3 - .3 * k, brow: 1.1, smile: k, legKick: .10 * (1 - k), pitch: t > 78 && t < 78.5 ? -.2 : -.1 * k, armR: t > 77.6 && t < 78.5 ? V(.35, .95 + .1 * ss(78.2, 78.45, t), -.05) : HP.armR, gripR: true}); }
    else if (o.drift) { const a = ss(84.7, 85, t), b = ss(85.4, 85.8, t); Object.assign(HP, {smile: 1 - b, open: t < LAND + .3 ? .8 : .45 * (1 - a) + .6 * a * (1 - b), brow: .3 + .7 * a, yaw: .55 * b, pitch: .1 * b, wide: 1 + .2 * a, armL: t > 82.4 && t < 84.6 ? V(-.6, 1.0 + .07 * Math.sin(t * 13), .1) : HP.armL, gripL: !(t > 82.4 && t < 84.6), hit: t > LAND ? .7 * Math.exp(-(t - LAND) * 6) : 0, sweaty: b}); if (t > 87.2) { HP.smile = .8 * ss(87.5, 88.2, t); HP.brow = .9; } }
    (free ? S : R).add(hero); if (free) { hero.position.copy(free); hero.rotation.set(...hr); } else { hero.position.copy(hp); if (vib) hero.position.y += .012 * Math.sin(t * 27 + 1); if (o.fly && t < 78.4) hero.position.y += 0; hero.rotation.set(0, 0, 0); }
    ws.torso.visible = !o.over; belts.visible = belts.visible && !o.over; ws.torso.userData.wind(ride ? t : t * .25); hero.userData.pose(HP); { const h = hero.userData.head, k = o.wind ? ss(60.3, 61, t) : 0; h.visible = !o.over; h.scale.set(1 + k * (.09 + .04 * Math.sin(t * 41)), 1 - .03 * k, 1); }
    const sn = (t > 10.12 && t < 10.95) || (t >= 39.55 && t < 40.95) || (t > LAND + .1 && o.drift) ? 1 : 0; snowHat.visible = !!sn; snowHat.position.y = t > 43 ? .72 : .70; shL.forEach((m) => (m.visible = !!sn && t < 60));
    // --- соседка
    if (o.zina) { zina.position.set(0, .95, 0); zina.rotation.set(0, 0, 0); zph.visible = true; shovel.visible = false; zSnow.visible = false; zph.position.set(.08, .40, .56); zph.rotation.set(-.25, .22, 0); zph.userData.show(o.zina); const tap = Math.abs(Math.sin(t * (o.zina === 'deny' ? 13 : 7))); Z.pose({t, armR: V(.20, .24, .48), gripR: true, armL: V(-.10, .34 + .03 * tap, .54 + .04 * tap), gripL: false, pitch: .16, yaw: .12, ...(o.zina === 'hack' ? {smile: 1, frown: .8, open: .25 + .25 * Math.abs(Math.sin(t * 5)), roll: .06 * Math.sin(t * 3)} : {frown: 1.2, open: .35 + .5 * Math.abs(Math.sin(t * 8)), smile: 0, brow: .2, roll: .08 * Math.sin(t * 11), side: .05 * Math.sin(t * 10), wide: 1.12})}); }
    else if (zina.visible) { const y = -1.3 + 2.45 * pk; zina.position.set(1.45, y, 1.75); zina.rotation.set(0, -.25 - .45 * ss(85.7, 86.1, t), 0); zph.visible = false; shovel.visible = true; zSnow.visible = true; shovel.position.set(.46, .45, .30); shovel.rotation.set(.04, 0, -.10); Z.pose({t, armR: V(.45, .42, .32), gripR: true, armL: V(-.36, .10, .22), gripL: true, frown: 1.3 * ss(85.5, 85.8, t), brow: 1 - ss(85.4, 85.7, t), wide: 1.12, open: 0, smile: 0, yaw: -.55 * ss(85.7, 86.1, t) + (t > 88.2 ? .55 * ss(88.2, 88.5, t) : 0), pitch: .02}); }
    // --- воздух
    air.visible = !!o.air; airM.uniforms.t.value = t;
    // --- камера
    let sx = 0, sy = 0; shakeEv.forEach(([a, k, d]) => { if (t >= a && t < a + d * 2.5) { const q = k * Math.exp(-(t - a) / d * 2.2); sx += q * Math.sin(t * 71 + a); sy += q * Math.cos(t * 83 + a); } }); if (vib) { const q = .006 + .010 * ss(30, 54, v); sx += q * Math.sin(t * 47); sy += q * Math.sin(t * 59 + 1); } if (t > 6.6 && t < 7.5) { sx += .012 * Math.sin(t * 60); }
    cam.position.x += sx; cam.position.y += sy; cam.lookAt(C.l[0] + sx * .4, C.l[1] + sy * .4, C.l[2]); cam.updateMatrixWorld(); sky.position.copy(cam.position);
    // луна всегда в верхней трети кадра
    md.set(dirZ > 0 ? .16 : .14, (o.fly ? .20 : .155), -1).applyQuaternion(cam.quaternion).normalize(); md.y = Math.max(md.y, .06); md.normalize();
    // --- свет: ключ холодный сбоку-сзади, на лицо тёплый прожектор
    const tg = t > POP ? V(.7, 1.7, .8) : o.zina ? V(0, 1.4, 0) : free ? free.clone().add(V(0, .7, 0)) : R.position.clone().add(V(0, 1.2, 0)); const right = V(1, 0, 0).applyQuaternion(cam.quaternion), fw = V(0, 0, 1).applyQuaternion(cam.quaternion); fw.y = 0; fw.normalize(); right.y = 0; right.normalize();
    key.position.copy(tg).addScaledVector(right, -7).addScaledVector(fw, 1).add(V(0, 7, 0)); key.target.position.copy(tg); face.position.copy(tg).addScaledVector(fw, 6.5).addScaledVector(right, 2.2).add(V(0, 1.6, 0)); face.target.position.copy(tg); face.intensity = 2.5 * (dirZ > 2.5 ? .35 : 1); face.angle = t > POP ? .36 : .24;
    const ep = E.getWorldPosition(V()), fl = E.visible ? burn : 0, back3 = V(0, 0, -1).applyQuaternion(E.getWorldQuaternion(new THREE.Quaternion())); R.updateMatrixWorld(true); ep.copy(E.getWorldPosition(V())); fire.position.copy(ep).addScaledVector(back3, 1.9); fire.intensity = fl * (7.5 + 1.5 * Math.sin(t * 67)); fg.position.copy(ep).addScaledVector(back3, 1.75); fg2.position.copy(ep).addScaledVector(back3, 1.15); fg.material.opacity = fl * (.34 + .05 * Math.sin(t * 71)); fg2.material.opacity = fl * .5; fg.visible = fg2.visible = fl > .02 && !o.zina && !o.over;
    forest.light(key, lampL, fire, face, S.fog); flash.position.copy(tg); flash.material.opacity = t >= SNAP.shield ? .9 * Math.exp(-(t - SNAP.shield) * 7) : 0; flash.visible = flash.material.opacity > .02;
    // --- частицы
    const pools = [puff, melt, chunk, flake, spark, gsp, rub]; pools.forEach((p) => p.start());
    const sn2 = ride && !o.fly && !o.over && !(o.ramp && t > 75.1); if (sn2) { const X = R.position.x, Zz = R.position.z, kv = clamp(v / 34, .6, 1.4);
      for (let i = 0; i < 230; i++) { const k = fr(t * 1.9 + rnd(i)), s = i % 2 ? 1 : -1, a = rnd(i + 3), z = .75 - a * 1.4 - k * 3.6, x = s * (.98 + a * .10 + k * (.55 + rnd(i + 5) * .8)), y = .06 + (1.0 + rnd(i + 7) * 1.3) * k * (1.05 - k) * kv; puff.add(X + x, y, Zz + z, (.10 + .42 * k) * (.6 + rnd(i + 1) * .7), 0, 0, 0, (1 - k) ** 1.3 * .8 * Math.min(1, k * 9)); }
      for (let i = 0; i < 440; i++) { const k = fr(t * 2.1 + rnd(i + 600)), s = i % 2 ? 1 : -1, z = .85 - rnd(i + 3) * 1.2 - k * 3.2, x = s * (.96 + k * (.35 + rnd(i + 5) * 1.35)), y = .04 + (1.2 + rnd(i + 7) * 2.4) * k * (1 - k) * kv, q = (.008 + .024 * rnd(i + 9) ** 3) * (1 - k * .4); chunk.add(X + x, y, Zz + z, [q, q, q * 1.9], i, i * 2, 0); }
      for (let i = 0; i < 46; i++) { const k = fr(t * 1.3 + rnd(i + 70)); melt.add(X + (rnd(i + 1) - .5) * (.5 + k * 1.9), .25 + k * .8 * rnd(i + 2), Zz - 4.6 - k * 5, .25 + k * .8, 0, 0, 0, (1 - k) * Math.min(1, k * 5) * (dirZ > 2.5 ? .15 : .7)); } }
    if (ride) for (let i = 0; i < 360; i++) { const w = o.fly ? 14 : 9, zz = C.p[2] < -2 ? 18 : 7, z = zz - fr(rnd(i) + t * v / 24) * 25, x = (rnd(i + 2) - .5) * w, y = (o.fly ? flyY(t) - 4 : .2) + rnd(i + 4) * (o.fly ? 9 : 5.4); if (Math.abs(x) < 1.1 && y < R.position.y + 2.4 && z > -2.8 && z < 3 || Math.hypot(x - cam.position.x, z - cam.position.z) < 1.4) continue; flake.add(x, y, z, [.007, .007, .06 + .15 * rnd(i + 6)]); }
    else for (let i = 0; i < 220; i++) { const k = fr(rnd(i) + t * (.05 + .05 * rnd(i + 8))), x = (rnd(i + 2) - .5) * 11 + .3 * Math.sin(t + i), z = (rnd(i + 3) - .5) * 14; if (Math.hypot(x - cam.position.x, z - cam.position.z) < 2.4) continue; const q = .010 + .014 * rnd(i + 5); flake.add(x, 6 - k * 6, z, q); }
    // вспышки зелёных искр при щелчке
    for (const k in SNAP) { const s = SNAP[k], d = t - s; if (d >= 0 && d < .55 && static_ && k !== 'shield') { const c = {ropes: [0, .7, -1], engine2: [0, .7, -1.3], helmet: [0, 1.95, 0], belts: [0, 1.2, .1], seat: [0, 1.4, -.3], screen: [0, 1.3, .8]}[k] || [0, .1, 0]; for (let i = 0; i < 60; i++) { const a = rnd(i) * 6.283, e = (rnd(i + 9) - .3) * 2.4, q = d * (2.2 + 2 * rnd(i + 3)); gsp.add(c[0] + Math.cos(a) * (.5 + q), R.position.y + c[1] + e * d * 1.6 - 2.5 * d * d, c[2] + Math.sin(a) * (.5 + q), .035 * (1 - d / .55), i, t * 9, 0); } } }
    // первый запуск: дым из сопла и след улетевшего двигателя
    if (t > 6.55 && t < 9.55) for (let i = 0; i < 130; i++) { const b = 6.55 + i * .023, a = t - b; if (a < 0 || a > 1.6) continue; const k = b - BREAK, x = k > 0 ? 1.5 * ss(0, .45, k) : 0, z = k > 0 ? -1.23 + 5.2 * k * k : -2.6; puff.add(x + (rnd(i) - .5) * (.4 + a), .45 + .5 * Math.max(0, k) + a * .5 * rnd(i + 2), z - 1.2 - (k > 0 ? 0 : a * 2.6), .18 + a * .5, 0, 0, 0, .34 * (1 - a / 1.6)); }
    if (t > BREAK && t < BREAK + .6) for (let i = 0; i < 40; i++) { const d = t - BREAK, a = rnd(i) * 6.28; spark.add(Math.cos(a) * d * 2.5, 1 + Math.sin(a) * d * 2.5 - 3 * d * d, -1.3 + (rnd(i + 5) - .5) * d * 4, .03 * (1 - d / .6), i, t * 8, 0); }
    // шапка снега с ёлки
    if (t > 9.6 && t < 11) for (let i = 0; i < 70; i++) { const h = 10.12, d = t - h, a = rnd(i) * 6.28, q = .03 + .07 * rnd(i + 2); if (d < 0) chunk.add((rnd(i + 4) - .5) * .5, 2.2 + rnd(i + 6) * .5 + 6 * d * d, -.1 + (rnd(i + 5) - .5) * .4, q); else chunk.add(Math.cos(a) * (.3 + d * 1.6), Math.max(.03, 2.05 + 1.4 * d * rnd(i + 7) - 4.9 * d * d), Math.sin(a) * (.3 + d * 1.6), q * .8); }
    // протирание дна
    if (o.wear) { const w = lerp(...o.wear, u); for (let i = 0; i < 150; i++) { const k = fr(t * 2.6 + rnd(i)), s = rnd(i + 1) * 1.9 - .95; if (rnd(i + 2) > w) continue; spark.add(s + (rnd(i + 3) - .5) * k, .05 + k * (1 - k) * (.6 + rnd(i + 4) * 1.4), .5 - rnd(i + 5) * 1.2 - k * 3.4, [.012, .012, .07], 0, 0, 0); } for (let i = 0; i < 46; i++) { const k = fr(t * 1.9 + rnd(i + 90)); if (rnd(i + 2) > w) continue; rub.add((rnd(i) - .5) * 1.8 + (rnd(i + 3) - .5) * k, .08 + 2.6 * k * (1 - k) * rnd(i + 4), .2 - k * 3.4, .03 + .03 * rnd(i + 5), t * 9 + i, i, t * 7); } sled.userData.rub.color.setRGB(.10, .09, .09); sled.userData.rub.emissive.setRGB(2.6, .30, .02); sled.userData.rub.emissiveIntensity = .06 + w * (.55 + .12 * Math.sin(t * 31)); } sled.userData.pad.visible = !!o.wear;
    // удары о снег
    const burst = (t1, c, n, sp, big = 1) => { const d = t - t1; if (d < 0 || d > 1.5) return; const pa = clamp(1 - d / 1.0); for (let i = 0; i < n; i++) { const a = rnd(i + 11) * 6.283, q = d * sp * (.4 + rnd(i + 3)), y = c[1] + (3.2 + 3 * rnd(i + 5)) * d * big - 5.5 * d * d; if (y > -.1 && Math.hypot(c[0] + Math.cos(a) * (.5 + q) - cam.position.x, c[2] + Math.sin(a) * (.5 + q) - cam.position.z) > 3.2) chunk.add(c[0] + Math.cos(a) * (.5 + q), y, c[2] + Math.sin(a) * (.5 + q), (.018 + .055 * rnd(i + 7) ** 2) * big, i, i, 0); if (i < n / 2) puff.add(c[0] + Math.cos(a) * (.5 + q * 1.1), c[1] + .3 + d * 1.1 * rnd(i + 8) * big, c[2] + Math.sin(a) * (.5 + q * 1.1), (.4 + d * .9) * big, 0, 0, 0, .42 * pa ** 1.6); } };
    if (t < 38.05) burst(BUMP, [0, .4, .6 - v * Math.max(0, bk)], 120, 2.4); burst(39.56, [0, .3, 0], 140, 2.6); burst(LAND, [0, 1.3, 0], 220, 3.4, 1.35); burst(POP, [1.45, 1.1, 1.75], 170, 2.2, 1.1); if (t > 85.4) for (let i = 0; i < 24; i++) { const k = fr(t * .8 + rnd(i)); chunk.add(1.45 + (rnd(i + 1) - .5) * .8, 2.0 - k * 1.4, 1.95 + (rnd(i + 2) - .5) * .5, .018 * (1 - k * .5)); }
    // дым после посадки/пар
    if (o.drift && t > LAND) for (let i = 0; i < 22; i++) { const k = fr(t * .45 + rnd(i)); puff.add((rnd(i + 1) - .5) * .4, R.position.y + .9 + k * 1.7, -1.7 - k * .5, .15 + .45 * k, 0, 0, 0, .4 * Math.sin(k * 3.14)); }
    // пар изо рта
    if (!o.over) { const h = (o.zina || (zina.visible && t > 87)) ? Z.head : hero.userData.head; h.updateWorldMatrix(true, false); const mo = h.localToWorld(V(0, .13, .50)); for (let i = 0; i < 9; i++) { const k = fr(t * .7 + i / 9); puff.add(mo.x + .1 * k * Math.sin(i), mo.y + .12 * k, mo.z + (ride ? -1.4 : .35) * k, .04 + .13 * k, 0, 0, 0, .17 * (1 - k) * Math.min(1, k * 6)); } }
    pools.forEach((p) => p.end());
    keep.copy(R.matrixWorld); if (free) keep.makeTranslation(free.x, o.top ? 0 : free.y - .9, 0); else if (o.zina || o.drift) keep.identity(); post.render(S, cam, {t, space: true, top: o.top, vel: V(0, 0, -v * .0105), keep});
    const project = (x, y, z) => { const p = V(x, y, z).applyMatrix4(R.matrixWorld).project(cam); return [(p.x * .5 + .5) * W, (-p.y * .5 + .5) * H]; };
    return {t, u, lt, o, v, project};
  };
  return {update, r, S};
};
