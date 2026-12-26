# odin_fayl.py ВЫХОД.md — собрать весь скилл в один файл
import re,sys,os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..',''); R=lambda f:open(D+f,encoding='utf8').read()
r=R('referens.md'); r=r[r.index('Берём приёмы.'):r.index('## Картинка')]; r=re.sub(r'^\| (.*?) \| (.*?) \| (.*?) \| .*? \|$',r'| \1 | \2 | \3 |',r,flags=re.M).replace('|---|---|---|---|','|---|---|---|')
u=R('ustanovka.md').split('\n',1)[1]; u=re.sub(r', (\d\d)(; вентилятор, 06)?(?= \|)',lambda m:'; вентилятор' if m[2] else '',u); u=u.replace('`kod/','`').replace('Положить рядом с картинкой эталона.','Сверить с таблицей эталона.')
k=''.join(f'### Файл: {os.path.basename(f)}\n\n````{e}\n{R(f)}````\n\n' for f,e in [('kod/stavim.js','js'),('kod/stil.js','js'),('kod/geroy.js','js'),('kod/primer.html','html'),('scripts/sravni.py','python')])
t=R('odin-fayl.shablon.md').replace('{USTANOVKA}',u.strip()).replace('{REFERENS}',r.strip()).replace('{KOD}',k.strip()); open(sys.argv[1],'w',encoding='utf8').write(t+'\n'); print(len(t.encode())//1024,'КБ')
