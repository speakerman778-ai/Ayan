// «Шестой»: пробные кадры. Блочные герои, рисованные лица, волосы прядями
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), W = 1080, H = 1920;
let seed = 7; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };
const M = (color, o = {}) => new THREE.MeshStandardMaterial({color, roughness: .72, ...o});
const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const add = (p, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
const box = (p, w, h, d, mat, x, y, z, r = .06) => add(p, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mat, x, y, z);

// ---------- лицо ----------
const eye = (g, x, y, k, side) => {
  g.save(); g.translate(x, y); g.scale(side, 1); g.lineCap = g.lineJoin = 'round';
  const lid = -52 + (1 - k.lid) * 70, bottom = 62;
  const shape = () => { g.beginPath(); g.moveTo(-92, lid + 16); g.quadraticCurveTo(-10, lid - 22, 90, lid - 6); g.quadraticCurveTo(84, bottom - 4, 8, bottom); g.quadraticCurveTo(-70, bottom - 6, -92, lid + 16); g.closePath(); };
  shape(); g.fillStyle = '#f4eaee'; g.fill(); g.save(); g.clip();
  const gr = g.createLinearGradient(0, lid, 0, bottom); gr.addColorStop(0, '#0e0814'); gr.addColorStop(.4, k.top); gr.addColorStop(1, k.bot);
  g.fillStyle = gr; g.beginPath(); g.ellipse(2, 4, 62, 72, 0, 0, 7); g.fill();
  g.strokeStyle = k.top; g.lineWidth = 7; g.stroke();
  g.fillStyle = '#10070f'; g.beginPath(); g.ellipse(2, 6, 25, 33, 0, 0, 7); g.fill();
  g.strokeStyle = k.bot; g.globalAlpha = .8; g.lineWidth = 6; g.beginPath(); g.arc(2, 6, 45, .5, 2.6); g.stroke(); g.globalAlpha = 1;
  const sh = g.createLinearGradient(0, lid - 10, 0, lid + 44); sh.addColorStop(0, 'rgba(20,6,24,.85)'); sh.addColorStop(1, 'rgba(20,6,24,0)'); g.fillStyle = sh; g.fillRect(-100, lid - 30, 200, 80);
  g.fillStyle = '#fff'; g.save(); g.translate(2 - 22 * side, lid + 46); g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? 7 : 26; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); g.restore();
  g.beginPath(); g.arc(2 + 26 * side, 36, 8, 0, 7); g.fill(); g.restore();
  g.fillStyle = '#1c0d16'; g.beginPath(); g.moveTo(-98, lid + 22); g.quadraticCurveTo(-20, lid - 46, 92, lid - 18); // верхнее веко
  if (k.lash) { g.lineTo(134, lid - 34); g.lineTo(108, lid - 2); g.lineTo(138, lid + 2); g.lineTo(102, lid + 16); g.lineTo(122, lid + 34); g.lineTo(82, lid + 14); } else g.lineTo(100, lid + 10);
  g.quadraticCurveTo(-6, lid - 12, -98, lid + 22); g.fill();
  g.strokeStyle = k.lash ? '#8a3c50' : '#4a2a30'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(-62, lid - 42); g.quadraticCurveTo(0, lid - 70, 66, lid - 48); g.stroke();
  g.beginPath(); g.moveTo(-40, bottom + 6); g.quadraticCurveTo(20, bottom + 16, 72, bottom - 8); g.stroke();
  if (k.lash) for (const [a, b] of [[26, 14], [50, 8], [70, -2]]) { g.beginPath(); g.moveTo(a, bottom + b - 4); g.lineTo(a + 8, bottom + b + 14); g.stroke(); }
  g.restore();
};
const face = (k) => tex(640, 560, (g) => {
  for (const s of [-1, 1]) {
    if (k.blush) { const q = g.createRadialGradient(320 + s * 190, 420, 5, 320 + s * 190, 420, 90); q.addColorStop(0, 'rgba(190,50,70,.6)'); q.addColorStop(1, 'rgba(190,50,70,0)'); g.fillStyle = q; g.fillRect(320 + s * 190 - 100, 320, 200, 200); g.strokeStyle = 'rgba(150,40,56,.6)'; g.lineWidth = 4; for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(320 + s * 190 + i * 22, 408); g.lineTo(320 + s * 190 + i * 22 - 12, 432); g.stroke(); } }
    eye(g, 320 + s * 164, 312, k, s);
    g.strokeStyle = k.brow; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(320 + s * 80, 192 + k.frown); g.quadraticCurveTo(320 + s * 170, 180, 320 + s * 236, 198 - k.frown * .5); g.stroke();
  }
  g.strokeStyle = '#3a1020'; g.lineWidth = 8; g.fillStyle = '#4f1428';
  if (k.mouth === 'open') { g.beginPath(); g.moveTo(292, 448); g.quadraticCurveTo(320, 456, 348, 446); g.quadraticCurveTo(322, 498, 292, 448); g.fill(); g.fillStyle = '#c8485c'; g.beginPath(); g.ellipse(320, 470, 14, 7, 0, 0, 7); g.fill(); }
  else { g.beginPath(); g.moveTo(292, 462); g.quadraticCurveTo(326, 470, 356, 448); g.stroke(); }
});

