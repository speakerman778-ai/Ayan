// «Полярка 2»: правила, движение, баллистика, боты. Без графики, работает и в Node.
import { MAPS } from './karty.js';

export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, k) => a + (b - a) * k;
export const angd = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const R = Math.random, rnd = (a, b) => a + R() * (b - a), pick = a => a[R() * a.length | 0], hyp = Math.hypot;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

// ---------- оружие ----------
// dmg — урон в грудь без брони у дула; v0 м/с; m кг; cal мм; kd — потеря скорости, 1/м; spread — разброс первого выстрела, рад;
// ads — множитель разброса в прицеле; mv — добавка на бегу; bloom — прогрев за выстрел; kick/side — единица отдачи вверх/вбок, рад
export const GUNS = {
	iskra: { name: 'Искра', kind: 'Пистолет', cost: 0, slot: 1, dmg: 27, rpm: 330, auto: 0, mag: 12, rel: 1.45, relE: 1.9, draw: .32, v0: 370, m: .008, cal: 9, kd: .003, spread: .0035, ads: .5, mv: .03, bloom: .0016, kick: .017, side: .004, head: 3.4, speed: 1, zoom: 1.25 },
	osa: { name: 'Оса', kind: 'Пистолет-пулемёт', cost: 12, slot: 0, dmg: 20, rpm: 820, auto: 1, mag: 32, rel: 1.9, relE: 2.4, draw: .42, v0: 410, m: .0075, cal: 9, kd: .0032, spread: .0055, ads: .55, mv: .02, bloom: .0009, kick: .0052, side: .0042, head: 2.8, speed: .97, zoom: 1.25 },
	kuvalda: { name: 'Кувалда', kind: 'Дробовик', cost: 14, slot: 0, dmg: 16, pel: 8, rpm: 72, auto: 0, mag: 6, rel: .52, relE: .52, relS: .35, shell: true, draw: .55, v0: 400, m: .0035, cal: 8.4, kd: .006, spread: .031, ads: .85, mv: .014, bloom: .002, kick: .05, side: .008, head: 1.6, speed: .93, zoom: 1.15 },
	granit: { name: 'Гранит', kind: 'Автомат', cost: 25, slot: 0, dmg: 31, rpm: 620, auto: 1, mag: 30, rel: 2.1, relE: 2.7, draw: .5, v0: 880, m: .0036, cal: 5.5, kd: .00095, spread: .0021, ads: .3, mv: .05, bloom: .0006, kick: .0078, side: .0068, head: 4, speed: .9, zoom: 1.4 },
	iceberg: { name: 'Айсберг', kind: 'Снайперская', cost: 38, slot: 0, dmg: 114, rpm: 42, auto: 0, mag: 5, rel: 2.7, relE: 3.4, draw: .75, v0: 900, m: .0098, cal: 7.8, kd: .0007, spread: .045, scoped: .0003, ads: 1, mv: .08, bloom: 0, kick: .045, side: .006, head: 2.4, speed: .82, zoom: 4 }
};
// рисунок отдачи: прирост [вбок, вверх] на каждый выстрел очереди, один и тот же всегда; дальше повторяется конец
const PAT = {
	granit: [[0, 1], [.1, 1.15], [-.1, 1.25], [-.2, 1.25], [-.3, 1.15], [-.5, 1], [-.8, .8], [-1, .6], [-.9, .45], [-.3, .35], [.6, .3], [1.1, .25], [1.3, .2], [1.2, .15], [1, .1], [.7, .1], [.2, .15], [-.5, .1], [-1.1, .05], [-1.2, .05], [-1, .05], [-.6, 0], [.1, .05], [.8, .05], [1.1, 0], [.9, 0], [.3, .05], [-.5, 0], [-.9, 0], [-.6, 0]],
	osa: [[0, 1], [-.1, 1.1], [.2, 1.1], [.4, 1], [.5, .9], [.7, .7], [.8, .5], [.4, .4], [-.4, .35], [-.9, .3], [-1.1, .2], [-1, .15], [-.8, .1], [-.2, .15], [.6, .1], [1, .1], [1.1, .05], [.8, .05], [.1, .05], [-.7, .05], [-1, 0], [-.9, 0], [-.3, .05], [.5, 0], [.9, 0], [.8, 0], [.2, 0], [-.6, 0], [-.8, 0], [-.4, 0], [.3, 0], [.6, 0]]
};
export const GEAR = { armor: { name: 'Броня', cost: 6 }, smoke: { name: 'Дым', cost: 3 }, frag: { name: 'Граната', cost: 4 }, fire: { name: 'Горючка', cost: 5 }, flash: { name: 'Вспышка', cost: 2 } };
const FUSE = { smoke: 1.9, frag: 2.3, fire: 3, flash: 1.5 }, NADES = ['frag', 'smoke', 'fire', 'flash'];
export const RULES = { buy: 8, live: 80, end: 4.5, hold: 12, zone: 4.7, start: 10, win: 20, loss: 17, kill: 2, max: 90, toWin: 6 };

// ---------- материалы: сколько джоулей съедает (на пулю 5.5 мм) ----------
// skin — джоули на каждую из двух стенок полого ящика; cm — джоули на сантиметр пути внутри; ric — угол рикошета, рад; b — упругость для гранат
const MAT = {
	conc: { cm: 180, ric: .25, b: .45 }, corr: { skin: 95, cm: 0, ric: .16, b: .42 }, wood: { skin: 60, cm: 8, solid: 25, ric: .05, b: .36 }, brick: { cm: 90, ric: .14, b: .42 },
	plast: { cm: 22, ric: .06, b: .38 }, steel: { cm: 520, ric: .36, b: .5 }, sand: { cm: 60, ric: 0, b: .1 }, gen: { cm: 260, ric: .3, b: .48 }, glass: { skin: 14, cm: 4, ric: .05, b: .45 },
	snow: { cm: 1e9, ric: .05, b: .16 }, dirt: { cm: 1e9, ric: .07, b: .26 }, asph: { cm: 1e9, ric: .14, b: .42 }
};
const mat = m => MAT[m] || MAT.conc;

// ---------- карта ----------
export let MAP = null, SOLID = [], SITES = [], HX = 30, HZ = 22.5, GROUND = 'snow';
const GS = 2.5, PADG = 5; let gw = 0, gh = 0, gox = 0, goz = 0, cStart = null, cList = null, BB = null, BG = null, seen = null, seenN = 0, VIS = 90, navOk = false;
/** сменить карту: коробки, индекс для лучей; сетка проходов строится при первом матче */
export function loadMap(id) {
	const m = MAPS[id] || MAPS[Object.keys(MAPS)[0]]; if (m === MAP) return m;
	MAP = m; SOLID = m.boxes; SITES = m.sites; HX = m.HX; HZ = m.HZ; navOk = false;
	const ga = m.ground && m.ground.a || ''; GROUND = (m.snow || 0) > .3 ? 'snow' : /asph|asf/.test(ga) ? 'asph' : /conc|beton|plit|pol/.test(ga) || m.indoor ? 'conc' : 'dirt';
	VIS = Math.min(90, 1.7 / (m.fog && m.fog.d || .001));
	const n = SOLID.length; BB = new Float64Array(n * 6); BG = new Uint8Array(n); seen = new Uint32Array(n); seenN = 0;
	gox = -HX - PADG; goz = -HZ - PADG; gw = Math.ceil((HX + PADG) * 2 / GS); gh = Math.ceil((HZ + PADG) * 2 / GS);
	const cells = Array.from({ length: gw * gh }, () => []);
	for (let i = 0; i < n; i++) {
		const b = SOLID[i], o = i * 6; BB[o] = b.x0; BB[o + 1] = b.x1; BB[o + 2] = b.y0; BB[o + 3] = b.y1; BB[o + 4] = b.z0; BB[o + 5] = b.z1; BG[i] = b.m === 'glass' ? 1 : 0;
		const a = clamp((b.x0 - gox) / GS | 0, 0, gw - 1), A = clamp((b.x1 - gox) / GS | 0, 0, gw - 1), c = clamp((b.z0 - goz) / GS | 0, 0, gh - 1), C = clamp((b.z1 - goz) / GS | 0, 0, gh - 1);
		for (let z = c; z <= C; z++) for (let x = a; x <= A; x++) cells[x + z * gw].push(i);
	}
	cStart = new Int32Array(gw * gh + 1); let k = 0; for (let i = 0; i < cells.length; i++) { cStart[i] = k; k += cells[i].length; } cStart[cells.length] = k; cList = new Int32Array(k); k = 0; for (const c of cells) for (const i of c) cList[k++] = i;
	return m;
}

// результат последнего луча: без мусора в горячих местах. hI: номер коробки, -1 земля, -2 ничего
let hT = 0, hI = -2, hA = 0, hS = 0, hO = 0;
/** see=1: луч зрения (стекло прозрачно, хватит любой преграды) */
function cast(ox, oy, oz, dx, dy, dz, max, see) {
	hT = max; hI = -2; hA = 1; hS = 1; hO = max;
	if (dy < 0 && oy >= 0) { const t = -oy / dy; if (t < hT) { hT = hO = t; hI = -1; if (see) return true; } }
	const ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12), st = ++seenN;
	let cx = clamp((ox - gox) / GS | 0, 0, gw - 1), cz = clamp((oz - goz) / GS | 0, 0, gh - 1);
	const sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, ddx = Math.abs(GS * ix), ddz = Math.abs(GS * iz);
	let tx = (gox + (cx + (dx > 0 ? 1 : 0)) * GS - ox) * ix, tz = (goz + (cz + (dz > 0 ? 1 : 0)) * GS - oz) * iz;
	for (;;) {
		const c = cx + cz * gw;
		for (let k = cStart[c], K = cStart[c + 1]; k < K; k++) {
			const i = cList[k]; if (seen[i] === st) continue; seen[i] = st; if (see && BG[i]) continue;
			const o = i * 6; let a, b, t, lo = -1e30, hi = 1e30, ax = 0;
			a = (BB[o] - ox) * ix; b = (BB[o + 1] - ox) * ix; if (a > b) { t = a; a = b; b = t; } if (a > lo) lo = a; if (b < hi) hi = b;
			a = (BB[o + 4] - oz) * iz; b = (BB[o + 5] - oz) * iz; if (a > b) { t = a; a = b; b = t; } if (a > lo) { lo = a; ax = 2; } if (b < hi) hi = b; if (lo > hi) continue;
			a = (BB[o + 2] - oy) * iy; b = (BB[o + 3] - oy) * iy; if (a > b) { t = a; a = b; b = t; } if (a > lo) { lo = a; ax = 1; } if (b < hi) hi = b;
			if (lo > 0 && lo <= hi && lo < hT) { hT = lo; hI = i; hA = ax; hO = hi; if (see) return true; }
		}
		if (tx < tz) { if (tx >= hT) break; cx += sx; if (cx < 0 || cx >= gw) break; tx += ddx; } else { if (tz >= hT) break; cz += sz; if (cz < 0 || cz >= gh) break; tz += ddz; }
	}
	hS = hA === 0 ? -Math.sign(dx) : hA === 1 ? -Math.sign(dy) : -Math.sign(dz);
	return hI > -2;
}
const matAt = i => i === -1 ? GROUND : i < 0 ? null : SOLID[i].m;
/** луч против карты: расстояние, нормаль, материал, коробка, выход из неё */
export function rayMap(ox, oy, oz, dx, dy, dz, max) {
	const on = cast(ox, oy, oz, dx, dy, dz, max, 0);
	return { t: hT, nx: on && hA === 0 ? hS : 0, ny: on && hA === 1 ? hS : 0, nz: on && hA === 2 ? hS : 0, mat: matAt(hI), b: hI >= 0 ? SOLID[hI] : null, t1: hO };
}
/** видно ли напрямую (стекло прозрачно) */
const see = (ax, ay, az, bx, by, bz) => { const dx = bx - ax, dy = by - ay, dz = bz - az, d = hyp(dx, dy, dz) || 1e-6; return !cast(ax, ay, az, dx / d, dy / d, dz / d, d - .02, 1); };
export const clear = (a, b) => see(a.x, a.y, a.z, b.x, b.y, b.z);

// коробки рядом с точкой: список для движения
const NBR = new Int32Array(2048); let nbn = 0;
function gather(x, z, r) {
	const st = ++seenN, a = clamp((x - r - gox) / GS | 0, 0, gw - 1), A = clamp((x + r - gox) / GS | 0, 0, gw - 1), c = clamp((z - r - goz) / GS | 0, 0, gh - 1), C = clamp((z + r - goz) / GS | 0, 0, gh - 1); nbn = 0;
	for (let Z = c; Z <= C; Z++) for (let X = a; X <= A; X++) { const q = X + Z * gw; for (let k = cStart[q]; k < cStart[q + 1]; k++) { const i = cList[k]; if (seen[i] === st) continue; seen[i] = st; const o = i * 6; if (x > BB[o] - r && x < BB[o + 1] + r && z > BB[o + 4] - r && z < BB[o + 5] + r) NBR[nbn++] = i; } }
}
const RAD = .3, STEP = .46;
/** стоит ли тело в преграде (по собранному списку) */
function hitAt(x, y, z, h, r = RAD) {
	if (Math.abs(x) > HX - r || Math.abs(z) > HZ - r) return true;
	for (let k = 0; k < nbn; k++) { const o = NBR[k] * 6; if (x > BB[o] - r && x < BB[o + 1] + r && z > BB[o + 4] - r && z < BB[o + 5] + r && BB[o + 3] > y + STEP && BB[o + 2] < y + h) return true; } return false;
}
let flI = -1;
/** высота опоры не выше top */
function floorAt(x, z, top, r = RAD) { let f = 0; flI = -1; for (let k = 0; k < nbn; k++) { const o = NBR[k] * 6; if (BB[o + 3] <= top && BB[o + 3] > f && x > BB[o] - r && x < BB[o + 1] + r && z > BB[o + 4] - r && z < BB[o + 5] + r) { f = BB[o + 3]; flI = NBR[k]; } } return f; }

