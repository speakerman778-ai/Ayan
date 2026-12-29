// look.js — свет, материалы и постобработка «как в референсе». Пресеты: sunset | scream | night | cemetery
// const look = createLook(renderer); look.apply(scene, 'sunset', focusV3, {size}); look.render(scene, camera, {focus, flash, radial});
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c);

// свет: цвет, сила, смещение от точки фокуса (голова героя). post: всё в дисплейном пространстве после тонмапа
export const PRESETS = {
  // яркий солнечный день: чистые цвета, фон почти резкий
  day: {
    hemi: ['#dcecff', '#c08a68', 1.15], key: ['#ffedc8', 2.7, [5, 8, 7]], fill: ['#ffc8d8', .55, [-8, 3, 5]], back: ['#ffe0a8', 1.7, [-6, 7, -7]],
    bounce: ['#ffe8d0', 5, [.2, -1.5, 2.4]], rim: ['#fff0c8', .9], env: {top: '#8ac0f4', mid: '#ffe8cc', bot: '#a87858', int: .5}, fog: ['#c8def0', 60, 170],
    post: {exposure: 1.04, lift: [0, 0, .004], gamma: [1.02, 1.01, 1], gain: [1.03, 1, .97], sat: 1.12, contrast: 1.08, shadow: '#5a4a78', high: '#fff0d0', split: .1,
      vig: .18, top: .04, bloom: .28, thresh: .92, knee: .2, ao: .7, aperture: 7, maxCoc: 3},
  },
  sunset: {
    hemi: ['#e8b0d8', '#50203a', .9], key: ['#ffd4d8', 1.6, [4, 5, 9]], fill: ['#c878e0', 1.05, [-8, 1, 5]], back: ['#ff8a4a', 2.0, [7, 5, -7]],
    bounce: ['#ffd8ec', 11, [.2, -1.5, 1.9]], rim: ['#ff9a80', 1.0], env: {top: '#8a5a90', mid: '#ff9a78', bot: '#4a1c28', int: .45}, fog: ['#8a3a48', 26, 90],
    post: {exposure: 1.06, lift: [.012, -.004, .016], gamma: [1, 1.01, 1], gain: [.97, .965, 1.05], sat: .94, contrast: 1.12, shadow: '#4a1848', high: '#ffd8e4', split: .2,
      vig: .78, top: .5, bloom: .55, thresh: .86, knee: .25, ao: .8, aperture: 26, maxCoc: 11},
  },
  scream: {
    hemi: ['#5a64a8', '#1a0818', .5], key: ['#d0d4f0', 1.5, [-3, 2, 9]], fill: ['#4a3ac0', .4, [8, 0, 4]], back: ['#4a68ff', 2.6, [-6, 6, -6]],
    bounce: ['#a0a0d8', 2, [.4, -1.6, 2.2]], rim: ['#4a68ff', 2.2], env: {top: '#10123a', mid: '#3a3a90', bot: '#1a0610', int: .35}, fog: ['#100818', 18, 60],
    post: {exposure: .95, lift: [.004, -.004, .016], gamma: [.97, .97, 1.02], gain: [.93, .91, 1.02], sat: .8, contrast: 1.18, shadow: '#0c0830', high: '#c8d0ff', split: .28,
      vig: .9, top: .62, bloom: .45, thresh: .85, knee: .2, ao: 1.0, aperture: 22, maxCoc: 9},
  },
  night: {
    hemi: ['#28285a', '#0a060c', .7], key: ['#a8b8f0', 1.25, [-5, 6, 9]], fill: ['#8a2848', .9, [9, 3, 2]], back: ['#d8e4ff', 1.6, [1, 5, -12]],
    bounce: ['#b0c0ff', 0, [0, -1, 2]], rim: ['#cfe0ff', 1.6], env: {top: '#04040c', mid: '#241438', bot: '#06060a', int: .3}, fog: ['#0c0814', 24, 75],
    post: {exposure: 1.0, lift: [0, -.004, .006], gamma: [.97, .97, 1], gain: [.97, .99, 1.05], sat: 1.04, contrast: 1.12, shadow: '#0a0820', high: '#e0e8ff', split: .2,
      vig: .72, top: .5, bloom: 1.15, thresh: .8, knee: .3, ao: .8, aperture: 14, maxCoc: 6},
  },
  cemetery: {
    hemi: ['#b4bcc4', '#20221a', 1.25], key: ['#dce2e8', 1.35, [-4, 10, 7]], fill: ['#8a92a0', .45, [8, 2, 4]], back: ['#aab4c0', 1.5, [3, 7, -9]],
    bounce: ['#ffe8b0', 1.2, [-2.6, -2.2, 1.6]], rim: ['#9aa8b8', .7], env: {top: '#8a929c', mid: '#5a6064', bot: '#14160e', int: .35}, fog: ['#4a5052', 14, 55],
    post: {exposure: 1.06, lift: [.006, .008, .006], gamma: [.97, .98, .97], gain: [.96, .98, .96], sat: .55, contrast: 1.1, shadow: '#14180c', high: '#dce4ec', split: .18,
      vig: .82, top: .35, bloom: .6, thresh: .82, knee: .2, ao: 1.1, aperture: 24, maxCoc: 8},
  },
};

