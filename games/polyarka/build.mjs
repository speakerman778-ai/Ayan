// сборка одного файла: node build.mjs [куда] (нужен esbuild)
import { createRequire } from 'module'; import fs from 'fs';
const { buildSync } = createRequire(process.env.ESBUILD || import.meta.url)('esbuild'), d = new URL('.', import.meta.url).pathname, out = process.argv[2] || d + 'index.html';
const js = buildSync({ entryPoints: [d + 'game.js'], bundle: true, format: 'esm', target: 'es2020', write: false, legalComments: 'inline', charset: 'utf8', minifySyntax: false }).outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const files = fs.readdirSync(d + 'assets').filter(f => /\.(webp|bin|json)$/.test(f)).map(f => `<script type="text/plain" id="f-${f.replace(/\.\w+$/, '')}">${fs.readFileSync(d + 'assets/' + f).toString('base64')}</script>`).join('\n');
fs.writeFileSync(out, fs.readFileSync(d + 'shell.html', 'utf8').replace('/*FILES*/', () => files).replace('/*GAME*/', () => js)); console.log(out, (fs.statSync(out).size / 1e6).toFixed(2) + ' МБ');
