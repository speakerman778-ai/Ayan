// Обложка 1920x1080: node cover.mjs ВЫХОД.jpg
import * as K from './kit.mjs'; import fs from 'fs'; import * as S from '../samurai/stage.mjs'; const {A, lay, glow, rad, lin} = S;
const [cv, g] = lay(), C = {g, t: 3, T: 7.3, d: 5, s0: 0, cx: 0, cy: 0, z: 1}; g.fillStyle = lin(g, 0, 0, 0, 1080, [[0, '#e8b878'], [1, '#a8683c']]); g.fillRect(0, 0, 1920, 1080);
for (let i = 0; i < 16; i++) for (let r = 0; r < 9; r++) { g.fillStyle = 'rgba(120,60,30,.2)'; g.beginPath(); g.arc(i * 130 + (r % 2) * 65, r * 130 + 30, 9, 0, 7); g.fill(); } glow(g, 620, 560, 900, '255,220,140', .55);
K.shd(g, 1420, 1560, 1500, {cl: 1, bow: -.4, lean: -.14, hL: [760, 420], hR: [1830, 1000], t: 2, el: 1});
K.M(C, 'l', 520, 1560, 12.6, {...K.MA, look: [.95, -.3], brow: -1.5, lids: 1.3, mouth: .9, aL: -.6, bL: -2.6});
g.fillStyle = rad(g, 760, 520, 1350, [[0, 'rgba(20,6,10,0)'], [.5, 'rgba(20,6,10,.05)'], [1, 'rgba(20,6,10,.75)']]); g.fillRect(0, 0, 1920, 1080); A.finish(g, .2);
const t = (s, x, y, px, c) => { g.save(); g.translate(x, y); g.rotate(-.04); A.text(g, s, 0, 0, px, c, {sw: .16}); g.restore(); }; t('КТО', 1310, 700, 180, '#ffffff'); t('ЧЕТВЁРТЫЙ?', 1290, 890, 172, '#ff4a2e');
fs.writeFileSync(process.argv[2], cv.toBuffer('image/jpeg', 90));
