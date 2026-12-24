#!/bin/bash
# plans.sh ОТ ДО ВЫХОД.jpg [масштаб] [плитка] — по кадру из середины каждого плана (номера с 1)
S=/tmp/claude-0/s/019094425821/scratchpad; cd "$(dirname "$0")"; O=$S/pd/o_$(basename $3 .jpg); rm -rf $O; mkdir -p $O; MAIN=$PWD/film.js DBG=1 timeout 110 node ../vanna/film/render.mjs $S/pd $O "${8:-[$(seq -s, -$2 -$1)]}" 60 ${4:-.3} ${6:-2} .9 2>&1 | grep -v stall
L=$(for i in $(seq $1 $2); do ls $O/t-$i.00.jpg 2>/dev/null; done); i=0; for f in $L; do cp $f $O/s$(printf %03d $i).jpg; i=$((i+1)); done; ffmpeg -v error -y -i $O/s%03d.jpg -vf "scale=${7:-270}:-1,tile=${5:-7x3}" -frames:v 1 $3
