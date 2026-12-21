import {THREE, V, LIGHT, OUT} from './core.js';
import {Head, DASHA_H, TIM_H} from './head.js';
const W = 900, H = 1100;
const r = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setPixelRatio(1); r.setSize(W, H); document.body.appendChild(r.domElement); document.body.style.margin = 0;
const sc = new THREE.Scene(); sc.background = new THREE.Color('#6f7bb0');
const cam = new THREE.PerspectiveCamera(24, W / H, 0.1, 500);
window.show = (who, ang, zoom, cy, e) => {
	if (!window.HH) window.HH = {};
	for (const k in window.HH) { window.HH[k].g.visible = window.HH[k].hg.visible = false; }
	const h = window.HH[who] ?? (window.HH[who] = new Head(who === 'd' ? DASHA_H : TIM_H, sc)); h.g.visible = h.hg.visible = true;
	const M = new THREE.Matrix4(); h.pose(M, M); for (let i = 0; i < 40; i++) h.step(1 / 60, [0, 0, 0], i / 60);
	h.draw({open: 1, lx: 0, ly: 0, t: 0, lip: 0.6, mouth: 0, browTilt: 0.2, ...e});
	const a = (ang * Math.PI) / 180; cam.position.set(Math.sin(a) * zoom, cy + 0.2, Math.cos(a) * zoom); cam.lookAt(0, cy, 0); r.render(sc, cam);
	return r.domElement.toDataURL('image/png');
};
window.ready = true;
