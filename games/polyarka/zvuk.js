// «Полярка 2»: весь звук считается кодом, без файлов.
// 1) dsp() — самодостаточный синтезатор: работает в фоновом Worker (или порциями в главном потоке) и отдаёт готовые массивы.
// 2) Sound — проигрывание: объём, расстояние, стены, эхо карты, приоритеты, ограничитель.

// ====================================================================== синтез
/* Внутри нельзя ссылаться ни на что снаружи: текст функции целиком уходит в Worker. */
function dsp() {
	let SR = 48000, sd = 1;
	const PI2 = Math.PI * 2, { sin, cos, exp, pow, abs, min, max, sqrt, tanh } = Math;
	const seed = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); sd = h || 1; for (let i = 0; i < 12; i++) rnd(); };
	const rnd = () => { sd ^= sd << 13; sd ^= sd >>> 17; sd ^= sd << 5; return (sd >>> 0) / 4294967296; };
	const bi = () => rnd() * 2 - 1, rr = (a, b) => a + (b - a) * rnd(), lr = (a, b) => a * pow(b / a, rnd());
	const buf = s => new Float32Array(Math.ceil(s * SR));
	const add = (o, x, t = 0, g = 1) => { const k = t * SR | 0, n = min(x.length, o.length - k); for (let i = 0; i < n; i++) o[k + i] += x[i] * g; return o; };
	const gain = (x, g) => { for (let i = 0; i < x.length; i++) x[i] *= g; return x; };
	const noise = s => { const x = buf(s); for (let i = 0; i < x.length; i++) x[i] = rnd() * 2 - 1; return x; };

	/** фильтр второго порядка на месте */
	function bq(x, type, f, q = .707, db = 0) {
		const w = PI2 * min(f, SR * .47) / SR, c = cos(w), s = sin(w), al = s / (2 * q), A = pow(10, db / 40); let b0, b1, b2, a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
		if (type === 'lp') { b1 = 1 - c; b0 = b2 = b1 / 2; } else if (type === 'hp') { b1 = -1 - c; b0 = b2 = -b1 / 2; } else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; }
		else if (type === 'pk') { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A; }
		else { const r = 2 * sqrt(A) * al, k = type === 'hs' ? 1 : -1; b0 = A * (A + 1 + k * (A - 1) * c + r); b1 = -2 * k * A * (A - 1 + k * (A + 1) * c); b2 = A * (A + 1 + k * (A - 1) * c - r); a0 = A + 1 - k * (A - 1) * c + r; a1 = 2 * k * (A - 1 - k * (A + 1) * c); a2 = A + 1 - k * (A - 1) * c - r; }
		b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0; let z1 = 0, z2 = 0; for (let i = 0; i < x.length; i++) { const v = x[i], y = b0 * v + z1; z1 = b1 * v - a1 * y + z2; z2 = b2 * v - a2 * y; x[i] = y; } return x;
	}
	/** срез верхов, который едет во времени: fc(t) */
	function lpt(x, fc, poles = 2) { for (let p = 0; p < poles; p++) { let y = 0, a = 0; for (let i = 0; i < x.length; i++) { if (!(i & 31)) a = 1 - exp(-PI2 * min(fc(i / SR), SR * .45) / SR); y += a * (x[i] - y); x[i] = y; } } return x; }
	/** умножить на медленную огибающую: считается раз в 32 отсчёта, между ними прямая */
	const env = (x, fn) => { let a = fn(0); for (let i = 0; i < x.length; i += 32) { const b = fn((i + 32) / SR), n = min(32, x.length - i), d = (b - a) / 32; for (let j = 0; j < n; j++) x[i + j] *= a + d * j; a = b; } return x; };
	/** узкая полоса, которая едет во времени */
	function sweep(x, fc, q) { let a = 0, b = 0, g = 0, k = 1 / q, d = 1; for (let i = 0; i < x.length; i++) { if (!(i & 15)) { g = Math.tan(Math.PI * min(fc(i / SR), SR * .45) / SR); d = 1 / (1 + g * (g + k)); } const h = (x[i] - b) , v1 = d * (a + g * h), v2 = b + g * v1; a = 2 * v1 - a; b = 2 * v2 - b; x[i] = v1 * k; } return x; }
	/** взрывная волна Фридлендера: мгновенный фронт, спад, разрежение */
	function blast(o, t0, tau, g, b = 1) { const k = t0 * SR | 0, n = min(tau * 9 * SR | 0, o.length - k), r = max(2, SR * .00006 | 0); for (let i = 0; i < n; i++) { const t = i / SR / tau; o[k + i] += g * (1 - t) * exp(-b * t) * (i < r ? (i + 1) / r : 1); } return o; }
	/** шум с огибающей: d — [[сила, спад в секундах], ...], полоса lo..hi, rough — рваность */
	function burst(o, t0, { d, a = .0004, lo = 0, hi = 0, g = 1, rough = 0, rf = 900 }) {
		let T = 0; for (const q of d) T = max(T, q[1] * 7); const k = t0 * SR | 0, n = min((T + a) * SR | 0, o.length - k); if (n < 8) return o; const x = new Float32Array(n), m = d.map(q => q[0]), c = d.map(q => exp(-1 / (q[1] * SR))), A = max(1, a * SR), step = max(1, SR / rf | 0); let r0 = 1, r1 = 1;
		for (let i = 0; i < n; i++) { let e = 0; if (i < A) { for (const v of m) e += v; e *= i / A; } else for (let j = 0; j < m.length; j++) { e += m[j]; m[j] *= c[j]; } if (rough) { const f = i % step; if (!f) { r0 = r1; r1 = 1 - rough + rough * 2.4 * pow(rnd(), 1.6); } e *= r0 + (r1 - r0) * f / step; } x[i] = (rnd() * 2 - 1) * e; }
		if (lo) bq(x, 'hp', lo); if (hi) bq(x, 'lp', hi); return add(o, x, t0, g);
	}
	/** собственные колебания предмета: [[частота, сила, спад], ...] */
	function modes(o, t0, L, g = 1, jit = .02) { const k = t0 * SR | 0; for (const [f0, a, d] of L) { const f = f0 * (1 + bi() * jit); if (f > SR * .46) continue; const n = min(d * 8 * SR | 0, o.length - k), r = exp(-1 / (d * SR)), w = PI2 * f / SR, c1 = 2 * r * cos(w), c2 = -r * r; let y1 = 0, y2 = 0, e = a * g * sin(w) * (1 + bi() * .2); for (let i = 0; i < n; i++) { const y = c1 * y1 + c2 * y2 + e; e = 0; y2 = y1; y1 = y; o[k + i] += y; } } return o; }
	/** россыпь мелких щелчков: крупинки снега, крошка, осколки. when() даёт время каждой */
	function grains(o, N, when, f0, f1, d0, d1, g, p = 3, fa = 0) { for (let i = 0; i < N; i++) { const t = when(i / N); if (t < 0) continue; const k = t * SR | 0, f = lr(f0, f1), d = lr(d0, d1), n = min(d * 6 * SR | 0, o.length - k), a = g * pow(rnd(), p) * (fa ? exp(-t / fa) : 1) * (rnd() < .5 ? -1 : 1), w = PI2 * f / SR, r = exp(-1 / (d * SR)), c1 = 2 * r * cos(w), c2 = -r * r; let y1 = 0, y2 = 0, e = a * sin(w); for (let j = 0; j < n; j++) { const y = c1 * y1 + c2 * y2 + e; e = 0; y2 = y1; y1 = y; o[k + j] += y; } } return o; }
	/** плавная случайная кривая 0..1 */
	const drift = (T, step) => { const n = Math.ceil(T / step) + 3, p = []; for (let i = 0; i < n; i++) p.push(rnd()); return t => { const k = max(0, t) / step, i = min(n - 2, k | 0), u = k - i, w = u * u * (3 - 2 * u); return p[i] + (p[i + 1] - p[i]) * w; }; };
	const sat = (x, d) => { const k = 1 / tanh(d); for (let i = 0; i < x.length; i++) x[i] = tanh(x[i] * d) * k; return x; };
	const peak = c => { let m = 0; for (const x of c) for (let i = 0; i < x.length; i++) { const v = abs(x[i]); if (v > m) m = v; } return m; };
	const fade = (x, s) => { const n = min(x.length, s * SR | 0), k = x.length - n; for (let i = 0; i < n; i++) x[k + i] *= .5 + .5 * cos(Math.PI * i / n); return x; };
	/** громкость самых громких 100 мс по кривой слуха (K) */
	function loud(ch) { const W = SR * .1 | 0, H = W >> 2, n = Math.ceil(max(ch[0].length, W) / H), E = new Float64Array(n + 4); for (const c of ch) { const x = c.slice(); bq(x, 'hs', 1500, .71, 4); bq(x, 'hp', 38, .5); for (let i = 0; i < x.length; i++) E[i / H | 0] += x[i] * x[i]; } let m = 1e-12; for (let i = 0; i < n; i++) m = max(m, E[i] + E[i + 1] + E[i + 2] + E[i + 3]); return -.691 + 10 * Math.log10(m / W * (ch.length < 2 ? 2 : 1)); }
	/** привести к нужной громкости; что не влезает по пику — мягко прижать */
	function level(ch, L, pk = .97) { for (let it = 0; it < 4; it++) { const g = pow(10, (L - loud(ch)) / 20); for (const x of ch) gain(x, g); const p = peak(ch); if (p <= pk) return ch; for (const x of ch) for (let i = 0; i < x.length; i++) { const v = abs(x[i]) / pk; if (v > .6) x[i] = Math.sign(x[i]) * pk * (.6 + .4 * tanh((v - .6) / .4)); } } const p = peak(ch); if (p > pk) for (const x of ch) gain(x, pk / p); return ch; }
	const mono = (s, fn, L, f = .03) => { const o = buf(s); fn(o); return level([fade(bq(o, 'hp', 30), f)], L); };

	// ---------- выстрелы
	const W = {
		//        фронт, тело, низ (спады волн, с)     шум газов: [сила,спад]             полоса       эхо            низ   насыщ.
		iskra:   { t: [.00020, .00075, .0026], a: [1, .55, .35], n: [[.85, .0032], [.20, .019]], lo: 420, hi: 9500, tl: [.055, .115], low: .42, d: 2.2, len: .62, L: -15, Lx: 0 },
		osa:     { t: [.00018, .00065, .0022], a: [.9, .6, .3], n: [[.7, .0030], [.22, .015]], lo: 480, hi: 8200, tl: [.045, .10], low: .34, d: 2.1, len: .52, L: -16.2, Lx: -1 },
		granit:  { t: [.00025, .0010, .0036], a: [1.1, .7, .45], n: [[1, .0042], [.26, .027]], lo: 330, hi: 11000, tl: [.075, .15], low: .55, d: 2.7, len: .78, L: -13.8, Lx: 1 },
		kuvalda: { t: [.00042, .0019, .0062], a: [.9, .95, .8], n: [[.9, .0075], [.36, .046]], lo: 170, hi: 6800, tl: [.10, .19], low: .95, d: 2.9, len: 1.05, L: -12, Lx: 2 },
		iceberg: { t: [.00034, .0015, .0056], a: [1.25, .9, .75], n: [[1.1, .0060], [.33, .042]], lo: 210, hi: 10500, tl: [.17, .42], low: .85, d: 3.0, len: 1.7, L: -11.6, Lx: 3 }
	};
	const KF = [[1720, .5, .011], [2480, .8, .009], [3650, 1, .007], [5230, .8, .006], [7100, .6, .004], [940, .35, .014]];
	/** щелчок стальной детали */
	function clack(o, t, g, k = 1, m = KF) { burst(o, t, { d: [[1, .0011], [.25, .006]], lo: 900, hi: 11000, g: g * .8 }); modes(o, t, m.map(([f, a, d]) => [f * k, a, d]), g * .55, .05); return o; }
	function shot(id, kind) {
		const w = W[id], own = kind === 'o', near = kind === 'n', mid = kind === 'm', nc = own ? 2 : 1, len = own ? w.len : near ? w.len * 1.1 : mid ? w.len * 1.25 + .15 : w.len * 1.1 + 1, o = [];
		const v = rr(.93, 1.07), P = buf(.075 + w.t[2] * 6); // сам выхлоп: волны трёх размеров плюс струя газов
		w.t.forEach((t, i) => blast(P, 0, t * v * rr(.95, 1.05), w.a[i] * rr(.9, 1.1), i ? 1 : 1.25)); burst(P, .00025, { d: w.n, a: .0006, lo: w.lo, hi: w.hi, g: 1.15, rough: .55, rf: 1400 });
		if (mid) lpt(P, () => 3400, 1); fade(P, .02);
		for (let c = 0; c < nc; c++) {
			const x = buf(len); if (!mid && kind !== 'f') { add(x, P); if (own) burst(x, .0003, { d: w.n, a: .0008, lo: w.lo * 1.5, hi: w.hi, g: .55, rough: .6, rf: 1100 }); add(x, bq(P.slice(), 'lp', 4200), .0068 + rnd() * .0012, own ? -.32 : .5); }
			if (mid) { add(x, P, 0, .9); add(x, bq(P.slice(), 'lp', 2600), .0024 + rnd() * .001, .6); }
			if (kind !== 'f') { // первые отражения: редкие, дальше гуще и глуше
				const N = own ? 11 : near ? 16 : 24, T = own ? .06 : near ? .085 : .15, D = [bq(P.slice(), 'lp', 5200), bq(P.slice(), 'lp', 2500), bq(P.slice(), 'lp', 1200)];
				for (let i = 0; i < N; i++) { const t = .009 + T * pow((i + rnd()) / N, 1.35), g = (own ? .17 : near ? .24 : .36) * exp(-t / (T * .62)) * rr(.35, 1.1); add(x, D[min(2, (t / T) * 3 | 0)], t, rnd() < .3 ? -g : g); }
			}
			// низ: короткий толчок воздуха без «ноты»
			const B = noise(.32); bq(B, 'lp', 175, .8); bq(B, 'hp', 48, .7); const bd = .034 * (1 + w.low * .8); for (let i = 0; i < B.length; i++) { const t = i / SR; B[i] *= min(1, t / .004) * exp(-t / bd); } if (kind !== 'f') add(x, B, .001, w.low * (own ? 6.5 : near ? 4.5 : 5));
			// хвост: раскат среды
			const f = kind === 'f', q = noise(len), hi = own ? 4300 : near ? 3600 : mid ? 1900 : 720, lo = own ? 520 : near ? 480 : mid ? 330 : 170, on = own ? .012 : near ? .014 : mid ? .02 : .028; lpt(q, t => lo + (hi - lo) * exp(-t / (f ? .5 : w.tl[1] * 1.1))); bq(q, 'hp', f ? 45 : 110);
			let r0 = 1, r1 = 1; const st = SR * (f ? .034 : .011) | 0, echo = []; for (let i = 0; i < (f ? 7 : mid ? 3 : 0); i++) echo.push([rr(.05, len * .62), rr(.25, .8), rr(.03, .09)]);
			const t1 = w.tl[0] * (f ? 1.7 : mid ? 1.3 : 1), t2 = w.tl[1] * (f ? 2.6 : mid ? 1.7 : near ? 1.2 : 1); for (let i = 0; i < q.length; i++) { const t = i / SR, p = i % st; if (!p) { r0 = r1; r1 = .35 + 1.3 * rnd(); } let e = min(1, t / on) * (.75 * exp(-t / t1) + .25 * exp(-t / t2)); for (const h of echo) if (t > h[0]) e += h[1] * (f ? .22 : .13) * exp(-t / (len * .4)) * min(1, (t - h[0]) / .012) * exp(-(t - h[0]) / h[2]); q[i] *= e * (r0 + (r1 - r0) * p / st); }
			add(x, q, 0, f ? 5 : mid ? 1.7 : near ? .95 : .62);
			if (f) { const y = buf(.4); w.t.forEach((t, i) => i && blast(y, 0, t * 1.6, w.a[i])); lpt(y, () => 620, 2); add(x, y, .004, 2.3); bq(B, 'lp', 130); add(x, B, .002, w.low * 3.6); }
			if (own || near) { // механика: затвор назад и вперёд
				const g = own ? .16 : .05; if (id === 'kuvalda' || id === 'iceberg') clack(x, .006, g * .5, .8); else { const cy = id === 'osa' ? [.017, .043] : id === 'granit' ? [.022, .061] : [.014, .046]; clack(x, cy[0] * rr(.94, 1.06), g, rr(.85, 1)); clack(x, cy[1] * rr(.94, 1.06), g * 1.25, rr(1, 1.18)); }
			}
			sat(x, own ? w.d * .62 : near ? w.d * .55 : 1.1); if (own || near) { blast(x, 0, w.t[0] * v, own ? .95 : .6, 1.2); blast(x, .0009, w.t[0] * .8, own ? -.35 : -.25); } bq(x, 'hp', 32); if (near) bq(x, 'hs', 5200, .7, -2.5); o.push(fade(x, len * .3));
		}
		return level(o, own ? w.L : near ? -15 + w.Lx : mid ? -16 + w.Lx : -18 + w.Lx, own ? .97 : .95);
	}

	// ---------- пули
	/** щелчок сверхзвуковой пули: N-волна, отражение от земли, короткий шлейф */
	function crack() { return mono(.34, o => { const N = (t, g) => { const n = SR * rr(.00022, .00030) | 0, k = t * SR | 0; for (let i = 0; i < n; i++) o[k + i] += g * (1 - 2 * i / n); }; N(.0004, 1.5); N(.0004 + rr(.0022, .0055), .75); burst(o, .0005, { d: [[.5, .0014], [.075, .02]], lo: 1400, hi: 14000, g: .9 }); for (let i = 0; i < 9; i++) N(.008 + .11 * pow(rnd(), 1.4), rr(-.2, .2) * (1 - i / 12)); const h = noise(.32); lpt(h, t => 900 + 4200 * exp(-t / .05)); for (let i = 0; i < h.length; i++) { const t = i / SR; h[i] *= .14 * min(1, t / .008) * exp(-t / .055); } add(o, h); sat(o, 1.3); }, -18); }
	function whiz(v) { return mono(.42, o => { const c = rr(.07, .10), f = rr(3300, 4600), x = noise(.4), y = noise(.4), wd = rr(.018, .03); sweep(x, t => f * (.62 + .38 / (1 + exp((t - c) / .012))) , 2.6); bq(y, 'hp', 2500); for (let i = 0; i < x.length; i++) { const t = i / SR - c, e = 1 / (1 + pow(t / (t < 0 ? wd * .6 : wd), 2)) * min(1, i / 600); x[i] = (x[i] * 2.6 + y[i] * .35) * e * e; } add(o, x); if (v % 2) blast(o, c, .00016, 1.6); }, -25, .1); }
	function ric() { return mono(.95, o => { const T = rr(.28, .5), f = rr(2600, 4300), en = rr(.36, .55), tw = rr(70, 150); clack(o, 0, .5, rr(.9, 1.3)); burst(o, 0, { d: [[1, .0018], [.18, .014]], lo: 1200, hi: 12000 }); const x = noise(.9), y = noise(.9), fc = t => f * (en + (1 - en) * exp(-t / T)) * (1 + .012 * sin(PI2 * 9 * t)); sweep(x, fc, 30); sweep(x, fc, 9); sweep(y, t => fc(t) * 1.52, 9); let ph = 0; for (let i = 0; i < x.length; i++) { const t = i / SR; ph += PI2 * tw * (1 - .35 * min(1, t / T)) / SR; const e = min(1, t / .02) * exp(-t / (T * .55)) * (.55 + .45 * sin(ph)); x[i] = (x[i] * 9 + y[i] * .7) * e; } add(o, x, .004); }, -24, .2); }

	// ---------- попадания пуль по материалам
	const falling = (a, b, p = 2) => () => a + (b - a) * pow(rnd(), p);
	const PL = [[310, .4, .07], [452, .4, .05], [545, .6, .10], [735, .5, .06], [890, .8, .085], [1130, .6, .05], [1430, .9, .075], [1790, .7, .05], [2210, .85, .06], [2680, .7, .04], [3180, .7, .042], [3790, .6, .03], [4470, .55, .028], [5230, .45, .02], [6100, .4, .016], [7400, .3, .011]];
	const HIT = {
		conc: o => { blast(o, 0, .0005, 1.1); burst(o, 0, { d: [[1, .004], [.28, .030]], lo: 500, hi: 9000, rough: .6 }); burst(o, 0, { d: [[1, .014]], hi: 260, g: 2.2 }); grains(o, 70, falling(.02, .5), 1800, 7500, .0006, .003, .42, 4, .16); },
		brick: o => { blast(o, 0, .0009, .9); burst(o, 0, { d: [[1, .006], [.3, .036]], lo: 300, hi: 5200, rough: .7 }); burst(o, 0, { d: [[1, .018]], hi: 220, g: 2.2 }); grains(o, 95, falling(.02, .6), 900, 4200, .001, .004, .40, 3.6, .17); },
		plast: o => { blast(o, 0, .0012, .8); burst(o, 0, { d: [[1, .005], [.25, .024]], lo: 250, hi: 4200, rough: .5 }); modes(o, 0, [[185, 1, .030], [320, .8, .022], [540, .5, .014]], 1.4, .08); grains(o, 60, falling(.03, .5), 1000, 5000, .0008, .003, .30, 3.6, .16); },
		steel: o => { blast(o, 0, .0003, 1); burst(o, 0, { d: [[1, .0022], [.12, .018]], lo: 1200, hi: 13000 }); modes(o, 0, PL.map(([f, a, d]) => [f * 1.35, a, d * 1.15]), .95, .07); },
		corr: o => { blast(o, 0, .0006, 1); burst(o, 0, { d: [[1, .003], [.14, .022]], lo: 700, hi: 9000 }); modes(o, 0, [[98, 1, .16], [164, 1, .20], [243, .9, .17], ...PL.map(([f, a, d]) => [f * .92, a * .8, d * 1.5])], .85, .08); },
		wood: o => { blast(o, 0, .0008, 1); burst(o, 0, { d: [[1, .0035], [.18, .016]], lo: 500, hi: 6500 }); modes(o, 0, [[190, 1, .024], [345, 1, .019], [610, .8, .013], [980, .7, .009], [1580, .5, .006]], 1.7, .1); grains(o, 34, falling(.006, .2), 1500, 6000, .0006, .0025, .5); },
		snow: o => { burst(o, 0, { a: .0012, d: [[1, .010], [.28, .05]], lo: 260, hi: 2600, rough: .5 }); burst(o, 0, { a: .002, d: [[1, .022]], hi: 190, g: 2.4 }); grains(o, 130, falling(.01, .42, 1.8), 1300, 6500, .0004, .0016, .32, 3, .13); },
		sand: o => { burst(o, 0, { a: .0012, d: [[1, .008], [.25, .035]], lo: 200, hi: 2100, rough: .5 }); burst(o, 0, { a: .0015, d: [[1, .024]], hi: 170, g: 3 }); grains(o, 170, falling(.01, .5, 1.5), 2200, 8000, .0003, .001, .22, 3, .15); },
		glass: o => { blast(o, 0, .0002, 1); burst(o, 0, { d: [[1, .003], [.22, .035]], lo: 2200, hi: 15000 }); grains(o, 150, falling(.001, .75, 1.9), 2300, 11000, .003, .028, .6, 3.4, .26); for (let i = 0; i < 5; i++) modes(o, rr(.12, .6), [[lr(2600, 6000), 1, .03], [lr(5000, 9000), .7, .02]], .16); }
	};
	const LH = { conc: -21, brick: -21.5, plast: -23, steel: -20.5, corr: -20, wood: -21.5, snow: -25.5, sand: -25, glass: -20.5 };

	// ---------- гильзы
	const BR = [[2950, .6, .034], [4380, 1, .045], [6240, .9, .036], [8150, .6, .024], [10400, .35, .014]];
	const SH = {
		conc: (o, t, g, k) => { burst(o, t, { d: [[1, .0007]], lo: 1800, hi: 13000, g: g * .7 }); modes(o, t, BR.map(([f, a, d]) => [f * k, a, d]), g, .015); },
		steel: (o, t, g, k) => { SH.conc(o, t, g, k); modes(o, t, PL.map(([f, a, d]) => [f * 1.1, a * .5, d * .8]), g * .5, .05); },
		wood: (o, t, g, k) => { SH.conc(o, t, g * .6, k); modes(o, t, [[420, 1, .012], [790, .7, .008]], g * .9, .08); }
	};
	const shell = m => m === 'snow' ? mono(.2, o => { burst(o, 0, { a: .002, d: [[1, .010]], lo: 900, hi: 5000, rough: .7 }); grains(o, 30, falling(0, .07), 1800, 7000, .0003, .001, .4); modes(o, 0, BR.map(([f, a]) => [f, a, .005]), .12); }, -42)
		: mono(.75, o => { const k = rr(.93, 1.08); let t = 0, dt = rr(.12, .19), g = 1; for (let i = 0; i < 6; i++) { SH[m](o, t, g * rr(.8, 1.1), k * rr(.97, 1.03)); if (rnd() < .5) SH[m](o, t + rr(.008, .02), g * .4, k * rr(1.02, 1.1)); t += dt; dt *= rr(.5, .72); g *= rr(.42, .65); } }, -33, .1);

	// ---------- шаги: пятка, перекат, носок
	const STEP = {
		snow: o => { const T = rr(.115, .14); for (const [t0, L, N, g] of [[0, .10, 230, 1], [T, .13, 200, .8]]) { const den = () => { const u = rnd(), w = rnd(); return t0 + L * (u < .55 ? .30 * pow(w, .8) : .30 + .7 * pow(w, 1.5)); }; grains(o, N, den, 900, 6800, .00035, .0021, .62 * g, 2.6); const x = noise(L + .05); bq(x, 'bp', rr(1500, 2100), .6); let r = 1; for (let i = 0; i < x.length; i++) { const t = i / SR; if (!(i % (SR * .0016 | 0))) r = pow(rnd(), 2.2) * 2.4; x[i] *= r * min(1, t / .012) * exp(-pow(t / (L * .62), 2)); } add(o, x, t0, .55 * g); burst(o, t0, { a: .008, d: [[1, .022]], hi: 170, g: 1.5 * g }); } if (rnd() < .6) { const y = noise(.12), f = rr(1050, 1500); sweep(y, t => f * (1 + t * 2.4), 16); for (let i = 0; i < y.length; i++) y[i] *= sin(Math.PI * i / y.length); add(o, y, T + .02, .5); } },
		conc: o => { const T = rr(.10, .125); burst(o, 0, { a: .0009, d: [[1, .0055], [.22, .020]], lo: 240, hi: 5200, g: 1.5 }); burst(o, 0, { a: .0015, d: [[1, .013]], lo: 60, hi: 230, g: 1.5 }); modes(o, 0, [[196, .5, .009], [340, .6, .008], [620, .5, .006], [1180, .4, .004], [1950, .25, .003]], .8, .12); burst(o, T, { a: .004, d: [[1, .012], [.25, .035]], lo: 420, hi: 5200, g: .75, rough: .7 }); burst(o, T, { a: .003, d: [[1, .010]], lo: 70, hi: 260, g: .7 }); modes(o, T, [[270, .5, .007], [760, .4, .005]], .4, .12); grains(o, 34, () => rnd() < .4 ? .03 * rnd() : T + .07 * rnd(), 2400, 8500, .0004, .0014, .34); },
		asph: o => { const T = rr(.10, .125); burst(o, 0, { a: .0016, d: [[1, .006], [.2, .020]], lo: 200, hi: 3600, g: 1.4, rough: .5 }); burst(o, 0, { a: .002, d: [[1, .015]], lo: 55, hi: 200, g: 1.6 }); modes(o, 0, [[230, .5, .008], [480, .4, .006]], .6, .12); burst(o, T, { a: .006, d: [[1, .018], [.3, .035]], lo: 420, hi: 4600, g: .85, rough: .9 }); burst(o, T, { a: .004, d: [[1, .010]], lo: 70, hi: 230, g: .6 }); grains(o, 95, () => rnd() < .4 ? .05 * rnd() : T + .09 * rnd(), 1700, 7500, .0004, .0016, .42); },
		steel: o => { const T = rr(.10, .125), k = rr(.92, 1.08), M = [[142, .5, .040], [201, .5, .045], [233, .6, .05], [318, .6, .05], [391, .7, .05], [536, .6, .042], [672, .6, .04], [905, .5, .034], [1130, .45, .03], [1480, .35, .025], [1890, .3, .02], [2440, .25, .015], [3050, .2, .012]].map(([f, a, d]) => [f * k, a, d]); burst(o, 0, { a: .0007, d: [[1, .003], [.12, .012]], lo: 300, hi: 6500, g: 1.4 }); modes(o, 0, M, .8, .06); burst(o, T, { a: .003, d: [[1, .010]], lo: 500, hi: 5000, g: .4, rough: .7 }); modes(o, T, M, .5, .05); grains(o, 14, () => rr(0, .25), 2500, 6000, .003, .010, .12); },
		wood: o => { const T = rr(.10, .125), M = [[104, .6, .020], [168, .8, .019], [231, .7, .016], [292, .7, .014], [405, .5, .011], [515, .5, .010], [860, .35, .007], [1340, .25, .005]]; burst(o, 0, { a: .001, d: [[1, .005], [.12, .015]], lo: 240, hi: 3800, g: 1.2 }); modes(o, 0, M, 1, .09); burst(o, T, { a: .004, d: [[1, .013]], lo: 350, hi: 3800, g: .35, rough: .6 }); modes(o, T, M, .7, .09); if (rnd() < .45) creak(o, rr(.05, .15), rr(.1, .18), rr(70, 110), [[430, 1, .02], [760, .8, .016], [1320, .6, .01]], .10); }
	};
	STEP.glass = o => { STEP.conc(o); grains(o, 60, () => rr(0, .28), 2600, 10000, .003, .02, .3, 3); };
	const LST = { snow: -34.5, conc: -36, asph: -36, steel: -34, wood: -35, glass: -34 };
	/** скрип: прилипание и срывы, щелчки идут через резонансы металла или дерева */
	function creak(o, t0, T, rate, M, g) { let t = 0, r = rate; while (t < T) { const e = sin(Math.PI * t / T); modes(o, t0 + t, M, g * e * rr(.6, 1.1), .004); r += bi() * rate * .06 + (rate * (.75 + .6 * sin(2.2 * Math.PI * t / T)) - r) * .1; t += 1 / max(12, r) * rr(.96, 1.04); } return o; }
	/** шорох ткани */
	function cloth(o, t0, T, g) { const x = noise(T); bq(x, 'hp', 700); bq(x, 'lp', 4200); let r0 = 0, r1 = 0; const st = SR * .012 | 0; for (let i = 0; i < x.length; i++) { const p = i % st; if (!p) { r0 = r1; r1 = pow(rnd(), 1.8); } x[i] *= sin(Math.PI * i / x.length) * (r0 + (r1 - r0) * p / st); } return add(o, x, t0, g); }
	/** тяжёлый мягкий удар */
	const thud = (o, t, g, f = 150, d = .035) => { burst(o, t, { a: .003, d: [[1, d]], lo: 38, hi: f, g: g * 3.4 }); return blast(o, t, d * .16, g * .45); };
	const gear = (o, t, T, N, g) => { for (let i = 0; i < N; i++) modes(o, t + T * rnd(), [[lr(1500, 3200), 1, .012], [lr(3200, 6500), .7, .008]], g * rr(.2, 1), .05); return o; };
	const slide = (o, t, T, f0, f1, g) => { const x = noise(T); sweep(x, u => f0 + (f1 - f0) * u / T, 1.3); let r = 1; for (let i = 0; i < x.length; i++) { if (!(i % (SR * .0011 | 0))) r = .5 + rnd(); x[i] *= r * pow(sin(Math.PI * min(1, i / x.length * 1.02 + .02)), .6); } return add(o, x, t, g); };
	const poly = (o, t, g, k = 1) => { burst(o, t, { d: [[1, .0022], [.2, .009]], lo: 350, hi: 5200, g: g * .8 }); return modes(o, t, [[320 * k, .9, .012], [710 * k, 1, .010], [1240 * k, .7, .007], [2300 * k, .4, .004]], g, .06); };

	// ---------- всё остальное
	const chirp = (o, t, T, fn, g, h2 = .12) => { let p = 0; const k = t * SR | 0, n = T * SR | 0; for (let i = 0; i < n && k + i < o.length; i++) { const u = i / n; p += PI2 * fn(u) / SR; o[k + i] += g * pow(sin(Math.PI * u), 1.4) * (sin(p) + h2 * sin(2 * p)); } };
	/** голос птицы или гудок: гармоники с подъёмом вокруг частоты форманты */
	function harm(o, t0, T, f0, H, form, wd, g, rough, env) { let p = 0, r = 0, am = 1; const A = new Float64Array(H + 1), k = t0 * SR | 0, n = T * SR | 0; for (let i = 0; i < n && k + i < o.length; i++) { const u = i / n, f = f0(u); if (!(i & 63)) { r = r * .85 + bi() * .15; am = 1 + rough * bi(); for (let h = 1; h <= H; h++) { const d = Math.log(h * f / form) / wd; A[h] = h * f > SR * .45 ? 0 : exp(-d * d); } } p += PI2 * f * (1 + r * rough * .12) / SR; let s = 0; for (let h = 1; h <= H; h++) if (A[h] > .003) s += sin(p * h) * A[h]; o[k + i] += g * s * env(u) * am; } }
	const tone = (o, t, f, g, d) => { const k = t * SR | 0, n = min(d * 7 * SR | 0, o.length - k), A = .007 * SR; for (let i = 0; i < n; i++) { const s = i / SR; o[k + i] += g * min(1, i / A) * (exp(-s / d) * sin(PI2 * f * s) + .22 * exp(-s / d * 2.6) * sin(PI2 * f * 2.003 * s) + .09 * exp(-s / d * 6) * sin(PI2 * f * 3.98 * s)); } };
	const hiss = (T, f0, f1, a, r) => { const x = noise(T); lpt(x, t => f0 + (f1 - f0) * t / T, 1); bq(x, 'hp', 900); let w = 0; for (let i = 0; i < x.length; i++) { const t = i / SR; w += (bi() - w) * .004; x[i] *= min(1, t / a) * min(1, (T - t) / r) * (1 + 3 * w); } return x; };
	/** трепет пламени: неровная кривая около 1, никогда не ноль */
	const flutter = (T, st) => { const a = drift(T, st), b = drift(T, st * 4.3); return t => .35 + .65 * a(t) + .75 * b(t) * b(t); };
	/** гул и дыхание пламени: низ, середина, чуть шипения; e(t) — сила */
	function flame(T, e, g = 1) { const x = noise(T), y = noise(T), z = noise(T); lpt(x, t => 95 + 130 * min(1.4, e(t))); bq(x, 'hp', 38); env(x, t => 4.2 * e(t)); lpt(y, t => 240 + 620 * min(1.5, e(t))); bq(y, 'hp', 170); env(y, t => 1.9 * pow(e(t), 1.5)); bq(z, 'hp', 2200); bq(z, 'lp', 9000); env(z, t => .085 * pow(e(t), 1.3)); add(x, y); add(x, z); return gain(x, g); }
	/** треск: редкие сухие щелчки разной силы, у крупных слышно «тело» полена */
	function crackle(o, t0, T, N, g) { for (let i = 0; i < N; i++) { const t = t0 + T * rnd(), a = g * pow(rnd(), 2.6); burst(o, t, { a: .0002, d: [[1, lr(.0004, .0016)]], lo: lr(700, 2200), hi: 9500, g: a * 1.5 }); if (a > g * .22) { modes(o, t, [[lr(420, 900), 1, .006], [lr(1100, 2300), .8, .004]], a * .7, .1); if (rnd() < .5) grains(o, 5, () => t + .03 * rnd(), 1500, 6000, .0004, .0015, a * .6, 2); } } return o; }
	function boom(kind) {
		const o = [], far = kind === 'f', len = far ? 3.2 : 2.7, P = buf(.34); blast(P, 0, .0006, 1.1); blast(P, 0, .0028, 1.1); blast(P, 0, .011, 1); blast(P, .0004, .024, .5); burst(P, .0004, { d: [[1, .014], [.42, .075]], lo: 90, hi: far ? 1300 : 7200, g: 1.2, rough: .55, rf: 700 }); if (far) lpt(P, () => 900, 2); fade(P, .1);
		for (let c = 0; c < 2; c++) {
			const x = buf(len); add(x, P); add(x, bq(P.slice(), 'lp', 1800), .009 + rnd() * .003, .5); for (let i = 0; i < (far ? 9 : 6); i++) { const t = .03 + rnd() * (far ? .7 : .2); add(x, bq(P.slice(), 'lp', far ? 420 : 900), t, .45 * exp(-t / .3) * rr(.4, 1)); }
			const q = noise(len); lpt(q, t => (far ? 150 : 170) + (far ? 520 : 2300) * exp(-t / .28)); bq(q, 'hp', 38); let r0 = 1, r1 = 1; const st = SR * .05 | 0; for (let i = 0; i < q.length; i++) { const t = i / SR, p = i % st; if (!p) { r0 = r1; r1 = .4 + 1.2 * rnd(); } q[i] *= min(1, t / .02) * (.8 * exp(-t / .22) + .28 * exp(-t / .75)) * (r0 + (r1 - r0) * p / st); } add(x, q, 0, far ? 4.6 : 3.2);
			if (!far) grains(x, 230, () => .22 + 1.7 * pow(rnd(), 1.5), 700, 5600, .0006, .004, .17, 4.5, .7); sat(x, far ? 1.2 : 1.9); bq(x, 'hp', 24); o.push(fade(x, .7));
		} return level(o, far ? -16 : -8.5, .97);
	}
	const M = { // имя: функция без вариантов в параметре
		crack, whiz, ric, boom_n: () => boom('n'), boom_f: () => boom('f'),
		fuel: () => { const o = boom('n'), L = o.map(x => { const y = buf(3.2); add(y, x, 0, 1); const f = noise(3.1); lpt(f, t => 260 + 1500 * exp(-pow((t - .28) / .3, 2))); let r = 1, w = 1; for (let i = 0; i < f.length; i++) { const t = i / SR; if (!(i % (SR * .02 | 0))) w = .4 + 1.2 * rnd(); r += (w - r) * .002; f[i] *= r * min(1, t / .16) * exp(-t / .75); } add(y, f, .05, 1.5); grains(y, 160, () => .4 + 2.4 * rnd(), 600, 4000, .0006, .003, .22, 4); modes(y, .004, PL.map(([q, a, d]) => [q * .5, a, d * 2.4]), .16, .08); return fade(y, .9); }); return level(L, -8.5, .97); },
		body: () => mono(.26, o => { thud(o, 0, 1, 260, .018); burst(o, 0, { a: .0008, d: [[1, .006], [.18, .022]], lo: 350, hi: 2600, g: .8, rough: .5 }); cloth(o, .01, .12, .3); }, -23),
		armor: () => mono(.36, o => { thud(o, 0, 1, 240, .018); burst(o, 0, { d: [[1, .0028], [.16, .016]], lo: 600, hi: 7200, g: 1 }); modes(o, 0, [[680, .8, .016], [1130, 1, .018], [1870, .8, .012], [2960, .5, .008]], .8, .07); cloth(o, .02, .16, .22); }, -21.5),
		helmet: () => mono(.6, o => { thud(o, 0, .55, 260, .014); burst(o, 0, { d: [[1, .0018], [.1, .012]], lo: 1200, hi: 11000 }); modes(o, 0, [[860, .4, .014], [1240, .6, .026], [1710, .6, .034], [2130, .8, .048], [2290, .7, .042], [2840, .6, .036], [3370, .7, .038], [3950, .5, .028], [4890, .5, .024], [5900, .4, .018], [6900, .35, .013]], .85, .06); }, -20),
		ow: () => mono(.34, o => { thud(o, 0, 1.2, 190, .035); burst(o, 0, { a: .001, d: [[1, .008], [.2, .03]], lo: 250, hi: 1700, g: .7, rough: .4 }); cloth(o, .02, .2, .3); gear(o, .02, .1, 3, .05); }, -19),
		fall: () => mono(1.1, o => { cloth(o, 0, .35, .5); thud(o, .26, .7, 170, .03); thud(o, .40, 1.1, 150, .05); burst(o, .40, { a: .003, d: [[1, .02]], lo: 300, hi: 2200, g: .5, rough: .6 }); poly(o, .47, .35, .8); gear(o, .4, .3, 8, .13); cloth(o, .42, .4, .4); thud(o, .62, .35, 180, .025); }, -24, .2),
		land: () => mono(.5, o => { thud(o, 0, 1.2, 160, .034); thud(o, .035, .7, 190, .025); cloth(o, .02, .25, .35); gear(o, .015, .12, 5, .10); }, -28, .1),
		jump: () => mono(.34, o => { cloth(o, 0, .26, .9); thud(o, .02, .18, 200, .02); gear(o, .03, .14, 3, .05); }, -38, .08),
		climb: () => mono(.95, o => { thud(o, .02, .5, 320, .012); burst(o, .02, { d: [[1, .006]], lo: 400, hi: 3600, g: .5 }); cloth(o, .05, .45, 1); slide(o, .18, .3, 900, 1500, .35); cloth(o, .45, .4, .8); gear(o, .2, .5, 7, .10); thud(o, .62, .35, 200, .02); }, -32, .15),
		cloth: () => mono(.36, o => { cloth(o, 0, .34, 1); gear(o, .05, .2, 2, .06); }, -42, .08),
		mag_out: () => mono(.42, o => { clack(o, 0, .5, .8); slide(o, .025, .11, 1500, 2300, .5); poly(o, .13, .5, 1.1); cloth(o, .1, .25, .15); }, -29, .1),
		mag_in: () => mono(.40, o => { poly(o, 0, .3, 1.2); slide(o, .01, .085, 2200, 1300, .45); poly(o, .10, 1.05, .8); clack(o, .102, .8, .72); thud(o, .10, .35, 260, .012); cloth(o, .14, .2, .10); }, -27, .1),
		mag_drop: () => mono(.6, o => { let t = 0, g = 1; for (let i = 0; i < 3; i++) { poly(o, t, g, rr(.8, 1.1)); clack(o, t, g * .3, rr(.5, .7)); t += rr(.09, .16) * g; g *= .45; } }, -31, .1),
		bolt: () => mono(.42, o => { slide(o, 0, .085, 1500, 2600, .55); clack(o, .085, .75, .78); slide(o, .165, .045, 2800, 1700, .5); clack(o, .205, 1.2, .92); thud(o, .205, .3, 300, .01); }, -25.5, .1),
		bolt_r: () => mono(.98, o => { clack(o, 0, .55, 1.05); slide(o, .06, .13, 1300, 2300, .5); clack(o, .195, .8, .7); slide(o, .43, .14, 2300, 1300, .5); clack(o, .575, .85, .8); clack(o, .69, .75, 1.1); }, -26, .15),
		pump: () => mono(.46, o => { poly(o, 0, .25); slide(o, .005, .095, 900, 1700, .6); clack(o, .10, 1, .55); poly(o, .10, .7, .75); slide(o, .19, .08, 1700, 900, .55); clack(o, .27, 1.15, .62); poly(o, .27, .9, .85); thud(o, .27, .35, 280, .012); }, -24.5, .1),
		shell_in: () => mono(.34, o => { poly(o, 0, .4, 1.35); slide(o, .02, .09, 1100, 1900, .45); clack(o, .115, .75, .85); poly(o, .115, .6, .95); }, -29, .1),
		dry: () => mono(.12, o => { clack(o, 0, 1, 1.02); clack(o, .009, .3, 1.4); }, -31),
		aim: () => mono(.2, o => { cloth(o, 0, .18, .8); poly(o, .07, .22, 1.3); }, -43, .06),
		draw: () => mono(.52, o => { cloth(o, 0, .28, .8); poly(o, .10, .35, 1); clack(o, .22, .38, .75); poly(o, .23, .5, .9); gear(o, .05, .3, 4, .05); }, -32, .12),
		zoom: () => mono(.08, o => { clack(o, 0, .5, 1.5); }, -42),
		pin: () => mono(.5, o => { modes(o, 0, [[3900, 1, .05], [6200, .8, .04], [8800, .4, .02]], .6); slide(o, .01, .07, 3200, 4600, .3); clack(o, .09, .6, 1.25); modes(o, .10, [[2900, 1, .07], [5150, .8, .055]], .4); modes(o, .21, [[3300, 1, .04], [5600, .7, .03]], .22); }, -29, .12),
		toss: () => mono(.42, o => { const x = noise(.3); sweep(x, t => 500 + 1300 * sin(Math.PI * min(1, t / .3)), 1.4); for (let i = 0; i < x.length; i++) x[i] *= pow(sin(Math.PI * i / x.length), 2); add(o, x, .02, 1); cloth(o, 0, .3, .5); }, -35, .1),
		smoke: () => { const T = 4.2, x = hiss(T, 7200, 3000, .09, 1.9), o = buf(T); burst(o, 0, { d: [[1, .004], [.3, .05]], lo: 300, hi: 5200, g: 1.5 }); add(o, x, .01, .8); return level([o], -27); },
		gen_start: () => mono(1.6, o => { let t = 0, d = .16; while (t < 1.3) { thud(o, t, .5, 210, .02); burst(o, t, { d: [[1, .01]], lo: 200, hi: 1500, g: .25, rough: .5 }); t += d; d = max(.04, d * .86); } }, -27, .4),
		// звон в ушах: невысокий, мягкий, два близких тона с медленным биением и узкий шум
		ring: () => { SR = 24000; const T = 4.4, o = buf(T), h = noise(T); sweep(h, () => 2380, 40); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = min(1, t / .09) * exp(-t / 1.25) * (.5 * sin(PI2 * 2410 * t) + .34 * sin(PI2 * 2417.3 * t) + .16 * sin(PI2 * 1630 * t) + h[i] * 1.6); } return level([fade(o, 1.4)], -43.5); },
		// ---------- огонь, гранаты, искры
		/** бутылка разбилась: стекло, плеск, вспышка паров, первое пламя */
		fire_break: () => mono(2.3, o => {
			blast(o, 0, .0004, .8); burst(o, 0, { d: [[1, .0026], [.24, .032]], lo: 2300, hi: 13000, g: .9 }); modes(o, 0, [[610, .8, .010], [1180, .9, .014], [2140, .7, .012], [3420, .6, .010]], .6, .09); grains(o, 130, falling(.001, .55, 2), 2200, 9500, .002, .020, .55, 3.4, .20);
			burst(o, .008, { a: .010, d: [[1, .030], [.30, .085]], lo: 420, hi: 4600, g: .85, rough: .85, rf: 420 }); for (let i = 0; i < 9; i++) { const f = lr(520, 1700); chirp(o, .05 + .30 * rnd(), rr(.012, .03), u => f * (1 + .6 * u), .11 * rnd(), 0); }
			const t0 = rr(.075, .10), x = noise(2.15), y = noise(.7), w = flutter(2.15, .045); lpt(x, t => 170 + 2100 * exp(-pow((t - .10) / .13, 2)) + 420 * exp(-t / .7)); env(x, t => 3.4 * (pow(min(1, t / .075), 1.6) * exp(-max(0, t - .075) / .17) + .26 * min(1, t / .2) * exp(-t / .75) * w(t))); add(o, x, t0);
			bq(y, 'lp', 120, .8); bq(y, 'hp', 36); env(y, t => 9 * pow(min(1, t / .05), 2) * exp(-max(0, t - .05) / .085)); add(o, y, t0); blast(o, t0 + .035, .013, .55); crackle(o, .35, 1.7, 26, .32); sat(o, 1.7);
		}, -15, .7),
		/** порыв пламени */
		fire: () => mono(1.25, o => { const T = 1.25, c = rr(.28, .42), w = flutter(T, .05), e = t => pow(min(1, t / c), 1.7) * exp(-pow(max(0, t - c) / .36, 1.4)); add(o, flame(T, t => e(t) * w(t), .9)); crackle(o, .08, .95, 13, .34); }, -25.5, .35),
		/** шипение и треск на бойце: горит четверть секунды за раз, поэтому коротко */
		burn: () => mono(.5, o => { const x = noise(.5), w = flutter(.5, .018); bq(x, 'hp', 1500); bq(x, 'lp', 6800); env(x, t => .55 * min(1, t / .025) * exp(-t / .15) * w(t)); add(o, x); add(o, flame(.5, t => min(1, t / .04) * exp(-t / .17) * w(t), .8)); crackle(o, .01, .34, 14, .5); }, -26.5, .16),
		/** огонь залило: густое шипение пара, оно глохнет и рассыпается на бульканье */
		fizz: () => mono(2.6, o => { const x = noise(2.6), y = noise(2.6), w = flutter(2.6, .06); lpt(x, t => 1500 + 6200 * exp(-t / .55)); bq(x, 'hp', 750); env(x, t => min(1, t / .035) * (exp(-t / .34) + .30 * exp(-t / .95)) * (.55 + .45 * w(t))); add(o, x); lpt(y, t => 160 + 420 * exp(-t / .3)); bq(y, 'hp', 55); env(y, t => 2.1 * pow(min(1, t / .06), 2) * exp(-t / .26)); add(o, y); grains(o, 190, () => .05 + 2 * pow(rnd(), 1.7), 1600, 7000, .0006, .004, .30, 3.4, .8); for (let i = 0; i < 26; i++) { const f = lr(330, 1100); chirp(o, .12 + 1.6 * pow(rnd(), 1.4), rr(.012, .04), u => f * (1 + .7 * u), .10 * rnd(), 0); } }, -23, .8),
		/** вспышка: сухой резкий хлопок, почти без хвоста */
		flash: () => mono(.75, o => { const P = buf(.12); blast(P, 0, .00022, 1.5, 1.2); blast(P, 0, .0009, 1.1); blast(P, 0, .0034, .75); burst(P, .0002, { d: [[1, .0032], [.20, .016]], lo: 620, hi: 14500, g: 2.0, rough: .5, rf: 1500 }); fade(P, .03); add(o, P); add(o, bq(P.slice(), 'lp', 4200), .0052, .4); add(o, bq(P.slice(), 'lp', 2200), .0125, -.22); add(o, bq(P.slice(), 'lp', 1500), .024, .14); burst(o, .0008, { a: .003, d: [[1, .026]], lo: 50, hi: 230, g: 2.4 }); modes(o, 0, [[1830, .7, .018], [2960, .8, .014], [4310, .5, .010]], .16, .06); burst(o, .01, { a: .012, d: [[1, .05], [.22, .13]], lo: 260, hi: 2300, g: .20 }); sat(o, 2.5); blast(o, 0, .0002, .8, 1.2); }, -12.2, .25),
		/** канистра: бензин хлопнул, жесть порвало, пламя ушло вверх */
		boom_small: () => mono(1.9, o => { const P = buf(.26); blast(P, 0, .0005, 1); blast(P, 0, .0021, 1.05); blast(P, 0, .0075, .85); burst(P, .0004, { d: [[1, .009], [.34, .045]], lo: 120, hi: 6800, g: 1.1, rough: .6, rf: 800 }); fade(P, .08); add(o, P); add(o, bq(P.slice(), 'lp', 1700), .0085, .42); for (let i = 0; i < 4; i++) add(o, bq(P.slice(), 'lp', 850), .025 + .11 * rnd(), .3 * rr(.4, 1));
			modes(o, .002, PL.map(([f, a, d]) => [f * .72, a, d * 1.5]), .20, .09); clack(o, rr(.05, .09), .22, .6); const x = noise(1.8), w = flutter(1.8, .04); lpt(x, t => 190 + 1900 * exp(-pow((t - .10) / .16, 2)) + 300 * exp(-t / .6)); bq(x, 'hp', 42); env(x, t => 2.5 * min(1, t / .05) * (.8 * exp(-t / .16) + .25 * exp(-t / .5)) * (.5 + .5 * w(t))); add(o, x, .02); for (let i = 0; i < 4; i++) { const t = rr(.35, 1.2); modes(o, t, PL.map(([f, a, d]) => [f * rr(.9, 1.2), a, d * .7]), .05 * rnd(), .06); } grains(o, 90, () => .15 + 1.3 * pow(rnd(), 1.5), 900, 5600, .0006, .004, .2, 4, .5); sat(o, 1.9); }, -11.2, .6),
		/** провод искрит: сухие разряды и жужжание на 100 Гц между ними */
		spark: () => mono(.62, o => { let t = 0; const N = 3 + (rnd() * 4 | 0); for (let i = 0; i < N && t < .4; i++) { const g = rr(.35, 1), T = rr(.03, .09), x = noise(T), p = rnd(); blast(o, t, .00013, g * .9); burst(o, t, { d: [[1, .0008], [.24, .006]], lo: 1700, hi: 13500, g: g * 1.1 }); bq(x, 'hp', 1400); bq(x, 'lp', 8500); for (let k = 0; k < x.length; k++) x[k] *= g * .55 * pow(abs(sin(Math.PI * (100 * k / SR + p))), 5) * (1 - k / x.length); add(o, x, t); t += T * rr(.5, 1.1) + rr(.005, .07); } grains(o, 40, () => .02 + .5 * rnd(), 3000, 9000, .0004, .002, .16, 3); }, -29, .15),
		// интерфейс: тихие мягкие сигналы
		hit: () => mono(.12, o => { burst(o, 0, { a: .0008, d: [[1, .006]], lo: 500, hi: 3400 }); modes(o, 0, [[410, 1, .012], [880, .5, .008]], .7); }, -27),
		head: () => mono(.5, o => { burst(o, 0, { d: [[1, .002]], lo: 1500, hi: 9000, g: .8 }); modes(o, 0, [[1420, .5, .02], [1980, .8, .045], [2170, .6, .04], [3130, .7, .038], [3480, .5, .03], [4720, .45, .022]], .7, .02); thud(o, 0, .3, 300, .012); }, -23),
		kill: () => mono(.5, o => { thud(o, 0, .6, 240, .02); tone(o, .02, 392, .3, .09); tone(o, .10, 587, .3, .10); }, -27, .1),
		buy: () => mono(.32, o => { cloth(o, 0, .2, .5); poly(o, .05, .6, 1.1); clack(o, .13, .35, .8); }, -29, .08),
		no: () => mono(.26, o => { poly(o, 0, .5, .5); tone(o, 0, 175, .4, .035); tone(o, .09, 156, .4, .04); }, -30, .06),
		tick: () => mono(.09, o => { modes(o, 0, [[920, 1, .010], [1710, .5, .006]], 1, .005); burst(o, 0, { d: [[1, .001]], lo: 1000, hi: 6000, g: .3 }); }, -33),
		go: () => mono(1.1, o => { burst(o, 0, { a: .002, d: [[.5, .03]], lo: 700, hi: 3000, g: .4 }); tone(o, .05, 294, .5, .09); tone(o, .19, 294, .5, .09); tone(o, .33, 440, .6, .20); }, -25, .3),
		win: () => mono(2.2, o => { [[0, 294], [.14, 370], [.28, 440], [.46, 587]].forEach(([t, f], i) => { tone(o, t, f, .4, i > 2 ? .42 : .24); tone(o, t, f / 2, .3, .3); }); }, -24, .7),
		lose: () => mono(2.2, o => { [[0, 330], [.2, 294], [.42, 247], [.68, 165]].forEach(([t, f], i) => { tone(o, t, f, .4, i > 2 ? .45 : .22); tone(o, t, f / 2, .28, .28); }); }, -25, .7),
		zone: () => mono(.7, o => { tone(o, 0, 440, .4, .08); tone(o, .11, 659, .4, .14); }, -28, .2), bad: () => mono(.7, o => { tone(o, 0, 440, .4, .08); tone(o, .13, 311, .45, .15); }, -28, .2),
		// голоса карт
		gull: v => mono(2.6, o => { let t = .02; const n = 2 + v, f = rr(780, 960); for (let i = 0; i < n && t < 2.1; i++) { const T = rr(.20, .42); harm(o, t, T, u => f * (1 + .55 * sin(Math.PI * pow(u, .7)) - .25 * u), 9, 2500, .55, .3, .35, u => min(1, u * 12) * pow(1 - u, .5)); t += T + rr(.04, .14); } bq(o, 'lp', 5200); }, -34, .3),
		horn: () => mono(4.4, o => { for (const [f, a] of [[98, 1], [123.4, .8], [147.3, .5]]) harm(o, .02, 3.6, u => f * (1 - .02 * exp(-u * 22)), 9, 260, .9, a * .4, .05, u => min(1, u * 9) * min(1, (1 - u) * 5)); bq(o, 'lp', 620); }, -33, .8),
		creak: v => mono(2.4, o => { const k = rr(.8, 1.25); creak(o, .02, rr(.9, 1.9), v % 2 ? 34 : 58, [[212, 1, .05], [388, 1, .045], [655, .9, .035], [1120, .6, .025], [1960, .35, .014]].map(([f, a, d]) => [f * k, a, d]), .3); }, -35, .4),
		clank: () => mono(1.4, o => { const k = rr(.85, 1.2); let t = 0; for (let i = 0; i < 1 + (rnd() * 3 | 0); i++) { modes(o, t, [[523, .7, .22], [1260, 1, .18], [2350, .7, .10], [3890, .35, .05]].map(([f, a, d]) => [f * k, a, d]), .5 * rr(.4, 1), .01); burst(o, t, { d: [[1, .002]], lo: 700, hi: 6000, g: .25 }); t += rr(.12, .4); } }, -37, .4),
		groan: () => mono(3, o => { const x = noise(2.9), f = rr(95, 140); sweep(x, t => f * (1 + .25 * sin(t * 1.7)), 22); for (let i = 0; i < x.length; i++) x[i] *= pow(sin(Math.PI * i / x.length), 1.5); add(o, x, 0, 3); creak(o, .7, 1.2, 19, [[170, 1, .08], [305, .8, .07], [560, .5, .05]], .10); }, -34, .4),
		drip: () => mono(.3, o => { burst(o, 0, { d: [[1, .0012]], lo: 1500, hi: 8000, g: .25 }); const f = rr(850, 1400); chirp(o, .012, .045, u => f * (1 + .7 * u), .7, .05); }, -38),
		tit: v => mono(1.7, o => { const f = rr(4100, 4700), q = rr(.74, .84); let t = .02; for (let i = 0; i < 3 + v; i++) { chirp(o, t, .10, u => f * (1 - .02 * u), .8, .04); chirp(o, t + .13, .12, u => f * q * (1 - .03 * u), .6, .04); t += .31; if (t > 1.4) break; } }, -39, .2),
		sparrow: v => mono(1.5, o => { let t = .02; for (let i = 0; i < 3 + v * 2 && t < 1.3; i++) { const f = rr(3300, 4300); chirp(o, t, rr(.045, .08), u => f * (1.35 - .5 * abs(u - .35) * 2), rr(.4, .9), .22); t += rr(.10, .28); } }, -40, .1),
		crow: v => mono(2, o => { let t = .02; const f = rr(430, 520); for (let i = 0; i < 2 + v % 2; i++) { const T = rr(.26, .38); harm(o, t, T, u => f * (1 + .10 * sin(Math.PI * u)), 10, 1500, .5, .3, .9, u => min(1, u * 14) * pow(1 - u, .45)); t += T + rr(.14, .24); } bq(o, 'lp', 3600); }, -35, .2),
		car: () => mono(6.5, o => { const x = noise(6.5), y = noise(6.5); lpt(x, t => 220 + 620 * exp(-pow((t - 3.1) / 1.1, 2))); bq(y, 'bp', 95, 2); for (let i = 0; i < x.length; i++) { const t = i / SR, e = exp(-pow((t - 3.1) / 1.35, 2)); x[i] = (x[i] * 2 + y[i] * 1.2) * e; } add(o, x); bq(o, 'hp', 60); }, -38, 1)
	};
	for (const m in HIT) M['hit_' + m] = () => mono(m === 'glass' ? .95 : m === 'corr' ? 1.1 : .75, HIT[m], LH[m], .2);
	for (const m of ['conc', 'steel', 'wood', 'snow']) M['shell_' + m] = () => shell(m);
	for (const m in STEP) M['step_' + m] = () => mono(.44, STEP[m], LST[m], .1);
	const BN = { conc: o => { poly(o, 0, .7, .9); }, steel: o => { modes(o, 0, PL.map(([f, a, d]) => [f * .7, a, d]), .5, .05); }, wood: o => { modes(o, 0, [[150, 1, .03], [290, .9, .022], [520, .5, .014]], 1.1, .08); }, snow: o => { burst(o, 0, { a: .003, d: [[1, .02]], lo: 300, hi: 2600, g: .8, rough: .6 }); thud(o, 0, .8, 200, .02); grains(o, 70, falling(0, .15), 1200, 6000, .0004, .0016, .3); } };
	for (const m in BN) M['bounce_' + m] = () => mono(.5, o => { if (m !== 'snow') { clack(o, 0, .6, .62); modes(o, 0, [[1480, .6, .020], [2720, 1, .026], [4350, .6, .018]], .55, .05); if (rnd() < .6) clack(o, rr(.03, .07), .15, .8); } BN[m](o); }, m === 'snow' ? -31 : -26, .1);

	// ---------- петли и эхо карт (24 кГц: верхов там нет)
	const loopEnd = (x, s) => { const n = s * SR | 0, L = x.length - n, y = x.slice(0, L); for (let i = 0; i < n; i++) { const u = i / n * Math.PI / 2; y[i] = x[i] * sin(u) + x[L + i] * cos(u); } return y; };
	function windy(T, G, c, { f0 = 130, f1 = 520, wh = 0, sn = 0, g = 1 }) {
		const x = noise(T), e = t => G(t + c * .35); lpt(x, t => f0 + f1 * e(t)); bq(x, 'hp', 45); env(x, t => g * 3 * (.25 + 1.1 * pow(e(t), 1.6)));
		if (wh) for (const [b, q, a] of [[430, 13, 1], [760, 17, .5]]) { const y = noise(T); sweep(y, t => b * (.8 + .55 * e(t)), q); env(y, t => wh * a * 2.4 * pow(e(t), 3)); add(x, y); }
		if (sn) { const y = noise(T); bq(y, 'hp', 3200); bq(y, 'lp', 9000); env(y, t => sn * pow(e(t), 2.2)); add(x, y); } return x;
	}
	const AMB = {
		stanciya: (T, G, c) => windy(T, G, c, { f0: 140, f1: 620, wh: .55, sn: .16 }),
		port: (T, G, c) => { const x = windy(T, G, c, { f0: 110, f1: 330, g: .7, wh: .08 }), y = noise(T), w = drift(T, 1.15), k = drift(T, .16); lpt(y, t => 420 + 900 * w(t)); bq(y, 'hp', 260); env(y, t => .9 * pow(w(t), 2.4) * (.5 + .7 * k(t))); add(x, y); for (let i = 0; i < T * 5; i++) { const t = rnd() * T, f = lr(420, 1100); if (w(t) > .45) chirp(x, t, rr(.02, .05), u => f * (1 + .5 * u), .05 * rnd(), 0); } const h = noise(T); sweep(h, () => 62, 9); return add(x, h, 0, 1.1); },
		dvor: (T, G, c) => { const x = windy(T, G, c, { f0: 100, f1: 170, g: .55 }), y = noise(T), w = drift(T, 2.7); lpt(y, t => 190 + 160 * w(t)); bq(y, 'hp', 70); env(y, t => 1.5 * (.6 + .5 * w(t))); add(x, y); const h = noise(T); bq(h, 'bp', 1100, .5); return add(x, h, 0, .035); },
		angar: (T, G, c) => { const x = noise(T), n = x.length; lpt(x, () => 520); bq(x, 'hp', 70); bq(x, 'pk', 235, 2, 6); bq(x, 'pk', 118, 3, 7); const a = rnd() * 6; for (let i = 0; i < n; i++) { const t = i / SR; x[i] *= 1.3 * (1 + .10 * sin(PI2 * 23.5 * t) + .05 * sin(PI2 * .5 * t)); x[i] += .035 * sin(PI2 * 47 * t + a) + .012 * sin(PI2 * 100 * t) + .006 * sin(PI2 * 200 * t + 1); } const h = noise(T); bq(h, 'bp', 2100, .6); return add(x, h, 0, .05); }
	};
	const LA = { stanciya: -36, port: -39, dvor: -42, angar: -39 };
	function amb(id) { SR = 24000; const T = 15, X = 1.5, G = drift(T + 1, 1.9), H = drift(T + 1, .55), e = t => min(1, max(0, .78 * G(t) + .3 * H(t))), o = []; for (let c = 0; c < 2; c++) o.push(loopEnd((AMB[id] || AMB.stanciya)(T, e, c), X)); return level(o, LA[id] || -38); }
	// эхо: [первые отражения: от, до, сколько, сила], [спад на 60 дБ, сила хвоста], срез верхов, отдельные «шлепки» [время, сила]
	// flap — дрожащее эхо между параллельными стенками: [шаг с, сила, спад, сколько]; pk — окраска [частота, добротность, дБ]
	const IR = {
		stanciya: { e: [.013, .075, 6, .17], t: [.55, .050], f: [2500, 480], s: [[.155, .085]] }, // снег глотает почти всё, отвечает одна стена
		port: { e: [.006, .10, 20, .38], t: [1.35, .15], f: [6800, 950], s: [[.125, .27], [.215, .19], [.37, .13], [.56, .06]], flap: [.0305, .27, .74, 9], pk: [[430, 2.2, 5], [1250, 2.5, 5]] }, // железные борта
		dvor: { e: [.012, .15, 14, .34], t: [1.7, .17], f: [4700, 780], s: [[.10, .40], [.19, .30], [.305, .22], [.44, .15], [.61, .09]] }, // панельные дома: отчётливые повторы
		angar: { e: [.004, .10, 34, .46], t: [3.1, .56], f: [4600, 720], s: [[.055, .24], [.105, .20], [.165, .14]], pk: [[92, 1.6, 4], [210, 1.6, 4]] } // долгий густой гул
	};
	function ir(id) {
		SR = 48000; const q = IR[id] || IR.stanciya, len = min(2.6, q.t[0] * .95), o = [];
		for (let c = 0; c < 2; c++) { const x = buf(len), n = noise(len), w = 6.9 / q.t[0], pre = q.e[1] * .5; lpt(n, t => q.f[1] + (q.f[0] - q.f[1]) * exp(-t / (q.t[0] * .22))); for (let i = 0; i < n.length; i++) { const t = i / SR; n[i] *= min(1, t / pre) * exp(-w * t); } let E = 0; for (const v of n) E += v * v; add(x, n, 0, q.t[1] / sqrt(E));
			const tap = (t, g, f, d) => { const y = buf(d); for (let i = 0; i < y.length; i++) y[i] = bi() * exp(-i / (d * .22 * SR)); y[0] += 2; lpt(y, () => f, 1); let S = 0; for (const v of y) S += v * v; add(x, y, t, g / sqrt(S)); };
			for (let i = 0; i < q.e[2]; i++) { const u = (i + rnd()) / q.e[2]; tap(q.e[0] + (q.e[1] - q.e[0]) * pow(u, 1.2), q.e[3] / sqrt(q.e[2]) * (1.3 - u) * rr(.5, 1.3), q.f[0] * (1.2 - .5 * u), .003); } for (const [t, g] of q.s) tap(t * rr(.95, 1.05), g * rr(.7, 1.1), q.f[0] * .55, .022); if (q.flap) for (let i = 1; i <= q.flap[3]; i++) tap(q.flap[0] * i * (1 + .06 * c), q.flap[1] * pow(q.flap[2], i - 1), q.f[0] * pow(.9, i), .005); for (const [f, k, db] of q.pk || []) bq(x, 'pk', f, k, db); o.push(fade(x, len * .25)); }
		return o;
	}
	/** дизель-генератор: 50 вспышек в секунду, ровно 2 с, без шва */
	function genLoop() { SR = 24000; const T = 2, n = T * SR, x = new Float32Array(n * 2), am = [1, .86, 1.08, .93]; for (let i = 0; i < 200; i++) { const t = i / 50 + (i % 100 ? bi() * .0006 : 0), g = am[i % 4] * rr(.85, 1.12); if (t < 0) continue; modes(x, t, [[74, 1, .016], [131, .9, .013], [248, .55, .009], [415, .3, .006]], g, .02); burst(x, t, { a: .001, d: [[1, .004]], lo: 300, hi: 2600, g: g * .22 }); burst(x, t + .009, { d: [[1, .0014]], lo: 1500, hi: 7000, g: .07 * g }); } const y = noise(T + .25); bq(y, 'bp', 640, .7); const z = loopEnd(y, .25), o = x.slice(n, n * 2); for (let i = 0; i < n; i++) { const t = i / SR; o[i] += z[i] * .30 + .10 * sin(PI2 * 100 * t) + .04 * sin(PI2 * 300 * t); } return level([o], -29); }

	/** постоянные звуки мест: без шва, 24 кГц */
	const LOOP = {
		fire: () => { const T = 7.2, a = flutter(T, .07), b = drift(T, .9), x = flame(T, t => (.5 + .6 * b(t)) * (.45 + .55 * a(t)), 1); crackle(x, 0, T - .02, 74, 1.15); return [x, .7, -26]; },
		steam: () => { const T = 4.6, x = noise(T), y = noise(T), w = drift(T, .7), k = drift(T, .02); bq(x, 'hp', 1500); bq(x, 'pk', 4300, 1.1, 5); bq(x, 'lp', 8200); env(x, t => .8 * (.72 + .35 * w(t)) * (.86 + .28 * k(t))); bq(y, 'bp', 520, .8); env(y, t => .5 * (.6 + .5 * k(t))); return [add(x, y), .6, -31]; },
		hum: () => { const T = 3.3, x = noise(T); bq(x, 'bp', 1900, .7); const N = SR / 100, tb = new Float32Array(N); for (const [h, a] of [[1, 1], [2, .62], [3, .40], [4, .26], [5, .07], [6, .16], [7, .06], [8, .07], [10, .035]]) { const p = rnd() * 6.28; for (let i = 0; i < N; i++) tb[i] += a * sin(PI2 * h * i / N + p); } for (let i = 0; i < x.length; i++) x[i] *= .09 * pow(abs(sin(PI2 * 50 * i / SR)), 3); return [x, .3, -36, y => { for (let i = 0; i < y.length; i++) y[i] += tb[i % N] * .3 * (1 + .05 * sin(PI2 * i / SR)); }]; }, // гармоники 100 Гц таблицей, петля ровно 3 с: шва нет
		wind: () => { const T = 11, a = drift(T, 1.3), b = drift(T, .33), e = t => min(1, max(0, 1.15 * pow(a(t), 1.3) + .28 * b(t) - .08)); return [windy(T, e, 0, { f0: 120, f1: 760, wh: .5, sn: .10 }), 1.2, -31]; }
	};
	function place(id) { SR = 24000; const [x, s, L, post] = LOOP[id](), y = loopEnd(x, s); if (post) post(y); return level([y], L); }

	// что и сколько вариантов; порядок — порядок расчёта (самое нужное раньше)
	const LIST = [], put = (n, k) => { for (let v = 0; v < k; v++) LIST.push([n, v]); };
	['draw', 'dry', 'go', 'tick', 'buy', 'no', 'hit', 'head', 'kill', 'ow'].forEach(n => put(n, 1)); put('iskra_o', 5); put('granit_o', 6); put('osa_o', 6); put('step_snow', 6); put('step_conc', 5); put('step_asph', 5); put('iskra_n', 3); put('osa_n', 4); put('granit_n', 4); put('kuvalda_o', 3); put('iceberg_o', 3); put('kuvalda_n', 3); put('iceberg_n', 2); put('step_steel', 5); put('step_wood', 5); put('step_glass', 3);
	['conc', 'steel', 'corr', 'wood', 'brick', 'snow', 'plast', 'sand', 'glass'].forEach(m => put('hit_' + m, m === 'conc' || m === 'snow' ? 4 : 3)); put('crack', 4); put('whiz', 5); put('ric', 5);
	['mag_out', 'mag_in', 'bolt', 'shell_in', 'pump', 'bolt_r', 'cloth', 'land', 'jump', 'fall', 'body', 'armor', 'helmet'].forEach(n => put(n, n === 'cloth' || n === 'body' || n === 'shell_in' ? 3 : 2)); for (const g in W) { put(g + '_m', 2); put(g + '_f', 2); }
	['conc', 'steel', 'wood', 'snow'].forEach(m => { put('shell_' + m, m === 'wood' ? 2 : 4); put('bounce_' + m, 3); }); put('boom_n', 2); put('boom_f', 2); ['flash', 'boom_small', 'fire_break'].forEach(n => put(n, 2)); put('burn', 4); put('fire', 3); put('spark', 4); ['fire_loop', 'steam_loop', 'hum_loop', 'wind_loop', 'fizz', 'fuel', 'ring', 'pin', 'toss', 'smoke', 'climb', 'aim', 'zoom', 'mag_drop', 'gen_start', 'win', 'lose', 'zone', 'bad'].forEach(n => put(n, 1)); put('gen_loop', 1);
	['gull', 'creak', 'clank', 'drip', 'tit', 'sparrow', 'crow'].forEach(n => put(n, 3)); ['horn', 'groan', 'car'].forEach(n => put(n, 2));
	const make = (name, v) => { SR = 48000; seed(name + '#' + v); let ch; if (/^(gull|horn|creak|clank|crow|win|lose|boom_f)$/.test(name)) SR = 24000; if (/^(horn|groan|car)$/.test(name)) SR = 12000; const m = /^(iskra|osa|kuvalda|granit|iceberg)_([onmf])$/.exec(name); if (m) { if (m[2] === 'f') SR = 24000; ch = shot(m[1], m[2]); } else if (name.startsWith('amb_')) ch = amb(name.slice(4)); else if (name.startsWith('ir_')) ch = ir(name.slice(3)); else if (name === 'gen_loop') ch = genLoop(); else if (name.endsWith('_loop')) ch = place(name.slice(0, -5)); else if (M[name]) ch = M[name](v); else return null; return { name, v, ch, sr: SR }; };
	return { LIST, make };
}

