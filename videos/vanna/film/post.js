// Последний проход: свечение, точный AgX Blender (LUT), контраст, резкость, виньетка
import * as THREE from 'three';
export const makePost = (r, W, H, lutData) => {
  const lt = new THREE.Data3DTexture(lutData, 48, 48, 48); lt.format = THREE.RGBAFormat; lt.minFilter = lt.magFilter = THREE.LinearFilter; lt.wrapS = lt.wrapT = lt.wrapR = THREE.ClampToEdgeWrapping; lt.needsUpdate = true;
  const rt = (w, h, s = 0) => new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType, samples: s, depthBuffer: w === W, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false});
  const A = rt(W, H, window.MSAA ?? 4), B = [270, 135, 68, 34].map((w) => [rt(w, Math.round(w * 16 / 9)), rt(w, Math.round(w * 16 / 9))]), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), S = new THREE.Scene(), C = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); q.frustumCulled = false; S.add(q);
  const vs = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', M = (fs, un) => new THREE.ShaderMaterial({vertexShader: vs, fragmentShader: fs, uniforms: un, depthTest: false, depthWrite: false}), v = (x) => ({value: x});
  const down = M(`uniform sampler2D m; uniform vec2 px; uniform float th; varying vec2 u; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++) for(int j=0;j<4;j++){ vec3 q=min(texture2D(m,u+(vec2(float(i),float(j))-1.5)*px*.25).rgb,vec3(14.)); if(th>0.) q*=smoothstep(th,th*2.4,max(q.r,max(q.g,q.b))); c+=q; } gl_FragColor=vec4(c/16.,1.); }`, {m: v(null), px: v(new THREE.Vector2()), th: v(0)});
  const blur = M(`uniform sampler2D m; uniform vec2 d; varying vec2 u; void main(){ vec3 c=texture2D(m,u).rgb*.227; c+=(texture2D(m,u+d*1.385).rgb+texture2D(m,u-d*1.385).rgb)*.316; c+=(texture2D(m,u+d*3.23).rgb+texture2D(m,u-d*3.23).rgb)*.0703; gl_FragColor=vec4(c,1.); }`, {m: v(null), d: v(new THREE.Vector2())});
  const fin = M(`precision highp sampler3D; uniform sampler2D m,b0,b1,b2,b3; uniform sampler3D lut; uniform vec2 px; uniform float sp; varying vec2 u;
vec3 K(vec3 c){ c=max(c,0.); return sqrt(c/(c+.6)); }
vec3 L(vec3 c){ vec3 q=clamp((log2(max(c,1e-6))+10.)/15.,0.,1.); return texture(lut,(q*47.+.5)/48.).rgb; }
void main(){ vec3 a=texture2D(m,u).rgb; vec3 g=texture2D(b0,u).rgb*.22+texture2D(b1,u).rgb*.2+texture2D(b2,u).rgb*.17+texture2D(b3,u).rgb*.13; vec3 c=L(a+g*vec3(1.,.86,.7)*.55);
 vec3 n=(K(texture2D(m,u+vec2(px.x,0.)).rgb)+K(texture2D(m,u-vec2(px.x,0.)).rgb)+K(texture2D(m,u+vec2(0.,px.y)).rgb)+K(texture2D(m,u-vec2(0.,px.y)).rgb))*.25; c+=clamp(K(a)-n,-.12,.12)*.5;
 c=clamp((c-.035)/.945,0.,1.); c=mix(c,c*c*(3.-2.*c),.32); c=pow(c,vec3(1.03)); float l=dot(c,vec3(.25,.65,.1)); c=(l+(c-l)*1.08)*mix(vec3(1.02,1.,.95),vec3(1.01,1.,.985),sp); vec2 w=(u-vec2(.5,.52))*vec2(.9,1.); c*=1.-.42*smoothstep(.36,.78,length(w)); float dz=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5; gl_FragColor=vec4(c+dz/255.,1.); }`, {m: v(A.texture), b0: v(B[0][0].texture), b1: v(B[1][0].texture), b2: v(B[2][0].texture), b3: v(B[3][0].texture), lut: v(lt), px: v(new THREE.Vector2(1.2 / W * Math.min(1.5, W / 1080), 1.2 / H * Math.min(1.5, W / 1080))), sp: v(0)});
  const pass = (m, t) => { q.material = m; r.setRenderTarget(t); r.render(S, C); };
  const px1 = new Uint8Array(4), tick = (n) => { if (!window.TM) return; const g = r.getContext(); g.finish(); const x = r.getRenderTarget(); x ? r.readRenderTargetPixels(x, 0, 0, 1, 1, new Uint16Array(4)) : g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px1); const w = performance.now(); window.TM[n] = Math.round(w - window.TM.t); window.TM.t = w; };
  return {render: (sc, cam, o) => {
    r.setRenderTarget(A); r.shadowMap.autoUpdate = true; r.clear(); r.render(sc, cam); if (window.TM) window.TM.tri = r.info.render.triangles; tick('scene'); r.shadowMap.autoUpdate = false; let src = A;
    B.forEach(([x, y], i) => { down.uniforms.m.value = src.texture; down.uniforms.px.value.set(1 / x.width, 1 / x.height); down.uniforms.th.value = i ? 0 : 2.2; pass(down, y); blur.uniforms.m.value = y.texture; blur.uniforms.d.value.set(1 / x.width, 0); pass(blur, x); blur.uniforms.m.value = x.texture; blur.uniforms.d.value.set(0, 1 / x.height); pass(blur, y); blur.uniforms.m.value = y.texture; blur.uniforms.d.value.set(1.6 / x.width, 1.6 / x.height); pass(blur, x); src = x; });
    tick('bloom'); fin.uniforms.sp.value = o.space ? 1 : 0; pass(fin, null); tick('fin'); r.setRenderTarget(null);
  }};
};
