// Рисованные лица блочных героев. face(k) -> canvas (прозрачный фон).
// k = {who: 'vera'|'artem'|'artemComic'|'grom', emo: см. EMOTIONS, mouth?: см. MOUTHS, scale?: 2}
// Раскладка в координатах 640x560 (как в main.js, плоскость 1.24x1.09), холст в scale раз крупнее.
// Любое поле персонажа можно переопределить через k (eyeX, eyeY, mouthY, top, bot, blush ...).

export const EMOTIONS = ['calm', 'smile', 'happy', 'squint', 'wink', 'worry', 'scream', 'squeeze', 'closed', 'tear'];
export const MOUTHS = ['line', 'smile', 'smirk', 'open', 'small', 'o', 'a', 'wavy', 'scream', 'frown'];

const CHARS = {
  vera: {style: 'girl', top: '#0b2f38', mid: '#14827c', bot: '#8ef0d4', ink: '#1c0b14', crease: '#b0506c', lash: '#a8405e', brow: '#8a3c22', blush: 1, eyeX: 166, eyeY: 326, mouthY: 478},
  artem: {style: 'heavy', top: '#04050c', mid: '#0e1c44', bot: '#3668b4', ink: '#0b0910', brow: '#0b0910', blush: 0, eyeX: 176, eyeY: 318, mouthY: 488},
  artemComic: {style: 'comic', ink: '#0b0910', brow: '#0b0910', blush: 0, eyeX: 170, eyeY: 312, mouthY: 470},
  grom: {style: 'boy', top: '#2a1704', mid: '#a85c08', bot: '#ffcb45', ink: '#1d1008', brow: '#7a5410', blush: 0, eyeX: 170, eyeY: 320, mouthY: 478},
};

// eyes: по глазу [левый, правый]; brow: [подъём внутреннего конца, подъём всей брови]
const EMO = {
  calm: {eyes: 'open', open: 1, mouth: 'line', brow: [0, 0]},
  smile: {eyes: 'open', open: 1, mouth: 'open', brow: [0, 4]},
  happy: {eyes: 'happy', mouth: 'open', brow: [0, 10]},
  squint: {eyes: 'open', open: .5, mouth: 'smirk', brow: [-6, -6]},
  wink: {eyes: ['open', 'wink'], open: .9, mouth: 'smirk', brow: [0, 4]},
  worry: {eyes: 'open', open: 1.18, iris: .82, mouth: 'wavy', brow: [24, 6], sweat: 1},
  scream: {eyes: 'open', open: 1.3, iris: .5, mouth: 'scream', brow: [-20, 14], stress: 1},
  squeeze: {eyes: 'squeeze', mouth: 'a', brow: [-16, -4]},
  closed: {eyes: 'closed', mouth: 'line', brow: [0, -4]},
  tear: {eyes: 'open', open: .8, mouth: 'frown', brow: [18, 0], tear: 1},
};

