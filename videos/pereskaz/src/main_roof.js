import {THREE, V, LIGHT, OUT, clamp, lerp, sm, rnd} from './core.js';
import {Figure, YUNA, YUKI, HANDS, HIP} from './body.js';
import {DASHA_H} from './head.js';
import {cv, basic, box, glow, blob, grad, lathe} from './kit.js';
const W = 1080, H = 1920;
/* Юно: розовые волосы без тёмных концов, глаза как у Даши из «Зонта» */
const YUNO = {...YUNA, head: {...DASHA_H, hair: '#f59ac0', hairSh: '#dca8ea', hi: '#fff0f6', ink: '#5a2446', tipCol: null,
	face: {...DASHA_H.face, i0: '#7a1250', i1: '#cc3a86', i2: '#f47ab4', i3: '#ffd6ea', glow: 'rgba(255,220,240,.95)', pup: '#3a0828', ink: '#3a1430', brow: '#b85a86', freck: false}}};
const YK = {...YUKI, top: '#4f79b4', cuffC: '#41679e', drk: '#2f4d7c', topSh: '#b4b0ea', inkC: '#1c2440', pocket: '#456cA4', stitch: '#7fa4d8', head: {...YUKI.head, face: {...YUKI.head.face, scar: false, i0: '#123a66', i1: '#2b72b4', i2: '#62b2e6', i3: '#ccf0ff'}}};
const r = new THREE.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true}); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setSize(W, H); r.autoClear = false;
const far = new THREE.Scene(), roof = new THREE.Scene(), chS = new THREE.Scene(), near = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(30, W / H, 0.5, 6000);
/* ===== sky ===== */
const skyT = cv(2048, 2048, (c, w, h) => {
	c.fillStyle = grad(c, 0, 0, 0, h, [[0, '#0e1444'], [0.42, '#1f2468'], [0.55, '#40388c'], [0.64, '#8a4e9e'], [0.71, '#e0708e'], [0.76, '#ffa878'], [0.8, '#ffd694'], [1, '#ffd694']]); c.fillRect(0, 0, w, h);
	for (let i = 0; i < 260; i++) { const y = Math.pow(rnd(i + 5), 1.5) * h * 0.5; c.globalAlpha = (0.3 + 0.7 * rnd(i + 9)) * (1 - y / (h * 0.55)); c.fillStyle = '#fff'; c.beginPath(); c.arc(rnd(i) * w, y, 1 + 2 * rnd(i + 3), 0, 7); c.fill(); } c.globalAlpha = 1;
	// painted clouds: dark body, lit lower edge
	for (let k = 0; k < 15; k++) { const y0 = h * (0.52 + 0.2 * rnd(k + 70)), x0 = rnd(k + 20) * w, L = 160 + 300 * rnd(k + 33); for (const [dy, col, s] of [[16, '#ffb08c', 1], [6, '#e07aa4', 1], [0, '#7a509c', 0.96]]) { c.fillStyle = col; c.globalAlpha = 0.75; for (let j = 0; j < 26; j++) { const q = (j / 25) * 2 - 1, R = (12 + 38 * rnd(k * 40 + j)) * (1 - q * q * 0.85) * s; c.beginPath(); c.ellipse(x0 + q * L, y0 + dy - R * 0.35, R * 1.9, R, 0, 0, 7); c.fill(); } } } c.globalAlpha = 1;
});
const sky = new THREE.Mesh(new THREE.CylinderGeometry(2600, 2600, 5200, 48, 1, true), basic({map: skyT, side: THREE.BackSide})); sky.position.y = 1150; skyT.wrapS = THREE.RepeatWrapping; skyT.repeat.x = 3; far.add(sky);
/* moon */
{ const m = new THREE.Mesh(new THREE.CircleGeometry(150, 64), basic({map: cv(512, 512, (c) => { c.fillStyle = grad(c, 0, 0, 512, 512, [[0, '#f4d8c4'], [1, '#f2ccb8']]); c.fillRect(0, 0, 512, 512); c.fillStyle = 'rgba(226,170,160,.45)'; for (const [x, y, q] of [[170, 190, 60], [300, 140, 34], [330, 310, 76], [200, 350, 40], [400, 210, 26]]) { c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); } })})); m.position.set(-250, 640, -2000); far.add(m); glow(far, '#ffd6e0', [-250, 640, -2010], 900, 0.28); }
/* ===== city ===== */
const WT = [0, 1, 2, 3].map((k) => cv(512, 1024, (c, w, h) => {
	c.fillStyle = ['#33306a', '#3c3474', '#2b2c62', '#46387a'][k]; c.fillRect(0, 0, w, h); const nx = [8, 6, 10, 7][k], ny = [26, 20, 32, 24][k];
	for (let j = 0; j < ny; j++) { c.fillStyle = 'rgba(16,14,48,.35)'; c.fillRect(0, ((j + 0.92) / ny) * h, w, 4); for (let i = 0; i < nx; i++) { const q = rnd(k * 997 + j * 31 + i), x = ((i + 0.18) / nx) * w, y = ((j + 0.2) / ny) * h, ww = (w / nx) * 0.64, hh = (h / ny) * 0.55; c.fillStyle = q > 0.62 ? ['#ffdf9a', '#ffc878', '#fff0c8', '#ffb0a0', '#a8e4ff'][Math.floor(q * 97) % 5] : '#25245a'; c.fillRect(x, y, ww, hh); if (q > 0.62) { c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x, y, ww, hh * 0.3); c.fillStyle = 'rgba(120,60,60,.35)'; c.fillRect(x + ww * 0.46, y, 3, hh); } } }
}));
const mixC = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
const bld = (x, z, w, d, top, sd) => { const hz = clamp((-z - 150) / 1100), T = WT[sd % 4], g = new THREE.BoxGeometry(w, 900, d), tint = mixC('#ffffff', '#ffb8c0', hz * 0.6), mk = (kx, dk) => { const t = T.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(kx / 52, 900 / 118); t.needsUpdate = true; return basic({map: t, color: mixC(tint, '#5a4a98', dk)}); };
	const m = new THREE.Mesh(g, [mk(d, 0.1), mk(d, 0.45), basic({color: '#584a8c'}), basic({color: '#000'}), mk(w, 0), mk(w, 0)]); m.position.set(x, top - 450, z); far.add(m);
	const e = new THREE.Mesh(new THREE.BoxGeometry(w + 3, 4, d + 3), basic({color: mixC('#6a559e', '#ff9a90', 0.25 + hz * 0.4)})); e.position.set(x, top, z); far.add(e);
	if (rnd(sd + 4) > 0.5) { const a = new THREE.Mesh(new THREE.BoxGeometry(1.4, 46, 1.4), basic({color: '#3a3070'})); a.position.set(x + w * 0.2, top + 22, z); far.add(a); glow(far, '#ff5a5a', [x + w * 0.2, top + 46, z + 1], 26, 0.95); } };