// ---------- сетка проходов: в клетке может быть несколько этажей ----------
const CS = .5, RN = .34; let NW = 0, NH = 0, NN = 0, nFirst, nCell, nY, nX, nZ, nB, reach, nPen, nFire, FS, FT, HOLD, ZONE, COV, ROUTE, G, from, mark, stamp = 0, hF, hN;
const DX = [1, -1, 0, 0, 1, 1, -1, -1], DZ = [0, 0, 1, -1, 1, -1, 1, -1], OPP = [1, 0, 3, 2, 7, 6, 5, 4], DW = [1, 1, 1, 1, 1.42, 1.42, 1.42, 1.42];
export function buildNav() {
	if (navOk) return; navOk = true;
	NW = Math.ceil(HX * 2 / CS); NH = Math.ceil(HZ * 2 / CS); const ys = [], cs = []; nFirst = new Int32Array(NW * NH + 1);
	for (let c = 0; c < NW * NH; c++) {
		nFirst[c] = ys.length; const x = -HX + (c % NW + .5) * CS, z = -HZ + ((c / NW | 0) + .5) * CS; if (Math.abs(x) > HX - RN || Math.abs(z) > HZ - RN) continue;
		gather(x, z, RN); const cand = [0]; for (let k = 0; k < nbn; k++) { const y = BB[NBR[k] * 6 + 3]; if (y < 12 && !cand.includes(y)) cand.push(y); }
		for (const h of cand.sort((a, b) => a - b)) { let ok = true; for (let k = 0; k < nbn && ok; k++) { const o = NBR[k] * 6; if (BB[o + 3] > h + .01 && (BB[o + 3] <= h + STEP || BB[o + 2] < h + 1.78)) ok = false; } if (ok) { ys.push(h); cs.push(c); } }
	}
	NN = ys.length; nFirst[NW * NH] = NN; nY = Float32Array.from(ys); nCell = Int32Array.from(cs); nX = new Float32Array(NN); nZ = new Float32Array(NN); nB = new Int32Array(NN * 8).fill(-1);
	for (let i = 0; i < NN; i++) { nX[i] = -HX + (nCell[i] % NW + .5) * CS; nZ[i] = -HZ + ((nCell[i] / NW | 0) + .5) * CS; }
	for (let i = 0; i < NN; i++) {
		const cx = nCell[i] % NW, cz = nCell[i] / NW | 0, h = nY[i];
		for (let d = 0; d < 8; d++) {
			const X = cx + DX[d], Z = cz + DZ[d]; if (X < 0 || Z < 0 || X >= NW || Z >= NH) continue; const c = X + Z * NW; let b = -1;
			for (let j = nFirst[c]; j < nFirst[c + 1]; j++) if (nY[j] <= h + STEP && nY[j] >= h - 1.7) b = j;
			if (b < 0) continue; if (nY[b] < h - .01) { gather(nX[b], nZ[b], RN); let bad = false; for (let k = 0; k < nbn; k++) { const o = NBR[k] * 6; if (BB[o + 3] > h + STEP && BB[o + 2] < h + 1.75) bad = true; } if (bad) continue; }
			if (d > 3) { const p = DX[d] > 0 ? 0 : 1, q = DZ[d] > 0 ? 2 : 3; if (nB[i * 8 + p] < 0 || nB[i * 8 + q] < 0) continue; }
			nB[i * 8 + d] = b;
		}
	}
	G = new Float32Array(NN); from = new Int32Array(NN); mark = new Uint32Array(NN); stamp = 0; hF = new Float32Array(NN * 8 + 8); hN = new Int32Array(NN * 8 + 8); reach = new Uint8Array(NN).fill(1); nPen = new Float32Array(NN); nFire = new Uint8Array(NN);
	// достижимо = можно дойти от появления и дойти до генератора
	const s0 = MAP.spawns[0][0], fa = field(nodeAt(s0.x, 0, s0.z), 0), fb = field(nodeAt(SITES[0].x + 2.5, 0, SITES[0].z), 1);
	for (let i = 0; i < NN; i++) reach[i] = fa[i] < 1e8 && fb[i] < 1e8 ? 1 : 0;
	for (let i = 0; i < NN; i++) { let k = 0; for (let d = 0; d < 8; d++) if (nB[i * 8 + d] < 0) k++; nPen[i] = k * .1 + (nB[i * 8] < 0 && nB[i * 8 + 1] < 0 || nB[i * 8 + 2] < 0 && nB[i * 8 + 3] < 0 ? 3 : 0); }
	const zc = s => { const o = []; for (let a = 0; a < 6.28; a += .5) { const n = nodeAt(s.x + Math.cos(a) * 2.6, 0, s.z + Math.sin(a) * 2.6); if (n >= 0) o.push(n); } return o; };
	FS = SITES.map(s => field(zc(s), 1)); FT = MAP.spawns.map(l => field(l.map(s => nodeAt(s.x, 0, s.z)), 0)); ROUTE = {}; COV = new Uint8Array(NN); HOLD = [[], []]; ZONE = [[], []];
	SITES.forEach((s, S) => { for (const n of near(s.x, s.z, 17)) {
		const d = hyp(nX[n] - s.x, nZ[n] - s.z), y = nY[n] + 1.4; let ok = d < 4.3; if (ok) { if (d < 1.4 || nY[n] > 1.6) continue; } else { if (FS[S][n] * CS > 20 || (nCell[n] + (nCell[n] / NW | 0)) % 2) continue; for (let a = 0; a < 4 && !ok; a++) ok = see(nX[n], y, nZ[n], s.x + [2.4, -2.4, 0, 0][a], 1.1, s.z + [0, 0, 2.4, -2.4][a]); if (!ok) continue; }
		for (let k = 0; k < 8; k++) if (cast(nX[n], nY[n] + 1.05, nZ[n], Math.sin(k * .7854), 0, Math.cos(k * .7854), 3.2, 1)) COV[n] |= 1 << k; (d < 4.3 ? ZONE : HOLD)[S].push(n);
	} });
}
const popc = b => { let n = 0; while (b) { n += b & 1; b >>= 1; } return n; };
/** ближайший узел к точке */
function nodeAt(x, y, z) {
	const cx = clamp((x + HX) / CS | 0, 0, NW - 1), cz = clamp((z + HZ) / CS | 0, 0, NH - 1); let b = -1, bd = 1e9;
	for (let r = 0; r < 7; r++) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const X = cx + i, Z = cz + j; if (X < 0 || Z < 0 || X >= NW || Z >= NH) continue; const c = X + Z * NW; for (let n = nFirst[c]; n < nFirst[c + 1]; n++) { if (!reach[n]) continue; const d = hyp(nX[n] - x, nZ[n] - z) + Math.abs(nY[n] - y) * 2.5; if (d < bd) { bd = d; b = n; } } } if (b >= 0 && r > 0 && bd < 2) break; }
	return b;
}
const near = (x, z, r, r0 = 0) => { const o = [], a = clamp((x - r + HX) / CS | 0, 0, NW - 1), A = clamp((x + r + HX) / CS | 0, 0, NW - 1), c = clamp((z - r + HZ) / CS | 0, 0, NH - 1), C = clamp((z + r + HZ) / CS | 0, 0, NH - 1); for (let Z = c; Z <= C; Z++) for (let X = a; X <= A; X++) for (let n = nFirst[X + Z * NW]; n < nFirst[X + Z * NW + 1]; n++) { const d = hyp(nX[n] - x, nZ[n] - z); if (reach[n] && d < r && d >= r0) o.push(n); } return o; };
let hn = 0;
const push = (f, n) => { let i = hn++; while (i) { const p = i - 1 >> 1; if (hF[p] <= f) break; hF[i] = hF[p]; hN[i] = hN[p]; i = p; } hF[i] = f; hN[i] = n; };
const pop = () => { const r = hN[0], f = hF[--hn], n = hN[hn]; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= hn) break; if (c + 1 < hn && hF[c + 1] < hF[c]) c++; if (hF[c] >= f) break; hF[i] = hF[c]; hN[i] = hN[c]; i = c; } hF[i] = f; hN[i] = n; return r; };
/** поле расстояний в клетках; rev=1: сколько идти ДО источника */
function field(src, rev) {
	const F = new Float32Array(NN).fill(1e9), done = new Uint8Array(NN); hn = 0; for (const s of Array.isArray(src) ? src : [src]) if (s >= 0) { F[s] = 0; push(0, s); }
	while (hn) {
		const c = pop(); if (done[c]) continue; done[c] = 1;
		for (let d = 0; d < 8; d++) {
			if (!rev) { const n = nB[c * 8 + d]; if (n >= 0 && F[c] + DW[d] < F[n]) { F[n] = F[c] + DW[d]; push(F[n], n); } continue; }
			const X = nCell[c] % NW + DX[d], Z = (nCell[c] / NW | 0) + DZ[d]; if (X < 0 || Z < 0 || X >= NW || Z >= NH) continue;
			for (let n = nFirst[X + Z * NW]; n < nFirst[X + Z * NW + 1]; n++) if (nB[n * 8 + OPP[d]] === c && F[c] + DW[d] < F[n]) { F[n] = F[c] + DW[d]; push(F[n], n); }
		}
	} return F;
}
/** путь между узлами; bias: свои предпочтения бота по кускам 4 м */
function route(s, g, bias) {
	if (s < 0 || g < 0) return []; stamp++; hn = 0; G[s] = 0; mark[s] = stamp; from[s] = -1; const gx = nX[g], gz = nZ[g]; push(0, s);
	while (hn) {
		const c = pop(); if (c === g) { const o = []; for (let k = c; k >= 0; k = from[k]) o.push(k); return o.reverse(); }
		for (let d = 0; d < 8; d++) {
			const n = nB[c * 8 + d]; if (n < 0 || !reach[n]) continue; let w = 1 + nPen[n] + (nFire[n] ? 14 : 0); if (bias) w += bias[((nCell[n] % NW >> 3) * 7 + ((nCell[n] / NW | 0) >> 3) * 13) % bias.length]; const v = G[c] + DW[d] * w;
			if (mark[n] !== stamp || v < G[n] - 1e-4) { mark[n] = stamp; G[n] = v; from[n] = c; push(v + hyp(nX[n] - gx, nZ[n] - gz) / CS * 1.3, n); }
		}
	} return [];
}
export const path = (ax, az, bx, bz, ay = 0, by = 0) => { buildNav(); return route(nodeAt(ax, ay, az), nodeAt(bx, by, bz)).map(n => ({ x: nX[n], y: nY[n], z: nZ[n] })); };
/** для проверок: узлы сетки */
export const navInfo = () => { buildNav(); return { NN, reach, nX, nY, nZ, FS, FT, HOLD, ZONE, CS, nodeAt, near, route }; };
/** можно ли пройти по прямой */
function straight(x, y, z, bx, by, bz) {
	const d = hyp(bx - x, bz - z), n = Math.ceil(d / .22); let h = y;
	for (let i = 1; i <= n; i++) { const k = i / n, px = lerp(x, bx, k), pz = lerp(z, bz, k); gather(px, pz, RAD + .03); const f = floorAt(px, pz, h + STEP); if (h - f > .5 || hitAt(px, f, pz, 1.75, i < 4 ? RAD - .03 : RAD + .02)) return false; h = f; } return Math.abs(h - by) < .3;
}
/** пути команды к генератору (для засад): прямой и через обходы */
function routes(team, S) {
	const key = team * 2 + S; if (ROUTE[key]) return ROUTE[key]; const a = nodeAt(MAP.spawns[team][0].x, 0, MAP.spawns[team][0].z), g = ZONE[S].length ? ZONE[S][ZONE[S].length >> 1] : nodeAt(SITES[S].x + 2.5, 0, SITES[S].z), o = [route(a, g)], base = FS[S][a];
	for (const v of MAP.vias || []) { const n = nodeAt(v[0], 0, v[1]); if (n < 0 || FT[team][n] + FS[S][n] > base * 1.6 + 10) continue; o.push(route(a, n).concat(route(n, g))); } return ROUTE[key] = o.filter(r => r.length > 4);
}

// ---------- бойцы ----------
const GRAV = 12.5, JUMP = 4.45, RUN = 5.3, HS = 1.75, HC = 1.2, CLIMB = 1.36;
const NAMES = [['Ты', 'Буран', 'Плюш', 'Кекс'], ['Гвоздь', 'Хрип', 'Сова', 'Торос']];
// react: реакция, с; err: ошибка наведения, рад; turn: скорость поворота, рад/с; lag: отставание от бегущей цели, с; rec: сколько отдачи гасит; head: доля выстрелов в голову; nade: охота бросать
// push: как охотно идут на генератор
export const LEVELS = {
	easy: { react: [.575, .97], err: .0695, turn: 4.2, burst: .85, lag: .16, rec: .5, head: .05, nade: .35, push: .8 },
	norm: { react: [.31, .56], err: .047, turn: 6, burst: 1.05, lag: .1, rec: .66, head: .15, nade: .7, push: 1 },
	hard: { react: [.25, .44], err: .038, turn: 8, burst: 1.25, lag: .07, rec: .8, head: .25, nade: 1, push: 1 }
};
// товарищи игрока (и он сам, если за него играет бот)
export const ALLY = {
	easy: { ...LEVELS.norm, react: [.56, .95], err: .066, turn: 4.6, burst: .9, nade: .5 },
	norm: { ...LEVELS.norm },
	hard: { ...LEVELS.norm }
};
export const VOX = .75, VN = 13, VH = 6;

