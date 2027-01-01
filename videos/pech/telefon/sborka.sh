#!/bin/bash
# страница рендера: sborka.sh ДАННЫЕ ПАПКА (рядом положить mp4-muxer.js)
cd "$(dirname "$0")/.."; d=$1; o=$(realpath -m $2); mkdir -p $o/bk
node_modules/.bin/esbuild telefon/vhod.js --bundle --format=esm --minify --outfile=$o/scena.js --log-level=warning
cp telefon/index.html $o/; cp $d/bk/lut.bin $o/bk/; rm -rf $o/sneg $o/fon; cp -r ../vanna/film/sneg ../vanna/film/fon $o/; rm -f $o/sneg/README.md $o/fon/README.md
python3 -I telefon/tekstury.py $d $o
cp $d/as/{hero,parts,world}.{json,bin} $o/as/
for w in Black Bold; do [ -f $o/$w.woff2 ] || ${PYFT:-pyftsubset} /usr/share/fonts/opentype/inter/Inter-$w.otf --unicodes="U+20-7E,U+A0-FF,U+400-45F,U+2013,U+2014,U+2018-201E,U+2026,U+2116" --flavor=woff2 --layout-features=kern --output-file=$o/$w.woff2; done
ffmpeg -v error -y -i mix.wav -af "atempo=1.06,loudnorm=I=-14:TP=-1.5:LRA=9" -ar 44100 -ac 2 -c:a aac -b:a 160k -f adts $o/z.aac && base64 -w0 $o/z.aac > $o/zvuk.txt && rm $o/z.aac
python3 -I telefon/upakovka.py $o
V=$(cat $o/scena.js $o/zvuk.txt | md5sum | cut -c1-10); sed -i "s/@VER@/$V/" $o/index.html; du -sh $o; find $o -type f | wc -l
