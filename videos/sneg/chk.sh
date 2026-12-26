#!/bin/bash
# chk.sh "[t,..]" ИМЯ [масштаб] [колонки]
S=/tmp/claude-0/s/019094425821/scratchpad; cd "$(dirname "$0")"; NP=4 N=60 ./r2.sh "$1" $S/$2 ${3:-.5}; ./sheet.sh $S/$2 $S/$2.jpg 480 ${4:-5}
