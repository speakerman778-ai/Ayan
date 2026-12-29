// Проба движения: 7 секунд, день, игра телом. Позы с замахом, перелётом и удержанием.
import {THREE, V, M, W, H, rnd, reseed, box, group, glow} from './lib.js';
import {person} from './body.js';
import {face} from './face.js';
import {square} from './locs.js';
import {createLook} from './look.js';

const cl = (x) => Math.min(1, Math.max(0, x)), mix = (a, b, k) => a + (b - a) * k, sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const back = (x) => { x = cl(x) - 1; return 1 + 2.6 * x * x * x + 1.6 * x * x; }, out = (x) => 1 - (1 - cl(x)) ** 3;
// ---- позы: [старт, длительность, поза, кривая]; канал не указан — держится прежний
const ZERO = {x: 0, y: 0, z: 0, ry: 0, lean: 0, tilt: 0, hx: 0, hy: 0, hz: 0, lx: 0, lz: -.08, rx: 0, rz: .08, ll: 0, rl: 0, sq: 1};
const LAG = {hx: .05, hy: -.04, hz: .06, lx: .03, lz: .04, rx: .03, rz: .04}; // голова ведёт взглядом, руки догоняют
const at = (keys, ch, t) => { let v = ZERO[ch]; const lag = LAG[ch] ?? 0; for (const [s, d, p, e = back] of keys) { if (p[ch] === undefined) continue; if (d === .01) { if (t >= s - 1e-6) v = p[ch]; else if (s) break; else v = p[ch]; continue; } if (t - lag < s) break; v = mix(v, p[ch], e((t - lag - s) / d)); } return v; };

const FT = new Map(), tex = (k) => { const id = JSON.stringify(k); if (!FT.has(id)) { const x = new THREE.CanvasTexture(face(k)); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; FT.set(id, x); } return FT.get(id); };
const COLS = ['#d8283a', '#2a50b0', '#e8a020', '#7a2a90', '#1f8a5a'];
const mkStack = (p) => { const g = new THREE.Group(); g.slabs = COLS.map((c, i) => box(g, 1.9 - i * .08, .24, 1, M(c), 0, i * .24, 0, .09)); p.add(g); return g; };

