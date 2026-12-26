#!/bin/bash
# sheet.sh ПАПКА ВЫХОД [ширина] [колонки]
ffmpeg -v error -y -pattern_type glob -i "$1/t*.jpg" -vf "scale=${3:-540}:-1,tile=${4:-4}x$(( ($(ls $1/t*.jpg | wc -l) + ${4:-4} - 1) / ${4:-4} ))" -frames:v 1 -q:v 3 "$2"
