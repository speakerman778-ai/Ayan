// Обложка 1920x1080: node cover.mjs ВЫХОД.jpg
import * as K from './kit.mjs'; import * as X from './set.mjs'; import fs from 'fs'; import * as S from '../samurai/stage.mjs'; import {beastFace} from './film2.mjs'; const {A, lay, glow, lin, INK} = S;
const [cv, g] = lay(), C = {g, t: 3, T: 7.3, d: 5, s0: 0, cx: 0, cy: 0, z: 1};
g.fillStyle = lin(g, 0, 0, 900, 0, [[0, '#b99a68'], [1, '#8d7148']]); g.fillRect(0, 0, 900, 1080); glow(g, 350, 480, 700, '255,215,140', .5);
g.fillStyle = lin(g, 950, 0, 1920, 0, [[0, '#33507f'], [1, '#121c3a']]); g.fillRect(950, 0, 970, 1080); g.fillStyle = 'rgba(40,86,80,.6)'; g.fillRect(950, 620, 970, 460); glow(g, 1420, 420, 700, '120,170,255', .5);
K.M(C, 'd', 430, 1900, 14.5, {...K.MK, ...K.HM, look: [.9, 0], brow: -1.5, lids: 1.2}); K.gag(C, 430, 1900, 14.5, '#4a7d8b');
g.strokeStyle = INK; g.lineWidth = 9; g.fillStyle = lin(g, 860, 0, 970, 0, [[0, '#a86d45'], [1, '#5c3a26']]); g.fillRect(860, -20, 110, 1120); g.strokeRect(860, -20, 110, 1120); X.rr(g, 780, 640, 90, 40, 16, '#e3e6ea', 8);
g.lineJoin = g.lineCap = 'round'; for (const [c, e] of [['rgba(150,190,255,.85)', 12], ['#07070c', 0]]) { g.strokeStyle = g.fillStyle = c; g.lineWidth = 120 + e; g.beginPath(); g.moveTo(1390, 600); g.quadraticCurveTo(1480, 860, 1620, 1000); g.stroke(); g.lineWidth = 60 + e; g.beginPath(); g.moveTo(1400, 1200); g.quadraticCurveTo(1440, 930, 1640, 930); g.quadraticCurveTo(1860, 930, 1990, 1040); g.lineTo(1990, 1200); g.closePath(); g.fill(); g.stroke(); }
beastFace(g, 1340, 470, 1.06, 1, -.12);
K.armTo(g, 1560, 1130, 1120, 900, 84, -60, 1, '#07070c', {l: 1.9, sp: .34, cu: .5});
A.finish(g, .25);
const t = (s, x, y, px, c) => { g.save(); g.translate(x, y); g.rotate(-.04); A.text(g, s, 0, 0, px, c, {sw: .16}); g.restore(); }; t('ЭТО НЕ', 430, 150, 205, '#ffffff'); t('БРАТ', 440, 385, 275, '#ff4a2e');
fs.writeFileSync(process.argv[2], cv.toBuffer('image/jpeg', 90));
