// «Шестой»: весь ролик. window.init(); window.shot(t) -> jpeg
import {THREE, V, M, W, H, rnd, reseed, box, group, glow} from './lib.js';
import {person} from './body.js';
import {face} from './face.js';
import {square, roof, parade} from './locs.js';
import {createLook, porcelain} from './look.js';
import TL from './timing.json';

const clamp = (x) => Math.min(1, Math.max(0, x)), ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const PIV = 3; // середина тела: вокруг неё кувыркаются
const faces = new Map();
const faceTex = (k) => { const id = JSON.stringify(k); if (!faces.has(id)) { const t = new THREE.CanvasTexture(face(k)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; faces.set(id, t); } return faces.get(id); };

const cape = (p, color) => { const g = new THREE.PlaneGeometry(2.3, 3.3, 12, 16), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), t = (1.65 - y) / 3.3; q.setXYZ(i, x * (1 + t * .5), y, -t * .7); } g.computeVertexNormals(); const m = new THREE.Mesh(g, M(color, {side: THREE.DoubleSide})); m.position.set(0, 2.34, -.6); m.castShadow = true; p.add(m); p.cape = m; };
const flap = (p, t, k) => { const c = p.cape; if (!c) return; const q = c.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i), s = (1.65 - y) / 3.3; q.setZ(i, -s * (.6 + k * 1.3) + Math.sin(q.getX(i) * 3 + t * (4 + k * 5) + s * 4) * (.08 + k * .2) * s); } q.needsUpdate = true; c.geometry.computeVertexNormals(); };

const CAST = {artem: {kind: 'artem', who: 'artem'}, vera: {kind: 'vera', who: 'vera'}, grom: {kind: 'grom', who: 'grom'}, roza: {kind: 'civ', who: 'vera', col: '#b8306a', cape: '#7a2a90'}, list: {kind: 'civ', who: 'grom', col: '#1f8a5a', cape: '#e8a020'}};
const cast = (scene) => {
  const o = {};
  for (const [id, c] of Object.entries(CAST)) {
    const p = person(c.kind, {col: c.col, style: 0, f: {who: c.who, emo: 'smile'}}), outer = new THREE.Group(); p.position.y = -PIV; outer.add(p); scene.add(outer);
    const fm = p.head.children.find((m) => m.material?.map?.image?.who); if (c.cape) cape(p, c.cape);
    o[id] = {outer, p, fm, who: c.who, id};
  }
  const v = o.vera; v.p.head.children[0].material = porcelain(); v.fm.material.emissiveIntensity = .22;
  for (const [c, i, x, y, z] of [['#fff0ee', 2, -.35, -1.05, 1.3], ['#ff9a58', 3.5, 1.55, .35, -.55]]) { const l = new THREE.PointLight(c, i, 5, 1.5); l.position.set(x, 4.62 + y, z); v.p.add(l); }
  // пирожок в руке Веры и плащи в руках Артёма
  const pie = group(v.p, .95, 2.55, 1.0); const b = new THREE.Mesh(new THREE.SphereGeometry(.4, 24, 16), M('#c07a2a', {roughness: .7})); b.scale.set(1.25, .7, .85); pie.add(b); box(pie, .75, .18, .7, M('#e8e0d0'), 0, -.24, 0); v.pie = pie;
  const st = group(o.artem.p, 0, 2.75, 1.05); ['#d8283a', '#2a50b0', '#e8a020', '#7a2a90', '#1f8a5a'].forEach((c, i) => box(st, 1.9 - i * .08, .22, .85, M(c), (i % 2) * .08 - .04, i * .21, 0, .09)); o.artem.stack = st;
  return o;
};

// частицы: брызги и искры силы
const cloud = (scene, n, mat, size) => { const m = new THREE.InstancedMesh(new THREE.OctahedronGeometry(size), mat, n); m.frustumCulled = false; scene.add(m); m.seeds = Array.from({length: n}, () => [rnd(0, 6.28), rnd(.2, 1), rnd(0, 1), rnd(.6, 1.6)]); return m; };
const D = new THREE.Object3D(), put = (m, f) => { m.seeds.forEach((s, i) => { const r = f(s, i); if (r) { D.position.set(r[0], r[1], r[2]); D.scale.setScalar(r[3] ?? 1); } else D.scale.setScalar(0); D.rotation.set(s[0], s[1] * 9, 0); D.updateMatrix(); m.setMatrixAt(i, D.matrix); }); m.instanceMatrix.needsUpdate = true; };

