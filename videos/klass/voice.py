"""Голос серии 1: разметка по паузам (49 фраз), паузы под действие, слова по слогам -> t2/words.json, tts/voice_fit.wav"""
import json,re,subprocess,sys,wave,numpy as np
R=48000; TARGET=127.6
EXTRA={4:5.3,7:2.9,30:2.4,32:1.2,42:.4,44:3.4}  # паузы под мысли Саши (рукописный текст)
TXT='''Она *зачеркнула фамилию в журнале.|И Глеб *исчез.|Прямо из-за *парты.|Меня зовут *Саша.|Утром я *поцарапал щёку и опоздал.|А на последнем уроке нам поставили *замену.|Женщина в *сером.|Мы её раньше *не *видели.|Она закрыла *дверь.|И за окнами сразу стало *темно.|В журнале *двенадцать фамилий.|А вас *тринадцать.|Один из вас здесь *никогда не учился.|Назовите его до *звонка.|Все *засмеялись. Мы же знаем друг друга с первого *класса!|Она *не смеялась.|Ошибётесь — вычеркну *невиновного.|На стене *фото класса, снятое в сентябре.|Считаем *лица.|Глеба *нет! Это *он! Да я же вас *фотографировал! — кричит Глеб.|Но руки уже *подняты.|Она берёт *ручку.|*Черта.|Парта *пустая.|Даже стул *холодный.|*Неверно, — говорит она.|Я шепчу:|Где *Глеб? А мне отвечают:|*Какой Глеб?|Его *забыли все.|Кроме *меня.|*Пять минут до звонка.|Я смотрю на *фото.|Лишний себя туда *подделал.|Значит, где-то *ошибся.|Сентябрь, *жара.|Все в *футболках.|Лиза *загорелая.|У Макса *гипс, его давно сняли.|Всё сходится. Всё *честно.|Кроме *одного лица.|На нём *зимний свитер.|*Сегодняшний.|И свежая *царапина на щеке.|Я трогаю *щёку.|Учительница *наклоняется ко мне.|Ты уже *понял, Саша?|*Скажешь им?|Или мне вычеркнуть *следующего?'''.split('|')
raw=np.frombuffer(subprocess.run(f'ffmpeg -v error -i tts/voice.mp3 -f f32le -ac 1 -ar {R} -',shell=True,capture_output=True,check=True).stdout,np.float32)
log=subprocess.run('ffmpeg -hide_banner -i tts/voice.mp3 -af silencedetect=n=-38dB:d=0.3 -f null -',shell=True,capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',log)];en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',log)];D=len(raw)/R
st=[s for s in st if s<D-.6];en=en[:len(st)];seg=list(zip([0]+en,st+[D-.15])); assert len(seg)==len(TXT)==49,(len(seg),len(TXT))
G={0:.8,1:1.9,2:1.0,3:.4,4:.45,7:.7,8:1.7,9:1.9,11:.9,12:.5,13:1.2,14:.5,15:1.0,16:1.3,17:.5,18:1.5,19:.6,20:1.9,21:1.2,22:2.9,23:.9,24:1.3,25:1.2,28:1.4,29:1.0,30:1.4,31:.6,32:.9,33:.5,34:.7,39:1.3,40:1.2,41:.9,42:1.7,43:1.3,44:1.9,45:1.0,46:1.9,47:1.4}
gap=[max(G.get(i,0),b-a) for i,(a,b) in enumerate(zip(st,en))]; sp=sum(b-a for a,b in seg); tail=2.7; k=(TARGET-.12-tail-sp)/sum(gap); print('речь',round(sp,1),'множитель пауз',round(k,2)); gap=[g*k+EXTRA.get(i,0) for i,g in enumerate(gap)]; TARGET=round(TARGET+sum(EXTRA.values()),3)
out=np.zeros(int(TARGET*R),np.float32); T=.12; S=[]; W=[]; V='аеёиоуыэюя'
for i,(a,b) in enumerate(seg):
    a0,b0=max(0,a-.03),min(D,b+.10); x=raw[int(a0*R):int(b0*R)].copy(); f=int(.012*R); x[:f]*=np.linspace(0,1,f); x[-f*4:]*=np.linspace(1,0,f*4); p=int((T-(a-a0))*R); p=max(0,p); out[p:p+len(x)]+=x[:len(out)-p]; S.append([round(T,3),round(T+b-a,3)])
    ws=[w for w in TXT[i].split() if w!='—']; wt=[sum(c in V for c in w.lower())+.6+(1.5 if w[-1] in '.!?:' and j<len(ws)-1 else .4 if w[-1]==',' else 0) for j,w in enumerate(ws)]; u=T; q=(b-a)/sum(wt)
    for j,w in enumerate(ws):
        n=sum(c in V for c in w.lower())+.6; hot=w[0]=='*'; W.append(dict(w=w.strip('*'),hot=int(hot),s=round(u,3),e=round(u+n*q,3),g=i)); u+=wt[j]*q
    T+=b-a+(gap[i] if i<48 else 0)
json.dump(dict(S=S,W=W,DUR=TARGET),open('t2/words.json','w'),ensure_ascii=False)
with wave.open(sys.argv[1],'wb') as f: f.setnchannels(1);f.setsampwidth(2);f.setframerate(R);f.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes())
print('конец речи',round(T,2)); print(' '.join(f'{i}:{s[0]:.1f}' for i,s in enumerate(S)))
