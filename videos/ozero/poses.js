import {V} from '../vanna/film/kit.js'; const B = {stand: true, footY: -.82, gripL: false, gripR: false, twL: 1.2, twR: -1.2, smile: 1, open: .12, brow: .4, armL: V(-.37, .04, .05), armR: V(.37, .04, .05)};
export const POSES = [{q: B, az: 0}, {q: B, az: .75}, {q: B, az: 1.57}, {q: B, az: 3.1416}, {q: {...B, open: .6, twL: 0, armL: V(-.56, .98, .14)}, az: 0}];