// ---------- волосы: сужающиеся пряди по кривым ----------
let locks = new Map();
const hairMat = new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: .42, sheen: .6, sheenRoughness: .35, sheenColor: '#ffffff', side: THREE.DoubleSide});
hairMat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.5) * 1.1;\n#include <opaque_fragment>'); };
const strand = (p, pts, w, col, hi, centre = V(0, 0, 0), dk = 0) => {
  const cur = new THREE.CatmullRomCurve3(pts), N = 26, S = 8, pos = [], c = [], idx = [], A = new THREE.Color(col).offsetHSL(rnd(-.008, .008), 0, rnd(-.05, .04) - dk), B = new THREE.Color(hi), ph = rnd(0, 6), sh = rnd(.24, .36);
  for (let i = 0; i <= N; i++) {
    const t = i / N, q = cur.getPoint(t), tan = cur.getTangent(t), out = q.clone().sub(centre).normalize(), side = tan.clone().cross(out).normalize(), up = side.clone().cross(tan).normalize(); if (up.dot(out) < 0) up.negate();
    const wd = w * (t < .25 ? .55 + t * 1.8 : 1 - Math.pow((t - .25) / .75, 1.4) * .99);
    for (let j = 0; j <= S; j++) {
      const u = j / S * 2 - 1, v = q.clone().addScaledVector(side, u * wd / 2).addScaledVector(up, (1 - u * u) * wd * .22 + (j % 2) * wd * .035);
      pos.push(v.x, v.y, v.z);
      const k = A.clone().lerp(B, Math.max(0, 1 - Math.abs(t - sh - Math.sin(j * 2.3 + ph) * .05) * 7) * .7).multiplyScalar((j % 2 ? 1.14 : .82) * (t < .15 ? .6 + t * 2.6 : 1)); c.push(k.r, k.g, k.b);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals();
  return add(p, g, hairMat);
};
// пучок: несколько тонких прядей вокруг общей направляющей
const lock = (h, pts, w, col, hi, n = 4, spread = .09, centre, dk = 0) => {
  for (let k = 0; k < n; k++) { const off = V(rnd(-1, 1), rnd(-.5, .5), rnd(-1, 1)).multiplyScalar(spread); strand(h, pts.map((q, i) => q.clone().addScaledVector(off, i / (pts.length - 1) * 1.5)), w * rnd(.95, 1.55), col, hi, centre, dk); }
};
const onHead = (a, el, r = 1) => V(Math.sin(a) * Math.cos(el) * .72 * r, Math.sin(el) * .68 * r, Math.cos(a) * Math.cos(el) * .68 * r);
const cap = (h, col, down) => {
  const m = new THREE.MeshStandardMaterial({color: new THREE.Color(col).multiplyScalar(.7), roughness: .6, side: THREE.DoubleSide});
  const top = add(h, new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI * .28), m, 0, .02, -.04); top.scale.set(.7, .73, .68);
  const back = add(h, new THREE.SphereGeometry(1, 40, 24, Math.PI * .9, Math.PI * 1.2, 0, down), m, 0, .02, -.08); back.scale.set(.71, .7, .66);
};
const hairGirl = (head, col, hi, alt) => {
  const h = new THREE.Group(); head.add(h); cap(h, col, Math.PI * .76);
  const tint = () => rnd() < .22 ? alt : col;
  for (let i = 0; i < 17; i++) { // чёлка: на глаза, косыми клиньями
    const x = -.7 + 1.4 * i / 16 + rnd(-.05, .05), e = V(x * 1.02 + .14 + rnd(-.14, .14), .1 - Math.abs(x) * .55 + rnd(-.1, .14), .74 + rnd(0, .06));
    lock(h, [V(x * .2, .74, -.1), V(x * .62, .74, .42), V(x * .96 - .04, .46, .74), e], rnd(.15, .26), tint(), hi, 3, .05);
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 16; i++) { const z = .42 - i * .075, out = rnd(.74, 1.16); lock(h, [V(s * rnd(0, .3), .76, z * .5), V(s * .76, .45 + rnd(-.1, .1), z), V(s * (.86 + rnd(-.05, .18)), -.2, z + rnd(-.1, .1)), V(s * out * .8, -.8, z * .9 + .1), V(s * out * rnd(.8, 1.2), -1.25 - rnd(0, .75), z + rnd(-.2, .25))], rnd(.17, .28), tint(), hi, 3, .12, undefined, i > 9 ? .06 : 0); }
    for (let i = 0; i < 3; i++) lock(h, [V(s * .3, .72, .25), V(s * (.66 + i * .06), .2, .72), V(s * (.62 + i * .08), -.62, .7 - i * .06), V(s * (.48 + i * .1), -1.3 - i * .2, .8), V(s * (.68 + i * .14), -1.9 - i * .12, .74)], .17, i ? tint() : alt, hi, 4, .07);
    for (let i = 0; i < 5; i++) { const y = rnd(.3, .65); strand(h, [V(s * .6, y, .2), V(s * .98, y - .15, .3), V(s * rnd(1.05, 1.4), y - rnd(.4, .8), .3)], .05, col, hi); }
  }
  for (let i = 0; i < 34; i++) { const a = Math.PI * (.6 + .8 * i / 33), x = Math.sin(a), z = Math.cos(a); lock(h, [onHead(a, 1.25, 1.02), V(x * .9, .2, z * .84), V(x * rnd(.9, 1.1), -.8, z * .86), V(x * rnd(.85, 1.35), -1.9 - rnd(0, .7), z * .8 + .12)], rnd(.24, .36), tint(), hi, 3, .14, undefined, .05); }
  for (const s of [-1, 1]) strand(h, [V(0, .72, .05), V(s * .08, 1.08, .1), V(s * .34, 1.16, .14), V(s * .5, .96, .2)], .075, col, hi, V(s * .2, .8, 0));
};
const hairBoy = (head, col, hi, up = 0) => {
  const h = new THREE.Group(); head.add(h); cap(h, col, Math.PI * .6);
  for (let i = 0; i < 16; i++) { const x = -.66 + 1.32 * i / 15; lock(h, [V(x * .25, .76, -.1), V(x * .66 + .08, .82, .42), V(x * .95 + rnd(-.15, .2), .55, .76), V(x * 1.06 + rnd(-.3, .3), .16 + rnd(-.04, .2) + up - Math.abs(x) * .3, .76)], rnd(.14, .24), col, hi, 3, .07); }
  for (let i = 0; i < 90; i++) {
    const a = rnd(Math.PI * .3, Math.PI * 1.7), el = rnd(.1, 1.45), mid = onHead(a + rnd(-.3, .3), el + rnd(0, .25), rnd(1.15, 1.35)), end = onHead(a + rnd(-.65, .65), el - rnd(.25, .8) + up, rnd(1.2, 1.62));
    lock(h, [onHead(a, el + .3, .96), mid, end], rnd(.13, .24), col, hi, 2, .07);
  }
  for (let i = 0; i < 20; i++) { const a = rnd(-2.2, 2.2), el = rnd(.6, 1.4); strand(h, [onHead(a, el), onHead(a + rnd(-.3, .3), el + .15, 1.4), onHead(a + rnd(-.6, .6), el - .2, 1.7)], .045, col, hi); }
};

