// «Полярка 2»: тело бойца, анимация, ragdoll, физика предметов.
// Кости хранят поворот ОТ позы сборки (в позе сборки все кватернионы единичные), матрицы пишем сразу в мировых координатах.
import { T, Kit } from './kit.js';
import * as ORU from './oruzh.js';
const { sin, cos, abs, min, max, PI, sqrt, exp, hypot, floor, sign, atan2, acos } = Math;
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, sm = (a, b, v) => { if (a > b) return 1 - sm(b, a, v); v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const angd = (a, b) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; };
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q4 = () => new T.Quaternion();

// ====================================================== скелет ======================================================
// у суставов стоят кости-половинки (sho, elb, hip, kne): они поворачиваются на полугол и держат объём на сгибе
const PEL = 0, SPI = 1, CHE = 2, NEC = 3, HEA = 4, ARM = [5, 11], LEG = [17, 23], FI1 = 29, FI2 = 30, THU = 31, NB = 32; // FI1, FI2, THU: пальцы левой руки, чтобы ладонь раскрывалась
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
	for (const [b, x, y, z] of [[FI1, .021, -.045, 0], [FI2, .0385, -.016, 0], [THU, -.042, -.05, .006]]) BP[b].set(x, y, z).applyQuaternion(HM[0].q).add(HM[0].p);
}
const FAX = V3(0, 0, 1).applyQuaternion(HM[0].q); // ось сгиба пальцев в сборке

