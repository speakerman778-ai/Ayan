import {V} from '../vanna/film/kit.js'; const B = {stand: true, footY: -.82, gripL: false, gripR: false}, L = V(-.34, -.10, .08), R = V(.34, -.10, .08);
export const POSES = [
  {q: {...B, smile: 1, open: .12, brow: .5, twL: 1.2, twR: -1.2, armL: L, armR: R}, az: 0},
  {q: {...B, smile: 1, open: .6, brow: .8, roll: -.06, side: -.03, twR: -1.2, armR: R, armL: V(-.46, .74, .18)}, az: .3},
  {q: {...B, brow: .4, twL: 1.2, twR: -1.2, armL: L, armR: R}, az: 1.35},
  {q: {...B, stand: false, dangle: 1, smile: 1, open: .5, twL: 1.2, twR: -1.2, armL: V(-.33, -.04, .18), armR: V(.33, -.04, .18)}, az: .55}];
