# «Великая Рия», серия 1: режет дорожки по паузам и ставит реплики по порядку. who: ria | kai (говорит в кадре) | rasskaz
import subprocess,json,os
import numpy as np
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'audio');SR=44100
def load(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f'{A}/{f}_full.mp3','-af','loudnorm=I=-17:TP=-2:LRA=11','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32)
I,R,K,Q='ivan','ria','kai2','ria2'
L=[# id, дорожка, кто, начало, конец, пауза после, текст
('hook',R,'ria',0,3.94,.35,'Человек! Я спасла тебе жизнь! Ты мне должен!'),
('sbila',I,'rasskaz',0,2.67,.3,'Это кричала девушка, которая сама меня сбила.'),
('kofe',K,'kai',0,1.50,.2,'Ты мой кофе разлила!'),
('napal',Q,'ria',.05,1.55,.75,'Он напал первым!'),
('demon',I,'rasskaz',4.23,6.04,.45,'Рия. Демон.'),
('drakon',I,'rasskaz',6.86,11.19,.45,'По её словам, она победила дракона, тысячу рыцарей и налоговую.'),
('rozhki',I,'rasskaz',11.66,16.22,.8,'А когда она врёт, у неё светятся рожки. Светились они всегда.'),
('mesyac',I,'rasskaz',17.50,21.17,.4,'Она поселилась у меня «на один день». Прошёл месяц.'),
('bulka',I,'rasskaz',21.55,22.38,.45,'Пропала булка.'),
('gdebulka',K,'kai',2.70,4.30,.3,'Рия, где булка?'),
('golub1',R,'ria',5.57,6.62,.45,'Это голубь!'),
('pizza',I,'rasskaz',23.55,25.90,.35,'Рожки горят. Пропала пицца.'),
('golub2',R,'ria',7.86,9.08,.4,'Два голубя!'),
('ketchup',K,'kai',5.40,6.95,.3,'У тебя кетчуп на носу.'),
('krov',Q,'ria',3.65,5.27,.85,'Это кровь голубя!'),
('sobak',I,'rasskaz',27.0,29.96,.5,'А ещё великая Рия боялась собак.'),
('pryachus',R,'ria',10.26,13.19,.4,'Я не прячусь! Я прикрываю тебя сзади!'),
('botinok',K,'kai',8.10,10.30,.3,'Рия, она меньше моего ботинка.'),
('pritvor',Q,'ria',6.50,7.82,.9,'Она притворяется!'),
('tort',I,'rasskaz',31.07,33.56,.5,'В мой день рождения она съела весь торт.'),
('gdetort',K,'kai',11.45,13.42,.5,'Рия… где мой торт?'),
('golub3',R,'ria',14.34,14.85,.6,'Голубь.'),
('sorval',I,'rasskaz',34.47,35.62,.05,'И я сорвался.'),
('uhodi',I,'kai',35.62,38.02,.9,'Ты хоть раз сказала правду? Уходи.'),
('vygon',R,'ria',15.96,18.79,.55,'Это я тебя выгоняю! Из твоего дома!'),
('dver',I,'rasskaz',38.82,39.75,1.4,'Дверь хлопнула.'),
('tiho',I,'rasskaz',40.91,41.53,1.5,'Стало тихо.'),
('polov',I,'rasskaz',42.83,49.64,.6,'А под её подушкой половина булки. Половина пиццы. Кусок торта со свечкой. И записка.'),
('zapiska',R,'ria_za',19.87,22.33,1.5,'Человеку. Голубям не трогать!'),
('iskat',I,'rasskaz',50.89,51.93,.7,'Я побежал искать.'),
('pes',I,'rasskaz',52.33,54.91,.8,'На переходе на меня зарычал огромный пёс.'),
('vdrug',I,'rasskaz',55.61,57.73,.35,'И вдруг передо мной встала Рия.'),
('kolenki',I,'rasskaz',58.24,60.31,.3,'Коленки трясутся, глаза закрыты.'),
('begi',K,'kai',14.60,15.65,.25,'Рия, беги!'),
('netrogai',R,'ria',23.41,25.54,1.2,'Не трогай! Это мой человек!'),
('zevnul',I,'rasskaz',61.38,62.96,1.2,'Пёс зевнул и ушёл.'),
('boishsya',K,'kai',16.60,17.98,.6,'Ты же боишься собак.'),
('boyus',Q,'ria',9.15,10.0,1.5,'Боюсь.'),
('lyubish',I,'kai',64.11,65.81,.8,'Рия… ты меня любишь?'),
('ha',R,'ria',26.64,29.54,.5,'Ха! Великая Рия никого не любит!'),
('mashiny',I,'rasskaz',66.91,69.96,.9,'И рожки вспыхнули так, что встали все машины.'),
('krasny',I,'rasskaz',70.26,71.59,1.1,'Подумали, что красный.'),
('sporim',R,'ria',30.54,34.56,.5,'Поспорим, человек? Кто первый скажет «люблю», тот проиграл.'),
('porukam',K,'kai',19.40,20.08,.35,'По рукам!'),
('pozhal',I,'rasskaz',72.58,73.68,.9,'Я пожал ей руку.'),
('zavtra',I,'rasskaz',74.84,77.9,1.6,'Я ещё не знал, что проиграю уже завтра.')]
src={k:load(k) for k in(I,R,K,Q)};W={k:json.load(open(f'{A}/{k}_w.json')) for k in src}
out=[];t=0;meta=[]
for id,tr,who,a,b,gap,text in L:
    a0=max(0,a-.04);b0=min(b+.1,len(src[tr])/SR);s=src[tr][int(a0*SR):int(b0*SR)].copy();n=int(.01*SR);s[:n]*=np.linspace(0,1,n);m=int(.05*SR);s[-m:]*=np.linspace(1,0,m)
    w=[[max(x,a)-a0+t,min(y,b)-a0+t] for _,x,y in W[tr] if a-.15<=(x+y)/2<=b+.1];words=text.split()
    if len(w)!=len(words):
        print('!',id,len(w),len(words));c=[len(q)+1 for q in words];T=0;w=[]
        for q in c: w.append([t+.04+(b-a)*T/sum(c),t+.04+(b-a)*(T+q-.5)/sum(c)]);T+=q
    meta.append(dict(id=id,who=who,start=round(t,3),end=round(t+len(s)/SR,3),words=[[q,round(x,2),round(max(y,x+.12),2)] for q,(x,y) in zip(words,w)]))
    out+=[s,np.zeros(int(gap*SR),np.float32)];t+=(len(s)+int(gap*SR))/SR
x=np.concatenate(out)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','192k',f'{A}/dialog.mp3'],input=x.tobytes(),check=True)
json.dump(meta,open(f'{A}/timeline.json','w'),ensure_ascii=False,indent=0)
for m in meta: print(m['id'],m['who'],m['start'],m['end'])
print('всего',round(len(x)/SR,2),'после ускорения',round(len(x)/SR/1.06,1))
