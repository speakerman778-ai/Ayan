"""Плитки для телефона: tekstury.py ДАННЫЕ ВЫХОД. Нужные сцене 512 px, остальные грузчик просит зря, им хватит 64"""
import sys,os,glob
from PIL import Image
d,o=sys.argv[1:]; NADO='pined tick quilt pilw pine sheet cap tel cuff robe steel teal denim skin'.split(); os.makedirs(o+'/as',exist_ok=True)
for f in glob.glob(d+'/as/t_*_[arn].png'):
    n=os.path.basename(f); m=Image.open(f); k=(512 if n.split('_')[1] in NADO else 64)/max(m.size); m=m.resize((max(1,round(m.width*k)),max(1,round(m.height*k))),Image.LANCZOS) if k<1 else m; m.save(f'{o}/as/{n}',optimize=True)
