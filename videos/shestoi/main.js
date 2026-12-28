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
const eye = (g, x, y, s, k, side) => {
  g.save(); g.translate(x, y); g.scale(side, 1);
  if (k.lid < .2) { g.strokeStyle = '#2a1620'; g.lineWidth = 14 * s; g.lineCap = 'round'; g.beginPath(); g.arc(0, 26 * s, 60 * s, Math.PI * 1.22, Math.PI * 1.78); g.stroke(); g.restore(); return; }
  const h = 62 * s * k.lid;
  g.beginPath(); g.ellipse(0, 0, 66 * s, h, 0, 0, 7); g.fillStyle = '#fbf6f4'; g.fill(); g.save(); g.clip();
  const gr = g.createLinearGradient(0, -h, 0, h); gr.addColorStop(0, k.top); gr.addColorStop(1, k.bot);
  g.fillStyle = gr; g.beginPath(); g.ellipse(0, 2 * s, 42 * s, 56 * s, 0, 0, 7); g.fill();
  g.fillStyle = '#140a12'; g.beginPath(); g.ellipse(0, 0, 18 * s, 27 * s, 0, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.save(); g.translate(-16 * s * side, -20 * s); g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = (i % 2 ? 6 : 22) * s; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore();
  g.beginPath(); g.arc(17 * s * side, 24 * s, 7 * s, 0, 7); g.fill(); g.restore();
  g.fillStyle = '#24121c'; g.beginPath(); g.moveTo(-74 * s, -h * .45); g.quadraticCurveTo(-10 * s, -h * 1.45, 66 * s, -h * .7);
  if (k.lash) g.lineTo(100 * s, -h * .95), g.lineTo(76 * s, -h * .45), g.lineTo(98 * s, -h * .2), g.lineTo(62 * s, -h * .25);
  else g.lineTo(74 * s, -h * .3); g.quadraticCurveTo(-6 * s, -h * 1.02, -74 * s, -h * .45); g.fill();
  g.strokeStyle = k.lash ? '#a8505c' : '#4a2a2a'; g.lineWidth = 5 * s; g.beginPath(); g.moveTo(-40 * s, h + 4); g.quadraticCurveTo(8 * s, h + 14 * s, 46 * s, h - 6 * s); g.stroke();
  g.restore();
};
const face = (k) => tex(640, 560, (g) => {
  for (const s of [-1, 1]) {
    if (k.blush) { const r = g.createRadialGradient(320 + s * 185, 385, 5, 320 + s * 185, 385, 80); r.addColorStop(0, 'rgba(214,80,86,.65)'); r.addColorStop(1, 'rgba(214,80,86,0)'); g.fillStyle = r; g.fillRect(320 + s * 185 - 90, 300, 180, 170); }
    eye(g, 320 + s * 150, 290, 1.12, k, s);
    g.strokeStyle = k.brow; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(320 + s * 80, 182 + k.frown); g.quadraticCurveTo(320 + s * 155, 160, 320 + s * 220, 184 - k.frown * .5); g.stroke();
  }
  g.strokeStyle = '#4a1c26'; g.lineWidth = 9; g.fillStyle = '#6d2230';
  if (k.mouth === 'open') { g.beginPath(); g.moveTo(278, 430); g.quadraticCurveTo(320, 444, 362, 430); g.quadraticCurveTo(320, 506, 278, 430); g.fill(); g.fillStyle = '#e0727c'; g.beginPath(); g.ellipse(320, 462, 18, 9, 0, 0, 7); g.fill(); }
  else { g.beginPath(); g.moveTo(276, 452); g.quadraticCurveTo(330, 466, 372, 432); g.stroke(); }
});

// ---------- волосы: сужающиеся пряди по кривым ----------
const strand = (p, pts, w, col, hi, centre = V(0, 0, 0)) => {
  const cur = new THREE.CatmullRomCurve3(pts), N = 22, S = 7, pos = [], c = [], idx = [], A = new THREE.Color(col), B = new THREE.Color(hi), tone = rnd(-.05, .05);
  for (let i = 0; i <= N; i++) {
    const t = i / N, q = cur.getPoint(t), tan = cur.getTangent(t), out = q.clone().sub(centre).normalize(), side = tan.clone().cross(out).normalize(), up = side.clone().cross(tan).normalize(); if (up.dot(out) < 0) up.negate();
    const wd = w * (t < .25 ? .6 + t * 1.6 : 1 - Math.pow((t - .25) / .75, 1.7) * .97);
    for (let j = 0; j <= S; j++) {
      const u = j / S * 2 - 1, v = q.clone().addScaledVector(side, u * wd / 2).addScaledVector(up, (1 - u * u) * wd * .2);
      pos.push(v.x, v.y, v.z);
      const shine = Math.max(0, 1 - Math.abs(t - .3) * 5) * .75 + (j % 3 === 1 ? .22 : 0), k = A.clone().lerp(B, Math.min(1, shine)).offsetHSL(0, 0, tone - (t > .8 ? .03 : 0)); c.push(k.r, k.g, k.b);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals();
  return add(p, g, new THREE.MeshStandardMaterial({vertexColors: true, roughness: .45, metalness: .08, side: THREE.DoubleSide}));
};
const onHead = (a, el, r = 1) => V(Math.sin(a) * Math.cos(el) * .7 * r, Math.sin(el) * .66 * r, Math.cos(a) * Math.cos(el) * .66 * r);
const cap = (h, col, hi, fringe, down) => {
  const m = new THREE.MeshStandardMaterial({color: col, roughness: .55, side: THREE.DoubleSide});
  const top = add(h, new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI * .3), m, 0, .02, -.03); top.scale.set(.72, .72, .7);
  const back = add(h, new THREE.SphereGeometry(1, 40, 24, Math.PI * .86, Math.PI * 1.28, 0, down), m, 0, .02, -.06); back.scale.set(.73, .7, .68);
  for (let i = 0; i < fringe; i++) { // чёлка от макушки на лоб
    const x = -.62 + 1.24 * (i + .5) / fringe + rnd(-.04, .04), end = V(x * 1.08 + rnd(-.09, .09), rnd(.08, .22) - Math.abs(x) * .28, .68);
    strand(h, [V(x * .25, .7, -.05), V(x * .7, .66, .4), V(x * .98, .43, .66), end], rnd(.22, .32), col, hi);
  }
};
const hairGirl = (head, col, hi) => {
  const h = new THREE.Group(); h.scale.set(1.12, 1.04, 1.02); head.add(h);
  cap(h, col, hi, 9, Math.PI * .78);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) strand(h, [V(s * .2, .7, -.1 + i * .05), V(s * (.7 + rnd(0, .08)), .42, .3 - i * .14), V(s * (.8 + rnd(0, .14)), -.3, .36 - i * .17), V(s * (.66 + rnd(0, .3)), -1 - rnd(0, .7), .45 - i * .2)], rnd(.24, .34), col, hi);
    strand(h, [V(s * .34, .66, .2), V(s * .66, .2, .66), V(s * .6, -.7, .66), V(s * .5, -1.45, .74), V(s * .66, -1.95, .72)], .26, col, hi);
    strand(h, [V(s * .4, .6, .3), V(s * .74, .1, .62), V(s * .84, -.55, .6), V(s * 1.04, -.95, .5)], .13, col, hi);
  }
  for (let i = 0; i < 16; i++) { const a = Math.PI * (.62 + .76 * i / 15), x = Math.sin(a), z = Math.cos(a); strand(h, [onHead(a, 1.2), V(x * .82, .15, z * .78), V(x * .92, -.8, z * .8), V(x * rnd(.8, 1.15), -1.9 - rnd(0, .5), z * .75 + .1)], .4, col, hi); }
  for (const s of [-1, 1]) strand(h, [V(0, .68, .05), V(s * .1, 1.05, .08), V(s * .36, 1.1, .1), V(s * .46, .93, .14)], .08, col, hi, V(s * .2, .8, 0));
};
const hairBoy = (h, col, hi, up = 0) => {
  cap(h, col, hi, 8, Math.PI * .6);
  for (let i = 0; i < 70; i++) {
    const a = rnd(0, Math.PI * 2), el = rnd(.45, 1.45), r0 = onHead(a, el + .25, 1), front = Math.cos(a) > .5;
    const mid = onHead(a + rnd(-.25, .25), el, 1.2), end = onHead(a + rnd(-.5, .5), el - rnd(.2, .7) + up, front ? 1.16 : rnd(1.25, 1.55));
    if (front && end.y < .34) end.y = .34 + rnd(0, .1);
    strand(h, [r0, mid, end], rnd(.16, .3), col, hi);
  }
};

