// Огонь, дым, туман, лучи. Всё рисуется отдельным слоем в половину экрана по глубине кадра, потом ложится на картинку.
import { T } from './kit.js';
import { RANGE } from './svet.js';
const R = Math.random, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, u = v => ({ value: v });
const HEAD = `precision highp float;precision highp sampler2D;precision highp sampler3D;
uniform sampler2D tD;uniform vec2 uNF,uTan,uFx;uniform mat4 uCW;uniform vec3 uCP;uniform sampler3D tPr;uniform vec4 uPr;uniform vec3 uPn;uniform sampler2D tSv;uniform mat4 uStM;uniform float uStK,uT,uE;uniform sampler3D tNo;uniform vec3 uSunD,uSunC,uFogC;uniform float uFogD;uniform vec4 uL[3];uniform vec3 uLc[3];
float zAt(vec2 q){float d=texture2D(tD,q).r;/* под оружием берём глубину рядом: само оружие вырезает mFin в полном разрешении */if(d<.008)for(int i=1;i<9;i++){float a=float(i)*2.4,r=.012*float(i);float n=texture2D(tD,q+vec2(cos(a)*r,abs(sin(a))*r*1.8)).r;if(n>=.008){d=n;break;}}if(d<.008)d=.9995;return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}
vec4 prb(vec3 p){float y=p.y;float l=y<.25?0.:y<.95?(y-.25)/.7:y<1.65?1.+(y-.95)/.7:y<2.6?2.+(y-1.65)/.95:y<4.2?3.+(y-2.6)/1.6:y<7.?4.+(y-4.2)/2.8:5.;vec4 t=texture(tPr,vec3((p.x-uPr.x+.5)/uPn.x,(l+.5)/uPn.y,(p.z-uPr.y+.5)/uPn.z));return vec4(t.rgb*t.rgb*${RANGE.toFixed(1)},t.a);}
float sunAt(vec3 p){if(uStK<.5)return 1.;vec3 q=(uStM*vec4(p,1.)).xyz*.5+.5;if(q.x<=0.||q.y<=0.||q.x>=1.||q.y>=1.||q.z>=1.)return 1.;return step(q.z,texture2D(tSv,q.xy).r);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float hg(float c,float g){float k=1.+g*g-2.*g*c;return (1.-g*g)/(12.566*k*sqrt(k));}
vec3 fires(vec3 p,float k){vec3 s=vec3(0.);for(int i=0;i<3;i++){vec3 d=uL[i].xyz-p;s+=uLc[i]*uL[i].w/(1.+dot(d,d)*k);}return s;}
vec3 dirAt(vec2 q){vec2 n=q*2.-1.;return mat3(uCW)*vec3(n*uTan,-1.);}
`;
/** тон пламени по жару */
const HOT = 'vec3 hot(float h){return vec3(pow(h,1.25)*15.,pow(h,1.95)*13.,pow(h,3.1)*12.);}';

/** бесшовный трёхмерный шум: R крупные клубы, G мелкие */
function noise3(n) {
	const d = new Uint8Array(n * n * n * 2), pts = c => Array.from({ length: c ** 3 }, () => [R(), R(), R()]), sets = [[3, pts(3)], [6, pts(6)], [6, pts(6)], [12, pts(12)]];
	const wor = ([c, p], x, y, z) => { const X = x * c, Y = y * c, Z = z * c, i = Math.floor(X), j = Math.floor(Y), k = Math.floor(Z); let m = 9; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let e = -1; e < 2; e++) { const q = p[((i + a + c) % c * c + (j + b + c) % c) * c + (k + e + c) % c], dx = i + a + q[0] - X, dy = j + b + q[1] - Y, dz = k + e + q[2] - Z, l = dx * dx + dy * dy + dz * dz; if (l < m) m = l; } return 1 - Math.min(1, Math.sqrt(m)); };
	for (let z = 0, o = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++, o += 2) { const a = x / n, b = y / n, c = z / n, w = sets.map(s => wor(s, a, b, c)); d[o] = 255 * clamp((w[0] * .62 + w[1] * .38) * 1.35 - .2); d[o + 1] = 255 * clamp((w[2] * .55 + w[3] * .45) * 1.35 - .2); }
	const t = new T.Data3DTexture(d, n, n, n); t.format = T.RGFormat; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
