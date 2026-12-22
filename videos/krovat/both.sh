#!/bin/bash
# both.sh ИМЯ [доля] [масштаб]: по кадру из всех планов двумя процессами
S=/tmp/claude-0/s/019094425821/scratchpad; cd "$(dirname "$0")"; rm -rf $S/$1a $S/$1b
(./shots.sh $S/$1a ${2:-.6} 0 28 ${3:-.4} 2>&1 | cut -c1-400 | grep -v '^\[' | head -12) & (sleep 1.5; ./shots.sh $S/$1b ${2:-.6} 28 99 ${3:-.4} 2>&1 | cut -c1-400 | grep -v '^\[' | head -12) & wait
for k in a b; do ./sheet.sh $S/$1$k $S/$1$k.jpg 300 7; done
