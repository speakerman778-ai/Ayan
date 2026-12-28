// Причёска как в референсе: пряди обведены по кадру (пиксели кропа 1080×1300), глубина задана вручную
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z), at = ([px, py, z]) => V((px - 510) / 508, -.62 + (965 - py) / 508, z);
export const TONES = {
  ash: {base: '#c2b0bb', light: '#e6dade', shade: '#85697c', streak: '#6e3428', rim: '#c9a0ff', warm: '#ffc890'},
  copper: {base: '#c9652c', light: '#ffc08a', shade: '#8c3018', streak: '#6e2414', rim: '#a890ff', warm: '#ffb060'},
};
const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const cache = new Map();
// текстура пряди: много тонких мягких волосков вдоль, края чуть темнее (слои читаются)
const paint = (T, kind) => {
  const key = T.base + kind; if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'), r = rng(77 + kind * 131);
  g.fillStyle = T.base; g.fillRect(0, 0, 256, 512);
  const band = (x, w, col, a = 1) => { const q = g.createLinearGradient(x - w, 0, x + w, 0); q.addColorStop(0, col + '00'); q.addColorStop(.5, col); q.addColorStop(1, col + '00'); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - w, 0, w * 2, 512); g.globalAlpha = 1; };
  band(80 + r() * 30, 60, T.light, .55); band(180 + r() * 30, 40, T.light, .4); band(135, 36, T.shade, .35); band(60, 80, '#ffd2a8', .45);
  if (kind === 1) { band(140, 62, T.streak); band(150, 44, T.streak); }
  if (kind === 2) { band(88, 42, T.streak); band(92, 30, T.streak); band(192, 24, T.streak); }
  if (kind === 3) { band(128, 120, T.light, .9); band(128, 60, '#ffe2c4', .6); }
  if (kind === 4) { g.globalAlpha = .9; g.fillStyle = T.streak; g.fillRect(0, 0, 256, 512); g.globalAlpha = 1; band(120, 40, T.shade, .9); }
  for (let i = 0; i < 46; i++) { const x = r() * 256, bend = (r() - .5) * 22, col = [T.light, T.light, T.shade, T.shade, '#fff0e0', T.streak][(r() * 6) | 0]; g.strokeStyle = col; g.globalAlpha = .08 + r() * .24; g.lineWidth = 1.5 + r() * 4; g.beginPath(); g.moveTo(x, -5); g.bezierCurveTo(x + bend, 170, x - bend, 340, x + bend * .5, 517); g.stroke(); }
  g.globalAlpha = 1; band(0, 22, T.shade, .6); band(256, 22, T.shade, .6);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cache.set(key, t); return t;
};
// мягкий свет: блик-кольцо на макушке, холодный rim слева и тёплый справа, тени в глубине и на концах
const mats = new Map();
const material = (T, kind) => {
  const key = T.base + kind; if (mats.has(key)) return mats.get(key);
  const map = paint(T, kind), m = new THREE.MeshStandardMaterial({map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: .2, roughness: .72, side: THREE.DoubleSide});
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {rimC: {value: new THREE.Color(T.rim)}, warmC: {value: new THREE.Color(T.warm)}, ringC: {value: new THREE.Color(T.light).lerp(new THREE.Color('#ffffff'), .35)}, shC: {value: new THREE.Color(T.shade)}});
    s.vertexShader = 'varying vec3 vH;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = position;');
    s.fragmentShader = 'varying vec3 vH;\nuniform vec3 rimC, warmC, ringC, shC;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `{
      float fr = pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.2);
      float jag = sin(vH.x * 47.) * .022 + sin(vH.x * 113. + 1.7) * .014 + sin(vH.x * 19.) * .018;
      float d = vH.y - (.5 - vH.x * vH.x * .22) + jag;
      float ring = exp(-d * d / .0045) * smoothstep(-.1, .45, vH.z) * (1. - smoothstep(.3, .62, abs(vH.x))) * (.6 + .4 * sin(vH.x * 31. + sin(vH.x * 11.) * 2.));
      outgoingLight = mix(outgoingLight, ringC, ring * .3);
      float low = smoothstep(-.35, -1.35, vH.y);
      outgoingLight *= mix(vec3(1.), vec3(.86, .72, .84), low * .55);
      outgoingLight *= mix(vec3(.66, .5, .62), vec3(1.), smoothstep(-.55, .45, vH.z));
      outgoingLight += mix(rimC, warmC, smoothstep(-.3, .5, vH.x)) * fr * .42;
    }
    #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'rh'; mats.set(key, m); return m;
};
// нормали смешаны с нормалью «общего объёма» головы: причёска светится мягко, как одна форма
const soften = (g, k) => {
  const p = g.attributes.position, n = g.attributes.normal, a = V(0, 0, 0), b = V(0, 0, 0);
  for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(n, i); b.set(p.getX(i) / .7, (p.getY(i) - .05) / .95, (p.getZ(i) + .1) / .7).normalize(); a.lerp(b, k).normalize(); n.setXYZ(i, a.x, a.y, a.z); }
};
// лента: тонкое сечение, широкая в середине, острый конец
const EYE = V(0, 0, -.9);
const sideAt = (cur, t) => { const q = cur.getPoint(t), tan = cur.getTangent(t), out = q.clone().sub(EYE).normalize(), side = tan.clone().cross(out).normalize(), up = side.clone().cross(tan).normalize(); if (up.dot(out) < 0) up.negate(); return {q, side, up}; };
const curve = (v) => new THREE.CatmullRomCurve3(v, false, 'catmullrom', .6);
const ribbon = (p, v, w, T, kind, root, soft = .55) => {
  const cur = curve(v), N = 40, S = 10, P = [], U = [], I = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, {q, side, up} = sideAt(cur, t);
    const wd = w / 508 * (t < .3 ? root + (1 - root) * Math.sin(t / .3 * Math.PI / 2) : Math.max(.012, 1 - Math.pow((t - .3) / .7, 1.45)));
    for (let j = 0; j <= S; j++) { const a = j / S * Math.PI * 2, x = q.clone().addScaledVector(side, Math.cos(a) * wd / 2).addScaledVector(up, Math.sin(a) * wd * .13 + Math.sin(a) ** 2 * wd * .09); P.push(x.x, x.y, x.z); U.push(Math.cos(a) * .5 + .5, t); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); soften(g, soft);
  const m = new THREE.Mesh(g, material(T, kind)); m.castShadow = true; m.receiveShadow = false; p.add(m); return m;
};
// прядь = основа + тонкие пряди поверх и по краям, концы расходятся
let R0 = rng(5);
const lock = (p, pts, w, T, kind, root = .3, bang) => {
  const v = pts.map(at), cur = curve(v), r = R0;
  ribbon(p, v, w * 1.14, T, kind, root);
  if (bang) bang.push({cur, w: w * .9});
  const n = Math.max(1, Math.round(w / 46));
  for (let k = 0; k < n; k++) {
    const s = ((k + .5) / n - .5) * 2 + (r() - .5) * .5, end = .76 + r() * .3, lift = .006 + r() * .022, curl = (r() - .5) * w * .9 / 508, M = 8, sub = [];
    for (let i = 0; i <= M; i++) {
      const t = i / M * Math.min(end, 1), {q, side, up} = sideAt(cur, t), spread = w / 508 * s * (.08 + .3 * Math.sin(Math.PI * Math.min(1, t * 1.1)) + .2 * t * t * t);
      const x = q.addScaledVector(side, spread + curl * Math.pow(i / M, 3)).addScaledVector(up, lift * Math.sin(Math.PI * i / M * .9) + .012);
      if (end > 1 && i === M) x.add(cur.getTangent(1).multiplyScalar((end - 1) * .7)).addScaledVector(side, curl);
      sub.push(x);
    }
    const q = k % 4; ribbon(p, sub, w * (q === 1 ? .16 + r() * .08 : .22 + r() * .2), T, q === 1 ? (r() < .5 ? 4 : 3) : q === 3 ? 3 : kind, root * .5);
  }
};
// выбившийся волосок
const hairline = (p, pts, w, T, kind = 0) => ribbon(p, pts.map(at), w, T, kind, .9, .88);
// тень чёлки на лице
const faceShadow = (h, bang) => {
  const c = document.createElement('canvas'); c.width = 372; c.height = 327; const g = c.getContext('2d'), S = 300;
  g.filter = 'blur(7px)'; g.fillStyle = '#6a1c38';
  for (const {cur, w} of bang) { const L = [], Rr = []; for (let i = 0; i <= 30; i++) { const t = i / 30, q = cur.getPoint(t), d = cur.getTangent(t), wd = w / 508 * .5 * (t < .3 ? .8 : 1 - Math.pow((t - .3) / .7, 1.6)), nx = -d.y, ny = d.x, l = Math.hypot(nx, ny) || 1; const f = (s) => [(q.x + nx / l * wd * s + .62 + .025) * S, (.485 - (q.y + ny / l * wd * s - .06)) * S]; L.push(f(1)); Rr.unshift(f(-1)); }
    g.beginPath(); [...L, ...Rr].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.09), new THREE.MeshBasicMaterial({map: t, transparent: true, opacity: .46, depthWrite: false})); m.position.set(0, -.06, .5875); m.renderOrder = 2; h.add(m);
};
export const refHair = (head, T = TONES.ash) => {
  const h = new THREE.Group(); head.add(h); R0 = rng(5);
  const bang = [], C = [440, 268, .28];
  // масса сзади и макушка (волоски сходятся в пробор)
  const um = material(T, 0);
  const cap = (geo, scale, pos, dir) => { if (dir) geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir)); geo.scale(...scale); geo.translate(...pos); soften(geo, .4); const m = new THREE.Mesh(geo, um); m.castShadow = true; h.add(m); };
  cap(new THREE.SphereGeometry(1, 48, 32, Math.PI * .92, Math.PI * 1.16, 0, Math.PI * .72), [.74, .71, .66], [0, .1, -.08]);
  cap(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI * .27), [.69, .73, .66], [0, .07, -.02], V(-.2, 1, .35).normalize());
  const R = (pts, w, kind, root) => lock(h, pts, w, T, kind, root), B = (pts, w, kind, root) => lock(h, pts, w, T, kind, root, bang);
  // задние боковые массы
  R([C, [240, 300, 0], [140, 520, -.1], [130, 720, 0], [200, 880, .1]], 170, 0, 0);
  R([C, [680, 270, 0], [860, 460, -.1], [880, 700, 0], [800, 880, .1]], 180, 0, 0);
  R([C, [280, 260, -.1], [170, 420, -.2], [180, 640, -.3], [120, 800, -.2]], 130, 2, 0);
  R([C, [640, 250, -.1], [810, 390, -.2], [830, 640, -.3], [930, 790, -.2]], 130, 1, 0);
  R([[330, 330, -.1], [170, 600, -.2], [110, 790, -.1], [-10, 840, 0]], 100, 1);
  R([[640, 320, -.1], [860, 560, -.2], [940, 760, -.1], [1070, 800, 0]], 100, 2);
  // чёлка
  B([C, [380, 330, .66], [285, 500, .74], [255, 660, .72], [305, 775, .68]], 100, 0, 0);
  B([C, [300, 310, .55], [190, 470, .62], [140, 640, .6], [80, 735, .5], [0, 765, .4]], 110, 2, 0);
  B([C, [420, 370, .72], [385, 540, .78], [320, 650, .77], [225, 715, .7]], 80, 2, 0);
  B([C, [500, 350, .74], [515, 500, .8], [480, 630, .79], [415, 735, .74]], 108, 0, 0);
  B([C, [545, 330, .73], [590, 460, .79], [550, 590, .8], [470, 700, .76]], 72, 1, 0);
  R([C, [500, 330, .79], [560, 440, .84], [535, 550, .85], [495, 625, .83]], 36, 4, 0);
  R([C, [350, 310, .66], [235, 470, .73], [190, 610, .73], [130, 710, .68]], 26, 4, 0);
  R([C, [640, 330, .66], [760, 450, .74], [800, 590, .73], [775, 700, .68]], 28, 4, 0);
  R([C, [450, 340, .78], [430, 480, .84], [370, 600, .83], [290, 690, .78]], 30, 3, 0);
  R([[320, 450, .5], [215, 650, .72], [205, 790, .76], [300, 915, .8], [420, 985, .76]], 26, 4);
  R([[760, 450, .5], [860, 650, .68], [830, 830, .76], [720, 930, .78], [620, 965, .76]], 26, 3);
  B([C, [520, 310, .68], [625, 400, .74], [665, 520, .76], [640, 660, .72]], 94, 0, 0);
  B([C, [600, 290, .6], [720, 410, .7], [760, 560, .7], [720, 665, .7]], 92, 2, 0);
  B([C, [560, 320, .72], [545, 430, .78], [500, 520, .81], [425, 595, .81]], 30, 1, 0);
  B([C, [620, 250, .45], [800, 380, .55], [860, 540, .55], [950, 640, .45], [1062, 655, .35]], 98, 1, 0);
  B([C, [300, 270, .42], [200, 390, .55], [215, 520, .66], [260, 600, .7]], 72, 0, 0);
  B([C, [360, 300, .6], [300, 390, .72], [340, 490, .8], [420, 545, .82]], 34, 3, 0);
  B([C, [520, 280, .62], [650, 340, .72], [740, 470, .77], [850, 580, .7]], 46, 3, 0);
  B([C, [480, 320, .66], [500, 410, .72], [460, 500, .74], [395, 560, .74]], 60, 0, 0);
  B([C, [590, 320, .62], [640, 440, .7], [610, 540, .73], [565, 610, .74]], 54, 3, 0);
  // пряди у щёк, концы загнуты под подбородок
  R([[300, 420, .45], [180, 640, .66], [170, 800, .7], [250, 905, .74], [350, 960, .76], [455, 1000, .72]], 92, 0);
  R([[240, 560, .4], [210, 720, .62], [260, 830, .7], [335, 885, .72]], 54, 2);
  R([[270, 480, .5], [235, 650, .68], [200, 760, .7], [130, 850, .66], [75, 880, .6]], 40, 3);
  R([[750, 420, .45], [850, 640, .62], [835, 820, .68], [750, 920, .72], [640, 960, .74]], 86, 1);
  R([[800, 520, .35], [800, 700, .66], [760, 800, .7], [685, 855, .72]], 50, 0);
  // нижние завитки наружу
  R([[260, 560, .3], [160, 760, .42], [80, 845, .4], [-10, 862, .32]], 66, 0);
  R([[780, 560, .3], [880, 760, .4], [960, 830, .36], [1045, 822, .28]], 60, 0);
  // длинные плотные хвосты на грудь
  R([[260, 700, .15], [250, 900, .55], [310, 1020, .76], [405, 1110, .8], [420, 1220, .78], [370, 1320, .74]], 80, 2, .7);
  R([[240, 720, .2], [235, 900, .6], [300, 1020, .82], [400, 1100, .86], [425, 1200, .84], [380, 1310, .8]], 84, 0, .7);
  R([[290, 800, .2], [300, 960, .7], [430, 1060, .86], [515, 1170, .86], [520, 1270, .82], [465, 1345, .8]], 54, 1, .7);
  R([[800, 700, .15], [790, 930, .55], [790, 1060, .76], [830, 1170, .8], [920, 1240, .78], [1020, 1200, .72]], 80, 0, .7);
  R([[830, 700, .2], [800, 920, .62], [775, 1040, .82], [805, 1160, .86], [890, 1245, .84], [1005, 1212, .76]], 90, 1, .7);
  R([[780, 780, .2], [735, 950, .74], [725, 1080, .86], [770, 1190, .86], [850, 1268, .82]], 56, 0, .7);
  // лучи тонких прядей от пробора по макушке
  const r = rng(31);
  for (const [x, y, z] of [[190, 470, .35], [250, 390, .48], [360, 460, .7], [470, 440, .78], [640, 420, .72], [720, 400, .6], [800, 450, .4], [840, 560, .25], [160, 580, .25]]) {
    const mx = (440 + x) / 2 + (x - 440) * .16, my = Math.min(268, y) + (y - 268) * .18 - 20;
    hairline(h, [C, [mx, my + 25, z * .7 + .18], [x, y, z], [x + (x - 440) * .1 + (r() - .5) * 60, y + 100 + r() * 50, z]], 8 + r() * 8, T, [0, 3, 0, 0][(r() * 4) | 0]);
  }
  // ахоге: тонкие петли
  hairline(h, [C, [370, 215, .25], [330, 130, .2], [342, 72, .17], [385, 46, .13], [425, 62, .1]], 12, T, 3);
  hairline(h, [C, [405, 175, .25], [430, 110, .22], [500, 84, .18], [555, 100, .15], [598, 145, .12]], 11, T, 3);
  hairline(h, [C, [470, 190, .23], [540, 148, .2], [615, 152, .17], [665, 190, .14], [695, 245, .1]], 10, T, 0);
  hairline(h, [C, [440, 200, .24], [385, 170, .2], [300, 205, .16], [250, 265, .1]], 8, T, 3);
  // выбившиеся волоски по силуэту и поперёк чёлки
  for (const [pts, w, k] of [[[[330, 250, .2], [170, 380, .3], [85, 600, .35], [30, 725, .3]], 10, 0], [[[600, 225, .2], [810, 330, .3], [950, 540, .3], [1068, 575, .2]], 10, 0], [[[260, 330, .3], [120, 560, .4], [95, 690, .4], [118, 800, .4]], 8, 1], [[[700, 300, .3], [890, 520, .4], [905, 700, .4], [1005, 748, .3]], 9, 2], [[[390, 300, .6], [300, 440, .8], [330, 570, .83], [400, 650, .8]], 7, 3], [[[480, 310, .7], [390, 440, .83], [380, 570, .84], [300, 620, .8]], 6, 0], [[[500, 300, .6], [640, 390, .8], [620, 520, .84], [560, 640, .82]], 6, 3], [[[230, 420, .4], [100, 500, .4], [45, 610, .35], [48, 660, .3]], 6, 3], [[[780, 380, .35], [930, 450, .35], [975, 560, .3], [955, 610, .25]], 6, 3], [[[210, 700, .5], [120, 800, .6], [110, 900, .6], [160, 960, .55]], 7, 0], [[[830, 640, .5], [920, 780, .5], [900, 880, .5], [850, 930, .45]], 7, 0], [[[300, 1000, .8], [320, 1140, .9], [300, 1230, .86], [250, 1280, .8]], 7, 2], [[[800, 980, .8], [870, 1100, .9], [950, 1140, .86], [1010, 1120, .8]], 7, 3], [[[350, 230, .3], [230, 270, .3], [150, 370, .25], [130, 450, .2]], 7, 0], [[[540, 215, .3], [700, 240, .3], [800, 310, .25], [830, 390, .2]], 7, 3]]) hairline(h, pts, w, T, k);
  faceShadow(h, bang);
  return h;
};