const P = (s) => new Path2D(s);
const stroke = (g, d, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.stroke(P(d)); };
const fill = (g, d, col) => { g.fillStyle = col; g.fill(P(d)); };
const dot = (g, x, y, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
// штрих с заострёнными концами: дуга a -> b толщиной w посередине
const taper = (g, x0, y0, cx, cy, x1, y1, w, col) => fill(g, `M${x0} ${y0}Q${cx} ${cy - w / 2} ${x1} ${y1}Q${cx} ${cy + w * 1.5} ${x0} ${y0}Z`, col);
const star = (g, x, y, r) => fill(g, `M${x} ${y - r}Q${x + r * .14} ${y - r * .14} ${x + r} ${y}Q${x + r * .14} ${y + r * .14} ${x} ${y + r}Q${x - r * .14} ${y + r * .14} ${x - r} ${y}Q${x - r * .14} ${y - r * .14} ${x} ${y - r}Z`, '#fff');

// Все глаза рисуются для правой стороны (+x наружу), левый зеркалится.
const iris = (g, k, e, side, cy, rx, ry) => {
  const s = e.iris || 1; rx *= s; ry *= s;
  const gr = g.createLinearGradient(0, cy - ry, 0, cy + ry);
  gr.addColorStop(0, k.top); gr.addColorStop(.36, k.top); gr.addColorStop(.66, k.mid); gr.addColorStop(1, k.bot);
  dot(g, 0, cy, rx, ry, gr);
  g.strokeStyle = k.top; g.lineWidth = 6; g.beginPath(); g.ellipse(0, cy, rx - 2, ry - 2, 0, 0, 7); g.stroke();
  dot(g, 0, cy - 2, rx * .42, ry * .46, k.top);
  g.save(); g.globalAlpha = .75; g.strokeStyle = k.bot; g.lineWidth = 5; g.beginPath(); g.ellipse(0, cy, rx * .7, ry * .72, 0, .6, 2.5); g.stroke(); g.restore();
};

const girlEye = (g, k, e, side) => {
  const o = e.open * .86, top = 8 - 50 * o, bot = 24 + 20 * Math.min(o, 1.1); // o<1 опускает веко
  const shape = `M-88 8C-66 ${top + 8} -20 ${top - 4} 24 ${top - 2}C58 ${top} 80 ${top + 10} 94 ${top + 20}C84 ${bot - 14} 52 ${bot} 8 ${bot}C-36 ${bot} -70 34 -88 8Z`;
  // складка века: розовая тень между складкой и ресницами
  const lid = g.createLinearGradient(0, top - 36, 0, top); lid.addColorStop(0, 'rgba(214,84,128,.05)'); lid.addColorStop(1, 'rgba(176,44,96,.42)');
  fill(g, `M-80 ${top + 2}C-56 ${top - 30} 20 ${top - 46} 90 ${top - 22}L88 ${top}C40 ${top - 22} -40 ${top - 14} -80 ${top + 2}Z`, lid);
  g.save(); g.clip(P(shape));
  fill(g, shape, '#d6d8e8');
  iris(g, k, e, side, 0, 54, 57);
  const s = e.iris || 1;
  g.strokeStyle = '#06151c'; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, 54 * s, 57 * s, 0, 0, 7); g.stroke();
  for (let n = 0; n < 11; n++) { const a = .35 + n * .245; taper(g, Math.cos(a) * 24 * s, Math.sin(a) * 27 * s, Math.cos(a) * 34 * s, Math.sin(a) * 37 * s, Math.cos(a) * 44 * s, Math.sin(a) * 47 * s, 2.4, 'rgba(190,255,240,.45)'); } // лучики в глубине
  const sh = g.createLinearGradient(0, top, 0, top + 46); sh.addColorStop(0, 'rgba(30,6,34,.92)'); sh.addColorStop(.45, 'rgba(30,8,40,.55)'); sh.addColorStop(1, 'rgba(30,8,34,0)');
  g.fillStyle = sh; g.fillRect(-100, top - 8, 200, 56);
  const hy = Math.max(top + 25, -12);
  star(g, -14 * side, hy, 24 * s + 2); dot(g, 17 * side, hy + 3, 7, 7, '#fff'); dot(g, 24 * side, Math.min(bot - 12, 24), 4, 4, 'rgba(255,255,255,.8)');
  g.restore();
  // верхнее веко: толстые ресницы с шипами
  fill(g, `M-100 16C-78 ${top - 6} -24 ${top - 30} 28 ${top - 26}C56 ${top - 23} 76 ${top - 14} 90 ${top - 4}L130 ${top - 28}L108 ${top + 6}L142 ${top + 4}L106 ${top + 21}L124 ${top + 42}L88 ${top + 26}C62 ${top + 8} 30 ${top + 2} 8 ${top + 3}C-34 ${top + 4} -66 ${top + 11} -100 16Z`, k.ink);
  for (const [x, y, x2, y2] of [[30, -16, 52, -37], [58, -11, 90, -34], [-66, -1, -92, -10]]) fill(g, `M${x - 9} ${top + y + 2}Q${x + 6} ${top + y - 6} ${x2} ${top + y2}Q${x + 16} ${top + y} ${x + 11} ${top + y + 6}Z`, k.ink);
  taper(g, -68, top - 24, -2, top - 70, 90, top - 30, 6.5, k.crease);
  taper(g, -30, top - 27, 14, top - 43, 66, top - 29, 3, 'rgba(176,56,100,.55)');
  // нижнее веко: розовая линия и ресницы
  taper(g, -46, bot - 2, 34, bot + 8, 92, bot - 24, 7, '#8a2c50');
  for (const [x, y, l, w] of [[12, 1, 13, 5], [34, 0, 21, 7], [58, -5, 20, 7], [77, -13, 15, 6]]) fill(g, `M${x - w} ${bot + y}Q${x + 2} ${bot + y + l * .5} ${x + l * .55} ${bot + y + l}Q${x + w} ${bot + y + l * .35} ${x + w} ${bot + y - 3}Z`, k.lash);
};

