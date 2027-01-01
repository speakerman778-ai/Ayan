#!/bin/bash
# собрать: двигатель из «Великой Рии» + планы scena.js. sborka.sh [ВЫХОД b.js] [доп. флаги esbuild]
cd "$(dirname "$0")"; E=../velikaya-ria/film; o=${1:-$B}; shift
{ sed '/^\/\/ 1\. столкновение/,$d' $E/film.js; cat scena.js s?.js konec.js; [ -n "$PROBA" ] && cat proba-ref.js; sed -n '/^\/\* ---- рендер ---- \*\//,$p' $E/film.js; } > $E/_tymoi.js
NODE_PATH=$NM $NM/.bin/esbuild $E/_tymoi.js --bundle --format=esm --outfile=$o --log-level=warning --loader:.woff2=dataurl "$@"; r=$?; rm $E/_tymoi.js; exit $r
