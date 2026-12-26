#!/bin/bash
# mid.sh ВЫХОД ДОЛЯ [с] [по]: по кадру из каждого плана
python3 - $2 ${3:-0} ${4:-999} > /tmp/claude-0/s/019094425821/scratchpad/mm.json <<'P'
import json,sys
J=json.load(open('timing.json')); s=[x[0] for x in J['SHOTS']]+[J['DUR']]; f,a,b=float(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); print(json.dumps([round(p+(q-p)*f,2) for p,q in zip(s,s[1:])][a:b]))
P
N=${N:-5} NP=4 ./r2.sh "$(cat /tmp/claude-0/s/019094425821/scratchpad/mm.json)" $1 ${5:-.32}
