// Инженерная графика поверх 3D: шкалы, дуга крена, стрелки тяги, номер апгрейда
import {clamp, ss, back} from './kit.js';
import {STEPS} from './film.js';
const F = (s, w = 900) => `${w} ${s}px Inter`;
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const txt = (c, s, x, y, size, col = '#fff', al = 'center') => { c.font = F(size); c.textAlign = al; c.lineJoin = 'round'; c.lineWidth = size * 0.2; c.strokeStyle = '#0b0b12'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); };
const gauge = (c, k, col, label, val, a, warn, t) => {
  c.save(); c.globalAlpha = a; const x = 852, y = window.BANNER ? 610 : 430, w = 90, h = 400; rr(c, x - 20, y - 96, w + 40, h + 190, 30); c.fillStyle = 'rgba(12,14,26,.82)'; c.fill(); c.lineWidth = 6; c.strokeStyle = warn && Math.sin(t * 22) > 0 ? '#ff3b2a' : '#ffffff'; c.stroke();
  txt(c, label, x + w / 2, y - 36, 23); rr(c, x, y, w, h, 20); c.fillStyle = '#232738'; c.fill(); c.save(); rr(c, x, y, w, h, 20); c.clip(); c.fillStyle = col; c.fillRect(x, y + h * (1 - k), w, h * k); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 12, y + h * (1 - k), 14, h * k); c.restore();
  c.fillStyle = '#fff'; for (let i = 1; i < 10; i++) c.fillRect(x + w - (i % 5 ? 22 : 40), y + (h * i) / 10, i % 5 ? 22 : 40, 4); rr(c, x, y, w, h, 20); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke(); txt(c, val, x + w / 2, y + h + 66, val.length > 4 ? 38 : 46, warn ? '#ff5a45' : '#fff'); c.restore();
};
const chev = (c, x, y, ang, s, col, a) => { c.save(); c.translate(x, y); c.rotate(ang); c.globalAlpha = a; c.lineJoin = c.lineCap = 'round'; const p = () => { c.beginPath(); c.moveTo(-s, s * 0.6); c.lineTo(0, -s * 0.4); c.lineTo(s, s * 0.6); }; p(); c.lineWidth = s * 0.75; c.strokeStyle = '#0b0b12'; c.stroke(); p(); c.lineWidth = s * 0.45; c.strokeStyle = col; c.stroke(); c.restore(); };

