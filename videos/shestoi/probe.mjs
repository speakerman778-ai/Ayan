// пробные кадры: DEP=<папка с three и esbuild> node probe.mjs ПАПКА [0 1]
import {createRequire} from 'module'; import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url';
const req = createRequire(process.env.DEP + '/x.js'), H = path.dirname(fileURLToPath(import.meta.url)), [out, ...ids] = process.argv.slice(2);
const {chromium} = createRequire('/')('playwright');
const js = (await req('esbuild').build({entryPoints: [H + '/main.js'], bundle: true, write: false, nodePaths: [process.env.DEP]})).outputFiles[0].text;
const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}), p = await b.newPage();
p.on('pageerror', (e) => console.log('ERR', e.stack)); p.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 500)));
await p.route('http://x/**', (r) => r.request().url().includes('/assets/') ? r.fulfill({body: fs.readFileSync(H + '/assets/' + r.request().url().split('/assets/')[1])}) : r.request().url().endsWith('f.otf') ? r.fulfill({body: fs.readFileSync('/usr/share/fonts/opentype/inter/Inter-Black.otf')}) : r.fulfill({contentType: 'text/html', body: '<meta charset=utf8><style>@font-face{font-family:Inter;font-weight:900;src:url(/f.otf)}</style>'}));
await p.goto('http://x/'); await p.addScriptTag({content: js});
fs.mkdirSync(out, {recursive: true});
for (const i of ids.length ? ids : ["vera", "hook", "roof"]) { const t = Date.now(); fs.writeFileSync(`${out}/${i}.jpg`, Buffer.from(await p.evaluate((i) => shot(i), i), "base64")); console.log(i, Date.now() - t); }
await b.close();
