// «Кровать на экзамен»: режиссура (пока пробные сцены)
import * as THREE from 'three';
import {V, clamp, lerp, ss, rnd, fr, G as U, loadTiles, Pool, mesh, mat, tile, glassMat, smokePool, setGhostTime} from '../vanna/film/kit.js';
import {makePost} from '../vanna/film/post.js'; import {envTex, envScene} from '../vanna/film/worlds.js';
import {setupTiles, loadK, kpart, kmat, META} from './kparts.js'; import {makeGrisha} from './grisha.js'; import {makeBed} from './bed.js'; import {makeStreet, makeSky, L} from './street.js'; import {makeRoom} from './room.js';
const orb = (az, el, d, l, f = 34) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return {p: [l[0] + Math.sin(a) * Math.cos(e) * d, l[1] + Math.sin(e) * d, l[2] + Math.cos(a) * Math.cos(e) * d], l, f}; };
export const SHOTS = [
  [0, 31, 24, (u) => orb(34, 9, 9.4, [-.05, 1.95, .35]), {w: 'street', v: [28, 31]}],
  [1, 10, 0, (u) => orb(38, 11, 7.6, [0, 1.35, -.2]), {w: 'room', first: 1}],
  [2, 10, 24, (u) => orb(20, 4, 3.3, [0, 2.45, -.1]), {w: 'street'}],
  [3, 10, 24, (u) => orb(14, 16, 2.4, [0, 1.75, .3]), {w: 'street'}],
  [4, 10, 24, (u) => orb(112, 12, 7.2, [0, 1.5, -.4]), {w: 'street'}],
  [5, 10, 24, (u) => orb(62, 2, 5.0, [.2, .7, .7]), {w: 'street'}],
  [6, 10, 24, (u) => orb(150, 20, 6.2, [0, 1.6, -1.0]), {w: 'street'}],
];
SHOTS.push([7, 10, 24, (u) => orb(25, 14, 1.5, [.33, 1.42, .6]), {w: 'street'}], [8, 10, 24, (u) => orb(100, -20, 1.6, [.33, 1.42, .6]), {w: 'street'}], [9, 10, 0, (u) => orb(20, 25, 2.6, [-.5, 1.1, .3]), {w: 'room', first: 1}], [10, 10, 24, (u) => orb(-40, -25, 1.5, [.33, 1.42, .6]), {w: 'street'}]);
export const DUR = 7, STEPS = [];
export const createFilm = async (gl, words, SC) => {
  const W = 1080, H = 1920, r = new THREE.WebGLRenderer({canvas: gl, antialias: false, preserveDrawingBuffer: true}); r.setPixelRatio(1); r.setSize(W * SC, H * SC, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace;
  const lut = new Uint8Array(await (await fetch('./bk/lut.bin')).arrayBuffer()), post = makePost(r, W * SC, H * SC, lut, {mb: true}); setupTiles(); await Promise.all([loadTiles(), loadK('hero', 'bed', 'world')]);
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, W / H, .1, 700), sun = V(.62, .50, .52).normalize(), sky = makeSky(sun); S.add(sky); const FOG = new THREE.FogExp2(new THREE.Color(.80, .82, .84), .0045);
  const envS = envTex((v) => { const y = v.y, u = clamp(y), k = Math.max(0, v.x * sun.x + v.y * sun.y + v.z * sun.z), g = ss(-.08, .02, y), b = ss(.04, .0, Math.abs(y) - .16) * (Math.abs(v.x) > .5 ? 1 : 0); let c = [lerp(1.1, .22, u ** .5), lerp(.98, .46, u ** .5), lerp(.84, 1.0, u ** .5)]; const s = .5 * k ** 6 + 6 * ss(.985, .995, k); c = [c[0] + s, c[1] + s * .8, c[2] + s * .55]; const gd = [.20, .19, .17]; c = c.map((q, i) => lerp(gd[i], q, g)); return c.map((q, i) => lerp(q, [.42, .36, .27][i], b * .8)); });
  const envR = envTex((v) => { const w = Math.max(0, v.x * .86 + v.y * .28 + v.z * .42), k = ss(.86, .93, w); return [.24 + .1 * v.y + 4.2 * k, .22 + .09 * v.y + 3.9 * k, .20 + .07 * v.y + 3.5 * k]; }), pm = new THREE.PMREMGenerator(r), PE = {street: pm.fromScene(envScene(envS), 0).texture, room: pm.fromScene(envScene(envR), 0).texture};
  const key = new THREE.DirectionalLight(new THREE.Color(1, .80, .56), 4.4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, {left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60}); key.shadow.bias = -.0004; key.shadow.normalBias = .025; key.shadow.radius = 2.5; S.add(key, key.target);
  const face = new THREE.SpotLight(new THREE.Color(1, .88, .74), 1, 0, .22, .8, 0), lampL = new THREE.PointLight(new THREE.Color(1, .62, .28), 0, 9, 1.6); S.add(face, face.target, lampL);
  const street = makeStreet(S, sun), room = makeRoom(S), R = new THREE.Group(), bed = makeBed(), P = bed.userData.P, hero = makeGrisha(); R.add(bed, hero); S.add(R);
  const paper = room.paper, puff = smokePool(S, 200, '#ffffff', .8), leaf = new Pool(S, (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -1, .55, .12, 0, 0, 0, 1.1, -.55, .12, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); return g; })(), new THREE.MeshStandardMaterial({color: '#8fb03a', roughness: .7, side: THREE.DoubleSide}), 200, {shadow: true}); puff.m.material.uniforms.c.value.setRGB(.95, .82, .62);
  const streetObj = S.children.filter((c) => ![sky, key, key.target, face, face.target, lampL, R, room.g, puff.m, leaf.m, paper.m].includes(c));
  const update = (t) => {
    let si = SHOTS.length - 1; while (si > 0 && SHOTS[si][0] > t + 1e-4) si--; const sh = SHOTS[si], u = clamp(t - sh[0]), v = sh[2], D = sh[1] + v * (t - sh[0]), o = sh[4], C = sh[3](u, t), ride = v > 0, st = o.w === 'street'; setGhostTime(t);
    streetObj.forEach((q) => (q.visible = st)); sky.visible = st; room.g.visible = !st; paper.m.visible = !st; S.fog = st ? FOG : null; S.environment = PE[o.w]; S.environmentIntensity = st ? .62 : .75; U.env.value = st ? envS : envR;
    // высота: колёса стоят ровно на земле
    const Q = META.pt, onW = !o.first, yG = onW ? -(Q.axle[1] - Q.wheelR) : .50 * 1.8; for (const k of ['castF', 'castR', 'axle', 'sbase', 'steer', 'rope']) P[k].visible = onW; P.castF.visible = P.castR.visible = false; P.big.forEach((w) => { w.visible = onW; w.rotation.x = D / Q.wheelR; }); P.legF.visible = !onW; P.legR.visible = true;
    const vib = ride ? 1 : o.first ? .8 : 0; R.position.set(0, yG + vib * .010 * Math.sin(t * 37), 0); R.rotation.set(vib * .006 * Math.sin(t * 29), 0, vib * .008 * Math.sin(t * 21)); const sa = onW ? .10 * Math.sin(t * 1.3 + .6) : 0; P.steer.rotation.y = sa;
    { const need = onW ? (Q.steer[1] - .03 + Q.casterC[1] - Q.casterR + yG) : 0; P.steer.position.y = Q.steer[1] - need; P.steerW.forEach((c) => { c.position.y = -.03; c.userData.w.rotation.x = D / Q.casterR; }); }
    P.blow.children.forEach((b, i) => { b.rotation.set(vib * .010 * Math.sin(t * 90 + i), vib * .008 * Math.sin(t * 77 + i * 2), 0); }); bed.userData.wind(ride ? 1 : .25, t);
    // герой: руки на верёвке или на краю одеяла
    const HP = {t, big: 1.55, smile: .7, brow: .5, yaw: .14, open: .75, wide: 1, roll: .05}; let hy = .0;
    if (onW) { const hL = V(-.33, .43 + .03 * sa, .60 - .35 * sa), hR = V(.33, .43 - .03 * sa, .60 + .35 * sa); HP.holdL = {p: hL, ax: V(-1, -.06, .42), k: V(0, -.35, 1)}; HP.holdR = {p: hR, ax: V(1, -.06, .42), k: V(0, -.35, 1)}; const a = HP.holdL, b = HP.holdR, e = (q, s, l) => q.p.clone().addScaledVector(q.ax.clone().normalize(), l); const eL = bed.userData.ropeEnd(-1), eR = bed.userData.ropeEnd(1);
      bed.userData.setRope([eL.clone().add(V(0, -.05, .0)), eL, V(-.60, .22, 1.99), V(-.50, .235, 1.80), e(a, -1, .16), a.p, e(a, -1, -.09), V(-.12, .40, .50), V(.12, .40, .50), e(b, 1, -.09), b.p, e(b, 1, .16), V(.50, .235, 1.80), V(.60, .22, 1.99), eR, eR.clone().add(V(0, -.05, .0))]); }
    else { Object.assign(HP, {open: 1.0, smile: 0, brow: 1, wide: 1.2, yaw: .35, pitch: .1, armL: V(-.62, .10, .22), armR: V(.60, .75, .35)}); }
    hero.position.set(0, .0, 0); hero.userData.pose(HP);
    // мир
    const dirZ = C.l[2] - C.p[2], z0 = dirZ < -2.0 ? -L + 9 : dirZ > 2.0 ? -9 : -L / 2; if (st) { street.go(D, z0, {noR: C.p[0] > 2.6 && Math.abs(C.p[0]) < 9}); street.lm.uniforms.t.value = t; sky.material.uniforms.t.value = t; } else room.update(t, o);
    cam.position.set(...C.p); cam.fov = C.f; cam.updateProjectionMatrix(); cam.lookAt(...C.l); cam.updateMatrixWorld(); sky.position.copy(cam.position);
    const tg = R.position.clone().add(V(0, .4, .2)); if (st) { key.position.copy(tg).addScaledVector(sun, 30); key.color.setRGB(1, .80, .56); key.intensity = 3.9; } else { key.position.copy(tg).add(V(17, 11.5, 8)); key.color.setRGB(1, .82, .60); key.intensity = 5.2; } key.target.position.copy(tg); const fw = V(0, 0, 1).applyQuaternion(cam.quaternion); fw.y = 0; fw.normalize(); face.position.copy(tg).addScaledVector(fw, 6).add(V(0, 2.0, 0)); face.target.position.copy(tg).add(V(0, .7, 0)); face.intensity = st ? .5 : .6; lampL.intensity = 0;
    [puff, leaf, paper].forEach((p) => p.start());
    if (st) for (let i = 0; i < 60; i++) { const k = fr(t * .5 + rnd(i)), z = -2.6 - k * 7, x = (rnd(i + 1) - .5) * (1 + k * 4), y = .1 + Math.abs(Math.sin(k * 5 + i)) * (.5 + 1.6 * rnd(i + 2)) * k; leaf.add(x, y, z, .05 + .04 * rnd(i + 4), t * 7 + i, i, t * 5); }
    if (st) for (let i = 0; i < 40; i++) { const k = fr(t * 1.1 + rnd(i + 70)); puff.add((rnd(i) - .5) * (.9 + k * 1.6), .12 + k * .7 * rnd(i + 2), -2.7 - k * 4.4, .18 + k * .75, 0, 0, 0, .20 * (1 - k) * Math.min(1, k * 5)); }
    if (!st) room.papers(paper, t, o);
    [puff, leaf, paper].forEach((p) => p.end()); R.updateMatrixWorld(true);
    post.render(S, cam, {t, space: false, vel: V(0, 0, -v * .0105), keep: R.matrixWorld.clone().multiply(new THREE.Matrix4().makeTranslation(0, -1.3, .75)), top: 4});
    return {t, u, o, v};
  };
  return {update, r, S};
};