const heavyEye = (g, k, e, side) => {
  const o = e.open, top = 4 - 30 * o, bot = 12 + 22 * Math.min(o, 1.15);
  const shape = `M-92 ${top + 8}L84 ${top - 2}C86 ${bot - 14} 58 ${bot} 6 ${bot + 2}C-48 ${bot + 2} -82 ${bot - 12} -92 ${top + 8}Z`;
  g.save(); g.clip(P(shape));
  fill(g, shape, '#d9dbe4');
  iris(g, k, e, side, -2, 54, 58);
  dot(g, -18 * side, Math.max(top + 21, -6), 5.5, 6, '#fff');
  g.restore();
  fill(g, `M-104 ${top + 10}C-60 ${top - 14} 30 ${top - 18} 92 ${top - 8}L112 ${top + 14}L86 ${top + 9}C30 ${top + 3} -40 ${top + 6} -104 ${top + 10}Z`, k.ink);
  taper(g, -92, top + 10, -84, bot - 4, -50, bot, 3, k.ink);
  taper(g, 34, bot + 1, 76, bot - 4, 84, top + 8, 5, k.ink);
  taper(g, -66, top - 22, 0, top - 36, 68, top - 26, 4, k.ink);
  for (const [w, dy] of [[64, 13], [50, 26], [28, 38]]) taper(g, -w + 10, bot + dy - 4, 8, bot + dy + 7, w + 8, bot + dy - 7, 3, k.ink);
};

const boyEye = (g, k, e, side) => {
  const o = e.open, top = 6 - 46 * o, bot = 22 + 20 * Math.min(o, 1.1);
  const shape = `M-78 ${top + 22}C-52 ${top - 4} 40 ${top - 8} 82 ${top + 8}C84 ${bot - 12} 52 ${bot} 6 ${bot}C-44 ${bot} -74 ${bot - 14} -78 ${top + 22}Z`;
  g.save(); g.clip(P(shape));
  fill(g, shape, '#f6f0ea');
  iris(g, k, e, side, 2, 46, 52);
  star(g, -12 * side, Math.max(top + 22, -10), 18 * (e.iris || 1) + 2); dot(g, 18 * side, Math.min(bot - 12, 24), 6, 6, '#fff');
  g.restore();
  fill(g, `M-86 ${top + 24}C-58 ${top - 16} 42 ${top - 24} 92 ${top + 2}L106 ${top + 20}L80 ${top + 12}C40 ${top - 4} -46 ${top - 2} -86 ${top + 24}Z`, k.ink);
  taper(g, -40, bot + 2, 14, bot + 9, 66, bot - 8, 4, k.ink);
};

