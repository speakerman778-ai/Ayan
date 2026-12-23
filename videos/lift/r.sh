#!/bin/bash
# r.sh "[t,...]" ВЫХОД [масштаб]: пробные кадры
D=${KD:-/tmp/claude-0/s/019094425821/scratchpad/kd}; cd "$(dirname "$0")"; MAIN=$PWD/main.js DBG=1 timeout 170 node ../vanna/film/render.mjs $D $2 "$1" 60 ${3:-1} 2 2>&1 | tail -${N:-20}
