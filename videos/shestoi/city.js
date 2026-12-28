// Общие предметы города: лавки, мостовая, фонари, лавочки, зелень, гирлянды
import {THREE, V, M, glow, rnd, pick, tex, speck, add, box, cyl, ball, plane, group, point} from './lib.js';

const tm = (t, o = {}) => new THREE.MeshStandardMaterial({map: t, roughness: .85, ...o});
export const sky = (stops, {stars, clouds = 'rgba(255,170,150,.2)', moon, puffs} = {}) => tex(540, 960, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < (puffs ? 0 : 90); i++) { const x = rnd(0, w), y = rnd(0, h * .55), r = rnd(14, 70), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, clouds); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.save(); g.translate(x, y); g.scale(2.6, .6); g.translate(-x, -y); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
  if (puffs) for (const [cx, cy, s] of [[70, 120, 1.1], [420, 70, .9], [250, 290, .7], [500, 330, .8], [40, 420, .9], [330, 460, .6]]) for (let i = 0; i < 34; i++) { const x = cx + rnd(-70, 70) * s, y = cy + rnd(-14, 12) * s - (rnd() < .5 ? rnd(0, 22) * s : 0), r = rnd(12, 30) * s, q = g.createRadialGradient(x, y - r * .3, r * .2, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(.7, 'rgba(244,248,255,.6)'); q.addColorStop(1, 'rgba(230,240,255,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  if (stars) for (let i = 0; i < 320; i++) { g.fillStyle = `rgba(255,255,255,${rnd(.2, .9)})`; g.fillRect(rnd(0, w), rnd(0, h * .6), 2, 2); }
  if (moon) { const [mx, my] = moon, q = g.createRadialGradient(mx, my, 20, mx, my, 90); q.addColorStop(0, 'rgba(210,220,255,.55)'); q.addColorStop(1, 'rgba(210,220,255,0)'); g.fillStyle = q; g.fillRect(mx - 90, my - 90, 180, 180); g.fillStyle = '#f2f4ff'; g.beginPath(); g.arc(mx, my, 26, 0, 7); g.fill(); g.fillStyle = 'rgba(160,170,210,.5)'; for (const [a, b, r] of [[-8, -6, 7], [9, 5, 5], [-3, 12, 4]]) { g.beginPath(); g.arc(mx + a, my + b, r, 0, 7); g.fill(); } }
});
export const cobble = (a, b, rep) => tm(tex(512, 512, (g, w) => { g.fillStyle = a; g.fillRect(0, 0, w, w); const s = 64; for (let j = 0; j < 8; j++) for (let i = -1; i < 8; i++) { const x = i * s + (j % 2) * 32, y = j * s; g.fillStyle = pick(b); g.beginPath(); g.roundRect(x + 3, y + 3, s - 6, s - 6, 14); g.fill(); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + 10, y + 6, s - 22, 5); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x + 8, y + s - 14, s - 18, 6); } speck(g, w, w, 2600); }, rep), {roughness: .9});
export const grain = (c, rep, n = 7000) => tm(tex(512, 512, (g, w) => { g.fillStyle = c; g.fillRect(0, 0, w, w); speck(g, w, w, n, .2, 3); }, rep), {roughness: .93});
export const floor = (sc, mat, w = 160, d = 160, y = 0, z = 0) => { const p = plane(sc, w, d, mat, 0, y, z); p.rotation.x = -Math.PI / 2; return p; };

