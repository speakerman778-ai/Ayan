// Установка деталей по-настоящему, без голограмм. Нужен только three.js.
// Каждая функция вешает на деталь o.userData.run(t, A, S): A — начало движения, S — касание (секунды).
// Вызывать run на каждом кадре. Всё считается от t, поэтому ролик можно рендерить с любого места.
// В рендерере включить: renderer.localClippingEnabled = true
import * as THREE from 'three';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
export const ease = (k) => { k = clamp(k); return k * k * k * (k * (k * 6 - 15) + 10); };
const out = (k) => 1 - (1 - clamp(k)) ** 3, set = (k) => { k = clamp(k); return out(k) + .07 * Math.sin(k * Math.PI) * k; };   // приезд с лёгким перелётом
export const knock = (q, a = .012) => q > 0 && q < .5 ? a * Math.exp(-q * 14) * Math.sin(q * 60) : 0;                          // дрожь после удара

// Деталь целиком: из пола whole(o, V(0,-2,0)); вкрутить {turns: 3}; упасть {fall: true}
export const whole = (o, from, {turns = 0, fall = false} = {}) => { const h = o.position.clone(), r = o.rotation.clone();
  o.userData.run = (t, A, S) => { const u = clamp((t - A) / (S - A)), k = fall ? 1 - u * u : turns ? 1 - ease(u) : 1 - set(u); o.visible = t > A; o.position.copy(h).addScaledVector(from, k); o.position.y += knock(t - S); o.rotation.set(r.x, r.y, r.z + turns * 6.283 * (1 - ease(u))); }; return o; };

// Стена доска за доской: ax — вдоль чего резать ('x'|'y'|'z'), n — сколько досок, from — откуда едет каждая
export const slats = (o, ax, n, from, dur = .34) => {
  o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o), lo = b.min[ax] - .02, hi = b.max[ax] + .02, home = o.position.clone(), L = [];
  for (let i = 0; i < n; i++) { const a = i ? lo + (hi - lo) * i / n : -99, e = i < n - 1 ? lo + (hi - lo) * (i + 1) / n - .006 : 99, d = V(); d[ax] = 1; const P = [new THREE.Plane(d.clone(), -a), new THREE.Plane(d.clone().negate(), e)], mm = new Map(), c = o.clone();
    c.traverse((m) => { if (!m.isMesh) return; if (!mm.has(m.material)) { const q = m.material.clone(); q.clippingPlanes = P; q.clipShadows = true; mm.set(m.material, q); } m.material = mm.get(m.material); }); o.parent.add(c); c.visible = false; L.push(c); }
  o.userData.run = (t, A, S) => { const on = t > A && t < S + .04; L.forEach((c, i) => { const q = (t - A - (S - A - dur) * (n > 1 ? i / (n - 1) : 0)) / dur; c.visible = on && q > 0; if (c.visible) { c.position.copy(home).addScaledVector(from, 1 - set(q)); c.position.y += knock(q - 1, .006); } }); o.visible = t >= S + .04; o.position.copy(home); o.position.y += knock(t - S); }; return o; };

// Куски группы приходят по одному (прутья, болты, плитки): from — вектор или функция от номера
export const pieces = (o, from, dur = .30) => { const L = [...o.children], n = L.length, h = L.map((c) => c.position.clone());
  o.userData.run = (t, A, S) => { o.visible = t > A; L.forEach((c, i) => { const q = (t - A - (S - A - dur) * (n > 1 ? i / (n - 1) : 0)) / dur; c.visible = q > 0; c.position.copy(h[i]).addScaledVector(typeof from === 'function' ? from(i) : from, 1 - set(q)); c.position.y += knock(q - 1, .008); }); }; return o; };

