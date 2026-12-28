// «Полярка 2»: четыре свои карты. Чистые данные, без three.
// Описана половина поля, вторая получается отражением или поворотом: силы команд равны, мелочи разные.
// hide:true — коробка только для столкновений, пуль и теней, рисует её dekor.js.
const O = v => Math.round(v * 1000) / 1000;
const CL = 6.06, CW = 2.44, CH = 2.59; // морской контейнер
class Side {
	/** sx, sz: знак осей (−1 = зеркало), i: номер половины */
	constructor(m, sx, sz, i) { Object.assign(this, { m, sx, sz, i }); }
	pick(a, b) { return this.i ? b : a; }
	raw(list, x0, x1, z0, z1, y0, y1, m, tint, o) { const { sx, sz } = this, b = { x0: O(Math.min(x0 * sx, x1 * sx)), x1: O(Math.max(x0 * sx, x1 * sx)), y0: O(y0), y1: O(y1), z0: O(Math.min(z0 * sz, z1 * sz)), z1: O(Math.max(z0 * sz, z1 * sz)), m, tint, ...o }; list.push(b); return b; }
	/** коробка по краям */
	box(x0, x1, z0, z1, y0, y1, m, tint, o) { return this.raw(this.m.boxes, x0, x1, z0, z1, y0, y1, m, tint, o); }
	/** коробка по центру: x, z, ширина, глубина, высота */
	b(x, z, w, d, h, m, tint, y0 = 0, o) { return this.box(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y0, y0 + h, m, tint, o); }
	/** только тень и свет */
	ghost(x0, x1, z0, z1, y0, y1, m, tint) { return this.raw(this.m.ghosts, x0, x1, z0, z1, y0, y1, m, tint); }
	/** заметка для dekor.js; ry: поворот, лицо предмета = +Z */
	dec(kind, x, z, o = {}) { const { sx, sz } = this, r = o.ry || 0; this.m.decor.push({ kind, ...o, x: O(x * sx), z: O(z * sz), ry: O(Math.atan2(sx * Math.sin(r), sz * Math.cos(r))), side: this.i }); }
	prop(kind, x, z, y = 0, ry = 0) { this.m.props.push({ kind, x: O(x * this.sx), y: O(y), z: O(z * this.sz), ry }); }
	lamp(x, y, z, color, power, r = .15) { this.m.lamps.push({ x: O(x * this.sx), y, z: O(z * this.sz), color, power, r }); }
	/** контейнер вдоль оси ax; open: сквозной проход внутри */
	cont(x, z, ax, tint, { y = 0, open = false, len = CL } = {}) {
		const L = len / 2, W = CW / 2, t = .07, b = (l0, l1, w0, w1, y0, y1, mm = 'corr', tt = tint) => ax === 'x' ? this.box(x + l0, x + l1, z + w0, z + w1, y + y0, y + y1, mm, tt) : this.box(x + w0, x + w1, z + l0, z + l1, y + y0, y + y1, mm, tt);
		if (!open) b(-L, L, -W, W, 0, CH); else { b(-L, L, -W + t, W - t, 0, .15, 'wood', '#8a7358'); b(-L, L, -W, -W + t, 0, CH - t); b(-L, L, W - t, W, 0, CH - t); b(-L, L, -W, W, CH - t, CH); }
		this.dec('cont', x, z, { y, ax, len, tint, open });
	}
	/** домик из тонких стен. op: [сторона 'n s w e', центр вдоль стены, ширина, 'door'|'win'|'gate'|'gap', низ, верх] */
	house(x0, x1, z0, z1, { h = 2.7, y = 0, m = 'corr', tint = '#fff', t = .2, op = [], roof = .3, rt = .24, rm = m, rtint = tint, floor = 'wood', ftint = '#8d7a64', style = 'hut', walls = 'nswe' } = {}) {
		for (const s of walls) {
			const al = s === 'n' || s === 's', a0 = al ? x0 : z0 + (walls.includes('n') ? t : 0), a1 = al ? x1 : z1 - (walls.includes('s') ? t : 0), c0 = s === 'n' ? z0 : s === 's' ? z1 - t : s === 'w' ? x0 : x1 - t, W = (p, q, u, v) => { if (q - p > .005 && v - u > .005) al ? this.box(p, q, c0, c0 + t, y + u, y + v, m, tint) : this.box(c0, c0 + t, p, q, y + u, y + v, m, tint); };
			let p = a0; for (const [, at, w, type, lo = type === 'win' ? 1 : 0, hi = type === 'win' ? 2.05 : 2.15] of op.filter(o => o[0] === s).sort((a, b) => a[1] - b[1])) {
				const q = at - w / 2; W(p, q, 0, h); if (lo) W(q, q + w, 0, lo); if (hi < h) W(q, q + w, hi, h); p = q + w;
				const nx = s === 'w' ? -1 : s === 'e' ? 1 : 0, nz = s === 'n' ? -1 : s === 's' ? 1 : 0, X = al ? at : c0 + t / 2, Z = al ? c0 + t / 2 : at; this.dec('op', X, Z, { type, w, y0: y + lo, y1: y + hi, t, style, tint, ry: Math.atan2(nx, nz) });
			} W(p, a1, 0, h);
		}
		if (floor) this.box(x0 + t, x1 - t, z0 + t, z1 - t, y, y + .1, floor, ftint);
		if (roof !== null) this.box(x0 - roof, x1 + roof, z0 - roof, z1 + roof, y + h, y + h + rt, rm, rtint);
		this.dec('bld', (x0 + x1) / 2, (z0 + z1) / 2, { w: x1 - x0, d: z1 - z0, y, h, style, tint, roof, rt });
	}
	/** ступени: от (x,z) подъём по направлению dir ('x','-x','z','-z'), ширина w */
	steps(x, z, dir, w, n, rise, run, m, tint, y0 = 0, solid = true) { for (let i = 0; i < n; i++) { const k = dir[0] === '-' ? -1 : 1, a = i * run * k, b = (i + 1) * run * k, u0 = solid ? y0 : y0 + rise * i, u1 = y0 + rise * (i + 1); dir.endsWith('x') ? this.box(x + a, x + b, z - w / 2, z + w / 2, u0, u1, m, tint) : this.box(x - w / 2, x + w / 2, z + a, z + b, u0, u1, m, tint); } }
	/** столб и фонарь: тонкая преграда */
	post(kind, x, z, o) { this.b(x, z, .22, .22, 4.2, kind === 'pole' ? 'wood' : 'steel', '#8d9499', 0, { hide: true }); this.dec(kind, x, z, o); }
	/** деревянный ящик */
	crate(x, z, w, h, d = w, y = 0, tint = '#c9a873') { this.b(x, z, w, d, h, 'wood', tint, y); this.dec('crate', x, z, { y, w, d, h }); }
	/** бетонный блок-отбойник вдоль оси */
	block(x, z, ax, len = 3, h = .95) { ax === 'x' ? this.b(x, z, len, .55, h, 'conc', '#ffffff') : this.b(x, z, .55, len, h, 'conc', '#ffffff'); this.dec('block', x, z, { ax, len, h }); }
	/** мешки с песком */
	sand(x, z, ax, len = 2.4, h = 1.05) { ax === 'x' ? this.b(x, z, len, .7, h, 'sand', '#ffffff', 0, { hide: true }) : this.b(x, z, .7, len, h, 'sand', '#ffffff', 0, { hide: true }); this.dec('sand', x, z, { ax, len, h }); }
	/** легковая машина: кузов и кабина; ry: куда смотрит нос (0 = +Z, π/2 = +X) */
	car(x, z, ax, paint, { flip = false, type = 'sedan' } = {}) {
		const v = type === 'van', L = v ? 5.2 : 4.4, w = v ? 2 : 1.76, f = flip ? -1 : 1, B = (l0, l1, hw, y0, y1) => { if (f < 0) [l0, l1] = [-l1, -l0]; ax === 'x' ? this.box(x + l0, x + l1, z - hw, z + hw, y0, y1, 'steel', paint, { hide: true }) : this.box(x - hw, x + hw, z + l0, z + l1, y0, y1, 'steel', paint, { hide: true }); };
		if (v) { B(-L / 2, L / 2, w / 2, .3, 1.05); B(-L / 2, L / 2 - 1.05, w / 2, 1.05, 2.25); } else { B(-L / 2, L / 2, w / 2, .25, .92); B(-1.75, .85, w / 2 - .12, .92, 1.46); }
		this.dec('car', x, z, { type, paint, ry: (ax === 'x' ? Math.PI / 2 : 0) + (flip ? Math.PI : 0) });
	}
	// ---- живые источники (рисует effekt.js) и предметы к ним. Все новые коробки hide:true, чтобы не сдвинуть раскладку света
	/** источник: dx, dz отражаются вместе с половиной */
	fx(kind, x, z, o = {}) { const q = { kind, x: O(x * this.sx), z: O(z * this.sz), ...o }; if (o.dx) q.dx = O(o.dx * this.sx); if (o.dz) q.dz = O(o.dz * this.sz); this.m.fx.push(q); }
	/** горящая бочка с дровами; ry: где лежат дрова (0 = +X) */
	fbar(x, z, ry = 0, s = 1.05) { this.b(x, z, .6, .6, .9, 'steel', '#6d3d25', 0, { hide: true }); this.dec('firebarrel', x, z, { ry }); this.fx('fire', x, z, { y: .62, s, light: 1 }); }
	/** сгоревшая легковая: тлеет мотор, над ней чёрный дым; s: высота пламени, 0 = только дым */
	wreck(x, z, ax, flip, s = .5) { const f = flip ? -1 : 1, B = (l0, l1, hw, y0, y1) => { if (f < 0) [l0, l1] = [-l1, -l0]; const o = { hide: true }; ax === 'x' ? this.box(x + l0, x + l1, z - hw, z + hw, y0, y1, 'steel', '#5a3a28', o) : this.box(x - hw, x + hw, z + l0, z + l1, y0, y1, 'steel', '#5a3a28', o); };
		B(-2.2, 2.2, .88, .12, .9); B(-1.75, .85, .7, .9, 1.4); this.dec('burnt', x, z, { ry: (ax === 'x' ? Math.PI / 2 : 0) + (flip ? Math.PI : 0) }); const X = ax === 'x' ? x + f * 1.55 : x, Z = ax === 'x' ? z : z + f * 1.55; if (s) this.fx('fire', X, Z, { y: .9, s, light: .55 }); this.fx('chimney', ax === 'x' ? x + f * .6 : x, ax === 'x' ? z : z + f * .6, { y: 1.3, s: .9, k: .9 }); }
	/** тлеющий мусорный бак */
	trash(x, z, ry = 0) { this.b(x, z, 1.3, 1, 1.15, 'steel', '#3f6b4b', 0, { hide: true }); this.dec('trash', x, z, { ry, tint: '#3f6b4b' }); this.fx('chimney', x, z, { y: 1, s: .45, k: .55 }); }
	/** искрящий щиток на стене; y: середина */
	spark(x, z, y, ry, every) { this.dec('sparkbox', x, z, { y, ry }); this.fx('sparks', x + Math.sin(ry) * .26 + Math.cos(ry) * .08, z + Math.cos(ry) * .26 - Math.sin(ry) * .08, { y: O(y - 1.05), every }); }
	/** люк с паром */
	hatch(x, z, s = .8) { this.dec('hatch', x, z, { ry: x }); this.fx('steam', x, z, { y: .05, dx: .1, dy: 1, dz: 0, s }); }
	mist(x, z, r, h, d) { this.fx('mist', x, z, { r, h, d }); }
}
/** halfB, onceB: добавка в самом конце, чтобы старые предметы не поменяли случайный вид */
function make(o, rot, half, once, halfB, onceB) {
	const m = { fx: [], ghosts: [], boxes: [], lamps: [], props: [], decor: [], paths: [], snow: 0, fall: 0, wind: 0, indoor: false, ...o };
	half(new Side(m, 1, 1, 0)); half(new Side(m, -1, rot ? -1 : 1, 1)); once(new Side(m, 1, 1, 0));
	m.sites.forEach((s, i) => { m.boxes.push({ x0: O(s.x - .85), x1: O(s.x + .85), y0: 0, y1: 2.1, z0: O(s.z - .85), z1: O(s.z + .85), m: 'gen', tint: '#ffffff', hide: true }); m.decor.push({ kind: 'gen', x: s.x, z: s.z, ry: 0, i }); });
	if (halfB) { halfB(new Side(m, 1, 1, 0)); halfB(new Side(m, -1, rot ? -1 : 1, 1)); } if (onceB) onceB(new Side(m, 1, 1, 0));
	return m;
}
const team = (x, z = 0, dz = 2.7) => [-1, 1].map(s => [0, 1, 2, 3].map(i => ({ x: O(s * (x - (i % 2) * 1.5)), z: O(z + (i - 1.5) * dz) })));

