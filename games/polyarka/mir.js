// «Полярка»: правила, карта, физика, боты. Без графики, поэтому проверяется отдельно.
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, k) => a + (b - a) * k;
export const angd = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const R = Math.random, rnd = (a, b) => a + R() * (b - a), pick = a => a[R() * a.length | 0];

export const GUNS = {
	iskra: { name: 'Искра', kind: 'Пистолет', cost: 0, slot: 1, dmg: 27, rpm: 330, auto: 0, mag: 12, rel: 1.5, spread: .0045, mv: .022, kick: .016, side: .004, head: 3.2, speed: 1, fall: .55, zoom: 1.25 },
	osa: { name: 'Оса', kind: 'Пистолет-пулемёт', cost: 12, slot: 0, dmg: 19, rpm: 820, auto: 1, mag: 32, rel: 2, spread: .008, mv: .016, kick: .008, side: .005, head: 2.6, speed: .97, fall: .5, zoom: 1.25 },
	kuvalda: { name: 'Кувалда', kind: 'Дробовик', cost: 14, slot: 0, dmg: 14, pel: 8, rpm: 72, auto: 0, mag: 6, rel: 2.7, spread: .042, mv: .02, kick: .045, side: .008, head: 1.5, speed: .93, fall: .18, zoom: 1.15 },
	granit: { name: 'Гранит', kind: 'Автомат', cost: 25, slot: 0, dmg: 31, rpm: 600, auto: 1, mag: 30, rel: 2.4, spread: .0035, mv: .036, kick: .0125, side: .006, head: 3.5, speed: .9, fall: .82, zoom: 1.4 },
	iceberg: { name: 'Айсберг', kind: 'Снайперская', cost: 38, slot: 0, dmg: 112, rpm: 42, auto: 0, mag: 5, rel: 3, spread: .05, scoped: .0006, mv: .07, kick: .05, side: .006, head: 2, speed: .82, fall: 1, zoom: 4 }
};
export const GEAR = { armor: { name: 'Броня', cost: 6 }, smoke: { name: 'Дым', cost: 3 }, frag: { name: 'Граната', cost: 4 } };
export const RULES = { buy: 8, live: 80, end: 4.5, hold: 12, zone: 4.7, start: 10, win: 20, loss: 17, kill: 2, max: 90, toWin: 6 };

// ---------- карта: половина описана, вторая получается поворотом на 180 градусов ----------
const half = [
	[-10, -5, 10, 3.4, 4.2, 'hut'], [10, -5, 8, 3.4, 4.2, 'hut'], [-21, 0, 1.2, 11, 3.6, 'conc', 1],
	[-16, -12.5, 2.5, 6.5, 2.7, 'red'], [15.5, -13, 2.5, 6, 2.7, 'teal'], [-9.5, -17, 6, 2.5, 2.7, 'yel'], [9, -17.5, 6, 2.5, 2.7, 'red'],
	[.5, -7.6, 3.6, .8, 1.1, 'conc'], [-5, -12.5, 1.5, 1.5, 1.5, 'crate'], [-6.4, -12.2, 1.2, 1.2, .9, 'crate'], [5.2, -13.5, 1.6, 1.6, 1.6, 'crate'], [5.2, -11.9, 1.2, 1.2, .9, 'crate'],
	[0, -20, 3.4, 1.4, 1.2, 'conc'], [0, -14.5, 1.7, 1.7, 2.1, 'gen'], [-25, -10, 2, 2, 1.6, 'crate'], [-18.5, -7.4, 1.6, 1.6, 1.3, 'crate'], [18, -8, 1.6, 1.6, 1.3, 'crate'], [25, -12, 2, 2, 1.6, 'crate'],
	[-22.3, -19.4, 8, 4, 1.4, 'conc'], [-17.7, -19.4, 1.2, 4, 1.05, 'conc'], [-16.5, -19.4, 1.2, 4, .7, 'conc'], [-15.3, -19.4, 1.2, 4, .35, 'conc'], [-23, -17.8, 3, .7, 2.35, 'crate'],
	[-6.2, -1.7, 1.4, 1.4, 1.3, 'crate'], [-13.5, 1.7, 2.4, 1, 1.15, 'conc'], [.5, -5.4, 11, .9, .7, 'pipe', 0, 3.4]
];
export const SOLID = [];
const add = (x, z, w, d, h, m, y0 = 0) => SOLID.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0, y1: y0 + h, m });
for (const [x, z, w, d, h, m, , y0] of half) { add(x, z, w, d, h, m, y0); add(-x, -z, w, d, h, m, y0); }
add(0, 0, 3.2, 3.2, 3.4, 'mast');
export const HX = 30, HZ = 22.5;
add(0, -HZ - .5, HX * 2 + 4, 1, 3.4, 'fence'); add(0, HZ + .5, HX * 2 + 4, 1, 3.4, 'fence'); add(-HX - .5, 0, 1, HZ * 2, 3.4, 'fence'); add(HX + .5, 0, 1, HZ * 2, 3.4, 'fence');
export const SITES = [{ x: 0, z: -14.5, name: 'север' }, { x: 0, z: 14.5, name: 'юг' }];

