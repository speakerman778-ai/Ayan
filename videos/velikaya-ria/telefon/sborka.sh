#!/bin/bash
# собрать страницу рендера для телефона: sborka.sh ПАПКА_ВЫХОДА (рядом: шрифты Inter woff2, zvuk.txt = base64 от готового aac, mp4-muxer.js)
cd "$(dirname "$0")/.."; o=$1; mkdir -p $o
NODE_PATH=$NM $NM/.bin/esbuild film/film.js --bundle --format=esm --define:innerWidth=window.FW --define:innerHeight=window.FH --outfile=$o/scena.js --log-level=warning
cp telefon/index.html audio/timeline.json $o/; cp $RBX $o/rbx.json
