// Герои из Blender (assets.py): Толик и тётя Зина. Руки и ноги — гнущиеся рукава с двумя костями
import * as THREE from 'three';
import {V, mat, tile, mesh, sph, cyl, group, clamp, lerp, ss, glassMat, inked, rnd, TILE, waterMat, mergeGeometries} from './kit.js';
let PT, FACE; const MC = {};
const CL = {skin: [.42, 0], hair: [.45, 0], blk: [.12, 0], mouth: [.4, 0], gloss: [.28, 0], matte: [.6, 0], glint: [.3, 0], trunks: [.85, 0], bx: [.4, 1], steel: [.36, 1]};
const cmat = (k) => MC[k] || (MC[k] = TILE[k] && k !== 'skin' && k !== 'trunks' ? tile(k, {vertexColors: true}) : k === 'glint' ? new THREE.MeshBasicMaterial({color: new THREE.Color(1.5, 1.5, 1.5)}) : new THREE.MeshStandardMaterial({vertexColors: true, roughness: CL[k][0], metalness: CL[k][1]}));
export const loadParts = async () => {
  const J = await (await fetch('./as/parts.json')).json(), b = await (await fetch('./as/parts.bin')).arrayBuffer(); FACE = J.face; PT = {};
  for (const it of J.items) {
    const g = new THREE.BufferGeometry(), n = it.p[1] / 3, c = new Uint8Array(b, ...it.c), o = new Uint8Array(b, ...it.o), col = new Float32Array(n * 3), t = !!TILE[it.cls] && !['skin', 'trunks'].includes(it.cls), uv = new Float32Array(b, ...it.uv).slice(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b, ...it.p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b, ...it.n), 3, true)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, ...it.i), 1));
    for (let i = 0; i < n; i++) { const a = .3 + .7 * (o[i] / 255) ** .8; for (let k = 0; k < 3; k++) col[i * 3 + k] = t ? a : (c[i * 3 + k] / 255) ** 2.2 * (it.cls === 'hair' ? 1.4 : a); }
    if (['tel', 'cuff'].includes(it.cls)) for (let i = 0; i < n; i++) uv[i * 2 + 1] /= .208; if (it.cls === 'robe') for (let i = 0; i < n; i++) { uv[i * 2] *= 2; uv[i * 2 + 1] *= 1.6; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); (PT[it.part] = PT[it.part] || []).push([it.cls, g]);
  }
};
export const part = (n, ink) => group(...PT[n].map(([k, g]) => { const u = ['tel', 'cuff', 'cap', 'robe'].includes(k) || !TILE[k] || k === 'skin' || k === 'trunks', m = mesh(g, cmat(k), {uv: u}); m.frustumCulled = false; return ink && !['glint', 'hair', 'gloss'].includes(k) ? inked(m) : m; }));
const setM = (o, [p, m]) => { o.position.set(...p); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().set(m[0], m[1], m[2], 0, m[3], m[4], m[5], 0, m[6], m[7], m[8], 0, 0, 0, 0, 1)); o.userData.q0 = o.quaternion.clone(); o.userData.p0 = o.position.clone(); return o; };
// рукав/нога: трубка вдоль плавной кривой плечо–локоть–кисть со складками
const NS = 34, NR = 22;
export const limb = (rad, m, fold, tip, l1, l2, puff = 0) => {
  const g = new THREE.BufferGeometry(), P = new Float32Array((NS + 1) * (NR + 1) * 3), U = new Float32Array((NS + 1) * (NR + 1) * 2), I = []; for (let j = 0; j <= NS; j++) for (let i = 0; i <= NR; i++) { const k = j * (NR + 1) + i; U[k * 2] = i / NR; U[k * 2 + 1] = j / NS * (l1 + l2) / 1.8 / .208; if (j < NS && i < NR) I.push(k, k + 1, k + NR + 1, k + 1, k + NR + 2, k + NR + 1); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(I); const me = inked(mesh(g, m, {uv: true})); me.frustumCulled = false; me.userData.dyn = me.children[0].userData.dyn = true; const G = group(me, tip); tip.children.forEach((q) => (q.frustumCulled = false));
  const T = V(), N = V(), Bn = V(), c = V(), a = V(), b = V();
  G.userData.set = (s, t, pole, bend = 0) => {
    const d = t.clone().sub(s); let L = d.length(); const mx = l1 + l2 - .004; if (L > mx) { d.multiplyScalar(mx / L); L = mx; } const e = s.clone().add(d), n = d.clone().normalize(), x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = pole.clone().addScaledVector(n, -pole.dot(n)).normalize(), k = s.clone().addScaledVector(n, x).addScaledVector(p, y);
    const at = (u, o) => { const w = .24; if (u < .5 - w / 2) return o.copy(s).lerp(k, u * 2); if (u > .5 + w / 2) return o.copy(k).lerp(e, u * 2 - 1); const q = (u - .5 + w / 2) / w; a.copy(s).lerp(k, 1 - w); b.copy(k).lerp(e, w); return o.set(0, 0, 0).addScaledVector(a, (1 - q) ** 2).addScaledVector(k, 2 * q * (1 - q)).addScaledVector(b, q * q); };
    N.copy(p); const c2 = V(), flex = 1 - L / (l1 + l2);
    for (let j = 0; j <= NS; j++) { const u = j / NS; at(u, c); at(Math.min(1, u + .02), c2); at(Math.max(0, u - .02), T); T.subVectors(c2, T).normalize(); N.addScaledVector(T, -N.dot(T)).normalize(); Bn.crossVectors(T, N); const f = u * (rad.length - 1), i0 = Math.min(rad.length - 2, Math.floor(f)), r0 = lerp(rad[i0], rad[i0 + 1], f - i0), ed = Math.min(1, u * 9, (1 - u) * 9);
      for (let i = 0; i <= NR; i++) { const h = i / NR * 6.28318, r = r0 * Math.min(1, Math.sqrt(j / 3)) + fold * ed * (Math.sin(u * 34 + 2.2 * Math.sin(h + 1)) * (.45 + flex * 1.5 * Math.exp(-(((u - .5) / .2) ** 2))) +  .5 * Math.sin(h * 2 + u * 21)) + puff * Math.sqrt(Math.abs(Math.sin(u * 15.7))) * Math.min(1, (1 - u) * 14), q = (j * (NR + 1) + i) * 3, C = Math.cos(h) * r, S = Math.sin(h) * r; P[q] = c.x + N.x * C + Bn.x * S; P[q + 1] = c.y + N.y * C + Bn.y * S; P[q + 2] = c.z + N.z * C + Bn.z * S; } }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); const nr = g.attributes.normal; for (let j = 0; j <= NS; j++) { const q = j * (NR + 1), w = q + NR; for (let k2 = 0; k2 < 3; k2++) { const v = nr.array[q * 3 + k2] + nr.array[w * 3 + k2]; nr.array[q * 3 + k2] = nr.array[w * 3 + k2] = v * .5; } }
    tip.position.copy(e); T.subVectors(e, k).normalize(); return T;
  };
  return G;
};
export const makePerson = (zina, W = null) => {   // W — зимняя одежда: {sleeve, pants, torso, cap, hand, boot}
  const G0 = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(); G0.add(body); body.add(head); head.position.y = .72;
  const skin = mat('#ffffff', {roughness: .42}); skin.color.setRGB(.70, .33, .18); const F = FACE; let mouth, line, lips, cap, shorts;
  if (zina) { body.add(part('zbody', 1)); const r = part('zring'); r.position.y = .665; body.add(r); head.add(part('zhead', 1)); const g = mesh(sph(.50, 40), glassMat('#e6f6f4', .02, .5), {p: [0, .315, 0], shadow: false}); g.renderOrder = 9; head.add(g); [-1, 1].forEach((s) => { body.add(inked(mesh(cyl(.075, .06, .34), skin, {p: [s * .16, -.78, 0]}))); const b = mesh(sph(.13), tile('teal'), {p: [s * .16, -.95, .07], s: [.9, .55, 1.4]}); body.add(inked(b)); }); mouth = part('zmouth'); lips = part('zlips'); mouth.position.set(...F.zmouth); lips.position.set(F.zmouth[0], F.zmouth[1], F.zmouth[2] + .006); lips.rotation.x = Math.PI / 2; const lg = group(lips); head.add(mouth, lg); lips = lg; lips.position.copy(mouth.position); lips.children[0].position.set(0, 0, .006); }
  else { body.add(part('torso', 1)); shorts = part('shorts', 1); body.add(shorts); head.add(part('head', 1)); cap = setM(part('cap', 1), F.cap); head.add(cap); mouth = part('mouth'); line = part('line'); mouth.position.set(...F.mouth); line.position.set(...F.mouth); head.add(mouth, line); }
  const eyes = (zina ? F.zeye : F.eye).map((e) => { const q = setM(part('eye'), e); head.add(q); return q; }), lids = (zina ? F.zeye : F.eye).map((e) => { const q = setM(part('lid'), e); head.add(q); return q; }), brows = (zina ? F.zbrow : F.brow).map((e, i) => { const q = setM(part((zina ? 'zbrow' : 'brow') + 'LR'[i]), e); head.add(q); return q; });
  const wm = waterMat(), sweat = [0, 1, 2].map(() => { const d = mesh(sph(.022, 14), wm, {shadow: false}); head.add(d); return d; });
  const sl = zina ? tile('robe') : tile('tel');
  const hands = [], arms = [-1, 1].map((s, i) => { const o = part('handO', 1), g = part('handG', 1), h = group(o, g); if (i) h.scale.x = -1; hands.push([o, g]); const a = W ? limb([.125, .122, .115, .108, .10], W.sleeve, .004, h, .36, .345, .03) : limb(zina ? [.125, .12, .108, .1, .098] : [.126, .115, .104, .09, .074], sl, .0075, h, .36, .345); body.add(a); return a; });
  const feet = [], legs = zina ? [] : [-1, 1].map((s, i) => { const f = part('foot', 1), h = group(f); if (!i) h.scale.x = -1; feet.push(h); const a = W ? limb([.135, .13, .12, .115, .105, .10], W.pants, .009, h, .38, .37) : limb([.12, .115, .104, .1, .076, .07], skin, 0, h, .38, .37); body.add(a); return a; });
  const X = V(1, 0, 0), Z = V(0, 0, 1), q1 = new THREE.Quaternion(), M = new THREE.Matrix4(), bx = V(), by = V(), bz = V();
  G0.userData.pose = (o = {}) => {
    const {t = 0, yaw = 0, pitch = 0, roll = 0, lean = 0, side = 0, brow = 0, frown = 0, open = 0, smile = 0, wide = 1, armL, armR, stand = false, sweaty = 0, legKick = 0, hit = 0, gripL, gripR, shut = false, big = 1, footY = -.68, dangle = 0} = o;
    body.rotation.set(lean, 0, side); const br = 1 + .012 * Math.sin(t * 3.1); body.scale.set(br, 1, br); head.rotation.set(pitch + Math.sin(t * 2.3) * .02 + .24 * hit, yaw + Math.sin(t * 1.7) * .03, roll); head.position.y = .72 - .05 * hit;
    const bk = Math.abs(((t * .41 + (zina ? .4 : 0)) % 1) - .5) < .02 || shut; eyes.forEach((e) => { e.visible = !bk; e.scale.set(lerp(1, wide, .8), 1, 1); e.scale.y = wide; }); lids.forEach((l) => (l.visible = bk));
    brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.copy(b.userData.p0).add(V(-s * .011 * frown, .024 * brow - .016 * frown, .004)); b.quaternion.copy(b.userData.q0).multiply(q1.setFromAxisAngle(Z, s * (.34 * frown - .2 * brow))); });
    const op = open > .18; mouth.visible = op; mouth.scale.set((1 + .45 * smile) * big, (.35 + 1.05 * open) * (1 + (big - 1) * .6), 1); if (line) { line.visible = !op; line.scale.set(1 + .35 * smile, 1 + smile * 1.6, 1); } if (lips) { lips.scale.set(1 + .2 * smile - .1 * open, .25 + .95 * open, 1); mouth.visible = open > .12; }
    if (shorts) { shorts.rotation.x = stand ? 1.3 : 0; shorts.position.set(0, stand ? .0 : 0, 0); }
    if (cap) cap.scale.set(1 + .1 * hit, 1 - .26 * hit, 1 + .1 * hit);
    [-1, 1].forEach((s, i) => {
      const sh = V(s * .19, .61, .01), tg = (i ? armR : armL) || V(s * .36, -.02, .28), T = arms[i].userData.set(sh, tg, V(s * .8, -.75, -.35)), gr = i ? gripR : gripL, g = gr === undefined ? tg.y < .5 : gr; hands[i][0].visible = !g; hands[i][1].visible = g;
      bz.copy(T); if (g) bz.add(V(0, -.15, .25)).normalize(); by.set(-s * .25, g ? 1 : .2, g ? .1 : -1).addScaledVector(bz, -by.dot(bz)).normalize(); bx.crossVectors(by, bz); arms[i].children[1].quaternion.setFromRotationMatrix(M.makeBasis(bx, by, bz));
      if (legs[i]) { const K = legs[i].userData.set(stand ? V(s * .13, -.12, .0) : V(s * .135, -.05, .1), stand ? V(s * .15, footY, Math.sin(t * 9 + i * 3) * legKick) : dangle ? V(s * .16, -.56 + .015 * Math.sin(t * 2 + i * 2), .44 + .05 * Math.sin(t * 2.6 + i * 2)) : V(s * .17, -.1, .70 + Math.sin(t * 7 + i * 3) * legKick), V(0, stand ? 0 : 1, stand ? 1 : .2)); by.copy(K).negate(); bx.set(1, 0, 0).addScaledVector(by, -by.x).normalize(); bz.crossVectors(bx, by); feet[i].quaternion.setFromRotationMatrix(M.makeBasis(bx, by, bz)); }
    });
    sweat.forEach((d, i) => { const k = (t * 1.1 + i * .33) % 1; d.visible = sweaty > 0; d.position.set([-.19, .15, .235][i], .40 - k * .3, [.235, .255, .16][i]); const z = sweaty * Math.min(1, k * 5) * (1 - k * k); d.scale.set(z, z * 1.5, z); });
  };
  if (W) { body.children.filter((c) => c.children.some((m) => m.userData.mat && m.userData.mat === cmat('tel'))).forEach((c) => (c.visible = false)); body.add(W.torso); cap.visible = false; head.add(W.cap); shorts.traverse((m) => { if (m.userData.mat) m.material = m.userData.mat = W.pants; }); hands.flat().forEach((h) => h.traverse((m) => { if (m.userData.mat) m.material = m.userData.mat = W.hand; })); feet.forEach((f) => { f.children[0].visible = false; f.add(W.boot()); }); }
  G0.userData.body = body; G0.userData.head = head; G0.userData.arms = arms; G0.userData.legs = legs; return G0;
};
export const makeDuck = () => { const g = part('duck'); g.children.forEach((m) => (m.castShadow = true)); const o = group(g); g.scale.setScalar(1.12); return o; };
