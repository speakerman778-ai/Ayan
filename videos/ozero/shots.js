// Режиссура: моменты привязаны к словам. w: 'u' под водой, 't' берег, 'd' сухое дно. cut — смена места, без неё камера долетает
import {clamp, ss} from '../vanna/film/kit.js'; import words from './words.json';
const W0 = words.map((w) => ({...w, k: w.w.replace(/[^\p{L}-]/gu, '')})), at = (w, n = 1) => { let i = 0; for (const q of W0) if (q.k === w && ++i === n) return q.s; throw new Error('нет слова ' + w + n); };
export const SURF = 10, END = W0[W0.length - 1].e, DUR = Math.ceil((END + 1.6) * 2) / 2;
export const C = {vos: at('восемь'), dno: at('дно'), nich: at('ничего'), poe: at('Поэтому'), stal: at('сталкивает'), tot: at('тот'), vnu: at('Внутри'), vyt: at('выталкивает'), sto: at('сто'), tves: at('Толик', 2), bok: at('бокам'), bal: at('балласт'), dom: at('дом'), lozh: at('ложится'), star: at('Старые'), tre: at('трещат'), nak: at('На'), pyat: at('пять'), tst: at('Толик', 3), ill: at('иллюминаторы'), lat: at('латунь'), tol: at('толстое'), dven: at('двенадцать'), der: at('Держит'), itep: at('И'), ryb: at('рыбы'), tdv: at('Только'), sna: at('снаружи'), des: at('десять'), tpr: at('Толик', 4), shl: at('шлюз'), vpu: at('Впустил'), dav: at('давление'), ion: at('он'), dnu: at('дну'), led: at('Вода'), tpe: at('Толик', 5), pech: at('печку'), vyv: at('выводит'), dve: at('две'), poo: at('По'), drug: at('другой'), ven: at('вентилятор'), tep2: at('Теперь'), ogo: at('огонь'), pir: at('пирогами'), no: at('Но'), ubi: at('убирает'), sten: at('стену'), stv: at('стеклянный'), kup: at('купол'), div: at('Диван'), tpl: at('тёплый'), mya: at('мягкий'), nad: at('над'), shu: at('щука'), pot: at('Потом'), kry: at('крышу'), dob: at('добавляет'), eta: at('этаж'), spa: at('спальня'), van: at('ванная'), pro: at('прозрачный'), pra: at('Правда'), vspl: at('всплывает'), tza: at('Толик', 6), bet: at('бетонную'), pli: at('плиту'), dela: at('делает'), ter: at('террасу'), fon: at('фонарями'), sad: at('садом'), vod: at('водорослей'), che: at('Чертежи'), otk: at('открытый'), kaf: at('кафе'), avt: at('той'), sid: at('сидел'), ark: at('Аркадий'), pods: at('подсматривал'), tvk: at('Толик', 7), vpn: at('QuicVPN'), onsh: at('шифрует'), podn: at('подсмотреть'), pol: at('половину'), uvi: at('увидел'), chn: at('Через'), opu: at('опускается'), toch: at('точно'), tls: at('Только', 2), str: at('страницу'), ego: at('И', 2), vyl: at('вылетает'), prob: at('пробка'), tstr: at('Толик', 8), pos: at('последнее'), ste2: at('стеклянный', 2), lif: at('лифт'), pri: at('причала'), sta2: at('Старая'), dvo: at('дворец'), emu: at('Ему'), dva: at('двадцать'), totk: at('Толик', 9), otk2: at('отказался'), nedl: at('неделю', 2), sve: at('светло'), sli: at('Слишком'), oze: at('Озеро'), rem: at('ремонт'), dvs: at('Дворец'), such: at('сухого'), viz: at('И', 3), stu: at('стучат'), zdr: at('Здравствуйте'), zem: at('Земельный'), end: END};
// a — деталь появилась, s — встала
const P = (a, s) => [a, s];
export const S = {bal: P(C.tves + .35, C.bal + .10), fl: P(C.tst + .35, C.lat + .12), gl: P(C.lat + .15, C.tol + .45), bo: P(C.tol + .35, C.dven), dog: C.der - .62, dec: P(C.tpr - .15, C.shl - .35), door: P(C.tpr - .1, C.tpr + .75), lock: P(C.tpr + .10, C.shl + .12), stv: P(C.tpe + .05, C.pech + .15), pipe: P(C.vyv + .02, C.dve + .30), wall: C.sten + .05, dome: P(C.stv - .25, C.kup + .15), sofa: P(C.div - .55, C.div + .20), floor: P(C.tpl - .25, C.tpl + .50), lamp: P(C.mya - .30, C.mya + .45), roof: C.kry + .1, fl2: P(C.dob - .05, C.eta + .15), bed: P(C.spa - .45, C.spa + .25), tub: P(C.van - .40, C.van + .25), rf2: P(C.pro - .20, C.pro + .65), slab: P(C.tza + .15, C.pli - .10), deck: P(C.dela - .35, C.ter + .05), lant: P(C.ter + .10, C.fon + .20), gard: P(C.fon + .35, C.sad + .75), lift: P(C.tstr + .25, C.lif + .10)};
export const FALL = C.stal + 1.35, LAND = C.star - .55, UP2 = C.pra + 1.3, LAND2 = C.dela - .55, POP = C.vyl - .10, OUT = C.vyl + .55, LIT = C.sve - .35;
export const boltT = (i) => S.bo[1] - .1 + i * .062;
export const HITS = [[FALL, 1], [S.bal[1], .7], [LAND, 1], [S.fl[1], .5], [S.gl[1], .4], [S.lock[1], .7], [S.stv[1], .5], [S.pipe[1], .6], [S.dome[1], .8], [S.fl2[1], .9], [S.rf2[1], .5], [S.slab[1], .8], [LAND2, 1], [S.deck[1], .4], [OUT, 1.2], [S.lift[1], .8]];
const k = (p, l, f = 50) => ({p, l, f}), O = SURF, orb = (T, d, az, el, f) => k([T[0] + Math.sin(az) * Math.cos(el) * d, T[1] + Math.sin(el) * d, T[2] + Math.cos(az) * Math.cos(el) * d], T, f);
const PX = .80, PY = 1.87;
export const SHOTS = [
  [0, (u) => k([7.2 - .5 * u, O + 2.5, -2.9 - 1.5 * u], [6.45, O + 1.85, -11.2], 50), {w: 't', a: 'shock', cut: 1}],
  [C.vos - .1, (u) => k([6.6 + .4 * u, O + 2.2, -5.9 - .5 * u], [6.95, O + 2.0, -11.3], 47), {w: 't', a: 'shock'}],
  [C.dno - .12, (u) => k([1.6 - 1.2 * u, 8.6 - 6.7 * ss(0, .62, u), 8.2 - 1.6 * u], [.2, lerp3(5.5, 1.35, u), 0], 56), {w: 'u', a: 'none', cut: 1, bare: 1}],
  [C.poe - .1, (u) => orb([.4, 3.4, .6], 17.5 - 3.5 * u, -.55 + .6 * u, .16 + .05 * u, 55), {w: 'u', a: 'wave', cut: 1, ts: C.sta2 + .4, flash: 1}],
  [C.stal - .4, (u, s, f, r, z) => k([-8.6 + .4 * u, O + 3.0, z - 6.4 + 1.6 * u], [0, O + 1.45, z - .9], 54), {w: 't', a: 'push', cut: 1}],
  [C.tot - .25, (u) => k([-2.6 + .4 * u, O + 2.2, 9.6 - .8 * u], [-.95, O + 1.2, -1], 57), {w: 't', a: 'shore', cut: 1}],
  [C.vnu - .1, (u) => orb([0, 9.3, .4], 11.5 - 1.6 * u, -.75 + .55 * u, -.36 + .06 * u, 54), {w: 'u', a: 'wave', cut: 1, panel: 'up'}],
  [C.sto - .55, (u) => k([-5.6 + .8 * u, 6.9 + .2 * u, 6.2 - .5 * u], [-.2, 9.0, .3], 58), {w: 'u', a: 'wave', panel: 'up', cut: 1}],
  [C.tves - .1, (u) => orb([0, 9.3, .3], 13.2 - 1.2 * u, .15 + .50 * u, -.12, 54), {w: 'u', a: 'point'}],
  [C.dom - .1, (u, s, f) => orb([0, f + 1.9, .3], 11.8 - 1.2 * u, .62 - .75 * u, .10 - .02 * u, 54), {w: 'u', a: 'hold'}],
  [C.star - .15, (u, s, f) => k([PX - 1.3 + .5 * u, PY + .28, 5.3 - .7 * u], [PX, PY + .05, 1.7], 46), {w: 'u', a: 'fear'}],
  [C.nak - .1, (u) => k([PX + 2.0 - .7 * u, PY + .15, 5.5 - .5 * u], [PX - .1, PY - .02, 1.7], 48), {w: 'u', a: 'fear', panel: 'press'}],
  [C.pyat - .35, (u) => k([PX - .05 + .1 * u, PY + .06, 4.15 - .35 * u], [PX, PY + .02, 1.7], 44), {w: 'u', a: 'fear', panel: 'press', cut: 1}],
  [C.tst - .1, (u) => k([PX - 1.65 + 1.1 * u, PY + .22, 5.9 - .5 * u], [PX, PY, 1.7], 46), {w: 'u', a: 'look'}],
  [C.tol - .2, (u) => k([PX - .55 + 1.7 * u, PY + .12 + .1 * u, 5.4 - 1.0 * u], [PX, PY, 1.7], 45), {w: 'u', a: 'look'}],
  [C.der - .1, (u) => k([PX + .30 - .5 * u, PY + .06, 4.35 - .35 * u], [PX, PY + .02, 1.7], 42), {w: 'u', a: 'joy'}],
  [C.itep - .1, (u) => k([.12 + .25 * u, PY + .62, -1.50 + .12 * u], [PX - .02, PY - .22, 1.5], 62), {w: 'u', a: 'tv', cut: 1, in: 1}],
  [C.tdv - .1, (u) => k([1.15 - .4 * u, PY + .10, -1.0 + .2 * u], [-.95, 1.35, 1.35], 54), {w: 'u', a: 'door', cut: 1, in: 1}],
  [C.sna - .1, (u) => k([2.6 - .5 * u, 2.25, 5.6 - .4 * u], [-.75, 1.42, 1.9], 48), {w: 'u', a: 'none', cut: 1, panel: 'ten', arr: 1}],
  [C.tpr - .1, (u) => k([-4.6 + 1.3 * u, 2.5, 8.2 - .7 * u], [-.7, 1.65, 1.9], 50), {w: 'u', a: 'none'}],
  [C.vpu - .1, (u) => k([-2.7 + 1.1 * u, 1.75, 6.3 - .4 * u], [-1.05, 1.42, 2.6], 44), {w: 'u', a: 'lock'}],
  [C.ion - .1, (u) => k([.9 + .5 * u, 1.35, 8.6 - .5 * u], [-.7 + .4 * u, 1.35, 3.2 + .8 * u], 52), {w: 'u', a: 'walk'}],
  [C.led - .1, (u) => k([PX - .25, PY + .1, 4.6 - .5 * u], [PX, PY - .02, 1.7], 42), {w: 'u', a: 'cold', cut: 1, cold: 1}],
  [C.tpe - .15, (u) => k([-1.35 + .25 * u, PY + .10, 1.18 - .1 * u], [.18, 1.32, -.9], 62), {w: 'u', a: 'stove', cut: 1, in: 1}],
  [C.vyv - .1, (u) => k([-3.8 + 1.3 * u, 2.6 + 4.6 * u * u, 9.0], [0, 3.1 + 5.2 * u * u, -.6], 54), {w: 'u', a: 'none', cut: 1}],
  [C.poo - .1, (u) => k([-1.8 + .7 * u, O + 1.55, 3.0 - .5 * u], [-.18, O + .62, -.8], 50), {w: 't', a: 'none', cut: 1, duck: 1}],
  [C.drug - .1, (u) => k([1.55 - .5 * u, O + 1.75, 1.0 - .3 * u], [.32, O + 1.25, -1], 42), {w: 't', a: 'none', duck: 1}],
  [C.tep2 - .1, (u) => k([-1.15 + .2 * u, PY - .02, 1.12 - .1 * u], [.10, 1.32, -.75], 58), {w: 'u', a: 'pie', cut: 1, in: 1}],
  [C.pir - .75, (u) => k([.30 + .1 * u, PY + .02, 1.05 - .15 * u], [.38, 1.50, -.45], 46), {w: 'u', a: 'pie', in: 1}],
  [C.no - .1, (u) => orb([1.3, 1.9, 0], 11.5 - 1.5 * u, .35 + .35 * u, .14, 50), {w: 'u', a: 'none', cut: 1}],
  [C.stv - .3, (u) => orb([2.4, 1.7, 0], 10.2 - .9 * u, .72 - .35 * u, .16 + .04 * u, 50), {w: 'u', a: 'none'}],
  [C.div - .5, (u) => k([4.6 - .5 * u, 2.05, 6.3 - .5 * u], [2.95, 1.15, 0], 48), {w: 'u', a: 'none'}],
  [C.nad - .45, (u) => k([3.45 - .2 * u, 1.0, 1.42], [3.22, 1.98 + .22 * u, -.6], 66), {w: 'u', a: 'lounge', pike: 1, cut: 1}],
  [C.pot - .1, (u) => orb([.9, 3.1, 0], 14.8 - .8 * u, .55 - .35 * u, .16, 52), {w: 'u', a: 'lounge', cut: 1}],
  [C.dob - .1, (u) => orb([.7, 3.4, 0], 13.4 - .9 * u, .20 - .45 * u, .13, 52), {w: 'u', a: 'lounge'}],
  [C.spa - .35, (u) => k([-1.35 + .4 * u, 4.5, 4.7 - .4 * u], [-.50, 3.9, 0], 52), {w: 'u', a: 'bed', cut: 1}],
  [C.van - .25, (u) => k([1.9 - .5 * u, 4.55, 4.5 - .3 * u], [1.0, 3.85, 0], 48), {w: 'u', a: 'bed'}],
  [C.pro - .2, (u) => k([-.8 + .4 * u, 5.6 + 1.5 * u, 7.2 - .3 * u], [0, 5.5, .2], 48), {w: 'u', a: 'bed', pike2: 1, cut: 1}],
  [C.pra - .1, (u, s, f) => orb([.6, 2.9 + f * .9, 0], 16.0 - .8 * u, -.10 - .40 * u, .06 - .12 * u, 53), {w: 'u', a: 'panic', panel: 'air'}],
  [C.tza - .1, (u, s, f) => orb([.6, 1.6 + f, .8], 16.5 - 1.2 * u, -.52 + .55 * u, .04 + .04 * u, 53), {w: 'u', a: 'panic'}],
  [C.dela - .5, (u) => orb([.6, 2.4, 1.6], 14.5 - 1.6 * u, .05 + .35 * u, .20, 52), {w: 'u', a: 'bedjoy'}],
  [C.fon - .2, (u) => orb([.6 + 2.2 * u, 1.55, 3.4], 9.0 - 1.9 * u, .12 + .30 * u, .19, 52), {w: 'u', a: 'bedjoy'}],
  [C.che - .1, (u) => k([10.4 - .5 * u, O + 2.5, -5.0 - .7 * u], [8.85, O + 1.75, -12], 50), {w: 't', a: 'cafe', cut: 1, ad: 1, plate: ['ОТКРЫТЫЙ ВАЙФАЙ', '#ffb02a']}],
  [C.otk + .30, (u) => ({ph: 1, f: 47 - 3 * u}), {w: 't', a: 'pov', scr: 'plan', cut: 1, ad: 1, wifi: 1, plate: ['ОТКРЫТЫЙ ВАЙФАЙ', '#ffb02a']}],
  [C.avt - .15, (u) => k([12.7 - .4 * u, O + 1.95, -8.4 - .3 * u], [11.6, O + 1.62, -12.2], 44), {w: 't', a: 'cafe', cut: 1, ad: 1}],
  [C.ark - .1, (u) => k([11.1 + .2 * u, O + 1.9, -9.7 - .25 * u], [12.0, O + 1.72, -12.3], 42), {w: 't', a: 'cafe', ad: 1}],
  [C.pods - .1, (u) => ({cp: 1, f: 47 - 3 * u}), {w: 't', a: 'cafe', scr2: 'spy', cut: 1, ad: 1, plate: ['ВИДНО ЧУЖИМ', '#ff3b2a']}],
  [C.tvk - .1, (u) => ({ph: 1, f: 47 - 3 * u}), {w: 't', a: 'pov', scr: 'vpn', cut: 1, ad: 1}],
  [C.onsh - .3, (u) => k([8.9 - .3 * u, O + 1.95, -8.9 - .3 * u], [7.8, O + 1.62, -12.2], 44), {w: 't', a: 'cafe', cut: 1, ad: 1, sig: 1, enc: 1}],
  [C.podn - .1, (u) => ({cp: 1, f: 47 - 2 * u}), {w: 't', a: 'cafe', scr2: 'deny', cut: 1, ad: 1, plate: ['НЕТ ДОСТУПА', '#7b63ff']}],
  [C.pol - .2, (u) => ({cp: 1, f: 45 - 3 * u}), {w: 't', a: 'cafe', scr2: 'half', cut: 1}],
  [C.uvi - .45, (u) => k([11.5 - .1 * u, O + 1.9, -10.0 - .2 * u], [12.0, O + 1.74, -12.3], 42), {w: 't', a: 'cafe', cut: 1, sly: 1}],
  [C.chn - .05, (u, s, f, r) => orb([4.6, 2.6 + .28 * r, .5], 21 - 2 * u, -.30 + .35 * u, .10, 54), {w: 'u', a: 'lounge', cut: 1, riv: 1}],
  [C.toch - .1, (u, s, f, r) => orb([8.7, 2.0 + r, .5], 11.8 - 1.2 * u, .55 - .55 * u, .06, 50), {w: 'u', a: 'lounge', riv: 1}],
  [C.tls - .1, (u, s, f, r) => k([10.3 + .55 * u, 2.05 + r, 5.2 - .9 * u], [10.3, 1.88 + r, 1.7], 43), {w: 'u', a: 'lounge', riv: 1, plate: ['БАЛЛАСТ: ???', '#ff3b2a']}],
  [C.ego - .1, (u, s, f, r) => orb([9.5, 2.0 + r * .75, 0], 12.5 + 1.5 * u, -.35 + .2 * u, -.02 - .12 * u, 56), {w: 'u', a: 'lounge', riv: 1}],
  [OUT - .12, (u, s, f, r) => k([5.6 + .8 * u, O + 1.5 + .8 * u, 13.5 - .4 * u], [9.5, O + 1.2 + Math.max(0, r - 7) * .72, -1], 58), {w: 't', a: 'none', cut: 1, riv: 1}],
  [C.pos - .55, (u) => k([-6.8 + 1.0 * u, 2.6 + 4.6 * u, 11.2 - 1.0 * u], [-2.3, 2.6 + 4.4 * u, .2], 54), {w: 'u', a: 'liftride', cut: 1}],
  [C.lif + .25, (u) => k([-7.4 + .9 * u, O + 2.6, 6.8 - .8 * u], [-3.4, O + 1.75, -.2], 50), {w: 't', a: 'arrive', cut: 1}],
  [C.sta2 - .1, (u) => orb([.4, 3.3, .8], 18.5 - 4.2 * u, -.75 + 1.05 * u, .20 - .03 * u, 54), {w: 'u', a: 'wave', cut: 1}],
  [C.emu - .1, (u) => k([-1.0 - .3 * u, O + 2.25, .9 - .4 * u], [-3.62, O + 1.5, -3.5], 50), {w: 't', a: 'deal', cut: 1}],
  [C.totk - .1, (u) => k([-1.75 - .1 * u, O + 2.0, -.2 - .2 * u], [-3.52, O + 1.58, -3.5], 46), {w: 't', a: 'deal', no: 1}],
  [C.nedl - .5, (u) => k([4.3 - .5 * u, 2.1, 3.9 - .4 * u], [3.0, 1.55, -.3], 50), {w: 'u', a: 'sleep', cut: 1, lit: 1}],
  [C.sli - .45, (u) => k([3.35 - .05 * u, 2.12, 1.40 - .2 * u], [3.24, 2.12, -.5], 48), {w: 'u', a: 'squint', lit: 1, cut: 1}],
  [C.oze - .1, (u) => k([5.7 + 1.3 * u, 2.4 + .5 * u, 8.0 + 4.6 * u], [2.6 - 1.2 * u, 2.2, 0], 52), {w: 'd', a: 'stand', cut: 1}],
  [C.dvs - .1, (u) => orb([-.3, 4.7, .5], 22.5 + 2.5 * u, .62 - .75 * u, .09 + .06 * u, 56), {w: 'd', a: 'stand'}],
  [C.viz - .1, (u) => k([PX - 1.3 + .3 * u, 2.65, 6.1 - .3 * u], [PX + .52, 2.24, 1.9], 47), {w: 'd', a: 'peek', cut: 1, tax: 1}],
  [C.zdr - .1, (u) => k([PX - 1.0 + .25 * u, 2.62, 4.75 - .2 * u], [PX + .56, 2.24, 1.9], 59), {w: 'd', a: 'peek', tax: 1}],
  [C.zem - .1, (u) => k([PX - .08, 2.50, 4.0 - .5 * u], [PX, 2.42, 1.7], 40), {w: 'd', a: 'peek', tax: 1, sad: 1, plate: ['НАЛОГ НА ЗЕМЛЮ', '#ff3b2a']}],
];
function lerp3(a, b, u) { return a + (b - a) * ss(0, .62, u); }
export const shotAt = (t) => { let i = SHOTS.length - 1; while (i > 0 && SHOTS[i][0] > t + 1e-4) i--; const a = SHOTS[i][0], b = SHOTS[i + 1]?.[0] ?? DUR; return {i, s: t - a, u: (t - a) / (b - a), len: b - a, o: SHOTS[i][2]}; };
