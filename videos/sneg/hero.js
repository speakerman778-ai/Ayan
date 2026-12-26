// Семён и Петрович в стиле «3Д реализм»: головы и тела из Blender (vanna/film), лицо чистое — без усов и щетины у Семёна.
// Руки с предметом — holdHand: 4 пальца обходят край, большой с другой стороны, предмет в ладони.
import * as THREE from 'three';
import {V, clamp, lerp, rnd, mesh, mat, tile, group, sph, cyl, rbox, tor, lathe, tube, inked, canvasTex} from '../vanna/film/kit.js';
import {makePerson} from '../vanna/film/people.js';
import {knit} from './knit.js';
const PI = Math.PI;
export const K = .72, PY = .93;   // масштаб героя и высота таза над ступнями (в единицах героя)
const skin = () => { const m = mat('#ffffff', {roughness: .42}); m.color.setRGB(.70, .33, .18); return m; };
// ---- кисть, держащая предмет шириной 2a и толщиной 2b (ось предмета y, лицо +z)
const seg = (a, b, r, m) => { const d = b.clone().sub(a), l = d.length(), q = inked(mesh(new THREE.CapsuleGeometry(r, l, 6, 16), m)); q.position.copy(a).addScaledVector(d, .5); q.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return q; };
const finger = (pts, r, m) => group(...pts.slice(1).map((p, i) => seg(pts[i], p, r * (1 - i * .07), m)));
export const holdHand = (m, a0, b0, s = 1) => { const Q = 1.6, a = a0 / Q, b = b0 / Q, g = new THREE.Group(), r = .0105, zf = b + r * .9, zb = -b - .017;
  g.add(inked(mesh(rbox(Math.max(.07, a * 1.5), .090, .030, .014), m, {p: [a * .18 * s, -.012, zb]})));
  for (let i = 0; i < 4; i++) { const y = .030 - i * .0222; g.add(finger([V(-a * .3 * s, y, zb), V(-(a + r) * s, y, zb + .008), V(-(a + r * 1.05) * s, y, b * .5), V(-(a - .006) * s, y + .002, zf)], r * (i === 3 ? .88 : 1), m)); }
  g.add(finger([V(a * .55 * s, -.042, zb), V((a + r) * s, -.014, -b * .4), V((a + r * .7) * s, .016, b + r * .3), V((a - .018) * s, .040, zf)], .0128, m));
  g.add(seg(V(a * .15 * s, -.046, zb), V(a * .1 * s, -.100, zb - .004), .030, m));
  g.scale.setScalar(Q); g.userData.wrist = V(a * .1 * s, -.100, zb - .004).multiplyScalar(Q); return g; };