const tiles = (c) => tm(tex(256, 256, (g) => { g.fillStyle = c; g.fillRect(0, 0, 256, 256); for (let j = 0; j < 8; j++) for (let i = -1; i < 9; i++) { const x = i * 32 + (j % 2) * 16, y = j * 32; g.fillStyle = `rgba(${rnd() < .5 ? '0,0,0' : '255,220,200'},${rnd(0, .16)})`; g.beginPath(); g.roundRect(x, y, 30, 34, [0, 0, 14, 14]); g.fill(); g.strokeStyle = 'rgba(20,0,0,.45)'; g.lineWidth = 3; g.stroke(); } }, [3, 2]));
const plaster = (c) => tm(tex(256, 256, (g) => { g.fillStyle = c; g.fillRect(0, 0, 256, 256); speck(g, 256, 256, 1600, .09, 3); const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, 'rgba(60,20,30,.18)'); q.addColorStop(.25, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(60,20,30,.2)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }));
export const signTex = (t, bg, fg = '#fff6e0', w = 1024, h = 192) => tex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); speck(g, w, h, 900, .08, 4); g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = h * .6; do { g.font = `900 ${s -= 4}px Inter`; } while (g.measureText(t).width > w - 80); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowOffsetY = 6; g.fillText(t, w / 2, h / 2 + 4); });
export const signBoard = (p, w, h, t, bg, x, y, z, lit = .3) => { const m = signTex(t, bg, '#fff6e0', 1024, Math.round(1024 * h / w)); box(p, w + .2, h + .2, .24, M('#2e1618'), x, y, z); return plane(p, w, h, tm(m, {emissiveMap: m, emissive: '#fff', emissiveIntensity: lit}), x, y, z + .14); };