/** раскадровка из трёх полос (жар, свет, плотность) в одну текстуру */
function flip(im, half) {
	const n = half ? 512 : 1024, c = document.createElement('canvas'); c.width = n; c.height = n * 3; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, n, n * 3); const s = g.getImageData(0, 0, n, n * 3).data, d = new Uint8Array(n * n * 4), k = n * n * 4;
	for (let i = 0; i < k; i += 4) { d[i] = s[i]; d[i + 1] = s[i + k]; d[i + 2] = s[i + 2 * k]; d[i + 3] = 255; }
	const t = new T.DataTexture(d, n, n, T.RGBAFormat); t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; c.width = c.height = 1; return t;
}

const MAX = 520, SM = 4, NX = 13, NY = 6;
export class Effects {
	constructor(vid) {
		this.v = vid; const U = vid.U, q = vid.q, no = this.no = noise3(q > 1 ? 40 : 28), g0 = new T.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); g0.needsUpdate = true;
		this.u = { tD: u(null), uNF: u(new T.Vector2(vid.cam.near, vid.cam.far)), uTan: u(new T.Vector2(1, 1)), uFx: u(new T.Vector2(1, 1)), uCW: u(new T.Matrix4()), uCP: u(new T.Vector3()), tPr: U.tPr, uPr: U.uPr, uPn: U.uPn, tSv: U.tSv, uStM: U.uStM, uStK: U.uStK, uT: u(0), uE: u(1), tNo: u(no), uSunD: U.uSunD, uSunC: U.uSunC, uFogC: U.uFogC, uFogD: U.uFogD, uL: u([0, 0, 0].map(() => new T.Vector4(0, -99, 0, 0))), uLc: u([0, 0, 0].map(() => new T.Color(5, 1.9, .5))), uV: u(new T.Vector4(.006, .3, .6, 1)), uM: u(Array.from({ length: 6 }, () => new T.Vector4(0, 0, 1, 0))), uMh: u([1, 1, 1, 1, 1, 1]), tB: u(g0), tF: u(g0), tS: u(g0), d: U.tDet };
		const pre = { premultipliedAlpha: true, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation };
		const tri = vid.fq.geometry, vs = 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
		// ---- объёмный туман и лучи
		this.fogM = new T.ShaderMaterial({ ...pre, uniforms: this.u, vertexShader: vs, defines: { N: q > 1 ? 16 : 9 }, fragmentShader: HEAD + `varying vec2 u;uniform vec4 uV;uniform vec4 uM[6];uniform float uMh[6];
void main(){float z=min(zAt(u),46.);vec3 D=dirAt(u);float L=length(D);vec3 dn=D/L;float mx=z*L,j=ign(gl_FragCoord.xy),ph=hg(dot(dn,uSunD),.68)+.05,T0=1.;vec3 S=vec3(0.);float pt=0.;
for(int i=0;i<N;i++){float a=(float(i)+j)/float(N),t=mx*a*a*.75+mx*a*.25,dt=t-pt;pt=t;vec3 p=uCP+dn*t;if(p.y<-.3)break;float den=uV.x*exp(-max(p.y,0.)*uV.y);float n=texture(tNo,p*vec3(.045,.09,.045)+vec3(uT*.006,-uT*.002,uT*.004)).r;den*=mix(1.,n*2.2,uV.z);
for(int k=0;k<6;k++){vec4 m=uM[k];if(m.w<=0.)continue;vec2 e=(p.xz-m.xy)/m.z;float f=1.-dot(e,e);if(f<=0.)continue;f*=smoothstep(uMh[k],0.,p.y-n*uMh[k]*.6);den+=m.w*f*smoothstep(.12,.75,n+f*.35);}
if(den<1e-5)continue;vec4 pr=prb(p);vec3 I=pr.rgb*.85+uFogC*.12+uSunC*sunAt(p)*ph*3.1*uV.w+fires(p,.55)*.16;float al=1.-exp(-den*dt);S+=T0*al*I;T0*=1.-al;}
gl_FragColor=vec4(S,1.-T0);}` });
		this.fq = new T.Mesh(tri, this.fogM); this.fq.frustumCulled = false; this.fq.renderOrder = -10; this.sc = new T.Scene(); this.sc.add(this.fq);
		// ---- дымовая завеса: объём с дырами от пуль
		this.sm = Array.from({ length: SM }, (_, i) => {
			const d = new Uint8Array(NX * NX * NY), t = new T.Data3DTexture(d, NX, NY, NX); t.format = T.RedFormat; t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
			const m = new T.Mesh(new T.BoxGeometry(1, 1, 1).translate(.5, .5, .5), new T.ShaderMaterial({ ...pre, side: T.BackSide, uniforms: { ...this.u, tV: u(t), uO: u(new T.Vector3()), uS: u(new T.Vector3()), uC: u(new T.Color()), uSd: u(new T.Color()) }, defines: { N: q > 1 ? 30 : q ? 20 : 13 }, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: HEAD + `varying vec3 w;uniform sampler3D tV;uniform vec3 uO,uS,uC,uSd;
float den(vec3 p){vec3 q=(p-uO)/uS;vec3 g=min(q,1.-q)*vec3(${NX}.,${NY}.,${NX}.);float e=min(g.x,min(g.z,q.y>.5?g.y:9.));vec2 n=texture(tNo,p*.21+vec3(uT*.012,-uT*.03,uT*.009)).rg;vec2 n2=texture(tNo,p*.62+vec3(-uT*.03,-uT*.05,uT*.02)).rg;float a=texture(tV,q.xyz).r*smoothstep(0.,.9,e);return smoothstep(.0,.34,a*1.25-(1.-n.r)*.42-(1.-n2.g)*.24);}
void main(){vec2 s=gl_FragCoord.xy*uFx;vec3 dn=normalize(w-uCP);vec3 iv=1./dn,a=(uO-uCP)*iv,b=(uO+uS-uCP)*iv;vec3 lo=min(a,b),hi=max(a,b);float t0=max(0.,max(lo.x,max(lo.y,lo.z))),t1=min(hi.x,min(hi.y,hi.z));vec3 fw=-uCW[2].xyz;float zc=max(.001,dot(dn,fw));t1=min(t1,zAt(s)/zc);if(t1<=t0)discard;float st=min((t1-t0)/float(N),.42),t=t0+st*ign(gl_FragCoord.xy),T0=1.;vec3 S=vec3(0.);
for(int i=0;i<N;i++){if(t>t1||T0<.02)break;vec3 p=uCP+dn*t;float d=den(p);if(d>.01){float al=1.-exp(-d*st*7.5);float sh=den(p+uSunD*.5)*.65+den(p+uSunD*1.15)*.5;float up=clamp((p.y-uO.y)/uS.y*1.5+.25,0.,1.);vec3 I=uC*(.62+.5*up)*(1.-.32*d)+uSd*exp(-sh*2.1)*1.1+fires(p,.9)*.2;S+=T0*al*I;T0*=1.-al;}t+=st;}
float A=1.-T0;float f=exp(-pow(t0*uFogD,1.35));gl_FragColor=vec4(mix(uFogC*A,S,f),A);}` })); m.frustumCulled = false; m.visible = false; m.userData.d = d; m.userData.t = t; this.sc.add(m); return m;
		});
		// ---- листы: взрыв, пламя, клубы
		const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const at = (n, k) => { const a = new T.InstancedBufferAttribute(new Float32Array(MAX * k), k); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); return a.array; }; this.A = at('ip', 4); this.B = at('ic', 4); this.C = at('ir', 4); g.instanceCount = 0; this.g = g;
		// ir: поворот, вид (0 клуб, 1 взрыв, 2 пламя, 3 дым), кадр 0..64, яркость жара
		this.pm = new T.Mesh(g, new T.ShaderMaterial({ ...pre, uniforms: this.u, vertexShader: `attribute vec4 ip,ic,ir;varying vec2 c,q;varying vec4 k,r;varying float z;void main(){c=position.xy;k=ic;r=ir;vec4 p;if(ir.y>1.5&&ir.y<2.5){vec3 ax=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));vec3 wp=ip.xyz+ax*position.x*ip.w*ir.x+vec3(0.,(position.y*.5+.5)*ip.w*2.,0.);p=viewMatrix*vec4(wp,1.);}else{p=viewMatrix*vec4(ip.xyz,1.);float s=sin(ir.x),o=cos(ir.x);p.xy+=mat2(o,s,-s,o)*position.xy*ip.w;}z=-p.z;gl_Position=projectionMatrix*p;}`, fragmentShader: HEAD + HOT + `varying vec2 c;varying vec4 k,r;varying float z;uniform sampler2D tB,tF,tS,d;
vec4 fr(sampler2D t,vec2 q,float f){vec2 o=vec2(mod(f,8.),floor(f/8.));return texture2D(t,(o+clamp(q,.012,.988))/8.);}
vec4 two(sampler2D t,vec2 q,float f,float lp){float a=floor(f),b=a+1.;b=lp>.5?mod(b,64.):min(b,63.);return mix(fr(t,q,mod(a,64.)),fr(t,q,b),fract(f));}
void main(){float zs=zAt(gl_FragCoord.xy*uFx);float sf=clamp((zs-z)/max(.12,.5*k.a),0.,1.)*smoothstep(.1,.7,z);if(sf<=0.)discard;vec2 q=vec2(c.x*.5+.5,.5-c.y*.5);vec4 o;float fg=exp(-pow(z*uFogD,1.35));
if(r.y<.5){float l=length(c);if(l>1.)discard;float n=texture2D(d,c*.16+r.x*.37).r*.6+texture2D(d,c*.43+r.x).r*.4;float a=k.a*smoothstep(1.,.15,l+(n-.5)*1.5);vec3 e=k.rgb*(.72+.56*n);o=vec4(mix(uFogC,e,fg)*a,a);}
else if(r.y<1.5){vec4 t=two(tB,q,r.z,0.);float a=min(1.,t.b*1.45)*k.a;float n=texture2D(d,c*.21+r.x+.3).r*.6+texture2D(d,c*.55-r.x).r*.4;float h=-log(1.-min(t.r,.995))*.62*(.35+1.1*n)*clamp(1.25-r.z*.028,0.,1.);vec3 e=k.rgb*(.2+1.25*t.g)*(.7+.6*n);o=vec4(mix(uFogC,e,fg)*a+vec3(pow(h,1.3)*4.6,pow(h,2.1)*3.,pow(h,3.4)*2.2)*r.w*fg*k.a*uE,a);}
else if(r.y<2.5){float y=1.-q.y;vec2 w=vec2((texture2D(d,vec2(c.x*.12+r.w*3.,y*.22-uT*.55+r.w)).r-.5)*.34*y,0.);vec4 t=two(tF,q+w,r.z,1.);float h=-log(1.-min(t.r,.995))*.62;float n=texture2D(d,vec2(c.x*.17+r.w*7.,y*.2-uT*.42)).r*.6+texture2D(d,vec2(c.x*.4-r.w,y*.42-uT*.8)).r*.4;float ed=abs(c.x)*1.9+.12;float m=smoothstep(0.,.34,1.18-ed*(.55+y*1.2)-y*1.02+(n-.5)*2.5*(.3+y*1.1));h*=m*smoothstep(0.,.2,y+(n-.5)*.12)*(1.-.55*smoothstep(.45,1.,abs(c.x)*2.2)*(1.-y));float hh=h*(.62+.75*n)*(1.12-.5*y);vec3 e=vec3(pow(hh,1.3)*3.7,pow(hh,2.05)*2.5,pow(hh,3.4)*1.7);float al=clamp(hh*2.3-.05,0.,.93)*k.a;o=vec4(e*k.a*fg*k.rgb*uE,al);}
else{vec4 t=two(tS,q,r.z,0.);float a=t.b*k.a;vec3 e=k.rgb*(.3+1.15*t.g);o=vec4(mix(uFogC,e,fg)*a+fires(vec3(0.,-99.,0.),1.)*0.,a);}
gl_FragColor=o*sf;}` })); this.pm.frustumCulled = false; this.pm.renderOrder = 5; this.sc.add(this.pm);
		this.list = []; this.ord = []; this.n = 0; this.pool = []; this.em = []; this.haze = [new T.Vector4(), new T.Vector4()]; this.boomT = 0; this.boomP = new T.Vector3(); this.lum = [0, 0, 0, 0]; this.pt = new T.Vector3();
		this.lights = q ? [0, 1].map(() => { const l = new T.PointLight('#ff8a36', 0, 11, 1.7); vid.sc.add(l); return l; }) : [];
	}
	async load(img) { if (this.ready) return; this.ready = 1; for (const [k, n] of [['tB', 'fx_boom'], ['tF', 'fx_fire'], ['tS', 'fx_smoke']]) { const im = await img(n); if (im) this.u[k].value = flip(im, this.v.q < 1); } }
	map(m) {
		const f = m.fog, I = m.indoor; this.list.length = 0; for (const s of this.sm) { s.visible = false; s.userData.id = -1; } this.u.uV.value.set(f.vol === undefined ? .006 : f.vol, f.hk === undefined ? (I ? .05 : .22) : f.hk, f.amt === undefined ? .6 : f.amt, f.ray === undefined ? 1 : f.ray); this.em = (m.fx || []).map((e, i) => ({ ...e, i, h: R(), t: R() * 3 })); this.mist = this.em.filter(e => e.kind === 'mist'); this.fogM.visible = true; this.boomT = 0;
	}
	size(w, h, depth) { const k = this.v.q > 1 ? 2 : this.v.q ? 2 : 3, o = { type: this.v.hdr ? T.HalfFloatType : T.UnsignedByteType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, generateMipmaps: false }; if (this.rt) this.rt.dispose(); this.W = Math.max(2, Math.round(w / k)); this.H = Math.max(2, Math.round(h / k)); this.rt = new T.WebGLRenderTarget(this.W, this.H, o); this.u.uFx.value.set(1 / this.W, 1 / this.H); this.u.tD.value = depth; }
	/** клуб дыма или лист раскадровки. kind: 0 клуб, 1 взрыв, 3 дым; fps — скорость раскадровки */
	add(o) { if (this.list.length > 330) this.list.shift(); const p = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, dr: 1, s: 1, gs: 0, a: 1, life: 1, t: 0, r: R() * 6.28, vr: (R() - .5) * .3, c: [.5, .5, .5], kind: 3, f0: 0, fps: 0, heat: 0, fin: .12, ...o }; if (!o.raw) { const l = this.v.lightAt(p.x, p.y, p.z), q = this.v.map ? this.v.map.sun.color : [1, 1, 1], s = l[3] * .5; p.c = [p.c[0] * (l[0] + q[0] * s), p.c[1] * (l[1] + q[1] * s), p.c[2] * (l[2] + q[2] * s)]; } this.list.push(p); return p; }
	/** взрыв */
	boom(x, y, z, k = 1) {
		this.boomT = .42; this.boomP.set(x, y, z); this.boomK = k; const S = 3.7 * k;
		this.add({ x, y: y + S * .72, z, s: S, kind: 1, r: 0, vr: 0, c: [.17, .16, .15], life: 3.4, fps: 26, a: 1, heat: 2.2, vy: .2 }); this.add({ x: x + .4 * k, y: y + S * .5, z: z - .3 * k, s: S * .74, kind: 1, r: .4, vr: 0, c: [.13, .125, .12], life: 2.6, fps: 34, a: .95, heat: 2.6 }); this.add({ x, y: y + .6 * k, z, s: 1.5 * k, kind: 0, raw: 1, c: [16, 11, 6], a: .9, life: .1 });
		for (let i = 0; i < 12 * k; i++) { const a = i / 12 / k * 6.283 + R() * .5, v = 4 + R() * 5; this.add({ x, y: y + .3, z, vx: Math.cos(a) * v * k, vz: Math.sin(a) * v * k, vy: .3 + R() * .7, dr: 2.4, s: .6 * k, gs: .8 * k, c: [.4, .385, .37], a: .7, life: 2 + R() * 1.6, kind: 3, f0: R() * 12, fps: 14 }); }
		for (let i = 0; i < 7; i++) this.add({ x: x + (R() - .5) * 1.6 * k, y: y + .8 + R() * 2.2 * k, z: z + (R() - .5) * 1.6 * k, vx: (R() - .5) * .5, vy: .45 + R() * .5, vz: (R() - .5) * .5, dr: .3, s: 1.3 * k, gs: .42, c: [.15, .145, .14], a: .8, life: 5 + R() * 3, kind: 3, f0: R() * 8, fps: 8, fin: .7 });
	}
	/** кадр: свои источники карты, огонь гранат, дымовые завесы. zad(o) кладёт мелкие искры и угли в чёткий слой */
	update(dt, t, G, extra) {
		const v = this.v, cam = v.cam.position, A = this.A, B = this.B, C = this.C, fl = []; let n = 0; const put = (x, y, z, s, r, g, b, a, rot, kind, f, h) => { if (n >= MAX) return; const i = n * 4; A[i] = x; A[i + 1] = y; A[i + 2] = z; A[i + 3] = s; B[i] = r; B[i + 1] = g; B[i + 2] = b; B[i + 3] = a; C[i] = rot; C[i + 1] = kind; C[i + 2] = f; C[i + 3] = h; n++; };
		const flame = (x, y, z, h, a, id) => put(x, y, z, h * .5, 1, 1, 1, a, .8 + .35 * (id * 7.7 % 1), 2, (t * (25 + id * 9 % 7) + id * 641) % 64, id % 1);
		const ember = (x, y, z, r) => v.puff({ lit: 1, x: x + (R() - .5) * r, y, z: z + (R() - .5) * r, vx: (R() - .5) * .7, vy: 1 + R() * 1.6, vz: (R() - .5) * .7, g: -.6, dr: .7, c: [8, 3, .7], s: .006 + R() * .007, a: 1, n: 0, life: .7 + R() * 1.3 }), far = (x, z) => (x - cam.x) ** 2 + (z - cam.z) ** 2;
		// источники карты
		for (const e of this.em) {
			const d2 = far(e.x, e.z), s = e.s || 1; if (e.kind === 'mist') continue; e.t -= dt;
			if (e.kind === 'fire') { if (d2 > 2500) continue; const m = d2 < 500 ? 4 : 2; for (let i = 0; i < m; i++) { const h = (e.h * 13.7 + i * .37) % 1, a = i * 2.4 + e.h * 6; flame(e.x + Math.cos(a) * .13 * s, e.y - .06 * s, e.z + Math.sin(a) * .13 * s, s * (.85 + .4 * h), .85, h + i * .13 + .01); } fl.push([d2, e.x, e.y + s * .45, e.z, (e.light === undefined ? 1 : e.light) * (.82 + .11 * Math.sin(t * 11 + e.h * 9) + .1 * Math.sin(t * 17.3 + e.h * 31)), s]); if (e.t <= 0 && dt) { e.t = .16 + R() * .2; if (d2 < 900) { if (R() < .8) ember(e.x, e.y + s * .5, e.z, .25 * s); if (R() < .6) this.add({ x: e.x, y: e.y + s * 1.05, z: e.z, vx: .25, vy: .95, vz: .1, dr: .25, s: .22 * s, gs: .32, c: [.16, .155, .15], a: .42, life: 3 + R() * 1.5, f0: R() * 14, fps: 12, fin: .5 }); } } }
			else if (e.kind === 'chimney') { if (e.t <= 0 && dt && d2 < 3600) { e.t = .3 + R() * .16; const c = .92 - .75 * (e.k || 0), w = (v.map.wind || .2) * 1.7; this.add({ x: e.x, y: e.y + .1, z: e.z, vx: .25 + w, vy: .85 + R() * .3, vz: .1 + w * .4, dr: .12, s: .24 * s, gs: .34 * s, c: [c, c, c], a: .5, life: 5 + R() * 2, f0: R() * 10, fps: 9, fin: .35 }); } }
			else if (e.kind === 'steam') { if (e.t <= 0 && dt && d2 < 1200) { e.t = .09 + R() * .06; const p = .6 + .4 * Math.sin(t * .7 + e.h * 9); this.add({ x: e.x, y: e.y, z: e.z, vx: (e.dx || 0) * 1.7 + (R() - .5) * .3, vy: (e.dy === undefined ? 1 : e.dy) * 1.5 + .25, vz: (e.dz || 0) * 1.7 + (R() - .5) * .3, dr: 1, s: .1 * s, gs: .52 * s, c: [.95, .96, 1], a: .42 * p, life: 1.5 + R() * .9, f0: R() * 12, fps: 18, fin: .1 }); } }
			else if (e.kind === 'sparks') { if (e.t <= 0 && dt && d2 < 1400) { e.t = e.b > 0 ? .05 + R() * .09 : (e.every || 4) * (.5 + R()); e.b = e.b > 0 ? e.b - 1 : 2 + (R() * 4 | 0); const k = 6 + R() * 12; for (let i = 0; i < k; i++) { const a = R() * 6.28, q = R() * 1.9; v.puff({ lit: 1, x: e.x, y: e.y, z: e.z, vx: Math.cos(a) * q, vy: R() * 1.6 - .3, vz: Math.sin(a) * q, g: 9.8, dr: .4, c: [9, 7, 4.5], s: .005 + R() * .004, a: 1, n: 0, life: .35 + R() * .5 }); } e.lit = .06; this.onSpark && this.onSpark(e); this.add({ x: e.x, y: e.y, z: e.z, vy: .3, s: .05, gs: .3, c: [.7, .7, .75], a: .25, life: .9, fps: 20 }); } if (e.lit > 0) { e.lit -= dt; fl.push([d2 * .3, e.x, e.y, e.z, 1.3, 1, 1]); } }
			else if (e.kind === 'dust') { const w = e.w || 4, h = e.h || 4, d = e.d || 4; if (d2 > 900 || !dt) continue; if (R() < dt * 9) { const x = e.x + (R() - .5) * w, y = e.y + (R() - .5) * h, z = e.z + (R() - .5) * d; if (far(x, z) < 150) v.puff({ x, y: Math.max(.1, y), z, vx: .05, vy: .02 - R() * .05, vz: (R() - .5) * .08, dr: 0, c: [1.3, 1.25, 1.1], s: .004 + R() * .005, a: .75, n: 0, life: 4 + R() * 4 }); } }
		}
		// горючка
		for (const f of (G && G.fires) || []) {
			const L = f.life - f.age, N = Math.min(f.n, f.max); let cx = 0, cz = 0; const id = f.id || 1; for (let i = 0; i < N; i++) { const x = f.cells[i * 3], y = f.cells[i * 3 + 1], z = f.cells[i * 3 + 2], h = Math.sin(id * 12.9 + i * 78.233) * 43758.5, r1 = h - Math.floor(h), r2 = (r1 * 97.3) % 1; cx += x; cz += z; const g = clamp((N - i) / 5 + .25) * clamp(L / .9), H = (.5 + 1.05 * r1 * r1) * (.55 + .45 * g) * (1.25 - .5 * i / f.max); flame(x + (r1 - .5) * .42, y - .13 * H, z + (r2 - .5) * .42, H * 1.25, .9 * g, r1 + i * .071); }
			if (!N) continue; cx /= N; cz /= N; const d2 = far(cx, cz); fl.push([d2 * .4, cx, f.y + .7, cz, 1.7 * clamp(N / 14) * (.86 + .1 * Math.sin(t * 13) + .08 * Math.sin(t * 21.7)), 1.5]);
			f._s = (f._s || 0) - dt; if (f._s <= 0 && dt) { f._s = .07; const i = (R() * N | 0) * 3, x = f.cells[i], y = f.cells[i + 1], z = f.cells[i + 2]; ember(x, y + .4, z, .5); if (R() < .75) this.add({ x, y: y + .9, z, vx: (R() - .5) * .3 + .15, vy: 1.35, vz: (R() - .5) * .3, dr: .3, s: .35, gs: .55, c: [.11, .105, .1], a: .5, life: 2.4 + R() * 1.6, f0: R() * 12, fps: 14, fin: .4 }); }
		}
		for (const e of extra || []) { flame(e.x, e.y, e.z, e.s, e.a === undefined ? .8 : e.a, e.id || .3); if (e.l) fl.push([far(e.x, e.z), e.x, e.y + .2, e.z, e.l, .6]); }
		// клубы и взрывы
		let j = 0; for (const p of this.list) { p.t += dt; if (p.t >= p.life) continue; const q = Math.exp(-p.dr * dt); p.vx *= q; p.vy *= q; p.vz *= q; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const k = p.t / p.life; put(p.x, p.y, p.z, p.s + p.gs * p.t, p.c[0], p.c[1], p.c[2], p.a * Math.min(1, p.t / p.fin + (p.heat ? 1 : 0)) * (p.kind === 1 ? clamp((1 - k) * 2.2) : Math.pow(1 - k, 1.15)), p.r + p.vr * p.t, p.kind, Math.min(63, p.f0 + p.fps * p.t), p.heat); this.list[j++] = p; } this.list.length = j;
		// порядок от дальних к ближним
		if (n > 1) { const o = this.ord; o.length = n; for (let i = 0; i < n; i++) o[i] = [(A[i * 4] - cam.x) ** 2 + (A[i * 4 + 1] - cam.y) ** 2 + (A[i * 4 + 2] - cam.z) ** 2, i]; o.sort((a, b) => b[0] - a[0]); const a = A.slice(0, n * 4), b = B.slice(0, n * 4), c = C.slice(0, n * 4); for (let i = 0; i < n; i++) { const k = o[i][1] * 4, m = i * 4; for (let q = 0; q < 4; q++) { A[m + q] = a[k + q]; B[m + q] = b[k + q]; C[m + q] = c[k + q]; } } }
		this.g.instanceCount = n; for (const k of ['ip', 'ic', 'ir']) this.g.attributes[k].needsUpdate = true; this.pm.visible = n > 0; this.n = n;
		// дымовые завесы
		const sm = G ? G.smokes : []; for (let i = 0; i < SM; i++) {
			const m = this.sm[i], s = sm[i]; if (!s || !s.vox || !s.n) { m.visible = false; continue; } const D = m.userData.d, V = s.r || .75, U = m.material.uniforms; m.visible = true; D.fill(0); const e = clamp(s.age * 1.3, .15);
			for (let c = 0; c < s.n; c++) { const o = c * 3, x = Math.round((s.vox[o] - s.ox) / V - .5), y = Math.round((s.vox[o + 1] - s.oy) / V - .5), z = Math.round((s.vox[o + 2] - s.oz) / V - .5); if (x < 0 || y < 0 || z < 0 || x >= NX || y >= NY || z >= NX) continue; D[(z * NY + y) * NX + x] = 255 * clamp((s.n - c) / 12 + .15) * (1 - (s.cut ? s.cut[c] : 0)) * (.6 + .4 * e); }
			m.userData.t.needsUpdate = true; U.uO.value.set(s.ox, s.oy, s.oz); U.uS.value.set(NX * V, NY * V, NX * V); m.position.copy(U.uO.value); m.scale.copy(U.uS.value); m.renderOrder = -(far(s.x, s.z)) / 1e4 + 2; const l = this.lum, q = v.map.sun.color; l[0] = l[1] = l[2] = l[3] = 0; for (const [a, b, c] of [[0, 1.4, 0], [2, 1.8, 0], [-2, 1.8, 0], [0, 1.8, 2], [0, 1.8, -2], [0, 3, 0]]) { const o = v.lightAt(s.x + a, s.y + b, s.z + c); for (let k = 0; k < 4; k++) l[k] += o[k] / 6; } const lm = Math.max(.16, (l[0] + l[1] + l[2]) / 3) * 1.12; for (let k = 0; k < 3; k++) l[k] = l[k] * .4 + lm * .72; U.uC.value.setRGB(l[0] * .97, l[1] * .98, l[2]); U.uSd.value.setRGB(q[0] * l[3] * .3, q[1] * l[3] * .3, q[2] * l[3] * .3);
		}
		// живой свет от огня: ближайшие источники
		this.boomT -= dt; if (this.boomT > 0) { const k = this.boomT / .42; fl.push([-1, this.boomP.x, this.boomP.y + 1, this.boomP.z, 9 * k * k * this.boomK, 2]); }
		fl.sort((a, b) => a[0] - b[0]); for (let i = 0; i < 3; i++) { const f = fl[i], a = this.u.uL.value[i], c = this.u.uLc.value[i]; if (f && f[0] < 1600) { a.set(f[1], f[2], f[3], f[4]); f[6] ? c.setRGB(3, 4, 6) : c.setRGB(5, 1.9, .5); } else a.w = 0; const L = this.lights[i]; if (L) { if (a.w) { L.position.set(a.x, a.y + .15, a.z); L.intensity = a.w * 11 * (f[5] || 1); L.color.setHex(f[6] ? 0xbcd4ff : 0xff8a36); L.distance = f[4] > 3 ? 22 : 11; } else L.intensity = 0; } }
		// марево над огнём
		this.haze.forEach((h, i) => { const f = fl[i]; if (!f || f[6] || f[0] > 500 || v.q < 1) { h.w = 0; return; } const p = this.pt.set(f[1], f[2] + .6 * (f[5] || 1), f[3]).project(v.cam); if (p.z > 1 || Math.abs(p.x) > 1.4) { h.w = 0; return; } const d = Math.sqrt((f[1] - cam.x) ** 2 + (f[3] - cam.z) ** 2) + .4; h.set(p.x * .5 + .5, p.y * .5 + .5, .75 * (f[5] || 1) / d / Math.tan(v.cam.fov * .00873), .0006); });
		if (this.mist) { const M = this.mist.map(e => [far(e.x, e.z), e]).sort((a, b) => a[0] - b[0]); for (let i = 0; i < 6; i++) { const e = M[i] && M[i][1], w = this.u.uM.value[i]; if (e) { w.set(e.x, e.z, e.r || 6, e.d || .1); this.u.uMh.value[i] = e.h || 1; } else w.w = 0; } }
		this.u.uT.value = t % 3600;
	}
	/** точка огня для звука */
	places() { const o = []; for (const e of this.em) if (e.kind === 'fire') o.push({ kind: 'fire', x: e.x, y: e.y, z: e.z, k: .45 * (e.s || 1) }); else if (e.kind === 'steam') o.push({ kind: 'steam', x: e.x, y: e.y, z: e.z, k: .5 }); else if (e.kind === 'sparks') o.push({ kind: 'hum', x: e.x, y: e.y, z: e.z, k: .4 }); return o; }
	render() {
		const v = this.v, c = v.cam, U = this.u, r = v.ren; U.uCW.value.copy(c.matrixWorld); U.uCP.value.setFromMatrixPosition(c.matrixWorld); const t = Math.tan(c.fov * Math.PI / 360) / c.zoom; U.uTan.value.set(t * c.aspect, t); U.uE.value = clamp(Math.pow(1.7 / Math.max(.2, v.exposure * (v.ad || 1)), .85), .8, 2.6); this.fq.visible = v.q > 0 && !this.low; r.setRenderTarget(this.rt); r.setClearColor(0, 0); r.clear(); r.render(this.sc, c);
	}
}