const fur = (col, n, at, len, r) => { const m = new THREE.InstancedMesh(new THREE.ConeGeometry(r, len, 5), mat(col, {roughness: 1}), n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const [p, d] = at(i); o.position.copy(p).addScaledVector(d, len * .3); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().add(V(rnd(i) - .5, rnd(i + 7) - .5, rnd(i + 9) - .5).multiplyScalar(.8)).normalize()); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.castShadow = false; return m; };
// ---- одежда
const clothes = (kind) => { const S = kind === 'sem';
  const jk = mat(S ? '#129c93' : '#9a2e34', {roughness: S ? .40 : .75}), jk2 = mat(S ? '#0c746e' : '#701f26', {roughness: .5}), pants = mat(S ? '#26365c' : '#4a443c', {roughness: .7}), felt = mat(S ? '#6b4330' : '#77767a', {roughness: .95});
  const prof = [[.004, -.13], [.27, -.13]]; for (let i = 0; i <= 60; i++) { const k = i / 60, y = -.12 + k * .78, b = k < .72 ? .30 + .012 * Math.sin(k * 4) : .312 - .15 * ((k - .72) / .28) ** 1.7, q = Math.abs(Math.sin(k * PI * (S ? 5.5 : 4))); prof.push([(b + (S ? .032 : .016) * Math.sqrt(q) - .012) * (S ? 1 : 1.08), y]); } prof.push([.10, .68], [.004, .68]);
  const torso = group(inked(mesh(lathe(prof, 64), jk, {uv: true, s: [1, 1, .87]}))), fz = S ? .285 : .292;
  const stitch = (x0, y0, x1, y1, n, z, col = '#fbf0d8') => { const m = mat(col, {roughness: .7}), d = V(x1 - x0, y1 - y0, 0).normalize(); for (let i = 0; i < n; i++) { const k = (i + .5) / n, q = mesh(new THREE.CapsuleGeometry(.0045, .018, 3, 6), m, {p: [lerp(x0, x1, k), lerp(y0, y1, k), z], shadow: false}); q.quaternion.setFromUnitVectors(V(0, 1, 0), d); torso.add(q); } };
  if (S) { torso.add(mesh(rbox(.032, .62, .03, .012), mat('#f3efe4', {roughness: .5}), {p: [0, .26, fz]}), mesh(rbox(.035, .08, .025, .01), mat('#d8a640', {metalness: .8, roughness: .3}), {p: [0, .52, fz + .012]}), ...[-1, 1].map((s) => mesh(rbox(.14, .10, .04, .016), jk2, {p: [s * .165, .06, .252], r: [0, s * .55, 0]})), mesh(rbox(.12, .10, .03, .01), mat('#e2662c', {roughness: .85}), {p: [.15, .30, .262], r: [0, .5, .14]})); stitch(.10, .345, .20, .357, 4, .29); stitch(.10, .245, .20, .257, 4, .29); }
  else { [.08, .22, .36, .50].forEach((y) => torso.add(mesh(sph(.028), mat('#2a1c14', {roughness: .3}), {p: [0, y, .305]}))); }
  // шарф
  const stripe = canvasTex(256, 256, (c) => { const A = S ? ['#f2e3c4', '#e2463a'] : ['#5e6b58', '#48533f']; for (let i = 0; i < 8; i++) { c.fillStyle = A[S ? (i % 4 === 0 ? 1 : 0) : i % 2]; c.fillRect(0, i * 32, 256, 32); } c.fillStyle = 'rgba(0,0,0,.10)'; for (let x = 0; x < 256; x += 8) c.fillRect(x, 0, 3, 256); }), sm = mat('#ffffff', {roughness: .92, map: stripe});
  const rg = new THREE.TorusGeometry(.175, .068, 16, 60); torso.add(inked(mesh(rg, sm, {uv: true, p: [0, .635, .01], r: [PI / 2 - .1, 0, 0], s: [1, .95, 1.05]})), inked(mesh(rbox(.11, .30, .045, .02), sm, {uv: true, p: [-.13, .46, .285], r: [-.12, -.3, -.16]})));
  // шапка
  let cap;
  if (S) { const hat = mat('#ffffff', {map: knit('#ff8418', 'rgba(150,60,0,.45)'), roughness: .9}), band = mat('#ffffff', {map: knit('#e4580e', 'rgba(110,35,0,.5)'), roughness: .9});
    const dome = new THREE.SphereGeometry(1, 100, 30, 0, 2 * PI, 0, 1.62), dp = dome.attributes.position; for (let i = 0; i < dp.count; i++) { const x = dp.getX(i), y = dp.getY(i), z = dp.getZ(i), a = Math.atan2(z, x), q = 1 + .018 * Math.cos(a * 30) * Math.min(1, Math.hypot(x, z) * 1.6); dp.setXYZ(i, x * .352 * q, y * .30, z * .322 * q); } dome.computeVertexNormals();
    const bg = new THREE.LatheGeometry([[0, -.075], [.030, -.07], [.044, -.03], [.044, .025], [.030, .062], [0, .068]].map(([r, y]) => new THREE.Vector2(.335 + r, y)), 120), q = bg.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), a = Math.atan2(z, x), w = 1 + .016 * Math.cos(a * 34); q.setXYZ(i, x * w, q.getY(i), z * w * .925); } bg.computeVertexNormals();
    const pom = group(inked(mesh(sph(.085), mat('#fff3e6', {roughness: 1}))), fur('#fff3e6', 700, (i) => { const y = 1 - 2 * rnd(i), a = rnd(i + 3) * 2 * PI, w = Math.sqrt(1 - y * y), d = V(w * Math.cos(a), y, w * Math.sin(a)); return [d.clone().multiplyScalar(.082), d]; }, .036, .009)); pom.position.set(0, .37, -.02);
    cap = group(inked(mesh(dome, hat, {uv: true})), inked(mesh(bg, band, {uv: true, p: [0, -.005, 0]})), pom); cap.userData.pom = pom; cap.position.set(0, .385, -.02); cap.rotation.x = -.17; }
  else { const bl = mat('#43362c', {roughness: 1}), gr = '#948a80', dome = new THREE.SphereGeometry(1, 64, 24, 0, 2 * PI, 0, 1.55); dome.scale(.35, .30, .32); cap = group(inked(mesh(dome, bl)), mesh(tor(.33, .065, 64, 14), mat(gr, {roughness: 1}), {r: [PI / 2, 0, 0], s: [1, .93, 1]}), fur(gr, 1500, (i) => { const a = rnd(i) * 2 * PI, b = rnd(i + 1) * 2 * PI, c = V(Math.cos(a) * .33, 0, Math.sin(a) * .307), n = V(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)); return [c.addScaledVector(n, .062), n]; }, .034, .006));
    [[-1, false], [1, true]].forEach(([s, upK]) => { const e = group(inked(mesh(rbox(.07, .22, .15, .03), bl)), fur(gr, 260, (i) => [V(.037 * s, (rnd(i) - .5) * .19, (rnd(i + 2) - .5) * .12), V(s, 0, 0)], .03, .006)); e.position.set(.36 * s, upK ? .24 : -.06, 0); e.rotation.z = upK ? -s * .9 : s * .06; cap.add(e); }); cap.position.set(0, .385, -.02); cap.rotation.x = -.14; }
  const boot = () => group(inked(mesh(cyl(.128, .112, .24, 24), felt, {p: [0, .07, 0]})), inked(mesh(sph(.115), felt, {p: [0, -.045, .075], s: [1, .82, 1.75]})), mesh(rbox(.20, .045, .38, .02), tile('dark'), {p: [0, -.128, .07]}), mesh(tor(.128, .024, 32, 10), jk2, {p: [0, .19, 0], r: [PI / 2, 0, 0]}));
  const glove = mat(S ? '#f2a41c' : '#4c3a2a', {roughness: .55});
  return {sleeve: jk, pants, torso, cap, hand: glove, boot}; };
