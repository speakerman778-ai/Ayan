// «Полярка 2»: тело бойца, анимация, ragdoll, физика предметов.
// Кости хранят поворот ОТ позы сборки (в позе сборки все кватернионы единичные), матрицы пишем сразу в мировых координатах.
import { T, Kit } from './kit.js';
import * as ORU from './oruzh.js';
const { sin, cos, abs, min, max, PI, sqrt, exp, hypot, floor, sign, atan2, acos } = Math;
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const angd = (a, b) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; };
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q4 = () => new T.Quaternion();

// ====================================================== скелет ======================================================
// у суставов стоят кости-половинки (sho, elb, hip, kne): они поворачиваются на полугол и держат объём на сгибе
const PEL = 0, SPI = 1, CHE = 2, NEC = 3, HEA = 4, ARM = [5, 11], LEG = [17, 23], NB = 29;
const CLA = 0, SHO = 1, UAR = 2, ELB = 3, FAR = 4, HAN = 5, HIP = 0, THI = 1, KNE = 2, SHI = 3, FOO = 4, TOE = 5;
const BP = Array.from({ length: NB }, () => V3());
const L1 = .42, L2 = .41, A1 = .285, A2 = .255;
BP[PEL].set(0, .95, 0); BP[SPI].set(0, 1.06, .01); BP[CHE].set(0, 1.21, .015); BP[NEC].set(0, 1.475, .012); BP[HEA].set(0, 1.565, -.002);
const AD = [], HM = []; // направления руки в сборке; рамка кисти в сборке
for (const k of [0, 1]) {
	const s = k ? 1 : -1, a = ARM[k], l = LEG[k];
	BP[a + CLA].set(s * .035, 1.43, .005); BP[a + SHO].set(s * .187, 1.432, .005); BP[a + UAR].copy(BP[a + SHO]);
	const d1 = V3(s * .52, -.8, -.2).normalize(), d2 = V3(s * .24, -.55, -.8).normalize();
	BP[a + ELB].copy(BP[a + UAR]).addScaledVector(d1, A1); BP[a + FAR].copy(BP[a + ELB]); BP[a + HAN].copy(BP[a + ELB]).addScaledVector(d2, A2);
	AD.push([d1, d2, V3().crossVectors(d1, d2).normalize()]);
	BP[l + HIP].set(s * .098, .93, .005); BP[l + THI].copy(BP[l + HIP]); BP[l + KNE].set(s * .098, .51, .005); BP[l + SHI].copy(BP[l + KNE]); BP[l + FOO].set(s * .098, .1, .005); BP[l + TOE].set(s * .098, .025, -.125);
}
// кисть лепится в рамке рукояти (дуло -Z, верх +Y): точка запястья и направление ладони
const WR = [V3(-.058, -.064, .05), V3(.024, -.046, .09)], PD = [V3(.066, .016, -.05).normalize(), V3(.012, .034, -.078).normalize()];
{
	const m = new T.Matrix4(), f = (y, h) => { const x = V3().crossVectors(y, h).normalize(); return new T.Matrix4().makeBasis(x, y.clone(), V3().crossVectors(x, y)); };
	for (const k of [0, 1]) { const from = f(PD[k], V3(0, 1, 0)), to = f(AD[k][1], k ? V3(0, 1, 0) : V3(.55, .8, 0)); m.copy(to).multiply(from.invert()); const q = Q4().setFromRotationMatrix(m); HM.push({ q, qi: q.clone().invert(), p: BP[ARM[k] + HAN].clone().sub(WR[k].clone().applyQuaternion(q)) }); }
}

// ====================================================== сборщик кожи ======================================================
const hsh = (x, y, z) => { const n = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - floor(n); };
const noi = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z), f = t => t * t * (3 - 2 * t), a = f(x - i), b = f(y - j), c = f(z - k); let r = 0; for (let u = 0; u < 8; u++) r += hsh(i + (u & 1), j + (u >> 1 & 1), k + (u >> 2)) * (u & 1 ? a : 1 - a) * (u & 2 ? b : 1 - b) * (u & 4 ? c : 1 - c); return r; };
const lin = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
/** веса вдоль оси: ключи [координата, кость] по возрастанию, между ними плавно */
const along = (t, K) => { if (t <= K[0][0]) return [[K[0][1], 1]]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const k = sm(K[i - 1][0], K[i][0], t); return [[K[i - 1][1], 1 - k], [K[i][1], k]]; } return [[K[K.length - 1][1], 1]]; };
class Skin {
	constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.m = []; this.si = []; this.sw = []; this.ix = []; }
	push(P, N, u, v, mt, W) {
		this.p.push(P[0], P[1], P[2]); this.n.push(N[0], N[1], N[2]); this.u.push(u, v); this.c.push(mt[0][0], mt[0][1], mt[0][2]); this.m.push(mt[1], mt[2] || 0);
		const w = W.filter(q => q[1] > .001).sort((a, b) => b[1] - a[1]).slice(0, 4); let s = 0; for (const q of w) s += q[1]; for (let i = 0; i < 4; i++) { this.si.push(w[i] ? w[i][0] : 0); this.sw.push(w[i] ? w[i][1] / s : 0); }
		return this.p.length / 3 - 1;
	}
	/** сетка из рядов точек. o: wrap, w(i,j,P)|[[кость,1]], c(i,j,P)|[цвет,шер,мет], cap0, cap1, out(P)->наружу */
	grid(G, o) {
		const R = G.length, C = G[0].length, wr = o.wrap !== false, w = typeof o.w === 'function' ? o.w : () => o.w, col = typeof o.c === 'function' ? o.c : () => o.c, cen = G.map(r => { const c = [0, 0, 0]; for (const q of r) for (let i = 0; i < 3; i++) c[i] += q[i] / C; return c; });
		const at = (i, j) => G[i][wr ? (j % C + C) % C : cl(j, 0, C - 1)], nr = []; let ok = 0;
		for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
			const a = at(i, j - 1), b = at(i, j + 1), c = at(max(0, i - 1), j), d = at(min(R - 1, i + 1), j), ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2];
			const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = hypot(x, y, z) || 1, P = G[i][j], q = o.out ? o.out(P) : [P[0] - cen[i][0], P[1] - cen[i][1], P[2] - cen[i][2]]; nr.push([x / l, y / l, z / l]); ok += sign(x * q[0] + y * q[1] + z * q[2]);
		}
		const f = ok < 0 ? -1 : 1, base = this.p.length / 3, W = wr ? C + 1 : C; let v = 0;
		for (let i = 0; i < R; i++) {
			if (i) { const a = cen[i], b = cen[i - 1]; v += max(.002, wr ? hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) : hypot(...[0, 1, 2].map(q => G[i][C >> 1][q] - G[i - 1][C >> 1][q]))); } let u = 0;
			for (let j = 0; j < W; j++) { const P = at(i, j), n = nr[i * C + j % C]; if (j) { const a = at(i, j - 1); u += hypot(P[0] - a[0], P[1] - a[1], P[2] - a[2]); } this.push(P, [n[0] * f, n[1] * f, n[2] * f], u, v, col(i, j % C, P), w(i, j % C, P)); }
		}
		const t = (a, b, c) => f > 0 ? this.ix.push(a, b, c) : this.ix.push(a, c, b);
		for (let i = 0; i < R - 1; i++) for (let j = 0; j < W - 1; j++) { const a = base + i * W + j, b = a + 1, c = a + W, d = c + 1; t(a, b, d); t(a, d, c); }
		for (const [on, i, z] of [[o.cap0, 0, -1], [o.cap1, R - 1, 1]]) if (on) {
			const k = i ? i - 1 : 1, n = [0, 1, 2].map(q => cen[i][q] - cen[k][q]), l = hypot(...n) || 1, N = n.map(q => q / l), bulge = typeof on === 'number' ? on : 0, m = this.push(cen[i].map((q, a) => q + N[a] * bulge), N, 0, v, col(i, 0, cen[i]), w(i, 0, cen[i]));
			const e = []; for (let j = 0; j < C; j++) { if (bulge) e.push(base + i * W + j); else e.push(this.push(G[i][j], N, G[i][j][0], G[i][j][2], col(i, j, G[i][j]), w(i, j, G[i][j]))); }
			for (let j = 0; j < C; j++) { const a = e[j], b = e[(j + 1) % C]; (z > 0 ? t : (p, q, r) => t(p, r, q))(m, a, b); }
		}
		return this;
	}
	/** подсумок: мягкая коробка на поверхности. P центр основания, N наружу, U вверх */
	pouch(P, N, U, w, h, d, c, W, o = {}) {
		const n = V3(...N).normalize(), r = V3().crossVectors(V3(...U), n).normalize(), u = V3().crossVectors(n, r), G = [], b = o.r || min(w, h) * .16, tp = o.taper || 0;
		for (const [z, k] of [[o.sink === undefined ? -.012 : o.sink, 1], [d * .78, 1 - tp * .5], [d, 1 - min(.3, .012 / min(w, h) * 2) - tp]]) { const a = w / 2 * k, e = h / 2 * k; G.push([[a, -e + b], [a, e - b], [a - b, e], [-a + b, e], [-a, e - b], [-a, -e + b], [-a + b, -e], [a - b, -e]].map(([x, y]) => [0, 1, 2].map(q => P[q] + r.getComponent(q) * x + u.getComponent(q) * (y + (o.sag || 0) * -z) + n.getComponent(q) * z))); }
		return this.grid(G, { c, w: W, cap1: .0015 });
	}
	/** любая геометрия Kit на одной кости (или с весами по точке) */
	kit(g, W) { const A = g.attributes, f = typeof W === 'function' ? W : () => W; for (let i = 0; i < A.position.count; i++) { const G = (a, n) => Array.from({ length: n }, (_, q) => a.array[i * n + q]), P = G(A.position, 3), m = G(A.mr, 2); this.ix.push(this.push(P, G(A.normal, 3), ...G(A.uv, 2), [G(A.color, 3), m[0], m[1]], f(P))); } return this; }
	/** затенение складок и стыков: сумма перекрытий от соседних точек */
	shade(R = .11, F = 1) {
		const p = this.p, n = this.n, N = p.length / 3, ar = new Float32Array(N), ix = this.ix; for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [ix[i] * 3, ix[i + 1] * 3, ix[i + 2] * 3], ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], s = hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 6; ar[ix[i]] += s; ar[ix[i + 1]] += s; ar[ix[i + 2]] += s; }
		const H = new Map(), key = (x, y, z) => (x + 40) * 10000 + (y + 40) * 100 + z + 40; for (let i = 0; i < N; i++) { const k = key(floor(p[i * 3] / R), floor(p[i * 3 + 1] / R), floor(p[i * 3 + 2] / R)); let a = H.get(k); if (!a) H.set(k, a = []); a.push(i); }
		for (let i = 0; i < N; i++) {
			const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], a = n[i * 3], b = n[i * 3 + 1], c = n[i * 3 + 2], X = floor(x / R), Y = floor(y / R), Z = floor(z / R); let o = 0;
			for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (let w = -1; w < 2; w++) { const L = H.get(key(X + u, Y + v, Z + w)); if (L) for (const j of L) { const dx = p[j * 3] - x, dy = p[j * 3 + 1] - y, dz = p[j * 3 + 2] - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > R * R || d2 < 1e-7) continue; const d = sqrt(d2), h = (dx * a + dy * b + dz * c) / d; if (h > .12) o += ar[j] * h * (1 - d / R) / (d2 + ar[j] + .0004); } }
			const k = mix(.34, 1, exp(-o * 1.15 * F)); this.c[i * 3] *= k; this.c[i * 3 + 1] *= k; this.c[i * 3 + 2] *= k;
		}
		return this;
	}
	geo() { const g = new T.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new T.Float32BufferAttribute(a, k)); f('position', this.p, 3); f('normal', this.n, 3); f('uv', this.u, 2); f('color', this.c, 3); f('mr', this.m, 2); g.setAttribute('skinIndex', new T.Uint8BufferAttribute(this.si, 4)); f('skinWeight', this.sw, 4); g.setIndex(this.ix); return g; }
}

