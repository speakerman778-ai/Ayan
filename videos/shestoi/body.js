// Блочные тела R6 с фаской и нарисованной одеждой
import {THREE, V, M, rnd, pick, tex, speck, add, box, cyl, ball, plane, group, rbox} from './lib.js';
import {strand, cap} from './head.js';
import {face} from './face.js';
import {LOOK, hairGirl, hairBoy} from './hair.js';
import {refHair, TONES} from './refhair.js';

const shade = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
// ткань: цвет, плетение, нарисованные тени у краёв и складки
const weave = (g, w, h, c, kind) => {
  g.fillStyle = c; g.fillRect(0, 0, w, h);
  if (kind === 'knit') for (let x = 0; x < w; x += 14) { g.fillStyle = 'rgba(70,40,20,.07)'; g.fillRect(x, 0, 4, h); for (let y = 0; y < h; y += 12) { g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 5, y); g.lineTo(x + 9, y + 6); g.lineTo(x + 13, y); g.stroke(); } }
  speck(g, w, h, w * h / 60, .07, 3);
  for (const [x0, y0, x1, y1] of [[0, 0, 40, 0], [w, 0, w - 40, 0], [0, h, 0, h - 70]]) { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, 'rgba(30,10,30,.28)'); q.addColorStop(1, 'rgba(30,10,30,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }
};
const fold = (g, x, y, x2, y2, a = .16) => { g.lineCap = 'round'; g.strokeStyle = `rgba(40,16,30,${a})`; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + x2) / 2 + 12, (y + y2) / 2, x2, y2); g.stroke(); g.strokeStyle = `rgba(255,255,255,${a * .8})`; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y + 10); g.quadraticCurveTo((x + x2) / 2 + 12, (y + y2) / 2 + 12, x2, y2 + 8); g.stroke(); };
const rib = (g, w, y, hh, c) => { g.fillStyle = shade(c, .86); g.fillRect(0, y, w, hh); for (let x = 3; x < w; x += 16) { g.fillStyle = 'rgba(40,20,10,.22)'; g.fillRect(x, y, 6, hh); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + 7, y, 3, hh); } g.fillStyle = 'rgba(30,10,20,.3)'; g.fillRect(0, y - 4, w, 5); };
const stitch = (g, pts, c = '#f0d8a8', lw = 3) => { g.strokeStyle = c; g.lineWidth = lw; g.setLineDash([10, 7]); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.setLineDash([]); };
const button = (g, x, y, r, c = '#7a4a34') => { g.fillStyle = 'rgba(30,10,20,.3)'; g.beginPath(); g.arc(x + 3, y + 4, r, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r - 4, 3.3, 5.4); g.stroke(); g.fillStyle = '#2a1410'; for (const d of [-3, 3]) g.fillRect(x + d - 2, y - 2, 4, 4); };
const poly = (g, c, pts, edge) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); if (edge) { g.strokeStyle = edge; g.lineWidth = 4; g.stroke(); } };
const mat = (draw, w = 512, h = 512, o = {}) => new THREE.MeshStandardMaterial({map: tex(w, h, draw), roughness: .8, ...o});
// коробка с разными рисунками: бока / низ-верх / перед / спина
const skinBox = (p, w, h, d, {front, back, side, top}, x, y, z, r = .13) => { const s = side || front, t = top || s; return add(p, rbox(w, h, d, r, 3), [s, s, t, t, front, back || s], x, y, z); };

const cache = new Map();
const once = (k, f) => cache.get(k) || (cache.set(k, f()), cache.get(k));