// ====================================================== сборщик кожи ======================================================
const hsh = (x, y, z) => { const n = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - floor(n); };
const noi = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z), f = t => t * t * (3 - 2 * t), a = f(x - i), b = f(y - j), c = f(z - k); let r = 0; for (let u = 0; u < 8; u++) r += hsh(i + (u & 1), j + (u >> 1 & 1), k + (u >> 2)) * (u & 1 ? a : 1 - a) * (u & 2 ? b : 1 - b) * (u & 4 ? c : 1 - c); return r; };
const lin = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
/** веса вдоль оси: ключи [координата, кость] по возрастанию, между ними плавно */
const along = (t, K) => { if (t <= K[0][0]) return [[K[0][1], 1]]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const k = sm(K[i - 1][0], K[i][0], t); return [[K[i - 1][1], 1 - k], [K[i][1], k]]; } return [[K[K.length - 1][1], 1]]; };
class Skin {
	constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.m = []; this.si = []; this.sw = []; this.ix = []; this.im = []; this.imp = 1; }
	push(P, N, u, v, mt, W) {
		this.p.push(P[0], P[1], P[2]); this.n.push(N[0], N[1], N[2]); this.u.push(u, v); this.c.push(mt[0][0], mt[0][1], mt[0][2]); this.m.push(mt[1], mt[2] || 0); this.im.push(typeof this.imp === 'function' ? this.imp(P) : this.imp);
		const w = W.filter(q => q[1] > .001).sort((a, b) => b[1] - a[1]).slice(0, 4); let s = 0; for (const q of w) s += q[1]; for (let i = 0; i < 4; i++) { this.si.push(w[i] ? w[i][0] : 0); this.sw.push(w[i] ? w[i][1] / s : 0); }
		return this.p.length / 3 - 1;
	}
	/** сетка из рядов точек. o: wrap, w(i,j,P)|[[кость,1]], c(i,j,P)|[цвет,шер,мет], cap0, cap1, out(P)->наружу */
	grid(G, o) {
		this.imp = o.im || 1;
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
	kit(g, W) { this.imp = 1; const A = g.attributes, f = typeof W === 'function' ? W : () => W; for (let i = 0; i < A.position.count; i++) { const G = (a, n) => Array.from({ length: n }, (_, q) => a.array[i * n + q]), P = G(A.position, 3), m = G(A.mr, 2); this.ix.push(this.push(P, G(A.normal, 3), ...G(A.uv, 2), [G(A.color, 3), m[0], m[1]], f(P))); } return this; }
	/** затенение складок и стыков: сумма перекрытий от соседних точек */
	shade(ao, R = .11, F = 1) {
		if (ao) { for (let i = 0; i < ao.length; i++) for (let q = 0; q < 3; q++) this.c[i * 3 + q] *= ao[i]; return ao; } ao = new Float32Array(this.p.length / 3);
		const p = this.p, n = this.n, N = p.length / 3, ar = new Float32Array(N), ix = this.ix; for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [ix[i] * 3, ix[i + 1] * 3, ix[i + 2] * 3], ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], s = hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 6; ar[ix[i]] += s; ar[ix[i + 1]] += s; ar[ix[i + 2]] += s; }
		const H = new Map(), key = (x, y, z) => (x + 40) * 10000 + (y + 40) * 100 + z + 40; for (let i = 0; i < N; i++) { const k = key(floor(p[i * 3] / R), floor(p[i * 3 + 1] / R), floor(p[i * 3 + 2] / R)); let a = H.get(k); if (!a) H.set(k, a = []); a.push(i); }
		for (let i = 0; i < N; i++) {
			const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], a = n[i * 3], b = n[i * 3 + 1], c = n[i * 3 + 2], X = floor(x / R), Y = floor(y / R), Z = floor(z / R); let o = 0;
			for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (let w = -1; w < 2; w++) { const L = H.get(key(X + u, Y + v, Z + w)); if (L) for (const j of L) { const dx = p[j * 3] - x, dy = p[j * 3 + 1] - y, dz = p[j * 3 + 2] - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > R * R || d2 < 1e-7) continue; const d = sqrt(d2), h = (dx * a + dy * b + dz * c) / d; if (h > .12) o += ar[j] * h * (1 - d / R) / (d2 + ar[j] + .0004); } }
			const k = ao[i] = mix(.34, 1, exp(-o * 1.15 * F)); this.c[i * 3] *= k; this.c[i * 3 + 1] *= k; this.c[i * 3 + 2] *= k;
		}
		return ao;
	}
	/** упростить: стягиваем рёбра там, где форма, веса и цвет меняются меньше всего. targets по убыванию; возвращает [{id: взятые вершины, n, ix}] */
	slim(targets) {
		const out = [], N = this.p.length / 3, p = this.p, C = this.c, n = Float32Array.from(this.n), wd = new Int32Array(N), H = new Map(), G = [], D = [0, 1, 2]; for (let i = 0; i < N; i++) { const k = Math.round(p[i * 3] * 2e4) + 40000 + (Math.round(p[i * 3 + 1] * 2e4) + 40000) * 131072 + (Math.round(p[i * 3 + 2] * 2e4) + 40000) * 131072 * 65536 * 2; let g = H.get(k); if (g === undefined) { H.set(k, g = G.length); G.push([]); } wd[i] = g; G[g].push(i); }
		let ix = Int32Array.from(this.ix), nt = ix.length / 3, target = targets[0]; const M = G.length, Q = new Float64Array(M * 10), W = new Float32Array(M * NB), X = new Float64Array(M * 3), im = new Float32Array(M), F = [0, 0, 0, 0], h0 = [0, 0, 0, 0];
		for (let g = 0; g < M; g++) { const i = G[g][0]; for (let q = 0; q < 3; q++) X[g * 3 + q] = p[i * 3 + q]; for (let k = 0; k < 4; k++) W[g * NB + this.si[i * 4 + k]] += this.sw[i * 4 + k]; let h = 0; for (const b of [ARM[0] + HAN, ARM[1] + HAN, FI1, FI2, THU]) h += W[g * NB + b]; let o = 0; for (const j of G[g]) o = max(o, this.im[j]); im[g] = o * (1 + h * 7 + (X[g * 3 + 1] > 1.53 ? .8 : 0)); }
		const plane = (g, a, b, c, d, w) => { const v = [a, b, c, d]; let k = g * 10; for (let i = 0; i < 4; i++) for (let j = i; j < 4; j++) Q[k++] += v[i] * v[j] * w; };
		const nrm = (a, b, c, o) => { a *= 3; b *= 3; c *= 3; const ux = X[b] - X[a], uy = X[b + 1] - X[a + 1], uz = X[b + 2] - X[a + 2], vx = X[c] - X[a], vy = X[c + 1] - X[a + 1], vz = X[c + 2] - X[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = sqrt(x * x + y * y + z * z), m = l || 1; o[0] = x / m; o[1] = y / m; o[2] = z / m; o[3] = l; return o; };
		const snap = () => { const id = new Int32Array(N).fill(-1), v = [], nn = [], x = []; for (const i of ix) { if (id[i] < 0) { id[i] = v.length; v.push(i); nn.push(n[i * 3], n[i * 3 + 1], n[i * 3 + 2]); } x.push(id[i]); } out.push({ id: v, n: nn, ix: x }); };
		const HS = 1 << 16, hk = new Float64Array(HS), hc = new Uint8Array(HS), st = new Int32Array(M + 1), edge = new Uint8Array(M), busy = new Uint8Array(M), to = new Int32Array(N), mark = new Int32Array(M); let mk = 0;
		for (let pass = 0; pass < 90; pass++) {
			if (nt <= target) { snap(); if (out.length === targets.length) return out; target = targets[out.length]; }
			// треугольники у каждой точки и счёт рёбер
			st.fill(0); hk.fill(-1); hc.fill(0); edge.fill(0); busy.fill(0); to.fill(-1); for (let t = 0; t < ix.length; t++) st[wd[ix[t]] + 1]++; for (let g = 0; g < M; g++) st[g + 1] += st[g]; const ls = new Int32Array(ix.length), at = st.slice(); for (let t = 0; t < ix.length; t++) ls[at[wd[ix[t]]]++] = t - t % 3;
			for (let t = 0; t < ix.length; t += 3) { const a = wd[ix[t]], b = wd[ix[t + 1]], c = wd[ix[t + 2]]; for (let q = 0; q < 3; q++) { const u = q === 0 ? a : q === 1 ? b : c, v = q === 0 ? b : q === 1 ? c : a, k = u < v ? u * 65536 + v : v * 65536 + u; let h = (u + v) * 7919 + u * v * 31 & HS - 1; while (hk[h] !== -1 && hk[h] !== k) h = h + 1 & HS - 1; hk[h] = k; hc[h]++; } if (!pass) { nrm(a, b, c, F); const d = -(F[0] * X[a * 3] + F[1] * X[a * 3 + 1] + F[2] * X[a * 3 + 2]); plane(a, F[0], F[1], F[2], d, 1); plane(b, F[0], F[1], F[2], d, 1); plane(c, F[0], F[1], F[2], d, 1); } }
			for (let h = 0; h < HS; h++) if (hc[h] === 1) { const a = floor(hk[h] / 65536), b = hk[h] % 65536; edge[a] = edge[b] = 1; if (!pass) { let t = 0; for (let e = st[a]; e < st[a + 1]; e++) { t = ls[e]; if (wd[ix[t]] === b || wd[ix[t + 1]] === b || wd[ix[t + 2]] === b) break; } nrm(wd[ix[t]], wd[ix[t + 1]], wd[ix[t + 2]], F); const ex = X[b * 3] - X[a * 3], ey = X[b * 3 + 1] - X[a * 3 + 1], ez = X[b * 3 + 2] - X[a * 3 + 2]; let x = ey * F[2] - ez * F[1], y = ez * F[0] - ex * F[2], z = ex * F[1] - ey * F[0]; const l = hypot(x, y, z) || 1; x /= l; y /= l; z /= l; const d = -(x * X[a * 3] + y * X[a * 3 + 1] + z * X[a * 3 + 2]); plane(a, x, y, z, d, 1.5); plane(b, x, y, z, d, 1.5); } }
			// цена каждого стягивания u -> v
			const cs = [], cu = [], cv = []; for (let h = 0; h < HS; h++) { const c = hc[h]; if (!c) continue; const a = floor(hk[h] / 65536), b = hk[h] % 65536, i = G[a][0] * 3, j = G[b][0] * 3; let dw = 0, dc = 0, dn = 0, ln = 0; for (let q = 0; q < NB; q++) dw += abs(W[a * NB + q] - W[b * NB + q]); for (let q = 0; q < 3; q++) { dc += abs(C[i + q] - C[j + q]) / (.04 + C[i + q] + C[j + q]); dn += n[i + q] * n[j + q]; ln += (X[a * 3 + q] - X[b * 3 + q]) ** 2; } const add = (dw * .006) ** 2 + (dc * .0035) ** 2 + ((1 - dn) * .0025) ** 2 + ln * .0009;
				for (let s = 0; s < 2; s++) { const u = s ? b : a, v = s ? a : b; if (edge[u] && c !== 1) continue; const x = X[v * 3], y = X[v * 3 + 1], z = X[v * 3 + 2], U = u * 10, V = v * 10, e = (Q[U] + Q[V]) * x * x + (Q[U + 4] + Q[V + 4]) * y * y + (Q[U + 7] + Q[V + 7]) * z * z + Q[U + 9] + Q[V + 9] + 2 * ((Q[U + 1] + Q[V + 1]) * x * y + (Q[U + 2] + Q[V + 2]) * x * z + (Q[U + 3] + Q[V + 3]) * x + (Q[U + 5] + Q[V + 5]) * y * z + (Q[U + 6] + Q[V + 6]) * y + (Q[U + 8] + Q[V + 8]) * z); cs.push((e + add) * im[u]); cu.push(u); cv.push(v); } }
			const sm2 = Float64Array.from(cs.filter((_, i) => i % 8 === 0)).sort(), stop = sm2[min(sm2.length - 1, floor(sm2.length * .33))], od = []; for (let i = 0; i < cs.length; i++) if (cs[i] <= stop) od.push(i); od.sort((a, b) => cs[a] - cs[b]); let left = nt;
			for (const o of od) {
				if (left <= target) break; const u = cu[o], v = cv[o]; if (busy[u] || busy[v]) continue;
				const m = mk += 2; for (let e = st[u]; e < st[u + 1]; e++) for (let q = 0; q < 3; q++) mark[wd[ix[ls[e] + q]]] = m; let sh = 0; for (let e = st[v]; e < st[v + 1]; e++) for (let q = 0; q < 3; q++) { const g = wd[ix[ls[e] + q]]; if (mark[g] === m && g !== u && g !== v) { sh++; mark[g] = m + 1; } } if (sh > (edge[u] ? 1 : 2)) continue;
				const mp = []; let ok = true; for (const i of G[u]) { let j = -1, used = false; for (let e = st[u]; e < st[u + 1]; e++) { const t = ls[e]; if (ix[t] !== i && ix[t + 1] !== i && ix[t + 2] !== i) continue; used = true; for (let q = 0; q < 3; q++) if (wd[ix[t + q]] === v) j = ix[t + q]; } if (used && j < 0) { ok = false; break; } if (used) mp.push(i, j); } if (!ok) continue; let gone = 0;
				for (let e = st[u]; e < st[u + 1]; e++) { const t = ls[e], a = wd[ix[t]], b = wd[ix[t + 1]], c = wd[ix[t + 2]]; if (a === v || b === v || c === v) { gone++; continue; } nrm(a, b, c, F); nrm(a === u ? v : a, b === u ? v : b, c === u ? v : c, h0); if (h0[3] < 1e-8 || F[0] * h0[0] + F[1] * h0[1] + F[2] * h0[2] < .45) { ok = false; break; } } if (!ok) continue;
				for (const w of [u, v]) for (let e = st[w]; e < st[w + 1]; e++) for (let q = 0; q < 3; q++) busy[wd[ix[ls[e] + q]]] = 1;
				for (let k = 0; k < mp.length; k += 2) { const i = mp[k] * 3, j = mp[k + 1] * 3; to[mp[k]] = mp[k + 1]; for (const q of D) n[j + q] += n[i + q] * .6; const l = hypot(n[j], n[j + 1], n[j + 2]) || 1; for (const q of D) n[j + q] /= l; } for (let q = 0; q < 10; q++) Q[v * 10 + q] += Q[u * 10 + q]; left -= gone;
			}
			let w = 0; for (let t = 0; t < ix.length; t += 3) { const a = to[ix[t]] < 0 ? ix[t] : to[ix[t]], b = to[ix[t + 1]] < 0 ? ix[t + 1] : to[ix[t + 1]], c = to[ix[t + 2]] < 0 ? ix[t + 2] : to[ix[t + 2]]; if (wd[a] !== wd[b] && wd[b] !== wd[c] && wd[c] !== wd[a]) { ix[w++] = a; ix[w++] = b; ix[w++] = c; } } if (w === ix.length) break; ix = ix.slice(0, w); nt = w / 3; for (let g = 0; g < M; g++) if (G[g].length > 1) { const k = G[g].filter(i => to[i] < 0); if (k.length) G[g] = k; }
		}
		while (out.length < targets.length) snap(); return out;
	}
	/** взять отобранные вершины в новую кожу */
	pick({ id, n, ix }) { const S = new Skin(); S.n = n; S.ix = ix; for (const i of id) for (const [A, B, k] of [[S.p, this.p, 3], [S.u, this.u, 2], [S.c, this.c, 3], [S.m, this.m, 2], [S.si, this.si, 4], [S.sw, this.sw, 4]]) for (let q = 0; q < k; q++) A.push(B[i * k + q]); return S; }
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
const cache = new Map(), SHAPE = [], LODT = globalThis.LODT || [6400, 3000]; // треугольников вблизи и вдали
/** фигура: команда 0/1, вариант 0..2 */
export function soldierGeo(team, va) {
	const key = team * 8 + va; if (cache.has(key)) return cache.get(key);
	const K = new Skin(), pal = PAL[team], seed = va * 3.1, C = {}; for (const k in pal) C[k] = lin(pal[k]);
	/** ткань: пятна выцветания, грязь снизу; d: тень складки */
	const cloth = (c, ro = .93, d = 0, P) => { const n = noi(P[0] * 14 + seed, P[1] * 14, P[2] * 14 + 9) * .6 + noi(P[0] * 38, P[1] * 38 + seed, P[2] * 38) * .4, m = (.84 + n * .32) * (1 - d) * (P[1] < .5 ? mix(.8, 1, sm(.05, .5, P[1])) : 1); return [[c[0] * m, c[1] * m, c[2] * m], ro, 0]; };
	const M = (c, ro = .9, me = 0) => (i, j, P) => { const m = .92 + noi(P[0] * 30, P[1] * 30, P[2] * 30 + seed) * .16; return [[c[0] * m, c[1] * m, c[2] * m], ro, me]; };

	// ---- куртка: торс, низ, ворот
	{
		const ys = [.835, .84, .865, .895, .925, .955, .985, 1.015, 1.045, 1.075, 1.11, 1.27, 1.36, 1.42, 1.45, 1.48, 1.505], CC = 22, wr = (t, y) => { const e = sm(.9, .96, y) * (1 - sm(1.1, 1.2, y)); return e * .0075 * ridge(y * 44 + sin(t * 2 + 1) * 1.2 + noi(cos(t) * 2, y * 8, sin(t) * 2 + seed) * 3) + (1 - e) * .004 * (noi(cos(t) * 3 + 5, y * 18, sin(t) * 3 + seed) - .5) * 2; };
		K.grid([ys.map((y, i) => ringY(TOR, y, CC, i ? .004 + .012 * sm(.95, .84, y) : -.01, t => i ? wr(t, y) : 0))].flat(), { w: (i, j, P) => { const s = P[0], w = torW(P); if (P[1] < .95) { const k = sm(.97, .85, P[1]) * .95, r = sm(-.06, .06, s); return [[PEL, 1 - k], [LEG[0] + HIP, k * (1 - r)], [LEG[1] + HIP, k * r]]; } return w; }, c: (i, j, P) => { const t = j / CC * PI * 2; return cloth(C.jac, .92, cl(-wr(t, P[1]) * 40, -.06, .3), P); } });
		// ворот-валик и капюшон сзади
		const col = []; for (let i = 0; i < 5; i++) { const a = i / 4 * PI, r = .017 + .004 * sin(a); col.push(Array.from({ length: 16 }, (_, j) => { const t = j / 16 * PI * 2, bk = max(0, -sin(t)), R = .079 + cos(PI - a) * r * (i === 0 ? .6 : 1) + bk * .012; return [cos(t) * R * 1.02, 1.5 + i * .013 - (sin(t) > 0 ? .012 * sin(t) : 0) + bk * .006, .008 - sin(t) * R * 1.03]; })); }
		K.grid(col, { w: (i, j, P) => [[CHE, 1 - i * .14], [NEC, i * .14]], c: (i, j, P) => cloth(C.jac, .92, i === 4 ? .3 : 0, P) });
		const hood = []; for (let i = 0; i < 7; i++) { const a = i / 6 * PI * 1.15; hood.push(Array.from({ length: 11 }, (_, j) => { const t = PI + (j / 10) * PI, e = sin(j / 10 * PI) ** .6, R = .078 + .02 * e + (.052 * e) * (1 - cos(a)) * .5, y = 1.505 - .085 * e * (1 - cos(a)) * .55 + .03 * sin(a) * e; return [cos(t) * R * 1.06, y + .006 * sin(j * 1.9 + i), .02 - sin(t) * (R + .012 * sin(a))]; })); }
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
		const ts = [-.07, -.04, -.01, .02, .05, .08, .11, .15, .19, .215, .238, .258, .276, .293, .31, .33, .355, .38, .405, .43, .455, .475, .495, .524], CA = 11;
		K.grid(ts.map(t => ring(t, 0, CA, t < .46)), { im: P => { const t = hypot(P[0] - S.x, P[1] - S.y, P[2] - S.z); return t > .07 && t < .23 ? 9 : 1; }, w: i => wA(ts[i]), c: (i, j, P) => cloth(C.jac, .92, cl(-fold(ts[i], j / CA * PI * 2) * 45, -.05, .3) + (i > 22 ? .25 : 0), P) });
		const bt = [.112, .114, .148, .182, .184], bo = [-.003, .006, .0075, .006, -.003]; K.grid(bt.map((t, i) => ring(t, bo[i], 12)), { im: 400, w: i => wA(bt[i]), c: M(C.band, .75) });
		// карман на плече
		{ const [c, U, V] = fr(.06), o = U.clone().multiplyScalar(-1).addScaledVector(V, -.1).normalize(); if (o.x * s < 0) o.multiplyScalar(-1); const q = c.clone().addScaledVector(o, .076), up = d1.clone().negate(); K.pouch(q.toArray(), o.toArray(), up.toArray(), .062, .072, .012, M(C.pou), wA(.06)); }
		// перчатка
		const H = HM[k], put = P => { const q = V3(...P).applyQuaternion(H.q).add(H.p); return [q.x, q.y, q.z]; }, hw = [[a + HAN, 1]], gc = M(C.glo, .8);
		const tube = (pts, rs, C2, caps, W = hw, c = gc, el = 1, up = [0, 1, 0]) => { const G = pts.map((p, i) => { const q = V3(...pts[max(0, i - 1)]), n = V3(...pts[min(pts.length - 1, i + 1)]), d = n.sub(q).normalize(), x = V3(...up).addScaledVector(d, -V3(...up).dot(d)).normalize(), y = V3().crossVectors(d, x), r = rs[i], [ra, rb] = Array.isArray(r) ? r : [r * el, r]; return Array.from({ length: C2 }, (_, j) => { const t = j / C2 * PI * 2, u = cos(t) * ra, v = sin(t) * rb; return put([p[0] + x.x * u + y.x * v, p[1] + x.y * u + y.y * v, p[2] + x.z * u + y.z * v]); }); }); K.grid(G, { w: W, c, ...caps }); };
		const fin = (pts, r, W) => { const e = pts.length - 1, a = pts[e], b = pts[e - 1], l = hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), tip = a.map((v, i) => v + (v - b[i]) / l * r * .75); tube([...pts, tip], [...pts.map((_, i) => r * (1 - i * .035) * (i === 1 || i === 2 ? 1.05 : 1)), r * .55], 6, { cap1: r * .22 }, W); };
		if (k) { // правая: обхватывает рукоять, указательный у спуска
			tube([[.024, -.05, .1], [.027, -.036, .074], [.031, -.022, .044], [.035, -.012, .016], [.035, -.008, -.002]], [[.031, .023], [.036, .021], [.045, .019], [.046, .0155], [.043, .011]], 10, { cap1: .003 });
			fin([[.036, .03, .008], [.036, .036, -.018], [.027, .036, -.04], [.012, .034, -.052]], .0112);
			for (let i = 0; i < 3; i++) { const y = .004 - i * .0228, z = i * .006; fin([[.037, y + .001, .008 + z], [.0365, y, -.018 + z], [.026, y - .001, -.038 + z], [.004, y - .001, -.045 + z], [-.018, y, -.04 + z], [-.0275, y + .001, -.022 + z]], .0118 - i * .0006); }
			fin([[.022, .002, .062], [.004, .022, .052], [-.016, .032, .034], [-.027, .032, .01], [-.029, .028, -.012]], .0135);
		} else { // левая: ладонь снизу, пальцы справа, большой слева
			tube([[-.064, -.066, .056], [-.046, -.06, .035], [-.024, -.054, .014], [.0, -.05, .002], [.014, -.047, -.002]], [[.023, .031], [.021, .036], [.0175, .044], [.0145, .046], [.011, .044]], 10, { cap1: .003 });
			for (let i = 0; i < 4; i++) { const z = -.036 + i * .0232, y = i === 3 ? .003 : 0; fin([[.008, -.047, z], [.026, -.042 + y, z], [.0375, -.026 + y, z - .001], [.0395, -.004 + y * 2, z - .003], [.033, .014 - y * 3, z - .004]], .0116 - (i === 3 ? .0012 : 0), i => i < 1 ? hw : i < 2 ? [[a + HAN, .5], [FI1, .5]] : i < 3 ? [[FI1, .6], [FI2, .4]] : [[FI2, 1]]); }
			fin([[-.04, -.058, .018], [-.043, -.04, -.012], [-.0415, -.014, -.032], [-.036, .008, -.046]], .0135, i => i < 1 ? hw : i < 2 ? [[a + HAN, .4], [THU, .6]] : [[THU, 1]]);
		}
		// накладка на костяшки и манжета
		{ const [c, r] = k ? [[.046, -.006, .02], [1, 0, .15]] : [[-.012, -.066, .006], [-.35, -1, 0]], n = V3(...r).normalize().applyQuaternion(H.q), u = V3(...(k ? [0, 1, 0] : [0, 0, -1])).applyQuaternion(H.q); K.pouch(put(c), n.toArray(), u.toArray(), .03, .072, .0065, M(C.web, .7), hw, { r: .008 }); }
		const ct = [.468, .472, .5, .522, .54, .552], cr = [.0145, .0145, .012, .006, .001, -.004]; K.grid(ct.map((t, i) => { const [c, U, V] = fr(t), r = RT(min(t, .5))[1] + cr[i] - (t > .52 ? (t - .52) * .5 : 0); return Array.from({ length: 12 }, (_, j) => { const th = j / 12 * PI * 2, x = cos(th) * r, y = sin(th) * r; return [c.x + U.x * x + V.x * y, c.y + U.y * x + V.y * y, c.z + U.z * x + V.z * y]; }); }), { w: i => along(ct[i], [[.5, a + FAR], [.56, a + HAN]]), c: (i, j, P) => i === 2 || i === 3 ? M(C.web, .8)(i, j, P) : gc(i, j, P) });
	}
	// ---- штаны
	{
		const PT = table([[.8, .15, .125, .145, .008, 2.3], [.9, .176, .13, .148, .008, 2.4], [.99, .165, .12, .12, .006, 2.4]]); K.grid([.8, .84, .9, .96].map(y => ringY(PT, y, 14)), { w: (i, j, P) => { const k = sm(.95, .82, P[1]) * .95, r = sm(-.05, .05, P[0]); return [[PEL, 1 - k], [LEG[0] + HIP, k * (1 - r)], [LEG[1] + HIP, k * r]]; }, c: (i, j, P) => cloth(C.pan, .94, .1, P), cap0: .01 });
	}
	const LG = table([[.165, .052, .058, .064, .008, 2], [.18, .063, .069, .075, .008, 2], [.215, .07, .076, .08, .008, 2], [.29, .068, .073, .079, .008, 2], [.36, .069, .073, .083, .008, 2], [.43, .067, .072, .081, .007, 2], [.51, .068, .073, .073, .004, 2.1], [.6, .077, .083, .082, .003, 2.1], [.7, .087, .095, .094, .003, 2.1], [.8, .096, .107, .112, .004, 2.1], [.86, .088, .104, .118, .004, 2.1], [.93, .06, .08, .09, .004, 2.1]]);
	for (const k of [0, 1]) {
		const s = k ? 1 : -1, l = LEG[k], cx = s * .098, CL = 14, wL = y => along(y, [[.44, l + SHI], [.51, l + KNE], [.58, l + THI], [.8, l + THI], [.9, l + HIP]]);
		const fold = (y, th) => { const kn = exp(-(((y - .5) / .07) ** 2)), an = exp(-(((y - .25) / .07) ** 2)), hp = exp(-(((y - .84) / .07) ** 2)); return (kn * (.0055 + .004 * max(0, -sin(th))) + an * .0075 + hp * .005 + .0022) * ridge(y * 50 + sin(th * 1 + s) * 1.5 + noi(y * 12, cos(th) + s, sin(th) + seed) * 2.6); };
		const lx = (P, off = 0) => [P[0] + cx, P[1], P[2]], ys = [.165, .172, .192, .213, .235, .258, .284, .312, .345, .38, .415, .446, .468, .49, .512, .536, .564, .605, .655, .71, .76, .8, .84, .885, .92];
		K.grid(ys.map(y => ringY(LG, y, CL, 0, t => fold(y, t)).map(P => { if (P[0] * s < -.088 && y > .78) P[0] = -s * .088; return lx(P); })), { w: (i, j, P) => wL(P[1]), c: (i, j, P) => cloth(C.pan, .94, cl(-fold(ys[i], j / CL * PI * 2) * 40, -.06, .32), P) });
		// наколенник: чаша с кантом и ремнями
		const kp = []; for (let i = 0; i < 7; i++) { const v = i / 6, y = mix(.432, .588, v); kp.push(Array.from({ length: 9 }, (_, j) => { const u = j / 8 * 2 - 1, wd = 1.02 * (1 - .35 * abs(v * 2 - 1) ** 3), e = min(1, 5 * (1 - abs(u))) * min(1, 6 * min(v, 1 - v)), t = PI / 2 - u * wd, b = 1 - (v * 2 - 1) ** 2; return lx(surf(LG, t, y, -.004 + e * (.014 + .01 * b * (1 - u * u)))); })); }
		K.grid(kp, { wrap: false, out: P => [P[0] - cx, 0, P[2]], w: [[l + KNE, .55], [l + SHI, .3], [l + THI, .15]], c: (i, j, P) => { const e = i < 1 || i > 5 || j < 1 || j > 7; return M(e ? C.web : C.ves, e ? .9 : .62)(i, j, P); } });
		for (const y of [.462, .56]) K.grid([[-.012, .003], [0, .009], [.012, .003]].map(([d, o]) => ringY(LG, y + d, 10, o + .002).map(P => lx(P))), { w: wL(y), c: M(C.web) });
		// карман на бедре
		{ const y = .7, P = lx(surf(LG, s > 0 ? -.12 : PI + .12, y)), N = [s, 0, .12]; if (!(k && va !== 2)) K.pouch(P, N, [0, 1, 0], .12, .15, .02, (i, j, Q) => cloth(C.pan, .94, i ? 0 : .3, Q), wL(y), { taper: .06 }).pouch([P[0] + s * .012, y + .058, P[2]], N, [0, 1, 0], .126, .044, .013, (i, j, Q) => cloth(C.pan, .94, .06, Q), wL(y)); }
		// ботинок: сечения наклоняются от голени к носку. [верх y,z, низ y,z, полуширина]
		const bt = [[.24, -.05, .24, .062, .05], [.205, -.054, .205, .068, .052], [.17, -.056, .165, .07, .05], [.135, -.062, .11, .078, .047], [.118, -.073, .06, .086, .046], [.106, -.088, .018, .076, .044], [.096, -.106, .014, -.0, .044], [.084, -.13, .014, -.07, .049], [.074, -.155, .014, -.125, .053], [.066, -.182, .014, -.172, .05], [.052, -.203, .016, -.2, .038]].map(r => r.map((v, i) => i === 1 || i === 3 ? v + .005 : v)), CB = 12;
		const fw = P => along(P[2], [[-.15, l + TOE], [-.1, l + FOO]]), bw = i => i < 4 ? along(bt[i][0], [[.13, l + FOO], [.24, l + SHI]]) : null;
		K.grid(bt.map(([y1, z1, y0, z0, w], i) => Array.from({ length: CB }, (_, j) => { const t = j / CB * PI * 2, c = cos(t), q = sin(t), n = i > 4 ? 2.6 : 2.1, sg = spw(q, n), y = (y1 + y0) / 2 + (y1 - y0) / 2 * sg, z = (z1 + z0) / 2 + (z1 - z0) / 2 * sg, lace = q > .8 && i > 0 && i < 8 ? .004 * (i % 2 ? 1 : -.2) : 0; return [cx + w * spw(c, n), y + lace * (i > 4 ? 1 : 0), z - (i > 4 ? 0 : lace)]; })), { w: (i, j, P) => bw(i) || fw(P), c: (i, j, P) => { const t = sin(j / CB * PI * 2); return t > .75 && i > 0 && i < 8 ? M(C.web, .85)(i, j, P) : M(C.boo.map(v => v * (i === 8 || i === 4 ? 1.35 : 1)), i > 7 ? .5 : .62)(i, j, P); }, cap1: .006 });
		for (let i = 0; i < 6; i++) { const u = i / 5 * 4.4 + 2.2, a = floor(u), f = u - a, A = bt[a], B = bt[a + 1], y = mix(A[0], B[0], f), z = mix(A[1], B[1], f), w = .021 + .002 * (i % 2); K.grid([-.0035, .0035].map(d => [-1, -.45, .45, 1].map(q => [cx + q * w, y + d * (a > 4 ? .5 : 1) + .003 * (a > 4 ? 1 : 0) - (1 - abs(q) ** .5 > 0 ? 0 : .004) * 1, z - (abs(q) < .9 ? .005 : -.004) + d * (a > 4 ? 1 : 0)])), { wrap: false, out: () => [0, .5, -1], w: a < 3 ? bw(a) : [[l + FOO, 1]], c: M(C.web.map(v => v * 1.5), .9) }); }
		const ol = t => { const c = cos(t), q = sin(t), z = q > 0 ? -.045 - .168 * spw(q, 2.3) : -.045 + .135 * spw(-q, 2.5), w = .046 + .012 * sm(.0, -.13, z) - .003 * sm(.02, .08, z); return [w * spw(c, 2.5), z]; };
		K.grid([[.031, -.004], [.029, .005], [.016, .005], [.0, .002]].map(([y, o]) => Array.from({ length: 14 }, (_, j) => { const [x, z] = ol(j / 14 * PI * 2), q = 1 + o / .06; return [cx + x * q, y + (z > .03 ? 0 : z < -.17 ? .008 : 0), -.045 + (z + .045) * (1 + o / .15) + .005]; })), { w: (i, j, P) => fw(P), c: M(C.boo.map(v => v * .55), .9), cap1: true, out: P => [P[0] - cx, 0, P[2] + .045] });
	}
	// ---- ремень с подсумками
	const onT = (t, y, off = 0) => surf(TOR, t, y, off), nT = (t, y) => surfN(TOR, t, y), up = [0, 1, 0], wv = P => torW(P);
	K.grid([[-.024, .004], [-.021, .015], [.021, .015], [.024, .004]].map(([d, o]) => ringY(TOR, .985 + d, 20, o)), { im: 400, w: [[PEL, .85], [SPI, .15]], c: M(C.web, .8) });
	K.pouch(onT(PI / 2, .985, .012), nT(PI / 2, .985), up, .062, .05, .01, M([.05, .052, .055], .45, .5), [[PEL, .85], [SPI, .15]]);
	const belt = (t, w, h, d, y = .955, c = C.pou) => { const P = onT(t, y, .008), N = nT(t, y), W = [[PEL, 1]]; N[1] = 0; K.pouch(P, N, up, w, h, d, M(c), W).pouch([P[0] + N[0] * d * .3, y + h * .3, P[2] + N[2] * d * .3], N, up, w * 1.05, h * .42, d * .76, M(c.map(v => v * .86)), W); };
	belt(PI * .82, .07, .11, .045); belt(PI * 1.22, .12, .13, .06, .945); belt(PI * 1.72, .085, .1, .05); if (va === 1) belt(PI * 1.47, .15, .11, .055, .96);
	// кобура на правом бедре
	if (va !== 2) { const l = LEG[1], W = [[l + THI, .8], [l + HIP, .2]], x = .098 + .1, y = .78; K.pouch([x, y, -.002], [1, .05, .02], [0, 1, .1], .075, .16, .036, M(C.web, .75), W, { taper: .08 }).pouch([x + .012, y + .085, .012], [1, .05, 0], [0, 1, .25], .036, .07, .024, M([.035, .037, .04], .5, .3), W); for (const d of [-.03, .045]) K.grid([[-.013, .003], [0, .008], [.013, .003]].map(([e, o]) => ringY(LG, .77 + d + e, 12, o).map(P => { P[0] = max(-.09, P[0]) + .098; return P; })), { w: [[l + THI, 1]], c: M(C.web) }); }
	// ---- бронежилет: пояс, пластины, лямки
	{
		const vy = [1.075, 1.082, 1.12, 1.175, 1.23, 1.262, 1.27]; K.grid(vy.map((y, i) => ringY(TOR, y, 20, [.0, .016, .021, .022, .021, .016, 0][i])), { w: (i, j, P) => wv(P), c: (i, j, P) => M(C.ves.map(v => v * (i % 2 ? 1 : .9)))(i, j, P) });
		const plate = (c0, y0, y1, w0, w1, th, c) => { const G = []; const R = 8, CO = 9; for (let i = 0; i < R; i++) { const v = i / (R - 1), y = mix(y0, y1, v), w = mix(w0, w1, sm(.55, 1, v)); G.push(Array.from({ length: CO }, (_, j) => { const u = j / (CO - 1) * 2 - 1, e = (min(1, (1 - abs(u)) * 6) * min(1, min(v, 1 - v) * 9)) ** .7, x = u * w, f = TOR(y), a = f[1], dep = (c0 > 0 ? f[2] : f[3]), z = dep * (1 - (min(.93, abs(x) / a)) ** 2.5) ** (1 / 2.5); return [x, y, f[4] - c0 * (z + -.004 + e * th - .006 * u * u)]; })); } K.grid(G, { wrap: false, out: P => [0, 0, -c0], w: (i, j, P) => wv(P), c: (i, j, P) => { const e = i < 1 || i > 6 || j < 1 || j > 7; return M(c.map(v => v * (e ? .7 : i % 2 ? 1.16 : .86)))(i, j, P); } }); };
		plate(1, 1.09, 1.435, .148, .1, .04, C.ves); plate(-1, 1.08, 1.45, .15, .11, .036, C.ves);
		for (const s of [-1, 1]) { const LP = [[1.36, -.158, .088], [1.405, -.142, .092], [1.452, -.108, .098], [1.482, -.055, .1], [1.49, .01, .1], [1.476, .07, .099], [1.44, .122, .096], [1.38, .15, .09]], G = LP.map(([y, z, x], i) => { const A = LP[max(0, i - 1)], B = LP[min(7, i + 1)], l = hypot(B[0] - A[0], B[1] - A[1]), ny = (B[1] - A[1]) / l, nz = -(B[0] - A[0]) / l; return [[-.032, -.012], [-.027, .009], [.027, .009], [.032, -.012]].map(([q, h]) => [s * x + q, y + ny * h - q * s * .38 * max(0, ny), z + nz * h]); }); K.grid(G, { wrap: false, out: P => [0, P[1] - 1.3, P[2]], w: [[CHE, .9], [ARM[s > 0 ? 1 : 0] + CLA, .1]], c: M(C.ves.map(v => v * 1.12)) }); }
		// подсумки магазинов
		const fz = (x, y) => { const f = TOR(y); return f[4] - f[2] * (1 - (min(.93, abs(x) / f[1])) ** 2.5) ** (1 / 2.5) - .034; }, fr = (x, y, w, h, d, c = C.pou, o) => K.pouch([x, y, fz(x, y)], [x * 1.1, 0, -1], up, w, h, d, M(c), P => wv([0, y, 0]), o);
		if (va === 0) for (let i = -1; i < 2; i++) { fr(i * .084, 1.165, .076, .135, .034); fr(i * .084, 1.215, .08, .05, .042, C.pou.map(v => v * .85)); fr(i * .084, 1.206, .02, .05, .045, C.ves, { r: .003 }); }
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
		for (const s of [-1, 1]) if (va !== 1) K.grid([[1.1, .002], [1.2, .006], [1.32, .006], [1.42, .0]].map(([y, h]) => [-.011, 0, .011].map(a => [s * .1 + a, y, z + (va ? .17 : .15) + h])), { wrap: false, out: () => [0, 0, 1], w: [[CHE, 1]], c: M(C.web) });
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
		K.grid(G, { im: 5, w: HW, c: (i, j, P) => i < 2 ? M(C.web)(i, j, P) : cloth(C.hel, .88, i === 2 ? .18 : 0, P), cap1: .004, out: P => [P[0], P[1] - 1.66, P[2]] });
		// резинка-лента с цветом команды, рельсы, крепление, подсумок-противовес
		K.grid([[.15, .001], [.17, .0055], [.29, .0055], [.31, .001]].map(([v, o]) => Array.from({ length: CH }, (_, j) => he(j / CH * PI * 2, v, o + .002))), { im: 400, w: HW, c: (i, j, P) => { const t = j % CH, bk = t > 13 && t < 20; return M(bk || t === 2 || t === 9 ? C.band : C.web, .8)(i, j, P); } });
		K.pouch(he(PI / 2, .42, -.002), [0, .45, -1], up, .046, .05, .013, M([.05, .052, .055], .5, .3), HW).pouch(he(-PI / 2, .3, -.004), [0, .3, 1], up, .075, .062, .024, M(C.pou), HW);
		if (!full) for (const s of [-1, 1]) {
			const e = [], kk = new Kit(), dk = ['#1b1e22', .6, .1]; K.pouch(he(s > 0 ? 0 : PI, .1, -.004), [s, .1, 0], up, .1, .022, .014, M([.03, .032, .035], .55, .2), HW);
			kk.ball(dk, .034, s * .094, 1.622, .006, .6, 1.12, .92, 9).cyl(dk, .035, .016, s * .084, 1.622, .006, 0, 0, PI / 2, .037, 9); if (s < 0) kk.tube(dk, [[-.1, 1.6, -.015], [-.092, 1.572, -.06], [-.058, 1.556, -.108]], .003, 5, 8).cap(dk, .0065, .012, -.05, 1.555, -.114, 0, 0, 1.2, 6); K.kit(kk.geo(), HW);
			void e;
		} else for (const s of [-1, 1]) K.pouch(he(s > 0 ? -.1 : PI + .1, .1, -.006), [s, -.1, 0], up, .09, .05, .014, M(C.web), HW);
		// ремешок под подбородком
		for (const s of [-1, 1]) { const P0 = [s * .083, 1.655, .02], P1 = [s * .062, 1.555, -.03], P2 = [0, 1.518, -.072], Gs = []; for (let i = 0; i < 7; i++) { const v = i / 6, q = [0, 1, 2].map(c => (1 - v) ** 2 * P0[c] + 2 * v * (1 - v) * P1[c] + v * v * P2[c]); const w = .0075; Gs.push([[q[0] + s * .006, q[1], q[2] - w], [q[0] + s * .008, q[1] - .002 - v * .003, q[2] + w]]); } K.grid(Gs, { wrap: false, out: P => [P[0], -.05, 0], w: HW, c: M(C.web) }); }
	}
	const SH = SHAPE[va] ||= {}; SH.ao = K.shade(SH.ao); SH.lod ||= K.slim(LODT); const g = K.pick(SH.lod[0]).geo(); g.computeBoundingSphere(); g.userData.far = K.pick(SH.lod[1]).geo(); g.userData.far.boundingSphere = g.boundingSphere; cache.set(key, g); return g;
}

