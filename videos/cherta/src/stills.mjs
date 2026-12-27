// node stills.mjs OUTDIR SCALE mode(mid|start|list) [t,t,...]
import {bundle} from '@remotion/bundler'; import {openBrowser, renderStill, selectComposition} from '@remotion/renderer'; import fs from 'fs';
const [,, out, scale, mode, list] = process.argv; fs.mkdirSync(out, {recursive: true});
const ex = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const pub = '/tmp/claude-0/s/019094425821/scratchpad/ch/public'; fs.mkdirSync(pub + '/love', {recursive: true});
const serveUrl = await bundle({entryPoint: process.cwd() + '/src/cherta.ts', publicDir: pub}); 
const b = await openBrowser('chrome', {browserExecutable: ex}); const c = await selectComposition({serveUrl, id: 'Cherta', puppeteerInstance: b, browserExecutable: ex, inputProps: {}});
const sh = c.props.shots; fs.writeFileSync(out + '/shots.json', JSON.stringify(sh)); const end = c.durationInFrames / 30;
let ts = mode === 'list' ? list.split(',').map(Number) : sh.map((a, i) => { const e = sh[i + 1] ?? end; return mode === 'start' ? a + 0.2 * (e - a) : a + 0.72 * (e - a); });
let k = 0; const errs = []; await Promise.all([0, 1, 2, 3].map(async () => { while (k < ts.length) { const i = k++; try { await renderStill({composition: c, serveUrl, output: `${out}/${String(i).padStart(3, '0')}.jpg`, imageFormat: 'jpeg', jpegQuality: 85, frame: Math.min(c.durationInFrames - 1, Math.round(ts[i] * 30)), scale: +scale, inputProps: {dbg: true, mute: true, shots: sh}, puppeteerInstance: b, browserExecutable: ex}); } catch (e) { errs.push(i + ' ' + String(e).slice(0, 300)); } } }));
await b.close({silent: true}); console.log('shots', sh.length, 'stills', ts.length, errs.slice(0, 4).join('\n')); process.exit(0);
