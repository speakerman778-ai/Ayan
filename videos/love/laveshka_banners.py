"""Баннеры LAVESHKA строго по правилам программы. Точки и размеры выбираются автоматически.

Правила (автор прислал 2026-12-17):
  - основной баннер (videos/ads/laveshka_top.mp4, хромакей) сверху по центру, ширина от 70 % экрана,
    ничем не перекрыт, висит от 80 % ролика. Здесь: с 0 с до конца, 80 % ширины, поверх всего;
  - стоп-кадр (videos/ads/laveshka_stop.mp4): ролик от 60 с — один в середине, от 180 с — два;
    ускорение до 1.4x; ролик 50–59 с не обрезать, а тянуть до 60 с;
  - стоп-кадр только в паузе между репликами (фраза не обрывается), кадр замирает, звук баннера.

Запуск (из корня репо):
  python3 videos/love/laveshka_banners.py RAW.mp4 WORDS.json OUT.mp4
WORDS.json — файл реплик фильма ({lines: [[spk, text, start, end], ...]}).
Скрипт печатает план и проверку правил; если правило не выполняется, ролик не собирается.
"""
import json, os, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
TOP = os.path.join(HERE, '../ads/laveshka_top.mp4')
STOP = os.path.join(HERE, '../ads/laveshka_stop.mp4')
W, H = 1080, 1920
TOP_W = 864                        # 80 % ширины экрана (правило: от 70 %)
TOP_Y = 24
STOP_W = 1000
SPEED = 1.4                        # максимум по правилам
FPS = 30                           # --fps N
SD = 10.3 / SPEED                  # длительность стоп-кадра в ролике
MIN_GAP = 0.35                     # --gap N: самая короткая пауза, куда можно ставить стоп-кадр
CRF = 20                           # --crf N
# chromakey (не colorkey+despill): сохраняет родные цвета рекламы — зелёный Tether, золото; край срезан на 3 px от зелёной каймы
KEY = 'chromakey=0x00ff00:0.19:0.06,split[ka][kb];[kb]alphaextract,erosion,erosion,erosion[km];[ka][km]alphamerge'


def dur(p):
	return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]))


def pauses(lines, total):
	out = []
	for (_, _, _, e), (_, _, s, _) in zip(lines, lines[1:]):
		if s - e >= MIN_GAP:
			out.append(round(e + min(0.3, (s - e) / 2), 2))
	return [p for p in out if 3 < p < total - 3]


def plan(lines, total):
	if total < 50:
		return []
	n = 2 if total + SD >= 180 else 1
	if total + n * SD < 60:
		sys.exit(f'Ролик {total:.1f} с: со стоп-кадром меньше 60 с. Обрезать нельзя — дотяни ролик до 60 с. Не собран')
	ps = pauses(lines, total)
	pts = []
	for k in range(1, n + 1):
		tgt = total * k / (n + 1)
		cand = [p for p in ps if abs(p - tgt) <= total * 0.12 and p not in pts]
		if not cand:
			sys.exit(f'НЕТ паузы около {tgt:.1f} с для стоп-кадра: ролик не собран')
		pts.append(min(cand, key=lambda p: abs(p - tgt)))
	return sorted(pts)


def check(pts, total):
	end = total + SD * len(pts)
	need = 0 if end < 60 else (1 if end < 180 else 2)
	fin = [p + SD * i for i, p in enumerate(pts)]
	ok = len(pts) >= need and TOP_W / W >= 0.70 and SPEED <= 1.4
	print(f'  основной баннер: сверху по центру, ширина {TOP_W / W:.0%}, с 0:00 до конца (100 % ролика), поверх всего')
	for i, f in enumerate(fin):
		print(f'  стоп-кадр {i + 1}: {int(f // 60)}:{f % 60:04.1f} ({f / end:.0%} ролика), {SD:.2f} с, {SPEED}x, со звуком')
	print(f'  длина ролика {int(end // 60)}:{end % 60:04.1f}, стоп-кадров {len(pts)} (нужно {need})')
	print('  ПРАВИЛА ВЫПОЛНЕНЫ' if ok else '  ПРАВИЛА НЕ ВЫПОЛНЕНЫ')
	return ok


def build(raw, pts, out):
	enc = f'-c:v libx264 -crf {CRF} -preset fast -r {FPS} -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -ac 2'.split()
	run = lambda *a: subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)
	total = dur(raw); P = [0, *pts, total]
	with tempfile.TemporaryDirectory() as w:
		lst = []
		for i in range(len(P) - 1):
			a, b = P[i], P[i + 1]; d = b - a
			seg = f'{w}/seg{i}.mp4'
			run('-ss', str(a), '-t', str(d), '-i', raw, '-af', f'afade=t=in:d=0.12,afade=t=out:st={d - 0.12}:d=0.12', *enc, seg)
			lst.append(seg)
			if i < len(pts):
				fr, st = f'{w}/fr{i}.png', f'{w}/stop{i}.mp4'
				run('-ss', str(b - 0.04), '-i', raw, '-frames:v', '1', fr)
				run('-loop', '1', '-framerate', str(FPS), '-i', fr, '-i', STOP, '-filter_complex',
					f'[0:v]eq=brightness=-0.12:saturation=0.8[bg];'
					f'[1:v]setpts=PTS/{SPEED},fps={FPS},crop=1660:624:130:222,{KEY},scale={STOP_W}:-2[o];'
					f'[bg][o]overlay=(W-w)/2:(H-h)/2+120:shortest=1[v];[1:a]atempo={SPEED}[a]',
					'-map', '[v]', '-map', '[a]', '-t', f'{SD:.3f}', *enc, st)
				lst.append(st)
		open(f'{w}/l.txt', 'w').write(''.join(f"file '{p}'\n" for p in lst))
		mid = f'{w}/mid.mp4'
		run('-f', 'concat', '-safe', '0', '-i', f'{w}/l.txt', '-c', 'copy', mid)
		# основной баннер поверх всего ролика, от первого до последнего кадра
		run('-i', mid, '-stream_loop', '-1', '-i', TOP, '-filter_complex',
			f'[1:v]crop=2100:1036:30:14,{KEY},scale={TOP_W}:-2[t];[0:v][t]overlay=(W-w)/2:{TOP_Y}:shortest=1[v]',
			'-map', '[v]', '-map', '0:a', *enc, out)
	print(f'  готово: {out}, {dur(out):.2f} с')


if __name__ == '__main__':
	raw, words, out = sys.argv[1:4]
	opt = dict(zip(sys.argv[4::2], sys.argv[5::2]))
	FPS, MIN_GAP, CRF = int(opt.get('--fps', FPS)), float(opt.get('--gap', MIN_GAP)), int(opt.get('--crf', CRF))
	lines = json.load(open(words))['lines']
	total = dur(raw)
	pts = plan(lines, total)
	print('План стоп-кадров (сырое время):', pts)
	if not check(pts, total):
		sys.exit('ролик не собран')
	build(raw, pts, out)
	print('Профиль: ссылка https://t.me/laveshka?startapp=ad_tiktok в описании тикток-профиля.')
	print('Закреп: опрос «Купить или продать криптовалюту можно в @laveshka — ищи в телеграмме»; '
	      'нет опроса — отвечать в комментах, где найти LAVESHKA. Минимум 2 осмысленных коммента.')