for (let i = 0; i < 30; i++) bld((i - 15) * 78 + 30 * rnd(i), -1150 - 200 * rnd(i + 8), 70 + 34 * rnd(i + 2), 60, 60 + 190 * rnd(i + 11), i);
for (let i = 0; i < 18; i++) bld((i - 9) * 74 + 26 * rnd(i + 40), -620 - 120 * rnd(i + 48), 60 + 22 * rnd(i + 42), 60, -20 + 130 * rnd(i + 51), i + 7);
for (const [x, z, w, t, s] of [[-150, -330, 90, 40, 2], [-40, -400, 74, -10, 5], [58, -370, 80, 62, 8], [160, -320, 84, 20, 11], [-250, -300, 80, 84, 14], [260, -330, 90, 70, 15]]) bld(x, z, w, 70, t, s);
/* haze between the buildings, neon sign */
for (const [y, z, o] of [[-60, -560, 0.55], [-30, -1000, 0.6], [-120, -290, 0.5]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3400, 330), basic({map: cv(8, 256, (c) => { c.fillStyle = grad(c, 0, 0, 0, 256, [[0, 'rgba(255,150,150,0)'], [0.55, 'rgba(255,150,160,.9)'], [1, 'rgba(210,110,180,1)']]); c.fillRect(0, 0, 8, 256); }), transparent: true, opacity: o, depthWrite: false})); m.position.set(0, y, z); far.add(m); }
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(16, 52), basic({map: cv(160, 520, (c) => { c.fillStyle = '#c22a68'; c.fillRect(0, 0, 160, 520); c.strokeStyle = '#ffd0e4'; c.lineWidth = 10; c.strokeRect(12, 12, 136, 496); c.fillStyle = '#fff4fa'; c.font = '900 104px Inter, sans-serif'; c.textAlign = 'center'; ['1', '9', '4', '0'].forEach((q, i) => c.fillText(q, 80, 122 + i * 116)); })})); m.position.set(70, 26, -334); far.add(m); glow(far, '#ff5a9c', [70, 26, -332], 110, 0.6); }
/* ===== roof ===== */
{ const f = new THREE.Mesh(new THREE.PlaneGeometry(130, 90), basic({map: cv(2048, 1400, (c, w, h) => {
	c.fillStyle = '#4b4684'; c.fillRect(0, 0, w, h); const n = 13, m = 9; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = (i / n) * w, y = (j / m) * h, q = rnd(i * 17 + j); c.fillStyle = `rgba(${q > 0.5 ? '130,110,190' : '34,30,84'},${0.12 + 0.18 * rnd(i + j * 9)})`; c.fillRect(x, y, w / n, h / m); c.strokeStyle = '#2c295c'; c.lineWidth = 6; c.strokeRect(x, y, w / n, h / m); c.strokeStyle = 'rgba(190,150,220,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 6, y + h / m - 6); c.lineTo(x + 6, y + 6); c.lineTo(x + w / n - 6, y + 6); c.stroke(); }
	// puddles hold the sunset
	for (const [x, y, a, b] of [[700, 560, 210, 60], [1330, 700, 260, 74], [1010, 940, 330, 70], [420, 860, 150, 44], [1620, 480, 170, 40]]) { c.fillStyle = grad(c, 0, y - b, 0, y + b, [[0, '#ffa888'], [0.5, '#c0689c'], [1, '#5a4a9c']]); c.beginPath(); for (let i = 0; i <= 40; i++) { const q = (i / 40) * 6.283, k = 1 + 0.1 * Math.sin(q * 3 + x) + 0.06 * Math.sin(q * 5); c.lineTo(x + Math.cos(q) * a * k, y + Math.sin(q) * b * k); } c.fill(); c.strokeStyle = '#ffe0d0'; c.lineWidth = 3; c.stroke(); }
}), side: THREE.DoubleSide})); f.rotation.x = -Math.PI / 2; f.position.z = 8; roof.add(f); }
const wallC = {color: '#6c62a8', sh: '#b8a8e8'}, met = {color: '#8f8cc4', sh: '#b0a4e4', spec: 0.3};
for (const x of [-52, -26, 0, 26, 52]) box(roof, 25.9, 3.2, 1.6, wallC, [x, 0, -34], {line: '#2a2458', r: 0.1});
for (let x = -64; x <= 64; x += 4) box(roof, 0.34, 9.6, 0.34, met, [x, 3.2, -34], {line: '#2a2458', r: 0.05});
for (const y of [5.4, 7.6, 9.8, 12.4]) box(roof, 130, 0.3, 0.3, met, [0, y, -34], {line: '#2a2458', r: 0.05});
// stairwell hut with an open lit door, air units, water tank on legs
{ box(roof, 17, 23, 13, wallC, [31, 0, -25], {line: '#2a2458'}); box(roof, 19, 1.2, 15, {color: '#8478bc', sh: '#b8a8e8'}, [31, 23, -25], {line: '#2a2458'}); box(roof, 8, 17, 0.3, '#3a3268', [27.5, 0, -18.5], {line: '#2a2458'}); const d = new THREE.Mesh(new THREE.PlaneGeometry(7, 16), basic({map: cv(256, 512, (c) => { c.fillStyle = grad(c, 0, 0, 0, 512, [[0, '#fff4cc'], [1, '#ffbe78']]); c.fillRect(0, 0, 256, 512); c.fillStyle = 'rgba(200,110,70,.55)'; for (let i = 0; i < 8; i++) c.fillRect(0, 280 + i * 30, 256, 6); })})); d.position.set(27.5, 8.2, -18.3); roof.add(d); glow(roof, '#ffb868', [27.5, 9, -17.5], 34, 0.55);
	box(roof, 0.3, 16, 7, '#7a70b4', [23.4, 0, -15], {line: '#2a2458', rot: [0, 0.35, 0]}); glow(roof, '#ff7a6a', [27.5, 19.4, -18], 6, 1); }