// ====================================================== анимация ======================================================
const X = V3(1, 0, 0), Y = V3(0, 1, 0), Z = V3(0, 0, 1), UP = Y;
/** пружина [x, v]: неявная, не взрывается при любом dt */
const spr = (s, t, w, dt, z = 1) => { const f = 1 + 2 * dt * z * w, h = dt * w * w, d = 1 / (f + dt * h), x = (f * s[0] + dt * s[1] + dt * h * t) * d; s[1] = (s[1] + h * (t - s[0])) * d; return s[0] = x; };
const lut = (v, a) => { for (let i = 2; i < a.length; i += 2) if (v <= a[i]) return mix(a[i - 1], a[i + 1], cl((v - a[i - 2]) / (a[i] - a[i - 2]))); return a[a.length - 1]; };
/** шагов в секунду (полных циклов из двух шагов) и доля опоры от скорости: звук шагов может брать отсюда */
export const cadence = v => max(.62, v / (1 + .42 * v)); // длина шага .5 + .21 v, как в mir.js
const duty = (v, cr) => lut(v, [0, .7, 1.4, .56, 2.6, .42, 4, .35, 5.3, .3]) + .03 * cr;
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

const ganch = new Map(), anch = id => { if (!ganch.has(id)) ganch.set(id, ORU.gunParts(id)); return ganch.get(id); }, ggeo = new Map();
/** лёгкие модели: full целиком, bare без магазина, mag магазин */
const ggeoOf = id => { let g = ggeo.get(id); if (g) return g; g = { full: ORU.gunGeo(id) }; g.bare = g.full; { const P = anch(id), f = P.A && P.A.f && P.A.f[0]; g.fy = f ? (f.c[1] - f.h[1]) / 1000 + .0345 : P.anchor.fore[1]; } if (ORU._build) { const { P } = ORU._build(id, true), mk = f => { const k = new Kit(); for (const n in P) if (f(n)) for (const a of ['p', 'n', 'u', 'c', 'm']) for (const v of P[n][a]) k[a].push(v); return k.geo(); }; if (P.mag && P.mag.p.length) { g.bare = mk(n => n !== 'mag'); g.mag = mk(n => n === 'mag'); } } else g.mag = anch(id).geo.mag; ggeo.set(id, g); return g; };
const QPI = Q4().setFromRotationMatrix(new T.Matrix4().makeBasis(V3(0, 0, -1), V3(1, 0, 0), V3(0, -1, 0))); // левая ладонь поверх правой на пистолете
const HM2 = [1.35, 0, .15]; // поворот левой кисти на магазине
export const JN = { hipL: 0, hipR: 1, shL: 2, shR: 3, neck: 4, head: 5, elL: 6, elR: 7, haL: 8, haR: 9, knL: 10, knR: 11, anL: 12, anR: 13, toL: 14, toR: 15, front: 16, back: 17 };
const JB = [[LEG[0] + HIP], [LEG[1] + HIP], [ARM[0] + SHO], [ARM[1] + SHO], [NEC], [HEA, 0, 1.65, -.012], [ARM[0] + FAR], [ARM[1] + FAR], [ARM[0] + HAN], [ARM[1] + HAN], [LEG[0] + SHI], [LEG[1] + SHI], [LEG[0] + FOO], [LEG[1] + FOO], [LEG[0] + TOE, -.098, .03, -.17], [LEG[1] + TOE, .098, .03, -.17], [CHE, 0, 1.25, -.15], [CHE, 0, 1.27, .17]].map(([b, x, y, z]) => ({ b, p: x === undefined ? BP[b].clone() : V3(x, y, z) }));
let PH = null; // последняя созданная физика
// ---- левая рука отдельно от оружия: бросок, защита от огня и вспышки
/** кисть так, чтобы «запястье -> ладонь» шло вдоль d, а ладонь смотрела по n (мир) */
const FQI = (() => { const y = PD[0], x = V3().crossVectors(y, V3(0, 1, 0)).normalize(); return Q4().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y.clone(), V3().crossVectors(x, y))).invert(); })();
const f1 = V3(), f2 = V3(), f3 = V3(), mf = new T.Matrix4(), face = (d, n, q) => { f1.copy(d).normalize(); f2.crossVectors(f1, n).normalize(); f3.crossVectors(f2, f1); return q.setFromRotationMatrix(mf.makeBasis(f2, f1, f3)).multiply(FQI); };
/** плавно по ключам [t, ...числа] */
const keys = (K, t, o) => { const n = K.length - 1, w = K[0].length - 1; if (t <= K[0][0]) { for (let j = 0; j < w; j++) o[j] = K[0][j + 1]; return o; } if (t >= K[n][0]) { for (let j = 0; j < w; j++) o[j] = K[n][j + 1]; return o; } let i = 1; while (t > K[i][0]) i++; const a = K[i - 1], b = K[i], p = K[max(0, i - 2)], q = K[min(n, i + 1)], h = b[0] - a[0], k = (t - a[0]) / h, k2 = k * k, k3 = k2 * k; for (let j = 1; j <= w; j++) { const m0 = i > 1 ? (b[j] - p[j]) / (b[0] - p[0]) * h : 0, m1 = i < n ? (q[j] - a[j]) / (q[0] - a[0]) * h : 0; o[j - 1] = (2 * k3 - 3 * k2 + 1) * a[j] + (k3 - 2 * k2 + k) * m0 + (-2 * k3 + 3 * k2) * b[j] + (k3 - k2) * m1; } return o; };
/** бросок: время, центр кулака от плеча (вправо, вверх, вперёд), куда идёт кисть, куда смотрит ладонь, локоть */
const COCK = .16, REL = .29, TOSS = [
	[0, .05, -.12, .3, .3, .5, .8, -.2, .7, -.5, -.6, -.8, 0], [COCK, -.17, .17, -.17, .1, .9, -.4, .05, .45, .9, -.9, -.15, .4], [.22, -.13, .33, .02, .05, .95, .15, .05, .1, 1, -.8, .1, .5],
	[REL, .02, .27, .44, .05, .7, .75, .05, -.6, .75, -.7, -.4, .3], [.36, .13, .03, .5, .15, -.2, 1, 0, -1, -.2, -.6, -.8, 0], [.5, .16, -.2, .36, .5, -.5, .7, -.3, -.8, -.4, -.5, -.9, -.1]], TK = new Float64Array(12);
const nGeo = new Map();
/** свои простые предметы, если в oruzh.js ещё нет nadeGeo: ось вдоль Y, метры */
const nadeOwn = kind => { const k = new Kit(), st = ['#5d6266', .45, .8]; if (kind === 'fire') k.lathe(['#5b6b2c', .18, .05], [[0, -.1], [.032, -.1], [.035, -.092], [.035, .01], [.028, .035], [.014, .058], [.013, .09], [.016, .092], [.016, .1], [0, .1]], 0, 0, 0, 0, 0, 0, 14).cyl(['#cfc6ae', .95], .011, .035, 0, .112, 0, .2, 0, .1, .014, 7).cyl(['#b9ae92', .95], .017, .012, 0, .088, 0, 0, 0, 0, .017, 10);
	else { const c = { smoke: ['#6b7276', .6, .2], flash: ['#33383d', .5, .4] }[kind] || ['#46503a', .7, .15], r = kind === 'smoke' ? .029 : kind === 'flash' ? .024 : .03; if (kind === 'frag') k.lathe(c, [[0, -.036], [.014, -.036], [.024, -.028], [.03, -.012], [.03, .008], [.025, .024], [.013, .032], [.013, .036], [0, .036]], 0, 0, 0, 0, 0, 0, 14); else k.lathe(c, [[0, -.058], [r - .003, -.058], [r, -.054], [r, .05], [r - .003, .054], [0, .054]], 0, 0, 0, 0, 0, 0, 14).cyl([kind === 'smoke' ? '#d9d6cc' : '#7d868c', .6], r + .0006, .014, 0, .02, 0, 0, 0, 0, r + .0006, 14);
		const y = kind === 'frag' ? .036 : .054; k.cyl(st, .009, .022, 0, y + .01, 0, 0, 0, 0, .008, 8).rbox(st, .012, .003, .03, .001, 0, y + .021, .01).rbox(st, .012, .055, .003, .001, 0, y - .006, r * .8 + .008, -.12); } return k.geo(); };
/** предмет: геометрия, место хвата по оси, радиус в этом месте */
const nadeOf = kind => { let o = nGeo.get(kind); if (o) return o; let g = null; try { const f = ORU['nade' + 'Geo']; g = f ? f(kind) : null; } catch (e) { g = null; } if (!g) g = nadeOwn(kind); const P = g.attributes.position.array, rad = y => { let r = 0; for (let i = 0; i < P.length; i += 3) if (abs(P[i + 1] - y) < .03) r = max(r, hypot(P[i], P[i + 2])); return r; }; let a = 1e9, b = -1e9; for (let i = 1; i < P.length; i += 3) { a = min(a, P[i]); b = max(b, P[i]); }
	const lo = b - a > .16 ? a + .045 : (a + b) / 2, y = kind === 'fire' ? lo + .012 : lo; o = { g, y, r: cl(rad(y), .018, .036) }; nGeo.set(kind, o); return o; };

export class Body {
	constructor(mat, team, i) {
		this.team = team; this.va = [0, 1, 2, 0][i % 4]; this.i = i; this.root = new T.Group(); this.mat = mat;
		this.b = Array.from({ length: NB }, () => { const b = new T.Bone(); b.matrixAutoUpdate = false; b.matrixWorldAutoUpdate = false; return b; });
		this.q = this.b.map(() => Q4()); this.p = BP.map(v => v.clone());
		const inv = BP.map(v => new T.Matrix4().makeTranslation(-v.x, -v.y, -v.z)); this.sk = new T.Skeleton(this.b, inv);
		const g = soldierGeo(team, this.va), m = this.mesh = new T.SkinnedMesh(g, mat('cloth')); m.bind(this.sk, new T.Matrix4()); m.boundingSphere = new T.Sphere(V3(0, .95, 0), 1.7); m.castShadow = m.receiveShadow = true; this.root.add(m);
		this.near = g; this.cd = 0; this.lo = false; m.onBeforeRender = (r, s, c) => { const e = c.matrixWorld.elements, p = this.p[CHE]; this.cd = hypot(e[12] - p.x, e[13] - p.y, e[14] - p.z) / (c.projectionMatrix.elements[5] * .7 || 1); }; // расстояние с учётом увеличения прицела
		this.gun = new T.Mesh(undefined, mat('gun')); this.gun.castShadow = this.gun.receiveShadow = true; this.root.add(this.gun); this.mag = new T.Mesh(undefined, mat('gun')); this.mag.castShadow = true; this.mag.visible = false; this.root.add(this.mag); this.nade = new T.Mesh(undefined, mat('gun')); this.nade.castShadow = true; this.nade.visible = false; this.root.add(this.nade);
		this.muzzle = V3(); this.eject = V3(); this.palm = V3(); this.held = ''; this.fp = V3(); this.fq = Q4(); this.fe = V3(); this.lp = V3(); this.lq = Q4(); this.fl = FLM.map(() => V3()); this.gunId = ''; this.J = new Float64Array(54); this.Jv = new Float64Array(54);
		this.ft = [0, 1].map(k => ({ k, x: 0, y: 0, z: 0, yaw: 0, pit: 0, st: 0, fx: 0, fy: 0, fz: 0, fw: 0, fp: 0, u0: 0, t: 0, dur: .3, rx: 0, ry: 0, rz: 0, slip: 0 }));
		this.S = {}; for (const n of ['vf', 'vs', 'ax', 'az', 'leg', 'cr', 'car', 'rdy', 'drop', 'land', 'kick', 'hp', 'hy', 'hr', 'eyeX', 'eyeZ', 'lean', 'mv', 'air', 'bl', 'climb', 'rel', 'psway', 'dr', 'sig', 'back', 'oh', 'burn', 'bli', 'pre', 'fin', 'sup', 'fire']) this.S[n] = [0, 0];
		this.reset();
	}
	reset() { this.hx = [[0, 0], [0, 0], [0, 0]]; this.magOut = false; this.hot = 0; this.nT = 9; this.nk = 'frag'; this.held = ''; this.fw = 0; this.fon = false; this.scare = 0; this.tT = 0; this.nade.visible = false; this.mt = 0; this.wasAir = false; this.rag = null; this.first = true; this.ph = this.i * .37 % 1; this.moving = false; this.back = false; this.cool = 0; this.hp = 100; this.dead = 0; for (const n in this.S) { this.S[n][0] = this.S[n][1] = 0; } this.gun.visible = true; this.mag.visible = false; if (this.gunRb) { this.gunRb.dead = true; this.gunRb = null; } this.root.visible = true; }
	/** толчок попадания: направление полёта пули в мире, часть тела */
	hit(part, ix, iy, iz) { this.hitDone = true; const c = cos(this.yaw || 0), s = sin(this.yaw || 0), l = hypot(ix, iy, iz) || 1, f = -(ix * s + iz * c) / l, r = (ix * c - iz * s) / l, k = part === 'leg' ? .5 : part === 'head' ? 1.2 : 1; this.S.hp[1] += -f * 2.6 * k; this.S.hr[1] += -r * 2.2 * k; this.S.hy[1] += (r * .8 + (this.i % 2 ? 1 : -1) * .9) * k; if (part === 'leg') this.S.land[1] -= .9; }
	/** бросок левой рукой: kind frag|smoke|fire|flash. body.held: что в кулаке, body.palm: где (мир), body.release: через сколько секунд отпустит */
	toss(kind = 'frag') { this.nk = kind; this.nT = this.S.pre[0] > .5 ? COCK - .02 : 0; this.release = REL - this.nT; }
	/** напугать: пригнётся и отшатнётся. x,y,z откуда, k сила 0..1 */
	scareBy(x, z, k = 1) { const p = this.p[PEL], c = cos(this.yaw || 0), s = sin(this.yaw || 0), dx = p.x - x, dz = p.z - z, l = hypot(dx, dz) || 1, f = -(dx * s + dz * c) / l, r = (dx * c - dz * s) / l; this.scare = max(this.scare, k); this.S.hp[1] += -f * 2.4 * k; this.S.hr[1] += -r * 2 * k; }
	/** пять точек на теле (мир), где рисовать пламя: бедро, голень, грудь, спина, плечо */
	flames() { for (let i = 0; i < FLM.length; i++) { const [b, v] = FLM[i]; this.fl[i].subVectors(v, BP[b]).applyQuaternion(this.q[b]).add(this.p[b]); } return this.fl; }
	shot() { this.S.kick[1] += this.gunId === 'kuvalda' || this.gunId === 'iceberg' ? 34 : this.gunId === 'granit' ? 17 : 11; }

	update(e, dt, o = {}) {
		const id = o.id || this.gunId || 'granit', time = o.time || 0; if (id !== this.gunId) { this.gunId = id; this.GG = ggeoOf(id); this.gun.geometry = this.GG.full; this.A = anch(id).anchor; if (this.GG.mag) this.mag.geometry = this.GG.mag; }
		if (!e.alive) { if (!this.rag) this.die(e, null, PH); this.ragPose(dt); this.write(); return; }
		if (this.rag) this.reset();
		dt = min(dt, .1); this.pose(e, dt, id, time); this.write(); this.keep(dt);
	}
	/** вдали лёгкая сетка */
	detail() { const lo = this.cd > (this.lo ? 17 : 20); if (lo !== this.lo) { this.lo = lo; this.mesh.geometry = lo ? this.near.userData.far : this.near; } }
	/** запомнить суставы и их скорости: из них стартует падение */
	keep(dt) { const J = this.J, v = this.Jv; for (let i = 0; i < 18; i++) { const { b, p } = JB[i]; t1.subVectors(p, BP[b]).applyQuaternion(this.q[b]).add(this.p[b]); for (let a = 0; a < 3; a++) { const n = t1.getComponent(a), k = i * 3 + a; if (dt > 1e-4) v[k] = this.fresh ? 0 : mix(v[k], (n - J[k]) / dt, .6); J[k] = n; } } this.fresh = false; }
	write() { this.detail(); for (let i = 0; i < NB; i++) this.b[i].matrixWorld.compose(this.p[i], this.q[i], ONE); this.mesh.position.set(this.p[PEL].x, this.p[PEL].y - .95, this.p[PEL].z); }

