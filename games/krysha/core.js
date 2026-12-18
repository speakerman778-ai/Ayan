/* «Ритм крыш»: уровень и физика. Работает и в браузере, и в node (для проверки проходимости). */
(function (root) {
	const SPEED = 10.4; // клеток в секунду
	const G = 92; // гравитация
	const JUMP = 21.5; // прыжок ≈ 2.5 клетки
	const PAD = 30.5; // батут ≈ 5 клеток
	const DT = 1 / 240;
	const PW = 0.8; // размер героя

	/* уровень: b = труба/блок, s = антенна-шип, p = батут, c = звезда */
	function buildLevel() {
		const L = {blocks: [], spikes: [], pads: [], stars: [], end: 0};
		const b = (x, y) => L.blocks.push([x, y]);
		const s = (x, y = 0) => L.spikes.push([x, y]);
		const p = (x, y = 0) => L.pads.push([x, y]);
		const c = (x, y) => L.stars.push([x, y]);
		const P = {
			one: (x) => (s(x), 1),
			two: (x) => (s(x), s(x + 1), 2),
			three: (x) => (s(x), s(x + 1), s(x + 2), 3),
			hop: (x) => (b(x, 0), b(x + 1, 0), s(x + 4), 5),
			stairs: (x) => { [0, 1, 2].forEach((i) => b(x + i, 0)); [5, 6, 7].forEach((i) => (b(x + i, 0), b(x + i, 1))); s(x + 10); s(x + 11); return 12; },
			bridge: (x) => { for (let i = 0; i < 6; i++) { b(x + i, 1); s(x + i); } return 6; },
			bridgeHi: (x) => { b(x, 0); for (let i = 1; i < 7; i++) { b(x + i, 1); s(x + i); } s(x + 3, 2); return 7; },
			pad: (x) => (p(x), s(x + 2), s(x + 3), s(x + 4), s(x + 5), 6),
			padHigh: (x) => (p(x), b(x + 4, 0), b(x + 4, 1), b(x + 4, 2), b(x + 5, 2), b(x + 6, 2), s(x + 5), s(x + 6), s(x + 7), s(x + 8), 9),
			wall: (x) => (b(x, 0), b(x, 1), 1),
			towerRun: (x) => { for (let i = 0; i < 4; i++) b(x + i, 0); s(x + 4); for (let i = 5; i < 9; i++) b(x + i, 0); return 9; },
			spikeTop: (x) => (b(x, 0), b(x + 1, 0), b(x + 2, 0), b(x + 3, 0), b(x + 4, 0), s(x + 3, 1), 5),
			pit: (x) => { [0, 1, 2, 5, 6, 7, 10, 11, 12].forEach((i) => b(x + i, 0)); [3, 4, 8, 9].forEach((i) => s(x + i)); return 13; },
		};
		// последовательность: от простого к сложному; [паттерн, пауза после]
		const seq = [
			['one', 7], ['one', 6], ['two', 7], ['one', 4], ['two', 6], ['hop', 6], ['three', 7],
			['stairs', 6], ['one', 4], ['one', 5], ['bridge', 6], ['two', 5], ['pad', 7], ['wall', 6],
			['hop', 5], ['three', 6], ['towerRun', 6], ['spikeTop', 6], ['pad', 6], ['two', 4], ['two', 6],
			['bridgeHi', 6], ['stairs', 5], ['three', 5], ['padHigh', 7], ['wall', 5], ['one', 3], ['one', 5],
			['pit', 6], ['towerRun', 5], ['spikeTop', 5], ['three', 4], ['pad', 6], ['bridge', 5], ['two', 4],
			['three', 5], ['padHigh', 6], ['stairs', 7], ['pit', 6], ['wall', 4], ['two', 4], ['three', 5],
			['bridgeHi', 5], ['spikeTop', 4], ['towerRun', 5], ['pad', 5], ['three', 4], ['pit', 6],
		];
		let x = 22;
		const starAt = [7, 21, 38];
		seq.forEach(([n, gap], i) => {
			const w = P[n](x);
			if (starAt.includes(i)) c(x + w / 2, 3.6);
			x += w + gap;
		});
		L.end = x + 14;
		return L;
	}

	function makeSim(L) {
		const solid = new Map();
		L.blocks.forEach(([x, y]) => { if (!solid.has(x)) solid.set(x, []); solid.get(x).push(y); });
		const near = (arr, x0) => arr.filter(([x]) => x >= x0 - 2 && x <= x0 + 2);
		const st = {x: 0, y: 0, vy: 0, ground: true, dead: false, won: false, padLock: false, got: []};
		function reset() { Object.assign(st, {x: 0, y: 0, vy: 0, ground: true, dead: false, won: false, padLock: false, got: []}); }
		function step(hold) {
			if (st.dead || st.won) return;
			if (hold && st.ground) { st.vy = JUMP; st.ground = false; st.jumped = true; } else st.jumped = false;
			const py = st.y;
			st.x += SPEED * DT;
			st.vy -= G * DT;
			st.y += st.vy * DT;
			st.ground = false;
			if (st.y <= 0) { st.y = 0; st.vy = 0; st.ground = true; }
			// блоки
			const x0 = Math.floor(st.x);
			for (let cx = x0 - 1; cx <= x0 + 1; cx++) {
				const col = solid.get(cx);
				if (!col) continue;
				for (const by of col) {
					if (st.x + PW <= cx || st.x >= cx + 1 || st.y + PW <= by || st.y >= by + 1) continue;
					if (py >= by + 1 - 0.06 && st.vy <= 0) { st.y = by + 1; st.vy = 0; st.ground = true; }
					else { st.dead = true; return; }
				}
			}
			// шипы: узкий хитбокс
			for (const [sx, sy] of near(L.spikes, x0)) {
				if (st.x + PW > sx + 0.3 && st.x < sx + 0.7 && st.y < sy + 0.55 && st.y + PW > sy) { st.dead = true; return; }
			}
			// батуты
			let onPad = false;
			for (const [qx, qy] of near(L.pads, x0)) {
				if (st.x + PW > qx + 0.1 && st.x < qx + 0.9 && st.y <= qy + 0.3 && st.y + PW > qy) onPad = true;
			}
			if (onPad && !st.padLock) { st.vy = PAD; st.ground = false; st.padLock = true; st.padded = true; } else st.padded = false;
			if (!onPad) st.padLock = false;
			// звёзды
			L.stars.forEach(([sx, sy], i) => {
				if (!st.got.includes(i) && Math.abs(st.x + PW / 2 - sx) < 0.8 && Math.abs(st.y + PW / 2 - sy) < 0.8) st.got.push(i);
			});
			if (st.x >= L.end) st.won = true;
		}
		return {st, step, reset};
	}

	const api = {SPEED, G, JUMP, PAD, DT, PW, buildLevel, makeSim};
	if (typeof module !== 'undefined') module.exports = api; else root.Krysha = api;
})(this);
