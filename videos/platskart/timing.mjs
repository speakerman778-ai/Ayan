// node timing.mjs (после сборки esbuild): моменты режиссуры для звука
import {C, T, SHOTS, DUR, vAt, DARK} from './shots.js'; import fs from 'fs';
fs.writeFileSync(process.argv[2], JSON.stringify({C, T, DUR, SHOTS: SHOTS.map(([a, , o]) => [a, o]), V: Array.from({length: Math.ceil(DUR * 10) + 5}, (_, i) => vAt(i / 10))}));
