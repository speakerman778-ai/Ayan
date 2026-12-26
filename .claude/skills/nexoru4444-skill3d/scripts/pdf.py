# pdf.py КАДРЫ_КОТА ВИДЕО.mp4 РАБОЧАЯ_ПАПКА ВЫХОД.pdf — весь скилл с фото одним PDF, код и видео вложены внутрь. В рабочей папке нужен package/ от marked
import sys,os,re,subprocess,base64
from PIL import Image
from pypdf import PdfWriter
K,VID,W,OUT=sys.argv[1:5]; H=os.path.dirname(os.path.abspath(__file__)); D=os.path.join(H,'..','')
def img(m,q=80):
    p=f'{W}/i{len(os.listdir(W))}.jpg'; m.save(p,quality=q); return 'data:image/jpeg;base64,'+base64.b64encode(open(p,'rb').read()).decode()
fr=lambda n:Image.open(f'{K}/{n:05d}.jpg').convert('RGB')
def row(ns,cap,w=430):  # крупные кадры в ряд, под каждым подпись
    return '<div class="row">'+''.join(f'<figure><img src="{img(fr(n).resize((w,w*16//9)))}"><figcaption>{c}</figcaption></figure>' for n,c in zip(ns,cap))+'</div>'
def strip(ns,cap):
    M=Image.new('RGB',(len(ns)*290,512))
    for i,n in enumerate(ns): M.paste(fr(n).resize((288,512)),(i*290,0))
    return f'<figure class="w"><img src="{img(M)}"><figcaption>{cap}</figcaption></figure>'