let R, look, out, ctx; const SETS = {};
const build = (name) => {
  const sc = new THREE.Scene(); reseed({square: 101, roof: 202, parade: 303}[name]);
  ({square: (s) => square(s, {evening: true}), roof, parade})[name](sc);
  const L = []; sc.traverse((o) => (o.isHemisphereLight || o.isDirectionalLight) && L.push(o)); L.forEach((l) => l.removeFromParent());
  sc.userData.noCloseUp = true;
  const c = cast(sc), water = cloud(sc, 320, M('#e4faff', {emissive: '#7ac8ee', emissiveIntensity: .8}), .11), sparks = cloud(sc, 90, glow('#5ae0ff', 3), .07);
  const red = new THREE.PointLight('#ff2030', 0, 60, 1); red.position.set(0, 12, 8); sc.add(red);
  const shadow = new THREE.Group(); const sm = new THREE.MeshBasicMaterial({color: '#05020a', fog: false});
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(rnd(2.5, 5.5), 24, 18), sm); m.position.set(rnd(-9, 9), rnd(-3, 7), rnd(-3, 2)); shadow.add(m); }
  for (const x of [-2.6, 2.6]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.7, 20, 14), new THREE.MeshBasicMaterial({color: '#ff3038', fog: false})); e.position.set(x, 4, 7.5); e.scale.y = .5; shadow.add(e); }
  shadow.visible = false; shadow.position.set(0, 0, -36); sc.add(shadow);
  const fog = sc.fog; look.apply(sc, name === 'roof' ? 'night' : 'sunset', V(0, 4.6, name === 'roof' ? 3.5 : name === 'parade' ? -8 : 4), {size: 16});
  // конфетти падает; на крупном плане прячем, чтобы не лезло в лицо
  const conf = []; if (name === 'parade') sc.traverse((o) => { if (o.isInstancedMesh && o.geometry.type === 'PlaneGeometry') { o.base = o.instanceMatrix.array.slice(); o.frustumCulled = false; conf.push(o); } });
  return (SETS[name] = {sc, c, water, sparks, red, shadow, fog, conf});
};

// ---------- камера ----------
const cam = new THREE.PerspectiveCamera(30, W / H, .1, 300);
const frame = (fov, pos, at) => { cam.fov = fov; cam.position.set(...pos); cam.lookAt(...at); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return V(...at); };
const closeOn = (x, z, k, o = {}) => { const d = (o.d ?? 10.6) * (1 - .07 * k), y = o.y ?? 0; return frame(o.fov ?? 21.5, [x + (o.side ?? 0), y + 4.75 + (o.h ?? 0), z + d], [x, y + 4.5, z]); };

// ---------- планы: ставят героев и камеру ----------
const put1 = (a, x, z, ry = 0, y = 0, rx = 0, rz = 0) => { a.outer.visible = true; a.outer.position.set(x, y + PIV, z); a.outer.rotation.set(rx, ry, rz); return a; };
const arms = (a, l = [0, 0, -.06], r = [0, 0, .06]) => { a.p.arms[0].rotation.set(...l); a.p.arms[1].rotation.set(...r); };
const head = (a, x = 0, y = 0, z = 0) => a.p.head.rotation.set(x, y, z);
const emo = (a, e, mouth) => { a.emo = e; a.mouth = mouth; };
const fly = (a, t, x, y, z, ry = 0, ph = 0) => { put1(a, x, z, ry, y + Math.sin(t * 1.7 + ph) * .25, .22, Math.sin(t + ph) * .06); arms(a, [-.2, 0, -.5], [-2.7, 0, .15]); a.p.legs[0].rotation.x = .25; a.p.legs[1].rotation.x = -.1; a.wind = 1; };
const HEROES = ['grom', 'vera', 'roza', 'list'];
const splash = (S, k, x, z) => put(S.water, ([a, r, q, s]) => { const t = k * 1.5 - q * .25; if (t < 0 || t > 1.3) return null; const d = .5 + r * 3.2 * t; return [x + Math.cos(a) * d, .8 + (2 + s * 3.2) * t - 4.4 * t * t, z + Math.sin(a) * d, 1.4 - t * .7]; });
const power = (S, t, a, amt = 1) => { const p = a.outer.position; put(S.sparks, ([ang, r, q, s], i) => { if (i / 90 > amt) return null; const u = (q + t * .35 * s) % 1; return [p.x + Math.cos(ang + t * s) * (1 + r * .8), p.y - 2.4 + u * 4.6, p.z + Math.sin(ang + t * s) * (.8 + r * .6), .4 + Math.sin(u * 3.14)]; }); };
const plaza = [['grom', -3.0], ['roza', -1.1], ['vera', .9], ['list', 2.9]];

