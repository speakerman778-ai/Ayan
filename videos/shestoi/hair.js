// Причёски героев: сетка из assets/hair.json плюс свои клинья
import * as THREE from 'three';
import {vrmHair, wedge} from './vhair.js';
import {V, rnd} from './lib.js';
const LOOK = {
  vera: {dark: '#5e150e', mid: '#c4461c', light: '#f58c4c', spec: '#ffd6b8', rim: '#c070ff', ring: .46, gloss: .05, glow: .03},
  wine: {dark: '#2e0810', mid: '#7a1e22', light: '#c0503c', spec: '#ffb0a0', rim: '#c070ff', ring: .46},
  gold: {dark: '#a0401a', mid: '#f08a3c', light: '#ffc488', spec: '#ffe0c0', rim: '#e090ff', ring: .46, gloss: .05, glow: .03},
  artem: {dark: '#0a0608', mid: '#22151a', light: '#64443c', spec: '#9a7868', rim: '#4a50c0', ring: .72, gloss: .12, glow: .015},
  artem2: {dark: '#100a0c', mid: '#3a241e', light: '#8a6048', spec: '#b08a70', rim: '#5a60d0', ring: .72, gloss: .12, glow: .015},
};
const hairGirl = (head, look, o = {}) => {
  // сетка даёт массу сзади и по бокам, прямую чёлку вырезаем и кладём свои клинья
  const warp = (v) => { const t = Math.max(0, -v.y) / 2.6, side = Math.sign(v.x) * Math.min(1, Math.abs(v.x) * 2); v.x += side * t * t * .55 + Math.sin(v.y * 4.2 + v.z * 3) * .13 * t; v.z += Math.cos(v.y * 3.6 + v.x * 4) * .1 * t + (v.z > 0 ? t * .12 : 0); };
  const h = vrmHair(head, 'Sendagaya_Shino', look, {s: [9.3, 7.1, 8.5], at: [0, -.34, -.02], warp, only: (n) => !/HAIR_02/.test(n), cut: (c) => c.z > .34 && c.y < .92 && Math.abs(c.x) < .66, ...o}, rnd);
  const alt = look === LOOK.vera ? [LOOK.vera, LOOK.vera, LOOK.gold, LOOK.wine] : [look], pick = () => alt[rnd(0, alt.length - .01) | 0];
  const W3 = (pts, w, lk = pick()) => wedge(h, pts.map((p) => V(...p)), w, lk, rnd);
  // чёлка: косой пробор, клинья пересекаются и лезут на глаза
  [[-.64, -.5, .26], [-.46, -.2, .22], [-.34, -.52, .2], [-.12, .02, .24], [0, -.34, .17], [.1, .12, .24], [.22, -.1, .2], [.36, .2, .22], [.46, -.18, .18], [.6, -.34, .27], [-.22, .22, .2], [.02, .24, .18]].forEach(([x, y, w], i) =>
    W3([[.14 + x * .15, .76, -.05], [.1 + x * .6, .82, .46], [x * .95 + .05, .46, .76], [x * 1.06 - .07 + rnd(-.06, .06), y - .02, .7 + (i % 3) * .025]], w * 1.12));
  for (const s of [-1, 1]) {
    // пряди у щёк и длинные на грудь
    W3([[s * .25, .76, .2], [s * .7, .45, .7], [s * .82, -.15, .74], [s * .7, -.6, .72], [s * .92, -.95, .64]], .3);
    W3([[s * .45, .7, .15], [s * .86, .2, .55], [s * .82, -.55, .72], [s * .6, -1.25, .84], [s * .7, -1.85, .8], [s * .96, -2.2, .74]], .3, look);
    W3([[s * .5, .66, .1], [s * .92, .05, .4], [s * 1.06, -.7, .55], [s * .92, -1.35, .68], [s * 1.2, -1.75, .6]], .22);
    // торчащие кончики
    for (let i = 0; i < 6; i++) { const y = rnd(-.9, .35), z = rnd(-.1, .4); W3([[s * .72, y + .4, z], [s * rnd(.98, 1.08), y, z + .1], [s * rnd(1.12, 1.45), y - rnd(.15, .5), z + .1]], rnd(.07, .14)); }
    // ахоге петлёй
    W3([[s * .02 + .1, 1.28, .1], [s * .05 + .1, 1.6, .14], [s * .25 + .1, 1.76, .18], [s * .46 + .1, 1.66, .2], [s * .56 + .1, 1.48, .22]], .085, look);
  }
  W3([[.1, 1.28, .05], [0, 1.56, .1], [.13, 1.74, .12], [.3, 1.72, .14]], .055, look);
  // крупные пряди по макушке от пробора: ломают гладкий купол
  for (let i = 0; i < 26; i++) { const a = -2.5 + 5 * i / 25 + rnd(-.1, .1), x = Math.sin(a), z = Math.cos(a), y = z > .5 ? rnd(.28, .5) : rnd(-.35, .2);
    W3([[.1 + x * .08, 1.3, z * .1], [x * .62, 1.22 + rnd(-.03, .09), z * .56], [x * 1.0, .82 + rnd(-.08, .08), z * .84], [x * rnd(1.06, 1.24), y, z * .9 + (z > .5 ? .02 : 0)]], rnd(.19, .34)); }
  return h;
};
const hairBoy = (head, look, o = {}) => {
  const h = new THREE.Group(); head.add(h);
  const mess = (k) => (v) => { const r = Math.hypot(v.x, v.y - .1, v.z), t = Math.max(0, r - .75); v.x += Math.sin(v.y * 7 + v.z * 5 + k) * .14 * t; v.y += Math.sin(v.x * 6 + v.z * 7 + k) * .16 * t; v.z += Math.sin(v.x * 8 + v.y * 4 + k) * .08 * t; if (v.y > 1.12) v.y = 1.12 + (v.y - 1.12) * .25; };
  vrmHair(h, 'HairSample_Male', look, {s: [9.8, 8.1, 8.8], at: [0, -.44, .02], warp: mess(0), ...o}, rnd);
  const b = vrmHair(h, 'Sakurada_Fumiriya', look, {s: [9.3, 7.6, 8.4], at: [0, -.34, -.06], warp: mess(2), cut: (c) => c.y > 1.05}, rnd); b.rotation.y = .16;
  const alt = look === LOOK.artem ? [look, look, LOOK.artem2] : [look];
  const p = (a, el, r) => V(Math.sin(a) * Math.cos(el) * .78 * r, Math.sin(el) * .8 * r + .08, Math.cos(a) * Math.cos(el) * .74 * r);
  // лохмы: изогнутые пряди с загнутыми концами в одну сторону вихря
  for (let i = 0; i < 30; i++) { const a = rnd(-2.8, 2.8), x = Math.sin(a), z = Math.cos(a), sw = rnd(.15, .5), y = z > .4 ? rnd(.35, .65) : rnd(-.1, .4);
    wedge(h, [V(-.1 + rnd(-.1, .1), .96, rnd(-.15, .1)), V(x * .6, 1.14 + rnd(-.05, .14), z * .58), V(Math.sin(a + sw) * 1.05, .84, Math.cos(a + sw) * .96), V(Math.sin(a + sw * 1.6) * rnd(1.1, 1.35), y, Math.cos(a + sw * 1.6) * 1.0)], rnd(.18, .32), alt[rnd(0, alt.length - .01) | 0], rnd, .2); }
  // хохолки: несколько крупных прядей вверх и в стороны
  [[-.5, .2, -1.4, 1.12], [-.2, .3, -.7, 1.42], [.1, .2, .5, 1.46], [.3, .25, 1.15, 1.32], [.6, 0, 1.62, .92], [-.6, 0, -1.62, .82]].forEach(([x, z, ex, ey]) => wedge(h, [V(x * .5, .95, z), V(x * .7 + ex * .2, ey * .78, z + .1), V(ex * .88, ey * .84, z + .12), V(ex * 1.14, ey * .66, z + .1)], rnd(.18, .28), alt[rnd(0, alt.length - .01) | 0], rnd, .2));
  for (let i = 0; i < 70; i++) { const a = rnd(-3, 3), el = rnd(.25, 1.35), sw = (a > 0 ? 1 : -1) * rnd(.2, .7), r = rnd(1.3, 1.65); wedge(h, [p(a - sw * .4, el + .25, .86), p(a, el + rnd(0, .2), 1.22), p(a + sw * .6, el - rnd(0, .25), r), p(a + sw, el - rnd(.25, .6), r * rnd(.95, 1.12))], rnd(.11, .23), alt[rnd(0, alt.length - .01) | 0], rnd, .18); }
  for (let i = 0; i < 11; i++) { const x = -.66 + 1.32 * i / 10 + rnd(-.06, .06); wedge(h, [V(x * .3, .86, .1), V(x * .75, .88, .6), V(x + rnd(-.2, .2), .55, .84), V(x * 1.1 + rnd(-.3, .3), rnd(.04, .34) - Math.abs(x) * .22, .76)], rnd(.1, .19), alt[rnd(0, alt.length - .01) | 0], rnd, .18); }
  return h;
};

export {LOOK, hairGirl, hairBoy};
