#!/bin/bash
# shots.sh "[0,1,2]" масштаб
S=/tmp/claude-0/s/019094425821/scratchpad; cd "$(dirname "$0")"; rm -rf $S/pd/out; MAIN=$PWD/proba.js DBG=1 timeout 110 node ../vanna/film/render.mjs $S/pd $S/pd/out "$1" 60 ${2:-.5} 3 .95 2>&1 | grep -v stall; ffmpeg -v error -y -pattern_type glob -i "$S/pd/out/*.jpg" -vf "scale=640:-1,tile=3x1" -frames:v 1 $S/pd/s.jpg
