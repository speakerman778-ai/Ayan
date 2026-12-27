import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
export {THREE};
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** smooth curve through [x,y] keys (monotone cubic) */
export const curve = (ks) => {
	const n = ks.length, d = [], m = [];
	for (let i = 0; i < n - 1; i++) d.push((ks[i + 1][1] - ks[i][1]) / (ks[i + 1][0] - ks[i][0]));
	for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2);
	return (x) => {
		if (x <= ks[0][0]) return ks[0][1];
		if (x >= ks[n - 1][0]) return ks[n - 1][1];
		let i = 0; while (x > ks[i + 1][0]) i++;
		const h = ks[i + 1][0] - ks[i][0], t = (x - ks[i][0]) / h, t2 = t * t, t3 = t2 * t;
		return (2 * t3 - 3 * t2 + 1) * ks[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ks[i + 1][1] + (t3 - t2) * h * m[i + 1];
	};
};
/** Catmull-Rom through 3D points, t 0..1 */
export const spline = (P, t) => {
	const n = P.length - 1, f = clamp(t) * n, i = Math.min(n - 1, Math.floor(f)), k = f - i;
	const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)];
	const q = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k * k + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k * k * k);
	return [q(0), q(1), q(2)];
};

/* ===== shared light ===== */
export const LIGHT = {
	uKey: {value: V(0.45, 0.55, 0.7).normalize()}, uKeyCol: {value: V(1, 1, 1)}, uShade: {value: V(0.66, 0.58, 0.8)},
	uRimDir: {value: V(-0.7, 0.35, -0.6).normalize()}, uRimCol: {value: V(1, 0.82, 0.6)}, uRimK: {value: 0.8}, uTime: {value: 0}, uBias: {value: 0},
	uFog: {value: V(0.3, 0.3, 0.5)}, uFogK: {value: 0}, uGradK: {value: 0},
};
const VS = `
attribute vec3 aSoft; attribute float aHl; attribute float aFace;
varying vec3 vN; varying vec3 vS; varying vec3 vP; varying vec2 vUv; varying float vHl; varying float vFace; varying float vD;
void main(){ vUv=uv; vHl=aHl; vFace=aFace; vN=mat3(modelMatrix)*normal; vS=mat3(modelMatrix)*aSoft; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vec4 mv=viewMatrix*w; vD=-mv.z; gl_Position=projectionMatrix*mv; }`;
const FS = `
precision highp float;
uniform vec3 uCol,uSh,uKey,uKeyCol,uShade,uRimDir,uRimCol,uFog,uHi,uDeep; uniform float uRimK,uSoft,uEdge,uHair,uUseMap,uBias,uFogK,uSeed,uFlat,uSpec,uCloth,uTipK; uniform vec3 uTip;
uniform sampler2D uMap;
varying vec3 vN; varying vec3 vS; varying vec3 vP; varying vec2 vUv; varying float vHl; varying float vFace; varying float vD;
void main(){
 vec3 Vw=normalize(cameraPosition-vP);
 vec3 N0=normalize(vN); if(!gl_FrontFacing) N0=-N0;
 vec3 N=normalize(mix(N0,normalize(vS),uSoft));
 vec4 tx=vec4(1.); vec3 base=uCol;
 if(uUseMap>.5){ tx=texture2D(uMap,vUv); base=tx.rgb; }
 float nl=dot(N,uKey)+uBias;
 float s=smoothstep(uEdge-.025,uEdge+.025,nl);
 float s2=smoothstep(uEdge-.5,uEdge-.45,nl);
 vec3 dk=base*uSh*uShade;
 vec3 col=mix(dk*mix(uDeep,vec3(1.),s2),base*uKeyCol,s);
 if(uHair>.5){
  float tk=uTipK*smoothstep(.4,.1,vUv.y+.05*sin(vUv.x*31.+uSeed*20.)); vec3 tc=mix(uTip*uSh*uShade,uTip*uKeyCol,s); col=mix(col,tc,tk);
  float u=vUv.x; // across the lock
  float st=min(abs(fract(u*2.+.5)-.5), abs(fract(u*3.+uSeed)-.5));
  col*=mix(.86,1.,smoothstep(.012,.05,st));
  float jag=abs(fract(u*4.+uSeed*3.)-.5)*.16+abs(fract(u*9.+uSeed*7.)-.5)*.06;
  vec3 h=normalize(vec3(N.x,0.,N.z)); float fr=max(0.,dot(h,normalize(vec3(Vw.x,0.,Vw.z)+vec3(uKey.x,0.,uKey.z)*.6)));
  float c=.60+uSeed*.03; float lo=c-.07-jag*fr; float hi=c+.035+jag*.35;
  float ring=smoothstep(lo-.008,lo+.008,vHl)*(1.-smoothstep(hi-.008,hi+.008,vHl))*smoothstep(.45,.75,fr);
  col=mix(col,mix(uHi*uShade*1.1,uHi*uKeyCol,s),ring*.85);
  col*=mix(vec3(.80,.74,.90),vec3(1.),smoothstep(-.9,.55,vHl));
 }
 if(uSpec>0.){ float sp=pow(max(0.,dot(N,normalize(uKey+Vw))),40.); col+=uSpec*smoothstep(.45,.55,sp); }
 float f=1.-max(0.,dot(N0,Vw)); vec3 NR=mix(N0,normalize(vS),uCloth); f=mix(f,1.-max(0.,dot(NR,Vw)),uCloth); float rd=dot(NR,uRimDir);
 float rim=smoothstep(.62,.68,f*smoothstep(-.15,.55,rd)+.0);
 col=mix(col,min(vec3(1.),col*.5+uRimCol*.75),rim*uRimK*(1.-uFlat));
 col=mix(col,uFog,clamp(uFogK*vD,0.,1.));
 gl_FragColor=vec4(col,1.);
}`;
const hex = (c) => { const k = new THREE.Color(c); return V(k.r, k.g, k.b); };
export const toon = (o = {}) => new THREE.ShaderMaterial({
	vertexShader: VS, fragmentShader: FS, side: o.side ?? THREE.FrontSide,
	uniforms: {...LIGHT, uCol: {value: hex(o.color ?? '#fff')}, uSh: {value: o.sh ? hex(o.sh) : V(1, 1, 1)}, uDeep: {value: o.deep ? hex(o.deep) : V(0.86, 0.82, 0.92)}, uHi: {value: hex(o.hi ?? '#fff')}, uSoft: {value: o.soft ?? 0}, uEdge: {value: o.edge ?? 0.12},
		uHair: {value: o.hair ? 1 : 0}, uSeed: {value: o.seed ?? 0}, uUseMap: {value: o.map ? 1 : 0}, uMap: {value: o.map ?? null}, uFlat: {value: o.flat ?? 0}, uSpec: {value: o.spec ?? 0}, uTip: {value: hex(o.tipCol ?? '#000')}, uTipK: {value: o.tipCol ? 1 : 0}, uCloth: {value: o.cloth ? 1 : 0}},
});
export const OUT = {uW: {value: 0.0016}};
export const ink = (c = '#3a2030', w = 1, fade = 0) => new THREE.ShaderMaterial({
	side: THREE.BackSide,
	vertexShader: `attribute vec3 aSoft; attribute float aFace; uniform float uW,uK,uFade; varying float vQ; void main(){ vec4 w=modelMatrix*vec4(position,1.); float d=distance(cameraPosition,w.xyz); vec3 n=normalize(mat3(modelMatrix)*normal); float q=mix(1.,aFace,uFade); vQ=q; w.xyz+=n*uW*uK*q*pow(d,.8)*1.7; gl_Position=projectionMatrix*viewMatrix*w; }`,
	fragmentShader: `uniform vec3 uC; varying float vQ; void main(){ if(vQ<.12) discard; gl_FragColor=vec4(uC,1.); }`, uniforms: {uC: {value: hex(c)}, uK: {value: w}, uFade: {value: fade}, uW: OUT.uW},
});

