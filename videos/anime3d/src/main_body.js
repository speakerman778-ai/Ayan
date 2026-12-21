import {THREE, V, LIGHT, OUT} from './core.js';
import {Figure, DASHA, TIM, HANDS} from './body.js';
const W = 900, H = 1100;
const r = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setPixelRatio(1); r.setSize(W, H);
const sc = new THREE.Scene(); sc.background = new THREE.Color('#6f7bb0');
const cam = new THREE.PerspectiveCamera(24, W / H, 0.1, 500); const F = {};
window.show = (who, ang, zoom, cy, e) => {
	for (const k in F) F[k].vis.forEach((o) => (o.visible = false));
	if (!F[who]) { const n0 = sc.children.length; F[who] = new Figure(who === 'd' ? DASHA : TIM, sc); F[who].vis = sc.children.slice(n0); }
	const f = F[who]; f.vis.forEach((o) => (o.visible = true)); const C = f.C;
	const p = {pos: [0, 0, 0], yaw: 0, head: {yaw: 0, pitch: 0, roll: 0}, face: {open: 0.9, lx: 0, ly: 0, t: 0, lip: 0.6, mouth: 0, browTilt: 0.2, ...e}, hands: e.h === 1 ? [{at: [0.5, C.shY - 1.1, 1.5], d: [-0.5, 0.75, 0.1], n: [-0.2, 0, -1], shape: HANDS.soft}, {at: [-1.6, C.shY - 1.0, 2.1], d: [0.75, 0.2, 0.2], n: [0.1, 0.2, -1], shape: HANDS.grip}] : [{at: [2.1, C.shY - 4.7, 0.3], d: [0.05, -1, 0.1], n: [-1, 0, 0]}, {at: [-2.1, C.shY - 4.7, 0.3], d: [-0.05, -1, 0.1], n: [1, 0, 0]}]};
	for (let i = 0; i < 60; i++) f.sim(p, 1 / 60, [0, 0, 0], i / 60);
	f.set(p, 0); const a = (ang * Math.PI) / 180; cam.position.set(Math.sin(a) * zoom, cy + 0.2, Math.cos(a) * zoom); cam.lookAt(0, cy, 0); r.render(sc, cam); return r.domElement.toDataURL('image/png');
};
window.ready = true;