export const drawHud = (c, st) => {
  const {t, project: P} = st; const vis = (a, b, f = 0.15) => ss(a, a + f, t) * (1 - ss(b - f, b, t));
  // номер апгрейда
  STEPS.forEach(([s, n], i) => { const a = s - 0.05, b = s + 1.75; if (t < a || t > b) return; const k = back((t - a) / 0.3) * (1 - ss(b - 0.18, b, t)); c.save(); c.translate(540, window.BANNER ? 575 : 268); c.scale(k, k); c.font = F(46); const w = Math.max(360, c.measureText(n).width + 80); rr(c, -w / 2, -34, w, 84, 24); c.fillStyle = '#0c0e1a'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#00ff66'; c.stroke(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(n, 0, 25); rr(c, -150, -88, 300, 58, 18); c.fillStyle = '#00ff66'; c.fill(); c.font = F(32); c.fillStyle = '#06210f'; c.fillText(`АПГРЕЙД ${i + 1}/10`, 0, -48); c.restore(); });
  // шкалы
  if (t > 28.95 && t < 31.6) { const k = clamp(1 - (t - 28.95) / 1.15); gauge(c, k * 0.62, k > 0.3 ? '#2fd46a' : '#ff3b2a', 'ТОПЛИВО', `${Math.round(k * 62)}%`, vis(28.95, 31.6), k < 0.3, t); }
  if (t > 32.5 && t < 35.8) { const k = t < 32.95 ? ss(32.5, 32.95, t) : t < 33.85 ? 1 - (t - 32.95) / 0.9 : ss(33.95, 34.4, t); gauge(c, k, k > 0.3 ? '#2fd46a' : '#ff3b2a', 'ТОПЛИВО', `${Math.round(k * 100)}%`, vis(32.5, 35.8), k < 0.3, t); }
  if (t > 35.85 && t < 42.7) { const k = t < 37.55 ? 1 - 0.6 * ((t - 35.85) / 1.7) : t < 40.95 ? 0.4 - 0.34 * ((t - 37.55) / 3.4) : 0.06 + 0.94 * ss(42.3, 42.65, t); gauge(c, k, k > 0.3 ? '#3aa8ff' : '#ff3b2a', 'ВОЗДУХ', `${Math.round(k * 100)}%`, vis(35.85, 42.7), k < 0.3, t); }
  if (t > 49.6 && t < 55.6) { const T = t < 52.95 ? 20 + 100 * ss(49.7, 51.8, t) : 120 - 98 * ss(52.95, 54.8, t); const k = T / 130, g = c.createLinearGradient(0, window.BANNER ? 610 : 430, 0, window.BANNER ? 1010 : 830); g.addColorStop(0, '#ff2a12'); g.addColorStop(0.5, '#ffb02a'); g.addColorStop(1, '#2f9bff'); gauge(c, k, g, 'НАГРЕВ', `${Math.round(T)}°C`, vis(49.6, 55.6), T > 90, t); }
  if (t > 55.7 && t < 59.8) { const k = t < 57.6 ? 0.12 * (1 - ss(55.8, 56.35, t)) : ss(57.7, 59.2, t); gauge(c, k, k > 0.3 ? '#2fd46a' : '#ff3b2a', 'ЗАРЯД', `${Math.round(k * 100)}%`, vis(55.7, 59.8), k < 0.3, t); }
  // дуга крена
  if ((t > 22.3 && t < 23.55) || (t > 24.7 && t < 29 && !(window.BANNER && t > 26.5 && t < 28.05))) { const [x, y0] = P(0, 0.7, 0), R = 400, y = window.BANNER ? Math.max(y0, 1095) : y0, a = st.wing, bad = Math.abs(a) > 0.09; c.save(); c.translate(clamp(x, 470, 610), y); const base = -Math.PI / 2; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, R, base - 0.75, base + 0.75); c.lineWidth = 16; c.strokeStyle = '#0b0b12'; c.stroke(); c.lineWidth = 7; c.strokeStyle = '#fff'; c.stroke(); for (let i = -6; i <= 6; i++) { const q = base + i * 0.125, l = i % 3 ? 22 : 40; c.beginPath(); c.moveTo(Math.cos(q) * R, Math.sin(q) * R); c.lineTo(Math.cos(q) * (R - l), Math.sin(q) * (R - l)); c.lineWidth = 6; c.stroke(); } const col = bad ? '#ff3b2a' : '#2fe07a'; c.beginPath(); c.arc(0, 0, R - 58, Math.min(base, base - a), Math.max(base, base - a)); c.lineWidth = 26; c.lineCap = 'butt'; c.strokeStyle = col; c.stroke(); c.rotate(-a); c.beginPath(); c.moveTo(0, -R + 4); c.lineTo(-26, -R - 46); c.lineTo(26, -R - 46); c.closePath(); c.fillStyle = col; c.lineWidth = 8; c.strokeStyle = '#0b0b12'; c.stroke(); c.fill(); c.restore(); txt(c, `${Math.round(Math.abs(a) * 57.3)}°`, clamp(x, 470, 610) + 330, y - R + 70, 72, col); }
  // стрелки тяги через раму
  if (t > 10.9 && t < 12.75) { const n = t < 12.1 ? 0.6 : 1; [[0, -0.4], [-0.75, -0.05], [0.75, -0.05], [-1.2, 0.25], [1.2, 0.25]].forEach(([x, y], i) => { for (let j = 0; j < 3; j++) { const k = (t * 1.7 + j / 3 + i * 0.05) % 1, [a, b] = P(x, y + k * 0.8 - 0.35, 0.95); chev(c, a, b, 0, 30, '#00ff66', Math.sin(k * 3.14) * n * vis(10.9, 12.75)); } }); }
  // отклонение сопла
  if (t > 26.55 && t < 28.0) { const [x, y] = P(0, -0.6, 0), a = -(st.bell + st.wing); for (let j = 0; j < 4; j++) { const k = (t * 2 + j / 4) % 1, d = 190 + k * 330; [-1, 1].forEach((s) => chev(c, x + Math.sin(-a) * d + s * 235, y + Math.cos(a) * d, Math.PI + a, 34, '#35e6ff', Math.sin(k * 3.14))); } }
  // белая склейка на 1-2 кадра в ключевых ударах
  [5.9, 33.95, 74.2].forEach((s) => { const k = 1 - (t - s) / 0.1; if (k > 0 && k <= 1) { c.fillStyle = `rgba(255,246,230,${0.65 * k})`; c.fillRect(0, 0, 1080, 1920); } });
};