export class Match {
	constructor(level = 'norm', mapId) {
		loadMap(mapId || MAP && MAP.id); buildNav(); this.map = MAP.id; this.level = level; this.ev = []; this.time = 0; this.round = 0; this.score = [0, 0]; this.ents = []; this.smokes = []; this.fires = []; this.proj = []; this.bullets = []; this.noise = []; this.phase = 'buy'; this.t = 0; this.hold = [0, 0]; this.site = 0; this.over = false; this.lastSite = R() < .5 ? 0 : 1; this.streak = 0; this.propRay = null; this.pend = []; this.bid = 0; this.tick = 0; this.stat = { stuck: 0, embed: 0 };
		for (let t = 0; t < 2; t++) for (let i = 0; i < 4; i++) this.ents.push({ id: t * 4 + i, team: t, name: NAMES[t][i], bot: !(t === 0 && i === 0), money: RULES.start, k: 0, d: 0, inv: { prim: null, pist: 'iskra', smoke: 0, frag: 0, fire: 0, flash: 0 }, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, h: HS, sy: 0, hp: 100, arm: 0, helm: 0, alive: true, ground: true, aim: 0, rp: 0, ry: 0, kp: 0, kr: 0, reload: 0, reloadT: 1, relEmpty: false, draw: 0, cool: 0, heat: 0, climb: 0, walk: 0, hurtT: 0, tossT: 0, slow: 0, blind: 0, burnT: 9, burnK: 0, cl: null, cmd: {}, ai: {} });
		this.order = this.ents.slice(); this.me = this.ents[0]; this.start();
	}
	emit(t, d) { this.ev.push({ t, ...d }); if (this.ev.length > 600) this.ev.shift(); }
	start() {
		this.round++; this.phase = 'buy'; this.t = RULES.buy; this.hold = [0, 0]; this.smokes = []; this.fires = []; this.fireT = 0; this.fueled = []; nFire.fill(0); this.proj = []; this.bullets = []; this.noise = []; this.pend = []; this.owner = -1; this.intel = [[], []];
		if (this.streak >= 1) { this.site = 1 - this.lastSite; this.streak = 0; } else { this.site = R() < .5 ? 0 : 1; this.streak = this.site === this.lastSite ? 1 : 0; } this.lastSite = this.site;
		const roles = [0, 1].map(() => shuffle(['entry', 'cover', 'flank', R() < .5 ? 'hold' : 'flank']));
		for (const e of this.ents) {
			const i = e.id % 4, s = MAP.spawns[e.team][i]; if (!e.alive) { e.inv.prim = null; e.arm = e.helm = 0; for (const k of NADES) e.inv[k] = 0; }
			gather(s.x, s.z, RAD); Object.assign(e, { x: s.x, z: s.z, y: floorAt(s.x, s.z, .6), vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, hp: 100, alive: true, ground: true, gy: 0, h: HS, sy: 0, cool: 0, heat: 0, rp: 0, ry: 0, kp: 0, kr: 0, reload: 0, reloadT: 1, draw: .4, aim: 0, latch: false, spot: 0, stride: 0, side: 1, climb: 0, cl: null, walk: 0, hurtT: 0, tossT: 0, slow: 0, blind: 0, burnT: 9, burnK: 0, nadeK: null, nadeT: 0 }); e.gy = e.y;
			e.yaw = Math.atan2(e.x - SITES[this.site].x, e.z - SITES[this.site].z); e.cur = e.inv.prim ? 0 : 1; e.ammo = {}; for (const g of [e.inv.prim, e.inv.pist]) if (g) e.ammo[g] = [GUNS[g].mag, GUNS[g].mag * 3]; e.cmd = {}; e.ai = this.plan(e, roles[e.team][i]);
			if (e.bot) this.botBuy(e);
		}
		this.emit('round', { round: this.round, site: this.site });
	}
	gun(e) { return e.cur === 0 && e.inv.prim ? e.inv.prim : e.inv.pist; }
	buy(e, id) {
		if (this.phase !== 'buy' || !e.alive) return false; const w = GUNS[id], g = GEAR[id]; if (!w && !g) return false; const c = (w || g).cost; if (e.money < c) return false;
		if (w) { if (e.inv.prim === id || w.slot !== 0) return false; if (e.inv.prim) e.money += GUNS[e.inv.prim].cost * (e.bought === this.round ? 1 : 0); e.inv.prim = id; e.bought = this.round; e.ammo[id] = [w.mag, w.mag * 3]; e.cur = 0; e.draw = w.draw; e.reload = 0; }
		else if (id === 'armor') { if (e.arm >= 100 && e.helm >= 100) return false; e.arm = e.helm = 100; } else { if (e.inv[id]) return false; e.inv[id] = 1; }
		e.money -= c; this.emit('buy', { e, id }); return true;
	}
	botBuy(e) { const m = e.money; if (!e.inv.prim) { if (m >= 38 && R() < .2) this.buy(e, 'iceberg'); else if (m >= 25) this.buy(e, 'granit'); else if (m >= 14 && R() < .35) this.buy(e, 'kuvalda'); else if (m >= 12 && (m > 16 || R() < .5)) this.buy(e, 'osa'); } if (R() < .85) this.buy(e, 'armor'); if (R() < .55) this.buy(e, 'frag'); if (R() < .4) this.buy(e, 'smoke'); if (R() < .3) this.buy(e, 'fire'); if (R() < .35) this.buy(e, 'flash'); }

	eye(e) { return { x: e.x, y: e.y + e.sy + e.h - .15, z: e.z }; }
	/** сколько дыма на луче; больше метра — не видно */
	smokey(a, b) { return this.fogged(a.x, a.y, a.z, b.x, b.y, b.z); }
	fogged(ax, ay, az, bx, by, bz) {
		for (const s of this.smokes) {
			if (!s.n) continue; const dx = bx - ax, dy = by - ay, dz = bz - az, l = hyp(dx, dy, dz) || 1e-6, k = clamp(((s.x - ax) * dx + (s.y + 1 - ay) * dy + (s.z - az) * dz) / (l * l)), R0 = VN * VOX * .6; if (hyp(ax + dx * k - s.x, ay + dy * k - s.y - 1, az + dz * k - s.z) > R0) continue;
			let sum = 0; const c = k * l, t0 = Math.max(0, c - R0), t1 = Math.min(l, c + R0);
			for (let t = t0; t < t1; t += .35) { const u = t / l, X = (ax + dx * u - s.ox) / VOX | 0, Y = (ay + dy * u - s.oy) / VOX | 0, Z = (az + dz * u - s.oz) / VOX | 0; if (ax + dx * u < s.ox || az + dz * u < s.oz || ay + dy * u < s.oy || X >= VN || Y >= VH || Z >= VN) continue; const o = s.grid[X + Z * VN + Y * VN * VN]; if (o && o <= s.n && s.cut[o - 1] <= .5 && (sum += .35) > .9) return true; }
		} return false;
	}
	/** 2 — видно тело, 1 — только голова, 0 — не видно (стены, дым, туман) */
	sees(a, b) {
		const ox = a.x, oy = a.y + a.sy + a.h - .15, oz = a.z, cy = b.y + b.h * .58, hy = b.y + b.h - .13; if (hyp(b.x - ox, b.z - oz) > VIS) return 0;
		const v = see(ox, oy, oz, b.x, cy, b.z) ? 2 : see(ox, oy, oz, b.x, hy, b.z) ? 1 : 0; return v && this.fogged(ox, oy, oz, b.x, v === 2 ? cy : hy, b.z) ? 0 : v;
	}

	update(dt) {
		if (dt > .035) { const n = Math.ceil(dt / .025); for (let i = 0; i < n; i++) this.update(dt / n); return; }
		if (this.over || !(dt > 0)) return; this.time += dt; this.t -= dt; this.tick++;
		this.order.reverse(); this.paths = 1; // порядок чередуется, чтобы никто не ходил первым
		for (const e of this.order) { e.hurtT = Math.max(0, e.hurtT - dt); e.tossT = Math.max(0, e.tossT - dt); e.blind = Math.max(0, e.blind - dt); e.burnT += dt; if (e.alive) { if (e.bot) this.think(e, dt); this.move(e, dt); this.hands(e, dt); } }
		this.crowd(); this.fly(dt); this.objects(dt);
		if (this.phase === 'buy') { if (this.t <= 0) { this.phase = 'live'; this.t = RULES.live; this.emit('live', {}); } return; }
		if (this.phase === 'end') { if (this.t <= 0) { if (Math.max(...this.score) >= RULES.toWin) { this.over = true; this.emit('over', { win: this.score[0] > this.score[1] ? 0 : 1 }); } else this.start(); } return; }
		// генератор
		const s = SITES[this.site]; let n0 = 0, n1 = 0, a0 = 0, a1 = 0; for (const e of this.ents) if (e.alive) { const z = hyp(e.x - s.x, e.z - s.z) < RULES.zone ? 1 : 0; if (e.team) { a1++; n1 += z; } else { a0++; n0 += z; } }
		const o = n0 && !n1 ? 0 : n1 && !n0 ? 1 : n0 && n1 ? 2 : -1; if (o !== this.owner) { this.owner = o; this.emit('zone', { o }); } if (o === 0 || o === 1) this.hold[o] += dt;
		if (!a0 && !a1) this.finish(-1, 'Выбиты все, ничья'); else if (!a0) this.finish(1, 'Команда выбита'); else if (!a1) this.finish(0, 'Все соперники выбиты'); else if (this.hold[0] >= RULES.hold) this.finish(0, 'Генератор запущен'); else if (this.hold[1] >= RULES.hold) this.finish(1, 'Соперник запустил генератор');
		else if (this.t <= 0) { const d = this.hold[0] - this.hold[1]; this.finish(Math.abs(d) < .05 ? -1 : d > 0 ? 0 : 1, Math.abs(d) < .05 ? 'Время вышло, ничья' : 'Время вышло, держали дольше'); }
	}
	finish(w, why) { if (w >= 0) this.score[w]++; for (const e of this.ents) e.money = Math.min(RULES.max, e.money + (e.team === w ? RULES.win : RULES.loss)); this.phase = 'end'; this.t = RULES.end; this.emit('end', { w, why }); }