// ====================================================== фигура ======================================================
const spw = (c, n) => sign(c) * abs(c) ** (2 / n);
/** таблица сечений: [y, полуширина, перед, спина, центр z, квадратность] */
const table = K => y => { if (y <= K[0][0]) return K[0]; for (let i = 1; i < K.length; i++) if (y <= K[i][0]) { const a = K[i - 1], b = K[i], k = (y - a[0]) / (b[0] - a[0]), p = K[max(0, i - 2)], q = K[min(K.length - 1, i + 1)]; return a.map((v, j) => { if (!j) return y; const m0 = (b[j] - p[j]) / max(1e-4, b[0] - p[0]) * (b[0] - a[0]), m1 = (q[j] - v) / max(1e-4, q[0] - a[0]) * (b[0] - a[0]), k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * v + (k3 - 2 * k2 + k) * m0 + (-2 * k3 + 3 * k2) * b[j] + (k3 - k2) * m1; }); } return K[K.length - 1]; };
const TOR = table([[.80, .198, .145, .158, .008, 2.5], [.86, .196, .142, .155, .008, 2.5], [.94, .186, .134, .142, .006, 2.4], [1.0, .176, .128, .125, .004, 2.4], [1.08, .176, .132, .118, .005, 2.4], [1.18, .186, .14, .124, .008, 2.5], [1.28, .2, .146, .132, .01, 2.6], [1.36, .206, .138, .134, .012, 2.6], [1.42, .196, .118, .126, .014, 2.4], [1.455, .162, .098, .114, .014, 2.2], [1.485, .112, .086, .1, .012, 2], [1.515, .083, .08, .086, .008, 2]]);
const ringY = (f, y, C, off = 0, d) => Array.from({ length: C }, (_, j) => { const t = j / C * PI * 2; return surf(f, t, y, off + (d ? d(t) : 0)); });
const surf = (f, t, y, off = 0) => { const [, a, bf, bb, cz, n] = f(y), c = cos(t), s = sin(t); return [(a + off) * spw(c, n), y, cz - ((s > 0 ? bf : bb) + off) * spw(s, n)]; };
const surfN = (f, t, y) => { const a = surf(f, t - .06, y), b = surf(f, t + .06, y), c = surf(f, t, y - .015), d = surf(f, t, y + .015), u = [0, 1, 2].map(q => b[q] - a[q]), v = [0, 1, 2].map(q => d[q] - c[q]), n = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]], P = surf(f, t, y), l = hypot(...n) * (n[0] * P[0] + n[2] * (P[2] - .01) < 0 ? -1 : 1); return n.map(q => q / l); };
const torW = P => along(P[1], [[.97, PEL], [1.07, SPI], [1.24, CHE]]);
/** складка: острый гребень */
const ridge = a => { const s = abs(sin(a)); return 1 - 2 * s * (1.6 - .6 * s); };
const PAL = [
	{ jac: '#7c8894', pan: '#56606b', ves: '#3a424b', pou: '#4a545f', hel: '#8b96a1', glo: '#2a3038', boo: '#2b2d31', bal: '#3a444f', band: '#2174b4', web: '#2c343e', pack: '#4a5767', lens: '#20344a' },
	{ jac: '#7a6a46', pan: '#514630', ves: '#3f3a26', pou: '#544a30', hel: '#6d6040', glo: '#3b2f22', boo: '#33271c', bal: '#4a3e2a', band: '#c95f14', web: '#322c1e', pack: '#5a4e33', lens: '#3a2a16' }
];
const cache = new Map();
/** фигура: команда 0/1, вариант 0..2 */
export function soldierGeo(team, va) {
	const key = team * 8 + va; if (cache.has(key)) return cache.get(key);
	const K = new Skin(), pal = PAL[team], seed = team * 7.3 + va * 3.1, C = {}; for (const k in pal) C[k] = lin(pal[k]);
	/** ткань: пятна выцветания, грязь снизу; d: тень складки */
	const cloth = (c, ro = .93, d = 0, P) => { const n = noi(P[0] * 14 + seed, P[1] * 14, P[2] * 14 + 9) * .6 + noi(P[0] * 38, P[1] * 38 + seed, P[2] * 38) * .4, m = (.84 + n * .32) * (1 - d) * (P[1] < .5 ? mix(.8, 1, sm(.05, .5, P[1])) : 1); return [[c[0] * m, c[1] * m, c[2] * m], ro, 0]; };
	const M = (c, ro = .9, me = 0) => (i, j, P) => { const m = .92 + noi(P[0] * 30, P[1] * 30, P[2] * 30 + seed) * .16; return [[c[0] * m, c[1] * m, c[2] * m], ro, me]; };

	// ---- куртка: торс, низ, ворот
	{
		const ys = [.835, .84, .865, .895, .925, .955, .985, 1.015, 1.045, 1.075, 1.11, 1.27, 1.36, 1.42, 1.45, 1.48, 1.505], CC = 24, wr = (t, y) => { const e = sm(.9, .96, y) * (1 - sm(1.1, 1.2, y)); return e * .0075 * ridge(y * 44 + sin(t * 2 + 1) * 1.2 + noi(cos(t) * 2, y * 8, sin(t) * 2 + seed) * 3) + (1 - e) * .004 * (noi(cos(t) * 3 + 5, y * 18, sin(t) * 3 + seed) - .5) * 2; };
		K.grid([ys.map((y, i) => ringY(TOR, y, CC, i ? .004 + .012 * sm(.95, .84, y) : -.01, t => i ? wr(t, y) : 0))].flat(), { w: (i, j, P) => { const s = P[0], w = torW(P); if (P[1] < .95) { const k = sm(.97, .85, P[1]) * .95, r = sm(-.06, .06, s); return [[PEL, 1 - k], [LEG[0] + HIP, k * (1 - r)], [LEG[1] + HIP, k * r]]; } return w; }, c: (i, j, P) => { const t = j / CC * PI * 2; return cloth(C.jac, .92, cl(-wr(t, P[1]) * 40, -.06, .3), P); } });
		// ворот-валик и капюшон сзади
		const col = []; for (let i = 0; i < 5; i++) { const a = i / 4 * PI, r = .017 + .004 * sin(a); col.push(Array.from({ length: 16 }, (_, j) => { const t = j / 16 * PI * 2, bk = max(0, -sin(t)), R = .079 + cos(PI - a) * r * (i === 0 ? .6 : 1) + bk * .012; return [cos(t) * R * 1.02, 1.5 + i * .013 - (sin(t) > 0 ? .012 * sin(t) : 0) + bk * .006, .008 - sin(t) * R * 1.03]; })); }
		K.grid(col, { w: (i, j, P) => [[CHE, 1 - i * .14], [NEC, i * .14]], c: (i, j, P) => cloth(C.jac, .92, i === 4 ? .3 : 0, P) });
		const hood = []; for (let i = 0; i < 7; i++) { const a = i / 6 * PI * 1.15; hood.push(Array.from({ length: 11 }, (_, j) => { const t = PI + (j / 10) * PI, e = sin(j / 10 * PI) ** .6, R = .1 + (.052 * e) * (1 - cos(a)) * .5, y = 1.505 - .085 * e * (1 - cos(a)) * .55 + .03 * sin(a) * e; return [cos(t) * R * 1.12, y + .006 * sin(j * 1.9 + i), .02 - sin(t) * (R + .012 * sin(a))]; })); }
		K.grid(hood, { wrap: false, out: P => [P[0], .06, P[2]], w: [[CHE, 1]], c: (i, j, P) => cloth(C.jac, .94, .05 + .12 * (.5 + .5 * sin(j * 1.9 + i)), P) });
	}
	// ---- рукава, нарукавные повязки, кисти
	for (const k of [0, 1]) {
		const s = k ? 1 : -1, a = ARM[k], S = BP[a + UAR], [d1, d2] = AD[k], E = BP[a + FAR], hinge = AD[k][2], pt = t => t < A1 ? S.clone().addScaledVector(d1, t) : E.clone().addScaledVector(d2, t - A1);
		const RT = table([[-.07, .05, .05, .05, 0, 2], [-.03, .074, .078, .078, 0, 2], [.02, .078, .079, .08, 0, 2], [.08, .073, .074, .075, 0, 2], [.16, .067, .068, .068, 0, 2], [.24, .062, .064, .063, 0, 2], [A1, .06, .06, .066, 0, 2], [.33, .06, .06, .061, 0, 2], [.4, .058, .058, .058, 0, 2], [.47, .051, .051, .05, 0, 2], [.505, .05, .05, .05, 0, 2], [.522, .043, .043, .043, 0, 2]]);
		const fr = t => { const k2 = sm(A1 - .05, A1 + .05, t), d = d1.clone().lerp(d2, k2).normalize(), v = V3().crossVectors(hinge, d).normalize(); return [pt(t), hinge, v]; }; // v: вперёд-внутрь сгиба
		const fold = (t, th) => { const e = exp(-(((t - A1) / .075) ** 2)), w = exp(-(((t - .47) / .05) ** 2)), u = exp(-(((t - .05) / .05) ** 2)); return (e * (.0055 + .004 * max(0, sin(th))) + w * .0045 + u * .004 + .0018) * ridge(t * 56 + sin(th + k * 2) * 1.3 + noi(t * 14, cos(th), sin(th) + seed + k * 5) * 2.4); };
		const ring = (t, off, C2, wr) => { const [c, U, V] = fr(t), [, ra, rf, rb] = RT(t); return Array.from({ length: C2 }, (_, j) => { const th = j / C2 * PI * 2, d = off + (wr ? fold(t, th) : 0), x = cos(th) * (ra + d), y = sin(th) * ((sin(th) > 0 ? rf : rb) + d); return [c.x + U.x * x + V.x * y, c.y + U.y * x + V.y * y, c.z + U.z * x + V.z * y]; }); };
		const wA = t => along(t, [[-.09, CHE], [-.045, a + CLA], [.0, a + SHO], [.075, a + UAR], [A1 - .055, a + UAR], [A1, a + ELB], [A1 + .055, a + FAR], [2, a + FAR]]);
		const ts = [-.07, -.04, -.01, .02, .05, .08, .11, .15, .19, .215, .238, .258, .276, .293, .31, .33, .355, .38, .405, .43, .455, .475, .495, .524], CA = 12;
		K.grid(ts.map(t => ring(t, 0, CA, t < .5)), { w: i => wA(ts[i]), c: (i, j, P) => cloth(C.jac, .92, cl(-fold(ts[i], j / CA * PI * 2) * 45, -.05, .3) + (i > 22 ? .25 : 0), P) });
		const bt = [.112, .114, .148, .182, .184], bo = [-.003, .0045, .006, .0045, -.003]; K.grid(bt.map((t, i) => ring(t, bo[i], 12)), { w: i => wA(bt[i]), c: M(C.band, .75) });
		// карман на плече
		{ const [c, U, V] = fr(.06), o = U.clone().multiplyScalar(-1).addScaledVector(V, -.1).normalize(); if (o.x * s < 0) o.multiplyScalar(-1); const q = c.clone().addScaledVector(o, .076), up = d1.clone().negate(); K.pouch(q.toArray(), o.toArray(), up.toArray(), .062, .072, .012, M(C.pou), wA(.06)); }
		// перчатка
		const H = HM[k], put = P => { const q = V3(...P).applyQuaternion(H.q).add(H.p); return [q.x, q.y, q.z]; }, hw = [[a + HAN, 1]], gc = M(C.glo, .8);
		const tube = (pts, rs, C2, caps, W = hw, c = gc, el = 1, up = [0, 1, 0]) => { const G = pts.map((p, i) => { const q = V3(...pts[max(0, i - 1)]), n = V3(...pts[min(pts.length - 1, i + 1)]), d = n.sub(q).normalize(), x = V3(...up).addScaledVector(d, -V3(...up).dot(d)).normalize(), y = V3().crossVectors(d, x), r = rs[i], [ra, rb] = Array.isArray(r) ? r : [r * el, r]; return Array.from({ length: C2 }, (_, j) => { const t = j / C2 * PI * 2, u = cos(t) * ra, v = sin(t) * rb; return put([p[0] + x.x * u + y.x * v, p[1] + x.y * u + y.y * v, p[2] + x.z * u + y.z * v]); }); }); K.grid(G, { w: W, c, ...caps }); };
		const fin = (pts, r) => { const e = pts.length - 1, a = pts[e], b = pts[e - 1], l = hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), tip = a.map((v, i) => v + (v - b[i]) / l * r * .75); tube([...pts, tip], [...pts.map((_, i) => r * (1 - i * .035) * (i === 1 || i === 2 ? 1.05 : 1)), r * .55], 6, { cap1: r * .22 }); };
		if (k) { // правая: обхватывает рукоять, указательный у спуска
			tube([[.024, -.05, .1], [.027, -.036, .074], [.031, -.022, .044], [.035, -.012, .016], [.035, -.008, -.002]], [[.031, .023], [.036, .021], [.045, .019], [.046, .0155], [.043, .011]], 10, { cap1: .003 });
			fin([[.036, .03, .008], [.036, .036, -.018], [.027, .036, -.04], [.012, .034, -.052]], .0112);
			for (let i = 0; i < 3; i++) { const y = .004 - i * .0228, z = i * .006; fin([[.037, y + .001, .008 + z], [.0365, y, -.018 + z], [.026, y - .001, -.038 + z], [.004, y - .001, -.045 + z], [-.018, y, -.04 + z], [-.0275, y + .001, -.022 + z]], .0118 - i * .0006); }
			fin([[.022, .002, .062], [.004, .022, .052], [-.016, .032, .034], [-.027, .032, .01], [-.029, .028, -.012]], .0135);
		} else { // левая: ладонь снизу, пальцы справа, большой слева
			tube([[-.064, -.066, .056], [-.046, -.06, .035], [-.024, -.054, .014], [.0, -.05, .002], [.014, -.047, -.002]], [[.023, .031], [.021, .036], [.0175, .044], [.0145, .046], [.011, .044]], 10, { cap1: .003 });
			for (let i = 0; i < 4; i++) { const z = -.036 + i * .0232, y = i === 3 ? .003 : 0; fin([[.008, -.047, z], [.026, -.042 + y, z], [.0375, -.026 + y, z - .001], [.0395, -.004 + y * 2, z - .003], [.033, .014 - y * 3, z - .004]], .0116 - (i === 3 ? .0012 : 0)); }
			fin([[-.04, -.058, .018], [-.043, -.04, -.012], [-.0415, -.014, -.032], [-.036, .008, -.046]], .0135);
		}
		// накладка на костяшки и манжета
		{ const [c, r] = k ? [[.046, -.006, .02], [1, 0, .15]] : [[-.012, -.066, .006], [-.35, -1, 0]], n = V3(...r).normalize().applyQuaternion(H.q), u = V3(...(k ? [0, 1, 0] : [0, 0, -1])).applyQuaternion(H.q); K.pouch(put(c), n.toArray(), u.toArray(), .03, .072, .0065, M(C.web, .7), hw, { r: .008 }); }
		const ct = [.468, .472, .5, .522, .54, .552], cr = [.01, .0075, .0035, .003, .001, -.004]; K.grid(ct.map((t, i) => { const [c, U, V] = fr(t), r = RT(min(t, .5))[1] + cr[i] - (t > .52 ? (t - .52) * .5 : 0); return Array.from({ length: 12 }, (_, j) => { const th = j / 12 * PI * 2, x = cos(th) * r, y = sin(th) * r; return [c.x + U.x * x + V.x * y, c.y + U.y * x + V.y * y, c.z + U.z * x + V.z * y]; }); }), { w: i => along(ct[i], [[.5, a + FAR], [.56, a + HAN]]), c: (i, j, P) => i === 2 || i === 3 ? M(C.web, .8)(i, j, P) : gc(i, j, P) });
	}
	// ---- штаны
	{
		const PT = table([[.8, .15, .125, .145, .008, 2.3], [.9, .176, .13, .148, .008, 2.4], [.99, .165, .12, .12, .006, 2.4]]); K.grid([.8, .84, .9, .96].map(y => ringY(PT, y, 18)), { w: (i, j, P) => { const k = sm(.95, .82, P[1]) * .95, r = sm(-.05, .05, P[0]); return [[PEL, 1 - k], [LEG[0] + HIP, k * (1 - r)], [LEG[1] + HIP, k * r]]; }, c: (i, j, P) => cloth(C.pan, .94, .1, P), cap0: .01 });
	}
	const LG = table([[.165, .052, .058, .064, .008, 2], [.18, .063, .069, .075, .008, 2], [.215, .07, .076, .08, .008, 2], [.29, .068, .073, .079, .008, 2], [.36, .069, .073, .083, .008, 2], [.43, .067, .072, .081, .007, 2], [.51, .068, .073, .073, .004, 2.1], [.6, .077, .083, .082, .003, 2.1], [.7, .087, .095, .094, .003, 2.1], [.8, .096, .107, .112, .004, 2.1], [.88, .1, .115, .13, .004, 2.1], [.93, .098, .11, .125, .004, 2.1]]);
	for (const k of [0, 1]) {
		const s = k ? 1 : -1, l = LEG[k], cx = s * .098, CL = 14, wL = y => along(y, [[.44, l + SHI], [.51, l + KNE], [.58, l + THI], [.8, l + THI], [.9, l + HIP]]);
		const fold = (y, th) => { const kn = exp(-(((y - .5) / .07) ** 2)), an = exp(-(((y - .25) / .07) ** 2)), hp = exp(-(((y - .84) / .07) ** 2)); return (kn * (.0055 + .004 * max(0, -sin(th))) + an * .0075 + hp * .005 + .0022) * ridge(y * 50 + sin(th * 1 + s) * 1.5 + noi(y * 12, cos(th) + s, sin(th) + seed) * 2.6); };
		const lx = (P, off = 0) => [P[0] + cx, P[1], P[2]], ys = [.165, .172, .188, .206, .224, .244, .264, .288, .315, .345, .38, .415, .446, .468, .49, .512, .536, .564, .6, .645, .69, .735, .775, .81, .845, .885, .92];
		K.grid(ys.map(y => ringY(LG, y, CL, 0, t => fold(y, t)).map(P => { if (P[0] * s < -.088 && y > .78) P[0] = -s * .088; return lx(P); })), { w: (i, j, P) => wL(P[1]), c: (i, j, P) => cloth(C.pan, .94, cl(-fold(ys[i], j / CL * PI * 2) * 40, -.06, .32), P) });
		// наколенник: чаша с кантом и ремнями
		const kp = []; for (let i = 0; i < 7; i++) { const v = i / 6, y = mix(.432, .588, v); kp.push(Array.from({ length: 9 }, (_, j) => { const u = j / 8 * 2 - 1, wd = 1.02 * (1 - .35 * abs(v * 2 - 1) ** 3), e = min(1, 5 * (1 - abs(u))) * min(1, 6 * min(v, 1 - v)), t = PI / 2 - u * wd, b = 1 - (v * 2 - 1) ** 2; return lx(surf(LG, t, y, -.004 + e * (.014 + .01 * b * (1 - u * u)))); })); }
		K.grid(kp, { wrap: false, out: P => [P[0] - cx, 0, P[2]], w: [[l + KNE, .55], [l + SHI, .3], [l + THI, .15]], c: (i, j, P) => { const e = i < 1 || i > 5 || j < 1 || j > 7; return M(e ? C.web : C.ves, e ? .9 : .62)(i, j, P); } });
		for (const y of [.462, .56]) K.grid([[-.012, .003], [0, .009], [.012, .003]].map(([d, o]) => ringY(LG, y + d, 12, o).map(P => lx(P))), { w: wL(y), c: M(C.web) });
		// карман на бедре
		{ const y = .7, P = lx(surf(LG, s > 0 ? -.12 : PI + .12, y)), N = [s, 0, .12]; if (!(k && va !== 2)) K.pouch(P, N, [0, 1, 0], .12, .15, .02, (i, j, Q) => cloth(C.pan, .94, i ? 0 : .3, Q), wL(y), { taper: .06 }).pouch([P[0] + s * .012, y + .058, P[2]], N, [0, 1, 0], .126, .044, .013, (i, j, Q) => cloth(C.pan, .94, .06, Q), wL(y)); }
		// ботинок: сечения наклоняются от голени к носку. [верх y,z, низ y,z, полуширина]
		const bt = [[.24, -.05, .24, .062, .05], [.205, -.054, .205, .068, .052], [.17, -.056, .165, .07, .05], [.135, -.062, .11, .078, .047], [.118, -.073, .06, .086, .046], [.106, -.088, .018, .076, .044], [.096, -.106, .014, -.0, .044], [.084, -.13, .014, -.07, .049], [.074, -.155, .014, -.125, .053], [.066, -.182, .014, -.172, .05], [.052, -.203, .016, -.2, .038]].map(r => r.map((v, i) => i === 1 || i === 3 ? v + .005 : v)), CB = 12;
		const fw = P => along(P[2], [[-.15, l + TOE], [-.1, l + FOO]]), bw = i => i < 4 ? along(bt[i][0], [[.13, l + FOO], [.24, l + SHI]]) : null;
		K.grid(bt.map(([y1, z1, y0, z0, w], i) => Array.from({ length: CB }, (_, j) => { const t = j / CB * PI * 2, c = cos(t), q = sin(t), n = i > 4 ? 2.6 : 2.1, sg = spw(q, n), y = (y1 + y0) / 2 + (y1 - y0) / 2 * sg, z = (z1 + z0) / 2 + (z1 - z0) / 2 * sg, lace = q > .8 && i > 0 && i < 8 ? .004 * (i % 2 ? 1 : -.2) : 0; return [cx + w * spw(c, n), y + lace * (i > 4 ? 1 : 0), z - (i > 4 ? 0 : lace)]; })), { w: (i, j, P) => bw(i) || fw(P), c: (i, j, P) => { const t = sin(j / CB * PI * 2); return t > .75 && i > 0 && i < 8 ? M(C.web, .85)(i, j, P) : M(C.boo.map(v => v * (i === 8 || i === 4 ? 1.35 : 1)), i > 7 ? .5 : .62)(i, j, P); }, cap1: .006 });
		const ol = t => { const c = cos(t), q = sin(t), z = q > 0 ? -.045 - .168 * spw(q, 2.3) : -.045 + .135 * spw(-q, 2.5), w = .046 + .012 * sm(.0, -.13, z) - .003 * sm(.02, .08, z); return [w * spw(c, 2.5), z]; };
		K.grid([[.031, -.004], [.029, .005], [.016, .005], [.0, .002]].map(([y, o]) => Array.from({ length: 14 }, (_, j) => { const [x, z] = ol(j / 14 * PI * 2), q = 1 + o / .06; return [cx + x * q, y + (z > .03 ? 0 : z < -.17 ? .008 : 0), -.045 + (z + .045) * (1 + o / .15) + .005]; })), { w: (i, j, P) => fw(P), c: M(C.boo.map(v => v * .55), .9), cap1: true, out: P => [P[0] - cx, 0, P[2] + .045] });
	}
	// ---- ремень с подсумками
	const onT = (t, y, off = 0) => surf(TOR, t, y, off), nT = (t, y) => surfN(TOR, t, y), up = [0, 1, 0], wv = P => torW(P);
	K.grid([[-.024, .004], [-.021, .015], [.021, .015], [.024, .004]].map(([d, o]) => ringY(TOR, .985 + d, 24, o)), { w: [[PEL, .85], [SPI, .15]], c: M(C.web, .8) });
	K.pouch(onT(PI / 2, .985, .012), nT(PI / 2, .985), up, .062, .05, .01, M([.05, .052, .055], .45, .5), [[PEL, .85], [SPI, .15]]);
	const belt = (t, w, h, d, y = .955, c = C.pou) => { const P = onT(t, y, .008), N = nT(t, y), W = [[PEL, 1]]; N[1] = 0; K.pouch(P, N, up, w, h, d, M(c), W).pouch([P[0] + N[0] * d * .3, y + h * .3, P[2] + N[2] * d * .3], N, up, w * 1.05, h * .42, d * .76, M(c.map(v => v * .86)), W); };
	belt(PI * .82, .07, .11, .045); belt(PI * 1.22, .12, .13, .06, .945); belt(PI * 1.72, .085, .1, .05); if (va === 1) belt(PI * 1.47, .15, .11, .055, .96);
	// кобура на правом бедре
	if (va !== 2) { const l = LEG[1], W = [[l + THI, .8], [l + HIP, .2]], x = .098 + .1, y = .78; K.pouch([x, y, -.002], [1, .05, .02], [0, 1, .1], .075, .16, .036, M(C.web, .75), W, { taper: .08 }).pouch([x + .012, y + .085, .012], [1, .05, 0], [0, 1, .25], .036, .07, .024, M([.035, .037, .04], .5, .3), W); for (const d of [-.03, .045]) K.grid([[-.013, .003], [0, .008], [.013, .003]].map(([e, o]) => ringY(LG, .77 + d + e, 12, o).map(P => { P[0] = max(-.09, P[0]) + .098; return P; })), { w: [[l + THI, 1]], c: M(C.web) }); }
	// ---- бронежилет: пояс, пластины, лямки
	{
		const vy = [1.075, 1.082, 1.12, 1.175, 1.23, 1.262, 1.27]; K.grid(vy.map((y, i) => ringY(TOR, y, 24, [.0, .016, .021, .022, .021, .016, 0][i])), { w: (i, j, P) => wv(P), c: (i, j, P) => M(C.ves.map(v => v * (i % 2 ? 1 : .9)))(i, j, P) });
		const plate = (c0, y0, y1, w0, w1, th, c) => { const G = []; const R = 9, CO = 11; for (let i = 0; i < R; i++) { const v = i / (R - 1), y = mix(y0, y1, v), w = mix(w0, w1, sm(.55, 1, v)); G.push(Array.from({ length: CO }, (_, j) => { const u = j / (CO - 1) * 2 - 1, e = (min(1, (1 - abs(u)) * 6) * min(1, min(v, 1 - v) * 9)) ** .7, x = u * w, f = TOR(y), a = f[1], dep = (c0 > 0 ? f[2] : f[3]), z = dep * (1 - (min(.93, abs(x) / a)) ** 2.5) ** (1 / 2.5); return [x, y, f[4] - c0 * (z + -.004 + e * th - .006 * u * u)]; })); } K.grid(G, { wrap: false, out: P => [0, 0, -c0], w: (i, j, P) => wv(P), c: (i, j, P) => { const e = i < 1 || i > 7 || j < 1 || j > 9; return M(c.map(v => v * (e ? .7 : i % 2 ? 1.06 : .94)))(i, j, P); } }); };
		plate(1, 1.09, 1.435, .148, .1, .04, C.ves); plate(-1, 1.08, 1.45, .15, .11, .036, C.ves);
		for (const s of [-1, 1]) { const LP = [[1.36, -.158, .088], [1.405, -.142, .092], [1.452, -.108, .098], [1.482, -.055, .1], [1.49, .01, .1], [1.476, .07, .099], [1.44, .122, .096], [1.38, .15, .09]], G = LP.map(([y, z, x], i) => { const A = LP[max(0, i - 1)], B = LP[min(7, i + 1)], l = hypot(B[0] - A[0], B[1] - A[1]), ny = (B[1] - A[1]) / l, nz = -(B[0] - A[0]) / l; return [[-.032, -.012], [-.027, .009], [.027, .009], [.032, -.012]].map(([q, h]) => [s * x + q, y + ny * h - q * s * .38 * max(0, ny), z + nz * h]); }); K.grid(G, { wrap: false, out: P => [0, P[1] - 1.3, P[2]], w: [[CHE, .9], [ARM[s > 0 ? 1 : 0] + CLA, .1]], c: M(C.ves.map(v => v * 1.12)) }); }
		// подсумки магазинов
		const fz = (x, y) => { const f = TOR(y); return f[4] - f[2] * (1 - (min(.93, abs(x) / f[1])) ** 2.5) ** (1 / 2.5) - .034; }, fr = (x, y, w, h, d, c = C.pou, o) => K.pouch([x, y, fz(x, y)], [x * 1.1, 0, -1], up, w, h, d, M(c), P => wv([0, y, 0]), o);
		if (va === 0) for (let i = -1; i < 2; i++) { fr(i * .084, 1.165, .076, .135, .034); fr(i * .084, 1.215, .08, .05, .042, C.pou.map(v => v * .85)); fr(i * .084, 1.196, .022, .052, .046, C.web, { r: .003 }); }
		if (va === 1) { for (let i = -1; i < 2; i += 2) { fr(i * .062, 1.16, .11, .125, .045); fr(i * .062, 1.205, .115, .055, .052, C.pou.map(v => v * .85)); } }
		if (va === 2) { for (let i = 0; i < 4; i++) { fr((i - 1.5) * .062, 1.16, .055, .12, .036, i % 2 ? C.pou : C.pou.map(v => v * .9)); fr((i - 1.5) * .062, 1.215, .058, .035, .042, C.web); } }
		fr(-.045, 1.325, .11, .075, .02, C.pou.map(v => v * 1.08)); fr(.075, 1.32, .04, .1, .03, C.web); fr(-.045, 1.392, .085, .022, .012, C.band);
		// рация слева на боку спереди: корпус, антенна, гарнитура
		for (const s of [-1, 1]) { const t = s > 0 ? PI * .06 : PI * .94, y = 1.17, P = onT(t, y, .02), N = nT(t, y); N[1] = 0; K.pouch(P, N, up, s < 0 ? .066 : .1, s < 0 ? .15 : .11, .042, M(C.pou), wv([0, y])); }
		{ const kk = new Kit(), P = onT(PI * .94, 1.27, .034); kk.rbox(['#24282d', .55, .1], .05, .07, .032, .005, P[0], P[1] - .01, P[2]).cyl(['#15171a', .6], .0055, .07, P[0] - .012, P[1] + .058, P[2], 0, 0, .06, .004, 6).tube(['#121416', .7], [[P[0] + .015, 1.29, P[2]], [-.17, 1.36, -.1], [-.12, 1.44, -.1], [-.095, 1.49, -.03]], .0035, 5, 10); K.kit(kk.geo(), Q => wv([0, 1.27 + (Q[1] - 1.27) * .3])); }
	}
	// ---- рюкзак
	{
		const bx = (y0, y1, w, z0, z1, c, o = {}) => { const G = [], R = 6; for (let i = 0; i < R; i++) { const v = i / (R - 1), y = mix(y0, y1, v), e = sqrt(max(.12, 1 - abs(v * 2 - 1) ** 5)); G.push(Array.from({ length: 12 }, (_, j) => { const t = (j + .5) / 12 * PI * 2, d = 1 + .035 * (noi(cos(t) * 2 + seed, y * 14, sin(t) * 2) - .5) * 2; return [(o.x || 0) + w / 2 * (o.x ? 1 : mix(.92, 1, e)) * spw(cos(t), 4) * d * mix(.86, 1, e), y, mix(z0, z1, .5 + .5 * spw(sin(t), 3.5) * d * mix(.8, 1, e))]; })); } K.grid(G, { w: (i, j, P) => wv([0, max(1.15, P[1])]), c: (i, j, P) => cloth(c, .92, i === 0 || i === R - 1 ? .2 : 0, P), cap0: .008, cap1: .012 }); };
		const z = .155; if (va === 0) { bx(1.07, 1.45, .3, z, z + .15, C.pack); bx(1.1, 1.27, .22, z + .13, z + .195, C.pou); bx(1.4, 1.475, .31, z - .005, z + .165, C.pack.map(v => v * .9)); }
		if (va === 1) { bx(1.12, 1.42, .24, z, z + .1, C.pack); bx(1.14, 1.34, .1, z + .09, z + .13, C.pou); const kk = new Kit(); kk.cyl(['#15171a', .6], .006, .5, -.09, 1.62, z + .06, .12, 0, .1, .0025, 6).cyl(['#1c1f23', .6], .012, .05, -.075, 1.42, z + .035, .12, 0, .1, .009, 8); K.kit(kk.geo(), [[CHE, 1]]); }
		if (va === 2) { bx(1.05, 1.44, .31, z, z + .17, C.pack); bx(1.09, 1.24, .1, z + .15, z + .2, C.pou, { x: .075 }); bx(1.09, 1.24, .1, z + .15, z + .2, C.pou, { x: -.075 }); const G = []; for (let i = 0; i < 9; i++) { const x = (i / 8 - .5) * .42, r = .056 * (i % 8 ? 1 : .9) * (i === 2 || i === 6 ? .93 : 1); G.push(Array.from({ length: 12 }, (_, j) => { const t = j / 12 * PI * 2; return [x, 1.49 + cos(t) * r, z + .085 + sin(t) * r]; })); } K.grid(G, { w: [[CHE, 1]], c: (i, j, P) => cloth(i === 2 || i === 6 ? C.web : C.pan.map(v => v * 1.15), .95, 0, P), cap0: true, cap1: true }); }
		K.pouch([0, 1.33, z + (va === 1 ? .1 : va ? .17 : .15)], [0, 0, 1], up, .16, .035, .008, M(C.band, .75), [[CHE, 1]], { sink: -.02 });
	}
	// ---- голова: балаклава, маска, наушники, каска
	{
		const HT = table([[1.47, .066, .058, .07, .008, 2], [1.51, .061, .062, .066, .002, 2], [1.532, .057, .086, .07, -.004, 2.1], [1.555, .063, .1, .078, -.006, 2.2], [1.59, .07, .102, .088, -.004, 2.2], [1.63, .075, .096, .097, -.002, 2.1], [1.68, .079, .099, .103, -.002, 2.1], [1.72, .076, .094, .1, -.002, 2], [1.75, .06, .075, .08, 0, 2]]), HC = 18, ys = [1.475, 1.495, 1.512, 1.526, 1.538, 1.555, 1.573, 1.59, 1.607, 1.63, 1.68, 1.73];
		const nose = (t, y) => { const d = abs(angd(t, PI / 2)); return .021 * exp(-((d / .2) ** 2)) * exp(-(((y - 1.592) / .017) ** 2)) + .004 * exp(-((d / .5) ** 2)) * exp(-(((y - 1.558) / .009) ** 2)); };
		const nw = P => along(P[1], [[1.47, CHE], [1.5, NEC], [1.545, HEA]]);
		K.grid(ys.map((y, i) => ringY(HT, y, HC, i < 4 ? .003 * ridge(y * 90) : 0, t => nose(t, y))), { w: (i, j, P) => nw(P), c: (i, j, P) => cloth(C.bal, .95, i < 4 ? .12 * (i % 2) : 0, P) });
		const HW = [[HEA, 1]], pat = (t0, t1, y0, y1, R, CO, off, c, ey = 0) => { const G = []; for (let i = 0; i < R; i++) { const v = i / (R - 1); G.push(Array.from({ length: CO }, (_, j) => { const u = j / (CO - 1), n = abs(u * 2 - 1), nz = max(0, 1 - n * 5), y = mix(y0 + nz * ey + n ** 4 * .008, y1 - n ** 4 * .006, v); const e = min(1, min(v, 1 - v) * (R - 1), min(u, 1 - u) * (CO - 1)); return surf(HT, mix(t0, t1, u), y, off(e, n)); })); } K.grid(G, { wrap: false, out: P => [P[0], 0, P[2]], w: HW, c }); };
		pat(.42, PI - .42, 1.6, 1.678, 6, 13, (e, n) => e ? .026 + .006 * (1 - n) : .004, M(C.web, .55), .014);
		pat(.52, PI - .52, 1.61, 1.669, 4, 11, (e, n) => (e ? .036 : .029) + .006 * (1 - n), (i, j, P) => [C.lens, .08, .55], .014);
		K.grid([[-.013, .003], [-.01, .006], [.01, .006], [.013, .003]].map(([d, o]) => ringY(HT, 1.643 + d, 18, o)), { w: HW, c: M(C.web) });
		// каска: край выше над ушами, ниже на затылке
		const full = va === 2, a = .118, bf = .126, bb = .142, top = 1.808, RH = 8, CH = 22, rim = t => { const s = sin(t), c = abs(cos(t)); return s > 0 ? mix(full ? 1.645 : 1.672, 1.69, s ** 1.5) : mix(full ? 1.645 : 1.672, full ? 1.605 : 1.628, (-s) ** .7); }, he = (t, v, off = 0) => { const y0 = rim(t), ang = v * PI / 2, r = cos(ang) ** .82, y = y0 + (top - y0) * sin(ang) ** 1.02, fl = 1 + .035 * (1 - v) ** 6; return [(a + off) * r * fl * spw(cos(t), 2.15), y + off * sin(ang), .0 - ((sin(t) > 0 ? bf : bb) + off) * r * fl * spw(sin(t), 2.1)]; };
		const hv = [0, .07, .2, .36, .53, .71, .88], G = [Array.from({ length: CH }, (_, j) => { const P = he(j / CH * PI * 2, 0); return [P[0] * .68, P[1] + .03, P[2] * .7]; }), Array.from({ length: CH }, (_, j) => { const P = he(j / CH * PI * 2, 0); return [P[0] * .965, P[1] - .002, P[2] * .965]; }), ...hv.map((v, i) => Array.from({ length: CH }, (_, j) => { const t = j / CH * PI * 2; return he(t, v, i > 1 ? .0025 * ridge(t * 3 + v * 5 + noi(cos(t) * 2, v * 4, sin(t) * 2 + seed) * 3) : 0); }))];
		K.grid(G, { w: HW, c: (i, j, P) => i < 2 ? M(C.web)(i, j, P) : cloth(C.hel, .88, i === 2 ? .18 : 0, P), cap1: .004, out: P => [P[0], P[1] - 1.66, P[2]] });
		// резинка-лента с цветом команды, рельсы, крепление, подсумок-противовес
		K.grid([[.15, .001], [.17, .0055], [.29, .0055], [.31, .001]].map(([v, o]) => Array.from({ length: CH }, (_, j) => he(j / CH * PI * 2, v, o))), { w: HW, c: (i, j, P) => { const t = j % CH, bk = t > 13 && t < 20; return M(bk || t === 2 || t === 9 ? C.band : C.web, .8)(i, j, P); } });
		K.pouch(he(PI / 2, .42, -.002), [0, .45, -1], up, .046, .05, .013, M([.05, .052, .055], .5, .3), HW).pouch(he(-PI / 2, .3, -.004), [0, .3, 1], up, .075, .062, .024, M(C.pou), HW);
		if (!full) for (const s of [-1, 1]) {
			const e = [], kk = new Kit(), dk = ['#1b1e22', .6, .1]; K.pouch(he(s > 0 ? 0 : PI, .1, -.004), [s, .1, 0], up, .1, .022, .014, M([.03, .032, .035], .55, .2), HW);
			kk.ball(dk, .034, s * .094, 1.622, .006, .6, 1.12, .92, 9).cyl(dk, .035, .016, s * .084, 1.622, .006, 0, 0, PI / 2, .037, 9); if (s < 0) kk.tube(dk, [[-.1, 1.6, -.015], [-.092, 1.572, -.06], [-.058, 1.556, -.108]], .003, 5, 8).cap(dk, .0065, .012, -.05, 1.555, -.114, 0, 0, 1.2, 6); K.kit(kk.geo(), HW);
			void e;
		} else for (const s of [-1, 1]) K.pouch(he(s > 0 ? -.1 : PI + .1, .1, -.006), [s, -.1, 0], up, .09, .05, .014, M(C.web), HW);
		// ремешок под подбородком
		for (const s of [-1, 1]) { const P0 = [s * .083, 1.655, .02], P1 = [s * .062, 1.555, -.03], P2 = [0, 1.518, -.072], Gs = []; for (let i = 0; i < 7; i++) { const v = i / 6, q = [0, 1, 2].map(c => (1 - v) ** 2 * P0[c] + 2 * v * (1 - v) * P1[c] + v * v * P2[c]); const w = .0075; Gs.push([[q[0] + s * .006, q[1], q[2] - w], [q[0] + s * .008, q[1] - .002 - v * .003, q[2] + w]]); } K.grid(Gs, { wrap: false, out: P => [P[0], -.05, 0], w: HW, c: M(C.web) }); }
	}
	K.shade(); const g = K.geo(); g.computeBoundingSphere(); cache.set(key, g); return g;
}