/** луч против карты: расстояние и нормаль */
export function rayMap(ox, oy, oz, dx, dy, dz, max) {
	let best = max, nx = 0, ny = 0, nz = 0, mat = null; const ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9);
	if (dy < 0) { const t = -oy / dy; if (t < best) { best = t; ny = 1; mat = 'snow'; } }
	for (const b of SOLID) {
		const ax = (b.x0 - ox) * ix, bx = (b.x1 - ox) * ix, ay = (b.y0 - oy) * iy, by = (b.y1 - oy) * iy, az = (b.z0 - oz) * iz, bz = (b.z1 - oz) * iz;
		const lx = Math.min(ax, bx), ly = Math.min(ay, by), lz = Math.min(az, bz), t0 = Math.max(lx, ly, lz), t1 = Math.min(Math.max(ax, bx), Math.max(ay, by), Math.max(az, bz));
		if (t0 > 0 && t0 <= t1 && t0 < best) { best = t0; mat = b.m; nx = ny = nz = 0; if (t0 === lx) nx = -Math.sign(dx); else if (t0 === ly) ny = -Math.sign(dy); else nz = -Math.sign(dz); }
	}
	return { t: best, nx, ny, nz, mat };
}
export function clear(a, b) { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz) || 1e-6; return !rayMap(a.x, a.y, a.z, dx / d, dy / d, dz / d, d - .02).mat; }

// ---------- сетка проходов ----------
const CS = .75, NW = Math.round(HX * 2 / CS), NH = Math.round(HZ * 2 / CS), hgt = new Float32Array(NW * NH);
const cx = i => -HX + (i % NW + .5) * CS, cz = i => -HZ + ((i / NW | 0) + .5) * CS;
export const cellAt = (x, z) => clamp((x + HX) / CS | 0, 0, NW - 1) + clamp((z + HZ) / CS | 0, 0, NH - 1) * NW;
for (let i = 0; i < hgt.length; i++) { let h = 0; const x = cx(i), z = cz(i); for (const b of SOLID) if (b.y0 < 1.8 && x > b.x0 - .42 && x < b.x1 + .42 && z > b.z0 - .42 && z < b.z1 + .42) h = Math.max(h, b.y1); if (Math.abs(x) > HX - .4 || Math.abs(z) > HZ - .4) h = 9; hgt[i] = h; }
const NB = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]];
const can = (a, b) => hgt[b] - hgt[a] <= .46 && hgt[a] - hgt[b] <= 1.7;
const reach = new Uint8Array(NW * NH);
{ const q = [cellAt(-26, 0)]; reach[q[0]] = 1; while (q.length) { const c = q.pop(), x = c % NW, y = c / NW | 0; for (const [dx, dy] of NB.slice(0, 4)) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= NW || Y >= NH) continue; const n = X + Y * NW; if (!reach[n] && can(c, n)) { reach[n] = 1; q.push(n); } } } }
export const CELLS = [...reach.keys()].filter(i => reach[i]);
export const point = i => ({ x: cx(i), y: hgt[i], z: cz(i) });
export const near = (x, z, r, r0 = 0) => CELLS.filter(i => { const d = Math.hypot(cx(i) - x, cz(i) - z); return d < r && d >= r0; });
const G = new Float32Array(NW * NH), from = new Int32Array(NW * NH), mark = new Uint32Array(NW * NH); let stamp = 0;
export function path(ax, az, bx, bz, bias) {
	let s = cellAt(ax, az), g = cellAt(bx, bz); if (!reach[s]) { const n = near(ax, az, 2.2); if (n.length) s = n.reduce((p, c) => Math.hypot(cx(c) - ax, cz(c) - az) < Math.hypot(cx(p) - ax, cz(p) - az) ? c : p); } if (!reach[g]) { const n = near(bx, bz, 3); if (!n.length) return []; g = pick(n); }
	stamp++; const hp = [[0, s]], gx = g % NW, gy = g / NW | 0; G[s] = 0; mark[s] = stamp; from[s] = -1;
	const push = e => { let i = hp.push(e) - 1; while (i) { const p = i - 1 >> 1; if (hp[p][0] <= e[0]) break; hp[i] = hp[p]; i = p; } hp[i] = e; };
	const pop = () => { const r = hp[0], e = hp.pop(); if (hp.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= hp.length) break; if (c + 1 < hp.length && hp[c + 1][0] < hp[c][0]) c++; if (hp[c][0] >= e[0]) break; hp[i] = hp[c]; i = c; } hp[i] = e; } return r; };
	while (hp.length) {
		const c = pop()[1]; if (c === g) { const o = []; for (let k = c; k >= 0; k = from[k]) o.push(k); return o.reverse().map(point); }
		const x = c % NW, y = c / NW | 0;
		for (const [dx, dy, w] of NB) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= NW || Y >= NH) continue; const n = X + Y * NW; if (!reach[n] || !can(c, n)) continue; if (dx && dy && (!can(c, x + dx + y * NW) || !can(c, x + (y + dy) * NW))) continue; const v = G[c] + w * (1 + (bias ? bias[n % bias.length] : 0)); if (mark[n] !== stamp || v < G[n] - 1e-4) { mark[n] = stamp; G[n] = v; from[n] = c; push([v + Math.hypot(X - gx, Y - gy), n]); } }
	}
	return [];
}
const straight = (a, b) => { const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / .35); let h = hgt[cellAt(a.x, a.z)]; for (let i = 1; i <= n; i++) { const k = i / n, c = cellAt(lerp(a.x, b.x, k), lerp(a.z, b.z, k)); if (!reach[c] || Math.abs(hgt[c] - h) > .1) return false; h = hgt[c]; } return true; };

