// Волосы из образцов VRoid (CC0, см. assets/LICENSE.txt): берём только сетку прядей, перекрашиваем и даём свой свет
import * as THREE from 'three';
const lib = {};
// сетки волос выгружены из .vrm в assets/hair.json (координаты от кости головы)
export const loadHair = async () => {
  if (Object.keys(lib).length) return;
  const all = await (await fetch('/assets/hair.json')).json();
  const imgs = await Promise.all(all.imgs.map(async (u) => { const i = new Image(); i.src = u; await i.decode(); return i; }));
  for (const n in all.sets) { lib[n] = all.sets[n]; for (const q of lib[n]) q.img = imgs[q.img]; }
};
// текстура: яркость оригинала → свои три тона + нарисованные волокна вдоль пряди
const texCache = new Map();
const paint = (img, key, {dark, mid, light, gamma: look_g = .7}, rnd) => {
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 1024, 1024);
  const d = g.getImageData(0, 0, 1024, 1024), a = d.data, hist = new Array(256).fill(0); let n = 0;
  for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 200) { hist[(a[i] + a[i + 1] + a[i + 2]) / 3 | 0]++; n++; }
  const pct = (p) => { let s = 0; for (let i = 0; i < 256; i++) { s += hist[i]; if (s >= n * p) return i; } return 255; }, lo = pct(.03), hi = pct(.97);
  const A = [dark, mid, light].map((h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)));
  for (let i = 0; i < a.length; i += 4) { const t = Math.pow(Math.min(1, Math.max(0, ((a[i] + a[i + 1] + a[i + 2]) / 3 - lo) / Math.max(1, hi - lo))), look_g), [p, q, u] = t < .55 ? [A[0], A[1], t / .55] : [A[1], A[2], (t - .55) / .45]; for (let k = 0; k < 3; k++) a[i + k] = p[k] + (q[k] - p[k]) * u; }
  g.putImageData(d, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < (img.width === 256 ? 110 : 420); i++) { const x = rnd(0, 1024), y = rnd(-200, 900), l = rnd(120, 520), w = rnd(1, i % 9 ? 4 : 13); const col = i % 2 ? dark : light, gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, col + '00'); gr.addColorStop(.5, col + (i % 9 ? 'b0' : '80')); gr.addColorStop(1, col + '00'); g.fillStyle = gr; g.fillRect(x, y, w, l); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; texCache.set(key, t); return t;
};
const material = (map, o) => {
  const m = new THREE.MeshStandardMaterial({map, alphaTest: .5, side: THREE.DoubleSide, roughness: .58, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: o.glow ?? .06});
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, {hiCol: {value: new THREE.Color(o.spec)}, rimCol: {value: new THREE.Color(o.rim)}, ring: {value: o.ring ?? .28}, gloss: {value: o.gloss ?? .34}});
    sh.vertexShader = 'varying vec3 vP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    sh.fragmentShader = 'uniform vec3 hiCol, rimCol; uniform float ring, gloss; varying vec3 vP;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
      float ang = atan(vP.x, vP.z);
      float jag = sin(ang * 11.) * .05 + sin(ang * 29. + 1.7) * .02;
      float band = exp(-pow((vP.y - ring - jag) / .11, 2.));
      float streak = .75 + .25 * sin(ang * 37. + sin(ang * 13.) * 3.);
      vec3 vdir = normalize(vViewPosition);
      float fr = pow(1. - abs(dot(vdir, normal)), 3.);
      outgoingLight *= mix(.62, 1., smoothstep(-1.6, .5, vP.y));
      outgoingLight += hiCol * band * streak * gloss;
      outgoingLight += rimCol * fr * .55;
      #include <opaque_fragment>`);
  };
  return m;
};
// s — масштаб [x, y, z], at — сдвиг в осях головы, warp(v) — своя деформация причёски
export const vrmHair = (parent, name, look, {s = [8.5, 8.5, 8.5], at = [0, -.3, 0], warp, only, cut} = {}, rnd) => {
  const h = new THREE.Group(); parent.add(h);
  lib[name].forEach((q, n) => {
    if (only && !only(q.name)) return;
    const P = new Float32Array(q.P.length), v = new THREE.Vector3();
    for (let i = 0; i < q.P.length; i += 3) { v.set(q.P[i] * s[0] + at[0], q.P[i + 1] * s[1] + at[1], q.P[i + 2] * s[2] + at[2]); if (warp) warp(v); v.toArray(P, i); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(q.U, 2)); g.setIndex(q.I); g.computeVertexNormals();
    if (cut) { const I = [], c = new THREE.Vector3(), t = new THREE.Vector3(); for (let i = 0; i < q.I.length; i += 3) { c.set(0, 0, 0); for (let k = 0; k < 3; k++) c.add(t.fromArray(P, q.I[i + k] * 3)); if (!cut(c.divideScalar(3))) I.push(q.I[i], q.I[i + 1], q.I[i + 2]); } g.setIndex(I); }
    const m = new THREE.Mesh(g, material(paint(q.img, name + n + look.mid, look, rnd), look)); m.castShadow = m.receiveShadow = true; h.add(m);
  });
  return h;
};

// свой клин: замкнутое сечение, та же нарисованная текстура и тот же блик
const blank = () => { const c = document.createElement('canvas'); c.width = 256; c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#a0a0a0'; g.fillRect(0, 0, 256, 1024); for (let x = 0; x < 256; x += 19) { g.fillStyle = x % 3 ? '#cccccc' : '#6c6c6c'; g.fillRect(x, 0, 4 + x % 6, 1024); } const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, 'rgba(40,40,40,.65)'); gr.addColorStop(.35, 'rgba(160,160,160,0)'); gr.addColorStop(1, 'rgba(255,255,255,.25)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 1024); return c; };
let base;
export const wedge = (parent, pts, w, look, rnd, thick = .24) => {
  const cur = new THREE.CatmullRomCurve3(pts), N = 30, S = 10, P = [], U = [], I = [], u0 = rnd(0, 1);
  for (let i = 0; i <= N; i++) {
    const t = i / N, q = cur.getPoint(t), tan = cur.getTangent(t), out = q.clone().normalize(), side = tan.clone().cross(out).normalize(), up = side.clone().cross(tan).normalize(), wd = w * (t < .3 ? .5 + t * 1.67 : Math.max(.02, 1 - Math.pow((t - .3) / .7, 1.5)));
    for (let j = 0; j <= S; j++) { const a = j / S * Math.PI * 2, v = q.clone().addScaledVector(side, Math.cos(a) * wd / 2).addScaledVector(up, Math.sin(a) * wd * thick + (1 - Math.abs(Math.cos(a))) * wd * .08); P.push(v.x, v.y, v.z); U.push(u0 + j / S, t); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const m = new THREE.Mesh(g, material(paint(base ||= blank(), 'wedge' + look.mid + look.light, look, rnd), look)); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
};
