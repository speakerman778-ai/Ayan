#!/bin/bash
# razbor.sh ВИДЕО ПАПКА — всё для разбора референса: склейки, листы кадров с временем, звук. Нужен только ffmpeg. Чужой файл только читается.
set -e; V="$1"; O="$2"; [ -f "$V" ] && [ -n "$O" ] || { echo "razbor.sh ВИДЕО ПАПКА"; exit 1; }; mkdir -p "$O"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V"); F=$(fc-match -f '%{file}' 'sans:bold' 2>/dev/null || true); [ -f "$F" ] && F="fontfile=$F:" || F=
T="drawtext=${F}text='%{pts\:hms}':x=6:y=6:fontsize=22:fontcolor=white:borderw=3"
ffmpeg -nostdin -v error -y -i "$V" -vn -ac 1 -ar 16000 "$O/zvuk.wav" & A=$!                                           # для расшифровки речи
ffmpeg -nostdin -v error -y -i "$V" -vf "fps=2:round=up,scale=198:-2,$T,tile=10x4" -q:v 4 "$O/list%02d.jpg" & B=$!      # 2 кадра/с, 20 с на лист
ffmpeg -nostdin -hide_banner -i "$V" -vf "scale=240:-2,select='gt(scene,0.28)',showinfo" -an -f null - 2>&1 | grep -o 'pts_time:[0-9.]*' | cut -d: -f2 > "$O/skleyki.txt" || true
wait $B; wait $A || echo "звука в файле нет"; N=$(wc -l < "$O/skleyki.txt")
echo "длина $D с, склеек $N, средний план $(awk "BEGIN{printf \"%.1f\", $D/($N+1)}") с, листов $(ls "$O"/list*.jpg | wc -l)"