// ====================================================================== проигрывание
const R = Math.random, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const GUN = { iskra: 1, osa: 1, kuvalda: 1, granit: 1, iceberg: 1 };
// скорость пули, м/с: быстрее звука — слышен щелчок пролёта раньше выстрела
const VB = { granit: 860, iceberg: 900 };
// чем считать поверхность, если для неё нет своего звука
const SAME = { stone: 'conc', concrete: 'conc', plast: 'conc', brick: 'conc', gen: 'steel', corr: 'steel', metal: 'steel', barrel: 'steel', fuel: 'steel', can: 'steel', asph: 'conc', asphalt: 'asph', ground: 'conc', ice: 'snow', sand: 'snow', crate: 'wood', pallet: 'wood', cone: 'wood', tyre: 'wood', hut: 'wood', mast: 'steel', pipe: 'steel', fence: 'steel', red: 'steel', teal: 'steel', yel: 'steel', glass: 'conc' };
// как звук слышен в мире: [сила, половинная дальность м, степень спада, важность, доля эха]
const K = { shot: [1.05, 15, 1.3, 8, .75], boom: [1.1, 24, 1.25, 10, .8], crack: [1, 9, 1.1, 7, .45], whiz: [1.4, 4, 1.2, 6, .1], ric: [1.1, 9, 1.35, 4, .5], hit: [1.1, 8, 1.45, 4, .4], step: [2.1, 5.5, 1.75, 5, .2], shell: [1.3, 3, 1.6, 1, .25], mech: [1.6, 4.5, 1.7, 3, .2], body: [1.2, 7, 1.5, 5, .25], nade: [1.6, 7, 1.5, 6, .3], fire: [1.35, 9, 1.45, 5, .35], bang: [1.1, 18, 1.3, 9, .75], amb: [1, 40, 1, 1, .9], ui: [1, 9, 1, 9, 0] };
const KIND = { crack: 'crack', whiz: 'whiz', ric: 'ric', body: 'body', armor: 'body', helmet: 'body', fall: 'body', ow: 'body', land: 'step', jump: 'step', climb: 'step', cloth: 'step', pin: 'nade', toss: 'nade', smoke: 'nade', fuel: 'boom', boom_small: 'bang', flash: 'bang', fire_break: 'fire', fire: 'fire', burn: 'fire', fizz: 'fire', spark: 'mech', gen_start: 'nade' };
for (const n of ['hit', 'head', 'kill', 'buy', 'no', 'tick', 'go', 'win', 'lose', 'zone', 'bad', 'ring', 'zoom']) KIND[n] = 'ui';
const kindOf = n => KIND[n] || (n.startsWith('step_') ? 'step' : n.startsWith('hit_') ? 'hit' : n.startsWith('shell_') && n !== 'shell_in' ? 'shell' : n.startsWith('bounce_') ? 'nade' : n.startsWith('boom') ? 'boom' : 'mech');
// составные звуки: [звук, задержка, сила]
const MIX = { swap: [['draw', 0, 1]], reload: [['cloth', 0, 1], ['mag_out', .22, 1]], loaded: [['mag_in', 0, 1], ['bolt', .16, .9]] };
// случайные голоса карты: [звук, пауза от, до, сила, расстояние от, до]
const LIFE = {
	stanciya: [['clank', 9, 24, .8, 14, 30], ['creak', 16, 40, .55, 12, 25]], port: [['gull', 7, 20, .8, 18, 45], ['horn', 38, 95, .9, 60, 90], ['creak', 10, 26, .9, 12, 28], ['clank', 18, 42, .6, 20, 40]],
	dvor: [['sparrow', 5, 14, .9, 9, 25], ['tit', 9, 26, .9, 12, 30], ['crow', 20, 50, .8, 25, 50], ['car', 14, 38, .9, 40, 60]], angar: [['drip', 4, 13, .8, 6, 18], ['groan', 18, 45, .9, 15, 30], ['clank', 25, 60, .5, 18, 30]]
};
// среда карты: tail — сколько оставить от «открытого» раската, вшитого в сам выстрел (остальное даёт эхо карты); air — как быстро воздух глотает верха
const ROOM = { stanciya: { tail: .34, air: .040 }, port: { tail: .75, air: .024 }, dvor: { tail: .62, air: .028 }, angar: { tail: .55, air: .015 } };
// постоянные звуки мест: [сила, половинная дальность м, степень спада, вес при выборе ближайших]
const PLACE = { fire: [1.3, 3.6, 1.65, 1.6], steam: [1.6, 2.8, 1.6, 1], hum: [.9, 1.9, 1.7, .7], wind: [1, 7, 1.3, .8] };
const FTOP = 20000, MAXV = 24, MAXP = 4, C = 343;