	// ---------- ноги ----------
	gait(e, dt, y0) {
		const S = this.S, v = hypot(e.vx, e.vz), yaw = e.yaw, sy = sin(yaw), cy = cos(yaw), cr = S.cr[0]; if (this.first) for (const f of this.ft) { f.st = 0; }
		const air = !e.ground || e.climb > 0; let mv = this.moving ? v > .25 : v > .5; if (air) mv = false;
		// куда повернуть таз: вперёд-вбок или задом
		let tgt = this.pistol ? -.12 : -.38; const vy = v > .3 ? atan2(-e.vx, -e.vz) : yaw;
		if (v > .5) { const a = angd(yaw, vy); this.back = abs(a) > (this.back ? 1.45 : 1.85); tgt = this.back ? angd(PI, a) * .6 : cl(a * .62, -.95, .95); }
		const leg = spr(S.leg, tgt, 9, dt), py = this.py = yaw + leg;
		const sp = spr(S.mv, v, v > S.mv[0] ? 38 : 16, dt), D = this.D = duty(sp, cr) * (1 - .22 * spr(S.back, this.back ? 1 : 0, 9, dt)), F = cadence(sp), run = this.run = sm(1.9, 4.4, sp) * (1 - .5 * cr);
		// смена режима
		if (mv && !this.moving && !air) { const d = this.ft.map(f => (f.x - e.x) * e.vx + (f.z - e.z) * e.vz), k = d[0] < d[1] ? 0 : 1; this.ph = (D + .5 * k) % 1; }
		if (mv) { this.ph = (this.ph + F * dt) % 1; // подстройка под звук шагов из mir.js: шаг стороны side слышен в миг касания
			if (e.side && e.stride !== undefined && v > .8) { const t = (e.side > 0 ? .5 : 0) + .5 * cl(e.stride / (.5 + .21 * v)); let d = (t - this.ph) % 1; if (d > .5) d--; if (d < -.5) d++; this.ph = (this.ph + d * min(1, dt * 3) + 1) % 1; } }
		this.moving = mv; this.mt = mv ? this.mt + dt : 0; const uns = max(S.bli[0] * .85, S.burn[0]);
		const brk = mv ? sm(-6, -16, S.mv[1]) : 0, lat = mix(.1, .062, run) + .05 * brk, eX = S.eyeX[0] + .045 * (1 - S.car[0]), eZ = S.eyeZ[0] - .04, ox = -cy * eX + sy * eZ + this.ox, oz = sy * eX + cy * eZ + this.oz; // голова должна стоять там, где зона попадания
		for (const f of this.ft) {
			const s = f.k ? 1 : -1, ph = (this.ph + .5 * f.k) % 1;
			if (air) { // ноги висят относительно таза
				if (f.st !== 3) { f.st = 3; f.rx = f.x - e.x; f.ry = f.y - y0; f.rz = f.z - e.z; }
				const c = e.climb || 0, up = cl(e.vy / 5, -1, 1), lead = f.k === 0; let h, w; if (c > 0) { const k = sin(PI * cl(c)); h = lead ? .08 + .1 * k : .3 + .3 * k; w = lead ? -.2 : .3 * k; } else { h = lead ? .14 + .1 * max(0, up) : .26 - .06 * max(0, -up); w = lead ? .16 : -.2; if (up < -.5) { h *= .35; w *= .7; } }
				const k = 1 - exp(-dt * 11), px = cos(py) * lat * 1.3 * s - sin(py) * w, pz = -sin(py) * lat * 1.3 * s - cos(py) * w; f.rx += (px - f.rx) * k; f.rz += (pz - f.rz) * k; f.ry += (h - f.ry) * k; f.x = e.x + f.rx; f.y = y0 + f.ry; f.z = e.z + f.rz; f.pit += ((lead ? .25 : .75) - f.pit) * k; f.yaw += angd(f.yaw, py + s * -.08) * k; continue;
			}
			if (f.st === 3) { f.st = 0; f.y = floorAt(f.x, f.z, e.y + .5); if (f.y < e.y - .5) f.y = e.y; f.pit = min(f.pit, .5); f.own = 0; }
			// цели
			let tx, tz, tw; if (mv) { const T0 = 1 / F, left = f.st === 1 && !f.own ? (ph < D ? 0 : (1 - ph) * T0) : f.own ? (1 - f.t) * f.dur : 0; let ah = v * D * T0 * mix(.44, .4, run) * mix(.35, 1, sm(.05, .45, this.mt)); const ux = e.vx / v, uz = e.vz / v; if (brk > 0) { const g = this.ft[1 - f.k]; if ((g.x - e.x) * ux + (g.z - e.z) * uz > .08 && !(f.st === 0)) ah = mix(ah, -.12, brk); } /* тормозит одной ногой впереди, вторая остаётся сзади */ tx = e.x + ox + e.vx * left + ux * ah + cos(py) * lat * s; tz = e.z + oz + e.vz * left + uz * ah - sin(py) * lat * s; tw = py - s * .1; }
			else { const kn = sm(.5, 1, cr), lx = s < 0 ? mix(-.125, -.16, kn) : mix(.135, .12, kn), lz = s < 0 ? mix(-.15, -.27, kn) : mix(.15, .33, kn), w = this.pistol ? .5 + .5 * kn : 1; tx = e.x + cy * lx + sy * lz * w; tz = e.z - sy * lx + cy * lz * w; tw = yaw + (s < 0 ? .04 : mix(-.5, -.2, kn)); if (uns > .1) { const n = floor(this.tm * mix(1.1, 2.6, S.burn[0]) + f.k * .5); tx += (hsh(n, this.i, f.k) - .5) * .3 * uns; tz += (hsh(n, f.k, this.i + 5) - .5) * .3 * uns; } }
			if (this.first) { f.x = tx; f.z = tz; f.yaw = tw; f.y = e.y; f.pit = 0; f.st = 0; f.own = 0; }
			const ty = () => { const h = floorAt(tx, tz, e.y + .5); return h < e.y - .5 ? e.y : h; };
			const lift = (own, dur) => { f.st = 1; f.own = own; f.t = 0; f.dur = dur; f.fx = f.x; f.fy = f.y; f.fz = f.z; f.fw = f.yaw; f.fp = f.pit; f.u0 = own ? 0 : cl((ph - D) / (1 - D)); f.uu = 0; };
			if (f.st === 0) {
				const far = hypot(f.x - e.x, f.z - e.z);
				if (mv && ph >= D && ph < D + (1 - D) * .75) lift(0, 0); else if (mv && (far > mix(.78, .86, run) || f.over > .035)) lift(1, .15);
				else if (!mv) { const g = this.ft[1 - f.k], er = hypot(f.x - tx, f.z - tz) + abs(angd(f.yaw, tw)) * .28; f.er = er; if (er > (v > .3 ? .1 : mix(.15, .08, uns)) && g.st === 0 && er >= (g.er || 0) - .02) lift(1, .27 + min(.1, er * .15)); }
			}
			const pl = mix(.5, .98, run) * (this.back ? .4 : 1) * (1 - .35 * cr) * sm(.4, 1.4, sp), pe = this.back ? .3 * sm(.4, 1.5, sp) : mix(-.24, -.08, run) * sm(.4, 1.4, sp);
			if (f.st === 1) {
				if (mv && !f.own && S.mv[1] < -9) { f.own = 1; f.t = f.uu || 0; f.dur = .27; } // резко тормозит: выставляет ногу, не дожидаясь шага
				let u; if (f.own) { f.t += dt / f.dur; u = f.t; } else { u = mv ? (cl((ph - D) / (1 - D)) - f.u0) / (1 - f.u0) : 1; if (!mv || ph < D) { if (!mv) { f.own = 1; f.t = f.uu || .5; f.dur = .3; u = f.t; } else if (f.uu > .9) u = 1; else { f.own = 1; f.t = f.uu; f.dur = .2; u = f.t; } } }
				f.uu = u; const w = cl(u), k = w * w * (3 - 2 * w), H = (mv ? mix(.07, .25, run) - .015 * cr : .065) * (this.back ? .55 : 1) * (f.own && mv ? .5 : 1), gy = ty();
				f.x = mix(f.fx, tx, k); f.z = mix(f.fz, tz, k); f.y = mix(f.fy, gy, sm(.1, .8, w)) + H * sin(PI * w ** mix(.8, .66, run)) ** 1.15; f.yaw = f.fw + angd(f.fw, tw) * k;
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
		if (e.hp < this.hp - .5 && !this.hitDone) this.S.hp[1] += 1.4; this.hitDone = false; this.hp = e.hp;
		const wasAir = this.wasAir, vyP = this.vyP || 0; if (e.ground && wasAir) S.land[1] -= cl(-vyP * .42, .3, 3.2); this.wasAir = !e.ground; if (!e.ground) this.vyP = e.vy;
		// куда несёт ускорением: ступни отстают от разгона и выставляются вперёд при торможении
		this.tm = time; this.ox = -(-sy * S.ax[0] * .2 + cy * S.az[0] * .15); this.oz = -(-cy * S.ax[0] * .2 - sy * S.az[0] * .15);
		this.gait(e, dt, y0); this.first = false;
		// ---------- бросок, огонь, вспышка, страх ----------
		const iv = e.inv, bits = iv ? (iv.frag ? 1 : 0) + (iv.smoke ? 2 : 0) + (iv.fire ? 4 : 0) + (iv.flash ? 8 : 0) : 0; if (e.tossT > this.tT + .1 && this.nT > .6) { const d = this.iv & ~bits; this.toss(d & 2 ? 'smoke' : d & 4 ? 'fire' : d & 8 ? 'flash' : 'frag'); } this.tT = e.tossT || 0; this.iv = bits; // если игра не позвала toss()
		const thr = e.ai && e.ai.thr, pre = spr(S.pre, thr && this.nT > .6 ? 1 : 0, this.nT > .6 ? 9 : 14, dt), tt = this.nT = min(9, this.nT + dt), act = tt < .85, bu = spr(S.burn, e.burnT !== undefined && e.burnT < .6 ? 1 : 0, 8, dt), bK = spr(S.bli, sm(.05, .9, e.blind || 0), 9, dt), wT = act ? sm(0, .1, tt) * (1 - sm(.5, .8, tt)) : 0, coil = max(act ? sm(0, .16, tt) : 0, pre) * (act ? 1 - sm(.18, .31, tt) : 1), unc = act ? sm(.19, .33, tt) * (1 - sm(.42, .8, tt)) : 0;
		this.release = act && tt < REL ? REL - tt : 0; this.held = act ? (tt > .02 && tt < REL ? this.nk : '') : thr && pre > .4 ? thr.kind || 'frag' : '';
		const B = PH && PH.bang; if (B && B.n !== this.bn) { if (this.bn !== undefined || B.n > 0) { const d = hypot(B.x - e.x, B.z - e.z); if (d < 9 && abs(B.y - e.y) < 4) this.scareBy(B.x, B.z, (1 - d / 9) * min(1, B.p)); } this.bn = B.n; } this.scare = max(0, this.scare - dt * 1.3);
		const sup = spr(S.sup, max(cl(((e.ai && e.ai.sup) || 0) / 1.5), sm(0, .5, this.scare), e.hurtT > 0 ? .45 : 0), 10, dt);
		const run = this.run, D = this.D, mvK = sm(.3, 1.4, S.mv[0]), w2 = PI * 2, ph = this.ph;
		// ускорение -> наклон
		const f0 = -(e.vx * sy + e.vz * cy), s0 = e.vx * cy - e.vz * sy, pf = S.vf[0], ps = S.vs[0]; spr(S.vf, f0, 13, dt); spr(S.vs, s0, 13, dt); const af = spr(S.ax, cl(S.vf[1] / 22, -1, 1), 10, dt), as = spr(S.az, cl(S.vs[1] / 22, -1, 1), 10, dt); void pf; void ps;
		const air = spr(S.air, e.ground ? 0 : 1, 14, dt), clm = spr(S.climb, e.climb > 0 ? sin(PI * cl(e.climb * .9 + .05)) : 0, 18, dt), land = spr(S.land, 0, 13, dt, .55), aim = e.aim || 0;
		const hot = aim > .05 || e.spot > 0 || e.cool > -1.2 && e.cool !== 0 || this.hot > 0; const fi = spr(S.fire, e.cool > 0 && this.nT > .8 && this.hot > .9 ? 1 : 0, 14, dt), oh = spr(S.oh, pre > .15 || act && tt < .55 ? 1 : max(bu, sm(.1, .6, bK)) * (e.reload > 0 ? 0 : 1), 12, dt), low = oh * (1 - .85 * fi); this.hot = (e.cool > 0 ? 1.4 : max(0, (this.hot || 0) - dt));
		const rel = e.reload > 0 ? 1 - e.reload / (e.reloadT || this.relT || (this.relT = e.reload)) : 0; if (!(e.reload > 0)) this.relT = 0; const relK = spr(S.rel, e.reload > 0 && rel < .9 ? 1 : 0, 11, dt), car = spr(S.car, clm > .1 ? .8 : hot || e.reload > 0 ? 0 : v > 3.6 ? 1 : v > .6 ? .3 : .22, hot ? 16 : 7, dt), dr = spr(S.dr, cl((e.draw || 0) / .4), 16, dt), kick = spr(S.kick, 0, 30, dt, .62);
		const hP = spr(S.hp, 0, 9, dt, .5), hY = spr(S.hy, 0, 9, dt, .5), hR = spr(S.hr, 0, 9, dt, .5), br = sin(time * 1.55 + this.i * 2) * (1 + run * .8);
		// таз: перенос веса, покачивание
		const mid = w2 * (ph - D / 2), dirF = this.back ? -1 : 1, lead = -cos(w2 * ph) * mvK * mix(.09, .17, run) * dirF, roll = -cos(mid) * mvK * .045, sway = -cos(mid) * mvK * mix(.024, .014, run), bob = cos(2 * mid) * mvK * mix(.014, -.034, sm(1.7, 3.2, S.mv[0])) * (1 - .5 * cr), idl = (1 - mvK) * (1 - .7 * cr) * (1 - .6 * aim), ws = (sin(time * .55 + this.i * 1.7) + .5 * sin(time * .31 + this.i)) * idl; // ws: стоя переносит вес с ноги на ногу
		const lean = .1 + run * .17 * cl(S.vf[0] / 4, -.6, 1) + af * .24 + bu * .27 + bK * (.09 + .04 * sin(time * 1.7 + this.i)) + sup * .15 + unc * .2 - coil * .1 + cr * (.33 + .34 * mvK) + air * .06 + clm * .3 - land * .5, side = -(S.vs[0] * .012 + as * .09), pit = cl((e.pitch || 0) + (e.rp || 0), -1.2, 1.2), ay = yaw + (e.ry || 0), blade = spr(S.bl, pis ? -.12 : mix(-.55, -.34, max(relK, car)), 9, dt);
		eul(q[PEL], this.py + lead + coil * .3 - unc * .12, -lean * .5 + pit * .06, roll + side * .5 + ws * .02);
		eul(q[CHE], yaw + blade - lead * .55 * (1 - aim * .7) + hY * .5 + coil * .85 - unc * .3 + bu * .1 * sin(time * 8.3 + this.i) + bK * .06 * sin(time * 1.1 + this.i * 2), -lean * 1.05 + pit * .42 + kick * .03 + hP * .55 + br * .008, side - roll * .5 + hR * .45 - ws * .012 - coil * .1 + unc * .1 + bu * .06 * sin(time * 5.1 + this.i) + bK * .05 * sin(time * 1.9 + this.i));
		q[SPI].copy(q[PEL]).slerp(q[CHE], .5);
		// голова смотрит туда же, куда прицел; щека к прикладу
		eul(q[HEA], ay + blade * .06 + hY * .5 + bK * .5 + bu * .32 * sin(time * 2.3 + this.i), pit * .92 - .02 + hP * .5 - clm * .15 - bK * .3 - bu * .2 - sup * .1, bK * .12 + mix(0, pis ? -.03 : -.15, (1 - car) * (1 - relK * .8)) + hR * .3);
		q[NEC].copy(q[CHE]).slerp(q[HEA], .5);
		const chain = () => { p[SPI].subVectors(BP[SPI], BP[PEL]).applyQuaternion(q[PEL]).add(p[PEL]); p[CHE].subVectors(BP[CHE], BP[SPI]).applyQuaternion(q[SPI]).add(p[SPI]); p[NEC].subVectors(BP[NEC], BP[CHE]).applyQuaternion(q[CHE]).add(p[CHE]); p[HEA].subVectors(BP[HEA], BP[NEC]).applyQuaternion(q[NEC]).add(p[NEC]); };
		// ставим таз так, чтобы глаза были на высоте глаз игрока
		p[PEL].set(0, 0, 0); chain(); t2.set(0, 1.645, -.1).sub(BP[HEA]).applyQuaternion(q[HEA]).add(p[HEA]);
		const ex = spr(S.eyeX, (t2.x * cy - t2.z * sy) * .7, 14, dt) + .045 * (1 - car), ez = spr(S.eyeZ, (-(t2.x * sy + t2.z * cy) - .1) * .72, 14, dt) - .04, lx = cos(this.py), lz = -sin(this.py);
		p[PEL].set(e.x - cy * ex + sy * ez + lx * (sway + ws * .02) - sy * (unc * .06 - coil * .04) + this.ox * .4, 0, e.z + sy * ex + cy * ez + lz * (sway + ws * .02) - cy * (unc * .06 - coil * .04) + this.oz * .4); const eyeY = y0 + e.h - .15; p[PEL].y = eyeY + .02 - S.back[0] * mvK * .03 - t2.y + bob + land * .5 - run * .042 - mvK * .012 + br * .002 - min(.09, bK * .05 + bu * .08 + sup * .05) * (1 - cr * .5) - max(0, -af) * mvK * .045;
		// достаёт ли опорная нога: сначала поднимаем пятку, потом опускаем таз
		let need = 0; const HIPp = [0, 1].map(() => null); void HIPp;
		for (const f of this.ft) { const l = LEG[f.k], H = p[l + HIP]; H.subVectors(BP[l + HIP], BP[PEL]).applyQuaternion(q[PEL]).add(p[PEL]); let pt = f.pit; const mx = (L1 + L2) * .992; if (f.st === 0) { for (let i = 0; i < 6; i++) { const d = this.ankle(f, pt, t1).distanceTo(H); if (d <= mx || pt > 1.15) break; pt = max(pt, 0) + max(.02, (d - mx) * 5); } f.vp = pt; const d = this.ankle(f, pt, t1).distanceTo(H); if (d > mx) { const dy = H.y - t1.y, hr2 = d * d - dy * dy; need = max(need, dy - sqrt(max(.04, mx * mx - hr2))); } } else f.vp = pt; }
		need = min(need, .13); const drop = spr(S.drop, need, need > S.drop[0] ? 26 : 12, dt); if (drop > 0) p[PEL].y -= min(drop, .3); chain();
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
		eul(Qg, .52 * car * (1 - low) - .3 * low + .22 * rl + sin(time * .9 + this.i) * .006, -max(.62 * car, .75 * dr, .8 * low) + .3 * rl + kick * .035 + br * .003, .18 * car * (1 - low) - .2 * low + .42 * rl).premultiply(Qa);
		if (pis) { t2.set(.012, -.06 - A.sight[1] - .05 * (1 - aim) - max(.16 * car, .2 * dr, .26 * low) - .08 * rl, -.44 + .12 * rl + .14 * max(car, low) + kick * .05); t2.x += .1 * low; t2.applyQuaternion(Qa); t1.set(0, 1.645, -.1).sub(BP[HEA]).applyQuaternion(q[HEA]).add(p[HEA]); G.copy(t1).add(t2); }
		else { t2.set(.108 - .03 * car - .02 * rl + .03 * low, 1.418 - .028 * (1 - aim) - max(.05 * car, .1 * dr, .13 * low) - .045 * rl - .1 * clm, -.128 - .03 * rl + .02 * low).sub(BP[CHE]).applyQuaternion(q[CHE]).add(p[CHE]); t2.addScaledVector(t1.set(0, 0, 1).applyQuaternion(Qg), kick * .022); G.copy(t2).sub(t1.set(...A.stock).applyQuaternion(Qg)); }
		// голова тянется к прицелу
		{ const E = t1.set(0, 1.645, -.1).sub(BP[HEA]).applyQuaternion(q[HEA]).add(p[HEA]), L = t2.set(...A.sight).applyQuaternion(Qg).add(G), d = t3.set(0, 0, 1).applyQuaternion(Qg), k = t4.subVectors(E, L).dot(d); L.addScaledVector(d, k).sub(E); const n = L.length(), m = (1 - car) * (1 - relK) * (1 - dr) * (1 - oh) * mix(.72, 1, aim) * (pis ? .6 : 1); if (n > .1) L.multiplyScalar(.1 / n); L.multiplyScalar(m); for (let i = 0; i < 3; i++) L.setComponent(i, spr(this.hx[i], L.getComponent(i), 18, dt)); const N = p[NEC], H = p[HEA]; t3.subVectors(H, N); const ln = t3.length(); t4.copy(t3).normalize(); t3.add(L).normalize(); q2.setFromUnitVectors(t4, t3); q[NEC].premultiply(q2); H.copy(N).addScaledVector(t3, ln * 1.04); }
		this.muzzle.set(...A.muzzle).applyQuaternion(Qg).add(G); this.eject.set(...(A.eject || [0, 0, 0])).applyQuaternion(Qg).add(G);
		// ---------- руки ----------
		const tw = max(wT, pre), sw = min(1, max(bu, bK * 1.15)) * (1 - relK) * (1 - clm) * (1 - fi); this.fw = max(tw, sw); if (this.fw > .001) this.free(e, dt, time, tw / this.fw, act ? tt : -1, pre, bu, bK, v); else this.fon = false; const ho = this.held ? nadeOf(this.held) : null, fgr = ho ? (ho.r - .027) / .05 : 0;
		this.fo = spr(S.fin, tw > .05 ? (act && tt > REL - .015 && tt < .62 ? 1 : 0) : sw > .3 ? mix(.35, .85, bu) : 0, 26, dt); this.grab = fgr;
		this.magK = 0; for (const k of [1, 0]) this.arm(k, e, id, rel, relK, clm, dt, time);
		if (this.magOut !== this.wasOut) { this.wasOut = this.magOut; this.gun.geometry = this.magOut ? this.GG.bare : this.GG.full; } if (this.magK && this.GG.mag) { this.mag.visible = true; const h = ARM[0] + HAN; this.mag.quaternion.copy(q[h]).multiply(HM[0].q).multiply(eul(q2, ...[HM2[1], HM2[0], HM2[2]]).invert()); this.mag.position.set(...A.mag).applyQuaternion(this.mag.quaternion).negate(); t1.copy(WR[0]).negate().applyQuaternion(q3.copy(q[h]).multiply(HM[0].q)).add(p[h]); this.mag.position.add(t1); } else this.mag.visible = false;
		// предмет в кулаке: ось вдоль кулака, верх к указательному и большому
		this.nade.visible = !!ho; if (ho) { q3.copy(q[ARM[0] + HAN]).multiply(HM[0].q); this.palm.set(0, -.0345 + ho.r, 0).sub(WR[0]).applyQuaternion(q3).add(p[ARM[0] + HAN]); this.nade.geometry = ho.g; this.nade.quaternion.copy(q3).multiply(QNA); this.nade.position.copy(t1.set(0, -ho.y, 0).applyQuaternion(this.nade.quaternion)).add(this.palm); }
	}
	/** куда идёт свободная левая рука: fp центр кулака, fq рамка кисти, fe локоть. kT доля броска */
	free(e, dt, time, kT, tt, pre, bu, bK, v) {
		const p = this.p, q = this.q, sy = sin(e.yaw), cy = cos(e.yaw), P = this.fp, Q = this.fq, E = this.fe, L = (x, y, z, o) => o.set(x * cy - z * sy, y, -x * sy - z * cy), HF = (x, y, z, o) => o.set(x, y, z).sub(BP[HEA]).applyQuaternion(q[HEA]).add(p[HEA]), HD = (x, y, z, o) => o.set(x, y, z).applyQuaternion(q[HEA]);
		if (kT < 1) {
			const b = bu / (bu + bK + 1e-4); HF(.17, 1.7, -.195, P); face(HD(.95, .12, .28, t1), HD(.1, -.35, .9, t2), Q); E.set(-.62, .05, -.8).applyQuaternion(q[CHE]);
			if (b > .02) { // то закрывается, то сбивает пламя с бедра и плеча
				const c = (time * .6 + this.i * .37) % 1, gap = .1 * abs(sin(time * 9.7)), m = c < .4 ? 0 : c < .72 && v < 2.2 ? 1 : 2;
				if (m === 0) { HF(.06, 1.68, -.27, V3a); face(HD(.55, .8, .1, t1), HD(.15, .1, -1, t2), q2); L(-.8, -.6, .3, t4); }
				else if (m === 1) { V3a.copy(p[LEG[0] + HIP]).lerp(p[LEG[0] + SHI], .55); L(.5, -.1, -.85, t2).normalize(); V3a.addScaledVector(t2, -(.122 + gap)); face(L(.25, -.95, .2, t1), t2, q2); L(-1, -.1, -.3, t4); }
				else { V3a.copy(p[ARM[1] + UAR]).lerp(p[ARM[1] + FAR], .5); L(.55, -.35, -.75, t2).normalize(); V3a.addScaledVector(t2, -(.105 + gap)); face(L(.85, .5, .1, t1), t2, q2); L(-.6, -.75, .4, t4); }
				P.lerp(V3a, b); Q.slerp(q2, b); E.lerp(t4, b);
			}
			// смена цели без рывка: сглаживаем в осях бойца
			V3a.subVectors(P, p[CHE]); V3b.set(V3a.x * cy - V3a.z * sy, V3a.y, -V3a.x * sy - V3a.z * cy); q2.setFromAxisAngle(UP, -e.yaw).multiply(Q); if (!this.fon) { this.lp.copy(V3b); this.lq.copy(q2); this.fon = true; } const kx = 1 - exp(-dt * 17); this.lp.lerp(V3b, kx); this.lq.slerp(q2, kx); L(this.lp.x, this.lp.y, this.lp.z, P).add(p[CHE]); Q.setFromAxisAngle(UP, e.yaw).multiply(this.lq);
		} else this.fon = false;
		if (kT > 0) {
			keys(TOSS, tt < 0 ? COCK : tt, TK); const up = .35 * cl(e.pitch || 0, -.8, .8) * sm(COCK, REL, tt); V3b.subVectors(BP[ARM[0] + UAR], BP[CHE]).applyQuaternion(q[CHE]).add(p[CHE]); L(TK[0], TK[1] + up, TK[2], V3a).add(V3b); face(L(TK[3], TK[4], TK[5], t1), L(TK[6], TK[7], TK[8], t2), q2); L(TK[9], TK[10], TK[11], t4);
			if (tt < 0) { const k = sm(.35, .95, pre); t3.set(-.13, 1.13, -.2).sub(BP[CHE]).applyQuaternion(q[CHE]).add(p[CHE]); V3a.lerp(t3, 1 - k); } // бот сперва достаёт предмет из подсумка
			P.lerp(V3a, kT); Q.slerp(q2, kT); E.lerp(t4, kT);
		}
	}
	/** пальцы левой: o раскрытие 0..1, g поправка на толщину предмета */
	fingers(o, g) { const p = this.p, q = this.q, h = ARM[0] + HAN; for (const [b, a, k] of FNG) { p[b].subVectors(BP[b], BP[h]).applyQuaternion(q[h]).add(p[h]); q[b].copy(q[h]).multiply(q2.setFromAxisAngle(FAX, a * o + k * g)); } p[FI2].subVectors(BP[FI2], BP[FI1]).applyQuaternion(q[FI1]).add(p[FI1]); }
	/** рука k: кисть на точке оружия, локоть вниз-наружу, скручивание предплечья */
	arm(k, e, id, rel, relK, clm, dt, time) {
		const a = ARM[k], p = this.p, q = this.q, s = k ? 1 : -1, A = this.A, G = this.gun.position, Qg = this.gun.quaternion, H = q[a + HAN], W = p[a + HAN], S = this.S, grip = t1;
		const hq = q3.copy(Qg); grip.set(...(k ? A.grip : A.fore)); if (!k && !this.pistol) grip.y = this.GG.fy; if (!k && this.pistol) grip.set(A.grip[0] - .009, A.grip[1] - .012, A.grip[2] - .018); grip.applyQuaternion(Qg).add(G);
		if (!k && this.pistol) hq.multiply(QPI);
		// прокладка левой руки: перезарядка
		if (!k) {
			const go = this.lh || (this.lh = { p: V3(), q: Q4(), k: 0 }), u = rel; let w = 0; if (id === 'kuvalda') w = relK; else if (e.reload > 0) w = min(sm(0, .12, u), 1 - sm(.84, .97, u));
			if (w > 0) {
				const gunP = (x, y, z, o) => o.set(x, y, z).applyQuaternion(Qg).add(G), M0 = A.mag, seat = gunP(M0[0], M0[1] - .03, M0[2], V3a), out = gunP(M0[0] - .02, M0[1] - .2, M0[2] - .02, V3b), pou = V3c.set(-.09, 1.17, -.235).sub(BP[CHE]).applyQuaternion(q[CHE]).add(p[CHE]), bolt = gunP(-.028, .075, -.1 + .09 * sm(.76, .83, u), V3d);
				const mq = eul(q2, HM2[1], HM2[0], HM2[2]).premultiply(Qg), P = go.p;
				if (id === 'kuvalda') { const c = u < .5 ? sm(0, .42, u) : 1 - sm(.55, .92, u); P.copy(gunP(M0[0] - .01, M0[1] - .045, M0[2], V3a)).lerp(pou, c * .9); }
				else if (u < .2) P.copy(seat); else if (u < .3) P.copy(seat).lerp(out, sm(.2, .3, u)); else if (u < .46) P.copy(out).lerp(pou, sm(.3, .43, u)); else if (u < .6) P.copy(pou).lerp(out, sm(.47, .6, u)); else if (u < .7) P.copy(out).lerp(seat, sm(.6, .68, u)); else P.copy(seat).lerp(bolt, sm(.7, .76, u));
				this.magK = id !== 'kuvalda' && (u > .19 && u < .4 || u > .47 && u < .69) ? 1 : 0; this.magOut = u > .19 && u < .69 && id !== 'kuvalda';
				grip.lerp(P, w); hq.slerp(mq, w * (u < .72 ? 1 : 1 - sm(.7, .78, u) * .6));
			} else this.magOut = false;
			if (clm > .02 && e.climb > 0) { const fx = -sin(e.yaw), fz = -cos(e.yaw); let top = 0; for (let d = .3; d < 1; d += .15) top = max(top, floorAt(e.x + fx * d, e.z + fz * d, e.y + 1.6)); if (top > e.y + .3) { V3a.set(e.x + fx * .45 - cos(e.yaw) * .2, max(top + .06, p[CHE].y - .45), e.z + fz * .45 + sin(e.yaw) * .2); grip.lerp(V3a, sm(.1, .6, clm)); eul(q2, e.yaw - .3, 0, 2.9); hq.slerp(q2, sm(.1, .6, clm)); } }
		}
		if (!k && id === 'kuvalda' && e.cool > 0 && !(e.reload > 0)) grip.addScaledVector(t2.set(0, 0, 1).applyQuaternion(Qg), .05 * sm(.62, .45, e.cool) * sm(.1, .27, e.cool));
		if (k && id === 'iceberg' && e.cool > 0 && !(e.reload > 0)) { const c = e.cool, w = sm(1.3, 1.1, c) * sm(.25, .45, c); if (w > 0) { t2.set(A.eject[0] + .035, A.eject[1] - .02, A.eject[2] + .1 + .08 * sm(1.05, .9, c) * sm(.55, .72, c)).applyQuaternion(Qg).add(G); grip.lerp(t2, w); hq.multiply(eul(q2, 0, .35 * w, -.5 * w)); } }
		const fw = k ? 0 : this.fw; if (fw > 0) { grip.lerp(this.fp, fw); hq.slerp(this.fq, fw); }
		H.copy(hq).multiply(HM[k].qi); t2.copy(WR[k]).applyQuaternion(hq); W.copy(grip).add(t2);
		// ключица подаёт плечо к цели
		const sh = p[a + UAR]; sh.subVectors(BP[a + UAR], BP[CHE]).applyQuaternion(q[CHE]).add(p[CHE]); t2.subVectors(W, sh); const need = t2.length(), mxl = A1 + A2, pull = sm(mxl * .78, mxl * 1.1, need) * .05 + (k ? .012 : .01); sh.addScaledVector(t2.normalize(), pull); if (k) sh.addScaledVector(t2.set(0, 0, 1).applyQuaternion(Qg), this.S.kick[0] * .012);
		p[a + CLA].subVectors(BP[a + CLA], BP[CHE]).applyQuaternion(q[CHE]).add(p[CHE]); t2.subVectors(BP[a + UAR], BP[a + CLA]).applyQuaternion(q[CHE]).normalize(); t3.subVectors(sh, p[a + CLA]).normalize(); q[a + CLA].setFromUnitVectors(t2, t3).multiply(q[CHE]);
		// не достаёт: ладонь сдвигается по цевью к себе
		if (fw > .05) { const d = t2.subVectors(W, sh).length(); if (d > mxl * .985) W.copy(sh).addScaledVector(t2, mxl * .985 / d); } else if (!k) for (let i = 0; i < 3; i++) { const d = W.distanceTo(sh); if (d > mxl * .975) W.addScaledVector(t2.set(0, 0, 1).applyQuaternion(Qg), (d - mxl * .975) * 1.15); }
		const cq = q[CHE]; t2.set(k ? .62 : -.42, -.9, k ? .12 : .05).applyQuaternion(cq); if (fw > 0) t2.lerp(this.fe, fw); const el = ik2(sh, W, A1, A2, t2, p[a + FAR]); p[a + ELB].copy(el); p[a + SHO].copy(sh);
		const hn = V3a.crossVectors(t3, t1.subVectors(W, sh).normalize()).normalize(); frame(q[a + UAR], hn, t2.subVectors(el, sh).normalize()).multiply(AQI[k][0]); const fd = V3b.subVectors(W, el).normalize(); frame(q[a + FAR], hn, fd).multiply(AQI[k][1]);
		// кисть не гнём сильнее 60 градусов, предплечье берёт половину скручивания
		q2.copy(q[a + FAR]).invert().multiply(H); const ax = AD[k][1], dt2 = q2.x * ax.x + q2.y * ax.y + q2.z * ax.z; let tw = 2 * atan2(dt2, q2.w); if (tw > PI) tw -= 2 * PI; if (tw < -PI) tw += 2 * PI; this.tw = this.tw || [0, 0]; this.tw[k] = tw; q2.setFromAxisAngle(ax, tw * .55); q[a + ELB].copy(q[a + UAR]).slerp(q[a + FAR], .5); q[a + FAR].multiply(q2);
		q[a + SHO].copy(q[a + CLA]).slerp(q[a + UAR], .5); if (!k) this.fingers(this.fo, this.grab);
	}
}
const QNA = Q4().setFromAxisAngle(X, -PI / 2), FNG = [[FI1, -.42, -.8], [FI2, -1.15, -.95], [THU, .5, .8]];
const FLM = [[LEG[0] + THI, V3(-.115, .74, -.09)], [LEG[1] + SHI, V3(.125, .34, -.03)], [CHE, V3(-.07, 1.26, -.17)], [CHE, V3(.08, 1.4, .24)], [ARM[1] + UAR, V3(.25, 1.36, .03)]];
const V3a = V3(), V3b = V3(), V3c = V3(), V3d = V3();

// ====================================================== падение: ragdoll на Verlet ======================================================
const J = JN, B0 = (a, b) => JB[a].p.distanceTo(JB[b].p);
const RR = [.105, .105, .1, .1, .07, .125, .052, .052, .042, .042, .066, .066, .052, .052, .035, .035, .085, .11]; // радиусы частиц
const RW = [.45, .45, .5, .5, .6, .9, 1.3, 1.3, 1.7, 1.7, .9, .9, 1.4, 1.4, 1.8, 1.8, .45, .45]; // обратные массы
const STKo = [[J.hipL, J.hipR], [J.shL, J.shR], [J.shL, J.neck], [J.shR, J.neck], [J.shL, J.front], [J.shR, J.front], [J.shL, J.back], [J.shR, J.back], [J.front, J.back], [J.neck, J.front], [J.neck, J.back], [J.neck, J.head], [J.shL, J.elL], [J.shR, J.elR], [J.elL, J.haL], [J.elR, J.haR], [J.hipL, J.knL], [J.hipR, J.knR], [J.knL, J.anL], [J.knR, J.anR], [J.anL, J.toL], [J.anR, J.toR]].map(([a, b]) => [a, b, B0(a, b)]);
/** пределы: [a, b, мин, макс] в долях или метрах */
const LIMo = [[J.hipL, J.shL, .9, 1.04], [J.hipR, J.shR, .9, 1.04], [J.hipL, J.shR, .9, 1.05], [J.hipR, J.shL, .9, 1.05], [J.hipL, J.front, .84, 1.07], [J.hipR, J.front, .84, 1.07], [J.hipL, J.back, .9, 1.07], [J.hipR, J.back, .9, 1.07], [J.head, J.front, .8, 1.12], [J.head, J.back, .84, 1.12], [J.head, J.shL, .82, 1.14], [J.head, J.shR, .82, 1.14], [J.knL, J.toL, .82, 1.06], [J.knR, J.toR, .82, 1.06]].map(([a, b, l, h]) => [a, b, B0(a, b) * l, B0(a, b) * h]).concat([
	[J.hipL, J.anL, .34, 9], [J.hipR, J.anR, .34, 9], [J.knL, J.shL, .5, 9], [J.knR, J.shR, .5, 9], [J.knL, J.knR, .145, .6], [J.anL, J.anR, .12, 9], [J.anL, J.knR, .125, 9], [J.anR, J.knL, .125, 9], [J.toL, J.anR, .1, 9], [J.toR, J.anL, .1, 9], [J.knL, J.hipR, .22, .56], [J.knR, J.hipL, .22, .56], [J.shL, J.haL, .2, .533], [J.shR, J.haR, .2, .533],
	[J.haL, J.front, .15, 9], [J.haR, J.front, .15, 9], [J.haL, J.back, .22, 9], [J.haR, J.back, .22, 9], [J.elL, J.front, .19, 9], [J.elR, J.front, .19, 9], [J.elL, J.back, .19, 9], [J.elR, J.back, .19, 9], [J.haL, J.hipL, .13, 9], [J.haR, J.hipR, .13, 9], [J.haL, J.hipR, .14, 9], [J.haR, J.hipL, .14, 9], [J.elL, J.hipL, .2, 9], [J.elR, J.hipR, .2, 9], [J.haL, J.haR, .09, 9], [J.head, J.haL, .16, 9], [J.head, J.haR, .16, 9]]);
const flat = (a, n) => { const o = new Float64Array(a.length * n); a.forEach((q, i) => q.forEach((v, k) => { o[i * n + k] = v; })); return o; }, STK = flat(STKo, 3), LIM = flat(LIMo, 4);
/** вытолкнуть шар из коробок и земли; px,py,pz прошлое место. Результат в HIT */
const HIT = { x: 0, y: 0, z: 0, n: 0, nx: 0, ny: 0, nz: 0, d: 0 };
const pushOut = (x, y, z, r, px, py, pz) => {
	const H = HIT; H.n = 0; H.d = 0; if (y < r) { H.d = r - y; y = r; H.n = 1; H.nx = 0; H.ny = 1; H.nz = 0; }
	for (const b of cell(x, z)) {
		if (x < b.x0 - r || x > b.x1 + r || y < b.y0 - r || y > b.y1 + r || z < b.z0 - r || z > b.z1 + r) continue;
		let nx = 0, ny = 0, nz = 0, d = 0; const cx = cl(x, b.x0, b.x1), cy = cl(y, b.y0, b.y1), cz = cl(z, b.z0, b.z1), dx = x - cx, dy = y - cy, dz = z - cz, l2 = dx * dx + dy * dy + dz * dz;
		if (l2 > 1e-10) { if (l2 >= r * r) continue; const l = sqrt(l2); nx = dx / l; ny = dy / l; nz = dz / l; d = r - l; }
		else { // центр внутри: выходим туда, откуда вошли, иначе по кратчайшему
			const c = [x - b.x0, b.x1 - x, y - b.y0, b.y1 - y, z - b.z0, b.z1 - z]; if (b.y0 < .05) c[2] = 9; if (px <= b.x0) c[0] -= 5; else if (px >= b.x1) c[1] -= 5; else if (py >= b.y1) c[3] -= 5; else if (py <= b.y0) c[2] -= 5; else if (pz <= b.z0) c[4] -= 5; else if (pz >= b.z1) c[5] -= 5;
			let m = 0; for (let i = 1; i < 6; i++) if (c[i] < c[m]) m = i; const e = [x - b.x0, b.x1 - x, y - b.y0, b.y1 - y, z - b.z0, b.z1 - z][m]; d = e + r; nx = m === 0 ? -1 : m === 1 ? 1 : 0; ny = m === 2 ? -1 : m === 3 ? 1 : 0; nz = m === 4 ? -1 : m === 5 ? 1 : 0;
		}
		x += nx * d; y += ny * d; z += nz * d; H.n++; if (d >= H.d) { H.d = d; H.nx = nx; H.ny = ny; H.nz = nz; }
	}
	H.x = x; H.y = y; H.z = z; return H.n;
};
class Rag {
	constructor(P, V, seed) {
		this.p = Float64Array.from(P); this.o = new Float64Array(54); this.t = 0; this.still = 0; this.sleep = false; this.touch = 0; this.age = 0; for (let i = 0; i < 54; i++) this.o[i] = P[i] - V[i] / 120;
		this.L0 = STKo.map(([a, b]) => this.dist(a, b)); this.leg0 = [this.dist(J.hipL, J.anL), this.dist(J.hipR, J.anR)]; const r = i => hsh(seed, i, 3); this.tone = [.12 + r(1) * .4, .12 + r(2) * .4]; if (abs(this.tone[0] - this.tone[1]) < .12) this.tone[0] += .18; this.floor = 0;
	}
	dist(a, b) { const p = this.p; a *= 3; b *= 3; const x = p[a] - p[b], y = p[a + 1] - p[b + 1], z = p[a + 2] - p[b + 2]; return sqrt(x * x + y * y + z * z); }
	/** прибавить скорость частице */
	kick(i, x, y, z) { this.o[i * 3] -= x / 120; this.o[i * 3 + 1] -= y / 120; this.o[i * 3 + 2] -= z / 120; this.sleep = false; this.still = 0; }
	stick(a, b, len, k = 1) { const p = this.p, i = a * 3, j = b * 3, dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], dz = p[j + 2] - p[i + 2], l = sqrt(dx * dx + dy * dy + dz * dz) || 1e-5, wa = RW[a], wb = RW[b], f = (l - len) / l / (wa + wb) * k; p[i] += dx * f * wa; p[i + 1] += dy * f * wa; p[i + 2] += dz * f * wa; p[j] -= dx * f * wb; p[j + 1] -= dy * f * wb; p[j + 2] -= dz * f * wb; }
	/** средний сустав b цепи a-b-c должен быть со стороны f (f единичный) не ближе m */
	hinge(a, b, c, fx, fy, fz, m, k) { const p = this.p, i = a * 3, j = b * 3, l = c * 3, d = (p[j] - (p[i] + p[l]) * .5) * fx + (p[j + 1] - (p[i + 1] + p[l + 1]) * .5) * fy + (p[j + 2] - (p[i + 2] + p[l + 2]) * .5) * fz; if (d >= m) return; const e = (m - d) * k; for (const [q, w] of [[j, .5], [i, -.25], [l, -.25]]) { p[q] += fx * e * w; p[q + 1] += fy * e * w; p[q + 2] += fz * e * w; } }
	/** ось вперёд таза или груди: из левого-правого и вверх */
	fwd(l, r, lo, hi) { const p = this.p, G = (a, i) => p[a * 3 + i], ux = G(r, 0) - G(l, 0), uy = G(r, 1) - G(l, 1), uz = G(r, 2) - G(l, 2), vx = G(hi, 0) - G(lo, 0), vy = G(hi, 1) - G(lo, 1), vz = G(hi, 2) - G(lo, 2); let x = vy * uz - vz * uy, y = vz * ux - vx * uz, z = vx * uy - vy * ux; const n = sqrt(x * x + y * y + z * z) || 1; FW[0] = x / n; FW[1] = y / n; FW[2] = z / n; }
	/** единичное «вниз» таза */
	down() { const p = this.p, G = i => p[i] + p[3 + i] - p[6 + i] - p[9 + i], x = G(0), y = G(1), z = G(2), n = sqrt(x * x + y * y + z * z) || 1; DN[0] = x / n; DN[1] = y / n; DN[2] = z / n; return DN; }
	step(h) {
		if (this.sleep) return; const p = this.p, o = this.o, t = this.t += this.touch || this.t < 1 ? h : h * .1, da = t < .8 ? .9992 : t < 1.4 ? .985 : t < 2.4 ? .96 : .92; let mv = 0; this.age += h; this.touch = 0;
		// остаточный тонус мышц: руки и ноги не разлетаются шпагатом, а тянутся за корпусом
		for (let a = 0; a < 3; a++) TV[a] = (p[a] - o[a] + p[3 + a] - o[3 + a] + p[6 + a] - o[6 + a] + p[9 + a] - o[9 + a]) / 4; const tn = t < 1.2 ? this.limp ? .004 : .035 : 0;
		for (let i = 0; i < 54; i += 3) { const ti = i > 17 && i < 48 ? tn : 0; for (let a = 0; a < 3; a++) { let v = p[i + a] - o[i + a]; v = (v + (TV[a] - v) * ti) * da; if (v > .12) v = .12; if (v < -.12) v = -.12; o[i + a] = p[i + a]; p[i + a] += v; } p[i + 1] -= 9.81 * h * h; }
		const ease = min(1, t / .3), vm = this.t > 2.6 ? .0045 : this.t > 1.3 ? .012 : .12;
		for (let it = 0; it < 7; it++) {
			for (let i = 0, k = 0; k < STK.length; i++, k += 3) this.stick(STK[k], STK[k + 1], this.L0[i] + (STK[k + 2] - this.L0[i]) * ease);
			for (let i = 0; i < LIM.length; i += 4) { const a = LIM[i], b = LIM[i + 1], lo = LIM[i + 2], hi = LIM[i + 3], x = p[a * 3] - p[b * 3], y = p[a * 3 + 1] - p[b * 3 + 1], z = p[a * 3 + 2] - p[b * 3 + 2], l = sqrt(x * x + y * y + z * z); if (l < lo) this.stick(a, b, lo, .35 + .3 * ease); else if (l > hi) this.stick(a, b, hi, .35 + .3 * ease); }
			// ноги ещё держат первые доли секунды, подкашиваются по очереди
			for (let k = 0; k < 2; k++) if (t < this.tone[k]) { const m = this.leg0[k] * (1 - .45 * (t / this.tone[k]) ** 2), a = J.hipL + k, b = J.anL + k; if (this.dist(a, b) < m) this.stick(a, b, m, .5); }
			if (it % 2 === 0) {
				this.fwd(J.hipL, J.hipR, J.hipL, J.shL); const [fx, fy, fz] = FW, dn = this.down(), dx = dn[0], dy = dn[1], dz = dn[2];
				for (let k = 0; k < 2; k++) {
					// колено гнётся только вперёд: переносим «вперёд» таза на бедро, потом на голень
					const H = (J.hipL + k) * 3, K0 = (J.knL + k) * 3, A = (J.anL + k) * 3, T = (J.toL + k) * 3; let bx = p[K0] - p[H], by = p[K0 + 1] - p[H + 1], bz = p[K0 + 2] - p[H + 2]; const bl = sqrt(bx * bx + by * by + bz * bz) || 1; bx /= bl; by /= bl; bz /= bl; let c = 1 + dx * bx + dy * by + dz * bz, w = (fx * bx + fy * by + fz * bz) / max(.25, c); const x = fx - w * (dx + bx), y = fy - w * (dy + by), z = fz - w * (dz + bz); const n = sqrt(x * x + y * y + z * z) || 1; this.hinge(J.hipL + k, J.knL + k, J.anL + k, x / n, y / n, z / n, .006, .6 * sm(.12, .5, c));
					{ const u = ((p[T] - p[A]) * x + (p[T + 1] - p[A + 1]) * y + (p[T + 2] - p[A + 2]) * z) / n; if (u < .05) { const e = (.05 - u) * .4 / n * sm(.12, .5, c); p[T] += x * e; p[T + 1] += y * e; p[T + 2] += z * e; p[A] -= x * e * .5; p[A + 1] -= y * e * .5; p[A + 2] -= z * e * .5; } }
					// бедро не уходит назад дальше 25 градусов
					const K = (J.knL + k) * 3, b = (p[K] - p[H]) * fx + (p[K + 1] - p[H + 1]) * fy + (p[K + 2] - p[H + 2]) * fz; if (b < -.17) { const e = (-.17 - b) * .4; p[K] += fx * e; p[K + 1] += fy * e; p[K + 2] += fz * e; p[H] -= fx * e; p[H + 1] -= fy * e; p[H + 2] -= fz * e; }
				}
				this.fwd(J.shL, J.shR, J.hipL, J.shL); for (let k = 0; k < 2; k++) this.hinge(J.shL + k, J.elL + k, J.haL + k, -FW[0], -FW[1], -FW[2], -.1, .12);
			}
			if (it > 3 || it === 0) for (let i = 0; i < 18; i++) this.coll(i, it === 6);
			if (it === 6) for (const [a, b, r] of MID) this.collMid(a, b, r);
		}
		for (let i = 0; i < 54; i++) { const d = p[i] - o[i]; if (d > vm) o[i] = p[i] - vm; else if (d < -vm) o[i] = p[i] + vm; mv = max(mv, abs(d)); } this.still = mv / h < (t > 2 ? .3 : .09) ? this.still + h : 0; if (this.still > (t > 2 ? .2 : .35) || t > 3.4 || this.age > 9) this.sleep = true;
	}
	coll(i, fr) { const p = this.p, o = this.o, k = i * 3; if (!pushOut(p[k], p[k + 1], p[k + 2], RR[i], o[k], o[k + 1], o[k + 2])) return; this.touch++; const H = HIT; p[k] = H.x; p[k + 1] = H.y; p[k + 2] = H.z; this.fric(k, H.nx, H.ny, H.nz, H.d, fr); }
	/** трение о поверхность и гашение отскока */
	fric(k, nx, ny, nz, d, fr) { const p = this.p, o = this.o; let x = p[k] - o[k], y = p[k + 1] - o[k + 1], z = p[k + 2] - o[k + 2]; const n = x * nx + y * ny + z * nz; x -= n * nx; y -= n * ny; z -= n * nz; const l = sqrt(x * x + y * y + z * z), c = fr ? .55 * (d + .0005) : .3 * d, f = l < .0002 ? 1 : min(1, c / (l || 1)); o[k] += x * f; o[k + 1] += y * f; o[k + 2] += z * f; if (fr && n > 0) { o[k] += n * nx * .8; o[k + 1] += n * ny * .8; o[k + 2] += n * nz * .8; } }
	collMid(a, b, r) { const p = this.p, o = this.o, i = a * 3, j = b * 3; if (!pushOut((p[i] + p[j]) / 2, (p[i + 1] + p[j + 1]) / 2, (p[i + 2] + p[j + 2]) / 2, r, (o[i] + o[j]) / 2, (o[i + 1] + o[j + 1]) / 2, (o[i + 2] + o[j + 2]) / 2)) return; const H = HIT, dx = H.x - (p[i] + p[j]) / 2, dy = H.y - (p[i + 1] + p[j + 1]) / 2, dz = H.z - (p[i + 2] + p[j + 2]) / 2; for (const k of [i, j]) { p[k] += dx; p[k + 1] += dy; p[k + 2] += dz; this.fric(k, H.nx, H.ny, H.nz, H.d * .5, true); } }
}
const TV = [0, 0, 0], FW = [0, 0, 0], DN = [0, 0, 0], MID = [[J.hipL, J.knL, .08], [J.hipR, J.knR, .08], [J.knL, J.anL, .06], [J.knR, J.anR, .06], [J.shL, J.elL, .06], [J.shR, J.elR, .06], [J.elL, J.haL, .05], [J.elR, J.haR, .05], [J.hipL, J.shL, .11], [J.hipR, J.shR, .11]];
const jv = (P, i, o) => o.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), a1 = V3(), a2 = V3(), a3 = V3(), a4 = V3(), a5 = V3(), q4 = Q4(), q5 = Q4();
/** рамка корпуса: вправо и вверх */
const body2 = (q, r, u) => { a5.crossVectors(r, u).normalize(); a4.crossVectors(u, a5).normalize(); t5.crossVectors(a5, a4); return q.setFromRotationMatrix(m1.makeBasis(a4, t5, a5)); };
Object.assign(Body.prototype, {
	/** смерть: imp {ix,iy,iz,part} направление (или импульс) пули, part head|body|leg|boom */
	die(e, imp, phys) {
		phys = phys || PH; if (this.first) this.update({ ...e, alive: true }, 0, {}); const jv0 = this.Jv; for (let a = 0; a < 3; a++) { const m = (jv0[a] + jv0[3 + a] + jv0[6 + a] + jv0[9 + a]) / 4; for (let i = 0; i < 18; i++) jv0[i * 3 + a] = m + (jv0[i * 3 + a] - m) * .45; } const R = this.rag = new Rag(this.J, jv0, this.i * 7.7 + (e.x + e.z) * 3.1); this.phys = phys; if (phys) phys.rags.push(R);
		if (imp) { const l = hypot(imp.ix, imp.iy, imp.iz) || 1, x = imp.ix / l, y = imp.iy / l, z = imp.iz / l, m = cl(l <= 1.5 ? 2.2 : 1.4 + l * .16, 1, l > 20 || imp.part === 'boom' ? 1.6 : 3.4), P = l > 20 ? 'boom' : imp.part, K = (i, k) => R.kick(i, x * m * k, y * m * k + (P === 'boom' ? m * k * .2 : 0), z * m * k);
			if (P === 'boom') { R.tone = [.03, .06]; R.limp = true; } if (P === 'head') { K(J.head, 1.5); K(J.neck, .8); K(J.shL, .4); K(J.shR, .4); } else if (P === 'leg') { const a = this.i % 2; K(J.knL + a, 1.5); K(J.anL + a, 1); K(J.hipL + a, .5); R.tone[a] = .05; R.tone[1 - a] = .4; } else if (P === 'boom') for (let i = 0; i < 18; i++) K(i, 1.1 + .35 * hsh(i, this.i, 1)); else { const a = this.i % 2; for (const i of [J.front, J.back, J.neck]) K(i, .8); K(J.shL + a, 1.35); K(J.shR - a, .5); K(J.hipL, .3); K(J.hipR, .3); } }
		// оружие отдельно
		if (phys) { const v = this.Jv, k = J.haR * 3; this.gunRb = phys.addGun(this.gunId, this.gun.position, this.gun.quaternion, v[k] * .7, v[k + 1] * .5 + .4, v[k + 2] * .7, this.A); }
		this.mag.visible = this.nade.visible = false; this.held = ''; this.fo = cl(this.fo || 0); this.q0 = this.q.map(a => a.clone()); this.ragInit();
	},
	/** поправки, чтобы рисунок не прыгнул в первый кадр */
	ragInit() { this.off = [Q4(), Q4()]; this.frames(); this.off[0].copy(q4).invert().multiply(this.q[PEL]); this.off[1].copy(q5).invert().multiply(this.q[CHE]); this.dir = []; for (const [, a, b] of SEG) { jv(this.rag.p, b, a1).sub(jv(this.rag.p, a, a2)).normalize(); this.dir.push(a1.clone()); } this.hd = jv(this.rag.p, J.head, V3()).sub(jv(this.rag.p, J.neck, a2)).normalize(); this.shown = false; const w = [this.p[PEL].clone(), this.p[CHE].clone(), this.p[HEA].clone()]; this.po = [V3(), V3(), V3()]; this.ragPose(0); this.po = [w[0].sub(this.p[PEL]), w[1].sub(this.p[CHE]), w[2].sub(this.p[HEA])]; this.po[2].sub(this.po[1]); this.shown = false; },
	frames() { const P = this.rag.p; jv(P, J.hipL, a1); jv(P, J.hipR, a2); jv(P, J.shL, a3); a5.copy(a3); jv(P, J.shR, t1); a5.add(t1).multiplyScalar(.5); t2.copy(a1).add(a2).multiplyScalar(.5); t3.subVectors(a5, t2).normalize(); body2(q4, t4.subVectors(a2, a1).normalize(), t3); body2(q5, t4.subVectors(t1, a3).normalize(), t3); },
	ragPose(dt) {
		const R = this.rag, p = this.p, q = this.q, P = R.p; if (this.gunRb) { this.gun.position.copy(this.gunRb.p).add(t1.copy(this.gunRb.c).applyQuaternion(this.gunRb.q).negate()); this.gun.quaternion.copy(this.gunRb.q); }
		if (R.sleep && this.shown) return; this.shown = R.sleep; const k = cl(R.t / .45), id = q1.identity(); this.frames();
		q[PEL].copy(q4).multiply(q2.copy(this.off[0]).slerp(id, k)); q[CHE].copy(q5).multiply(q2.copy(this.off[1]).slerp(id, k)); q[SPI].copy(q[PEL]).slerp(q[CHE], .5);
		jv(P, J.hipL, a1).add(jv(P, J.hipR, a2)).multiplyScalar(.5); p[PEL].set(0, .02, -.005).applyQuaternion(q[PEL]).add(a1).addScaledVector(this.po[0], 1 - k); jv(P, J.shL, a1).add(jv(P, J.shR, a2)).multiplyScalar(.5); p[CHE].set(0, 1.21 - 1.432, .01).applyQuaternion(q[CHE]).add(a1).addScaledVector(this.po[1], 1 - k);
		p[SPI].subVectors(BP[SPI], BP[PEL]).applyQuaternion(q[PEL]).add(p[PEL]); a1.subVectors(BP[SPI], BP[CHE]).applyQuaternion(q[CHE]).add(p[CHE]); p[SPI].lerp(a1, .5);
		p[NEC].subVectors(BP[NEC], BP[CHE]).applyQuaternion(q[CHE]).add(p[CHE]);
		// голова: направление от шеи, крен понемногу к груди
		jv(P, J.head, a1).sub(jv(P, J.neck, a2)).normalize(); q[HEA].premultiply(q2.setFromUnitVectors(this.hd, a1)); this.hd.copy(a1); q2.copy(q[CHE]); a3.set(0, .175, -.024).normalize().applyQuaternion(q2); q2.premultiply(q3.setFromUnitVectors(a3, a1)); q[HEA].slerp(q2, 1 - exp(-dt * 3)); q[NEC].copy(q[CHE]).slerp(q[HEA], .5); p[HEA].subVectors(BP[HEA], BP[NEC]).applyQuaternion(q[NEC]).add(p[NEC]).addScaledVector(this.po[2], 1 - k);
		// конечности: переносим рамку вслед за направлением, крен правим по плоскости сгиба
		for (let i = 0; i < SEG.length; i++) {
			const [b, a, c, par, hn] = SEG[i]; jv(P, c, a1).sub(jv(P, a, a2)).normalize(); q[b].premultiply(q2.setFromUnitVectors(this.dir[i], a1)); this.dir[i].copy(a1); jv(P, a, p[b]);
			const [u, m, w, sg] = BND[i >> 1]; a3.subVectors(jv(P, m, a3), jv(P, u, a4)); a4.subVectors(jv(P, w, a4), jv(P, m, a5)); a5.crossVectors(a3, a4); const bl = a5.length(), f = i % 2 && !par ? 0 : 1; if (f) { const wK = sm(.004, .03, bl); if (wK > 0) { a5.multiplyScalar(sg / bl); a4.copy(hn).applyQuaternion(q[b]); a3.crossVectors(a4, a5); const an = atan2(a3.dot(a1), a4.dot(a5)); q[b].premultiply(q2.setFromAxisAngle(a1, cl(an, -1, 1) * wK * (1 - exp(-dt * 12)))); } }
		}
		for (const k2 of [0, 1]) { const l = LEG[k2], a = ARM[k2]; q[l + KNE].copy(q[l + THI]).slerp(q[l + SHI], .5); p[l + KNE].copy(p[l + SHI]); q[l + HIP].copy(q[PEL]).slerp(q[l + THI], .55); p[l + HIP].copy(p[l + THI]);
			jv(P, J.toL + k2, a1).sub(jv(P, J.anL + k2, a2)).normalize(); p[l + FOO].copy(a2); a3.set(0, -.07, -.175).normalize(); q2.copy(q[l + SHI]); a4.copy(a3).applyQuaternion(q2); q2.premultiply(q3.setFromUnitVectors(a4, a1)); q[l + FOO].slerp(q2, 1 - exp(-dt * 14)); q[l + TOE].slerp(q[l + FOO], 1 - exp(-dt * 8)); p[l + TOE].subVectors(BP[l + TOE], BP[l + FOO]).applyQuaternion(q[l + FOO]).add(p[l + FOO]);
			q[a + ELB].copy(q[a + UAR]).slerp(q[a + FAR], .5); p[a + ELB].copy(p[a + FAR]); p[a + SHO].copy(p[a + UAR]); jv(P, J.haL + k2, p[a + HAN]); q[a + HAN].slerp(q[a + FAR], 1 - exp(-dt * 7)); p[a + CLA].subVectors(BP[a + CLA], BP[CHE]).applyQuaternion(q[CHE]).add(p[CHE]); a1.subVectors(BP[a + UAR], BP[a + CLA]).applyQuaternion(q[CHE]).normalize(); a2.subVectors(p[a + UAR], p[a + CLA]).normalize(); q[a + CLA].setFromUnitVectors(a1, a2).multiply(q[CHE]); q[a + SHO].copy(q[a + CLA]).slerp(q[a + UAR], .5); }
	this.fo += (.45 - this.fo) * (1 - exp(-dt * 5)); this.fingers(this.fo, 0);
	}
});
// звенья: [кость, начало, конец, править крен, ось шарнира в сборке]
const SEG = []; const BND = [];
for (const k of [0, 1]) { SEG.push([LEG[k] + THI, J.hipL + k, J.knL + k, 1, X], [LEG[k] + SHI, J.knL + k, J.anL + k, 1, X]); BND.push([J.hipL + k, J.knL + k, J.anL + k, -1]); }
for (const k of [0, 1]) { SEG.push([ARM[k] + UAR, J.shL + k, J.elL + k, 1, AD[k][2]], [ARM[k] + FAR, J.elL + k, J.haL + k, 0, AD[k][2]]); BND.push([J.shL + k, J.elL + k, J.haL + k, 1]); }

