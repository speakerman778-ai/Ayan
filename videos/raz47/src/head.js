import {THREE, V, Grid, toon, ink, curve, clamp, lerp, sm, rnd, spline, nrm, cross, sub, add, dot, L3} from './core.js';
import {makeFace, FS_, FW, FY} from './face.js';

const D2 = Math.PI / 180;
/* ===== head surface: origin = middle of the head, face to +z, chin at y −1.13, crown 1.1 ===== */
const headShape = (boy) => {
	const w = curve(boy ? [[-1.16, 0.44], [-1.05, 0.53], [-0.9, 0.62], [-0.7, 0.685], [-0.5, 0.745], [-0.25, 0.81], [0.1, 0.86], [0.45, 0.84], [0.8, 0.66], [1.0, 0.42], [1.1, 0.001]] : [[-1.13, 0.4], [-1.05, 0.47], [-0.9, 0.575], [-0.7, 0.65], [-0.5, 0.72], [-0.25, 0.8], [0.1, 0.86], [0.45, 0.84], [0.8, 0.66], [1.0, 0.42], [1.1, 0.001]]);
	const zf = curve([[-1.16, 0.6], [-1.02, 0.7], [-0.86, 0.72], [-0.7, 0.755], [-0.45, 0.79], [-0.15, 0.775], [0.15, 0.82], [0.45, 0.78], [0.8, 0.58], [1.0, 0.36], [1.1, 0.001]]);
	const zb = curve([[-1.13, 0.3], [-0.6, 0.62], [-0.2, 0.86], [0.2, 0.98], [0.55, 0.92], [0.85, 0.66], [1.0, 0.42], [1.1, 0.001]]);
	const yb = curve(boy ? [[0, -1.16], [10, -1.155], [22, -1.1], [40, -0.98], [62, -0.78], [90, -0.54], [130, -0.5], [180, -0.48]] : [[0, -1.13], [10, -1.12], [22, -1.06], [40, -0.92], [62, -0.71], [90, -0.5], [130, -0.5], [180, -0.48]]);
	const nose = curve([[-0.62, 0], [-0.555, 0.03], [-0.5, 0.125], [-0.47, 0.125], [-0.35, 0.06], [-0.18, 0.012], [0, 0]]);
	const lips = curve([[-0.95, 0], [-0.84, 0.012], [-0.79, 0.03], [-0.755, 0.008], [-0.72, 0.034], [-0.66, 0.012], [-0.6, 0]]);
	return (az, k) => { // az −180..180, k 0 crown … 1 jaw line
		const y0 = yb(Math.abs(az)), y = lerp(1.1, y0, 1 - Math.pow(1 - k, 1) + 0) ;
		const a = az * D2, S = Math.sin(a), C = Math.cos(a);
		const pw = 0.9, x = w(y) * Math.sign(S) * Math.pow(Math.abs(S), pw);
		let z = C >= 0 ? zf(y) * Math.pow(C, 0.72) : -zb(y) * Math.pow(-C, 0.85);
		if (C > 0) { z += nose(y) * Math.exp(-Math.pow(x / 0.085, 2)) + lips(y) * Math.exp(-Math.pow(x / 0.13, 2)); z -= 0.035 * Math.exp(-Math.pow((Math.abs(x) - 0.36) / 0.2, 2) - Math.pow((y + 0.2) / 0.16, 2)); }
		return [x, y, z];
	};
};
const E0 = {rx: 1.0, ry: 1.17, rz: 1.02, cz: -0.08};
export const onSkull = (az, el, k = 1) => { const a = az * D2, e = el * D2; return [E0.rx * k * Math.cos(e) * Math.sin(a), E0.ry * k * Math.sin(e), E0.rz * k * Math.cos(e) * Math.cos(a) + E0.cz]; };