export class Sound {
	constructor() {
		this.x = null; this.vol = 1; this._ear = { x: 0, y: null, z: 0, yaw: 0 }; this.occl = null; this.autoMech = true; this.surf = 'snow'; this.map = 'stanciya'; this.raw = new Map(); this.bufs = new Map(); this.last = {}; this.vs = []; this.pl = null; this.plT = 0; this.lifeT = 0; this.stat = { ready: 0, total: 0, mode: '' };
		if (typeof window !== 'undefined' && typeof document !== 'undefined') setTimeout(() => this.warm(), 60);
	}
	// ---------- расчёт заготовок в фоне
	warm() {
		if (this.job) return; const self = this; this.job = 1; this.q = []; this.syn = null; let got = false;
		try {
			const url = URL.createObjectURL(new Blob([`const S=(${dsp.toString()})();onmessage=e=>{for(const [n,v] of e.data||S.LIST){const r=S.make(n,v);if(r)postMessage(r,r.ch.map(c=>c.buffer))}postMessage({done:!e.data,total:S.LIST.length})}`], { type: 'text/javascript' }));
			const w = this.wk = new Worker(url), fail = () => { if (got) return; got = true; w.terminate(); this.wk = null; this.slices(); };
			w.onerror = e => { if (e && e.preventDefault) e.preventDefault(); fail(); }; w.onmessage = e => { if (!this.wk) return; if (!got) { got = true; this.stat.mode = 'worker'; clearTimeout(tm); } self.got(e.data); };
			const tm = setTimeout(fail, 6000); w.postMessage([['ir_' + this.map, 0]]); w.postMessage(null); w.postMessage([['amb_' + this.map, 0]]);
		} catch (e) { this.wk = null; this.slices(); }
	}
	got(r) { if (r.ch) { if (r.name.startsWith('ir_') || r.name.startsWith('amb_')) { this.raw.set(r.name + '#0', r); this.scene(); return; } this.raw.set(r.name + '#' + r.v, r); this.cnt = this.cnt || {}; this.cnt[r.name] = Math.max(this.cnt[r.name] || 0, r.v + 1); this.stat.ready++; if (r.name === 'gen_loop') this.genStart(); } else if (r.done) { this.stat.total = r.total; this.done = true; } }
	/** запасной путь: без Worker, кусками по несколько мс */
	slices() { this.stat.mode = 'slices'; this.syn = this.syn || dsp(); this.q = [['ir_' + this.map, 0], ...this.syn.LIST, ['amb_' + this.map, 0]]; const go = () => { const t = performance.now(); while (this.q.length && performance.now() - t < 5) { const [n, v] = this.q.shift(); if (!this.raw.has(n + '#' + v)) { const r = this.syn.make(n, v); if (r) this.got(r); } } if (this.q.length) setTimeout(go, 12); else this.done = true; }; go(); }
	need(n) { if (this.raw.has(n + '#0')) return; if (this.wk) this.wk.postMessage([[n, 0]]); else if (this.syn) { const r = this.syn.make(n, 0); if (r) this.got(r); } }
	/** готовый буфер: случайный вариант, но не тот же, что в прошлый раз */
	pick(n) { const c = this.cnt && this.cnt[n]; if (!c) return null; let v = R() * c | 0; if (c > 1 && v === this.last[n]) v = (v + 1) % c; this.last[n] = v; return this.buf(n + '#' + v); }
	buf(key) { let b = this.bufs.get(key); if (b) return b; const r = this.raw.get(key); if (!r) return null; if (key.startsWith('ir_') && r.sr !== this.x.sampleRate) { const q = r.sr / this.x.sampleRate; r.ch = r.ch.map(c => { const o = new Float32Array(c.length / q | 0); for (let i = 0; i < o.length; i++) { const u = i * q, j = u | 0; o[i] = (c[j] + ((c[j + 1] || 0) - c[j]) * (u - j)) * q; } return o; }); r.sr = this.x.sampleRate; } b = this.x.createBuffer(r.ch.length, r.ch[0].length, r.sr); r.ch.forEach((c, i) => b.getChannelData(i).set(c)); this.bufs.set(key, b); r.ch = null; return b; }