export const makeHero = (kind) => {
  const S = kind === 'sem', W = clothes(kind), root = new THREE.Group(), p = makePerson(false, W), Z = p.userData, body = Z.body, head = Z.head; p.scale.setScalar(K * (S ? 1 : .95)); root.add(p); p.position.y = PY * K * (S ? 1 : .95);
  if (!S) { head.scale.set(1.07, .98, 1.04);
    head.add(fur('#e4e0d8', 700, (i) => { const k = (rnd(i) - .5) * 2, q = V(k * .115, .098 - k * k * .045 + (rnd(i + 3) - .5) * .026, .285 - k * k * .06); return [q, V(k * .9, -.55, .35).normalize()]; }, .055, .0065));
    const fr = mat('#2c2f36', {metalness: .8, roughness: .3}); [-1, 1].forEach((s) => head.add(mesh(tor(.070, .009, 40, 10), fr, {p: [.100 * s, .262, .300]}), mesh(tube([V(.170 * s, .27, .292), V(.27 * s, .275, .17), V(.30 * s, .25, -.01)], .007, 16), fr))); head.add(mesh(tube([V(-.032, .275, .305), V(0, .29, .315), V(.032, .275, .305)], .007, 10), fr)); }
  if (S) body.add(mesh(tube([V(.27, .40, .14), V(.33, .22, .18), V(.315, .09, .21)], .006, 12), mat('#e2463a')), inked(mesh(sph(.06), mat('#e2463a', {roughness: .9}), {p: [.315, .02, .21], s: [.75, 1.15, .5]})));
  const bare = skin(), H = [0, 1].map(() => ({g: null, key: ''})), M4 = new THREE.Matrix4();
  root.userData = {p, body, head, S,
    // o: armL, armR, lean, yaw, pitch, roll, brow, frown, mouth, smile, shut, wide, walk (фаза), stride, sit
    pose: (o = {}) => { const t = o.t || 0, walk = o.walk ?? null, sit = o.sit || 0;
      const arm = (a, i) => { const s = i ? 1 : -1; return !a ? V(s * .40, .02, .14) : a.mode === 'hold' ? V(s * .3, .2, .3) : a.p; };
      Z.pose({t, stand: true, footY: -.80, yaw: o.yaw || 0, pitch: o.pitch || 0, roll: o.roll || 0, lean: o.lean || 0, side: o.side || 0, brow: o.brow || 0, frown: o.frown || 0, open: o.mouth || 0, smile: o.smile || 0, wide: o.wide || 1, shut: !!o.shut, armL: arm(o.armL, 0), armR: arm(o.armR, 1), gripL: !!o.armL?.fist, gripR: !!o.armR?.fist});
      p.position.y = (PY - sit * .28 + (walk === null ? 0 : .025 * Math.abs(Math.sin(walk)))) * K * (S ? 1 : .95);
      if (W.cap.userData.pom) W.cap.userData.pom.position.x = .015 * Math.sin(t * 5.2);
      // ноги: шаг и присед
      Z.legs.forEach((leg, i) => { const s = i ? 1 : -1, ph = walk === null ? 0 : walk + (i ? PI : 0), st = o.stride ?? 1, foot = V(s * .15, -.80 + sit * .28 + (walk === null ? 0 : .11 * Math.max(0, Math.cos(ph)) * st), (walk === null ? 0 : .22 * Math.sin(ph) * st) + sit * .02); leg.userData.set(V(s * .13, -.12, 0), foot, V(0, 0, 1)); const f = leg.children[1]; f.quaternion.identity(); f.rotation.set(walk === null ? 0 : -.3 * Math.sin(ph) * st, .08 * s, 0); });
      // руки с предметом
      const out = [o.armL, o.armR].map((a, i) => { const h = H[i], tip = Z.arms[i].children[1], side = i ? 1 : -1; if (h.g) h.g.visible = false; tip.visible = true; if (!a || a.mode !== 'hold') return a ? a.p : null;
        const key = [a.a, a.b, a.s || side, !!a.bare].join(); if (h.key !== key) { if (h.g) body.remove(h.g); h.g = holdHand(a.bare ? bare : W.hand, a.a, a.b, a.s || side); body.add(h.g); h.key = key; }
        const Y = a.up.clone().normalize(), Zf = a.front.clone().addScaledVector(Y, -a.front.dot(Y)).normalize(), X = V().crossVectors(Y, Zf); h.g.quaternion.setFromRotationMatrix(M4.makeBasis(X, Y, Zf)); h.g.visible = true; tip.visible = false;
        const w = h.g.userData.wrist.clone().applyQuaternion(h.g.quaternion), c = a.c.clone(), wr = c.clone().add(w), sh = V(side * .25, .61, .02), reach = wr.clone().sub(sh); if (reach.length() > .69) { wr.copy(sh).addScaledVector(reach.normalize(), .69); c.copy(wr).sub(w); }
        Z.arms[i].userData.set(sh, wr, V(side * .9, -.55, -.35)); tip.visible = false; h.g.position.copy(c); return c; });
      return out; },
    // точка мира -> координаты тела героя (без наклона head)
    local: (w, lean = 0, sit = 0) => { const v = w.clone().sub(root.position).applyAxisAngle(V(0, 1, 0), -root.rotation.y).divideScalar(K * (S ? 1 : .95)); v.y -= PY - sit * .28; return v.applyAxisAngle(V(1, 0, 0), -lean); }};
  root.userData.pose({});
  return root; };
