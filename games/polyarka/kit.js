// Сборщик моделей: простые и сложные формы в одну геометрию.
// Атрибуты: position, normal, uv (в метрах), color (линейный), mr (шероховатость, металличность).
import * as T from './three.module.min.js';
export { T };
const V = (x, y, z) => new T.Vector3(x, y, z);
export class Kit {
	constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.m = []; this.mx = new T.Matrix4(); }
	/** общий сдвиг для следующих форм: kit.at(x,y,z,rx,ry,rz,scale) */
	at(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) { this.mx.compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(s, s, s)); return this; }
	/** любая геометрия three. mat: [цвет '#rrggbb', шероховатость, металличность] */
	add(g, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
		const q = g.index ? g.toNonIndexed() : g; q.applyMatrix4(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(1, 1, 1)).premultiply(this.mx));
		const [col, ro = .7, me = 0] = Array.isArray(mat) ? mat : [mat], c = new T.Color(col), P = q.attributes.position.array, N = q.attributes.normal.array, U = q.attributes.uv && q.attributes.uv.array, n = P.length / 3, own = q.userData.uvm;
		for (let i = 0; i < P.length; i++) { this.p.push(P[i]); this.n.push(N[i]); }
		for (let i = 0; i < n; i++) { this.c.push(c.r, c.g, c.b); this.m.push(ro, me); if (own && U) this.u.push(U[i * 2], U[i * 2 + 1]); else { const ax = Math.abs(N[i * 3]), ay = Math.abs(N[i * 3 + 1]), az = Math.abs(N[i * 3 + 2]), X = P[i * 3], Y = P[i * 3 + 1], Z = P[i * 3 + 2]; if (ay > ax && ay > az) this.u.push(X, Z); else if (ax > az) this.u.push(Z, Y); else this.u.push(X, Y); } }
		return this;
	}
	box(mat, w, h, d, x, y, z, rx, ry, rz) { return this.add(new T.BoxGeometry(w, h, d), mat, x, y, z, rx, ry, rz); }
	/** коробка со скруглёнными рёбрами (r: радиус фаски) */
	rbox(mat, w, h, d, r, x, y, z, rx, ry, rz, seg = 1) { r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4); const s = new T.Shape(), a = w / 2 - r, b = h / 2 - r; s.moveTo(-a, -h / 2); s.lineTo(a, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -b); s.lineTo(w / 2, b); s.quadraticCurveTo(w / 2, h / 2, a, h / 2); s.lineTo(-a, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, b); s.lineTo(-w / 2, -b); s.quadraticCurveTo(-w / 2, -h / 2, -a, -h / 2); const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelOffset: -r, bevelSegments: seg, curveSegments: seg + 1 }); g.translate(0, 0, -d / 2 + r); return this.add(g, mat, x, y, z, rx, ry, rz); }
	/** цилиндр радиуса r длиной l вдоль Y (поворачивайте rx/rz) */
	cyl(mat, r, l, x, y, z, rx = 0, ry = 0, rz = 0, r2 = r, seg = 16) { return this.add(new T.CylinderGeometry(r2, r, l, seg), mat, x, y, z, rx, ry, rz); }
	ball(mat, r, x, y, z, sx = 1, sy = 1, sz = 1, seg = 16) { const g = new T.SphereGeometry(r, seg, Math.ceil(seg * .7)); g.scale(sx, sy, sz); return this.add(g, mat, x, y, z); }
	cap(mat, r, l, x, y, z, rx = 0, ry = 0, rz = 0, seg = 10) { return this.add(new T.CapsuleGeometry(r, l, 4, seg), mat, x, y, z, rx, ry, rz); }
	/** контур [[a,b],...] в плоскости (z, y), выдавленный по x на ширину w с фаской: так делают корпуса оружия */
	side(mat, pts, w, bevel = .002, x = 0, y = 0, z = 0, holes = []) { const s = new T.Shape(pts.map(([a, b]) => new T.Vector2(a, b))); for (const h of holes) s.holes.push(new T.Path(h.map(([a, b]) => new T.Vector2(a, b)))); const g = new T.ExtrudeGeometry(s, { depth: Math.max(1e-4, w - 2 * bevel), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2 }); g.translate(0, 0, -w / 2 + bevel); g.applyMatrix4(new T.Matrix4().set(0, 0, -1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1)); return this.add(g, mat, x, y, z); }
	/** труба по точкам */
	tube(mat, pts, r, seg = 8, len = pts.length * 6, closed = false) { return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p)), closed, 'catmullrom', .3), len, r, seg, closed), mat); }
	lathe(mat, prof, x, y, z, rx, ry, rz, seg = 20) { return this.add(new T.LatheGeometry(prof.map(([a, b]) => new T.Vector2(a, b)), seg), mat, x, y, z, rx, ry, rz); }
	geo() { const g = new T.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new T.Float32BufferAttribute(a, k)); f('position', this.p, 3); f('normal', this.n, 3); f('uv', this.u, 2); f('color', this.c, 3); f('mr', this.m, 2); return g; }
	get tris() { return this.p.length / 9; }
}
/** временный материал для проб без движка игры: цвет вершин плюс mr */
export function devMat(o = {}) { const m = new T.MeshStandardMaterial({ vertexColors: true, ...o }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 mr;varying vec2 vMr;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMr=mr;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMr;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vMr.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMr.y;'); }; return m; }