// ---------- бойцы ----------
const RAD = .34;
const NAMES = [['Ты', 'Буран', 'Плюш', 'Кекс'], ['Гвоздь', 'Хрип', 'Сова', 'Торос']];
export const LEVELS = { easy: { react: [.9, 1.5], err: .105, turn: 3.6, burst: .7 }, norm: { react: [.5, .9], err: .068, turn: 5.5, burst: .95 }, hard: { react: [.32, .58], err: .048, turn: 8, burst: 1.2 } };
export class Match {
	constructor(level = 'norm') {
		this.level = level; this.ev = []; this.time = 0; this.round = 0; this.score = [0, 0]; this.ents = []; this.smokes = []; this.proj = []; this.noise = []; this.phase = 'buy'; this.t = 0; this.hold = [0, 0]; this.site = 0; this.over = false; this.lastSite = R() < .5 ? 0 : 1; this.streak = 0;
		for (let t = 0; t < 2; t++) for (let i = 0; i < 4; i++) this.ents.push({ id: t * 4 + i, team: t, name: NAMES[t][i], bot: !(t === 0 && i === 0), money: RULES.start, k: 0, d: 0, inv: { prim: null, pist: 'iskra', smoke: 0, frag: 0 }, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, hp: 100, arm: 0, alive: true, cmd: {}, ai: {} });
		this.me = this.ents[0]; this.start();
	}
	emit(t, d) { this.ev.push({ t, ...d }); if (this.ev.length > 400) this.ev.shift(); }
	start() {
		this.round++; this.phase = 'buy'; this.t = RULES.buy; this.hold = [0, 0]; this.smokes = []; this.proj = []; this.noise = []; this.owner = -1;
		if (this.streak >= 1) { this.site = 1 - this.lastSite; this.streak = 0; } else { this.site = R() < .5 ? 0 : 1; this.streak = this.site === this.lastSite ? 1 : 0; } this.lastSite = this.site;
		for (const e of this.ents) {
			const s = e.team ? 1 : -1, i = e.id % 4; if (!e.alive) { e.inv.prim = null; e.arm = 0; e.inv.smoke = e.inv.frag = 0; }
			Object.assign(e, { x: s * (26.5 - (i % 2) * 1.6), z: s * (-4.5 + i * 3), y: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, hp: 100, alive: true, ground: true, h: 1.75, cool: 0, heat: 0, rp: 0, ry: 0, reload: 0, draw: .4, aim: 0, latch: false, spot: 0, stride: 0 });
			e.yaw = Math.atan2(e.x - SITES[this.site].x, e.z - SITES[this.site].z); e.cur = e.inv.prim ? 0 : 1; e.ammo = {}; for (const g of [e.inv.prim, e.inv.pist]) if (g) e.ammo[g] = [GUNS[g].mag, GUNS[g].mag * 3]; e.cmd = {}; e.ai = this.plan(e);
			if (e.bot) this.botBuy(e);
		}
		this.emit('round', { round: this.round, site: this.site });
	}
	gun(e) { return e.cur === 0 && e.inv.prim ? e.inv.prim : e.inv.pist; }
	buy(e, id) {
		if (this.phase !== 'buy' || !e.alive) return false; const w = GUNS[id], g = GEAR[id], c = (w || g).cost; if (e.money < c) return false;
		if (w) { if (e.inv.prim === id || w.slot !== 0) return false; if (e.inv.prim) e.money += GUNS[e.inv.prim].cost * (e.bought === this.round ? 1 : 0); e.inv.prim = id; e.bought = this.round; e.ammo[id] = [w.mag, w.mag * 3]; e.cur = 0; e.draw = .5; e.reload = 0; }
		else if (id === 'armor') { if (e.arm >= 100) return false; e.arm = 100; } else { if (e.inv[id]) return false; e.inv[id] = 1; }
		e.money -= c; this.emit('buy', { e, id }); return true;
	}
	botBuy(e) { const m = e.money; if (!e.inv.prim) { if (m >= 38 && R() < .22) this.buy(e, 'iceberg'); else if (m >= 25) this.buy(e, 'granit'); else if (m >= 14 && R() < .4) this.buy(e, 'kuvalda'); else if (m >= 12 && (m > 16 || R() < .5)) this.buy(e, 'osa'); } if (R() < .85) this.buy(e, 'armor'); if (R() < .5) this.buy(e, 'frag'); if (R() < .35) this.buy(e, 'smoke'); }
	/** замысел бота на раунд: прямо к генератору, через середину или в обход */
	plan(e) {
		const s = SITES[this.site], k = R(), via = [], sd = e.team ? 1 : -1, zs = Math.sign(s.z); if (k < .3) via.push([sd * 4.5, zs * .4 + rnd(-1.5, 1.5) + zs * 2]); else if (k < .45) via.push([sd * 12, zs * 20]); else if (k < .55) via.push([sd * 3, -zs * 12]);
		return { via, path: [], pi: 0, look: 0, react: 0, scan: R() * .1, err: [0, 0], strafe: 1, st: 0, wait: R() < .5 ? rnd(1, 7) : 0, bias: Array.from({ length: 97 }, () => R() * .8), stuck: 0, nade: rnd(6, 25) };
	}
	eye(e) { return { x: e.x, y: e.y + e.h - .15, z: e.z }; }
	smokey(a, b) { for (const s of this.smokes) { if (s.age < .5) continue; const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = dx * dx + dy * dy + dz * dz || 1, k = clamp(((s.x - a.x) * dx + (s.y + 1 - a.y) * dy + (s.z - a.z) * dz) / l); if (Math.hypot(a.x + dx * k - s.x, a.y + dy * k - s.y - 1, a.z + dz * k - s.z) < 2.7) return true; } return false; }
	sees(a, b) { const o = this.eye(a), h = { x: b.x, y: b.y + b.h - .15, z: b.z }, c = { x: b.x, y: b.y + b.h * .55, z: b.z }; if (this.smokey(o, c)) return 0; return clear(o, c) ? 2 : clear(o, h) ? 1 : 0; }

