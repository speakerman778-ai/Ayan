#!/bin/bash
# Рендер части кадров на отдельной машине: worker.sh "[список кадров]" НОМЕР -> jpg в parts/НОМЕР, коммит и push текущей ветки
set -e
H=$(cd "$(dirname "$0")" && pwd); W=/tmp/bpyw; mkdir -p $W/fr
B=$(git -C "$H" branch --show-current); case "$B" in ''|main|master|claude/keen-cerf-1dasp4) echo "BAD BRANCH '$B'"; exit 1;; esac
[ -x $W/v/bin/python ] || uv venv -q --python 3.13 $W/v
$W/v/bin/python -c "import bpy,PIL" 2>/dev/null || uv pip install -q -p $W/v/bin/python bpy==5.3.1 numpy pillow
$W/v/bin/python "$H/scene.py" $W/fr "$1" 67 16 2>&1 | grep --line-buffered -E "^FRAME|Error" || true
mkdir -p "$H/parts/$2"; $W/v/bin/python - "$H/parts/$2" <<'P'
import sys,glob,os; from PIL import Image
for f in glob.glob('/tmp/bpyw/fr/0*.png'): Image.open(f).convert('RGB').save(sys.argv[1]+'/'+os.path.basename(f)[:-3]+'jpg',quality=97,subsampling=0)
P
cd "$H"; git add -f parts/$2; git commit -qm "Кадры пробы, часть $2"; for i in 1 2 3 4; do git push -q -u origin HEAD && break; sleep 4; done
echo "DONE part $2 branch $B files $(ls parts/$2 | wc -l)"
