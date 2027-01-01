#!/bin/bash
# kadry.sh ДАННЫЕ ВЫХОД "[t,...]" [масштаб] [процессы] — пробные кадры с отчётом о хватах
cd "$(dirname "$0")"; MAIN=$PWD/main_dbg.js DBG=1 node ../vanna/film/render.mjs "$1" "$2" "$3" 30 ${4:-.5} ${5:-3}