// Труба растёт коленами. Собрать через makePipe, решётку на конец ставить отдельно через whole с {turns: 1}
export const makePipe = (pts, r, mat, ringMat) => { const R = r * 1.4, cp = new THREE.CurvePath(), g = new THREE.Group(); let a = pts[0].clone(); const at = [0], dir = [pts[1].clone().sub(pts[0]).normalize()];
  for (let i = 1; i < pts.length - 1; i++) { const d0 = pts[i].clone().sub(pts[i - 1]).normalize(), d1 = pts[i + 1].clone().sub(pts[i]).normalize(), p = pts[i].clone().addScaledVector(d0, -R), q = pts[i].clone().addScaledVector(d1, R); cp.add(new THREE.LineCurve3(a, p)); cp.add(new THREE.QuadraticBezierCurve3(p, pts[i].clone(), q)); a = q; dir.push(d1); }
  cp.add(new THREE.LineCurve3(a, pts.at(-1).clone())); const N = 60 * pts.length, G = new THREE.TubeGeometry(cp, N, r, 26), tb = new THREE.Mesh(G, mat); tb.castShadow = tb.receiveShadow = true; g.add(tb); const len = cp.getCurveLengths(), T = len.at(-1); for (let i = 2; i < len.length; i += 2) at.push(len[i - 1] / T);
  const rings = at.map((u, i) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.3, r * 1.3, r * .4, 34), ringMat); c.castShadow = true; c.position.copy(cp.getPointAt(Math.min(1, u + .01))); c.quaternion.setFromUnitVectors(V(0, 1, 0), dir[i]); g.add(c); return c; }), K = pts.length - 1, all = G.index.count;
  g.userData.run = (t, A, S) => { g.visible = t > A; const u = clamp((t - A) / (S - A)) * K, k = t >= S ? 1 : clamp((Math.floor(u) + ease(u % 1)) / K); G.setDrawRange(0, Math.floor(k * N) * 26 * 6 >= all ? all : Math.floor(k * N) * 26 * 6); rings.forEach((c, i) => { const q = t >= S ? 1 : (k - at[i]) * 12; c.visible = q > 0; c.scale.setScalar(1 + .55 * (1 - out(q))); }); }; return g; };

// Ставня: ламели (дети группы, сверху вниз) выезжают из короба top и занимают места
export const roll = (o, top) => { const L = [...o.children], h = L.map((c) => c.position.y); o.userData.run = (t, A, S) => { const u = clamp((t - A) / (S - A)), y = lerp(top, Math.min(...h), u * u * (2 - u)); L.forEach((c, i) => { c.position.y = Math.max(h[i], Math.min(top, y + (h[i] - Math.min(...h)))) + knock(t - S, .008); c.visible = c.position.y < top - .001; }); }; return o; };

// Матрас, коврик: раскатывается вдоль x от левого края, w — длина
export const unroll = (o, w) => { const h = o.position.clone(); o.userData.run = (t, A, S) => { const u = ease((t - A) / (S - A)), q = t - S; o.visible = t > A; o.scale.set(lerp(.14, 1, u), lerp(2, 1, u) + (q > 0 ? .10 * Math.exp(-q * 8) * Math.sin(q * 26) : 0), 1); o.position.set(h.x - w / 2 * (1 - o.scale.x), h.y + .07 * (1 - u), h.z); }; return o; };

// Опора: выезжает вбок на side, потом нога foot (отдельная деталь) опускается на drop и упирается; полоска led красная → зелёная
export const leg = (arm, foot, led, side, drop) => { const ha = arm.position.clone(), hf = foot.position.clone(); arm.userData.run = (t, A, S) => { const M = A + (S - A) * .55, k = ease((t - A) / (M - A)), d = clamp((t - M) / (S - M)) ** 2; arm.visible = foot.visible = t > A; arm.position.x = ha.x - side * (1 - k); foot.position.set(hf.x - side * (1 - k), hf.y + drop * (1 - d) + knock(t - S), hf.z); const g = clamp((t - S) / .3); led.color.setRGB(lerp(1, .08, g), lerp(.05, 1, g), .12); }; return arm; };

// Замах и удар инструмента: 0 — касание, 1 — замах. hits — времена ударов
export const swing = (t, hits) => clamp(hits.reduce((v, x) => v + ease((t - x + .24) / .14) * (1 - clamp((t - x + .08) / .08) ** 2), 0));
