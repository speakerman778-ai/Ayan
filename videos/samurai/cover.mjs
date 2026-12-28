// Обложка 1920x1080: node cover.mjs ВЫХОД.jpg
import * as S from './stage.mjs'; import * as P from './props.mjs'; import fs from 'fs'; const {A, W, HH, lay, glow} = S;
const [cv, g] = lay(), C = {g, t: 3, T: 7.3, d: 5, s0: 0, cx: 0, cy: 0, z: 1};
S.outside(C, 'red', {mid: () => { S.smoke(C, 500, -300, 1500, 900); const Y = S.hill(C, 'red', 1400, 500, 620); S.fort(C, 'red', 1400, Y, .6, 1.02, {fire: 1}); }}); glow(g, 1400, 420, 900, '255,90,25', .45);
S.crowd(C, 'red', {y: 930, n: 9, rows: 2, s: 2.9, mode: 'back', sp: .6, x0: 900, x1: 2000}); A.embers(g, 600, 1000, 1300, 1000, 110, 7, 2);
glow(g, 480, 560, 700, '255,130,50', .35); S.fig(C, 'red', 500, 1700, 14.6, {...P.DIS, look: [.9, .1], smile: 1.5, brow: 1.2, tilt: .07}, 1); A.finish(g, .3);
g.save(); g.translate(1340, 200); g.rotate(-.04); A.text(g, 'ОН УМЕР?', 0, 0, 186, '#ffe04a', {sw: .15}); g.restore();
fs.writeFileSync(process.argv[2], cv.toBuffer('image/jpeg', 90));
