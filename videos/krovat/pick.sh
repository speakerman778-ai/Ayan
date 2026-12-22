#!/bin/bash
# pick.sh ИМЯ доля масштаб номера...: выбранные планы одним листом
S=/tmp/claude-0/s/019094425821/scratchpad; cd "$(dirname "$0")"; N=$1; F=$2; Z=$3; shift 3; rm -rf $S/$N
node --input-type=module -e "
import {build} from 'esbuild'; const r=await build({stdin:{contents:\"import {SHOTS,DUR} from './film.js'; const I=[$(echo $* | tr ' ' ',')]; console.log(JSON.stringify(I.map(i=>+(SHOTS[i][0]+((SHOTS[i+1]?.[0]??DUR)-SHOTS[i][0])*$F).toFixed(2))))\",resolveDir:process.cwd()},bundle:true,write:false,format:'esm'}); const fs=await import('fs'); fs.writeFileSync('$S/_$N.mjs','globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}})})})};'+r.outputFiles[0].text)"
T=$(node $S/_$N.mjs | tail -1); echo $T; ./r.sh "$T" $S/$N $Z | cut -c1-300 | grep -v ReadPix; ./sheet.sh $S/$N $S/$N.jpg ${W:-420} ${COL:-5}
