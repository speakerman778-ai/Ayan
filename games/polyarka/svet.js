// Развёртка карты под запечённый свет. Общая для игры и для tools/bake.mjs, поэтому без three.
export const PROBE_Y = [.25, .95, 1.65, 2.6, 4.2, 7];
export const RANGE = 4; // запас яркости в 8 битах: v = RANGE * (c/255)^2
const PAD = 1.5, W = 1024;
/** грани: 0 +z, 1 -z, 2 +x, 3 -x, 4 верх, 5 низ */
export const faceAxes = (b, f) => { const w = b.x1 - b.x0, h = b.y1 - b.y0, d = b.z1 - b.z0; return [
	[[b.x0, b.y0, b.z1], [1, 0, 0], [0, 1, 0], w, h, [0, 0, 1]], [[b.x1, b.y0, b.z0], [-1, 0, 0], [0, 1, 0], w, h, [0, 0, -1]], [[b.x1, b.y0, b.z1], [0, 0, -1], [0, 1, 0], d, h, [1, 0, 0]],
	[[b.x0, b.y0, b.z0], [0, 0, 1], [0, 1, 0], d, h, [-1, 0, 0]], [[b.x0, b.y1, b.z1], [1, 0, 0], [0, 0, -1], w, d, [0, 1, 0]], [[b.x0, b.y0, b.z0], [1, 0, 0], [0, 0, 1], w, d, [0, -1, 0]]][f]; };
export const groundBox = map => ({ x0: -map.HX - 3, x1: map.HX + 3, z0: -map.HZ - 3, z1: map.HZ + 3, y0: -.5, y1: 0 });
export function layout(map) {
	const faces = [], D = map.lmDensity || 7, put = (b, bi, f, D) => { const a = faceAxes(b, f), n = Math.max(3, Math.min(W - 6, Math.ceil(a[3] * D))), m = Math.max(3, Math.min(700, Math.ceil(a[4] * D))); faces.push({ bi, f, n, m, w: n + 3, h: m + 3 }); };
	put(groundBox(map), -1, 4, D);
	map.boxes.forEach((b, i) => { if (b.hide) return; const out = b.x1 <= -map.HX + .01 || b.x0 >= map.HX - .01 || b.z1 <= -map.HZ + .01 || b.z0 >= map.HZ - .01, q = out ? D * .55 : D; for (let f = 0; f < 6; f++) { if (f === 5 && b.y0 < .03) continue; if (out && ((b.x1 <= -map.HX + .01 && f === 3) || (b.x0 >= map.HX - .01 && f === 2) || (b.z1 <= -map.HZ + .01 && f === 1) || (b.z0 >= map.HZ - .01 && f === 0))) continue; put(b, i, f, q); } });
	const ord = [...faces].sort((a, b) => b.h - a.h || b.w - a.w); let x = 0, y = 0, row = 0; const sh = []; void sh;
	for (const q of ord) { if (x + q.w > W) { y += row; x = 0; row = 0; } q.x = x + 1; q.y = y + 1; x += q.w; row = Math.max(row, q.h); } // полки по высоте
	return { W, H: Math.ceil((y + row) / 8) * 8, faces, PAD };
}
export const probeGrid = map => ({ x0: -map.HX - 1, z0: -map.HZ - 1, nx: Math.ceil(map.HX * 2 + 2) + 1, nz: Math.ceil(map.HZ * 2 + 2) + 1, ny: PROBE_Y.length });