const unit = (x, z, s) => { box(roof, 7 * s, 5.4 * s, 4 * s, met, [x, 0.6, z], {line: '#2a2458', r: 0.2}); const q = new THREE.Mesh(new THREE.CircleGeometry(2 * s, 40), basic({map: cv(256, 256, (c) => { c.fillStyle = '#3a3470'; c.fillRect(0, 0, 256, 256); c.translate(128, 128); c.fillStyle = '#6a62a4'; for (let i = 0; i < 5; i++) { c.rotate(1.2566); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(60, -40, 104, 10); c.quadraticCurveTo(60, 20, 0, 0); c.fill(); } c.strokeStyle = '#a8a0dc'; c.lineWidth = 5; for (let i = 1; i < 5; i++) { c.beginPath(); c.arc(0, 0, i * 28, 0, 7); c.stroke(); } })})); q.position.set(x - 0.8 * s, 0.6 + 2.7 * s, z + 2.02 * s); roof.add(q); };
unit(-13, -25, 1); unit(-22, -24, 1); unit(8.6, -27, 0.85);
{ const t = new THREE.Group(); roof.add(t); t.position.set(-29, 0, -26); for (const [x, z] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) box(t, 0.8, 12, 0.8, met, [x, 0, z], {line: '#2a2458'}); lathe(t, [[0, 0], [6.4, 0], [6.4, 12], [6.7, 12.2], [6.7, 12.8], [0, 16]], {color: '#9a7cb8', sh: '#b0a0e4'}, [0, 12, 0], {line: '#2a2458'}); }
/* foreground: out-of-focus railing corner */