// ====================================================== анимация ======================================================
const X = V3(1, 0, 0), Y = V3(0, 1, 0), Z = V3(0, 0, 1), UP = Y;
/** пружина [x, v]: неявная, не взрывается при любом dt */
const spr = (s, t, w, dt, z = 1) => { const f = 1 + 2 * dt * z * w, h = dt * w * w, d = 1 / (f + dt * h), x = (f * s[0] + dt * s[1] + dt * h * t) * d; s[1] = (s[1] + h * (t - s[0])) * d; return s[0] = x; };
const lut = (v, a) => { for (let i = 2; i < a.length; i += 2) if (v <= a[i]) return mix(a[i - 1], a[i + 1], cl((v - a[i - 2]) / (a[i] - a[i - 2]))); return a[a.length - 1]; };
/** шагов в секунду (полных циклов из двух шагов) и доля опоры от скорости: звук шагов может брать отсюда */
export const cadence = (v, cr = 0) => lut(v, [0, .72, 1.4, 1.02, 2.6, 1.5, 4, 1.74, 5.3, 1.88]) * (1 + .1 * cr);
const duty = (v, cr) => lut(v, [0, .7, 1.4, .6, 2.6, .47, 4, .39, 5.3, .34]) + .04 * cr;
const t1 = V3(), t2 = V3(), t3 = V3(), t4 = V3(), t5 = V3(), m1 = new T.Matrix4(), q1 = Q4(), q2 = Q4(), q3 = Q4(), ONE = V3(1, 1, 1), E1 = new T.Euler(0, 0, 0, 'YXZ');
const eul = (q, yaw, pitch, roll) => q.setFromEuler(E1.set(pitch, yaw, roll, 'YXZ'));
/** рамка кости: ось шарнира h и направление d */
const frame = (q, h, d) => { t5.crossVectors(h, d).normalize(); t4.crossVectors(d, t5); return q.setFromRotationMatrix(m1.makeBasis(t4, d, t5)); };
const DOWN = V3(0, -1, 0), LQI = frame(Q4(), X, DOWN).clone().invert(), AQI = AD.map(([a, b, h]) => [frame(Q4(), h, a).clone().invert(), frame(Q4(), h, b).clone().invert()]);
/** двухзвенная цепь: пишет сустав в out, возвращает изгиб-направление в t3 */
const ik2 = (S, W, a, b, pole, out) => { t1.subVectors(W, S); let d = t1.length() || 1e-4; t1.divideScalar(d); d = cl(d, abs(a - b) + .02, (a + b) * .998); const x = (a * a - b * b + d * d) / (2 * d), h = sqrt(max(0, a * a - x * x)); t3.copy(pole).addScaledVector(t1, -pole.dot(t1)).normalize(); return out.copy(S).addScaledVector(t1, x).addScaledVector(t3, h); };

