#!/bin/bash
# tiles.sh "[секунды]" ВЫХОД.jpg [масштаб] [плитка] [ширина]
S=/tmp/claude-0/s/019094425821/scratchpad; cd "$(dirname "$0")"; O=$S/kl/z_$(basename $2 .jpg); rm -rf $O; MAIN=$PWD/proba.js DBG=1 timeout 170 node ../../vanna/film/render.mjs $S/t2d $O "$1" 60 ${3:-.35} 4 2>&1 | grep -v stall | grep -E 'ERROR|ERR|rror|кадров' ; ffmpeg -v error -y -pattern_type glob -i "$O/*.jpg" -vf "scale=${5:-300}:-1,tile=${4:-6x2}" -frames:v 1 $2