def ref(f,cap):
    m=Image.open(D+'referens/'+f).convert('RGB'); m=m.resize((1320,m.height*1320//m.width)); return f'<figure class="w"><img src="{img(m,78)}"><figcaption>{cap}</figcaption></figure>'
subprocess.run(['python3',H+'/odin_fayl.py',W+'/a.md'],check=True); t=open(W+'/a.md',encoding='utf8').read().split('---\n',2)[2]
files=['kod/stavim.js','kod/stil.js','kod/geroy.js','kod/primer.html','kod/three.module.min.js','scripts/sravni.py']
i=t.index('Рабочий код стиля, героя'); j=t.index('**Сначала запусти `primer.html`'); k=t.index('### Файл: stavim.js')
t=t[:i]+'''Код и видео эталона **вложены в этот PDF**. Достать их:
```python
from pypdf import PdfReader
import glob
for name, parts in PdfReader(glob.glob('*.pdf')[0]).attachments.items():
    open(name, 'wb').write(parts[0]); print(name)
```
Потом в той же папке `python3 -m http.server 8000` и открыть `http://localhost:8000/primer.html`. Интернет не нужен.
Видео эталона: `referens.mp4`. Если умеешь доставать кадры, посмотри его целиком.

'''+t[j:k]+'\nНиже тот же код для чтения. Запускать лучше вложенные файлы: при копировании из PDF строки рвутся.\n\n'+t[k:]
P=[]
def put(after,h):
    global t; assert t.count(after)==1,(after,t.count(after)); t=t.replace(after,f'{after}\n\n@@{len(P)}@@\n\n'); P.append(h)
put('# nexoru4444 skill3d','<p class="big">Получил этот файл без слов? Не пересказывай его. Предложи три идеи для ролика и спроси, какая нравится. Подробно — раздел «СТАРТ».</p><p>Посмотри все фото. Первые — наш стиль, так должны выглядеть герои и место. Полосы кадров 1–10 — эталон, по ним видно, как ставить детали.</p>'+row([660,2220,2940],['Герой: лицо, усы, вязка, блеск шапки','Зверь: шерсть, веки, усы','Постройка: потёртая сталь, заклёпки, стекло']))
put('## Герой должен быть детальным, а не сырым',row([660,1500,900],['Мягкий свет на лице, видна вязка кофты и рюши шапки','Страх: брови, капли пота, руки прижаты','Щетина и нос вблизи, стёжка одеяла'])+row([300,2100,60],['Шерсть с кантом света, хвост гнётся','Тёплый герой на холодном фоне','Первый кадр: герой крупно, сразу действие'])+'<p>Это примеры <b>уровня детализации</b>. Толика и этого кота не копировать: герои каждый раз свои.</p>')
put('## Окружение: стиль «3Д реализм»',row([2460,1860,3300],['Обои со звёздами, ковёр, лоскутное одеяло, дерево','Окно живёт: луна, снег, город, балкон','Постройка и комната вместе, честный масштаб'])+row([180,2340,1020],['Тёплый свет, тапки на полу, плинтус','Ночь синяя, но всё видно','Тени и блики на лаковом полу']))
put('# Часть 4. Как ставить детали','<h2>Как это выглядит у нас</h2>'+strip([938,952,964,976,990],'Стальной лист: Толик тянет его снизу вверх, ладони едут вместе с краем')+strip([1560,1576,1582,1588,1600],'Порог: выехал, потом молоток, искры, пыль')+strip([2436,2462,2500,2560,2600],'Капсула: пол, доски задней стены, бока, передняя стена'))
R=[('01-peregorodki-tyanet-rukami','1. Перегородки: держит за верхний край и тянет из пола'),('02-doski-i-molotok','2. Доски лесенкой, балка руками, молоток'),('03-stalnaya-dver-iz-pola','3. Старая дверь уходит в пол, на её месте растёт стальная'),('04-shurupovert-i-svarka','4. Дрель в стык, маска, сварка'),('05-opory-vyezzhayut','5. Опоры выезжают вбок и упираются'),('06-ventilyator-rukoy','6. Вентилятор вдавливает рукой'),('07-truba-kolenami','7. Труба колено за коленом, в конце решётка'),('08-porolon-ladonyu','8. Поролон прижимает ладонью'),('09-most','9. Мост поднимается и поворачивается'),('10-stavni-i-batarei','10. Ставня ламелями, батареи по одной')]
put('# Часть 5. Эталон по секундам','<p>Кадры идут слева направо, сверху вниз. Берём <b>способ установки</b>, а не героев и предметы.</p>'+''.join(ref(a+'.jpg',b) for a,b in R)+'<h2>Весь эталон, 2 кадра в секунду</h2>'+''.join(ref(f'list0{n}.jpg',f'{(n-1)*20}–{min(n*20,111)} с') for n in range(1,7)))
open(W+'/b.md','w',encoding='utf8').write(t)
b=subprocess.run(['node','-e',"const{marked}=require(process.argv[1]);process.stdout.write(marked.parse(require('fs').readFileSync(process.argv[2],'utf8')))",os.path.abspath(W+'/package/lib/marked.cjs'),W+'/b.md'],capture_output=True,text=True,check=True).stdout
for n,h in enumerate(P): b=b.replace(f'<p>@@{n}@@</p>',h)
css='body{font:10.5pt/1.42 Inter,"DejaVu Sans",sans-serif;color:#1b1b1f}h1{font-size:19pt;margin:0 0 8pt}h1:not(:first-of-type){break-before:page}h2{font-size:13.5pt;break-after:avoid}h3{break-after:avoid}hr{display:none}table{border-collapse:collapse;width:100%;font-size:9pt}td,th{border:1px solid #bbb;padding:3pt 5pt;vertical-align:top;text-align:left}tr{break-inside:avoid}pre{background:#f3f3f5;padding:6pt;font:7pt/1.3 "DejaVu Sans Mono",monospace;white-space:pre-wrap;overflow-wrap:anywhere}code{font-family:"DejaVu Sans Mono",monospace;font-size:.88em}blockquote{border-left:3pt solid #d9971a;margin:0;padding-left:9pt}.row{display:flex;gap:6pt;break-inside:avoid;margin:6pt 0}.row figure{flex:1;margin:0}figure.w{margin:6pt 0;break-inside:avoid}img{width:100%;display:block;border-radius:3pt}figcaption{font-size:8.5pt;font-weight:600;padding:2pt 0}.big{font-size:12pt;font-weight:600}'
open(W+'/c.html','w',encoding='utf8').write(f'<!doctype html><meta charset=utf-8><title>nexoru4444 skill3d</title><style>{css}</style>'+b)
subprocess.run(['node','-e',"const{chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.goto('file://'+process.argv[1]);await p.pdf({path:process.argv[2],format:'A4',margin:{top:'12mm',bottom:'12mm',left:'12mm',right:'12mm'},printBackground:true});await b.close()})()",os.path.abspath(W+'/c.html'),W+'/d.pdf'],check=True)
w=PdfWriter(clone_from=W+'/d.pdf')
for f in files: w.add_attachment(os.path.basename(f),open(D+f,'rb').read())
w.add_attachment('referens.mp4',open(VID,'rb').read()); w.write(OUT); print(len(w.pages),'стр.',os.path.getsize(OUT)//2**20,'МБ')