// комедия: кривой четырёхугольник и точка
const comicEye = (g, k, e) => {
  const o = e.open, top = 2 - 34 * o, bot = 6 + 32 * Math.min(o, 1.2);
  const d = `M-84 ${top - 2}L86 ${top + 8}L62 ${bot}L-64 ${bot - 4}Z`;
  g.lineJoin = 'round'; fill(g, d, '#f6f2f2'); stroke(g, d, k.ink, 7);
  taper(g, -94, top - 3, 0, top - 2, 98, top + 10, 14, k.ink);
  if (e.stress) for (const [x, y] of [[-40, -20], [-12, -24], [18, -21]]) taper(g, x, top + y, x + 6, top + y + 8, x + 12, top + y + 18, 4, k.ink);
  const r = e.iris && e.iris < .7 ? 8 : 13; dot(g, -8, top + (bot - top) * .48, r, r + 1, k.ink);
};

const EYES = {girl: girlEye, heavy: heavyEye, boy: boyEye, comic: comicEye};

// закрытые и зажмуренные
const shutEye = (g, k, type) => {
  const girl = k.style === 'girl', w = girl ? 1 : 1.04;
  g.scale(w, 1);
  if (type === 'happy') { // ^^
    fill(g, 'M-82 26C-52 -18 30 -30 80 2L92 14C40 -6 -30 -4 -82 26Z', k.ink);
    if (girl) { for (const d of ['M-14 -12L-2 -40L8 -14Z', 'M24 -16L48 -36L44 -8Z', 'M56 -6L86 -16L74 8Z']) fill(g, d, k.ink); stroke(g, 'M-34 34Q4 24 40 32', k.crease, 3.5); }
    else taper(g, -30, 34, 6, 22, 44, 34, 4, k.ink);
  } else if (type === 'squeeze') { // > <
    fill(g, 'M78 -40C40 -18 0 -6 -52 4L-56 10C-10 14 36 20 84 40C50 16 24 8 0 4C30 -4 56 -18 78 -40Z', k.ink);
    stroke(g, 'M78 -40Q30 -6 -54 6Q30 10 84 40', k.ink, 8);
    if (girl) for (const d of ['M44 -22L56 -50L62 -30Z', 'M58 26L84 56L62 36Z']) fill(g, d, k.ink);
    else { taper(g, -42, -26, -8, -30, 30, -44, 4, k.ink); taper(g, -36, 32, 0, 36, 34, 52, 4, k.ink); }
  } else { // closed / wink: дуга вниз
    const th = k.style === 'heavy' ? 17 : type === 'wink' ? 8 : 12;
    taper(g, -86, -2, 4, 34, 92, 2, th, k.ink);
    if (k.style === 'heavy') { taper(g, -100, -6, 0, 6, 106, 0, 7, k.ink); taper(g, -56, 26, 4, 40, 62, 24, 3, k.ink); }
    if (girl) { fill(g, 'M62 14L100 14L76 22Z', k.ink); for (const [x, y, dx] of [[22, 25, 7], [46, 22, 13], [68, 15, 17]]) fill(g, `M${x - 6} ${y}L${x + dx} ${y + 19}L${x + 6} ${y - 2}Z`, k.ink); stroke(g, 'M-50 -28Q10 -48 74 -26', k.crease, 4); }
    else { taper(g, -66, -32, 4, -38, 70, -34, 4, k.ink); if (k.style === 'heavy') for (const [n, y] of [[54, 40], [38, 54]]) taper(g, -n + 10, y, 8, y + 9, n + 8, y - 3, 3, k.ink); }
  }
};

