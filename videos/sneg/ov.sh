#!/bin/bash
# ov.sh ОТ ДО ДОЛЯ ИМЯ [масштаб] — по кадру из каждого плана, лист
S=/tmp/claude-0/s/019094425821/scratchpad; cd "$(dirname "$0")"; node timing.mjs >/dev/null; NP=${NP:-4} N=60 ./r2.sh "$(node mids.mjs $1 $2 $3)" $S/$4 ${5:-.28}; ./sheet.sh $S/$4 $S/$4.jpg 300 9
