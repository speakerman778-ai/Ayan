import {V} from '../vanna/film/kit.js'; const B = {stand: true, footY: -.82, gripL: false, gripR: false, twL: 1.2, twR: -1.2, smile: 1, open: .12, brow: .4, armL: V(-.35, -.10, .06), armR: V(.35, -.10, .06)};
export const POSES = [{q: B, az: 0}, {q: B, az: .75}, {q: B, az: 1.57}, {q: B, az: 3.1416}, {q: {...B, open: .6, twL: 0, armL: V(-.46, .74, .18)}, az: 0}];
