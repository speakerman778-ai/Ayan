#!/bin/bash
# Ставит Blender 5.3.1 (модуль bpy, около 1 ГБ) в папку вне репозитория. Повторный запуск ничего не качает.
set -e
V="${BLENDER_VENV:-/tmp/blender-venv}"
[ -x "$V/bin/python" ] || python3 -m venv "$V"
"$V/bin/python" -c "import bpy" 2>/dev/null || "$V/bin/pip" install -q --no-cache-dir --only-binary :all: bpy==5.3.1
"$V/bin/python" -c "import bpy; print('Blender', bpy.app.version_string)"
echo "export BLENDER_VENV=$V BLENDER_EXE=$(cd "$(dirname "$0")" && pwd)/blender"