// ================= 1. СТАНЦИЯ: полярная станция, закат =================
const RED = '#a5402c', ORG = '#c9702b', TEAL = '#3f6f74', BLU = '#3c5a78', YEL = '#c79a35', GRY = '#8b929a', WHT = '#c9ccc8', GRN = '#4e6b4c';
const stanciya = make({
	id: 'stanciya', name: 'Станция', note: 'Снег, закат, длинные прострелы', HX: 30, HZ: 22.5,
	sites: [{ x: 0, z: -14.5, name: 'север' }, { x: 0, z: 14.5, name: 'юг' }], spawns: team(27),
	vias: [[-17, -7.6], [17, 7.6], [-20.2, -16.9], [20.2, 16.9], [0, -4.2], [0, 4.2], [-18.4, 8], [18.4, -8], [-3.6, 0], [3.6, 0]],
	sun: { dir: [-.80, .235, .55], color: [7.2, 3.5, 1.45], soft: .02 }, sky: { top: [.13, .22, .46], hor: [.86, .52, .42], gnd: [.3, .3, .38] },
	fog: { color: '#b9a3ab', d: .009, vol: .0055, hk: .28, amt: .5, ray: 1 }, exposure: 1.0, snow: 1, fall: .35, wind: .5, ground: { a: 'snow', b: 'snowt' },
	paths: [[[-27, -6], [-20, -8.4], [-12, -11.5], [0, -14]], [[27, 6], [20, 8.4], [12, 11.5], [0, 14]], [[-26, 7], [-18, 9], [-8, 11], [0, 14]], [[26, -7], [18, -9], [8, -11], [0, -14]], [[-18, 0], [0, 2.8], [18, 0]], [[0, -14], [1, -5], [3, 0], [-1, 5], [0, 14]]]
}, true, S => {
	// вагончики: А длинный с перегородкой, Б короткий; входят и выходят на разные стороны
	S.house(-15.2, -5.2, -8.4, -3.4, { m: 'corr', tint: S.pick(RED, BLU), rtint: '#9aa0a6', op: [['w', -6.9, 1.7, 'door'], ['n', -7.2, 1.8, 'door'], ['n', -12.4, 1.8, 'win'], ['s', -12.6, 1.8, 'win'], ['s', -8, 1.8, 'win'], ['e', -4.7, 1.7, 'win']] });
	S.box(-10.4, -10.28, -8.2, -6.9, .1, 2.7, 'wood', '#b9a483'); S.box(-10.4, -10.28, -5.1, -3.6, .1, 2.7, 'wood', '#b9a483');
	S.b(-13.6, -4.05, 2, .8, .75, 'wood', '#a98a5e', .1, { hide: true }); S.dec('table', -13.6, -4.05, { y: .1, w: 2, d: .8, ry: Math.PI }); S.b(-5.95, -7.6, .9, 1.1, 1.75, 'steel', '#7d8a86', .1, { hide: true }); S.dec('locker', -5.95, -7.6, { y: .1, w: 1.1, d: .9, h: 1.75, ry: -Math.PI / 2 });
	S.b(-9.55, -4.1, .7, .7, .85, 'steel', '#3a3532', .1, { hide: true }); S.dec('stove', -9.55, -4.1, { y: .1, top: 2.95, ry: Math.PI });
	S.house(6, 14.2, -8.2, -3.6, { m: 'corr', tint: S.pick(TEAL, ORG), rtint: '#9aa0a6', op: [['e', -5, 1.7, 'door'], ['w', -6.6, 1.7, 'door'], ['n', 11.2, 2, 'win'], ['s', 9.2, 2, 'win']] });
	S.b(12.3, -7.55, 2, .9, .55, 'wood', '#8f7a5c', .1, { hide: true }); S.dec('bunk', 12.3, -7.55, { y: .1, w: 2, d: .9 }); S.b(7.4, -4.25, 1.2, .8, 1.05, 'wood', '#a98a5e', .1, { hide: true }); S.dec('radio', 7.4, -4.25, { y: .1, w: 1.2, d: .8, h: 1.05, ry: Math.PI });
	// старт закрыт бетонной стеной
	S.b(-21.4, 0, .5, 10.6, 3, 'conc', '#ffffff'); S.dec('slabs', -21.4, 0, { ax: 'z', len: 10.6, h: 3, t: .5 }); S.block(-19.9, 5.9, 'x', 2.6); S.block(-23.4, -6.6, 'x', 2.4);
	S.cont(-17.6, -13.1, 'z', S.pick(BLU, RED), {}); S.cont(16.2, -13.3, 'z', S.pick(YEL, GRN), { open: true });
	S.cont(-9.6, -17.4, 'x', S.pick(ORG, TEAL), { open: true }); S.cont(9.4, -17.8, 'x', S.pick(GRY, BLU));
	S.block(.4, -8.2, 'x', 3.4, 1.05); S.crate(-5.9, -11.7, 1.4, 1.4); S.crate(-7.1, -11.5, 1, .8); S.crate(6.2, -12.6, 1.5, 1.45); S.crate(6.4, -11.3, 1, .8);
	S.sand(0, -19.8, 'x', 3.4); S.crate(-23.6, -10.2, 1.8, 1.4); S.crate(-22.2, -10, 1, .8); S.crate(20.4, -9, 1.5, 1.2); S.crate(24.4, -12, 1.8, 1.4); S.crate(24.6, -13.5, 1.1, .8);
	// помост: 1.4 м, ступени с востока, перила-мешки
	S.box(-27, -19.4, -21.6, -17.8, 0, 1.4, 'conc', '#d9d9d6'); S.steps(-17.6, -19.7, '-x', 3.4, 4, .28, .45, 'conc', '#d9d9d6'); S.dec('deck', -23.2, -19.7, { w: 7.6, d: 3.8, h: 1.4, ry: Math.PI });
	S.b(-22.2, -18.15, 2.6, .6, .9, 'sand', '#fff', 1.4, { hide: true }); S.dec('sand', -22.2, -18.15, { y: 1.4, ax: 'x', len: 2.6, h: .9 }); S.crate(-25.8, -20.6, 1.2, 1, 1.2, 1.4);
	S.dec('tank', -26.6, -14.6, { r: 1.05, len: 3.6, ry: 0 }); S.b(-26.6, -14.6, 2.1, 3.6, 2.35, 'steel', '#b9b4a4', 0, { hide: true });
	S.block(-13.4, 1.2, 'x', 2.6, 1.05); S.crate(-6.3, -.9, 1.3, 1.25); S.crate(-5.9, .4, .9, .75);
	// теплотрасса на опорах над проходом
	for (const x of [-19.2, -4.4, 5.2]) S.b(x, -2.6 + 0, .3, .5, 3.15, 'conc', '#cfcfca');
	S.box(-20.2, 5.9, -2.98, -2.22, 3.15, 3.55, 'steel', '#a9aca8', { hide: true }); S.dec('pipes', -7.15, -2.6, { ax: 'x', len: 26.1, y: 3.35, posts: [-19.2, -4.4, 5.2].map(v => v + 7.15) });
	S.dec('snowcat', 24.6, -18.2, { ry: -1.57 }); S.box(22.1, 27.1, -19.4, -17, .35, 1.35, 'steel', ORG, { hide: true }); S.box(24.2, 27, -19.25, -17.15, 1.35, 2.35, 'steel', ORG, { hide: true });
	S.post('pole', -21.9, -7.4, { h: 6, wire: [-15.2, -8.4, 2.9] }); S.post('pole', 3.4, -21.7, { h: 6, wire: [6.4, -18.9, 2.6] }); S.post('pole', 18.6, -3.1, { h: 6, wire: [14.2, -4, 2.9] });
	S.lamp(-21.9, 5.7, -6.7, [1, .74, .42], 16); S.lamp(3.4, 5.7, -21, [1, .74, .42], 16); S.lamp(18.6, 5.7, -3.8, [1, .74, .42], 16);
	S.lamp(-12.8, 2.45, -5.8, [1, .72, .42], 5); S.lamp(-7.8, 2.45, -5.8, [1, .72, .42], 5); S.lamp(10, 2.45, -5.9, [1, .72, .42], 6); S.dec('bulb', -12.8, -5.8, { y: 2.45 }); S.dec('bulb', -7.8, -5.8, { y: 2.45 }); S.dec('bulb', 10, -5.9, { y: 2.45 });
	S.prop('barrel', -16.4, -8.9); S.prop('fuel', -15.7, -9.6); S.prop('barrel', 14.9, -9.1); S.prop('crate', 21.8, -8.6, 0, .3); S.prop('can', -20.6, -8.2); S.prop('fuel', 12.8, -19.8); S.prop('pallet', -4.6, -20.6, 0, .4); S.prop('tyre', 20.8, -16.4); S.prop('can', 4, -11.6);
	S.dec('drift', -17.6, -9.7, { w: 3.2, d: 1.2, h: .35 }); S.dec('ladder', -5.1, -4.2, { h: 2.9, ry: Math.PI / 2 }); S.dec('dish', 12.4, -4.6, { y: 2.94, s: .8, ry: 1 }); S.dec('vent', 8, -6.8, { y: 2.94 }); S.dec('ac', -9.9, -8.4, { y: 1.5, ry: Math.PI }); S.dec('elbox', 14.2, -7, { y: 1.3, ry: Math.PI / 2 }); S.dec('ext', -15.2, -5.5, { y: .9, ry: -Math.PI / 2 }); S.dec('drums', -27.6, -10.4, {});
	S.b(-27.6, -10.4, 1.3, 1.3, .9, 'steel', '#5d6b52', 0, { hide: true });
	S.dec('fence', 0, -22.5, { len: 60, h: 3.2, ry: 0, style: 'station' }); S.dec('fence', -30, 0, { len: 45, h: 3.2, ry: Math.PI / 2, style: 'station' });
	S.box(-31, 31, -23.2, -22.5, 0, 3.2, 'conc', '#d5d8dc'); S.box(-30.7, -30, -22.5, 22.5, 0, 3.2, 'conc', '#d5d8dc');
}, S => {
	S.b(0, 0, 3.4, 3.4, .42, 'conc', '#ffffff'); S.b(0, 0, 1.5, 1.1, 2, 'steel', '#8d9a94', .42, { hide: true }); S.dec('cabinet', 0, 0, { y: .42, w: 1.5, d: 1.1, h: 2 });
	for (const x of [-1.3, 1.3]) for (const z of [-1.3, 1.3]) S.b(x, z, .28, .28, 3.4, 'steel', '#b8452f', .42, { hide: true }); S.dec('mast', 0, 0, { y: .42, h: 27, w: 2.6 });
	S.ghost(-.5, .5, -.5, .5, 9, 27, 'steel', '#b8452f'); S.dec('far', 0, 0, { set: 'polar' }); S.dec('radome', -44, -31, { r: 6 }); S.dec('turbine', 43, -40, { h: 26, ry: .6 }); S.dec('turbine', 52, -22, { h: 26, ry: .6 }); S.dec('farhut', -40, 12, { w: 14, d: 7, h: 5, tint: ORG }); S.dec('farhut', 41, 14, { w: 9, d: 16, h: 6, tint: BLU });
	S.dec('tankv', 40, -8, { r: 4.5, h: 7 }); S.dec('tankv', 40, 2.6, { r: 4.5, h: 7 }); S.dec('wind', -9, -21.8, { h: 5 });
}, S => {
	S.fbar(-12.4, -13.9, 2.4); S.wreck(17.4, -20.9, 'x', true);
	S.fx('chimney', -9.55, -3.98, { y: 3.95, s: .5, k: .3 }); // печь в длинном вагончике
	S.fx('steam', 1.4, -2.4, { y: 3.3, dx: .15, dy: -.35, dz: 1, s: .7 }); S.dec('leak', 1.4, -2.6, { y: 3.35 }); S.fx('steam', 8, -6.8, { y: 4, dx: .1, dy: 1, dz: 0, s: .5 }); S.hatch(-15.6, -.6, .7);
	S.spark(-14.5, -8.41, 1.75, Math.PI, 5); S.dec('scorch', 22.4, -5.2, { r: 1.5 }); S.dec('scorch', -9.2, -10.4, { r: 1.1 });
	S.mist(-22.5, -13.6, 7, .8, .3); S.mist(13, -14.5, 6.5, .7, .25); S.mist(-3, -20, 5.5, .7, .3); S.mist(24.5, -7, 5.5, .7, .25);
}, S => {
	S.dec('flue', -43, 12, { y: 5.9, h: 1.7, r: .16 }); S.fx('chimney', -43, 12, { y: 7.7, s: 1.2, k: .2 }); S.dec('flue', 41, 9.5, { y: 6.9, h: 1.7, r: .16 }); S.fx('chimney', 41, 9.5, { y: 8.7, s: 1.2, k: .3 });
});

