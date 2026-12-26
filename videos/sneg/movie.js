// «Снежная война»: сцена, свет, движения, снежки, установка деталей и камера (без тряски и крена)
import * as THREE from 'three';
import {V, clamp, lerp, ss, rnd, fr, G as U, loadTiles, Pool, mesh, mat, group, sph, cyl, rbox, tor, tube, lathe, canvasTex, metal, inked} from '../vanna/film/kit.js';
import {makePost} from '../vanna/film/post.js'; import {envTex, envScene} from '../vanna/film/worlds.js'; import {loadParts} from '../vanna/film/people.js';
import {logo} from '../vanna/tubing/props.js'; import {snowMat} from '../vanna/tubing/winter.js';
import {slats, whole, parts as pieces} from '../kot/stavim.js'; import {still} from '../kot/bake.js'; import {ease} from '../kot/holo.js';
import {makeHero, K} from './hero.js'; import {makeWorld, DC, DR} from './world.js'; import {at, DUR, T} from './time.js'; import {makeShots} from './shots.js';
const PI = Math.PI;
// ---- инструменты (в единицах героя), рукоять вдоль y в нуле
const tools = () => {
  const wood = mat('#c08040', {roughness: .6}), dk = mat('#2a2c34', {roughness: .4}), steel = metal('#b8c0cc'), red = mat('#d8342a', {roughness: .4}), yel = mat('#f0b020', {roughness: .45});
  const hammer = group(inked(mesh(cyl(.024, .028, .44), wood, {p: [0, .08, 0]})), inked(mesh(rbox(.09, .09, .24, .02), dk, {p: [0, .31, .02]})), mesh(cyl(.047, .047, .03), steel, {p: [0, .31, .15], r: [PI / 2, 0, 0]}));
  const drill = group(inked(mesh(rbox(.05, .18, .06, .02), dk)), inked(mesh(rbox(.11, .12, .26, .05), yel, {p: [0, .13, .06]})), mesh(cyl(.03, .045, .07), dk, {p: [0, .13, .225], r: [PI / 2, 0, 0]}), mesh(cyl(.008, .008, .10, 8), steel, {p: [0, .13, .30], r: [PI / 2, 0, 0]}), mesh(rbox(.08, .05, .10, .012), dk, {p: [0, -.10, .01]}));
  const shovel = group(inked(mesh(cyl(.024, .024, 1.0), wood, {p: [0, -.34, 0]})), inked(mesh(rbox(.36, .30, .035, .015), mat('#b06a32', {roughness: .7}), {p: [0, -.96, .05], r: [-.35, 0, 0]})), mesh(sph(.14, 20), mat('#f2f6ff', {roughness: .8}), {p: [0, -.94, .10], s: [1.1, .8, .5]}), mesh(cyl(.028, .028, .14), wood, {p: [0, .17, 0], r: [0, 0, PI / 2]}));
  const bucket = group(mesh(tube([V(-.15, -.16, 0), V(-.13, -.02, 0), V(0, 0, 0), V(.13, -.02, 0), V(.15, -.16, 0)], .012, 30), steel), inked(mesh(lathe([[0, -.42], [.12, -.42], [.155, -.16], [.165, -.15], [.145, -.15], [.11, -.40], [0, -.40]]), metal('#8fa8c4', {roughness: .35, side: THREE.DoubleSide})))); const bsnow = mesh(sph(.14, 20), mat('#f2f6ff', {roughness: .8}), {p: [0, -.17, 0], s: [1, .55, 1]}); bucket.add(bsnow);
  const umbrella = group(mesh(cyl(.014, .014, .75, 10), dk, {p: [0, .28, 0]}), inked(mesh(new THREE.SphereGeometry(.55, 32, 12, 0, 2 * PI, 0, .95), mat('#3a6fd0', {roughness: .5, side: THREE.DoubleSide}), {p: [0, .24, 0], s: [1, .8, 1]})), mesh(sph(.03, 10), yel, {p: [0, .68, 0]}));
  const snowball = group(inked(mesh(sph(.09, 20), mat('#eef4ff', {roughness: .85}))));
  return {hammer, drill, shovel, bucket, bsnow, umbrella, snowball}; };