	update(dt) {
		this.time += dt; this.t -= dt;
		if (this.over) return;
		for (const e of this.ents) if (e.alive) { if (e.bot) this.think(e, dt); this.move(e, dt); this.hands(e, dt); }
		this.objects(dt);
		if (this.phase === 'buy') { if (this.t <= 0) { this.phase = 'live'; this.t = RULES.live; this.emit('live', {}); } return; }
		if (this.phase === 'end') { if (this.t <= 0) { if (Math.max(...this.score) >= RULES.toWin) { this.over = true; this.emit('over', { win: this.score[0] > this.score[1] ? 0 : 1 }); } else this.start(); } return; }
		// генератор
		const s = SITES[this.site], n = [0, 0]; for (const e of this.ents) if (e.alive && Math.hypot(e.x - s.x, e.z - s.z) < RULES.zone) n[e.team]++;
		const o = n[0] && !n[1] ? 0 : n[1] && !n[0] ? 1 : n[0] && n[1] ? 2 : -1; if (o !== this.owner) { this.owner = o; this.emit('zone', { o }); } if (o === 0 || o === 1) this.hold[o] += dt;
		const al = [0, 1].map(t => this.ents.filter(e => e.team === t && e.alive).length);
		if (!al[0]) this.finish(1, 'Команда выбита'); else if (!al[1]) this.finish(0, 'Все соперники выбиты'); else if (this.hold[0] >= RULES.hold) this.finish(0, 'Генератор запущен'); else if (this.hold[1] >= RULES.hold) this.finish(1, 'Соперник запустил генератор');
		else if (this.t <= 0) { const d = this.hold[0] - this.hold[1]; this.finish(Math.abs(d) < .05 ? -1 : d > 0 ? 0 : 1, Math.abs(d) < .05 ? 'Время вышло, ничья' : 'Время вышло, держали дольше'); }
	}
	finish(w, why) { if (w >= 0) this.score[w]++; for (const e of this.ents) e.money = Math.min(RULES.max, e.money + (e.team === w ? RULES.win : RULES.loss)); this.phase = 'end'; this.t = RULES.end; this.emit('end', { w, why }); }