	// ---------- запуск
	/** ctx — только для проверок (OfflineAudioContext) */
	init(ctx) {
		if (this.x) { this.wake(); return; } const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext); if (!ctx && !AC) return; let x; try { x = this.x = ctx || new AC({ latencyHint: 'interactive' }); } catch (e) { x = this.x = new AC(); }
		this.off = !!ctx; const G = (v, to) => { const g = x.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
		// выход: ограничитель (его встроенный подъём громкости возвращаем обратно) и мягкий предел, выше .97 сигнал не уйдёт
		this.out = G(this.vol, x.destination); const clip = x.createWaveShaper(), cv = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const v = (i / 1024 - 1) * 2, a = Math.abs(v); cv[i] = Math.sign(v) * (a < .8 ? a : .8 + .165 * Math.tanh((a - .8) / .165)); } clip.curve = cv; clip.connect(this.out);
		const lim = this.lim = x.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 4; lim.attack.value = .02; lim.release.value = .2; const post = G(.46, clip); lim.connect(post); // фронт выстрела (1-2 мс) проходит целым, его пик держит мягкий предел; долгий грохот прижимает ограничитель
		this.main = G(1, lim); const lp = to => { const f = x.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = FTOP; f.Q.value = .5; f.connect(to); return f; };
		this.dfG = G(1, this.main); this.dfF = lp(this.dfG); // глухота после вспышки: через неё идёт всё, кроме звона
		this.earG = G(1, this.dfF); this.ears = lp(this.earG); this.dry = G(1, this.ears); this.ui = G(1, this.dfF); this.plG = G(0, this.ears); this.plW = G(.22); this.plG.connect(this.plW); this.ambG = G(1, this.ears); this.ambV = G(0, this.ambG);
		this.rev = x.createConvolver(); this.rev.normalize = false; this.revIn = G(1, this.rev); this.revOut = G(1, this.ears); this.rev.connect(this.revOut); this.plW.connect(this.revIn);
		const L = x.listener; if (L.upY) { L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0; } const nav = typeof navigator !== 'undefined' ? navigator : {}; this.hr = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 6 : (nav.hardwareConcurrency || 4) >= 4 ? 16 : 8; this.hear();
		this.genG = G(0); this.genP = x.createPanner(); this.genP.panningModel = 'HRTF'; this.genP.rolloffFactor = 0; this.genP.positionZ && (this.genP.positionZ.value = -3); this.genG.connect(this.dry);
		this.warm(); this.scene(); this.genStart(); if (!this.off) { this.wake(); this.tm = setInterval(() => this.life(), 700); }
	}
	wake() { if (this.x && !this.off && this.x.state !== 'running') this.x.resume().catch(() => {}); }
	sleep() { if (this.x && !this.off && this.x.state === 'running') this.x.suspend().catch(() => {}); }
	set volume(v) { this.vol = v; if (this.x) this.out.gain.setTargetAtTime(v, this.x.currentTime, .03); }
	get volume() { return this.vol; }
	set ear(e) { this._ear = e; if (this.x) this.hear(); }
	get ear() { return this._ear; }
	hear() { const L = this.x.listener, e = this._ear, s = -Math.sin(e.yaw), c = -Math.cos(e.yaw), y = e.y == null ? 1.6 : e.y; if (L.positionX) { L.positionX.value = e.x; L.positionY.value = y; L.positionZ.value = e.z; L.forwardX.value = s; L.forwardY.value = 0; L.forwardZ.value = c; } else { L.setPosition(e.x, y, e.z); L.setOrientation(s, 0, c, 0, 1, 0); } }

	// ---------- карта: эхо и фон
	/** map — объект карты из karty.js или её id */
	setMap(map) {
		const m = typeof map === 'string' ? { id: map } : map || {}, id = LIFE[m.id] ? m.id : m.indoor ? 'angar' : 'stanciya'; if (m.id !== undefined || m.snow !== undefined) this.surf = (m.snow === undefined ? id === 'stanciya' : m.snow > .5) ? 'snow' : id === 'angar' ? 'conc' : 'asph';
		if (id !== this.map) for (const n of ['amb_', 'ir_']) { this.raw.delete(n + this.map + '#0'); this.bufs.delete(n + this.map + '#0'); } this.map = id; this.next = null; this.quiet(.1); if (this.job) { this.need('ir_' + id); this.need('amb_' + id); } this.scene();
	}
	scene() {
		if (!this.x) return; const x = this.x, t = x.currentTime, k = this.map; if (this.irOn !== k) { const b = this.buf(`ir_${k}#0`); if (b) { this.rev.buffer = b; this.irOn = k; } }
		if (this.ambOn !== k) { const b = this.buf(`amb_${k}#0`); if (b) { this.ambOn = k; if (this.amb) for (const s of this.amb) { s[1].gain.setTargetAtTime(0, t, .25); s[0].stop(t + 1.5); } this.amb = [[1, 1], [.83, .6]].map(([r, g]) => { const s = x.createBufferSource(), v = x.createGain(); s.buffer = b; s.loop = true; s.playbackRate.value = r; v.gain.value = 0; v.gain.setTargetAtTime(g * .85, t, .6); s.connect(v); v.connect(this.ambV); s.start(t, R() * b.duration); return [s, v, g]; }); this.ambV.gain.setTargetAtTime(1, t, .3); } }
	}
	/** случайная жизнь карты: чайки, скрип, капли, машины */
	life() {
		if (!this.x || this.x.state !== 'running') return; const t = this.x.currentTime, L = LIFE[this.map]; if (!this.next) this.next = L.map(q => t + 2 + R() * q[1]);
		L.forEach((q, i) => { if (t < this.next[i]) return; this.next[i] = t + q[1] + R() * (q[2] - q[1]); const a = R() * 6.283, d = q[4] + R() * (q[5] - q[4]), e = this._ear; this.raws(q[0], { x: e.x + Math.cos(a) * d, y: 6 + R() * 6, z: e.z + Math.sin(a) * d }, q[3] * (.6 + R() * .5), 'amb', 0, { noOccl: 1 }); });
		if (this.pl && t > this.plT + 1.5) this.quiet(.1); // places() давно не звали: пауза или меню, источники отпустить
		if (this.amb && t > this.lifeT) { this.lifeT = t + 4 + R() * 5; for (const s of this.amb) s[1].gain.setTargetAtTime(s[2] * (.6 + R() * .5), t, 1.8); }
	}

	// ---------- главное
	/**
	 * name — имя звука; p — точка {x,y,z} (боец e тоже годится) или null, если звук свой; k — сила, 1 = естественная.
	 * o (необязательно): { id: оружие для whiz, d: промах пули в метрах, delay: с, rate }
	 */
	play(name, p, k = 1, o) {
		const x = this.x; if (!x || (!this.off && x.state !== 'running') || !(k > 0)) return; p = p || null; const dl = o && o.delay || 0;
		if (GUN[name]) return this.shot(name, p, k, dl);
		if (MIX[name]) { for (const [n, d, g] of MIX[name]) this.raws(n, p, k * g, kindOf(n), d + dl, o); return; }
		if (name === 'boom' || name === 'fuel' || name === 'boom_small' || name === 'flash') return this.boom(name, p, k, dl);
		if (name === 'whiz') { const d = o && o.d !== undefined ? o.d : p ? Math.hypot(p.x - this._ear.x, p.z - this._ear.z) : 1, g = k * clamp(1.25 - d * .22, .25, 1.2); if (!o || !o.id || VB[o.id]) this.raws('crack', p, g, 'crack', dl, { noOccl: 1 }); this.raws('whiz', p, g, 'whiz', dl, { noOccl: 1 }); return; }
		if (name === 'step' || name === 'land' || name === 'shell' || name === 'bounce') name = name === 'land' ? 'land_' + this.surf : name + '_' + this.surf;
		if (name.startsWith('land_')) { this.raws('land', p, k, 'step', dl, o); this.raws(this.fit('step_', name.slice(5)), p, k * 1.5, 'step', dl + .004, o); return; }
		const i = name.indexOf('_'); if (i > 0 && !(this.cnt && this.cnt[name])) { const h = name.slice(0, i + 1); if (h === 'step_' || h === 'hit_' || h === 'shell_' || h === 'bounce_') name = this.fit(h, name.slice(i + 1)); }
		const kd = kindOf(name); this.raws(name, p, k, kd, dl, o); if (kd === 'step' && name.startsWith('step_') && R() < .5) this.raws('cloth', p, k * .8, 'step', dl + .03, o);
	}
	fit(h, m) { const c = this.cnt || {}; if (c[h + m]) return h + m; if (h === 'step_' && (m === 'asphalt' || m === 'ground')) m = 'asph'; if (c[h + m]) return h + m; const q = SAME[m] || 'conc'; return h + q; }
	shot(id, p, k, dl) {
		if (!p) { this.raws(id + '_o', null, k, 'shot', dl, { own: 1 }); this.duck(.22); if (this.autoMech) { if (id === 'kuvalda') this.raws('pump', null, k, 'mech', dl + .30); if (id === 'iceberg') this.raws('bolt_r', null, k, 'mech', dl + .32); } return; }
		const e = this._ear, dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz), src = p.h ? { x: p.x - Math.sin(p.yaw || 0) * .6, y: (p.y || 0) + p.h - .2, z: p.z - Math.cos(p.yaw || 0) * .6 } : p;
		// щелчок пули приходит раньше самого выстрела, если стреляют в нашу сторону
		const v = VB[id]; if (v && p.yaw !== undefined && d > 12) { const fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw), al = dx * fx + dz * fz, miss = Math.abs(dx * fz - dz * fx); if (al > 8 && miss > 2.5 && miss < al * .7) { const t = al / v + miss * Math.sqrt(1 - (C / v) ** 2) / C, u = al - miss * .4; this.raws('crack', { x: p.x + fx * u, y: 1.5, z: p.z + fz * u }, k * .9 / Math.pow(1 + miss / 3, .75), 'crack', dl + t, { dry: 1, d: miss }); } }
		const w = this.occ(src), q = d + w * 14, a = clamp((q - 14) / 9), b = clamp((q - 38) / 16); this.duck(1 - .5 * clamp(1 - d / 45));
		if (a < 1) this.raws(id + '_n', src, k * Math.sqrt(1 - a), 'shot', dl, { w, tail: 1 }); if (a > 0 && b < 1) this.raws(id + '_m', src, k * Math.sqrt(a * (1 - b)), 'shot', dl, { w, tail: 1 }); if (b > 0) this.raws(id + '_f', src, k * 1.3 * Math.sqrt(b), 'shot', dl, { w, tail: 6 });
		if (this.autoMech && d < 14) { if (id === 'kuvalda') this.raws('pump', src, k, 'mech', dl + .3, { w }); if (id === 'iceberg') this.raws('bolt_r', src, k, 'mech', dl + .32, { w }); }
	}
	boom(name, p, k, dl) {
		const e = this._ear, big = name === 'boom' || name === 'fuel', d = p ? Math.hypot(p.x - e.x, p.z - e.z) : 0, w = p ? this.occ(p) : 0, b = clamp((d + w * 12 - (big ? 22 : 18)) / 16), n = name === 'boom' ? 'boom_n' : name, kd = big ? 'boom' : 'bang';
		if (b < 1) this.raws(n, p, k * Math.sqrt(1 - b), kd, dl, { w, tail: 1 }); if (b > 0) this.raws('boom_f', p, k * (big ? 1.4 : name === 'flash' ? .5 : .8) * Math.sqrt(b), kd, dl, { w, rate: big ? 1 : name === 'flash' ? 1.7 : 1.3 }); this.duck(big ? .15 : .3);
		if (name === 'flash') return; // уши после вспышки закладывает deaf()
		const q = clamp(1 - d / (big ? 11 : 6)) * (1 - .6 * w) * (big ? 1 : .6); if (q > .12) { const t = this.x.currentTime + dl + d / C + .05, f = this.ears.frequency, g = this.earG.gain; f.cancelScheduledValues(t); f.setTargetAtTime(FTOP * Math.pow(.035, q), t, .03); f.setTargetAtTime(FTOP, t + .5 + 1.1 * q, .55); g.cancelScheduledValues(t); g.setTargetAtTime(1 - .5 * q, t, .05); g.setTargetAtTime(1, t + .5 + 1.1 * q, .5); this.ring(q * .8, dl + d / C + .08); }
	}
	/** звон в ушах: всегда не больше одного */
	ring(k, dl = 0) { const t = this.x.currentTime, V = this.rg; if (V && V.end > t && !V.cut) { if (V.v * Math.exp((V.t - t) / 1.25) > k) return; this.kill(V, t + dl, .06); } this.rg = this.raws('ring', null, k, 'ui', dl); }
	/**
	 * глухота после вспышки: k 0..1, спадает сама за 1.5-4 с. Можно звать один раз или каждый кадр с убывающим k:
	 * вызов слабее того, что ещё не прошло, ничего не меняет.
	 */
	deaf(k) {
		const x = this.x; if (!x || !(k > .03)) return; k = Math.min(1, k); const t = x.currentTime, D = this.df || (this.df = { k: 0, t0: 0, h: 0, T: 1, call: -9, last: 0 }), u = clamp((t - D.t0 - D.h) / (D.T - D.h)), cur = D.k * (1 - u), fresh = t - D.call > .2 || k > D.last + .08; D.call = t; D.last = k; if (!fresh || k <= cur + .06) return;
		const f = this.dfF.frequency, g = this.dfG.gain, f0 = FTOP * Math.pow(.02, cur), g0 = Math.pow(.26, cur), h = .2 + .6 * k, T = 1.5 + 2.5 * k; D.k = k; D.t0 = t; D.h = h; D.T = T;
		for (const [q, a, b, z] of [[f, f0, FTOP * Math.pow(.02, k), FTOP], [g, g0, Math.pow(.26, k), 1]]) { q.cancelScheduledValues(t); q.setValueAtTime(a, t); q.exponentialRampToValueAtTime(b, t + .03); q.setValueAtTime(b, t + h); q.exponentialRampToValueAtTime(z, t + T); }
		this.ring(k, .02); if (this.rg && !this.rg.cut) { const V = this.rg, n = V.t + T - .9; if (n + .2 < V.end) this.kill(V, n, .22); }
	}

	// ---------- постоянные звуки мест
	/**
	 * L — [{kind: fire|steam|hum|wind, x, y, z, k}] раз в кадр. Играют не больше четырёх ближайших.
	 * Если вызовы прекратились (пауза), всё само стихает за полсекунды.
	 */
	places(L) {
		const x = this.x; if (!x || !this.off && x.state !== 'running') return; const t = x.currentTime; if (t < this.plT) return; this.plT = t + .07;
		if (!this.pl) { this.pl = []; this.plI = new Int32Array(MAXP); this.plS = new Float64Array(MAXP); for (let i = 0; i < MAXP; i++) { const f = x.createBiquadFilter(), g = x.createGain(), pn = x.createPanner(); f.type = 'lowpass'; f.Q.value = .5; g.gain.value = 0; pn.rolloffFactor = 0; pn.panningModel = this.hr > 8 ? 'HRTF' : 'equalpower'; f.connect(g); g.connect(pn); pn.connect(this.plG); this.pl.push({ f, g, pn, s: null, kind: '', x: 0, y: 0, z: 0, k: 0, w: 0, wt: 0, free: 0, use: -1 }); } }
		const P = this.pl, I = this.plI, S = this.plS, e = this._ear, ey = e.y == null ? 1.6 : e.y, m = this.plG.gain; m.cancelScheduledValues(t); m.setTargetAtTime(1, t, .06); m.setTargetAtTime(0, t + .35, .12); // не позовут снова — стихнет само
		let n = 0; for (let i = 0; i < L.length; i++) {
			const p = L[i], q = PLACE[p.kind]; if (!q || !(p.k === undefined || p.k > .01)) continue; let d = Math.hypot(p.x - e.x, (p.y || 0) - ey, p.z - e.z); if (d > q[1] * 14) continue; d /= q[3]; for (const V of P) if (V.s && V.kind === p.kind && this.nearP(V, p)) d *= .8;
			if (n === MAXP && d >= S[n - 1]) continue; let j = n < MAXP ? n++ : n - 1; for (; j > 0 && S[j - 1] > d; j--) { S[j] = S[j - 1]; I[j] = I[j - 1]; } S[j] = d; I[j] = i;
		}
		for (const V of P) V.use = -1;
		for (let j = 0; j < n; j++) { const p = L[I[j]]; for (const V of P) if (V.s && V.use < 0 && V.kind === p.kind && this.nearP(V, p)) { V.use = I[j]; I[j] = -1; break; } }
		for (const V of P) if (V.s && V.use < 0) this.freeP(V, t, .1);
		for (let j = 0; j < n; j++) if (I[j] >= 0) { const b = this.buf(L[I[j]].kind + '_loop#0'); if (!b) continue; for (const V of P) if (!V.s && t >= V.free) { const s = V.s = x.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = L[I[j]].kind === 'hum' ? .995 + R() * .01 : .94 + R() * .12; s.connect(V.f); s.start(t, R() * b.duration); V.kind = L[I[j]].kind; V.use = I[j]; V.wt = 0; V.w = -1; break; } }
		for (const V of P) if (V.use >= 0) {
			const p = L[V.use], q = PLACE[V.kind], y = p.y || 0, d = Math.hypot(p.x - e.x, y - ey, p.z - e.z), k = p.k === undefined ? 1 : Math.min(1.6, p.k), one = V.w < 0;
			if (t >= V.wt) { V.wt = t + .3 + R() * .12; const w = this.occ(p); V.w = one ? w : V.w + (w - V.w) * .7; }
			if (one || V.x !== p.x || V.y !== y || V.z !== p.z) { V.x = p.x; V.y = y; V.z = p.z; const u = V.pn; if (u.positionX) { u.positionX.value = p.x; u.positionY.value = y; u.positionZ.value = p.z; } else u.setPosition(p.x, y, p.z); }
			const fc = Math.min(11500, FTOP / (1 + d * 1.6 * ROOM[this.map].air) * Math.pow(.06, V.w)), v = q[0] * k / (1 + Math.pow(d / q[1], q[2])) * (1 - .6 * V.w); if (one) V.f.frequency.setValueAtTime(fc, t); else V.f.frequency.setTargetAtTime(fc, t, .12); V.g.gain.setTargetAtTime(v, t, one ? .2 : .1);
		}
	}
	nearP(V, p) { const a = V.x - p.x, b = V.y - (p.y || 0), c = V.z - p.z; return a * a + b * b + c * c < 4; }
	freeP(V, t, T) { V.g.gain.cancelScheduledValues(t); V.g.gain.setTargetAtTime(0, t, T); V.s.stop(t + T * 7); V.s = null; V.free = t + T * 7 + .02; }
	quiet(T) { if (!this.x || !this.pl) return; for (const V of this.pl) if (V.s) this.freeP(V, this.x.currentTime, T); }

	/** приглушить фон на время стрельбы */
	duck(v) { const g = this.ambG.gain, t = this.x.currentTime; if (v > .98 || (this.dk && t < this.dk[0] && v >= this.dk[1])) return; this.dk = [t + .12, v]; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, .025); g.setTargetAtTime(1, t + .45, .8); }
	occ(p) { if (!this.occl) return 0; const v = +this.occl(p); return v > 0 ? Math.min(1, v) : 0; }
	/** один голос: источник, сила, глушение, сторона, эхо */
	raws(n, p, k, kd, dl = 0, o) {
		const x = this.x, q = K[kd], e = this._ear, now = x.currentTime; let v = k * (.93 + R() * .14), d = 0, w = 0, py = 0, fc = FTOP, pri = q[3]; const rm = ROOM[this.map];
		if (p) { py = (p.y || 0) + (p.h ? p.h * .5 : 0); const ey = e.y == null ? 1.6 : e.y; d = Math.hypot(p.x - e.x, py - ey, p.z - e.z); w = o && o.w !== undefined ? o.w : o && o.noOccl ? 0 : this.occ(p); v *= q[0] / (1 + Math.pow((o && o.dry ? 0 : d) / q[1], q[2])) * (1 - .62 * w); if (v * (kd === 'shot' || kd === 'boom' ? 1 : 1.6) < .012) return; fc = FTOP / (1 + d * rm.air) * Math.pow(.045, w); if (d > 1) dl += o && o.dry ? 0 : d / C; } else pri += 2;
		const b = this.pick(n); if (!b) return; if (!this.room(pri + Math.min(1, v), now, o && o.own ? n : null)) return;
		const s = x.createBufferSource(), g = x.createGain(), t = now + dl, out0 = n === 'ring' ? this.main : kd === 'ui' ? this.ui : this.dry; s.buffer = b; s.playbackRate.value = (o && o.rate || 1) * (kd === 'ui' ? 1 : .975 + R() * .05); g.gain.value = v; if (o && (o.own || o.tail) && rm.tail < 1) g.gain.setTargetAtTime(v * rm.tail, t + (kd === 'shot' ? .045 * (o.tail || 1) : .22), kd === 'shot' ? .035 * (o.tail || 1) : .16); s.connect(g); let out = g, pre = g, pn = null, wet = q[4]; // pre — точка перед панорамой: эхо приходит со всех сторон
		if (p) { if (fc < 17000) { const f = x.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .5; f.frequency.value = fc; out.connect(f); out = pre = f; } wet *= .35 + .65 * Math.min(1, d / 28) + w * .5; if (d > .4) { pn = x.createPanner(); pn.rolloffFactor = 0; pn.panningModel = this.nh < this.hr && kd !== 'amb' && kd !== 'shell' ? 'HRTF' : 'equalpower'; if (pn.positionX) { pn.positionX.value = p.x; pn.positionY.value = py; pn.positionZ.value = p.z; } else pn.setPosition(p.x, py, p.z); out.connect(pn); out = pn; } } else wet *= kd === 'shot' ? .62 : 1;
		out.connect(out0); if (wet && kd !== 'ui') { const r = x.createGain(); r.gain.value = wet; pre.connect(r); r.connect(this.revIn); }
		const V = { s, g, v, pri: pri + Math.min(1, v), end: t + b.duration / s.playbackRate.value, t, n, h: pn && pn.panningModel === 'HRTF' }; this.vs.push(V); s.onended = () => { const i = this.vs.indexOf(V); if (i >= 0) this.vs.splice(i, 1); g.disconnect(); out.disconnect(); }; s.start(t); return V;
	}
	/** место для голоса: не больше MAXV; лишним становится наименее важный. Старые хвосты своей очереди гаснут */
	room(pri, t, own) {
		const L = this.vs; this.nh = 0; let lo = null, c = 0; for (let i = L.length - 1; i >= 0; i--) { const V = L[i]; if (V.end < t) { L.splice(i, 1); continue; } if (V.h) this.nh++; if (own && V.n === own && !V.cut && ++c >= 3) this.kill(V, t, .05); if (!lo || V.pri - (V.t < t - .3 ? 2 : 0) < lo.pri - (lo.t < t - .3 ? 2 : 0)) lo = V; }
		if (L.length < MAXV) return true; if (!lo || lo.pri - (lo.t < t - .3 ? 2 : 0) > pri) return false; this.kill(lo, t, .008); L.splice(L.indexOf(lo), 1); return true;
	}
	kill(V, t, T) { V.cut = 1; const g = V.g.gain, q = Math.max(t, V.t); g.cancelScheduledValues(q); V.end = Math.min(V.end, Math.max(t, V.t) + T * 6); g.setTargetAtTime(0, q, T); try { V.s.stop(V.end); } catch (e) { /* уже остановлен */ } }
	genStart() { if (!this.x || this.genS) return; const b = this.buf('gen_loop#0'); if (!b) return; const s = this.genS = this.x.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = .8; s.connect(this.genG); s.start(); }
	/** генератор: k — слышимость 0..1, own — насколько раскручен, p — где стоит (необязательно) */
	gen(k, own, p) { if (!this.x) return; const t = this.x.currentTime; this.genG.gain.setTargetAtTime(1.5 * k, t, .2); if (this.genS) this.genS.playbackRate.setTargetAtTime(own ? .96 + .22 * own : .8, t, .4); if (p && this.genP.positionX) { if (!this.gp) { this.gp = 1; this.genG.disconnect(); this.genG.connect(this.genP); this.genP.connect(this.dry); } this.genP.positionX.value = p.x; this.genP.positionY.value = 1; this.genP.positionZ.value = p.z; } }
}
export { dsp };