export const DASHA_H = {
	skin: '#ffe4d6', skinSh: '#eeb0a8', hair: '#9478c4', hairSh: '#d8c8ff', hi: '#efe0ff', ink: '#3b2348',
	face: {skin: '#ffe6d9', sh: '#f0bdb4', ex: 0.375, ey: -0.215, ew: 0.218, eu: 0.225, ed: 0.168, ir: 0.14, iasp: 1.36, by: 0.165, bt: 0.022, lash: 0.062, wing: true, my: 0.765, mw: 0.095,
		i0: '#3a2080', i1: '#6b46c8', i2: '#a07cf0', i3: '#e2c8ff', glow: 'rgba(246,214,255,.95)', pup: '#23104e', ink: '#2c1836', low: '#6a3a52', crease: '#c98478', brow: '#5b4488', nose: '#e79e94', mline: '#8e3d48', blush0: 0.2, freck: true},
};
export const TIM_H = {
	skin: '#fbdcc8', skinSh: '#e6a698', hair: '#8f5f3c', hairSh: '#ffd8d0', hi: '#f0c090', ink: '#33201c', boy: true,
	face: {skin: '#fddfcc', sh: '#e9b09e', ex: 0.37, ey: -0.215, ew: 0.205, eu: 0.17, ed: 0.128, ir: 0.118, iasp: 1.36, by: 0.13, bt: 0.034, lash: 0.05, wing: false, my: 0.775, mw: 0.105,
		i0: '#12305e', i1: '#2a66a8', i2: '#5aa6dc', i3: '#c4ecff', glow: 'rgba(206,244,255,.9)', pup: '#0c1c3c', ink: '#2a1a1c', low: '#7a4c42', crease: '#c48a74', brow: '#5f3c26', nose: '#dc947e', mline: '#8a4238', blush0: 0.06, freck: false},
};

export const YUNA_H = {
	skin: '#ffe6da', skinSh: '#eeb0a8', hair: '#f3a9c4', hairSh: '#e8c4ea', hi: '#fff0f4', tipCol: '#4a2c52', ink: '#4c2440',
	face: {skin: '#ffe8dc', sh: '#f2beb8', ex: 0.372, ey: -0.215, ew: 0.216, eu: 0.215, ed: 0.162, ir: 0.137, iasp: 1.36, by: 0.165, bt: 0.021, lash: 0.06, wing: true, my: 0.765, mw: 0.092,
		i0: '#0c4a5a', i1: '#1a8f9c', i2: '#48ccc8', i3: '#c8fff2', glow: 'rgba(214,255,246,.95)', pup: '#062c38', ink: '#32182c', low: '#7a4058', crease: '#d08c88', brow: '#b86a8a', nose: '#e79e94', mline: '#96404c', blush0: 0.18, freck: false},
};
export const YUKI_H = {
	skin: '#fbdfce', skinSh: '#e6a698', hair: '#5c4034', hairSh: '#e4c4d8', hi: '#c89a78', ink: '#241418', boy: true, messy: true,
	face: {skin: '#fde2d2', sh: '#e6b0a2', ex: 0.368, ey: -0.215, ew: 0.205, eu: 0.178, ed: 0.132, ir: 0.12, iasp: 1.36, by: 0.13, bt: 0.03, lash: 0.05, wing: false, my: 0.775, mw: 0.098,
		i0: '#24364e', i1: '#4c6a8a', i2: '#8aa8c0', i3: '#e0f0f8', glow: 'rgba(230,244,255,.9)', pup: '#101c2c', ink: '#22161a', low: '#7a4c46', crease: '#c48a7c', brow: '#432c24', nose: '#dc947e', mline: '#8a4238', blush0: 0.07, freck: false, scar: true},
};