// ---------- человечек ----------
const guy = ({skin = '#f3c3a4', top, sleeve = top, legs = '#2c3050', shoes = '#1a1820', f, hair, cuff}) => {
  const g = new THREE.Group(), body = M(top), sl = M(sleeve), sk = M(skin, {roughness: .6, emissive: skin, emissiveIntensity: .07});
  box(g, 2, 2, 1, body, 0, 3, 0, .12);
  g.arms = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * 1.52, 3.75, 0); g.add(a); box(a, .96, 1.6, .96, sl, 0, -.6, 0, .14); box(a, 1, .2, 1, M(cuff || sleeve), 0, -1.45, 0, .08); box(a, .9, .42, .9, sk, 0, -1.73, 0, .14); return a; });
  g.legs = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * .51, 2, 0); g.add(a); box(a, .98, 1.7, .98, M(legs), 0, -.85, 0); box(a, 1, .34, 1.1, M(shoes), 0, -1.84, .05, .1); return a; });
  const h = new THREE.Group(); h.position.set(0, 4.62, .02); g.add(h); g.head = h;
  box(h, 1.3, 1.24, 1.16, sk, 0, 0, 0, .34);
  const fc = add(h, new THREE.PlaneGeometry(1.24, 1.09), new THREE.MeshStandardMaterial({map: face(f), transparent: true, roughness: .8, emissiveMap: face(f), emissive: '#ffffff', emissiveIntensity: .12, depthWrite: false}), 0, -.06, .585); fc.castShadow = false;
  hair(h);
  return g;
};
const vera = () => guy({top: '#e9e2d6', cuff: '#cfc4b2', legs: '#30405e', f: {lid: .72, top: '#0e3a44', bot: '#6fe0c4', lash: 1, blush: 1, brow: '#8a3c22', frown: 0, mouth: 'open'}, hair: (h) => hairGirl(h, '#a8461f', '#ffc188', '#5e1c22')});
const artem = () => guy({top: '#3f5a50', cuff: '#324840', legs: '#262a38', f: {lid: .6, top: '#14306a', bot: '#7ae8ff', blush: 0, brow: '#120c10', frown: 16, mouth: 'smirk'}, hair: (h) => hairBoy(h, '#15121e', '#55609a')});
const grom = () => guy({top: '#2350b8', legs: '#1c3684', shoes: '#e8b020', cuff: '#e8b020', f: {lid: 1, top: '#3a2408', bot: '#d89a20', blush: 0, brow: '#8a6a20', frown: -34, mouth: 'open'}, hair: (h) => hairBoy(h, '#e8b83a', '#fff0b0', .5)});
const bolt = (p, s, x, y, z) => { const sh = new THREE.Shape(); [[.1, .5], [-.3, -.05], [-.02, -.05], [-.14, -.5], [.3, .1], [.02, .1]].forEach(([a, b], i) => i ? sh.lineTo(a * s, b * s) : sh.moveTo(a * s, b * s)); add(p, new THREE.ExtrudeGeometry(sh, {depth: .06, bevelEnabled: false}), M('#ffd23a', {emissive: '#ffb000', emissiveIntensity: .8}), x, y, z); };
const cape = (col) => { const g = new THREE.PlaneGeometry(2.2, 3.4, 16, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), t = (1.7 - y) / 3.4; p.setXYZ(i, x * (1 + t * .5), y, -t * 1.2 + Math.sin(x * 3.4 + t * 4) * .25 * t); } g.computeVertexNormals(); return new THREE.Mesh(g, M(col, {side: THREE.DoubleSide})); };

