#!/bin/bash
# страница рендера: sborka.sh ПАПКА (рядом положить шрифты woff2, zvuk.txt, mp4-muxer.js)
cd "$(dirname "$0")/.."; o=$(realpath -m $1); mkdir -p $o
./sborka.sh $o/scena.js --define:innerWidth=window.FW --define:innerHeight=window.FH --minify
cp telefon/index.html audio/timeline.json $o/; cp $RBX $o/rbx.json
V=$(cat $o/scena.js $o/zvuk.txt 2>/dev/null | md5sum | cut -c1-10); sed -i "s/@VER@/$V/" $o/index.html