// ---------- наряды ----------
const sweater = '#3f6b5c', leather = '#a4603a', cream = '#ebe2d0', blue = '#2455bd', gold = '#eab62c', red = '#c8283c';
const apronTex = (bib) => mat((g, w, h) => {
  weave(g, w, h, leather); for (let i = 0; i < 60; i++) fold(g, rnd(0, w), rnd(0, h), rnd(0, w), rnd(0, h), .05);
  stitch(g, [[20, 20], [w - 20, 20], [w - 20, h - 20], [20, h - 20], [20, 20]]);
  if (bib) return;
  poly(g, shade(leather, .84), [[70, 200], [442, 200], [430, 400], [82, 400]], '#5a2c18'); stitch(g, [[86, 218], [426, 218], [416, 384], [96, 384], [86, 218]]); g.fillStyle = '#5a2c18'; g.fillRect(252, 200, 8, 200);
  g.fillStyle = '#d8b078'; g.save(); g.translate(150, 205); g.rotate(-.22); g.fillRect(-9, -120, 18, 130); g.beginPath(); g.ellipse(0, -135, 26, 38, 0, 0, 7); g.fill(); g.restore();
  g.fillStyle = '#e8c23a'; g.fillRect(350, 110, 22, 100); poly(g, '#e8c8a0', [[350, 110], [361, 76], [372, 110]]); g.fillStyle = '#c0485a'; g.fillRect(380, 150, 24, 60);
  g.fillStyle = 'rgba(255,245,225,.5)'; for (let i = 0; i < 90; i++) g.fillRect(rnd(40, 200), rnd(410, 490), rnd(2, 7), rnd(2, 7));
}, 512, 512, {roughness: .62});
const knit = (draw, c = cream, w = 512, h = 512) => mat((g) => { weave(g, w, h, c, 'knit'); draw(g, w, h); }, w, h);
const OUT = {
  artem: () => ({
    sleeve: knit((g, w, h) => { fold(g, 30, 250, 220, 300); fold(g, 60, 340, 250, 330); rib(g, w, 215 * 2, 82, sweater); }, sweater, 256, 512),
    torso: {front: knit((g, w) => { poly(g, '#f3ecdf', [[170, 0], [256, 90], [342, 0]]); poly(g, '#fff8ec', [[150, 0], [196, 0], [256, 90], [214, 112]], '#b8ac98'); poly(g, '#fff8ec', [[362, 0], [316, 0], [256, 90], [298, 112]], '#b8ac98'); fold(g, 20, 330, 130, 400); fold(g, 490, 320, 390, 410); rib(g, w, 452, 60, sweater); }, sweater),
      back: knit((g, w) => { rib(g, w, 452, 60, sweater); poly(g, leather, [[80, 0], [130, 0], [430, 440], [380, 450]], '#5a2c18'); poly(g, leather, [[432, 0], [382, 0], [82, 440], [132, 450]], '#5a2c18'); g.fillStyle = leather; g.fillRect(0, 400, 512, 46); }, sweater),
      side: knit((g, w) => { rib(g, w, 452, 60, sweater); g.fillStyle = leather; g.fillRect(0, 400, 512, 46); }, sweater)},
    legs: '#343a52', shoes: '#6a3c26', sole: '#e8ddc8', hand: 'skin', roll: true,
  }),
  vera: () => ({
    sleeve: knit((g, w) => { fold(g, 20, 240, 220, 290); fold(g, 40, 330, 230, 320); g.fillStyle = 'rgba(120,90,60,.25)'; g.fillRect(120, 0, 5, 420); rib(g, w, 428, 84, cream); stitch(g, [[0, 30], [256, 30]], '#b8a88c'); }, cream, 256, 512),
    torso: {front: knit((g, w) => {
      poly(g, '#fbf7f0', [[150, 0], [256, 190], [362, 0]]); g.strokeStyle = '#b4a48c'; g.lineWidth = 22; g.beginPath(); g.moveTo(140, -6); g.lineTo(256, 204); g.lineTo(372, -6); g.stroke(); g.fillStyle = 'rgba(90,60,40,.16)'; g.fillRect(230, 204, 52, 260);
      stitch(g, [[230, 210], [230, 450]], '#a8967c'); stitch(g, [[282, 210], [282, 450]], '#a8967c'); for (let i = 0; i < 4; i++) button(g, 256, 232 + i * 62, 17);
      for (const x of [56, 336]) { g.fillStyle = shade(cream, .84); g.fillRect(x, 340, 120, 20); stitch(g, [[x, 366], [x + 120, 366]], '#a8967c'); }
      g.fillStyle = '#c23058'; g.beginPath(); g.arc(398, 170, 30, 0, 7); g.fill(); poly(g, '#ffe28a', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? 9 : 22; return [398 + Math.cos(a) * q, 170 + Math.sin(a) * q]; }));
      fold(g, 30, 250, 150, 300); fold(g, 480, 260, 370, 310); rib(g, w, 446, 66, cream);
    }), back: knit((g, w) => { fold(g, 80, 200, 220, 330); fold(g, 430, 190, 300, 340); rib(g, w, 446, 66, cream); }), side: knit((g, w) => rib(g, w, 446, 66, cream))},
    legs: 'skin', shoes: '#5a2c30', sole: '#e8ddc8', sock: '#1c2038', skirt: '#2c3872', hand: 'skin',
  }),
  grom: () => ({
    sleeve: mat((g, w, h) => { weave(g, w, h, blue); g.fillStyle = shade(blue, .7); g.fillRect(96, 0, 64, 340); stitch(g, [[96, 0], [96, 340]], '#7ab0ff'); stitch(g, [[160, 0], [160, 340]], '#7ab0ff'); poly(g, gold, [[0, 340], [128, 300], [256, 340], [256, 512], [0, 512]], '#8a5a10'); for (const y of [390, 430, 470]) { g.fillStyle = '#a8761a'; g.fillRect(0, y, w, 9); g.fillStyle = '#ffe28a'; g.fillRect(0, y + 9, w, 4); } }, 256, 512, {roughness: .5}),
    torso: {front: mat((g, w, h) => { weave(g, w, h, blue); const c = '#123078'; for (const s of [-1, 1]) { poly(g, shade(blue, .72), [[256 + s * 256, 90], [256 + s * 150, 250], [256 + s * 120, 420], [256 + s * 256, 420]]); g.strokeStyle = c; g.lineWidth = 9; g.beginPath(); g.moveTo(256 + s * 240, 20); g.quadraticCurveTo(256 + s * 140, 230, 256 + s * 10, 210); g.stroke(); for (const y of [300, 355]) fold(g, 256 + s * 16, y, 256 + s * 90, y - 10, .3); stitch(g, [[256 + s * 200, 0], [256 + s * 130, 400]], '#7ab0ff'); }
        poly(g, gold, [[256, 40], [356, 100], [330, 220], [256, 280], [182, 220], [156, 100]], '#8a5a10'); poly(g, red, [[256, 62], [334, 110], [314, 208], [256, 254], [198, 208], [178, 110]]); poly(g, '#fff0a0', [[282, 80], [216, 168], [254, 168], [228, 236], [300, 140], [262, 140]], '#8a5a10');
        g.fillStyle = gold; g.fillRect(0, 424, w, 64); stitch(g, [[0, 434], [w, 434]], '#8a5a10'); stitch(g, [[0, 478], [w, 478]], '#8a5a10'); poly(g, '#ffe28a', [[200, 414], [312, 414], [300, 498], [212, 498]], '#8a5a10'); button(g, 256, 456, 24, red); g.fillStyle = shade(blue, .6); g.fillRect(0, 488, w, 24); }, 512, 512, {roughness: .5}),
      side: mat((g, w, h) => { weave(g, w, h, blue); g.fillStyle = gold; g.fillRect(0, 424, w, 64); g.fillStyle = '#8a5a10'; for (const x of [90, 330]) g.fillRect(x, 414, 80, 90); }, 512, 512, {roughness: .5})},
    legs: '#1b347e', shoes: gold, sole: '#7a1c28', boots: gold, hand: red,
  }),
  // прохожие: куртка на молнии, худи с карманом или полосатый свитер
  civ: (col, style) => ({
    sleeve: once('s' + col + style, () => mat((g, w, h) => { weave(g, w, h, col); if (style === 2) for (let y = 20; y < 420; y += 90) { g.fillStyle = '#f0e6d4'; g.fillRect(0, y, w, 36); } fold(g, 30, 250, 220, 300); rib(g, w, 430, 82, col); }, 128, 256)),
    torso: once('t' + col + style, () => { const f = mat((g, w, h) => { weave(g, w, h, col); if (style === 0) { poly(g, '#f2ead8', [[190, 0], [256, 80], [322, 0]]); g.fillStyle = '#d8d0c0'; g.fillRect(248, 76, 16, 370); for (const s of [-1, 1]) poly(g, shade(col, .75), [[256 + s * 70, 0], [256 + s * 130, 0], [256 + s * 90, 130], [256 + s * 10, 90]], 'rgba(0,0,0,.3)'); stitch(g, [[60, 300], [150, 380]]); stitch(g, [[452, 300], [362, 380]]); }
        if (style === 1) { poly(g, shade(col, .8), [[120, 300], [392, 300], [430, 430], [82, 430]], 'rgba(0,0,0,.35)'); g.strokeStyle = '#f4eee0'; g.lineWidth = 8; for (const x of [214, 298]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x - 6, 150); g.stroke(); } g.fillStyle = '#f4eee0'; g.font = '900 90px Inter'; g.textAlign = 'center'; g.fillText(pick(['★', '5', 'УРА', '♥']), 256, 240); }
        if (style === 2) for (let y = 40; y < 420; y += 90) { g.fillStyle = '#f0e6d4'; g.fillRect(0, y, w, 36); }
        rib(g, w, 456, 56, col); }); return {front: f, side: once('p' + col, () => mat((g, w, h) => { weave(g, w, h, col); rib(g, w, 456, 56, col); }, 256, 256))}; }),
    legs: pick(['#2c3050', '#3a2c30', '#46506a', '#5a4636']), shoes: pick(['#1a1820', '#e8e0d0', '#7a2c30']), sole: '#d8d0c0', hand: 'skin',
  }),
};

