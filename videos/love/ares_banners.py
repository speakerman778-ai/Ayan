"""Баннеры Ares VPN строго по правилам программы. Точки выбираются автоматически.

Правила (автор, 2026-12-07):
  - первый баннер в промежутке 10–25 с;
  - дальше баннер каждую минуту итогового ролика (±5 с);
  - баннер со звуком, ускорение не больше 1.15x;
  - вставка только в паузе между репликами (фраза не обрывается).
Описание: 1) `@Aress_vpn_bot`; 2) сам текст; 3) хэштеги, первым `#AresVPN`, потом любые.

Запуск:
  python3 videos/love/ares_banners.py RAW.mp4 WORDS.json OUT.mp4
WORDS.json — файл реплик фильма ({lines: [[spk, text, start, end], ...]}).
Скрипт печатает план и проверку правил; если правило не выполняется, ролик не собирается.
"""
import json, os, subprocess, sys, tempfile

SPEED = 1.15                       # максимум по правилам
BANNER = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../ads/ares_banner.mp4')
BD = 5.48 / SPEED                  # длительность баннера в ролике
FIRST = (10.0, 25.0)
EVERY, TOL = 60.0, 5.0
MIN_GAP = 0.45                     # пауза между репликами, куда можно вставить


def dur(p):
	return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]))


def pauses(lines, total):
	"""moments inside pauses between lines (raw time)"""
	out = []
	for (_, _, _, e), (_, _, s, _) in zip(lines, lines[1:]):
		if s - e >= MIN_GAP:
			out.append(round(e + min(0.3, (s - e) / 2), 2))
	return [p for p in out if p < total - 3]


def plan(lines, total):
	ps = pauses(lines, total)
	first = [p for p in ps if FIRST[0] <= p <= FIRST[1]]
	if not first:
		sys.exit('НЕТ паузы в 10–25 с для первого баннера: ролик не собран')
	pts = [min(first, key=lambda p: abs(p - 20))]
	while True:
		fin = lambda p: p + BD * len(pts)                 # final time of a raw point placed after the banners so far
		prev = pts[-1] + BD * (len(pts) - 1)              # final time of the last banner
		cand = [p for p in ps if p > pts[-1] and abs(fin(p) - prev - EVERY) <= TOL]
		if not cand:
			if total + BD * len(pts) - prev > EVERY + TOL:  # still a minute or more left: the rule needs a banner
				sys.exit(f'НЕТ паузы около {prev + EVERY:.1f} с итогового ролика: ролик не собран')
			break
		pts.append(min(cand, key=lambda p: abs(fin(p) - prev - EVERY)))
	return pts


def check(pts, total):
	fin = [p + BD * i for i, p in enumerate(pts)]
	ok = FIRST[0] <= fin[0] <= FIRST[1] and all(abs(b - a - EVERY) <= TOL for a, b in zip(fin, fin[1:])) and SPEED <= 1.15
	end = total + BD * len(pts)
	ok = ok and end - fin[-1] <= EVERY + TOL
	for i, f in enumerate(fin):
		print(f'  баннер {i + 1}: {int(f // 60)}:{f % 60:04.1f}' + (f'  (через {f - fin[i - 1]:.1f} с)' if i else ''))
	print(f'  скорость {SPEED}x, со звуком, длина ролика {int(end // 60)}:{end % 60:04.1f}')
	print('  ПРАВИЛА ВЫПОЛНЕНЫ' if ok else '  ПРАВИЛА НЕ ВЫПОЛНЕНЫ')
	return ok


def build(raw, pts, out):
	enc = '-c:v libx264 -crf 20 -preset fast -r 30 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -ac 2'.split()
	run = lambda *a: subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)
	total = dur(raw); P = [0, *pts, total]
	with tempfile.TemporaryDirectory() as w:
		lst = []
		for i in range(len(P) - 1):
			a, b = P[i], P[i + 1]; d = b - a
			seg = f'{w}/seg{i}.mp4'
			run('-ss', str(a), '-t', str(d), '-i', raw, '-af', f'afade=t=in:d=0.15,afade=t=out:st={d - 0.15}:d=0.15', *enc, seg)
			lst.append(seg)
			if i < len(pts):
				fr, ban = f'{w}/fr{i}.png', f'{w}/ban{i}.mp4'
				run('-ss', str(b - 0.04), '-i', raw, '-frames:v', '1', fr)
				run('-loop', '1', '-i', fr, '-i', BANNER, '-filter_complex',
					f'[1:v]setpts=PTS/{SPEED},colorkey=0x00ff00:0.32:0.08,scale=1000:-2[o];[0:v][o]overlay=40:(H-h)/2:shortest=1[v];[1:a]atempo={SPEED}[a]',
					'-map', '[v]', '-map', '[a]', '-t', f'{BD:.3f}', *enc, ban)
				lst.append(ban)
		open(f'{w}/l.txt', 'w').write(''.join(f"file '{p}'\n" for p in lst))
		run('-f', 'concat', '-safe', '0', '-i', f'{w}/l.txt', '-c', 'copy', out)
	print(f'  готово: {out}, {dur(out):.2f} с')


if __name__ == '__main__':
	raw, words, out = sys.argv[1:4]
	lines = json.load(open(words))['lines']
	total = dur(raw)
	pts = plan(lines, total)
	print('План баннеров (сырое время):', pts)
	if not check(pts, total):
		sys.exit('ролик не собран')
	build(raw, pts, out)
	print('Описание: 1) `@Aress_vpn_bot`; 2) сам текст; 3) хэштеги, первым `#AresVPN`, потом любые.')