// ---- экран телефона
const F = (s) => `900 ${s}px Inter`, rr = (c, x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); }, tx = (c, s, y, z, f = '#fff', w = 480) => { c.textAlign = 'center'; c.font = F(z); c.fillStyle = f; c.fillText(s, 270, y, w); };
const tube_ = (c, x, y, s, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x - s * .4, y - s / 2); c.lineTo(x + s / 2, y); c.lineTo(x - s * .4, y + s / 2); c.fill(); };
const head = (c, t) => { rr(c, 0, 0, 540, 1080, 0, '#10131c'); rr(c, 30, 60, 480, 110, 55, '#2a3042'); tx(c, t, 130, 38, '#dfe6ff', 430); };
const btn = (c, on) => { rr(c, 0, 0, 540, 1080, 0, '#f6f4ff'); logo(c, 262, 225, 1.0, '#12163a'); if (on) rr(c, 90, 510, 360, 360, 180, '#c9c0ff'); rr(c, 120, 540, 300, 300, 150, on ? '#4b34dc' : '#d6d2ea'); c.strokeStyle = on ? '#fff' : '#8f88b8'; c.lineWidth = 28; c.lineCap = 'round'; c.beginPath(); c.arc(270, 695, 68, -.95, 4.1); c.stroke(); c.beginPath(); c.moveTo(270, 600); c.lineTo(270, 685); c.stroke(); tx(c, on ? 'ВКЛЮЧЁН' : 'ВЫКЛЮЧЕН', 970, 52, on ? '#4b34dc' : '#5b5680'); };
const SCR = {
  search: (c) => { head(c, 'как победить соседа'); for (let i = 0; i < 3; i++) { const y = 220 + i * 260; rr(c, 30, y, 480, 220, 26, ['#c0562e', '#2f7a5e', '#3a5a9e'][i]); rr(c, 220, y + 70, 100, 80, 24, 'rgba(0,0,0,.45)'); tube_(c, 270, y + 110, 44, '#fff'); } },
  deny: (c) => { head(c, 'как победить соседа'); c.strokeStyle = '#ff5a4a'; c.lineWidth = 36; c.beginPath(); c.arc(270, 450, 130, 0, 7); c.stroke(); c.beginPath(); c.moveTo(182, 362); c.lineTo(358, 538); c.stroke(); tx(c, 'ВИДЕО', 750, 92); tx(c, 'НЕ ОТКРЫВАЕТСЯ', 850, 56, '#ff8a7a'); },
  off: (c) => btn(c, 0), on: (c) => btn(c, 1),
  video: (c) => { head(c, 'как победить соседа'); const g = c.createLinearGradient(0, 220, 0, 840); g.addColorStop(0, '#ffb35a'); g.addColorStop(1, '#b0486a'); rr(c, 20, 220, 500, 730, 30, g); tx(c, 'СОВЕТ №1', 310, 56, '#fff6d8'); tx(c, 'ПОДРУЖИТЕСЬ', 910, 62, '#fff', 340); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(270, 640); c.bezierCurveTo(110, 540, 150, 400, 270, 480); c.bezierCurveTo(390, 400, 430, 540, 270, 640); c.fill(); rr(c, 40, 990, 460, 14, 7, 'rgba(255,255,255,.25)'); rr(c, 40, 990, 250, 14, 7, '#ff5a4a'); },
  closed: (c) => { rr(c, 0, 0, 540, 1080, 0, '#1a2440'); tx(c, '21:40', 320, 130); tx(c, 'суббота', 400, 46, '#aab8e0'); rr(c, 40, 760, 460, 130, 36, '#2e3a5e'); tx(c, 'Видео закрыто', 840, 46); }};