const goods = (g, kind, x, y, z) => {
  const c = pick(['#d8486a', '#3a8aa8', '#eab03a', '#5aa060', '#8a5ac0', '#e86a38']);
  if (kind === 0) { const l = ball(g, .2, M(pick(['#c88a48', '#b8743a', '#dca45c'])), x, y + .14, z, 10); l.scale.set(1.5, .75, .9); }
  else if (kind === 1) { cyl(g, .12, .15, .34, M(c, {roughness: .3}), x, y + .17, z, 10); cyl(g, .07, .07, .1, M('#f0e6d0'), x, y + .38, z, 8); }
  else if (kind === 2) for (let i = 0; i < 3; i++) box(g, .11, rnd(.36, .55), .26, M(pick(['#c0305a', '#2a6a8a', '#d89a30', '#4a8a50', '#e8dcc0'])), x - .14 + i * .13, y + .23, z, .01);
  else { cyl(g, .13, .1, .2, M('#b85a3a'), x, y + .1, z, 10); for (let i = 0; i < 6; i++) add(g, new THREE.IcosahedronGeometry(.09, 0), M(i < 3 ? c : '#4a8a4a'), x + rnd(-.14, .14), y + .26 + rnd(0, .16), z + rnd(-.08, .08)); }
};
// лавка: первый этаж с витриной, верх с фахверком, черепичный фронтон
export const shop = (p, {x, z, ry = 0, w = 8, floors = 2, wall = '#e3c39c', roof = '#7a2c28', awn = '#c0355a', name = 'ПЕКАРНЯ', kind = 0, lit = .4, evening = true}) => {
  const g = group(p, x, 0, z, ry), tb = M('#43201e', {roughness: .7}), stone = M('#8a6a68'), pl = plaster(wall), H1 = 6.6, Hf = 3.2, top = H1 + floors * Hf;
  box(g, w, top, 3, pl, 0, top / 2, -1.6);
  box(g, w + .2, .7, .5, stone, 0, .35, -.1);
  // витрина
  box(g, w * .58, 3.9, .16, tb, -w * .14, 2.75, -.08);
  plane(g, w * .58 - .3, 3.6, M('#ffd094', {emissive: '#e89648', emissiveIntensity: evening ? .75 : .15}), -w * .14, 2.75, .02);
  for (let r = 0; r < 3; r++) { const y = 1.15 + r * 1.15; box(g, w * .56, .1, .45, M('#8a5236'), -w * .14, y, .2); for (let i = -w * .4; i < w * .12; i += .48) goods(g, kind, i, y + .05, .22); }
  for (const i of [-1, 0, 1]) box(g, .1, 3.8, .1, tb, -w * .14 + i * w * .19, 2.75, .48);
  box(g, w * .6, .22, .75, M('#e8d2b0'), -w * .14, .8, .12);
  // дверь
  box(g, w * .22, 4.6, .2, tb, w * .33, 2.3, -.02); box(g, w * .18, 4.3, .14, M(awn, {roughness: .55}), w * .33, 2.18, .08);
  for (const y of [1.2, 2.3]) box(g, w * .13, .8, .06, M('#2e1618'), w * .33, y, .15, .02);
  box(g, w * .12, 1.1, .06, M('#ffd894', {emissive: '#ffae50', emissiveIntensity: evening ? 1 : .2}), w * .33, 3.5, .15, .02); ball(g, .09, M('#f0c058', {metalness: .8, roughness: .25}), w * .28, 2.2, .24, 8);
  // маркиза с фестонами
  const n = 11, aw = w * .96;
  for (let i = 0; i < n; i++) { const m = M(i % 2 ? '#f4e6ce' : awn), bx = -aw / 2 + (i + .5) * aw / n; const s = box(g, aw / n, .12, 1.5, m, bx, 5.06, .55, .02); s.rotation.x = .4; const d = cyl(g, aw / n / 2, aw / n / 2, .08, m, bx, 4.74, 1.23, 14); d.rotation.x = Math.PI / 2; d.scale.z = .8; }
  signBoard(g, w * .82, 1.05, name, awn, 0, 6.15, .06, evening ? .35 : .12);
  // фахверк и окна
  for (let f = 0; f <= floors; f++) box(g, w + .1, .24, .2, tb, 0, H1 + .2 + f * Hf, -.05, .03);
  for (let f = 0; f < floors; f++) {
    const y = H1 + .2 + f * Hf + Hf / 2;
    for (const i of [-.5, -.17, .17, .5]) box(g, .2, Hf, .16, tb, i * (w - .2), y, -.06, .02);
    for (const i of [-.335, .335]) for (const s of [-1, 1]) box(g, .14, Math.hypot(Hf, w * .33) * .93, .1, tb, i * w, y, -.09, .02).rotation.z = s * Math.atan2(w * .33, Hf);
    for (const wx of [-.335, 0, .335].map((v) => v * w)) {
      box(g, 1.5, 2, .16, M('#f2e4c8'), wx, y, .02);
      plane(g, 1.26, 1.76, rnd() < lit ? M('#ffd28a', {emissive: '#ffae50', emissiveIntensity: evening ? 1.15 : .25}) : M(evening ? '#4a3a6a' : '#7aa8c8', {roughness: .18, metalness: .5}), wx, y, .11);
      box(g, .08, 1.76, .05, tb, wx, y, .14, .01); box(g, 1.26, .07, .05, tb, wx, y + .2, .14, .01);
      for (const s of [-1, 1]) box(g, .2, 1.2, .06, M('#fbeede'), wx + s * .5, y - .2, .13, .03);
      box(g, 1.7, .14, .42, M('#e6cfae'), wx, y - 1.06, .18, .02);
      if (rnd() < .6) { box(g, 1.4, .3, .3, M('#8a4a32'), wx, y - .88, .34); for (let k = 0; k < 9; k++) add(g, new THREE.IcosahedronGeometry(rnd(.11, .2), 0), M(pick(['#d8486a', '#f0a030', '#5a9a50', '#4a8448'])), wx - .6 + k * .15, y - .66 + rnd(-.08, .12), .38); }
    }
  }
  // крыша-фронтон, труба
  const rm = tiles(roof), half = w / 2 + .5, rise = 2.6, len = Math.hypot(half, rise), a = Math.atan2(rise, half);
  const tri = new THREE.Shape(); tri.moveTo(-w / 2, 0); tri.lineTo(w / 2, 0); tri.lineTo(0, rise - .2); add(g, new THREE.ExtrudeGeometry(tri, {depth: .3, bevelEnabled: false}), pl, 0, top, -.4);
  for (const s of [-1, 1]) { const q = group(g, s * half / 2, top + rise / 2, -1.3); q.rotation.z = -s * a; box(q, len, .3, 3.4, rm, 0, 0, 0, .05); box(q, len, .26, .24, tb, 0, -.02, 1.76, .03); }
  box(g, .2, rise, .12, tb, 0, top + rise / 2 - .2, -.02, .02); cyl(g, .45, .45, .1, M('#ffd28a', {emissive: '#ffae50', emissiveIntensity: evening ? 1 : .2}), 0, top + .85, -.02).rotation.x = Math.PI / 2;
  box(g, .8, 2, .8, M('#8a3c34'), w * .28, top + rise * .8, -1.6); box(g, 1, .25, 1, M('#4a2420'), w * .28, top + rise * .8 + 1, -1.6);
  // фонарь-кронштейн и вывеска-флажок
  box(g, .1, .1, .9, tb, -w * .47, 4.4, .4, .01); box(g, .42, .55, .42, M('#ffe0a0', {emissive: '#ffb050', emissiveIntensity: evening ? 1.8 : .2}), -w * .47, 4, .8, .08); box(g, .56, .12, .56, tb, -w * .47, 4.33, .8, .02);
  return g;
};
export const lamp = (p, x, z, on = 1) => { const g = group(p, x, 0, z), m = M('#2a1c28', {metalness: .4, roughness: .5}); cyl(g, .28, .36, .5, m, 0, .25, 0, 12); cyl(g, .09, .13, 6.2, m, 0, 3.3, 0, 10); box(g, 1.3, .1, .1, m, 0, 5.9, 0, .02); for (const s of [-1, 1]) { box(g, .44, .55, .44, M('#fff0c0', {emissive: '#ffc060', emissiveIntensity: 2.2 * on}), s * .62, 5.45, 0, .1); box(g, .6, .14, .6, m, s * .62, 5.8, 0, .03); } ball(g, .18, m, 0, 6.5, 0, 10); };
export const bench = (p, x, z, ry = 0) => { const g = group(p, x, 0, z, ry), wd = M('#a8673c', {roughness: .6}), ir = M('#2c2430', {metalness: .5, roughness: .45}); for (let i = 0; i < 3; i++) { box(g, 3.2, .12, .34, wd, 0, 1, -.36 + i * .38, .04); box(g, 3.2, .3, .1, wd, 0, 1.4 + i * .38, -.62 - i * .05, .03); } for (const s of [-1.45, 1.45]) { box(g, .16, 1, .16, ir, s, .5, .35, .03); box(g, .16, 2.3, .16, ir, s, 1.15, -.62, .03); box(g, .16, .14, 1.2, ir, s, 1.55, -.1, .05); } return g; };
export const foliage = (p, x, y, z, r, n, cols = ['#3c7a44', '#4f9450', '#2e6038'], s = .28) => { const geo = new THREE.IcosahedronGeometry(s, 0); for (const c of cols) { const im = new THREE.InstancedMesh(geo, M(c, {roughness: .9, flatShading: true}), n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), b = Math.acos(rnd(-1, 1)), q = r * Math.cbrt(rnd(.3, 1)); o.position.set(x + Math.sin(b) * Math.cos(a) * q, y + Math.cos(b) * q * .75, z + Math.sin(b) * Math.sin(a) * q); o.rotation.set(rnd(0, 3), rnd(0, 3), 0); o.scale.set(1, rnd(.4, .8), rnd(.7, 1.2)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.castShadow = im.receiveShadow = true; p.add(im); } };
export const tree = (p, x, z, s = 1) => { const g = group(p, x, 0, z); g.scale.setScalar(s); cyl(g, .28, .46, 4.4, M('#5a3426'), 0, 2.2, 0, 8); for (const [a, b] of [[-.7, .8], [.8, -.6]]) cyl(g, .12, .2, 2.2, M('#5a3426'), a, 4.6, 0, 6).rotation.z = b; foliage(g, 0, 6.2, 0, 2.3, 110); };
export const planter = (p, x, z, flower = '#e8486a') => { const g = group(p, x, 0, z); box(g, 1.5, .9, 1.1, M('#a8583c'), 0, .45, 0, .1); box(g, 1.64, .2, 1.24, M('#c8745a'), 0, .95, 0, .06); foliage(g, 0, 1.35, 0, .7, 26, ['#3c7a44', '#57a052'], .2); foliage(g, 0, 1.6, 0, .65, 9, [flower], .13); };
export const litter = (p, n, xr, zr, cols = ['#d8483a', '#eab03a', '#c8703a'], y = .03) => { const geo = new THREE.CircleGeometry(.14, 5); for (const c of cols) { const im = new THREE.InstancedMesh(geo, M(c, {side: THREE.DoubleSide}), n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { o.position.set(rnd(...xr), y + rnd(0, .02), rnd(...zr)); o.rotation.set(-Math.PI / 2 + rnd(-.15, .15), 0, rnd(0, 6)); o.scale.set(rnd(.5, 1.2), rnd(.3, .8), 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.receiveShadow = true; p.add(im); } };
const rope = (p, a, b, sag, fn, n) => { const pts = []; for (let i = 0; i <= n; i++) { const t = i / n, v = a.clone().lerp(b, t); v.y -= Math.sin(t * Math.PI) * sag; pts.push(v); if (i && i < n) fn(v, i); } add(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .025, 5), M('#2a1c28')); };
const FL = ['#e8486a', '#ffd23a', '#48b8c8', '#f4f0e0', '#8a6ad0', '#5ab060'];
export const flags = (p, a, b, sag = 1, n = 22, e = .25) => rope(p, a, b, sag, (v, i) => { const s = new THREE.Shape(); s.moveTo(-.26, 0); s.lineTo(.26, 0); s.lineTo(0, -.58); add(p, new THREE.ShapeGeometry(s), M(FL[i % FL.length], {side: THREE.DoubleSide, emissive: FL[i % FL.length], emissiveIntensity: e}), v.x, v.y, v.z).rotation.y = rnd(-.4, .4); }, n);
export const bulbs = (p, a, b, sag = 1, n = 18, cols = ['#ffd890']) => rope(p, a, b, sag, (v, i) => { cyl(p, .05, .05, .12, M('#2a1c28'), v.x, v.y - .07, v.z, 6); ball(p, .13, glow(cols[i % cols.length], 2.6), v.x, v.y - .22, v.z, 8); }, n);
export const balloons = (p, x, y, z, n = 5) => { for (let i = 0; i < n; i++) { const c = pick(FL), q = V(x + rnd(-.8, .8), y + rnd(-.6, .9), z + rnd(-.4, .4)); ball(p, .5, M(c, {roughness: .2, emissive: c, emissiveIntensity: .12}), q.x, q.y, q.z, 18).scale.y = 1.2; add(p, new THREE.TubeGeometry(new THREE.LineCurve3(V(x, y - 2.6, z), q.clone().setY(q.y - .6)), 1, .012, 4), M('#e8e0d0')); } };
export const skyline = (p, n, z0, z1, y0, {col = ['#181838', '#22204a', '#141430'], lit = .24, spread = 40, hmin = 4, hmax = 15} = {}) => {
  const mk = (base) => { const t = tex(128, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 128, 256); for (let y = 10; y < 250; y += 22) for (let x = 10; x < 118; x += 22) { g.fillStyle = rnd() < lit ? pick(['#ffc874', '#ffdc9a', '#8ae0ff']) : 'rgba(10,8,30,.7)'; g.fillRect(x, y, 12, 14); } }); return new THREE.MeshStandardMaterial({map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: .55, roughness: .9}); };
  const ms = col.map(mk);
  for (let i = 0; i < n; i++) { const x = rnd(-spread, spread), z = rnd(z1, z0), h = rnd(hmin, hmax), w = rnd(2.6, 5.5), m = pick(ms); box(p, w, h, 2.4, m, x, y0 + h / 2, z, .05); box(p, w + .2, .25, 2.6, M('#2a2650'), x, y0 + h, z); if (rnd() < .5) box(p, w * .4, .9, 1, m, x, y0 + h + .5, z); if (rnd() < .4) cyl(p, .05, .05, 2, M('#2a2650'), x + rnd(-1, 1), y0 + h + 1, z, 5); }
};

// ---------- улица крупного плана: близкий «задник», всё в пикселях кадра verac (x вправо от центра, v вниз от верха) ----------
// плоскость фасадов z = 2.5; камера verac: fov 21, z = 17.4 -> 347.6 px на единицу, центр кадра y = 4.42
export const closeStreet = (p) => {
  const g = group(p, 0, 4.42, 2.5); g.scale.setScalar(1 / 347.6);
  let n = 0; const h = () => { const s = Math.sin(++n * 127.1) * 43758.5453; return s - Math.floor(s); }; // свой шум: общий rnd не трогаем
  const b = (u, v, w, hh, mat, z = 0, d = 10, rz = 0) => { const m = box(g, w, hh, d, mat, u - 540, 960 - v, z, 4, 1); m.rotation.z = rz; m.castShadow = false; return m; };
  const flat = (u, v, w, hh, map, z) => plane(g, w, hh, new THREE.MeshBasicMaterial({map, fog: false}), u - 540, 960 - v, z);
  const tb = M('#2a0e14', {roughness: .7}), wall = M('#b4707a'), wall2 = M('#a86468'), dark = M('#3a1018'), cream = M('#f2d8d4'), red = M('#8c1c3c'), wood = M('#5a2024');
  // закатное небо в просвете между домами
  flat(540, 300, 700, 900, tex(64, 512, (c, w, hh) => { const q = c.createLinearGradient(0, 0, 0, hh); [[0, '#a0507a'], [.3, '#f0808a'], [.6, '#ffb090'], [1, '#ffd0a8']].forEach((s) => q.addColorStop(...s)); c.fillStyle = q; c.fillRect(0, 0, w, hh); }), -420);
  // черепица: тёмный фон и ряды скруглённых плиток
  const tiles = tex(512, 192, (c, w, hh) => { c.fillStyle = '#2c080e'; c.fillRect(0, 0, w, hh); for (let j = 0; j < 4; j++) for (let i = -1; i < 11; i++) { c.fillStyle = ['#a83a40', '#942c38', '#bc4846', '#842430'][(i * 3 + j * 5 + 40) % 4]; c.beginPath(); c.roundRect(i * 50 + (j % 2) * 25, j * 48, 46, 44, [0, 0, 20, 20]); c.fill(); } });
  const sign = (u, v, w, t, bg) => { b(u, v, w + 26, 158, dark, 34, 30); const map = tex(1024, Math.round(1024 * 132 / w), (c, W, hh) => { c.fillStyle = bg; c.fillRect(0, 0, W, hh); c.fillStyle = '#fff0ee'; c.textAlign = 'center'; c.textBaseline = 'middle'; let s = hh * .82; do { c.font = `900 ${s -= 4}px Inter`; } while (c.measureText(t).width > W - 90); c.fillText(t, W / 2, hh / 2 + 6); }); plane(g, w, 132, new THREE.MeshStandardMaterial({map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: .42, roughness: .8}), u - 540, 960 - v, 52); };
  const window_ = (u, v, w, hh, lit) => { b(u, v, w + 22, hh + 22, cream, 14, 14); b(u, v, w, hh, lit ? M('#ffc08a', {emissive: '#ff9058', emissiveIntensity: .7}) : M('#5a3458', {roughness: .25, metalness: .4}), 20, 8); b(u, v, 10, hh, cream, 26, 8); b(u, v, w, 9, cream, 26, 8); b(u, v + hh / 2 + 18, w + 50, 18, wood, 28, 34); };
  // два дома
  [[-130, 488, wall, 'ПЫШКИ', '#c4245c', 180], [592, 1210, wall2, 'БАТОН', '#701a20', 925]].forEach(([x0, x1, pl, name, bg, su], k) => {
    const cx = (x0 + x1) / 2, w = x1 - x0;
    b(cx, 1000, w, 1760, pl, -30, 40);
    // крыша, карниз, труба
    b(cx + (k ? -70 : 120), 6, 80, 130, M('#6a1c24'), -6, 20); b(cx + (k ? -70 : 120), -62, 108, 24, dark, 0, 30);
    plane(g, w + 40, 160, new THREE.MeshStandardMaterial({map: tiles, roughness: .8}), cx - 540, 960 - 112, 16); b(cx, 194, w + 56, 28, tb, 30, 36);
    // фахверк
    for (const u of [x0 + 14, x1 - 14, su - 130, su + 130]) b(u, 260, 24, 130, tb, 4);
    for (const [u, s] of [[x0 + w * .2, 1], [x1 - w * .2, -1]]) b(u, 256, 20, 172, tb, 2, 8, s * .72);
    window_(su + (k ? -35 : 40), 256, 100, 80, !k); b(cx, 322, w, 22, tb, 10, 14);
    sign(su, 410, 350, name, bg);
    // маркиза: полосы и фестоны
    for (let i = 0, u = x0 + 30; u < x1; i++, u += 62) { const m = i % 2 ? M('#e8c8c8') : red; b(u, 524, 62, 62, m, 56, 16).rotation.x = -.5; const c = cyl(g, 31, 31, 12, m, u - 540, 960 - 558, 74, 20); c.rotation.x = Math.PI / 2; c.castShadow = false; }
    // витрина: тёплое нутро, полки с цветными коробками
    b(cx, 930, w - 50, 700, tb, -4, 10); b(cx, 930, w - 90, 660, M('#e8906a', {emissive: '#c85a48', emissiveIntensity: .45}), 2, 6);
    const cols = ['#d8284a', '#2a78b0', '#f0a828', '#3c9a58', '#e85a90', '#f0dcc0', '#7a48b0'];
    for (let y = 690; y < 1270; y += 112) { b(cx, y + 8, w - 80, 16, wood, 30, 50); for (let u = x0 + 62; u < x1 - 60; u += 58) { const hh = 50 + h() * 34, c = cols[h() * cols.length | 0]; b(u, y - hh / 2, 44, hh, M(c, {emissive: c, emissiveIntensity: .14}), 30 + h() * 14, 24); } }
    for (const u of [x0 + 34, cx + (k ? 40 : -40), x1 - 34]) b(u, 930, 16, 700, tb, 58, 14);
    b(cx, 1300, w, 70, M('#5a2a38'), 40, 60);
  });
  // тротуар, бордюр, дорога с переходом
  b(540, 1400, 1400, 140, M('#6a3a4a'), -10, 30); b(540, 1480, 1400, 30, cream, 10, 40); b(540, 1720, 1400, 460, M('#34202c'), -10, 20);
  for (let v = 1540; v < 1960; v += 100) b(540, v, 1300, 52, cream, 4, 6);
  // светофор и указатель у левого края
  b(22, 1050, 24, 1000, dark, 130, 20); b(30, 730, 96, 232, M('#1c0a10'), 140, 50);
  [['#ff2838', 3.2], ['#4a2a10', .2], ['#123a22', .2]].forEach(([c, i], k) => { ball(g, 30, M(c, {emissive: c, emissiveIntensity: i}), 36 - 540, 960 - (662 + k * 68), 160, 16).scale.z = .5; });
  b(78, 560, 146, 80, M('#e8e0e8'), 140, 8); flat(78, 560, 132, 66, tex(384, 204, (c) => { c.fillStyle = '#1c46a8'; c.fillRect(0, 0, 384, 204); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 108px Inter'; c.fillText('ПАРК', 192, 108); }), 146);
  // фонарь у правого края
  b(1062, 1060, 20, 800, dark, 120, 18); b(1046, 680, 62, 84, M('#ffd8a0', {emissive: '#ffa850', emissiveIntensity: 1.5}), 126, 30); b(1046, 628, 84, 20, dark, 126, 40);
  // крона сверху и разноцветные ленточки
  const leaf = new THREE.IcosahedronGeometry(26, 0), o = new THREE.Object3D();
  for (const [u, v, ru, rv, cnt] of [[950, 70, 190, 130, 170], [1045, 230, 80, 140, 70], [810, 30, 120, 80, 60], [40, 20, 150, 90, 60]]) for (const c of ['#3a5a28', '#5a7a30', '#8a3a30']) {
    const im = new THREE.InstancedMesh(leaf, M(c, {roughness: .9, flatShading: true, emissive: c, emissiveIntensity: .2}), cnt);
    for (let i = 0; i < cnt; i++) { const a = h() * 6.283, q = Math.sqrt(h()); o.position.set(u - 540 + Math.cos(a) * q * ru, 960 - v - Math.sin(a) * q * rv, 170 + h() * 90); o.rotation.set(h() * 3, h() * 3, h() * 3); o.scale.set(1.3, .5 + h() * .3, .5); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    g.add(im);
  }
  [['#e84a78', 780, 190], ['#48b8c8', 806, 150], ['#f0b838', 1000, 300], ['#e84a78', 1036, 262]].forEach(([c, u, v]) => b(u, v, 14, 76, M(c, {emissive: c, emissiveIntensity: .25}), 270, 4, .12));
  return g;
};