	move(e, dt) {
		const c = e.cmd, g = GUNS[this.gun(e)], froze = this.phase === 'buy'; e.h += ((c.crouch ? 1.2 : 1.75) - e.h) * Math.min(1, dt * 12); if (!c.crouch && e.h < 1.7 && this.blocked(e.x, e.y + .02, e.z, 1.75)) e.h = Math.min(e.h, 1.2);
		let f = froze ? 0 : c.f || 0, s = froze ? 0 : c.s || 0; const l = Math.hypot(f, s); if (l > 1) { f /= l; s /= l; }
		const sp = 5.3 * g.speed * (c.crouch ? .45 : 1) * (e.aim > .5 ? .6 : 1) * (c.walk ? .5 : 1), sy = Math.sin(e.yaw), cy = Math.cos(e.yaw), wx = (-sy * f + cy * s) * sp, wz = (-cy * f - sy * s) * sp, k = Math.min(1, dt * (e.ground ? 11 : 2.2));
		e.vx += (wx - e.vx) * k; e.vz += (wz - e.vz) * k; if (c.jump && e.ground && !froze) { e.vy = 5.6; e.ground = false; this.emit('jump', { e }); } e.vy -= 16 * dt;
		for (const o of this.ents) if (o !== e && o.alive) { const dx = e.x - o.x, dz = e.z - o.z, d = Math.hypot(dx, dz); if (d < .7 && d > .001 && Math.abs(e.y - o.y) < 1.5) { e.vx += dx / d * 22 * dt; e.vz += dz / d * 22 * dt; } }
		const nx = e.x + e.vx * dt; if (!this.blocked(nx, e.y, e.z, e.h)) e.x = nx; else e.vx = 0; const nz = e.z + e.vz * dt; if (!this.blocked(e.x, e.y, nz, e.h)) e.z = nz; else e.vz = 0;
		let fl = 0; for (const b of SOLID) if (e.x > b.x0 - RAD && e.x < b.x1 + RAD && e.z > b.z0 - RAD && e.z < b.z1 + RAD && b.y1 <= e.y + .47 && b.y1 > fl) fl = b.y1;
		const was = e.ground; e.y += e.vy * dt; if (e.y <= fl || was && e.vy <= 0 && e.y - fl < .4) { if (!was && e.vy < -4) this.emit('land', { e }); e.y = fl; e.vy = 0; e.ground = true; } else e.ground = false;
		const v = Math.hypot(e.vx, e.vz); if (e.ground && v > .6) { e.stride += v * dt; if (e.stride > 2.1) { e.stride = 0; if (!c.crouch && !c.walk) { this.emit('step', { e }); this.noise.push({ x: e.x, z: e.z, team: e.team, r: 9, t: this.time }); } } }
	}
	blocked(x, y, z, h) { for (const b of SOLID) if (x > b.x0 - RAD && x < b.x1 + RAD && z > b.z0 - RAD && z < b.z1 + RAD && b.y1 > y + .46 && b.y0 < y + h) return true; return false; }

