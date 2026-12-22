// моменты сцен из film.js -> timing.json (для звука и сборки)
import {build} from 'esbuild'; import fs from 'fs';
const r = await build({stdin: {contents: "import {SHOTS,SNAP,C,HIT,TURN,FLY,DUR} from './film.js'; globalThis.OUT={SHOTS:SHOTS.map(s=>[s[0],s[1],s[3]]),SNAP,C,HIT,TURN,FLY,DUR}", resolveDir: process.cwd()}, bundle: true, write: false, format: 'esm', external: []});
globalThis.document = {createElement: () => ({getContext: () => new Proxy({}, {get: () => () => ({addColorStop() {}})})})};
await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64')); fs.writeFileSync('timing.json', JSON.stringify(globalThis.OUT)); console.log(OUT.DUR);
