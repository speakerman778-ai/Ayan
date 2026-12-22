#!/bin/bash
# build.sh КАДРЫ ВЫХОД.mp4 ТЕЛЕФОН.mp4 — полный файл и облегчённая копия за один проход
set -e;  H="$(cd "$(dirname "$0")" && pwd)"; D=$(python3 -c "import json;print(json.load(open(\"$H/timing.json\"))[\"DUR\"])"); C="-color_primaries bt709 -color_trc bt709 -colorspace bt709"
ffmpeg -v error -y -framerate 60 -i "$1/%05d.jpg" -i "$H/mix.wav" -filter_complex "[0:v]scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,split[a][b]" \
 -map "[a]" -map 1:a -c:v libx264 -preset fast -crf 18 -g 120 $C -c:a aac -b:a 256k -t $D -movflags +faststart "$2" \
 -map "[b]" -map 1:a -c:v libx264 -preset fast -profile:v high -level 4.2 -crf 23 -maxrate 3700k -bufsize 7400k -g 120 $C -c:a aac -b:a 128k -ar 44100 -t $D -movflags +faststart "$3"