let R, look, S, out2, ctx; const cam = new THREE.PerspectiveCamera(30, W / H, .1, 300), D = new THREE.Object3D();
const build = () => {
  const sc = new THREE.Scene(); reseed(101); square(sc, {evening: false}); const L = []; sc.traverse((o) => (o.isHemisphereLight || o.isDirectionalLight) && L.push(o)); L.forEach((l) => l.removeFromParent()); sc.userData.noCloseUp = true;
  const mk = (id) => { const p = person(id, {f: {who: id, emo: 'smile'}}), o = new THREE.Group(); o.add(p); sc.add(o); const fm = p.head.children.find((m) => m.material?.map?.image?.who);
    const hair = new THREE.Group(); p.head.children.slice(1).filter((m) => m !== fm).forEach((m) => hair.add(m)); p.head.add(hair); return {o, p, fm, hair, id}; };
  const a = mk('artem'), g = mk('grom'), held = mkStack(a.p), flying = mkStack(sc);
  const inst = (n, geo, m) => { const q = new THREE.InstancedMesh(geo, m, n); q.frustumCulled = false; sc.add(q); q.s = Array.from({length: n}, () => [rnd(0, 6.28), rnd(.15, 1), rnd(0, 1), rnd(.6, 1.5)]); return q; };
  held.position.set(0, 2.6, 1.75);
  S = {sc, a, g, held, flying, water: inst(420, new THREE.SphereGeometry(.13, 8, 6), M('#e8faff', {emissive: '#9adcf4', emissiveIntensity: .45})), spark: inst(26, new THREE.OctahedronGeometry(.09), glow('#5ae0ff', 3))};
  look.apply(sc, 'day', V(0, 3, 1), {size: 15});
};
const put = (m, f) => { m.s.forEach((s, i) => { const r = f(s, i); if (r) { D.position.set(r[0], r[1], r[2]); D.scale.setScalar(r[3]); } else D.scale.setScalar(0); D.rotation.set(s[0], s[1] * 9, 0); D.updateMatrix(); m.setMatrixAt(i, D.matrix); }); m.instanceMatrix.needsUpdate = true; };
const act = (c, keys, t, emo, mouth, wind = 0) => {
  const v = {}; for (const ch in ZERO) v[ch] = at(keys, ch, t); const br = Math.sin(t * 3.2 + (c.id === 'grom' ? 1 : 0));
  c.o.visible = true; c.o.position.set(v.x, v.y, v.z); c.o.rotation.y = v.ry; c.o.scale.set(1 / Math.sqrt(v.sq), v.sq, 1 / Math.sqrt(v.sq));
  c.p.rotation.set(v.lean, 0, v.tilt); c.p.head.rotation.set(v.hx + br * .015, v.hy, v.hz); c.p.head.position.y = 4.62 + br * .02;
  c.p.arms[0].rotation.set(v.lx, 0, v.lz - br * .025); c.p.arms[1].rotation.set(v.rx, 0, v.rz + br * .025);
  c.p.legs[0].rotation.set(v.ll - v.lean, 0, -v.tilt); c.p.legs[1].rotation.set(v.rl - v.lean, 0, -v.tilt);
  // волосы отстают от головы
  const w = (ch, k) => at(keys, ch, t) - at(keys, ch, t - k); c.hair.rotation.set(-Math.max(-.16, Math.min(.16, (w('hx', .09) + w('lean', .09)) * .5)), 0, -Math.max(-.16, Math.min(.16, (w('hz', .09) + w('tilt', .09) + w('ry', .09) * .4) * .5)));
  c.hair.position.y = Math.max(-.02, Math.min(.12, -w('y', .08) * .1));
  if (c.p.cape) { c.p.cape.rotation.x = .12 + wind * .5 + Math.sin(t * 7) * .05 * (1 + wind); }
  if (t % 2.3 < .1 && !['scream', 'closed'].includes(emo)) emo = 'closed';
  c.fm.material.map = c.fm.material.emissiveMap = tex({who: c.id, emo, ...(mouth ? {mouth} : {})});
};
const view = (fov, p, l) => { cam.fov = fov; cam.position.set(...p); cam.lookAt(...l); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return V(...l); };

// ---- роли на всю пробу
const A = [
  [0, .01, {x: -1.75, z: 3, ry: .8, hx: .1}], [.55, .3, {hx: -.12, hz: -.1}], [1.35, .22, {lean: -.12, lx: -1.2, rx: -1.2, hx: -.1, ll: .15, rl: -.25}],
  [1.85, .16, {lean: -.42, x: -2.4, lx: -1.45, rx: -1.45, ll: -.55, rl: .35, y: -.12, hx: -.2, sq: .93}, out], [2.05, .3, {x: -2.2, lean: .22, ll: .3, rl: -.4, sq: 1.03}], [2.4, .35, {lean: 0, ll: 0, rl: 0, y: 0, sq: 1, hx: 0}],
  [2.7, .3, {tilt: .2, hz: -.28, hy: .1, ry: .45}],
  [3.3, .01, {tilt: 0, hz: .05, hy: .25, hx: .18, ry: .1, lx: -1.25, rx: -1.25}], [3.45, .3, {hy: -.1, hx: 0, hz: -.16}], [3.6, .25, {rx: -.9, rz: .35, lx: -1.45}, sm], [3.85, .22, {rx: -2.3, rz: -.12, tilt: -.05}], [4.12, .09, {rx: -2.0, rz: -.2, hx: .1, sq: .97}, out], [4.24, .2, {sq: 1, hx: 0}],
  [5.75, .01, {x: -1.65, z: 4.4, ry: .35, hy: .75, hx: -.05, hz: 0, tilt: 0, lx: -.1, rx: -.1, rz: .1, lz: -.1}], [6.15, .28, {hy: -.25, hz: .14, ry: .05}], [6.35, .12, {y: -.08, sq: .96}, sm], [6.47, .25, {y: .05, sq: 1.02, lx: -.75, rx: -.75, lz: -.75, rz: .75, hz: .26, hx: -.1}], [6.9, .3, {y: 0, sq: 1, lz: -.5, rz: .5}]];