// ---------- город ----------
const sign = (t, bg) => tex(512, 128, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#f4e4c4'; g.lineWidth = 8; g.strokeRect(10, 10, 492, 108); g.fillStyle = '#fff3d8'; g.font = '900 68px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 256, 68); });
const house = (p, x, z, w, hh, col, name, sbg, lit, ry = 0) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  box(g, w, hh, 3, M(col), 0, hh / 2, -1.5);
  box(g, w + .6, .7, 3.6, M('#4a2030'), 0, hh + .3, -1.5);
  for (let y = 5.6; y < hh - 1; y += 2.9) for (let i = -w / 2 + 1.3; i < w / 2 - .8; i += 2.2) {
    box(g, 1.35, 1.75, .12, M('#3a1c1e'), i, y, .02);
    box(g, 1.1, 1.5, .1, rnd() < lit ? M('#ffd28a', {emissive: '#ffb050', emissiveIntensity: 1.1}) : M('#5a4a78', {roughness: .2, metalness: .5}), i, y, .08);
    box(g, .1, 1.5, .06, M('#3a1c1e'), i, y, .15); box(g, 1.6, .18, .4, M('#e6cfae'), i, y - .98, .18);
    if (rnd() < .5) for (let k = 0; k < 5; k++) add(g, new THREE.IcosahedronGeometry(.17, 0), M(k % 2 ? '#d8486a' : '#5a9a50'), i - .5 + k * .25, y - .8, .38);
  }
  box(g, w * .92, 2.7, .1, M('#ffcf8a', {emissive: '#e8923a', emissiveIntensity: .55}), 0, 1.6, .04);
  for (let i = -w * .4; i < w * .42; i += .55) for (let y = .8; y < 2.6; y += .65) if (rnd() < .65) box(g, .34, rnd(.25, .5), .1, M(['#c0305a', '#3a7a9a', '#e8a93a', '#5a9a60'][rnd(0, 3.99) | 0]), i, y, .14);
  for (let i = 0; i < 9; i++) box(g, w / 9, .16, 1.3, M(i % 2 ? '#f2e4cc' : sbg), -w / 2 + (i + .5) * w / 9, 3.2, .6).rotation.x = .45;
  add(g, new THREE.PlaneGeometry(w * .7, w * .175), new THREE.MeshStandardMaterial({map: sign(name, sbg), emissiveMap: sign(name, sbg), emissive: '#fff', emissiveIntensity: .35}), 0, 4.15, .12);
};
const sky = (stops, stars) => tex(540, 960, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { const x = rnd(0, w), y = rnd(0, h * .5), r = rnd(30, 110), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, stars ? 'rgba(90,80,150,.16)' : 'rgba(255,170,150,.22)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.save(); g.translate(x, y); g.scale(2.4, .7); g.translate(-x, -y); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); } if (stars) for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${rnd(.2, .9)})`; g.fillRect(rnd(0, w), rnd(0, h * .65), 2, 2); } });
const lamp = (p, x, z) => { box(p, .22, 6, .22, M('#2a1c28'), x, 3, z); add(p, new THREE.SphereGeometry(.34, 16, 12), M('#fff0c0', {emissive: '#ffc860', emissiveIntensity: 2}), x, 6.2, z); box(p, .8, .2, .8, M('#2a1c28'), x, 6.6, z); };
const lights = (sc, hemi, keys) => { sc.add(new THREE.HemisphereLight(...hemi)); keys.forEach(([col, int, x, y, z, sh]) => { const l = new THREE.DirectionalLight(col, int); l.position.set(x, y, z); if (sh) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); const c = l.shadow.camera; c.left = c.bottom = -18; c.right = c.top = 18; l.shadow.bias = -.0004; l.shadow.normalBias = .04; l.shadow.radius = 5; } sc.add(l); }); };

