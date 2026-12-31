#!/bin/bash
# собрать b.js
cd "$(dirname "$0")"; N=${NM:?путь к node_modules с three и esbuild}; NODE_PATH=$N $N/.bin/esbuild film/film.js --bundle --format=esm --outfile=${B:-b.js} --log-level=warning
