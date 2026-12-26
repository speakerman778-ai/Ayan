// Режиссура: по плану на каждую фразу. Камера только плавно едет, без тряски и крена.
import * as THREE from 'three'; import {V, clamp, lerp, ss, rnd, fr} from '../vanna/film/kit.js'; import {ease} from '../kot/holo.js';
import {at, DUR, T} from './time.js'; import {K, PY} from './hero.js'; import {DC} from './world.js';
const PI = Math.PI, UP = V(0, 1, 0), FW = V(0, 0, 1);
export const makeShots = (X) => {
  const {cam, O, sem, pet, TS, TP, phone, scrM, scr, ball, puff, ladder, barrow, bload, pdoor} = X; const M4 = new THREE.Matrix4();
  // ---------------- снежки (общие для всех планов) ----------------
  const TH = []; const th = (t0, dur, a, b, h, o = {}) => TH.push({t0, dur, a: V(...a), b: V(...b), h, r: .09, ...o});
  const P0 = [.15, 1.25, -1.15];
  th(.02, .55, P0, [-.55, .95, 1.66], 1.0, {splat: 1, r: .11}); th(1.5, .65, P0, [-.05, .06, 1.9], 1.2, {stay: T.clear, r: .11});
  [[0, .2, 1.45], [.55, -.5, 2.1], [1.05, .7, 1.85]].forEach(([d, x, z]) => th(at('правда') + .15 + d, .75, P0, [x, .06, z], 1.1, {stay: T.clear}));
  [0, .55].forEach((d, i) => th(at('снег', 2) - .1 + d, .42, P0, [-.35 + i * .5, .85, -.07], .35, {fall: [-.35 + i * .5, .05, -.3], stay: T.clear}));
  for (let i = 0; i < 7; i++) th(at('проталкивает') + .05 + i * .16, .36, [.48 + (rnd(i) - .5) * .12, .80, .13], [.48 + (rnd(i + 4) - .5) * .5, .06, .38 + rnd(i + 2) * .3], .06, {r: .07, stay: T.clear});
  [0, .7].forEach((d, i) => th(at('стремянку') + .1 + d, .85, [.35, 3.25, -.62], [-.7 + i * .8, .06, 1.7 + i * .3], .55, {stay: T.clear}));
  th(at('снег', 4) - .15, .42, [.35, 3.45, -.72], [.12, 3.30, -.12], .12, {slide: [.14, 2.18, -.80]});
  th(at('зонт') + .15, .40, [.55, 3.35, -.85], [.12, 3.32, -.14], .15, {slide: [.30, 2.78, -.92], bounce: [.95, .06, -1.5], stay: T.clear});
  [T.fling - .3, T.fling + .8].forEach((a, i) => { th(a, .45, P0, [-.55, 2.9, .5], 1.5); th(a + .58, .9, [-.55, 2.9, .4], [-.3 + i * .5, .08, -1.55], 1.1, {stay: T.clear}); });
  [T.barrow + .2, T.barrow + 1.8, T.barrow + 2.6].forEach((a) => { th(a, .4, [.55, 2.0, -1.2], [-.55, 2.9, .5], .9); th(a + .52, .85, [-.55, 2.9, .4], [.95, .60, -1.15], 1.0, {barrow: 1}); });
  for (let i = 0; i < 9; i++) th(at('уносит') - .5 + i * .42, .65, [.1, 3.4, -.7], [-.95, .9, .62], .5, {ride: 1});
  th(T.shot, .55, [-1.75, 1.74, 1.45], [-.62, 1.30, 2.62], .10, {r: .085, splat: 1});
  th(T.door2 + 2.7, .8, [.45, 1.15, -4.85], [-.02, .62, -4.40], .45, {r: .075});
  const lerpH = (a, b, h, k) => V().copy(a).lerp(b, k).setY(lerp(a.y, b.y, k) + h * 4 * k * (1 - k));
  const burst = (p, q, n, s = 1) => { if (q < 0 || q > .4) return; for (let i = 0; i < n; i++) { const a = rnd(i * 3 + p.x * 7) * 2 * PI, v = (.3 + rnd(i + 2)) * s; puff.add(p.x + Math.cos(a) * v * q, p.y + (.6 + rnd(i + 5)) * v * q - 2.2 * q * q, p.z + Math.sin(a) * v * q * .7, (.028 + .02 * rnd(i)) * (1 - q / .4)); } };
  const snowfx = (t) => { let loaded = 0; for (const e of TH) { const k = (t - e.t0) / e.dur; if (k < 0) continue; if (k < 1) { const p = lerpH(e.a, e.b, e.h, k); ball.add(p.x, p.y, p.z, e.r); continue; } const q = t - e.t0 - e.dur; burst(e.b, q, 12, e.splat ? 1.5 : 1);
      if (e.slide) { const d = .5; if (q < d) { const p = V().copy(e.b).lerp(V(...e.slide), ease(q / d)); ball.add(p.x, p.y, p.z, e.r); continue; } if (e.bounce) { const k2 = (q - d) / .55; if (k2 < 1) { const p = lerpH(V(...e.slide), V(...e.bounce), .35, k2); ball.add(p.x, p.y, p.z, e.r); } else if (e.stay && t < e.stay) ball.add(e.bounce[0], .04, e.bounce[2], [.13, .07, .13]); } else burst(V(...e.slide), q - d, 16, 1.3); continue; }
      if (e.fall) { const k2 = clamp(q / .5); if (k2 < 1) { ball.add(lerp(e.b.x, e.fall[0], k2), lerp(e.b.y, e.fall[1], k2 * k2), lerp(e.b.z, e.fall[2], k2), e.r); continue; } if (t < e.stay) ball.add(e.fall[0], .04, e.fall[2], [.14, .08, .14]); continue; }
      if (e.ride) { if (t < T.clear) { const k2 = q * .3; if (k2 < 1) { const p = O.convA.clone().lerp(O.convB, k2); ball.add(p.x, p.y + .09, p.z, e.r); } } continue; }
      if (e.barrow) { loaded++; continue; }
      if (e.stay && t < e.stay) { ball.add(e.b.x, .03, e.b.z, [.17, .09, .17]); for (let j = 0; j < 4; j++) ball.add(e.b.x + (rnd(j + e.t0) - .5) * .4, .02, e.b.z + (rnd(j + 2 + e.t0) - .5) * .4, .045); } }
    bload.visible = loaded > 0; bload.scale.setScalar(.45 + .25 * Math.min(3, loaded)); bload.position.y = .28 * (1 - bload.scale.y);
    // съехавшая гора -> во двор
    if (t > T.slide + .2 && t < T.clear) { const k = ss(T.slide + .2, T.slide + 1.1, t); for (let i = 0; i < 60; i++) ball.add(lerp(2.5, -.6 + rnd(i) * 2.6, k), .05 + .05 * rnd(i + 2), lerp(.6, .9 + rnd(i + 1) * 2.4, k), .08 + .1 * rnd(i + 3)); } };
  // ---------------- позы ----------------
  const put = (h, x, z, ry, y = 0) => { h.position.set(x, y, z); h.rotation.y = ry; };
  const L = (h, w, o = {}) => h.userData.local(V(...w), o.lean || 0, o.sit || 0);
  const orient = (tool, c, up, front) => { const y = up.clone().normalize(), z = front.clone().addScaledVector(y, -front.dot(y)).normalize(), x = V().crossVectors(y, z); tool.visible = true; tool.position.copy(c); tool.quaternion.setFromRotationMatrix(M4.makeBasis(x, y, z)); };
  const hold = (c, up, front, a = .028, b = .028, extra = {}) => ({mode: 'hold', c, up, front, a, b, ...extra});
  const open = (p) => ({mode: 'open', p});
  // молоток по точке мира: замах и удар 2,4 раза в секунду
  const hammer = (h, t, target, o = {}) => { const tl = L(h, target, o), ph = fr(t * 2.4), hit = ph < .62 ? 1 - ss(0, .62, ph) * 1 : ss(.62, .80, ph), a = lerp(.15, 1.45, hit), up = V(0, Math.cos(a), Math.sin(a)), c = tl.clone().addScaledVector(V(0, .12, .99), -.31).add(V(0, .10 * (1 - hit), -.10 * (1 - hit))); return {spec: hold(c, up, V(0, -Math.sin(a), Math.cos(a))), tool: 'hammer', up, front: V(0, -Math.sin(a), Math.cos(a)), hit}; };
  const drill = (h, t, target, o = {}) => { const tl = L(h, target, o), c = tl.clone().add(V(Math.sin(t * 40) * .006, -.13, -.34)); return {spec: hold(c, UP, FW, .03, .035), tool: 'drill', up: UP, front: FW}; };
  // Семён: поза + инструмент в правой руке
  const S = (t, o = {}, tool = null, toolL = null) => { const out = sem.userData.pose({t, ...o, ...(tool ? {armR: tool.spec} : {}), ...(toolL ? {armL: toolL.spec} : {})}); if (tool) orient(TS[tool.tool], out[1], tool.up, tool.front); if (toolL && toolL.tool) orient(TS[toolL.tool], out[0], toolL.up, toolL.front); return out; };
  const P = (t, o = {}, tool = null) => { const out = pet.userData.pose({t, ...o, ...(tool ? {armR: tool.spec} : {})}); if (tool) orient(TP[tool.tool], out[1], tool.up, tool.front); return out; };
  // Петрович с лопатой: замах перед каждым его броском
  const shovel = (t, o = {}) => { let k = 0; for (const e of TH) { const q = t - e.t0; if (e.a.z < -.6 && q > -.55 && q < .5) k = q < 0 ? ss(-.55, -.12, q) * .5 + ss(-.12, 0, q) * .5 : 1 - ss(.15, .5, q); } const up = V(0, lerp(.55, -.35, k), lerp(-.83, -.94, k)).normalize(), c = V(.18, lerp(.16, .66, k), lerp(.40, .48, k)); const two = {mode: 'hold', c: c.clone().addScaledVector(up, -.34), up, front: UP, a: .028, b: .028, s: -1};
    const out = pet.userData.pose({t, lean: lerp(.18, -.08, k), frown: o.frown || .1, yaw: o.yaw || 0, smile: o.smile || 0, mouth: o.mouth || 0, armR: hold(c, up, UP), armL: two}); orient(TP.shovel, out[1], up, UP); return out; };
  // работа с деталью: сначала Семён сопровождает её руками, потом прибивает/прикручивает
  const work = (t, obj, win, o = {}) => { const [a, b] = win, k = clamp((t - a) / (b - a)), {x = .25, y = .8, ry = PI, carry = .62, tool = hammer, wz = .10, hw = .26, dz = .48} = o;
    if (k < carry) { const off = obj.position.clone().sub(obj.userData.home0 || obj.position), zz = wz + Math.max(0, off.z) + .42, yy = y + Math.max(-.2, off.y * .8), sit = clamp((.95 - yy) * 1.2), lean = clamp((1.0 - yy) * .5, 0, .35); put(sem, x, zz, ry); const h = [-1, 1].map((s) => open(L(sem, [x - s * hw, yy, wz + off.z + .10], {sit, lean}))); S(t, {armL: h[0], armR: h[1], sit, lean, smile: .2, pitch: .15, walk: off.z > .08 ? t * 9 : null, stride: .5}); }
    else { const sit = clamp((.95 - y) * 1.1), lean = clamp((1.0 - y) * .45, 0, .3); put(sem, x, wz + dz, ry); const tl = tool(sem, t, [x + .05, y, wz], {sit, lean}); S(t, {sit, lean, frown: .25, pitch: .15, mouth: tl.hit > .8 ? .2 : 0, armL: open(L(sem, [x + .30, y - .05, wz + .06], {sit, lean}))}, tl); } };
  // ---------------- планы ----------------
  const k = (a, b, f = 50) => (u) => { const e = u * u * (3 - 2 * u) * .5 + u * .5; return [a[0].map((v, i) => lerp(v, b[0][i], e)), a[1].map((v, i) => lerp(v, b[1][i], e)), f]; };
  const SH = []; const sh = (t, camf, act) => SH.push([t, {cam: camf, act}]);
  const petIdle = (t, o = {}) => { put(pet, .25, -1.45, 0); shovel(t, o); };
  // 1. беда и доска
  sh(0, k([[-1.0, 1.55, 4.3], [-.22, 1.0, .5]], [[-.8, 1.45, 3.8], [-.2, 1.0, .5]], 54), (t) => { put(sem, -.55, 1.45, -.15); const q = t - .57, hit = q > 0 ? Math.exp(-q * 2.2) : 0; S(t, {frown: .5, shut: q > 0 && q < .45, mouth: hit > .3 ? .6 : 0, brow: hit, lean: -.22 * hit * Math.min(1, q * 9), yaw: .1, armL: open(V(-.45 - .12 * hit, .12 + .6 * hit, .2 + .15 * hit)), armR: open(V(.45 + .12 * hit, .12 + .6 * hit, .2 + .15 * hit))}); petIdle(t, {smile: .6}); });
  sh(at('достаточно') - .1, k([[2.3, 1.35, 2.5], [0, .65, .2]], [[1.9, 1.15, 2.1], [0, .55, .2]], 52), (t) => { work(t, O.board, T.board, {y: .40, x: .15, ry: PI}); petIdle(t); });
  sh(at('правда') - .1, k([[3.3, 1.6, -2.5], [-.1, 1.05, -.2]], [[3.0, 1.8, -2.2], [-.1, 1.2, .1]], 56), (t) => { put(sem, -.9, 1.7, PI - .3); S(t, {yaw: 0, pitch: -.3, mouth: .4, brow: .8}); petIdle(t, {smile: .9, mouth: .3}); });
  sh(at('кидает', 2) + .35, k([[-2.1, 1.3, 3.6], [-.1, 1.0, 1.0]], [[-1.9, 1.35, 3.3], [-.1, 1.0, 1.0]], 52), (t) => { put(sem, -.35, 1.35, .15); const hit = ss(at('выше') - .1, at('выше') + .2, t); S(t, {brow: .9, mouth: .5 * hit, pitch: -.25 + .4 * hit, armL: open(V(-.58, .45, .3)), armR: open(V(.58, .45, .3)), sit: .25 * hit}); petIdle(t); });
  // 2. дверь
  sh(at('поэтому') - .1, k([[2.5, 1.5, 2.6], [0, .85, .2]], [[2.0, 1.35, 2.3], [0, .80, .2]], 52), (t) => { work(t, O.door, T.door, {y: .95, x: -.25}); petIdle(t); });
  sh(at('снег', 2) - .2, k([[3.0, 1.5, -2.1], [-.1, .85, -.4]], [[2.7, 1.4, -1.9], [-.1, .75, -.4]], 52), (t) => { petIdle(t, {frown: .4}); put(sem, -.8, 1.4, PI); S(t, {}); });
  sh(at('только') - .1, k([[2.7, 1.25, -1.5], [.35, .75, -.25]], [[2.35, 1.1, -1.3], [.4, .75, -.2]], 48), (t) => { put(pet, .50, -.62, 0); const push = t > at('проталкивает') - .1 ? Math.max(0, Math.sin((t - at('проталкивает')) * 2 * PI / .32)) : 0; P(t, {sit: .75, lean: .35, smile: .8, yaw: -.3, armL: open(L(pet, [.32, .80, -.12 + .06 * push], {sit: .75, lean: .35})), armR: open(L(pet, [.66, .80, -.12 + .06 * push], {sit: .75, lean: .35}))}); put(sem, -.8, 1.4, PI); S(t, {}); });
  sh(at('проталкивает') + .25, k([[1.35, 1.05, 1.55], [.42, .60, .1]], [[1.1, .95, 1.35], [.45, .55, .15]], 48), (t) => { put(sem, -.15, .95, 2.35); S(t, {sit: .6, lean: .3, brow: 1, mouth: .6, pitch: .25}); });
  // 3. шифер и стремянка
  sh(at('тогда') - .1, k([[1.7, 1.25, 1.9], [.3, .85, .1]], [[1.45, 1.15, 1.7], [.35, .85, .1]], 50), (t) => { work(t, O.nail, T.nail, {y: .82, x: .12, carry: .4, dz: .46, wz: .16}); });
  sh(at('ставит') - .25, k([[3.1, 1.6, 3.6], [0, 1.35, 0]], [[2.3, 1.9, 4.0], [0, 1.6, 0]], 54), (t) => { put(sem, -.3, .95 + .3 * ss(T.slate[2][0], T.slate[2][1], t), PI + .25); S(t, {armL: open(V(-.32, 1.0, .5)), armR: open(V(.32, 1.0, .5)), lean: -.05, pitch: -.2}); petIdle(t, {frown: .4}); });
  sh(at('забор') - .1, k([[2.0, .55, 3.2], [-.1, 1.35, 0]], [[1.7, .75, 3.0], [-.1, 1.85, 0]], 55), (t) => { put(sem, -.55, .95, .35); S(t, {smile: 1, pitch: -.15, brow: .5, side: .03, armL: open(V(-.55, .45, .15)), armR: open(V(.50, 1.05, .25))}); });
  sh(at('петрович', 3) - .15, k([[3.7, 2.0, -2.2], [.1, 1.3, -.6]], [[3.4, 2.4, -2.1], [.15, 1.8, -.6]], 56), (t) => { ladder.visible = true; const c = ease((t - T.ladder) / .5), up = ease((t - T.ladder - .45) / 1.0); ladder.position.set(.35, 0, -.62 - .9 * (1 - c)); put(pet, .35, lerp(-1.35, -.64, up), 0, 1.45 * up); if (up < .98) P(t, {walk: up > .02 ? t * 11 : null, smile: .4, armL: open(V(-.28, .75, .5)), armR: open(V(.28, .75, .5))}); else shovel(t, {smile: .8}); });
  // 4. козырёк
  sh(at('поэтому', 2) - .1, k([[3.0, 2.7, 4.4], [-.4, 2.1, .2]], [[2.5, 3.0, 4.0], [-.4, 2.3, .2]], 55), (t) => { ladder.visible = false; put(sem, -.75, .8, PI - .5); const tl = drill(sem, t, [-.55, 1.45, .12], {}); S(t, {pitch: -.4, frown: .2, armL: open(V(-.2, .9, .5))}, tl); });
  sh(at('снег', 4) - .25, k([[3.6, 3.1, -1.7], [.2, 2.65, -.55]], [[3.1, 3.0, -1.5], [.2, 2.5, -.6]], 50), (t) => { ladder.visible = true; ladder.position.set(.35, 0, -.62); put(pet, .35, -.64, 0, 1.45); const q = t - (at('снег', 4) - .15 + .92); if (q < 0) shovel(t, {smile: .5}); else P(t, {mouth: .7, brow: 1, lean: -.15, pitch: -.3, side: .06 * Math.sin(q * 22) * Math.exp(-q * 2), armL: open(V(-.55, .75, .05)), armR: open(V(.55, .75, .05))}); });
  sh(at('ровно') - .1, k([[2.8, 2.85, -1.5], [.3, 2.55, -.65]], [[2.5, 2.8, -1.4], [.3, 2.55, -.65]], 42), (t) => { ladder.visible = true; ladder.position.set(.35, 0, -.62); put(pet, .35, -.64, .15, 1.45); P(t, {frown: .8, mouth: 0, yaw: .1, armL: open(V(-.35, .2, .2)), armR: open(V(.35, .2, .2))}); });
  sh(at('во') - .1, k([[3.8, 3.0, -2.0], [.3, 2.7, -.6]], [[3.4, 3.2, -1.8], [.3, 2.8, -.6]], 52), (t) => { ladder.visible = true; ladder.position.set(.35, 0, -.62); put(pet, .35, -.64, 0, 1.45); const up = ease((t - at('открывает', 2) + .1) / .45); const c = V(.30, lerp(.25, .75, up), .42); const tl = {spec: hold(c, V(.0, 1, -.12).normalize(), FW, .02, .02), tool: 'umbrella', up: V(0, 1, -.12).normalize(), front: FW}; P(t, {smile: up, brow: .3 * up}, tl); TP.umbrella.scale.set(.15 + .85 * up, 1, .15 + .85 * up); });
  // 5. сталь и ковш
  sh(at('теперь', 2) - .15, k([[-2.9, 1.7, 3.3], [0, 1.2, .1]], [[-2.2, 1.6, 2.9], [0, 1.25, .1]], 54), (t) => { put(sem, .9, .95, PI + .65); const tl = drill(sem, t, [.6, 1.0, .2], {}); S(t, {frown: .3, armL: open(V(-.3, .7, .55))}, tl); petIdle(t, {frown: .4}); });
  sh(at('ставит', 2) - .1, k([[-2.6, 1.9, 3.0], [-.45, 1.7, .5]], [[-2.2, 2.2, 2.7], [-.45, 1.9, .5]], 52), (t) => { put(sem, .35, 1.25, PI + .7); const tl = hammer(sem, t, [-.3, .95, .75], {}); S(t, {pitch: -.1}, tl); });
  sh(at('все') - .1, k([[4.2, 2.6, 2.4], [-.2, 1.9, -.2]], [[3.8, 2.9, 1.6], [-.2, 2.0, -.3]], 58), (t) => { put(sem, .75, 1.45, -.4); S(t, {smile: 1, mouth: .3, armL: open(V(-.35, .9, .35)), armR: open(V(.55, 1.0, .2))}); petIdle(t, {frown: .2}); });
  // 6. тачка
  const wheel = (t) => { barrow.visible = true; const c = ease((t - T.barrow) / .6); barrow.position.set(.95 + 1.0 * (1 - c), 0, -1.15); barrow.rotation.y = PI; };
  sh(at('но') - .1, k([[1.4, 1.6, -4.9], [1.15, .75, -1.1]], [[1.3, 1.6, -4.5], [1.15, .7, -1.1]], 54), (t) => { wheel(t); const c = ease((t - T.barrow) / .6); put(pet, 1.68 + 1.0 * (1 - c), -1.15, -PI / 2); P(t, {walk: c < .97 ? t * 10 : null, smile: .7, sit: .2, lean: .25, armL: open(L(pet, [1.40 + 1.0 * (1 - c), .50, -.97], {sit: .2, lean: .25})), armR: open(L(pet, [1.40 + 1.0 * (1 - c), .50, -1.33], {sit: .2, lean: .25}))}); });
  sh(at('пружина') - .1, k([[1.6, 2.4, -5.0], [.5, 1.55, -.6]], [[1.4, 2.2, -4.6], [.5, 1.45, -.7]], 56), (t) => { wheel(t); put(pet, -.15, -1.55, .45); P(t, {smile: 1, pitch: -.25, mouth: .3, armL: open(V(-.4, .15, .25)), armR: open(V(.4, .15, .25))}); });
  sh(at('он') - .1, k([[2.35, 1.45, -3.55], [-.05, .95, -1.5]], [[2.0, 1.4, -3.25], [-.1, 1.0, -1.5]], 46), (t) => { wheel(t); put(sem, -.8, 1.4, PI); S(t, {}); put(pet, -.15, -1.55, PI - .9); const bow = Math.max(0, Math.sin((t - at('благодарит') + .1) * 4.5)) * (t > at('благодарит') - .1 ? 1 : 0); P(t, {smile: 1, mouth: .45, lean: .3 * bow, armR: open(V(.45, .95 - .2 * bow, .4)), armL: open(V(-.1, .45, .45))}); });
  // 7. лента
  sh(at('поэтому', 3) - .15, k([[-2.6, 2.2, 3.9], [.5, 1.3, .5]], [[-1.9, 2.0, 3.6], [.7, 1.35, .5]], 55), (t) => { put(sem, -.55, 1.35, PI + .4); const tl = hammer(sem, t, [-.75, .78, .88], {sit: .2, lean: .2}); S(t, {sit: .2, lean: .2, frown: .2}, tl); });
  sh(at('лента') + .5, k([[-1.7, 1.25, 2.2], [-.75, .70, .7]], [[-1.4, 1.15, 2.0], [-.75, .72, .7]], 46), (t) => { put(sem, .25, 1.25, PI + .9); S(t, {sit: .5, lean: .3, smile: .5, pitch: .2, armL: open(V(-.2, .45, .55)), armR: open(V(.3, .5, .5))}); });
  sh(at('она') - .1, k([[-1.2, 1.7, 3.9], [.4, 1.35, .5]], [[1.1, 2.1, 4.3], [1.9, 1.6, .5]], 55), (t) => { put(sem, -.9, 1.6, .35); S(t, {smile: 1, armL: open(V(-.45, .2, .2)), armR: open(V(.6, .9, .25)), yaw: .35}); });
  sh(at('к') - .08, k([[-.2, 1.5, 5.3], [1.9, 1.3, .8]], [[-.5, 1.9, 5.8], [1.9, 1.75, .8]], 55), (t) => { put(sem, .75, 2.2, PI - .7); S(t, {pitch: -.4, brow: .9, mouth: .4}); });
  sh(at('съезжает') - .15, k([[-1.9, 2.1, 5.2], [1.2, 1.1, 1.2]], [[-2.1, 1.9, 4.8], [.6, .7, 1.5]], 55), (t) => { const run = ease((t - T.slide - .1) / .9); put(sem, lerp(.6, -.9, run), lerp(2.1, 3.1, run), -.55); S(t, {walk: run < .98 ? t * 16 : null, mouth: .8, brow: 1, armL: open(V(-.6, .85, .2)), armR: open(V(.6, .85, .2))}); });
  // 8. печка, труба, лёд
  sh(at('тогда', 2) - .1, k([[-2.0, 1.45, 3.7], [.5, .65, .8]], [[-1.5, 1.25, 3.3], [.55, .6, .8]], 54), (t) => { const off = O.stove.visible ? Math.max(0, O.stove.position.z - .72) : 0; put(sem, 1.15 - .2 * ss(T.stove[1] - .2, T.stove[1], t), 1.0 + off, -PI / 2 - .25); S(t, {sit: .55, lean: .3, frown: .2, armL: open(L(sem, [.60, .50, .88 + off], {sit: .55, lean: .3})), armR: open(L(sem, [.60, .50, .56 + off], {sit: .55, lean: .3}))}); });
  sh(at('снег', 6) - .1, k([[2.3, 1.7, 3.6], [-.2, .35, 1.0]], [[.9, 1.55, 3.8], [-1.2, .25, .9]], 54), (t) => { put(sem, 1.35, 1.7, -.75); S(t, {smile: 1, armL: open(V(-.45, .55, .35)), armR: open(V(.35, .25, .3))}); });
  sh(at('ночью') - .1, k([[-1.7, .75, 2.6], [-.9, .18, 1.1]], [[-1.4, .65, 2.35], [-.9, .15, 1.15]], 46), (t) => { put(sem, -2.0, 3.6, 2.6); S(t, {}); });
  sh(at('двор', 3) - .1, k([[-2.4, 2.4, 5.6], [0, .35, 1.6]], [[-1.4, 2.0, 5.2], [0, .45, 1.6]], 55), (t) => { const q = clamp((t - at('превращается') - .2) / 1.3), w = Math.sin(t * 11); put(sem, -.6 + 1.1 * ease(q), 2.4, .5 + q * 1.4); S(t, {side: .20 * w * Math.sin(q * PI), lean: -.12 * Math.sin(q * PI), brow: 1, mouth: .8, walk: q > 0 && q < 1 ? t * 14 : null, stride: .6, armL: open(V(-.65, .9 + .2 * w, .15)), armR: open(V(.65, .9 - .2 * w, .15))}); });
  const skate = [0, 1].map(() => new THREE.Group()); { const m = new THREE.MeshStandardMaterial({color: '#c8d4e8', metalness: 1, roughness: .2}); pet.userData.p.userData.legs.forEach((l) => { const b = new THREE.Mesh(new THREE.BoxGeometry(.035, .07, .46), m); b.position.set(0, -.165, .07); l.children[1].add(b); X.skates = X.skates || []; X.skates.push(b); }); }
  const bucketHold = (c) => ({spec: hold(c, FW, UP, .016, .016), tool: 'bucket', up: UP, front: FW});
  sh(at('петрович', 6) - .12, k([[-2.3, 1.6, 4.9], [.3, .8, 1.8]], [[-1.7, 1.35, 4.6], [.1, .85, 2.2]], 52), (t) => { const q = clamp((t - at('петрович', 6) + .1) / 2.6), a = q * PI * 1.25; put(pet, 1.7 - 2.0 * ease(q), 1.0 + 1.5 * Math.sin(a * .8), -PI / 2 + q * 1.2); P(t, {lean: .18, side: .12 * Math.sin(t * 6), smile: 1, mouth: .4, walk: t * 5, stride: .8, armL: open(V(-.6, .45, .1))}, bucketHold(V(.45, .45, .35))); TP.bsnow.visible = true; put(sem, -1.35, 3.0, .9); S(t, {sit: .1, brow: .8, mouth: .5}); });
  // 9. купол
  const out = (a, b, f = 55) => k(a, b, f); const stand = (t, o = {}) => { put(sem, .55, 4.1, PI - .1); S(t, {pitch: -.35, frown: .2, ...o}); };
  sh(T.clear, out([[5.2, 4.2, 10.4], [0, 1.2, 1.8]], [[3.4, 3.6, 10.0], [0, 1.5, 1.8]]), (t) => { stand(t, {armR: open(V(.45, 1.1, .3))}); });
  sh(at('стальные') - .1, out([[-5.0, 3.0, 8.6], [0, 1.6, 2.0]], [[-3.0, 4.6, 8.8], [0, 1.7, 2.0]]), (t) => stand(t));
  sh(at('двенадцать') - .08, out([[1.5, 6.6, 9.2], [0, 1.3, 2.2]], [[4.8, 5.0, 8.2], [0, 1.3, 2.2]]), (t) => stand(t));
  sh(at('люк') - .25, out([[2.0, 1.5, 9.0], [0, 1.1, 5.0]], [[1.2, 1.3, 8.0], [0, 1.0, 5.4]], 50), (t) => { put(sem, 1.15, 6.15, PI + .75); const spin = t > T.wheel - .1; S(t, {smile: spin ? .8 : 0, armL: open(L(sem, [.30 + .12 * Math.cos(t * 6), 1.02 + .12 * Math.sin(t * 6), 5.72], {})), armR: open(V(.3, .2, .25))}); });
  sh(at('ни') - .1, out([[3.6, 2.2, 8.6], [0, 2.3, 2.2]], [[2.4, 1.6, 8.4], [0, 2.5, 2.2]]), (t) => stand(t, {smile: .8, pitch: -.5}));
  // 10. уют
  const inside = (t, o = {}) => { put(sem, -.25, 2.25, .15); S(t, {smile: 1, ...o}); };
  sh(at('внутри') - .15, k([[1.3, 1.55, 5.0], [-.5, .75, 2.0]], [[.8, 1.35, 4.7], [-.9, .65, 2.0]], 55), (t) => inside(t, {yaw: -.6, armL: open(V(-.55, .55, .2))}));
  sh(at('гирлянда') - .25, k([[.2, 1.0, 4.9], [-.4, 1.9, 1.2]], [[-.2, 1.1, 4.7], [.4, 1.95, 1.2]], 60), (t) => inside(t, {pitch: -.45, armL: open(V(-.5, 1.0, .1)), armR: open(V(.5, 1.0, .1))}));
  sh(at('самовар') - .2, k([[.45, 1.3, 3.9], [1.55, .72, 1.95]], [[.65, 1.15, 3.5], [1.55, .70, 1.95]], 46), (t) => { put(sem, .55, 1.95, .7); S(t, {smile: 1, sit: .2, yaw: .2, armR: open(L(sem, [1.15, .85, 2.15], {sit: .2}))}); });
  sh(at('половик') - .2, k([[1.8, 2.5, 5.9], [-.2, .5, 2.4]], [[1.4, 2.2, 5.6], [-.2, .5, 2.4]], 52), (t) => { put(sem, -.5, 2.05, .25); S(t, {smile: 1, pitch: .45, armL: open(V(-.45, .2, .25)), armR: open(V(.45, .2, .25))}); });
  // 11. телефон: лежит в ладони, 4 пальца слева, большой справа
  const PH = V(.04, .40, .58), phoneAt = (t, screen, o = {}) => { put(sem, -.2, 2.9, .1); const up = V(0, 1, -.06).normalize(), front = V(o.fx || 0, .12, 1).normalize(), c = o.c || PH; const res = sem.userData.pose({t, ...o.pose, armR: {mode: 'hold', c, up, front, a: .083, b: .0125, s: 1, bare: true}, armL: o.armL || open(V(-.42, .06, .16))}); orient(phone, res[1], up, front); scrM.material = scr[screen]; };
  sh(at('семен', 6) - .15, k([[.25, 1.35, 5.2], [-.2, 1.05, 2.9]], [[.12, 1.25, 4.65], [-.2, 1.05, 3.0]], 48), (t) => { const up = ease((t - at('достает')) / .5); phoneAt(t, t < at('как') - .1 ? 'closed' : 'search', {c: V(.22, lerp(-.02, .40, up), lerp(.30, .58, up)), pose: {pitch: .12, smile: .3}}); });
  sh(at('но', 2) - .12, k([[-.05, 1.08, 4.35], [-.16, 1.02, 3.3]], [[-.08, 1.08, 4.15], [-.16, 1.02, 3.3]], 44), (t) => { phoneAt(t, t > at('открывается') - .25 ? 'deny' : 'search', {pose: {frown: .7, pitch: .12, mouth: t > at('открывается') ? .25 : 0}}); });
  sh(at('семен', 7) - .1, k([[-.1, 1.12, 4.5], [-.17, 1.06, 3.3]], [[-.12, 1.1, 4.36], [-.17, 1.06, 3.3]], 44), (t) => { const on = t > at('quicvpn') - .05; phoneAt(t, on ? 'on' : 'off', {pose: {smile: on ? 1 : .1, frown: on ? 0 : .3, pitch: .12, brow: on ? .5 : 0}, armL: open(V(-.42, .06, .16))}); });
  sh(at('и', 8) - .08, k([[.2, 1.25, 4.65], [-.18, 1.04, 3.3]], [[.12, 1.18, 4.4], [-.18, 1.04, 3.3]], 44), (t) => phoneAt(t, 'video', {pose: {smile: 1, mouth: .3, pitch: .1}}));
  sh(at('семен', 8) - .1, k([[-.1, 1.22, 4.55], [-.18, 1.1, 3.0]], [[-.1, 1.2, 4.4], [-.18, 1.1, 3.0]], 44), (t) => { const cl = t > at('закрывает') + .15; phoneAt(t, cl ? 'closed' : 'video', {pose: {frown: .9, pitch: cl ? 0 : .12, yaw: cl ? .3 : 0}}); });
  // 12. вытяжка
  const atVent = (t, o = {}) => { put(sem, -.62, 2.6, o.ry ?? -2.3); S(t, o); };
  sh(T.vent[0] - .05, k([[-.1, 1.85, 4.9], [-1.4, 1.5, 1.7]], [[-.3, 1.8, 4.6], [-1.45, 1.5, 1.7]], 54), (t) => { const q = t - (T.shot + .55); atVent(t, q < 0 ? {yaw: 0, mouth: .1} : {brow: 1, mouth: .7, lean: -.2 * Math.exp(-q * 1.5), ry: -1.4, armL: open(V(-.5, .8, .3)), armR: open(V(.5, .8, .3))}); });
  sh(at('вытяжка') - .1, k([[.5, 1.95, 2.2], [-1.75, 1.6, 1.45]], [[.2, 1.9, 2.0], [-1.8, 1.6, 1.4]], 50), (t) => { put(sem, -1.2, 2.25, -2.3); const tl = drill(sem, t, [-1.78, 1.35, 1.55], {}); S(t, {frown: .5}, tl); });
  sh(at('три', 2) - .1, k([[-.2, 2.3, 3.6], [-2.2, 2.05, 1.2]], [[-.5, 2.2, 3.2], [-2.2, 2.05, 1.2]], 50), (t) => { put(sem, .1, 1.2, -1.7); S(t, {pitch: -.3, smile: .5, armL: open(V(-.3, .8, .5))}); });
  // 13. охрана
  sh(at('добавляем') - .12, out([[2.6, 3.8, 10.2], [0, 1.9, 2.2]], [[1.4, 3.3, 9.6], [0, 2.0, 2.2]], 55), (t) => { put(sem, .75, 6.2, -.2); S(t, {smile: .8, frown: .2, armL: open(V(-.45, .9, .3)), armR: open(V(.45, .9, .3))}); });
  sh(at('датчик') - .2, k([[-.7, 1.35, 4.5], [1.05, .65, 3.75]], [[-.4, 1.25, 4.45], [1.1, .65, 3.75]], 50), (t) => { put(sem, .55, 3.5, .9); S(t, {sit: .55, lean: .25, pitch: .2, frown: .3, armR: open(L(sem, [1.22, .62, 3.82], {sit: .55, lean: .25}))}); });
  sh(at('сирену') - .2, k([[1.6, 3.6, 9.4], [0, 3.3, 2.2]], [[1.0, 3.3, 9.0], [0, 3.35, 2.2]], 46), (t) => { put(sem, .55, 6.2, -.2); S(t, {pitch: -.4, smile: .6}); });
  sh(at('флажок') - .2, k([[-.1, 1.55, 2.3], [-1.45, .8, 4.05]], [[-.35, 1.45, 2.6], [-1.45, .85, 4.05]], 52), (t) => { put(sem, -.75, 4.45, -1.0); S(t, {smile: 1, armL: open(V(-.45, .2, .2)), armR: open(L(sem, [-1.2, 1.05, 4.2], {}))}); });
  sh(at('семен', 9) - .1, out([[-5.4, 3.4, 10.0], [0, 1.5, 2.0]], [[4.6, 4.4, 10.4], [0, 1.6, 2.0]], 55), (t) => { put(sem, .2, 6.3, -.05); const q = t > at('сорок') - .2 ? 1 : 0; S(t, {smile: 1, mouth: .3 * q, pitch: -.1, armL: open(V(-.6, .25 + .6 * q, .2)), armR: open(V(.6, .25 + .6 * q, .2))}); });
  sh(at('из-за') - .15, k([[.3, 1.3, 8.3], [.2, 1.05, 6.3]], [[.25, 1.3, 7.9], [.2, 1.1, 6.3]], 48), (t) => { put(sem, .2, 6.3, 0); S(t, {smile: 1, brow: .6, armL: open(V(-.55, .3, .2)), armR: open(V(.55, .3, .2))}); });
  // 14. утро
  sh(T.morning, out([[-5.6, 3.6, 10.6], [0, 1.6, 1.8]], [[-4.0, 3.0, 10.0], [0, 1.6, 1.8]], 55), (t) => { put(sem, -.4, 2.2, .3); S(t, {}); put(pet, .25, -1.45, 0); pet.visible = false; });
  const calm = (t, o = {}) => { put(sem, -.1, 2.35, .1); S(t, {armL: open(V(-.36, .06, .12)), armR: open(V(.36, .06, .12)), ...o}); };
  sh(at('двор', 5) - .1, k([[1.4, 2.6, 5.0], [-.2, .2, 2.4]], [[.8, 2.3, 4.8], [-.2, .2, 2.5]], 55), (t) => calm(t, {pitch: .3}));
  sh(at('до') - .1, k([[1.7, 1.2, 4.75], [.75, .45, 3.45]], [[1.55, 1.05, 4.6], [.75, .42, 3.45]], 62), (t) => { put(sem, .65, 3.3, .55); S(t, {sit: .9, lean: .35, pitch: .3, armR: open(L(sem, [.95, .12, 3.8], {sit: .9, lean: .35}))}); });
  sh(at('семен', 10) - .1, k([[-.05, 1.3, 4.3], [-.1, 1.1, 2.35]], [[-.08, 1.25, 3.95], [-.1, 1.12, 2.35]], 46), (t) => calm(t, {pitch: .22, brow: .6, frown: 0, smile: -.2}));
  sh(at('потом') - .1, k([[-.4, 1.45, 5.4], [-1.65, .3, 3.75]], [[-.7, 1.2, 5.0], [-1.7, .25, 3.75]], 46), (t) => { put(sem, -.8, 2.9, -.75); S(t, {pitch: .3, brow: .8}); });
  sh(at('потом', 2) - .1, k([[.55, 1.25, 3.55], [1.42, .60, 2.12]], [[.75, 1.10, 3.20], [1.42, .60, 2.12]], 42), (t) => { put(sem, .55, 1.75, .75); S(t, {sit: .25, lean: .15, pitch: .2, brow: 1, smile: -.3, armR: open(V(.35, .35, .45))}); });
  sh(at('он', 2) - .12, k([[1.9, 1.5, 8.8], [0, 1.0, 5.5]], [[1.4, 1.35, 8.3], [0, .95, 5.6]], 50), (t) => { const q = ease((t - T.open - .9) / .9); put(sem, lerp(-.15, .25, q), lerp(4.7, 6.35, q), lerp(0, .25, q)); S(t, {walk: q > 0 && q < 1 ? t * 9 : null, frown: .2, armL: open(t < T.open + .7 ? L(sem, [0, .95, 5.5], {}) : V(-.36, .1, .15))}); });
  sh(T.bucket, k([[1.2, 1.25, 8.5], [.2, .80, 6.4]], [[.9, 1.15, 8.1], [.2, .80, 6.4]], 46), (t) => { put(sem, .25, 6.35, .25); const up = ease((t - T.bucket) / .45); S(t, {sit: .5 * (1 - up), lean: .35 * (1 - up), smile: .3, pitch: .2 * (1 - up)}, bucketHold(V(.42, lerp(.05, .42, up), .42))); TS.bsnow.visible = false; });
  const porch = (t, o = {}) => { put(sem, -.12, -4.30, PI - .65); S(t, o, bucketHold(V(.34, .40, .48))); TS.bsnow.visible = t > T.door2 + 3.5; };
  sh(T.knock - .1, k([[2.9, 1.6, -3.0], [.15, .95, -4.7]], [[2.6, 1.5, -3.2], [.15, .95, -4.7]], 50), (t) => { const q = t - T.knock - .1, kn = q > 0 && q < 1.0 ? Math.abs(Math.sin(q * 3 * PI)) : 0; porch(t, {armL: open(L(sem, [.02, 1.02, -5.14 + .10 * (1 - kn)], {})), frown: .1}); pet.visible = false; pdoor.position.set(.4, .83, -5.28); pdoor.rotation.y = 0; });
  const opened = (t) => { const q = ease((t - T.door2 - .2) / .7); pdoor.rotation.y = 1.7 * q; pdoor.position.set(.4 + .40 * (1 - Math.cos(1.7 * q)), .83, -5.28 - .40 * Math.sin(1.7 * q)); put(pet, .48, -4.98, -.7); pet.visible = t > T.door2; };
  sh(T.door2 + .1, k([[2.95, 1.45, -3.35], [.15, 1.0, -4.65]], [[2.7, 1.4, -3.45], [.15, 1.0, -4.65]], 48), (t) => { opened(t); P(t, {brow: 1, mouth: .3, armL: open(V(-.35, .2, .25)), armR: open(V(.35, .2, .25))}); porch(t, {smile: -.2, brow: .7}); });
  sh(at('петрович', 7) - .1, k([[2.75, 1.4, -3.4], [.15, 1.0, -4.65]], [[2.45, 1.35, -3.55], [.15, 1.0, -4.65]], 46), (t) => { opened(t); porch(t, {yaw: 0, smile: .5, brow: .8, mouth: t > at('петрович', 7) && t < END_ ? .35 + .3 * Math.sin(t * 13) : .1}); const th = t > T.door2 + 2.4 ? Math.max(0, Math.sin((t - T.door2 - 2.4) * 4)) : 0; P(t, {smile: 1, armR: open(V(.3, .45 + .5 * th, .45)), armL: open(V(-.4, .15, .2))}); });
  const END_ = DUR - .9;
  SH.sort((a, b) => a[0] - b[0]); for (let i = 1; i < SH.length; i++) if (SH[i][0] - SH[i - 1][0] < .25) console.warn('короткий план', i, SH[i - 1][0].toFixed(2), SH[i][0].toFixed(2));
  const SHOTS = SH.map(([t, o]) => [t, {...o, act: (tt, s, u, len) => { (X.skates || []).forEach((b) => (b.visible = tt > at('коньках') - 1.3 && tt < T.clear)); TP.umbrella.scale.setScalar(1); o.act(tt, s, u, len); snowfx(tt); }}]);
  const shotAt = (t) => { let i = SHOTS.length - 1; while (i > 0 && SHOTS[i][0] > t + 1e-4) i--; const a = SHOTS[i][0], b = SHOTS[i + 1]?.[0] ?? DUR; return {i, s: t - a, u: (t - a) / (b - a), len: b - a, o: SHOTS[i][1]}; };
  return {SHOTS, shotAt}; };
