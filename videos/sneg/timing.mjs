import {build} from 'esbuild'; import fs from 'fs';
const r = await build({stdin: {contents: "import {makeShots} from './shots.js'; import {T, HITS, DUR, at} from './time.js'; import words from './words.json'; const n=()=>new Proxy(function(){},{get:(_, k)=>k===Symbol.toPrimitive?()=>0:k==='forEach'?()=>{}:n(),apply:()=>n(),construct:()=>n()}); const sh = makeShots(n()).SHOTS.map(s=>s[0]); globalThis.OUT = {T, HITS, DUR, SHOTS: sh, W: words.map(w=>({w: w.w, s: w.s}))};", resolveDir: process.cwd()}, bundle: true, write: false, format: 'esm'});
globalThis.document = {createElement: () => ({getContext: () => new Proxy({}, {get: () => () => ({addColorStop() {}})})})};
const f = (process.env.S || '.') + '/timing.bundle.mjs'; fs.writeFileSync(f, r.outputFiles[0].text); await import(f);
fs.writeFileSync('timing.json', JSON.stringify(globalThis.OUT));