// ================= 2. ПОРТ: пасмурно, туман, мокрый асфальт =================
const cT = ['#8f3b2c', '#2f5573', '#46705c', '#b5762c', '#7d8386', '#6b4a5e', '#a9a294', '#2f4b4a'];
const port = make({
	id: 'port', name: 'Порт', note: 'Туман и лабиринт контейнеров', HX: 32, HZ: 22,
	sites: [{ x: 0, z: -12.6, name: 'причал' }, { x: 0, z: 15.4, name: 'склад' }], spawns: team(29.4),
	vias: [[-20, -18.4], [20, -18.4], [-17.5, 0], [17.5, 0], [-5.4, .5], [5.4, .5], [-16, 18.4], [16, 18.4], [-12, 9], [12, 9]],
	sun: { dir: [.35, .85, .4], color: [.42, .44, .47], soft: .5 }, sky: { top: [.62, .66, .72], hor: [.5, .54, .6], gnd: [.14, .15, .17] },
	fog: { color: '#8d969e', d: .017, vol: .013, hk: .14, amt: .8, ray: .35 }, exposure: 1.4, snow: .25, fall: .2, wind: .3, ground: { a: 'asph', b: 'snowt' },
	paths: [[[-31, -9.8], [31, -9.8]], [[-31, 9.6], [31, 9.6]], [[-27, 9], [-27, -9]], [[27, 9], [27, -9]], [[-7, 9], [-6.8, -9]], [[7, 9], [6.8, -9]]]
}, false, S => {
	const s = S.i;
	// старт: два яруса, между ними щель в открытый контейнер
	S.cont(24, 4.95, 'z', cT[s ? 1 : 0]); S.cont(24, 4.95, 'z', cT[s ? 6 : 2], { y: CH }); S.cont(24, -4.95, 'z', cT[s ? 3 : 4]); S.cont(24, -4.95, 'z', cT[s ? 0 : 1], { y: CH });
	S.cont(17.6, 0, 'z', cT[s ? 2 : 3], { open: true }); S.block(20.6, 6.6, 'z', 2.6);
	// север: длинный сквозной контейнер вдоль причала
	S.cont(16, -14.6, 'x', cT[s ? 4 : 1], { open: true, len: 12.19 }); S.cont(12.2, -5.9, 'x', cT[s ? 0 : 2]); S.cont(12.2, -5.9, 'x', cT[s ? 2 : 6], { y: CH }); S.cont(11.6, 4.2, 'x', cT[s ? 5 : 0]);
	S.crate(8.2, -9.2, 1.3, 1.1); S.crate(17.5, -9.3, 1.5, 1.2); S.crate(18.8, -9.1, 1, .8); S.crate(10.4, 1.9, 1.2, 1.1);
	S.dec('spool', 10.6, -19.2, { r: .85, w: 1, ry: 0 }); S.b(10.6, -19.2, 1.5, 1, 1.6, 'wood', '#a98a5e', 0, { hide: true }); S.dec('bigbags', 23.6, -18.4, { nx: 2, nz: 2, h: 1.05 }); S.b(23.6, -18.4, 2, 2, 1.05, 'sand', '#d8d6cc', 0, { hide: true });
	S.block(5.2, -20, 'x', 2.6); S.block(29, -9.2, 'x', 2.6); S.crate(29.8, 11.6, 1.6, 1.3);
	// портальный кран: четыре ноги, тележки, стяжки
	for (const z of [-17.4, -7.8]) { S.b(5.7, z, .75, .75, 9.6, 'steel', '#c79a35', .95, { hide: true }); S.b(5.7, z, 2.5, .85, .95, 'steel', '#4a4f52', 0, { hide: true }); }
	S.ghost(5.4, 6, -17.4, -7.8, 9.4, 10.4, 'steel', '#c79a35');
	// центр: туннель из контейнеров
	S.cont(2.5, .4, 'z', cT[s ? 7 : 4]); S.cont(2.5, .4, 'z', cT[s ? 0 : 3], { y: CH }); S.block(4.9, 6.2, 'x', 2.6);
	// навес: колонны, боковые стены с воротами, рампа со ступенями
	S.b(4.4, 10.8, .36, .36, 5.2, 'steel', '#5d6a72'); S.b(12.8, 10.8, .36, .36, 5.2, 'steel', '#5d6a72'); S.dec('column', 4.4, 10.8, { h: 5.2, w: .36 }); S.dec('column', 12.8, 10.8, { h: 5.2, w: .36 });
	S.house(4, 13, 14, 22, { h: 5.2, m: 'brick', tint: '#ffffff', t: .3, floor: null, roof: null, walls: 'e', style: 'shed', op: [['e', 17.6, 2.4, 'gate', 0, 2.6]] });
	S.box(4.6, 9.6, 19.7, 22, 0, 1.08, 'conc', '#ffffff'); S.steps(11.2, 20.85, '-x', 2.3, 4, .27, .4, 'conc', '#ffffff'); S.dec('ramp', 7.1, 20.85, { w: 5, d: 2.3, h: 1.08, ry: Math.PI });
	S.crate(6.2, 21, 1.2, .9, 1.2, 1.08); S.dec('pallets', 9.4, 16, { nx: 1, nz: 2, h: 1.5, load: s ? 'sack' : 'box' }); S.b(9.4, 16, 1.2, 2.2, 1.5, 'wood', '#b89c72', 0, { hide: true });
	S.dec('pallets', 6.6, 11.8, { nx: 2, nz: 1, h: 1.1, load: s ? 'box' : 'sack' }); S.b(6.6, 11.8, 2.3, 1, 1.1, 'wood', '#b89c72', 0, { hide: true });
	S.cont(21.4, 14.6, 'x', cT[s ? 3 : 7], { len: 12.19 }); S.crate(17.6, 19.4, 1.4, 1.2); S.crate(24.2, 21, 1.5, 1.3);
	S.block(15, 9.1, 'z', 2.2); S.crate(20.4, 10.6, 1.2, 1.1); S.b(9.2, 8.4, 1.6, .9, 1, 'steel', '#6b7a5e', 0, { hide: true }); S.dec('compressor', 9.2, 8.4, { w: 1.6, d: .9, h: 1, ry: 0 });
	// фонари и мелочь
	for (const [x, z, ry] of [[21.2, -10.6, 0], [15.9, 7.2, Math.PI], [28.6, -20.2, 0], [30.6, 8.6, -Math.PI / 2]]) { S.post('mastlamp', x, z, { h: 7.2, ry, sod: 1 }); S.lamp(x + Math.sin(ry) * 1.1, 6.95, z + Math.cos(ry) * 1.1, [1, .52, .16], 30, .2); }
	S.lamp(8.5, 4.75, 15.5, [1, .56, .2], 16, .2); S.dec('hang', 8.5, 15.5, { y: 4.9, sod: 1 }); S.lamp(5.7, 9, -12.6, [1, .85, .65], 34, .2); S.dec('flood', 5.7, -12.6, { y: 9.2, ry: -Math.PI / 2 }); S.lamp(17.6, 2.35, 0, [1, .6, .25], 2.4, .1); S.dec('hang', 17.6, 0, { y: 2.45, s: .5, sod: 1 });
	for (const x of [3, 8, 14, 20, 26]) S.dec('bollard', x, -21, {}); S.box(.0, 33, -21.8, -21.35, 0, .3, 'conc', '#cfcfca');
	S.prop('barrel', 7.6, -4.2); S.prop('fuel', 8.4, -4.5); S.prop('cone', 6.9, 9.4); S.prop('cone', 15.4, -11.8); S.prop('tyre', 12.4, -20.6); S.prop('tyre', 21.2, 12.4); S.prop('pallet', 11, 18, 0, .3); S.prop('barrel', 26.9, 8.8); S.prop('can', 20.2, -3.6); S.prop('crate', 12.4, 20.9, 0, .2); S.prop('fuel', 14.4, 2.4);
	S.dec('puddle', 9.6, -9.9, { r: 1.8 }); S.dec('puddle', 19.4, 8.4, { r: 1.5 }); S.dec('puddle', 26.9, -2, { r: 1.7 }); S.dec('hose', 9.6, 6.9, {}); S.dec('ext', 13, 15.4, { y: 1, ry: Math.PI / 2 }); S.dec('sign', 13, 20.6, { y: 1.9, ry: Math.PI / 2, t: s }); S.dec('rails', 16, -17.4, { len: 32 }); S.dec('rails', 16, -7.8, { len: 32 });
	S.box(13, 33, 22, 22.6, 0, 3, 'conc', '#cfd1d0'); S.dec('fence', 23, 22, { len: 20, h: 3, ry: Math.PI, style: 'port' }); S.box(32, 32.6, -22, 22, 0, 3, 'conc', '#cfd1d0'); S.dec('fence', 32, 0, { len: 44, h: 3, ry: -Math.PI / 2, style: 'port' });
}, S => {
	S.cont(0, .4, 'z', cT[6], { open: true });
	S.box(-33, 33, -24, -22, 0, 6.2, 'steel', '#2b3a49'); S.dec('ship', 0, -22, { len: 66, h: 6.2 }); S.ghost(-30, -16, -33, -24, 0, 18, 'steel', '#d8d8d2');
	S.box(-13, 13, 22, 22.6, 0, 5.2, 'brick', '#ffffff'); S.box(-13.4, 13.4, 10.3, 22.7, 5.2, 5.42, 'steel', '#7e8a90'); S.dec('canopy', 0, 16.5, { w: 26.8, d: 12.4, y: 5.2, ry: Math.PI });
	S.dec('crane', 0, -12.6, { h: 10.5, w: 11.4, d: 9.6 }); S.ghost(-6.2, 6.2, -17.8, -17, 9.6, 10.6, 'steel', '#c79a35'); S.ghost(-6.2, 6.2, -8.2, -7.4, 9.6, 10.6, 'steel', '#c79a35'); S.ghost(-3, 3, -15, -10, 11, 14.5, 'steel', '#c79a35');
	S.b(0, 8.2, 2.2, .7, 1.05, 'sand', '#fff', 0, { hide: true }); S.dec('sand', 0, 8.2, { ax: 'x', len: 2.2, h: 1.05 }); S.dec('gates', 0, 22, { w: 4, h: 3.6, ry: Math.PI });
	S.dec('far', 0, 0, { set: 'port' });
}, S => {
	S.fbar(20.9, -6.2, -.6); S.fbar(18.2, 12.6, 2.4); S.wreck(30.8, 17.8, 'z', true, 0); S.trash(31.1, -15, -Math.PI / 2);
	S.hatch(6.9, 1.2, .9); S.hatch(27, -5.6, .7); S.spark(12.69, 14.9, 2.05, -Math.PI / 2, 4); S.dec('scorch', 15.9, -11.2, { r: 1.4 }); S.dec('scorch', 9.4, 12.9, { r: 1.1, y: .001 });
	S.mist(10, -20, 7.5, 1.1, .5); S.mist(24, -14, 7, 1, .45); S.mist(28.5, 0, 6.5, .9, .4); S.mist(13, -1, 7, .8, .35); S.mist(8, 8.5, 5.5, .7, .3); S.mist(22, 18.6, 7, 1, .45);
}, S => {
	S.fx('chimney', -26, -29.5, { y: 20.6, s: 2.4, k: .55 }); S.mist(0, -19.5, 6, 1.1, .5); S.mist(0, -6, 5, .7, .3); // труба судна
});

