// Обложка 1920x1080: node cover.mjs ВЫХОД.jpg
import * as K from './kit.mjs'; import * as X from './set.mjs'; import fs from 'fs'; import * as S from '../samurai/stage.mjs'; const {A, lay, glow} = S;
const [cv, g] = lay(), C = {g, t: 3, T: 7.3, d: 5, s0: 0, cx: 0, cy: 0, z: 1};
X.jung(C, 'je'); glow(g, 1500, 330, 900, '255,140,50', .5); X.fallSheets({...C, t: 6}, 26, {s: 2.1});
K.M(C, 'je', 560, 1560, 13.6, {...K.OR, look: [.75, .05], brow: 1.1, lids: 1, rifle: -.5, rs: 1.15, aR: .55, bR: 1.35}); X.jfore(C, 'je', .5); A.finish(g, .3);
const t = (s, y, px, c) => { g.save(); g.translate(1340, y); g.rotate(-.04); A.text(g, s, 0, 0, px, c, {sw: .15}); g.restore(); }; t('29 ЛЕТ', 210, 250, '#ffe04a'); t('НЕ ВЕРИЛ', 430, 160, '#ffffff');
fs.writeFileSync(process.argv[2], cv.toBuffer('image/jpeg', 90));