// ---------- простые волосы для толпы ----------
export const hairCrowd = (col, long) => (head) => { const h = group(head); cap(h, col, Math.PI * (long ? .76 : .62)); for (let i = 0; i < 9; i++) { const x = -.66 + .165 * i; strand(h, [V(x * .3, .74, -.05), V(x * .8, .72, .55), V(x + .1, .4, .72), V(x * 1.05, rnd(.08, .24), .72)], .24, col, '#fff0d8'); } for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z = .35 - i * .2; strand(h, [V(s * .2, .76, z), V(s * .76, .45, z), V(s * .82, -.2, z), V(s * rnd(.7, 1), long ? -1.5 : -.5, z)], .3, col, '#fff0d8'); } if (long) for (let i = 0; i < 7; i++) { const x = -.6 + .2 * i; strand(h, [V(x * .4, .7, -.4), V(x, .2, -.75), V(x * 1.1, -.7, -.75), V(x * 1.2, -1.7, -.6)], .32, col, '#fff0d8'); } };

const faces = new Map();
const F = {artem: {who: 'artem', emo: 'smile', mouth: 'smirk'}, vera: {who: 'vera', emo: 'smile'}, grom: {who: 'grom', emo: 'scream'}};
const HAIR = {artem: (h) => hairBoy(h, LOOK.artem), vera: (h) => refHair(h, TONES[globalThis.TONE || 'ash']), grom: (h) => hairBoy(h, {dark: '#8a5a10', mid: '#e8b030', light: '#ffe08a', spec: '#fff4c0', rim: '#e090ff', ring: .72, gloss: .14})};

