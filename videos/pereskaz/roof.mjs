// node roof.mjs out opt1.json …  | node roof.mjs range dir f0 f1
import fs from 'fs'; import {bundle, open} from './shot_lib.mjs';
const a = process.argv.slice(2);
if (a[0] === 'range') { const [b, p] = await open(`file://${process.cwd()}/dist/main_roof.html`); fs.mkdirSync(a[1], {recursive: true}); for (let f = +a[2]; f < +a[3]; f++) { const d = await p.evaluate((f) => window.frame(f), f); fs.writeFileSync(`${a[1]}/${String(f).padStart(4, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); } await b.close(); }
else { const [b, p] = await open(bundle('main_roof')); let i = 0; for (const s of a.slice(1)) { const o = JSON.parse(s), t0 = Date.now(); const d = await p.evaluate(([o]) => { window.OPT = o; return window.frame(o.f ?? 0); }, [o]); fs.writeFileSync(`${a[0]}_${i++}.jpg`, Buffer.from(d.split(',')[1], 'base64')); console.log(Date.now() - t0, 'ms'); } await b.close(); }