// ---------- материалы ----------
export const rimU = {uRimCol: {value: C('#000')}, uRimDir: {value: V(1, .4, -.3).normalize()}};
// цветной контровой по краю силуэта + (для кожи) мягкий «подкожный» переход света в тень
export const patch = (m, {rim = 1, wrap = 0} = {}) => {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, rimU);
    if (wrap) s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;',
      `vec3 irradiance = dotNL * directLight.color;
       float wr = saturate((dot(geometryNormal, directLight.direction) + ${wrap.toFixed(2)}) / ${(1 + wrap).toFixed(2)});
       reflectedLight.directDiffuse += max(0., wr - dotNL) * directLight.color * BRDF_Lambert(material.diffuseColor) * vec3(1.1, .6, .6);`));
    s.fragmentShader = 'uniform vec3 uRimCol, uRimDir;\n' + s.fragmentShader.replace('#include <opaque_fragment>',
      `{ float fr = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.);
         outgoingLight += uRimCol * fr * saturate(dot(normal, uRimDir) * 1.3 + .15) * (diffuseColor.rgb * .8 + .12) * ${rim.toFixed(2)}; }
       #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `p${rim}_${wrap}`;
  return m;
};
const canvasTex = (n, f, srgb) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
// карта нормалей из функции высоты (бесшовной по n)
const normalFrom = (n, h) => canvasTex(n, (g) => { const d = g.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = h((x + 1) % n, y) - h((x + n - 1) % n, y), dy = h(x, (y + 1) % n) - h(x, (y + n - 1) % n), l = Math.hypot(dx, dy, 1), i = (y * n + x) * 4; d.data[i] = (-dx / l * .5 + .5) * 255; d.data[i + 1] = (dy / l * .5 + .5) * 255; d.data[i + 2] = (1 / l * .5 + .5) * 255; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); });
let N;
const normals = () => N || (N = {
  knit: normalFrom(256, (x, y) => Math.abs(Math.sin((x + Math.abs((y % 16) - 8) * .9) * Math.PI / 12.8)) * 1.3 + hash(x, y) * .25), // вязка в рубчик
  twill: normalFrom(256, (x, y) => ((x + y) % 8 < 4 ? .55 : 0) + hash(x, y) * .7), // костюмная/курточная ткань
  grain: normalFrom(256, (x, y) => hash(x >> 1, y >> 1) * 1.6 + hash(x >> 3, y >> 3)), // асфальт, камень
});
export const skin = (color) => patch(new THREE.MeshPhysicalMaterial({color, roughness: .52, specularIntensity: .35, sheen: .35, sheenRoughness: .6, sheenColor: '#ff9a80', emissive: color, emissiveIntensity: .035}), {rim: .9, wrap: .55});
export const cloth = (color, kind = 'twill', o = {}) => patch(new THREE.MeshPhysicalMaterial({color, roughness: .88, specularIntensity: .25, sheen: .7, sheenRoughness: .55, sheenColor: C(color).lerp(C('#ffffff'), .35), normalMap: normals()[kind], normalScale: new THREE.Vector2(.55, .55), ...o}), {rim: 1});
export const hard = (color, o = {}) => new THREE.MeshStandardMaterial({color, roughness: .72, ...o});
export const rough = (color, o = {}, rep = 1) => { const t = normals().grain.clone(); t.repeat.set(rep, rep); t.needsUpdate = true; return new THREE.MeshStandardMaterial({color, roughness: .8, normalMap: t, ...o}); };
export const hairMaterial = () => patch(new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: .38, specularIntensity: .5, sheen: .4, sheenRoughness: .35, sheenColor: '#ffffff', side: THREE.DoubleSide}), {rim: 2.2});

// ---------- крупный план лица: фарфоровая кожа, свет на грудь и подбородок ----------
// p — позиция в голове: x вправо, y вверх. Светлый крем слева сверху -> лиловый вправо и вниз
export const porcelain = () => {
  const m = new THREE.MeshStandardMaterial({color: '#f4d0cc', roughness: .7});
  m.onBeforeCompile = (s) => {
    s.vertexShader = 'varying vec3 hp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n hp = position;');
    s.fragmentShader = 'varying vec3 hp;\n' + s.fragmentShader.replace('#include <opaque_fragment>',
      `{ float lit = clamp(dot(outgoingLight, vec3(.3333)), 0., 1.2);
         vec3 c = vec3(.91, .77, .64);
         c = mix(c, vec3(.72, .48, .50), smoothstep(-.34, .24, hp.x));
         c = mix(c, vec3(.47, .23, .36), smoothstep(.12, .62, hp.x));
         c = mix(c, vec3(.36, .15, .19), smoothstep(-.40, -.62, hp.y) * .75);
         c += vec3(.14, .13, .12) * exp(-dot((hp.xy - vec2(-.2, -.3)) * vec2(2.6, 3.6), (hp.xy - vec2(-.2, -.3)) * vec2(2.6, 3.6)));
         outgoingLight = c * (.88 + .2 * lit); }
       #include <opaque_fragment>`);
  };
  return m;
};
const closeUp = (scene, cam) => {
  if (scene.userData.noCloseUp) return;
  if (scene.userData.closeUp) return; scene.userData.closeUp = true;
  const found = []; scene.traverse((o) => o.material?.map?.image?.who === 'vera' && found.push(o));
  scene.updateMatrixWorld();
  for (const f of found) {
    f.parent.children[0].material = porcelain();
    f.material.emissiveIntensity = .22;
    const at = f.getWorldPosition(V(0, 0, 0));
    // свет снизу спереди: грудь и подбородок
    const l = new THREE.PointLight('#fff0ee', 2.4, 5, 1.6); l.position.copy(at).add(V(-.35, -1.05, 1.25)); scene.add(l);
    const warm = new THREE.PointLight('#ff9a58', 5, 5, 1.4); warm.position.copy(at).add(V(1.55, .35, -.55)); scene.add(warm);
  }
};
const CLOSE = {sat: 1.03, contrast: 1.16, vig: .9, bloom: .42, thresh: .88, top: .52, gain: [1, .975, 1.025], split: .24};