const SHOTS = {
  sky: {set: 'square', f: (S, c, t, k) => { fly(c.grom, t, mix(-3.4, .2, ease(k)), mix(8.6, 8.1, k), -1, .45); emo(c.grom, 'smile', 'open'); head(c.grom, -.15, -.2); return frame(40, [0, 4.6, 17 - k * 1.2], [0, 10.6, -1]); }},
  art_hook: {set: 'square', f: (S, c, t, k) => { put1(c.artem, 0, 7, .06); head(c.artem, .12, -.04, -.08); emo(c.artem, 'squint', 'smirk'); arms(c.artem, [0, 0, -.06], [-.3, 0, mix(.1, .55, ease(k * 2))]); c.artem.stack.visible = false; power(S, t, c.artem, ease(k * 1.6) * .5); return closeOn(0, 7, k); }},
  fall: {set: 'square', f: (S, c, t, k) => { const fall = clamp(k / .5), y = mix(9, -.6, fall * fall); put1(c.grom, 2.3, -5.6, -.2, y, 0, 1.6 + k * 2.6); arms(c.grom, [0, 0, -2.5], [0, 0, 2.2]); c.grom.p.legs[0].rotation.z = -.5; emo(c.grom, 'scream', 'scream'); if (k > .45) splash(S, k - .45, 2.3, -5.8); return frame(38, [-.5, 5.4, 15 - k], [1.4, mix(5.6, 3, ease(k * 1.4)), -5]); }},
  team: {set: 'square', f: (S, c, t, k) => { plaza.forEach(([id, x], i) => { put1(c[id], x, 1.2 - Math.abs(x) * .2, -x * .05); emo(c[id], 'smile'); arms(c[id], [0, 0, -.45], [0, 0, .45]); }); put1(c.artem, mix(4.2, 4.9, k), 4.6, -.45); emo(c.artem, 'calm', 'line'); head(c.artem, .14, -.25); c.artem.stack.visible = true; arms(c.artem, [-1.15, 0, .1], [-1.15, 0, -.1]); power(S, t, c.vera, .25); return frame(42, [.6, 6.4, 20.5 - k * 1.5], [.6, 3.9, 1]); }},
  laundry: {set: 'square', f: (S, c, t, k) => { put1(c.artem, -.5, 7, .2); head(c.artem, .22, -.1, .06); emo(c.artem, 'calm', 'frown'); c.artem.stack.visible = true; arms(c.artem, [-1.15, 0, .1], [-1.15, 0, -.1]); fly(c.grom, t, mix(-5, -1.5, k), 8.2, -8, .5, 1); fly(c.vera, t, mix(1.5, 3.6, k), 9.6, -11, .4, 2); return frame(36, [.2, 5.6, 19 - k], [0, 5.1, 3]); }},
  art_sad: {set: 'square', f: (S, c, t, k) => { put1(c.artem, 0, 7, -.14); head(c.artem, .2, .05, .1); emo(c.artem, k < .5 ? 'calm' : 'closed', 'frown'); c.artem.stack.visible = false; return closeOn(0, 7, k, {side: -.5}); }},
  grom_mock: {set: 'square', f: (S, c, t, k) => { put1(c.grom, 0, 7, .1); head(c.grom, -.14, -.08, .1); emo(c.grom, 'squint', 'smirk'); arms(c.grom, [0, 0, -.2], [-1.3, 0, .2 + Math.sin(t * 5) * .06]); return closeOn(0, 7, k, {fov: 27, d: 10.6, h: -.6}); }},
  art_react: {set: 'square', f: (S, c, t, k) => { put1(c.artem, 0, 7, .1); head(c.artem, mix(0, .25, ease(k * 2)), 0, -.05); emo(c.artem, k < .55 ? 'worry' : 'closed', 'frown'); c.artem.stack.visible = false; return closeOn(0, 7, k, {d: 9.6}); }},
  roof_wide: {set: 'roof', f: (S, c, t, k) => { put1(c.artem, -1.3, 3.4, .3); emo(c.artem, 'closed'); head(c.artem, .15); c.artem.stack.visible = false; put1(c.vera, mix(3.4, 1.2, ease(k)), 3.8, -.6); emo(c.vera, 'calm'); c.vera.pie.visible = false; c.vera.p.legs[0].rotation.x = Math.sin(t * 7) * .45 * (1 - k); c.vera.p.legs[1].rotation.x = -c.vera.p.legs[0].rotation.x; return frame(33, [0, 6, 21 - k], [0, 4.2, 3]); }},
  vera_ask: {set: 'roof', f: (S, c, t, k) => { put1(c.vera, 1.2, 4, -.1); head(c.vera, .03, -.05, -.1); emo(c.vera, 'calm'); c.vera.pie.visible = false; return closeOn(1.2, 4, k); }},
  vera_blood: {set: 'roof', f: (S, c, t, k) => { put1(c.vera, 1.2, 4, -.18); head(c.vera, .1, -.08, .08); emo(c.vera, k < .75 ? 'worry' : 'calm'); c.vera.pie.visible = false; return closeOn(1.2, 4, k, {side: -.9, d: 10}); }},
  art_night: {set: 'roof', f: (S, c, t, k) => { put1(c.artem, -1.3, 3.4, .2); head(c.artem, .06, .08, -.06); emo(c.artem, k < .45 ? 'calm' : 'smile', 'smile'); c.artem.stack.visible = false; return closeOn(-1.3, 3.4, k, {side: .7}); }},
  vera_pie: {set: 'roof', f: (S, c, t, k) => { put1(c.vera, .8, 4, -.3); head(c.vera, .02, -.1, .12); emo(c.vera, 'smile'); c.vera.pie.visible = true; arms(c.vera, [0, 0, -.1], [-1.25, 0, -.2]); return closeOn(.95, 4, k, {fov: 27, d: 10.4, h: -.5}); }},
  two_night: {set: 'roof', f: (S, c, t, k) => { put1(c.artem, -1.1, 3.6, .45); put1(c.vera, 1.0, 3.8, -.45); emo(c.artem, 'happy', 'smile'); emo(c.vera, 'happy', 'smile'); head(c.artem, 0, .2, -.08); head(c.vera, 0, -.2, .1); c.artem.stack.visible = false; c.vera.pie.visible = true; arms(c.vera, [0, 0, -.1], [-1.1, 0, -.2]); return frame(30, [0, 5.2, 19 - k * 1.4], [0, 4.2, 3]); }},
  parade_wide: {set: 'parade', f: (S, c, t, k) => { onStage(c, t); return frame(50, [0, 10.4 - k, 17 - k * 2], [0, 4.8, -10]); }},
  parade_heroes: {set: 'parade', f: (S, c, t, k) => { onStage(c, t); return frame(34, [mix(-3, 3, ease(k)), 6.6, 8], [mix(-1, 1, k), 5.3, -8]); }},
  art_stage: {set: 'parade', f: (S, c, t, k) => { onStage(c, t); put1(c.artem, mix(6.4, 4.3, ease(k)), -7.2, -.5, 1.97); c.artem.stack.visible = true; arms(c.artem, [-1.15, 0, .1], [-1.15, 0, -.1]); emo(c.artem, 'smile', 'small'); c.artem.p.legs[0].rotation.x = Math.sin(t * 7) * .4 * (1 - k); c.artem.p.legs[1].rotation.x = -c.artem.p.legs[0].rotation.x; return frame(30, [3.6, 7, 6 - k], [3.4, 5.7, -7.6]); }},
  grom_push: {set: 'parade', f: (S, c, t, k) => { onStage(c, t); put1(c.grom, -.3, -7, .25, 2.85); head(c.grom, .12, .1); emo(c.grom, 'scream', 'frown'); arms(c.grom, [0, 0, -.2], [-1.5, 0, -.25]); put1(c.artem, 4.4, -7.2, -.5, 1.97); c.vera.outer.visible = false; return closeOn(-.3, -7, k, {y: 2.85, fov: 30, d: 11, h: -1}); }},
  art_ok: {set: 'parade', f: (S, c, t, k) => { put1(c.artem, 0, -5.4, 0, 1.97); head(c.artem, mix(.22, .04, ease(k * 1.4)), 0, -.03); emo(c.artem, k < .55 ? 'closed' : 'calm', 'line'); c.artem.stack.visible = false; return closeOn(0, -5.4, k, {y: 1.97}); }},
  art_quit: {set: 'parade', cold: 1, f: (S, c, t, k) => { put1(c.artem, 0, -5.4, 0, 1.97); head(c.artem, -.02); emo(c.artem, 'squint', 'smirk'); c.artem.stack.visible = false; arms(c.artem, [0, 0, -.1], [-.4, 0, mix(.1, .9, ease(k * 2.4))]); power(S, t * 1.6, c.artem, ease(k * 2)); return closeOn(0, -5.4, ease(k) * 2, {y: 1.97}); }},
  drop: {set: 'parade', cold: 1, f: (S, c, t, k) => { [['grom', 0], ['roza', -2.6], ['list', 2.6]].forEach(([id, x], i) => { const q = clamp((k - .08 - i * .14) / .3), y = mix(6.4 + i * .3, 1.97, q * q); put1(c[id], x, -8.4, 0, y, q >= 1 ? .12 : -.3 * q, (i - 1) * .5 * (1 - q) + (q >= 1 ? (i - 1) * .2 : 0)); emo(c[id], q < 1 ? 'scream' : 'squeeze', q < 1 ? 'scream' : 'wavy'); arms(c[id], [0, 0, q < 1 ? -2.4 : -.7], [0, 0, q < 1 ? 2.4 : .7]); if (q >= 1) c[id].p.legs.forEach((l) => l.rotation.x = -1.35); if (q >= 1) c[id].outer.position.y -= 1.2; }); fly(c.vera, t, -1.3, 7.6, -10, .1); put1(c.artem, 4.4, -7, -.6, 1.97); emo(c.artem, 'calm', 'line'); c.artem.stack.visible = false; return frame(48, [0, 9.4, 15], [0, 5.4, -10]); }},
  vera_air: {set: 'parade', f: (S, c, t, k) => { fly(c.vera, t, 0, 6.6, -8, 0); arms(c.vera, [0, 0, -.5], [0, 0, .5]); head(c.vera, .25, 0, .08); emo(c.vera, 'worry', 'small'); return closeOn(0, -8, k, {y: 6.6, fov: 30, d: 11, h: -.5}); }},
  grom_down: {set: 'parade', cold: 1, f: (S, c, t, k) => { put1(c.grom, 0, -5.6, 0, .85, -.05); c.grom.p.legs.forEach((l) => l.rotation.x = -1.4); arms(c.grom, [.5, 0, -.5], [-1.4, 0, .5]); head(c.grom, -.15, 0, .08); emo(c.grom, 'scream', 'scream'); return closeOn(0, -5.6, k, {y: .85, fov: 28, h: 1.2}); }},
  siren: {set: 'parade', alarm: 1, f: (S, c, t, k) => { put1(c.artem, 0, -5.4, .25, 1.97); head(c.artem, -.3 * ease(k * 2), .25 * ease(k * 2)); emo(c.artem, 'worry', 'small'); c.artem.stack.visible = false; return closeOn(0, -5.4, k, {y: 1.97, fov: 24}); }},
  shadow: {set: 'square', alarm: 1, cold: 1, f: (S, c, t, k) => { S.shadow.visible = true; S.shadow.position.set(0, mix(12, 26, ease(k)), -38); S.shadow.scale.setScalar(mix(1, 1.6, k)); put1(c.artem, -2.6, 5, 3.0); put1(c.grom, 1.9, 3.6, 3.25); c.grom.outer.position.y -= 1; c.grom.p.legs.forEach((l) => l.rotation.x = -1.4); c.artem.stack.visible = false; return frame(52, [0, 4.4, 17 - k], [0, mix(9, 16, ease(k)), -10]); }},
  grom_beg: {set: 'parade', cold: 1, f: (S, c, t, k) => { put1(c.grom, 0, -5.6, -.1, .85, .05); c.grom.p.legs.forEach((l) => l.rotation.x = -1.4); arms(c.grom, [-.9, 0, .2], [-1.2, 0, -.2]); head(c.grom, -.2, .05, -.12); emo(c.grom, k < .6 ? 'worry' : 'tear', 'wavy'); return closeOn(0, -5.6, k * 1.5, {y: .85, fov: 24, h: 1.4}); }},
  vera_no: {set: 'parade', f: (S, c, t, k) => { put1(c.vera, 0, -5.4, -.1, 1.97); head(c.vera, .05, 0, -.04); emo(c.vera, 'calm'); c.vera.pie.visible = false; return closeOn(0, -5.4, k, {y: 1.97, d: 10}); }},
  vera_hand: {set: 'parade', f: (S, c, t, k) => { put1(c.artem, -1.15, -5.4, .5, 1.97); put1(c.vera, 1.05, -5.4, -.5, 1.97); arms(c.artem, [0, 0, -.06], [0, 0, mix(.1, .55, ease(k * 2))]); arms(c.vera, [0, 0, -mix(.1, .55, ease(k * 2))], [0, 0, .06]); head(c.artem, .05, .3, -.05); head(c.vera, .03, -.3, .08); emo(c.artem, 'worry', 'small'); emo(c.vera, k < .7 ? 'smile' : 'tear', 'smile'); c.artem.stack.visible = false; c.vera.pie.visible = false; power(S, t, c.artem, ease(k)); return frame(27, [0, 7, 12.5 - k * 1.2], [0, 5.6, -5.4]); }},
  vera_land: {set: 'parade', f: (S, c, t, k) => { put1(c.vera, 1.05, -5.4, -.4, 1.97); emo(c.vera, 'closed', 'smile'); head(c.vera, .2, -.2, .1); c.vera.pie.visible = false; put1(c.artem, -1.15, -5.4, .4, 1.97 + ease((k - .35) / .65) * 1.1); emo(c.artem, k < .4 ? 'calm' : 'scream', k < .4 ? 'line' : 'o'); head(c.artem, .25); c.artem.stack.visible = false; power(S, t, c.artem); return frame(30, [0, 7, 13], [0, 5.6, -5.4]); }},
  art_rise: {set: 'parade', f: (S, c, t, k) => { const y = mix(3, 11.5, ease(k)); fly(c.artem, t, 0, y, -6, 0); arms(c.artem, [0, 0, -.8], [0, 0, .8]); head(c.artem, .1); emo(c.artem, 'calm', 'line'); c.artem.stack.visible = false; put1(c.vera, 2.2, -6, -.3, 1.97); head(c.vera, -.4, -.3); emo(c.vera, 'smile'); put1(c.grom, -2.6, -6.4, .3, .85); c.grom.p.legs.forEach((l) => l.rotation.x = -1.4); head(c.grom, -.45, .2); emo(c.grom, 'scream', 'o'); power(S, t, c.artem); return frame(40, [0, mix(5, 8, k), 14], [0, y + 3.2, -6]); }},
  art_eyes: {set: 'parade', f: (S, c, t, k) => { put1(c.artem, 0, -6, 0, 11.5); head(c.artem, .05, 0, -.06); emo(c.artem, k < .25 ? 'closed' : 'squint', k < .6 ? 'line' : 'smile'); c.artem.stack.visible = false; power(S, t, c.artem, .7); return closeOn(0, -6, ease(k) * 2.2, {y: 11.5}); }},
};
const onStage = (c, t) => { put1(c.grom, 0, -8.4, 0, 2.85); arms(c.grom, [0, 0, -.2], [0, 0, 2.6 + Math.sin(t * 5) * .08]); emo(c.grom, 'smile', 'open'); [['vera', -2.5, -7.4], ['roza', 2.5, -7.6], ['list', -4.4, -7.8]].forEach(([id, x, z], i) => { put1(c[id], x, z, -x * .06, 1.97); arms(c[id], [0, 0, i % 2 ? -.3 : -2.5 - Math.sin(t * 6 + i) * .15], [0, 0, .25]); emo(c[id], 'happy', 'open'); }); c.vera.pie.visible = false; };