/* ===== people ===== */
const A = new Figure(YUNO, chS), B = new Figure(YK, chS);
blob(roof, 8, 5, [-1.7, 0.03, 1.4], 0.55); blob(roof, 8, 5, [2.6, 0.03, -2.6], 0.55);
const phone = (col) => { const g = new THREE.Group(); chS.add(g); box(g, 0.86, 1.74, 0.13, {color: col, sh: '#b0a4e4', spec: 0.5}, [0, -0.87, 0], {line: '#2a1c40', lw: 0.8, r: 0.06}); box(g, 0.26, 0.26, 0.05, '#2a2440', [-0.22, 0.5, -0.07], {line: null, r: 0.03}); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.6), basic({map: cv(256, 540, (c, w, h) => { c.fillStyle = grad(c, 0, 0, 0, h, [[0, '#e8fbff'], [1, '#a4e0ff']]); c.fillRect(0, 0, w, h); c.fillStyle = '#ff4a7c'; c.fillRect(20, 40, 216, 70); c.fillStyle = '#5a86b8'; for (let i = 0; i < 8; i++) c.fillRect(24, 150 + i * 44, 130 + 70 * rnd(i), 16); })})); s.position.z = 0.075; g.add(s); g.gl = glow(g, '#8fe0ff', [0, 0.1, 0.5], 2.6, 0.22); return g; };
const pA = phone('#ff7ab0'), pB = phone('#f4f2fa');
const hold = (f, i, ph, up) => { const h = f.hands[i], {d, n} = h.F; const c = h.at(0.62, 0.04, 0.27), N = V(...n), U = V(...up).normalize(); U.addScaledVector(N, -U.dot(N)).normalize(); const X = U.clone().cross(N); ph.matrixAutoUpdate = false; ph.matrix.makeBasis(X, U, N).setPosition(...c).multiply(new THREE.Matrix4().makeTranslation(0, 0.28, 0)); ph.matrixWorldNeedsUpdate = true; };
const nz = (t, s) => Math.sin(t * 1.3 + s) * 0.5 + Math.sin(t * 2.7 + s * 2.1) * 0.3;
const poseA = (t) => { const C = YUNO; return {pos: [-1.75, 0, 1.4], yaw: 0.42, lean: 0.03, side: 0.02 * nz(t, 1), twist: -0.12, breathe: 0.3 * Math.sin(t * 2), feet: [{at: [1.0, 0.42, -0.7], yaw: 0.35}, {at: [-0.7, 0.42, 0.75], yaw: -0.1}],
	head: {yaw: -0.36 + 0.03 * nz(t, 3), pitch: 0.05 + 0.02 * nz(t, 5), roll: -0.05}, face: {t, open: 0.92 * (Math.abs(t - 2.4) < 0.07 ? 0.1 : 1), lx: -0.05, ly: 0, wet: 0.7, browTilt: -0.95, browUp: -0.25, lip: 0.15, mouth: 0, blush: 0.25},
	hands: [{at: [C.shX + 3.1, C.shY - 2.75, 0.35], d: [0.72, -0.62, 0.12], n: [-0.45, -0.35, -0.8], shape: HANDS.open, pole: [0.2, -0.6, -1]}, {at: [-1.12, C.shY - 1.35, 2.15], d: [0.35, 0.9, -0.1], n: [0.3, 0.12, -0.95], shape: HANDS.hold, pole: [-0.9, -1.1, -0.2]}]}; };
