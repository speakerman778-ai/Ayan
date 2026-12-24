"""Озвучка серии 1 по ролям: Ivan — рассказчик и мысли Саши, Vera — учительница, Allesia — Лиза, Vladik — Макс, Alex — Глеб. python3 voice2.py ВЫХОД.wav -> t2/words.json"""
import json,re,subprocess,sys,wave,numpy as np
R=48000;K=1.11;exec(re.search(r"TXT='''.*?split\('\|'\)",open('voice.py').read(),re.S).group(0)); exec(re.search(r"^G=\{.*\}",open('voice.py').read(),re.M).group(0))
def load(n): return np.frombuffer(subprocess.run(f'ffmpeg -v error -i tts/{n}.mp3 -f f32le -ac 1 -ar {R} -',shell=True,capture_output=True,check=True).stdout,np.float32).copy()
A={n:load(n) for n in ('voice','mysli','uchit','liza','max','gleb')}
rms=lambda x:np.sqrt(np.mean(x[np.abs(x)>.012]**2))
for n in A: A[n]*=.12/rms(A[n])*{'mysli':.92,'uchit':1.05}.get(n,1)
raw=A['voice'];log=subprocess.run('ffmpeg -hide_banner -i tts/voice.mp3 -af silencedetect=n=-38dB:d=0.3 -f null -',shell=True,capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',log)];en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',log)];D=len(raw)/R;st=[s for s in st if s<D-.6];en=en[:len(st)];seg=list(zip([0]+en,st+[D-.15]));assert len(seg)==49
P=lambda s:[(w,float(a),float(b)) for w,a,b in (q.split('@') for q in s.split('|'))]
U=lambda n,s:(n,P(s))
# реплики героев: фраза -> [(запись, слова с временем внутри записи, пауза перед)]
CAST={10:[('uchit','В@.08@.16|журнале@.2@.8|*двенадцать@1.12@1.68|фамилий.@1.76@2.4',0)],11:[('uchit','А@3.488@3.52|вас@3.56@4.4|*тринадцать.@4.64@5.44',0)],12:[('uchit','Один@6.16@6.56|из@6.68@6.8|вас@6.88@7.2|здесь@7.44@7.76|*никогда@7.84@8.4|не@8.48@8.56|учился.@8.68@9.36',0)],13:[('uchit','Назовите@10.08@10.56|его@10.64@10.72|до@10.8@10.88|*звонка.@11@11.477',0)],
14:[('voice',None,0),('liza','Мы@.56@.68|же@.72@.8|знаем@.88@1.12|друг@1.2@1.36|друга@1.4@1.68|с@1.76@1.84|первого@1.96@2.24|*класса!@2.32@3.04',.75)],
16:[('uchit','Ошибётесь@12@12.88|вычеркну@13.36@13.92|*невиновного.@14@14.74',0)],
19:[('max','Глеба@.16@.56|*нет!@.64@1.12',0),('max','Это@2.16@2.4|*он!@2.56@3.08',.35),('gleb','Да@.147@.24|я@.32@.4|же@.48@.56|вас@.613@.72|*фотографировал!@.8@2.05',.35)],
25:[('uchit','*Неверно.@15.44@16.02',0)],28:[('liza','*Какой@4.813@5.04|Глеб?@5.12@5.92',0)],46:[('uchit','Ты@16.64@16.72|уже@16.8@16.96|*понял,@17.04@17.48|Саша?@17.52@18.16',0)],47:[('uchit','*Скажешь@18.48@18.96|им?@19.04@19.3',0)],48:[('uchit','Или@19.893@20|мне@20.32@20.56|вычеркнуть@20.64@21.2|*следующего?@21.36@22.1',0)]}
# мысли и сценка с телефоном: после фразы -> [(имя, начало, конец, пауза перед, слова-субтитры)], пауза после
TH={4:([('urok',.08,1.8,.12,''),('bystro',2.88,4.85,.80,''),('fuh',6,7.98,.95,'')],.65),7:([('stran',8.83,11.8,1.32,'')],.45),
30:([('odin',12.36,15.5,.50,''),('net1',16.08,19.4,.55,'Ищу@16.08@16.32|*Глеба@16.4@16.64|в@16.68@16.72|сети.@16.88@17.48|Школьный@17.52@17.84|вайфай@17.88@18.24|всё@18.32@18.4|*блокирует.@18.48@19.32'),('net2',19.653,22.41,.40,'Включаю@19.653@20.08|*QuicVPN.@20.12@21.32|Открылось!@21.36@22.4'),('net3',22.64,26.45,.45,'А@22.64@22.68|страницы@22.72@23.32|Глеба@23.36@23.84|*нет.@23.92@24.52|Будто@24.8@25.12|и@25.16@25.2|не@25.28@25.36|было@25.44@25.6|*никогда.@25.68@26.36')],.75),
32:([('dumai',26.72,28.4,.35,'')],.45),42:([('neto',28.96,31.12,1.05,'')],.45),44:([('shkola',31.28,34.6,2.05,''),('rassk',34.80,36.68,.40,'')],.6)}
out=np.zeros(int(200*R),np.float32);wet=np.zeros_like(out);S=[];W=[];X={};B={};T=.12;V='аеёиоуыэюя'
def put(n,a,b,t,dst):
    a0,b0=max(0,a-.03),min(len(A[n])/R,b+.10);x=A[n][int(a0*R):int(b0*R)].copy();r=rms(x);x*=(.115/r)**.85;pk=np.abs(x).max();x=np.tanh(x/.75)*.75 if pk>.7 else x;f=int(.012*R);x[:f]*=np.linspace(0,1,f);x[-f*4:]*=np.linspace(1,0,f*4);p=max(0,int((t-(a-a0))*R));dst[p:p+len(x)]+=x
