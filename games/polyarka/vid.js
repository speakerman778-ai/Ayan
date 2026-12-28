// «Полярка»: всё, что видно. Модели, текстуры и небо рисует код.
import * as T from './three.module.min.js';
import { SOLID, SITES, RULES, HX, HZ, clamp, lerp } from './mir.js';
export { T };
const R = Math.random, C = h => new T.Color(h);
export const TEAM = ['#4fb3e8', '#ff7a2f'];

// ---------- сборщик: много простых форм в одну модель с цветом вершин ----------
export class Kit {
	constructor() { this.p = []; this.n = []; this.c = []; }
	add(g, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
		const q = g.index ? g.toNonIndexed() : g; q.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)));
		const c = C(col), P = q.attributes.position.array, N = q.attributes.normal.array; for (let i = 0; i < P.length; i++) { this.p.push(P[i]); this.n.push(N[i]); } for (let i = 0; i < P.length / 3; i++) this.c.push(c.r, c.g, c.b); return this;
	}
	box(col, w, h, d, x, y, z, rx, ry, rz) { return this.add(new T.BoxGeometry(w, h, d), col, x, y, z, rx, ry, rz); }
	cyl(col, r, l, x, y, z, rx = Math.PI / 2, ry = 0, rz = 0, r2 = r, seg = 10) { return this.add(new T.CylinderGeometry(r2, r, l, seg), col, x, y, z, rx, ry, rz); }
	cap(col, r, l, x, y, z, rx = 0, ry = 0, rz = 0) { return this.add(new T.CapsuleGeometry(r, l, 3, 9), col, x, y, z, rx, ry, rz); }
	ball(col, r, x, y, z, sx = 1, sy = 1, sz = 1) { const g = new T.SphereGeometry(r, 12, 9); g.scale(sx, sy, sz); return this.add(g, col, x, y, z); }
	mesh(mat) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); return new T.Mesh(g, mat); }
}
export const PAINT = new T.MeshLambertMaterial({ vertexColors: true });
export const METAL = new T.MeshStandardMaterial({ vertexColors: true, roughness: .48, metalness: .35 });

