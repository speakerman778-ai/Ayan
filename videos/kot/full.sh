#!/bin/bash
# чистовой рендер сразу с ускорением 6% (7279 кадров); готовые кадры пропускаются: ./full.sh ДАННЫЕ ВЫХОД
exec "$(dirname "$0")/../../.claude/skills/bystryi-render/scripts/polnyi.sh" "$(dirname "$0")" "$1" "$2" 7279 56.60377358
