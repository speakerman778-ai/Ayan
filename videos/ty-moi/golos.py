# Озвучка «Ты мой»: ElevenLabs eleven_v4, по одному запросу на голос. ТРАТИТ КРЕДИТЫ. Если файл уже есть, заново не запрашивает.
import json,base64,os,sys,subprocess
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'audio')
V={'ivan':('1kb4Md8n0kMNktygYhDF',[
 ('rabota','[quiet] Мы убиваем демонов за двести рублей. [pause] И сегодня я понял, [pause] что влюбился в одного из них.'),
 ('ostan','[hushed] Мы проехали свою остановку. [pause] Потом ещё шесть. [long pause] Я не смог её разбудить.'),
 ('zharko','[confused] Ты же сказала, что тебе жарко.'),
 ('ponyal','[quiet] Понял.'),
 ('nemogu','[softly] Не могу.'),
 ('aga','[smiling] Ага. [pause] Я.'),
 ('vrat','[warmly] Мне впервые понравилось врать.'),
 ('pochemu','[quiet] Почему?'),
 ('yatebya','[softly] Рия, [pause] я тебя…'),
 ('deneg','[warmly] Денег у нас так и нет. [pause] А мне впервые [pause] всего хватает.')]),
 'ria':('RxivyypsDodFBfmDDOZF',[
 ('ustav','[cocky] Чего уставился? [proud] Великая Рия убила его одна!'),
 ('nesplyu','[sleepy] Я не сплю. [pause] Демоны не спят.'),
 ('dvig','[annoyed] Двигайся.'),
 ('sovrala','[grumbling] Я соврала.'),
 ('kurtka','[embarrassed] Это не к тебе. [pause] Это к куртке.'),
 ('serdce','[quiet] У тебя сердце громко стучит. [pause] [annoyed] Выключи.'),
 ('derzhal','[flustered] Это ты меня держал!'),
 ('nesmey','[angry] Не смей больше лезть вперёд.'),
 ('durak','[shouting] Потому что я испугалась, [voice breaking] дурак!'),
 ('molchi','[softly] Молчи. [pause] Великая Рия скажет первая.'),
 ('tymoy','[whispering] Понял? [pause] [softly] Ты мой.')])}
for n in sys.argv[1:]:
    vid,L=V[n];o=f'{A}/{n}_full'
    if os.path.exists(o+'.mp3'):print(n,'уже есть');continue
    txt='';sp=[]
    for i,(id,s) in enumerate(L):
        a=len(txt);txt+=s;sp.append([id,a,len(txt)]);txt+='\n\n[long pause]\n\n' if i<len(L)-1 else ''
    r=subprocess.run(['curl','-s','-m','280','-X','POST',f'https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128','-H','Content-Type: application/json','-d',json.dumps({'text':txt,'model_id':'eleven_v4','language_code':'ru'})],capture_output=True).stdout
    try:d=json.loads(r)
    except Exception:print(n,'ответ',r[:300]);continue
    if 'audio_base64' not in d:print(n,str(d)[:500]);continue
    open(o+'.mp3','wb').write(base64.b64decode(d['audio_base64']));json.dump({'text':txt,'lines':sp,'al':d['alignment']},open(f'{A}/{n}_al.json','w'),ensure_ascii=False);print(n,'ок',len(txt),d['alignment']['character_end_times_seconds'][-1])
