import {THREE, V, LIGHT, OUT, clamp, lerp, sm, rnd, curve} from './core.js';
import {Figure, DASHA, TIM, HANDS, mixHand} from './body.js';
import {makeWorld, makeGround, Umbrella} from './world.js';
const W = 1080, H = 1920, SS = window.SS ?? 1;
const r = new THREE.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true}); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setPixelRatio(SS); r.setSize(W, H); r.autoClear = false;
const bgS = new THREE.Scene(), chS = new THREE.Scene(), root = new THREE.Group(); bgS.add(root); makeWorld(root); const ground = makeGround();
const chR = new THREE.Group(); chS.add(chR);
const D = new Figure(DASHA, chR), T = new Figure(TIM, chR), U = new Umbrella(chR);
const cam = new THREE.PerspectiveCamera(26, W / H, 0.5, 4000);
const out = document.createElement('canvas'); out.width = W; out.height = H; const X = out.getContext('2d');
const mid = document.createElement('canvas'); mid.width = W; mid.height = H; const Mx = mid.getContext('2d');
const lo = document.createElement('canvas'); lo.width = W / 4; lo.height = H / 4; const Lx = lo.getContext('2d');
document.body.style.margin = 0; document.body.appendChild(out);
const key = (ks) => { const c = curve(ks); return c; };
const nz = (t, s) => Math.sin(t * 1.3 + s) * 0.5 + Math.sin(t * 2.7 + s * 2.1) * 0.3 + Math.sin(t * 5.1 + s * 3.7) * 0.12;
/** soft overshoot 0→1 */
const back = (t, a, b, k = 1.4) => { const x = clamp((t - a) / (b - a)); if (x <= 0) return 0; const q = x - 1; return 1 + (k + 1) * q * q * q + k * q * q; };
const blink = (t, at) => { let v = 1; for (const a of at) { const x = (t - a) / 0.2; if (x > 0 && x < 1) v = Math.min(v, x < 0.35 ? 1 - x / 0.35 : (x - 0.35) / 0.65); } return v; };
/** speech-like mouth */
const talk = (t, a, b) => (t < a || t > b ? 0 : (0.25 + 0.55 * Math.abs(Math.sin(t * 9.3)) * (0.6 + 0.4 * Math.sin(t * 5.1 + 1))) * sm(a, a + 0.08, t) * (1 - sm(b - 0.1, b, t)));

/* umbrella: where the hand is, tilt */
const umbM = (p, tx, tz) => new THREE.Matrix4().makeTranslation(...p).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(tx, 0.4, tz)));
const DOWN = (s, C, k = 0) => ({at: [s * (C.shX + 0.55), C.shY - (C.up + C.fore) * 0.93 + k, 0.55], d: [s * -0.05, -1, 0.12], n: [-s, 0, -0.15], shape: HANDS.relax, pole: [s * 0.6, -0.3, -1]});
const chestHands = (C, k, t) => [
	{at: [0.66, C.shY - 1.75 + 0.04 * Math.sin(t * 2.1), 1.95], d: [-0.5, 0.84, 0.16], n: [-0.2, -0.1, -1], shape: HANDS.half, pole: [1, -1.1, -0.2]},
	{...DOWN(-1, C), at: [-(C.shX + 0.75), C.shY - (C.up + C.fore) * 0.9, 0.75 + 0.05 * Math.sin(t * 1.3)], shape: k > 0.5 ? HANDS.fist2 : HANDS.relax}];

