import {THREE, clamp, lerp} from './core.js';
/* The face is drawn like a cel on a canvas and laid on the head from the front. 1000 px = 1 head unit; canvas centre x = face centre, top = y 0.9 */
export const FS_ = 1000, FW = 2048, FY = 0.9;
export const makeFace = (k) => {
	const cv = document.createElement('canvas'); cv.width = FW; cv.height = FW;
	const c = cv.getContext('2d'); const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 8; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
	const eye = (sd, e) => {
		c.save(); c.translate(sd * k.ex, -k.ey); // y down from here
		const m = sd; const X = (x) => x * m; // x>0 = outward
		const op = clamp(e.open, 0, 1.15);
		const a = k.ew, up = k.eu, dn = k.ed;
		const lidY = (x) => { // upper lid, x -1..1 (inner→outer)
			const base = -up * (1 - Math.pow(Math.abs(x + 0.08) / 1.09, 2.3)) - 0.012 * x;
			const cl = dn * 0.62 + 0.05 * (1 - x * x) * (e.smile ? -2.6 : 0.9) - 0.02 * x;
			return lerp(cl, base, op);
		};
		const lowY = (x) => { const b = dn * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x - 0.04) / 1.04, 3.2)), 0.8) - 0.012 * x; return lerp(dn * 0.62 + 0.05 * (1 - x * x) * (e.smile ? -2.6 : 0.9) - 0.02 * x, b - (e.smile ? 0.03 * op : 0), Math.min(1, op * 1.6)); };
		const N = 28; const pts = (f, x0 = -1, x1 = 1) => Array.from({length: N + 1}, (_, i) => { const x = lerp(x0, x1, i / N); return [X(x * a), f(x)]; });
		if (op > 0.06) {
			c.save(); c.beginPath(); pts(lidY).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); pts(lowY).reverse().forEach(([x, y]) => c.lineTo(x, y)); c.closePath();
			c.fillStyle = '#fffdfb'; c.fill(); c.clip();
			// iris
			const ix = e.lx * 0.055 - sd * 0.012, iy = -0.012 + e.ly * 0.045, rx = k.ir * (e.iris ?? 1), ry = rx * k.iasp;
			c.save(); c.translate(ix, iy); c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.clip();
			let g = c.createLinearGradient(0, -ry, 0, ry); g.addColorStop(0, k.i0); g.addColorStop(0.38, k.i1); g.addColorStop(0.72, k.i2); g.addColorStop(1, k.i3); c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
			for (let i = 0; i < 26; i++) { const q = (i / 26) * Math.PI * 2; c.strokeStyle = i % 2 ? 'rgba(255,255,255,.16)' : 'rgba(30,10,60,.18)'; c.lineWidth = 0.006; c.beginPath(); c.moveTo(Math.cos(q) * rx * 0.5, Math.sin(q) * ry * 0.5); c.lineTo(Math.cos(q) * rx * 0.92, Math.sin(q) * ry * 0.92); c.stroke(); }
			g = c.createRadialGradient(0, ry * 0.62, 0, 0, ry * 0.62, rx * 0.95); g.addColorStop(0, k.glow); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
			c.fillStyle = k.pup; c.beginPath(); c.ellipse(0, -ry * 0.04, rx * 0.42, ry * 0.46, 0, 0, 7); c.fill();
			g = c.createLinearGradient(0, -ry, 0, -ry * 0.05); g.addColorStop(0, k.pup); g.addColorStop(1, 'rgba(30,14,60,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
			c.restore();
			c.strokeStyle = k.pup; c.lineWidth = 0.014; c.beginPath(); c.ellipse(ix, iy, rx, ry, 0, 0, 7); c.stroke();
			// lid shadow on the ball
			c.beginPath(); pts(lidY).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); pts((x) => lidY(x) + 0.062).reverse().forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fillStyle = 'rgba(74,52,120,.34)'; c.fill();
			// lights: same side on both eyes
			c.fillStyle = '#fff'; const w = Math.sin(e.t * 9) * 0.002 * (e.wet ?? 0);
			c.beginPath(); c.ellipse(ix - rx * 0.36, iy - ry * 0.42 + w, rx * 0.34, ry * 0.26, -0.35, 0, 7); c.fill();
			c.beginPath(); c.ellipse(ix + rx * 0.42, iy + ry * 0.46 - w, rx * 0.16, ry * 0.13, 0, 0, 7); c.fill();
			if (e.wet) { c.globalAlpha = 0.75 * e.wet; c.beginPath(); c.ellipse(ix - rx * 0.1, iy + ry * 0.72, rx * 0.5, ry * 0.13, 0, 0, 7); c.fill(); c.beginPath(); pts((x) => lowY(x) - 0.022).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); pts(lowY).reverse().forEach(([x, y]) => c.lineTo(x, y)); c.fill(); c.globalAlpha = 1; }
			c.restore();
		}
		// crease
		c.lineCap = 'round'; c.lineJoin = 'round';
		if (op > 0.3) { c.strokeStyle = k.crease; c.lineWidth = 0.009; c.beginPath(); pts((x) => lidY(x) - 0.052 - 0.012 * x, -0.62, 0.86).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }
		// upper lash: a tapered band with a wing
		const T = k.lash; c.fillStyle = k.ink; c.beginPath();
		const hi = pts((x) => lidY(x) - T * (0.18 + 0.82 * Math.pow(clamp((x + 1) / 1.5), 0.8)), -1.02, 1.0), lo = pts((x) => lidY(x) + T * 0.35 * clamp((x + 1) * 1.2), -1.02, 1.0);
		hi.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
		const o = lidY(1); const wy = e.smile && op < 0.3 ? 0.03 : -0.012;
		if (k.wing) { c.lineTo(X(a * 1.0 + 0.052), o + wy - 0.03); c.lineTo(X(a * 1.0 + 0.012), o + 0.004); c.lineTo(X(a * 1.0 + 0.046), o + 0.038 + wy * 0.5); c.lineTo(X(a * 0.97), o + 0.034); }
		lo.reverse().forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill();
		if (k.wing) for (const [x0, l, r] of [[0.62, 0.05, 0.6], [0.34, 0.036, 0.35]]) { const y0 = lidY(x0) - T * 0.7; c.beginPath(); c.moveTo(X(x0 * a - 0.02), y0 + 0.012); c.quadraticCurveTo(X(x0 * a + l * r * 0.3), y0 - l * 0.4, X(x0 * a + l * r + 0.012), y0 - l); c.quadraticCurveTo(X(x0 * a + l * r * 0.8), y0 - l * 0.2, X(x0 * a + 0.03), y0 + 0.014); c.fill(); }
		// lower lash line
		if (op > 0.12) { c.strokeStyle = k.low; c.lineWidth = 0.011; c.beginPath(); pts((x) => lowY(x) + 0.002, 0.05, 0.98).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.globalAlpha = 0.45; c.lineWidth = 0.007; c.beginPath(); pts((x) => lowY(x) + 0.002, -0.7, 0.05).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.globalAlpha = 1; }
		c.restore();
		// brow
		c.save(); c.translate(sd * k.ex, -k.by - (e.browUp ?? 0) * 0.07); c.fillStyle = k.brow; const bt = k.bt, tl = (e.browTilt ?? 0) * 0.075; // tilt>0: inner end up (sad)
		const B = (x, w) => [X(x), -0.035 * (1 - Math.pow((x - 0.03) / 0.26, 2)) - tl * (-x / 0.2) + w];
		c.beginPath(); const xs = Array.from({length: 17}, (_, i) => lerp(-0.2, 0.235, i / 16)); xs.forEach((x, i) => { const [p, q] = B(x, -bt * (0.35 + 0.65 * Math.sin(clamp((x + 0.24) / 0.48) * Math.PI))); i ? c.lineTo(p, q) : c.moveTo(p, q); }); xs.reverse().forEach((x) => { const [p, q] = B(x, bt * 0.35 * Math.sin(clamp((x + 0.24) / 0.48) * Math.PI)); c.lineTo(p, q); }); c.fill(); c.restore();
	};
	const draw = (e) => {
		c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = k.skin; c.fillRect(0, 0, FW, FW);
		c.setTransform(FS_, 0, 0, FS_, FW / 2, FY * FS_);
		// shadow of the fringe on the forehead
		if (k.fr) { c.fillStyle = k.sh; c.beginPath(); c.moveTo(-1.1, -1); k.fr.forEach(([x, y]) => c.lineTo(x + (e.shx ?? 0.03), -y + 0.075)); c.lineTo(1.1, -1); c.fill(); }
		// blush
		for (const sd of [-1, 1]) { const g = c.createRadialGradient(0, 0, 0, 0, 0, 0.2); const b = k.blush0 + (e.blush ?? 0) * 0.55; g.addColorStop(0, `rgba(244,92,112,${b})`); g.addColorStop(1, 'rgba(244,92,112,0)'); c.save(); c.translate(sd * 0.47, 0.44); c.scale(1.05, 0.62); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 0.2, 0, 7); c.fill(); c.restore();
			if ((e.blush ?? 0) > 0.25) { c.strokeStyle = `rgba(214,70,92,${0.6 * e.blush})`; c.lineWidth = 0.009; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(sd * 0.47 - 0.07 + i * 0.045, 0.475); c.lineTo(sd * 0.47 - 0.05 + i * 0.045, 0.425); c.stroke(); } }
			if (k.freck) for (const [x, y] of [[0.4, 0.4], [0.46, 0.44], [0.53, 0.405]]) { c.fillStyle = 'rgba(206,128,104,.55)'; c.beginPath(); c.arc(sd * x, y, 0.0085, 0, 7); c.fill(); } }
		eye(-1, e); eye(1, e);
			if (k.scar) { c.lineCap = 'round'; c.strokeStyle = '#c9776c'; c.lineWidth = 0.02; c.beginPath(); c.moveTo(-0.5, -0.2); c.lineTo(-0.41, -0.02); c.stroke(); c.strokeStyle = '#ffeee6'; c.lineWidth = 0.007; c.beginPath(); c.moveTo(-0.488, -0.195); c.lineTo(-0.402, -0.03); c.stroke(); }
		// nose: a small shade and a light
		c.fillStyle = k.nose; c.beginPath(); c.moveTo(0.012, 0.47); c.quadraticCurveTo(0.045, 0.525, 0.008, 0.55); c.quadraticCurveTo(-0.012, 0.54, 0.0, 0.515); c.closePath(); c.fill();
		c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-0.012, 0.468, 0.009, 0.014, 0, 0, 7); c.fill();
		// mouth
		c.save(); c.translate(0, k.my); const mo = clamp(e.mouth ?? 0), sml = e.lip ?? 0.4, w = k.mw * (1 + 0.25 * Math.max(0, sml) - 0.25 * mo * (1 - Math.max(0, sml))) * (1 - 0.42 * (e.round ?? 0));
		c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = k.mline;
		if (mo < 0.06) { c.lineWidth = 0.013; c.beginPath(); c.moveTo(-w, -0.028 * sml); c.quadraticCurveTo(-w * 0.45, 0.026 * sml, 0, 0.02 * sml - 0.002); c.quadraticCurveTo(w * 0.45, 0.026 * sml, w, -0.028 * sml); c.stroke(); c.lineWidth = 0.008; c.globalAlpha = 0.35; c.beginPath(); c.moveTo(-0.03, 0.062); c.lineTo(0.03, 0.062); c.stroke(); c.globalAlpha = 1; }
		else { const h = 0.03 + mo * 0.13; const P = () => { c.beginPath(); c.moveTo(-w, -0.026 * sml); c.quadraticCurveTo(0, 0.012 - 0.01 * sml, w, -0.026 * sml); c.bezierCurveTo(w * 0.92, h * 0.75, w * 0.42, h, 0, h); c.bezierCurveTo(-w * 0.42, h, -w * 0.92, h * 0.75, -w, -0.026 * sml); c.closePath(); };
			P(); c.fillStyle = '#8a2b3c'; c.fill(); c.save(); P(); c.clip(); c.fillStyle = '#fff'; c.fillRect(-1, -0.05, 2, 0.05 + 0.022); c.fillStyle = '#ee8290'; c.beginPath(); c.ellipse(0, h + 0.012, w * 0.66, h * 0.45, 0, 0, 7); c.fill(); c.restore(); P(); c.lineWidth = 0.011; c.stroke(); }
		c.restore();
		if (e.tear) { c.fillStyle = 'rgba(196,232,255,.85)'; c.strokeStyle = 'rgba(110,150,200,.7)'; c.lineWidth = 0.006; const y = lerp(0.36, 0.86, e.tear); c.beginPath(); c.moveTo(0.4, y - 0.07); c.quadraticCurveTo(0.435, y, 0.4, y + 0.018); c.quadraticCurveTo(0.365, y, 0.4, y - 0.07); c.fill(); c.stroke(); }
		c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = k.under ?? '#e8a6a6'; c.fillRect(0, 0, 60, 60); tex.needsUpdate = true;
	};
	return {draw, tex};
};
