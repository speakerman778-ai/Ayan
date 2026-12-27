import {THREE, V, Grid, toon, ink, curve, clamp, lerp, sm, rnd, spline, nrm, cross, sub, add, dot, tubeFn, L3} from './core.js';
import {Head, YUNA_H, YUKI_H} from './head.js';
export const canv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
export const line = (c, pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
export const crease = (c, x0, y0, x1, y1, b, w, col) => { const nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny) || 1; const mx = (x0 + x1) / 2 + (nx / l) * b, my = (y0 + y1) / 2 + (ny / l) * b; c.fillStyle = col; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx + (nx / l) * w, my + (ny / l) * w, x1, y1); c.quadraticCurveTo(mx - (nx / l) * w, my - (ny / l) * w, x0, y0); c.fill(); };

/* 1 unit ≈ 11 cm. Yuki 168 cm, Yuna 165 cm. y = 0 floor, HIP = hip joints */
export const HIP = 8.25, THIGH = 3.95, SHIN = 3.95, ANK = 0.42;
export const YUNA = {
	head: YUNA_H, hy: 13.92, neck: 12.45, neckR: 0.35, shY: 11.72, shX: 1.12, up: 2.5, fore: 2.4, slR: [0.5, 0.52, 0.5], cuff: 0.42, hand: 0.86,
	torso: [[12.6, 0.5, 0.46], [12.42, 0.74, 0.58], [12.15, 1.12, 0.7], [11.75, 1.36, 0.82], [11.1, 1.36, 1.0], [10.4, 1.26, 0.94], [9.7, 1.26, 0.9], [9.0, 1.38, 0.98], [8.5, 1.44, 1.04], [8.1, 1.34, 0.96]],
	top: '#f6f1ee', topSh: '#d6cdea', inkC: '#5c4a64', cuffC: '#ece4e2', drk: '#c4b6c8', leg: 0.62,
};
export const YUKI = {
	head: YUKI_H, hy: 14.25, neck: 12.8, neckR: 0.43, shY: 11.95, shX: 1.4, up: 2.72, fore: 2.58, slR: [0.58, 0.59, 0.55], cuff: 0.42, hand: 0.98,
	torso: [[12.9, 0.58, 0.52], [12.72, 0.86, 0.66], [12.4, 1.32, 0.82], [11.95, 1.62, 0.98], [11.0, 1.66, 1.12], [10.1, 1.62, 1.08], [9.2, 1.6, 1.06], [8.6, 1.66, 1.12], [8.1, 1.52, 1.02]],
	top: '#3d3c4a', topSh: '#c8c0ee', inkC: '#14121c', cuffC: '#333240', drk: '#22212c', leg: 0.68,
};

