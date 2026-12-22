#!/bin/bash
# shots.sh ВЫХОД [доля] [от] [до]: по кадру из каждого плана
cd "$(dirname "$0")"; node --input-type=module -e "
import {build} from 'esbuild'; const r=await build({stdin:{contents:\"import {SHOTS,DUR} from './film.js'; console.log(JSON.stringify(SHOTS.map((s,i)=>+(s[0]+((SHOTS[i+1]?.[0]??DUR)-s[0])*${2:-.6}).toFixed(2)).slice(${3:-0},${4:-99})))\",resolveDir:process.cwd()},bundle:true,write:false,format:'esm'}); const fs=await import('fs'); fs.writeFileSync('/tmp/_s.mjs','globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}})})})};'+r.outputFiles[0].text)"
T=$(node /tmp/_s.mjs | tail -1); echo $T; ./r.sh "$T" $1 ${5:-.5} | grep -v ReadPix
