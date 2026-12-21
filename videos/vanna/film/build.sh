#!/bin/bash
# build.sh КАДРЫ ВЫХОД.mp4 [fps] [crf]
set -e; H="$(cd "$(dirname "$0")/.." && pwd)"; F=${3:-60}
ffmpeg -v error -y -framerate $F -i "$1/%05d.jpg" -i "$H/public/mix.wav" -map 0:v -map 1:a -vf "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -preset medium -crf ${4:-18} -g $((F*2)) -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -t 82 -movflags +faststart "$2"
