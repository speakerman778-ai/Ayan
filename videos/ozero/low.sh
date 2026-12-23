#!/bin/bash
# low.sh ПАПКА: черновик движения всего ролика, 8 к/с, треть размера
D=${KD:-/tmp/claude-0/s/019094425821/scratchpad/kd}; cd "$(dirname "$0")"; rm -rf $1; mkdir -p $1; MAIN=$PWD/main2.js node ../vanna/film/render.mjs $D $1 "${2:-0-1060}" 8 .3 4 2>&1 | grep -v stall | tail -3
