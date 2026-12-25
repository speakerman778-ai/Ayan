#!/bin/bash
# r2.sh "[t,...]" ВЫХОД [масштаб]: пробные кадры ролика
D=${KD:-/tmp/claude-0/s/019094425821/scratchpad/kd}; cd "$(dirname "$0")"; rm -rf $2; MAIN=$PWD/main.js DBG=1 timeout 580 node ../vanna/film/render.mjs $D $2 "$1" 60 ${3:-.4} ${NP:-3} 2>&1 | grep -v "stall" | tail -${N:-14}
