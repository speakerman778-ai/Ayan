// Времена событий и путь поезда для звука -> timing.json
import {build} from 'esbuild'; import {writeFileSync} from 'fs';
await build({entryPoints: ['vremya.js'], bundle: true, format: 'esm', platform: 'node', outfile: './.vr.mjs', logLevel: 'error'}); const V = await import('./.vr.mjs');
const D = []; for (let i = 0; i <= V.DUR * 100; i++) D.push(+V.Dt(i / 100).toFixed(4)); writeFileSync('timing.json', JSON.stringify({T: V.T, DUR: V.DUR, D})); console.log(V.DUR, D.at(-1));
