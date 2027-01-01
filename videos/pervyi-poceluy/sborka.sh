#!/bin/bash
# TESTY=1 добавляет технические тесты движения (время 930 и дальше), в ролик они не входят
# собрать: двигатель из «Великой Рии» + планы scena.js. sborka.sh [ВЫХОД b.js] [доп. флаги esbuild]
cd "$(dirname "$0")"; E=../velikaya-ria/film; o=${1:-$B}; shift
{ sed '/^\/\/ 1\. столкновение/,$d' $E/film.js; cat scena.js; [ -n "$TESTY" ] && cat $E/testy.js; sed -n '/^\/\* ---- рендер ---- \*\//,$p' $E/film.js; } > $E/_poceluy.js
NODE_PATH=$NM $NM/.bin/esbuild $E/_poceluy.js --bundle --format=esm --outfile=$o --log-level=warning "$@"; r=$?; rm $E/_poceluy.js; exit $r