/* ===== hair ===== */
const NP = 9;
/** lock: rest path in head space, width, thickness, tip sharpness */
const dashaLocks = () => {
	const A = [];
	const push = (o) => A.push({stiff: 1, th: 0.09, tip: 2.2, root: 0.4, ...o});
	// fringe: pointed wedges, longer at the temples
	[-56, -41, -27, -13, 1, 14, 28, 42, 57].forEach((az, i) => {
		const e = Math.abs(az), len = e > 50 ? -20 : e > 36 ? -5 : e < 5 ? -1 : (i % 2 ? 5 : 2);
		const P = []; for (let k = 0; k < NP; k++) { const q = k / (NP - 1), el = lerp(80, len, Math.pow(q, 0.82)); const p = onSkull(az * (0.72 + 0.28 * sm(0, 0.5, q)) + (i % 2 ? 1 : -1.4) * 3 * q * q, el, 1.035 + 0.05 * Math.sin(q * 3.1) - 0.045 * q * q); P.push(p); }
		push({P, w: i % 2 ? 0.36 : 0.42, tip: 1.7, stiff: 5, fr: true, th: 0.085});
	});
	// thin loose hairs between the wedges
	[-20, 8, 35, -48].forEach((az, i) => { const P = []; for (let k = 0; k < NP; k++) { const q = k / (NP - 1); P.push(onSkull(az + 7 * q * q * (i % 2 ? 1 : -1), lerp(66, [-2, 4, -3, -12][i], q), 1.08 + 0.03 * Math.sin(q * 3) - 0.02 * q)); } push({P, w: 0.1, tip: 1.3, stiff: 4, th: 0.04}); });
	// side locks in front of the ears, down over the chest
	for (const sd of [-1, 1]) [[66, 0.36, -2.7, 0.62, 0.62], [78, 0.4, -4.3, 0.7, 0.5], [88, 0.34, -3.6, 0.92, 0.3]].forEach(([az, w, y1, x1, z1], i) => {
		const P = [onSkull(sd * az * 0.8, 74, 1.03), onSkull(sd * az * 0.94, 46, 1.06), onSkull(sd * az, 14, 1.05), [sd * 0.93, -0.45, 0.36 - i * 0.2]];
		for (let k = 4; k < NP; k++) { const q = (k - 3) / (NP - 4); const y = lerp(-0.45, y1, q); P.push([sd * (lerp(0.93, x1, sm(0, 0.7, q)) + 0.06 * Math.sin(q * 5 + i)), y, lerp(0.36 - i * 0.2, z1 + 0.5, sm(0.22, 0.85, q))]); }
		push({P, w, tip: i === 1 ? 5 : 2.6, stiff: 1.1, th: 0.12});
	});
	// long back hair
	const N = 15;
	for (let n = 0; n < N; n++) {
		const az = lerp(-92, -268, n / (N - 1)), odd = n % 2, y1 = -6.0 - 0.7 * rnd(n + 3) - (odd ? 0.4 : 0), k0 = odd ? 1.045 : 1.02;
		const P = [onSkull(az, 78, k0), onSkull(az, 50, k0 + 0.02), onSkull(az, 22, k0 + 0.03), onSkull(az, 0, k0 + 0.04)];
		const a = az * D2, sx = Math.sin(a), cz = Math.cos(a);
		for (let k = 4; k < NP; k++) { const q = (k - 3) / (NP - 4); const y = lerp(0, y1, Math.pow(q, 1.15)); P.push([sx * lerp(1.05, 1.28, q) + 0.07 * Math.sin(q * 4 + n * 1.7), y, lerp(Math.min(-0.08, cz * 1.07 - 0.08), -1.18 + cz * 0.28 - (odd ? 0.1 : 0), sm(0, 0.6, q)) + 0.06 * Math.sin(q * 5 + n)]); }
		push({P, w: odd ? 0.52 : 0.62, tip: 4 + 3 * rnd(n), stiff: 0.75, th: 0.15});
	}
	return A;
};
/** Yuki: slept-on dark hair, every lock its own way */
const yukiLocks = () => {
	const A = []; const push = (o) => A.push({stiff: 4.5, th: 0.1, tip: 1.6, root: 0.45, ...o});
	const mk = (az0, az1, el0, el1, lift, w, o = {}) => { const P = []; for (let k = 0; k < NP; k++) { const q = k / (NP - 1); P.push(onSkull(lerp(az0, az1, q * q * 0.6 + q * 0.4) + (o.bend ?? 0) * Math.sin(q * 3.14), lerp(el0, el1, Math.pow(q, 0.85)), 1.03 + lift * Math.sin(Math.min(1, q * 1.15) * 2.5) - 0.02 * q + (o.flare ?? 0) * q * q * q)); } push({P, w, ...o}); };
	// fringe falls to both sides of a crooked parting, a few locks cross
	[[-34, -74, -18, 0.34], [-24, -52, 20, 0.3], [-14, -26, -8, 0.34], [-6, -20, 4, 0.34], [4, -6, -9, 0.32], [10, 10, 5, 0.34], [18, 27, -8, 0.36], [26, 40, 3, 0.34], [36, 58, -16, 0.38]].forEach(([a, b, e, w], i) => mk(a, b, 80, e, 0.17 + 0.05 * (i % 3), w, {fr: true, bend: (i % 2 ? 5 : -5), flare: 0.05 * (i % 3)}));
	[[-2, 16, -4], [22, 6, -12], [-16, -8, -2]].forEach(([a, b, e]) => mk(a, b, 64, e, 0.22, 0.13, {tip: 1.2, th: 0.05, fr: true}));
	for (const sd of [-1, 1]) { mk(sd * 60, sd * 76, 78, -26, 0.12, 0.32, {flare: 0.06}); mk(sd * 74, sd * 82, 78, -36, 0.1, 0.24, {tip: 1.3, flare: 0.1}); mk(sd * 88, sd * 122, 78, -16, 0.16, 0.36, {flare: 0.34}); mk(sd * 100, sd * 112, 74, -36, 0.08, 0.36, {flare: 0.2}); mk(sd * 70, sd * 100, 82, 6, 0.24, 0.3, {tip: 1.15, flare: 0.42}); }
	for (let n = 0; n < 12; n++) { const az = lerp(110, 250, n / 11), o = n % 2; mk(az, az + (o ? 16 : -14) * (0.6 + rnd(n + 2)), 78, (o ? -30 : -46) - 9 * rnd(n + 5), 0.08 + 0.07 * o, 0.42, {tip: 1.3, flare: o ? 0.44 : 0.16}); }
	for (let n = 0; n < 19; n++) { const az = n * 19 + 40 + 12 * rnd(n + 160), a = ((az + 180) % 360) - 180; if (Math.abs(a) < 26) continue; mk(az, az + (rnd(n + 31) - 0.5) * 90, 84, 6 + 34 * rnd(n + 19), 0.17 + 0.12 * rnd(n + 14), 0.3, {tip: 1.1, flare: 0.28 + 0.34 * rnd(n + 121)}); }
	[[0.34, 0.42, -0.1], [-0.3, 0.36, -0.25], [0.1, 0.3, -0.42]].forEach(([dx, up, z], i) => push({P: Array.from({length: NP}, (_, k) => { const q = k / (NP - 1); return [0.03 * (i - 1) + dx * q * q, 1.1 + up * Math.sin(q * 1.9), -0.18 + z * q]; }), w: 0.17, tip: 1.15, stiff: 3, th: 0.06}));
	return A;
};
const timLocks = () => {
	const A = []; const push = (o) => A.push({stiff: 5, th: 0.1, tip: 1.8, root: 0.45, ...o});
	const mk = (az0, az1, el0, el1, lift, w, o = {}) => { const P = []; for (let k = 0; k < NP; k++) { const q = k / (NP - 1); P.push(onSkull(lerp(az0, az1, q * q * 0.6 + q * 0.4), lerp(el0, el1, Math.pow(q, 0.85)), 1.03 + lift * Math.sin(Math.min(1, q * 1.15) * 2.5) - 0.03 * q + (o.flare ?? 0) * q * q * q)); } push({P, w, ...o}); };
	// fringe swept to the side
	[[-30, -66, -14, 0.36], [-22, -46, -6, 0.38], [-10, -29, 2, 0.4], [2, -12, -3, 0.4], [12, 6, 4, 0.36], [20, 26, -2, 0.38], [28, 43, 1, 0.36], [38, 62, -14, 0.38]].forEach(([a, b, e, w], i) => mk(a, b, 80, e, 0.13 + 0.03 * (i % 2), w, {fr: true}));
	[[4, -20, -10], [18, 16, -7]].forEach(([a, b, e]) => mk(a, b, 60, e, 0.17, 0.12, {tip: 1.3, th: 0.05}));
	for (const sd of [-1, 1]) { mk(sd * 60, sd * 72, 78, -20, 0.1, 0.32, {flare: 0.03}); mk(sd * 74, sd * 84, 78, -34, 0.08, 0.26, {tip: 1.4}); mk(sd * 90, sd * 120, 78, -14, 0.13, 0.36, {flare: 0.24}); mk(sd * 100, sd * 108, 74, -34, 0.07, 0.36, {flare: 0.12}); mk(sd * 70, sd * 104, 82, 2, 0.17, 0.3, {tip: 1.2, flare: 0.3}); }
	for (let n = 0; n < 11; n++) { const az = lerp(112, 248, n / 10), o = n % 2; mk(az, az + (o ? 12 : -10) * (0.6 + rnd(n)), 78, (o ? -34 : -48) - 8 * rnd(n), 0.07 + 0.05 * o, 0.42, {tip: 1.4, flare: o ? 0.34 : 0.1}); }
	// upper shaggy layer: short pointed locks lifting off the head
	for (let n = 0; n < 15; n++) { const az = n * 24 + 55 + 10 * rnd(n + 60), a = ((az + 180) % 360) - 180; if (Math.abs(a) < 34) continue; mk(az, az + (rnd(n) - 0.5) * 64, 84, 2 + 24 * rnd(n + 9), 0.15 + 0.08 * rnd(n + 4), 0.34, {tip: 1.15, flare: 0.22 + 0.24 * rnd(n + 21)}); }
	// two cowlicks
	push({P: Array.from({length: NP}, (_, k) => { const q = k / (NP - 1); return [0.05 + 0.32 * q * q, 1.12 + 0.36 * Math.sin(q * 1.9), -0.2 - 0.12 * q]; }), w: 0.16, tip: 1.2, stiff: 3, th: 0.06});
	push({P: Array.from({length: NP}, (_, k) => { const q = k / (NP - 1); return [-0.05 - 0.26 * q * q, 1.12 + 0.24 * Math.sin(q * 2.0), -0.3 - 0.2 * q]; }), w: 0.14, tip: 1.2, stiff: 3, th: 0.06});
	return A;
};

