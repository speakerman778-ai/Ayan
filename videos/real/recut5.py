"""Серия 5: перемонтаж с резким хуком. python3 recut5.py SRC(без баннеров) OUT"""
import subprocess, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.io import wavfile
SRC, OUT = sys.argv[1], sys.argv[2]
TMP = '/tmp/claude-0/s/516477142852/scratchpad/'
# (start, end) in the source; first one is the hook
SEG = [(80.0, 81.6), (3.0, 9.75), (10.3, 24.5), (25.5, 29.95), (30.4, 33.2), (36.2, 44.4), (45.0, 49.1), (50.8, 56.0),
       (56.8, 60.7), (61.6, 69.4), (69.8, 71.3), (72.6, 76.9), (77.3, 80.0), (80.0, 81.6), (81.6, 88.0)]
# hook text
F = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
im = Image.new('RGBA', (1080, 1920), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
d.rectangle([0, 1180, 1080, 1580], fill=(10, 6, 4, 255))
for txt, y, sz, col in [('ПРОИГРАВШИЙ', 1215, 116, (255, 255, 255)), ('УХОДИТ НАВСЕГДА', 1390, 94, (250, 80, 70))]:
    f = ImageFont.truetype(F, sz); w = d.textlength(txt, font=f)
    d.text(((1080 - w) / 2, y), txt, font=f, fill=col, stroke_width=6, stroke_fill=(20, 10, 6))
im.save(TMP + 'hook5.png')
# boom + whoosh for the hook
SR = 48000; n = int(1.6 * SR); t = np.arange(n) / SR
boom = np.sin(2 * np.pi * (55 - 25 * t) * t) * np.exp(-t / 0.35)
hit = np.random.default_rng(1).standard_normal(n) * np.exp(-t / 0.05) * 0.5
x = (boom + hit) * 0.8
wavfile.write(TMP + 'boom5.wav', SR, (np.stack([x, x], 1) * 32767 * 0.9).astype(np.int16))
H = SEG[0][1] - SEG[0][0]
lst = []
for i, (a, b) in enumerate(SEG):
    o = TMP + f'seg5_{i}.mp4'
    vf = []
    args = ['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-t', f'{b-a:.3f}', '-i', SRC]
    af = f'afade=t=in:d=0.04,afade=t=out:st={b-a-0.06:.3f}:d=0.06'
    if i == 0:
        args += ['-loop', '1', '-t', f'{H:.3f}', '-i', TMP + 'hook5.png', '-i', TMP + 'boom5.wav',
                 '-filter_complex', f"[1:v]format=rgba,fade=t=in:st=0:d=0.12:alpha=1[hk];[0:v][hk]overlay=0:0[v];[0:a]{af}[a0];[a0][2:a]amix=inputs=2:duration=first:normalize=0[a]",
                 '-map', '[v]', '-map', '[a]']
    else:
        args += ['-af', af]
    args += ['-r', '30', '-c:v', 'libx264', '-crf', '18', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-ar', '48000', '-ac', '2', '-b:a', '192k', o]
    subprocess.run(args, check=True); lst.append(f"file '{o}'")
open(TMP + 'seg5.txt', 'w').write('\n'.join(lst))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', TMP + 'seg5.txt', '-c', 'copy', OUT], check=True)
acc = 0
for a, b in SEG: acc += b - a; print(f'{a}-{b} -> ends at {acc:.2f}')
