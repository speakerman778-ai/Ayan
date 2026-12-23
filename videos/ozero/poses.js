import {V} from '../vanna/film/kit.js'; const B = {stand: true, footY: -.82, gripL: false, gripR: false};
export const POSES = [
  {q: {...B, brow: 1.2, open: .75, wide: 1.2, bdL: -1.2, bdR: -1.2, armL: V(-.27, .56, .48), armR: V(.27, .62, .48)}},
  {q: {...B, brow: 1.2, open: .75, wide: 1.2, bdL: -1.2, bdR: -1.2, armL: V(-.27, .56, .48), armR: V(.27, .62, .48)}, az: .7},
  {q: {...B, smile: 1, open: .5, brow: .7, twL: 1.2, armL: V(-.36, -.09, .08), armR: V(.60, .90, .22)}},
  {q: {...B, smile: 1, open: .5, brow: .7, twL: 1.2, armL: V(-.36, -.09, .08), armR: V(.60, .90, .22)}, az: .6},
  {q: {...B, smile: 1, open: .1, brow: .4, twL: 1.2, twR: -1.2, armL: V(-.36, -.09, .06), armR: V(.36, -.09, .06)}},
  {q: {...B, stand: false, dangle: 1, smile: 1, open: .5, twL: 1.2, twR: -1.2, armL: V(-.33, -.03, .2), armR: V(.33, -.03, .2)}, az: .6}];