class Hand {
	constructor(C, parent, left) {
		this.C = C; this.left = left; const m = toon({color: C.head.skin, sh: '#ffcfc6', soft: 0, edge: 0.0}), k = ink(C.head.ink, 0.75);
		this.palm = new Grid(16, 12, true); this.fing = [0, 1, 2, 3, 4].map(() => new Grid(12, 28, true));
		this.g = new THREE.Group(); [this.palm, ...this.fing].forEach((q) => this.g.add(q.mesh(m, k))); parent.add(this.g);
		if (!C.head.boy && !left) { this.ring = new Grid(12, 5, true); this.g.add(this.ring.mesh(toon({color: '#dfe6f2', sh: '#b0b4d8', spec: 0.6}), ink('#4a4a66', 0.6))); }
	}
	/** W wrist, d finger direction, n the way the palm faces; curl per finger [a,b,c] radians */
	set(W, d, n, q) {
		const s0 = this.C.hand, sg = this.left ? 1 : -1; d = nrm(d); n = nrm(add(n, d, -dot(n, d))); const s = cross(n, d).map((x) => x * sg);
		const at = (a, b, c) => add(add(add(W, d, a * s0), s, b * s0), n, c * s0); this.at = at; this.F = {W, d, n, s};
		this.palm.set(tubeFn([at(-0.18, 0, 0), at(0.1, 0, 0), at(0.4, 0.01, 0), at(0.72, 0, 0), at(0.86, 0, 0.01)], (t) => { const w = curve([[0, 0.23], [0.25, 0.27], [0.5, 0.39], [0.85, 0.41], [1, 0.3]])(t) * s0; return [w, curve([[0, 0.2], [0.3, 0.17], [0.8, 0.15], [1, 0.08]])(t) * s0]; }, n));
		const F = [[0.3, 0.7, 0.115], [0.1, 0.78, 0.12], [-0.11, 0.73, 0.115], [-0.3, 0.58, 0.1]]; this.tips = [];
		const mk = (g, base, dir, bend, L, r, cu) => {
			const P = [add(base, dir, -0.12 * s0), base]; let a = 0, p = base; [0.44, 0.31, 0.25].forEach((l, i) => { a += cu[i]; const v = add(dir.map((x) => x * Math.cos(a)), bend, Math.sin(a)); const m = add(p, v, l * L * s0 * 0.5); p = add(p, v, l * L * s0); P.push(m, p); });
			this.tips.push(p); const nn = nrm(cross(dir, bend)); g.set(tubeFn(P, (t) => { const w = r * s0 * (1.02 - 0.22 * t) * Math.sqrt(Math.max(0, 1 - Math.pow(clamp((t - 0.86) / 0.14), 2))); return [w, w * 0.95]; }, nn)); return [P, nn];
		};
		F.forEach(([b, L, r], i) => { const sp = (q.spread ?? 0.12) * (b / 0.3), dir = nrm(add(d, s, sp)); const [P, nn] = mk(this.fing[i], at(0.74 - Math.abs(b) * 0.12, b, 0.0), dir, n, L, r, q.curl[i] ?? q.curl[0]); if (i === 2 && this.ring) { const a = L3(P[1], P[2], 0.55), v = nrm(sub(P[2], P[1])); this.ring.set(tubeFn([add(a, v, -0.05), a, add(a, v, 0.05)], () => [r * s0 * 1.18, r * s0 * 1.18], nn)); } });
		const td = nrm(add(add(d.map((x) => x * (q.tf ?? 0.7)), s, q.ts ?? 0.75), n, q.tn ?? 0.25)); let tb = add(n, s, -0.6); tb = nrm(add(tb, td, -dot(tb, td))); mk(this.fing[4], at(0.24, 0.24, 0.05), td, tb, 0.78, 0.13, q.thumb ?? [0.1, 0.25, 0.25]);
	}
}
export const HANDS = {
	relax: {curl: [[0.35, 0.45, 0.3], [0.42, 0.5, 0.35], [0.5, 0.55, 0.35], [0.55, 0.6, 0.4]], spread: 0.1},
	open: {curl: [[0.05, 0.12, 0.1], [0.08, 0.14, 0.1], [0.1, 0.16, 0.12], [0.12, 0.2, 0.14]], spread: 0.24},
	flat: {curl: [[0.02, 0.05, 0.05], [0.02, 0.06, 0.05], [0.04, 0.08, 0.06], [0.06, 0.1, 0.08]], spread: 0.08, ts: 0.6},
	half: {curl: [[0.55, 0.75, 0.45], [0.65, 0.85, 0.5], [0.78, 0.95, 0.5], [0.9, 1.0, 0.55]], spread: 0.08, tn: 0.5, thumb: [0.15, 0.35, 0.3]},
	soft: {curl: [[0.2, 0.3, 0.25], [0.26, 0.36, 0.26], [0.34, 0.42, 0.3], [0.42, 0.5, 0.35]], spread: 0.12},
	grip: {curl: [[1.15, 1.45, 0.9], [1.2, 1.45, 0.9], [1.25, 1.45, 0.9], [1.3, 1.4, 0.9]], spread: 0.02, ts: 0.5, tf: 0.62, tn: 0.75, thumb: [0.3, 0.7, 0.5]},
	fist: {curl: [[1.4, 1.6, 1.0], [1.4, 1.6, 1.0], [1.4, 1.6, 1.0], [1.4, 1.6, 1.0]], spread: 0.02, ts: 0.3, tf: 0.8, tn: 0.7, thumb: [0.4, 0.8, 0.5]},
	point: {curl: [[0.05, 0.08, 0.06], [1.2, 1.5, 0.9], [1.3, 1.5, 0.9], [1.35, 1.5, 0.9]], spread: 0.02, ts: 0.4, tn: 0.7, thumb: [0.4, 0.7, 0.4]},
	/* phone / book held against the palm: fingers wrap the far edge */
	hold: {curl: [[0.5, 0.75, 0.6], [0.5, 0.8, 0.6], [0.52, 0.8, 0.6], [0.55, 0.8, 0.6]], spread: 0.08, ts: 0.85, tf: 0.55, tn: 0.45, thumb: [0.1, 0.45, 0.4]},
	/* pencil / fork */
	pen: {curl: [[0.7, 0.85, 0.35], [0.85, 0.95, 0.45], [1.1, 1.2, 0.7], [1.2, 1.3, 0.8]], spread: 0.03, ts: 0.45, tf: 0.8, tn: 0.8, thumb: [0.15, 0.35, 0.25]},
};
export const mixHand = (a, b, k) => (k <= 0 ? a : k >= 1 ? b : {curl: a.curl.map((q, i) => q.map((x, j) => lerp(x, b.curl[i][j], k))), spread: lerp(a.spread, b.spread, k), ts: lerp(a.ts ?? 0.75, b.ts ?? 0.75, k), tf: lerp(a.tf ?? 0.7, b.tf ?? 0.7, k), tn: lerp(a.tn ?? 0.25, b.tn ?? 0.25, k), thumb: [0, 1, 2].map((i) => lerp((a.thumb ?? [0.1, 0.25, 0.25])[i], (b.thumb ?? [0.1, 0.25, 0.25])[i], k))});

