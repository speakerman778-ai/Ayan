// Игрушечные фигурки: Толик и соседка тётя Зина
import * as THREE from 'three';
import {V, mat, mesh, sph, cap, cyl, tor, rbox, lathe, group, canvasTex, between, glassMat, INK_THIN, metal} from './kit.js';

const skin = mat('#f0b184', {roughness: 0.55}), black = mat('#17100f', {roughness: 0.25});
const stripes = () => mat('#ffffff', {roughness: 0.85, map: canvasTex(64, 256, (c, w, h) => {
  c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f4fb0'; for (let i = 0; i < 9; i++) c.fillRect(0, i * 29 + 4, w, 14);
})});
const dots = (bg, fg) => mat('#ffffff', {roughness: 0.6, map: canvasTex(256, 256, (c, w, h) => {
  c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg;
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { c.beginPath(); c.arc(i * 43 + (j % 2) * 21 + 10, j * 43 + 20, 8, 0, 7); c.fill(); }
}, [3, 1])});

const limb = (r1, r2, m) => { // плечо+предплечье, цилиндры единичной длины + суставы
  const a = mesh(cyl(r1, r1, 1, 14), m[0]), b = mesh(cyl(r2, r2, 1, 14), m[1]), j = mesh(sph(r1 * 1.0, 14), m[0], {outline: false}), h = mesh(sph(r2 * 1.45, 16), m[2]);
  const g = group(a, b, j, h);
  g.userData.set = (s, t, l1, l2, pole) => {
    let d = t.clone().sub(s), L = d.length(); const mx = l1 + l2 - 0.005; if (L > mx) { d.multiplyScalar(mx / L); L = mx; }
    const e = s.clone().add(d), n = d.clone().normalize(), x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    const p = pole.clone().addScaledVector(n, -pole.dot(n)).normalize(), k = s.clone().addScaledVector(n, x).addScaledVector(p, y);
    between(a, s, k); between(b, k, e); j.position.copy(k); h.position.copy(e);
  };
  return g;
};

