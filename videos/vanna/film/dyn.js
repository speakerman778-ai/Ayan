// Динамика: живая камера, удары, разгон-торможение, линии скорости. Кадр зависит только от t. Описание: .claude/skills/dinamika-3d/SKILL.md
import {clamp, ss, rnd} from './kit.js';
const TAU = Math.PI * 2, dec = (q, v) => q < 0 ? 0 : Math.exp(-q * v), noise = (t, i) => .5 * Math.sin(t * 1.7 + i * 2.1) + .3 * Math.sin(t * 3.1 + i * 4.7) + .2 * Math.sin(t * 5.3 + i);
// --- кривые движения (k: 0..1 -> 0..1)
export const ramp = (k) => { k = clamp(k); return 1 - (1 - k) ** 2.6 * (1 - .25 * k); };              // камера: рывок в начале, мягкая остановка
export const antic = (k, a = .14) => { k = clamp(k); return k < .28 ? -a * Math.sin(k / .28 * Math.PI / 2) : -a + (1 + a) * (1 + Math.exp(-(k - .28) * 9) * -Math.cos((k - .28) * 13)) - (k >= 1 ? 0 : 0); }; // замах, рывок, перелёт
export const slam = (k) => clamp(k) ** 3;                                                             // деталь: разгон до самого удара
export const squash = (q, a = .22) => { const v = q < 0 ? 0 : a * Math.exp(-q * 8) * Math.cos(q * 26); return [1 + v * .5, 1 - v, 1 + v * .5]; };  // сплющивание после удара, q — секунд от удара
export const stagger = (t, i, step = .05) => t - i * step;                                            // одинаковые вещи реагируют волной
// --- камера: вызывать после cam.lookAt. hits: [[время, сила 0..1.5], ...]
export const dynCam = (cam, {t, s = 0, len = 9, i = 0, hits = [], hand = 1, punch = 1, swing = 1, shake = 0}) => {
  let f = 1 + .13 * punch * dec(s, 9) - .035 * punch * ss(len - .22, len, s), x = 0, y = 0, z = 0;    // вход в план наездом, перед склейкой лёгкий толчок
  x += .006 * hand * noise(t, 1); y += .008 * hand * noise(t, 2); z += .006 * hand * noise(t, 3);
  z += (i % 2 ? 1 : -1) * .035 * swing * dec(s, 8);
  for (const [h, a] of hits) { const q = t - h; if (q < -.16 || q > 1) continue; if (q < 0) { f *= 1 + .05 * a * ss(-.16, 0, q); continue; } const d = dec(q, 6.5) * a; f *= 1 - .15 * d * shake; x += .020 * d * Math.sin(q * 71 + h); y += .013 * d * Math.sin(q * 83 + h * 2); z += .022 * d * Math.sin(q * 47 + h * 3); }
  x *= shake; y *= shake; z *= shake;   // автор 2026-12-26: камеру не трясти, глазам больно
  cam.rotateX(x); cam.rotateY(y); cam.rotateZ(z); cam.fov = clamp(cam.fov * f, 12, 88); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
};
// --- поверх 3D, до надписей: вспышка удара и линии скорости по краям (центр кадра чистый). c — canvas 1080x1920
export const dynFx = (c, {t, hits = [], speed = 0, col = '255,255,255'}) => {
  let L = speed, W = 0; for (const [h, a] of hits) { const q = t - h; if (q >= 0) { L = Math.max(L, a * dec(q, 5.5)); W = Math.max(W, .27 * a * dec(q, 22)); } }
  if (W > .01) { c.fillStyle = `rgba(${col},${W})`; c.fillRect(0, 0, 1080, 1920); }
  if (L > .04) { const fr = Math.floor(t * 30); c.save(); c.translate(540, 860); for (let i = 0; i < 46; i++) { const a = (i + rnd(i + fr * 3)) / 46 * TAU, r0 = 620 + 420 * rnd(i * 3 + fr) + 260 * (1 - L), r1 = 1500, w = (.004 + .010 * rnd(i + fr)) * L, C = Math.cos, S = Math.sin; c.fillStyle = `rgba(255,255,255,${.55 * L})`; c.beginPath(); c.moveTo(C(a) * r0, S(a) * r0); c.lineTo(C(a - w) * r1, S(a - w) * r1); c.lineTo(C(a + w) * r1, S(a + w) * r1); c.fill(); } c.restore(); }
};
