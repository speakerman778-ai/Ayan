import {build} from 'esbuild';
const r = await build({stdin: {contents: "import {makeShots} from './shots.js'; const n=()=>new Proxy(function(){},{get:(_, k)=>k===Symbol.toPrimitive?()=>0:k==='forEach'?()=>{}:n(),apply:()=>n(),construct:()=>n()}); globalThis.OUT=makeShots(n()).SHOTS.map(s=>s[0]);", resolveDir: process.cwd()}, bundle: true, write: false, format: 'esm'});
globalThis.document = {createElement: () => ({getContext: () => new Proxy({}, {get: () => () => ({addColorStop() {}})})})};
import fs from 'fs'; const f0 = process.env.S + '/times.bundle.mjs'; fs.writeFileSync(f0, r.outputFiles[0].text); await import(f0);
const {DUR} = JSON.parse('{"DUR":0}'), S = globalThis.OUT, [f = .5, a = 0, b = 999] = process.argv.slice(2).map(Number);
console.log(JSON.stringify(S.map((p, i) => +(p + ((S[i + 1] ?? p + 3) - p) * f).toFixed(2)).slice(a, b)));
