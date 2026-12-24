#!/bin/bash
# render.sh ВЫХОД.mp4 — весь фильм: 2 процесса, проверка числа кадров, склейка с готовым звуком
S=/tmp/claude-0/s/019094425821/scratchpad; cd "$(dirname "$0")"; rm -rf $S/kl/G0 $S/kl/G1 $S/kl/g?.mp4 $1
R() { MAIN=$PWD/film.js node ../../vanna/film/render.mjs $S/t2d $S/kl/$1 $2 28.3019 1 2 .92 2>&1 | grep -v stall | tail -3; }
E() { ffmpeg -v error -y -framerate 30 -start_number $2 -i $S/kl/G$1/%05d.jpg -c:v libx264 -preset veryfast -threads 2 -crf 24 -pix_fmt yuv420p -video_track_timescale 15360 $S/kl/g$1.mp4; }
R G0 0-2358 & R G1 2358-4717 & wait
echo $(ls $S/kl/G0 | wc -l) $(ls $S/kl/G1 | wc -l); [ $(ls $S/kl/G0 $S/kl/G1 | grep -c jpg) = 4717 ] || { echo НЕ ВСЕ КАДРЫ; exit 1; }
E 0 0 & E 1 2358 & wait
printf "file '$S/kl/g0.mp4'\nfile '$S/kl/g1.mp4'\n" > $S/kl/gl.txt
ffmpeg -v error -y -f concat -safe 0 -i $S/kl/gl.txt -i $S/kl/a3.m4a -map 0:v -map 1:a -c copy -movflags +faststart $1
ffprobe -v error -count_packets -show_entries stream=codec_type,nb_read_packets,duration,width,height -of compact $1; ls -la $1
