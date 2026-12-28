// Причёска как в референсе: пряди обведены по кадру (пиксели кропа 1080×1300), глубина задана вручную
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z), at = ([px, py, z]) => V((px - 510) / 508, -.62 + (965 - py) / 508, z);
export const TONES = {
  ash: {base: '#c2b0bb', light: '#e6dade', shade: '#85697c', streak: '#6e3428', rim: '#c9a0ff'},
  copper: {base: '#c85a28', light: '#ffab6c', shade: '#8a2c16', streak: '#551016', rim: '#c878ff'},
};
const cache = new Map();
const paint = (T, kind) => {
  const key = T.base + kind; if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = T.base; g.fillRect(0, 0, 256, 512);
  const band = (x, w, col, a = 1) => { const q = g.createLinearGradient(x - w, 0, x + w, 0); q.addColorStop(0, col + '00'); q.addColorStop(.35, col); q.addColorStop(.65, col); q.addColorStop(1, col + '00'); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - w, 0, w * 2, 512); g.globalAlpha = 1; };
  band(0, 46, T.shade); band(256, 46, T.shade); band(70 + kind * 9, 26, T.light); band(176 - kind * 7, 16, T.light, .85); band(122, 9, T.shade, .7); band(212, 6, T.shade, .6);
  if (kind === 1) band(150, 58, T.streak); if (kind === 2) { band(92, 28, T.streak); band(196, 17, T.streak, .9); }
  const v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, T.shade + 'aa'); v.addColorStop(.18, T.shade + '00'); v.addColorStop(.34, T.light + '77'); v.addColorStop(.5, T.light + '00'); v.addColorStop(1, T.shade + '55'); g.fillStyle = v; g.fillRect(0, 0, 256, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cache.set(key, t); return t;
};
const material = (T, kind) => {
  const map = paint(T, kind), m = new THREE.MeshStandardMaterial({map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: .16, roughness: .55, side: THREE.DoubleSide});
  m.onBeforeCompile = (s) => { s.uniforms.rimC = {value: new THREE.Color(T.rim)}; s.fragmentShader = 'uniform vec3 rimC;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += rimC * pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.5) * .35;\n#include <opaque_fragment>'); };
  return m;
};
// мягкая лента: тонкое чечевичное сечение, широкая в середине, острый конец
const ribbon = (p, pts, w, T, kind, root = .3) => {
  const cur = new THREE.CatmullRomCurve3(pts.map(at), false, 'catmullrom', .6), N = 40, S = 12, P = [], U = [], I = [], eye = V(0, 0, -.9);
  for (let i = 0; i <= N; i++) {
    const t = i / N, q = cur.getPoint(t), tan = cur.getTangent(t), out = q.clone().sub(eye).normalize(), side = tan.clone().cross(out).normalize(), up = side.clone().cross(tan).normalize(); if (up.dot(out) < 0) up.negate();
    const wd = w / 508 * (t < .35 ? root + (1 - root) * Math.sin(t / .35 * Math.PI / 2) : Math.max(.015, 1 - Math.pow((t - .35) / .65, 1.7)));
    for (let j = 0; j <= S; j++) { const a = j / S * Math.PI * 2, v = q.clone().addScaledVector(side, Math.cos(a) * wd / 2).addScaledVector(up, Math.sin(a) * wd * .1 + (1 - Math.cos(a) ** 2) * wd * .06); P.push(v.x, v.y, v.z); U.push(Math.cos(a) * .5 + .5, t); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const m = new THREE.Mesh(g, material(T, kind)); m.castShadow = true; m.receiveShadow = false; p.add(m); return m;
};
export const refHair = (head, T = TONES.ash) => {
  const h = new THREE.Group(); head.add(h);
  // масса сзади и макушка
  const um = new THREE.MeshStandardMaterial({map: paint(T, 0), emissive: '#ffffff', emissiveMap: paint(T, 0), emissiveIntensity: .1, roughness: .6, side: THREE.DoubleSide});
  const back = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32, Math.PI * .92, Math.PI * 1.16, 0, Math.PI * .74), um); back.scale.set(.76, .72, .68); back.position.set(0, .1, -.06); h.add(back);
  const top = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI * .27), um); top.scale.set(.71, .76, .68); top.position.set(0, .07, -.02); h.add(top);
  const C = [440, 268, .28], R = (...a) => ribbon(h, ...a);
  // задние боковые массы
  R([C, [240, 300, 0], [140, 520, -.1], [130, 720, 0], [200, 880, .1]], 200, T, 0);
  R([C, [680, 270, 0], [860, 460, -.1], [880, 700, 0], [800, 880, .1]], 210, T, 0);
  R([[330, 330, -.1], [170, 600, -.2], [110, 790, -.1], [-10, 840, 0]], 120, T, 1);
  R([[640, 320, -.1], [860, 560, -.2], [940, 760, -.1], [1070, 800, 0]], 120, T, 2);
  // чёлка
  R([C, [380, 330, .66], [285, 500, .74], [255, 660, .72], [305, 770, .68]], 120, T, 0);
  R([C, [300, 310, .55], [190, 470, .62], [140, 640, .6], [80, 735, .5], [0, 765, .4]], 130, T, 2);
  R([C, [420, 370, .72], [385, 540, .78], [320, 650, .77], [225, 715, .7]], 96, T, 2);
  R([C, [500, 350, .74], [515, 500, .8], [480, 630, .79], [415, 735, .74]], 130, T, 0);
  R([C, [545, 330, .73], [590, 460, .79], [550, 590, .8], [470, 690, .76]], 92, T, 1);
  R([C, [520, 310, .68], [625, 400, .74], [665, 520, .76], [640, 650, .72]], 120, T, 0);
  R([C, [600, 290, .6], [720, 410, .7], [760, 560, .7], [720, 660, .7]], 116, T, 2);
  R([C, [560, 320, .7], [545, 430, .76], [500, 520, .8], [430, 590, .8]], 40, T, 1);
  R([C, [620, 250, .45], [800, 380, .55], [860, 540, .55], [950, 640, .45], [1062, 655, .35]], 120, T, 1);
  R([C, [300, 270, .42], [200, 390, .55], [215, 520, .66], [260, 590, .7]], 90, T, 0);
  // пряди у щёк, концы загнуты под подбородок
  R([[300, 420, .45], [180, 640, .66], [170, 800, .7], [250, 905, .74], [350, 960, .76], [450, 1000, .72]], 118, T, 0);
  R([[240, 560, .4], [210, 720, .62], [260, 830, .7], [330, 885, .72]], 66, T, 2);
  R([[750, 420, .45], [850, 640, .62], [835, 820, .68], [750, 920, .72], [640, 958, .74]], 108, T, 1);
  R([[800, 520, .35], [800, 700, .66], [760, 800, .7], [690, 850, .72]], 62, T, 0);
  // нижние завитки наружу
  R([[260, 560, .3], [160, 760, .42], [80, 845, .4], [-10, 862, .32]], 84, T, 0);
  R([[780, 560, .3], [880, 760, .4], [960, 830, .36], [1040, 825, .28]], 74, T, 0);
  // длинные хвосты на грудь
  R([[240, 720, .2], [235, 900, .6], [300, 1020, .82], [400, 1100, .86], [425, 1200, .84], [380, 1300, .8]], 92, T, 0, .6);
  R([[290, 800, .2], [300, 960, .7], [430, 1060, .86], [515, 1170, .86], [520, 1270, .82], [470, 1340, .8]], 62, T, 1, .6);
  R([[830, 700, .2], [800, 920, .62], [775, 1040, .82], [805, 1160, .86], [890, 1245, .84], [1000, 1215, .76]], 102, T, 1, .6);
  R([[780, 780, .2], [735, 950, .74], [725, 1080, .86], [770, 1190, .86], [850, 1265, .82]], 66, T, 0, .6);
  // ахоге и тонкие выбившиеся волосы
  R([C, [360, 200, .2], [333, 108, .18], [355, 62, .15], [398, 48, .1]], 26, T, 0, .9);
  R([C, [405, 165, .24], [455, 90, .22], [535, 88, .18], [590, 140, .12]], 26, T, 0, .9);
  R([C, [480, 175, .2], [555, 145, .18], [640, 165, .14], [685, 235, .1]], 22, T, 0, .9);
  for (const [pts, k] of [[[[330, 250, .2], [170, 380, .3], [85, 600, .35], [30, 725, .3]], 0], [[[600, 225, .2], [810, 330, .3], [950, 540, .3], [1065, 575, .2]], 0], [[[260, 330, .3], [120, 560, .4], [95, 690, .4], [115, 790, .4]], 1], [[[700, 300, .3], [890, 520, .4], [905, 700, .4], [1000, 745, .3]], 2], [[[390, 300, .6], [300, 440, .8], [330, 570, .82], [395, 650, .8]], 0]]) R(pts, 17, T, k, .9);
  return h;
};
