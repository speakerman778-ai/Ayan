import {THREE, V, Grid, toon, ink, curve, clamp, lerp, sm, rnd, spline, nrm, cross, sub, add, dot, tubeFn, L3} from './core.js';
import {Head, DASHA_H, TIM_H} from './head.js';
const canv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
const line = (c, pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
/** hand-drawn crease: tapered stroke */
const crease = (c, x0, y0, x1, y1, b, w, col) => { const nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny) || 1; const mx = (x0 + x1) / 2 + (nx / l) * b, my = (y0 + y1) / 2 + (ny / l) * b; c.fillStyle = col; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx + (nx / l) * w, my + (ny / l) * w, x1, y1); c.quadraticCurveTo(mx - (nx / l) * w, my - (ny / l) * w, x0, y0); c.fill(); };

export const DASHA = {
	head: DASHA_H, hy: 13.02, neck: 11.55, neckR: 0.36, shY: 11.02, shX: 1.3, up: 2.55, fore: 2.35, slR: [0.52, 0.47, 0.43], cuff: 0.36, hand: 0.86,
	torso: [[11.72, 0.5, 0.46], [11.5, 0.86, 0.6], [11.25, 1.3, 0.72], [10.9, 1.5, 0.84], [10.2, 1.44, 1.0], [9.5, 1.28, 0.93], [8.8, 1.2, 0.84], [8.1, 1.36, 0.94], [7.5, 1.48, 1.02]],
	top: '#cdbcf2', topSh: '#d6c6ff', inkC: '#4a3568', cuffC: '#bba6ea',
};
export const TIM = {
	head: TIM_H, hy: 14.55, neck: 13.1, neckR: 0.47, shY: 12.4, shX: 1.72, up: 3.0, fore: 2.75, slR: [0.68, 0.6, 0.53], cuff: 0.42, hand: 1.08,
	torso: [[13.2, 0.62, 0.56], [13.0, 1.05, 0.72], [12.7, 1.62, 0.88], [12.25, 1.92, 1.04], [11.3, 1.9, 1.16], [10.4, 1.78, 1.1], [9.5, 1.68, 1.05], [8.9, 1.76, 1.14], [8.4, 1.66, 1.08]],
	top: '#7fb0ea', topSh: '#c4d2ff', inkC: '#26365e', cuffC: '#6a9ada',
};