// карта под ногами: сетка коробок, общая для тел и предметов
const GRID = { cs: 2, x0: 0, z0: 0, w: 0, h: 0, c: [], none: [] };
const setGrid = boxes => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const q of boxes) { a = min(a, q.x0); b = max(b, q.x1); c = min(c, q.z0); d = max(d, q.z1); } if (!boxes.length) a = b = c = d = 0; GRID.x0 = a - 2; GRID.z0 = c - 2; GRID.w = Math.ceil((b - a + 4) / GRID.cs) + 1; GRID.h = Math.ceil((d - c + 4) / GRID.cs) + 1; GRID.c = Array.from({ length: GRID.w * GRID.h }, () => []); const M = .6; for (const q of boxes) for (let i = floor((q.x0 - M - GRID.x0) / GRID.cs); i <= floor((q.x1 + M - GRID.x0) / GRID.cs); i++) for (let j = floor((q.z0 - M - GRID.z0) / GRID.cs); j <= floor((q.z1 + M - GRID.z0) / GRID.cs); j++) if (i >= 0 && j >= 0 && i < GRID.w && j < GRID.h) GRID.c[i + j * GRID.w].push(q); };
const cell = (x, z) => { const i = floor((x - GRID.x0) / GRID.cs), j = floor((z - GRID.z0) / GRID.cs); return i >= 0 && j >= 0 && i < GRID.w && j < GRID.h ? GRID.c[i + j * GRID.w] : GRID.none; };
/** высота опоры под точкой не выше top */
export const floorAt = (x, z, top) => { let y = 0; for (const b of cell(x, z)) if (b.y1 <= top && b.y1 > y && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) y = b.y1; return y; };