// рот вокруг (0,0); big — крупный мультяшный (комедия)
const mouthDraw = (g, k, m) => {
  const ink = k.style === 'comic' || k.style === 'heavy' ? k.ink : '#3a0c1e', red = '#5c1226', tongue = '#d4506a';
  const inside = (d, ty, tr) => { fill(g, d, red); g.save(); g.clip(P(d)); dot(g, 2, ty, tr, tr * .55, tongue); g.restore(); stroke(g, d, ink, 5); };
  if (m === 'line' && k.style === 'heavy') { taper(g, -52, 6, -4, -8, 56, 2, 5, ink); taper(g, -20, -5, 10, -10, 44, -2, 2.5, ink); }
  else if (m === 'line') taper(g, -40, 3, 0, -6, 42, 0, 6, ink);
  else if (m === 'smile') taper(g, -42, -9, 0, 17, 44, -12, 7, ink);
  else if (m === 'smirk') { fill(g, 'M-38 -4C-22 2 -10 3 0 -2C12 4 24 0 40 -12C32 10 14 17 -1 9C-16 15 -30 9 -38 -4Z', red); stroke(g, 'M-38 -4C-22 2 -10 3 0 -2C12 4 24 0 40 -12', ink, 5); }
  else if (m === 'small') inside('M-18 -6Q0 -2 18 -8Q14 16 0 16Q-14 16 -18 -6Z', 16, 13);
  else if (m === 'open') { inside('M-36 -12Q0 -3 38 -15C34 18 18 33 1 33C-18 33 -32 14 -36 -12Z', 30, 23); }
  else if (m === 'o') { dot(g, 0, 4, 13, 16, red); g.strokeStyle = ink; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 4, 13, 16, 0, 0, 7); g.stroke(); }
  else if (m === 'a') inside('M-28 16C-24 -14 -8 -20 3 -20C18 -20 28 -6 30 16Q2 8 -28 16Z', 14, 18);
  else if (m === 'frown') taper(g, -30, 8, 0, -13, 30, 7, 6, ink);
  else if (m === 'wavy') {
    const d = 'M-44 6Q-30 -12 -14 -2Q2 8 16 -4Q30 -14 46 2Q30 20 14 12Q0 6 -14 14Q-32 22 -44 6Z';
    fill(g, d, red); fill(g, 'M-24 -5L-12 -2L-19 9Z', '#fff'); stroke(g, d, ink, 5);
  } else if (m === 'scream') {
    const d = k.style === 'girl' ? 'M-52 -14Q0 -34 52 -16Q56 18 40 46Q0 36 -42 48Q-58 14 -52 -14Z' : 'M-92 -4C-40 -12 30 -40 84 -34Q96 -12 84 10C30 6 -30 24 -74 48Q-96 26 -92 -4Z';
    g.lineJoin = 'round'; fill(g, d, red); g.save(); g.clip(P(d));
    if (k.style === 'girl') { fill(g, 'M-60 -34H60V-9Q0 -20 -60 -6Z', '#fff'); dot(g, 0, 46, 32, 20, tongue); }
    else { fill(g, 'M-100 -10C-40 -14 30 -42 96 -38L96 -16C40 -20 -30 6 -100 14Z', '#fff'); fill(g, 'M-100 44C-40 16 30 -2 96 0V30C30 24 -40 40 -100 70Z', '#fff'); }
    g.restore(); stroke(g, d, ink, k.style === 'girl' ? 6 : 11);
    if (k.style !== 'girl') { taper(g, -102, -24, -128, 22, -108, 72, 7, ink); taper(g, 96, -52, 122, -8, 104, 36, 7, ink); }
  }
};