// ---------- кадр 1: герой падает в фонтан ----------
const hook = () => {
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(46, W / H, .1, 300);
  sc.background = sky([[0, '#3c2466'], [.38, '#a8456c'], [.6, '#ff9a5c'], [1, '#ffc98a']]); sc.fog = new THREE.Fog('#c8647a', 34, 90);
  lights(sc, ['#c9a4ff', '#5a2c38', 1.35], [['#ffc48a', 2.5, 9, 16, 14, 1], ['#ff5a9a', 1.6, -14, 8, -4], ['#8a9aff', .7, -6, 6, 12]]);
  const ground = add(sc, new THREE.PlaneGeometry(200, 200), M('#6a4a5c'), 0, 0, 0); ground.rotation.x = -Math.PI / 2;
  for (let i = -16; i < 16; i++) for (let j = -20; j < 14; j++) if (rnd() < .42) box(sc, 1.05, .06, 1.05, M(['#7c5868', '#5c3e52', '#8a6474'][rnd(0, 2.99) | 0]), i * 1.15 + (j % 2) * .5, .02, j * 1.15, .02);
  house(sc, -11, -17, 8, 13, '#e0a890', 'ПЕКАРНЯ', '#b83050', .4, .28); house(sc, -2.4, -21, 8.4, 11, '#d8c0a0', 'КОФЕ', '#2a6a6a', .5); house(sc, 6.6, -19, 8, 14.5, '#c88a98', 'ЦВЕТЫ', '#7a3a8a', .4, -.12); house(sc, 15, -14, 8, 11.5, '#e8b888', 'КНИГИ', '#a84a20', .4, -.5); house(sc, -19, -9, 8, 12, '#b898b0', 'АПТЕКА', '#2a7a4a', .4, .6);
  lamp(sc, -6.4, -9); lamp(sc, 7, -10);
  for (let r = 0; r < 2; r++) for (let i = 0; i <= 24; i++) { const x = -12 + i, y = 9.6 + r * 2.4 + Math.pow(x / 12, 2) * 1.6 - 1.6; const f = add(sc, new THREE.ConeGeometry(.28, .55, 3), M(['#ffd23a', '#e8486a', '#48b8c8', '#f4f0e0'][i % 4]), x, y - .3, -13 - r * 3); f.rotation.x = Math.PI; }
  // фонтан
  const F = V(2, 0, -4.2), stone = M('#d8c4c0'), water = M('#58b8d8', {roughness: .12, metalness: .35, emissive: '#1a5a78', emissiveIntensity: .5});
  const rim = add(sc, new THREE.TorusGeometry(3.3, .36, 12, 64), stone, F.x, .75, F.z); rim.rotation.x = -Math.PI / 2;
  add(sc, new THREE.CylinderGeometry(3.3, 3.5, .7, 48, 1, true), stone, F.x, .36, F.z); add(sc, new THREE.CylinderGeometry(3.2, 3.2, .1, 48), water, F.x, .62, F.z);
  const g = grom(); g.position.set(F.x - .2, 2.3, F.z + .3); g.rotation.set(-.5, -.25, 2.25); g.scale.setScalar(.92); sc.add(g);
  g.position.sub(V(0, 3, 0).applyEuler(g.rotation).multiplyScalar(.92)).add(V(.55, 4.3, 0)); bolt(g, 1.3, 0, 3.15, .53);
  const cp = cape('#d8283a'); cp.position.set(0, 2.4, -.62); g.add(cp); g.arms[0].rotation.z = -2.5; g.arms[1].rotation.z = 2.1; g.legs[0].rotation.z = -.4; g.legs[1].rotation.x = -.7;
  const drop = M('#e4faff', {emissive: '#7ac8ee', emissiveIntensity: .7, roughness: .15});
  for (let i = 0; i < 260; i++) { const a = rnd(0, 6.28), r = rnd(.6, 3.8), y = .7 + rnd(0, 3.6) * Math.pow(rnd(), 1.3) * (1.2 - Math.abs(r - 2) * .25); const d = add(sc, new THREE.SphereGeometry(rnd(.04, .15), 8, 6), drop, F.x + Math.cos(a) * r, Math.max(.7, y), F.z + Math.sin(a) * r); d.scale.y = rnd(1.4, 3); d.rotation.z = -Math.cos(a) * .5; }
  for (let i = 0; i < 16; i++) { const s = add(sc, new THREE.CylinderGeometry(.02, .02, rnd(2, 5), 6), new THREE.MeshBasicMaterial({color: '#fff4e0', transparent: true, opacity: .55}), F.x + rnd(-2.4, 2), rnd(6, 11), F.z + rnd(-.8, .8)); s.rotation.z = -.12; }
  // остальные герои в небе
  [['#c83a7a', -7.2, 14.5, -15], ['#2a9a7a', 6.4, 16.5, -17], ['#7a4ac8', .2, 18.5, -20]].forEach(([c, x, y, z], i) => { const q = guy({top: c, legs: c, f: {lid: 1, top: '#222', bot: '#666', brow: '#222', frown: 8, mouth: 'smirk'}, hair: (h) => (i % 2 ? hairGirl : hairBoy)(h, ['#2a1a30', '#f0e0b0', '#d86020'][i], '#fff0c0', i % 2 ? '#8a5a30' : 0)}); q.position.set(x, y, z); q.scale.setScalar(.55); q.rotation.set(.55, i - 1, (i - 1) * -.3); q.arms[1].rotation.x = -2.8; const k = cape(c); k.position.set(0, 2.2, -.9); k.rotation.x = .7; q.add(k); sc.add(q); });
  const fg = new THREE.Group(); sc.add(fg);
  const a = artem(); a.position.set(-.55, 0, 8.3); a.rotation.y = .2; fg.add(a);
  const ap = M('#7a4a2c'); box(a, 1.5, 1.9, .1, ap, 0, 2.35, .54); for (const q of [-1, 1]) { box(a, .17, 1.3, .1, ap, q * .56, 3.45, .53); add(a, new THREE.CylinderGeometry(.08, .08, .06, 16), M('#e0b050', {metalness: .8, roughness: .3}), q * .56, 3.22, .6).rotation.x = Math.PI / 2; }
  box(a, .5, .3, .1, M('#d8d0c4'), -.2, 3.86, .52).rotation.z = -.5; box(a, .5, .3, .1, M('#d8d0c4'), .2, 3.86, .52).rotation.z = .5;
  a.head.rotation.set(.12, -.05, -.09);
  const pl = new THREE.PointLight('#5ae0ff', 6, 5); pl.position.set(-2.2, 4.2, 10); fg.add(pl);
  for (let i = 0; i < 60; i++) add(fg, new THREE.OctahedronGeometry(rnd(.008, .035)), M('#bff4ff', {emissive: '#5ae0ff', emissiveIntensity: 3}), rnd(-2.3, 1.4), rnd(2.6, 6.4), rnd(7.4, 9.4));
  cam.fov = 33; cam.updateProjectionMatrix(); cam.position.set(-.1, 5.05, 16.6); cam.lookAt(0, 4.85, 0);
  return {sc, cam, fg, blur: 4, sub: ['УРОНИТЬ', '#fff', 1420], tint: ['#c0b0ff', .22]};
};

