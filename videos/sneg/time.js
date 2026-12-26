// Все моменты привязаны к словам озвучки (секунды звука до ускорения)
import words from './words.json';
const W = words.map((w) => ({...w, k: w.w.replace(/[^\p{L}-]/gu, '').toLowerCase().replace(/\u0451/g, 'е')}));
export const at = (w, n = 1) => { const k = w.toLowerCase().replace(/\u0451/g, 'е'); let i = 0; for (const q of W) if (q.k === k && ++i === n) return q.s; throw new Error('нет слова ' + w + ' ' + n); };
export const END = W[W.length - 1].e, DUR = Math.ceil((END + .8) * 10) / 10;
const span = (a, b) => [a, b];
export const T = {
  board: span(at('поставить') - 1.0, at('доску') + .35), door: span(at('прибивает') - .25, at('дверь') + .25), flap: span(at('открывает') + .1, at('туда') + .5),
  nail: span(at('заколачивает'), at('щель', 2) + .2), slate: [0, 1, 2].map((k) => [at('ставит') - .2 + k * .36, at('шифера') - .55 + k * .36]), cap: at('шифера') + .35,
  ladder: at('берёт') - .1, visor: span(at('прикручивает') - .1, at('козырёк') + .15), steel: span(at('обшивает') - .25, at('сталью') + .45), scoop: span(at('ковш') - .65, at('пружине') + .1),
  fling: at('прилетевшее'), barrow: at('тачку') - .5, scoopOff: at('вместо') + .1, conv: span(at('появляется') - .45, at('цепи') + .25), belt: at('уносит') - .2,
  pile: span(at('уносит'), at('крыши') + .2), slide: at('съезжает'), stove: span(at('ставит', 3) - .15, at('печку') + .25), pipe: span(at('вода') - .5, at('трубе') + .3), frost: at('замерзает') - .2, ice: span(at('превращается') - .1, at('каток') + .2),
  clear: at('остаётся') - .15, ribs: span(at('накрыть') - .1, at('двенадцать') + .1), panels: span(at('двенадцать'), at('секторов') + .75), hframe: span(at('люк') - .7, at('люк')), hatch: span(at('люк') - .3, at('вентилем') + .1), wheel: at('вентилем') + .15,
  chair: span(at('кресло') - .55, at('кресло') + .2), garland: span(at('гирлянда') - .3, at('гирлянда') + .45), samovar: span(at('самовар') - .5, at('самовар') + .2), rug: span(at('половик') - .5, at('половик') + .25),
  vent: span(at('вытяжки') - 1.1, at('вытяжки') - .2), shot: at('вылетает') - .05, grille: span(at('решетку') - .55, at('решетку') + .2), bends: span(at('три', 2) - .2, at('изгиба') + .35), heat: at('подогрев') - .1,
  search: span(at('прожекторы') - .45, at('прожекторы') + .4), sensor: span(at('датчик') - .35, at('лопаты') + .1), siren: span(at('сирену') - .35, at('сирену') + .2), flag: span(at('флажок') - .35, at('сухо') - .1),
  morning: at('утро') - .25, open: at('открывает', 3) - .1, bucket: at('берет', 2) - .1, knock: at('стучит'), door2: at('стучит') + .9};
export const HITS = [T.board[1], T.door[1], T.nail[1], ...T.slate.map((s) => s[1]), T.visor[1], T.steel[1], T.scoop[1], T.conv[1], T.stove[1], T.pipe[1], T.hframe[1], T.hatch[1], T.chair[1], T.samovar[1], T.rug[1], T.vent[1], T.grille[1], T.bends[1], T.search[1], T.sensor[1], T.siren[1], T.flag[1]];
