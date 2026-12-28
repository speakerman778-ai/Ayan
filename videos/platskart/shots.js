// Режиссура: моменты привязаны к словам. Камера почти без склеек: план с fly плавно вытекает из прошлого
import {clamp, ss, lerp} from '../vanna/film/kit.js'; import words from './words.json';
const W0 = words.map((w) => ({...w, k: w.w.replace(/[^\p{L}-]/gu, '')})), at = (w, n = 1) => { let i = 0; for (const q of W0) if (q.k === w && ++i === n) return q.s; throw new Error('нет слова ' + w + n); };
export const END = W0[W0.length - 1].e, DUR = Math.ceil((END + 1.5) * 10) / 10;
export const C = {prav: at('Правда'), spot: at('спотыкаются'), pot: at('Поэтому'), vyr: at('вырезает'), vag: at('вагона'), stal: at('стальной'), vyd: at('выдвигает'), tep: at('Теперь'), pol: at('полный'), tol: at('Только'), ton: at('тоннель'), ust: at('устанавливает'), napr: at('направляющие'), el: at('электропривод'), tep2: at('Теперь', 2), sama: at('сама'), zad: at('задвигается'), no: at('Но'), skl: at('складывается'), pot2: at('Поэтому', 2), zak: at('закрепляет'), nar: at('наружу', 2), vyd2: at('выдвигает', 2), gost: at('гостиную'), div: at('диваном'), stl: at('столиком'), noch: at('Ночью'), hlop: at('хлопает'), metr: at('метре'), t3: at('Толик', 4), pereg: at('перегородку'), zvuk: at('звукоизоляцией'), dov: at('доводчик'), dver2: at('дверь', 2), tiho: at('тихо'), tol2: at('Только', 2), prov: at('проводницу'), chaem: at('чаем'), pot3: at('Поэтому', 3), kuh: at('кухня'), plit: at('плитой'), hol: at('холодильником'), vyt: at('вытяжкой'), no2: at('Но', 2), zakip: at('закипает'), gas: at('гаснет'), gen0: at('подключает'), gen: at('генератор'), akk: at('аккумуляторы'), tep4: at('Теперь', 5), tem: at('тем'), zhar: at('жарится'), vech: at('Вечером'), ser: at('сериал'), nogr: at('грузится'), vkl: at('включает'), vpn: at('QuicVPN'), nach: at('начинается'), tol3: at('Только', 3), prih: at('приходит'), kur: at('курицей'), mest: at('Места'), pot4: at('Поэтому', 4), soed: at('соединяет'), pust: at('пустым'), tam: at('Там'), stolv: at('столовая'), dush: at('душевая'), bak: at('бак'), edim: at('курицу'), stm: at('столом'), no3: at('Но', 3), tor: at('тормозить'), sta: at('станция'), men: at('меняет'), disk: at('дисковые'), opu: at('опускает'), mag: at('магнитный'), sost: at('Состав'), ost: at('останавливается'), metr2: at('метре', 2), vokz: at('вокзала'), dob: at('Добавляем'), spal: at('спальню'), ban: at('баню'), tpl: at('тёплые'), balk: at('балкон'), pozd: at('Поздравляем'), post: at('построил'), tol4: at('Только', 4), sed: at('седьмой'), prv: at('проводница'), bil: at('билет'), u: at('У'), verh: at('верхняя')};
const c = C; export const T = {cut: [c.vyr - .15, c.vag + .45], plug: c.vag + .5, kar: [c.vag + .55, c.vyd - .35], obsh: [c.stal + .15, c.vyd + .1], ex1: [c.vyd - .05, c.vyd + 1.35], in1: [c.ust - 1.3, c.ust - .55], rel: [c.ust - .35, c.napr + .55], mot: [c.el - .35, c.el + .45], ex2: [c.tep2 + .1, c.tep2 + .95], zad: [c.sama + .25, c.zad + 1.05], ton: c.zad + 1.0, skl: [c.skl - .5, c.skl + .65], krov: [c.pot2 - .1, c.pot2 + .9], krep: [c.zak - .1, c.zak + 1.2], ex3: [c.nar - .1, c.vyd2 + .5], kov: [c.gost - .35, c.gost + .45], div: [c.div - .6, c.div + .15], stl: [c.stl - .45, c.stl + .2], hl: [c.hlop + .12, c.metr + .55], ps: [c.pereg - .45, c.pereg + .3], pv: [c.pereg + .4, c.zvuk + .2], pk: [c.zvuk + .15, c.zvuk + 1.0], dov: [c.dov - .1, c.dov + .55], zakr: [c.dver2 - .1, c.tiho + .1], pl: [c.plit - .75, c.plit + .05], tu: [c.kuh - .5, c.kuh + .2], ho: [c.hol - .55, c.hol + .45], vy: [c.vyt - .4, c.vyt + .35], tma: c.gas + .15, gen: [c.gen0 - .1, c.gen + .35], ak: [c.akk - .65, c.akk + .45], svet: c.akk + .75, razg: [c.tep4, c.tep4 + 1.6], vpn: c.vpn + .30, film: c.nach - .25, per: [c.soed - .2, c.pust + .2], kr: [c.pust + .1, c.tam], st: [c.tam + .1, c.stolv + .35], du: [c.dush - .35, c.dush + .3], ba: [c.bak - .3, c.bak + .45], kol: [c.men - .1, c.men + .6], dis: [c.disk - .75, c.disk + .1], sup: [c.disk + .05, c.disk + .65], bash: [c.opu, c.mag + .45], isk: [c.mag + .3, c.ost + .9], stop: c.ost + 1.0, sp: [c.spal - .3, c.spal + .5], gl: [c.spal + .35, c.spal + 1.1], bn: [c.ban - .45, c.ban + .25], tp: [c.tpl - .1, c.tpl + .75], bk: [c.balk - .45, c.balk + .3], konec: c.verh + .1};
const k = (p, l, f = 50) => ({p, l, f});
// [начало, камера(u, s), {in: салон в разрезе, room: взгляд из комнаты, fly: перелёт, a: что делает Толик}]
export const SHOTS = [
  [0, (u, s) => { const q = ss(.55, 1.9, s); return k([lerp(.92, 2.75, q), lerp(2.42, 3.25, q), lerp(.28, -2.75, q)], [lerp(.66, 1.0, q), lerp(1.98, 1.78, q), lerp(1.02, .72, q)], lerp(40, 46, q)); }, {in: 1, a: 'lezh', bil: 1}],
  [2.95, (u) => k([9.5 - 1.2 * u, 4.1 + .3 * u, 9.6 + .2 * u], [2.2, 1.9, 0], 47), {a: 'lezh'}],
  [C.prav - .12, (u) => k([3.35 - .25 * u, 2.9, -1.75], [1.35, 1.72, .60], 47), {in: 1, a: 'lezh', p: 'chaj'}],
  [C.pot - .05, (u) => k([3.55 - .25 * u, 2.75, -.55], [1.75, 2.25, 1.35], 46), {in: 1, a: 'rezh'}],
  [T.plug - .12, (u) => k([5.6 - .5 * u, 4.3, 7.3 + .2 * u], [1.7, 2.05, 1.8], 46), {a: 'tolk', kr: 1}],
  [C.tep - .25, (u) => k([3.5 - .3 * u, 5.15, 4.9], [1.35, 1.7, 2.0], 44), {a: 'tyan', kr: 1, fly: .8}],
  [C.tol - .25, (u) => k([-3.4 + .8 * u, 4.2, 7.4], [9.5, 2.4, .8], 48), {a: 'okno', fly: .7}],
  [C.ust - .5, (u) => k([5.5 - .3 * u, 1.55, 4.9], [2.4, 1.25, 1.55], 42), {a: 'klyuch', step: 1}],
  [C.tep2 - .1, (u) => k([-2.2 - .6 * u, 3.6, 8.2 - .4 * u], [3.4 + .6 * u, 1.9, 1.7], 48), {a: 'okno', fly: .6}],
  [C.no - .3, (u) => k([2.35 - .2 * u, 3.0, -2.35 + .2 * u], [1.35, 1.85, .75], 45), {in: 1, a: 'sklad', tn: 1}],
  [C.pot2 - .25, (u) => k([2.75, 3.15, -2.75 - .2 * u], [1.45, 1.75, 1.2], 47), {in: 1, a: 'krovat', tn: 1}],
  [C.nar - .25, (u) => k([1.9 + .1 * u, 3.35, -2.95], [1.7, 1.75, 2.4], 48), {in: 1, a: 'rad', fly: .6}],
  [C.noch - .1, (u) => k([2.85, 2.95, -2.35 + .1 * u], [.75, 1.95, .85], 46), {in: 1, a: 'ne spit', p: 'ochered', fly: .7}],
  [C.t3 - .15, (u) => k([2.55 - .2 * u, 2.95, -2.3], [.55, 2.15, .85], 45), {in: 1, a: 'pereg', fly: .5}],
  [T.zakr[0] - .05, (u) => k([1.55, 2.55, -1.55 + .3 * u], [.45, 1.95, 1.0], 44), {in: 1, a: 'spit', fly: .7}],
  [C.tol2 - .1, (u) => k([1.55 - .15 * u, 2.55, 3.15], [.85, 1.98, .85], 46), {room: 1, a: 'spit', p: 'provod'}],
  [C.pot3 - .1, (u) => k([.75 - .1 * u, 3.05, .55], [2.75, 1.95, 2.55], 52), {in: 1, a: 'kuh'}],
  [C.no2 - .05, (u) => k([1.95 + .15 * u, 2.65, 1.25], [2.95, 2.2, 1.98], 42), {in: 1, a: 'zhdet', fly: .7}],
  [C.gas - .55, (u) => k([-3.6 - .4 * u, 3.5, 8.9], [4.6, 1.9, 0], 48), {a: 'zhdet'}],
  [C.gen0 - .75, (u) => k([5.35 - .15 * u, 1.35, 4.6], [3.55, .92, 1.2], 45), {a: 'gener', step: 1}],
  [C.tep4 - .1, (u) => k([.2 + .5 * u, .62, 4.4], [2.6, .92, .9], 46), {a: 'none', fly: .6}],
  [C.tem - .1, (u) => k([1.55, 2.80 , 1.15], [2.7, 2.18, 1.95], 44), {in: 1, a: 'zharit'}],
  [C.vech - .15, (u) => k([1.72, 2.72, .75 + .1 * u], [1.38, 1.95, 3.0], 42), {in: 1, a: 'divan'}],
  [C.vkl - .15, (u) => k([2.02, 2.62, 3.36], [1.44, 2.02, 2.66], 40), {room: 1, a: 'divan', ph: 1}],
  [C.tol3 - .15, (u) => k([1.75, 2.95, 3.3], [1.5, 2.0, .7], 52), {room: 1, a: 'divan', p: 'tolpa'}],
  [C.mest - .55, (u) => k([1.72, 3.05, -.75 - .15 * u], [1.42, 1.95, 2.7], 49), {in: 1, a: 'tesno', p: 'tesno'}],
  [C.pot4 - .15, (u, s) => { const q = ss(.2, 3.6, s); return k([lerp(2.2, -5.2, q), lerp(3.6, 4.7, q), 8.6], [lerp(.6, -3.6, q), 1.9, 1.4], 47); }, {a: 'none'}],
  [C.tam - .35, (u, s) => { const q = ss(.4, 3.9, s); return k([lerp(-4.4, -9.4, q), 5.0, 5.4], [lerp(-6.2, -10.4, q), 1.75, -.2], 46); }, {a: 'none', fly: .9}],
  [C.edim - .55, (u) => k([-4.75 - .25 * u, 3.55, 2.75], [-6.65, 1.98, -.2], 46), {a: 'stol', p: 'stol'}],
  [C.no3 - .15, (u, s) => k([45.5 - .8 * u, 2.3, 5.6], [36.5, 1.75, 0], 48), {a: 'none'}],
  [C.tor + .55, (u) => k([30.5, 5.4, 5.6], [48, 2.0, 0], 46), {a: 'none', fly: .8}],
  [C.men - .35, (u) => k([4.2 - .4 * u, 1.05, 4.35], [1.75, .52, 1.0], 43), {a: 'none'}],
  [C.sost - .12, (u, s) => k([44.6 - .2 * u, 2.25, 8.2 - .4 * u], [39.9, 1.95, 0], 47), {a: 'none', p: 'perron'}],
  [C.dob - .1, (u, s) => { const q = ss(1.6, 2.6, s), w = ss(3.6, 4.7, s); return k([lerp(lerp(-12.6, -15.4, q), -21.2, w), lerp(4.9, 3.7, w), lerp(5.0, 5.6, w)], [lerp(lerp(-13.9, -16.4, q), -19.9, w), lerp(1.75, 1.95, w), lerp(-.3, 0, w)], 46); }, {a: 'balkon'}],
  [C.pozd - .1, (u, s) => { const q = ss(0, 5.4, s); return k([lerp(-23.6, -17.5, q), lerp(3.2, 7.2, q), lerp(4.6, 14.5, q)], [lerp(-18.8, -6.0, q), 1.9, 0], lerp(47, 50, q)); }, {a: 'balkon', fly: .8}],
  [C.tol4 - .12, (u) => k([3.05 - .15 * u, 2.95, -2.35], [1.25, 1.98, .75], 46), {in: 1, a: 'final', p: 'kontrol'}],
  [C.u - .25, (u, s) => { const q = ss(.55, 1.6, s); return k([lerp(2.5, 2.05, q), lerp(2.75, 3.05, q), lerp(-1.6, -1.15, q)], [1.02, lerp(1.98, 2.62, q), 1.08], lerp(43, 40, q)); }, {in: 1, a: 'final', p: 'kontrol', fly: .7}]];