const ganch = new Map(), anch = id => { if (!ganch.has(id)) ganch.set(id, ORU.gunParts(id)); return ganch.get(id); }, ggeo = new Map(), ggeoOf = id => { if (!ggeo.has(id)) ggeo.set(id, ORU.gunGeo(id)); return ggeo.get(id); };
const HM2 = [1.35, 0, .15]; // поворот левой кисти на магазине
export const JN = { hipL: 0, hipR: 1, shL: 2, shR: 3, neck: 4, head: 5, elL: 6, elR: 7, haL: 8, haR: 9, knL: 10, knR: 11, anL: 12, anR: 13, toL: 14, toR: 15, front: 16, back: 17 };
const JB = [[LEG[0] + HIP], [LEG[1] + HIP], [ARM[0] + SHO], [ARM[1] + SHO], [NEC], [HEA, 0, 1.65, -.012], [ARM[0] + FAR], [ARM[1] + FAR], [ARM[0] + HAN], [ARM[1] + HAN], [LEG[0] + SHI], [LEG[1] + SHI], [LEG[0] + FOO], [LEG[1] + FOO], [LEG[0] + TOE, -.098, .03, -.17], [LEG[1] + TOE, .098, .03, -.17], [CHE, 0, 1.25, -.15], [CHE, 0, 1.27, .17]].map(([b, x, y, z]) => ({ b, p: x === undefined ? BP[b].clone() : V3(x, y, z) }));
let PH = null; // последняя созданная физика