def spread(txt,a,b,t,g):
    ws=[w for w in txt.split() if w!='—'];wt=[sum(c in V for c in w.lower())+.6+(1.5 if w[-1] in '.!?:' and j<len(ws)-1 else .4 if w[-1]==',' else 0) for j,w in enumerate(ws)];u=t;q=(b-a)/sum(wt)
    for j,w in enumerate(ws): n=sum(c in V for c in w.lower())+.6;W.append(dict(w=w.strip('*'),hot=int(w[0]=='*'),s=round(u,3),e=round(u+n*q,3),g=g));u+=wt[j]*q
def words(L,a,t,g,**k):
    for w,x,y in L: W.append(dict(w=w.strip('*'),hot=int(w[0]=='*'),s=round(t+x-a,3),e=round(t+y-a,3),g=g,**k))
for i in range(49):
    t0=T
    if i in CAST:
        B[i]=[]
        for j,(n,L,pre) in enumerate(CAST[i]):
            T+=pre
            if L is None: a,b=seg[i][0],seg[i][0]+1.0;spread('Все *засмеялись.',a,b,T,i)
            else: L=P(L);a,b=L[0][1],L[-1][2];words(L,a,T,i+j*.1)
            put(n,a,b,T,out);B[i].append(round(T,3));T+=b-a
    else: a,b=seg[i];put('voice',a,b,T,out);spread(TXT[i],a,b,T,i);T+=b-a
    S.append([round(t0,3),round(T,3)])
    if i==48: break
    if i in TH:
        L,post=TH[i]
        for n,a,b,pre,sub in L:
            T+=pre;put('mysli',a,b,T,wet);X[n]=[round(T,3),round(T+b-a,3)]
            if sub: words(P(sub),a,T,i+.5+.01*len(X),th=1)
            T+=b-a
        T+=post
    else: T+=max(G.get(i,0),en[i]-st[i])*K
DUR=round(T+2.9,3);N=int(DUR*R);wet=wet[:N];w2=wet.copy()
for d,k in ((.043,.30),(.091,.22),(.157,.15),(.241,.10)): m=int(d*R);w2[m:]+=wet[:-m]*k   # мысли звучат «в голове»
o=out[:N]+w2;W.sort(key=lambda w:w['s'])
json.dump(dict(S=S,W=W,X=X,B=B,DUR=DUR),open('t2/words.json','w'),ensure_ascii=False)
with wave.open(sys.argv[1],'wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(R);f.writeframes((np.clip(o,-1,1)*32767).astype('<i2').tobytes())
print('длина',DUR,'готовый',round(DUR/1.06,1));print(X);print(B)
