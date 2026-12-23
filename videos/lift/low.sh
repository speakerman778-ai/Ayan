#!/bin/bash
# low.sh ВЫХОД.mp4: быстрая проверка движения всего ролика, 15 к/с, треть размера
D=${KD:-/tmp/claude-0/s/019094425821/scratchpad/kd}; H="$(cd "$(dirname "$0")" && pwd)"; cd "$H"; T=$(dirname "$1")/low; rm -rf $T; mkdir -p $T; EVEN=1 MAIN=$PWD/main.js node ../vanna/film/render.mjs $D $T "0-$((65*15-1))" 15 .34 4 2>&1 | grep -v stall | tail -3; ffmpeg -v error -y -framerate 15 -i $T/%05d.jpg $([ -f mix.wav ] && echo "-i mix.wav -c:a aac") -c:v libx264 -pix_fmt yuv420p -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" -crf 24 "$1"
