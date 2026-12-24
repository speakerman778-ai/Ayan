#!/bin/bash
# shots.sh "[0,1,2,3]" масштаб ВЫХОД.jpg
S=/tmp/claude-0/s/019094425821/scratchpad; cd "$(dirname "$0")"; O=$S/sc/out; rm -rf $O; MAIN=$PWD/proba.js DBG=1 timeout 110 node ../vanna/film/render.mjs $S/sc $O "$1" 60 $2 1 .92 2>&1 | grep -v stall | head; ffmpeg -v error -y -pattern_type glob -i "$O/t*.jpg" -vf "scale=480:-1,tile=${4:-4x1}" -frames:v 1 $3
