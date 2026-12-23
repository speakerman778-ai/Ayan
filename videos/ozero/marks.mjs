// печатает середины планов: node marks.mjs [доля] [с] [по]
import {build} from 'esbuild'; import {createRequire} from 'module';
const [q = .6, a = 0, b = 999] = process.argv.slice(2).map(Number), js = (await build({stdin: {contents: "export {SHOTS,DUR} from './shots.js'", resolveDir: process.cwd()}, bundle: true, write: false, format: 'esm', nodePaths: ['../vanna/node_modules']})).outputFiles[0].text, {SHOTS, DUR} = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
console.log(JSON.stringify(SHOTS.map((s, i) => +(s[0] + q * ((SHOTS[i + 1]?.[0] ?? DUR) - s[0])).toFixed(2)).slice(a, b)));
