// Три локации: площадь с фонтаном (день/вечер), крыша ночью, парад
import {THREE, V, M, glow, rnd, pick, tex, speck, add, box, cyl, ball, plane, group, lights, point} from './lib.js';
import * as C from './city.js';
import {person, hairCrowd} from './body.js';

export const fountain = (p, x, z, evening) => {
  const g = group(p, x, 0, z), st = C.grain('#d8c2b8', [6, 1], 1500), trim = M('#efe0d2'), wat = M('#5ab8d8', {roughness: .08, metalness: .4, emissive: '#1a5a78', emissiveIntensity: evening ? .55 : .25});
  const ring = (r, t, y) => { add(g, new THREE.TorusGeometry(r, t, 10, 56), trim, 0, y, 0).rotation.x = Math.PI / 2; };
  cyl(g, 3.7, 3.9, .3, st, 0, .15, 0, 48); add(g, new THREE.CylinderGeometry(3.3, 3.4, .8, 48, 1, true), st, 0, .65, 0); ring(3.3, .28, 1.08); ring(3.4, .12, .34); cyl(g, 3.2, 3.2, .1, wat, 0, .88, 0, 48);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; const b = box(g, .7, .5, .12, M('#c4a8a4'), Math.sin(a) * 3.37, .66, Math.cos(a) * 3.37, .08); b.rotation.y = a; }
  cyl(g, .45, .65, 1.9, st, 0, 1.75, 0, 16); cyl(g, 1.45, .7, .42, st, 0, 2.8, 0, 32); ring(1.45, .13, 3); cyl(g, 1.35, 1.35, .06, wat, 0, 3.02, 0, 32);
  cyl(g, .22, .32, 1.2, st, 0, 3.6, 0, 12); cyl(g, .65, .3, .26, st, 0, 4.25, 0, 24);
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? .28 : .68; i ? s.lineTo(Math.sin(a) * q, Math.cos(a) * q) : s.moveTo(Math.sin(a) * q, Math.cos(a) * q); } add(g, new THREE.ExtrudeGeometry(s, {depth: .18, bevelEnabled: true, bevelSize: .05, bevelThickness: .05}), M('#f0bc40', {metalness: .7, roughness: .3, emissive: '#c07810', emissiveIntensity: .4}), 0, 5.05, -.09);
  const dr = M('#dff6ff', {emissive: '#7ac8ee', emissiveIntensity: evening ? .6 : .3, roughness: .1, transparent: true, opacity: .85}), geo = new THREE.SphereGeometry(.055, 6, 5);
  for (const [n, r0, y0, r1, y1, up] of [[14, .5, 4.3, 1.3, 3.05, .5], [22, 1.45, 2.95, 2.7, .95, .5]]) for (let k = 0; k < n; k++) { const a = k / n * 6.283; for (let j = 0; j < 14; j++) { const t = j / 13, r = r0 + (r1 - r0) * t, d = add(g, geo, dr, Math.sin(a) * r, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * up, Math.cos(a) * r); d.scale.set(1, 2.4, 1); } }
  for (let i = 0; i < 46; i++) ball(g, rnd(.04, .09), dr, rnd(-2.8, 2.8), .98, rnd(-2.8, 2.8), 6);
  if (evening) point(g, '#5ac8ff', 22, 7, 0, 1.6, 2.2);
  return g;
};

const skyAndLight = (sc, evening) => {
  if (evening) { sc.background = C.sky([[0, '#2c1a52'], [.3, '#7a3a78'], [.46, '#e8708a'], [.56, '#ffa86a'], [1, '#ffd09a']]); sc.fog = new THREE.Fog('#b4607a', 40, 110); lights(sc, ['#c0a0ff', '#4a2430', 1.05], [['#ffb878', 2.5, 10, 14, 14, 1], ['#ff5a9a', 1.7, -14, 8, -3], ['#8a9aff', .5, -6, 6, 12]]); }
  else { sc.background = C.sky([[0, '#1f6ac8'], [.4, '#5aa8e8'], [.56, '#c4e4f8'], [1, '#f8ecd8']], {puffs: 1}); sc.fog = new THREE.Fog('#b8d4ec', 70, 170); lights(sc, ['#cfe4ff', '#8a6a54', 0.95], [['#fff0d0', 2.2, 11, 18, 12, 1], ['#a8c8ff', .7, -12, 8, 6]]); }
};