// ---------- свет в воздухе и дождь ----------
export const beam = (p, from, to, r, color = '#cfdcff', k = .35) => {
  const len = from.distanceTo(to), g = new THREE.ConeGeometry(r, len, 40, 1, true); g.translate(0, -len / 2, 0);
  const m = new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: {c: {value: C(color)}, k: {value: k}, len: {value: len}},
    vertexShader: 'varying vec3 n, v; varying float t; uniform float len; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); v = -mv.xyz; n = normalMatrix*normal; t = -position.y/len; gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'varying vec3 n, v; varying float t; uniform vec3 c; uniform float k; void main(){ float e = pow(abs(dot(normalize(n), normalize(v))), 2.2); gl_FragColor = vec4(c*k*e*pow(1.-t,1.6), 1.); }'});
  const mesh = new THREE.Mesh(g, m); mesh.position.copy(from); mesh.quaternion.setFromUnitVectors(V(0, -1, 0), to.clone().sub(from).normalize()); mesh.userData.fx = true; p.add(mesh); return mesh;
};
// мягкий ореол вокруг фонаря/фары (всегда лицом к камере, глубину не пишет)
export const halo = (p, pos, r, color = '#dfe8ff', k = .5) => {
  const m = new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {c: {value: C(color)}, k: {value: k}, r: {value: r}},
    vertexShader: 'varying vec2 q; uniform float r; void main(){ q = uv*2.-1.; vec4 mv = modelViewMatrix*vec4(0.,0.,0.,1.); mv.xy += position.xy*r; mv.z += .6; gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'varying vec2 q; uniform vec3 c; uniform float k; void main(){ float d = max(0., 1.-length(q)); gl_FragColor = vec4(c*k*d*d, 1.); }'});
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); mesh.position.copy(pos); mesh.frustumCulled = false; mesh.userData.fx = true; p.add(mesh); return mesh;
};
export const rain = (p, t, centre, n = 500, box = [14, 12, 14], alpha = .22) => {
  const pos = [];
  for (let i = 0; i < n; i++) { const x = centre.x + (hash(i, 1) - .5) * box[0], y = centre.y + box[1] / 2 - ((hash(i, 2) * box[1] + t * (13 + hash(i, 4) * 4)) % box[1]), z = centre.z + (hash(i, 3) - .5) * box[2], l = .25 + hash(i, 5) * .45, w = .006;
    pos.push(x - w, y, z, x + w, y, z, x + w + l * .08, y + l, z, x - w, y, z, x + w + l * .08, y + l, z, x - w + l * .08, y + l, z); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({color: '#dfe8f0', transparent: true, opacity: alpha, depthWrite: false, side: THREE.DoubleSide})); m.userData.fx = true; p.add(m); return m;
};