class Hand {
	constructor(C, parent, left) {
		this.C = C; this.left = left; const m = toon({color: C.head.skin, sh: '#ffcfc6', soft: 0, edge: 0.0}), k = ink(C.head.ink, 0.75);
		this.palm = new Grid(16, 12, true); this.fing = [0, 1, 2, 3, 4].map(() => new Grid(12, 28, true));
		this.g = new THREE.Group(); [this.palm, ...this.fing].forEach((q) => this.g.add(q.mesh(m, k))); parent.add(this.g);
	}
	/** W wrist, d finger direction, n the way the palm faces, thumb side = cross(n,d)*sgn; curl per finger [a,b,c] radians */
	set(W, d, n, q) {
		const s0 = this.C.hand, sg = this.left ? 1 : -1; d = nrm(d); n = nrm(add(n, d, -dot(n, d))); const s = cross(n, d).map((x) => x * sg);
		const at = (a, b, c) => add(add(add(W, d, a * s0), s, b * s0), n, c * s0);
		const pal = tubeFn([at(-0.18, 0, 0), at(0.1, 0, 0), at(0.4, 0.01, 0), at(0.72, 0, 0), at(0.86, 0, 0.01)], (t) => { const w = curve([[0, 0.23], [0.25, 0.27], [0.5, 0.39], [0.85, 0.41], [1, 0.3]])(t) * s0; return [w, curve([[0, 0.2], [0.3, 0.17], [0.8, 0.15], [1, 0.08]])(t) * s0]; }, n);
		this.palm.set(sg > 0 ? pal : (u, t, i, j) => pal(u, t, i, j));
		const F = [[0.3, 0.7, 0.115], [0.1, 0.78, 0.12], [-0.11, 0.73, 0.115], [-0.3, 0.58, 0.1]];
		const mk = (g, base, dir, bend, L, r, cu) => { // chain of 3 bones curling toward `bend`
			const P = [add(base, dir, -0.12 * s0), base]; let a = 0, p = base; [0.44, 0.31, 0.25].forEach((l, i) => { a += cu[i]; const v = add(dir.map((x) => x * Math.cos(a)), bend, Math.sin(a)); const m = add(p, v, l * L * s0 * 0.5); p = add(p, v, l * L * s0); P.push(m, p); });
			const nn = nrm(cross(dir, bend)); g.set(tubeFn(P, (t) => { const w = r * s0 * (1.02 - 0.22 * t) * Math.sqrt(Math.max(0, 1 - Math.pow(clamp((t - 0.86) / 0.14), 2))); return [w, w * 0.95]; }, nn));
		};
		F.forEach(([b, L, r], i) => { const sp = (q.spread ?? 0.12) * (b / 0.3), dir = nrm(add(d, s, sp)); mk(this.fing[i], at(0.74 - Math.abs(b) * 0.12, b, 0.0), dir, n, L, r, q.curl[i] ?? q.curl[0]); });
		const td = nrm(add(add(d.map((x) => x * (q.tf ?? 0.7)), s, q.ts ?? 0.75), n, q.tn ?? 0.25)); let tb = add(n, s, -0.6); tb = nrm(add(tb, td, -dot(tb, td))); mk(this.fing[4], at(0.24, 0.24, 0.05), td, tb, 0.78, 0.13, q.thumb ?? [0.1, 0.25, 0.25]);
	}
}
export const HANDS = {
	relax: {curl: [[0.35, 0.45, 0.3], [0.42, 0.5, 0.35], [0.5, 0.55, 0.35], [0.55, 0.6, 0.4]], spread: 0.1},
	open: {curl: [[0.05, 0.12, 0.1], [0.08, 0.14, 0.1], [0.1, 0.16, 0.12], [0.12, 0.2, 0.14]], spread: 0.2},
	half: {curl: [[0.55, 0.75, 0.45], [0.65, 0.85, 0.5], [0.78, 0.95, 0.5], [0.9, 1.0, 0.55]], spread: 0.08, tn: 0.5, thumb: [0.15, 0.35, 0.3]},
	soft: {curl: [[0.2, 0.3, 0.25], [0.26, 0.36, 0.26], [0.34, 0.42, 0.3], [0.42, 0.5, 0.35]], spread: 0.12},
	grip: {curl: [[1.15, 1.45, 0.9], [1.2, 1.45, 0.9], [1.25, 1.45, 0.9], [1.3, 1.4, 0.9]], spread: 0.02, ts: 0.5, tf: 0.62, tn: 0.75, thumb: [0.3, 0.7, 0.5]},
	fist: {curl: [[1.4, 1.6, 1.0], [1.4, 1.6, 1.0], [1.4, 1.6, 1.0], [1.4, 1.6, 1.0]], spread: 0.02, ts: 0.3, tf: 0.8, tn: 0.7, thumb: [0.4, 0.8, 0.5]},
};
export const mixHand = (a, b, k) => ({curl: a.curl.map((q, i) => q.map((x, j) => lerp(x, b.curl[i][j], k))), spread: lerp(a.spread, b.spread, k), ts: lerp(a.ts ?? 0.75, b.ts ?? 0.75, k), tf: lerp(a.tf ?? 0.7, b.tf ?? 0.7, k), tn: lerp(a.tn ?? 0.25, b.tn ?? 0.25, k), thumb: [0, 1, 2].map((i) => lerp((a.thumb ?? [0.1, 0.25, 0.25])[i], (b.thumb ?? [0.1, 0.25, 0.25])[i], k))});