// площадь: лавки дугой, фонтан, лавочки, киоск, гирлянды
export const square = (sc, {evening = true} = {}) => {
  skyAndLight(sc, evening);
  C.floor(sc, C.cobble(evening ? '#3c2a38' : '#6a5a54', evening ? ['#7a5866', '#8a6470', '#66485a', '#946c72'] : ['#c4a890', '#b89c8a', '#d0b498', '#ac9488'], [22, 22]));
  const S = [[-17.5, -12, .72, 'АПТЕКА', '#2f7a52', '#c8d0b8', 1], [-10.6, -18.5, .3, 'ПЕКАРНЯ «КОРЖ»', '#b83050', '#f0cda4', 0], [-2.2, -21, 0, 'КОФЕ И ПЛЮШКИ', '#2a6a72', '#e8b8a0', 1], [6.2, -20, -.12, 'ЦВЕТЫ', '#7a3a8a', '#d8c0c8', 3], [14.2, -16.5, -.42, 'КНИЖНЫЙ', '#b4561e', '#e8cf98', 2], [20, -9.5, -.9, 'ЛИМОНАД', '#2f62a8', '#b8c4d8', 1]];
  S.forEach(([x, z, ry, name, awn, wall, kind], i) => C.shop(sc, {x, z, ry, name, awn, wall, kind, w: 7.8, floors: i % 3 === 2 ? 2 : 1 + (i % 2), roof: ['#8a3030', '#5a2a3a', '#7a4028'][i % 3], evening, lit: evening ? .55 : .15}));
  C.skyline(sc, 26, -34, -50, 0, {col: evening ? ['#6a3a66', '#7a4470'] : ['#a8b8d0', '#b8c0cc'], lit: evening ? .2 : .06, hmin: 8, hmax: 19});
  fountain(sc, 2.4, -6, evening);
  C.lamp(sc, -5.4, -7, evening ? 1 : .1); C.lamp(sc, 8.6, -8, evening ? 1 : .1); C.lamp(sc, -9, 3, evening ? 1 : .1);
  C.bench(sc, -6.2, -3.2, .5); C.bench(sc, 9, -2.4, -.7);
  C.planter(sc, -8.4, -8.5); C.planter(sc, -3.6, -13.5, '#f0b030'); C.planter(sc, 7.4, -13, '#8a6ae0'); C.planter(sc, 11.4, -6.5); C.planter(sc, -10, -1, '#f0b030');
  C.tree(sc, -13.5, -5, 1.1); C.tree(sc, 14, -6, 1);
  // киоск с мороженым
  const k = group(sc, -6, 0, -11.5, .35); box(k, 3, 2.2, 1.6, M('#e8dcc4'), 0, 1.1, 0, .2); C.signBoard(k, 2.6, .6, 'МОРОЖЕНОЕ', '#c0487a', 0, 1.3, .84); box(k, 3.3, .18, 1.9, M('#a86a44'), 0, 2.3, 0); for (const s of [-1.4, 1.4]) cyl(k, .06, .06, 2.4, M('#e8dcc4'), s, 3.5, .7); for (let i = 0; i < 8; i++) box(k, .44, .14, 2, M(i % 2 ? '#f6ead4' : '#3a9aa0'), -1.54 + i * .44, 4.7, .1, .03).rotation.x = .2; for (let i = 0; i < 5; i++) { cyl(k, .16, .02, .4, M('#d8a050'), -1.1 + i * .55, 2.6, .6, 8); ball(k, .2, M(['#f4a0b8', '#fff0c8', '#8ad0b0'][i % 3]), -1.1 + i * .55, 2.9, .6); }
  // указатель и доска
  const sg = group(sc, -4.6, 0, -2.6); cyl(sg, .1, .12, 4.6, M('#2a1c28'), 0, 2.3, 0, 8); C.signBoard(sg, 2.4, .55, 'ПЛ. ПЯТЕРЫХ', '#2a5aa8', .3, 4.4, .1, .4); C.signBoard(sg, 1.9, .45, '← ПАРК', '#7a3a2a', -.2, 3.75, .1, .2);
  C.flags(sc, V(-14, 11.5, -10), V(3, 12, -16), 1.8, 26, evening ? .35 : .05); C.flags(sc, V(3, 12, -16), V(17, 11, -8), 1.6, 22, evening ? .35 : .05);
  if (evening) { C.bulbs(sc, V(-12, 9, -9), V(-1, 9.8, -13), 1.4); C.bulbs(sc, V(-1, 9.8, -13), V(13, 8.8, -8), 1.6); }
  C.litter(sc, 70, [-10, 10], [-4, 12]);
  // крупный план (длинный фокус): близкая улица за плечами; в широких кадрах скрыта
  if (evening) { const st = C.closeStreet(sc); sc.onBeforeRender = (r, s, cam) => { st.visible = cam.fov < 25; }; }
};

