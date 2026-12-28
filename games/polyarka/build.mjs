// сборка одного файла: node build.mjs (нужен esbuild)
import { createRequire } from 'module'; import fs from 'fs';
const { buildSync } = createRequire(process.env.ESBUILD || import.meta.url)('esbuild'), d = new URL('.', import.meta.url).pathname;
const js = buildSync({ entryPoints: [d + 'game.js'], bundle: true, format: 'esm', target: 'es2020', write: false, legalComments: 'inline', charset: 'utf8' }).outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
fs.writeFileSync(d + 'index.html', fs.readFileSync(d + 'shell.html', 'utf8').replace('/*GAME*/', () => js)); console.log('index.html', fs.statSync(d + 'index.html').size);
