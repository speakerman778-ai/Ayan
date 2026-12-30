#!/bin/bash
# bash render.sh ПАПКА — весь фильм кусками по 610 кадров, 4 процесса; готовые куски пропускает
D=$(dirname "$(readlink -f "$0")"); O=$1; export FILM=${FILM:-$D}; N=$(python3 -c "import json;print(round(json.load(open('$FILM/words.json'))['DUR']*30))"); export D O N
one(){ a=$1; b=$((a+610)); [ $b -gt $N ] && b=$N; f=$(printf "$O/p%05d.mp4" $a); [ -s "$f" ] && return; set -o pipefail
node "$D/render.mjs" part $a $b | ffmpeg -v error -y -f rawvideo -pix_fmt rgba -s 1920x1080 -r 30 -i - -threads 1 -c:v libx264 -preset veryfast -crf 17 -pix_fmt yuv420p "$f.t.mp4" && mv "$f.t.mp4" "$f" || echo "СБОЙ $a"; }
export -f one; seq 0 610 $((N-1)) | xargs -P 4 -I{} bash -c 'one {}'; echo ГОТОВО