export class Body {
	constructor(mat, team, i) {
		this.team = team; this.va = [0, 1, 2, 0][i % 4]; this.i = i; this.root = new T.Group(); this.mat = mat;
		this.b = Array.from({ length: NB }, () => { const b = new T.Bone(); b.matrixAutoUpdate = false; b.matrixWorldAutoUpdate = false; return b; });
		this.q = this.b.map(() => Q4()); this.p = BP.map(v => v.clone());
		const inv = BP.map(v => new T.Matrix4().makeTranslation(-v.x, -v.y, -v.z)); this.sk = new T.Skeleton(this.b, inv);
		const g = soldierGeo(team, this.va), m = this.mesh = new T.SkinnedMesh(g, mat('cloth')); m.bind(this.sk, new T.Matrix4()); m.boundingSphere = new T.Sphere(V3(0, .95, 0), 1.7); m.castShadow = m.receiveShadow = true; this.root.add(m);
		this.gun = new T.Mesh(undefined, mat('gun')); this.gun.castShadow = this.gun.receiveShadow = true; this.root.add(this.gun); this.mag = new T.Mesh(undefined, mat('gun')); this.mag.castShadow = true; this.mag.visible = false; this.root.add(this.mag);
		this.muzzle = V3(); this.eject = V3(); this.gunId = ''; this.J = new Float64Array(54); this.Jv = new Float64Array(54);
		this.ft = [0, 1].map(k => ({ k, x: 0, y: 0, z: 0, yaw: 0, pit: 0, st: 0, fx: 0, fy: 0, fz: 0, fw: 0, fp: 0, u0: 0, t: 0, dur: .3, rx: 0, ry: 0, rz: 0, slip: 0 }));
		this.S = {}; for (const n of ['vf', 'vs', 'ax', 'az', 'leg', 'cr', 'car', 'rdy', 'drop', 'land', 'kick', 'hp', 'hy', 'hr', 'eyeX', 'eyeZ', 'lean', 'mv', 'air', 'bl', 'climb', 'rel', 'psway', 'dr', 'sig', 'back']) this.S[n] = [0, 0];
		this.reset();
	}
	reset() { this.rag = null; this.first = true; this.ph = this.i * .37 % 1; this.moving = false; this.back = false; this.cool = 0; this.hp = 100; this.dead = 0; for (const n in this.S) { this.S[n][0] = this.S[n][1] = 0; } this.gun.visible = true; this.mag.visible = false; if (this.gunRb) { this.gunRb.dead = true; this.gunRb = null; } this.root.visible = true; }
	/** толчок попадания: направление полёта пули в мире, часть тела */
	hit(part, ix, iy, iz) { const c = cos(this.yaw || 0), s = sin(this.yaw || 0), l = hypot(ix, iy, iz) || 1, f = -(ix * s + iz * c) / l, r = (ix * c - iz * s) / l, k = part === 'leg' ? .5 : part === 'head' ? 1.2 : 1; this.S.hp[1] += -f * 2.6 * k; this.S.hr[1] += -r * 2.2 * k; this.S.hy[1] += (r * .8 + (this.i % 2 ? 1 : -1) * .9) * k; if (part === 'leg') this.S.land[1] -= .9; }
	shot() { this.S.kick[1] += this.gunId === 'kuvalda' || this.gunId === 'iceberg' ? 34 : this.gunId === 'granit' ? 17 : 11; }

	update(e, dt, o = {}) {
		const id = o.id || this.gunId || 'granit', time = o.time || 0; if (id !== this.gunId) { this.gunId = id; this.gun.geometry = ggeoOf(id); const P = anch(id); this.A = P.anchor; if (P.geo.mag) this.mag.geometry = P.geo.mag; }
		if (!e.alive) { if (!this.rag) this.die(e, null, PH); this.ragPose(dt); this.write(); return; }
		if (this.rag) this.reset();
		dt = min(dt, .1); this.pose(e, dt, id, time); this.write(); this.keep(dt);
	}
	/** запомнить суставы и их скорости: из них стартует падение */
	keep(dt) { const J = this.J, v = this.Jv; for (let i = 0; i < 18; i++) { const { b, p } = JB[i]; t1.subVectors(p, BP[b]).applyQuaternion(this.q[b]).add(this.p[b]); for (let a = 0; a < 3; a++) { const n = t1.getComponent(a), k = i * 3 + a; if (dt > 1e-4) v[k] = this.fresh ? 0 : mix(v[k], (n - J[k]) / dt, .6); J[k] = n; } } this.fresh = false; }
	write() { for (let i = 0; i < NB; i++) this.b[i].matrixWorld.compose(this.p[i], this.q[i], ONE); this.mesh.position.set(this.p[PEL].x, this.p[PEL].y - .95, this.p[PEL].z); }

	// ---------- ноги ----------
	gait(e, dt, y0) {
		const S = this.S, v = hypot(e.vx, e.vz), yaw = e.yaw, sy = sin(yaw), cy = cos(yaw), cr = S.cr[0]; if (this.first) for (const f of this.ft) { f.st = 0; }
		const air = !e.ground || e.climb > 0; let mv = this.moving ? v > .25 : v > .5; if (air) mv = false;
		// куда повернуть таз: вперёд-вбок или задом
		let tgt = this.pistol ? -.12 : -.38; const vy = v > .3 ? atan2(-e.vx, -e.vz) : yaw;
		if (v > .5) { const a = angd(yaw, vy); this.back = abs(a) > (this.back ? 1.45 : 1.85); tgt = this.back ? angd(PI, a) * .6 : cl(a * .62, -.95, .95); }
		const leg = spr(S.leg, tgt, 9, dt), py = this.py = yaw + leg;
		const sp = spr(S.mv, v, 16, dt), D = this.D = duty(sp, cr), F = cadence(sp, cr), run = this.run = sm(1.9, 4.4, sp) * (1 - .5 * cr);
		// смена режима
		if (mv && !this.moving && !air) { const d = this.ft.map(f => (f.x - e.x) * e.vx + (f.z - e.z) * e.vz), k = d[0] < d[1] ? 0 : 1; this.ph = (D + .5 * k) % 1; }
		if (mv) this.ph = (this.ph + F * dt) % 1; this.moving = mv;
		const lat = mix(.1, .062, run), sb = this.back ? -1 : 1;
		for (const f of this.ft) {
			const s = f.k ? 1 : -1, ph = (this.ph + .5 * f.k) % 1;
			if (air) { // ноги висят относительно таза
				if (f.st !== 3) { f.st = 3; f.rx = f.x - e.x; f.ry = f.y - y0; f.rz = f.z - e.z; }
				const c = e.climb || 0, up = cl(e.vy / 5, -1, 1), lead = f.k === 0; let h, w; if (c > 0) { const k = sin(PI * cl(c)); h = lead ? .08 + .1 * k : .3 + .3 * k; w = lead ? -.2 : .3 * k; } else { h = lead ? .14 + .1 * max(0, up) : .26 - .06 * max(0, -up); w = lead ? .16 : -.2; if (up < -.5) { h *= .35; w *= .7; } }
				const k = 1 - exp(-dt * 11), px = cos(py) * lat * 1.3 * s - sin(py) * w, pz = -sin(py) * lat * 1.3 * s - cos(py) * w; f.rx += (px - f.rx) * k; f.rz += (pz - f.rz) * k; f.ry += (h - f.ry) * k; f.x = e.x + f.rx; f.y = y0 + f.ry; f.z = e.z + f.rz; f.pit += ((lead ? .25 : .75) - f.pit) * k; f.yaw += angd(f.yaw, py + s * -.08) * k; continue;
			}
			if (f.st === 3) { f.st = 0; f.y = floorAt(f.x, f.z, e.y + .5); if (f.y < e.y - .5) f.y = e.y; f.pit = min(f.pit, .5); f.own = 0; }
			// цели
			let tx, tz, tw; if (mv) { const T0 = 1 / F, left = f.st === 1 && !f.own ? (ph < D ? 0 : (1 - ph) * T0) : f.own ? (1 - f.t) * f.dur : 0, ah = v * D * T0 * .43, ux = e.vx / v, uz = e.vz / v; tx = e.x + e.vx * left + ux * ah + cos(py) * lat * s; tz = e.z + e.vz * left + uz * ah - sin(py) * lat * s; tw = py - s * .1; }
			else { const kn = sm(.5, 1, cr), lx = s < 0 ? mix(-.125, -.16, kn) : mix(.135, .12, kn), lz = s < 0 ? mix(-.15, -.27, kn) : mix(.15, .33, kn), w = this.pistol ? .5 + .5 * kn : 1; tx = e.x + cy * lx + sy * lz * w; tz = e.z - sy * lx + cy * lz * w; tw = yaw + (s < 0 ? .04 : mix(-.5, -.2, kn)); }
			if (this.first) { f.x = tx; f.z = tz; f.yaw = tw; f.y = e.y; f.pit = 0; f.st = 0; f.own = 0; }
			const ty = () => { const h = floorAt(tx, tz, e.y + .5); return h < e.y - .5 ? e.y : h; };
			const lift = (own, dur) => { f.st = 1; f.own = own; f.t = 0; f.dur = dur; f.fx = f.x; f.fy = f.y; f.fz = f.z; f.fw = f.yaw; f.fp = f.pit; f.u0 = own ? 0 : cl((ph - D) / (1 - D)); };
			if (f.st === 0) {
				const far = hypot(f.x - e.x, f.z - e.z);
				if (mv && ph >= D && ph < D + (1 - D) * .75) lift(0, 0); else if (mv && far > mix(.78, .86, run)) lift(1, .16);
				else if (!mv) { const g = this.ft[1 - f.k], er = hypot(f.x - tx, f.z - tz) + abs(angd(f.yaw, tw)) * .28; f.er = er; if (er > (v > .3 ? .1 : .15) && g.st === 0 && er >= (g.er || 0) - .02) lift(1, .27 + min(.1, er * .15)); }
			}
			const pl = mix(.5, .98, run) * (this.back ? .4 : 1) * sm(.4, 1.4, sp), pe = this.back ? .3 * sm(.4, 1.5, sp) : mix(-.24, -.08, run) * sm(.4, 1.4, sp);
			if (f.st === 1) {
				let u; if (f.own) { f.t += dt / f.dur; u = f.t; } else { u = mv ? (cl((ph - D) / (1 - D)) - f.u0) / (1 - f.u0) : 1; if (!mv || ph < D) { if (!mv) { f.own = 1; f.t = f.uu || .5; f.dur = .3; u = f.t; } else u = 1; } }
				f.uu = u; const w = cl(u), k = w * w * (3 - 2 * w), H = (mv ? mix(.075, .3, run) + .05 * cr : .065) * (f.own && mv ? .5 : 1), gy = ty();
				f.x = mix(f.fx, tx, k); f.z = mix(f.fz, tz, k); f.y = mix(f.fy, gy, sm(.1, .8, w)) + H * sin(PI * w ** .8) ** 1.15; f.yaw = f.fw + angd(f.fw, tw) * k;
				const pk = mv ? f.fp + mix(.12, .5, run) * (this.back ? .3 : 1) : .3, en = mv ? pe : 0; f.pit = w < .3 ? mix(f.fp, pk, sm(0, .3, w)) : mix(pk, en, sm(.3, .95, w));
				if (u >= 1) { f.st = 0; f.own = 0; f.x = tx; f.z = tz; f.y = gy; f.yaw = tw; }
			} else if (mv) { const q = cl(ph / D); f.pit = this.back ? (q < .35 ? mix(f.pit, .3 * (1 - q / .35), .5) : mix(f.pit, 0, 1 - exp(-dt * 20))) : q < .22 ? mix(f.pit, 0, 1 - exp(-dt * 26)) : pl * sm(.42, 1.02, q) ** 1.4; }
			else { const kn = sm(.5, 1, cr); f.pit += ((s > 0 ? 1.12 * kn : 0) - f.pit) * (1 - exp(-dt * 11)); }
		}
	}
	/** положение голеностопа по стопе: перекат через носок или пятку */
	ankle(f, pit, out, q) { const pz = pit > 0 ? -.13 : .085, c = cos(pit), s = sin(pit), ay = .1, az = -pz, y = ay * c + az * s, z = az * c - ay * s + pz; out.set(f.x + sin(f.yaw) * z, f.y + y, f.z + cos(f.yaw) * z); if (q) eul(q, f.yaw, -pit, 0); return out; }

