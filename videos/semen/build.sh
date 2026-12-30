#!/bin/bash
# build.sh КАДРЫ ВЫХОД.mp4 ТЕЛЕФОН.mp4 — кадры уже ускорены на 6%, звук ускоряется здесь без смены высоты
set -e; H="$(cd "$(dirname "$0")" && pwd)"; C="-color_primaries bt709 -color_trc bt709 -colorspace bt709"; F="scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p"
ffmpeg -v error -y -framerate 30 -i "$1/%05d.jpg" -i "$H/mix.wav" -filter_complex "[0:v]$F,split[a][b];[1:a]atempo=1.06,asplit[x][y]" \
 -map "[a]" -map "[x]" -c:v libx264 -preset fast -crf 18 -g 60 $C -c:a aac -b:a 256k -t 132.2 -movflags +faststart "$2" \
 -map "[b]" -map "[y]" -c:v libx264 -preset medium -profile:v high -level 4.1 -crf 24 -maxrate 3000k -bufsize 6000k -g 60 $C -c:a aac -b:a 128k -ar 44100 -t 132.2 -movflags +faststart "$3"
