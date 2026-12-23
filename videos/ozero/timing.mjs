// моменты сцен из shots.js -> timing.json (для звука и сборки)
import {build} from 'esbuild'; import fs from 'fs';
const r = await build({stdin: {contents: "import * as M from './shots.js'; const {SHOTS,S,C,DUR,FALL,LAND,LAND2,UP2,POP,OUT,LIT,boltT}=M; globalThis.OUT={SHOTS:SHOTS.map(s=>[s[0],s[2].w,s[2].cut||0,s[2].in||0]),S,C,DUR,FALL,LAND,LAND2,UP2,POP,OUT,LIT,BO:[...Array(12)].map((_,i)=>boltT(i))}", resolveDir: process.cwd()}, bundle: true, write: false, format: 'esm'});
globalThis.document = {createElement: () => ({getContext: () => new Proxy({}, {get: () => () => ({addColorStop() {}})})})};
await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64')); fs.writeFileSync('timing.json', JSON.stringify(globalThis.OUT)); console.log(OUT.DUR);