	pose(e, dt, id, time) {
		const S = this.S, p = this.p, q = this.q, A = this.A, yaw = e.yaw, y0 = e.y + (e.sy || 0), v = hypot(e.vx, e.vz), sy = sin(yaw), cy = cos(yaw), pis = this.pistol = id === 'iskra';
		if (this.lx !== undefined && hypot(e.x - this.lx, e.z - this.lz) > 1.6) this.first = true; this.lx = e.x; this.lz = e.z; this.yaw = yaw; if (this.first) { S.cr[0] = cl((1.75 - e.h) / .55); S.leg[0] = -.38; S.rdy[0] = 1; this.fresh = true; }
		const cr = spr(S.cr, cl((1.75 - e.h) / .55), 20, dt);
		// новый выстрел виден по скачку cool
		if (e.cool > this.cool + .02 && e.cool > 0) this.shot(); this.cool = e.cool || 0;
		if (e.hp < this.hp - .5 && !this.hitDone) this.S.hp[1] -= 1.6; this.hitDone = false; this.hp = e.hp;
		const wasAir = this.wasAir, vyP = this.vyP || 0; if (e.ground && wasAir) S.land[1] -= cl(-vyP * .42, .3, 3.2); this.wasAir = !e.ground; if (!e.ground) this.vyP = e.vy;
		this.gait(e, dt, y0); this.first = false;
		const run = this.run, D = this.D, mvK = sm(.3, 1.4, S.mv[0]), w2 = PI * 2, ph = this.ph;
		// ускорение -> наклон
		const f0 = -(e.vx * sy + e.vz * cy), s0 = e.vx * cy - e.vz * sy, pf = S.vf[0], ps = S.vs[0]; spr(S.vf, f0, 13, dt); spr(S.vs, s0, 13, dt); const af = spr(S.ax, cl(S.vf[1] / 22, -1, 1), 10, dt), as = spr(S.az, cl(S.vs[1] / 22, -1, 1), 10, dt); void pf; void ps;
		const air = spr(S.air, e.ground ? 0 : 1, 14, dt), clm = spr(S.climb, e.climb > 0 ? sin(PI * cl(e.climb * .9 + .05)) : 0, 18, dt), land = spr(S.land, 0, 13, dt, .55), aim = e.aim || 0;
		const hot = aim > .05 || e.spot > 0 || e.cool > -1.2 && e.cool !== 0 || this.hot > 0; this.hot = (e.cool > 0 ? 1.4 : max(0, (this.hot || 0) - dt));
		const rel = e.reload > 0 ? 1 - e.reload / (e.reloadT || this.relT || (this.relT = e.reload)) : 0; if (!(e.reload > 0)) this.relT = 0; const relK = spr(S.rel, e.reload > 0 && rel < .9 ? 1 : 0, 11, dt), car = spr(S.car, clm > .1 ? .8 : hot || e.reload > 0 ? 0 : v > 3.6 ? 1 : v > .6 ? .3 : .22, hot ? 16 : 7, dt), dr = spr(S.dr, cl((e.draw || 0) / .4), 16, dt), kick = spr(S.kick, 0, 30, dt, .62);
		const hP = spr(S.hp, 0, 9, dt, .5), hY = spr(S.hy, 0, 9, dt, .5), hR = spr(S.hr, 0, 9, dt, .5), br = sin(time * 1.55 + this.i * 2) * (1 + run * .8);
		// таз: перенос веса, покачивание
		const mid = w2 * (ph - D / 2), dirF = this.back ? -1 : 1, lead = -cos(w2 * ph) * mvK * mix(.09, .17, run) * dirF, roll = -cos(mid) * mvK * .045, sway = -cos(mid) * mvK * mix(.024, .014, run), bob = cos(2 * mid) * mvK * mix(.014, -.034, sm(1.7, 3.2, S.mv[0])) * (1 - .5 * cr);
		const lean = .1 + run * .17 * cl(S.vf[0] / 4, -.6, 1) + af * .13 + cr * .33 + air * .06 + clm * .3 - land * .5, side = -(S.vs[0] * .012 + as * .09), pit = cl((e.pitch || 0) + (e.rp || 0), -1.2, 1.2), ay = yaw + (e.ry || 0), blade = spr(S.bl, pis ? -.12 : mix(-.55, -.34, max(relK, car)), 9, dt);
		eul(q[PEL], this.py + lead, -lean * .5 + pit * .06, roll + side * .5);
		eul(q[CHE], yaw + blade - lead * .55 * (1 - aim * .7) + hY * .5, -lean * 1.05 + pit * .42 + kick * .03 + hP * .55 + br * .008, side - roll * .5 + hR * .45);
		q[SPI].copy(q[PEL]).slerp(q[CHE], .5);
		// голова смотрит туда же, куда прицел; щека к прикладу
		eul(q[HEA], ay + blade * .06 + hY * .5, pit * .92 - .02 + hP * .5 - clm * .15, mix(0, pis ? -.03 : -.15, (1 - car) * (1 - relK * .8)) + hR * .3);
		q[NEC].copy(q[CHE]).slerp(q[HEA], .5);
		const chain = () => { p[SPI].subVectors(BP[SPI], BP[PEL]).applyQuaternion(q[PEL]).add(p[PEL]); p[CHE].subVectors(BP[CHE], BP[SPI]).applyQuaternion(q[SPI]).add(p[SPI]); p[NEC].subVectors(BP[NEC], BP[CHE]).applyQuaternion(q[CHE]).add(p[CHE]); p[HEA].subVectors(BP[HEA], BP[NEC]).applyQuaternion(q[NEC]).add(p[NEC]); };
		// ставим таз так, чтобы глаза были на высоте глаз игрока
		p[PEL].set(0, 0, 0); chain(); t2.set(0, 1.645, -.1).sub(BP[HEA]).applyQuaternion(q[HEA]).add(p[HEA]);
		const ex = spr(S.eyeX, (t2.x * cy - t2.z * sy) * .7, 14, dt), ez = spr(S.eyeZ, (-(t2.x * sy + t2.z * cy) - .1) * .72, 14, dt), lx = cos(this.py), lz = -sin(this.py);
		p[PEL].set(e.x - cy * ex + sy * ez + lx * sway, 0, e.z + sy * ex + cy * ez + lz * sway); const eyeY = y0 + e.h - .15; p[PEL].y = eyeY - .012 - t2.y + bob + land * .5 - run * .012 + br * .002;
		// достаёт ли опорная нога: сначала поднимаем пятку, потом опускаем таз
		let need = 0; const HIPp = [0, 1].map(() => null); void HIPp;
		for (const f of this.ft) { const l = LEG[f.k], H = p[l + HIP]; H.subVectors(BP[l + HIP], BP[PEL]).applyQuaternion(q[PEL]).add(p[PEL]); let pt = f.pit; const mx = (L1 + L2) * .992; if (f.st === 0) { for (let i = 0; i < 6; i++) { const d = this.ankle(f, pt, t1).distanceTo(H); if (d <= mx || pt > 1.15) break; pt = max(pt, 0) + max(.02, (d - mx) * 5); } f.vp = pt; const d = this.ankle(f, pt, t1).distanceTo(H); if (d > mx) { const dy = H.y - t1.y, hr2 = d * d - dy * dy; need = max(need, dy - sqrt(max(.04, mx * mx - hr2))); } } else f.vp = pt; }
		const drop = max(need, spr(S.drop, need, 14, dt)); if (drop > 0) p[PEL].y -= min(drop, .3); chain();
		for (const f of this.ft) {
			const k = f.k, l = LEG[k], s = k ? 1 : -1, H = p[l + HIP]; H.subVectors(BP[l + HIP], BP[PEL]).applyQuaternion(q[PEL]).add(p[PEL]); const AN = this.ankle(f, f.vp, p[l + FOO], q[l + FOO]); eul(q[l + TOE], f.yaw, f.st === 0 ? min(0, -f.vp * .12) : -f.vp * .55, 0); if (f.vp < 0) q[l + TOE].copy(q[l + FOO]);
			t2.subVectors(AN, H); const d = t2.length(), mx = (L1 + L2) * .997; if (d > mx) { AN.copy(H).addScaledVector(t2, mx / d); f.over = d - mx; } else f.over = 0;
			// колено смотрит между носком и тазом, чуть наружу
			const kyw = f.yaw + angd(f.yaw, this.py) * .4 - s * mix(.06, .16, cr) * (s < 0 ? 1.4 : .5); t2.set(-sin(kyw), .12, -cos(kyw)); ik2(H, AN, L1, L2, t2, p[l + KNE]); p[l + SHI].copy(p[l + KNE]); p[l + THI].copy(H);
			t2.subVectors(p[l + KNE], H).normalize(); t1.crossVectors(t2, t3).normalize(); frame(q[l + THI], t1, t2).multiply(LQI); t2.subVectors(AN, p[l + KNE]).normalize(); t1.subVectors(AN, H).normalize().cross(t3).normalize(); frame(q[l + SHI], t1, t2).multiply(LQI);
			q[l + KNE].copy(q[l + THI]).slerp(q[l + SHI], .5); q[l + HIP].copy(q[PEL]).slerp(q[l + THI], .55); p[l + TOE].subVectors(BP[l + TOE], BP[l + FOO]).applyQuaternion(q[l + FOO]).add(AN);
		}
		// ---------- оружие: приклад в плече ----------
		const Qa = eul(q1, ay, pit + (e.pitch - pit) * 0, 0), G = this.gun.position, Qg = this.gun.quaternion, rl = relK * (pis ? .6 : 1);
		eul(Qg, .52 * car + .22 * rl + sin(time * .9 + this.i) * .006, -.62 * car + .3 * rl - .75 * dr + kick * .035 + br * .003, .18 * car + .42 * rl).premultiply(Qa);
		if (pis) { t2.set(.012, -.06 - A.sight[1] - .05 * (1 - aim) - .16 * car - .08 * rl - .2 * dr, -.44 + .12 * rl + .14 * car + kick * .05); t2.applyQuaternion(Qa); t1.set(0, 1.645, -.1).sub(BP[HEA]).applyQuaternion(q[HEA]).add(p[HEA]); G.copy(t1).add(t2); }
		else { t2.set(.108 - .03 * car - .02 * rl, 1.418 - .028 * (1 - aim) - .05 * car - .045 * rl - .1 * dr - .1 * clm, -.128 - .03 * rl).sub(BP[CHE]).applyQuaternion(q[CHE]).add(p[CHE]); t2.addScaledVector(t1.set(0, 0, 1).applyQuaternion(Qg), kick * .022); G.copy(t2).sub(t1.set(...A.stock).applyQuaternion(Qg)); }
		// голова тянется к прицелу
		{ const E = t1.set(0, 1.645, -.1).sub(BP[HEA]).applyQuaternion(q[HEA]).add(p[HEA]), L = t2.set(...A.sight).applyQuaternion(Qg).add(G), d = t3.set(0, 0, 1).applyQuaternion(Qg), k = t4.subVectors(E, L).dot(d); L.addScaledVector(d, k).sub(E); const n = L.length(), m = (1 - car) * (1 - relK) * (1 - dr) * mix(.72, 1, aim) * (pis ? .6 : 1); if (n > .1) L.multiplyScalar(.1 / n); L.multiplyScalar(m); S.hx = S.hx || [[0, 0], [0, 0], [0, 0]]; for (let i = 0; i < 3; i++) L.setComponent(i, spr(S.hx[i], L.getComponent(i), 18, dt)); const N = p[NEC], H = p[HEA]; t3.subVectors(H, N); const ln = t3.length(); t4.copy(t3).normalize(); t3.add(L).normalize(); q2.setFromUnitVectors(t4, t3); q[NEC].premultiply(q2); H.copy(N).addScaledVector(t3, ln * 1.04); }
		this.muzzle.set(...A.muzzle).applyQuaternion(Qg).add(G); this.eject.set(...(A.eject || [0, 0, 0])).applyQuaternion(Qg).add(G);
		// ---------- руки ----------
		this.magK = 0; for (const k of [1, 0]) this.arm(k, e, id, rel, relK, clm, dt, time);
		if (this.magK && this.mag.geometry) { this.mag.visible = true; const h = ARM[0] + HAN; this.mag.quaternion.copy(q[h]).multiply(HM[0].q).multiply(eul(q2, ...[HM2[1], HM2[0], HM2[2]]).invert()); this.mag.position.set(...A.mag).applyQuaternion(this.mag.quaternion).negate(); t1.copy(WR[0]).negate().applyQuaternion(q3.copy(q[h]).multiply(HM[0].q)).add(p[h]); this.mag.position.add(t1); } else this.mag.visible = false;
	}
	/** рука k: кисть на точке оружия, локоть вниз-наружу, скручивание предплечья */
	arm(k, e, id, rel, relK, clm, dt, time) {
		const a = ARM[k], p = this.p, q = this.q, s = k ? 1 : -1, A = this.A, G = this.gun.position, Qg = this.gun.quaternion, H = q[a + HAN], W = p[a + HAN], S = this.S, grip = t1;
		const hq = q3.copy(Qg); grip.set(...(k ? A.grip : A.fore)); if (!k && this.pistol) grip.set(A.grip[0] - .012, A.grip[1] - .012, A.grip[2] - .012); grip.applyQuaternion(Qg).add(G);
		if (!k && this.pistol) hq.multiply(eul(q2, .25, 1.05, -.1));
		// прокладка левой руки: перезарядка
		if (!k) {
			const go = this.lh || (this.lh = { p: V3(), q: Q4(), k: 0 }), u = rel; let w = 0; if (e.reload > 0) w = min(sm(0, .12, u), 1 - sm(.84, .97, u));
			if (w > 0) {
				const gunP = (x, y, z, o) => o.set(x, y, z).applyQuaternion(Qg).add(G), M0 = A.mag, seat = gunP(M0[0], M0[1] - .035, M0[2], V3a), out = gunP(M0[0] - .02, M0[1] - .2, M0[2] - .02, V3b), pou = V3c.set(-.09, 1.17, -.235).sub(BP[CHE]).applyQuaternion(q[CHE]).add(p[CHE]), bolt = gunP(-.028, .075, -.1 + .09 * sm(.76, .83, u), V3d);
				const mq = eul(q2, HM2[1], HM2[0], HM2[2]).premultiply(Qg), P = go.p;
				if (id === 'kuvalda') { const n = 4, x = (cl((u - .1) / .72) * n) % 1, c = x < .5 ? sm(0, .45, x) : 1 - sm(.55, 1, x); P.copy(gunP(0, -.02, -.1, V3a)).lerp(pou, c); }
				else if (u < .2) P.copy(seat); else if (u < .3) P.copy(seat).lerp(out, sm(.2, .3, u)); else if (u < .46) P.copy(out).lerp(pou, sm(.3, .43, u)); else if (u < .6) P.copy(pou).lerp(out, sm(.47, .6, u)); else if (u < .7) P.copy(out).lerp(seat, sm(.6, .68, u)); else P.copy(seat).lerp(bolt, sm(.7, .76, u));
				this.magK = id !== 'kuvalda' && (u > .19 && u < .4 || u > .47 && u < .69) ? 1 : 0; this.magOut = u > .19 && u < .69 && id !== 'kuvalda';
				grip.lerp(P, w); hq.slerp(mq, w * (u < .72 ? 1 : 1 - sm(.7, .78, u) * .6));
			} else this.magOut = false;
			if (clm > .02 && e.climb > 0) { const fx = -sin(e.yaw), fz = -cos(e.yaw); let top = 0; for (let d = .3; d < 1; d += .15) top = max(top, floorAt(e.x + fx * d, e.z + fz * d, e.y + 1.6)); if (top > e.y + .3) { V3a.set(e.x + fx * .45 - cos(e.yaw) * .2, max(top + .06, p[CHE].y - .45), e.z + fz * .45 + sin(e.yaw) * .2); grip.lerp(V3a, sm(.1, .6, clm)); eul(q2, e.yaw - .3, 0, 2.9); hq.slerp(q2, sm(.1, .6, clm)); } }
		}
		H.copy(hq).multiply(HM[k].qi); t2.copy(WR[k]).applyQuaternion(hq); W.copy(grip).add(t2);
		// ключица подаёт плечо к цели
		const sh = p[a + UAR]; sh.subVectors(BP[a + UAR], BP[CHE]).applyQuaternion(q[CHE]).add(p[CHE]); t2.subVectors(W, sh); const need = t2.length(), mxl = A1 + A2, pull = sm(mxl * .78, mxl * 1.1, need) * .05 + (k ? .012 : .01); sh.addScaledVector(t2.normalize(), pull); if (k) sh.addScaledVector(t2.set(0, 0, 1).applyQuaternion(Qg), this.S.kick[0] * .012);
		p[a + CLA].subVectors(BP[a + CLA], BP[CHE]).applyQuaternion(q[CHE]).add(p[CHE]); t2.subVectors(BP[a + UAR], BP[a + CLA]).applyQuaternion(q[CHE]).normalize(); t3.subVectors(sh, p[a + CLA]).normalize(); q[a + CLA].setFromUnitVectors(t2, t3).multiply(q[CHE]);
		// не достаёт: ладонь сдвигается по цевью к себе
		if (!k) for (let i = 0; i < 3; i++) { const d = W.distanceTo(sh); if (d > mxl * .975) W.addScaledVector(t2.set(0, 0, 1).applyQuaternion(Qg), (d - mxl * .975) * 1.15); }
		const cq = q[CHE]; t2.set(k ? .62 : -.42, -.9, k ? .12 : .05).applyQuaternion(cq); const el = ik2(sh, W, A1, A2, t2, p[a + FAR]); p[a + ELB].copy(el); p[a + SHO].copy(sh);
		const hn = V3a.crossVectors(t3, t1.subVectors(W, sh).normalize()).normalize(); frame(q[a + UAR], hn, t2.subVectors(el, sh).normalize()).multiply(AQI[k][0]); const fd = V3b.subVectors(W, el).normalize(); frame(q[a + FAR], hn, fd).multiply(AQI[k][1]);
		// кисть не гнём сильнее 60 градусов, предплечье берёт половину скручивания
		q2.copy(q[a + FAR]).invert().multiply(H); const ax = AD[k][1], dt2 = q2.x * ax.x + q2.y * ax.y + q2.z * ax.z; let tw = 2 * atan2(dt2, q2.w); if (tw > PI) tw -= 2 * PI; if (tw < -PI) tw += 2 * PI; this.tw = this.tw || [0, 0]; this.tw[k] = tw; q2.setFromAxisAngle(ax, tw * .55); q[a + ELB].copy(q[a + UAR]).slerp(q[a + FAR], .5); q[a + FAR].multiply(q2);
		q[a + SHO].copy(q[a + CLA]).slerp(q[a + UAR], .5);
	}
	die() {} ragPose() {}
}
const V3a = V3(), V3b = V3(), V3c = V3(), V3d = V3();
