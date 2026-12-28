#!/bin/bash
# go.sh СЦЕНА.js ВЫХОД ШИРИНА ВЫСОТА СЭМПЛЫ КАМЕРА: выгрузить сцену и посчитать кадр. SKIP=1 берёт готовый GLB
S=/tmp/claude-0/s/019094425821/scratchpad; cd "$(dirname "$0")"; [ -e node_modules ] || ln -s ../vanna/node_modules node_modules; G=$S/gx/$(basename $1 .js).glb; mkdir -p $S/gx
if [ -z "$SKIP" ]; then rm -rf $S/gx/v; MAIN=$PWD/$1 DBG=1 node ../vanna/film/render.mjs $S/kd $S/gx/v "[0]" 60 1 1 2>&1 | grep -vE "stall|Merged|normalized" | cut -c1-600; mv $S/gx/v/*.jpg $G || exit 1; fi
/tmp/blender-venv/bin/python stsena.py $G $2 $3 $4 $5 $6 2>&1 | grep -E "ПРОВ|рендер|Error|line " | cut -c1-1500