const G = [
  [0, .01, {x: 1.75, z: 2.2, y: 1.1, ry: -.75, lz: -.75, rz: .75, lean: -.1, ll: .15, rl: -.2}], [.1, .3, {rx: -1.5, rz: -.1, lean: .16, hx: .06, hz: .12}], [.62, .3, {lean: -.28, hx: -.35, rx: -.2, rz: .6, hz: 0}],
  [1.0, .32, {ry: -1.15, lx: .9, rx: .9, lean: -.32, y: .85, hx: .1}, sm], [1.34, .14, {ry: -.6, lx: -1.9, rx: -1.9, lean: .5, y: 1.35, ll: .6, rl: .3}, out], [1.6, .4, {lean: .1, lx: -.4, rx: -.4, ll: .1, rl: -.1}],
  [4.3, .01, {x: 1.4, y: 3.2, z: 0, ry: -.25, lean: 0, lx: 0, rx: 0, lz: -.95, rz: .95, hx: -.15, hy: 0, hz: 0, ll: .1, rl: -.1}], [4.5, .12, {y: 2.85, hx: .1}, out], [4.66, .14, {hx: .55}], [4.95, .12, {hx: -.12, hy: .1}],
  [5.12, .14, {y: 3.35, lz: -2.5, rz: 2.5, ll: -.5, rl: .5, sq: 1.08}, out], [5.36, .4, {y: -7, sq: 1.18, lz: -2.95, rz: 2.95}, (x) => cl(x) ** 2]];
const CUT = [0, 1.85, 3.3, 4.3, 5.75, 7.2];