// ================= 3. ДВОР: спальный район, солнечное зимнее утро =================
const PAN = '#c9c5b8', BR = '#ffffff';
const dvor = make({
	id: 'dvor', name: 'Двор', note: 'Панельки, гаражи, зимнее утро', HX: 32, HZ: 23,
	sites: [{ x: 0, z: -14, name: 'парковка' }, { x: 0, z: 14, name: 'площадка' }], spawns: team(29.2),
	vias: [[-22, -11], [22, -11], [-7.4, 1], [7.4, 1], [-22, 10], [22, 10], [-12.9, -2.4], [12.9, -2.4], [-13, 19.6], [13, 19.6]],
	sun: { dir: [.52, .43, .74], color: [5.6, 4.75, 3.75], soft: .012 }, sky: { top: [.2, .36, .72], hor: [.62, .72, .86], gnd: [.4, .42, .48] },
	fog: { color: '#c3d0de', d: .006, vol: .0045, hk: .32, amt: .45, ray: 1.1 }, exposure: .92, snow: .9, fall: 0, wind: .15, ground: { a: 'snow', b: 'snowt' },
	paths: [[[-31, -9.6], [31, -9.6]], [[-24, -18.2], [24, -18.2]], [[-26, 9], [-26, -10]], [[26, 9], [26, -10]], [[-26, 8.6], [0, 9.4], [26, 8.6]], [[-5.6, -9], [-5.4, 9]], [[5.6, -9], [5.4, 9]], [[0, 9], [0, 14]], [[12.9, -9], [12.9, 3]], [[-12.9, -9], [-12.9, 3]]]
}, false, S => {
	const s = S.i;
	// старт закрыт: справа магазинчик-ларёк, слева тепловой пункт
	S.b(24, 0, 2.6, 10.8, 3.1, s ? 'brick' : 'plast', s ? BR : '#b9c2bd'); S.b(24, 0, 3, 11.2, .16, 'conc', '#bfc2c2', 3.1); S.dec('kiosk', 24, 0, { w: 2.6, d: 10.8, h: 3.1, ry: Math.PI / 2, v: s });
	// ряд гаражей: второй проходной
	const gt = s ? '#5b7a63' : '#7c5a45'; S.box(8.4, 11.4, -5.4, .4, 0, 2.55, 'corr', gt); S.box(14.4, 20.4, -5.4, .4, 0, 2.55, 'corr', s ? '#6d7a85' : '#5b7a63');
	S.house(11.4, 14.4, -5.4, .4, { h: 2.55, m: 'brick', tint: BR, t: .14, roof: null, floor: 'conc', ftint: '#bdbdb8', style: 'garage', op: [['n', 12.9, 2.3, 'gate', 0, 2.2], ['s', 12.9, 2.3, 'gate', 0, 2.2]] }); S.box(11.4, 14.4, -5.4, .4, 2.55, 2.71, 'conc', '#bfc2c2');
	for (const x of [9.9, 15.9, 18.9]) { S.dec('gdoor', x, .4, { w: 2.4, h: 2.15, ry: 0, tint: gt }); S.dec('gdoor', x, -5.4, { w: 2.4, h: 2.15, ry: Math.PI, tint: gt }); }
	S.crate(11.95, -3.3, .8, .8, 1.4, .1); S.dec('shelf', 14.05, -3.6, { w: 1.6, h: 1.7, ry: -Math.PI / 2, y: .1 });
	// теплотрасса с П-образной аркой
	const th = '#b9bcbb'; S.box(7.4, 14, 4.4, 5.4, .35, 1.1, 'steel', th, { hide: true }); S.box(17.2, 22.2, 4.4, 5.4, .35, 1.1, 'steel', th, { hide: true }); S.box(13.2, 14, 4.4, 5.4, 1.1, 3.1, 'steel', th, { hide: true }); S.box(17.2, 18, 4.4, 5.4, 1.1, 3.1, 'steel', th, { hide: true }); S.box(14, 17.2, 4.4, 5.4, 2.45, 3.1, 'steel', th, { hide: true });
	S.dec('heat', 0, 4.9, { a: 7.4, b: 22.2, c0: 13.6, c1: 17.6, y: .73, top: 2.78 }); for (const x of [8.2, 11.6, 18.8, 21.6]) S.b(x, 4.9, .3, 1, .35, 'conc', '#cfcfca');
	// машины
	S.car(8.6, -11.6, 'z', s ? '#6f7f8c' : '#7c2f28', { flip: !!s }); S.car(6.6, -18.9, 'x', s ? '#d4d2c8' : '#2f4a63'); S.car(16.4, -11.8, 'x', s ? '#54634f' : '#b8b4a8', { flip: !s }); S.car(22.6, -15.6, 'z', s ? '#c5c9c9' : '#c9b26a', { type: 'van', flip: !!s }); S.car(5.6, 1.6, 'z', s ? '#94433a' : '#5c6b78', { flip: !s });
	// подъезды: козырёк на стенках, ступень; газон с оградкой
	for (const x of [6.4, 18.6]) { S.box(x - 1.7, x - 1.5, -23, -21.3, 0, 2.5, 'plast', '#aab0ae'); S.box(x + 1.5, x + 1.7, -23, -21.3, 0, 2.5, 'plast', '#aab0ae'); S.box(x - 1.9, x + 1.9, -23, -21, 2.5, 2.68, 'conc', '#d9d9d6'); S.box(x - 1.5, x + 1.5, -23, -21.5, 0, .16, 'conc', '#d9d9d6'); S.dec('porch', x, -23, { ry: 0 }); }
	S.b(12.5, -20.6, 7.4, .08, .62, 'steel', '#5e7f63', 0, { hide: true }); S.dec('lowfence', 12.5, -20.6, { len: 7.4, h: .62, ax: 'x', tint: '#5e7f63' });
	// мусорная площадка
	S.b(28.6, -17.6, 5.4, .2, 1.3, 'conc', '#fff'); S.dec('bin', 27.4, -16.5, { ry: 0, tint: '#3f6b4b' }); S.dec('bin', 29.2, -16.5, { ry: 0, tint: '#3f6b4b' }); S.b(27.4, -16.5, 1.3, 1, 1.15, 'steel', '#3f6b4b', 0, { hide: true }); S.b(29.2, -16.5, 1.3, 1, 1.15, 'steel', '#3f6b4b', 0, { hide: true });
	S.b(20.9, -6.9, 1.5, 1.5, 1.8, 'conc', '#ffffff', 0, { hide: true }); S.dec('rings', 20.9, -6.9, { r: .78, h: 1.8 }); S.block(27.6, 7.6, 'x', 2.6);
	// площадка: горка с помостом, песочница, качели, беседка, лавки
	S.box(9.4, 11.4, 17.2, 19.2, 0, 1.5, 'wood', '#b98f5a'); S.steps(12.9, 18.2, '-x', 1.6, 5, .3, .3, 'wood', '#a9804e'); S.b(10.4, 19.15, 2, .1, .85, 'wood', '#b04a34', 1.5); S.dec('slide', 9.4, 18.2, { h: 1.5, len: 3.4, w: 1.1, ry: -Math.PI / 2 });
	S.box(5.4, 9.4, 17.75, 18.65, 0, .4, 'plast', '#dfe9f2', { hide: true });
	S.box(6.2, 9.4, 9.2, 9.32, 0, .95, 'wood', '#8a9f5a'); S.box(9.28, 9.4, 9.32, 12.2, 0, .95, 'wood', '#8a9f5a'); for (const [x, z] of [[6.3, 9.3], [9.3, 9.3], [9.3, 12.2], [6.3, 12.2]]) S.b(x, z, .14, .14, 1.45, 'wood', '#8a9f5a', z > 12 ? 0 : .95); S.box(5.9, 9.7, 8.9, 12.6, 2.4, 2.55, 'wood', '#7d4a37'); S.dec('gazebo', 7.8, 10.75, { w: 3.8, d: 3.7, y: 2.4 });
	S.dec('swing', 16.4, 15.4, { ry: Math.PI / 2 }); S.dec('bench', 5.6, 15.4, { ry: -Math.PI / 2 }); S.b(5.6, 15.4, .5, 1.8, .46, 'wood', '#a9804e', 0, { hide: true });
	S.b(20.6, 13.4, 3, 3, 2.7, 'plast', s ? '#c08a4a' : '#5f86a0'); S.b(20.6, 13.4, 3.4, 3.4, .14, 'steel', '#b9bcbb', 2.7); S.dec('stall', 20.6, 13.4, { w: 3, h: 2.7, ry: -Math.PI / 2, v: s });
	S.dec('tyrefence', 4.4, 20.6, { n: 5, dx: 1 }); S.b(6.4, 20.6, 4.6, .3, .42, 'wood', '#333', 0, { hide: true });
	S.b(26.6, 15.4, 2.8, 1.3, 1.1, 'plast', '#eef3f8', 0, { hide: true }); S.dec('drift', 26.6, 15.4, { w: 3.6, d: 2, h: 1.15 }); S.b(23.6, 7.1, 2.4, 1.7, 1.75, 'plast', '#eef3f8', 0, { hide: true }); S.dec('drift', 23.6, 7.1, { w: 3.4, d: 2.6, h: 1.85 }); S.crate(14.4, 9.2, 1.2, 1.1); S.b(17, 19.8, 2.4, 1, .95, 'wood', '#b98f5a', 0, { hide: true }); S.dec('planks', 17, 19.8, { w: 2.4, d: 1, h: .95 });
	// берёзы
	for (const [x, z, h] of [[10.2, -21.8, 9], [14.8, -21.9, 8], [23.2, 19.4, 10], [13.6, 14, 9], [27.4, -12.2, 9]]) { S.b(x, z, .24, .24, 3.4, 'wood', '#d9d6cc', 0, { hide: true }); S.dec('birch', x, z, { h: h + s * .7 }); S.ghost(x - .1, x + .1, z - .1, z + .1, 3.4, h * .8, 'wood', '#d9d6cc'); }
	for (const [x, z] of [[11.4, -22.3], [13.4, -22.2], [30.6, 11], [29.8, 20]]) S.dec('bush', x, z, { h: 1.2 });
	for (const [x, z, ry] of [[21.8, -8.6, Math.PI], [4.2, 7.4, -Math.PI / 2]]) S.post('mastlamp', x, z, { h: 6.4, ry, off: 1 });
	S.prop('barrel', 21.4, -4.6); S.prop('fuel', 21.5, 1.2); S.prop('tyre', 9.4, 1.4); S.prop('tyre', 10.2, 1.6); S.prop('crate', 15.4, 1.3, 0, .3); S.prop('can', 13.8, -6.2); S.prop('cone', 12.2, -9.7); S.prop('pallet', 7.6, -5, 0, .1); S.prop('can', 19.2, 16);
	S.dec('ext', 14.26, -1.6, { y: 1, ry: -Math.PI / 2 }); S.lamp(12.9, 2.3, -2.5, [1, .75, .45], 4); S.dec('bulb', 12.9, -2.5, { y: 2.35 });
	S.box(24, 33, -23.4, -23, 0, 2.6, 'conc', '#d5d8dc'); S.dec('fence', 28.5, -23, { len: 9, h: 2.6, ry: 0, style: 'dvor' }); S.box(32, 32.4, -23, 23, 0, 2.6, 'conc', '#d5d8dc'); S.dec('fence', 32, 0, { len: 46, h: 2.6, ry: -Math.PI / 2, style: 'dvor' });
	S.box(14, 33, 23, 28.6, 0, 2.6, 'brick', BR); for (let i = 0; i < 6; i++) S.dec('gdoor', 15.7 + i * 3.1, 23, { w: 2.5, h: 2.15, ry: Math.PI, tint: ['#7c5a45', '#5b7a63', '#6d7a85', '#8a4a3a', '#5f6f5a', '#75706a'][(i + s * 2) % 6] });
}, S => {
	// трансформаторная будка: два входа, внутри трансформатор
	S.house(-3.2, 3.2, -3, 3, { h: 3.1, m: 'brick', tint: BR, t: .25, floor: 'conc', ftint: '#c2c2bd', roof: .25, rt: .2, rm: 'conc', rtint: '#bfc2c2', style: 'booth', op: [['e', 1.7, 1.7, 'door'], ['w', 1.7, 1.7, 'door'], ['n', 0, 1.7, 'door'], ['s', -1.6, 1.2, 'win', 1.1, 2]] });
	S.b(0, .3, 1.7, 1.5, 1.85, 'steel', '#7d8a86', .1, { hide: true }); S.dec('transformer', 0, .3, { y: .1, w: 1.7, d: 1.5, h: 1.85 }); S.lamp(-1.9, 2.8, 0, [.8, .95, 1], 5); S.dec('bulb', -1.9, 0, { y: 2.85 });
	S.box(-24, 24, -35, -23, 0, 14.6, 'plast', PAN); S.dec('panel', 0, -23, { len: 48, fl: 5, ry: 0, doors: [-18.6, -6.4, 6.4, 18.6] });
	S.box(-14, 14, 23, 23.4, 0, 2.6, 'conc', '#d5d8dc'); S.dec('fence', 0, 23, { len: 28, h: 2.6, ry: Math.PI, style: 'dvor' });
	S.b(0, 19.6, 3, .5, .46, 'wood', '#a9804e', 0, { hide: true }); S.dec('bench', 0, 19.6, { ry: Math.PI, w: 3 }); S.b(0, -19.6, 2.4, .9, 1, 'plast', '#eef3f8', 0, { hide: true }); S.dec('drift', 0, -19.6, { w: 3.2, d: 1.7, h: 1.05 });
	S.box(-2.2, 2.2, 8.6, 8.8, 0, .95, 'wood', '#c0803c'); S.dec('playwall', 0, 8.7, { w: 4.4, h: .95 }); S.dec('spring', 2.9, 17.2, {}); S.dec('carousel', -4.6, 17.6, { r: 1 }); S.b(-4.6, 17.6, 1.5, 1.5, .4, 'steel', '#b04a34', 0, { hide: true });
	S.dec('panel', 0, 52, { len: 62, fl: 5, ry: Math.PI, far: 1, box: 12 }); S.ghost(-31, 31, 52, 64, 0, 14.6, 'plast', PAN); S.dec('panel', 48, -4, { len: 46, fl: 9, ry: -Math.PI / 2, far: 1, box: 12, tint: '#b9c4cc' }); S.dec('panel', -48, 2, { len: 46, fl: 5, ry: Math.PI / 2, far: 1, box: 12, tint: '#cdbfa6' }); S.ghost(48, 60, -27, 19, 0, 25.8, 'plast', PAN); S.ghost(-60, -48, -21, 25, 0, 14.6, 'plast', PAN);
	S.dec('far', 0, 0, { set: 'town' });
}, S => {
	S.fbar(16.9, 1.4, .5); S.wreck(13.4, -15.6, 'x', true, .6); S.trash(30.9, -16.4, 0);
	S.dec('flue', 24.4, -3.6, { y: 3.26, h: 1.3 }); S.fx('chimney', 24.4, -3.6, { y: 4.7, s: .5, k: .08 });
	S.fx('steam', 15.6, 5.2, { y: 2.6, dx: 0, dy: -.4, dz: 1, s: .7 }); S.dec('leak', 15.6, 5.15, { y: 2.78 }); S.hatch(11.4, 7.3, .9); S.hatch(3.6, -7.4, .7);
	S.spark(3.21, -1.5, 1.75, Math.PI / 2, 5); S.dec('scorch', 25.4, -8.4, { r: 1.3 }); S.dec('scorch', 7.4, 6.6, { r: 1.1 });
	S.mist(27, 13, 7, .9, .22); S.mist(14.5, 12.5, 6.5, .8, .2); S.mist(27, -14, 6, .8, .2); S.mist(17.5, -17.5, 6, .7, .18); S.mist(8, 20.5, 5.5, .9, .25);
}, S => {
	S.fx('chimney', -84, -20, { y: 62.5, s: 4, k: .2 }); S.mist(0, 15, 6, .8, .2); // труба котельной за домами
});