export class Figure {
	constructor(C, scene) {
		this.C = C; this.boy = !!C.head.boy; const boy = this.boy; this.head = new Head(C.head, scene);
		const g = (this.g = new THREE.Group()); g.matrixAutoUpdate = false; scene.add(g);
		const IK = ink(C.inkC);
		// torso
		const drk = boy ? '#4f7cc0' : '#9c86d2', W = 2048, H = 1400, yT = C.torso[0][0], yB = C.torso[C.torso.length - 1][0], Y = (y) => ((yT - y) / (yT - yB)) * H;
		const tex = canv(W, H, (c) => {
			c.fillStyle = C.top; c.fillRect(0, 0, W, H); const F = W * 0.25;
			if (!boy) {
				// blouse in the opening of the cardigan
				c.fillStyle = '#fffaf3'; c.beginPath(); c.moveTo(F - 330, 0); c.lineTo(F + 330, 0); c.lineTo(F + 250, Y(11.3)); c.quadraticCurveTo(F + 150, Y(10.6), F + 30, Y(9.55)); c.lineTo(F - 30, Y(9.55)); c.quadraticCurveTo(F - 150, Y(10.6), F - 250, Y(11.3)); c.closePath(); c.fill();
				line(c, [[F, Y(11.35)], [F, Y(9.6)]], 5, '#d9cfd8'); [10.9, 10.45, 10.0].forEach((y) => { c.fillStyle = '#d8cbe0'; c.beginPath(); c.arc(F + 14, Y(y), 9, 0, 7); c.fill(); });
				// ribbed border
				for (const s of [-1, 1]) { const P = [[F + s * 330, 0], [F + s * 250, Y(11.3)], [F + s * 195, Y(10.9)], [F + s * 120, Y(10.35)], [F + s * 26, Y(9.5)], [F + s * 22, H]]; line(c, P, 46, C.cuffC); line(c, P.map(([x, y]) => [x + s * 24, y]), 5, drk); line(c, P.map(([x, y]) => [x - s * 23, y]), 6, '#7a63b4'); }
				[9.3, 8.75, 8.2].forEach((y) => { c.fillStyle = '#fff3d6'; c.beginPath(); c.arc(F, Y(y), 17, 0, 7); c.fill(); c.lineWidth = 5; c.strokeStyle = '#6b559c'; c.stroke(); });
				c.fillStyle = C.cuffC; c.fillRect(0, Y(7.85), W, H); line(c, [[0, Y(7.86)], [W, Y(7.86)]], 6, drk); for (let x = 0; x < W; x += 22) line(c, [[x, Y(7.8)], [x, H]], 4, '#a38dd8');
				for (const s of [-1, 1]) { crease(c, F + s * 430, Y(10.9), F + s * 300, Y(9.9), s * 30, 9, drk); crease(c, F + s * 330, Y(9.1), F + s * 160, Y(8.75), -s * 16, 8, drk); crease(c, F + s * 380, Y(8.6), F + s * 210, Y(8.35), -s * 14, 7, drk); c.lineWidth = 6; c.strokeStyle = drk; c.strokeRect(F + s * 270 - 80, Y(8.75), 160, 90); c.fillStyle = C.cuffC; c.fillRect(F + s * 270 - 80, Y(8.75), 160, 22); }
				for (const s of [-1, 1]) { crease(c, W * 0.75 + s * 330, Y(10.8), W * 0.75 + s * 90, Y(10.2), s * 20, 8, drk); crease(c, W * 0.75 + s * 260, Y(9.0), W * 0.75 + s * 40, Y(8.7), s * 18, 8, drk); }
			} else {
				// hoodie: kangaroo pocket, ribbed hem, creases
				c.fillStyle = C.cuffC; c.fillRect(0, Y(8.95), W, H); line(c, [[0, Y(8.97)], [W, Y(8.97)]], 7, drk); for (let x = 0; x < W; x += 24) line(c, [[x, Y(8.9)], [x, H]], 4, '#5a8acc');
				const p = [[F - 210, Y(10.35)], [F + 210, Y(10.35)], [F + 330, Y(9.5)], [F + 330, Y(9.0)], [F - 330, Y(9.0)], [F - 330, Y(9.5)], [F - 210, Y(10.35)]]; c.fillStyle = '#76a8e4'; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.fill(); line(c, p, 7, drk); for (const s of [-1, 1]) line(c, [[F + s * 192, Y(10.3)], [F + s * 306, Y(9.48)]], 4, '#a8ccf6');
				for (const s of [-1, 1]) { crease(c, F + s * 470, Y(12.0), F + s * 250, Y(11.2), s * 30, 11, drk); crease(c, F + s * 440, Y(11.2), F + s * 280, Y(10.7), -s * 18, 9, drk); crease(c, F + s * 430, Y(9.6), F + s * 350, Y(9.15), s * 14, 8, drk); crease(c, W * 0.75 + s * 380, Y(12.0), W * 0.75 + s * 110, Y(11.3), s * 20, 10, drk); crease(c, W * 0.75 + s * 300, Y(9.7), W * 0.75 + s * 60, Y(9.35), s * 18, 9, drk); }
			}
		});
		const rx = curve(C.torso.map((q) => [-q[0], q[1]])), rz = curve(C.torso.map((q) => [-q[0], q[2]]));
		this.rx = rx; this.rz = rz; this.torso = new Grid(72, 48, true); this.tfn = (br) => (u, t) => { const y = lerp(yT, yB, t), a = u * Math.PI * 2, X = -Math.cos(a), Z = Math.sin(a); const f = 0.018 * Math.sin(a * 5 + y * 2.3) * sm(yT - 0.8, yT - 1.6, y) + 0.016 * Math.sin(a * 9 - y * 3.1) * sm(yB + 1.6, yB + 0.4, y); const k = 1 + f + br * 0.02 * sm(yB + 1, yB + 2.6, y) * (Z > 0 ? 1 : 0.3); return [rx(-y) * X * k, y, rz(-y) * Math.sign(Z) * Math.pow(Math.abs(Z), 0.85) * k + 0.0]; };
		g.add(this.torso.mesh(toon({map: tex, sh: C.topSh, edge: 0.14}), IK));
		// neck
		this.neckG = new Grid(24, 10, true); this.neckM = this.neckG.mesh(toon({map: canv(256, 256, (c, w, h) => { c.fillStyle = C.head.skin; c.fillRect(0, 0, w, h); c.fillStyle = boy ? '#d99a90' : '#e8a6a6'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, h * 0.5); c.lineTo(w * 0.5, h * 0.42); c.quadraticCurveTo(w * 0.36, h * 0.46, w * 0.25, h * 0.68); c.quadraticCurveTo(w * 0.12, h * 0.5, 0, h * 0.5); c.fill(); }), sh: '#f6b8b2', edge: -0.05}), ink(C.head.ink)); scene.add(this.neckM);
		if (!boy) {
			// blouse collar flaps + ribbon bow
			const cm = toon({color: '#fffaf3', sh: '#e2daf6', side: THREE.DoubleSide}), ck = ink('#6a5a7c', 0.9);
			for (const s of [-1, 1]) { const q = new Grid(10, 6, false); q.set((u, v) => { const a = lerp(0.02, 1.5, s > 0 ? 1 - u : u) * s; const r0 = lerp(0.46, 0.84 - 0.1 * Math.abs(a), v), R = [Math.sin(a) * r0 * 1.06, lerp(11.86, 11.44 - 0.16 * Math.exp(-Math.pow((Math.abs(a) - 0.32) * 4, 2)), v), Math.cos(a) * r0 * 0.96 + 0.05]; return R; }); g.add(q.mesh(cm, ck)); }
			const rm = toon({color: '#e2455c', sh: '#e6a0c8', spec: 0.12}), rk = ink('#6a1830', 0.9); this.bow = [];
			for (const s of [-1, 1]) { const q = new Grid(12, 14, true); q.set(tubeFn([[0, 11.32, 0.86], [s * 0.2, 11.4, 0.93], [s * 0.46, 11.42, 0.9], [s * 0.62, 11.36, 0.82]], (t) => [curve([[0, 0.06], [0.35, 0.16], [0.8, 0.23], [1, 0.06]])(t), curve([[0, 0.07], [0.5, 0.1], [1, 0.02]])(t)], [0, 0, 1])); g.add(q.mesh(rm, rk)); const w = new Grid(12, 24, true); this.bow.push([w, s]); g.add(w.mesh(rm, rk)); }
			const kn = new Grid(12, 8, true); kn.set((u, v) => { const a = u * 6.283, r = Math.sin(v * Math.PI); return [-0.11 * r * Math.cos(a), 11.32 + 0.12 * Math.cos(v * Math.PI), 0.93 + 0.1 * r * Math.sin(a)]; }); g.add(kn.mesh(rm, rk));
			// star clip on the fringe
			const sq = new Grid(100, 10, true); sq.set((u, v) => { const a = Math.PI / 2 + u * 6.283, k = Math.abs(((u * 5) % 1) - 0.5) * 2, th = (1 - k) * 0.6283, r = ((0.185 * 0.082 * 0.5878) / (0.185 * Math.sin(th) + 0.082 * Math.sin(0.6283 - th))) * Math.sin(v * Math.PI) ** 0.6; return [Math.cos(a) * r, Math.sin(a) * r, 0.055 * Math.cos(v * Math.PI)]; });
			const S = sq.mesh(toon({color: '#ffd24a', sh: '#f0b890', spec: 0.35, edge: -0.2, flat: 1}), ink('#7a4a14', 1)); S.position.set(0.76, 0.32, 0.77); S.rotation.set(-0.12, 0.72, -0.2); this.head.g.add(S);
			// skirt
			const pt = canv(1024, 512, (c, w, h) => { c.fillStyle = '#8f7cc0'; c.fillRect(0, 0, w, h); for (let i = 0; i < 24; i++) { const x = (i / 24) * w; line(c, [[x, 60], [x, h]], 5, '#5c4a90'); c.fillStyle = 'rgba(70,50,130,.28)'; c.fillRect(x, 60, 14, h); } c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(0, h - 74, w, 10); c.fillRect(0, h - 50, w, 5); });
			this.skirt = new Grid(144, 16, true); g.add(this.skirt.mesh(toon({map: pt, sh: '#c8b8f4', side: THREE.DoubleSide}), IK));
		} else {
			const hm = toon({color: '#76a8e4', sh: C.topSh});
			this.hood = new Grid(18, 44, true); g.add(this.hood.mesh(hm, IK));
			this.hood.set(tubeFn(Array.from({length: 15}, (_, i) => { const a = lerp(0.42, 6.283 - 0.42, i / 14); const bk = (1 - Math.cos(a)) / 2; return [Math.sin(a) * lerp(0.74, 1.02, bk), 13.0 + 0.42 * bk - 0.28 * (1 - bk), Math.cos(a) * lerp(0.92, 0.8, bk) - 0.05]; }), (t) => { const b = Math.sin(t * Math.PI); return [lerp(0.13, 0.42, b), lerp(0.13, 0.34, b)]; }, [0, 1, 0]));
			const sm2 = toon({color: '#fff', sh: '#cdd4f4'}), sk = ink('#3a4668', 0.8); this.str = [-1, 1].map((s) => { const q = new Grid(8, 16, true); g.add(q.mesh(sm2, sk)); return [q, s]; });
		}
		// legs
		const lt = canv(1024, 2048, (c, w, h) => { c.fillStyle = boy ? '#5a6488' : '#5a4c70'; c.fillRect(0, 0, w, h); if (!boy) return; const d = '#3c4468', l = '#7884ac'; for (const x of [0.0, 0.5]) { line(c, [[w * x + 4, 0], [w * x + 4, h]], 6, d); line(c, [[w * x + 22, 0], [w * x + 22, h]], 3, l); } line(c, [[w * 0.06, h * 0.08], [w * 0.14, h * 0.17], [w * 0.2, h * 0.09]], 5, d); for (let i = 0; i < 9; i++) { const x = w * ((i * 0.23 + 0.05) % 1), y = h * (0.44 + 0.035 * (i % 4)); crease(c, x, y, x + w * 0.16, y + h * 0.035 * (i % 2 ? 1 : -1), 16, 8, d); } for (let i = 0; i < 14; i++) { const x = w * ((i * 0.17) % 1), y = h * (0.83 + 0.045 * (i % 4)); crease(c, x, y, x + w * 0.2, y + h * 0.02 * (i % 2 ? 1 : -0.6), 18, 9, d); } crease(c, w * 0.12, h * 0.02, w * 0.3, h * 0.14, 24, 9, d); c.fillStyle = '#4c5478'; c.fillRect(0, h * 0.975, w, h); line(c, [[0, h * 0.975], [w, h * 0.975]], 6, d); }); const lm = toon({map: lt, sh: '#b4b0e4'}); const lk = ink(boy ? '#20263e' : '#241c36');
		this.legs = [-1, 1].map((s) => { const q = new Grid(20, 40, true); g.add(q.mesh(lm, lk)); return q; });
		const sht = canv(512, 512, (c, w, h) => { c.fillStyle = boy ? '#f6f6fb' : '#84503a'; c.fillRect(0, 0, w, h); if (boy) { c.fillStyle = '#4f86d8'; for (const x of [0.1, 0.4]) { c.fillRect(w * (x - 0.05), h * 0.34, w * 0.1, 26); c.fillRect(w * (x - 0.05), h * 0.44, w * 0.1, 26); } for (let i = 0; i < 4; i++) line(c, [[w * 0.2, h * (0.36 + i * 0.07)], [w * 0.3, h * (0.36 + i * 0.07)]], 7, '#9aa4c4'); } c.fillStyle = boy ? '#b8c0dc' : '#4a2a24'; c.fillRect(w * 0.5, 0, w * 0.5, h); c.fillRect(0, 0, w * 0.035, h); c.fillRect(w * 0.465, 0, w * 0.05, h); }); const sm3 = toon({map: sht, sh: '#c8c4ec', spec: 0.15}), sik = ink(boy ? '#20263e' : '#241c36', 1, 1); this.shoes = [-1, 1].map(() => { const q = new Grid(24, 26, true); for (let j = 0; j <= 26; j++) for (let i = 0; i <= 24; i++) q.f[j * 25 + i] = j < 2 || j > 24 ? 0 : 1; g.add(q.mesh(sm3, sik)); return q; });
		// arms
		const st = canv(1024, 1024, (c, w, h) => { c.fillStyle = C.top; c.fillRect(0, 0, w, h); const d = drk; for (let i = 0; i < 5; i++) { crease(c, w * (0.05 + 0.2 * i), h * (0.44 + 0.03 * (i % 3)), w * (0.2 + 0.2 * i), h * (0.52 + 0.02 * (i % 2)), 14, 7, d); crease(c, w * (0.1 + 0.2 * i), h * (0.8 + 0.02 * (i % 2)), w * (0.24 + 0.2 * i), h * 0.86, 10, 6, d); } crease(c, w * 0.12, h * 0.12, w * 0.3, h * 0.3, 18, 8, d); crease(c, w * 0.62, h * 0.14, w * 0.78, h * 0.28, 18, 8, d); c.fillStyle = C.cuffC; c.fillRect(0, h * 0.91, w, h); c.fillStyle = d; c.fillRect(0, h * 0.906, w, 7); for (let x = 0; x < w; x += 34) c.fillRect(x, h * 0.92, 5, h); });
		this.arms = [0, 1].map(() => { const q = new Grid(26, 64, true); scene.add(q.mesh(toon({map: st, sh: C.topSh, edge: 0.14, cloth: true, flat: 0.5}), IK)); return q; });
		this.hands = [new Hand(C, scene, true), new Hand(C, scene, false)];
	}
	/* pose p: {pos, yaw, lean, side, head:{yaw,pitch,roll}, breathe, hands:[L,R] {at,d,n,shape,pole, world}, face, step} — L = the character's left (+x) */
	matrices(p) {
		const C = this.C, B = new THREE.Matrix4().makeTranslation(...p.pos).multiply(new THREE.Matrix4().makeRotationY(p.yaw)), hip = 7.6;
		B.multiply(new THREE.Matrix4().makeTranslation(0, hip, 0)).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(p.lean ?? 0, p.twist ?? 0, p.side ?? 0, 'YXZ'))).multiply(new THREE.Matrix4().makeTranslation(0, -hip, 0));
		const h = p.head, ny = C.neck, pv = new THREE.Matrix4().makeTranslation(0, ny + 0.35, -0.12);
		const M = B.clone().multiply(pv).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(h.pitch, h.yaw, h.roll, 'YXZ'))).multiply(new THREE.Matrix4().makeTranslation(0, C.hy - ny - 0.35, 0.12 + 0.12));
		const HB = B.clone().multiply(new THREE.Matrix4().makeTranslation(0, C.hy, 0.12));
		return {B, M, HB};
	}
	sim(p, dt, wind, t) { const m = this.matrices(p); this.head.body = {B: m.B, inv: m.B.clone().invert(), rx: this.rx, rz: this.rz}; this.head.pose(m.M, m.HB); this.head.step(dt, wind, t); }
	set(p, t) {
		const C = this.C, {B, M, HB} = this.matrices(p); this.B = B; this.M = M; this.g.matrix.copy(B); this.g.matrixWorldNeedsUpdate = true; this.head.pose(M, HB);
		const W = (a) => { const v = V(...a).applyMatrix4(B); return [v.x, v.y, v.z]; }, WD = (a) => { const v = V(...a).transformDirection(B); return [v.x, v.y, v.z]; };
		const br = Math.sin(t * 2.1 + (this.boy ? 1 : 0)) * 0.6 + (p.breathe ?? 0); this.torso.set(this.tfn(br));
		{ const a = W([0, C.neck - 0.25, -0.05]), h = V(0, -0.3, -0.2).applyMatrix4(M), b = [h.x, h.y, h.z]; this.neckG.set(tubeFn([b, L3(b, a, 0.5), a], (q) => { const k = C.neckR * (1 + 0.35 * Math.pow(q, 3)); return [k, k * 0.95]; }, WD([0, 0, 1]))); }
		const wv = p.wind ?? 0, sw = Math.sin(t * 2.3) * 0.05 + wv * 0.12;
		if (!this.boy) {
			this.bow.forEach(([q, s]) => q.set(tubeFn([[0, 11.3, 0.9], [s * 0.1 + sw * 0.3, 11.02, 1.0], [s * 0.2 + sw * 0.8, 10.7, 1.08], [s * 0.26 + sw * 1.3, 10.42, 1.12]], (k) => [curve([[0, 0.05], [0.5, 0.1], [0.95, 0.135], [1, 0.0]])(k), 0.025], [0, 0, 1])));
			this.skirt.set((u, v) => { const a = u * 6.283, y = lerp(8.3, 5.35, v); const r = curve([[0, 0.9], [0.3, 1.2], [0.45, 1.5], [1, 2.05]])(v), pl = 1 + 0.045 * v * (((u * 24) % 1) - 0.5) * 2; const wx = wv * 0.35 * v * v * (1 + 0.5 * Math.sin(a * 3 + t * 5)) + 0.05 * v * Math.sin(a * 2 + t * 2.4); return [-Math.cos(a) * r * pl + wx, y + 0.06 * v * Math.sin(a * 4 + t * 3), Math.sin(a) * r * 0.78 * pl]; });
		} else this.str.forEach(([q, s]) => q.set(tubeFn([[s * 0.34, 12.78, 1.02], [s * 0.4 + sw * 0.4, 12.35, 1.22], [s * 0.38 + sw, 11.8, 1.27], [s * 0.4 + sw * 1.6, 11.3 + 0.25 * (s > 0), 1.26]], (k) => { const w = k > 0.985 ? 0 : k > 0.9 ? 0.06 : 0.042; return [w, w]; }, [0, 0, 1])));
		const boy = this.boy; this.legs.forEach((q, i) => { const s = i ? 1 : -1, x = s * (boy ? 0.8 : 0.66), z = (p.feet?.[i] ?? (i ? 0.55 : -0.35)), kn = boy ? 0.18 : 0.12; q.set(tubeFn([[x * 0.95, boy ? 8.6 : 7.0, 0], [x, boy ? 6.5 : 5.8, 0.1 + z * 0.3], [x * (boy ? 1.12 : 0.92), 4.0, 0.12 + kn + z * 0.6], [x * 1.05, 2.2, -0.05 + z * 0.9], [x * 1.05, 0.4, -0.08 + z]], (k) => { const r = curve(boy ? [[0, 0.76], [0.25, 0.86], [0.5, 0.7], [0.66, 0.66], [0.82, 0.62], [0.93, 0.68], [1, 0.6]] : [[0, 0.62], [0.3, 0.6], [0.55, 0.45], [0.72, 0.42], [1, 0.25]])(k) * 1; return [r, r]; }, [0, 0, 1], boy ? (u, k) => 0.05 * sm(0.72, 0.95, k) * Math.sin(k * 74 + Math.sin(u * 6.283) * 1.8) + 0.035 * Math.exp(-Math.pow((k - 0.52) / 0.07, 2)) * Math.sin(k * 60 + u * 6.283) : null)); this.shoes[i].set((u, v) => { const a = u * 6.283, zz = lerp(-0.55, 1.35, v), w = (boy ? 0.5 : 0.4) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(v - 0.5) * 2, 4))), hh = lerp(boy ? 0.85 : 0.55, 0.38, sm(0.25, 0.75, v)) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(v - 0.5) * 2, 6))); return [x * 1.05 - Math.cos(a) * w, Math.max(0.02, 0.05 + hh * (0.5 + 0.5 * Math.sin(a))), z + zz]; }); });
		// arms
		p.hands.forEach((h, i) => {
			const s = i ? -1 : 1, S = W([s * C.shX, C.shY + (h.shrug ?? 0), 0]); const Wr = h.world ? h.at : W(h.at), d = h.world ? h.d : WD(h.d), n = h.world ? h.n : WD(h.n);
			let D = sub(Wr, S), L = Math.hypot(...D); const mx = C.up + C.fore - 0.03; if (L > mx) { D = D.map((x) => (x * mx) / L); L = mx; } const WR = add(S, D), T = nrm(D);
			const a = (C.up * C.up - C.fore * C.fore + L * L) / (2 * L), hh = Math.sqrt(Math.max(0, C.up * C.up - a * a)); let pl = WD(h.pole ?? [s * 0.5, -1, -0.6]); pl = nrm(add(pl, T, -dot(pl, T))); const E = add(add(S, T, a), pl, hh);
			const m1 = L3(S, E, 0.5), e0 = L3(S, E, 0.8), e1 = L3(E, WR, 0.2), m2 = L3(E, WR, 0.55); const bend = hh / C.up;
			const u0 = nrm(sub(E, S)), r0 = C.slR[0]; const P = [add(S, u0, -r0 * 0.9), add(S, u0, -r0 * 0.1), m1, e0, add(E, pl, -0.1), e1, m2, WR]; const rr = curve([[0, 0.02], [0.02, C.slR[0] * 0.45], [0.05, C.slR[0] * 0.7], [0.09, C.slR[0] * 0.9], [0.14, C.slR[0]], [0.42, C.slR[1]], [0.56, C.slR[1] * 1.04], [0.85, C.slR[2] * 1.06], [0.905, C.slR[2]], [0.93, C.cuff * 1.06], [0.985, C.cuff], [1, C.cuff * 0.86]]);
			const af = tubeFn(P, (k) => { const r = rr(k); return [r, r]; }, pl.map((x) => -x), (u, k) => { const e = Math.exp(-Math.pow((k - 0.56) / 0.13, 2)) * bend, q = Math.exp(-Math.pow((k - 0.84) / 0.07, 2)); return 0.05 * e * Math.sin(k * 48 + Math.sin(u * 6.283) * 1.6) * (0.4 + 0.6 * Math.sin(u * 6.283)) + 0.026 * q * Math.sin(k * 62 + u * 6.283) + 0.02 * Math.sin(k * 26 + u * 12.566); }); this.arms[i].set(af, af.radial);
			this.hands[i].set(add(WR, d, 0.05), d, n, h.shape ?? HANDS.relax);
		});
		this.head.fm.uniforms.uFlat.value = 0.35; this.head.draw(p.face);
	}
	hand0(i) { return this.hands[i]; }
}
