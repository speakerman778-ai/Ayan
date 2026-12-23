// Режиссура: планы привязаны к словам озвучки. [начало, камера(u, секунд от начала), опции]
import {clamp, lerp, ss, back} from '../vanna/film/kit.js'; import words from './words.json';
const orb = (az, el, d, l, f = 40) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return {p: [l[0] + Math.sin(a) * Math.cos(e) * d, l[1] + Math.sin(e) * d, l[2] + Math.cos(a) * Math.cos(e) * d], l, f}; }, mix = (a, b, k) => a.map((q, i) => lerp(q, b[i], k));
const W0 = words.map((w) => ({...w, k: w.w.replace(new RegExp('[^А-Яа-яёЁA-Za-z-]', 'g'), '')})), at = (w, n = 1) => { let i = 0; for (const q of W0) if (q.k === w && ++i === n) return q.s; throw new Error('нет слова ' + w + n); };
export const C = {pri: at('прикрепить'), che4: at('четыре'), lun: at('лунные'), moz: at('можно'), ne: at('не'), upr: at('Управдом'), otp: at('отпуск'), dom: at('Дом'), kaz: at('каждая'), mos: at('Мощности'), pr1: at('Правда'), ule: at('улетает'), vme: at('Вместе'), p1: at('Поэтому'), obr: at('обручами'), kak: at('как'), rev: at('Ракеты'), dro: at('во'), vzl: at('взлетает'), no1: at('Но'), zav: at('заваливается'), p2: at('Поэтому', 2), ves: at('весь'), vyr: at('Дом', 2), tep: at('Теперь'), sem: at('Семьдесят'), sv1: at('Свисток'), sv2: at('Два'), obh: at('Дом', 3), vle: at('влетает'), za: at('За'), p3: at('Поэтому', 3), che: at('через'), pr2: at('Правда', 2), kud: at('куда'), p4: at('Поэтому', 4), vpn: at('QuicVPN'), on: at('Он'), pod: at('подсмотреть'), tuc: at('Туча'), tut: at('тут'), p5: at('Поэтому', 5), odi: at('в', 3 + 0) , dev: at('Девять'), sad: at('садятся'), net: at('не', 2), pla: at('пластиковые'), bab: at('Бабушка'), udo: at('Отпуск'), pr3: at('Правда', 3), tol: at('Толик'), end: W0[W0.length - 1].e};
C.odi = W0.filter((q) => q.k === 'в' && q.s > C.p5)[0].s; export const DUR = Math.ceil((C.end + 1.6) * 2) / 2;
// все четыре ракеты прикрепляются разом
export const RS = [0, 0, 0, 0].map(() => C.che4 + .10);
export const SNAP = {rk: RS, tear: C.ule + .15, band: C.p1 + (C.obr - C.p1) * .62, vpn: C.vpn + .05, dry: C.tut + .55};
const AX = -5.6, HH = 29.7, HD = 5.7, R = (y) => y + HH;   // Аркадий на крыше
const roof = (u, f = 47, k = 0) => ({p: [AX + 5.2 - .5 * u, HH + 3.5 - k, HD + 2.3 + .3 * u], l: [AX - .1, HH + 1.85, HD + .42], f, att: 1});
export const SHOTS = [
  // начало: дом стоит, ракеты прикрепляются зелёной голограммой; полёт не показываем
  [0, (u) => ({p: [20 - 3 * u, 3.0, 67 - 5 * u], l: [0, 18.4, 0], f: 52}), {w: 'g', stand: 2, crowd: 1}],
  [C.lun + .10, (u) => ({p: [25.5 - 1.5 * u, 1.7, 25 - u], l: [10.6, 9.4 + 4 * u, 4.4], f: 60}), {w: 'g', stand: 2, e: 30}],
  [C.moz, (u) => ({p: [-25 + 4 * u, 4.4, 60 - 2 * u], l: [0, 17.6, 0], f: 50}), {w: 'g', stand: 2, plate: ['4 ЛУННЫЕ РАКЕТЫ', '#00ff66']}],
  [C.ne, (u) => ({p: [3.6 - u * .5, 25.8, 15.2 - u * .8], l: [.1, 28.1, 5.5], f: 40, att: 1}), {w: 'g', e: 9}],
  [C.upr, (u) => ({p: [-1.2 + u * .4, 2.1, 17.4 - u * .6], l: [.55, 1.6, 8.4], f: 48}), {w: 'g', stand: 1, tolik: 'out', e: 12}],
  [C.dom, (u) => ({p: [23, 3.2, 62 - 3 * u], l: [0, 17.8, 0], f: 50}), {w: 'g', stand: 2, crowd: 1, plate: ['ДОМ: 5 000 ТОНН', '#fff']}],
  [C.kaz, (u) => ({p: [21 - u, 1.5 + u * 5, 22], l: [12.4, 9 + 9 * u, 4.4], f: 58}), {w: 'g', plate: ['1 РАКЕТА = 3 000 ТОНН', '#ff7a2a'], e: 30}],
  [C.mos, (u) => ({p: [-24 + 2 * u, 5, 58], l: [0, 17.6, 0], f: 50}), {w: 'g', plate: ['4 × 3 000 = 12 000 ТОНН', '#00ff66']}],
  [C.pr1, (u) => ({p: [23, 2.2, 23], l: [10.6, 8.6, 4.6], f: 60}), {w: 'g', th: 2, shake: 2, e: 30}],
  [C.ule, (u, s) => ({p: [15, 7.0, 40], l: [7.6, 13 + 5.5 * s, 5], f: 52}), {w: 'g', th: 2, tear: 1, shake: 1.6}],
  [C.vme, (u) => ({p: [2.7 - u * .5, 2.7, 5.9 - .4 * u], l: [0.05, 1.75, .6], f: 44}), {w: 'f', gran: 'sky', solo: 1, e: 7}],
  [C.p1, (u) => ({p: [-7.0 + 1.0 * u, .9, 22.4 - .4 * u], l: [.4, 8.2, 5], f: 62}), {w: 'g', stand: 1, band: 1, e: 26}],
  [C.kak, (u) => ({p: [-1.2 + .5 * u, 14.6, 12.4 - u], l: [-3.7, 13.45, 6.2], f: 36}), {w: 'g', e: 9, plate: ['СТАЛЬНЫЕ ОБРУЧИ', '#00ff66']}],
  [C.rev, (u) => ({p: [23.5, 1.5, 19 - u], l: [11.6, 5.2, 4.2], f: 54}), {w: 'g', th: 1, y: (s) => 3.4 + s, shake: 2.4, e: 20}],
  [C.dro, (u) => ({p: [13.3 - u * .4, .8, 48.6 + .4 * u], l: [14.0, 2.35, 54], f: 58}), {w: 'g', sv: [-.45, .55, -.60], th: 1, y: () => .8, shake: 2, crowd: 2, e: 14}],
  [C.vzl - .15, (u) => ({p: [19 - u, 2.4, 70 - 2 * u], l: [-.4, 25.6, 0], f: 50}), {w: 'g', y: (s) => 3 + 17 * ss(-.4, 2.0, s), th: 1, crowd: 1, thrust: 1}],
  [C.no1, (u) => ({p: [6.6, 1.75, 1.3], l: [-3, 1.25, -.2], f: 52}), {w: 'i', hall: 1}],
  [C.zav - .15, (u) => orb(12 + 8 * u, 5, 72, [0, 15, 0], 42), {w: 'f', y: () => 120, th: 1, roll: (s) => -.46 * ss(-.15, 1.1, s) - .02 * Math.sin(s * 5), right: 1, plate: ['КРЕН 26°', '#ff3b2a']}],
  [C.p2, (u) => ({...roof(u, 42), att: 1}), {w: 'f', y: () => 120, th: 1, roll: () => -.30, ark: 'blow', e: 8}],
  [C.ves, (u) => ({p: [-6.6, 1.75, 1.3], l: [3, 1.25, -.2], f: 52}), {w: 'i', hall: -1}],
  [C.vyr, (u) => orb(18 - 10 * u, 6, 72, [0, 15, 0], 42), {w: 'f', y: () => 122, th: 1, roll: (s) => -.42 * (1 - back(clamp(s / 1.0))) }],
  [C.tep, (u) => ({p: [AX + 3.6, HH + 2.9, HD + 3.6 - .3 * u], l: [AX, HH + 2.05, HD + .2], f: 40, att: 1}), {w: 'f', y: () => 122, th: 1, ark: 'proud', e: 8}],
  [C.sem, (u) => ({p: [5.6 - 2 * u, 14, 33], l: [.4, 17.5, 5], f: 44, att: 1}), {w: 'f', y: () => 122, th: 1, all: 1, e: 24, plate: ['РУЛЬ: 72 ЖИЛЬЦА', '#00ff66']}],
  [C.sv1, (u) => roof(u), {w: 'f', y: () => 124, th: 1, ark: 'left', e: 8}],
  [C.sv2, (u) => orb(-16 + 6 * u, 7, 70, [0, 15, 0], 42), {w: 'f', y: () => 124, th: 1, roll: (s) => -.26 * ss(.1, .9, s), yaw: (s) => -.35 * ss(.1, 1.4, s), plate: ['ДВА СВИСТКА → НАПРАВО', '#fff']}],
  [C.obh, (u) => orb(30 + 6 * u, 9, 92, [2, 15, 0], 46), {w: 'f', y: () => 70, th: 1, roll: () => -.20, yaw: () => -.4, mount: 1}],
  [C.vle, (u, s) => ({p: [-20, 18, 66], l: [0, 17, 0], f: 48}), {w: 's', y: () => 120, th: 1, roll: (s) => .10 * Math.sin(s * 3), bolt: 1, shake: 2}],
  [C.za, (u) => ({p: [-5.2 - .3 * u, HH + 3.1, HD + 7.2], l: [AX + .1, HH + 1.6, HD], f: 42, att: 1}), {w: 'm', y: () => 120, ark: 'look', e: 8}],
  [C.p3, (u) => ({ph: 1, f: 47 - 2 * u}), {w: 'm', y: () => 120, ark: 'phone', scr: 'map', ad: 1, e: 8}],
  [C.che, (u, s) => ({p: [-14, 25, 60], l: [2 + 2 * u, 27.5, 0], f: 50}), {w: 'm', fog: .45, y: () => 120, th: 1, plane: 1, ad: 1, plate: ['ОТКРЫТЫЙ ВАЙФАЙ', '#ffb02a'], wifi: 1}],
  [C.pr2, (u) => ({p: [1.80 - .12 * u, 2.05, .62], l: [.02, 1.52, -.68], f: 44}), {w: 'i', cab: 'spy', ad: 1}],
  [C.kud, (u) => ({cp: 1, f: 47 - 3 * u}), {w: 'i', cab: 'spy', ad: 1, plate: ['МАРШРУТ ВИДЕН ЧУЖИМ', '#ff3b2a']}],
  [C.p4, (u) => ({ph: 1, f: 47 - 3 * u}), {w: 'm', y: () => 120, ark: 'phone', scr: 'vpn', ad: 1, e: 8}],
  [C.on, (u) => orb(24 - 10 * u, 8, 76, [0, 15, 0], 42), {w: 'm', fog: .5, y: () => 120, th: 1, shield: 1, ad: 1, sig: 1}],
  [C.pod - .1, (u) => ({cp: 1, f: 47 - 3 * u}), {w: 'i', cab: 'deny', ad: 1, plate: ['НЕТ ДОСТУПА', '#7b63ff']}],
  [C.tuc, (u, s) => orb(-32 + 10 * u, 14, 84, [0, 14, 0], 44), {w: 'sea', y: (s) => 62 - 2 * s, th: 1, clouds: 1}],
  [C.tut, (u) => ({p: [23, 1, 21], l: [11.8, 1.5, 4.2], f: 50, rel: 1}), {w: 'sea', y: () => 58, th: 1, dry: 1, plate: ['ТОПЛИВО: 0%', '#ff3b2a'], e: 22}],
  [C.p5, (u) => ({p: [7 - u, 15 + 5 * u, 25], l: [1, 20 + 6 * u, 5.5], f: 52, rel: 1}), {w: 'sea', y: (s) => 56 - 6 * s, sheets: 1, e: 22, shake: 1.5}],
  [C.odi - .5, (u) => orb(20 - 8 * u, -2, 108, [0, 27, 0], 46), {w: 'sea', y: (s) => 40 - 4 * s, chute: (s) => clamp(back(s / .9)), plate: ['ПАРАШЮТ ИЗ ПРОСТЫНЕЙ', '#00ff66']}],
  [C.dev, (u) => ({p: [30 - 3 * u, 5.0, 92], l: [0, 24, 0], f: 50}), {w: 'sea', y: (s) => { const T = C.sad - C.dev + .25; return s < T ? -3.6 + 15 * (1 - s / T) : -3.6 - 1.3 * Math.exp(-(s - T) * 1.6) * Math.sin((s - T) * 4.2); }, chute: (s) => 1, splash: C.sad - C.dev + .25, float: 1}],
  [C.net - .2, (u) => ({p: [9 - 2 * u, 2.6, 22], l: [1.2, 3.6, 5.6], f: 46}), {w: 'sea', y: (s) => -4.3 + .14 * Math.sin(s * 1.9), float: 1, all: 1, e: 18}],
  [C.bab, (u) => ({p: [-13.0 + .6 * u, 2.5, 21.4 - .5 * u], l: [-15.7, 1.55, 14.6], f: 44}), {w: 'sea', y: () => -4.3, float: 1, gran: 'sea', e: 10}],
  [C.udo, (u) => orb(-22 + 8 * u, 7, 84, [0, 13, 0], 44), {w: 'sea', y: (s) => -4.3 + .14 * Math.sin(s * 1.9), float: 1, gran: 'sea', ark: 'joy', gulls: 1}],
  [C.pr3, (u) => ({p: [-7.5, 12.5, 24 - 1.4 * u], l: [.2, -.6, 2.6], f: 48}), {w: 'g', pit: 1, tolik: 'back'}],
  [C.tol + .1, (u) => ({p: [2.0 - .3 * u, 1.75, 5.2 + .3 * u], l: [0, 1.62, 10.1], f: 42}), {w: 'g', pit: 1, sv: [-.60, .50, -.62], tolik: 'face', e: 9}],
];
export const shotAt = (t) => { let i = SHOTS.length - 1; while (i > 0 && SHOTS[i][0] > t + 1e-4) i--; const a = SHOTS[i][0], b = SHOTS[i + 1]?.[0] ?? DUR; return {i, s: t - a, u: clamp((t - a) / (b - a)), len: b - a, o: SHOTS[i][2], cam: SHOTS[i][1]}; };
