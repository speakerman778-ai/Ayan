// Ванна-ракета: все детали в локальных координатах (y=0 — дно ванны, нос вверх)
import * as THREE from 'three';
import {V, mat, metal, mesh, sph, cap, cyl, tor, rbox, tube, lathe, group, canvasTex, ovalShell, glassMat, between, INK_THIN, INK, rnd} from './kit.js';
export const A = 1.55, B = 0.88;
const CUT0 = (152 * Math.PI) / 180, CUT1 = (388 * Math.PI) / 180; // спереди (+z) стенка открыта

const enamel = () => canvasTex(512, 512, (c, w, h) => {
  c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(120,130,140,${0.03 + rnd(i) * 0.05})`; c.beginPath(); c.arc(rnd(i + 9) * w, rnd(i + 77) * h, 2 + rnd(i + 5) * 9, 0, 7); c.fill(); }
  for (let i = 0; i < 7; i++) { c.fillStyle = '#5a4a42'; c.beginPath(); c.ellipse(rnd(i + 300) * w, rnd(i + 400) * h, 5 + rnd(i) * 6, 4 + rnd(i + 1) * 4, 1, 0, 7); c.fill(); }
}, [0.35, 0.8]);
const tiles = () => canvasTex(256, 256, (c, w) => {
  c.fillStyle = '#f4f8fb'; c.fillRect(0, 0, w, w);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = ['#29a6c9', '#2fb4d6', '#1f93b8', '#48c6e2'][(i * 3 + j * 5 + ((i * j) % 2)) % 4]; c.fillRect(i * 64 + 4, j * 64 + 4, 56, 56); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(i * 64 + 9, j * 64 + 9, 30, 6); }
}, [1.6, 1.7]);
const brushed = (base) => canvasTex(256, 256, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${rnd(i) > 0.5 ? '255,255,255' : '0,0,0'},.05)`; c.fillRect(0, rnd(i + 3) * h, w, 1 + rnd(i) * 2); } });
const cells = () => canvasTex(256, 256, (c, w) => { c.fillStyle = '#dfe9f5'; c.fillRect(0, 0, w, w); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const g = c.createLinearGradient(i * 64, j * 64, i * 64 + 64, j * 64 + 64); g.addColorStop(0, '#2b62e0'); g.addColorStop(1, '#0c2a86'); c.fillStyle = g; c.fillRect(i * 64 + 3, j * 64 + 3, 58, 58); c.fillStyle = 'rgba(200,225,255,.6)'; c.fillRect(i * 64 + 31, j * 64 + 3, 2, 58); } });

const TUB = [[-0.42, 0], [-0.36, 0.0], [-0.2, 0.06], [-0.09, 0.2], [-0.04, 0.45], [0, 1.02], [0.03, 1.05], [0.1, 1.06], [0.125, 1.1], [0.1, 1.16], [0.03, 1.175], [-0.05, 1.15], [-0.08, 1.08], [-0.13, 0.45], [-0.19, 0.24], [-0.3, 0.13], [-0.42, 0.1]];
const redCut = mat('#e23b2e', {roughness: 0.7});

// вариант «целый / в разрезе»
const cuttable = (prof, m, seg = 72) => {
  const f = mesh(ovalShell(prof, A, B, 0, Math.PI * 2, seg), m), c = mesh(ovalShell(prof, A, B, CUT0, CUT1, seg), m);
  const g = group(f, c); g.userData.cut = (v) => { f.visible = !v; c.visible = v; }; g.userData.cut(false);
  [CUT0, CUT1].forEach((t, i) => { // красная кромка среза
    const s = new THREE.Shape(prof.map((p) => new THREE.Vector2(p[0], p[1]))), q = new THREE.ShapeGeometry(s), p = q.attributes.position;
    for (let k = 0; k < p.count; k++) { const r = p.getX(k), y = p.getY(k), e = i ? 0.004 : -0.004; p.setXYZ(k, Math.cos(t + e) * (A + r), y, Math.sin(t + e) * (B + r)); }
    q.computeVertexNormals(); const rm = redCut.clone(); rm.side = THREE.DoubleSide; c.add(mesh(q, rm, {outline: false, shadow: false}));
  });
  return g;
};
const ellTube = (off, y, r, m, a0 = 0, a1 = Math.PI * 2) => {
  const pts = [], n = 60, full = a1 - a0 > 6.2; for (let i = 0; i < n + (full ? 0 : 1); i++) { const t = a0 + ((a1 - a0) * i) / n; pts.push(V(Math.cos(t) * (A + off), y, Math.sin(t) * (B + off))); }
  return mesh(tube(pts, r, 90, full), m, {outline: INK_THIN});
};
const chrome = metal('#dfe5ec', {roughness: 0.16, metalness: 0.95}), steel = metal('#5f7391', {map: brushed('#ffffff'), roughness: 0.42, metalness: 0.7}), gold = metal('#e8a93a', {roughness: 0.28}), copper = metal('#e0793c', {roughness: 0.3}),
  orange = mat('#ff7a1a', {roughness: 0.5}), red = mat('#e3352b', {roughness: 0.45}), white = mat('#fbf8f0', {roughness: 0.5}), dark = mat('#2b2f3a', {roughness: 0.6}), wood = mat('#b9733c', {roughness: 0.8});

