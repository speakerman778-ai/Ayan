// «Полярка»: рендер. Запечённый свет + живое солнце с тенью, материалы, небо, частицы, камера.
import { T } from './kit.js';
import { layout, faceAxes, groundBox, probeGrid, PROBE_Y, RANGE } from './svet.js';
import { buildDecor } from './dekor.js';
import { Effects } from './effekt.js';
export { T };
const R = Math.random, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
export const TEAM = ['#4fb3e8', '#ff7a2f'];

// ---------- файлы внутри страницы ----------
const bytes = name => { const e = document.getElementById('f-' + name); if (!e) return null; const s = atob(e.textContent.trim()), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
const skyInfo = id => { try { return JSON.parse(new TextDecoder().decode(bytes('sky')))[id] || {}; } catch (e) { return {}; } };
async function image(name, half) { const a = bytes(name); if (!a) { console.warn('нет файла', name); return null; } const b = new Blob([a], { type: 'image/webp' }); try { const o = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }, m = await createImageBitmap(b, o); if (!half || m.width < 1000) return m; const h = await createImageBitmap(m, { ...o, resizeWidth: m.width / 2, resizeHeight: m.height / 2, resizeQuality: 'high' }); m.close(); return h; } catch (e) { return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(b); }); } }
const TILE = { snow: 4, snowt: 4, asph: 4, floor: 5, conc: 3, corr: 2, prof: 1.5, wood: 1.2, brick: 2, plast: 3, steel: 2, rust: 2, cloth: .6, leather: .4, gunm: .3, polymer: .2, bark: 1 };

// ---------- шейдер: общая надстройка над MeshStandardMaterial ----------
const VS0 = `#include <common>
#ifdef K_MR
attribute vec2 mr;
#endif
#ifdef K_LM
attribute vec2 lm;varying vec2 vLm;
#endif
varying vec2 vMr;varying vec3 vWp;varying vec3 vWn;varying vec2 vTu;`;
const VS1 = `#include <project_vertex>
vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vWp=(modelMatrix*wq).xyz;vWn=normalize((vec4(transformedNormal,0.)*viewMatrix).xyz);vTu=uv;
#ifdef K_MR
vMr=mr;
#else
vMr=vec2(1.,0.);
#endif
#ifdef K_LM
vLm=lm;
#endif`;
const FS0 = `#include <common>
precision highp sampler3D;
varying vec2 vMr;varying vec3 vWp;varying vec3 vWn;varying vec2 vTu;
uniform sampler2D tC,tN,tC2,tN2,tMask,tDet,tSn,tSnN,tLm,tSun;uniform sampler3D tPr;uniform vec4 uPr;uniform vec3 uPn;uniform vec4 uVm;uniform float uTile,uSnow,uSkyL,uRo,uTile2,uStK;uniform highp sampler2D tSt;uniform sampler2D tH;uniform vec2 uHx;uniform mat4 uStM;uniform vec2 uStS;uniform vec4 uMk;uniform vec3 uFogC,uSunD,uSunC;uniform float uFogD;
#ifdef K_LM
varying vec2 vLm;
#endif
vec4 K_n;float K_sn=0.;vec4 K_bk;float K_rel=0.;float K_wet=0.;float K_mk=0.;
vec4 prb(vec3 p){float y=p.y;float l=y<.25?0.:y<.95?(y-.25)/.7:y<1.65?1.+(y-.95)/.7:y<2.6?2.+(y-1.65)/.95:y<4.2?3.+(y-2.6)/1.6:y<7.?4.+(y-4.2)/2.8:5.;vec4 t=texture(tPr,vec3((p.x-uPr.x+.5)/uPn.x,(l+.5)/uPn.y,(p.z-uPr.y+.5)/uPn.z));return vec4(t.rgb*t.rgb*${RANGE.toFixed(1)},t.a);}
float cover(vec3 p){vec2 q=(p.xz+uHx)/(2.*uHx);if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 0.;return smoothstep(.5,.9,texture2D(tH,q).r*21.25-p.y);}
float still(vec3 p){if(uStK<.5)return 1.;vec3 q=(uStM*vec4(p,1.)).xyz*.5+.5;if(q.x<=0.||q.y<=0.||q.x>=1.||q.y>=1.||q.z>=1.)return 1.;vec2 t=q.xy*uStS-.5,b=floor(t),f=t-b;float s=0.;
#define SD(X,Y) step(q.z,texelFetch(tSt,ivec2(b)+ivec2(X,Y),0).r)
vec4 a=vec4(SD(0,0),SD(1,0),SD(0,1),SD(1,1));
#ifdef K_SOFT
float w0=1.-f.x,w1=f.x,h0=1.-f.y,h1=f.y;float r0=SD(-1,-1)*w0+SD(0,-1)+SD(1,-1)+SD(2,-1)*w1,r3=SD(-1,2)*w0+SD(0,2)+SD(1,2)+SD(2,2)*w1,r1=SD(-1,0)*w0+a.x+a.y+SD(2,0)*w1,r2=SD(-1,1)*w0+a.z+a.w+SD(2,1)*w1;s=(r0*h0+r1+r2+r3*h1)/9.;
#else
s=mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);
#endif
return s;}
vec3 bend(vec3 n,vec3 vp,vec2 uv,vec2 m){vec3 q0=dFdx(vp),q1=dFdy(vp);vec2 s0=dFdx(uv),s1=dFdy(uv);vec3 c1=cross(q1,n),c0=cross(n,q0);vec3 t=c1*s0.x+c0*s1.x,b=c1*s0.y+c0*s1.y;float d=max(dot(t,t),dot(b,b));float k=d==0.?0.:inversesqrt(d);return normalize(t*(m.x*k)+b*(m.y*k)+n*sqrt(max(.05,1.-dot(m,m))));}`;
const F_MAP = `vec3 K_v=vec3(1.);
#ifdef USE_COLOR
K_v=vColor;
#endif
vec2 tu=vec2(vTu.x,-vTu.y)*uTile;vec2 pw=abs(vWn.y)>.6?vWp.xz:abs(vWn.x)>.6?vWp.zy:vWp.xy;float mac=texture2D(tDet,pw*.043).r*.6+texture2D(tDet,pw*.19+.37).r*.4;
#ifdef K_TEX
vec4 tc=texture2D(tC,tu);K_n=texture2D(tN,tu);
#ifdef K_GROUND
{vec3 mq=texture2D(tMask,(vWp.xz-uMk.xy)*uMk.zw).rgb;float mk=mq.r;float cv=uSnow*cover(vWp);mk=max(mk,cv);K_wet=(1.-cv)*smoothstep(.42,.6,mq.g+(mac-.5)*.55);float hh=dot(tc.rgb,vec3(.33));mk=smoothstep(.38,.62,mk+(mac-.5)*.7*(1.-cv));vec2 t2=vec2(vTu.x,-vTu.y)*uTile2;vec4 c2=texture2D(tC2,t2),n2=texture2D(tN2,t2);if(uSnow>.5)c2.rgb*=vec3(.7,.715,.75);K_mk=mk;tc=mix(tc,c2,mk);K_n=mix(K_n,n2,mk);vec2 t3=tu*.31+.17;tc.rgb*=.75+.5*texture2D(tDet,t3).r;tc.rgb*=1.-.62*K_wet;tc.rgb=mix(tc.rgb,dot(tc.rgb,vec3(.33))*vec3(.46,.4,.35),cv*.92);K_n=mix(K_n,vec4(.5,.5,.03,1.),K_wet*.97);}
#endif
float sat=max(tc.r,max(tc.g,tc.b))-min(tc.r,min(tc.g,tc.b));
#ifdef K_TINT
diffuseColor.rgb=tc.rgb*mix(K_v,vec3(1.),smoothstep(.05,.18,sat));
#else
diffuseColor.rgb=tc.rgb*K_v;
#endif
#else
K_n=vec4(.5,.5,1.,1.);diffuseColor.rgb*=K_v;
#endif
#ifdef K_DET
{vec4 dn=texture2D(tN,tu);vec4 dc=texture2D(tC,tu);K_n=dn;diffuseColor.rgb*=mix(vec3(1.),dc.rgb/${'.5'},K_DET);}
#else
diffuseColor.rgb*=.8+.4*mac;
#endif
#ifdef K_SNOW
{float d1=texture2D(tDet,pw*.23).r,d2=texture2D(tDet,pw*1.1).r;K_sn=uSnow*smoothstep(.62,.86,vWn.y+(d1-.5)*.5+(d2-.5)*.25)*(1.-K_wet)*(1.-step(.5,uSnow)*K_mk*.9);
#ifndef K_GROUND
float ft=uSnow*(1.-smoothstep(.02,.3,vWp.y+(d2-.5)*.35+(d1-.5)*.45))*.8*step(-.1,vWp.y)*step(abs(vWn.y),.5);K_sn=max(K_sn,ft);
#endif
vec2 su=vWp.xz*.25;if(abs(vWn.y)<.5)su=pw*.25;K_sn*=1.-cover(vWp+vWn*.45);diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(tSn,su).rgb,K_sn);vec4 sn=texture2D(tSnN,su);K_n=mix(K_n,sn,K_sn);}
#endif`;
const F_LB = T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );directLight.color*=K_bk.a;');
const F_LM = `#if defined( RE_IndirectDiffuse )
irradiance+=K_bk.rgb*PI*(1.+K_rel);
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
{float kl=dot(K_bk.rgb,vec3(.3,.55,.15))/uSkyL;radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*clamp(kl*1.15,0.,1.25);}
#endif`;
const F_FOG = `{vec3 vd=vWp-cameraPosition;float ds=length(vd);vd/=ds;float f=1.-exp(-pow(ds*uFogD,1.35));float g=pow(max(dot(vd,uSunD),0.),7.);gl_FragColor.rgb=mix(gl_FragColor.rgb,uFogC+uSunC*g*.16,f);}`;