// ---------- субтитры ----------
const COL = {A: '#ffffff', V: '#ff9ac8', G: '#ffd04a'};
const subs = (t) => {
  const w = TL.words.find((w) => t >= w.s - .02 && t < w.end); if (!w) return;
  const k = clamp((t - w.s + .02) / .11), s = .62 + .38 * k + Math.sin(k * Math.PI) * .08;
  ctx.save(); ctx.translate(W / 2, 1420); ctx.scale(s, s); ctx.font = '900 76px Inter'; const wd = ctx.measureText(w.w).width; if (wd > 960) ctx.scale(960 / wd, 960 / wd);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 20; ctx.strokeStyle = '#201c28'; ctx.strokeText(w.w, 0, 0); ctx.fillStyle = COL[w.who]; ctx.fillText(w.w, 0, 0); ctx.restore();
};

window.init = async () => {
  await document.fonts.load('900 90px Inter'); R = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); R.setSize(W, H); look = createLook(R);
  out = document.createElement('canvas'); out.width = W; out.height = H; ctx = out.getContext('2d', {alpha: false});
};
window.shot = async (t) => {
  const i = Math.max(0, TL.shots.findLastIndex((s) => t >= s.t0)), s = TL.shots[i], k = clamp((t - s.t0) / (s.t1 - s.t0));
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (s.n !== 'black') {
    const d = SHOTS[s.n], S = SETS[d.set] || build(d.set), c = S.c;
    for (const a of Object.values(c)) { a.outer.visible = false; a.emo = 'calm'; a.mouth = undefined; a.wind = 0; arms(a); head(a); a.p.legs.forEach((l) => l.rotation.set(0, 0, 0)); }
    c.artem.stack.visible = false; c.vera.pie.visible = false; S.shadow.visible = false; put(S.water, () => null); put(S.sparks, () => null);
    const at = d.f(S, c, t, k);
    for (const m of S.conf) { m.visible = cam.fov > 30; const a = m.instanceMatrix.array; for (let j = 0; j < m.count; j++) { const y = m.base[j * 16 + 13]; a[j * 16 + 13] = ((y - t * (.7 + (j % 7) * .09)) % 13 + 13) % 13; a[j * 16 + 12] = m.base[j * 16 + 12] + Math.sin(t * 1.5 + j) * .18; } m.instanceMatrix.needsUpdate = true; }
    Object.values(c).forEach((a, n) => {
      if (!a.outer.visible) return;
      const talking = TL.words.some((w) => CAST[a.id] && {artem: 'A', vera: 'V', grom: 'G'}[a.id] === w.who && t >= w.s && t < w.e);
      let e = a.emo, mouth = a.mouth;
      if (talking) mouth = (t * 9 | 0) % 2 ? 'open' : 'small';
      else if (!['happy', 'closed', 'squeeze'].includes(e) && (t + n * .9) % 3.3 < .12) e = 'closed';
      const tx = faceTex({who: a.who, emo: e, ...(mouth ? {mouth} : {})}); a.fm.material.map = a.fm.material.emissiveMap = tx;
      // дыхание
      a.p.head.position.y = 4.62 + Math.sin(t * 2.1 + n) * .012; a.p.head.rotation.z += Math.sin(t * 1.3 + n * 2) * .012; if (talking) a.p.head.rotation.x += Math.sin(t * 8) * .018;
      flap(a.p, t + n, a.wind);
    });
    const alarm = d.alarm ? .5 + .5 * Math.sin(t * 7) : 0; S.red.intensity = d.alarm ? 1.6 * alarm : 0;
    const post = d.cold ? {gain: [.86, .9, 1.14], sat: .86, contrast: 1.2, shadow: '#0c0830'} : d.alarm ? {gain: [1.05 + alarm * .1, .9, .95]} : undefined;
    look.render(S.sc, cam, {focus: cam.position.distanceTo(at), post}); ctx.drawImage(R.domElement, 0, 0);
  }
  // белая вспышка на ударе, появление из чёрного
  const q = t - s.t0; if (s.n === 'fall' && k > .48 && k < .62) { ctx.fillStyle = `rgba(235,248,255,${(.62 - k) * 5})`; ctx.fillRect(0, 0, W, H); }
  if (s.n === 'art_quit' && q < .14) { ctx.fillStyle = `rgba(190,230,255,${1 - q / .14})`; ctx.fillRect(0, 0, W, H); }
  if (s.n === 'roof_wide' && q < .5) { ctx.fillStyle = `rgba(0,0,0,${1 - q / .5})`; ctx.fillRect(0, 0, W, H); }
  subs(t);
  return out.toDataURL('image/jpeg', .9).split(',')[1];
};