/** crescent moon, flat, about r across, in its own xy plane */
export const crescent = (r) => { const q = new Grid(48, 8, true), tip = 2.05, tx = Math.cos(tip) * r, ty = Math.sin(tip) * r; q.set((u, v) => { const o = u < 0.5, k = (o ? u * 2 : 2 - u * 2) * 2 - 1, e = Math.sin(v * Math.PI) ** 0.6; const A = [Math.cos(k * tip) * r, Math.sin(k * tip) * r], B = [tx + (0.38 * r - tx) * Math.cos(k * 1.5708), ty * Math.sin(k * 1.5708)], p = o ? A : B, m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; return [m[0] + (p[0] - m[0]) * e, m[1] + (p[1] - m[1]) * e, 0.3 * r * Math.cos(v * Math.PI)]; }); return q; };

export class Figure {
	constructor(C, scene) {
		this.C = C; this.boy = !!C.head.boy; const boy = this.boy; this.root = new THREE.Group(); scene.add(this.root); scene = this.root; this.head = new Head(C.head, scene);
		const g = (this.g = new THREE.Group()); g.matrixAutoUpdate = false; scene.add(g); const IK = ink(C.inkC), drk = C.drk;
		const W = 2048, H = 1400, yT = C.torso[0][0], yB = C.torso[C.torso.length - 1][0], Y = (y) => ((yT - y) / (yT - yB)) * H; this.yT = yT; this.yB = yB;
		const tex = canv(W, H, (c) => {
			c.fillStyle = C.top; c.fillRect(0, 0, W, H); const F = W * 0.25, Bk = W * 0.75;
			if (!boy) { // chunky knit: cables down the front, soft ribs, wide hem
				for (let x = 0; x < W; x += 32) line(c, [[x, 0], [x, H]], 3, 'rgba(190,176,196,.35)');
				for (const x0 of [F - 250, F, F + 250, Bk - 200, Bk + 200]) { for (let y = 40; y < H - 130; y += 58) for (const s of [-1, 1]) { c.strokeStyle = drk; c.lineWidth = 5; c.beginPath(); c.moveTo(x0 + s * 44, y); c.bezierCurveTo(x0 + s * 40, y + 34, x0 - s * 6, y + 26, x0, y + 60); c.stroke(); } line(c, [[x0 - 58, 0], [x0 - 58, H]], 4, drk); line(c, [[x0 + 58, 0], [x0 + 58, H]], 4, drk); }
				for (const s of [-1, 1]) { crease(c, F + s * 430, Y(11.7), F + s * 250, Y(10.8), s * 30, 12, drk); crease(c, F + s * 420, Y(9.4), F + s * 180, Y(8.95), -s * 26, 12, drk); crease(c, F + s * 330, Y(8.9), F + s * 90, Y(8.7), -s * 14, 8, drk); crease(c, Bk + s * 360, Y(11.5), Bk + s * 80, Y(10.8), s * 24, 10, drk); }
				c.fillStyle = C.cuffC; c.fillRect(0, Y(8.62), W, H); line(c, [[0, Y(8.62)], [W, Y(8.62)]], 6, drk); for (let x = 0; x < W; x += 26) line(c, [[x, Y(8.56)], [x, H]], 5, '#cfc2d0');
			} else { // loose black hoodie
				c.fillStyle = C.cuffC; c.fillRect(0, Y(8.62), W, H); line(c, [[0, Y(8.62)], [W, Y(8.62)]], 7, drk); for (let x = 0; x < W; x += 24) line(c, [[x, Y(8.56)], [x, H]], 4, drk);
				const p = [[F - 210, Y(10.1)], [F + 210, Y(10.1)], [F + 330, Y(9.25)], [F + 330, Y(8.7)], [F - 330, Y(8.7)], [F - 330, Y(9.25)], [F - 210, Y(10.1)]]; c.fillStyle = C.pocket ?? '#454454'; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.fill(); line(c, p, 7, drk); for (const s of [-1, 1]) line(c, [[F + s * 192, Y(10.05)], [F + s * 306, Y(9.23)]], 4, C.stitch ?? '#6a6880');
				for (const s of [-1, 1]) { crease(c, F + s * 470, Y(11.7), F + s * 240, Y(10.9), s * 34, 13, drk); crease(c, F + s * 440, Y(10.9), F + s * 270, Y(10.4), -s * 20, 10, drk); crease(c, F + s * 430, Y(9.3), F + s * 350, Y(8.85), s * 16, 9, drk); crease(c, Bk + s * 380, Y(11.7), Bk + s * 110, Y(11.0), s * 22, 11, drk); crease(c, Bk + s * 300, Y(9.4), Bk + s * 60, Y(9.05), s * 18, 10, drk); crease(c, F + s * 455, Y(11.6), F + s * 250, Y(10.86), s * 40, 4, C.stitch ?? '#5e5c74'); }
			}
		});
		const rx = curve(C.torso.map((q) => [-q[0], q[1]])), rz = curve(C.torso.map((q) => [-q[0], q[2]])); this.rx = rx; this.rz = rz;
		this.torso = new Grid(72, 48, true); this.tfn = (br) => (u, t) => { const y = lerp(yT, yB, t), a = u * Math.PI * 2, X = -Math.cos(a), Z = Math.sin(a); const f = 0.02 * Math.sin(a * 5 + y * 2.3) * sm(yT - 0.8, yT - 1.6, y) + 0.02 * Math.sin(a * 9 - y * 3.1) * sm(yB + 1.6, yB + 0.4, y); const k = 1 + f + br * 0.022 * sm(yB + 1, yB + 2.6, y) * (Z > 0 ? 1 : 0.3); return [rx(-y) * X * k, y, rz(-y) * Math.sign(Z) * Math.pow(Math.abs(Z), 0.85) * k]; };
		this.topM = toon({map: tex, sh: C.topSh, edge: 0.14}); g.add(this.torso.mesh(this.topM, IK));
		this.neckG = new Grid(24, 10, true); scene.add(this.neckG.mesh(toon({map: canv(256, 256, (c, w, h) => { c.fillStyle = C.head.skin; c.fillRect(0, 0, w, h); c.fillStyle = boy ? '#dca094' : '#e8a8a6'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, h * 0.5); c.lineTo(w * 0.5, h * 0.42); c.quadraticCurveTo(w * 0.36, h * 0.46, w * 0.25, h * 0.68); c.quadraticCurveTo(w * 0.12, h * 0.5, 0, h * 0.5); c.fill(); }), sh: '#f6b8b2', edge: -0.05}), ink(C.head.ink)));
		const silver = toon({color: '#e8ecf6', sh: '#a8acd0', spec: 0.6, flat: 0.5}), silK = ink('#34344c', 0.8);
		const ring3 = (R, y0, dy, z0, r, m, k, n = 60) => { const q = new Grid(10, n, true); q.set((u, v) => { const a = v * Math.PI * 2, A = u * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), y = y0 - dy * (0.5 + 0.5 * c); const rr = (R[0] ** -2 * s * s + R[1] ** -2 * c * c) ** -0.5; return [s * (rr + r * Math.cos(A)), y + r * Math.sin(A), z0 + c * (rr + r * Math.cos(A))]; }); g.add(q.mesh(m, k)); return q; };
		if (!boy) {
			ring3([0.56, 0.52], 12.6, 0.12, 0.02, 0.17, toon({map: canv(64, 1024, (c, w, h) => { c.fillStyle = '#f2ecea'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { c.fillStyle = '#cdbfce'; c.fillRect(0, y, w, 4); } }), sh: C.topSh}), IK);
			this.chain = new Grid(6, 60, true); g.add(this.chain.mesh(silver, silK)); this.pend = new THREE.Group(); this.pend.add(crescent(0.24).mesh(silver, silK)); g.add(this.pend);
			this.clip = new THREE.Group(); this.clip.add(crescent(0.24).mesh(toon({color: '#ffe6a0', sh: '#e8b8a0', spec: 0.5, edge: -0.2, flat: 1}), ink('#7a5424', 1))); this.clip.position.set(0.76, 0.3, 0.8); this.clip.rotation.set(-0.1, 0.78, -0.25); this.head.g.add(this.clip);
			this.skirt = new Grid(120, 22, true); g.parent.add(this.skirt.mesh(toon({map: canv(2048, 512, (c, w, h) => { c.fillStyle = '#34323f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const x = (i / 26) * w; c.fillStyle = 'rgba(16,14,24,.55)'; c.beginPath(); c.moveTo(x, 70); c.lineTo(x + 34, h); c.lineTo(x, h); c.fill(); line(c, [[x, 60], [x, h]], 5, '#16141e'); line(c, [[x - 12, 120], [x - 12, h - 30]], 3, '#565368'); } c.fillStyle = '#2a2834'; c.fillRect(0, 0, w, 52); line(c, [[0, h - 22], [w, h - 22]], 4, '#565368'); }), sh: '#b4aee0', side: THREE.DoubleSide}), ink('#100e18')));
		} else {
			ring3([0.62, 0.58], 12.92, 0.16, 0.04, 0.1, toon({color: '#fbfaf8', sh: '#c8c8e8'}), ink('#4a4a60', 0.8));
			this.chain = new Grid(6, 60, true); g.add(this.chain.mesh(silver, silK));
			const hem = new Grid(60, 5, true); hem.set((u, v) => { const a = u * 6.283, y = lerp(8.2, 7.72, v), k = lerp(0.9, 1.0, sm(0, 0.5, v)) + 0.012 * v * Math.sin(a * 7); return [-Math.cos(a) * 1.56 * k, y, Math.sin(a) * 1.02 * k]; }); g.add(hem.mesh(toon({color: '#fbfaf8', sh: '#b8b8e0', side: THREE.DoubleSide}), ink('#4a4a60', 0.8)));
			this.hood = new Grid(18, 44, true); g.add(this.hood.mesh(toon({color: C.pocket ?? '#464554', sh: C.topSh}), IK));
			this.hood.set(tubeFn(Array.from({length: 15}, (_, i) => { const a = lerp(0.5, 6.283 - 0.5, i / 14); const bk = (1 - Math.cos(a)) / 2; return [Math.sin(a) * lerp(0.74, 1.0, bk), 12.72 + 0.42 * bk - 0.32 * (1 - bk), Math.cos(a) * lerp(0.92, 0.8, bk) - 0.05]; }), (t) => { const b = Math.sin(t * Math.PI); return [lerp(0.12, 0.42, b), lerp(0.12, 0.34, b)]; }, [0, 1, 0]));
			this.str = [-1, 1].map((s) => { const q = new Grid(8, 16, true); g.add(q.mesh(toon({color: '#d4d4de', sh: '#b4b4dc'}), ink('#22222e', 0.8))); return [q, s]; });
		}
		// legs
		const lt = canv(1024, 2048, (c, w, h) => { c.fillStyle = boy ? '#8c8e9c' : '#2c2a36'; c.fillRect(0, 0, w, h); if (!boy) { const q = c.createLinearGradient(0, 0, w, 0); [[0, 'rgba(255,210,210,0)'], [0.22, 'rgba(255,196,196,.16)'], [0.3, 'rgba(255,196,196,.16)'], [0.5, 'rgba(255,210,210,0)'], [1, 'rgba(255,210,210,0)']].forEach(([a, b]) => q.addColorStop(a, b)); c.fillStyle = q; c.fillRect(0, 0, w, h); return; } const d = '#686a7a', l = '#a8aab8'; for (const x of [0.0, 0.5]) { line(c, [[w * x + 4, 0], [w * x + 4, h]], 6, d); line(c, [[w * x + 22, 0], [w * x + 22, h]], 3, l); } for (let i = 0; i < 10; i++) { const x = w * ((i * 0.23 + 0.05) % 1), y = h * (0.42 + 0.035 * (i % 5)); crease(c, x, y, x + w * 0.18, y + h * 0.035 * (i % 2 ? 1 : -1), 18, 10, d); } for (let i = 0; i < 14; i++) { const x = w * ((i * 0.17) % 1), y = h * (0.82 + 0.045 * (i % 4)); crease(c, x, y, x + w * 0.22, y + h * 0.02 * (i % 2 ? 1 : -0.6), 20, 10, d); } crease(c, w * 0.12, h * 0.04, w * 0.3, h * 0.16, 24, 9, d); c.fillStyle = '#7c7e8e'; c.fillRect(0, h * 0.97, w, h); line(c, [[0, h * 0.97], [w, h * 0.97]], 6, d); });
		const lm = toon({map: lt, sh: boy ? '#b8b8e4' : '#c0b0e0'}), lk = ink(boy ? '#2c2c3c' : '#100e18'); this.legs = [0, 1].map(() => { const q = new Grid(20, 44, true); scene.add(q.mesh(lm, lk)); return q; });
		const sht = canv(512, 512, (c, w, h) => { c.fillStyle = boy ? '#f8f8fb' : '#35323e'; c.fillRect(0, 0, w, h); if (boy) { c.fillStyle = '#dcdde8'; c.fillRect(w * 0.06, h * 0.3, w * 0.1, h * 0.35); c.fillRect(w * 0.34, h * 0.3, w * 0.1, h * 0.35); for (let i = 0; i < 4; i++) line(c, [[w * 0.2, h * (0.36 + i * 0.07)], [w * 0.3, h * (0.36 + i * 0.07)]], 7, '#9aa0b8'); } else { c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(w * 0.2, h * 0.72, 18, 50, 0, 0, 7); c.fill(); line(c, [[w * 0.04, h * 0.42], [w * 0.46, h * 0.42]], 26, '#1c1a24'); } c.fillStyle = boy ? '#c4c6d8' : '#14121a'; c.fillRect(w * 0.5, 0, w * 0.5, h); c.fillRect(0, 0, w * 0.035, h); c.fillRect(w * 0.465, 0, w * 0.05, h); });
		this.shoes = [0, 1].map(() => { const q = new Grid(24, 26, true); for (let j = 0; j <= 26; j++) for (let i = 0; i <= 24; i++) q.f[j * 25 + i] = j < 2 || j > 24 ? 0 : 1; const m = q.mesh(toon({map: sht, sh: '#c0bce4', spec: boy ? 0.1 : 0.4}), ink(boy ? '#3a3a4e' : '#0c0a12', 1, 1)); m.matrixAutoUpdate = false; scene.add(m); q.set((u, v) => { const a = u * 6.283, zz = lerp(-0.55, 1.35, v), w = (boy ? 0.47 : 0.38) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(v - 0.5) * 2, 4))), hh = lerp(boy ? 0.8 : 0.5, 0.36, sm(0.25, 0.75, v)) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(v - 0.5) * 2, 6))); return [-Math.cos(a) * w, Math.max(0.02, 0.05 + hh * (0.5 + 0.5 * Math.sin(a))) - ANK, zz]; }); return m; });
		// arms
		const st = canv(1024, 1024, (c, w, h) => { c.fillStyle = C.top; c.fillRect(0, 0, w, h); if (!boy) { for (let x = 0; x < w; x += 40) line(c, [[x, 0], [x, h]], 3, 'rgba(190,176,196,.4)'); for (const x0 of [w * 0.25, w * 0.75]) for (let y = 60; y < h * 0.86; y += 52) for (const s of [-1, 1]) { c.strokeStyle = drk; c.lineWidth = 5; c.beginPath(); c.moveTo(x0 + s * 46, y); c.bezierCurveTo(x0 + s * 40, y + 30, x0, y + 24, x0, y + 52); c.stroke(); } } for (let i = 0; i < 5; i++) { crease(c, w * (0.05 + 0.2 * i), h * (0.44 + 0.03 * (i % 3)), w * (0.2 + 0.2 * i), h * (0.52 + 0.02 * (i % 2)), 14, 9, drk); crease(c, w * (0.1 + 0.2 * i), h * (0.8 + 0.02 * (i % 2)), w * (0.24 + 0.2 * i), h * 0.86, 10, 8, drk); } crease(c, w * 0.12, h * 0.12, w * 0.3, h * 0.3, 18, 9, drk); crease(c, w * 0.62, h * 0.14, w * 0.78, h * 0.28, 18, 9, drk); c.fillStyle = C.cuffC; c.fillRect(0, h * 0.91, w, h); c.fillStyle = drk; c.fillRect(0, h * 0.906, w, 7); for (let x = 0; x < w; x += 34) c.fillRect(x, h * 0.92, 5, h); });
		this.arms = [0, 1].map(() => { const q = new Grid(26, 64, true); scene.add(q.mesh(toon({map: st, sh: C.topSh, edge: 0.14, cloth: true, flat: 0.5}), IK)); return q; });
		this.hands = [new Hand(C, scene, true), new Hand(C, scene, false)];
	}
	/* pose: {pos (floor point), yaw, dy (hips up/down), lean (<0 back), side, twist, head:{yaw,pitch,roll}, breathe,
	   hands:[L,R] {at,d,n,shape,pole,world}, feet:[L,R] {at (ankle, root frame), pitch, yaw}, face} — L = the character's left (+x) */
	matrices(p) {
		const C = this.C, M4 = () => new THREE.Matrix4(), eu = (x, y, z) => M4().makeRotationFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
		const R = M4().makeTranslation(...p.pos).multiply(M4().makeRotationY(p.yaw ?? 0));
		const B = R.clone().multiply(M4().makeTranslation(0, HIP + (p.dy ?? 0), p.dz ?? 0)).multiply(eu(p.lean ?? 0, p.twist ?? 0, p.side ?? 0)).multiply(M4().makeTranslation(0, -HIP, 0));
		const h = p.head, ny = C.neck, M = B.clone().multiply(M4().makeTranslation(0, ny + 0.35, -0.12)).multiply(eu(h.pitch ?? 0, h.yaw ?? 0, h.roll ?? 0)).multiply(M4().makeTranslation(0, C.hy - ny - 0.35, 0.24));
		return {R, B, M, HB: B.clone().multiply(M4().makeTranslation(0, C.hy, 0.12))};
	}
	sim(p, dt, wind, t) { const m = this.matrices(p); this.head.body = {B: m.B, inv: m.B.clone().invert(), rx: this.rx, rz: this.rz, top: this.C.neck + 0.15}; this.head.pose(m.M, m.HB); this.head.step(dt, wind, t); }
	set(p, t) {
		const C = this.C, boy = this.boy, {R, B, M, HB} = this.matrices(p); this.R = R; this.B = B; this.M = M; this.g.matrix.copy(B); this.g.matrixWorldNeedsUpdate = true; this.head.pose(M, HB);
		const ap = (m, a) => { const v = V(...a).applyMatrix4(m); return [v.x, v.y, v.z]; }, ad = (m, a) => { const v = V(...a).transformDirection(m); return [v.x, v.y, v.z]; }; const W = (a) => ap(B, a), WD = (a) => ad(B, a);
		const br = Math.sin(t * 2.1 + (boy ? 1 : 0)) * 0.6 + (p.breathe ?? 0); this.torso.set(this.tfn(br));
		{ const a = W([0, C.neck - 0.25, -0.05]), h = V(0, -0.3, -0.2).applyMatrix4(M), b = [h.x, h.y, h.z]; this.neckG.set(tubeFn([b, L3(b, a, 0.5), a], (q) => { const k = C.neckR * (1 + 0.35 * Math.pow(q, 3)); return [k, k * 0.95]; }, WD([0, 0, 1]))); }
		const sw = Math.sin(t * 2.3) * 0.04 + (p.sway ?? 0), dn = V(0, -1, 0).transformDirection(B.clone().invert()); // gravity in the body frame
		{ // chain: around the neck, down on the chest
			const y0 = C.neck + (boy ? 0.02 : 0.2), dr = boy ? 1.25 : 1.35, wd = boy ? 0.62 : 0.6, X = (v) => { const a = (v - 0.5) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), f = Math.max(0, c), y = y0 - dr * Math.pow(f, 1.4) - 0.1; const front = Math.max(this.rz(-y) * Math.pow(Math.max(0, 1 - (s * 0.6 / Math.max(0.6, this.rx(-y))) ** 2), 0.45), 0.5) + (boy ? 0.13 + 0.2 * (1 - f) : 0.06); return [s * wd * (1 - 0.25 * f) + sw * f * 1.4, y, c > 0 ? lerp(0.05, front, Math.pow(f, 0.4)) : c * 0.6]; };
			const P = Array.from({length: 25}, (_, i) => X(i / 24)); this.chain.set(tubeFn(P, () => [boy ? 0.034 : 0.026, boy ? 0.034 : 0.026], [0, 0, 1], (u, k) => 0.3 * Math.sin(k * 300)));
			if (this.pend) { const q = X(0.5); this.pend.position.set(q[0] + sw * 0.3, q[1] - 0.2, q[2] + 0.05); this.pend.rotation.set(0.05, 0, Math.PI / 2 * 0 + sw * 1.5); }
		}
		if (this.str) this.str.forEach(([q, s]) => q.set(tubeFn([[s * 0.34, 12.46, 1.02], [s * 0.4 + sw * 0.4, 12.0, 1.22], [s * 0.38 + sw, 11.4, 1.27], [s * 0.4 + sw * 1.6, 10.9 + 0.25 * (s > 0), 1.26]], (k) => { const w = k > 0.985 ? 0 : k > 0.9 ? 0.06 : 0.042; return [w, w]; }, [0, 0, 1])));
		// legs: two bones from the hips to the ankles
		const up = WD([0, 1, 0]), kn = []; this.knees = kn;
		[0, 1].forEach((i) => {
			const s = i ? -1 : 1, f = p.feet?.[i] ?? {}, hipJ = W([s * C.leg, HIP, 0]), an = ap(R, f.at ?? [s * (C.leg + 0.02), ANK, i ? -0.25 : 0.2]);
			let D = sub(an, hipJ), L = Math.hypot(...D); const mx = THIGH + SHIN - 0.02; if (L > mx) { D = D.map((x) => (x * mx) / L); L = mx; } const A = add(hipJ, D), T = nrm(D), a = L / 2, hh = Math.sqrt(Math.max(0, THIGH * THIGH - a * a)); let pl = ad(R, f.pole ?? [s * 0.12, 0.35, 1]); pl = nrm(add(pl, T, -dot(pl, T))); const K = add(add(hipJ, T, a), pl, hh); kn.push(K);
			const u1 = nrm(sub(K, hipJ)), u2 = nrm(sub(A, K)), fr = ad(R, [Math.sin(f.yaw ?? s * 0.12), 0, Math.cos(f.yaw ?? s * 0.12)]);
			const P = [add(hipJ, up, 0.55), add(hipJ, u1, 0.2), L3(hipJ, K, 0.55), add(K, u1, -0.5), add(K, pl, 0.06), add(K, u2, 0.5), L3(K, A, 0.5), add(A, u2, -0.35), add(A, u2, boy ? 0.18 : 0.05)];
			const rr = curve(boy ? [[0, 0.66], [0.12, 0.8], [0.4, 0.75], [0.52, 0.7], [0.7, 0.68], [0.88, 0.7], [0.96, 0.72], [1, 0.66]] : [[0, 0.6], [0.2, 0.62], [0.45, 0.46], [0.55, 0.42], [0.68, 0.43], [0.86, 0.31], [1, 0.27]]);
			const ref = nrm(add(pl, [0, 0, 0])); this.legs[i].set(tubeFn(P, (k) => { const r = rr(k); return [r, r]; }, ref, boy ? (u, k) => 0.05 * sm(0.76, 0.96, k) * Math.sin(k * 74 + Math.sin(u * 6.283) * 1.8) + 0.05 * Math.exp(-Math.pow((k - 0.5) / 0.08, 2)) * Math.sin(k * 60 + u * 6.283) : null));
			const yw = Math.atan2(fr[0], fr[2]); this.shoes[i].matrix.makeTranslation(...A).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(f.pitch ?? 0, yw, 0, 'YXZ'))); this.shoes[i].matrixWorldNeedsUpdate = true; this.shoes[i].visible = p.shoes !== false;
		});
		if (this.skirt) { // sheath around both thighs, waist → just past the knees; works standing, walking and sitting
			const S = WD([1, 0, 0]), kM = L3(kn[0], kn[1], 0.5), sep = Math.abs(dot(sub(kn[0], kn[1]), S)) / 2, dz = Math.hypot(...sub(kn[0], kn[1])) / 2, c0 = W([0, 9.0, 0]), c1 = W([0, HIP - 0.1, 0.02]), v0 = nrm(sub(kM, c1)), end = add(kM, v0, 0.1), sit = clamp(1 - dot(v0, up.map((x) => -x)));
			const P = [c0, c1, L3(c1, end, 0.35), L3(c1, end, 0.7), end], fl = p.flare ?? 0, cz = {};
			this.skirt.set((u, v, i, j) => { let q = cz[j]; if (!q) { const T = nrm(sub(spline(P, Math.min(1, v + 0.03)), spline(P, Math.max(0, v - 0.03)))); q = cz[j] = {p: spline(P, v), F: nrm(cross(S, T).map((x) => -x)), a: curve([[0, 1.0], [0.2, 1.16], [0.34, 1.42], [0.5, 1.5], [1, Math.max(sep + 0.72, lerp(1.72, 1.3, sit)) + fl]])(v), b: curve([[0, 0.72], [0.2, 0.8], [0.34, 1.08], [0.5, lerp(1.2, 0.95, sit)], [1, Math.max(lerp(1.35, 0.8, sit), sit > 0.5 ? 0 : dz * 0.9 + 0.5) + fl]])(v)}; }
				const a = u * 6.283, pl = 1 + 0.05 * v * (((u * 26) % 1) - 0.5) * 2, w = 0.05 * v * Math.sin(a * 3 + t * 2.6) + sw * v; return add(add(q.p, S, -Math.cos(a) * q.a * pl + w), q.F, Math.sin(a) * q.b * pl); });
		}
		// arms
		p.hands.forEach((h, i) => {
			const s = i ? -1 : 1, S = W([s * C.shX, C.shY + (h.shrug ?? 0), h.fwd ?? 0]); const Wr = h.world ? h.at : W(h.at), d = h.world || h.wd ? h.d : WD(h.d), n = h.world || h.wd ? h.n : WD(h.n);
			let D = sub(Wr, S), L = Math.hypot(...D); const mx = C.up + C.fore - 0.03; this.over = (this.over ?? {}); this.over[i] = Math.max(0, L - mx); if (L > mx) { D = D.map((x) => (x * mx) / L); L = mx; } const WR = add(S, D), T = nrm(D);
			const a = (C.up * C.up - C.fore * C.fore + L * L) / (2 * L), hh = Math.sqrt(Math.max(0, C.up * C.up - a * a)); let pl = WD(h.pole ?? [s * 0.5, -1, -0.6]); pl = nrm(add(pl, T, -dot(pl, T))); const E = add(add(S, T, a), pl, hh);
			const m1 = L3(S, E, 0.5), e0 = L3(S, E, 0.8), e1 = L3(E, WR, 0.2), m2 = L3(E, WR, 0.55); const bend = hh / C.up;
			const u0 = nrm(sub(E, S)), r0 = C.slR[0]; const P = [add(S, u0, -r0 * 0.9), add(S, u0, -r0 * 0.1), m1, e0, add(E, pl, -0.1), e1, m2, WR]; const rr = curve([[0, 0.02], [0.02, C.slR[0] * 0.45], [0.05, C.slR[0] * 0.7], [0.09, C.slR[0] * 0.9], [0.14, C.slR[0]], [0.42, C.slR[1]], [0.56, C.slR[1] * 1.04], [0.85, C.slR[2] * 1.06], [0.905, C.slR[2]], [0.93, C.cuff * 1.06], [0.985, C.cuff], [1, C.cuff * 0.86]]);
			const af = tubeFn(P, (k) => { const r = rr(k); return [r, r]; }, pl.map((x) => -x), (u, k) => { const e = Math.exp(-Math.pow((k - 0.56) / 0.13, 2)) * bend, q = Math.exp(-Math.pow((k - 0.84) / 0.07, 2)); return 0.05 * e * Math.sin(k * 48 + Math.sin(u * 6.283) * 1.6) * (0.4 + 0.6 * Math.sin(u * 6.283)) + 0.03 * q * Math.sin(k * 62 + u * 6.283) + 0.02 * Math.sin(k * 26 + u * 12.566); }); this.arms[i].set(af, af.radial);
			this.hands[i].set(add(WR, d, 0.05), d, n, h.shape ?? HANDS.relax); this.hands[i].WR = WR;
		});
		this.head.draw(p.face);
	}
}
/** arm hanging down, s = 1 left, −1 right */
export const DOWN = (s, C, t = 0, k = 0) => ({at: [s * (C.shX + 0.5), C.shY - (C.up + C.fore) * 0.93 + k, 0.5 + 0.05 * Math.sin(t * 1.3 + s)], d: [s * -0.05, -1, 0.12], n: [-s, 0, -0.15], shape: HANDS.relax, pole: [s * 0.6, -0.3, -1]});