/** режет модель на куски по местности: рисуется только то, что попало в кадр */
function chunks(d, cell) {
	const g = d.geo, P = g.attributes.position.array, n = P.length / 9, by = new Map(); if (n < 900) return [d]; for (let i = 0; i < n; i++) { const o = i * 9, x = (P[o] + P[o + 3] + P[o + 6]) / 3, z = (P[o + 2] + P[o + 5] + P[o + 8]) / 3, k = Math.floor(clamp(x / cell, -4, 4)) * 100 + Math.floor(clamp(z / cell, -4, 4)); let a = by.get(k); if (!a) by.set(k, a = []); a.push(i); }
	return [...by.values()].map(a => { const q = new T.BufferGeometry(); for (const nm in g.attributes) { const s = g.attributes[nm], k = s.itemSize * 3, v = new Float32Array(a.length * k); a.forEach((t, i) => v.set(s.array.subarray(t * k, t * k + k), i * k)); q.setAttribute(nm, new T.BufferAttribute(v, s.itemSize)); } q.computeBoundingSphere(); return { ...d, geo: q }; });
}
export class Video {
	constructor(canvas, q = 2) {
		this.q = q; const ren = this.ren = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); ren.autoClear = false; ren.toneMapping = T.NoToneMapping; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFShadowMap; ren.info.autoReset = false;
		const gl = ren.getContext(); this.hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); this.aniso = Math.min(8, ren.capabilities.getMaxAnisotropy());
		this.sc = new T.Scene(); this.cam = new T.PerspectiveCamera(75, 1, .06, 420); this.cam.rotation.order = 'YXZ'; this.vs = new T.Scene(); this.vc = new T.PerspectiveCamera(56, 1, .01, 6);
		this.sun = new T.DirectionalLight('#fff', Math.PI); const s = this.sun; s.castShadow = true; s.shadow.mapSize.set(q > 1 ? 2048 : 1024, q > 1 ? 2048 : 1024); s.shadow.bias = -.0009; s.shadow.normalBias = .03; this.sc.add(s, s.target); this.vsun = new T.DirectionalLight('#fff', Math.PI); this.vs.add(this.vsun, this.vsun.target);
		this.flash = new T.PointLight('#ffb765', 0, 14, 1.8); this.sc.add(this.flash); this.vflash = new T.PointLight('#ffb765', 0, 3, 1.5); this.vs.add(this.vflash);
		this.tex = {}; this.mats = {}; const w = new T.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); w.needsUpdate = true; const p3 = new T.Data3DTexture(new Uint8Array([90, 90, 100, 255]), 1, 1, 1); p3.needsUpdate = true; this.grey = w;
		const u = v => ({ value: v }); this.U = { tDet: u(w), tSn: u(w), tSnN: u(w), tLm: u(w), tSun: u(w), tPr: u(p3), uPr: u(new T.Vector4()), uPn: u(new T.Vector3(1, 1, 1)), uSnow: u(0), uSkyL: u(1), uFogC: u(new T.Color()), uFogD: u(0), uSunD: u(new T.Vector3(0, 1, 0)), uSunC: u(new T.Color()), tMask: u(w), uMk: u(new T.Vector4(0, 0, 1, 1)), uVm: u(new T.Vector4(.3, .3, .3, 1)), tC2: u(w), tN2: u(w), uTile2: u(1), tSt: u(w), tSv: u(w), uStM: u(new T.Matrix4()), uStS: u(new T.Vector2(1, 1)), uStK: u(0), tH: u(w), uHx: u(new T.Vector2(1, 1)) };
		this.world = new T.Group(); this.sc.add(this.world); this.post(); this.fxInit(); this.fx = new Effects(this);
	}
	async texture(name, srgb) { const k = name; if (this.tex[k]) return this.tex[k]; const im = await image(name, this.q < 1 && name.startsWith('tx_')); if (!im) return this.grey; const t = new T.Texture(im); t.flipY = false; t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = this.aniso; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.needsUpdate = true; this.tex[k] = t; return t; }
	/** материал по имени. world: со своей картой света; иначе свет из проб */
	mat(name, o = {}) {
		const key = name + (o.world ? '|w' : '') + (o.vm ? '|v' : '') + (o.ground ? '|g' : ''); if (this.mats[key]) return this.mats[key];
		if (name === 'emit') { const m = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); m.color.setScalar(o.vm ? 2.5 : 5); return this.mats[key] = m; }
		const glass = name === 'glass', tx = { gun: 'gunm', glove: 'leather', cloth: 'cloth', paint: null, glass: null }[name] === undefined ? name : { gun: 'gunm', glove: 'leather', cloth: 'cloth' }[name] || null, det = name === 'gun' ? .25 : name === 'cloth' ? .8 : name === 'glove' ? .6 : 0;
		const m = new T.MeshStandardMaterial({ vertexColors: true, ...(glass ? { transparent: true, opacity: o.world ? .22 : .38, depthWrite: false } : {}), side: glass ? T.DoubleSide : T.FrontSide }), D = m.defines = { STANDARD: '' };
		if (o.world) D.K_LM = 1; else D.K_MR = 1; if (o.vm) D.K_VM = 1; if (this.q > 0) D.K_SOFT = 1; if (tx && !det) D.K_TEX = 1; if (det) D.K_DET = det.toFixed(2); if (o.ground) D.K_GROUND = 1; if (['corr', 'prof', 'plast', 'steel', 'conc'].includes(name)) D.K_TINT = 1; if (!o.vm && !det && !glass) D.K_SNOW = 1;
		const own = { tC: { value: this.grey }, tN: { value: this.grey }, uTile: { value: 1 / (TILE[tx] || 1) }, uRo: { value: 1 } }; m.userData = { tx, own }; if (tx) this.bind(m);
		m.onBeforeCompile = s => {
			Object.assign(s.uniforms, this.U, own); s.vertexShader = s.vertexShader.replace('#include <common>', VS0).replace('#include <project_vertex>', VS1);
			s.fragmentShader = s.fragmentShader.replace('#include <common>', FS0).replace('#include <map_fragment>', F_MAP).replace('#include <color_fragment>', '')
				.replace('#include <roughnessmap_fragment>', `float roughnessFactor;
#if defined(K_TEX)
roughnessFactor=K_n.b*uRo;
#elif defined(K_DET)
roughnessFactor=mix(vMr.x,vMr.x*(.55+.9*K_n.b),.6);
#else
roughnessFactor=vMr.x*(.8+.4*mac);
#endif
roughnessFactor=mix(roughnessFactor,.82,K_sn);roughnessFactor=clamp(roughnessFactor,.045,1.);`)
				.replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMr.y*(1.-K_sn);')
				.replace('#include <normal_fragment_maps>', `{vec3 gn=normal;vec2 nm=K_n.rg*2.-1.;
#if defined(K_TEX)||defined(K_DET)
normal=bend(normal,-vViewPosition,vTu,nm*${name === 'cloth' ? '.8' : '1.'});
#endif
K_rel=clamp(dot(normal-gn,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz))*.9,-.45,.45);
#ifdef K_LM
vec3 l=texture2D(tLm,vLm).rgb;K_bk=vec4(l*l*${RANGE.toFixed(1)},texture2D(tSun,vLm).r);
#elif defined(K_VM)
K_bk=uVm;K_bk.rgb*=.72+.5*(normal.y*.5+.5);
#else
K_bk=prb(vWp+vWn*.35);K_bk.rgb*=.74+.52*(vWn.y*.5+.5);
#endif
}`)
				.replace('#include <lights_fragment_begin>', (o.vm ? '' : 'if(K_bk.a>.01&&dot(vWn,uSunD)>0.)K_bk.a*=still(vWp+vWn*.03+uSunD*.02);\n') + F_LB).replace('#include <lights_fragment_maps>', F_LM).replace('#include <fog_fragment>', o.vm ? '' : F_FOG);
		};
		m.customProgramCacheKey = () => key + JSON.stringify(D); return this.mats[key] = m;
	}
	async bind(m) { const { tx, own } = m.userData; own.tC.value = await this.texture(`tx_${tx}_c`, true); own.tN.value = await this.texture(`tx_${tx}_n`, false); }

	// ---------- загрузка карты ----------
	async load(map, id, step = () => {}) {
		this.clear(); await this.fx.load(image); this.map = map; this.ad = undefined; const U = this.U, W = this.world, lay = layout(map); U.tDet.value = await this.texture('tx_det'); U.tSn.value = await this.texture('tx_snow_c', true); U.tSnN.value = await this.texture('tx_snow_n'); step(.15);
		const once = async (n, lin = true) => { const im = await image(n); if (!im) return this.grey; const t = new T.Texture(im); t.flipY = false; t.colorSpace = T.NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; this.own.push(t); void lin; return t; };
		U.tLm.value = await once('lm_' + id); U.tSun.value = await once('sun_' + id); const pg = this.pg = probeGrid(map), raw = this.pr = bytes('pr_' + id) || new Uint8Array(pg.nx * pg.ny * pg.nz * 4).fill(110), p3 = new T.Data3DTexture(raw, pg.nx, pg.ny, pg.nz); // порядок в файле: y, z, x
		{ const d = new Uint8Array(raw.length); for (let y = 0; y < pg.ny; y++) for (let z = 0; z < pg.nz; z++) for (let x = 0; x < pg.nx; x++) { const a = ((y * pg.nz + z) * pg.nx + x) * 4, b = ((z * pg.ny + y) * pg.nx + x) * 4; for (let k = 0; k < 4; k++) d[b + k] = raw[a + k]; } p3.image.data = d; } p3.format = T.RGBAFormat; p3.minFilter = p3.magFilter = T.LinearFilter; p3.unpackAlignment = 1; p3.needsUpdate = true; this.own.push(p3); U.tPr.value = p3; U.uPr.value.set(pg.x0, pg.z0, 0, 0); U.uPn.value.set(pg.nx, pg.ny, pg.nz); step(.35);
		// солнце, туман, небо
		const sd = this.sd = new T.Vector3(...map.sun.dir).normalize(), sc = new T.Color().setRGB(...map.sun.color); U.uSunD.value.copy(sd); U.uSunC.value.copy(sc); this.sun.color.copy(sc); this.vsun.color.copy(sc); U.uSnow.value = map.snow || 0; const lum = c => c[0] * .3 + c[1] * .55 + c[2] * .15; U.uSkyL.value = Math.max(.05, map.indoor ? lum(map.sky.hor) * .35 : (lum(map.sky.top) + lum(map.sky.hor)) / 2); U.uFogC.value.set(map.fog.color); U.uFogC.value.multiplyScalar(map.fog.k || 1); U.uFogD.value = map.fog.d; this.exposure = map.exposure || 1;
		const st = await this.texture('sky_' + id, true); st.wrapT = T.ClampToEdgeWrapping; const si = skyInfo(id), gain = map.skyGain || si.gain || 1; this.sky = new T.Mesh(new T.SphereGeometry(380, 48, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { m: { value: st }, g: { value: gain }, sd: U.uSunD, sc: U.uSunC, fc: U.uFogC, fk: { value: map.fog.sky ?? .25 }, sk: { value: map.sunDisk ?? (map.sun.soft > .1 ? 0 : .5) } }, vertexShader: 'varying vec3 v;void main(){v=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: `varying vec3 v;uniform sampler2D m;uniform float g,fk,sk;uniform vec3 sd,sc,fc;void main(){vec3 d=normalize(v);float u=atan(d.x,-d.z)/6.2831853+.5;vec2 uv=vec2(u,acos(clamp(d.y,-1.,1.))/3.14159265);vec3 c=textureLod(m,uv,0.).rgb*g;float s=max(dot(d,sd),0.);c+=sc*sk*(smoothstep(.99992,.99997,s)*30.+pow(s,900.)*1.6+pow(s,90.)*.12);c=mix(c,fc,fk*exp(-max(d.y,0.)*9.));gl_FragColor=vec4(c,1.);}` })); this.sky.renderOrder = -10; this.sky.frustumCulled = false; W.add(this.sky); step(.5);
		this.roof(map); await this.build(map, lay); this.still(map); step(.75);
		// отражения: снимок самой карты из центра
		const pm = new T.PMREMGenerator(this.ren), rt = new T.WebGLCubeRenderTarget(128, { type: T.HalfFloatType, generateMipmaps: false }), cc = new T.CubeCamera(.2, 400, rt); cc.position.set(...(map.envAt || [3, 2.2, 3])); await Promise.all(Object.values(this.mats).map(m => m.userData && m.userData.tx ? this.bind(m) : 0));
		const es = new T.Scene(); { const s = this.sky.clone(); es.add(s); const e0 = pm.fromScene(es, 0, .1, 500); this.sc.environment = e0.texture; this.envs = [e0]; } this.sun.position.copy(sd).multiplyScalar(60); this.ren.shadowMap.needsUpdate = true; cc.update(this.ren, this.sc); const e1 = pm.fromCubemap(rt.texture); this.envs.push(e1); this.sc.environment = e1.texture; this.vs.environment = e1.texture; rt.dispose(); pm.dispose(); step(.95);
		this.snow.visible = map.fall > 0; if (map.fall) this.snow.geometry.setDrawRange(0, Math.round(2600 * map.fall)); this.su.w.value = map.wind || .5;
		await new Promise(r => setTimeout(r)); this.fx.map(map); step(1);
	}
	clear() { for (const o of [...this.world.children]) { this.world.remove(o); if (o.geometry) o.geometry.dispose(); if (o.userData.kill) o.material.dispose(); } for (const t of this.own || []) t.dispose(); for (const e of this.envs || []) e.dispose(); this.own = []; this.envs = []; this.holes.n = this.steps.n = this.burns.n = 0; this.holes.count = this.steps.count = this.burns.count = 0; this.list.length = 0; }
	async build(map, lay) {
		const by = {}, H = lay.H, LW = lay.W, get = m => by[m] || (by[m] = { p: [], n: [], u: [], l: [], c: [] }), col = new T.Color(), gb = groundBox(map); let gf;
		for (const q of lay.faces) { const b = q.bi < 0 ? gb : map.boxes[q.bi]; if (q.bi < 0) gf = q; const [o, u, v, lu, lv, n] = faceAxes(b, q.f), g = get(q.bi < 0 ? '#g' : b.m), bx = q.f === 2 || q.f === 3 ? 2 : 0, u0 = o[bx] * (u[bx]), v0 = u[1] || q.f > 3 ? o[2] * v[2] : o[1]; col.set(b.tint || '#ffffff');
			for (const [a, e] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { for (let k = 0; k < 3; k++) { g.p.push(o[k] + u[k] * lu * a + v[k] * lv * e); g.n.push(n[k]); } g.u.push(u0 + lu * a, v0 + lv * e); g.l.push((q.x + q.n * a) / LW, (q.y + q.m * e) / H); g.c.push(col.r, col.g, col.b); } }
		// сугробы у стен
		if (map.snow > .5) { const g = get('#g'), IN = (x, z) => map.boxes.some(b => b.y0 < .3 && x > b.x0 - .02 && x < b.x1 + .02 && z > b.z0 - .02 && z < b.z1 + .02), hsh = (x, z) => { const s = Math.sin(x * 12.99 + z * 78.23) * 43758.5; return s - Math.floor(s); }, ht = (x, z) => .05 + .2 * Math.pow(.5 + .5 * Math.sin(x * .9 + z * 1.3 + 2 * Math.sin(z * .37)), 2) + .06 * hsh(Math.round(x * 4), Math.round(z * 4)), LM = (x, z) => [(gf.x + (x - gb.x0) / (gb.x1 - gb.x0) * gf.n) / LW, (gf.y + (gb.z1 - z) / (gb.z1 - gb.z0) * gf.m) / H];
			for (const b of map.boxes) { if (b.y0 > .05 || b.y1 < .5 || b.hide || b.m === 'glass') continue; for (const [ax, az, dx, dz, nx, nz, L] of [[b.x0, b.z1, 1, 0, 0, 1, b.x1 - b.x0], [b.x1, b.z0, -1, 0, 0, -1, b.x1 - b.x0], [b.x1, b.z1, 0, -1, 1, 0, b.z1 - b.z0], [b.x0, b.z0, 0, 1, -1, 0, b.z1 - b.z0]]) { const N = Math.max(1, Math.round(L / .55)); for (let i = 0; i < N; i++) { const t0 = i / N * L, t1 = (i + 1) / N * L, mk = (t, k, y) => [ax + dx * t + nx * k, y, az + dz * t + nz * k], mx = ax + dx * (t0 + t1) / 2 + nx * .5, mz = az + dz * (t0 + t1) / 2 + nz * .5; if (IN(mx, mz) || Math.abs(mx) > map.HX || Math.abs(mz) > map.HZ || this.under(map, mx, mz)) continue; const ra = [[0, 1], [.22, .55], [.5, .16], [.95, -.02]], qv = (t, j) => { const x = ax + dx * t, z = az + dz * t, e = Math.min(1, t / .8, (L - t) / .8), h = ht(x, z) * (.12 + .88 * e * e * (3 - 2 * e)), w = .35 + h * 3.2; return mk(t, ra[j][0] * w, Math.max(-.01, ra[j][1] * h)); }; for (let j = 0; j < 3; j++) { const A = qv(t0, j), B = qv(t1, j), Cc = qv(t1, j + 1), D = qv(t0, j + 1), nn = (() => { const e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], f = [D[0] - A[0], D[1] - A[1], D[2] - A[2]], r = [f[1] * e[2] - f[2] * e[1], f[2] * e[0] - f[0] * e[2], f[0] * e[1] - f[1] * e[0]], l = Math.hypot(...r) || 1; return r.map(q => q / l); })(); for (const P of [A, D, B, B, D, Cc]) { g.p.push(...P); g.n.push(nn[0] * .6, Math.abs(nn[1]) * .6 + .4, nn[2] * .6); g.u.push(P[0], -P[2]); const ox = P[0] + nx * .12, oz = P[2] + nz * .12; g.l.push(...LM(ox, oz)); g.c.push(1, 1, 1); } } } } }
			this.fixWind(g); }
		for (const m in by) { const g = by[m], ge = new T.BufferGeometry(), f = (n, a, k) => ge.setAttribute(n, new T.Float32BufferAttribute(a, k)); f('position', g.p, 3); f('normal', g.n, 3); f('uv', g.u, 2); f('lm', g.l, 2); f('color', g.c, 3); const G = map.ground, ma = m === '#g' ? this.mat(G.a, { world: 1, ground: 1 }) : this.mat(TILE[m] ? m : m === 'glass' ? 'glass' : 'steel', { world: 1 }), me = new T.Mesh(ge, ma); me.receiveShadow = true; if (m === 'glass') me.renderOrder = 3; me.userData.bx = m !== '#g' && m !== 'glass'; this.world.add(me); }
		{ const G = map.ground; this.U.tC2.value = await this.texture(`tx_${G.b}_c`, true); this.U.tN2.value = await this.texture(`tx_${G.b}_n`); this.U.uTile2.value = 1 / TILE[G.b]; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), sx = 256 / (map.HX * 2), sz = 256 / (map.HZ * 2); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); const dot = (x, z, r, a) => { const X = (x + map.HX) * sx, Z = (z + map.HZ) * sz, q = r * sx, v = g.createRadialGradient(X, Z, 0, X, Z, q); v.addColorStop(0, `rgba(255,${map.indoor ? 0 : 95},0,${a})`); v.addColorStop(1, `rgba(255,${map.indoor ? 0 : 95},0,0)`); g.fillStyle = v; g.fillRect(X - q, Z - q, q * 2, q * 2); }; for (const p of map.paths || []) for (let i = 0; i + 1 < p.length; i++) { const L = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); for (let d = 0; d < L; d += .6) dot(lerp(p[i][0], p[i + 1][0], d / L), lerp(p[i][1], p[i + 1][1], d / L), 2.2, .3); } for (const s of map.sites) dot(s.x, s.z, 6, .8); g.globalCompositeOperation = 'lighter'; for (const p of map.decor || []) if (p.kind === 'puddle') { const X = (p.x + map.HX) * sx, Z = (p.z + map.HZ) * sz, q = p.r * 1.5, v = g.createRadialGradient(0, 0, 0, 0, 0, 1); v.addColorStop(0, 'rgb(0,235,0)'); v.addColorStop(.55, 'rgb(0,170,0)'); v.addColorStop(1, 'rgb(0,0,0)'); g.save(); g.translate(X, Z); g.scale(q * 1.3 * sx, q * .85 * sz); g.fillStyle = v; g.fillRect(-1, -1, 2, 2); g.restore(); } const t = new T.CanvasTexture(c); t.flipY = false; t.colorSpace = T.NoColorSpace; this.own.push(t); this.U.tMask.value = t; this.U.uMk.value.set(-map.HX, -map.HZ, 1 / (map.HX * 2), 1 / (map.HZ * 2));
			if (!map.indoor) { const o = new T.PlaneGeometry(700, 700); o.rotateX(-Math.PI / 2); o.translate(0, -.03, 0); const n = o.attributes.position.count; o.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3)); o.setAttribute('mr', new T.Float32BufferAttribute(new Float32Array(n * 2).fill(0), 2)); const uv = o.attributes.uv, P = o.attributes.position; for (let i = 0; i < n; i++) uv.setXY(i, P.getX(i), -P.getZ(i)); const me = new T.Mesh(o, this.mat(map.snow > .4 ? 'snow' : G.a)); this.world.add(me); } }
		this.tris = 0; for (const d of buildDecor(map).flatMap(d => chunks(d, d.mat === 'emit' || d.mat === 'glass' ? 90 : 26))) { const me = new T.Mesh(d.geo, this.mat(d.mat)); me.userData.st = d.cast !== false && d.mat !== 'glass' && d.mat !== 'emit'; me.receiveShadow = d.mat !== 'emit'; if (d.mat === 'glass') me.renderOrder = 3; this.world.add(me); this.tris += d.geo.attributes.position.count / 3; }
	}
	/** тени неподвижных деталей: один раз, на всю карту */
	still(map) {
		const U = this.U; U.uStK.value = 0; if (map.sun.soft > .15) return; const n = this.q > 1 ? 3072 : 2048, c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), v = new T.Vector3(), B = new T.Box3(); c.position.copy(this.sd).multiplyScalar(90); c.lookAt(0, 0, 0); c.updateMatrixWorld(); for (let i = 0; i < 8; i++) { v.set((i & 1 ? 1 : -1) * (map.HX + 1), i & 2 ? 9 : 0, (i & 4 ? 1 : -1) * (map.HZ + 1)).applyMatrix4(c.matrixWorldInverse); B.expandByPoint(v); } c.left = B.min.x; c.right = B.max.x; c.bottom = B.min.y; c.top = B.max.y; c.near = 1; c.far = -B.min.z + 1; c.updateProjectionMatrix();
		const w = c.right - c.left, h = c.top - c.bottom, k = Math.min(1, h / w), rt = new T.WebGLRenderTarget(n, Math.max(256, Math.round(n * k)), { minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false, depthTexture: new T.DepthTexture(n, Math.max(256, Math.round(n * k)), T.UnsignedIntType) }), sc = new T.Scene(), m = new T.MeshBasicMaterial({ side: T.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 }); for (const o of this.world.children) if (o.userData.st) { const q = new T.Mesh(o.geometry, m); sc.add(q); }
		this.ren.setRenderTarget(rt); this.ren.clear(); this.ren.render(sc, c); this.ren.setRenderTarget(null); m.dispose(); this.own.push(rt); U.tSt.value = rt.depthTexture; U.uStS.value.set(rt.width, rt.height); U.uStM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); U.uStK.value = 1;
		{ const z = 1024, r2 = new T.WebGLRenderTarget(z, z, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false, depthTexture: new T.DepthTexture(z, z, T.UnsignedIntType) }), m2 = new T.MeshBasicMaterial({ side: T.DoubleSide, colorWrite: false }); for (const o of this.world.children) if (o.userData.bx) sc.add(new T.Mesh(o.geometry, m2)); for (const o of sc.children) o.material = m2; this.ren.setRenderTarget(r2); this.ren.clear(); this.ren.render(sc, c); this.ren.setRenderTarget(null); m2.dispose(); this.own.push(r2); U.tSv.value = r2.depthTexture; } // вместе со стенами и крышами: для лучей в тумане
	}
	fixWind(g) { const p = g.p, n = g.n; for (let i = 0; i < p.length; i += 9) { const e = [p[i + 3] - p[i], p[i + 4] - p[i + 1], p[i + 5] - p[i + 2]], f = [p[i + 6] - p[i], p[i + 7] - p[i + 1], p[i + 8] - p[i + 2]], y = e[2] * f[0] - e[0] * f[2]; if (y < 0) for (const [A, k] of [[p, 3], [n, 3], [g.u, 2], [g.l, 2]]) { const o = i / 9 * 3 * k; for (let q = 0; q < k; q++) { const t = A[o + k + q]; A[o + k + q] = A[o + 2 * k + q]; A[o + 2 * k + q] = t; } } } }
	under(map, x, z) { return map.boxes.some(b => b.y0 > 1.8 && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1); }
	/** высота крыш: под крышей снег не идёт */
	roof(map) { const n = 128, d = new Uint8Array(n * n); for (const b of map.boxes) { const x0 = Math.floor((b.x0 + map.HX) / (2 * map.HX) * n), x1 = Math.ceil((b.x1 + map.HX) / (2 * map.HX) * n), z0 = Math.floor((b.z0 + map.HZ) / (2 * map.HZ) * n), z1 = Math.ceil((b.z1 + map.HZ) / (2 * map.HZ) * n); for (let z = Math.max(0, z0); z < Math.min(n, z1); z++) for (let x = Math.max(0, x0); x < Math.min(n, x1); x++) d[z * n + x] = Math.max(d[z * n + x], Math.min(255, b.y1 * 12)); } const t = new T.DataTexture(d, n, n, T.RedFormat); t.unpackAlignment = 1; t.needsUpdate = true; this.own.push(t); t.magFilter = t.minFilter = T.LinearFilter; this.U.tH.value = t; this.U.uHx.value.set(map.HX, map.HZ); this.su.h.value = t; this.su.hx.value.set(map.HX, map.HZ); }
	/** свет в точке: [r,g,b,солнце] */
	lightAt(x, y, z, o = this._l || (this._l = [0, 0, 0, 0])) { const p = this.pg, a = this.pr; if (!p) { o[0] = o[1] = o[2] = .4; o[3] = 1; return o; } let l = 0; while (l < 5 && PROBE_Y[l + 1] <= y) l++; const fy = l < 5 ? clamp((y - PROBE_Y[l]) / (PROBE_Y[l + 1] - PROBE_Y[l])) : 0, fx = clamp(x - p.x0, 0, p.nx - 1.001), fz = clamp(z - p.z0, 0, p.nz - 1.001), ix = fx | 0, iz = fz | 0, tx = fx - ix, tz = fz - iz; o[0] = o[1] = o[2] = o[3] = 0; for (let i = 0; i < 8; i++) { const w = (i & 1 ? tx : 1 - tx) * (i & 2 ? tz : 1 - tz) * (i & 4 ? fy : 1 - fy); if (w < 1e-4) continue; const k = ((Math.min(5, l + (i >> 2)) * p.nz + iz + (i >> 1 & 1)) * p.nx + ix + (i & 1)) * 4; for (let c = 0; c < 3; c++) { const v = a[k + c] / 255; o[c] += v * v * RANGE * w; } o[3] += a[k + 3] / 255 * w; } return o; }

	// ---------- эффекты ----------
	fxInit() {
		const sc = this.sc, max = 900; this.list = []; const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.pa = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); this.pb = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); this.pc = new T.InstancedBufferAttribute(new Float32Array(max * 2), 2); g.setAttribute('ip', this.pa); g.setAttribute('ic', this.pb); g.setAttribute('ir', this.pc); g.instanceCount = 0; this.pg_ = g; this.pmax = max;
		this.pm = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { d: this.U.tDet, fc: this.U.uFogC, fd: this.U.uFogD }, vertexShader: 'attribute vec4 ip,ic;attribute vec2 ir;varying vec2 u,w;varying vec4 c;varying float z;void main(){u=position.xy;c=ic;w=ir;vec4 p=viewMatrix*vec4(ip.xyz,1.);float s=sin(ir.x),k=cos(ir.x);p.xy+=mat2(k,s,-s,k)*position.xy*ip.w;z=-p.z;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec2 u,w;varying vec4 c;varying float z;uniform sampler2D d;uniform vec3 fc;uniform float fd;void main(){float r=length(u);if(r>1.)discard;float n=texture2D(d,u*.16+w.x*.37).r*.6+texture2D(d,u*.43+w.x).r*.4;float soft=smoothstep(1.,.15,r+(n-.5)*1.5*w.y);float a=c.a*mix(smoothstep(1.,.5,r),soft,step(.01,w.y))*smoothstep(.12,.6,z);vec3 k=c.rgb*mix(1.,.72+.56*n,w.y);k=mix(k,fc,1.-exp(-pow(z*fd,1.35)));gl_FragColor=vec4(k,a);}' })); this.pm.frustumCulled = false; this.pm.renderOrder = 6; sc.add(this.pm);
		// снегопад
		const n = 2600, p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = R() * 24; const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(p, 3)); this.su = { t: { value: 0 }, c: { value: new T.Vector3() }, k: { value: 800 }, w: { value: .5 }, h: { value: this.grey }, hx: { value: new T.Vector2(1, 1) }, l: { value: new T.Color(1, 1, 1) } }; this.snow = new T.Points(sg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.su, vertexShader: 'uniform float t,k,w;uniform vec3 c;uniform sampler2D h;uniform vec2 hx;varying float a;void main(){float s=fract(position.x*7.3+position.z*3.1);vec3 p=position+vec3(t*w*2.6+sin(t*1.3+position.y*2.)*.35,-t*(.9+s*.9),t*w*1.1+cos(t+position.x)*.3);p=mod(p-c,24.)-12.+c;float r=texture2D(h,(p.xz+hx)/(2.*hx)).r*21.25;vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(k*(.007+.011*s)/max(.5,-q.z),1.,k*.009);a=smoothstep(12.,6.,-q.z)*smoothstep(.5,1.6,-q.z)*step(r,p.y)*step(.05,p.y);}', fragmentShader: 'varying float a;uniform vec3 l;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(l,a*.7*smoothstep(1.,.2,d));}' })); this.snow.frustumCulled = false; this.snow.renderOrder = 7; sc.add(this.snow);
		// следы пуль и ног
		const cv = (s, f) => { const c = document.createElement('canvas'); c.width = c.height = s; f(c.getContext('2d'), s); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }, dec = (tex, n, w, h, op) => { const m = new T.InstancedMesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, opacity: op }), n); m.count = 0; m.n = 0; m.max = n; m.frustumCulled = false; m.renderOrder = 2; m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); sc.add(m); return m; };
		this.holes = dec(cv(64, (g, s) => { g.translate(s / 2, s / 2); const v = g.createRadialGradient(0, 0, 2, 0, 0, 30); v.addColorStop(0, 'rgba(255,255,255,.75)'); v.addColorStop(.45, 'rgba(255,255,255,.4)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.beginPath(); for (let i = 0; i <= 22; i++) { const a = i / 22 * 6.283, r = 15 + R() * 14; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); const q = g.createRadialGradient(0, 0, 0, 0, 0, 10); q.addColorStop(0, '#000'); q.addColorStop(.65, '#0a0a0a'); q.addColorStop(1, 'rgba(20,20,20,0)'); g.fillStyle = q; g.fillRect(-12, -12, 24, 24); }), 140, .13, .13, 1);
		this.steps = dec(cv(64, (g, s) => { g.fillStyle = 'rgba(38,52,82,.8)'; g.filter = 'blur(1.5px)'; g.beginPath(); g.ellipse(32, 20, 9, 14, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(32, 48, 7.5, 9, 0, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.35)'; for (let y = 8; y < 58; y += 5) g.fillRect(20, y, 24, 2); void s; }), 420, .16, .33, .55);
		this.burns = dec(cv(128, (g, s) => { g.translate(s / 2, s / 2); for (let i = 0; i < 130; i++) { const a = R() * 6.283, q = R() * 50, w = 5 + R() * 15, v = g.createRadialGradient(Math.cos(a) * q, Math.sin(a) * q, 0, Math.cos(a) * q, Math.sin(a) * q, w); v.addColorStop(0, `rgba(12,10,9,${.6 - q * .0095})`); v.addColorStop(1, 'rgba(12,10,9,0)'); g.fillStyle = v; g.fillRect(-64, -64, 128, 128); } for (let i = 0; i < 26; i++) { const a = R() * 6.283, l = 30 + R() * 32; g.strokeStyle = `rgba(14,12,11,${.1 + R() * .2})`; g.lineWidth = 1 + R() * 3; g.beginPath(); g.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); g.stroke(); } }), 16, 2, 2, .92);
		this.tr = Array.from({ length: 24 }, () => { const m = new T.Mesh(new T.CylinderGeometry(.008, .008, 1, 5, 1, true).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: new T.Color(9, 5.2, 2), transparent: true, blending: T.AdditiveBlending, depthWrite: false })); m.visible = false; m.frustumCulled = false; sc.add(m); return m; });
		const ft = cv(128, g => { g.translate(64, 64); for (let i = 0; i < 9; i++) { g.save(); g.rotate(i * .7 + R() * .3); const l = 28 + R() * 34, v = g.createLinearGradient(0, 0, 0, l); v.addColorStop(0, 'rgba(255,240,205,.9)'); v.addColorStop(.35, 'rgba(255,170,70,.5)'); v.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = v; g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(-5, l * .6, 0, l); g.quadraticCurveTo(5, l * .6, 9, 0); g.fill(); g.restore(); } const v = g.createRadialGradient(0, 0, 0, 0, 0, 40); v.addColorStop(0, 'rgba(255,250,235,1)'); v.addColorStop(.3, 'rgba(255,200,110,.6)'); v.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = v; g.fillRect(-64, -64, 128, 128); }), sp = () => new T.Sprite(new T.SpriteMaterial({ map: ft, color: new T.Color(6, 5, 4), blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); this.fl = Array.from({ length: 6 }, () => { const s = sp(); s.visible = false; s.t = 0; sc.add(s); return s; }); this.fi = 0; this.vfl = sp(); this.vfl.visible = false; this.vs.add(this.vfl); this.vft = 0; this.flT = 0;
		this.ring = new T.Mesh(new T.RingGeometry(1, 1.03, 96), new T.MeshBasicMaterial({ transparent: true, opacity: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); this.ring.rotation.x = -Math.PI / 2; this.ring.position.y = .035; this.ring.renderOrder = 2; sc.add(this.ring); this.M = new T.Matrix4(); this.Q = new T.Quaternion(); this.A = new T.Vector3(); this.B = new T.Vector3(); this.C1 = new T.Vector3(1, 1, 1); this.ZZ = new T.Vector3(0, 0, 1); this.col = new T.Color();
	}
	hole(x, y, z, nx, ny, nz, mat) { const h = this.holes, i = h.n++ % h.max, l = this.lightAt(x + nx * .3, y, z + nz * .3), c = { conc: [.62, .6, .56], brick: [.6, .34, .24], plast: [.75, .74, .7], wood: [.62, .46, .28], corr: [.5, .5, .52], prof: [.5, .5, .52], steel: [.5, .5, .52] }[mat] || [.4, .4, .4], s = Math.max(0, nx * this.sd.x + ny * this.sd.y + nz * this.sd.z) * l[3], q = this.map.sun.color; this.A.set(nx, ny, nz); this.Q.setFromUnitVectors(this.ZZ, this.A); this.B.set(x + nx * .004, y + ny * .004, z + nz * .004); const k = .7 + R() * .6; this.C1.setScalar(k); h.setMatrixAt(i, this.M.compose(this.B, this.Q, this.C1)); h.instanceColor.setXYZ(i, c[0] * (l[0] + q[0] * s), c[1] * (l[1] + q[1] * s), c[2] * (l[2] + q[2] * s)); h.count = Math.min(h.max, h.n); h.instanceMatrix.needsUpdate = h.instanceColor.needsUpdate = true; }
	/** гарь на полу, r в метрах */
	scorch(x, y, z, r) { const h = this.burns, i = h.n++ % h.max; this.Q.setFromEuler(new T.Euler(-Math.PI / 2, 0, R() * 6.28)); this.B.set(x, Math.max(.015, y - .02) + (i % 8) * .0015, z); this.C1.setScalar(r); h.setMatrixAt(i, this.M.compose(this.B, this.Q, this.C1)); this.C1.setScalar(1); h.count = Math.min(h.max, h.n); h.instanceMatrix.needsUpdate = true; }
	foot(x, z, yaw, side) { const h = this.steps, i = h.n++ % h.max; this.Q.setFromEuler(new T.Euler(-Math.PI / 2, 0, yaw + side * .12, 'XYZ')); this.B.set(x, .012 + (i % 7) * .0006, z); this.C1.setScalar(1); h.setMatrixAt(i, this.M.compose(this.B, this.Q, this.C1)); h.count = Math.min(h.max, h.n); h.instanceMatrix.needsUpdate = true; }
	/** частица: c цвет поверхности (умножается на свет места), n клубистость */
	puff(o) { if (this.list.length > 560) this.list.shift(); const p = { vx: 0, vy: 0, vz: 0, g: 0, dr: 1.5, s: .1, gs: 0, a: 1, life: 1, t: 0, n: 1, r: R() * 6.28, vr: (R() - .5) * 1.2, c: [1, 1, 1], ...o }; if (!o.lit) { const l = this.lightAt(p.x, p.y, p.z), q = this.map ? this.map.sun.color : [1, 1, 1], s = l[3] * .5; p.c = [p.c[0] * (l[0] + q[0] * s), p.c[1] * (l[1] + q[1] * s), p.c[2] * (l[2] + q[2] * s)]; } this.list.push(p); }
	burst(n, x, y, z, v, f) { for (let i = 0; i < n; i++) { const a = R() * 6.283, b = R() * 2 - 1, q = v * (.25 + R() * .75), c = Math.sqrt(1 - b * b); this.puff({ x, y, z, vx: Math.cos(a) * c * q, vy: b * q + v * .25, vz: Math.sin(a) * c * q, ...f(i) }); } }
	particles(dt, smokes, time) {
		let n = 0; const A = this.pa.array, B = this.pb.array, C = this.pc.array, cam = this.cam.position, put = (x, y, z, s, c, a, r, w) => { if (n >= this.pmax) return; const i = n * 4; A[i] = x; A[i + 1] = y; A[i + 2] = z; A[i + 3] = s; B[i] = c[0]; B[i + 1] = c[1]; B[i + 2] = c[2]; B[i + 3] = a; C[n * 2] = r; C[n * 2 + 1] = w; n++; };
		for (const s of smokes) { const al = .93; const l = this.lightAt(s.x, s.y + 1.2, s.z), q = this.map.sun.color, su = l[3] * .35, cr = l[0] + q[0] * su, cg = l[1] + q[1] * su, cb = l[2] + q[2] * su, cm = (cr + cg + cb) / 3, col = [.8 * lerp(cr, cm, .6), .81 * lerp(cg, cm, .6), .83 * lerp(cb, cm, .6)]; const vx = s.vox, N = vx ? s.max : 0, st = N > 90 ? 2 : 1; for (let i = 0; i < N; i += st) { const w = clamp((s.n - i) / 14 + .2); if (s.n <= i) break; const f = Math.sin((s.id || 1) * 99.7 + i * 12.989) * 43758.5, r1 = f - Math.floor(f), a = i * 2.4 + time * .12, o = i * 3, e = Math.min(1, s.age * 1.4), x = lerp(s.x, vx[o], e) + Math.sin(a) * .2, y = lerp(s.y, vx[o + 1], e) + r1 * .25 + Math.sin(time * .3 + i) * .06, z = lerp(s.z, vx[o + 2], e) + Math.cos(a) * .2, sh = .72 + .2 * Math.min(2, y - s.y); put(x, y, z, (.62 + .3 * r1) * (st > 1 ? 1.25 : 1), [col[0] * sh, col[1] * sh, col[2] * sh], al * w, r1 * 6 + time * .05 * (r1 - .5), .8); } }
		let j = 0; for (const p of this.list) { p.t += dt; if (p.t > p.life) continue; const d = Math.exp(-p.dr * dt); p.vx *= d; p.vz *= d; p.vy = p.vy * d - p.g * dt; p.x += p.vx * dt; p.y = Math.max(.02, p.y + p.vy * dt); p.z += p.vz * dt; const k = p.t / p.life; put(p.x, p.y, p.z, p.s + p.gs * p.t, p.c, p.a * (1 - k) * Math.min(1, p.t * 30 + .3), p.r + p.vr * p.t, p.n); this.list[j++] = p; } this.list.length = j;
		if (n > 1) { const o = this.ord || (this.ord = []); o.length = n; for (let i = 0; i < n; i++) o[i] = [(A[i * 4] - cam.x) ** 2 + (A[i * 4 + 1] - cam.y) ** 2 + (A[i * 4 + 2] - cam.z) ** 2, i]; o.sort((a, b) => b[0] - a[0]); const a = A.slice(0, n * 4), b = B.slice(0, n * 4), c = C.slice(0, n * 2); for (let i = 0; i < n; i++) { const k = o[i][1]; for (let q = 0; q < 4; q++) { A[i * 4 + q] = a[k * 4 + q]; B[i * 4 + q] = b[k * 4 + q]; } C[i * 2] = c[k * 2]; C[i * 2 + 1] = c[k * 2 + 1]; } }
		this.pg_.instanceCount = n; this.pa.needsUpdate = this.pb.needsUpdate = this.pc.needsUpdate = true;
	}
	/** вспышка выстрела в мире */
	muzzle(x, y, z, k = 1) { const f = this.fl[this.fi++ % 6]; f.position.set(x, y, z); f.scale.setScalar((.35 + R() * .25) * k); f.material.rotation = R() * 6; f.visible = true; f.t = .045; this.flash.position.set(x, y, z); this.flT = .06; this.flash.userData.k = 9 * k; }
	vmuzzle(v, k = 1) { this.vfl.position.copy(v); this.vfl.scale.setScalar((.2 + R() * .1) * k); this.vfl.material.rotation = R() * 6; this.vfl.visible = true; this.vft = .04; this.vflash.position.copy(v); this.vflash.userData.k = 1.4 * k; }

	// ---------- кадр ----------
	post() {
		const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.fq = new T.Mesh(tri); this.fq.frustumCulled = false; this.fs = new T.Scene(); this.fs.add(this.fq); this.fc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); const v = 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', mk = (f, U) => new T.ShaderMaterial({ vertexShader: v, fragmentShader: 'varying vec2 u;' + f, uniforms: U, depthTest: false, depthWrite: false }), q = x => ({ value: x });
		this.mDown = mk('uniform sampler2D t,fx,tD;uniform vec2 p;uniform float th;void main(){vec3 c=vec3(0.);vec4 f=th>0.?texture2D(fx,u)*step(.008,texture2D(tD,u).r):vec4(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec3 s=min(texture2D(t,u+o*p).rgb*(1.-f.a)+f.rgb,vec3(24.));float l=max(s.r,max(s.g,s.b));c+=s*(th>0.?max(0.,l-th)/max(l,.001):1.);}gl_FragColor=vec4(c*.25,1.);}', { t: q(null), tD: q(null), fx: q(null), p: q(new T.Vector2()), th: q(0) });
		this.mUp = mk('uniform sampler2D t;uniform vec2 p;uniform float k;void main(){vec3 c=texture2D(t,u).rgb*4.;c+=(texture2D(t,u+vec2(p.x,0.)).rgb+texture2D(t,u-vec2(p.x,0.)).rgb+texture2D(t,u+vec2(0.,p.y)).rgb+texture2D(t,u-vec2(0.,p.y)).rgb)*2.;c+=texture2D(t,u+p).rgb+texture2D(t,u-p).rgb+texture2D(t,u+vec2(p.x,-p.y)).rgb+texture2D(t,u+vec2(-p.x,p.y)).rgb;gl_FragColor=vec4(c/16.*k,1.);}', { t: q(null), p: q(new T.Vector2()), k: q(1) }); this.mUp.blending = T.AdditiveBlending; this.mUp.transparent = true;
		this.mFin = mk(`uniform sampler2D t,b,fx,tD;uniform vec2 p,pf;uniform vec4 hz[2];uniform float tm;uniform float e,z,bk,sat,vg;uniform vec3 g0,g1;
vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.432951)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233))+z)*43758.5453);}
void main(){vec2 v0=u;vec2 u=v0;for(int i=0;i<2;i++)if(hz[i].w>0.){vec2 d=(v0-hz[i].xy)*vec2(p.y/p.x,1.)/hz[i].z;d.y*=.55;float k=max(0.,1.-dot(d,d));u+=k*hz[i].w*vec2(sin(v0.y*95.-tm*9.+sin(v0.x*61.+tm*2.)*1.7)+.5*sin(v0.y*231.+v0.x*140.-tm*17.),.6*cos(v0.y*83.+v0.x*57.-tm*8.));}
vec3 c=texture2D(t,u).rgb;vec3 n=texture2D(t,u+vec2(0.,p.y)).rgb+texture2D(t,u-vec2(0.,p.y)).rgb+texture2D(t,u+vec2(p.x,0.)).rgb+texture2D(t,u-vec2(p.x,0.)).rgb;c=max(vec3(0.),c+(c-n*.25)*.22/(1.+c));{vec4 f=(texture2D(fx,v0+pf*vec2(.75,.25))+texture2D(fx,v0+pf*vec2(-.25,.75))+texture2D(fx,v0+pf*vec2(-.75,-.25))+texture2D(fx,v0+pf*vec2(.25,-.75)))*.25*step(.008,texture2D(tD,u).r);c=c*(1.-f.a)+f.rgb;}c+=texture2D(b,u).rgb*bk;vec2 d=u-.5;c*=1.-vg*dot(d,d)*1.5;c=aces(c*e*1.35);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c*=mix(g0,g1,smoothstep(0.,.75,l));c=pow(c,vec3(1./2.2));c+=(h(u*917.)-.5)*.026*(1.-l*.6);gl_FragColor=vec4(c,1.);}`, { t: q(null), b: q(null), tD: q(null), fx: q(null), pf: q(new T.Vector2()), hz: q(this.hz = [new T.Vector4(), new T.Vector4()]), tm: q(0), p: q(new T.Vector2()), e: q(1), z: q(0), bk: q(.055), sat: q(1), vg: q(.55), g0: q(new T.Vector3(1, 1, 1)), g1: q(new T.Vector3(1, 1, 1)) });
	}
	size(w, h, px) {
		this.w = w; this.h = h; this.px = px; this.ren.setPixelRatio(1); const W = this.W = Math.round(w * px), H = this.H = Math.round(h * px); this.ren.setSize(W, H, false); for (const r of this.rts || []) r.dispose(); const o = { type: this.hdr ? T.HalfFloatType : T.UnsignedByteType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, generateMipmaps: false }; this.rt = new T.WebGLRenderTarget(W, H, { ...o, depthBuffer: true, depthTexture: new T.DepthTexture(W, H, T.UnsignedIntType), samples: this.q > 1 ? 4 : this.q ? 2 : 0 }); this.bl = [2, 4, 8, 16, 32].map(d => new T.WebGLRenderTarget(Math.max(2, W / d | 0), Math.max(2, H / d | 0), o)); this.rts = [this.rt, ...this.bl]; this.fx.size(W, H, this.rt.depthTexture); this.su.k.value = H; const a = w / h; this.cam.aspect = this.vc.aspect = a; this.cam.updateProjectionMatrix(); this.vc.updateProjectionMatrix();
	}
	full(mat, target, clear) { this.fq.material = mat; this.ren.setRenderTarget(target); if (clear) this.ren.clear(); this.ren.render(this.fs, this.fc); }
	render(dt, time, { vm = true, focus = null } = {}) {
		const r = this.ren, c = this.cam, U = this.U; r.info.reset(); this.su.t.value = time; this.su.c.value.copy(c.position); { const l = this.lightAt(c.position.x, c.position.y + .5, c.position.z), q = this.map ? this.map.sun.color : [1, 1, 1]; this.su.l.value.setRGB(l[0] + q[0] * .35 * l[3], l[1] + q[1] * .35 * l[3], l[2] + q[2] * .35 * l[3]); const s = this.vmS === undefined ? l[3] : lerp(this.vmS, l[3], Math.min(1, dt * 8)); this.vmS = s; const v = U.uVm.value, k = Math.min(1, dt * 8); v.set(lerp(v.x, l[0], k), lerp(v.y, l[1], k), lerp(v.z, l[2], k), s); }
		if (this.sky) this.sky.position.copy(c.position);
		// глаз привыкает к свету: в тени светлее, на солнце темнее
		{ const w = c.getWorldDirection(this.A); let L = 0; for (const d of [0, 3, 7]) { const l = this.lightAt(c.position.x + w.x * d, clamp(c.position.y + w.y * d, .3, 6), c.position.z + w.z * d), q = this.map ? this.map.sun.color : [0, 0, 0]; L += (l[0] + l[1] + l[2]) / 3 + (q[0] + q[1] + q[2]) / 3 * .2 * l[3]; } const t = clamp(Math.pow(.62 / Math.max(.02, L / 3), .55), .5, 2.1); this.ad = this.ad === undefined || this.cut ? t : lerp(this.ad, t, 1 - Math.exp(-dt * 1.6)); this.cut = 0; }
		// тень живых предметов вокруг игрока, с привязкой к пикселям
		const S = this.sun, sz = this.q > 1 ? 19 : 14, sh = S.shadow.camera; if (sh.right !== sz) { sh.left = sh.bottom = -sz; sh.right = sh.top = sz; sh.near = 1; sh.far = 110; sh.updateProjectionMatrix(); } if (this.sd) { const f = focus || c.position, fw = c.getWorldDirection(this.A), tx = 2 * sz / S.shadow.mapSize.x; let x = f.x + fw.x * sz * .7, z = f.z + fw.z * sz * .7; x = Math.round(x / tx / 8) * tx * 8; z = Math.round(z / tx / 8) * tx * 8; S.target.position.set(x, 1, z); S.position.set(x, 1, z).addScaledVector(this.sd, 55); this.B.copy(this.sd).transformDirection(c.matrixWorldInverse); this.vsun.position.copy(this.B); this.vsun.intensity = Math.PI * U.uVm.value.w; this.vsun.target.position.set(0, 0, 0); this.Q.copy(c.quaternion).invert(); this.vs.environmentRotation.setFromQuaternion(this.Q); }
		this.flT -= dt; this.flash.intensity = this.flT > 0 ? this.flash.userData.k : 0; for (const f of this.fl) if (f.visible && (f.t -= dt) <= 0) f.visible = false; this.vft -= dt; this.vfl.visible = this.vft > 0; this.vflash.intensity = this.vft > 0 ? this.vflash.userData.k : 0;
		r.setRenderTarget(this.rt); r.clear(); r.render(this.sc, c); if (vm) { const gl = r.getContext(); gl.depthRange(0, .008); r.render(this.vs, this.vc); gl.depthRange(0, 1); } this.fx.render();
		let src = this.rt.texture, sw = this.W, shh = this.H; const D = this.mDown.uniforms; D.tD.value = this.mFin.uniforms.tD.value = this.rt.depthTexture; this.bl.forEach((b, i) => { D.t.value = src; D.fx.value = this.fx.rt.texture; D.p.value.set(.5 / sw, .5 / shh).multiplyScalar(1.5); D.th.value = i ? 0 : 1.1 / this.exposure; this.full(this.mDown, b); src = b.texture; sw = b.width; shh = b.height; }); const Up = this.mUp.uniforms; for (let i = this.bl.length - 1; i > 0; i--) { Up.t.value = this.bl[i].texture; Up.p.value.set(1 / this.bl[i].width, 1 / this.bl[i].height); Up.k.value = .9; this.full(this.mUp, this.bl[i - 1]); }
		const F = this.mFin.uniforms, g = this.map && this.map.grade || {}; F.t.value = this.rt.texture; F.b.value = this.bl[0].texture; F.fx.value = this.fx.rt.texture; F.pf.value.set(1 / this.fx.W, 1 / this.fx.H); this.fx.haze.forEach((h, i) => this.hz[i].copy(h)); F.tm.value = time % 100; F.p.value.set(1 / this.W, 1 / this.H); F.e.value = this.exposure * this.ad; F.z.value = time % 10; F.sat.value = g.sat || 1; if (g.lo) F.g0.value.set(...g.lo); if (g.hi) F.g1.value.set(...g.hi); this.full(this.mFin, null, true);
	}
}
