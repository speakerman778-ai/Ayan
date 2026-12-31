// node render.mjs сцена.js кадр.png 1.2        один кадр
// node render.mjs сцена.js ролик.mp4 0 5       с 0 по 5 секунду, 30 fps
// сцена.js: export default { D: 5, build(add) { add('anime-set', {...}); add('anime-face', {...}); } }
import { createRequire } from 'module';
import { spawn } from 'child_process';
import { readFileSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright');
const dir = dirname(fileURLToPath(import.meta.url));
const [file, out, a = '0', b] = process.argv.slice(2);
const src = readFileSync(resolve(file), 'utf8').replace(/export\s+default/, 'window.SCENE =');
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 1080, height: 1920 } });
const errs = []; pg.on('pageerror', (e) => errs.push(e.message));
await pg.setContent('<body style="margin:0;background:#000"></body>');
await pg.addScriptTag({ path: dir + '/stage.js' });
await pg.addScriptTag({ path: dir + '/auteurframe/anime.js' });
await pg.addScriptTag({ content: src });
await pg.evaluate(() => { const s = makeStage({ D: SCENE.D }); SCENE.build(s.add); window.STAGE = s; });
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
if (out.endsWith('.mp4')) {
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-r', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((r) => ff.on('close', r));
  for (let i = Math.round(+a * 30); i < Math.round(+(b ?? 5) * 30); i++) {
    await pg.evaluate((t) => STAGE.seek(t), i / 30);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); const code = await done; await br.close(); process.exit(code);
}
await pg.evaluate((t) => STAGE.seek(t), +a);
await pg.screenshot({ path: out });
await br.close();