export const createFilm = async (gl, SC = 1) => {
  const WW = 1080, HH = 1920, r = new THREE.WebGLRenderer({canvas: gl, antialias: false, preserveDrawingBuffer: true}); r.setPixelRatio(1); r.setSize(WW * SC, HH * SC, false); r.shadowMap.enabled = true; r.localClippingEnabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = false;
  const lut = new Uint8Array(await (await fetch('./bk/lut.bin')).arrayBuffer()), post = makePost(r, WW * SC, HH * SC, lut, {ao: .16, gl: .60, vg: 0, bk: .035, wh: .92, ct: .22, sat: 1.0}); await Promise.all([loadTiles(), loadParts()]);
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, WW / HH, .05, 90); S.fog = new THREE.FogExp2(new THREE.Color(.040, .070, .170), .018);
  const env = envTex((v) => { const a = .5 + .5 * v.y, k = Math.max(0, v.x * -.6 + v.y * .5 + v.z * .5), b = Math.max(0, v.x * .7 + v.y * .2 - v.z * .6); return [.12 + .16 * a + 5 * k ** 22 + .4 * b ** 8, .16 + .24 * a + 3.2 * k ** 22 + .8 * b ** 8, .28 + .50 * a + 1.5 * k ** 22 + 1.8 * b ** 8]; }); S.environment = new THREE.PMREMGenerator(r).fromScene(envScene(env), 0).texture; S.environmentIntensity = .7; U.env.value = env;
  const key = new THREE.SpotLight(new THREE.Color(1, .72, .42), 130, 22, .80, .6, 1.5); key.position.set(-3.6, 4.6, 5.0); key.target.position.set(0, .4, .6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .02; key.shadow.radius = 4; key.shadow.camera.near = 1; S.add(key, key.target);
  const moon = new THREE.DirectionalLight(new THREE.Color(.45, .62, 1), 1.5); moon.position.set(3, 6, -4); S.add(moon); const hemi = new THREE.HemisphereLight(new THREE.Color(.40, .56, 1), new THREE.Color(.22, .22, .40), 1.15); S.add(hemi);
  const pl = (c, i, d, p) => { const l = new THREE.PointLight(new THREE.Color(...c), i, d, 1.6); l.position.set(...p); S.add(l); return l; }, lampL = pl([1, .62, .28], 7, 7, [-3.1, 2.7, -.3]), winL = pl([1, .55, .22], 4, 5, [-3.6, 1.1, 2.0]), domeL = pl([1, .68, .38], 0, 6.5, [.2, 2.4, 2.4]), fireL = pl([1, .45, .12], 0, 2.5, [.35, .45, 1.15]), petL = pl([1, .62, .3], 3.5, 5, [.6, 1.6, -3.6]), phoneL = pl([.55, .6, 1], 0, 1.4, [0, 1, 0]);
  const W = makeWorld(), O = W.O; S.add(W.G); { const seen = new Set(); [O.snowMat, O.snowW].forEach((m) => { if (m && !seen.has(m)) { seen.add(m); m.color.multiplyScalar(.50); } }); }
  const sem = makeHero('sem'), pet = makeHero('pet'); S.add(sem, pet); const TS = tools(), TP = tools(); const PH = 'phone';
  // снег: рельеф картой нормалей и блик, лёд — зеркальный (как в vanna/tubing/winter.js)
  { const nm = snowMat().normalMap; [O.snowMat, O.snowW].forEach((m) => { m.normalMap = nm; m.normalScale = new THREE.Vector2(.85, .85); m.bumpMap = null; m.roughness = .46; m.envMap = S.environment; m.envMapIntensity = 1.5; m.needsUpdate = true; });
    O.ice.traverse((o) => { const m = o.material; if (!m?.isMeshStandardMaterial) return; m.roughness = .07; m.envMap = S.environment; m.envMapIntensity = 1.8; }); }
  // глянец героев: куртка, кожа, нос, сапоги блестят, как у Толика в эталоне
  [sem, pet].forEach((h) => h.traverse((o) => { const m = o.material; if (!o.isMesh || !m?.isMeshStandardMaterial || m.userData.shiny) return; m.userData.shiny = true; let inHead = false; for (let q = o; q; q = q.parent) if (q === h.userData.head) inHead = true; if (m.roughness < .98) m.roughness = Math.max(.10, m.roughness * (inHead ? .72 : .48)); m.envMap = S.environment; m.envMapIntensity = 1.35; }));
  Object.values(TS).forEach((o) => o !== TS.bsnow && sem.userData.body.add(o)); Object.values(TP).forEach((o) => o !== TP.bsnow && pet.userData.body.add(o));
  const scr = {}; for (const k in SCR) scr[k] = new THREE.MeshBasicMaterial({map: canvasTex(540, 1080, SCR[k]), color: new THREE.Color(1.05, 1.05, 1.05)});
  const scrM = mesh(new THREE.PlaneGeometry(.150, .300), scr.search, {uv: true, shadow: false, p: [0, 0, .0135]}), phone = group(inked(mesh(rbox(.166, .318, .025, .012), mat('#15161c', {roughness: .22, metalness: .3}))), scrM, mesh(rbox(.06, .06, .008, .004), mat('#3a3e4a'), {p: [-.04, .11, -.015]})); sem.userData.body.add(phone);
  // морковка на столике, стремянка, зонт-тачка Петровича, дверь его дома
  const carrot = group(inked(mesh(new THREE.ConeGeometry(.05, .30, 18), mat('#ff7a14', {roughness: .7}), {r: [0, 0, -PI / 2]})), ...[-1, 0, 1].map((i) => mesh(cyl(.006, .010, .09, 8), mat('#3a8a3a'), {p: [-.18, i * .02, 0], r: [0, 0, PI / 2 + i * .4]}))); carrot.position.set(1.40, .59, 2.14); carrot.rotation.y = .4; S.add(carrot);
  const ladder = group(); { const w = mat('#b9783f', {roughness: .7}); [-1, 1].forEach((s) => { ladder.add(mesh(rbox(.06, 2.3, .07, .015), w, {p: [s * .24, 1.08, .22], r: [-.2, 0, 0]}), mesh(rbox(.05, 2.25, .06, .015), w, {p: [s * .24, 1.06, -.34], r: [.26, 0, 0]})); }); for (let i = 0; i < 6; i++) ladder.add(mesh(rbox(.48, .04, .12, .012), w, {p: [0, .28 + i * .33, .36 - i * .066]})); ladder.add(mesh(rbox(.56, .05, .34, .015), w, {p: [0, 2.14, -.04]})); } S.add(ladder);
  const barrow = group(inked(mesh(rbox(.62, .26, .46, .09), mat('#2f8a4a', {roughness: .45, metalness: .3}), {p: [0, .40, 0]})), mesh(tor(.15, .05, 32, 12), mat('#1c1d22'), {p: [.40, .17, 0]}), ...[-1, 1].flatMap((s) => [mesh(cyl(.02, .02, .7, 10), metal('#9aa4b4'), {p: [-.38, .42, s * .18], r: [0, 0, PI / 2 - .2]}), mesh(cyl(.02, .02, .32, 10), metal('#9aa4b4'), {p: [-.2, .15, s * .18], r: [0, 0, .25]})])); const bload = group(); for (let i = 0; i < 9; i++) bload.add(mesh(sph(.11 + .04 * rnd(i), 14), O.snowW, {p: [(rnd(i + 1) - .5) * .36, .50 + rnd(i + 2) * .10, (rnd(i + 3) - .5) * .24]})); barrow.add(bload); S.add(barrow);
  const pdoor = group(mesh(rbox(.86, 1.66, .08, .02), mat('#3a6f9e', {roughness: .55})), mesh(rbox(.66, .60, .03, .01), mat('#2f5c86'), {p: [0, .36, .05]}), mesh(rbox(.66, .60, .03, .01), mat('#2f5c86'), {p: [0, -.38, .05]}), mesh(sph(.045), metal('#d8a640'), {p: [-.3, 0, .09]}), mesh(rbox(1.1, .1, .5, .04), O.snowW, {p: [0, .92, .14]})); pdoor.position.set(.4, .83, -5.28); S.add(pdoor);
  { const plane = [new THREE.Plane(V(0, 0, 1), -.02)], mm = new Map(); [O.ribs, O.panels].forEach((g) => g.traverse((m) => { if (!m.isMesh) return; if (!mm.has(m.material)) { const q = m.material.clone(); q.clippingPlanes = plane; q.clipShadows = true; mm.set(m.material, q); } m.material = m.userData.mat = mm.get(m.material); })); }
  // ---- установка деталей
  S.updateMatrixWorld(true);
  const run = [];
  const reg = (o, win, fn) => { fn(o); o.userData.home0 = o.position.clone(); run.push([o, win]); };
  reg(O.board, T.board, (o) => whole(o, V(0, .62, .75)));
  reg(O.door, T.door, (o) => whole(o, V(0, .35, .80)));
  reg(O.nail, T.nail, (o) => whole(o, V(.05, .05, .65)));
  [0, 1, 2].forEach((k) => reg(O['slate' + k], T.slate[k], (o) => whole(o, V(0, .15, .9))));
  reg(O.visor, T.visor, (o) => whole(o, V(0, .55, .55)));
  reg(O.steel, T.steel, (o) => pieces(o, V(0, 0, 1.0), .42));
  reg(O.hazard, [T.steel[1] - .25, T.steel[1] + .1], (o) => whole(o, V(-2.0, 0, .2)));
  reg(O.scoopBase, [T.scoop[0], T.scoop[0] + .45], (o) => whole(o, V(0, .5, .9)));
  reg(O.conv, T.conv, (o) => whole(o, V(0, .9, .9)));
  reg(O.shed, [-2, -1], (o) => whole(o, V(0, 0, 0)));
  reg(O.stove, T.stove, (o) => whole(o, V(0, .1, 1.0)));
  reg(O.pipe, T.pipe, (o) => pieces(o, V(0, .5, .3), .3));
  reg(O.ribs, T.ribs, (o) => pieces(o, V(0, 2.6, 0), .5));
  reg(O.panels, T.panels, (o) => pieces(o, (i) => V(Math.sin(i / 12 * 2 * PI) * 1.4, 1.2, Math.cos(i / 12 * 2 * PI) * 1.4), .42));
  reg(O.hframe, T.hframe, (o) => whole(o, V(0, 0, 1.3)));
  reg(O.hatch, T.hatch, (o) => whole(o, V(-.6, .1, 1.1)));
  reg(O.chair, T.chair, (o) => whole(o, V(-.2, 1.6, .3), {fall: true}));
  reg(O.samovar, T.samovar, (o) => whole(o, V(.3, 1.5, .3), {fall: true}));
  reg(O.rug, T.rug, (o) => whole(o, V(0, .02, 1.6)));
  reg(O.garland, T.garland, (o) => whole(o, V(0, 1.2, 0)));
  reg(O.vent, T.vent, (o) => whole(o, V(.6, .1, .7), {turns: 1}));
  reg(O.grille, T.grille, (o) => whole(o, V(.7, 0, .5), {turns: 1}));
  reg(O.bends, T.bends, (o) => pieces(o, V(.5, .5, .5), .35));
  reg(O.heat, [T.heat, T.heat + .4], (o) => whole(o, V(.4, 0, .3)));
  reg(O.search, T.search, (o) => pieces(o, V(0, 1.2, 1.0), .35));
  reg(O.sensor, T.sensor, (o) => whole(o, V(.2, 1.1, .5), {fall: true}));
  reg(O.siren, T.siren, (o) => whole(o, V(0, 1.2, 0), {turns: 2}));
  const flagG = O.flag; const flag0 = flagG.position.clone();
  // ---- частицы
  const flake = new Pool(S, sph(1, 6), new THREE.MeshBasicMaterial({color: new THREE.Color(.85, .92, 1.15)}), 900), ball = new Pool(S, sph(1, 14), mat('#eef4ff', {roughness: .85}), 260, {shadow: true}), puff = new Pool(S, sph(1, 8), mat('#f4f8ff', {roughness: .9}), 420);
  const soft = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.35, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })(), basic = (c, o) => new THREE.MeshBasicMaterial({map: soft, color: new THREE.Color(...c), transparent: true, opacity: o, depthWrite: false, fog: false}), quad = new THREE.PlaneGeometry(2, 2);
  const mist = new Pool(S, quad, basic([.45, .55, .85], .10), 80, {order: 11}), steam = new Pool(S, quad, basic([.9, .93, 1], .24), 120, {order: 12}), spark = new Pool(S, quad, basic([9, 4.6, 1.2], 1), 260, {order: 13});
  [ball, puff].forEach((p) => Object.assign(p.m.material, {normalMap: snowMat().normalMap, roughness: .46, envMap: S.environment, envMapIntensity: 1.5, needsUpdate: true}));
  const starT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.translate(32, 32); for (let k = 0; k < 2; k++) { const g = x.createLinearGradient(-32, 0, 32, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(-32, 0); x.lineTo(0, -3.2); x.lineTo(32, 0); x.lineTo(0, 3.2); x.fill(); x.rotate(Math.PI / 2); } const r = x.createRadialGradient(0, 0, 0, 0, 0, 9); r.addColorStop(0, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(-9, -9, 18, 18); return new THREE.CanvasTexture(c); })();
  const glint = new Pool(S, quad, new THREE.MeshBasicMaterial({map: starT, color: new THREE.Color(7, 6.2, 5), transparent: true, depthWrite: false, fog: false}), 2200, {order: 14});   // искра на снегу
  const face = (p, x, y, z, s) => p.add(x, y, z, s, cam.rotation.x, cam.rotation.y, 0);
  const ctx = {S, cam, O, sem, pet, TS, TP, phone, scrM, scr, ball, puff, spark, ladder, barrow, bload, carrot, pdoor};
  const {SHOTS, shotAt} = makeShots(ctx);
  const update = (t) => {
    const Q = shotAt(t), {o, s, u} = Q; const morning = t >= T.morning, built = t >= T.clear;
    [flake, ball, puff, mist, steam, spark, glint].forEach((p) => p.start());
    // детали
    for (const [obj, [a, b]] of run) if (obj.userData.run) obj.userData.run(t, a, b); O.shed.visible = true;
    O.nail.visible = t > T.nail[0]; O.slot.visible = t > T.door[1] - .01 && t < T.nail[1]; O.slot.children[2].rotation.x = t > T.flap[0] && t < T.nail[0] ? .35 : -.9;
    O.slateTop.visible = t > T.cap; O.hazard.visible = t > T.steel[1] - .25;
    const scoopOn = t > T.scoop[0] && t < T.scoopOff + .5; O.scoop.visible = O.scoopBase.visible = scoopOn && !built; if (scoopOn) { const u2 = clamp((t - T.scoop[0]) / (T.scoop[1] - T.scoop[0])); const fl = (t0) => { const q = t - t0; return q < 0 || q > 1.1 ? 0 : q < .14 ? -ss(0, .14, q) : -(1 - ss(.35, 1.1, q)); }; const f = Math.min(fl(T.fling + .15), fl(T.fling + 1.25), fl(T.barrow + .7), fl(T.barrow + 2.3)); O.scoop.position.y = 1.66 + (1 - ease(u2)) * 1.4; O.scoop.rotation.x = .75 + f * 1.35; const gone = ss(T.scoopOff, T.scoopOff + .5, t); O.scoop.position.y += gone * 2.5; O.scoopBase.position.y = gone * 2.5; O.scoopSnow.visible = f > -.5; }
    O.conv.visible = t > T.conv[0] && !built; const belt = t > T.belt && !built; O.slats.forEach((q, i) => { q.visible = t > T.conv[1] && !built; const k = (i / O.slats.length + (belt ? (t - T.belt) * .22 : 0)) % 1; q.position.copy(O.convA).lerp(O.convB, k); }); O.gear.rotation.z = belt ? -(t - T.belt) * 4 : 0;
    const slide = ss(T.slide, T.slide + 1.0, t), grow = ss(T.pile[0], T.pile[1], t); O.pile.visible = t > T.pile[0] && !built; O.pile.scale.set(lerp(.25, 1, grow) * (1 + .55 * slide), lerp(.15, 1.08, grow) * (1 - .66 * slide), lerp(.25, 1, grow) * (1 + .4 * slide)); O.pile.position.set(2.85 - 1.15 * slide, 0, .45 + .95 * slide);
    O.stove.visible = t > T.stove[0] && !built; O.pipe.visible = t > T.pipe[0] && !built; O.frost.visible = t > T.frost && !built; O.frost.scale.setScalar(1); O.ice.visible = t > T.ice[0] && !built; { const k = ease((t - T.ice[0]) / (T.ice[1] - T.ice[0])); O.ice.scale.set(2.6 * k + .01, 1.9 * k + .01, 1); }
    const fire = O.stove.visible && t > T.stove[1]; O.fire.visible = fire; fireL.intensity = fire ? 3 + .6 * Math.sin(t * 17) : 0;
    const dome = built && t > T.ribs[0]; O.ribs.visible = dome; O.panels.visible = t > T.panels[0]; O.hframe.visible = t > T.hframe[0]; O.hatch.visible = t > T.hatch[0];
    O.wheel.rotation.z = -6 * ease((t - T.wheel) / .9) + (t > T.open ? 5 * ease((t - T.open) / .7) : 0); O.hatch.rotation.y = t > T.open + .6 ? -1.9 * ease((t - T.open - .6) / .8) : 0;
    for (const n of ['chair', 'samovar', 'rug', 'garland']) O[n].visible = t > T[n][0]; for (const n of ['vent', 'grille', 'bends', 'search', 'sensor', 'siren']) O[n].visible = t > T[n][0]; O.heat.visible = t > T.heat;
    { const k = clamp((t - T.flag[0]) / (T.flag[1] - T.flag[0])); flagG.visible = k > 0; flagG.position.set(flag0.x, flag0.y - 1.5 * (1 - ease(k)), flag0.z); const P = O.flagM.geometry.attributes.position, A = O.flag0; for (let i = 0; i < P.count; i++) { const x = A[i * 3] + .4; P.setZ(i, Math.sin(x * 9 - t * 6) * .05 * x); } P.needsUpdate = true; { const Q = O.flagB.geometry.attributes.position, n = Q.count; for (let i = 0; i < n; i++) { const x = A[i * 3] + .4; Q.setZ(i, -Math.sin((.8 - x) * 9 - t * 6) * .05 * (.8 - x)); } Q.needsUpdate = true; } }
    O.led.visible = fr(t * 2.2) < .5; O.sled.visible = true; carrot.visible = t > T.samovar[1]; O.earth.visible = morning; O.prints.forEach((p) => (p.visible = !morning));
    // свет: ночь -> утро
    O.skyU.day.value = morning ? 1 : 0; O.moon.visible = !morning; key.color.setRGB(1, morning ? .80 : .72, morning ? .60 : .42); key.intensity = morning ? 95 : 70; hemi.color.setRGB(morning ? .75 : .40, morning ? .78 : .56, 1); hemi.intensity = morning ? 1.0 : .85; moon.color.setRGB(morning ? 1 : .45, .66, morning ? .6 : 1); S.fog.color.setRGB(morning ? .55 : .040, morning ? .45 : .070, morning ? .55 : .170);
    domeL.intensity = dome && t > T.ribs[1] ? (morning ? 2 : 7 * ss(T.chair[0] - .5, T.garland[1], t) + 2) : 0; petL.intensity = 3.5;
    // герои и кадр
    Object.values(TS).forEach((q) => q !== TS.bsnow && (q.visible = false)); Object.values(TP).forEach((q) => q !== TP.bsnow && (q.visible = false)); phone.visible = false; phoneL.intensity = 0; ladder.visible = false; barrow.visible = false; pdoor.visible = true;
    sem.visible = pet.visible = true; sem.position.set(0, 0, 1.2); sem.rotation.y = 0; pet.position.set(0, 0, -1.5); pet.rotation.y = 0;
    o.act(t, s, u, Q.len);
    const c = o.cam(clamp(u), t); cam.position.set(...c[0]); cam.fov = c[2] || 50; cam.updateProjectionMatrix(); cam.up.set(0, 1, 0); cam.lookAt(...c[1]); cam.updateMatrixWorld();
    if (phone.visible) { const wp = phone.getWorldPosition(V()); phoneL.position.copy(wp).add(V(0, .05, .12).applyQuaternion(sem.quaternion)); phoneL.intensity = .5; }
    // снег идёт (под готовым куполом не падает), дымка у земли, пар из труб и самовара
    const under = t > T.panels[1];
    for (let i = 0; i < 900; i++) { const x = (rnd(i) - .5) * 15 + Math.sin(t * .7 + i) * .12, z = (rnd(i + 1) - .5) * 15 + .5, y = 5.2 - ((rnd(i + 2) * 5.2 + t * (.35 + .25 * rnd(i + 3))) % 5.2); if (under && Math.hypot(x - DC.x, y, z - DC.z) < DR + .05) continue; if ((morning && i % 4) || Math.hypot(x - cam.position.x, y - cam.position.y, z - cam.position.z) < .7) continue; flake.add(x, y, z, .007 + .011 * rnd(i + 4)); }
    for (let i = 0; i < 60; i++) { const x = (rnd(i + 30) - .5) * 14 + Math.sin(t * .15 + i) * .8, z = -3.2 - rnd(i + 31) * 8; face(mist, x, .25 + .2 * rnd(i), z, .8 + .7 * rnd(i + 5)); }
    for (const [j, c2] of O.chim.entries()) for (let i = 0; i < 14; i++) { const k = fr(t * .22 + i / 14 + j * .3); face(steam, c2.x + Math.sin(k * 5 + j) * .2 * k + k * .5, c2.y + k * 1.5, c2.z, (.07 + .28 * k) * (1 - k)); }
    if (O.samovar.visible && t > T.samovar[1]) for (let i = 0; i < 10; i++) { const k = fr(t * .5 + i / 10); face(steam, O.steamAt.x + Math.sin(k * 7 + i) * .03, O.steamAt.y + k * .55, O.steamAt.z, (.025 + .07 * k) * (1 - k)); }
    // искры на установке
    run.forEach(([obj, [a, b]], n) => { const q = t - b; if (q < 0 || q > .35 || !obj.visible) return; const p = obj.getWorldPosition(V()); if (['ribs', 'panels'].some((k) => O[k] === obj)) return; const h = obj.geometry ? 0 : 0; for (let i = 0; i < 16; i++) { const an = rnd(n * 20 + i) * 2 * PI, v = .5 + rnd(n + i * 3); puff.add(p.x + Math.cos(an) * v * q * 1.4, Math.max(.03, p.y * .2 + .1 + Math.sin(an) * v * q - q * q), p.z + .25 + h, .022 * (1 - q / .35)); } });
    { const LP = [[-3.1, -.3], [-3.6, 2.0], [.6, -3.4], [-1.0, 2.6], [.8, 1.6]]; for (let i = 0; i < 2200; i++) { let x, z; if (i % 2) { const c = LP[(i >> 1) % 5], a = rnd(i + 900) * 6.283, d = Math.sqrt(rnd(i + 901)) * 1.7; x = c[0] + Math.cos(a) * d; z = c[1] + Math.sin(a) * d; } else { x = (rnd(i + 900) - .5) * 11; z = (rnd(i + 901) - .5) * 12 + .8; } if (Math.abs(z) < .25 || (morning && Math.hypot(x - DC.x, z - DC.z) < DR)) continue; const k = Math.max(0, Math.sin(t * (1.4 + 2.2 * rnd(i + 902)) + i * 2.3)) ** 12; if (k > .1) face(glint, x, .03, z, (.022 + .026 * rnd(i + 903)) * k); } }
    [flake, ball, puff, mist, steam, spark, glint].forEach((p) => p.end());
    return {o, s, u, len: Q.len, t, ex: 1, sig: t > at('quicvpn') - .05 && t < at('пошло') + .9, hud: true};
  };
  return {r, prepare: async () => {}, update: (t) => { const st = update(t); r.info.reset(); post.render(S, cam, {t, ex: st.ex}); return st; }};
};