export const makeEngine = () => {
  const g = group(
    mesh(cyl(0.42, 0.42, 0.09, 32), steel, {p: [0, -0.26, 0]}), mesh(cyl(0.2, 0.26, 0.26), gold, {p: [0, -0.42, 0]}), mesh(sph(0.16), copper, {p: [0.31, -0.45, 0.06]}), mesh(sph(0.13), chrome, {p: [-0.3, -0.45, 0.1]}));
  const bell = new THREE.Group(); bell.position.y = -0.55; g.add(bell);
  bell.add(mesh(lathe([[0.17, 0.05], [0.16, -0.06], [0.22, -0.18], [0.32, -0.38], [0.4, -0.6], [0.45, -0.8], [0.4, -0.8], [0.35, -0.6], [0.26, -0.36], [0.12, -0.06]], 40), copper));
  [-0.2, -0.38, -0.58, -0.79].forEach((y, i) => bell.add(mesh(tor([0.235, 0.33, 0.405, 0.46][i], 0.026), gold, {p: [0, y, 0], r: [Math.PI / 2, 0, 0], outline: INK_THIN})));
  [0, 1, 2, 3, 4, 5].forEach((i) => { const a = i * 1.047; bell.add(mesh(tube([V(Math.cos(a) * 0.2, 0.1, Math.sin(a) * 0.2), V(Math.cos(a) * 0.3, -0.12, Math.sin(a) * 0.3), V(Math.cos(a) * 0.33, -0.36, Math.sin(a) * 0.33)], 0.022, 12), i % 2 ? chrome : gold, {outline: INK_THIN})); });
  g.userData.bell = bell; return g;
};
// мультяшное пламя: три вложенных конуса
export const makeFlame = () => {
  const L = (r, l, c, o) => { const m = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [r * 0.85, 0], [r * 1.12, -0.16 * l], [r * 0.95, -0.42 * l], [r * 0.5, -0.75 * l], [0.001, -l]].map((p) => new THREE.Vector2(...p)), 24), new THREE.MeshBasicMaterial({color: c, transparent: true, opacity: o, toneMapped: false, depthWrite: o > 0.9, side: THREE.DoubleSide})); m.userData.skip = true; return m; };
  const a = L(0.46, 3.1, '#ff6a12', 0.82), b = L(0.33, 2.2, '#ffc32b', 0.93), c = L(0.2, 1.35, '#fffbe0', 1); a.renderOrder = 1; b.renderOrder = 2; c.renderOrder = 3;
  const g = group(a, b, c); g.userData.skip = true;
  g.userData.set = (k, t) => { g.visible = k > 0.02; [a, b, c].forEach((m, i) => { const w = 1 + 0.1 * Math.sin(t * (47 + i * 9) + i) + 0.07 * Math.sin(t * 83 + i * 2); m.scale.set(k ** 0.4 * (1 + 0.05 * Math.sin(t * 61 + i)), k * w, k ** 0.4 * (1 + 0.05 * Math.cos(t * 57 + i))); }); };
  return g;
};

