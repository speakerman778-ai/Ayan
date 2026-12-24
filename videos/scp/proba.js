// Пробные кадры «Скромник во льду»: t = номер кадра
import {load3, show, cam, footShadow} from '../klass/t3/set3d.js'; import {subs, post, dust} from '../klass/t2/scene.js'; import {body} from '../klass/t2/body.js'; import {phoneTap} from '../klass/t2/phone.js';
import {cl, lerp, rnd, mix, al, line, shape, blur, rad, lin, layer} from '../klass/t2/draw.js'; import {KIDS, badge, ice, env, fing} from './cast.js'; import {tex} from './tex.js';
const HZ = {haze: [.70, .80, .86, .012], nk: 1}; let c, cv; const SK = KIDS.d[0].skin, SP = KIDS.dp[0].skin;
const under = (f) => { c.save(); c.setTransform(SCALE, 0, 0, SCALE, 0, 0); c.globalCompositeOperation = 'destination-over'; f(); c.restore(); };
const kam = (C, o = {}) => { show(c, 'kam', C, 0, {...HZ, ...o}); const L = layer(1080, 1920, SCALE, (g) => { g.S = SCALE; ice(g, C, 0, o); }); under(() => { if (o.soft) c.filter = `blur(${o.soft * SCALE}px)`; c.drawImage(L, 0, 0, 1080, 1920); c.filter = 'none'; }); under(() => { c.fillStyle = '#5f6d76'; c.fillRect(0, 0, 1080, 1920); }); rad(c, 540, 1500, 900, [[0, 'rgba(235,248,255,.16)'], [1, 'rgba(235,248,255,0)']]); };
const at = (C, P, f, sh = 1) => { const p = C.at(...P), m = p[2] * .001; if (sh) footShadow(c, C, P[0], P[2], .32, .40); c.save(); c.translate(p[0], p[1]); c.scale(m, m); f(); c.restore(); };
const look = (P, d, k, sx, sy, yaw = 0) => cam([P[0] + d * Math.sin(yaw), P[1], P[2] + d * Math.cos(yaw)], yaw, {f: k * d, cx: sx, cy: sy});
const man = (fo = {}, e, who = 'd') => { const y = -1085; body(c, who, {noshadow: 1, t: 1.3, ...(e ? {two: [[-122, y + 10], [122, y + 10]]} : {}), fo: {blink: 0, ...fo}}); badge(c); if (e) { c.save(); c.translate(0, y); env(c, e); c.restore(); fing(c, -112, y + 14, -1, who === 'd' ? SK : SP); fing(c, 112, y + 14, 1, who === 'd' ? SK : SP); } };
const W2 = (...L) => subs(c, L.map((l) => l.map(([w, hot]) => ({w, hot, s: -9}))), 0);
const Q = [
() => { const C = cam([.0, 1.55, 6.0], 0, {f: 1560, cy: 830}); kam(C); at(C, [-.75, 0, 1.9], () => man({yaw: .22, gx: .5, sad: .4, brow: .4})); W2([['ЗАМОРОЗИЛИ', 1]], [['СКРОМНИКА', 0]]); },
() => { const C = look([0, 1.3, 1.6], 2.4, 1080, 540, 800); kam(C, {soft: 3}); at(C, [0, 0, 1.6], () => man({yaw: .02, gy: .8, pitch: .2, brow: .3, sad: .4}, {out: .45}), 0); },
() => { const C = look([0, 1.52, 1.6], 1.7, 1420, 540, 760); kam(C, {soft: 4}); at(C, [0, 0, 1.6], () => man({yaw: .0, gy: .35, pitch: .06, wide: 1.75, brow: 1.7, sad: 1.6, open: 1.5, fear: 1}, {out: 1}, 'dp'), 0); },
() => { const C = cam([.0, 1.35, 2.6], 0, {f: 1900, cy: 1000}); kam(C, {skip: ['T']}); }];
window.init = async () => { cv = document.getElementById('c'); cv.width = 1080 * SCALE; cv.height = 1920 * SCALE; c = cv.getContext('2d'); c.S = SCALE; for (const [n, f, r] of [['Osw', 'osw', 'U+0400-04FF,U+2116'], ['Osw', 'oswl', 'U+0000-02FF,U+2000-22FF']]) { const q = new FontFace(n, `url(./${f}.woff2)`, {unicodeRange: r, weight: '700'}); await q.load(); document.fonts.add(q); } await load3(SCALE, ['kam'], tex); };
window.shot = async (t, q) => { c.setTransform(SCALE, 0, 0, SCALE, 0, 0); c.filter = 'none'; c.globalAlpha = 1; c.clearRect(0, 0, 1080, 1920); Q[Math.round(t)](); c.setTransform(SCALE, 0, 0, SCALE, 0, 0); post(c, 0); return cv.toDataURL('image/jpeg', +q).split(',')[1]; };
