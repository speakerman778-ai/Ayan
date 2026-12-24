#!/bin/bash
# look.sh "[кадры]" ВЫХОД.jpg [масштаб] [файл]: 0–5 портреты, 10–11 в рост
S=/tmp/claude-0/s/019094425821/scratchpad; cd "$(dirname "$0")"; O=$S/kl/tmp_$(basename $2 .jpg); rm -rf $O; MAIN=$PWD/${4:-look.js} DBG=1 timeout 170 node ../vanna/film/render.mjs $S/kd $O "$1" 60 ${3:-.45} 2 2>&1 | grep -v stall | tail -8; ffmpeg -v error -y -pattern_type glob -i "$O/*.jpg" -vf "scale=450:-1,tile=${5:-4x2}" -frames:v 1 $2
