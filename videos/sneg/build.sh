#!/bin/bash
# build.sh КАДРЫ ВЫХОД.mp4 ТЕЛЕФОН.mp4 — кадры full.sh уже ускорены на 6%, звук ускоряется здесь без смены высоты
set -e;  H="$(cd "$(dirname "$0")" && pwd)"; C="-color_primaries bt709 -color_trc bt709 -colorspace bt709"
ffmpeg -v error -y -framerate 60 -i "$1/%05d.jpg" -i "$H/mix.wav" -filter_complex "[0:v]scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,split[a][b];[1:a]atempo=1.06,asplit[x][y]" \
 -map "[a]" -map "[x]" -c:v libx264 -preset fast -crf 18 -g 120 $C -c:a aac -b:a 256k -t 121.42 -movflags +faststart "$2" \
 -map "[b]" -map "[y]" -c:v libx264 -preset fast -profile:v high -level 4.2 -crf 23 -maxrate 3700k -bufsize 7400k -g 120 $C -c:a aac -b:a 128k -ar 44100 -t 121.42 -movflags +faststart "$3"