// ---------- кадр 2: Вера на крыше ----------
const roof = () => {
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(27, W / H, .1, 300);
  sc.background = sky([[0, '#070a1e'], [.45, '#1a2050'], [.62, '#4a3a78'], [1, '#c0688a']], 1); sc.fog = new THREE.Fog('#2c2a5c', 30, 110);
  lights(sc, ['#a8b4ff', '#4a2438', 1.25], [['#ffd0a8', 1.9, 5, 9, 12, 1], ['#ff7ab0', 2.6, -12, 7, -5], ['#5ab4ff', 2.4, 12, 6, -6]]);
  const under = new THREE.PointLight('#ffb088', 9, 9); under.position.set(.3, 3.2, 3); sc.add(under);
  for (let i = 0; i < 70; i++) { const x = rnd(-34, 34), z = rnd(-75, -26), h = rnd(3, 13), w = rnd(2.4, 5); box(sc, w, h, 2, M('#181838'), x, h / 2 - 7, z); for (let y = h - 8; y > -5; y -= 1.3) for (let k = -w / 2 + .5; k < w / 2 - .3; k += .9) if (rnd() < .22) box(sc, .36, .5, .1, new THREE.MeshBasicMaterial({color: rnd() < .8 ? '#ffc874' : '#8ae0ff'}), x + k, y, z + 1.06, .01); }
  box(sc, 30, .5, 1.2, M('#3a3258'), 0, 1.6, -5); for (let x = -14; x < 14; x += 1.4) box(sc, .14, 1.5, .14, M('#2a2442'), x, 2.5, -4.6); box(sc, 30, .14, .2, M('#4a3e68'), 0, 3.3, -4.6);
  for (let i = 0; i < 22; i++) { const x = -5.5 + i * .5; add(sc, new THREE.SphereGeometry(.09, 10, 8), M('#ffe6b0', {emissive: '#ffb850', emissiveIntensity: 2.4}), x, 6.9 + Math.pow(x / 4.5, 2) * .9 - .5, -3.5); }
  const fg = new THREE.Group(); sc.add(fg); const v = vera(); v.position.set(0, 0, 0); v.head.rotation.set(.03, -.06, .09); v.arms[0].rotation.set(-.2, 0, .02); v.arms[1].rotation.set(-.15, 0, .06); fg.add(v);
  const sc2 = M('#1f8a80'); box(v, 1.55, .34, 1.14, sc2, 0, 3.98, .02, .16); box(v, .34, 1.15, .14, sc2, -.2, 3.35, .56).rotation.z = -.14; box(v, .3, .85, .14, sc2, .18, 3.5, .58).rotation.z = .16;
  for (let i = 0; i < 4; i++) add(v, new THREE.CylinderGeometry(.08, .08, .08, 12), M('#8a6a50'), .35, 3.4 - i * .42, .52).rotation.x = Math.PI / 2;
  // пирожок в руке
  box(v, .16, 1.9, .06, M('#d8ccbc'), 0, 2.95, .5);
  for (let i = 0; i < 34; i++) add(sc, new THREE.SphereGeometry(rnd(.012, .04), 8, 6), new THREE.MeshBasicMaterial({color: '#ffd8a0'}), rnd(-4, 4), rnd(1.5, 7.5), rnd(-3, 2));
  cam.position.set(.1, 4.6, 9.4); cam.lookAt(0, 4.4, 0);
  return {sc, cam, fg, blur: 7, sub: ['НЕ СПАЛ?', '#ff9ac8', 1420], tint: ['#e0a8d8', .28]};
};

