// Режиссура: планы привязаны к словам. w: 'l' — лифт с площадки, 'f' — квартира в разрезе, 's' — комната подсматривающего
import {clamp, lerp, ss} from '../vanna/film/kit.js'; import words from './words.json';
const W0 = words.map((w) => ({...w, k: w.w.replace(new RegExp('[^А-Яа-яёЁA-Za-z-]', 'g'), '')})), at = (w, n = 1) => { let i = 0; for (const q of W0) if (q.k === w && ++i === n) return q.s; throw new Error('нет слова ' + w + n); };
export const C = {lif: at('лифту'), kuh: at('кухню'), pol: at('получится'), bez: at('без'), no: at('Лифт'), tz: at('Толик'), pr1: at('Правда'), nog: at('Ноги'), p1: at('Поэтому'), sno: at('сносит'), ste: at('стенку'), sos: at('соседнюю'), sta: at('ставит'), raz: at('раздвижные'), byl: at('Было'), st12: at('стало'), pr2: at('Правда', 2), chet: at('четыреста'), tro: at('трос'), tre: at('трещит'), p2: at('Поэтому', 2), bal: at('балками'), pry: at('прямо'), tep: at('Теперь'), roy: at('рояль'), wyb: at('Толик', 4), che: at('через'), pr3: at('Правда', 3), sai: at('какие'), p3: at('Поэтому', 3), vpn: at('QuicVPN'), on: at('Он'), pod: at('подсмотреть'), div: at('Диван'), kov: at('ковёр'), kni: at('книги'), kam: at('камин'), pr4: at('Правда', 4), p4: at('Поэтому', 4), vto: at('второй'), eta: at('этаж'), kry: at('крыше'), nav: at('Наверху'), spa: at('спальня'), van: at('ванна'), okn: at('окно'), sos2: at('Соседи'), pla: at('плачут'), itu: at('И', 2), poc: at('лифт', 2), tep2: at('Теперь', 2), ezd: at('ездит'), vam: at('Вам'), kak: at('какой'), end: W0[W0.length - 1].e};
export const DUR = Math.ceil((C.end + 1.7) * 2) / 2;
export const SNAP = {hook: C.kuh + .12, bed: at('кровать') + .18, lamp: C.kuh + .48, h1: C.sno + .22, h2: C.ste + .20, wall: C.raz + .30, beam: C.bal - .35, roy: C.roy + .12, vpn: C.vpn + .10, div: C.div + .14, kov: C.kov + .14, kni: C.kni + .14, kam: C.kam + .14, fl: C.eta + .10, ding: C.itu + .30, go: C.poc + .30};
export const HITS = [[SNAP.bed, .7], [SNAP.hook, .8], [SNAP.h1, .6], [SNAP.h2, 1.1], [SNAP.wall, 1], [SNAP.beam, 1], [SNAP.roy, .9], [SNAP.div, .7], [SNAP.kov, .45], [SNAP.kni, .55], [SNAP.kam, .6], [SNAP.fl, 1.1]];
const Y2 = 3.15, k = (p, l, f = 46) => ({p, l, f});
// wipe: 1 — срез сверху вниз при смене места, без него камера долетает из прошлого плана. a — действие Толика
export const SHOTS = [
  [0, (u) => k([1.15 - .35 * u, 1.85, 5.5 - .8 * u], [.04, 1.38, -.5], 50), {w: 'l', a: 'hook'}],
  [C.kuh - .1, (u) => k([-.70 + .25 * u, 1.45, 3.3 - .3 * u], [.12, 1.08, -.9], 52), {w: 'l', a: 'hook'}],
  [C.pol, (u) => k([.45 - .2 * u, 1.65, 2.75 - .25 * u], [-.22, 1.08, -.7], 48), {w: 'l', a: 'sit', plate: ['ИПОТЕКА: 0 ₽', '#00ff66']}],
  [C.no, (u) => k([-.30 + .2 * u, 1.9, 4.9 - .3 * u], [-.45, 1.7, .3], 48), {w: 'l', a: 'walk', shut: 1}],
  [C.tz, (u) => k([1.5 - .3 * u, 2.1, 6.0 - .7 * u], [-.05, 1.3, .2], 48), {w: 'l', a: 'walk'}],
  [C.pr1, (u) => k([.55 - .9 * u, 2.65, 2.95 - .45 * u], [0, 1.28, -.95], 50), {w: 'l', a: 'cram', panel: 'one'}],
  [C.nog - .15, (u) => k([.9 - .3 * u, 1.75, 4.9 - .3 * u], [.12, 1.05, .1], 48), {w: 'l', a: 'sleep'}],
  [C.p1, (u) => k([.1 - .3 * u, 1.8, 5.9 - .6 * u], [-.45, 1.35, 0]), {w: 'f', st: 0, a: 'hammer', wipe: 1}],
  [C.ste - .15, (u) => k([-.35 - .1 * u, 1.4, 4.7 - .2 * u], [-.45, 1.25, .3], 46), {w: 'f', st: 0, a: 'hammer'}],
  [C.sta - .35, (u) => k([1.9 - .6 * u, 2.5, 9.6 - .5 * u], [0, 1.55, 0], 44), {w: 'f', st: 1, a: 'push', panel: 'area'}],
  [C.byl, (u) => k([.6 - .3 * u, 1.8, 6.6 - .4 * u], [.25, 1.5, 0], 44), {w: 'f', st: 1, a: 'joy', panel: 'area'}],
  [C.pr2, (u) => k([.55, 1.75, 3.3 - .4 * u], [1.10, 1.75, -1.0], 44), {w: 'f', st: 1, a: 'read'}],
  [C.chet - .1, (u) => k([-2.3 + .5 * u, 2.3, 10.2], [0, 1.9, 0], 45), {w: 'f', st: 1, a: 'scare', sag: 1, panel: 'load'}],
  [C.tro - .35, (u) => k([.95 - .2 * u, 4.95, 3.4 - .4 * u], [0, 4.40, .1], 42), {w: 'f', st: 1, a: 'scare', sag: 1, fray: 1}],
  [C.p2, (u) => k([2.4 - .5 * u, 1.9, 10.4 - .3 * u], [0, 1.6, 0], 44), {w: 'f', st: 1, a: 'scare', sag: 1}],
  [C.bal - .30, (u) => k([.15 + .15 * u, 1.75, 4.3 - .3 * u], [1.45, 1.18, .9], 44), {w: 'f', st: 1, bm: 1, a: 'drill'}],
  [C.tep - .1, (u) => k([-1.2 + .5 * u, 1.9, 7.6 - .4 * u], [.25, 1.38, 0], 44), {w: 'f', st: 1, bm: 1, a: 'royal', panel: 'safe'}],
  [C.wyb - .1, (u) => k([.35 - .2 * u, 1.65, 3.7 - .3 * u], [-.75, 1.14, .3], 44), {w: 'f', st: 1, bm: 1, pn: 1, a: 'phone', ad: 1}],
  [C.che, (u) => ({ph: 1, f: 47 - 3 * u}), {w: 'f', st: 1, bm: 1, pn: 1, a: 'pov', scr: 'shop', ad: 1, wifi: 1, plate: ['ОТКРЫТЫЙ ВАЙФАЙ', '#ffb02a'], wipe: 1}],
  [C.pr3, (u) => k([1.25 - .3 * u, 1.75, 2.3 - .2 * u], [.05, 1.10, -.4], 46), {w: 's', a: 'spy', scr: 'spy', ad: 1, wipe: 1}],
  [C.sai - .1, (u) => ({cp: 1, f: 47 - 3 * u}), {w: 's', a: 'spy', scr: 'spy', ad: 1, plate: ['ВИДНО ЧУЖИМ', '#ff3b2a'], wipe: 1}],
  [C.p3, (u) => ({ph: 1, f: 47 - 3 * u}), {w: 'f', st: 1, bm: 1, pn: 1, a: 'pov', scr: 'vpn', ad: 1, wipe: 1}],
  [C.on, (u) => k([.30 - .2 * u, 1.65, 3.8 - .4 * u], [-.70, 1.14, .3], 44), {w: 'f', st: 1, bm: 1, pn: 1, a: 'phone', ad: 1, sig: 1, enc: 1, wipe: 1}],
  [C.pod - .1, (u) => ({cp: 1, f: 47 - 2 * u}), {w: 's', a: 'spy', scr: 'deny', ad: 1, plate: ['НЕТ ДОСТУПА', '#7b63ff'], wipe: 1}],
  [C.div - .40, (u) => k([1.5 - .8 * u, 2.1, 8.4 - .4 * u], [-.05, 1.5, 0], 44), {w: 'f', st: 2, bm: 1, a: 'order', wipe: 1}],
  [C.kni - .25, (u) => k([.45 - .3 * u, 1.75, 4.9 - .2 * u], [-.75, 1.30, -.6], 46), {w: 'f', st: 2, bm: 1, a: 'book'}],
  [C.kam - .2, (u) => k([1.2 - .3 * u, 1.5, 3.9 - .2 * u], [.15, 1.0, -.9], 46), {w: 'f', st: 2, bm: 1, a: 'fire'}],
  [C.pr4 + .1, (u) => k([.1 - .2 * u, 1.8, 5.6 - .4 * u], [-.45, 1.2, .1], 46), {w: 'f', st: 2, bm: 1, a: 'guests', wipe: 1}],
  [C.p4, (u) => k([2.3 - .5 * u, 3.2, 12.4 - .5 * u], [0, 2.75, 0], 45), {w: 'f', st: 3, bm: 1, a: 'hoist'}],
  [C.kry - .05, (u) => k([-2.2 + .8 * u, 4.2, 12.2 - .4 * u], [0, 2.8, 0], 45), {w: 'f', st: 3, bm: 1, a: 'hoist2', panel: 'floors'}],
  [C.nav, (u) => k([-.15 - .2 * u, Y2 + 2.05, 4.3 - .3 * u], [-.95, Y2 + 1.0, -.6], 46), {w: 'f', st: 3, bm: 1, a: 'nap'}],
  [C.van - .15, (u) => k([.8 - .3 * u, Y2 + 1.7, 4.0 - .2 * u], [0, Y2 + .78, .9], 44), {w: 'f', st: 3, bm: 1, a: 'tub'}],
  [C.okn - .25, (u) => k([-.05 + .25 * u, Y2 + 1.75, 2.6 - .5 * u], [.85, Y2 + 1.36, -1.6], 48), {w: 'f', st: 3, bm: 1, a: 'win'}],
  [C.sos2 - .1, (u) => k([.4 - .2 * u, 1.85, 6.0 - .4 * u], [-.1, 1.22, .4], 47), {w: 'f', st: 3, bm: 1, a: 'tour', notable: 1}],
  [C.pla - .4, (u) => k([-.2, 1.7, 4.4 - .3 * u], [-.35, 1.22, .9], 44), {w: 'f', st: 3, bm: 1, a: 'tour', notable: 1, cry: 1}],
  [C.itu, (u) => k([.55 - .2 * u, 2.9, 3.2 - .3 * u], [.12, 3.05, .3], 44), {w: 'l', a: 'none', shut: 1, fixed: 1, wipe: 1}],
  [C.poc, (u) => k([2.4 - .5 * u, 4.2, 13.0 - .5 * u], [0, 2.6, 0], 45), {w: 'f', st: 3, a: 'tea', ride: 1, wipe: 1}],
  [C.tep2, (u) => k([.7 - .3 * u, 1.8, 6.0 - .3 * u], [-.15, 1.22, .2], 47), {w: 'f', st: 3, a: 'pass', ride: 1, notable: 1}],
  [C.ezd, (u) => k([-2.0 + .8 * u, 4.2, 12.8 - .4 * u], [0, 2.65, 0], 45), {w: 'f', st: 3, a: 'crowd', ride: 1, notable: 1, plate: ['БЫВШАЯ КВАРТИРА', '#ff3b2a'], wipe: 1}],
  [C.vam - .15, (u) => k([-.15 - .1 * u, 1.75, 4.4 - .2 * u], [-.10, 1.14, .8], 42), {w: 'f', st: 3, a: 'gran', ride: 1, notable: 1, wipe: 1}],
  [C.end + .1, (u) => k([-.70, 1.75, 3.3 - .3 * u], [-.95, 1.24, .3], 40), {w: 'f', st: 3, a: 'gran', dead: 1, ride: 1, notable: 1}],
];
export const shotAt = (t) => { let i = SHOTS.length - 1; while (i > 0 && SHOTS[i][0] > t + 1e-4) i--; const a = SHOTS[i][0], b = SHOTS[i + 1]?.[0] ?? DUR; return {i, s: t - a, u: clamp((t - a) / (b - a)), len: b - a, o: SHOTS[i][2], cam: SHOTS[i][1]}; };