export const makeRocket = () => {
  const R = new THREE.Group(), P = {}, cuts = [];
  const reg = (k, g) => { P[k] = g; R.add(g); return g; }, C = (prof, m) => { const g = cuttable(prof, m); cuts.push(g); return g; };
  // ванна
  const enamelM = mat('#ffffff', {roughness: 0.2, map: enamel()});
  const tub = new THREE.Group(); R.add(tub); P.tub = tub; tub.add(C(TUB, enamelM));
  const fl = mesh(cyl(1, 1, 0.1, 48), enamelM, {p: [0, 0.05, 0], s: [A - 0.35, 1, B - 0.35], outline: false}); tub.add(fl, mesh(rbox(0.5, 0.26, 0.6, 0.04), wood, {p: [-0.74, 0.24, 0.02]}));
  // кран
  const tap = group(mesh(cyl(0.05, 0.06, 0.36), chrome, {p: [1.5, 1.33, -0.1]}), mesh(tube([V(1.5, 1.48, -0.1), V(1.42, 1.6, -0.1), V(1.25, 1.58, -0.1), V(1.18, 1.44, -0.1)], 0.05, 16), chrome));
  [-1, 1].forEach((s) => tap.add(mesh(sph(0.075), s < 0 ? mat('#2f7bff') : red, {p: [1.5, 1.27, -0.1 + s * 0.17], s: [1, 0.7, 1]}))); tub.add(tap); P.tap = tap;
  // вода: блок с волнистой поверхностью
  const water = new THREE.Group(); tub.add(water);
  const wm = new THREE.MeshStandardMaterial({color: '#2fb0ff', transparent: true, opacity: 0.5, roughness: 0.06, depthWrite: false}), sm = new THREE.MeshStandardMaterial({color: '#8fe0ff', transparent: true, opacity: 0.72, roughness: 0.05, depthWrite: false});
  const wg = new THREE.CylinderGeometry(1, 0.86, 1, 56, 1, true); const wb = new THREE.Mesh(wg, wm); wb.renderOrder = 4;
  const wtg = new THREE.CircleGeometry(1, 56, 0, 6.2832); const top = new THREE.Mesh(new THREE.RingGeometry(0.001, 1, 56, 10), sm); top.rotation.x = -Math.PI / 2; top.renderOrder = 5; water.add(wb, top);
  const tp = top.geometry.attributes.position, tp0 = tp.array.slice();
  R.userData.water = (lvl, t, amp = 0.02) => {
    water.visible = lvl > 0.03; const y0 = 0.12, h = Math.max(0.02, lvl), s = 0.86; wb.scale.set((A - 0.1) * 0.98, h, (B - 0.1) * 0.98); wb.position.y = y0 + h / 2;
    top.scale.set((A - 0.1) * 0.98, (B - 0.1) * 0.98, 1); top.position.y = y0 + h; for (let i = 0; i < tp.count; i++) { const x = tp0[i * 3], z = tp0[i * 3 + 1]; tp.setZ(i, amp * (Math.sin(x * 6 + t * 5) + Math.cos(z * 7 - t * 4.2))); } tp.needsUpdate = true;
  };
  // ножки чугунные
  const legs = []; const legsG = new THREE.Group(); R.add(legsG); P.legs = legsG;
  [[1.02, 0.42], [-1.02, 0.42], [1.02, -0.42], [-1.02, -0.42]].forEach(([x, z]) => {
    const pist = mesh(cyl(0.05, 0.05, 1), chrome), sl = mesh(cyl(0.085, 0.085, 0.42), steel, {p: [0, -0.08, 0]});
    const foot = group(mesh(lathe([[0, 0.24], [0.1, 0.24], [0.15, 0.14], [0.09, 0], [0.07, -0.1], [0, -0.1]], 18), gold), mesh(sph(0.12), gold, {p: [0, -0.13, 0.03], s: [1, 0.75, 1.15]}), ...[-1, 0, 1].map((k) => mesh(cap(0.034, 0.08), gold, {p: [k * 0.075, -0.16, 0.14], r: [1.3, 0, 0], outline: INK_THIN})));
    foot.rotation.y = Math.atan2(x, z) * 0.6; const g = group(pist, sl, foot); g.position.set(x, 0, z); g.userData = {pist, sl, foot, x, z}; legsG.add(g); legs.push(g);
  });
  R.userData.legs = (e) => legs.forEach((g) => { const {pist, sl, foot, x, z} = g.userData, L = 0.14 + e * 1.75; g.rotation.set(-Math.sign(z) * 0.24 * Math.min(1, e), 0, Math.sign(x) * 0.24 * Math.min(1, e)); foot.position.y = -L; pist.visible = sl.visible = e > 0.02; pist.scale.y = L; pist.position.y = -L / 2; });
  // двигатель
  const eng = reg('engine', makeEngine()); const flame = makeFlame(); eng.userData.bell.add(flame); flame.position.y = -0.76;
  // пусковая кнопка на бортике
  const btn = group(mesh(rbox(0.34, 0.14, 0.26, 0.04), mat('#ffd21c'), {p: [0, 0.07, 0]}), mesh(cyl(0.085, 0.085, 0.09), red, {p: [0, 0.17, 0]})); btn.position.set(-1.12, 1.17, 0.6); btn.rotation.y = -0.6; btn.scale.setScalar(0.85); R.add(btn); P.button = btn;
  // 1 рама
  const frame = new THREE.Group(); frame.add(C([[-0.12, -0.02], [0.02, -0.02], [0.05, 0.0], [0.05, 0.2], [0.02, 0.22], [-0.06, 0.22], [-0.09, 0.05]], steel));
  [-0.4, 0.4].forEach((z) => frame.add(mesh(rbox(2.5, 0.12, 0.13, 0.02), steel, {p: [0, -0.1, z]}))); [-0.85, 0, 0.85].forEach((x) => frame.add(mesh(rbox(0.14, 0.13, 1.3, 0.02), orange, {p: [x, -0.12, 0]})));
  [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([a, b]) => { const s = mesh(cyl(0.05, 0.05, 1, 12), orange); between(s, V(a * 0.95, -0.12, b * 0.45), V(a * 0.3, -0.36, b * 0.22)); frame.add(s); });
  frame.add(mesh(cyl(0.48, 0.48, 0.08, 32), orange, {p: [0, -0.24, 0]})); for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283; if (Math.abs(a - 1.57) < 0.9) continue; frame.add(mesh(sph(0.03, 8), gold, {p: [Math.cos(a) * (A + 0.05), 0.1, Math.sin(a) * (B + 0.05)], outline: false})); } reg('frame', frame);
  // 2 обтекатель
  const H = 1.95, f = (h) => Math.sqrt(Math.max(0, 1 - Math.pow(h, 2.1))), dome = new THREE.Group(), pr = []; for (let i = 0; i <= 26; i++) { const h = (i / 26) * 0.86; pr.push(new THREE.Vector2(f(h), h * H)); }
  const glass = mesh(new THREE.LatheGeometry(pr, 56), glassMat(), {outline: false, shadow: false, s: [A + 0.03, 1, B + 0.03]}); glass.renderOrder = 8; dome.add(glass);
  const np = []; for (let i = 0; i <= 8; i++) { const h = 0.84 + (i / 8) * 0.16; np.push([Math.max(0.0, f(h)) * 1.03, h * H]); } const nose = mesh(lathe(np, 40), red, {s: [A + 0.03, 1, B + 0.03]}); dome.add(nose, mesh(sph(0.07), gold, {p: [0, H + 0.03, 0]}));
  dome.add(C([[-0.06, 0], [0.09, 0], [0.09, 0.09], [-0.06, 0.09]], orange));
  [0.0, Math.PI].forEach((a) => { const p = []; for (let i = 0; i <= 14; i++) { const h = (i / 14) * 0.86; p.push(V(Math.cos(a) * f(h) * (A + 0.05), h * H, Math.sin(a) * f(h) * (B + 0.05))); } dome.add(mesh(tube(p, 0.035, 24), orange, {outline: INK_THIN})); });
  const hinge = new THREE.Group(); hinge.position.set(-A - 0.05, 1.19, 0); dome.position.x = A + 0.05; hinge.add(dome); reg('dome', hinge);
  // 3 стабилизаторы
  const fins = new THREE.Group(), fs = new THREE.Shape(); fs.moveTo(0, 0.75); fs.lineTo(0.42, 0.25); fs.lineTo(0.95, -0.75); fs.lineTo(0.9, -1.0); fs.lineTo(0.5, -0.8); fs.lineTo(0, -0.35); const fg = new THREE.ExtrudeGeometry(fs, {depth: 0.07, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1});
  const st = new THREE.Shape(); st.moveTo(0.46, 0.2); st.lineTo(0.66, -0.18); st.lineTo(0.66, -0.7); st.lineTo(0.5, -0.66); const sg = new THREE.ExtrudeGeometry(st, {depth: 0.1, bevelEnabled: false});
  const finList = [0.62, Math.PI - 0.62, -0.62, Math.PI + 0.62].map((a) => { const g = group(mesh(fg, red), mesh(sg, white, {p: [0, 0, -0.015], outline: false})); g.position.set(Math.cos(a) * (A - 0.02), 0.25, Math.sin(a) * (B - 0.02)); g.rotation.y = -Math.atan2(Math.sin(a) * 1.15, Math.cos(a)); fins.add(g); return g; }); reg('fins', fins); R.userData.fins = finList;
  // 4 ступень
  const stage = new THREE.Group(), sb = mat('#ffffff', {roughness: 0.45, map: canvasTex(1024, 512, (c, w, h) => { c.fillStyle = '#fbf8f0'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f7bff'; c.fillRect(0, 60, w, 54); c.fillRect(0, h - 90, w, 54); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#17181f' : '#ffd21c'; c.fillRect(i * 64, 190, 64, 36); } c.strokeStyle = 'rgba(40,40,60,.35)'; c.lineWidth = 3; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, h); c.stroke(); } c.fillStyle = '#17181f'; c.font = '900 74px Inter'; c.textAlign = 'center'; [0, 512, 1024].forEach((x) => c.fillText('СТУПЕНЬ', x, 335)); })});
  stage.add(mesh(cyl(0.98, 0.98, 2.4, 48), sb, {p: [0, -1.95, 0]}), mesh(lathe([[0.6, 0], [0.66, 0], [1.0, -0.36], [1.02, -0.46], [0.95, -0.46]], 48), orange, {p: [0, -0.32, 0]}), mesh(tor(0.99, 0.05), steel, {p: [0, -3.13, 0], r: [Math.PI / 2, 0, 0]}), mesh(tor(0.99, 0.04), steel, {p: [0, -0.8, 0], r: [Math.PI / 2, 0, 0]}));
  const sf = [-0.45, 0.45].map((x) => { const e = makeEngine(); e.scale.setScalar(0.72); e.position.set(x, -2.98, 0); stage.add(e); const q = makeFlame(); q.position.y = -0.76; e.userData.bell.add(q); return q; });
  reg('stage', stage);
  // 5 пробка и кислород
  const plug = group(mesh(cyl(0.17, 0.13, 0.12), mat('#22242c'), {p: [0, 0.03, 0]}), mesh(tor(0.05, 0.016, 20), chrome, {p: [0, 0.13, 0]}), mesh(tor(0.2, 0.03), red, {p: [0, 0, 0], r: [Math.PI / 2, 0, 0], outline: INK_THIN})); plug.position.set(0.72, 0.14, 0.12); reg('plug', plug);
  const drain = mesh(tor(0.16, 0.025), chrome, {p: [0.72, 0.13, 0.12], r: [Math.PI / 2, 0, 0], outline: false}); tub.add(drain, mesh(cyl(0.15, 0.15, 0.02), mat('#0a0a10'), {p: [0.72, 0.11, 0.12], outline: false}));
  const o2 = new THREE.Group(), blue = mat('#2f7bff', {roughness: 0.3}); [0.18, 0.5].forEach((x, i) => o2.add(mesh(cap(0.145, 0.72, 20), blue, {p: [x, 1.32, -0.55]}), mesh(cyl(0.05, 0.05, 0.12), chrome, {p: [x, 1.86, -0.55]}), mesh(sph(0.06, 12), red, {p: [x, 1.94, -0.55]}), mesh(cyl(0.152, 0.152, 0.1), white, {p: [x, 1.42, -0.55], outline: false})));
  [1.12, 1.6].forEach((y) => o2.add(mesh(rbox(0.72, 0.07, 0.06, 0.02), steel, {p: [0.34, y, -0.42]}))); o2.add(mesh(cyl(0.11, 0.11, 0.06), white, {p: [0.34, 1.9, -0.48], r: [Math.PI / 2, 0, 0]}), mesh(tube([V(0.34, 1.86, -0.5), V(0.1, 2.05, -0.45), V(-0.2, 1.85, -0.35), V(-0.45, 1.5, -0.15)], 0.03, 24), orange, {outline: INK_THIN})); reg('o2', o2);
  // 6 насос, бак, ремень
  const tank = new THREE.Group(); tank.add(mesh(rbox(0.36, 0.3, 0.34, 0.05), orange, {p: [1.02, 1.0, 0.1]}), mesh(cyl(0.1, 0.1, 0.04), dark, {p: [1.02, 1.0, 0.28], r: [Math.PI / 2, 0, 0]}), mesh(cyl(0.21, 0.21, 0.06), steel, {p: [1.02, 1.18, 0.1]}), mesh(cyl(0.21, 0.21, 0.06), steel, {p: [1.02, 1.9, 0.1]}), mesh(cyl(0.18, 0.18, 0.68), glassMat('#d6f3ff', 0.12, 0.7), {p: [1.02, 1.54, 0.1], outline: false, shadow: false}), mesh(tube([V(0.86, 1.02, 0.1), V(0.62, 1.2, 0.2), V(0.6, 1.5, 0.22)], 0.05, 16), dark, {outline: INK_THIN}), mesh(cyl(0.13, 0.05, 0.14), dark, {p: [0.6, 1.55, 0.22]}));
  const fill = mesh(new THREE.CylinderGeometry(0.16, 0.16, 1, 24), mat('#2fb0ff', {roughness: 0.1}), {outline: false}); tank.add(fill); R.userData.tank = (k) => { fill.visible = k > 0.01; fill.scale.y = 0.64 * k; fill.position.set(1.02, 1.21 + 0.32 * k, 0.1); }; reg('tank', tank);
  const belt = new THREE.Group(); const bm = mat('#ffd21c', {roughness: 0.6}); belt.add(mesh(tor(0.265, 0.05, 40, 8), bm, {r: [Math.PI / 2, 0, 0], s: [1, 1, 1.7]}), mesh(rbox(0.2, 0.19, 0.07, 0.02), dark, {p: [0, 0, 0.31]}), mesh(rbox(0.1, 0.09, 0.05, 0.02), red, {p: [0, 0, 0.345], outline: INK_THIN})); [-1, 1].forEach((s) => belt.add(mesh(rbox(0.05, 0.62, 0.12, 0.02), bm, {p: [s * 0.33, -0.27, -0.05], r: [0, 0, s * 0.12]}))); reg('belt', belt);
  // 7 охлаждение
  const cool = new THREE.Group(), cc = ['#ff4a2a', '#ff8a2a', '#5fc0ff', '#2f7bff']; const cFull = new THREE.Group(), cCut = new THREE.Group(); [0.92, 0.72, 0.52, 0.32].forEach((y, i) => { const m = metal(cc[i], {metalness: 0.4}); cFull.add(ellTube(0.05 - i * 0.012, y, 0.042, m)); cCut.add(ellTube(0.05 - i * 0.012, y, 0.042, m, CUT0, CUT1)); }); const cg = group(cFull, cCut); cg.userData.cut = (v) => { cFull.visible = !v; cCut.visible = v; }; cg.userData.cut(false); cuts.push(cg); cool.add(cg); reg('coil', cool);
  const rad = new THREE.Group(); [-1, 1].forEach((s) => { const g = new THREE.Group(); g.position.set(s * 1.15, 0.65, -0.72); g.rotation.y = s * 0.62; g.add(mesh(rbox(1.5, 1.0, 0.06, 0.03), white, {p: [s * 0.9, 0.15, 0]})); for (let i = 0; i < 7; i++) g.add(mesh(rbox(0.05, 0.92, 0.12, 0.015), i % 2 ? white : red, {p: [s * (0.28 + i * 0.21), 0.15, 0.03], outline: INK_THIN})); g.add(mesh(cyl(0.045, 0.045, 0.4, 12), copper, {p: [0, 0.15, 0], r: [0, 0, 1.57]})); rad.add(g); }); reg('rad', rad);
  // 8 солнечные панели, лампа, чайник
  const sol = new THREE.Group(), cm = mat('#ffffff', {roughness: 0.22, metalness: 0.25, map: cells()}), wings = []; [-1, 1].forEach((s) => { let par = new THREE.Group(); par.position.set(s * (A + 0.1), 0.85, 0.05); sol.add(par); par.add(mesh(cyl(0.05, 0.05, 0.36, 12), chrome, {p: [s * 0.14, 0, 0], r: [0, 0, 1.57]})); let at = 0.32; for (let i = 0; i < 3; i++) { const h = new THREE.Group(); h.position.x = s * at; par.add(h); const pn = group(mesh(rbox(0.86, 1.25, 0.05, 0.02), gold, {p: [s * 0.44, 0, 0]}), mesh(new THREE.PlaneGeometry(0.76, 1.14), cm, {p: [s * 0.44, 0, 0.032], outline: false})); pn.children[1].material = cm; h.add(pn); wings.push([h, s, i]); par = h; at = 0.89; } });
  R.userData.unfold = (k) => wings.forEach(([h, s, i]) => { h.rotation.y = (1 - k) * (i === 0 ? -1.45 * s : (i % 2 ? 2.95 : -2.95) * s); }); reg('solar', sol);
  const lamp = new THREE.Group(); lamp.position.set(0.0, 1.43, 0); const bulbM = new THREE.MeshBasicMaterial({color: '#fff1a8', toneMapped: false}); lamp.add(mesh(cyl(0.012, 0.012, 0.3, 6), dark, {p: [0, 0.12, 0], outline: false}), mesh(new THREE.ConeGeometry(0.17, 0.14, 20, 1, true), red, {p: [0, -0.02, 0]}), mesh(sph(0.08), bulbM, {p: [0, -0.1, 0], outline: INK_THIN})); red.side = THREE.DoubleSide; R.userData.bulb = bulbM; P.lamp = lamp; dome.add(lamp);
  const ket = new THREE.Group(); const km = mat('#e3352b', {roughness: 0.2}); ket.position.set(0.55, 1.2, 0.72); ket.add(mesh(rbox(0.5, 0.05, 0.36, 0.02), wood, {p: [0, 0.0, 0]}), mesh(lathe([[0, 0], [0.17, 0], [0.19, 0.08], [0.15, 0.24], [0.06, 0.3], [0, 0.31]], 28), km, {p: [0, 0.04, 0]}), mesh(sph(0.035, 10), dark, {p: [0, 0.37, 0]}), mesh(tube([V(0.15, 0.12, 0), V(0.26, 0.17, 0), V(0.3, 0.29, 0)], 0.035, 12), km, {outline: INK_THIN}), mesh(tube([V(-0.15, 0.2, 0), V(-0.12, 0.44, 0), V(0.12, 0.44, 0), V(0.15, 0.2, 0)], 0.022, 20), dark, {outline: INK_THIN}), ...[[-0.06, 0.16], [0.05, 0.13]].map(([x, y]) => mesh(sph(0.03, 8), white, {p: [x, y + 0.02, 0.175], outline: false}))); reg('kettle', ket);
  // 9 противометеоритный экран — кафель
  const sh = new THREE.Group(); sh.add(C([[0.2, 0.28], [0.25, 0.28], [0.27, 0.6], [0.27, 1.04], [0.22, 1.04], [0.22, 0.6]], mat('#ffffff', {roughness: 0.25, map: tiles()})), ellTubeCut(0.25, 1.05, 0.035, orange, cuts), ellTubeCut(0.23, 0.27, 0.035, orange, cuts)); reg('shield', sh);
  // парашют (бесполезный)
  const par = new THREE.Group(), pg = new THREE.SphereGeometry(1.1, 16, 8, 0, 6.2832, 0, 1.25), pc = canvasTex(256, 32, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff' : '#ff4a2a'; c.fillRect(i * 32, 0, 32, h); } }), pm = mat('#fff', {map: pc, side: THREE.DoubleSide, roughness: 0.8}); const canopy = mesh(pg, pm); par.add(canopy); const lines = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(48), 3)), new THREE.LineBasicMaterial({color: '#fff'})); lines.userData.skip = true; lines.frustumCulled = false; par.add(lines); par.userData = {canopy, lines}; reg('chute', par);
  R.userData.P = P; R.userData.cut = (v) => cuts.forEach((c) => c.userData.cut(v)); R.userData.flame = flame; R.userData.sflames = sf; R.userData.enamel = enamelM; R.userData.hinge = hinge; R.userData.button = btn; R.userData.bell = eng.userData.bell;
  return R;
};
function ellTubeCut(off, y, r, m, cuts) { const a = ellTube(off, y, r, m), b = ellTube(off, y, r, m, CUT0, CUT1), g = group(a, b); g.userData.cut = (v) => { a.visible = !v; b.visible = v; }; g.userData.cut(false); cuts.push(g); return g; }
