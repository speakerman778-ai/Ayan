#!/usr/bin/env bash
# Докачивает assets (782 МБ, в git не хранятся) и зависимости. Та же версия, что и код скилла.
set -euo pipefail
cd "$(dirname "$0")"
if [ ! -d assets ]; then
  t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
  git -C "$t" init -q
  git -C "$t" fetch -q --depth 1 https://github.com/doorlessai/stickman-video-director a51dfdf12ddbdf48eae3a9bed0aaaccbf0b2bb88
  git -C "$t" checkout -q FETCH_HEAD -- skills/directing-stickman-videos/assets
  mv "$t/skills/directing-stickman-videos/assets" assets
fi
[ -d node_modules ] || npm ci --ignore-scripts --no-audit --no-fund
