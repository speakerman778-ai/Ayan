// Страница рендера: 3D -> лёгкие удары -> панели и субтитры -> JPEG
import {createFilm} from './movie.js'; import {drawHud} from './hud.js';
let film, out, ctx, gl;
window.MISS = SCALE < 1;
window.init = async () => { await document.fonts.load('900 40px Inter'); gl = document.getElementById('c'); out = document.createElement('canvas'); out.width = 1080 * SCALE; out.height = 1920 * SCALE; ctx = out.getContext('2d', {alpha: false}); film = await createFilm(gl, SCALE); };
window.shot = async (t, k = .95) => { await film.prepare(t); const st = film.update(t), e = film.r.getContext().getError(); if (e) console.error('GL', e); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(gl, 0, 0); ctx.scale(SCALE, SCALE);  { const q = 1 - st.s / .16; if (st.o.flash && q > 0) { ctx.fillStyle = `rgba(230,250,245,${.8 * q})`; ctx.fillRect(0, 0, 1080, 1920); } } drawHud(ctx, st);
  const b = await new Promise((ok) => out.toBlob(ok, 'image/jpeg', k)), u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
