#!/bin/bash
# kusok.sh ВИДЕО С ПО ВЫХОД.jpg — один момент крупно: 12 кадров подряд (как деталь прилетает и садится)
ffmpeg -nostdin -v error -y -ss "$2" -to "$3" -i "$1" -vf "fps=12/($3-$2),scale=330:-2,tile=6x2" -frames:v 1 -q:v 3 "$4"
