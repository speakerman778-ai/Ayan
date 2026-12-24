#!/bin/bash
# shots.sh "[кадры]" ВЫХОД.jpg [масштаб] [плитка]: 100+t парта, 200+t учительница, 300+t Саша
S=/tmp/claude-0/s/019094425821/scratchpad; cd "$(dirname "$0")"; O=$S/kl/z_$(basename $2 .jpg); rm -rf $O; MAIN=$PWD/main.js DBG=1 timeout 170 node ../../vanna/film/render.mjs $S/t2d $O "$1" 60 ${3:-.6} 3 2>&1 | grep -v stall | grep -E 'ERROR|ERR|кадров' ; ffmpeg -v error -y -pattern_type glob -i "$O/*.jpg" -vf "scale=640:-1,tile=${4:-3x1}" -frames:v 1 $2