// ================= 4. АНГАР: внутри склада, солнце через световые окна =================
const angar = make({
	id: 'angar', name: 'Ангар', note: 'Стеллажи и бой на двух этажах', HX: 30, HZ: 21,
	sites: [{ x: 0, z: -9.6, name: 'офис' }, { x: 0, z: 12, name: 'ворота' }], spawns: team(27.4),
	vias: [[-14, -18.6], [14, -18.6], [-19, -.8], [19, -.8], [-10.4, -.6], [10.4, -.6], [-15, 10], [15, 10], [-14, 20.2], [14, 20.2]],
	sun: { dir: [.42, .80, .43], color: [6.4, 5.5, 4.3], soft: .012 }, sky: { top: [.34, .5, .85], hor: [.7, .78, .9], gnd: [.2, .2, .2] },
	fog: { color: '#8f959b', d: .007, vol: .0085, hk: .03, amt: .35, ray: 1.9 }, exposure: 1.35, indoor: true, snow: 0, fall: 0, wind: 0, ground: { a: 'floor', b: 'floor' },
	paths: [[[-29, 8], [29, 8]], [[-29, -5.6], [29, -5.6]], [[-19, -18], [-19, 18]], [[19, -18], [19, 18]], [[0, -6], [0, 8]]]
}, false, S => {
	const s = S.i;
	/** стеллаж вдоль оси: ярусы груза, '.' = пустая ячейка (сквозной лаз), буква = груз */
	const rack = (x, z, ax, bays, lv) => { const L = 2.7, n = bays.length, w = 1.1; const B = (a, b, y0, y1, m, t, o) => ax === 'x' ? S.box(x - n * L / 2 + a, x - n * L / 2 + b, z - w / 2, z + w / 2, y0, y1, m, t, o) : S.box(x - w / 2, x + w / 2, z - n * L / 2 + a, z - n * L / 2 + b, y0, y1, m, t, o);
		for (let i = 0; i < n; i++) if (bays[i] !== '.') B(i * L + .06, (i + 1) * L - .06, .02, bays[i] === 'l' ? 1.15 : 1.95, 'wood', '#b89c72', { hide: true });
		B(0, n * L, 2.2, 2.34, 'steel', '#c9702b', { hide: true }); let p = 0; for (let i = 0; i <= n; i++) if (i === n || lv[i] === '.') { if (i > p) B(p * L + .06, i * L - .06, 2.34, 4.05, 'wood', '#b89c72', { hide: true }); p = i + 1; } B(0, n * L, 4.4, 4.54, 'steel', '#c9702b', { hide: true });
		for (let i = 0; i <= n; i++) if (bays[i] === '.' || bays[i - 1] === '.') B(i * L - .06, i * L + .06, 0, 2.2, 'steel', '#2f5573', { hide: true }); S.dec('rack', x, z, { ax, bays, lv, seed: s * 7 + x }); };
	rack(21.4, .2, 'z', 'bbbb', 'bbbb'); rack(12.6, -3.9, 'x', 'b.bb', 'bb.b'); rack(11.2, 3, 'x', 'lb.b', 'b.bb'); rack(21.6, -10.4, 'z', 'b.b', '.bb'); rack(22.6, 11.6, 'z', 'bl', 'bb');
	// колонны
	for (const x of [8.6, 17.4]) for (const z of [-7.4, 7.4]) { S.b(x, z, .4, .4, 8.4, 'steel', '#7f8c93', 0, { hide: true }); S.dec('hcol', x, z, { h: 8.4, w: .4 }); }
	// антресоль: пол, опоры, парапет, лестница, офис
	S.box(0, 9.4, -21, -15.3, 2.86, 3.08, 'conc', '#d9d9d6'); S.b(9.1, -15.6, .26, .26, 2.86, 'steel', '#c79a35'); S.b(4.4, -15.6, .26, .26, 2.86, 'steel', '#c79a35');
	S.box(0, 9.4, -15.38, -15.3, 3.08, 4.06, 'steel', '#8f979b', { hide: true }); S.dec('rail', 4.7, -15.34, { y: 3.08, len: 9.4, h: .98, ax: 'x' }); S.steps(12.7, -16.5, '-x', 1.9, 11, .28, .3, 'steel', '#7d868b', 0, false); S.dec('stairs', 11.05, -16.5, { w: 1.9, run: 3.3, h: 3.08, ry: -Math.PI / 2 });
	S.box(9.32, 9.4, -21, -17.5, 3.08, 4.06, 'steel', '#8f979b', { hide: true }); S.dec('rail', 9.36, -19.25, { y: 3.08, len: 3.5, h: .98, ax: 'z' });
	S.house(.0, 6, -21, -17.4, { y: 3.08, h: 2.5, m: 'plast', tint: '#d5d3c8', t: .14, floor: null, roof: null, style: 'office', walls: 'se', op: [['s', 3.6, 3, 'win', .95, 2], ['e', -19.3, 1.7, 'door']] });
	S.b(4.6, -20.4, 1.8, .8, .75, 'wood', '#a98a5e', 3.08, { hide: true }); S.dec('table', 4.6, -20.4, { y: 3.08, w: 1.8, d: .8, pc: 1 });
	S.dec('pallets', 6.8, -19.6, { nx: 2, nz: 1, h: 1.5, load: s ? 'box' : 'sack' }); S.b(6.8, -19.6, 2.3, 1.1, 1.5, 'wood', '#b89c72', 0, { hide: true }); S.crate(1.9, -20.2, 1.4, 1.2); S.dec('locker', 11.6, -20.6, { w: 2, d: .6, h: 1.9 }); S.b(11.6, -20.6, 2, .6, 1.9, 'steel', '#6b7a83', 0, { hide: true });
	// укрытия у офиса
	S.crate(6.4, -9.6, 1.4, 1.3); S.crate(6.2, -8.2, 1, .8); S.b(5.9, -13.2, 2.2, 1, 1.05, 'wood', '#b89c72', 0, { hide: true }); S.dec('pallets', 5.9, -13.2, { nx: 2, nz: 1, h: 1.05, load: s ? 'sack' : 'box' });
	S.dec('machine', 13.4, -10.9, { w: 2.8, d: 1.7, h: 1.9, ry: 0 }); S.b(13.4, -10.9, 2.8, 1.7, 1.9, 'steel', '#5e7d72', 0, { hide: true }); S.crate(17.4, -19.6, 1.6, 1.3); S.crate(25.6, -16.6, 1.8, 1.4); S.crate(27, -16.4, 1, .8);
	// центр
	S.crate(2.7, -.6, 2.6, 2.3, 2); S.b(5.6, 4.6, 1.1, 2.2, 1.15, 'wood', '#b89c72', 0, { hide: true }); S.dec('pallets', 5.6, 4.6, { nx: 1, nz: 2, h: 1.15, load: 'box' });
	S.dec('pallets', 18.6, 3.9, { nx: 1, nz: 1, h: 1.5, load: 'sack' }); S.b(18.6, 3.9, 1.2, 1, 1.5, 'wood', '#b89c72', 0, { hide: true });
	// фура у ворот: прицеп выше пояса, под ним простреливается низ
	S.box(8.2, 19.6, 16.2, 18.7, 1.1, 3.75, 'corr', s ? '#9fa7a5' : '#36566f', { hide: true }); S.box(16, 18.9, 16.4, 18.5, 0, 1.1, 'steel', '#222222', { hide: true }); S.box(8.4, 9.2, 16.4, 18.5, 0, 1.1, 'steel', '#222222', { hide: true }); S.box(20.4, 22.6, 16.25, 18.65, .3, 3, 'steel', s ? '#8f979b' : '#a5402c', { hide: true }); S.box(19.6, 20.4, 16.6, 18.3, .3, 1.1, 'steel', '#222222', { hide: true });
	S.dec('truck', 8.2, 17.45, { len: 11.4, ry: Math.PI / 2, cab: s ? '#8f979b' : '#a5402c', tent: s ? '#9fa7a5' : '#36566f' });
	S.crate(5.6, 15.6, 1.3, 1.25); S.crate(5.4, 17, .9, .8); S.block(9.6, 10.4, 'z', 2.4); S.crate(15, 12.4, 1.5, 1.3); S.crate(16.3, 12.6, .9, .8); S.crate(26.4, 16.2, 1.6, 1.3); S.crate(27.6, 9.4, 1.4, 1.2); S.b(24.2, -6.2, 1.2, 2.3, 1.95, 'wood', '#b89c72', 0, { hide: true }); S.dec('pallets', 24.2, -6.2, { nx: 1, nz: 2, h: 1.95, load: s ? 'sack' : 'box' }); S.b(24.2, 6.7, 1.2, 2.3, 1.95, 'wood', '#b89c72', 0, { hide: true }); S.dec('pallets', 24.2, 6.7, { nx: 1, nz: 2, h: 1.95, load: 'box' });
	// оболочка: цоколь, профлист, ворота
	S.box(0, 31, -21.8, -21, 0, 1.2, 'conc', '#cfd1d0'); S.box(0, 31, -21.7, -21.1, 1.2, 8.9, 'corr', '#aeb7ba'); S.box(0, 31, 21, 21.8, 0, 1.2, 'conc', '#cfd1d0'); S.box(0, 31, 21.1, 21.7, 1.2, 8.9, 'corr', '#aeb7ba'); S.box(30, 30.8, -21, 21, 0, 1.2, 'conc', '#cfd1d0'); S.box(30.1, 30.7, -21, 21, 1.2, 8.9, 'corr', '#aeb7ba');
	S.dec('gates', 30, 17.4, { w: 4.4, h: 4.6, ry: -Math.PI / 2 }); S.dec('gates', 30, -12, { w: 3.6, h: 3.6, ry: -Math.PI / 2 }); S.dec('hwin', 15.5, -21, { len: 26, ry: 0 }); S.dec('hwin', 15.5, 21, { len: 26, ry: Math.PI }); S.dec('girder', 30.05, 0, {});
	// крыша полосами: между ними стекло
	for (const [a, b] of [[0, 4.6], [6.8, 12.4], [14.6, 20.2], [22.4, 31]]) S.box(a, b, -21.8, 21.8, 8.9, 9.1, 'corr', '#9aa3a7'); for (const a of [4.6, 12.4, 20.2]) { for (const [p, q] of [[-21.8, -17], [-1.6, 1.6], [17, 21.8]]) S.box(a, a + 2.2, p, q, 8.9, 9.1, 'corr', '#9aa3a7'); S.dec('skylight', a + 1.1, -9.3, { w: 2.2, len: 15.4, y: 8.9 }); S.dec('skylight', a + 1.1, 9.3, { w: 2.2, len: 15.4, y: 8.9 }); }
	for (const x of [4.3, 13, 21.8]) for (const z of [-5.6, 9]) { S.lamp(x, 6.3, z, [1, .93, .8], 26, .25); S.dec('hang', x, z, { y: 6.45, up: 8.4 }); } S.lamp(4.8, 2.6, -18.4, [.85, .95, 1], 6, .3); S.dec('tubelamp', 4.8, -18.4, { y: 2.75 }); S.lamp(3, 5.35, -19.2, [.85, .95, 1], 7, .3); S.dec('tubelamp', 3, -19.2, { y: 5.5 });
	S.prop('barrel', 19.4, -20.2); S.prop('fuel', 20.1, -19.7); S.prop('barrel', 26.2, 5); S.prop('crate', 7.6, .9, 0, .4); S.prop('crate', 26.4, -9, 0, .2); S.prop('pallet', 14.6, 7.9, 0, .1); S.prop('cone', 9.9, 15); S.prop('cone', 23.4, 19.4); S.prop('can', 11.2, -18.9); S.prop('tyre', 25, 19.6); S.prop('tyre', 24.6, 20.2); S.prop('fuel', 12, -13);
	S.dec('ext', 8.6, 7.16, { y: 1, ry: Math.PI }); S.dec('ext', 29.95, 8, { y: 1.1, ry: -Math.PI / 2 }); S.dec('elbox', 29.95, -4, { y: 1.4, ry: -Math.PI / 2 }); S.dec('sign', 8.6, -7.18, { y: 2.3, ry: 0, t: s }); S.dec('hose', 28.8, -1, {}); S.dec('floorline', 0, 0, {});
}, S => {
	S.box(-6.1, 6.1, -21, -17.3, 5.58, 5.7, 'plast', '#c9c9c4');
	S.dec('forklift', 0, 3.6, { ry: Math.PI / 2 }); S.box(-1.1, 1.0, 3, 4.2, .1, 1.05, 'steel', '#c79a35', { hide: true }); S.box(-.9, .5, 3.05, 4.15, 1.05, 2.1, 'steel', '#c79a35', { hide: true });
	S.b(0, -4.6, 2.4, 1, 1.1, 'wood', '#b89c72', 0, { hide: true }); S.dec('pallets', 0, -4.6, { nx: 2, nz: 1, h: 1.1, load: 'sack' }); S.b(0, -.7, 2.3, 1.4, 1.2, 'wood', '#b89c72', 0, { hide: true }); S.dec('pallets', 0, -.7, { nx: 2, nz: 1, h: 1.2, load: 'box' });
	S.b(0, 18.6, 2.6, 1, 1.05, 'wood', '#b89c72', 0, { hide: true }); S.dec('pallets', 0, 18.6, { nx: 2, nz: 1, h: 1.05, load: 'sack' }); S.dec('gates', 0, 21, { w: 4.4, h: 4.6, ry: Math.PI }); S.dec('beamcrane', 0, 0, { y: 7.4, z0: -21, z1: 21 }); S.dec('trusses', 0, 0, { y: 8.4 });
}, S => {
	S.fbar(12.1, 13.2, -.4, .95);
	S.b(15.45, -10.6, .56, 1.1, .8, 'steel', '#b5532a', 0, { hide: true }); S.dec('coilheater', 15.45, -10.6, { ry: 0 }); // тепловая пушка дует в проход
	S.spark(8.6, 7.62, 1.95, 0, 4); S.dec('scorch', 7.2, -5.2, { r: 1.2 }); S.dec('scorch', 25.4, 13.4, { r: 1.3 });
	S.mist(13, 0, 8, 1.4, .08); S.mist(24.5, -13, 6.5, 1.2, .07); S.mist(8, 14.5, 7, 1.2, .08);
}, S => {
	// пыль в столбах света: x, y, z — середина коробки w×h×d; лучи сносит к −x −z, как светит солнце
	for (const a of [-21.3, -13.5, -5.7, 5.7, 13.5, 21.3]) for (const z of [-11.5, 6.8]) S.fx('dust', O(a - 2.3), z, { y: 4.4, w: 5, h: 8.6, d: 16.5 });
});

export const MAPS = { stanciya, port, dvor, angar };
// откуда смотрит меню: x, y, z, yaw, pitch
stanciya.menu = [-26, 1.7, 8, -1.2, .06]; port.menu = [3, 3.5, 12, .8, .02]; dvor.menu = [2, 1.9, 14, .6, .1]; angar.menu = [4, 1.8, 8, 1, .1];