// ---------- текстуры ----------
function tex(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
const speck = (g, w, h, n, cols, s = 2) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[R() * cols.length | 0]; g.fillRect(R() * w, R() * h, 1 + R() * s, 1 + R() * s); } };
const ribs = base => (g, w, h) => {
	g.fillStyle = base; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(x + 2, 0, 8, h); g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(x + 17, 0, 11, h); }
	for (let i = 0; i < 26; i++) { const x = R() * w, y = R() * h, l = 10 + R() * 60; g.fillStyle = 'rgba(92,44,22,.28)'; g.fillRect(x, y, 2 + R() * 3, l); } speck(g, w, h, 260, ['rgba(255,255,255,.12)', 'rgba(20,20,30,.15)']);
	const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(.82, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(225,236,250,.5)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
};
const TEX = {
	snow: [6, () => tex(512, 512, (g, w, h) => { g.fillStyle = '#dfe8f2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = R() * w, y = R() * h, r = 20 + R() * 70; for (const [a, b] of [[0, 0], [w, 0], [0, h], [w, h], [-w, 0], [0, -h]]) { const v = g.createRadialGradient(x + a, y + b, 0, x + a, y + b, r); v.addColorStop(0, i % 2 ? 'rgba(255,255,255,.35)' : 'rgba(150,175,208,.22)'); v.addColorStop(1, 'rgba(200,215,235,0)'); g.fillStyle = v; g.fillRect(x + a - r, y + b - r, r * 2, r * 2); } } speck(g, w, h, 2400, ['rgba(255,255,255,.7)', 'rgba(140,165,200,.28)'], 1.6); })],
	conc: [3, () => tex(256, 256, (g, w, h) => { g.fillStyle = '#8d949e'; g.fillRect(0, 0, w, h); speck(g, w, h, 2600, ['rgba(255,255,255,.09)', 'rgba(20,24,34,.12)'], 3); g.strokeStyle = 'rgba(30,34,44,.45)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2); for (const [x, y] of [[24, 24], [232, 24], [24, 232], [232, 232]]) { g.fillStyle = 'rgba(20,24,32,.55)'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(40,46,58,.13)'; g.fillRect(R() * w, 0, 3 + R() * 9, 60 + R() * 170); } })],
	crate: [1, () => tex(256, 256, (g, w, h) => { g.fillStyle = '#a8773f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#9c6d39' : '#b28148'; g.fillRect(0, i * 51.2, w, 49); g.fillStyle = 'rgba(40,22,8,.55)'; g.fillRect(0, i * 51.2 + 49, w, 3); } for (let i = 0; i < 130; i++) { g.fillStyle = 'rgba(70,40,16,.2)'; g.fillRect(R() * w, R() * h, 20 + R() * 60, 1); } g.fillStyle = '#7c5329'; g.fillRect(0, 0, 26, h); g.fillRect(w - 26, 0, 26, h); g.fillRect(0, 0, w, 22); g.fillRect(0, h - 22, w, 22); g.fillStyle = '#2a1c10'; for (const x of [12, 244]) for (const y of [11, 90, 166, 245]) g.fillRect(x - 3, y - 3, 6, 6); g.fillStyle = 'rgba(30,18,8,.6)'; g.font = '700 44px sans-serif'; g.textAlign = 'center'; g.fillText('П-19', 128, 142); })],
	hut: [4.2, () => tex(256, 256, ribs('#c8553a'))], red: [2.7, () => tex(256, 256, ribs('#a83c34'))], teal: [2.7, () => tex(256, 256, ribs('#2f7f86'))], yel: [2.7, () => tex(256, 256, ribs('#d0a03a'))],
	fence: [3.4, () => tex(256, 256, (g, w, h) => { g.fillStyle = '#6d7787'; g.fillRect(0, 0, w, h); speck(g, w, h, 1600, ['rgba(255,255,255,.08)', 'rgba(10,14,24,.14)'], 3); g.fillStyle = 'rgba(0,0,0,.3)'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 4, h); g.fillStyle = '#d9a13a'; g.fillRect(0, 26, w, 16); g.fillStyle = '#20242c'; for (let x = -20; x < w; x += 42) { g.beginPath(); g.moveTo(x, 42); g.lineTo(x + 21, 42); g.lineTo(x + 37, 26); g.lineTo(x + 16, 26); g.fill(); } })],
	pipe: [2, () => tex(128, 128, (g, w, h) => { g.fillStyle = '#7e8895'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a6370'; g.fillRect(0, 0, 14, h); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, 26, w, 16); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, 96, w, 32); })],
	gen: [2.1, () => tex(256, 256, (g, w, h) => { g.fillStyle = '#39424f'; g.fillRect(0, 0, w, h); g.fillStyle = '#4b5666'; g.fillRect(16, 16, 224, 130); g.fillStyle = '#1c222b'; for (let y = 28; y < 136; y += 14) g.fillRect(28, y, 150, 7); g.fillStyle = '#ffd257'; g.beginPath(); g.moveTo(212, 34); g.lineTo(194, 78); g.lineTo(208, 78); g.lineTo(200, 118); g.lineTo(230, 66); g.lineTo(214, 66); g.lineTo(224, 34); g.fill(); g.fillStyle = '#d9a13a'; g.fillRect(0, 196, w, 30); g.fillStyle = '#20242c'; for (let x = -20; x < w; x += 50) { g.beginPath(); g.moveTo(x, 226); g.lineTo(x + 25, 226); g.lineTo(x + 45, 196); g.lineTo(x + 20, 196); g.fill(); } })]
};
TEX.mast = [3, TEX.conc[1]];

export function world() {
	const sc = new T.Scene(); sc.fog = new T.Fog('#a9b6d6', 30, 105); sc.background = C('#a9b6d6');
	sc.add(new T.HemisphereLight('#cfdcff', '#8f9dbd', 1.9)); const sun = new T.DirectionalLight('#ffd0a0', 3.1); sun.position.set(-34, 27, 20); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 34, bottom: -34, near: 1, far: 100 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; sc.add(sun);
	// земля
	const gt = TEX.snow[1](); gt.repeat.set(24, 24); const gr = new T.Mesh(new T.PlaneGeometry(150, 150), new T.MeshLambertMaterial({ map: gt })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; sc.add(gr);
	// коробки карты по материалам
	const by = {}; for (const b of SOLID) (by[b.m] = by[b.m] || []).push(b); const caps = new Kit();
	for (const m in by) {
		const P = [], N = [], U = [], s = TEX[m][0], unit = m === 'crate' || m === 'gen';
		const face = (o, u, v, n, w, h) => { const a = o, b = o.map((q, i) => q + u[i]), c = b.map((q, i) => q + v[i]), d = o.map((q, i) => q + v[i]); for (const q of [a, b, c, a, c, d]) { P.push(...q); N.push(...n); } const W = unit ? Math.max(1, Math.round(w / 1.6)) : w / s, H = unit ? Math.max(1, Math.round(h / 1.6)) : m === 'red' || m === 'teal' || m === 'yel' || m === 'hut' || m === 'fence' ? 1 : h / s; for (const q of [[0, 0], [W, 0], [W, H], [0, 0], [W, H], [0, H]]) U.push(...q); };
		for (const { x0, x1, y0, y1, z0, z1 } of by[m]) {
			const w = x1 - x0, h = y1 - y0, d = z1 - z0; face([x0, y0, z1], [w, 0, 0], [0, h, 0], [0, 0, 1], w, h); face([x1, y0, z0], [-w, 0, 0], [0, h, 0], [0, 0, -1], w, h); face([x1, y0, z1], [0, 0, -d], [0, h, 0], [1, 0, 0], d, h); face([x0, y0, z0], [0, 0, d], [0, h, 0], [-1, 0, 0], d, h); face([x0, y1, z1], [w, 0, 0], [0, 0, -d], [0, 1, 0], w, d); if (y0 > 0) face([x0, y0, z0], [w, 0, 0], [0, 0, d], [0, -1, 0], w, d);
			if (m !== 'gen') { const t = y1 > 1.8 ? .16 : .05, o = y1 > 1.8 ? .07 : .02; caps.box('#eef4fb', w + o * 2, t, d + o * 2, (x0 + x1) / 2, y1 + t / 2 - .012, (z0 + z1) / 2); }
			if (y1 > .8 && y0 === 0 && m !== 'fence') { const n = Math.ceil((w + d) / 1.3); for (let i = 0; i < n; i++) { const k = R(), sd = R() * 4 | 0, r = .18 + R() * .34, x = sd < 2 ? lerp(x0, x1, k) : sd === 2 ? x0 : x1, z = sd < 2 ? (sd ? z1 : z0) : lerp(z0, z1, k); caps.ball('#e4ecf6', r, x, -.02, z, 1.3, .42, 1.3); } }
		}
		const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); const me = new T.Mesh(g, new T.MeshLambertMaterial({ map: TEX[m][1]() })); me.castShadow = m !== 'fence'; me.receiveShadow = true; sc.add(me);
	}
	const cm = caps.mesh(PAINT); cm.receiveShadow = true; sc.add(cm);
	// детали на стенах: двери, окна, лампы, крыши, мачта
	const k = new Kit(), glow = [], lit = new Kit();
	for (const s of [-1, 1]) for (const [hx, hw] of [[-10, 10], [10, 8]]) {
		const x = hx * s, z = -5 * s * 1, zz = s === 1 ? -5 : 5, a = 1.7; void z; k.add(new T.CylinderGeometry(a, a, hw + .3, 14, 1, false, 0, Math.PI), '#e9f0f8', x, 4.1, zz, 0, 0, Math.PI / 2);
		for (const d of [-1, 1]) { for (const o of [-.3, .3]) { lit.box('#ffc873', 1.3, .8, .06, x + hw * o, 2.5, zz + d * 1.71); k.box('#2e2420', 1.5, .1, .1, x + hw * o, 2.06, zz + d * 1.74).box('#2e2420', 1.5, .1, .1, x + hw * o, 2.94, zz + d * 1.74).box('#2e2420', .08, .84, .1, x + hw * o, 2.5, zz + d * 1.74); } k.box('#3a2a24', 1.1, 2.1, .08, x, 1.05, zz + d * 1.72).box('#d9a13a', .1, .1, .12, x + .38, 1.05, zz + d * 1.76); lit.box('#fff0c8', .3, .16, .2, x, 2.45, zz + d * 1.8); glow.push([x, 2.4, zz + d * 1.95, 1.9, '#ffc873']); }
	}
	for (const [x, z] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) k.box('#c9483a', .16, 14, .16, x * .62, 10.2, z * .62, -z * .035, 0, x * .035); for (let y = 4.6; y < 17; y += 1.7) { const w = 1.9 - (y - 3.4) * .07; for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) k.box(y % 3.4 < 1.7 ? '#e8edf4' : '#c9483a', b ? w : .09, .09, b ? .09 : w, a * w / 2, y, b * w / 2).box('#a83c34', b ? w * 1.25 : .05, .05, b ? .05 : w * 1.25, a * w / 2, y + .85, b * w / 2, a ? .75 : 0, 0, b ? .75 : 0); }
	k.cyl('#dfe5ee', .9, .25, 0, 13.4, .9, 1.2, 0, 0, .15, 16); lit.ball('#ff4430', .2, 0, 17.5, 0); glow.push([0, 17.5, 0, 5, '#ff4430']);
	for (const [x, z] of [[-22, -7.5], [22, 7.5], [-27, 9], [27, -9], [-1.9, -21.4], [1.9, 21.4]]) { k.box('#4a5362', .12, 5.4, .12, x, 2.7, z).box('#4a5362', .7, .08, .08, x, 5.4, z); lit.box('#ffe6b0', .5, .1, .2, x, 5.33, z); glow.push([x, 5.2, z, 2.6, '#ffd08a']); }
	const km = k.mesh(PAINT); km.castShadow = true; sc.add(km); const lm = lit.mesh(new T.MeshBasicMaterial({ vertexColors: true })); sc.add(lm);
	const gtx = tex(64, 64, g => { const v = g.createRadialGradient(32, 32, 0, 32, 32, 32); v.addColorStop(0, 'rgba(255,255,255,.75)'); v.addColorStop(.25, 'rgba(255,255,255,.26)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 64); }), glows = glow.map(([x, y, z, s, c]) => { const q = new T.Sprite(new T.SpriteMaterial({ map: gtx, color: c, blending: T.AdditiveBlending, depthWrite: false, fog: false })); q.position.set(x, y, z); q.scale.setScalar(c === '#ff4430' ? s : s * .55); q.material.opacity = c === '#ff4430' ? 1 : .6; sc.add(q); return q; });
	// генераторы: кольцо зоны, столб света, турбина
	const sites = SITES.map(s => {
		const g = new T.Group(); g.position.set(s.x, 0, s.z); const col = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .75, depthWrite: false, side: T.DoubleSide }), ring = new T.Mesh(new T.RingGeometry(RULES.zone - .16, RULES.zone, 72), col); ring.rotation.x = -Math.PI / 2; ring.position.y = .03; g.add(ring);
		const bm = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .16, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false }), beam = new T.Mesh(new T.CylinderGeometry(.3, .55, 26, 14, 1, true), bm); beam.position.y = 15; g.add(beam);
		const f = new Kit(); for (let i = 0; i < 6; i++) f.box('#cfd8e4', .16, .05, .74, Math.sin(i * 1.047) * .4, 0, Math.cos(i * 1.047) * .4, 0, i * 1.047, .5); f.cyl('#59657a', .16, .3, 0, .02, 0, 0); const fan = f.mesh(PAINT); fan.position.y = 2.24; g.add(fan); const rim = new T.Mesh(new T.TorusGeometry(.82, .06, 8, 30), new T.MeshBasicMaterial({ color: '#fff' })); rim.rotation.x = Math.PI / 2; rim.position.y = 2.24; g.add(rim); sc.add(g); return { g, ring, beam, fan, rim, sp: 0 };
	});
	// небо: закат полярной ночи, сияние и горы
	const sky = new T.Mesh(new T.SphereGeometry(140, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 v;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
void main(){float y=max(v.y,0.);vec3 sd=normalize(vec3(-34.,14.,20.));float s=max(dot(normalize(v),sd),0.);vec3 c=mix(vec3(.66,.71,.84),vec3(.20,.27,.50),smoothstep(0.,.5,y));c=mix(c,vec3(.07,.11,.27),smoothstep(.4,1.,y));c+=vec3(1.,.48,.2)*pow(s,5.)*.5*(1.-y);c+=vec3(1.,.82,.6)*pow(s,240.);
float a=atan(v.x,-v.z);float w=.42+.07*sin(a*3.+t*.12)+.04*sin(a*7.-t*.2);float b=smoothstep(w-.02,w,y)*exp(-(y-w)*8.);float r=.6+.4*sin(a*46.+t*.7+3.*sin(a*9.));c+=vec3(.16,.85,.58)*b*r*.5*smoothstep(-.2,.7,v.x)+vec3(.45,.2,.6)*b*b*.2;
vec2 g=floor(vec2(a*170.,y*220.));c+=step(.9972,h(g))*smoothstep(.32,.7,y)*.7;gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` })); sky.renderOrder = -2; sc.add(sky);
	const mt = new Kit(); for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283 + R() * .1, d = 84 + R() * 16, h = 8 + R() * 19, w = 11 + R() * 13; mt.add(new T.ConeGeometry(w, h, 5, 1), i % 3 ? '#8b9ac2' : '#a5b1d2', Math.cos(a) * d, h / 2 - 2, Math.sin(a) * d, 0, R() * 6, 0).add(new T.ConeGeometry(w * .42, h * .42, 5, 1), '#dfe7f6', Math.cos(a) * d, h * .79 - 1.9, Math.sin(a) * d, 0, R() * 6, 0); } sc.add(mt.mesh(new T.MeshLambertMaterial({ vertexColors: true, fog: false })));
	const back = glows.find(q => q.material.color.getHexString() === C('#ff4430').getHexString());
	return { sc, sky, sites, beacon: back };
}

// ---------- оружие: дуло смотрит в -Z, начало координат в рукояти ----------
export function gun(id) {
	const k = new Kit(), d = '#2b313b', m = '#454e5c', o = '#d9772e', w = '#b9c4d2', b = '#8a5a34'; let mz = -.4;
	if (id === 'iskra') { k.box(m, .034, .046, .2, 0, .052, -.06).box(d, .03, .03, .17, 0, .02, -.05).box(d, .03, .12, .05, 0, -.045, .015, .22).box(o, .036, .012, .03, 0, .07, -.13).cyl('#14171c', .008, .02, 0, .053, -.165).box(d, .006, .012, .01, 0, .08, .03).box(d, .008, .03, .05, 0, -.012, -.045); mz = -.18; }
	if (id === 'osa') { k.box('#d8a636', .05, .075, .26, 0, .045, -.09).box(d, .054, .03, .27, 0, .095, -.09).cyl(d, .013, .14, 0, .05, -.28).box(d, .034, .12, .05, 0, -.045, .02, .22).box(m, .03, .2, .045, 0, -.09, -.13, -.08).box(d, .03, .04, .16, 0, .05, .11).box(d, .034, .1, .025, 0, .03, .19).box(d, .03, .04, .05, 0, .13, -.06).box('#7fd9ff', .022, .026, .004, 0, .133, -.086); mz = -.36; }
	if (id === 'kuvalda') { k.cyl(m, .02, .56, 0, .066, -.32).cyl(d, .018, .48, 0, .024, -.28).box(d, .05, .085, .22, 0, .04, -.03).cyl(b, .03, .17, 0, .022, -.3).box(b, .036, .12, .05, 0, -.045, .05, .35).box(b, .042, .1, .24, 0, .0, .2, .12).box(o, .01, .012, .012, 0, .092, -.58).box('#b8342a', .012, .025, .045, .03, .05, -.02); mz = -.62; }
	if (id === 'granit') { k.box(w, .052, .08, .3, 0, .05, -.06).box(m, .046, .058, .22, 0, .05, -.32).cyl(d, .011, .2, 0, .055, -.51).cyl(d, .018, .07, 0, .055, -.62).box(d, .034, .12, .05, 0, -.045, .03, .24).box(o, .032, .19, .062, 0, -.075, -.13, .2).box(w, .042, .06, .14, 0, .045, .16).box(d, .046, .125, .035, 0, .018, .24).box(d, .03, .02, .3, 0, .1, -.12).box(d, .036, .05, .06, 0, .133, -.04).box('#ff8a5a', .026, .03, .004, 0, .138, -.071).box(d, .02, .06, .02, 0, -.0, -.36); mz = -.66; }
	if (id === 'iceberg') { k.box('#dfe8f1', .055, .075, .4, 0, .035, -.04).box('#8fb2cc', .057, .02, .24, 0, .02, -.1).cyl(d, .013, .52, 0, .06, -.48).cyl(d, .02, .08, 0, .06, -.77).box(d, .034, .12, .05, 0, -.045, .05, .3).box('#dfe8f1', .045, .11, .2, 0, .01, .24).box(d, .047, .13, .025, 0, .01, .345).cyl(d, .021, .24, 0, .127, -.06).cyl(d, .031, .06, 0, .127, -.2).cyl(d, .028, .05, 0, .127, .07).box(m, .02, .04, .03, 0, .095, -.1).box(m, .02, .04, .03, 0, .095, .0).box(m, .032, .07, .08, 0, -.02, -.12).cyl(m, .007, .06, .05, .05, .06, 0, 0, 1.3); mz = -.82; }
	const g = k.mesh(METAL); g.userData.mz = mz; return g;
}
/** перчатка: четыре пальца и большой */
function glove(k, x, y, z, side, rx = 0) { const c = '#33404f', u = '#27313d'; k.box(c, .062, .078, .078, x, y, z, rx); for (let i = 0; i < 4; i++) k.cap(u, .0125, .045, x - side * .012, y + .032 - i * .0215, z - .045, Math.PI / 2, side * .5, 0); k.cap(c, .0135, .04, x - side * .034, y + .042, z - .012, 1.1, side * .3, 0); return k; }
export function viewGun(id) {
	const g = new T.Group(), a = gun(id), h = new Kit(), far = { iskra: [-.015, -.05, .0], osa: [0, -.0, -.2], kuvalda: [0, .0, -.3], granit: [0, .0, -.33], iceberg: [0, -.01, -.22] }[id];
	glove(h, .006, -.05, .03, 1, .2); h.cap('#2f6f98', .05, .34, .03, -.185, .27, -1.06, 0, .08); h.cyl('#e8eef5', .056, .05, .012, -.095, .11, -1.06, 0, .08); glove(h, far[0] - .012, far[1] - .035, far[2] + .02, -1, .1); h.cap('#2f6f98', .05, .4, far[0] - .135, far[1] - .17, far[2] + .27, -1.06, 0, -.42); h.cyl('#e8eef5', .056, .05, far[0] - .05, far[1] - .075, far[2] + .1, -1.06, 0, -.42);
	const hands = h.mesh(PAINT); g.add(a, hands); g.userData.mz = a.userData.mz; return g;
}

// ---------- боец в пуховике ----------
export function soldier(team, i) {
	const main = team ? '#d8622a' : '#3f8fc4', dark = team ? '#8e3a1c' : '#255e88', pant = team ? '#4a3f3c' : '#36424f', fur = '#e9dcc4', root = new T.Group(), body = new T.Group(); root.add(body);
	const leg = s => { const g = new T.Group(); g.position.set(s * .115, .86, 0); g.add(new Kit().cap(pant, .092, .26, 0, -.2, 0).mesh(PAINT)); const sh = new T.Group(); sh.position.y = -.42; sh.add(new Kit().cap(pant, .078, .22, 0, -.15, 0).box('#20262e', .15, .13, .28, 0, -.375, -.045).box('#3a434f', .16, .05, .16, 0, -.28, 0).mesh(PAINT)); g.add(sh); g.userData.sh = sh; body.add(g); return g; }, L = leg(-1), Rg = leg(1);
	const up = new T.Group(); up.position.y = .86; body.add(up);
	const t = new Kit(); for (let j = 0; j < 4; j++) t.ball(main, .235, 0, .04 + j * .135, 0, 1 + j * .03, .42, .74); t.box(dark, .46, .06, .34, 0, -.03, 0).box('#2b333d', .05, .5, .02, 0, .22, -.176).box('#39434f', .34, .42, .17, 0, .27, .23).box(team ? '#ffb27f' : '#a9ddf7', .22, .06, .02, 0, .36, .322); for (let j = 0; j < 9; j++) { const a = j / 9 * 6.283; t.ball(fur, .062, Math.sin(a) * .145, .545, Math.cos(a) * .125 + .01); } up.add(t.mesh(PAINT));
	const head = new T.Group(); head.position.y = .74; const h = new Kit(); h.ball('#e6b591', .125, 0, 0, -.015, .95, 1.06, 1); h.ball(dark, .155, 0, .02, .035, 1, 1.06, .95); for (let j = 0; j < 11; j++) { const a = j / 11 * 6.283; h.ball(fur, .036, Math.sin(a) * .13, .012 + Math.cos(a) * .142, -.075); } h.box('#1b222b', .225, .082, .05, 0, .028, -.125).box(team ? '#ff9a4a' : '#6fd2ff', .195, .056, .02, 0, .028, -.149).box('#1f2730', .13, .07, .05, 0, -.075, -.108); if (i % 2) h.cyl('#2b333d', .05, .05, .16, 0, .02, 0, 0, Math.PI / 2); head.add(h.mesh(PAINT)); up.add(head);
	const arms = new T.Group(); arms.position.y = .5; const a = new Kit(); a.cap(main, .076, .24, .235, -.12, -.08, .75, 0, .25).cap(main, .066, .2, .17, -.2, -.25, 1.45, .5, 0).cap(main, .076, .24, -.235, -.11, -.1, .85, 0, -.25).cap(main, .066, .24, -.14, -.17, -.34, 1.4, -.55, 0).ball('#2b333d', .056, .09, -.17, -.36).ball('#2b333d', .056, -.04, -.14, -.52); arms.add(a.mesh(PAINT)); up.add(arms); const hold = new T.Group(); hold.position.set(.06, -.1, -.33); hold.scale.setScalar(1.12); arms.add(hold);
	const sh = new T.Mesh(new T.CircleGeometry(.42, 18), new T.MeshBasicMaterial({ color: '#33446a', transparent: true, opacity: .36, depthWrite: false })); sh.rotation.x = -Math.PI / 2; root.add(sh);
	return { root, body, L, Rg, up, head, arms, hold, sh, guns: {}, cur: '', die: 0, ph: R() * 6, dir: R() < .5 ? 1 : -1 };
}
export function pose(s, e, dt, id, time) {
	s.root.visible = true; s.root.position.set(e.x, e.y, e.z); s.sh.position.y = .025; const yw = e.yaw - (s.yaw === undefined ? e.yaw : s.yaw); s.yaw = e.yaw; void yw; s.root.rotation.y = e.yaw;
	if (s.cur !== id) { for (const g in s.guns) s.guns[g].visible = false; if (!s.guns[id]) { s.guns[id] = gun(id); s.hold.add(s.guns[id]); } s.guns[id].visible = true; s.cur = id; }
	if (!e.alive) { s.die = Math.min(1, s.die + dt * 2.1); const k = 1 - Math.pow(1 - s.die, 2), b = s.die > .8 ? Math.sin((s.die - .8) * 15.7) * .04 : 0; s.body.rotation.set(s.dir * 1.5 * k, 0, .25 * k); s.body.position.set(0, .16 * k + b, 0); s.arms.rotation.x = -.6 * k; s.head.rotation.x = s.dir * .3 * k; s.L.rotation.x = .35 * k; s.Rg.rotation.x = -.2 * k; s.sh.material.opacity = .36 * (1 - k); return; }
	s.die = 0; s.body.rotation.set(0, 0, 0); s.sh.material.opacity = .36; const v = Math.hypot(e.vx, e.vz), fw = -(e.vx * Math.sin(e.yaw) + e.vz * Math.cos(e.yaw)), sd = e.vx * Math.cos(e.yaw) - e.vz * Math.sin(e.yaw), cr = clamp((1.75 - e.h) / .55), sw = clamp(v / 4.6); s.ph += dt * v * 2.45 * (fw < -.5 ? -1 : 1);
	const air = e.ground ? 0 : 1, A = Math.sin(s.ph) * .72 * sw; s.L.rotation.x = A + cr * 1.15 + air * .5; s.Rg.rotation.x = -A + cr * .75 - air * .2; s.L.userData.sh.rotation.x = -Math.max(0, Math.cos(s.ph)) * .95 * sw - cr * 1.75 - air * .8; s.Rg.userData.sh.rotation.x = -Math.max(0, -Math.cos(s.ph)) * .95 * sw - cr * 1.75 - air * .5;
	s.body.position.y = -cr * .4 + Math.abs(Math.cos(s.ph)) * .05 * sw; s.up.rotation.set(-fw * .018 - cr * .12, 0, -sd * .016); s.arms.rotation.x = e.pitch * .85 + e.rp * .8 + cr * .1 + Math.sin(time * 1.8 + s.ph) * .012 - (e.reload > 0 ? .55 * Math.sin(clamp(e.reload * 2) * 1.57) : 0); s.head.rotation.x = e.pitch * .6 + cr * .1;
}

// ---------- частицы одним вызовом: пух, снег, дым ----------
export class Puffs {
	constructor(sc, max = 1100) {
		this.max = max; this.list = []; const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.a = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); this.b = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); g.setAttribute('ip', this.a); g.setAttribute('ic', this.b); g.instanceCount = 0; this.g = g;
		this.m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'attribute vec4 ip,ic;varying vec2 u;varying vec4 c;void main(){u=position.xy;c=ic;vec4 p=viewMatrix*vec4(ip.xyz,1.);p.xy+=position.xy*ip.w;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec2 u;varying vec4 c;void main(){float d=length(u);if(d>1.)discard;float a=c.a*(1.-smoothstep(.25,1.,d));gl_FragColor=vec4(c.rgb,a);\n#include <colorspace_fragment>\n}' })); this.m.frustumCulled = false; this.m.renderOrder = 5; sc.add(this.m);
	}
	add(o) { if (this.list.length > 500) this.list.shift(); this.list.push({ vx: 0, vy: 0, vz: 0, g: 0, dr: 1.5, s: .1, gs: 0, a: 1, life: 1, t: 0, c: [1, 1, 1], ...o }); }
	burst(n, x, y, z, v, f) { for (let i = 0; i < n; i++) { const a = R() * 6.283, b = R() * 2 - 1, q = v * (.3 + R() * .7), c = Math.sqrt(1 - b * b); this.add({ x, y, z, vx: Math.cos(a) * c * q, vy: b * q + v * .3, vz: Math.sin(a) * c * q, ...f() }); } }
	update(dt, smokes, cam, time) {
		let n = 0; const A = this.a.array, B = this.b.array, put = (x, y, z, s, c, a) => { if (n >= this.max) return; A[n * 4] = x; A[n * 4 + 1] = y; A[n * 4 + 2] = z; A[n * 4 + 3] = s; B[n * 4] = c[0]; B[n * 4 + 1] = c[1]; B[n * 4 + 2] = c[2]; B[n * 4 + 3] = a; n++; };
		for (const s of [...smokes].sort((a, b) => Math.hypot(b.x - cam.x, b.z - cam.z) - Math.hypot(a.x - cam.x, a.z - cam.z))) { const k = clamp(s.age / .7), al = clamp((s.life - s.age) / 1.6) * .92; for (let i = 0; i < 30; i++) { const q = Math.sin(s.id * 99 + i * 12.989) * 43758.5, r1 = q - Math.floor(q), r2 = (q * 7.13) % 1, a = i * 2.4 + time * .12, rr = 2.05 * Math.sqrt(r1) * k; put(s.x + Math.cos(a) * rr, s.y + .25 + Math.abs(r2) * 2.15 * k, s.z + Math.sin(a) * rr, 1.25 * k + .15, i % 3 ? [.6, .66, .76] : [.72, .77, .85], al); } }
		this.list = this.list.filter(p => { p.t += dt; if (p.t > p.life) return false; const d = Math.exp(-p.dr * dt); p.vx *= d; p.vz *= d; p.vy = p.vy * d - p.g * dt; p.x += p.vx * dt; p.y = Math.max(.03, p.y + p.vy * dt); p.z += p.vz * dt; put(p.x, p.y, p.z, p.s + p.gs * p.t, p.c, p.a * (1 - p.t / p.life)); return true; });
		this.g.instanceCount = n; this.a.needsUpdate = this.b.needsUpdate = true;
	}
}
export function snowfall(sc) {
	const n = 700, p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = R() * 30; const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, c: { value: new T.Vector3() }, k: { value: 1 } }, vertexShader: 'uniform float t,k;uniform vec3 c;varying float a;void main(){vec3 p=position+vec3(t*1.6+sin(t+position.y)*.3,-t*1.5,t*.5);p=mod(p-c,30.)-15.+c;vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(k*.034/max(.6,-q.z),1.,k*.007);a=smoothstep(15.,6.,-q.z)*smoothstep(.6,2.2,-q.z);}', fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(1.,1.,1.,a*.75);}' }); const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 6; sc.add(o); return m.uniforms;
}
