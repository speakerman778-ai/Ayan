// вязка для шапки
import {canvasTex} from '../vanna/film/kit.js';
export const knit = (base, line) => canvasTex(256, 256, (c) => { c.fillStyle = base; c.fillRect(0, 0, 256, 256); c.lineWidth = 3; c.strokeStyle = line; for (let y = 4; y < 256; y += 12) { c.beginPath(); for (let x = 0; x <= 256; x += 8) c.lineTo(x, y + (x % 16 ? 5 : 0)); c.stroke(); } }, [3, 1]);
