"""Озвучка по ролям: python3 voice.py ВЫХОД.wav -> words.json. Ivan — рассказчик и сын, Pavel — папа, Ann — мама, Maxim — дядя Слава.
Время слов: tts/*.w.json (wh.py). Нет записи — реплика остаётся тишиной с расчётным временем"""
import json,os,subprocess,sys,wave,numpy as np
R=48000;V='аеёиоуыэюя'
def load(n):
    p=f'tts/{n}.mp3'
    if not os.path.exists(p): return None
    x=np.frombuffer(subprocess.run(f'ffmpeg -v error -i {p} -f f32le -ac 1 -ar {R} -',shell=True,capture_output=True,check=True).stdout,np.float32).copy();return x*.12/np.sqrt(np.mean(x[np.abs(x)>.012]**2))
A={n:load(n) for n in('voice','mama','papa','slava')};WJ={n:json.load(open(f'tts/{n}.w.json')) if A[n] is not None else None for n in A}
# имя, чей голос, текст (* — оранжевое слово), пауза после
L=[l.split('|') for l in '''p1|voice|Папа умер *десять *лет назад.|.55
p2|voice|А сегодня прислал мне *голосовое.|1.0
d1|papa|Сынок, сейчас позвонят *в *дверь.|.7
d2|papa|*Не *открывай.|1.2
q1|voice|Это не *призрак.|.5
q2|voice|Папа долго болел и всё записал *заранее.|.5
q3|voice|Каждый день рождения мне приходит *одно сообщение.|.4
q4|voice|Их ровно *десять.|.9
q5|voice|Только поздравления были *странные.|.8
y1|voice|В первый год,|.3
d3|papa|С днём рождения! Поставьте новый *замок.|.6
y2|voice|во второй,|.3
d4|papa|С днём рождения. Смените *номер.|.6
y3|voice|в третий.|.3
d5|papa|Никому не давайте наш *адрес.|.9
q6|voice|Мы с мамой улыбались,|.4
q7|voice|думали, *заботится.|1.0
s1|voice|А сегодня *десятое.|.45
s2|voice|*Последнее.|.5
s3|voice|И в нём ни слова про *праздник.|1.0
w1|voice|Откуда он *знал про сегодня?|.5
w2|voice|Что было *десять *лет *назад в мой день рождения?|1.0
n1|voice|Ищу старые новости нашего города.|.6
n2|voice|Сайт не *открывается.|.7
n3|voice|Включаю *QuicVPN.|.9
n4|voice|Загрузилось.|.8
a1|voice|*Задержан местный житель.|.5
a2|voice|Главный свидетель — его *лучший *друг.|1.0
a3|voice|На фото рядом с ним *мой *папа.|1.3
b1|voice|Приговор. *Десять *лет.|.8
b2|voice|Считаю со дня ареста.|1.5
b3|voice|Он вышел *сегодня *утром.|1.5
c1|voice|Адрес он знать не может.|.4
c2|voice|Мы дважды *переезжали.|1.0
c3|voice|И тут я вижу на холодильнике *открытки.|.4
c4|voice|С *севера.|.4
c5|voice|Каждый год *новая.|.8
c6|voice|Мама говорила, что это папин старый друг.|.3
c7|voice|*Дядя *Слава|.2
c8|voice|пишет, скучает.|.9
c9|voice|Переворачиваю *последнюю.|1.1
v1|slava|Спасибо за новый *адрес.|1.0
v2|slava|*Скоро загляну.|1.3
c10|voice|Папа ей ничего *не *рассказал.|.45
c11|voice|Не хотел *пугать.|2.7
e1|voice|*Звонок в дверь.|.6
e2|voice|Бегу в коридор.|.9
e3|voice|Мама уже там.|.45
e4|voice|Причёсанная, радостная.|.4
e5|voice|Рука на *замке.|.7
e6|voice|Мама, *не *открывай!|.9
m1|mama|Ты чего?|.55
m2|mama|Это же *папин *друг пришёл!|2.1
f1|voice|И в эту секунду телефон *дрожит.|.5
f2|voice|*Одиннадцатое сообщение.|1.0
f3|voice|Его *не *должно было быть.|1.2
d6|papa|Сынок.|1.2
d7|papa|Если мама уже *открыла…|3.0'''.split('\n')]
wet=('papa',);out=np.zeros(200*R,np.float32);T=.12;X={};W=[];ix={n:0 for n in A}
syl=lambda w:sum(c in V for c in w.lower())
for n,who,txt,gap in L:
    ws=[w for w in txt.split() if w!='—'];x=A[who]
    if x is None:
        q=[.16*syl(w)+.10+(.35 if w[-1] in '.!?' and j<len(ws)-1 else .14 if w[-1]==',' else 0) for j,w in enumerate(ws)];u=0;tt=[]
        for w,k in zip(ws,q): tt.append((u,u+.16*syl(w)+.08));u+=k
        a,b=0,tt[-1][1]
    else:
        src=[w for w in WJ[who] if w[0]!='—'];k=ix[who];g=src[k:k+len(ws)]
        if n=='n3': g=[g[0],[ '',g[1][1],src[k+2][2]]];ix[who]+=1
        if n=='c4': g=[['С',g[0][1],g[0][1]+.12],[g[0][0],g[0][1]+.12,g[0][2]]];ix[who]-=1
        ix[who]+=len(ws);a,b=g[0][1],g[-1][2];tt=[(p-a,r-a) for _,p,r in g]
        lo=0 if k==0 else (src[k-1][2]+a)/2;nx=ix[who];hi=(b+src[nx][1])/2 if nx<len(src) else len(x)/R
        a0,b0=max(lo,a-.12),min(hi,b+.16);y=x[int(a0*R):int(b0*R)].copy();r=np.sqrt(np.mean(y[np.abs(y)>.008]**2)+1e-9);y*=(.115/r)**.85;pk=np.abs(y).max();y=np.tanh(y/.75)*.75 if pk>.7 else y
        f=int(.015*R);y[:f]*=np.linspace(0,1,f);y[-3*f:]*=np.linspace(1,0,3*f)
        if who=='papa':   # голос из телефона
            F=np.fft.rfft(y);fr=np.fft.rfftfreq(len(y),1/R);F*=1/(1+(260/np.maximum(fr,1))**4)/(1+(fr/4200)**6);y=(np.fft.irfft(F,len(y))*1.35).astype(np.float32)
        p=max(0,int((T-(a-a0))*R));out[p:p+len(y)]+=y
    X[n]=[round(T,3),round(T+b-a,3)]
    for w,(p,r) in zip(ws,tt): W.append(dict(w=w.strip('*'),hot=int(w[0]=='*'),s=round(T+p,3),e=round(T+r,3),g=n,who=who))
    T+=b-a+float(gap)
DUR=round(T,3);json.dump(dict(X=X,W=W,DUR=DUR),open('words.json','w'),ensure_ascii=False);o=out[:int(DUR*R)]
with wave.open(sys.argv[1],'wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(R);f.writeframes((np.clip(o,-1,1)*32767).astype('<i2').tobytes())
print('длина',DUR,'после ускорения',round(DUR/1.06,1),{k:v for k,v in ix.items()});print(' '.join(f'{k}:{v[0]}' for k,v in X.items()));print(' '.join(w['w'] for w in W if w['g'] in('n3','c4','c5','m2')))
