#!/bin/bash
# Параллельный рендер: 4 процесса по куску кадров, затем склейка и звук
set -e; cd "$(dirname "$0")"; rm -rf out/parts; mkdir -p out/parts; B=out/bundle
npx remotion bundle src/index.tsx --out-dir=$B --log=error
for i in 0 1 2 3; do a=$((i*615)); npx remotion render $B Vanna out/parts/$i.mp4 --frames=$a-$((a+614)) --props='{"audio":false}' --muted --concurrency=1 --crf=17 --jpeg-quality=93 --gl=swangle > out/parts/$i.log 2>&1 & done; wait
for i in 0 1 2 3; do echo "file '$i.mp4'"; done > out/parts/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/parts/list.txt -i public/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -t 82 -movflags +faststart out/vanna.mp4