export const person = (kind, {col, style = 0, skin = '#f3c3a4', hair, f, detail = true} = {}) => {
  const o = OUT[kind](col, style), g = new THREE.Group(), sk = M(skin, {roughness: .6, emissive: skin, emissiveIntensity: .07});
  const col3 = (c) => c === 'skin' ? sk : M(c);
  g.torso = skinBox(g, 2, 2, 1, o.torso, 0, 3, 0, .14);
  g.arms = [-1, 1].map((s) => { const a = group(g, s * 1.515, 3.75, 0); const sm = {front: o.sleeve};
    if (o.roll) { skinBox(a, .98, 1.05, .98, sm, 0, -.3, 0, .15); box(a, 1.05, .22, 1.05, o.sleeve, 0, -.86, 0, .1); box(a, .9, .95, .9, sk, 0, -1.4, 0, .16); }
    else { skinBox(a, .98, 1.72, .98, sm, 0, -.63, 0, .15); box(a, .86, .34, .86, col3(o.hand), 0, -1.65, 0, .14); }
    return a; });
  g.legs = [-1, 1].map((s) => { const a = group(g, s * .505, 2, 0); box(a, .97, 1.7, .97, col3(o.legs), 0, -.84, 0, .07);
    if (o.sock) { box(a, 1, .8, 1, M(o.sock), 0, -1.35, 0, .08); box(a, 1.02, .1, 1.02, M('#f0ead8'), 0, -.99, 0, .03); }
    if (o.boots) { box(a, 1.03, .8, 1.03, M(o.boots, {roughness: .45, metalness: .25}), 0, -1.35, 0, .08); box(a, 1.07, .14, 1.07, M(red), 0, -.93, 0, .05); }
    box(a, 1.02, .34, 1.16, M(o.shoes, {roughness: .5}), 0, -1.8, .08, .12); box(a, 1.05, .1, 1.2, M(o.sole), 0, -1.95, .08, .03);
    if (!o.boots && detail) for (const y of [-1.66, -1.76]) box(a, .42, .04, .04, M('#e8e0d0'), 0, y, .665, .01);
    return a; });
  const h = group(g, 0, 4.62, .02); g.head = h; box(h, 1.3, 1.24, 1.16, sk, 0, 0, 0, .34, 4);
  const fk = f || F[kind] || {lid: .9, top: '#2a1a14', bot: '#8a5a30', blush: 1, brow: '#3a2418', frown: 0, mouth: 'open'};
  const k = JSON.stringify(fk); if (!faces.has(k)) { const t = new THREE.CanvasTexture(face(fk)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; faces.set(k, t); }
  plane(h, 1.24, 1.09, new THREE.MeshStandardMaterial({map: faces.get(k), transparent: true, roughness: .8, emissiveMap: faces.get(k), emissive: '#ffffff', emissiveIntensity: .12, depthWrite: false}), 0, -.06, .585);
  (hair || HAIR[kind] || hairCrowd(pick(['#3a2418', '#1c1820', '#a86a30', '#d8b060', '#8a3420']), rnd() < .5))(h);

  if (kind === 'artem') {
    const bib = apronTex(1), low = apronTex(0), strap = apronTex(1);
    skinBox(g, 1.34, 1.1, .1, {front: bib, side: M(shade(leather, .7))}, 0, 2.98, .55, .04);
    const s = skinBox(g, 2.04, 1.5, .12, {front: low, side: M(shade(leather, .7))}, 0, 1.75, .57, .05); s.rotation.x = -.03;
    box(g, 2.1, .2, 1.1, M(shade(leather, .66)), 0, 2.45, 0, .06);
    for (const q of [-1, 1]) { const t = skinBox(g, .2, .82, .07, {front: strap}, q * .57, 3.68, .53, .02); t.rotation.z = q * .06; box(g, .2, .08, .9, M(leather), q * .55, 4.04, .05, .03); cyl(g, .09, .09, .08, M('#e8bc58', {metalness: .8, roughness: .3}), q * .55, 3.42, .62, 16).rotation.x = Math.PI / 2; }
  }
  if (kind === 'vera') {
    for (const q of [-1, 1]) { const c = box(g, .5, .26, .09, M('#fdfaf4'), q * .43, 3.9, .53, .03); c.rotation.z = q * .5; }
    // плиссированная юбка
    for (let i = 0; i < 10; i++) { const x = -.945 + i * .21; const p = box(g, .22, .86, 1.14, M(i % 2 ? o.skirt : shade(o.skirt, .72)), x, 1.66, 0, .03); p.scale.z = i % 2 ? 1.04 : .98; box(g, .22, .06, 1.17, M('#d8c890'), x, 1.34, 0, .01); }
    const sc = knit((q, w) => { for (let y = 60; y < 512; y += 150) { q.fillStyle = '#e8d8a8'; q.fillRect(0, y, w, 16); q.fillRect(0, y + 30, w, 8); } }, '#1f8a80', 256, 512);
    add(g, rbox(1.62, .36, 1.2, .17, 3), sc, 0, 3.9, .02);
    for (const [x, y, hh, rz] of [[-.34, 3.34, 1.1, -.1], [.06, 3.44, .9, .14]]) { const t = group(g, x, y, .62); t.rotation.z = rz; add(t, rbox(.36, hh, .13, .05, 2), sc); for (let i = 0; i < 6; i++) box(t, .035, .16, .05, M('#1a6c66'), -.14 + i * .056, -hh / 2 - .07, 0, .01); }
  }
  if (kind === 'grom') {
    const cm = mat((q, w, hh) => { weave(q, w, hh, red); for (let x = 40; x < w; x += 90) fold(q, x, 40, x + 20, 480, .2); q.fillStyle = gold; q.fillRect(0, hh - 34, w, 22); poly(q, gold, [[282, 90], [190, 220], [244, 220], [210, 330], [320, 180], [266, 180]]); }, 512, 512, {side: THREE.DoubleSide});
    const pg = new THREE.PlaneGeometry(2.3, 3.3, 20, 24), p = pg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), t = (1.65 - y) / 3.3; p.setXYZ(i, x * (1 + t * .55), y, -t * .9 + Math.sin(x * 4.2 + t * 3) * .2 * t); } pg.computeVertexNormals();
    g.cape = add(g, pg, cm, 0, 2.34, -.6);
    for (const q of [-1, 1]) { box(g, .5, .22, 1.2, M(red), q * .78, 4.02, -.05, .08); cyl(g, .17, .17, .1, M(gold, {metalness: .7, roughness: .3}), q * .78, 3.92, .54).rotation.x = Math.PI / 2; }
  }
  return g;
};
