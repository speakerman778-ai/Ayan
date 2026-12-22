// Черновик 3D-версии. С 2026-12-22 серия делается в старом 2D-стиле: videos/dvazhdy/src/series/love/Raz47*.tsx
import {THREE, V, LIGHT} from './core.js';
import {Figure, YUNA, YUKI, HANDS, DOWN, HIP} from './body.js';
const W = 900, H = 1100, r = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setSize(W, H);
const sc = new THREE.Scene(); sc.background = new THREE.Color('#aab4c8'); const cam = new THREE.PerspectiveCamera(24, W / H, 0.1, 500), F = {};
const sit = {dy: 4.6 - HIP, feet: [{at: [0.75, 0.42, 3.9]}, {at: [-0.75, 0.42, 3.7]}]}, walk = {feet: [{at: [0.6, 0.42, 2.0], pitch: -0.2}, {at: [-0.6, 0.9, -2.0], pitch: 0.7}]};
window.show = (who, ang, zoom, cy, e) => { for (const k in F) F[k].root.visible = false; F[who] ??= new Figure(who === 'u' ? YUNA : YUKI, sc); const f = F[who], C = f.C; f.root.visible = true;
	const p = {pos: [0, 0, 0], yaw: 0, head: {yaw: 0, pitch: 0, roll: 0}, face: {open: 0.95, lx: 0, ly: 0, t: 0, lip: 0.5, mouth: 0, browTilt: 0.2, ...e}, hands: e.h ? [{at: [0.5, C.shY - 1.3, 1.9], d: [-0.5, 0.75, 0.1], n: [-0.2, 0, -1], shape: HANDS.soft}, {at: [-1.6, C.shY - 1.0, 2.3], d: [0.5, 0.6, 0.2], n: [0.1, 0.2, 1], shape: HANDS.open}] : [DOWN(1, C), DOWN(-1, C)], ...(e.p === 1 ? sit : e.p === 2 ? walk : {})};
	for (let i = 0; i < 60; i++) f.sim(p, 1 / 60, [0, 0, 0], i / 60); f.set(p, 0); const a = (ang * Math.PI) / 180; cam.position.set(Math.sin(a) * zoom, cy + 0.3, Math.cos(a) * zoom); cam.lookAt(0, cy, 0); r.render(sc, cam); return r.domElement.toDataURL('image/png'); };
window.ready = true;
