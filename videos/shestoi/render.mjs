// DEP=… node render.mjs ПАПКА "[t,…]" | a-b [процессов] : кадры 30 fps; готовые пропускаются
import {createRequire} from 'module'; import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url';
const req = createRequire(process.env.DEP + '/x.js'), H = path.dirname(fileURLToPath(import.meta.url)), [out, fr, np = 3] = process.argv.slice(2);
const {chromium} = createRequire('/')('playwright'); fs.mkdirSync(out, {recursive: true});
const js = (await req('esbuild').build({entryPoints: [H + '/' + (process.env.ENTRY || 'film.js')], bundle: true, write: false, nodePaths: [process.env.DEP]})).outputFiles[0].text;
const still = fr[0] === '[', [a, b] = fr.split('-').map(Number), Q = still ? JSON.parse(fr) : Array.from({length: b - a}, (_, i) => a + i);
const nm = (f) => `${out}/${still ? 't' + f.toFixed(2).padStart(6, '0') : String(f).padStart(5, '0')}.jpg`;
const todo = Q.filter((f) => still || !fs.existsSync(nm(f))); let n = 0, fails = 0; const t0 = Date.now();
const open = async () => { const br = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}), p = await br.newPage(); p.setDefaultTimeout(0);
  p.on('pageerror', (e) => console.log('ERR', e.stack?.slice(0, 700))); p.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 500)));
  await p.route('http://x/**', (r) => r.request().url().endsWith('f.otf') ? r.fulfill({body: fs.readFileSync('/usr/share/fonts/opentype/inter/Inter-Black.otf')}) : r.fulfill({contentType: 'text/html', body: '<meta charset=utf8><style>@font-face{font-family:Inter;font-weight:900;src:url(/f.otf)}</style>'}));
  await p.goto('http://x/'); await p.addScriptTag({content: js}); await p.evaluate(() => init()); return {br, p, k: 0}; };
// подряд идущие кадры достаются одному процессу, чтобы не пересобирать сцены
const chunks = []; for (let i = 0; i < todo.length; i += 90) chunks.push(todo.slice(i, i + 90));
await Promise.all(Array.from({length: +np}, async () => { let w; while (chunks.length) { const c = chunks.shift(); for (let i = 0; i < c.length; i++) { const f = c[i]; try { w ||= await open(); const d = await w.p.evaluate((t) => shot(t), still ? f : f / 30); fs.writeFileSync(nm(f) + '.tmp', Buffer.from(d, 'base64')); fs.renameSync(nm(f) + '.tmp', nm(f)); if (++n % 150 === 0) console.log(n, '/', todo.length, ((Date.now() - t0) / n / 1000).toFixed(2), 'с/кадр'); if (++w.k > 600) { await w.br.close(); w = null; } } catch (e) { console.log('сбой', f, String(e.message).slice(0, 500)); await w?.br.close().catch(() => {}); w = null; if (++fails > 6) throw e; i--; } } } await w?.br.close(); }));
console.log(n, 'кадров за', ((Date.now() - t0) / 1000) | 0, 'с');
