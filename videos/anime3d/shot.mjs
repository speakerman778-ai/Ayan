// node shot.mjs head who:ang:zoom:cy … → contact strip
import {createRequire} from 'module'; import {execFileSync} from 'child_process'; import fs from 'fs';
const require = createRequire(import.meta.url); const {chromium} = require('playwright');
export const bundle = (n) => { fs.mkdirSync('dist', {recursive: true}); execFileSync('../dvazhdy/node_modules/.bin/esbuild', [`src/${n}.js`, '--bundle', '--minify', `--outfile=dist/${n}.js`, '--log-level=error'], {stdio: 'inherit', env: {...process.env, NODE_PATH: '../dvazhdy/node_modules'}}); fs.writeFileSync(`dist/${n}.html`, `<!doctype html><meta charset=utf8><body><script src="${n}.js"></script>`); return `file://${process.cwd()}/dist/${n}.html`; };
export const open = async (url, vp = {width: 1080, height: 1920}) => { const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']}); const p = await b.newPage({viewport: vp}); p.on('console', (m) => m.text().includes('GPU stall') || console.log('[page]', m.text())); p.on('pageerror', (e) => console.log('[err]', e.message)); await p.goto(url); await p.waitForFunction('window.ready', null, {timeout: 60000}); return [b, p]; };
if (process.argv[2] === 'head' || process.argv[2] === 'body') {
	const [b, p] = await open(bundle('main_' + process.argv[2])); const out = process.argv[3]; let i = 0;
	for (const s of process.argv.slice(4)) { const [who, ang, zoom, cy, e] = s.split('|'); const t0 = Date.now(); const d = await p.evaluate(([w, a, z, c, e]) => window.show(w, +a, +z, +c, e ? JSON.parse(e) : {}), [who, ang, zoom, cy, e]); fs.writeFileSync(`${out}_${i++}.png`, Buffer.from(d.split(',')[1], 'base64')); console.log(s, Date.now() - t0, 'ms'); }
	await b.close();
}
if (process.argv[2] === 'film') { // node shot.mjs film outPrefix t1 t2 …
	const [b, p] = await open(bundle('main_film')); let i = 0;
	for (const s of process.argv.slice(4)) { const t0 = Date.now(); const d = await p.evaluate((f) => window.frame(f), Math.round(+s * 30)); fs.writeFileSync(`${process.argv[3]}_${i++}.jpg`, Buffer.from(d.split(',')[1], 'base64')); console.log(s, Date.now() - t0, 'ms'); }
	await b.close();
}
if (process.argv[2] === 'range') { // node shot.mjs range dir f0 f1
	const [, , , dir, a, b] = process.argv; const [br, p] = await open(`file://${process.cwd()}/dist/main_film.html`); fs.mkdirSync(dir, {recursive: true});
	for (let f = +a; f < +b; f++) { const d = await p.evaluate((f) => window.frame(f), f); fs.writeFileSync(`${dir}/${String(f).padStart(4, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
	await br.close();
}
