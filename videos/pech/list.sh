#!/bin/bash
# list.sh ДАННЫЕ ВЫХОД "t t t ..." [ширина] — кадры и лист list.jpg
cd "$(dirname "$0")"; rm -f "$2"/t*.jpg; mkdir -p "$2"; J="[$(echo $3 | tr ' ' ',')]"; ./kadry.sh "$1" "$2" "$J" ${5:-.34} 4 2>&1 | grep -v "GL Driver" | cut -c1-500
python3 -I - "$2" ${4:-300} <<'P'
import sys,glob,os
from PIL import Image,ImageDraw
d,w=sys.argv[1],int(sys.argv[2]); F=sorted(glob.glob(d+'/t*.jpg')); n=min(6,len(F)); h=w*16//9
import math
L=Image.new('RGB',(w*n,h*math.ceil(len(F)/n)))
for i,f in enumerate(F):
    m=Image.open(f).resize((w,h)); ImageDraw.Draw(m).text((6,6),os.path.basename(f)[1:-4],fill=(255,255,0)); L.paste(m,((i%n)*w,(i//n)*h))
L.save(d+'/list.jpg',quality=88)
P