window.init = async () => { R = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); R.setSize(W, H); look = createLook(R); out2 = document.createElement('canvas'); out2.width = W; out2.height = H; ctx = out2.getContext('2d', {alpha: false}); };
window.shot = async (t) => {
  if (!S) build(); const {a, g, held, flying} = S, n = CUT.findLastIndex((c) => t >= c), k = (t - CUT[n]) / (CUT[n + 1] - CUT[n]); let look1;
  a.o.visible = g.o.visible = held.visible = flying.visible = false; put(S.water, () => null); put(S.spark, () => null); g.p.rotation.order = 'XYZ';
  if (n === 0) {
    act(a, A, t, t < .55 ? 'calm' : t < 1.35 ? 'squint' : 'worry', t > 1.35 ? 'o' : 'line');
    g.p.cape.visible = true; act(g, G, t, t > .62 && t < 1 ? 'happy' : t < .62 ? 'smile' : 'squint', t < .62 ? (t * 9 | 0) % 2 ? 'open' : 'small' : 'open', .6);
    g.o.position.y += Math.sin(t * 4) * .06 + (t > .7 && t < 1.05 ? Math.abs(Math.sin(t * 22)) * .07 : 0);
    // стопка плащей: в руках Грома, потом летит
    flying.visible = true; const f = cl((t - 1.4) / .5), hand = V(1.75 - 1.0, 3.2 + g.o.position.y - .9, 3.1), w = cl((t - 1) / .3); hand.x += w * 1.2 * (1 - f); hand.z -= w * 1.1 * (1 - f); hand.y -= w * .5 * (1 - f);
    flying.position.lerpVectors(hand, V(-.6, 3.3, 4.2), f); flying.position.y += Math.sin(f * Math.PI) * 1.5; flying.rotation.set(f * 1.2, -.75, f * 6.28); flying.visible = t > .95; flying.scale.setScalar(sm((t - .95) / .12) || .001);
    look1 = view(42, [mix(-1.1, -.4, k), 1.9, mix(18, 16.6, sm(k))], [0, 4.3, 2]);
  } else if (n === 1) {
    act(a, A, t, t < 2.35 ? 'squeeze' : 'squint', t < 2.35 ? 'wavy' : 'line'); held.visible = true; held.position.y = 2.6; held.rotation.z = Math.sin(Math.max(0, t - 1.95) * 13) * .13 * Math.exp(-(t - 1.95) * 2.5);
    look1 = view(37, [mix(.4, -.6, sm(k)), 2.8, 15.6], [-1.9, 3.9, 3]);
  } else if (n === 2) {
    act(a, A, t, t < 3.45 ? 'closed' : t < 4.1 ? 'squint' : 'smile', t < 3.6 ? 'line' : 'smirk'); held.visible = true; { const q = Math.max(0, t - 3.58); held.position.y = Math.max(.05, 2.6 - 14 * q * q); held.rotation.z = Math.min(.12, q * .6); }
    const h = V(.95, 1.55, .75).applyEuler(a.p.arms[1].rotation), q = cl((t - 4.12) / .3);
    if (t > 4.12) { const w = a.p.arms[1].localToWorld(V(0, -2, .3)); put(S.spark, ([r, u, v, s]) => q < 1 ? [w.x + Math.cos(r) * q * 1.6 * u, w.y + Math.sin(r) * q * 1.6 * u, w.z + v * .6, s * (1 - q) * 1.7] : null); }
    look1 = view(33, [mix(-.9, -1.4, sm(k)), 3.7, mix(16, 14.8, sm(k))], [-1.6, 4.35, 3]);
  } else if (n === 3) {
    g.p.cape.visible = true; act(g, G, t, t < 4.5 ? 'smile' : t < 4.95 ? 'worry' : 'scream', t < 4.5 ? 'open' : t < 4.95 ? 'line' : 'scream', t > 5.3 ? -.8 : .5);
    if (t > 5.1) { g.p.arms[0].rotation.z += Math.sin(t * 34) * .35; g.p.arms[1].rotation.z -= Math.sin(t * 34 + 1) * .35; g.p.legs[0].rotation.x += Math.sin(t * 30) * .5; g.p.legs[1].rotation.x -= Math.sin(t * 30) * .5; }
    look1 = view(42, [-.2, 2.6, 15], [1.3, 6.2, 0]);
  } else {
    act(a, A, t, t < 6.15 ? 'calm' : 'happy', t < 6.15 ? 'line' : 'smile');
    // Гром вниз головой в фонтане, ноги дрыгаются
    act(g, [], t, 'squeeze', 'wavy'); const d = cl((t - 5.75) / .16), kick = Math.max(0, 1 - (t - 5.9) / 1.6); g.o.position.set(2.1, mix(12, 6.2, d), -5.2); g.o.rotation.y = Math.PI; g.p.cape.visible = false; g.p.rotation.set(Math.PI, 0, Math.sin(t * 15) * .06 * kick); g.p.legs[0].rotation.x = Math.sin(t * 17) * .75 * kick + .25; g.p.legs[1].rotation.x = -Math.sin(t * 17) * .75 * kick - .3; g.p.arms[0].rotation.z = -.9; g.p.arms[1].rotation.z = .9;
    const e = (t - 5.88) * 1.25; if (e > 0) put(S.water, ([r, u, v, s]) => { const x = e - v * .22; if (x < 0 || x > 1.5) return null; const q = .7 + u * 3.6 * x; return [2.4 + Math.cos(r) * q, 1 + (3.2 + s * 4.2) * x - 6.2 * x * x, -5.4 + Math.sin(r) * q, 1.5 - x * .8]; });
    look1 = view(40, [mix(-.9, -1.3, sm(k)), 2.6, 18.5], [.35, 4.1, 2]);
  }
  look.render(S.sc, cam, {focus: cam.position.distanceTo(look1)}); ctx.drawImage(R.domElement, 0, 0); return out2.toDataURL('image/jpeg', .92).split(',')[1];
};