export function face(opts = {}) {
  const k = {...CHARS[opts.who || 'vera'], ...opts}, e = {...EMO[opts.emo || 'calm'], ...(opts.open !== undefined && {open: opts.open})};
  const sc = opts.scale || 2, c = document.createElement('canvas'); c.width = 640 * sc; c.height = 560 * sc;
  const g = c.getContext('2d'); g.scale(sc, sc); g.lineCap = g.lineJoin = 'round';
  if (k.style === 'heavy') e.open = (e.open || 1) * .9;
  let mouth = opts.mouth || e.mouth;
  // мальчики улыбаются сдержаннее
  if (!opts.mouth && k.style === 'heavy') mouth = {open: 'smile', smirk: 'smile'}[mouth] || mouth;

  for (const [i, side] of [[0, -1], [1, 1]]) {
    const x = 320 + side * k.eyeX, y = k.eyeY, type = Array.isArray(e.eyes) ? e.eyes[i] : e.eyes;
    if (k.blush || opts.emo === 'happy') {
      const bx = x + side * 20, by = y + 88, q = g.createRadialGradient(bx, by, 4, bx, by, 84);
      q.addColorStop(0, `rgba(214,64,112,${k.blush ? .46 : .28})`); q.addColorStop(1, 'rgba(214,64,112,0)');
      g.save(); g.translate(bx, by); g.scale(1.15, .6); g.translate(-bx, -by); g.fillStyle = q; g.fillRect(bx - 90, by - 90, 180, 180); g.restore();
      if (k.style === 'girl' && k.blush && e.eyes !== 'happy') for (let n = 0; n < 4; n++) taper(g, bx + n * 17 - 14, by - 15, bx + n * 17 - 21, by - 4, bx + n * 17 - 27, by + 7, 2.2, 'rgba(176,40,90,.42)');
      if (e.eyes === 'happy') for (let n = -1; n < 2; n++) taper(g, bx + n * 24 + 7, by - 10, bx + n * 24, by + 1, bx + n * 24 - 7, by + 10, 3, 'rgba(160,36,60,.7)');
    }
    g.save(); g.translate(x, y); g.scale(side, 1);
    g.scale(...{girl: [1.18, 1.04], heavy: [1.18, 1.18], boy: [1.08, 1.08], comic: [1.14, 1.2]}[k.style]);
    if (type === 'open') EYES[k.style](g, k, e, side); else shutEye(g, k, type);
    g.restore();
    // брови: inner > 0 — внутренний конец вверх (тревога), < 0 — вниз (злость, крик)
    const [inner, lift] = e.brow, open = type === 'open' ? e.open : 1;
    const by = y - (k.style === 'girl' ? 104 : 80) - lift - Math.max(0, open - 1) * 40;
    g.save(); g.translate(x, by); g.scale(side, 1);
    taper(g, -74, 8 - inner, 0, -12 - inner * .3, 70, 4 + inner * .25, {girl: 7, boy: 15, heavy: 11, comic: 13}[k.style], k.brow);
    g.restore();
    if (e.stress) { // складки под глазами
      g.save(); g.translate(x, y + 66); g.scale(side, 1);
      for (const [a, b] of [[-72, -6], [-52, 6], [-30, 12]]) taper(g, a, b - 6, a - 5, b + 6, a - 12, b + 22, 4, k.ink);
      g.restore();
    }
  }
  g.save(); g.translate(320, k.mouthY); if (mouth === 'scream' && k.style !== 'girl') g.scale(1.18, 1.18); mouthDraw(g, k, mouth); g.restore();
  if (mouth === 'scream') stroke(g, `M308 ${k.mouthY - 78}l6 16M332 ${k.mouthY - 80}l-5 18`, k.ink, 4);
  if (e.sweat) { const x = 320 + k.eyeX + 122, y = k.eyeY - 70; const d = `M${x} ${y}C${x + 6} ${y + 22} ${x + 24} ${y + 34} ${x + 22} ${y + 50}C${x + 20} ${y + 70} ${x - 20} ${y + 70} ${x - 22} ${y + 50}C${x - 23} ${y + 34} ${x - 6} ${y + 22} ${x} ${y}Z`; fill(g, d, '#bfe6ff'); stroke(g, d, '#4a7ab0', 4); dot(g, x - 8, y + 48, 4, 8, '#fff'); }
  if (e.tear) for (const side of [-1, 1]) {
    g.save(); g.translate(320 + side * k.eyeX, k.eyeY + 4); g.scale(side, 1);
    const gr = g.createLinearGradient(0, 30, 0, 200); gr.addColorStop(0, 'rgba(190,232,255,.95)'); gr.addColorStop(1, 'rgba(130,195,255,.55)');
    fill(g, 'M36 40C50 36 62 30 70 22C64 62 74 100 64 140C76 164 74 180 62 180C50 180 46 164 56 140C62 104 48 74 36 40Z', gr);
    stroke(g, 'M42 40Q56 36 68 26', '#eaf8ff', 5); stroke(g, 'M62 66Q66 100 59 134', '#fff', 3); dot(g, 60, 168, 4, 6, '#fff');
    g.restore();
  }
  c.who = k.who; // look.js узнаёт по этому лицо героини на крупном плане
  return c;
}