export class Head {
	constructor(C, scene) {
		this.C = C; const boy = !!C.boy; const g = (this.g = new THREE.Group()); g.matrixAutoUpdate = false;
		const fr = [[-1.1, 0.1]]; (boy ? [[-0.8, -0.12], [-0.6, 0.0], [-0.42, 0.18], [-0.24, 0.02], [-0.08, 0.2], [0.1, 0.05], [0.26, 0.2], [0.44, 0.02], [0.62, 0.14], [0.8, -0.12]] : [[-0.8, -0.1], [-0.62, 0.22], [-0.5, 0.0], [-0.36, 0.24], [-0.22, 0.02], [-0.1, 0.24], [0.02, 0.0], [0.13, 0.24], [0.25, 0.03], [0.37, 0.24], [0.5, 0.0], [0.62, 0.22], [0.8, -0.1]]).forEach((q) => fr.push(q)); fr.push([1.1, 0.1]);
		this.face = makeFace({...C.face, fr});
		// head
		const H = headShape(boy), NU = 96, NV = 72, G = new Grid(NU, NV + 6, true);
		G.set((u, v, i, j) => { const az = u * 360 - 180; if (j <= NV) { const k = j / NV; return H(az, k); } const q = (j - NV - 1) / 5, p = H(az, 1); return [p[0] * (1 - q), lerp(p[1], -0.62, Math.pow(q, 0.8) * 0.9), lerp(p[2], -0.12, q)]; },
			(p, n) => { const s = nrm([p[0] * 0.95, (p[1] + 0.12) * 0.42, p[2] + 0.12]); return s; });
		for (let k = 0; k < G.p.length / 3; k++) { G.uv[k * 2] = (G.p[k * 3] * FS_) / FW + 0.5; G.uv[k * 2 + 1] = 1 - ((FY - G.p[k * 3 + 1]) * FS_) / FW; if (G.p[k * 3 + 2] < 0.02) { G.uv[k * 2] = 0.03; G.uv[k * 2 + 1] = 0.35; } if (k >= (NV + 1) * (NU + 1)) { G.uv[k * 2] = 0.012; G.uv[k * 2 + 1] = 0.988; } }
		this.fm = toon({map: this.face.tex, sh: boy ? '#ffd6ca' : '#f6c0bc', soft: 0.88, edge: -0.12, deep: '#ffffff'}); this.fm.uniforms.uFlat.value = 0.35;
		g.add(G.mesh(this.fm, ink(C.ink)));
		// ears
		for (const sd of [-1, 1]) { const E = new Grid(14, 12, true); E.set((u, v) => { const a = u * 6.283, r = Math.sin(v * Math.PI); return [sd * (0.8 + 0.06 * Math.cos(v * Math.PI) + 0.1 * Math.cos(v * Math.PI)), -0.3 + 0.24 * r * Math.sin(a) , -0.08 + 0.15 * r * Math.cos(a) * 0.95 - 0.05 * r * Math.sin(a)]; }); for (let j = 0; j <= 12; j++) for (let i = 0; i <= 14; i++) E.f[j * 15 + i] = j < 3 || j > 9 ? 0 : 1; g.add(E.mesh(toon({color: C.skin, sh: '#ffcfc4', side: THREE.DoubleSide, flat: 1}), ink(C.ink, 1, 1)));
			const I = new Grid(8, 12, true); I.set((u, v) => { const a = lerp(-1.9, 2.0, v), q = u * 6.283, r = 0.016 * Math.sin(v * Math.PI) + 0.002, R = 0.62; return [sd * (0.945 + 0.4 * r * Math.cos(q)), -0.29 + (0.24 * R + r * Math.sin(q)) * Math.sin(a), -0.07 - (0.13 * R + r * Math.sin(q)) * Math.cos(a) + 0.04]; }); g.add(I.mesh(toon({color: '#d98f84', sh: '#ffd0d0', side: THREE.DoubleSide, flat: 1}))); }
		// skull cap
		const cap = new Grid(64, 26, true);
		cap.set((u, v) => { const az = u * 360 - 180, a = Math.abs(az); const el = lerp(90, boy ? (a < 60 ? 20 : a < 95 ? lerp(20, 2, (a - 60) / 35) : lerp(2, -46, clamp((a - 95) / 40))) : (a < 60 ? 20 : a < 100 ? lerp(20, -20, (a - 60) / 40) : lerp(-20, -42, clamp((a - 100) / 40))), v); return onSkull(az, el, 1.0 + 0.07 * sm(56, 80, el)); });
		for (let k = 0; k < cap.hl.length; k++) cap.hl[k] = cap.p[k * 3 + 1] / E0.ry;
		for (let j = 0; j <= 26; j++) for (let u = 0; u <= 64; u++) cap.f[j * 65 + u] = 0; g.add(cap.mesh(toon({color: C.hair, sh: C.hairSh, hi: C.hi, hair: true, seed: 0.4, soft: 0.0})));
		scene.add(g);
		// locks (world space)
		this.hg = new THREE.Group(); scene.add(this.hg);
		this.locks = (C.messy ? yukiLocks() : boy ? timLocks() : dashaLocks()).map((l, i) => {
			const G = new Grid(12, l.P[NP - 1][1] < -1 ? 48 : 30, true); const sd = rnd(i + 11); const k = 0.94 + 0.1 * rnd(i + 40);
			const col = new THREE.Color(C.hair).multiplyScalar(k); const m = toon({color: '#' + col.getHexString(), sh: C.hairSh, hi: C.hi, hair: true, seed: sd, edge: 0.1, tipCol: C.tipCol && l.P[NP - 1][1] < -2 ? C.tipCol : null});
			this.hg.add(G.mesh(m, ink(C.ink, 1, 1))); for (let j = 0; j <= G.nv; j++) for (let u = 0; u <= G.nu; u++) G.f[j * (G.nu + 1) + u] = sm(0.06, 0.24, j / G.nv) * (1 - 0.75 * sm(0.9, 1, j / G.nv));
			const nv = G.nv; for (let j = 0; j <= nv; j++) { const p = spline(l.P, j / nv); for (let u = 0; u <= G.nu; u++) G.hl[j * (G.nu + 1) + u] = clamp(p[1] / E0.ry / 1.03, -1, 1); }
			return {...l, G, seed: sd, x: l.P.map(() => [0, 0, 0]), px: l.P.map(() => [0, 0, 0]), hang: l.P.map((p) => sm(-0.7, -2.3, p[1]))};
		});
		this.init = false;
	}
	/** head matrix M (head space → world), body matrix B (hanging hair follows the shoulders) */
	pose(M, B) { this.M = M; this.B = B ?? M; this.g.matrix.copy(M); this.g.matrixWorldNeedsUpdate = true; }
	rest(l, k) { const v = V(...l.P[k]).applyMatrix4(this.M), h = l.hang[k]; if (h > 0) { v.lerp(V(...l.P[k]).applyMatrix4(this.B), h); } return [v.x, v.y, v.z]; }
	reset() { this.init = false; }
	/** one physics step */
	step(dt, wind, t) {
		for (const [li, l] of this.locks.entries()) {
			const n = l.P.length;
			for (let k = 0; k < n; k++) {
				const r = this.rest(l, k);
				if (!this.init || k < 2) { l.x[k] = r; l.px[k] = [...r]; continue; }
				const f = k / (n - 1), st = l.stiff, K = lerp(900, 26, Math.pow(f, 0.7)) * st, D = lerp(26, 5.2, f) * Math.sqrt(Math.max(1, st) * 0.9);
				const x = l.x[k], v = [(x[0] - l.px[k][0]) / dt, (x[1] - l.px[k][1]) / dt, (x[2] - l.px[k][2]) / dt];
				const gust = 0.65 + 0.35 * Math.sin(t * 1.7 + li * 0.35) + 0.3 * Math.sin(t * 4.3 + li * 0.8 + k * 0.25), wf = f * f * gust;
				const nx = [0, 1, 2].map((q) => { const a = K * (r[q] - x[q]) + wind[q] * wf * (l.fr ? 0.7 : 1); const vv = (v[q] + a * dt) / (1 + D * dt); return x[q] + vv * dt; });
				l.px[k] = x; l.x[k] = nx;
			}
			// keep the lengths
			for (let it = 0; it < 3; it++) for (let k = 2; k < n; k++) { const L0 = Math.hypot(...sub(l.P[k], l.P[k - 1])), d = sub(l.x[k], l.x[k - 1]), m = Math.hypot(...d) || 1; l.x[k] = add(l.x[k - 1], d, L0 / m); }
		}
		// never drift too far from the drawn shape: short hair stays crisp, long hair may fly
		for (const l of this.locks) { const n = l.P.length; for (let k = 2; k < n; k++) { const f = k / (n - 1), mx = l.stiff >= 2.5 ? 0.17 * Math.pow(f, 1.6) : 0.1 + 2.4 * Math.pow(f, 1.5), r = this.rest(l, k), d = sub(l.x[k], r), m = Math.hypot(...d); if (m > mx) { const x = add(r, d, mx / m); const c = sub(x, l.x[k]); l.x[k] = x; l.px[k] = add(l.px[k], c, 0.9); } } }
		if (this.body) for (const l of this.locks) if (l.hang[l.P.length - 1] > 0.5) for (let k = 2; k < l.P.length; k++) l.x[k] = this.outside(l.x[k], 0.2);
		this.init = true;
	}
	/** hair lies on the clothes instead of sinking in: push a point out of the torso */
	outside(x, m) {
		const {inv, rx, rz} = this.body, v = V(...x).applyMatrix4(inv); if (v.y > (this.body.top ?? 12)) return x;
		const a = rx(-v.y) + m, b = rz(-v.y) + m, q = Math.hypot(v.x / a, v.z / b); if (q >= 1 || q < 1e-4) return x;
		// front and back hair slide out along z, so a lock keeps its side
		if (Math.abs(v.x) < a * 0.9) v.z = (v.z >= 0 ? 1 : -1) * b * Math.sqrt(1 - (v.x / a) ** 2); else { v.x /= q; v.z /= q; }
		v.applyMatrix4(this.body.B); return [v.x, v.y, v.z];
	}
	draw(e) {
		this.face.draw(e);
		const c0 = V(0, 0.05, E0.cz).applyMatrix4(this.M), c = [c0.x, c0.y, c0.z];
		for (const l of this.locks) {
			const P = l.x, cache = {}, ln = this.body && l.hang[l.P.length - 1] > 0.5;
			const fr = (t, j) => { if (cache[j]) return cache[j]; let p = spline(P, t); if (ln) p = this.outside(p, 0.17); const T = nrm(sub(spline(P, Math.min(1, t + 0.03)), spline(P, Math.max(0, t - 0.03)))); const h = [p[0] - c[0], Math.max(0, p[1] - c[1]) , p[2] - c[2]]; let O = nrm(h); O = nrm(add(O, T, -dot(O, T))); const S = cross(T, O); const w = l.w * sm(-0.004, 0.07, t) * Math.min(1, l.root + 2.6 * t) * Math.pow(Math.max(0, 1 - Math.pow(t, l.tip)), 0.75); return (cache[j] = {p, S, O, w}); };
			l.G.set((u, t, i, j) => { const f = fr(t, j), a = Math.PI - u * Math.PI * 2; const cx = Math.cos(a), sy = Math.sin(a); const th = l.th * Math.min(1, f.w / (l.w * 0.6) + 0.02); return add(add(f.p, f.S, cx * f.w * 0.55), f.O, (sy < 0 ? -sy * th * (1 - 0.25 * Math.abs(cx)) : -sy * th * 0.35) - 0.05 * cx * cx * l.w); },
				(p, n) => n);
		}
	}
}
