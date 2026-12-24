// Рисование «тёмный триллер»: плавные 2D-формы, мягкие тени, пружины. Всё — функция времени
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const ns = (t, s = 0) => { const i = Math.floor(t), f = t - i, k = f * f * (3 - 2 * f); return lerp(rnd(i + s * 57), rnd(i + 1 + s * 57), k) * 2 - 1; };   // плавный шум −1…1
// отклик пружины на рывок в момент 0: амплитуда 1, f — Гц, d — затухание
export const spring = (t, f = 3, d = 5) => (t < 0 ? 0 : Math.exp(-d * t) * Math.sin(6.2832 * f * t));
export const settle = (t, f = 2.4, d = 7) => (t < 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(6.2832 * f * t));   // 0→1 с перелётом
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], cl(k))).toString(16).padStart(2, '0')).join(''); }, al = (h, a) => `rgba(${hex(h).join(',')},${a})`;
// гладкая кривая через точки (Катмулл — Ром)
export const curve = (c, P, closed) => { const n = P.length, g = (i) => (closed ? P[(i + n) % n] : P[cl(i, 0, n - 1)]); c.moveTo(...P[0]); for (let i = 0; i < (closed ? n : n - 1); i++) { const a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2), k = 1 / 6; c.bezierCurveTo(b[0] + (d[0] - a[0]) * k, b[1] + (d[1] - a[1]) * k, d[0] - (e[0] - b[0]) * k, d[1] - (e[1] - b[1]) * k, d[0], d[1]); } };
export const shape = (c, P, fill, closed = true) => { c.beginPath(); curve(c, P, closed); if (fill) { c.fillStyle = fill; c.fill(); } };
export const poly = (c, P, fill) => { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.fillStyle = fill; c.fill(); };
export const line = (c, P, col, w) => { c.beginPath(); curve(c, P, false); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
export const blur = (c, r, f) => { c.save(); c.filter = r ? `blur(${r * (c.S || 1)}px)` : 'none'; f(); c.restore(); };
export const rad = (c, x, y, r, stops, sy = 1, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, sy); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); stops.forEach(([k, q]) => g.addColorStop(k, q)); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); };
export const lin = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([k, q]) => g.addColorStop(k, q)); return g; };
// прядь: сужается к концу, изгиб b
export const lock = (c, x0, y0, x1, y1, w, b, col) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, mx = (x0 + x1) / 2 + nx * b, my = (y0 + y1) / 2 + ny * b; c.beginPath(); c.moveTo(x0 + nx * w * .5, y0 + ny * w * .5); c.quadraticCurveTo(mx + nx * w * .6, my + ny * w * .6, x1, y1); c.quadraticCurveTo(mx - nx * w * .6, my - ny * w * .6, x0 - nx * w * .5, y0 - ny * w * .5); c.closePath(); c.fillStyle = col; c.fill(); };
export const layer = (w, h, s, f) => { const q = document.createElement('canvas'); q.width = Math.round(w * s); q.height = Math.round(h * s); const c = q.getContext('2d'); c.S = s; c.scale(s, s); f(c); return q; };
