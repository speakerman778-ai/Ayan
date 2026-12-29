#!/bin/sh
# DEP=<node_modules с three и esbuild> ./build.sh КАДРЫ  -> shestoi.mp4 и shestoi_phone.mp4
set -e; cd "$(dirname "$0")"; F=$1
python3 timeline.py; python3 audio.py
N=$(python3 -c "import json;print(int(json.load(open('timing.json'))['dur']*30))")
node render.mjs "$F" 0-$N 4
ffmpeg -v error -y -framerate 30 -i "$F/%05d.jpg" -i mix.wav -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -af alimiter=limit=0.89:level=false,volume=1.5,alimiter=limit=0.89:level=false -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart shestoi.mp4
ffmpeg -v error -y -i shestoi.mp4 -c:v libx264 -preset slow -crf 23 -maxrate 3700k -bufsize 7400k -pix_fmt yuv420p -c:a copy -movflags +faststart shestoi_phone.mp4