const poseB = (t) => { const C = YK; return {pos: [2.75, 0, -2.6], yaw: -0.3, lean: -0.03, side: 0.02 * nz(t, 8), breathe: 0.6 * Math.sin(t * 2.6), feet: [{at: [0.85, 0.42, -0.4], yaw: 0.2}, {at: [-0.72, 0.42, 0.35], yaw: -0.15}],
	head: {yaw: 0.02 + 0.03 * nz(t, 11), pitch: 0.05 + 0.02 * nz(t, 13), roll: 0.05}, face: {t, open: 1.15 * (Math.abs(t - 1.3) < 0.07 ? 0.1 : 1), iris: 0.78, lx: -0.25, ly: 0.05, wet: 0.5, browTilt: 0.8, browUp: 0.7, lip: -0.75, mouth: 0.42, blush: 0},
	hands: [{at: [1.0, C.shY - 1.35, 2.2], d: [-0.35, 0.9, -0.1], n: [-0.3, 0.12, -0.95], shape: HANDS.hold, pole: [0.9, -1.1, -0.2]}, {at: [-C.shX - 0.6, C.shY - 4.75, 0.7], d: [0.02, -1, 0.15], n: [1, 0, -0.15], shape: HANDS.half, pole: [-0.6, -0.3, -1]}]}; };