/** surface patch on a grid: P(u index, v index) → point; normals from neighbours; optional wrap in u */
export class Grid {
	constructor(nu, nv, wrap = true) {
		this.nu = nu; this.nv = nv; this.wrap = wrap;
		const n = (nu + 1) * (nv + 1), g = (this.g = new THREE.BufferGeometry());
		this.p = new Float32Array(n * 3); this.n = new Float32Array(n * 3); this.s = new Float32Array(n * 3); this.uv = new Float32Array(n * 2); this.hl = new Float32Array(n); this.f = new Float32Array(n);
		const ix = [];
		for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(a, c, b, b, c, d); }
		for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = (j * (nu + 1) + i) * 2; this.uv[k] = i / nu; this.uv[k + 1] = 1 - j / nv; }
		g.setIndex(ix);
		const A = (nm, a, k) => { const t = new THREE.BufferAttribute(a, k); t.setUsage(THREE.DynamicDrawUsage); g.setAttribute(nm, t); };
		A('position', this.p, 3); A('normal', this.n, 3); A('aSoft', this.s, 3); A('uv', this.uv, 2); A('aHl', this.hl, 1); A('aFace', this.f, 1);
	}
	/** fn(u 0..1, v 0..1, i, j) → [x,y,z]; soft(p,n) → softened normal */
	set(fn, soft) {
		const {nu, nv, p, n, s} = this, W = nu + 1;
		for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
			const q = this.wrap && i === nu ? null : fn(i / nu, j / nv, i, j), k = (j * W + i) * 3;
			if (q) { p[k] = q[0]; p[k + 1] = q[1]; p[k + 2] = q[2]; } else { const k0 = j * W * 3; p[k] = p[k0]; p[k + 1] = p[k0 + 1]; p[k + 2] = p[k0 + 2]; }
		}
		const at = (i, j) => (j * W + i) * 3;
		for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
			const l = i > 0 ? i - 1 : this.wrap ? nu - 1 : 0, r = i < nu ? i + 1 : this.wrap ? 1 : nu, a = at(l, j), b = at(r, j), c = at(i, Math.max(0, j - 1)), d = at(i, Math.min(nv, j + 1));
			const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[d] - p[c], vy = p[d + 1] - p[c + 1], vz = p[d + 2] - p[c + 2];
			let x = vy * uz - vz * uy, y = vz * ux - vx * uz, z = vx * uy - vy * ux; const m = Math.hypot(x, y, z);
			const k = at(i, j);
			if (m < 1e-9) { // pole: along v
				const e = at(i, j === 0 ? Math.min(2, nv) : Math.max(0, nv - 2)), h = Math.hypot(p[k] - p[e], p[k + 1] - p[e + 1], p[k + 2] - p[e + 2]) || 1; x = (p[k] - p[e]) / h; y = (p[k + 1] - p[e + 1]) / h; z = (p[k + 2] - p[e + 2]) / h;
			} else { x /= m; y /= m; z /= m; }
			n[k] = x; n[k + 1] = y; n[k + 2] = z;
			if (soft) { const q = soft([p[k], p[k + 1], p[k + 2]], [x, y, z], i / nu, j); s[k] = q[0]; s[k + 1] = q[1]; s[k + 2] = q[2]; } else { s[k] = x; s[k + 1] = y; s[k + 2] = z; }
		}
		for (const a of ['position', 'normal', 'aSoft']) this.g.attributes[a].needsUpdate = true;
		return this;
	}
	mesh(mat, line) { const G = new THREE.Group(); const a = new THREE.Mesh(this.g, mat); a.frustumCulled = false; G.add(a); if (line) { const b = new THREE.Mesh(this.g, line); b.frustumCulled = false; G.add(b); } return G; }
}
export const nrm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** tube through points: r(t) → [side radius, front radius] ; ref = "front" direction; bump(u,t) adds folds */
export const tubeFn = (P, r, ref = [0, 0, 1], bump) => {
	const cache = {};
	const f = (u, t, i, j) => {
		let c = cache[j];
		if (!c) { const p = spline(P, t), T = nrm(sub(spline(P, Math.min(1, t + 0.02)), spline(P, Math.max(0, t - 0.02)))); let S = nrm(cross(T, ref)); const F = cross(S, T); c = cache[j] = {p, S, F, r: r(t)}; }
		const a = u * Math.PI * 2, b = 1 + (bump ? bump(u, t) : 0);
		return add(add(c.p, c.S, Math.cos(a) * c.r[0] * b), c.F, Math.sin(a) * c.r[1] * b);
	};
	f.radial = (p, n, u, j) => { const c = cache[j], a = u * Math.PI * 2; return add(c.S.map((x) => x * Math.cos(a)), c.F, Math.sin(a)); };
	return f;
};