// ====================================================== предметы ======================================================
/** кольцо точек цилиндра вдоль Y */
const cylPts = (r, h, n = 8) => { const o = []; for (const y of [-h, h]) for (let i = 0; i < n; i++) { const a = (i + .5) / n * PI * 2; o.push([cos(a) * r, y, sin(a) * r]); } for (let i = 0; i < 4; i++) o.push([cos(i * PI / 2) * r, 0, sin(i * PI / 2) * r]); return o; };
const boxPts = (x, y, z) => { const o = []; for (const a of [-x, x]) for (const b of [-y, y]) for (const c of [-z, z]) o.push([a, b, c]); return o; };
const KIND = {
	barrel: { cyl: [.29, .44], m: 19, mat: 'steel', tx: 'paint' }, fuel: { cyl: [.29, .44], m: 60, mat: 'steel', tx: 'paint' }, burnt: { cyl: [.29, .43], m: 16, mat: 'steel', tx: 'paint' },
	crate: { box: [.3, .25, .4], m: 14, mat: 'wood', tx: 'wood' }, tyre: { cyl: [.33, .11], m: 9, mat: 'plast', tx: 'paint' }, can: { box: [.085, .235, .175], m: 3.2, mat: 'steel', tx: 'paint' }, cone: { cyl: [.17, .24], m: 1.6, mat: 'plast', tx: 'paint' }, pallet: { box: [.6, .072, .4], m: 17, mat: 'wood', tx: 'wood' }
};
class RB {
	constructor(kind, S) { this.kind = kind; this.box = S.box; this.cyl = S.cyl; this.m = S.m; this.im = 1 / S.m; this.mat = S.mat; this.p = V3(); this.q = Q4(); this.v = V3(); this.w = V3(); this.R = new Float64Array(9); this.sleep = false; this.still = 0; this.aw = 0; this.con = 0; const [a, b, c] = S.box || [S.cyl[0], S.cyl[1], S.cyl[0]]; this.pts = S.cyl ? cylPts(...S.cyl) : boxPts(...S.box); this.rad = hypot(a, b, c); this.half = [a, b, c]; this.thin = min(a, b, c) * .5; const k = S.cyl ? [.25 * a * a + b * b / 3, .5 * a * a, .25 * a * a + b * b / 3] : [(b * b + c * c) / 3, (a * a + c * c) / 3, (a * a + b * b) / 3]; this.ii = k.map(v => 1 / (v * S.m * 1.15)); }
	rot() { const { x, y, z, w } = this.q, R = this.R; R[0] = 1 - 2 * (y * y + z * z); R[1] = 2 * (x * y - z * w); R[2] = 2 * (x * z + y * w); R[3] = 2 * (x * y + z * w); R[4] = 1 - 2 * (x * x + z * z); R[5] = 2 * (y * z - x * w); R[6] = 2 * (x * z - y * w); R[7] = 2 * (y * z + x * w); R[8] = 1 - 2 * (x * x + y * y); }
	/** импульс j*(nx,ny,nz) в точке r от центра */
	imp(rx, ry, rz, x, y, z) { this.v.x += x * this.im; this.v.y += y * this.im; this.v.z += z * this.im; const tx = ry * z - rz * y, ty = rz * x - rx * z, tz = rx * y - ry * x, R = this.R, i = this.ii, a = (R[0] * tx + R[3] * ty + R[6] * tz) * i[0], b = (R[1] * tx + R[4] * ty + R[7] * tz) * i[1], c = (R[2] * tx + R[5] * ty + R[8] * tz) * i[2]; this.w.x += R[0] * a + R[1] * b + R[2] * c; this.w.y += R[3] * a + R[4] * b + R[5] * c; this.w.z += R[6] * a + R[7] * b + R[8] * c; }
	/** 1/эффективная масса вдоль n в точке r */
	eff(rx, ry, rz, nx, ny, nz) { const tx = ry * nz - rz * ny, ty = rz * nx - rx * nz, tz = rx * ny - ry * nx, R = this.R, i = this.ii, a = R[0] * tx + R[3] * ty + R[6] * tz, b = R[1] * tx + R[4] * ty + R[7] * tz, c = R[2] * tx + R[5] * ty + R[8] * tz; return this.im + a * a * i[0] + b * b * i[1] + c * c * i[2]; }
	wake() { this.sleep = false; this.still = 0; this.aw = 0; }
}
const CT = Array.from({ length: 600 }, () => ({ a: null, b: null, rx: 0, ry: 0, rz: 0, qx: 0, qy: 0, qz: 0, nx: 0, ny: 0, nz: 0, d: 0, v0: 0, j: 0, k: 0, t: 0, u: 0, l: 0, mu: 0 }));
const rust = (c, P, k, seed) => { const n = noi(P[0] * 9 + seed, P[1] * 9, P[2] * 9) * .6 + noi(P[0] * 31, P[1] * 31, P[2] * 31 + seed) * .4; return n < k; };
/** слои цвета поверх готовой геометрии: потёртости, ржавчина, грязь */
const age = (k, amt, dirt, seed) => { const g = k.geo(), P = g.attributes.position.array, C = g.attributes.color.array, M = g.attributes.mr.array, r = lin('#5a3520'), d = lin(dirt); for (let i = 0; i < P.length / 3; i++) { const p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], n = noi(p[0] * 7 + seed, p[1] * 9, p[2] * 7) * .55 + noi(p[0] * 26, p[1] * 26 + seed, p[2] * 26) * .45, a = sm(1 - amt, 1 - amt + .14, n), b = .35 * sm(.45, .8, noi(p[0] * 4, p[1] * 3, p[2] * 4 + seed)); for (let c = 0; c < 3; c++) C[i * 3 + c] = mix(mix(C[i * 3 + c], d[c], b), r[c], a) * (.9 + n * .2); if (a > .5) { M[i * 2] = .95; M[i * 2 + 1] *= .3; } } return g; };
/** модель предмета (центр в нуле) */
export function propGeo(kind) {
	const k = new Kit();
	if (kind === 'barrel' || kind === 'fuel' || kind === 'burnt') {
		const c = kind === 'fuel' ? '#a5271c' : kind === 'burnt' ? '#1d1a18' : '#4d6472', m = [c, kind === 'burnt' ? .95 : .48, .25], H = .44, pr = [[0, -H + .018], [.262, -H + .018], [.268, -H], [.287, -H], [.29, -H + .012], [.283, -H + .026], [.281, -.3], [.281, -.165], [.29, -.15], [.29, -.142], [.281, -.127], [.281, 0], [.281, .127], [.29, .142], [.29, .15], [.281, .165], [.281, .3], [.283, H - .026], [.29, H - .012], [.287, H], [.268, H], [.262, H - .018], [0, H - .018]];
		k.lathe(m, pr, 0, 0, 0, 0, 0, 0, 28); if (kind !== 'burnt') k.cyl(['#2a2d30', .5, .6], .034, .02, .17, H - .01, .05, 0, 0, 0, .034, 10).cyl(['#2a2d30', .5, .6], .02, .018, -.15, H - .01, -.12, 0, 0, 0, .02, 10); if (kind === 'fuel') k.cyl(['#d8d2c4', .6, .1], .2826, .13, 0, 0, 0, 0, 0, 0, .2826, 28); return age(k, kind === 'burnt' ? .55 : .33, kind === 'burnt' ? '#6b5a4c' : '#6a6f73', kind.length);
	}
	if (kind === 'crate') { const w = ['#94754d', .86], d = ['#7d6240', .88], X2 = .3, Y2 = .25, Z2 = .4; k.box(['#59452d', .95], X2 * 2 - .04, Y2 * 2 - .04, Z2 * 2 - .04, 0, 0, 0); for (let i = 0; i < 4; i++) { const y = -Y2 + .0625 + i * .125, c = i % 2 ? w : d; for (const s of [-1, 1]) { k.rbox(c, .018, .118, Z2 * 2 - .02, .003, s * (X2 - .019), y, 0); k.rbox(c, X2 * 2 - .04, .118, .018, .003, 0, y, s * (Z2 - .019)); } } for (let i = 0; i < 5; i++) { const x = -X2 + .06 + i * .12; for (const s of [-1, 1]) k.rbox(i % 2 ? w : d, .114, .018, Z2 * 2 - .02, .003, x, s * (Y2 - .01), 0); } for (const s of [-1, 1]) for (const t of [-1, 1]) { k.rbox(w, .02, Y2 * 2, .07, .003, s * (X2 - .008), 0, t * (Z2 - .06)); k.rbox(['#4a4f55', .5, .7], .012, .05, .1, .002, s * X2, Y2 - .06, t * (Z2 - .05)); } for (const s of [-1, 1]) k.tube(['#6f6a5c', .95], [[-.09, .06, s * (Z2 - .012)], [-.07, .02, s * (Z2 + .012)], [0, .0, s * (Z2 + .018)], [.07, .02, s * (Z2 + .012)], [.09, .06, s * (Z2 - .012)]], .009, 6, 12); return age(k, .12, '#6e6352', 3); }
	if (kind === 'pallet') { const c = ['#9c8258', .9], d = ['#856c48', .92]; for (let i = 0; i < 7; i++) k.rbox(i % 2 ? c : d, .13, .02, .8, .003, -.53 + i * .1766, .062, 0); for (const z of [-.35, 0, .35]) { k.rbox(d, 1.2, .02, .1, .003, 0, .041, z); k.rbox(c, 1.2, .02, .1, .003, 0, -.062, z); for (const x of [-.53, 0, .53]) k.rbox(d, .14, .084, .1, .004, x, -.01, z); } return age(k, .1, '#6e6352', 5); }
	if (kind === 'tyre') { const r = ['#1c1d1f', .93], pr = [[.2, -.085], [.215, -.1], [.27, -.112], [.305, -.1], [.322, -.082], [.33, -.05], [.33, .05], [.322, .082], [.305, .1], [.27, .112], [.215, .1], [.2, .085], [.196, .05], [.24, .04], [.25, 0], [.24, -.04], [.196, -.05], [.2, -.085]]; k.lathe(r, pr, 0, 0, 0, 0, 0, 0, 32); for (let i = 0; i < 32; i++) for (const s of [-1, 1]) { const a = (i + (s > 0 ? .5 : 0)) / 32 * PI * 2; k.box(r, .016, .062, .034, cos(a) * .3265, s * .042, sin(a) * .3265, 0, -a, s * .06); } return age(k, .02, '#5b5852', 7); }
	if (kind === 'can') { const c = ['#4c5a3c', .55, .2]; k.rbox(c, .15, .4, .33, .03, 0, -.03, 0, 0, 0, 0, 2); for (const s of [-1, 1]) { k.rbox(c, .012, .3, .24, .005, s * .076, -.04, 0); for (const t of [-1, 1]) k.box(['#3f4b32', .6, .2], .006, .33, .02, s * .084, -.04, 0, t * .62); } for (const x of [-.045, 0, .045]) { k.tube(c, [[x, .165, -.09], [x, .215, -.07], [x, .22, 0], [x, .215, .055], [x, .165, .07]], .0095, 6, 12); } k.cyl(['#2c3036', .5, .6], .027, .05, 0, .185, .125, .5, 0, 0, .03, 12).box(['#2c3036', .5, .6], .02, .014, .07, 0, .215, .12, .5); return age(k, .28, '#59564b', 9); }
	if (kind === 'cone') { const o = ['#d4531b', .7], w = ['#dcdcd6', .6]; k.rbox(['#23262a', .9], .34, .028, .34, .008, 0, -.226, 0); const R2 = y => mix(.128, .026, (y + .212) / .45), seg = (y0, y1, m) => k.lathe(m, [[R2(y0), y0], [R2(y1), y1]], 0, 0, 0, 0, 0, 0, 20); seg(-.212, -.08, o); seg(-.08, .02, w); seg(.02, .09, o); seg(.09, .15, w); seg(.15, .238, o); k.cyl(o, .026, .006, 0, .239, 0, 0, 0, 0, .024, 12); return age(k, .04, '#6e6a62', 2); }
}
const shellGeo = kind => { const k = new Kit(), b = ['#b88a3c', .3, .9]; if (kind === 'shot') k.cyl(['#8f2a22', .5], .0098, .046, 0, .008, 0, 0, 0, 0, .0098, 8).cyl(b, .0106, .018, 0, -.022, 0, 0, 0, 0, .0106, 8); else { const [r, l] = kind === 'pist' ? [.0052, .02] : kind === 'snip' ? [.0066, .062] : [.0056, .044]; k.lathe(b, [[0, -l / 2], [r, -l / 2], [r, -l / 2 + .003], [r * .85, -l / 2 + .004], [r, -l / 2 + .006], [r, l * .28], [kind === 'pist' ? r : r * .62, l * .36], [kind === 'pist' ? r : r * .62, l / 2], [r * .4, l / 2 - .002]], 0, 0, 0, 0, 0, 0, 7); } return k.geo(); };
const SH = { iskra: 'pist', osa: 'pist', kuvalda: 'shot', granit: 'rifle', iceberg: 'snip', pist: 'pist', shot: 'shot', rifle: 'rifle', snip: 'snip' }, SHL = { pist: .01, shot: .028, rifle: .022, snip: .031 }, SHR = { pist: .0052, shot: .01, rifle: .0056, snip: .0066 };
const NS = 40, HIDE = new T.Matrix4().makeScale(0, 0, 0), LP = [0, 0, 0], LN = [0, 0, 0, 0];