// ---------- человечек ----------
const guy = ({skin = '#f3c3a4', top, sleeve = top, legs = '#2c3050', shoes = '#1a1820', f, hair, cuff}) => {
  const g = new THREE.Group(), body = M(top), sl = M(sleeve), sk = M(skin, {roughness: .6, emissive: skin, emissiveIntensity: .07});
  box(g, 2, 2, 1, body, 0, 3, 0, .12);
  g.arms = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * 1.52, 3.75, 0); g.add(a); box(a, .96, 1.6, .96, sl, 0, -.6, 0, .14); box(a, 1, .2, 1, M(cuff || sleeve), 0, -1.45, 0, .08); box(a, .9, .42, .9, sk, 0, -1.73, 0, .14); return a; });
  g.legs = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * .51, 2, 0); g.add(a); box(a, .98, 1.7, .98, M(legs), 0, -.85, 0); box(a, 1, .34, 1.1, M(shoes), 0, -1.84, .05, .1); return a; });
  const h = new THREE.Group(); h.position.set(0, 4.62, .02); g.add(h); g.head = h;
  box(h, 1.3, 1.24, 1.16, sk, 0, 0, 0, .34);
  const fc = add(h, new THREE.PlaneGeometry(1.2, 1.05), new THREE.MeshStandardMaterial({map: face(f), transparent: true, roughness: .8, emissiveMap: face(f), emissive: '#ffffff', emissiveIntensity: .12, depthWrite: false}), 0, -.06, .585); fc.castShadow = false;
  hair(h);
  return g;
};
const vera = () => guy({top: '#e9e2d6', cuff: '#cfc4b2', legs: '#30405e', f: {lid: 1, top: '#0e3a44', bot: '#47b8a6', lash: 1, blush: 1, brow: '#8a3c22', frown: 0, mouth: 'open'}, hair: (h) => hairGirl(h, '#b04a22', '#ffb36a')});
const artem = () => guy({top: '#3f5a50', cuff: '#324840', legs: '#262a38', f: {lid: .62, top: '#111a3a', bot: '#5a86d8', blush: 0, brow: '#120c10', frown: 16, mouth: 'smirk'}, hair: (h) => hairBoy(h, '#17131c', '#4a4668')});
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
  const F = V(2.15, 0, -4.2), stone = M('#d8c4c0'), water = M('#58b8d8', {roughness: .12, metalness: .35, emissive: '#1a5a78', emissiveIntensity: .5});
  const rim = add(sc, new THREE.TorusGeometry(3.3, .36, 12, 64), stone, F.x, .75, F.z); rim.rotation.x = -Math.PI / 2;
  add(sc, new THREE.CylinderGeometry(3.3, 3.5, .7, 48, 1, true), stone, F.x, .36, F.z); add(sc, new THREE.CylinderGeometry(3.2, 3.2, .1, 48), water, F.x, .62, F.z);
  const g = grom(); g.position.set(F.x - .2, 2.3, F.z + .3); g.rotation.set(-.5, -.25, 2.25); g.scale.setScalar(.92); sc.add(g);
  g.position.sub(V(0, 3, 0).applyEuler(g.rotation).multiplyScalar(.92)).add(V(.2, 1.2, 0)); bolt(g, 1.3, 0, 3.15, .53);
  const cp = cape('#d8283a'); cp.position.set(0, 2.4, -.62); g.add(cp); g.arms[0].rotation.z = -2.5; g.arms[1].rotation.z = 2.1; g.legs[0].rotation.z = -.4; g.legs[1].rotation.x = -.7;
  const drop = M('#e4faff', {emissive: '#7ac8ee', emissiveIntensity: .7, roughness: .15});
  for (let i = 0; i < 260; i++) { const a = rnd(0, 6.28), r = rnd(.6, 3.8), y = .7 + rnd(0, 3.6) * Math.pow(rnd(), 1.3) * (1.2 - Math.abs(r - 2) * .25); const d = add(sc, new THREE.SphereGeometry(rnd(.04, .15), 8, 6), drop, F.x + Math.cos(a) * r, Math.max(.7, y), F.z + Math.sin(a) * r); d.scale.y = rnd(1.4, 3); d.rotation.z = -Math.cos(a) * .5; }
  for (let i = 0; i < 16; i++) { const s = add(sc, new THREE.CylinderGeometry(.02, .02, rnd(2, 5), 6), new THREE.MeshBasicMaterial({color: '#fff4e0', transparent: true, opacity: .55}), F.x + rnd(-2.4, 2), rnd(6, 11), F.z + rnd(-.8, .8)); s.rotation.z = -.12; }
  // остальные герои в небе
  [['#c83a7a', -7.2, 14.5, -15], ['#2a9a7a', 6.4, 16.5, -17], ['#7a4ac8', .2, 18.5, -20]].forEach(([c, x, y, z], i) => { const q = guy({top: c, legs: c, f: {lid: 1, top: '#222', bot: '#666', brow: '#222', frown: 8, mouth: 'smirk'}, hair: (h) => (i % 2 ? hairGirl : hairBoy)(h, ['#2a1a30', '#f0e0b0', '#d86020'][i], '#fff0c0')}); q.position.set(x, y, z); q.scale.setScalar(.55); q.rotation.set(.55, i - 1, (i - 1) * -.3); q.arms[1].rotation.x = -2.8; const k = cape(c); k.position.set(0, 2.2, -.9); k.rotation.x = .7; q.add(k); sc.add(q); });
  // Артём: фартук, поднятая рука со свечением
  const a = artem(); a.position.set(-2.1, -.15, 4.6); a.rotation.y = .32; sc.add(a);
  const ap = M('#8a5a36'); box(a, 1.5, 1.9, .1, ap, 0, 2.55, .54); box(a, .9, .55, .1, M('#6a4026'), 0, 2.25, .6); for (const s of [-1, 1]) box(a, .2, 1.1, .1, ap, s * .55, 3.55, .53);
  a.head.rotation.set(.04, -.04, -.06); a.arms[1].rotation.set(-.25, 0, 2.85);
  const hand = V(0, -1.95, 0); a.updateMatrixWorld(true); a.arms[1].localToWorld(hand);
  add(sc, new THREE.SphereGeometry(.13, 16, 12), M('#bff4ff', {emissive: '#5ae0ff', emissiveIntensity: 3}), hand.x, hand.y + .75, hand.z);
  const pl = new THREE.PointLight('#5ae0ff', 5, 6); pl.position.copy(hand).add(V(0, 1, .9)); sc.add(pl);
  for (let i = 0; i < 46; i++) add(sc, new THREE.OctahedronGeometry(rnd(.02, .08)), M('#bff4ff', {emissive: '#5ae0ff', emissiveIntensity: 3}), hand.x + rnd(-.9, .9), hand.y + rnd(0, 1.5), hand.z + rnd(0, .8));
  cam.position.set(0, 6.3, 16.6); cam.lookAt(.1, 4.7, 0);
  return {sc, cam, sub: ['УРОНИТЬ', '#fff', 1500], tint: null};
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
  const v = vera(); v.position.set(0, 0, 0); v.head.rotation.set(.03, -.06, .09); v.arms[0].rotation.set(-.2, 0, .02); v.arms[1].rotation.set(-1.05, 0, -.3); sc.add(v);
  const sc2 = M('#1f8a80'); box(v, 1.55, .34, 1.14, sc2, 0, 3.98, .02, .16); box(v, .34, 1.15, .14, sc2, -.2, 3.35, .56).rotation.z = -.14; box(v, .3, .85, .14, sc2, .18, 3.5, .58).rotation.z = .16;
  for (let i = 0; i < 4; i++) add(v, new THREE.CylinderGeometry(.08, .08, .08, 12), M('#8a6a50'), .35, 3.4 - i * .42, .52).rotation.x = Math.PI / 2;
  // пирожок в руке
  const held = new THREE.Group(), hp = V(0, -1.85, 0).applyEuler(v.arms[1].rotation).add(v.arms[1].position); held.position.copy(hp).add(V(-.05, .25, .3)); v.add(held);
  const pie = add(held, new THREE.SphereGeometry(.4, 24, 16), M('#b8661e', {roughness: .8}), 0, .2, .05); pie.scale.set(1.25, .68, .85); box(held, .72, .2, .66, M('#b8a890'), 0, -.04, 0);
  for (let i = 0; i < 34; i++) add(sc, new THREE.SphereGeometry(rnd(.012, .04), 8, 6), new THREE.MeshBasicMaterial({color: '#ffd8a0'}), rnd(-4, 4), rnd(1.5, 7.5), rnd(-3, 2));
  cam.position.set(.1, 4.35, 11.2); cam.lookAt(0, 3.95, 0);
  return {sc, cam, sub: ['НЕ СПАЛ?', '#ff9ac8', 1490], tint: null};
};

// ---------- отрисовка: свечение, виньетка, субтитр ----------
window.shot = async (i) => {
  seed = i ? 991 : 7; await document.fonts.load('900 90px Inter');
  const r = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); r.setSize(W, H); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.02;
  const s = (i ? roof : hook)(); r.render(s.sc, s.cam);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(r.domElement, 0, 0);
  x.globalCompositeOperation = 'screen'; for (const [b, al] of [[14, .45], [42, .4]]) { x.filter = `brightness(.62) contrast(2.6) blur(${b}px)`; x.globalAlpha = al; x.drawImage(r.domElement, 0, 0); }
  x.filter = 'none'; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  const v = x.createRadialGradient(W / 2, H * .55, 420, W / 2, H * .52, 1250); v.addColorStop(0, 'rgba(10,0,20,0)'); v.addColorStop(1, 'rgba(10,0,20,.78)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
  const [t, col, y] = s.sub; x.font = '900 104px Inter'; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 22; x.strokeStyle = '#201c28'; x.strokeText(t, W / 2, y); x.fillStyle = col; x.fillText(t, W / 2, y);
  return c.toDataURL('image/jpeg', .93).split(',')[1];
};