export const makePerson = (zina) => {
  const G = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(); G.add(body); body.add(head);
  const robe = zina ? dots('#7a3fe0', '#ffd21c') : stripes();
  if (zina) {
    body.add(mesh(lathe([[0, 0.5], [0.2, 0.5], [0.27, 0.36], [0.3, 0.1], [0.36, -0.25], [0.44, -0.62], [0.42, -0.66], [0, -0.66]]), robe));
    body.add(mesh(tor(0.31, 0.035), mat('#ffd400'), {p: [0, 0.06, 0], r: [Math.PI / 2, 0, 0], outline: INK_THIN}));
    [-1, 1].forEach((s) => { body.add(mesh(cyl(0.07, 0.07, 0.3), skin, {p: [s * 0.15, -0.75, 0]})); body.add(mesh(sph(0.13), mat('#35c3b4'), {p: [s * 0.15, -0.9, 0.08], s: [0.9, 0.55, 1.4]})); });
  } else {
    body.add(mesh(cap(0.25, 0.26, 24), robe, {p: [0, 0.22, 0]}));
    body.add(mesh(sph(0.265), mat('#d9362b', {roughness: 0.8}), {p: [0, -0.02, 0], s: [1.02, 0.7, 1]}));
  }
  // голова
  head.position.set(0, zina ? 0.86 : 0.84, 0);
  head.add(mesh(sph(0.42, 36), skin, {s: [1, 0.94, 0.96]}));
  const eyes = [-1, 1].map((s) => { const e = group(mesh(sph(0.052, 16), black, {outline: false, s: [1, 1.35, 0.6]}), mesh(sph(0.016, 8), new THREE.MeshBasicMaterial({color: '#fff'}), {p: [0.016, 0.026, 0.03], outline: false})); e.position.set(s * 0.15, 0.02, 0.385); e.rotation.y = s * 0.33; head.add(e); return e; });
  const browM = mat(zina ? '#6b2c1a' : '#2b1a12');
  const brows = [-1, 1].map((s) => { const b = mesh(cap(0.034, 0.13, 10), browM, {p: [s * 0.16, 0.135, 0.39], outline: INK_THIN}); head.add(b); return b; });
  head.add(mesh(sph(0.055, 16), mat(zina ? '#f0a07c' : '#e8946a'), {p: [0, -0.06, 0.42], outline: INK_THIN}));
  [-1, 1].forEach((s) => head.add(mesh(sph(0.09, 16), skin, {p: [s * 0.41, -0.03, 0], s: [0.6, 1, 0.8]})));
  [-1, 1].forEach((s) => head.add(mesh(sph(0.06, 12), mat('#ee8468'), {p: [s * 0.25, -0.12, 0.325], s: [1, 0.65, 0.3], outline: false})));
  const mouth = mesh(sph(0.07, 18), mat('#5c1016'), {p: [0, -0.22, 0.345], outline: INK_THIN}); head.add(mouth);
  if (zina) mouth.material = mouth.userData.mat = mat('#7a0f1c');
  const extra = {};
  if (zina) {
    head.add(mesh(sph(0.43, 28), mat('#b5552c'), {p: [0, 0.09, -0.07], s: [1, 0.93, 0.95]}));
    const cur = [mat('#ff7ab8'), mat('#4fd0e0'), mat('#ffd400')];
    [[-0.27, 0.35, 0.16], [0, 0.44, 0.19], [0.27, 0.35, 0.16], [-0.2, 0.49, -0.1], [0.2, 0.49, -0.1], [-0.43, 0.13, -0.02], [0.43, 0.13, -0.02]].forEach((p, i) => head.add(mesh(cyl(0.085, 0.085, 0.25, 14), cur[i % 3], {p, r: [0, 0, Math.PI / 2 + (i > 4 ? Math.PI / 2 : 0)]})));
    head.add(mesh(sph(0.72, 32), glassMat('#cfefff', 0.03, 0.45), {p: [0, 0.08, 0], outline: false, shadow: false}));
    head.add(mesh(tor(0.36, 0.05), metal('#c9ced6'), {p: [0, -0.5, 0], r: [Math.PI / 2, 0, 0]}));
  } else {
    // усы, шапочка для душа
    [-1, 1].forEach((s) => head.add(mesh(cap(0.047, 0.13, 10), browM, {p: [s * 0.085, -0.135, 0.405], r: [0.1, 0, s * 1.12], outline: INK_THIN})));
    const capM = dots('#ff2f86', '#ffffff');
    head.add(mesh(new THREE.SphereGeometry(0.475, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), capM, {p: [0, 0.14, -0.045], r: [-0.16, 0, 0], s: [1, 0.86, 1]}));
    for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283; head.add(mesh(sph(0.075, 10), capM, {p: [Math.cos(a) * 0.45, 0.15 - Math.sin(a) * 0.07, Math.sin(a) * 0.44 - 0.04], outline: INK_THIN, shadow: false})); }
  }
  const sweat = [0, 1, 2].map(() => { const d = mesh(sph(0.045, 12), mat('#7fd4ff', {roughness: 0.1}), {outline: INK_THIN}); d.visible = false; head.add(d); return d; });
  // руки, ноги
  const sleeve = zina ? robe : mat('#2a5cc0', {roughness: 0.85});
  const arms = [-1, 1].map(() => { const a = limb(0.085, 0.07, [sleeve, zina ? skin : skin, skin]); body.add(a); return a; });
  const legs = zina ? [] : [-1, 1].map(() => { const a = limb(0.105, 0.08, [skin, skin, skin]); body.add(a); return a; });
  G.userData.pose = (o = {}) => {
    const {t = 0, yaw = 0, pitch = 0, roll = 0, lean = 0, side = 0, brow = 0, frown = 0, open = 0, smile = 0, wide = 1, armL, armR, stand = false, sweaty = 0, legKick = 0} = o;
    const br = Math.sin(t * 3.1) * 0.012; body.rotation.set(lean, 0, side); body.scale.set(1, 1 + br, 1);
    head.rotation.set(pitch + Math.sin(t * 2.3) * 0.02, yaw + Math.sin(t * 1.7) * 0.03, roll);
    const bl = Math.abs(((t * 0.41 + (zina ? 0.4 : 0)) % 1) - 0.5) < 0.022 ? 0.12 : 1;
    eyes.forEach((e) => e.scale.set(wide, bl * wide, 1));
    brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = 0.145 + brow * 0.075 - frown * 0.035; b.rotation.set(0, 0, Math.PI / 2 + s * (frown * 0.5 - brow * 0.22)); });
    mouth.scale.set(0.75 + smile * 0.55 - open * 0.05, 0.18 + open * 0.95, 0.5);
    [-1, 1].forEach((s, i) => {
      const sh = V(s * 0.27, zina ? 0.36 : 0.38, 0.02), tg = (i ? armR : armL) || V(s * 0.38, -0.02, 0.24);
      arms[i].userData.set(sh, tg, 0.36, 0.34, V(s * 0.8, -0.6, -0.4));
      if (legs[i]) legs[i].userData.set(V(s * 0.13, -0.05, 0.05), stand ? V(s * 0.15, -0.62, Math.sin(t * 9 + i * 3) * legKick) : V(s * 0.16, -0.08, 0.72 + Math.sin(t * 7 + i * 3) * legKick), 0.38, 0.36, V(0, stand ? 0 : 1, stand ? 1 : 0.2));
    });
    sweat.forEach((d, i) => { const k = (t * 1.3 + i * 0.33) % 1; d.visible = sweaty > 0; d.position.set((i - 1) * 0.34 + (i === 1 ? 0.3 : 0), 0.2 - k * 0.5, 0.36 - Math.abs(i - 1) * 0.12); d.scale.set(sweaty, sweaty * 1.4, sweaty); });
  };
  G.userData.body = body; G.userData.head = head; G.userData.arms = arms; return G;
};

export const makeDuck = () => {
  const y = mat('#ffd21c', {roughness: 0.3}), o = mat('#ff7a1a');
  return group(mesh(sph(0.15), y, {s: [1.15, 0.8, 0.95]}), mesh(sph(0.1), y, {p: [0.1, 0.16, 0]}), mesh(sph(0.05, 14), o, {p: [0.2, 0.15, 0], s: [1.1, 0.45, 1], outline: INK_THIN}),
    mesh(sph(0.016, 8), black, {p: [0.165, 0.2, 0.06], outline: false}), mesh(sph(0.016, 8), black, {p: [0.165, 0.2, -0.06], outline: false}), mesh(new THREE.ConeGeometry(0.06, 0.12, 12), y, {p: [-0.17, 0.06, 0], r: [0, 0, 0.9]}));
};