// ---------- отрисовка: свечение, виньетка, субтитр ----------
window.shot = async (i) => {
  seed = i ? 991 : 7; await document.fonts.load('900 90px Inter');
  const r = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); r.setSize(W, H); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.02;
  const s = (i ? roof : hook)(), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  s.fg.visible = false; r.render(s.sc, s.cam); x.filter = `blur(${s.blur}px)`; x.drawImage(r.domElement, -16, -28, W + 32, H + 56); x.filter = 'none';
  s.fg.visible = true; const bg = s.sc.background, fog = s.sc.fog; s.sc.background = null; s.sc.fog = null; r.setClearColor(0, 0);
  for (const o of s.sc.children) if (o !== s.fg && !o.isLight) o.visible = false; r.render(s.sc, s.cam); x.drawImage(r.domElement, 0, 0);
  const snap = document.createElement('canvas'); snap.width = W; snap.height = H; snap.getContext('2d').drawImage(c, 0, 0);
  x.globalCompositeOperation = 'screen'; for (const [b, al] of [[14, .45], [42, .4]]) { x.filter = `brightness(.62) contrast(2.6) blur(${b}px)`; x.globalAlpha = al; x.drawImage(snap, 0, 0); }
  x.filter = 'none'; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  x.globalCompositeOperation = 'multiply'; x.globalAlpha = s.tint[1]; x.fillStyle = s.tint[0]; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  const v = x.createRadialGradient(W / 2, H * .55, 380, W / 2, H * .52, 1180); v.addColorStop(0, 'rgba(10,0,20,0)'); v.addColorStop(1, 'rgba(10,0,20,.78)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
  const [t, col, y] = s.sub; x.font = '900 82px Inter'; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 18; x.strokeStyle = '#201c28'; x.strokeText(t, W / 2, y); x.fillStyle = col; x.fillText(t, W / 2, y);
  return c.toDataURL('image/jpeg', .93).split(',')[1];
};
