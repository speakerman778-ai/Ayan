#!/bin/bash
# razbor.sh ВИДЕО ПАПКА — всё для разбора референса: склейки, листы кадров с временем, звук. Чужой файл только читается.
set -e; V="$1"; O="$2"; [ -f "$V" ] && [ -n "$O" ] || { echo "razbor.sh ВИДЕО ПАПКА"; exit 1; }; mkdir -p "$O"
F=/usr/share/fonts/opentype/inter/Inter-Black.otf; D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V")
T="drawtext=fontfile=$F:text='%{pts\:flt\:1}':x=6:y=6:fontsize=24:fontcolor=white:borderw=3"
ffmpeg -nostdin -v error -y -i "$V" -vn -ac 1 -ar 16000 "$O/zvuk.wav" &                                              # для расшифровки
ffmpeg -nostdin -v error -y -i "$V" -vf "fps=2,scale=198:-2,$T,tile=10x4" -q:v 3 "$O/list%02d.jpg" &                  # 2 кадра/с, 20 с на лист
ffmpeg -nostdin -hide_banner -i "$V" -vf "scale=240:-2,select='gt(scene,0.28)',showinfo" -an -f null - 2>&1 | grep -o 'pts_time:[0-9.]*' | cut -d: -f2 > "$O/skleyki.txt" || true
wait; N=$(wc -l < "$O/skleyki.txt"); echo "длина $D с, склеек $N, средний план $(awk "BEGIN{printf \"%.1f\", $D/($N+1)}") с, листов $(ls "$O"/list*.jpg | wc -l)"