	hands(e, dt) {
		const c = e.cmd, id = this.gun(e), g = GUNS[id], am = e.ammo[id]; e.cool -= dt; e.draw = Math.max(0, e.draw - dt);
		e.aim = clamp(e.aim + (c.aim && !e.reload && !e.draw ? 6 : -7) * dt); e.spot = Math.max(0, (e.spot || 0) - dt);
		const calm = e.cool < -.06; e.heat = Math.max(0, e.heat - dt * (calm ? 9 : 1.5)); const back = Math.min(1, dt * (calm ? 9 : 2.4)); e.rp -= e.rp * back; e.ry -= e.ry * back;
		if (e.reload > 0) { e.reload -= dt; if (e.reload <= 0) { e.reload = 0; const n = Math.min(g.mag - am[0], am[1]); am[0] += n; am[1] -= n; this.emit('loaded', { e }); } }
		if (c.reload && !e.reload && am[0] < g.mag && am[1] > 0) this.startReload(e);
		if (!c.fire) e.latch = false;
		if (c.fire && this.phase !== 'buy' && e.cool <= 0 && !e.reload && !e.draw && (g.auto || !e.latch)) { e.latch = true; if (am[0] > 0) this.shoot(e, id, g, am); else { this.emit('dry', { e }); e.cool = .3; if (am[1] > 0) this.startReload(e); } }
	}
	startReload(e) { const id = this.gun(e); e.reload = GUNS[id].rel; this.emit('reload', { e, id }); }
	swap(e, to) { if (!e.alive) return; const n = to === undefined ? 1 - e.cur : to; if (n === e.cur || n === 0 && !e.inv.prim) return; e.cur = n; e.reload = 0; e.draw = .45; e.aim = 0; this.emit('swap', { e }); }
	shoot(e, id, g, am) {
		am[0]--; e.cool = 60 / g.rpm; const o = this.eye(e), v = Math.hypot(e.vx, e.vz) / 5, scoped = g.scoped !== undefined && e.aim > .85;
		const sp = (scoped ? g.scoped : g.spread * (e.aim > .6 && !g.scoped ? .6 : 1)) + g.mv * v * (e.aim > .6 ? .7 : 1) + (e.ground ? 0 : .06) + e.heat * g.spread * .22; const sm = sp * (e.cmd.crouch ? .7 : 1);
		const hits = new Map(), lines = [];
		for (let p = 0; p < (g.pel || 1); p++) {
			const a = R() * 6.283, r = Math.sqrt(R()) * sm, yaw = e.yaw + e.ry + Math.cos(a) * r, pit = e.pitch + e.rp + Math.sin(a) * r, cp = Math.cos(pit), dx = -Math.sin(yaw) * cp, dy = Math.sin(pit), dz = -Math.cos(yaw) * cp;
			const m = rayMap(o.x, o.y, o.z, dx, dy, dz, 90); let best = m.t, who = null, part = '';
			for (const q of this.ents) {
				if (!q.alive || q.team === e.team) continue; const hx = q.x - o.x, hy = q.y + q.h - .16 - o.y, hz = q.z - o.z, b = hx * dx + hy * dy + hz * dz; if (b < 0) continue; const d2 = hx * hx + hy * hy + hz * hz - b * b;
				if (d2 < .2 * .2) { const t = b - Math.sqrt(.04 - d2); if (t < best) { best = t; who = q; part = 'head'; } }
				const A = dx * dx + dz * dz, B = hx * dx + hz * dz, cc = hx * hx + hz * hz - .3 * .3, D = B * B - A * cc; if (D > 0) { const t = (B - Math.sqrt(D)) / A, y = o.y + dy * t - q.y; if (t > 0 && t < best && y > 0 && y < q.h - .32) { best = t; who = q; part = y < q.h * .42 ? 'leg' : 'body'; } }
			}
			const P = { x: o.x + dx * best, y: o.y + dy * best, z: o.z + dz * best }; lines.push({ ...P, who: who ? who.id : -1, nx: m.nx, ny: m.ny, nz: m.nz, mat: m.mat });
			if (who) { const fall = lerp(1, g.fall, clamp((best - 8) / 30)); let dm = g.dmg * fall * (part === 'head' ? g.head : part === 'leg' ? .75 : 1); const h = hits.get(who) || { dm: 0, head: false }; h.dm += dm; h.head = h.head || part === 'head'; hits.set(who, h); }
		}
		this.emit('shot', { e, id, lines }); this.noise.push({ x: e.x, z: e.z, team: e.team, r: 34, t: this.time }); e.spot = 1.2;
		for (const [q, h] of hits) this.hurt(q, h.dm, e, h.head, id);
		const n = e.heat; e.heat = Math.min(12, n + 1); e.rp = Math.min(.17, e.rp + g.kick * (e.aim > .6 ? .75 : 1) * (e.bot ? .45 : 1)); e.ry += Math.sin(n * .9 + e.id) * g.side * (e.bot ? .5 : 1) + (R() - .5) * g.side * .6;
	}
	hurt(q, dm, by, head, id) {
		if (!q.alive) return; if (q.arm > 0) { const s = dm * .38; q.arm = Math.max(0, q.arm - s * 1.4); dm -= s; } dm = Math.round(dm); q.hp -= dm; this.emit('hurt', { q, by, dm, head }); if (q.ai && !q.ai.tgt) { q.ai.alarm = { x: by.x, z: by.z, t: this.time }; }
		if (q.hp <= 0) { q.hp = 0; q.alive = false; q.d++; if (by !== q && by.team !== q.team) { by.k++; by.money = Math.min(RULES.max, by.money + RULES.kill); } this.emit('kill', { q, by, head, id }); }
	}
	toss(e, kind) { if (!e.alive || this.phase !== 'live' || !e.inv[kind]) return false; e.inv[kind] = 0; const o = this.eye(e), p = e.pitch + .16, cp = Math.cos(p), v = 14; this.proj.push({ kind, x: o.x, y: o.y, z: o.z, vx: -Math.sin(e.yaw) * cp * v + e.vx * .4, vy: Math.sin(p) * v + 1.5, vz: -Math.cos(e.yaw) * cp * v + e.vz * .4, t: kind === 'smoke' ? 1.7 : 1.8, by: e, id: R() }); this.emit('toss', { e, kind }); return true; }
	objects(dt) {
		for (const p of this.proj) {
			p.t -= dt; p.vy -= 14 * dt; let l = Math.hypot(p.vx, p.vy, p.vz) * dt, n = 0;
			while (l > .001 && n++ < 3) { const v = Math.hypot(p.vx, p.vy, p.vz) || 1, dx = p.vx / v, dy = p.vy / v, dz = p.vz / v, h = rayMap(p.x, p.y, p.z, dx, dy, dz, l + .08); if (!h.mat) { p.x += dx * l; p.y += dy * l; p.z += dz * l; break; } const go = Math.max(0, h.t - .08); p.x += dx * go; p.y += dy * go; p.z += dz * go; l -= go + .02; const d = p.vx * h.nx + p.vy * h.ny + p.vz * h.nz; p.vx = (p.vx - 2 * d * h.nx) * .5; p.vy = (p.vy - 2 * d * h.ny) * .42; p.vz = (p.vz - 2 * d * h.nz) * .5; if (v > 3) this.emit('bounce', { p }); }
			if (p.t <= 0) { p.dead = true; if (p.kind === 'smoke') { this.smokes.push({ x: p.x, y: Math.max(0, p.y - .1), z: p.z, age: 0, life: 10, id: p.id }); this.emit('smoke', { p }); } else { this.emit('boom', { p }); this.noise.push({ x: p.x, z: p.z, team: 2, r: 40, t: this.time }); for (const q of this.ents) if (q.alive && (q.team !== p.by.team || q === p.by)) { const d = Math.hypot(q.x - p.x, q.y + .9 - p.y, q.z - p.z); if (d < 6.2 && clear({ x: p.x, y: p.y + .15, z: p.z }, { x: q.x, y: q.y + .9, z: q.z })) this.hurt(q, 105 * (1 - d / 6.8), p.by, false, 'frag'); } } }
		}
		if (this.proj.some(p => p.dead)) this.proj = this.proj.filter(p => !p.dead); for (const s of this.smokes) s.age += dt; if (this.smokes.some(s => s.age > s.life)) this.smokes = this.smokes.filter(s => s.age <= s.life); if (this.noise.length) this.noise = this.noise.filter(n => this.time - n.t < .5);
	}
	// ---------- мысли бота ----------
	think(e, dt) {
		const a = e.ai, L = LEVELS[e.team === 0 && this.level === 'hard' ? 'norm' : this.level], c = e.cmd, id = this.gun(e), g = GUNS[id], s = SITES[this.site]; c.jump = false; c.reload = false; c.fire = false; c.crouch = false; c.aim = false; c.f = c.s = 0;
		a.scan -= dt;
		if (a.scan <= 0) {
			a.scan = .11; let best = null, bd = 1e9; for (const q of this.ents) { if (!q.alive || q.team === e.team) continue; const dx = q.x - e.x, dz = q.z - e.z, d = Math.hypot(dx, dz), off = Math.abs(angd(e.yaw, Math.atan2(-dx, -dz))); if (off > (a.tgt === q ? 1.7 : 1.05) && d > 3.5) continue; const v = this.sees(e, q); if (v && d * (a.tgt === q ? .6 : 1) < bd) { bd = d; best = q; a.part = v; } }
			if (best !== a.tgt) { if (best) { a.react = rnd(...L.react) * (a.alarm && this.time - a.alarm.t < 1.5 ? .7 : 1); const m = L.err * 2.2; a.err = [rnd(-m, m), rnd(-m, m) * .6]; a.headshot = R() < (L.err < .03 ? .4 : .15); } a.tgt = best; }
			if (best) { a.last = { x: best.x, y: best.y, z: best.z, t: this.time }; best.seenBy = this.time; best.seenTeam = e.team; } else for (const n of this.noise) if (n.team !== e.team && Math.hypot(n.x - e.x, n.z - e.z) < n.r * .7 && (!a.alarm || this.time - a.alarm.t > .8)) a.alarm = { x: n.x + rnd(-2, 2), z: n.z + rnd(-2, 2), t: this.time };
		}
		if (this.phase === 'buy') { const k = angd(e.yaw, (e.team ? Math.PI / 2 : -Math.PI / 2) + Math.sin(this.time + e.id * 2) * .4); e.yaw += k * dt * 2; return; }
		const am = e.ammo[id]; if (!am[0] && !e.reload) { if (e.cur === 0 && a.tgt && e.ammo[e.inv.pist][0]) this.swap(e, 1); else if (am[1]) c.reload = true; else if (e.cur === 0) this.swap(e, 1); } else if (!a.tgt && am[0] < g.mag * .45 && am[1] && (!a.last || this.time - a.last.t > 1.5)) c.reload = true; if (!a.tgt && e.cur === 1 && e.inv.prim && (e.ammo[e.inv.prim][0] || e.ammo[e.inv.prim][1])) this.swap(e, 0);
		let ty, tp = 0;
		if (a.tgt) {
			const q = a.tgt, dx = q.x - e.x, dz = q.z - e.z, d = Math.hypot(dx, dz), hy = q.y + (a.part === 1 || a.headshot ? q.h - .17 : q.h * .62), oy = e.y + e.h - .15; a.react -= dt; const calm = Math.exp(-dt * 2.6); a.err[0] = a.err[0] * calm + rnd(-1, 1) * L.err * .13; a.err[1] = a.err[1] * calm + rnd(-1, 1) * L.err * .08;
			ty = Math.atan2(-dx, -dz) + a.err[0] - e.ry * .8; tp = Math.atan2(hy - oy, d) + a.err[1] - e.rp * .8; c.aim = d > 13 || !!g.scoped; const off = Math.hypot(angd(e.yaw + e.ry, Math.atan2(-dx, -dz)), 0);
			a.st -= dt; if (a.st <= 0) { a.st = rnd(.35, .9) / L.burst; a.strafe = R() < .3 ? 0 : a.strafe > 0 ? -1 : 1; a.pause = R() < .3 * (2 - L.burst); } const stop = d > 14 && (id === 'granit' || id === 'iceberg'); c.s = stop ? a.strafe * .35 : a.strafe; if (id === 'kuvalda' && d > 7) c.f = 1; else if (d < 3) c.f = -.6; if (d > 9 && a.strafe === 0) c.crouch = true;
			if (a.react <= 0 && !a.pause && off < clamp(.5 / d, .02, .2) && (!g.scoped || e.aim > .85) && !(id === 'kuvalda' && d > 16)) c.fire = g.auto || !e.latch;
		} else {
			// куда идти
			a.nade -= dt; if (a.nade <= 0 && a.last && this.time - a.last.t < 5 && (e.inv.frag || e.inv.smoke)) { const dx = a.last.x - e.x, dz = a.last.z - e.z, d = Math.hypot(dx, dz); a.nade = rnd(3, 9); if (d > 8 && d < 21) { e.yaw = Math.atan2(-dx, -dz); e.pitch = clamp((d - 9) * .028, .02, .5); this.toss(e, e.inv.frag ? 'frag' : 'smoke'); } }
			if (!a.path.length || a.pi >= a.path.length) {
				if (a.wait > 0) a.wait -= dt; else {
					let to; if (a.via.length) { const v = a.via.shift(); to = { x: v[0], z: v[1] }; } else { const inz = this.ents.some(o => o !== e && o.alive && o.team === e.team && Math.hypot(o.x - s.x, o.z - s.z) < RULES.zone), mate = this.hold[1 - e.team] > this.hold[e.team] + 2; const cs = a.last && this.time - a.last.t < 6 && R() < .5 ? near(a.last.x, a.last.z, 3) : near(s.x, s.z, inz && !mate && R() < .6 ? 9.5 : 4, inz && !mate ? 1 : 1.6); to = point(pick(cs.length ? cs : near(s.x, s.z, 4))); a.wait = rnd(1.2, 4); }
					a.path = path(e.x, e.z, to.x, to.z, a.bias); a.pi = 1;
				}
			}
			const n = a.path[a.pi]; if (n) {
				let k = a.pi; while (k + 1 < a.path.length && k < a.pi + 7 && straight(e, a.path[k + 1])) k++; a.pi = k; const p = a.path[k], dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz); if (d < .45) a.pi++; const my = Math.atan2(-dx, -dz), r = angd(e.yaw, my); c.f = Math.cos(r); c.s = -Math.sin(r); ty = my;
				if (Math.hypot(e.vx, e.vz) < .7) { a.stuck += dt; if (a.stuck > .8) { a.stuck = 0; a.path = []; a.wait = 0; c.jump = true; } } else a.stuck = 0;
			} else { const e2 = e.team ? -1 : 1; if (a.lookT === undefined || (a.lookT -= dt) < 0) { a.lookT = rnd(.8, 2.2); a.look = Math.atan2(-(e2 * 14 + rnd(-8, 8) - e.x), -(s.z * .6 + rnd(-13, 13) - e.z)); } ty = a.look; c.crouch = e.id % 3 === 0; }
			const w = a.last && this.time - a.last.t < 3 ? a.last : a.alarm && this.time - a.alarm.t < 2.2 ? a.alarm : null; if (w) ty = Math.atan2(-(w.x - e.x), -(w.z - e.z)); if (w && n) { const p = a.path[Math.min(a.pi, a.path.length - 1)]; if (p) { const r = angd(e.yaw, Math.atan2(-(p.x - e.x), -(p.z - e.z))); c.f = Math.cos(r); c.s = -Math.sin(r); } }
		}
		const m = L.turn * dt, d = angd(e.yaw, ty); e.yaw += clamp(d * Math.min(1, dt * 11), -m, m); e.pitch += clamp((tp - e.pitch) * Math.min(1, dt * 10), -m, m);
	}
}