// ---------- постобработка ----------
const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const DEPTH = `uniform sampler2D tD; uniform mat4 pi; float viewZ(vec2 p){ float d = texture2D(tD, p).x; vec4 q = pi*vec4(p*2.-1., d*2.-1., 1.); return -q.z/q.w; }
 vec3 viewPos(vec2 p){ float d = texture2D(tD, p).x; vec4 q = pi*vec4(p*2.-1., d*2.-1., 1.); return q.xyz/q.w; }`;
export function createLook(renderer, W = 1080, H = 1920) {
  renderer.toneMapping = THREE.NoToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const quad = new THREE.Mesh(tri), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false;
  const pass = (frag, uniforms, target) => { const m = pass.cache.get(frag) || new THREE.ShaderMaterial({vertexShader: VS, fragmentShader: 'varying vec2 u;\n' + frag, uniforms: {}, depthTest: false, depthWrite: false}); pass.cache.set(frag, m); for (const k in uniforms) m.uniforms[k] = {value: uniforms[k]}; m.uniformsNeedUpdate = true; quad.material = m; renderer.setRenderTarget(target); renderer.render(quad, flat); return target && target.texture; };
  pass.cache = new Map();
  const RT = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType, depthBuffer: false, ...o});
  const main = RT(W, H, {depthBuffer: true, samples: 4, depthTexture: new THREE.DepthTexture(W, H)});
  const w2 = W >> 1, h2 = H >> 1, ao = RT(w2, h2), aoB = RT(w2, h2), lit = RT(W, H), half = RT(w2, h2), dofB = RT(w2, h2), dofed = RT(W, H);
  const mips = [1, 2, 3, 4, 5, 6].map((i) => [RT(W >> i, H >> i), RT(W >> i, H >> i)]);
  const pm = new THREE.PMREMGenerator(renderer), envs = {};
  const env = (name) => {
    if (envs[name]) return envs[name];
    const e = PRESETS[name].env, sc = new THREE.Scene();
    sc.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 24), new THREE.ShaderMaterial({side: THREE.BackSide, uniforms: {a: {value: C(e.top)}, b: {value: C(e.mid)}, c: {value: C(e.bot)}},
      vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec3 p; uniform vec3 a,b,c; void main(){ float y = normalize(p).y; gl_FragColor = vec4(y>0.? mix(b,a,pow(y,.6)) : mix(b,c,pow(-y,.4)), 1.); }'})));
    for (const [l, x, y, z, k] of [[PRESETS[name].back, 20, 14, -20, 2.2], [PRESETS[name].key, -12, 18, 22, 1.4]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({color: C(l[0]).multiplyScalar(k)})); q.position.set(x, y, z); q.lookAt(0, 0, 0); sc.add(q); }
    return (envs[name] = pm.fromScene(sc, .02).texture);
  };
  let cur = PRESETS.sunset;
  const api = {
    preset: () => cur,
    // ставит свет, окружение, туман и контровой. size — полуширина зоны теней вокруг focus
    apply(scene, name, focus, {size = 9, fog = true, shadow = 2048} = {}) {
      const p = (cur = PRESETS[name]), rig = new THREE.Group(); rig.name = 'rig'; scene.add(rig);
      rig.add(new THREE.HemisphereLight(...p.hemi));
      const dir = ([col, int, o], cast) => { const l = new THREE.DirectionalLight(col, int); l.position.copy(focus).add(V(...o).multiplyScalar(2)); l.target.position.copy(focus); rig.add(l, l.target);
        if (cast) { l.castShadow = true; l.shadow.mapSize.set(shadow, shadow); const c = l.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.far = 90; l.shadow.bias = -.0003; l.shadow.normalBias = .035; l.shadow.radius = 6; } };
      dir(p.key, 1); dir(p.fill); dir(p.back, 1);
      if (p.bounce[1]) { const l = new THREE.PointLight(p.bounce[0], p.bounce[1], 9, 1.6); l.position.copy(focus).add(V(...p.bounce[2])); rig.add(l); }
      scene.environment = env(name); scene.environmentIntensity = p.env.int;
      if (fog) scene.fog = new THREE.Fog(...p.fog);
      return rig;
    },
    // focus — расстояние резкости (по умолчанию из o.focus), flash 0..1, radial 0..1 (смаз удара)
    render(scene, cam, o = {}) {
      const close = cam.fov < 25; if (close) closeUp(scene, cam); // крупный план
        const p = {...cur.post, ...(close && CLOSE), ...o.post}, back = V(...cur.back[2]).normalize();
      rimU.uRimCol.value.set(close ? '#ffa070' : cur.rim[0]).multiplyScalar(close ? 1.05 : cur.rim[1]); cam.updateMatrixWorld(); rimU.uRimDir.value.copy(back).transformDirection(cam.matrixWorldInverse).setZ(0).normalize();
      // прозрачные эффекты (лучи, дождь) не должны портить глубину: depthWrite у них выключен
      renderer.setRenderTarget(main); renderer.render(scene, cam);
      const D = {tD: main.depthTexture, pi: cam.projectionMatrixInverse}, px = new THREE.Vector2(1 / w2, 1 / h2);
      pass(`${DEPTH} uniform mat4 pr; uniform float R;
        void main(){ vec3 P = viewPos(u); if (-P.z > 70.) { gl_FragColor = vec4(1.); return; }
          vec3 dx = dFdx(P), dy = dFdy(P), n = normalize(cross(dx, dy)); float a0 = fract(52.98*fract(dot(gl_FragCoord.xy, vec2(.0671,.00583))))*6.283, occ = 0.;
          for (int i = 0; i < 12; i++) { float k = (float(i)+.5)/12., a = a0 + float(i)*2.399; vec3 S = P + (n*.35 + vec3(cos(a), sin(a), sin(a*1.7)*.5))*R*k;
            vec4 c = pr*vec4(S,1.); vec2 q = c.xy/c.w*.5+.5; vec3 Q = viewPos(q) - P; float d = length(Q);
            occ += max(0., dot(n, Q)/(d+1e-4) - .12) * smoothstep(R*2., R*.4, d); }
          gl_FragColor = vec4(vec3(clamp(1. - occ/12.*2.2, 0., 1.)), 1.); }`, {...D, pr: cam.projectionMatrix, R: .55}, ao);
      pass(`${DEPTH} uniform sampler2D t; uniform vec2 px; void main(){ float z = viewZ(u), s = 0., w = 0.; for (int x=-2;x<=1;x++) for (int y=-2;y<=1;y++) { vec2 q = u + (vec2(x,y)+.5)*px; float k = exp(-abs(viewZ(q)-z)*6.) + 1e-3; s += texture2D(t,q).r*k; w += k; } gl_FragColor = vec4(vec3(s/w),1.); }`, {...D, t: ao.texture, px}, aoB);
      pass(`uniform sampler2D t, a; uniform float k; void main(){ vec3 c = texture2D(t,u).rgb; float o = mix(1., texture2D(a,u).r, k); gl_FragColor = vec4(c*o, 1.); }`, {t: main.texture, a: aoB.texture, k: p.ao}, lit);
      // глубина резкости: кружок нерезкости в alpha, сбор по диску в половинном размере
      const focus = o.focus ?? 9;
      pass(`${DEPTH} uniform sampler2D t; uniform float f, A, M; void main(){ float z = viewZ(u); gl_FragColor = vec4(texture2D(t,u).rgb, min(M, A*abs(z-f)/max(z,.1))); }`, {...D, t: lit.texture, f: focus, A: p.aperture, M: p.maxCoc * 2}, half);
      pass(`uniform sampler2D t; uniform vec2 px; void main(){ vec4 c = texture2D(t,u); float R = c.a*.5; vec3 s = c.rgb; float w = 1.;
          for (int i = 1; i < 36; i++) { float r = sqrt(float(i)/36.), a = float(i)*2.39996; vec2 q = u + vec2(cos(a), sin(a))*r*max(R, .5)*px; vec4 x = texture2D(t,q);
            float k = clamp(x.a*.5 - r*R + 1., 0., 1.); s += mix(s/w, x.rgb, k); w += 1.; }
          gl_FragColor = vec4(s/w, c.a); }`, {t: half.texture, px}, dofB);
      pass(`uniform sampler2D s, b; void main(){ vec4 d = texture2D(b,u); gl_FragColor = vec4(mix(texture2D(s,u).rgb, d.rgb, smoothstep(.8, 3., d.a)), 1.); }`, {s: lit.texture, b: dofB.texture}, dofed);
      // свечение: порог → пирамида
      let src = dofed.texture;
      mips.forEach(([a], i) => { src = pass(`uniform sampler2D t; uniform vec2 px; uniform float th, kn, first; void main(){ vec3 c = vec3(0.);
          c += texture2D(t,u+px*vec2(-1.,-1.)).rgb + texture2D(t,u+px*vec2(1.,-1.)).rgb + texture2D(t,u+px*vec2(-1.,1.)).rgb + texture2D(t,u+px*vec2(1.,1.)).rgb; c *= .25;
          if (first > .5) { float l = max(c.r, max(c.g, c.b)), s = clamp(l - th + kn, 0., 2.*kn); s = s*s/(4.*kn+1e-4); c = min(c*max(s, l-th)/max(l,1e-4), vec3(6.)); }
          gl_FragColor = vec4(c,1.); }`, {t: src, px: new THREE.Vector2(.5 / a.width, .5 / a.height).multiplyScalar(1.6), th: p.thresh, kn: p.knee, first: i ? 0 : 1}, a); });
      let up = mips[5][0].texture;
      for (let i = 4; i >= 0; i--) { const [a, b] = mips[i]; up = pass(`uniform sampler2D a, b; uniform vec2 px; void main(){ vec3 c = vec3(0.); for (int x=-1;x<=1;x++) for (int y=-1;y<=1;y++) c += texture2D(b, u+vec2(x,y)*px).rgb * float((2-abs(x))*(2-abs(y)))/16.; gl_FragColor = vec4(texture2D(a,u).rgb*.75 + c, 1.); }`, {a: a.texture, b: up, px: new THREE.Vector2(1 / a.width, 1 / a.height).multiplyScalar(2)}, b); }
      // сведение, тонмап (мягкое плечо, цвета не уходят в серый), грейд, виньетка
      pass(`uniform sampler2D t, bl; uniform float ex, bk, sat, con, split, vg, top, flash, rad, asp; uniform vec3 lift, gam, gain, sh, hi;
        vec3 shoulder(vec3 c){ float l = max(c.r, max(c.g,c.b)); if (l < .72) return c; float n = .72 + .28*(1. - exp(-(l-.72)/.28)); return mix(c*n/l, vec3(n), smoothstep(1., 4., l)*.7); }
        void main(){ vec3 c = texture2D(t,u).rgb;
          if (rad > 0.) { vec3 s = vec3(0.); for (int i=0;i<14;i++) s += texture2D(t, .5+(u-.5)*(1.-rad*.14*float(i)/14.)).rgb; c = s/14.; }
          c += texture2D(bl,u).rgb * bk * .42; c = shoulder(c*ex);
          c = pow(max(c, 0.), vec3(1./2.2));
          c = pow(max(c*gain + lift*(1.-c), 0.), 1./gam);
          float l = dot(c, vec3(.2126,.7152,.0722)); c = mix(vec3(l), c, sat);
          vec3 tone = mix(sh, hi, smoothstep(.05, .85, l)); c = mix(c, c*(tone/max(dot(tone, vec3(.333)), .05)), split*(1.-l*.5));
          vec3 s = clamp(c, 0., 1.); c = mix(c, s*s*(3.-2.*s), (con-1.)*2.2);
          vec2 q = (u - vec2(.5, .46))*vec2(asp*1.35, .92); float v = smoothstep(.22, .72, length(q)); c *= 1. - v*vg;
          c *= 1. - top*smoothstep(.62, 1.02, u.y);
          c = mix(c, vec3(1.), flash);
          c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453) - .5)/160.;
          gl_FragColor = vec4(c, 1.); }`,
        {t: dofed.texture, bl: up, ex: p.exposure, bk: p.bloom, sat: p.sat, con: p.contrast, split: p.split, vg: p.vig, top: p.top, flash: o.flash || 0, rad: o.radial || 0, asp: W / H,
          lift: V(...p.lift), gam: V(...p.gamma), gain: V(...p.gain), sh: V(...C(p.shadow).convertLinearToSRGB().toArray()), hi: V(...C(p.high).convertLinearToSRGB().toArray())}, null);
    },
  };
  return api;
}
