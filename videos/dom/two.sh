#!/bin/bash
# two.sh ИМЯ доля от до [масштаб] [колонки]: планы двумя процессами на один лист
S=/tmp/claude-0/s/019094425821/scratchpad; cd "$(dirname "$0")"; M=$(( ($3+$4)/2 )); rm -rf $S/$1a $S/$1b $S/$1.jpg
(./shots.sh $S/$1a $2 $3 $M ${5:-.4} 2>&1 | cut -c1-300 | grep -v ReadPix | head -14) & (sleep 2; ./shots.sh $S/$1b $2 $M $4 ${5:-.4} 2>&1 | cut -c1-300 | grep -v ReadPix | head -14) & wait
mv $S/$1b/* $S/$1a/; ./sheet.sh $S/$1a $S/$1.jpg 432 ${6:-5}