export class Phys {
	constructor(boxes = []) { this.root = new T.Group(); this.rb = []; this.rags = []; this.im = {}; this.shells = []; this.si = 0; this.onHit = null; this.onFuel = null; this.acc = 0; this.bang = { x: 0, y: 0, z: 0, p: 0, n: 0 }; PH = this; this.setMap(boxes); }
	/** boxes: SOLID карты */
	setMap(boxes) { this.boxes = boxes; setGrid(boxes); this.clear(); }
	/** новый раунд: убрать тела, гильзы, оружие; предметы вернуть на места */
	clear() { this.rags.length = 0; for (const s of this.shells) s.on = false; for (const r of this.rb) if (r.gun || r.mag) { r.dead = true; if (r.mesh) this.root.remove(r.mesh); } this.rb = this.rb.filter(r => !r.dead); for (const r of this.rb) if (r.home) { r.p.copy(r.home.p); r.q.copy(r.home.q); r.v.set(0, 0, 0); r.w.set(0, 0, 0); r.kind = r.kind0; r.fuse = 0; r.wake(); r.rot(); } this.draw(); }
	/** подвижные предметы карты. matFor(имя) -> материал */
	props(list, matFor) {
		for (const k in this.im) this.root.remove(this.im[k]); this.im = {}; this.rb = this.rb.filter(r => !r.home); this.matFor = matFor; const n = {}; for (const o of list) { n[o.kind] = (n[o.kind] || 0) + 1; if (o.kind === 'fuel') n.burnt = (n.burnt || 0) + 1; }
		for (const k in n) if (KIND[k]) { const m = this.im[k] = new T.InstancedMesh(propGeo(k), matFor(KIND[k].tx), n[k]); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.root.add(m); }
		for (const k of ['pist', 'shot', 'rifle', 'snip']) { const m = this.im['s_' + k] = new T.InstancedMesh(shellGeo(k), matFor('gun'), NS); m.frustumCulled = false; m.count = 0; this.root.add(m); }
		for (const o of list) { const S = KIND[o.kind]; if (!S) continue; const b = new RB(o.kind, S); b.kind0 = o.kind; b.p.set(o.x, (o.y || 0) + b.half[1] + .002, o.z); eul(b.q, o.ry || 0, 0, 0); b.home = { p: b.p.clone(), q: b.q.clone() }; b.rot(); this.rb.push(b); } this.draw();
	}
	/** выпавшее оружие: тело с центром масс в середине ствольной коробки */
	addGun(id, pos, quat, vx, vy, vz, A) { const z0 = A.muzzle[2], z1 = max(.05, A.stock ? A.stock[2] : .05), b = new RB('gun', { box: [.022, id === 'iskra' ? .055 : .06, (z1 - z0) / 2], m: id === 'iskra' ? 1 : 3.6, mat: 'steel' }); b.gun = true; b.c = V3(0, .02, (z0 + z1) / 2); b.q.copy(quat); b.p.copy(b.c).applyQuaternion(quat).add(pos); b.v.set(vx, vy, vz); b.w.set(hsh(pos.x, 1, 2) * 4 - 2, hsh(pos.z, 3, 1) * 3 - 1.5, hsh(pos.x, pos.z, 1) * 6 - 3); b.rot(); this.rb.push(b); return b; }
	/** гильза, магазин или предмет: kind id оружия, 'mag:granit' и т. п. */
	shell(x, y, z, vx, vy, vz, kind = 'rifle') {
		if (kind.startsWith('mag')) { const id = kind.split(':')[1] || 'granit', g = ggeoOf(id).mag; if (!g) return; if (!g.boundingBox) g.computeBoundingBox(); const s = g.boundingBox.getSize(V3()).multiplyScalar(.5), c = g.boundingBox.getCenter(V3()), b = new RB('mag', { box: [max(.012, s.x), max(.012, s.y), max(.012, s.z)], m: .4, mat: 'steel' }), old = this.rb.filter(r => r.mag); if (old.length > 7) { old[0].dead = true; this.root.remove(old[0].mesh); } b.mag = true; b.c = c; b.p.set(x, y, z); b.v.set(vx, vy, vz); b.w.set(2, 1, 3); b.rot(); b.mesh = new T.Mesh(g, this.matFor ? this.matFor('gun') : undefined); b.mesh.castShadow = true; this.root.add(b.mesh); this.rb.push(b); return b; }
		const k = SH[kind] || 'rifle'; let s = this.shells[this.si]; if (!s) s = this.shells[this.si] = { p: V3(), v: V3(), w: V3(), q: Q4() }; this.si = (this.si + 1) % NS; s.k = k; s.on = true; s.sl = false; s.t = 0; s.p.set(x, y, z); s.v.set(vx, vy, vz); s.w.set(hsh(x, y, 1) * 30 - 15, hsh(y, z, 2) * 20 - 10, 18 + hsh(z, x, 3) * 20); s.q.setFromAxisAngle(X, PI / 2 + hsh(x, z, 4)); return s;
	}
	step(dt, ents) {
		dt = min(dt, .06); const h = 1 / 120; this.acc = min(this.acc + dt, 5 * h); let n = 0; while (this.acc >= h && n++ < 5) { this.acc -= h; if (ents) this.shove(ents, h); this.solve(h); for (const r of this.rags) r.step(h); }
		this.stepShells(dt); for (const r of this.rb) if (r.fuse > 0 && (r.fuse -= dt) <= 0) this.pop(r); if (this.rb.some(r => r.dead)) this.rb = this.rb.filter(r => !r.dead); this.draw();
	}
	/** бойцы толкают предметы ногами */
	shove(ents, h) { for (const e of ents) if (e.alive) { const go = e.vx * e.vx + e.vz * e.vz > .09; for (const b of this.rb) { if (b.gun || b.mag || !go && (b.sleep || b.aw > 2)) continue; const dx = b.p.x - e.x, dz = b.p.z - e.z, y = b.p.y - e.y; if (y > e.h + b.half[1] || y < -b.rad) continue; const d = hypot(dx, dz) || .01, R = b.R, x = dx / d, z = dz / d, lx = abs(R[0] * x + R[6] * z), ly = abs(R[1] * x + R[7] * z), lz = abs(R[2] * x + R[8] * z), H = b.half, r = b.cyl ? hypot(lx, lz) * H[0] + ly * H[1] : lx * H[0] + ly * H[1] + lz * H[2], pen = .27 + r - d; if (pen <= 0) continue; const vn = b.v.x * x + b.v.z * z, want = max(0, e.vx * x + e.vz * z) * cl(1.05 - b.m / 90, .35, 1) + min(1.2, pen * 5); if (vn < want) { if (go) b.wake(); const j = (want - vn) * b.m * min(1, h * 40), ry = max(-b.half[1] * .8, min(.35, e.y + .45 - b.p.y)); b.imp(-x * r * .8, ry * .5, -z * r * .8, x * j, 0, z * j); } } } }
	solve(h) {
		let n = 0; const A = this.rb, add = (a, b, x, y, z, nx, ny, nz, d) => { if (n >= CT.length) return; const c = CT[n++]; c.a = a; c.b = b; a.con++; if (b) b.con++; c.rx = x - a.p.x; c.ry = y - a.p.y; c.rz = z - a.p.z; c.nx = nx; c.ny = ny; c.nz = nz; c.d = d; c.j = 0; c.k = a.eff(c.rx, c.ry, c.rz, nx, ny, nz); if (b) { c.qx = x - b.p.x; c.qy = y - b.p.y; c.qz = z - b.p.z; c.k += b.eff(c.qx, c.qy, c.qz, nx, ny, nz); } const v = this.rel(c, nx, ny, nz); c.v0 = v < -.7 ? -v * (a.mag || a.gun ? .22 : .28) : 0; if (v < -1.6 && this.onHit && !(a.said > 0)) { a.said = .15; this.onHit(-v, a.mat, a.kind, a.p.x, a.p.y, a.p.z); } };
		for (const b of A) {
			if (b.said > 0) b.said -= h; if (b.sleep) continue; b.v.y -= 9.81 * h; b.aw += h; const g = b.con ? sm(.8, 3, b.aw) : 0; b.w.multiplyScalar((b.con ? b.cyl ? .988 : .993 : .9985) - .035 * g); if (b.con) { b.v.x *= .9975 - .02 * g; b.v.z *= .9975 - .02 * g; } else b.v.multiplyScalar(1 - .0011 / (b.m + 1)); b.con = 0; /* качение и воздух тормозят */ b.rot(); const R = b.R;
			const X0 = b.p.x, Y0 = b.p.y, Z0 = b.p.z;
			for (const [px, py, pz] of b.pts) { const x = b.p.x + R[0] * px + R[1] * py + R[2] * pz, y = b.p.y + R[3] * px + R[4] * py + R[5] * pz, z = b.p.z + R[6] * px + R[7] * py + R[8] * pz; if (y < 0) add(b, null, x, y, z, 0, 1, 0, -y); for (const q of cell(x, z)) { if (x <= q.x0 || x >= q.x1 || y <= q.y0 || y >= q.y1 || z <= q.z0 || z >= q.z1) continue; let a = x - q.x0, c = q.x1 - x, e = q.y0 > .1 ? y - q.y0 : 9, f = q.y1 - y, g = z - q.z0, k = q.z1 - z; if (X0 < q.x0 || X0 > q.x1 || Y0 < q.y0 || Y0 > q.y1 || Z0 < q.z0 || Z0 > q.z1) { if (X0 >= q.x0) a = 9; if (X0 <= q.x1) c = 9; if (Y0 >= q.y0) e = 9; if (Y0 <= q.y1) f = 9; if (Z0 >= q.z0) g = 9; if (Z0 <= q.z1) k = 9; } const m = min(a, c, f, g, k, e); /* выходим туда, где середина предмета */ if (m === f) add(b, null, x, y, z, 0, 1, 0, m); else if (m === a) add(b, null, x, y, z, -1, 0, 0, m); else if (m === c) add(b, null, x, y, z, 1, 0, 0, m); else if (m === g) add(b, null, x, y, z, 0, 0, -1, m); else if (m === k) add(b, null, x, y, z, 0, 0, 1, m); else add(b, null, x, y, z, 0, -1, 0, m); } }
		}
		for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const a = A[i], b = A[j]; if (a.sleep && b.sleep || a.mag && b.mag) continue; const dx = a.p.x - b.p.x, dy = a.p.y - b.p.y, dz = a.p.z - b.p.z, r = a.rad + b.rad; if (dx * dx + dy * dy + dz * dz > r * r) continue; const n0 = n; this.pair(a, b, add); this.pair(b, a, add); if (n > n0 && (a.sleep || b.sleep)) { const s = a.sleep ? a : b, o = a.sleep ? b : a; if (o.v.lengthSq() + o.w.lengthSq() * .05 > .06) s.wake(); } }
		for (let it = 0; it < 7; it++) for (let i = 0; i < n; i++) { const c = CT[i], a = c.a, b = c.b && !c.b.sleep ? c.b : null, w = a.sleep; const v = this.rel(c, c.nx, c.ny, c.nz), bias = max(0, c.d - .004) * .16 / h; let j = (-v + max(c.v0, min(bias, 1.5))) / c.k; const o = c.j; c.j = max(0, o + j); j = c.j - o; if (j) { if (!w) a.imp(c.rx, c.ry, c.rz, c.nx * j, c.ny * j, c.nz * j); if (b) b.imp(c.qx, c.qy, c.qz, -c.nx * j, -c.ny * j, -c.nz * j); }
			// трение вдоль скольжения
			RV(c); const vn = LN[0] * c.nx + LN[1] * c.ny + LN[2] * c.nz, tx = LN[0] - vn * c.nx, ty = LN[1] - vn * c.ny, tz = LN[2] - vn * c.nz, tl = sqrt(tx * tx + ty * ty + tz * tz); if (tl > 1e-5 && c.j > 0) { const f = min(tl / c.k, c.j * .55 * .5) / tl; if (!w) a.imp(c.rx, c.ry, c.rz, -tx * f, -ty * f, -tz * f); if (b) b.imp(c.qx, c.qy, c.qz, tx * f, ty * f, tz * f); } }
		for (const b of A) { if (b.sleep) continue; const v = b.v, w = b.w; if (v.lengthSq() > 200) v.setLength(14); if (w.lengthSq() > 900) w.setLength(30); const ox = b.p.x, oy = b.p.y, oz = b.p.z; b.p.addScaledVector(v, h); if (pushOut(b.p.x, b.p.y, b.p.z, b.thin, ox, oy, oz)) { const H = HIT, vn = v.x * H.nx + v.y * H.ny + v.z * H.nz; b.p.set(H.x, H.y, H.z); if (vn < 0) { v.x -= 1.2 * vn * H.nx; v.y -= 1.2 * vn * H.ny; v.z -= 1.2 * vn * H.nz; } } const q = b.q, x = w.x * h / 2, y = w.y * h / 2, z = w.z * h / 2, qx = q.x, qy = q.y, qz = q.z, qw = q.w; q.set(qx + x * qw + y * qz - z * qy, qy + y * qw + z * qx - x * qz, qz + z * qw + x * qy - y * qx, qw - x * qx - y * qy - z * qz).normalize(); if (b.aw > 6 && b.con) b.aw = 6; if (v.lengthSq() + w.lengthSq() * .06 < (b.aw > 2.2 && b.con ? .05 : .012)) { b.still += h; if (b.still > .3) { b.sleep = true; v.set(0, 0, 0); w.set(0, 0, 0); } else { v.multiplyScalar(.96); w.multiplyScalar(.94); } } else b.still = 0; if (b.p.y < -1) { b.p.y = b.rad; v.set(0, 0, 0); } }
	}
	rel(c, x, y, z) { RV(c); return LN[0] * x + LN[1] * y + LN[2] * z; }
	/** углы a внутри b */
	pair(a, b, add) { const A = a.R, R = b.R, H = b.half; if (b.gun || b.mag) return; for (const [px, py, pz] of a.pts) { const x = a.p.x + A[0] * px + A[1] * py + A[2] * pz, y = a.p.y + A[3] * px + A[4] * py + A[5] * pz, z = a.p.z + A[6] * px + A[7] * py + A[8] * pz, dx = x - b.p.x, dy = y - b.p.y, dz = z - b.p.z, u = R[0] * dx + R[3] * dy + R[6] * dz, v = R[1] * dx + R[4] * dy + R[7] * dz, w = R[2] * dx + R[5] * dy + R[8] * dz; if (abs(v) >= H[1]) continue; let nu = 0, nv = 0, nw = 0, d = H[1] - abs(v); nv = sign(v) || 1; if (b.cyl) { const r = hypot(u, w); if (r >= H[0]) continue; if (H[0] - r < d) { d = H[0] - r; nv = 0; nu = u / (r || 1); nw = w / (r || 1); } } else { if (abs(u) >= H[0] || abs(w) >= H[2]) continue; if (H[0] - abs(u) < d) { d = H[0] - abs(u); nv = nw = 0; nu = sign(u) || 1; } if (H[2] - abs(w) < d) { d = H[2] - abs(w); nv = nu = 0; nw = sign(w) || 1; } } add(a, b, x, y, z, R[0] * nu + R[1] * nv + R[2] * nw, R[3] * nu + R[4] * nv + R[5] * nw, R[6] * nu + R[7] * nv + R[8] * nw, d); } }
	/** луч пули против предметов. push(ix,iy,iz): импульс (направление или Н*с) */
	ray(ox, oy, oz, dx, dy, dz, mx = 1e3) {
		let best = mx, hit = null; for (const b of this.rb) { if (b.gun || b.mag) continue; const px = ox - b.p.x, py = oy - b.p.y, pz = oz - b.p.z, tc = -(px * dx + py * dy + pz * dz); if (tc < -b.rad || tc - b.rad > best) continue; const cc = px * px + py * py + pz * pz - tc * tc; if (cc > b.rad * b.rad) continue; const R = b.R, H = b.half, a = R[0] * px + R[3] * py + R[6] * pz, c = R[1] * px + R[4] * py + R[7] * pz, e = R[2] * px + R[5] * py + R[8] * pz, u = R[0] * dx + R[3] * dy + R[6] * dz, v = R[1] * dx + R[4] * dy + R[7] * dz, w = R[2] * dx + R[5] * dy + R[8] * dz; let t0 = -1e9, t1_ = 1e9, k = 0; const slab = (o, d, h, i) => { if (abs(d) < 1e-9) { if (abs(o) > h) t1_ = -1e9; return; } let p = (-h - o) / d, q = (h - o) / d; if (p > q) { const r = p; p = q; q = r; } if (p > t0) { t0 = p; k = i; } if (q < t1_) t1_ = q; }; slab(c, v, H[1], 1); if (b.cyl) { const A = u * u + w * w, B = a * u + e * w, C = a * a + e * e - H[0] * H[0], D = B * B - A * C; if (D < 0 || A < 1e-9 && C > 0) continue; if (A > 1e-9) { const s = sqrt(D), p = (-B - s) / A, q = (-B + s) / A; if (p > t0) { t0 = p; k = 0; } if (q < t1_) t1_ = q; } } else { slab(a, u, H[0], 0); slab(e, w, H[2], 2); } if (t0 > t1_ || t0 < 0 || t0 >= best) continue; best = t0; hit = b; HN[0] = k; HN[1] = a + u * t0; HN[2] = c + v * t0; HN[3] = e + w * t0; }
		if (!hit) return null; const b = hit, k = HN[0], R = b.R, u = k === 1 ? 0 : b.cyl ? HN[1] / b.half[0] : k === 0 ? sign(HN[1]) : 0, v = k === 1 ? sign(HN[2]) : 0, w = k === 1 ? 0 : b.cyl ? HN[3] / b.half[0] : k === 2 ? sign(HN[3]) : 0, x = ox + dx * best, y = oy + dy * best, z = oz + dz * best;
		return { t: best, mat: b.mat, kind: b.kind, nx: R[0] * u + R[1] * v + R[2] * w, ny: R[3] * u + R[4] * v + R[5] * w, nz: R[6] * u + R[7] * v + R[8] * w, push: (ix, iy, iz) => { const l = hypot(ix, iy, iz) || 1, j = min(l <= 1.5 ? 7 : l * 2.4, 5.5 * b.m) / l; b.wake(); b.imp(x - b.p.x, y - b.p.y, z - b.p.z, ix * j, iy * j, iz * j); if (b.kind === 'fuel' && !b.fuse) b.fuse = .05; } };
	}
	pop(b) { b.fuse = 0; if (b.kind !== 'fuel') return; const { x, y, z } = b.p; b.kind = 'burnt'; b.wake(); b.v.set(hsh(x, 1, 1) * 3 - 1.5, 5.5, hsh(z, 2, 1) * 3 - 1.5); b.w.set(hsh(x, z, 1) * 10 - 5, 2, hsh(z, x, 2) * 10 - 5); if (this.onFuel) this.onFuel(x, y, z); }
	/** взрыв: раскидывает предметы и тела, поджигает соседние бочки */
	blast(x, y, z, power = 1) {
		const G = this.bang; G.x = x; G.y = y; G.z = z; G.p = power; G.n++;
		for (const b of this.rb) {
			const dx = b.p.x - x, dy = max(.25, b.p.y - y + .3), dz = b.p.z - z, d = hypot(dx, dy, dz) || .1; if (d > 7 || b.kind === 'burnt' && b.v.y > 3) continue;
			const see = this.open(x, y + .15, z, b.p.x, b.p.y + .1, b.p.z), v = power * 7.5 * (1 - d / 7) ** 1.6 * min(b.gun ? .75 : 1.1, (14 / b.m) ** .5) * see, j = v * b.m / d; if (v < .15) continue; b.wake();
			b.imp((hsh(b.p.x, 1, 1) - .5) * b.half[0], -b.half[1] * .5, (hsh(b.p.z, 1, 2) - .5) * b.half[2], dx * j, dy * j + v * b.m * .22, dz * j); const l = b.v.length(); if (l > 9) b.v.multiplyScalar(9 / l); if (b.w.lengthSq() > 200) b.w.setLength(14); if (b.kind === 'fuel' && d < 3.6 && see > .5 && !b.fuse) b.fuse = .12 + d * .06;
		}
		// тела: каждую часть толкает от взрыва по её расстоянию, поэтому ближнее к взрыву подлетает раньше
		for (const r of this.rags) {
			const p = r.p, cx = p[48], cy = p[49], cz = p[50], D = hypot(cx - x, cy - y, cz - z); if (D > 6) continue; const see = this.open(x, y + .15, z, cx, cy + .1, cz); if (see * power < .1) continue; const tip = (hsh(cx, cz, 5) < .7 ? .85 : -.6) * min(1, (max(p[16], p[1]) - min(p[37], p[40])) / 1.2);
			for (let i = 0; i < 18; i++) { const ax = p[i * 3] - x, ay = max(.1, p[i * 3 + 1] - y + .35), az = p[i * 3 + 2] - z, d = hypot(ax, ay, az) || .1, v = power * see * 4.4 * max(0, 1 - d / 6) ** 1.3 * (.85 + .3 * hsh(i, D, 1)) * (1 + tip * cl((p[i * 3 + 1] - cy) / .8, -1, 1)) / d; r.kick(i, ax * v, ay * v, az * v); }
			let m = 0; for (let i = 0; i < 54; i += 3) m = max(m, hypot(p[i] - r.o[i], p[i + 1] - r.o[i + 1], p[i + 2] - r.o[i + 2]) * 120); if (m > 6) for (let i = 0; i < 54; i++) r.o[i] = p[i] - (p[i] - r.o[i]) * 6 / m; r.t = min(r.t, .4); r.age = 0; r.limp = true; r.tone = [0, 0];
		}
		for (const s of this.shells) if (s.on) { const d = s.p.distanceTo(t1.set(x, y, z)); if (d < 5) { s.sl = false; s.v.set((s.p.x - x) / d * 5, 3, (s.p.z - z) / d * 5); } }
	}
	/** насколько взрыв достаёт до точки: 1 открыто, .2 за стеной */
	open(ax, ay, az, bx, by, bz) { const dx = bx - ax, dy = by - ay, dz = bz - az; for (const q of this.boxes) { let a = .02, b = .97; const S = (o, d, l, h) => { if (abs(d) < 1e-9) return o > l && o < h; let p = (l - o) / d, r = (h - o) / d; if (p > r) { const t = p; p = r; r = t; } a = max(a, p); b = min(b, r); return a < b; }; if (S(ax, dx, q.x0, q.x1) && S(ay, dy, q.y0, q.y1) && S(az, dz, q.z0, q.z1)) return .2; } return 1; }
	stepShells(dt) {
		for (const s of this.shells) { if (!s.on || s.sl) continue; s.t += dt; s.v.y -= 9.81 * dt; const l = SHL[s.k], r = SHR[s.k], ox = s.p.x, oy = s.p.y, oz = s.p.z; s.p.addScaledVector(s.v, dt); t1.copy(s.w).multiplyScalar(dt / 2); q2.set(t1.x, t1.y, t1.z, 0).multiply(s.q); s.q.set(s.q.x + q2.x, s.q.y + q2.y, s.q.z + q2.z, s.q.w + q2.w).normalize();
			a1.set(0, 1, 0).applyQuaternion(s.q); const low = max(r, abs(a1.y) * l); if (!pushOut(s.p.x, s.p.y, s.p.z, low, ox, oy, oz)) continue; const H = HIT; s.p.set(H.x, H.y, H.z); const vn = s.v.x * H.nx + s.v.y * H.ny + s.v.z * H.nz; if (vn < 0) { const e = vn < -.6 ? .42 : 0; s.v.x = (s.v.x - (1 + e) * vn * H.nx) * .74; s.v.y -= (1 + e) * vn * H.ny; s.v.z = (s.v.z - (1 + e) * vn * H.nz) * .74; if (vn < -.6) { s.w.set(s.w.z * .5 + s.v.z * 20, s.w.y * .6, -s.w.x * .5 - s.v.x * 20); if (this.onHit && !s.said) { s.said = 1; this.onHit(-vn, 'shell', s.k, s.p.x, s.p.y, s.p.z); } } else { // ложится на бок и катится
				a2.set(a1.x, 0, a1.z); if (a2.lengthSq() < 1e-4) a2.set(1, 0, 0); a2.normalize(); q2.setFromUnitVectors(a1, a2); q2.slerp(q3.identity(), exp(-dt * 25)); s.q.premultiply(q2); s.w.multiplyScalar(.7); if (s.v.lengthSq() < .01 && abs(a1.y) < .05) s.sl = true; } } if (s.t > 6) s.sl = true; }
	}
	draw() {
		const n = this.n || (this.n = {}); for (const k in this.im) n[k] = 0; const put = (k, p, q) => { const m = this.im[k]; if (!m) return; m1.compose(p, q, ONE); m.setMatrixAt(n[k]++, m1); };
		let awake = false; for (const b of this.rb) { if (!b.sleep) awake = true; if (b.mesh) { if (!b.sleep) { b.mesh.quaternion.copy(b.q); b.mesh.position.copy(b.c).applyQuaternion(b.q).negate().add(b.p); } } else if (!b.gun) put(b.kind, b.p, b.q); } let sh = false; for (const s of this.shells) if (s.on) { if (!s.sl) sh = true; put('s_' + s.k, s.p, s.q); }
		const go = awake || this.wasAw, gs = sh || this.wasSh; for (const k in this.im) { const m = this.im[k]; m.count = n[k]; if (k[1] === '_' ? gs : go) m.instanceMatrix.needsUpdate = true; } this.wasAw = awake; this.wasSh = sh;
	}
}
const HN = [0, 0, 0, 0], RV = c => { const a = c.a, v = a.v, w = a.w; LN[0] = v.x + w.y * c.rz - w.z * c.ry; LN[1] = v.y + w.z * c.rx - w.x * c.rz; LN[2] = v.z + w.x * c.ry - w.y * c.rx; const b = c.b; if (b) { const V = b.v, W = b.w; LN[0] -= V.x + W.y * c.qz - W.z * c.qy; LN[1] -= V.y + W.z * c.qx - W.x * c.qz; LN[2] -= V.z + W.x * c.qy - W.y * c.qx; } };
export { ORU as _O };
