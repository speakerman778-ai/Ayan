#!/bin/bash
# build.sh КАДРЫ ВЫХОД.mp4 ТЕЛЕФОН.mp4 — кадры уже ускорены на 6%, звук ускоряется здесь; телефонная версия в два прохода
set -e; H="$(cd "$(dirname "$0")" && pwd)"; C="-color_primaries bt709 -color_trc bt709 -colorspace bt709"; F="scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p"; I="-framerate 30 -i $1/%05d.jpg"; L=123.7; P="$1/../2p"
ffmpeg -nostdin -v error -y $I -i "$H/mix.wav" -vf "$F" -af atempo=1.06 -c:v libx264 -preset medium -crf 18 -g 60 $C -c:a aac -b:a 256k -t $L -movflags +faststart "$2"
X="-c:v libx264 -preset medium -profile:v high -level 4.1 -b:v 1850k -maxrate 3700k -bufsize 7400k -g 60 -passlogfile $P $C -pix_fmt yuv420p"
ffmpeg -nostdin -v error -y -i "$2" $X -pass 1 -an -f null - && ffmpeg -nostdin -v error -y -i "$2" $X -pass 2 -c:a aac -b:a 128k -ar 44100 -movflags +faststart "$3"; ls -la "$2" "$3"