// крыша ночью
export const roof = (sc) => {
  sc.background = C.sky([[0, '#05081c'], [.4, '#161c4a'], [.55, '#3a2e6e'], [.66, '#a85a80'], [1, '#c0688a']], {stars: 1, clouds: 'rgba(110,90,170,.18)', moon: [405, 310]}); sc.fog = new THREE.Fog('#282456', 34, 120);
  lights(sc, ['#a0b0ff', '#40203a', 1.05], [['#ffc8a0', 1.5, 6, 10, 12, 1], ['#ff70b0', 2.4, -12, 7, -5], ['#60b0ff', 2.6, 12, 8, -6]]);
  C.floor(sc, C.grain('#4a4464', [8, 6]), 34, 22, 0, 1);
  const wall = C.grain('#5c3c50', [14, 1], 2500), cop = M('#c0a8b8'), rail = M('#7a6aa0', {metalness: .5, roughness: .4});
  box(sc, 34, 1.5, .9, wall, 0, .75, -9); box(sc, 34, .28, 1.2, cop, 0, 1.6, -9);
  for (let x = -16; x <= 16; x += 1.25) box(sc, .12, 1.5, .12, rail, x, 2.4, -8.7, .02); box(sc, 34, .16, .24, rail, 0, 3.2, -8.7); box(sc, 34, .1, .12, rail, 0, 2.3, -8.7);
  for (let x = -16; x < 16; x += .9) box(sc, .8, .34, .06, M(rnd() < .5 ? '#6a465a' : '#523448'), x, .5 + (rnd() < .5 ? .45 : 0), -8.52, .02);
  C.skyline(sc, 90, -26, -70, -14, {spread: 44, hmin: 10, hmax: 23, lit: .34, col: ['#262456', '#322c64', '#1e1c48']}); C.skyline(sc, 18, -18, -24, -14, {spread: 22, hmin: 8, hmax: 15, lit: .46, col: ['#3a3070', '#4a3474']});
  // водонапорный бак
  const t = group(sc, -4.9, 0, -6.6); for (const x of [-1.2, 1.2]) for (const z of [-1, 1]) box(t, .2, 3.2, .2, rail, x, 1.6, z); for (const s of [-1, 1]) box(t, .1, 3.6, .1, rail, 0, 1.6, 1).rotation.z = s * .65; const wd = C.grain('#8a5440', [8, 1], 2000); cyl(t, 1.8, 1.8, 3, wd, 0, 4.7, 0, 20); for (const y of [3.6, 4.7, 5.8]) add(t, new THREE.TorusGeometry(1.82, .07, 6, 40), rail, 0, y, 0).rotation.x = Math.PI / 2; cyl(t, .05, 2.1, 1.3, M('#4a2c48'), 0, 6.85, 0, 20);
  // будка выхода с дверью
  const h = group(sc, 5.1, 0, -6.4, -.2); box(h, 3.8, 5.8, 2.6, C.grain('#7a4c58', [3, 4], 2500), 0, 2.9, 0); box(h, 4.2, .35, 3, cop, 0, 5.9, 0); box(h, 1.9, 4, .14, M('#2a5a66', {roughness: .5}), -.4, 2, 1.34); for (const y of [1.2, 2.9]) box(h, 1.4, 1.2, .08, M('#22484f'), -.4, y, 1.42); ball(h, .1, M('#e8c060', {metalness: .8, roughness: .3}), .3, 2.1, 1.5); box(h, .5, .3, .3, glow('#ffd890', 2.4), -.4, 4.5, 1.5); point(sc, '#ffb060', 26, 9, 4.5, 4.4, -3.8); C.signBoard(h, 1.5, .4, 'КРЫША 5', '#8a2a3a', -.4, 5.1, 1.34, .3);
  // вентиляция, кондиционеры, трубы, антенны
  for (const [x, z] of [[-7.4, -3], [1.2, -7.4], [7.6, -2]]) { const u = group(sc, x, 0, z); box(u, 1.9, 1.2, 1.2, M('#a8a4bc', {metalness: .4, roughness: .5}), 0, .6, 0, .08); add(u, new THREE.TorusGeometry(.42, .05, 6, 24), rail, -.35, .65, .63); for (let i = -3; i < 4; i++) box(u, .86, .04, .04, rail, -.35, .65 + i * .11, .64, .01); for (let i = 0; i < 4; i++) box(u, .4, .05, .04, rail, .55, .4 + i * .18, .62, .01); }
  for (const [x, hh] of [[2.6, 1.4], [-.6, 2], [-2.4, 1.1]]) { cyl(sc, .22, .22, hh, M('#8a86a0', {metalness: .5, roughness: .4}), x, hh / 2, -7.8, 12); cyl(sc, .36, .36, .12, rail, x, hh + .1, -7.8, 12); }
  for (const x of [-7.2, 7.4]) { cyl(sc, .06, .08, 7, rail, x, 3.5, -8, 6); for (let i = 0; i < 4; i++) box(sc, 1.4 - i * .25, .06, .06, rail, x, 6.8 - i * .5, -8, .01); ball(sc, .09, glow('#ff4050', 3), x, 7.1, -8, 8); }
  // уют: ящики, плед, фонарь, кружки, растения
  for (const [x, y, z, a] of [[-3.8, .55, -5, .3], [-2.6, .55, -5.4, -.2], [-3.3, 1.65, -5.2, .1]]) { const c = group(sc, x, y, z, a); box(c, 1.1, 1.05, 1.1, M('#a87444'), 0, 0, 0, .04); for (const s of [-.46, .46]) box(c, 1.15, .14, .08, M('#7a4c2a'), 0, s, .55, .02); box(c, .12, 1.3, .06, M('#7a4c2a'), 0, 0, .57, .02).rotation.z = .75; }
  box(sc, .5, .7, .5, glow('#ffd890', 1.9), -2.2, .5, -3.6, .1); box(sc, .66, .14, .66, rail, -2.2, .92, -3.6); box(sc, .66, .14, .66, rail, -2.2, .12, -3.6); point(sc, '#ffb050', 14, 6, -2.2, 1.1, -3);
  box(sc, 3, .08, 2.2, C.cobble('#7a2a48', ['#c0486a', '#a83a5c', '#e8d0b0'], [2, 2]), 3.4, .06, -3.2); for (const [x, c] of [[2.8, '#f0e6d0'], [3.5, '#4ab0b8']]) { cyl(sc, .18, .16, .36, M(c), x, .3, -3); add(sc, new THREE.TorusGeometry(.1, .03, 6, 12), M(c), x + .2, .3, -3); }
  C.planter(sc, -11.6, -7.6); C.planter(sc, 5, -7.8, '#e8a0c0'); C.planter(sc, -5, -8, '#f0b030');
  for (const x of [-12.5, -2, 9.5]) cyl(sc, .08, .08, 6.6, rail, x, 3.3, -7, 8);
  C.bulbs(sc, V(-12.5, 6.5, -7), V(-2, 6.5, -7), 1, 16); C.bulbs(sc, V(-2, 6.5, -7), V(9.5, 6.5, -7), 1.1, 18);
  // передний план: люк, провода, скейт, мяч, газеты
  box(sc, 2, .3, 2, M('#8a7890'), 4.3, .15, 3.2, .06); box(sc, 1.6, .12, 1.6, M('#3a3058'), 4.3, .34, 3.2, .04); box(sc, .5, .08, .1, cop, 4.3, .44, 3.6, .02);
  add(sc, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-9, .1, 1), V(-4, .1, 4.6), V(-1, .1, 4), V(2, .1, 6.2), V(9, .1, 5)]), 60, .06, 6), rail);
  const sb = group(sc, -3.8, 0, 3.6, .5); box(sb, 1.9, .1, .6, M('#3a9aa0'), 0, .3, 0, .05); for (const a of [-.65, .65]) for (const b of [-.22, .22]) cyl(sb, .12, .12, .1, M('#f0e6d0'), a, .14, b, 10).rotation.x = Math.PI / 2;
  ball(sc, .42, M('#e8486a', {roughness: .35}), 2.9, .45, 1.2, 18); C.planter(sc, -7, 2.6, '#8a6ae0'); C.planter(sc, 7.2, 1.6, '#f0b030');
  C.litter(sc, 30, [-4, 4], [2, 9], ['#d8d0c8', '#b8a8c0']);
  C.flags(sc, V(-10, 9.6, -7), V(0, 9, -7), 1.2, 16, .3); C.flags(sc, V(0, 9, -7), V(10, 9.8, -7), 1.2, 16, .3);
  C.litter(sc, 40, [-9, 9], [-7, 8], ['#8a5a70', '#b88a60']);
};