export const shotAt = (t) => { let i = SHOTS.length - 1; while (i > 0 && SHOTS[i][0] > t) i--; const [a, , o] = SHOTS[i], b = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : DUR; return {i, s: t - a, u: (t - a) / (b - a), len: b - a, o}; };
export const camAt = (t) => { const {i, s, u, o} = shotAt(t), A = SHOTS[i][1](u, s); if (o.fly && s < o.fly) { const [a0, f] = SHOTS[i - 1], L = SHOTS[i][0] - a0, B = f(1 + s / L * .3, L + s * .3), q = clamp(s / o.fly), e = q * q * q * (q * (q * 6 - 15) + 10), m = (x, y) => x.map((v, j) => lerp(v, y[j], e)); return {p: m(B.p, A.p), l: m(B.l, A.l), f: lerp(B.f, A.f, e)}; } return A; };
export const noch = (t) => ss(C.noch - .9, C.noch + .3, t) * (1 - ss(C.pot4 - .3, C.pot4 - .15, t));
export const DARK = (t) => t > T.tma && t < T.svet;
// путь поезда: метры к моменту t
const SP = [[0, 6.3], [T.razg[0], 6.3], [T.razg[1], 11], [C.vech, 11], [C.vech + .5, 6.8], [C.no3 - .2, 6.8], [C.no3, 13], [T.bash[1], 12.5], [T.stop, 0], [C.dob - .15, 0], [C.dob - .1, 6.5], [999, 6.5]]; const DT = []; { let d = 0; for (let i = 0; i < 8000; i++) { const t = i / 50; DT.push(d); d += vAt(t) / 50; } }
export function vAt(t) { let i = 0; while (i < SP.length - 2 && SP[i + 1][0] <= t) i++; const [a, x] = SP[i], [b, y] = SP[i + 1]; return x + (y - x) * clamp((t - a) / (b - a)); }
export const put = (t) => { const x = clamp(t * 50, 0, DT.length - 2), i = Math.floor(x); return DT[i] + (DT[i + 1] - DT[i]) * (x - i); };