const wind = (t) => { const g = 0.75 + 0.35 * Math.sin(t * 1.1) + 0.2 * Math.sin(t * 2.9); return [38 * g, 9 * g, -13 * g]; };
/* ===== frame ===== */
const mk = (k = 1) => { const c = document.createElement('canvas'); c.width = W / k; c.height = H / k; return [c, c.getContext('2d')]; };
const [out, X] = mk(), [mid, M] = mk(), [lo, L] = mk(4), [ch, Cx] = mk();
let last = -1; window.OPT = {};
window.frame = (f) => {
	const t = f / 30, st = (tt) => { const w = wind(tt); for (const [F, p] of [[A, poseA(tt)], [B, poseB(tt)]]) for (let k = 0; k < 3; k++) F.sim(p, 1 / 90, w, tt + k / 90); };
	if (f !== last + 1) { A.head.reset(); B.head.reset(); for (let k = -45; k < 0; k++) st(t + k / 30); } st(t); last = f;
	A.set(poseA(t), t); B.set(poseB(t), t); hold(A, 1, pA, [0.12, 1, 0.1]); hold(B, 0, pB, [-0.12, 1, 0.1]);
	const o = window.OPT, u = sm(0, 5, t), az = o.az ?? lerp(-0.2, 0.1, u), ds = o.ds ?? lerp(35, 28.5, u), el = o.el ?? lerp(-0.13, -0.08, u), tg = o.tg ?? [0.45, lerp(11.6, 12.0, u), 0];
	cam.fov = o.fov ?? 30; cam.position.set(tg[0] + Math.sin(az) * ds, tg[1] + Math.sin(el) * ds, tg[2] + Math.cos(az) * ds); cam.lookAt(...tg); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
	LIGHT.uKey.value.set(-0.9, 0.62, 0.55).normalize(); LIGHT.uKeyCol.value.set(1.0, 0.95, 0.98); LIGHT.uShade.value.set(0.56, 0.48, 0.82); LIGHT.uRimDir.value.set(0.75, 0.3, -0.65).normalize(); LIGHT.uRimCol.value.set(1, 0.66, 0.42); LIGHT.uRimK.value = 1; LIGHT.uTime.value = t; OUT.uW.value = 0.0017;
	const grab = (s, bg) => { r.setClearColor(bg ?? 0, bg === undefined ? 0 : 1); r.clear(); r.render(s, cam); };
	grab(far, 0x2f2f7c); M.filter = 'blur(5px) saturate(1.12)'; M.drawImage(r.domElement, -16, -28, W + 32, H + 56); M.filter = 'none';
	grab(roof); M.filter = 'blur(2.2px)'; M.drawImage(r.domElement, -16, -28, W + 32, H + 56); M.filter = 'none';
	// petals / dust behind
	const dust = (c, a, b) => { for (let i = a; i < b; i++) { const z = lerp(-18, 16, rnd(i + 300)), x = ((rnd(i) * 40 + t * (5 + 5 * rnd(i + 9))) % 40) - 20, y = 3 + ((rnd(i + 60) * 20 + Math.sin(t * 2 + i) * 0.8 + 40 - t * 1.1) % 20), p = V(x, y, z).project(cam); if (Math.abs(p.x) > 1.1) continue; const d = cam.position.distanceTo(V(x, y, z)), s = 300 / d * (0.5 + 0.7 * rnd(i + 2)); c.save(); c.translate((p.x * 0.5 + 0.5) * W, (0.5 - p.y * 0.5) * H); c.rotate(t * 3 + i); c.fillStyle = i % 3 ? '#ffb4d2' : '#ffe2ee'; c.globalAlpha = d < 18 ? 0.55 : 0.9; if (d < 18) c.filter = 'blur(5px)'; c.beginPath(); c.ellipse(0, 0, s, s * 0.5 * (0.4 + 0.6 * Math.abs(Math.sin(t * 4 + i))), 0, 0, 7); c.fill(); c.restore(); } };
	dust(M, 0, 26);
	grab(chS); Cx.clearRect(0, 0, W, H); Cx.drawImage(r.domElement, 0, 0);
	// warm wrap of the city light on the silhouettes
	M.save(); M.globalAlpha = 0.3; M.filter = 'blur(14px) brightness(1.5) saturate(1.3)'; M.drawImage(ch, 0, 0); M.restore();
	// blue light of the screens on the figures only
	Cx.globalCompositeOperation = 'source-atop'; for (const [p, R, k] of [[pA, 430, 0.2], [pB, 400, 0.22]]) { const v = V(0, 0.2, 0.4).applyMatrix4(p.matrix).project(cam), x = (v.x * 0.5 + 0.5) * W, y = (0.5 - v.y * 0.5) * H, g = Cx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(130,226,255,${k})`); g.addColorStop(0.5, `rgba(130,210,255,${k * 0.35})`); g.addColorStop(1, 'rgba(130,200,255,0)'); Cx.fillStyle = g; Cx.fillRect(0, 0, W, H); } Cx.globalCompositeOperation = 'source-over';
	M.drawImage(ch, 0, 0); dust(M, 26, 40);
	grab(near); M.filter = 'blur(14px)'; M.drawImage(r.domElement, 0, 0); M.filter = 'none';
	L.filter = 'brightness(1.05) contrast(1.8)'; L.drawImage(mid, 0, 0, W / 4, H / 4); L.filter = 'none';
	X.globalCompositeOperation = 'source-over'; X.filter = 'contrast(1.07) saturate(1.08)'; X.drawImage(mid, 0, 0); X.filter = 'none'; X.globalCompositeOperation = 'screen'; X.globalAlpha = 0.27; X.filter = 'blur(26px)'; X.drawImage(lo, 0, 0, W, H); X.filter = 'none'; X.globalAlpha = 1;
	const g = X.createRadialGradient(W * 0.95, H * 0.55, 0, W * 0.95, H * 0.55, 1200); g.addColorStop(0, 'rgba(255,140,100,.26)'); g.addColorStop(1, 'rgba(255,140,110,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H); X.globalCompositeOperation = 'source-over';
	return out.toDataURL('image/jpeg', 0.95);
};
window.ready = true;