	// ---------- движение ----------
	maxSpeed(e) { const c = e.cmd; return RUN * GUNS[this.gun(e)].speed * (e.h < 1.5 || c.crouch ? .42 : 1) * lerp(1, .6, e.aim) * (c.walk ? .5 : 1) * ((c.f || 0) < -.1 ? .85 : 1) * (1 - .5 * e.slow) * (e.reload > 0 ? .92 : 1); }
	move(e, dt) {
		if (e.cl) { this.climbing(e, dt); return; }
		const c = e.cmd, froze = this.phase === 'buy'; gather(e.x, e.z, 1.4);
		// присед: плавно, под низким потолком не встать
		const was = e.h; let h = e.h + clamp(((c.crouch ? HC : HS) - e.h) * Math.min(1, dt * 13), -3.6 * dt, 3.6 * dt); if (h > e.h && hitAt(e.x, e.y, e.z, h + .02)) h = e.h; e.h = h; if (!e.ground && h < was) e.y += (was - h) * .5;
		let f = froze ? 0 : c.f || 0, s = froze ? 0 : c.s || 0; const l = hyp(f, s); if (l > 1) { f /= l; s /= l; } if (!isFinite(f + s)) f = s = 0;
		const sn = Math.sin(e.yaw), cs = Math.cos(e.yaw), max = this.maxSpeed(e), wl = Math.min(1, l), wx = wl > .01 ? (-sn * f + cs * s) / Math.min(1, hyp(f, s)) : 0, wz = wl > .01 ? (-cs * f - sn * s) / Math.min(1, hyp(f, s)) : 0, want = max * wl;
		e.slow = Math.max(0, e.slow - dt * 2.2);
		if (e.ground) {
			// трение и разгон: встречное нажатие тормозит втрое быстрее, чем просто отпустить
			let v = hyp(e.vx, e.vz); if (v > .001) { const k = Math.max(0, v - Math.max(v, 1.7) * 5.6 * dt) / v; e.vx *= k; e.vz *= k; }
			const add = want - (e.vx * wx + e.vz * wz); if (add > 0) { const a = Math.min(add, 6.4 * Math.max(want, 2) * dt); e.vx += wx * a; e.vz += wz * a; }
		} else if (want > 0) { const add = Math.min(want, 1.1) - (e.vx * wx + e.vz * wz); if (add > 0) { const v0 = Math.max(hyp(e.vx, e.vz), 1.6), a = Math.min(add, 9 * dt); e.vx += wx * a; e.vz += wz * a; const v = hyp(e.vx, e.vz); if (v > v0) { e.vx *= v0 / v; e.vz *= v0 / v; } } }
		if (c.jump && !froze) { if ((c.f || 0) >= -.05 && Math.abs(c.s || 0) < .75 && this.tryClimb(e)) return; if (e.ground) { e.vy = JUMP * (1 - .3 * e.slow); e.ground = false; e.jt = .5; this.emit('jump', { e }); this.loud(e, 8); } }
		if (!e.ground) { e.jt = (e.jt || 0) - dt; if (e.jt > 0 && (c.f || 0) > .4 && this.tryClimb(e)) return; e.vy = Math.max(-40, e.vy - GRAV * dt); }
		// скольжение вдоль стен: по осям, точно до касания
		const ox = e.x, oz = e.z; e.x = this.slide(e, e.vx * dt, 0); e.z = this.slide(e, e.vz * dt, 1);
		if (hitAt(e.x, e.y, e.z, Math.min(e.h, 1.1))) this.unstick(e);
		const y0 = e.y, wasG = e.ground; if (!wasG) { const up = e.vy * dt; if (up > 0) { let top = 1e9; for (let k = 0; k < nbn; k++) { const o = NBR[k] * 6; if (BB[o + 2] >= e.y + e.h - .05 && BB[o + 2] < top && e.x > BB[o] - RAD && e.x < BB[o + 1] + RAD && e.z > BB[o + 4] - RAD && e.z < BB[o + 5] + RAD) top = BB[o + 2]; } if (e.y + up + e.h > top) e.vy = 0; else e.y += up; } else e.y += up; }
		const fl = floorAt(e.x, e.z, y0 + STEP);
		if (wasG && y0 - fl < STEP) { if (fl !== y0) { e.sy = clamp(e.sy + y0 - fl, -.95, .95); e.y = fl; } } else if (e.y <= fl && e.vy <= 0 || e.y < fl - .001) {
			if (!wasG) { const v = -e.vy; if (e.y < fl) e.sy = clamp(e.sy + Math.min(0, y0 - fl), -.5, .5); if (v > 2.5) { e.slow = Math.max(e.slow, clamp(v / 9, .25, 1)); const k = 1 - .3 * clamp(v / 6); e.vx *= k; e.vz *= k; this.emit('land', { e, v }); this.loud(e, 6 + v); } if (v > 7.6) this.hurt(e, (v - 7.4) * 15, e, false, 'fall', 'leg', e.x, e.y, e.z, 0, -v, 0); }
			e.y = fl; e.vy = 0; e.ground = true;
		} else e.ground = false;
		if (e.ground) { e.gy = e.y; e.fm = flI < 0 ? GROUND : SOLID[flI].m; } e.sy *= Math.exp(-dt * 12); if (Math.abs(e.sy) < .002) e.sy = 0;
		const v = hyp(e.x - ox, e.z - oz) / dt; e.walk += ((e.ground ? clamp(v / RUN) : 0) - e.walk) * Math.min(1, dt * 12);
		if (e.ground && v > .5) { e.stride += v * dt; if (e.stride > .5 + .21 * v) { e.stride = 0; e.side = -e.side; const quiet = c.walk || c.crouch || v < 2.7; this.emit('step', { e, side: e.side, mat: e.fm, x: e.x, z: e.z, vol: quiet ? .3 : 1 }); if (!quiet) this.loud(e, 12); } }
	}
	loud(e, r) { this.noise.push({ x: e.x, z: e.z, y: e.y, team: e.team, r, t: this.time, by: e }); }
	slide(e, d, ax) {
		const q = ax ? e.z : e.x, p = ax ? e.x : e.z, a = ax ? 4 : 0, b = ax ? 0 : 4, lim = (ax ? HZ : HX) - RAD - .001; let n = clamp(q + d, -lim, lim), hit = n !== q + d; if (!d) return q;
		for (let k = 0; k < nbn; k++) { const o = NBR[k] * 6; if (BB[o + 3] <= e.y + STEP || BB[o + 2] >= e.y + e.h || p <= BB[o + b] - RAD || p >= BB[o + b + 1] + RAD) continue; const lo = BB[o + a] - RAD, hi = BB[o + a + 1] + RAD; if (d > 0 && q <= lo + .01 && n > lo) { n = lo; hit = true; } else if (d < 0 && q >= hi - .01 && n < hi) { n = hi; hit = true; } }
		if (hit) { if (ax) e.vz = 0; else e.vx = 0; } return n;
	}
	/** если тело оказалось внутри коробки, вытолкнуть к ближайшей грани */
	unstick(e) {
		this.stat.embed++; let bx = 0, bz = 0, bd = 1e9;
		for (let k = 0; k < nbn; k++) { const o = NBR[k] * 6; if (BB[o + 3] <= e.y + STEP || BB[o + 2] >= e.y + 1.1 || e.x <= BB[o] - RAD || e.x >= BB[o + 1] + RAD || e.z <= BB[o + 4] - RAD || e.z >= BB[o + 5] + RAD) continue; const c = [[BB[o] - RAD - e.x, 0], [BB[o + 1] + RAD - e.x, 0], [0, BB[o + 4] - RAD - e.z], [0, BB[o + 5] + RAD - e.z]]; for (const [x, z] of c) { const d = Math.abs(x + z); if (d < bd && !hitAt(e.x + x * 1.001, e.y, e.z + z * 1.001, 1.1)) { bd = d; bx = x * 1.001; bz = z * 1.001; } } }
		if (bd < 2) { e.x += bx; e.z += bz; } else { const n = nodeAt(e.x, e.y, e.z); if (n >= 0) { e.x = nX[n]; e.y = nY[n]; e.z = nZ[n]; } } gather(e.x, e.z, 1.4);
	}
	/** перелезть препятствие до 1.35 м прямо перед собой */
	tryClimb(e) {
		const dx = -Math.sin(e.yaw), dz = -Math.cos(e.yaw), gy = e.ground ? e.y : Math.min(e.gy, e.y); let s = 0;
		for (s = .04; s < .56; s += .06) { let on = false; for (let k = 0; k < nbn && !on; k++) { const o = NBR[k] * 6, x = e.x + dx * s, z = e.z + dz * s; if (BB[o + 3] > e.y + STEP && BB[o + 2] < e.y + 1 && x > BB[o] - RAD && x < BB[o + 1] + RAD && z > BB[o + 4] - RAD && z < BB[o + 5] + RAD) on = true; } if (on) break; } if (s >= .56) return false;
		const x1 = e.x + dx * (s + .36), z1 = e.z + dz * (s + .36), top = floorAt(x1, z1, gy + CLIMB); if (top < e.y + STEP + .001 || hitAt(x1, top, z1, HC - .02) || hitAt(e.x, e.y, e.z, top - e.y + HC)) return false;
		e.cl = { k: 0, T: .35 + .25 * clamp((top - e.y) / CLIMB), x0: e.x, y0: e.y, z0: e.z, x1, y1: top, z1, dx, dz }; e.climb = .001; e.vx = e.vy = e.vz = 0; e.ground = false; e.aim = 0; e.reload = 0; this.emit('climb', { e, h: top - e.y, T: e.cl.T }); this.loud(e, 8); return true;
	}
	climbing(e, dt) {
		const c = e.cl; c.k = Math.min(1, c.k + dt / c.T); const u = clamp(c.k / .72), w = clamp((c.k - .4) / .6), s = v => v * v * (3 - 2 * v); e.x = lerp(c.x0, c.x1, s(w)); e.z = lerp(c.z0, c.z1, s(w)); e.y = lerp(c.y0, c.y1, s(u)); e.climb = clamp(c.k, .001, .999); e.walk *= .8;
		e.h += (lerp(HS, HC, Math.sin(c.k * Math.PI)) - e.h) * Math.min(1, dt * 14); if (c.k >= .5) { gather(e.x, e.z, RAD); if (hitAt(c.x1, c.y1, c.z1, e.h)) e.h = Math.max(HC, e.h - dt * 4); }
		if (c.k >= 1) { e.cl = null; e.climb = 0; e.y = c.y1; e.gy = e.y; e.ground = true; e.vx = c.dx * 1.9; e.vz = c.dz * 1.9; e.slow = Math.max(e.slow, .3); gather(e.x, e.z, 1.4); if (hitAt(e.x, e.y, e.z, e.h)) e.h = HC; }
	}
	/** люди не проходят друг сквозь друга */
	crowd() {
		for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
			const a = this.ents[i], b = this.ents[j]; if (!a.alive || !b.alive || Math.abs(a.y - b.y) > 1.5) continue; let dx = a.x - b.x, dz = a.z - b.z, d = hyp(dx, dz); const D = RAD * 2 - .02; if (d >= D) continue; if (d < .001) { dx = 1; dz = 0; d = 1; }
			dx /= d; dz /= d; const o = (D - Math.min(d, D)) * .5, n = (a.vx - b.vx) * dx + (a.vz - b.vz) * dz; if (n < 0) { a.vx -= dx * n * .5; a.vz -= dz * n * .5; b.vx += dx * n * .5; b.vz += dz * n * .5; }
			if (!a.cl) { gather(a.x, a.z, .8); a.x = this.nudge(a, dx * o, 0); a.z = this.nudge(a, dz * o, 1); } if (!b.cl) { gather(b.x, b.z, .8); b.x = this.nudge(b, -dx * o, 0); b.z = this.nudge(b, -dz * o, 1); }
		}
	}
	nudge(e, d, ax) { const vx = e.vx, vz = e.vz, r = this.slide(e, d, ax); e.vx = vx; e.vz = vz; return r; }

	// ---------- руки, стрельба ----------
	/** нынешний разброс, рад (для прицела на экране тоже) */
	spreadOf(e) {
		const g = GUNS[this.gun(e)], sc = g.scoped !== undefined && e.aim > .85, vr = clamp((hyp(e.vx, e.vz) / (RUN * g.speed) - .28) / .72); let s = sc ? g.scoped : g.spread * lerp(1, g.ads, e.aim);
		if (e.cmd.crouch) s *= .75; s += g.bloom * Math.min(e.heat, 12) * lerp(1, .7, e.aim) + g.mv * Math.pow(vr, 1.25) * lerp(1, .75, e.aim); if (!e.ground) s += .07; else s += .02 * Math.max(0, e.slow - .2); return s;
	}
	hands(e, dt) {
		const c = e.cmd, id = this.gun(e), g = GUNS[id], am = e.ammo[id]; e.cool -= dt; e.draw = Math.max(0, e.draw - dt); const busy = !!e.cl; if (!c.nade) e.latchN = false; else if (!e.latchN) { e.latchN = true; this.toss(e, c.nade); } if (e.nadeK && (e.nadeT -= dt) <= 0) this.release(e);
		e.aim = clamp(e.aim + (c.aim && !e.reload && !e.draw && !busy ? (g.scoped !== undefined ? 4.2 : 5.5) : -7) * dt); e.spot = Math.max(0, (e.spot || 0) - dt);
		// отдача: цель (kp, kr) скачет по таблице, взгляд (rp, ry) догоняет плавно
		const calm = e.cool < -.05; e.heat = Math.max(0, e.heat - dt * (calm ? 11 : 0)); if (calm) { const b = Math.exp(-dt * 6.5); e.kp *= b; e.kr *= b; } else { const b = Math.exp(-dt * .5); e.kp *= b; }
		const q = Math.min(1, dt * 26); e.rp += (e.kp - e.rp) * q; e.ry += (e.kr - e.ry) * q;
		if (e.reload > 0) {
			if (g.shell && c.fire && !e.latch && am[0] > 0) { e.reload = 0; e.cool = Math.max(e.cool, .12); }
			else if ((e.reload -= dt) <= 0) {
				e.reload = 0; if (g.shell) { if (!e.shellIn) { e.shellIn = true; e.reload = e.reloadT = g.rel; } else { am[0]++; am[1]--; const more = am[0] < g.mag && am[1] > 0; this.emit('loaded', { e, id, shell: true, more }); if (more) { e.reload = e.reloadT = g.rel; this.emit('reload', { e, id, shell: true }); } } }
				else { const n = Math.min(g.mag + (am[0] > 0 ? 1 : 0) - am[0], am[1]); am[0] += n; am[1] -= n; this.emit('loaded', { e, id }); }
			}
		}
		if (c.reload && !e.reload && !busy && am[0] < g.mag && am[1] > 0) this.startReload(e);
		if (!c.fire) e.latch = false;
		if (c.fire && this.phase !== 'buy' && e.cool <= 0 && !e.reload && !e.draw && !busy && (g.auto || !e.latch)) { e.latch = true; if (am[0] > 0) this.shoot(e, id, g, am, dt); else { this.emit('dry', { e }); e.cool = .3; if (am[1] > 0) this.startReload(e); } }
	}
	startReload(e) { const id = this.gun(e), g = GUNS[id]; e.relEmpty = !e.ammo[id][0]; e.shellIn = false; e.reload = e.reloadT = g.shell ? g.relS : e.relEmpty ? g.relE : g.rel; this.emit('reload', { e, id, empty: e.relEmpty }); }
	swap(e, to) { if (!e.alive || e.cl || e.nadeK) return; const n = to === undefined ? 1 - e.cur : to; if (n === e.cur || n === 0 && !e.inv.prim) return; e.cur = n; e.reload = 0; e.draw = GUNS[this.gun(e)].draw; e.aim = 0; e.heat = 0; this.emit('swap', { e }); }
	shoot(e, id, g, am, dt) {
		am[0]--; e.cool = Math.max(e.cool, -dt) + 60 / g.rpm; const o = this.eye(e), sm = this.spreadOf(e), n = e.heat + .01 | 0;
		const Y = e.yaw + e.ry, P = e.pitch + e.rp, cp0 = Math.cos(P); this.emit('shot', { e, id, dx: -Math.sin(Y) * cp0, dy: Math.sin(P), dz: -Math.cos(Y) * cp0 }); this.loud(e, 45); e.spot = 1.2;
		for (let p = 0; p < (g.pel || 1); p++) {
			// дробь ложится ровнее: круг поделён на доли
			const a = g.pel ? (p + R()) / g.pel * 6.283 : R() * 6.283, r = g.pel ? Math.sqrt((p % 3 + R()) / 3) * sm : Math.pow(R(), .65) * sm, y = Y + Math.cos(a) * r, t = P + Math.sin(a) * r, cp = Math.cos(t), v = g.v0 * (.985 + R() * .03);
			this.bullets.push({ id: ++this.bid, x: o.x, y: o.y, z: o.z, px: o.x, py: o.y, pz: o.z, ox: o.x, oy: o.y, oz: o.z, vx: -Math.sin(y) * cp * v, vy: Math.sin(t) * v, vz: -Math.cos(y) * cp * v, by: e, gun: id, trace: g.auto ? this.bid % 3 === 0 : p < 3, life: 1.2, ric: 0, skip: null, wz: 0, dead: false });
		}
		e.heat = Math.min(30, n + 1); const k = (e.aim > .6 ? .8 : 1) * (e.cmd.crouch ? .85 : 1) * (e.bot ? .6 : 1), pt = PAT[id];
		if (pt) { const q = pt[n < pt.length ? n : pt.length - 8 + n % 8]; e.kr -= q[0] * g.side * k; e.kp += q[1] * g.kick * k; } else { e.kp += g.kick * k; e.kr += (R() - .5) * g.side * k; } e.kp = Math.min(e.kp, .2);
	}

	// ---------- полёт пуль ----------
	fly(dt) {
		const B = this.bullets; let w = 0; for (let i = 0; i < B.length; i++) if (!B[i].dead) B[w++] = B[i]; B.length = w;
		for (let i = 0; i < w; i++) this.flight(B[i], dt);
		if (this.pend.length) { const l = this.pend; this.pend = []; for (const h of l) this.hurt(h.q, h.dm, h.by, h.head, h.id, h.part, h.x, h.y, h.z, h.ix, h.iy, h.iz); }
	}
	impact(x, y, z, nx, ny, nz, m, E, out, ric, id) { this.emit('impact', { x, y, z, nx, ny, nz, mat: m, k: clamp(Math.sqrt(E / 1800), .1, 1), out, ric, id }); }
	flight(b, dt) {
		const g = GUNS[b.gun], cs = Math.pow(g.cal / 5.5, 1.5); b.px = b.x; b.py = b.y; b.pz = b.z; b.life -= dt; b.vy -= 9.81 * dt; let v = hyp(b.vx, b.vy, b.vz); if (b.life <= 0 || v < 30) { b.dead = true; return; }
		let left = Math.log(1 + g.kd * v * dt) / g.kd; const k0 = Math.exp(-g.kd * left); b.vx *= k0; b.vy *= k0; b.vz *= k0; v *= k0;
		for (let n = 0; n < 12 && left > 1e-4; n++) {
			const dx = b.vx / v, dy = b.vy / v, dz = b.vz / v; cast(b.x, b.y, b.z, dx, dy, dz, left, 0); let best = hT, who = null, pr = null; const I = hI, A = hA, S = hS, T1 = hO;
			if (this.propRay) { const p = this.propRay(b.x, b.y, b.z, dx, dy, dz, best); if (p && p.t < best && p !== b.prop) { best = p.t; pr = p; } }
			for (const q of this.ents) { if (!q.alive || q.team === b.by.team || q === b.skip) continue; const t = this.bodyHit(q, b.x, b.y, b.z, dx, dy, dz, best); if (t >= 0) { best = t; who = q; b.part = PART; } }
			this.pass(b, dx, dy, dz, best, who); if (this.smokes.length) this.pierce(b, dx, dy, dz, best);
			b.x += dx * best; b.y += dy * best; b.z += dz * best; left -= best; let E = .5 * g.m * v * v;
			if (Math.abs(b.x) > HX + 4.5 || Math.abs(b.z) > HZ + 4.5 || b.y > 45) { b.dead = true; return; }
			if (who) { this.wound(who, b, g, E, dx, dy, dz, v); b.skip = who; const k = who.arm > 0 && b.part !== 'leg' ? .25 : .55; if (E * k * k < 60 || g.pel) { b.dead = true; return; } b.vx *= k; b.vy *= k; b.vz *= k; v *= k; continue; }
			if (pr) { const J = g.m * v; if (pr.push) pr.push(dx * J, dy * J, dz * J); this.impact(b.x, b.y, b.z, -dx, -dy, -dz, pr.mat || 'steel', E, false, false, b.by.id); E -= 190 * cs; if (E < 50) { b.dead = true; return; } const k = Math.sqrt(2 * E / g.m) / v, st = Math.min(.5, left); b.vx *= k; b.vy *= k; b.vz *= k; v *= k; b.x += dx * st; b.y += dy * st; b.z += dz * st; left -= st; continue; }
			if (I === -2) return;
			// преграда: рикошет, пробитие или остановка
			const m = matAt(I), M = mat(m), nx = A === 0 ? S : 0, ny = A === 1 ? S : 0, nz = A === 2 ? S : 0, dn = Math.abs(dx * nx + dy * ny + dz * nz), ang = Math.asin(Math.min(1, dn));
			if (M.ric && ang < M.ric && b.ric < 2 && !g.pel && R() < 1.15 - ang / M.ric) {
				this.impact(b.x, b.y, b.z, nx, ny, nz, m, E * .5, false, true, b.by.id); b.ric++; const d = b.vx * nx + b.vy * ny + b.vz * nz, k = .62 + R() * .2, j = v * .05; b.vx = (b.vx - 1.7 * d * nx) * k + rnd(-j, j); b.vy = (b.vy - 1.7 * d * ny) * k + rnd(-j, j); b.vz = (b.vz - 1.7 * d * nz) * k + rnd(-j, j); v = hyp(b.vx, b.vy, b.vz); b.x += nx * .003; b.y += ny * .003; b.z += nz * .003; left *= k; b.skip = null; b.trace = true; continue;
			}
			this.impact(b.x, b.y, b.z, nx, ny, nz, m, E, false, false, b.by.id); if (I === -1) { b.dead = true; return; }
			let th = T1 - best, i = I, last = I, tot = 0; const E0 = E;
			for (let q = 0; q < 4; q++) { // сквозь прижатые друг к другу коробки
				const mm = mat(SOLID[i].m), thin = th < .5, sk = 1 / Math.max(.3, dn); let c = th * 100 * (mm.solid && thin ? mm.solid : mm.cm); if (mm.skin && !(mm.solid && thin)) c += mm.skin * sk * (th < .22 ? 1 : 2); E -= c * cs; tot += th; last = i; if (E < 45) { b.dead = true; return; }
				const X = b.x + dx * (tot + .002), Y = b.y + dy * (tot + .002), Z = b.z + dz * (tot + .002); i = inBox(X, Y, Z); if (i < 0) break; th = exitOf(i, X, Y, Z, dx, dy, dz) + .002;
			}
			b.x += dx * (tot + .002); b.y += dy * (tot + .002); b.z += dz * (tot + .002); left -= tot; b.skip = null; exitOf(last, b.x - dx * .003, b.y - dy * .003, b.z - dz * .003, dx, dy, dz);
			this.impact(b.x, b.y, b.z, exA === 0 ? exS : 0, exA === 1 ? exS : 0, exA === 2 ? exS : 0, SOLID[last].m, E, true, false, b.by.id);
			const k = Math.sqrt(E / E0), j = (.012 + .11 * (1 - E / E0)) * v * k; b.vx = b.vx * k + rnd(-j, j); b.vy = b.vy * k + rnd(-j, j); b.vz = b.vz * k + rnd(-j, j); v = hyp(b.vx, b.vy, b.vz); b.wall = (b.wall || 0) + 1;
		}
	}
	/** пуля прошла рядом: свист игроку, подавление ботам */
	pass(b, dx, dy, dz, len, who) {
		for (const q of this.ents) {
			if (!q.alive || q.team === b.by.team || q === who || b.wz >> q.id & 1) continue; const ex = q.x - b.x, ey = q.y + q.h - .15 - b.y, ez = q.z - b.z, t = ex * dx + ey * dy + ez * dz; if (t < 0 || t > len) continue; const d = hyp(ex - dx * t, ey - dy * t, ez - dz * t); if (d > 2) continue; b.wz |= 1 << q.id;
			if (q === this.me) this.emit('whiz', { x: b.x + dx * t, y: b.y + dy * t, z: b.z + dz * t, d }); if (q.bot) { const a = q.ai; a.sup = Math.min(3, (a.sup || 0) + (2.2 - d) * (GUNS[b.gun].pel ? .12 : .3)); if (!a.tgt) this.hear(q, b.by.x, b.by.z, 3); }
		}
	}
	/** попадание в тело: расстояние или -1; зона в PART */
	bodyHit(q, ox, oy, oz, dx, dy, dz, max) {
		const cx = q.x - ox, cz = q.z - oz, cy = q.y + .9 - oy, m = cx * dx + cy * dy + cz * dz; if (m < -1.2 || m > max + 1.2 || cx * cx + cy * cy + cz * cz - m * m > 1.3) return -1; let best = max, on = false;
		const hx = cx - Math.sin(q.yaw) * .08, hy = q.y + q.h - .13 - oy, hz = cz - Math.cos(q.yaw) * .08, b = hx * dx + hy * dy + hz * dz, d2 = hx * hx + hy * hy + hz * hz - b * b; if (d2 < .015625) { const t = b - Math.sqrt(.015625 - d2); if (t > 0 && t < best) { best = t; on = true; PART = 'head'; } }
		const A = dx * dx + dz * dz, B = cx * dx + cz * dz, C = cx * cx + cz * cz, wy = .48 * q.h;
		for (let k = 0; k < 2; k++) {
			const r = k ? .2 : .23, y0 = q.y + (k ? 0 : wy) - oy, y1 = q.y + (k ? wy : q.h - .3) - oy, D = B * B - A * (C - r * r); if (D < 0) continue; let t0, t1; if (A > 1e-9) { const s = Math.sqrt(D); t0 = (B - s) / A; t1 = (B + s) / A; } else { if (C > r * r) continue; t0 = -1e9; t1 = 1e9; }
			const a = y0 / (dy || 1e-9), c = y1 / (dy || 1e-9); t0 = Math.max(t0, Math.min(a, c)); t1 = Math.min(t1, Math.max(a, c)); if (t0 > t1 || t0 <= 0 || t0 >= best) continue; best = t0; on = true; PART = k ? 'leg' : dy * t0 + oy - q.y > .64 * q.h ? 'chest' : 'belly';
		} return on ? best : -1;
	}
	/** урон = остаток энергии × зона × броня; дробины одного выстрела складываются */
	wound(q, b, g, E, dx, dy, dz, v) {
		const part = b.part, head = part === 'head'; let dm = g.dmg * E / (.5 * g.m * g.v0 * g.v0) * (head ? g.head : part === 'belly' ? 1.12 : part === 'leg' ? .72 : 1); const J = g.m * v, x = b.x, y = b.y, z = b.z;
		const key = head ? 'helm' : 'arm'; if (part !== 'leg' && q[key] > 0) { // плита держит часть энергии, остальное доходит тупым ударом
			const hold = (head ? 330 : 460) * (.45 + .55 * q[key] / 100) * (b.gun === 'kuvalda' ? .8 : 1), pass = clamp((E - hold) / E), d0 = dm; dm *= pass + (1 - pass) * .5; q[key] = Math.max(0, q[key] - (d0 - dm) * (head ? .9 : 1.1) - 3);
		}
		let h = this.pend.find(h => h.q === q && h.by === b.by && h.id === b.gun); if (!h) { h = { q, by: b.by, id: b.gun, dm: 0, head: false, part, x, y, z, ix: 0, iy: 0, iz: 0 }; this.pend.push(h); } h.dm += dm; h.ix += dx * J; h.iy += dy * J; h.iz += dz * J; if (head) { h.head = true; h.part = part; }
	}
	hurt(q, dm, by, head, id, part = 'chest', x = q.x, y = q.y + 1.2, z = q.z, ix = 0, iy = 0, iz = 0) {
		if (!q.alive || this.phase === 'buy') return; dm = Math.max(1, Math.round(dm)); q.hp -= dm; if (id === 'fire') this.emit('burn', { q, dm, by }); else q.hurtT = .35; if (id !== 'fall' && id !== 'fire') q.slow = Math.max(q.slow, clamp(dm / 60, .15, .6)); if (id !== 'fire') this.emit('hurt', { q, by, dm, part, head, id, x, y, z, ix, iy, iz });
		const a = q.ai; if (q.bot && by !== q && id !== 'fire') { a.sup = Math.min(3, (a.sup || 0) + dm * .02); a.under = this.time; if (!a.tgt) this.hear(q, by.x, by.z, 1.5, true); }
		if (q.hp <= 0) { q.hp = 0; q.alive = false; q.d++; q.cl = null; q.climb = 0; q.aim = 0; if (by !== q && by.team !== q.team) { by.k++; by.money = Math.min(RULES.max, by.money + RULES.kill); } this.emit('kill', { q, by, head, id, part, ix, iy, iz });
			// товарищи рядом настораживаются: пережидают в укрытии и держат угол, откуда стреляли
			if (by !== q) for (const o of this.ents) if (o.bot && o.alive && o.team === q.team && !o.ai.tgt && o.ai.mode !== 'hide' && hyp(o.x - q.x, o.z - q.z) < 22 && R() < .65) { o.ai.last = { q: by, x: by.x + rnd(-1.5, 1.5), y: by.y, z: by.z + rnd(-1.5, 1.5), t: this.time }; o.ai.scare = rnd(.1, .4); } }
	}

	// ---------- гранаты, дым, взрывы ----------
	toss(e, kind) {
		if (!e.alive || this.phase !== 'live' || !FUSE[kind] || !e.inv[kind] || e.cl || e.nadeK) return false; const w = e.bot ? .29 : kind === 'fire' ? .96 : .76; e.inv[kind] = 0; e.nadeK = kind; e.nadeT = w; e.nadeA = e.bot ? [e.yaw, e.pitch] : null; e.tossT = w + .35; e.draw = Math.max(e.draw, w + (e.bot ? .3 : .37)); e.reload = 0; e.aim = 0; this.emit('toss', { e, kind }); return true;
	}
	/** рука разжалась: предмет полетел туда, куда смотрим сейчас */
	release(e) {
		const kind = e.nadeK, yaw = e.nadeA ? e.nadeA[0] : e.yaw, o = this.eye(e), p = Math.min(1.5, (e.nadeA ? e.nadeA[1] : e.pitch) + LOB), cp = Math.cos(p); let k = .35; if (cast(o.x, o.y, o.z, -Math.sin(yaw) * cp, Math.sin(p), -Math.cos(yaw) * cp, .45, 0)) k = Math.max(0, hT - .1);
		this.proj.push({ kind, x: o.x - Math.sin(yaw) * cp * k, y: o.y + Math.sin(p) * k, z: o.z - Math.cos(yaw) * cp * k, vx: -Math.sin(yaw) * cp * TV + e.vx * .5, vy: Math.sin(p) * TV, vz: -Math.cos(yaw) * cp * TV + e.vz * .5, t: FUSE[kind], by: e, id: ++this.bid, rest: false }); e.nadeK = null; this.emit('throw', { e, kind });
	}
	/** взрыв: давление и осколки, укрытия спасают */
	explode(x, y, z, by = null, small = false) {
		const Q = small ? .5 : 1, W = small ? 4 : 7.5; this.emit('boom', { x, y, z, by, p: { x, y, z }, small }); this.blow(x, y, z, small ? 1.6 : 2.6); this.noise.push({ x, y, z, team: 2, r: 45, t: this.time }); const Y = Math.max(.12, y + .12);
		for (const q of this.ents) {
			if (!q.alive) continue; const dx = q.x - x, dy = q.y + q.h * .55 - y, dz = q.z - z, d = hyp(dx, dy, dz); if (d > 9) continue; let ex = 0; for (let k = 0; k < 3; k++) { const ty = q.y + q.h * [.88, .55, .2][k]; if (see(x, Y, z, q.x, ty, q.z)) ex += k === 1 ? .4 : .3; else if (d < 5) { const l = hyp(dx, ty - Y, dz) || 1; cast(x, Y, z, dx / l, (ty - Y) / l, dz / l, l, 0); if (hI >= 0 && (hO - hT) < .35 && /wood|plast|corr|glass/.test(SOLID[hI].m)) ex += .12; } } if (!ex) continue;
			const P = Math.max(0, 1 - d / W), k = 1 / (d || 1); if (!q.cl) { q.vx += dx * k * 7 * P * ex; q.vz += dz * k * 7 * P * ex; if (P * ex > .45) { q.vy = Math.max(q.vy, 3 * P); q.ground = false; } }
			if (by && q.team === by.team && q !== by) continue; let dm = 118 * Q * Math.pow(P, 1.15) * ex; if (d < 9 && !small) for (let n = 0; n < 4; n++) if (R() < ex * .55 / (1 + d * .45)) dm += 9; if (q.arm > 0) { q.arm = Math.max(0, q.arm - dm * .4); dm *= .72; }
			if (dm >= 1) this.hurt(q, dm, by || q, false, 'frag', 'chest', q.x - dx * k * .2, q.y + q.h * .6, q.z - dz * k * .2, dx * k * 90 * P * ex, 55 * P * ex, dz * k * 90 * P * ex);
		}
		for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + R() * .5, u = rnd(-.15, .6), c = Math.sqrt(1 - u * u); if (cast(x, Y, z, Math.sin(a) * c, u, Math.cos(a) * c, 11, 0)) this.impact(x + Math.sin(a) * c * hT, Y + u * hT, z + Math.cos(a) * c * hT, hA === 0 ? hS : 0, hA === 1 ? hS : 0, hA === 2 ? hS : 0, matAt(hI), 260, false, false, 'frag'); }
	}
	/** дым растекается по объёму и не проходит сквозь стены; vox — центры клубов по порядку, n — сколько уже видно */
	puff(p) {
		const s = { x: p.x, y: Math.max(0, p.y - .1), z: p.z, age: 0, life: 14, id: p.id, n: 0, r: VOX, grid: new Uint16Array(VN * VN * VH), vox: null }; s.ox = s.x - VN * VOX / 2; s.oz = s.z - VN * VOX / 2; s.oy = Math.max(0, s.y - .3); const at = (i, j, k) => i + k * VN + j * VN * VN, mid = VN >> 1, q = [[mid, 0, mid, 0]], o = [], D = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]]; s.grid[at(mid, 0, mid)] = 1;
		while (q.length && o.length < 175) {
			let b = 0; for (let i = 1; i < q.length; i++) if (q[i][3] < q[b][3]) b = i; const c = q[b]; q[b] = q[q.length - 1]; q.pop(); o.push(c); s.grid[at(c[0], c[1], c[2])] = o.length; const X = s.ox + (c[0] + .5) * VOX, Y = s.oy + (c[1] + .5) * VOX, Z = s.oz + (c[2] + .5) * VOX;
			for (const [a, h, d] of D) { const i = c[0] + a, j = c[1] + h, k = c[2] + d; if (i < 0 || j < 0 || k < 0 || i >= VN || j >= VH || k >= VN || s.grid[at(i, j, k)]) continue; if (cast(X, Y, Z, a, h, d, VOX, 0)) continue; s.grid[at(i, j, k)] = 65535; q.push([i, j, k, hyp(i - mid, j * 1.25, k - mid) + R() * .5]); }
		}
		for (const c of q) s.grid[at(c[0], c[1], c[2])] = 0; s.vox = new Float32Array(o.length * 3); o.forEach((c, i) => { s.vox[i * 3] = s.ox + (c[0] + .5) * VOX; s.vox[i * 3 + 1] = s.oy + (c[1] + .5) * VOX; s.vox[i * 3 + 2] = s.oz + (c[2] + .5) * VOX; }); s.max = o.length; s.cut = new Float32Array(s.max); s.heal = new Float32Array(s.max); s.holes = false; this.smokes.push(s); this.emit('smoke', { p, s });
	}
	objects(dt) {
		for (const p of this.proj) {
			p.t -= dt; p.vy -= 9.81 * dt; let l = hyp(p.vx, p.vy, p.vz) * dt, n = 0;
			while (l > 1e-4 && n++ < 4) {
				const v = hyp(p.vx, p.vy, p.vz) || 1, dx = p.vx / v, dy = p.vy / v, dz = p.vz / v; if (!cast(p.x, p.y, p.z, dx, dy, dz, l + .06, 0)) { p.x += dx * l; p.y += dy * l; p.z += dz * l; break; }
				const m = matAt(hI), k = mat(m).b, go = Math.max(0, hT - .06), nx = hA === 0 ? hS : 0, ny = hA === 1 ? hS : 0, nz = hA === 2 ? hS : 0, d = p.vx * nx + p.vy * ny + p.vz * nz; p.x += dx * go; p.y += dy * go; p.z += dz * go; l = Math.max(0, l - go - .01);
				const fr = -d > .6 ? .55 + k * .5 : 1, e = -d > .6 ? k : 0; p.vx = (p.vx - d * nx) * fr - d * e * nx; p.vy = (p.vy - d * ny) * fr - d * e * ny; p.vz = (p.vz - d * nz) * fr - d * e * nz; if (-d > 1.2) { this.emit('bounce', { p, mat: m, v: -d }); this.noise.push({ x: p.x, z: p.z, y: p.y, team: p.by.team, r: 7, t: this.time, by: p.by }); }
				if (p.kind === 'fire' && ny > .5) { p.dead = true; this.ignite(p.x, p.y, p.z, p.by); break; }
				if (ny > .5) { const f = Math.exp(-dt * (m === 'snow' || m === 'sand' ? 7 : 2.4)); p.vx *= f; p.vz *= f; p.rest = hyp(p.vx, p.vy, p.vz) < .4; } p.x += nx * .002; p.y += ny * .002; p.z += nz * .002;
			}
			p.x = clamp(p.x, -HX, HX); p.z = clamp(p.z, -HZ, HZ); if (p.y < .05) p.y = .05;
			if (p.t <= 0 && !p.dead) { p.dead = true; if (p.kind === 'smoke') this.puff(p); else if (p.kind === 'frag') this.explode(p.x, p.y, p.z, p.by); else if (p.kind === 'flash') this.flash(p); else this.emit('fizz', { p: { x: p.x, y: p.y, z: p.z }, air: true }); }
		}
		if (this.proj.some(p => p.dead)) this.proj = this.proj.filter(p => !p.dead);
		for (const s of this.smokes) { s.age += dt; s.n = Math.round(s.max * Math.min(clamp(s.age / 1.5), clamp((s.life - s.age) / 2.5))); if (s.holes) { s.holes = false; for (let i = 0; i < s.max; i++) if (s.cut[i] > 0) { s.cut[i] = Math.max(0, s.cut[i] - s.heal[i] * dt); s.holes = true; } } } if (this.fires.length) this.burning(dt); if (this.smokes.some(s => s.age > s.life)) this.smokes = this.smokes.filter(s => s.age <= s.life); if (this.noise.length) this.noise = this.noise.filter(n => this.time - n.t < .4);
	}

	/** дырка от пули в дыму: клетки ближе 0.35 м к лучу */
	pierce(b, dx, dy, dz, len) {
		for (const s of this.smokes) {
			if (!s.n) continue; const S = VN * VOX, cx = s.x - b.x, cy = s.y + 1.5 - b.y, cz = s.z - b.z, m = clamp(cx * dx + cy * dy + cz * dz, 0, len); if (hyp(cx - dx * m, cy - dy * m, cz - dz * m) > S * .75) continue;
			for (let t = Math.max(0, m - S * .8), T = Math.min(len, m + S * .8); t < T; t += .2) { const x = b.x + dx * t - s.ox, y = b.y + dy * t - s.oy, z = b.z + dz * t - s.oz; if (x < 0 || y < 0 || z < 0 || x >= S || z >= S || y >= VH * VOX) continue; const o = s.grid[(x / VOX | 0) + (z / VOX | 0) * VN + (y / VOX | 0) * VN * VN]; if (!o || o > s.n) continue; const i = o - 1, X = s.vox[i * 3] - b.x, Y = s.vox[i * 3 + 1] - b.y, Z = s.vox[i * 3 + 2] - b.z, k = X * dx + Y * dy + Z * dz; if (hyp(X - dx * k, Y - dy * k, Z - dz * k) > .35) continue; if (s.cut[i] <= 0 || s.heal[i] > 1) s.heal[i] = 1 / .7; s.cut[i] = 1; s.holes = true; }
		}
	}
	/** взрыв разгоняет дым */
	blow(x, y, z, r) { for (const s of this.smokes) for (let i = 0; i < s.max; i++) if (hyp(s.vox[i * 3] - x, s.vox[i * 3 + 1] - y, s.vox[i * 3 + 2] - z) < r) { s.cut[i] = 1; s.heal[i] = 1 / 2.5; s.holes = true; } }
	smokeAt(x, y, z) { for (const s of this.smokes) { const X = Math.floor((x - s.ox) / VOX), Y = Math.floor((y - s.oy) / VOX), Z = Math.floor((z - s.oz) / VOX); if (X < 0 || Y < 0 || Z < 0 || X >= VN || Y >= VH || Z >= VN) continue; const o = s.grid[X + Z * VN + Y * VN * VN]; if (o && o <= s.n) return true; } return false; }

	// ---------- огонь и вспышка ----------
	/** лужа огня: клетки по 0.5 м от центра наружу, стены не пускают, вниз по полу стекает */
	ignite(x, y, z, by = null, max = 88, life = 7) {
		const N = 13, mid = 6, used = new Uint8Array(N * N), L = max > 40 ? 2.6 : 1.3, o = [], fl = (X, Z, top) => { gather(X, Z, .1); return floorAt(X, Z, top, .02); }, q = [[mid, mid, fl(x, z, y + .3), 0]]; used[mid + mid * N] = 1;
		while (q.length && o.length < max) {
			let b = 0; for (let i = 1; i < q.length; i++) if (q[i][3] < q[b][3]) b = i; const c = q[b]; q[b] = q[q.length - 1]; q.pop(); o.push(c); const X = x + (c[0] - mid) * .5, Z = z + (c[1] - mid) * .5;
			for (let d = 0; d < 4; d++) { const i = c[0] + DX[d], k = c[1] + DZ[d]; if (i < 0 || k < 0 || i >= N || k >= N || used[i + k * N]) continue; const r = hyp(i - mid, k - mid) * .5; if (r > L) continue; const nx = x + (i - mid) * .5, nz = z + (k - mid) * .5; if (Math.abs(nx) > HX || Math.abs(nz) > HZ || cast(X, c[2] + .32, Z, DX[d], 0, DZ[d], .56, 0) || inBox(nx, c[2] + .32, nz) >= 0) continue; used[i + k * N] = 1; q.push([i, k, fl(nx, nz, c[2] + .31), r + R() * .35]); }
		}
		const f = { id: ++this.bid, x, y: o[0][2], z, age: 0, life, max: o.length, n: 0, cells: new Float32Array(o.length * 3), by }; o.forEach((c, i) => { f.cells[i * 3] = x + (c[0] - mid) * .5; f.cells[i * 3 + 1] = c[2]; f.cells[i * 3 + 2] = z + (c[1] - mid) * .5; });
		this.fires.push(f); this.emit('fire', { p: { x, y: f.y, z }, f }); this.noise.push({ x, z, y, team: 2, r: 20, t: this.time }); this.fireNav(); return f;
	}
	/** отметить узлы под огнём; ботам, чей путь горит, искать новый */
	fireNav() { nFire.fill(0); for (const f of this.fires) for (const n of near(f.x, f.z, 3.6)) if (this.inFire(nX[n], nY[n], nZ[n], .35, f)) nFire[n] = 1; for (const e of this.ents) if (e.alive && e.bot && e.ai.path && e.ai.goal >= 0) { const a = e.ai; for (let i = a.pi; i < Math.min(a.path.length, a.pi + 30); i++) if (nFire[a.path[i]]) { a.want = a.goal; break; } } }
	/** стоит ли точка в огне; only: проверить всю будущую лужу одного огня */
	inFire(x, y, z, pad = .2, only = null) { for (const f of only ? [only] : this.fires) { if (hyp(f.x - x, f.z - z) > 3.2 + pad) continue; const n = only ? f.max : f.n; for (let i = 0; i < n; i++) { const dy = y - f.cells[i * 3 + 1]; if (Math.abs(f.cells[i * 3] - x) < .25 + pad && Math.abs(f.cells[i * 3 + 2] - z) < .25 + pad && dy > -.5 && dy < .9) return true; } } return false; }
	/** прямая до точки идёт через огонь */
	flames(e, x, z) { const d = hyp(x - e.x, z - e.z), n = Math.ceil(d / .4); let on = false; for (const f of this.fires) { const k = clamp(((f.x - e.x) * (x - e.x) + (f.z - e.z) * (z - e.z)) / (d * d || 1)); if (hyp(lerp(e.x, x, k) - f.x, lerp(e.z, z, k) - f.z) < 3.3) on = true; } if (on) for (let i = 1; i <= n; i++) if (this.inFire(lerp(e.x, x, i / n), e.y, lerp(e.z, z, i / n), .15)) return true; return false; }
	burning(dt) {
		let gone = false; for (const f of this.fires) { f.age += dt; f.n = Math.max(0, Math.round(f.max * Math.min(clamp(f.age / 1 + .04), clamp((f.life - f.age) / 1.2)))); if (f.age >= f.life) f.dead = gone = true; }
		if ((this.fireT += dt) >= .2) {
			this.fireT -= .2;
			for (const f of this.fires) if (!f.dead && this.smokes.length) { let k = 0, m = 0; for (let i = 0; i < f.max; i += 3) { m++; if (this.smokeAt(f.cells[i * 3], f.cells[i * 3 + 1] + .35, f.cells[i * 3 + 2])) k++; } if (k > m * .4) { f.dead = gone = true; this.emit('fizz', { p: { x: f.x, y: f.y, z: f.z }, f }); } }
			for (const e of this.ents) { if (!e.alive) continue; let by; for (const f of this.fires) if (!f.dead && (!f.by || f.by === e || f.by.team !== e.team) && this.inFire2(f, e)) { by = f.by || e; break; } if (by) { e.burnT = 0; e.burnK = Math.min(1, e.burnK + .25); this.hurt(e, 8 * (.4 + .6 * e.burnK), by, false, 'fire', 'leg'); } else e.burnK = Math.max(0, e.burnK - .2); }
		}
		if (gone) { this.fires = this.fires.filter(f => !f.dead); this.fireNav(); }
	}
	inFire2(f, e) { if (hyp(f.x - e.x, f.z - e.z) > 3.4) return false; for (let i = 0; i < f.n; i++) { const dy = e.y - f.cells[i * 3 + 1]; if (Math.abs(f.cells[i * 3] - e.x) < .43 && Math.abs(f.cells[i * 3 + 2] - e.z) < .43 && dy > -.5 && dy < .8) return true; } return false; }
	/** канистра: лужа огня и слабый взрыв, один раз за раунд */
	fuel(x, y, z, by = null, id) { if (this.phase === 'buy' || this.over || this.fueled.some(f => id !== undefined ? f.id === id : hyp(f.x - x, f.y - y, f.z - z) < .5)) return false; this.fueled.push({ x, y, z, id }); this.explode(x, y + .1, z, by, true); this.ignite(x, y + .1, z, by, 12, 5); return true; }
	/** вспышка: слепит тех, кто её видит; спиной и издалека слабее, своим от товарища тоже слабее */
	flash(p) {
		let me = 0; for (const e of this.ents) { if (!e.alive) continue; const o = this.eye(e), dx = p.x - o.x, dy = p.y + .1 - o.y, dz = p.z - o.z, d = hyp(dx, dy, dz) || .01; let k = clamp(1.2 - d / 26); if (!k || !see(o.x, o.y, o.z, p.x, p.y + .1, p.z) || this.fogged(o.x, o.y, o.z, p.x, p.y + .1, p.z)) continue; const cp = Math.cos(e.pitch), a = Math.acos(clamp((-Math.sin(e.yaw) * cp * dx + Math.sin(e.pitch) * dy - Math.cos(e.yaw) * cp * dz) / d, -1, 1)); k *= a < .85 ? 1 : lerp(1, .12, clamp((a - .85) / 1.3)); if (e.team === p.by.team && e !== p.by) k *= .35; if (k < .06) continue; if (e === this.me) me = k; e.blind = Math.max(e.blind, 2.6 * k); if (e.bot && e.blind > .4) { e.ai.spray = R() < .45; e.ai.tgt = null; e.ai.thr = null; } }
		this.emit('flash', { p: { x: p.x, y: p.y, z: p.z }, me, by: p.by }); this.noise.push({ x: p.x, z: p.z, y: p.y, team: 2, r: 30, t: this.time });
	}

	// ---------- мысли бота ----------
	/** замысел на раунд: вход, прикрытие, обход или держать зону */
	plan(e, role) {
		const S = this.site, via = [], a0 = nodeAt(e.x, e.y, e.z);
		if (role === 'flank') { const c = (MAP.vias || []).map(v => nodeAt(v[0], 0, v[1])).filter(n => n >= 0 && FS[S][n] * CS > 5 && FT[e.team][n] * CS > 7 && FT[e.team][n] + FS[S][n] < FS[S][a0] * 1.55 + 6); if (c.length) via.push(pick(c)); }
		return { role, via, path: [], pi: 0, goal: -1, wait: role === 'cover' ? rnd(1.5, 4.5) : role === 'hold' ? rnd(2, 6) : rnd(0, 1.5), scan: R() * .1, tgt: null, react: 0, err: [0, 0], sup: 0, st: 0, ph: 0, burst: 0, strafe: R() < .5 ? 1 : -1, bias: Float32Array.from({ length: 97 }, () => R() * (role === 'flank' ? 1.1 : .55)), stuckT: 0, stuckN: 0, sx: e.x, sz: e.z, watch: [], wi: 0, wt: 0, nade: rnd(2, 7), click: 0, hideAt: -9, mode: '', under: -9 };
	}
	lev(e) { return e.team === 0 ? ALLY[this.level] : LEVELS[this.level]; }
	hear(e, x, z, err, now) { const a = e.ai; if (a.alarm && this.time - a.alarm.t < .5 && !now) return; a.alarm = { x: x + rnd(-err, err), z: z + rnd(-err, err), t: this.time + (now ? .12 : rnd(.2, .5)) }; }
	go(e, n) { const a = e.ai; a.goal = n; if (this.paths <= 0) { a.path = []; a.pi = 0; a.want = n; return; } this.paths--; a.want = -1; a.path = route(nodeAt(e.x, e.y, e.z), n, a.bias); a.pi = 1; }
	/** ближайшее место, где враг не достанет */
	cover(e, tx, ty, tz) {
		const l = near(e.x, e.z, 6, .8); l.sort((p, q) => hyp(nX[p] - e.x, nZ[p] - e.z) - hyp(nX[q] - e.x, nZ[q] - e.z)); let n = 0; for (let i = 0; i < l.length && n < 34; i += 1 + (i >> 4)) { const c = l[i]; if (Math.abs(nY[c] - e.y) > .5) continue; n++; if (see(tx, ty, tz, nX[c], nY[c] + 1.45, nZ[c]) || see(tx, ty, tz, nX[c], nY[c] + .7, nZ[c])) continue; if (straight(e.x, e.y, e.z, nX[c], nY[c], nZ[c])) return c; } return -1;
	}
	hide(e, T) {
		const a = e.ai; if (this.time - a.hideAt < 2.5 || !a.last || this.paths <= 0) return false; this.paths--; const c = this.cover(e, a.last.x, a.last.y + 1.5, a.last.z); a.hideAt = this.time; if (c < 0) return false; a.peek = nodeAt(e.x, e.y, e.z); a.mode = 'hide'; a.hideT = T; a.path = [c]; a.pi = 0; a.goal = c; return true;
	}
	/** углы, откуда враг покажется первым: идём по его путям, пока точка не станет видна */
	angles(e, x, y, z) {
		const o = [], S = this.site; for (const r of routes(1 - e.team, S)) { for (let i = 0; i < r.length; i += 3) { const n = r[i], d = hyp(nX[n] - x, nZ[n] - z); if (d > 38) continue; if (d < 4) break; if (see(x, y + 1.6, z, nX[n], nY[n] + 1.3, nZ[n])) { if (!o.some(p => hyp(p.x - nX[n], p.z - nZ[n]) < 2.5)) o.push({ x: nX[n], y: nY[n] + 1.35, z: nZ[n] }); break; } } } return shuffle(o).slice(0, 4);
	}
	/** куда идти дальше */
	next(e) {
		const a = e.ai, S = this.site, s = SITES[S], T = e.team, foe = this.hold[1 - T], own = this.hold[T]; if (a.via.length) { a.wait = R() < .4 ? rnd(.3, 1.6) : 0; return a.via.shift(); }
		let inz = 0; for (const o of this.ents) if (o !== e && o.alive && o.team === T && (hyp(o.x - s.x, o.z - s.z) < RULES.zone || o.bot && o.ai.zone)) inz++;
		const press = (this.owner === 1 - T || foe > own + 2 || this.t < 24 && own <= foe) && R() < this.lev(e).push, need = press ? 3 : a.role === 'hold' || this.t > 62 ? 1 : 2; a.zone = inz < need; a.wait = press ? rnd(.6, 1.8) : a.zone ? rnd(4, 9) : rnd(4, 10);
		if (!press && a.last && this.time - a.last.t < 5 && R() < (a.role === 'entry' ? .4 : .15)) { a.zone = false; a.wait = rnd(.5, 1.5); return nodeAt(a.last.x, a.last.y, a.last.z); }
		const L = a.zone ? ZONE[S] : HOLD[S]; let b = -1, bs = -1e9; for (let k = 0; k < 26 && L.length; k++) { const n = pick(L), c = popc(COV[n]); let v = Math.min(c, 5) * .5 + R() * 1.6 - hyp(nX[n] - e.x, nZ[n] - e.z) * .05 + (c > 6 ? -2 : 0) - (nFire[n] ? 12 : 0); for (const o of this.ents) if (o !== e && o.alive && o.team === T && (hyp(o.x - nX[n], o.z - nZ[n]) < 2.4 || o.bot && o.ai.goal >= 0 && hyp(nX[o.ai.goal] - nX[n], nZ[o.ai.goal] - nZ[n]) < 2.4)) v -= 3; if (v > bs) { bs = v; b = n; } } return b >= 0 ? b : nodeAt(s.x + 2.4, 0, s.z);
	}
	/** идти в мировом направлении, не меняя взгляда */
	steer(e, wx, wz, k = 1) { const l = hyp(wx, wz) || 1, sn = Math.sin(e.yaw), cs = Math.cos(e.yaw); wx *= k / l; wz *= k / l; e.cmd.f = -(sn * wx + cs * wz); e.cmd.s = cs * wx - sn * wz; }
	stop(e) { const v = hyp(e.vx, e.vz); if (v > .7) this.steer(e, -e.vx, -e.vz, 1); }
	/** виден ли ещё старый путь после боя */
	near1(e) { const a = e.ai, n = a.path[a.pi]; return straight(e.x, e.y, e.z, nX[n], nY[n], nZ[n]); }
	/** шаг по пути; true — ещё идём */
	follow(e, dt) {
		const a = e.ai; if (this.time - (a.ft || 0) > .15) { a.stuckT = 0; a.sx = e.x; a.sz = e.z; } a.ft = this.time; if (a.lost && a.goal >= 0) { a.lost = false; if (a.pi < a.path.length && !this.near1(e)) this.go(e, a.goal); } if (a.want >= 0) { if (this.paths > 0) this.go(e, a.want); else return true; } if (a.pi >= a.path.length) return false;
		if ((a.sm = (a.sm || 0) - dt) <= 0) { a.sm = .12; let k = -1; for (const j of [12, 7, 4, 2, 1, 0, -1, -2, -4]) { const i = clamp(a.pi + j, 0, a.path.length - 1); if (this.fires.length && j > 0 && this.flames(e, nX[a.path[i]], nZ[a.path[i]])) continue; if (straight(e.x, e.y, e.z, nX[a.path[i]], nY[a.path[i]], nZ[a.path[i]])) { k = i; break; } } if (k >= 0) { a.pi = k; a.blind = 0; } else if ((a.blind = (a.blind || 0) + 1) > 3 && a.goal >= 0) { a.blind = 0; this.go(e, a.goal); if (a.pi >= a.path.length) return a.want >= 0; } }
		const n = a.path[a.pi]; let dx = nX[n] - e.x, dz = nZ[n] - e.z; const d = hyp(dx, dz), end = a.pi === a.path.length - 1; if (d < (end ? .34 : .16)) { a.pi++; if (end) return false; } dx /= d || 1; dz /= d || 1;
		if (!end || d > 1.2) for (const o of this.ents) if (o !== e && o.alive && o.team === e.team) { const X = e.x - o.x, Z = e.z - o.z, r = hyp(X, Z); if (r < 1.5 && r > .01 && X * dx + Z * dz < .2) { const c = X * dz - Z * dx > 0 ? 1 : -1, w = (1.5 - r) * .7; dx += dz * c * w; dz -= dx * c * w; } }
		this.steer(e, dx, dz, end && d < .8 ? .5 : 1);
		// застрял: перелезть, потом новый путь, потом другое место
		if ((a.stuckT += dt) > .7) { if (hyp(e.x - a.sx, e.z - a.sz) < .3 && !e.cl) { this.stat.stuck++; a.stuckN++; if (a.stuckN % 3 === 1) { e.cmd.jump = true; this.go(e, a.goal); } else if (a.stuckN % 3 === 2) { a.bias = a.bias.map(() => R()); this.go(e, a.goal); } else { const l = near(e.x, e.z, 5, 1.5); if (l.length) this.go(e, pick(l)); } } else a.stuckN = 0; a.stuckT = 0; a.sx = e.x; a.sz = e.z; }
		return true;
	}
	mateInLine(e, d) { const sn = -Math.sin(e.yaw), cs = -Math.cos(e.yaw); for (const o of this.ents) { if (o === e || !o.alive || o.team !== e.team) continue; const x = o.x - e.x, z = o.z - e.z, t = x * sn + z * cs; if (t > .3 && t < d && Math.abs(x * cs - z * sn) < .42) return true; } return false; }
	/** угол броска, чтобы попасть в точку; null, если не добросить */
	lob(e, tx, ty, tz) {
		const oy = e.y + e.h - .15, dx = tx - e.x, dz = tz - e.z, d = hyp(dx, dz), y = ty - oy, v2 = TV * TV, q = v2 * v2 - 9.81 * (9.81 * d * d + 2 * y * v2); if (q < 0) return null; const ux = dx / d, uz = dz / d;
		for (const s of [-1, 1]) { const th = Math.atan((v2 + s * Math.sqrt(q)) / (9.81 * d)); if (th > 1.15) continue; const vh = Math.cos(th) * TV, vy = Math.sin(th) * TV, T = d / vh; if (T > 2) continue; let ok = true, X = e.x, Y = oy, Z = e.z; for (let i = 1; i < 7 && ok; i++) { const t = T * i / 7, x = e.x + ux * vh * t, z = e.z + uz * vh * t, h = oy + vy * t - 4.905 * t * t; ok = see(X, Y, Z, x, h, z); X = x; Y = h; Z = z; } if (ok) return { yaw: Math.atan2(-dx, -dz), pitch: th - LOB }; } return null;
	}
	nades(e, L) {
		const a = e.ai, T = e.team, s = SITES[this.site], l = a.last, fresh = l && this.time - l.t < 4.5; a.nade = rnd(.5, 1.1); if (R() > L.nade) return;
		if (e.inv.flash && fresh && this.time - l.t > .4 && R() < .5) { const d = hyp(l.x - e.x, l.z - e.z); if (d > 7 && d < 19) { const p = this.lob(e, l.x, l.y + 1.6, l.z); if (p) { a.thr = { ...p, kind: 'flash', t: 0 }; return; } } }
		if (e.inv.fire && (this.owner === 1 - T || this.owner === 2 && R() < .3)) { const d = hyp(s.x - e.x, s.z - e.z), k = fresh && hyp(l.x - s.x, l.z - s.z) < RULES.zone, c = R() * 6.28, x = k ? l.x : s.x + Math.cos(c) * 2.4, z = k ? l.z : s.z + Math.sin(c) * 2.4; if (d > 7 && d < 21 && !this.ents.some(o => o.alive && o.team === T && hyp(o.x - x, o.z - z) < 4)) { const p = this.lob(e, x, .1, z); if (p) { a.thr = { ...p, kind: 'fire', t: 0 }; return; } } }
		if (e.inv.frag) { let t = null; if (fresh && this.time - l.t > .5) { const d = hyp(l.x - e.x, l.z - e.z); if (d > 7.5 && d < 21) t = [l.x, l.y, l.z]; } if (!t && this.owner === 1 - T) { const d = hyp(s.x - e.x, s.z - e.z); if (d > 9 && d < 21) t = [s.x + rnd(-3, 3), 0, s.z + rnd(-3, 3)]; } if (t && !this.ents.some(o => o.alive && o.team === T && hyp(o.x - t[0], o.z - t[2]) < 4)) { const p = this.lob(e, t[0], t[1] + .1, t[2]); if (p) { a.thr = { ...p, kind: 'frag', t: 0 }; return; } } }
		if (e.inv.smoke) { let t = null; const ds = hyp(s.x - e.x, s.z - e.z); if (fresh && hyp(l.x - e.x, l.z - e.z) > 15 && ds > 8) t = [lerp(e.x, l.x, .6), 0, lerp(e.z, l.z, .6)]; else if (this.owner === T && this.hold[T] > 1.5 && a.watch.length) { const w = pick(a.watch), d = hyp(w.x - e.x, w.z - e.z); if (d > 9) { const k = Math.min(1, 11 / d); t = [lerp(e.x, w.x, k), 0, lerp(e.z, w.z, k)]; } } if (t && hyp(t[0] - e.x, t[2] - e.z) > 5) { const p = this.lob(e, t[0], .1, t[2]); if (p) a.thr = { ...p, kind: 'smoke', t: 0 }; } }
	}
	look(e, dt) {
		const a = e.ai; let best = null, bd = 1e9; a.scan = .1; if (e.blind > .4) { a.tgt = null; return; }
		for (const q of this.ents) { if (!q.alive || q.team === e.team) continue; const dx = q.x - e.x, dz = q.z - e.z, d = hyp(dx, dz), off = Math.abs(angd(e.yaw, Math.atan2(-dx, -dz))); if (off > (a.tgt === q ? 1.7 : 1) && d > 2.2) continue; const v = this.sees(e, q); if (v && d * (a.tgt === q ? .6 : 1) < bd) { bd = d * (a.tgt === q ? .6 : 1); best = q; a.part = v; a.off = off; } }
		if (best !== a.tgt) {
			if (best) { const L = this.lev(e), known = a.last && a.last.q === best && this.time - a.last.t < 2.5 || a.alarm && this.time - a.alarm.t < 1.5, m = L.err * 1.6; a.react = rnd(...L.react) * (known ? .62 : 1) * (.8 + a.off * .45) * (1 + bd / 110) * (best.cmd.crouch || best.cmd.walk ? 1.15 : 1); a.err[0] = rnd(-m, m); a.err[1] = rnd(-m, m) * .5; a.hd = R() < L.head; a.burst = 0; a.ph = 1; a.st = rnd(0, .25); }
			a.tgt = best;
		}
		if (best) { a.last = { q: best, x: best.x, y: best.y, z: best.z, t: this.time }; best.seenBy = this.time; best.seenTeam = e.team; this.intel[e.team][best.id] = a.last; return; }
		for (const n of this.noise) if (n.team !== e.team && n.t !== a.nt) { const d = hyp(n.x - e.x, n.z - e.z); if (d < n.r) { a.nt = n.t; this.hear(e, n.x, n.z, d * .12); if (n.r > 20 && d < 26 && n.by && (!a.last || this.time - a.last.t > 2)) a.last = { q: n.by, x: n.x + rnd(-2, 2), y: n.y || 0, z: n.z + rnd(-2, 2), t: this.time - 1 }; } }
	}
	think(e, dt) {
		this.mind(e, dt); const a = e.ai, c = e.cmd; if (!this.fires.length) { a.flee = -1; return; }
		// выбежать из огня: ближайшее чистое место
		if (a.flee >= 0) { const n = a.flee, dx = nX[n] - e.x, dz = nZ[n] - e.z; if (hyp(dx, dz) < .3 || (a.fleeT -= dt) <= 0) { a.flee = -1; a.path = []; a.pi = 0; a.want = -1; a.goal = -1; a.wait = rnd(.1, .4); } else { this.steer(e, dx, dz); c.crouch = c.walk = c.aim = false; } return; }
		if (((this.tick + e.id) % 5) === 0 && this.inFire(e.x, e.y, e.z, .12)) { let b = -1, bd = 1e9; for (const n of near(e.x, e.z, 4.6)) { if (nFire[n]) continue; const d = hyp(nX[n] - e.x, nZ[n] - e.z); if (d < bd && straight(e.x, e.y, e.z, nX[n], nY[n], nZ[n])) { bd = d; b = n; } } a.flee = b; a.fleeT = 1.6; return; }
		// не входить в огонь самому
		const f = c.f || 0, s = c.s || 0; if (hyp(f, s) > .1) { const sn = Math.sin(e.yaw), cs = Math.cos(e.yaw), l = hyp(f, s), x = (-sn * f + cs * s) / l, z = (-cs * f - sn * s) / l; if (this.inFire(e.x + x * .75, e.y, e.z + z * .75, .15) && !this.inFire(e.x, e.y, e.z, .1)) { c.f = c.s = 0; a.strafe = -a.strafe; a.stuckT = 0; this.stop(e); } }
	}
	mind(e, dt) {
		const a = e.ai, L = this.lev(e), c = e.cmd, id = this.gun(e), g = GUNS[id], s = SITES[this.site], now = this.time; c.jump = c.reload = c.fire = c.crouch = c.aim = c.walk = false; c.f = c.s = 0; a.sup = Math.max(0, a.sup - dt * 1.1); a.click -= dt;
		if (this.phase === 'buy') { const w = Math.atan2(e.x - s.x, e.z - s.z) + Math.sin(now * .8 + e.id * 2) * .4; e.yaw += clamp(angd(e.yaw, w) * dt * 2, -.05, .05); return; }
		if ((a.scan -= dt) <= 0) this.look(e, dt);
		// ослеплён: палит туда, где видел врага, или прячется
		if (e.blind > .4) {
			const l = a.last && now - a.last.t < 4 ? a.last : null; if (a.mode !== 'hide' && !a.spray && l) this.hide(e, e.blind); if (a.mode === 'hide') { if (!this.follow(e, dt)) c.crouch = true; } else { this.stop(e); c.crouch = !a.spray; }
			if (a.spray && l && e.ammo[id][0] && a.click <= 0) { c.fire = true; e.latch = false; if (!g.auto) a.click = rnd(.25, .5); } const f0 = c.f, s0 = c.s, y0 = e.yaw; this.turn(e, l ? Math.atan2(-(l.x - e.x), -(l.z - e.z)) + Math.sin(now * 5 + e.id) * .25 : e.yaw + .02, Math.sin(now * 3.3) * .06, L, dt, 6); const r = angd(y0, e.yaw), C = Math.cos(r), S = Math.sin(r); c.f = f0 * C - s0 * S; c.s = s0 * C + f0 * S; return;
		}
		let q = a.tgt && a.tgt.alive ? a.tgt : null; const am = e.ammo[id];
		// слишком далеко для этого оружия: не вставать столбом, а идти дальше, глядя на врага
		if (q && a.mode !== 'hide' && hyp(q.x - e.x, q.z - e.z) > (FAR[id] || 30) * (a.role === 'entry' ? .8 : 1) && (a.pi < a.path.length || a.want >= 0 || a.goal < 0)) q = null; let ty = e.yaw, tp = 0, rate = 9;
		// патроны
		if (!am[0] && !e.reload && e.draw <= 0) { const p = e.ammo[e.inv.pist], d = q ? hyp(q.x - e.x, q.z - e.z) : 99; if (q && am[1] && d > 5 && a.mode !== 'hide' && this.hide(e, .3)) c.reload = true; else if (e.cur === 0 && q && p[0]) this.swap(e, 1); else if (am[1]) c.reload = true; else if (e.cur === 0) this.swap(e, 1); }
		else if (!q && !e.reload && am[0] < g.mag * .5 && am[1] && (!a.last || now - a.last.t > 1.6 || a.mode === 'hide')) c.reload = true;
		if (!q && e.cur === 1 && e.inv.prim && !e.reload && (e.ammo[e.inv.prim][0] || e.ammo[e.inv.prim][1])) this.swap(e, 0);
		if (a.scare > 0 && (a.scare -= dt) <= 0 && !q && this.owner !== 1 - e.team) this.hide(e, rnd(1.5, 4.5));
		// испугался: в укрытие
		if (a.mode !== 'hide' && a.last && now - a.last.t < 1.5 && this.phase === 'live' && (e.hp < 60 && now - a.under < .8 && R() < dt * 4 || a.sup > 1.5 && R() < dt * 2.2)) this.hide(e, rnd(.8, 2.4));
		if (a.thr && (!q || a.thr.t > .25)) {
			const t = a.thr; t.t += dt; ty = t.yaw; tp = t.pitch; rate = 14; this.stop(e); if (hyp(e.vx, e.vz) < 1 && Math.abs(angd(e.yaw, ty)) < .03 && Math.abs(e.pitch - tp) < .03 || t.t > 1.2) { if (t.t <= 1.2) this.toss(e, t.kind); a.thr = null; }
		} else if (a.mode === 'hide') {
			a.thr = null; const go = this.follow(e, dt); if (a.last) { ty = Math.atan2(-(a.last.x - e.x), -(a.last.z - e.z)); tp = 0; } if (!go) { a.hideT -= dt; c.crouch = R() < .02 ? !a.cr : a.cr; a.cr = c.crouch; if (a.hideT <= 0 && !e.reload || q) { a.mode = ''; a.wait = 0; if (a.peek >= 0 && !q) { this.go(e, a.peek); a.wait = rnd(1, 2.5); } } }
			if (q && am[0] && !e.reload) this.fight(e, q, a, L, g, id, dt, true);
		} else if (q) { a.thr = null; this.fight(e, q, a, L, g, id, dt, false); return; }
		else {
			if ((a.nade -= dt) <= 0 && this.phase === 'live' && !e.reload && (e.inv.frag || e.inv.smoke || e.inv.fire || e.inv.flash)) this.nades(e, L);
			if (this.owner === 1 - e.team && !a.zone && a.wait > 1.2) a.wait = rnd(.2, 1.2);
			const go = this.follow(e, dt);
			if (!go) {
				if (a.goal >= 0 && a.at !== a.goal) { a.at = a.goal; a.watch = this.angles(e, e.x, e.y, e.z); a.wt = 0; a.cr = R() < .35; } if ((a.wait -= dt) <= 0) { a.zone = false; this.go(e, this.next(e)); a.at = -1; }
				if ((a.wt -= dt) <= 0) { a.wt = rnd(1, 2.8); a.wi++; a.sw = rnd(-.05, .05); } const w = a.watch.length ? a.watch[a.wi % a.watch.length] : null; if (w) { ty = Math.atan2(-(w.x - e.x), -(w.z - e.z)) + (a.sw || 0); tp = Math.atan2(w.y - e.y - e.h + .15, hyp(w.x - e.x, w.z - e.z)); } else ty = e.yaw + Math.sin(now * .7 + e.id) * .4 * dt * 3; c.crouch = !!a.cr; rate = 6;
			} else if (a.path.length) {
				// смотрим вперёд по пути: на дальнюю видимую точку, а не под ноги
				if ((a.lt = (a.lt || 0) - dt) <= 0) { a.lt = .18; a.lk = a.path[Math.min(a.pi, a.path.length - 1)]; for (const j of [26, 18, 11, 6]) { const i = Math.min(a.path.length - 1, a.pi + j), n = a.path[i]; if (see(e.x, e.y + 1.6, e.z, nX[n], nY[n] + 1.3, nZ[n])) { a.lk = n; break; } } }
				const n = a.lk; if (n >= 0) { const d = hyp(nX[n] - e.x, nZ[n] - e.z); if (d > .7) { ty = Math.atan2(-(nX[n] - e.x), -(nZ[n] - e.z)); tp = clamp(Math.atan2(nY[n] + 1.35 - e.y - e.h + .15, Math.max(d, 3)), -.5, .5); } } rate = 7; const ds = hyp(e.x - s.x, e.z - s.z); c.walk = a.role !== 'entry' && ds < 19 && ds > 5 && this.t > 45 && this.owner !== 1 - e.team && (e.id * 7 + this.round) % 3 !== 0;
			}
			const w = a.last && now - a.last.t < 2.6 && a.last.q.alive ? a.last : a.alarm && now > a.alarm.t && now - a.alarm.t < 1.8 ? a.alarm : null; if (w) { ty = Math.atan2(-(w.x - e.x), -(w.z - e.z)); rate = 8; c.aim = !go && (id === 'iceberg' || hyp(w.x - e.x, w.z - e.z) > 14); } else if (!go && g.scoped !== undefined && a.watch.length) c.aim = true;
		}
		if (a.mode === 'hide' && q && am[0] && !e.reload) return; const f0 = c.f, s0 = c.s, y0 = e.yaw; this.turn(e, ty, tp, L, dt, rate); if (f0 || s0) { const r = angd(y0, e.yaw), C = Math.cos(r), S = Math.sin(r); c.f = f0 * C - s0 * S; c.s = s0 * C + f0 * S; }
	}
	turn(e, ty, tp, L, dt, rate) { const m = L.turn * dt; e.yaw += clamp(angd(e.yaw, ty) * Math.min(1, dt * rate), -m, m); e.pitch = clamp(e.pitch + clamp((tp - e.pitch) * Math.min(1, dt * rate), -m, m), -1.4, 1.4); }
	/** бой: остановиться, прицелиться, короткая очередь, сдвинуться */
	fight(e, q, a, L, g, id, dt, back) {
		const c = e.cmd, dx0 = q.x - e.x, dz0 = q.z - e.z, d = hyp(dx0, dz0), oy = e.y + e.h - .15, head = a.part === 1 || a.hd, lx = q.x - q.vx * L.lag, lz = q.z - q.vz * L.lag, ay = q.y + (head ? q.h - .13 : q.h * .64); a.react -= dt;
		// ошибка наведения плавает, под огнём больше
		const S = L.err * (1 + a.sup * .3) * (d > 12 ? Math.pow(12 / d, .3) : 1), k = Math.exp(-dt * 2.4), j = S * .95 * Math.sqrt(dt); a.err[0] = a.err[0] * k + (R() + R() - 1) * 2.4 * j; a.err[1] = a.err[1] * k + (R() + R() - 1) * 1.3 * j;
		const ty = Math.atan2(-(lx - e.x), -(lz - e.z)) + a.err[0] - e.ry * L.rec, tp = Math.atan2(ay - oy, d) + a.err[1] - e.rp * L.rec, far = d > 11, still = hyp(e.vx, e.vz) < RUN * g.speed * .33; c.aim = d > 13 || g.scoped !== undefined;
		if (!back) {
			a.lost = true;
			a.st -= dt; if (a.ph === 1 && a.st <= 0 && a.react < .15) { a.ph = 0; a.burst = g.auto ? Math.round((d > 24 ? rnd(2, 3.6) : d > 13 ? rnd(2.5, 4.6) : rnd(5, 11)) * (.7 + .3 * L.burst)) : id === 'iskra' ? Math.round(rnd(2, 4.5)) : 1; a.cr = far && R() < .3; a.pt = 0; }
			else if (a.ph === 0 && (a.burst <= 0 || (a.pt += dt) > 2.4)) { a.ph = 1; a.st = (far ? rnd(.4, 1.05) : rnd(.2, .5)) / L.burst; if (R() < .65) a.strafe = -a.strafe; a.hd = R() < L.head; }
			const ux = dx0 / d, uz = dz0 / d; let mx = 0, mz = 0; if (a.ph === 1 || !far && (id === 'osa' || id === 'kuvalda' || id === 'iskra' && d < 5)) { mx = -uz * a.strafe; mz = ux * a.strafe; if (d < 2.2) { mx -= ux; mz -= uz; } else if (id === 'kuvalda' && d > 5 || id === 'osa' && d > 11 || a.role === 'entry' && d > 9 && R() < .5 || (this.owner === 1 - e.team && d > 7)) { mx += ux * .8; mz += uz * .8; } }
			if (mx || mz) { const l = hyp(mx, mz); gather(e.x, e.z, 1.2); if (hitAt(e.x + mx / l * .5, e.y, e.z + mz / l * .5, 1.7)) { a.strafe = -a.strafe; } this.steer(e, mx, mz, a.react > 0 ? .8 : 1); } else { this.stop(e); c.crouch = !!a.cr; }
		} else { a.ph = 0; if (a.burst <= 0) a.burst = 5; }
		const f0 = c.f, s0 = c.s, y0 = e.yaw; this.turn(e, ty, tp, L, dt, 10); if (f0 || s0) { const r = angd(y0, e.yaw), C = Math.cos(r), Sn = Math.sin(r); c.f = f0 * C - s0 * Sn; c.s = s0 * C + f0 * Sn; }
		const am = e.ammo[id], on = Math.abs(angd(e.yaw, ty)) < clamp(.3 / d, .012, .16) && Math.abs(e.pitch - tp) < clamp(.4 / d, .015, .16);
		if (a.react <= 0 && a.ph === 0 && a.burst > 0 && on && am[0] && e.cool <= 0 && a.click <= 0 && (still || d < 7 || back) && (g.scoped === undefined || e.aim > .9) && !(id === 'kuvalda' && d > 17) && !this.mateInLine(e, d)) { e.latch = false; c.fire = true; a.burst--; if (!g.auto) a.click = rnd(.2, .34) / L.burst; }
	}
}
const FAR = { iskra: 25, osa: 23, kuvalda: 12, granit: 40, iceberg: 95 }, TV = 14.5, LOB = .17; let PART = '', exA = 0, exS = 0;
/** в какой коробке точка */
function inBox(x, y, z) { const c = clamp((x - gox) / GS | 0, 0, gw - 1) + clamp((z - goz) / GS | 0, 0, gh - 1) * gw; for (let k = cStart[c]; k < cStart[c + 1]; k++) { const i = cList[k], o = i * 6; if (x > BB[o] && x < BB[o + 1] && y > BB[o + 2] && y < BB[o + 3] && z > BB[o + 4] && z < BB[o + 5]) return i; } return -1; }
/** расстояние до выхода из коробки и грань выхода */
function exitOf(i, x, y, z, dx, dy, dz) { const o = i * 6, a = dx ? ((dx > 0 ? BB[o + 1] : BB[o]) - x) / dx : 1e9, b = dy ? ((dy > 0 ? BB[o + 3] : BB[o + 2]) - y) / dy : 1e9, c = dz ? ((dz > 0 ? BB[o + 5] : BB[o + 4]) - z) / dz : 1e9; if (a <= b && a <= c) { exA = 0; exS = Math.sign(dx); return a; } if (b <= c) { exA = 1; exS = Math.sign(dy); return b; } exA = 2; exS = Math.sign(dz); return c; }

loadMap(Object.keys(MAPS)[0]);