/* ===== shots ===== */
const S1 = {a: 0, b: 4.2}, S2 = {a: 4.2, b: 10.6}, S3 = {a: 10.6, b: 14.2};
export const DUR = 14.2; const EC = [2.42, 3.12]; // extreme close-up of the eyes
const shotOf = (t) => (t < S1.b ? 0 : t < S2.b ? 1 : 2);
const state = (t, si) => {
	const w0 = 0.6 + 0.4 * Math.sin(t * 0.9);
	if (si === 0) {
		const u = sm(1.75, 2.5, t), up = back(t, 2.5, 3.25, 1.1), wide = back(t, 2.6, 2.86, 2.2);
		const d = {pos: [0, 0, 0], yaw: 0.12 + 0.12 * up, lean: 0.05 - 0.05 * up, side: 0.01 * Math.sin(t * 1.2), wind: w0, breathe: up * 0.8 - 1.2 * Math.exp(-Math.pow((t - 1.1) / 0.35, 2)),
			head: {yaw: -0.16 + 0.62 * up + 0.02 * nz(t, 1), pitch: 0.24 - 0.46 * up + 0.015 * nz(t, 4), roll: 0.07 - 0.13 * up},
			face: {t, open: (0.52 + 0.54 * wide) * blink(t, [0.75, 1.95]), lx: lerp(-0.35, 0.75, sm(2.52, 2.66, t)), ly: lerp(0.75, -0.55, sm(2.52, 2.66, t)), iris: 1 - 0.1 * wide, wet: 0.8, browTilt: 0.95 - 0.5 * up, browUp: 0.1 + 0.9 * up, lip: lerp(-0.7, 0.1, up), mouth: 0.34 * sm(2.7, 2.9, t), blush: 0.15 + 0.35 * sm(3.2, 4, t), tear: t < 1.9 ? sm(0.5, 1.9, t) : 0},
			hands: chestHands(DASHA, 1, t)};
		const ux = lerp(13, 1.5, u) + 0.3 * Math.sin(clamp((t - 2.5) * 9, 0, 9)) * Math.exp(-(t - 2.5) * 5) * (t > 2.5 ? 1 : 0), hp = [ux, 11.6, 0.9];
		return {d, tm: {pos: [ux + 2.3, 0.1 * Math.abs(Math.sin(t * 6)) * (1 - u), 0.4], yaw: -1.35, lean: 0.06, side: 0, wind: w0, head: {yaw: 0.1, pitch: 0.15, roll: 0}, face: {t, open: 0.8, lx: 0, ly: 0.2, lip: 0.5, browTilt: 0.3, browUp: 0.2}, hands: null}, hp, tilt: [0.05, 0.16 - 0.12 * u + 0.05 * Math.exp(-(Math.max(0, t - 2.5)) * 4) * Math.sin(t * 11)], wind: [lerp(-16, -5, u) * w0, 0, -5]};
	}
	if (si === 1) {
		const q = t - S2.a, tk = talk(t, 5.6, 7.3), nod = 0.06 * Math.sin(q * 5.2) * sm(1.3, 1.6, q) * (1 - sm(3, 3.2, q));
		const gust = Math.exp(-Math.pow((q - 3.7) / 0.9, 2)), shy = sm(3.1, 3.7, q);
		const d = {pos: [-2.35, 0, 0], yaw: 1.42, lean: -0.02 + 0.03 * Math.sin(t * 1.1), side: 0.015 * nz(t, 2), wind: 0.4 + gust, breathe: 0.4 * Math.sin(t * 2),
			head: {yaw: 0.04 + 0.05 * nz(t, 1) + 0.22 * shy * (1 - sm(5.0, 5.5, q)), pitch: -0.2 + 0.02 * nz(t, 5) + 0.27 * shy * (1 - sm(5.0, 5.5, q)), roll: 0.03 * nz(t, 3) + 0.07 * sm(5, 5.6, q)},
			face: {t, open: lerp(1.0, 0.66, shy * (1 - sm(5.0, 5.4, q))) * blink(q, [0.9, 3.05, 4.9]), lx: 0.1 + 0.5 * shy * (1 - sm(4.9, 5.1, q)), ly: lerp(-0.35, 0.45, shy * (1 - sm(4.9, 5.1, q))), wet: 0.8, browTilt: 0.55, browUp: 0.35, lip: lerp(0.1, 0.8, sm(2.2, 3.4, q)), mouth: 0.22 * (1 - sm(0.6, 1.1, q)), blush: 0.4 + 0.6 * sm(1.8, 3.2, q)},
			hands: chestHands(DASHA, 1, t)};
		const hp = [0.25, 11.75 + 0.05 * Math.sin(t * 1.7), -0.95];
		const tm = {pos: [2.35, 0, 0], yaw: -1.5, lean: 0.06 + 0.015 * nz(t, 6), side: 0.015 * nz(t, 8), wind: 0.4 + gust, breathe: 0.4 * Math.sin(t * 1.8),
			head: {yaw: 0.03 * nz(t, 7), pitch: 0.2 + nod, roll: -0.05 + 0.02 * nz(t, 9)},
			face: {t, open: 0.92 * blink(q, [1.7, 4.0]), lx: 0, ly: 0.32, wet: 0.2, browTilt: 0.35, browUp: 0.25, lip: 0.75, mouth: tk, blush: 0.35 * sm(3.5, 4.5, q)}, hands: null};
		return {d, tm, hp, tilt: [0.03 + 0.03 * gust, 0.1 + 0.02 * nz(t, 11)], wind: [-9 * w0 - 34 * gust, 5 * gust, 7 * w0 + 20 * gust]};
	}
	const q = t - S3.a, sml = sm(0.7, 1.25, q), gust = Math.exp(-Math.pow((q - 1.9) / 0.7, 2));
	const d = {pos: [-2.35, 0, 0], yaw: 1.1, lean: 0.01, side: 0.02 * nz(t, 2), wind: 0.4 + gust, breathe: sml * 0.8,
		head: {yaw: 0.05 + 0.03 * nz(t, 1), pitch: -0.12 - 0.05 * sml + 0.05 * Math.sin(clamp((q - 0.9) * 9, 0, 6.28)), roll: 0.02 + 0.13 * back(q, 0.7, 1.4, 1.6)},
		face: {t, open: lerp(0.98, 0, sml), smile: sml > 0.02 ? 1 : 0, lx: 0.15, ly: -0.3, wet: 1, browTilt: 0.5, browUp: 0.35 + 0.45 * sml, lip: 0.6 + 0.4 * sml, mouth: Math.max(talk(q, 2.2, 2.9) * 0.9, 0.42 * sml * (1 - 0.2 * Math.sin(q * 4))), blush: 1},
		hands: chestHands(DASHA, 1, t)};
	const tm = {pos: [2.35, 0, 0], yaw: -1.5, lean: 0.06, side: 0, wind: 0.4 + gust, head: {yaw: 0, pitch: 0.2, roll: -0.05}, face: {t, open: 0.9, lx: 0, ly: 0.3, lip: 0.8, browTilt: 0.3, browUp: 0.2}, hands: null};
	return {d, tm, hp: [0.25, 11.75, -0.95], tilt: [0.03, 0.1], wind: [-7 * w0 - 24 * gust, 4 * gust, 6 * w0 + 12 * gust]};
};
/** Tim: right hand on the umbrella handle, left relaxed */
const timHands = (s) => {
	const B = T.matrices(s.tm).B, inv = new THREE.Matrix4().copy(B).invert(); const p = V(...s.hp).applyMatrix4(inv); const d = V(0.62, 0.12, 0.78).normalize();
	const n = V(0.75, 0.05, -0.62).normalize(); // the palm looks at the rod
	const at = p.clone().addScaledVector(d, -0.62).addScaledVector(n, -0.24);
	return [DOWN(1, TIM), {at: [at.x, at.y, at.z], d: [d.x, d.y, d.z], n: [n.x, n.y, n.z], shape: HANDS.grip, pole: [-0.7, -1, -0.3]}];
};
/* ===== camera: target, azimuth (0 = from +z), height angle, distance ===== */
const ORB = curve([[0, -0.75], [0.17, -0.2], [0.3, 1.0], [0.38, 2.15], [0.6, 3.05], [0.72, 4.1], [0.79, 5.15], [1, 5.82]]);
const camAt = (t, si) => {
	const j = 0.03; let tg, az, el, ds, fov = 26, roll = 0, blur = 6;
	if (si === 0) { const k = sm(0, 4.2, t), u = sm(2.2, 4.0, t); tg = [0.18 + 0.35 * u, 12.0 + 0.5 * u, 0.1]; az = lerp(-0.42, 0.1, k); el = lerp(0.1, -0.16, u); ds = lerp(17.5, 14.5, k) + 3.2 * u; roll = 0.03 * (1 - k); blur = 9; if (t >= EC[0] && t < EC[1]) { const e = V(0, -0.2, 0.75).applyMatrix4(D.M), q = (t - EC[0]) / (EC[1] - EC[0]); tg = [e.x, e.y, e.z]; ds = lerp(5.1, 4.5, sm(0, 1, q)); az = 0.12; el = -0.02; roll = 0.05; blur = 16; } }
	else if (si === 1) { const q = (t - S2.a) / (S2.b - S2.a), z = sm(0, 0.45, q); az = ORB(q); el = lerp(-0.1, 0.05, sm(0.1, 0.8, q)); ds = lerp(56, 30, z) - 3.5 * sm(0.5, 1, q); tg = [0, lerp(8.6, 12.75, z), 0]; roll = 0.05 * Math.sin(q * Math.PI); blur = lerp(3, 8, z); }
	else { const q = sm(0, 3.4, t - S3.a); az = lerp(0.62, 0.42, q); el = lerp(-0.03, 0.02, q); ds = lerp(17, 13.6, q); tg = [-1.75, 12.65, 0.2]; blur = 10; roll = -0.03; }
	const p = [tg[0] + Math.sin(az) * Math.cos(el) * ds, tg[1] + Math.sin(el) * ds, tg[2] + Math.cos(az) * Math.cos(el) * ds]; const h = ds * 0.0022;
	cam.fov = fov; cam.position.set(p[0] + h * nz(t * 1.1, 1), Math.max(0.8, p[1] + h * nz(t * 1.1, 5)), p[2]); cam.up.set(0, 1, 0); cam.lookAt(tg[0] + h * nz(t, 9), tg[1] + h * nz(t, 13), tg[2]); cam.rotateZ(roll); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
	return {tg, az, blur, ds};
};
/* rings on the wet asphalt */
const rings = (c, t, ds) => { if (ds < 24) return; const v = V(0, 0, 0), up = cam.position.y, ap = U.M.elements; for (let i = 0; i < 90; i++) { const per = 0.7 + 0.5 * rnd(i + 31), k = Math.floor(t / per + rnd(i)), ph = (t / per + rnd(i)) % 1, x = (rnd(i * 7 + k * 13) - 0.5) * 46, z = (rnd(i * 11 + k * 17) - 0.5) * 46; if (Math.hypot(x - ap[12], z - ap[14]) < 6) continue; v.set(x, 0, z); const dd = cam.position.distanceTo(v); if (dd < 8) continue; v.project(cam); if (v.z > 1) continue; const px = (H / 2) / Math.tan((cam.fov * Math.PI) / 360) / dd, rr = (0.15 + 1.1 * ph) * px; c.strokeStyle = `rgba(214,222,255,${0.6 * (1 - ph)})`; c.lineWidth = 2.2; for (const q of [1, 0.55]) { c.beginPath(); c.ellipse((v.x * 0.5 + 0.5) * W, (0.5 - v.y * 0.5) * H, rr * q, Math.max(0.6, (rr * q * up) / dd), 0, 0, 7); c.stroke(); } if (ph < 0.25) { c.beginPath(); c.moveTo((v.x * 0.5 + 0.5) * W, (0.5 - v.y * 0.5) * H); c.lineTo((v.x * 0.5 + 0.5) * W, (0.5 - v.y * 0.5) * H - px * 0.6 * (1 - ph * 3)); c.stroke(); } } };
/* ===== rain ===== */
const RN = 1500;
const drops = (t, s, tgD) => { // [x0,y0,x1,y1,depth]
	const o = [], ap = V(0, U.top, 0).applyMatrix4(U.M), v = V(0, 0, 0), sl = [s.wind[0] * 0.006, 0, s.wind[2] * 0.006];
	for (let i = 0; i < RN; i++) { const x = (rnd(i) - 0.5) * 70, z = (rnd(i + 5000) - 0.5) * 70, y = 36 - ((t * (62 + 16 * rnd(i + 99)) + rnd(i + 777) * 40) % 40); const px = x - sl[0] * (36 - y), pz = z - sl[2] * (36 - y);
		if (Math.hypot(px - ap.x, pz - ap.z) < 6.6 && y < ap.y) continue; const L = 1.5; v.set(px, y, pz).project(cam); if (v.z > 1 || Math.abs(v.x) > 1.2 || Math.abs(v.y) > 1.2) continue; const a = [(v.x * 0.5 + 0.5) * W, (0.5 - v.y * 0.5) * H]; const dd = cam.position.distanceTo(V(px, y, pz)); if (dd < 5) continue; v.set(px - sl[0] * L, y + L, pz - sl[2] * L).project(cam); o.push([a[0], a[1], (v.x * 0.5 + 0.5) * W, (0.5 - v.y * 0.5) * H, dd]); }
	// drips off the rim
	for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283, ph = (t * (0.9 + 0.5 * rnd(i)) + rnd(i + 50)) % 1, p = V(Math.cos(a) * 6.45, U.top - 2.5, Math.sin(a) * 6.45).applyMatrix4(U.M); p.y -= 26 * ph * ph; const q = p.clone(); q.y += 0.25 + 1.3 * ph; const dd = cam.position.distanceTo(p); p.project(cam); q.project(cam); if (p.z > 1) continue; o.push([(p.x * 0.5 + 0.5) * W, (0.5 - p.y * 0.5) * H, (q.x * 0.5 + 0.5) * W, (0.5 - q.y * 0.5) * H, dd, 1]); }
	return o;
};
const drawRain = (c, o) => { c.lineCap = 'round'; for (const [a, b, x, y, d, drip] of o) { c.strokeStyle = drip ? 'rgba(232,240,255,.9)' : `rgba(214,222,255,${clamp(13 / d, 0.2, 0.6)})`; c.lineWidth = clamp((drip ? 80 : 60) / d, 1.3, 5); c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); } };

