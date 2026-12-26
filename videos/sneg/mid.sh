# mid.sh ДОЛЯ ЛИСТ [с] [по] — по кадру из каждого плана в доле ДОЛЯ
S=${S:-/tmp/claude-0/s/093291038268/scratchpad}
L=$(node times.mjs $1 ${3:-0} ${4:-999}); rm -rf $S/mid; MAIN=$PWD/main.js DBG=1 timeout 580 node ../vanna/film/render.mjs $S/data $S/mid "$L" 60 ${SC:-.3} 4 2>&1 | grep -v "GPU stall" | tail -12
n=$(ls $S/mid/t*.jpg | wc -l); ffmpeg -v error -y -pattern_type glob -i "$S/mid/t*.jpg" -vf "tile=8x$(( (n + 7) / 8 ))" -frames:v 1 -q:v 3 $2