// парад: проспект, толпа за барьерами, платформа, шары, конфетти
export const parade = (sc) => {
  skyAndLight(sc, false);
  C.floor(sc, C.grain('#6a6472', [30, 30], 9000));
  for (const s of [-1, 1]) { const w = plane(sc, 9, 80, C.cobble('#8a7468', ['#d0b4a0', '#c4a494', '#dcc0a8'], [3, 26]), s * 8.8, .03, -20); w.rotation.x = -Math.PI / 2; box(sc, .5, .24, 80, M('#d8ccc4'), s * 4.4, .12, -20); box(sc, .2, .03, 80, M('#f4c838'), s * 3.9, .04, -20, .01); }
  for (let i = -4; i <= 4; i++) box(sc, .7, .04, 3.4, M('#f0eae2'), i * 1.2, .04, 2, .01);
  for (let z = -4; z > -40; z -= 4) box(sc, .24, .03, 2, M('#f0eae2'), 0, .03, z, .01);
  // дома по бокам и в конце
  const N = [['БУЛОЧНАЯ', '#b83050', '#f0cda4', 0], ['ЧАСЫ', '#2a6a72', '#e8b8a0', 1], ['ИГРУШКИ', '#7a3a8a', '#d8c8b0', 3], ['ГАЗЕТЫ', '#b4561e', '#c8d4b8', 2], ['АПТЕКА', '#2f7a52', '#e8cf98', 1]];
  for (const s of [-1, 1]) N.forEach((_, i) => { const [name, awn, wall, kind] = N[(i + (s > 0 ? 2 : 0)) % 5]; C.shop(sc, {x: s * 13.5, z: -1 - i * 8.4, ry: -s * 1.45, name, awn, wall, kind, w: 8, floors: 1 + (i % 2), evening: false, lit: .1, roof: ['#8a3030', '#4a5a7a', '#7a4028'][i % 3]}); });
  C.shop(sc, {x: -5, z: -48, name: 'ГОРОДСКАЯ РАТУША', awn: '#8a2a3a', wall: '#ece0c8', w: 11, floors: 3, evening: false}); C.shop(sc, {x: 7, z: -49, name: 'КИНО', awn: '#2f62a8', wall: '#e8b8a0', w: 9, floors: 2, evening: false});
  // барьеры и толпа
  for (const s of [-1, 1]) for (let z = 6; z > -30; z -= 2.6) { const g = group(sc, s * 4.9, 0, z, Math.PI / 2); for (const y of [.9, 2]) box(g, 2.5, .14, .14, M('#f4eee4'), 0, y, 0, .04); for (let x = -1.1; x <= 1.2; x += .44) box(g, .1, 1.3, .1, M(x > -.3 && x < .3 ? '#d83850' : '#f4eee4'), x, 1.45, 0, .02); for (const x of [-1.2, 1.2]) box(g, .14, 2.2, .7, M('#8a8494'), x, 1.1, 0, .03).scale.y = 1; }
  const cols = ['#c83a5a', '#2a8a7a', '#6a4ac0', '#e8902a', '#3a6ab8', '#5a8a3a'];
  for (const s of [-1, 1]) for (let r = 0; r < 2; r++) for (let z = 4 - r; z > -22; z -= 2.7) {
    const p = person('civ', {col: pick(cols), style: rnd(0, 2.99) | 0, skin: pick(['#f3c3a4', '#dca480', '#b87c5a', '#f8d4bc']), detail: false, f: {lid: pick([.55, .95]), top: '#2a1a14', bot: '#8a5a30', blush: 1, brow: '#3a2418', frown: 0, mouth: pick(['open', 'smirk'])}});
    p.position.set(s * (5.8 + r * 1.6 + rnd(-.3, .3)), r * .7, z + rnd(-.5, .5)); p.rotation.y = -s * rnd(.6, 1.2); p.scale.setScalar(rnd(.82, .96)); sc.add(p);
    if (rnd() < .6) p.arms[rnd() < .5 ? 0 : 1].rotation.z = (rnd() < .5 ? -1 : 1) * rnd(2.3, 2.9);
    p.arms.forEach((a, i) => { if (Math.abs(a.rotation.z) > 1) a.rotation.z = (i ? 1 : -1) * Math.abs(a.rotation.z); });
    if (rnd() < .16) C.balloons(sc, p.position.x, 8.4, p.position.z, 2);
    if (rnd() < .14) { cyl(sc, .05, .05, 2.6, M('#8a6a50'), p.position.x - s * 1.2, 5.6, p.position.z, 6); C.signBoard(sc, 2, .8, pick(['УРА!', 'ГРОМ ♥', 'СПАСИБО!', 'ГЕРОИ']), pick(cols), p.position.x - s * 1.2, 7.3, p.position.z, .1); }
  }
  // платформа с пьедесталом
  const f = group(sc, 0, 0, -8); f.scale.x = .86; box(f, 8, 1.3, 4.6, M('#8a2a44'), 0, 1.1, 0, .2); box(f, 8.3, .24, 4.9, M('#f0bc40', {metalness: .5, roughness: .35}), 0, 1.85, 0, .08); for (let i = -7; i <= 7; i++) { const d = cyl(f, .28, .28, .1, M(i % 2 ? '#f4eee4' : '#f0bc40'), i * .53, 1.5, 2.34, 14); d.rotation.x = Math.PI / 2; } for (const x of [-3, -1.6, 1.6, 3]) { cyl(f, .6, .6, .5, M('#1c1820'), x, .6, 2.1, 18).rotation.x = Math.PI / 2; cyl(f, .24, .24, .1, M('#d8d0c4'), x, .6, 2.4, 12).rotation.x = Math.PI / 2; } C.signBoard(f, 4.4, .7, 'НАШИ ПЯТЕРО', '#2f62a8', 0, .95, 2.4, .2); C.planter(f, -3.4, 0); f.children[f.children.length - 1].position.y = 1.9; C.planter(f, 3.4, 0, '#f0b030'); f.children[f.children.length - 1].position.y = 1.9; box(f, 2.4, .9, 2, M('#f4eee4'), 0, 2.4, -.4, .12); C.signBoard(f, .7, .6, '★', '#c8283c', 0, 2.4, .65, .3);
  // арка с растяжкой, флажки, шары
  for (const x of [-6.4, 6.4]) { cyl(sc, .2, .26, 12, M('#f4eee4'), x, 6, -17, 10); ball(sc, .36, M('#f0bc40', {metalness: .7, roughness: .3}), x, 12.2, -17); C.balloons(sc, x, 13.4, -17, 8); C.balloons(sc, x * 1.05, 8, -3, 6); }
  C.signBoard(sc, 12.4, 1.9, 'ДЕНЬ ГЕРОЕВ', '#c8283c', 0, 11.2, -17, .25);
  for (const z of [-19, -26, -34]) C.flags(sc, V(-10, 13.4, z), V(10, 13.4, z), 1.2, 30, .06);
  // конфетти и ленты
  const geo = new THREE.PlaneGeometry(.2, .11); for (const c of ['#ff4a6a', '#ffd23a', '#48c8e8', '#f8f4ea', '#9a6ae8', '#5ac870']) { const im = new THREE.InstancedMesh(geo, M(c, {side: THREE.DoubleSide, emissive: c, emissiveIntensity: .25}), 130), o = new THREE.Object3D(); for (let i = 0; i < 130; i++) { o.position.set(rnd(-8, 8), rnd(.1, 1) ** 1 * (i < 25 ? .1 : 13), rnd(-22, 8)); o.rotation.set(rnd(0, 6), rnd(0, 6), rnd(0, 6)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } sc.add(im); }
  C.lamp(sc, -6.4, -1, .1); C.lamp(sc, 6.4, -13, .1); C.tree(sc, -12, 10, 1); C.tree(sc, 11.5, -44, 1.2); C.tree(sc, -13, -44, 1.3);
};