let last = -1, lastS = -1, first = true;
const FPS = 30;
const prep = (t, si) => { const s = state(t, si); s.tm.hands = timHands(s); U.set(umbM(s.hp, s.tilt[0], s.tilt[1])); return s; };
window.frame = (f, get = true) => {
	const t = f / FPS, si = shotOf(t + 1e-6), sh = [S1, S2, S3][si];
	const step = (tt) => { const s = state(tt, si); for (const [F, p] of [[D, s.d], [T, s.tm]]) { F.sim(p, 1 / 90, s.wind, tt); F.sim(p, 1 / 90, s.wind, tt + 1 / 90); F.sim(p, 1 / 90, s.wind, tt + 2 / 90); } };
	if (si !== lastS || f !== last + 1) { D.head.reset(); T.head.reset(); const f0 = Math.round(sh.a * FPS); for (let k = -45; k < 0; k++) { step(sh.a); } for (let k = f0; k < f; k++) step(k / FPS); }
	step(t); last = f; lastS = si;
	const s = prep(t, si); D.set(s.d, t); T.set(s.tm, t);
	const c = camAt(t, si);
	// light: fixed in the world but leaning toward the camera, so faces never go fully dark
	const cd = V(cam.position.x - c.tg[0], 0, cam.position.z - c.tg[2]).normalize(), sd = V(cd.z, 0, -cd.x); LIGHT.uKey.value.copy(cd.clone().multiplyScalar(0.62).add(V(0.5, 0, 0.55).multiplyScalar(0.75)).add(sd.multiplyScalar(0.25)).add(V(0, 0.62, 0))).normalize();
	LIGHT.uRimDir.value.copy(cd.clone().multiplyScalar(-0.75).add(V(-0.35, 0.45, -0.3))).normalize();
	const cover = si === 0 ? sm(2.0, 2.6, t) : 1; LIGHT.uKeyCol.value.set(lerp(0.95, 1.0, cover), lerp(0.93, 0.965, cover), lerp(1.0, 0.95, cover)); LIGHT.uShade.value.set(lerp(0.6, 0.72, cover), lerp(0.58, 0.61, cover), lerp(0.84, 0.82, cover)); LIGHT.uRimCol.value.set(1, 0.8, 0.58); LIGHT.uRimK.value = 0.9; LIGHT.uTime.value = t;
	OUT.uW.value = 0.0017;
	// background + reflection
	r.setClearColor(0x3a3470, 1); r.clear(); root.scale.y = -1; r.render(bgS, cam); if (c.ds > 24) { chR.scale.y = -1; r.render(chS, cam); chR.scale.y = 1; } r.clearDepth(); r.render(ground, cam); r.clearDepth(); root.scale.y = 1; r.render(bgS, cam);
	const o = drops(t, s, c.ds);
	Mx.drawImage(r.domElement, 0, 0, W, H); Mx.filter = `blur(${c.blur}px) saturate(1.08)`; Mx.drawImage(r.domElement, 0, 0, W, H); Mx.filter = 'none';
	rings(Mx, t, c.ds); drawRain(Mx, o.filter((q) => q[4] >= c.ds));
	// characters
	r.setClearColor(0x000000, 0); r.clear(); r.render(chS, cam);
	// soft light wrap behind the figures, then the figures
	Mx.drawImage(r.domElement, 0, 0, W, H);
	drawRain(Mx, o.filter((q) => q[4] < c.ds));
	// bloom
	Lx.filter = 'brightness(1.05) contrast(1.9)'; Lx.drawImage(mid, 0, 0, W / 4, H / 4); Lx.filter = 'none';
	X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1; X.filter = 'contrast(1.1) saturate(1.06)'; X.drawImage(mid, 0, 0); X.filter = 'none';
	X.globalCompositeOperation = 'screen'; X.globalAlpha = 0.22; X.filter = 'blur(26px)'; X.drawImage(lo, 0, 0, W, H); X.filter = 'none'; X.globalAlpha = 1;
	// grade: warm light from one side, cool top, vignette
	let g = X.createRadialGradient(W * 0.95, H * 0.3, 0, W * 0.95, H * 0.3, 1300); g.addColorStop(0, 'rgba(255,170,110,.2)'); g.addColorStop(1, 'rgba(255,150,110,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
	X.globalCompositeOperation = 'multiply'; g = X.createRadialGradient(W / 2, H * 0.47, H * 0.3, W / 2, H * 0.47, H * 0.68); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, c.ds < 7 ? 'rgba(232,226,240,1)' : 'rgba(168,152,204,1)'); X.fillStyle = g; X.fillRect(0, 0, W, H); X.globalCompositeOperation = 'source-over';
	// white flash on the cut
	if (si > 0) { const q = 1 - (t - sh.a) / 0.16; if (q > 0) { X.fillStyle = `rgba(255,246,236,${0.75 * q})`; X.fillRect(0, 0, W, H); } }
	return get ? out.toDataURL('image/jpeg', 0.95) : null;
};
window.N = Math.round(DUR * FPS); window.ready = true;
