// моменты сцен из shots.js -> timing.json (для звука и сборки)
import {build} from 'esbuild'; import fs from 'fs';
const r = await build({stdin: {contents: "import {SHOTS,SNAP,C,DUR} from './shots.js'; globalThis.OUT={SHOTS:SHOTS.map(s=>[s[0],{w:s[2].w,wipe:s[2].wipe||0,th:s[2].th||0,e:s[2].e||0,splash:s[2].splash||0}]),SNAP,C,DUR}", resolveDir: process.cwd()}, bundle: true, write: false, format: 'esm'});
globalThis.document = {createElement: () => ({getContext: () => new Proxy({}, {get: () => () => ({addColorStop() {}})})})};
await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64')); fs.writeFileSync('timing.json', JSON.stringify(globalThis.OUT)); console.log(OUT.DUR);
