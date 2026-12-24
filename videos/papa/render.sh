#!/bin/bash
# render.sh ВЫХОД.mp4 — озвучка, звук, все кадры в 2 процесса, склейка. Готовый ролик ускорен на 6% (съёмка 28.3019, показ 30)
S=/tmp/claude-0/s/019094425821/scratchpad; cd "$(dirname "$0")"; O=$S/pd/F; mkdir -p $O; OUT=$(realpath -m "$1")
python3 voice.py $S/pd/v.wav && python3 sfx.py $S/pd/v.wav $S/pd/mix.wav || exit 1
[ -n "$DRAFTBAKE" ] || cp $S/pd/f3/* $S/pd/k3/
N=$(python3 -c "import json;print(int(json.load(open('words.json'))['DUR']*28.3019))"); H=$((N/2)); rm -rf $O/G0 $O/G1
R() { MAIN=$PWD/film.js node ../vanna/film/render.mjs $S/pd $O/$1 $2 28.3019 1 2 .92 2>&1 | grep -v stall | tail -2; }
R G0 0-$H & R G1 $H-$N & wait
[ $(ls $O/G0 $O/G1 | grep -c jpg) = $N ] || { echo НЕ ВСЕ КАДРЫ; exit 1; }
E() { ffmpeg -v error -y -framerate 30 -start_number $2 -i $O/G$1/%05d.jpg -c:v libx264 -preset veryfast -threads 2 -crf 24 -pix_fmt yuv420p -video_track_timescale 15360 $O/g$1.mp4; }
E 0 0 & E 1 $H & wait
ffmpeg -v error -y -i $S/pd/mix.wav -af "atempo=1.06,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -ac 2 -c:a aac -b:a 192k $O/a.m4a
printf "file '$O/g0.mp4'\nfile '$O/g1.mp4'\n" > $O/l.txt
ffmpeg -v error -y -f concat -safe 0 -i $O/l.txt -i $O/a.m4a -map 0:v -map 1:a -c copy -shortest -movflags +faststart $OUT
ffprobe -v error -count_packets -show_entries stream=codec_type,nb_read_packets,duration,width,height -of compact $OUT; ls -la $OUT
