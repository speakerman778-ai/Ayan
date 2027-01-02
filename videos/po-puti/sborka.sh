#!/bin/bash
# собрать «По пути»: двигатель «Великой Рии» + места и позы «Ты мой» + film.js. sborka.sh [ВЫХОД b.js] [флаги esbuild]
cd "$(dirname "$0")"; E=../velikaya-ria/film; T=../ty-moi; o=${1:-$B}; shift; x=$E/_poputi$$.js
{ sed '/^\/\/ 1\. столкновение/,$d' $E/film.js; cat $T/scena.js $T/s?.js film.js; echo 'S.sort((a,b)=>a.a-b.a);'; sed -n '/^\/\* ---- рендер ---- \*\//,$p' $E/film.js; } > $x
NODE_PATH=$NM $NM/.bin/esbuild $x --bundle --format=esm --outfile=$o --log-level=warning --loader:.woff2=dataurl --define:REF=1 "$@"; r=$?; rm $x; exit $r
