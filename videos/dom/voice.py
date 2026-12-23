"""Голос: паузы режем (короткие до 0.17 с, смысловые длиннее), темп 1.13, тайминги слов -> words.json"""
import json,re,subprocess,numpy as np
SR=48000;T=1.13;L=.05;BIG=json.load(open('tts/pauses.json')) if __import__('os').path.exists('tts/pauses.json') else {}
sh=lambda c:subprocess.run(c,shell=True,check=True,capture_output=True)
raw=np.frombuffer(sh(f"ffmpeg -v error -i tts/voice.mp3 -f f32le -ac 1 -ar {SR} -").stdout,np.float32)
log=subprocess.run("ffmpeg -hide_banner -i tts/voice.mp3 -af silencedetect=n=-38dB:d=0.2 -f null -",shell=True,capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r"silence_start: ([\d.]+)",log)];en=[float(x) for x in re.findall(r"silence_end: ([\d.]+)",log)]
cuts=[]
for s,e in zip(st,en):
    k=next((v for a,v in BIG.items() if abs(float(a)-s)<.05),.2)*T
    if e-s>k+.02: cuts.append((s+k*.45,e-k*.55,0))
    elif k>.4 and k>e-s+.02: cuts.append(((s+e)/2,(s+e)/2,k-(e-s))) # паузу длиннее записанной добираем тишиной
out=[];p=0
for a,b,z in cuts: out+=[raw[int(p*SR):int(a*SR)],np.zeros(int(z*SR),np.float32)];p=b
out.append(raw[int(p*SR):]);np.concatenate(out).astype(np.float32).tofile('/tmp/v.f32')
sh(f"ffmpeg -v error -y -f f32le -ac 1 -ar {SR} -i /tmp/v.f32 -af atempo={T},adelay={int(L*1000)},loudnorm=I=-16:TP=-1.5 -ar {SR} tts/voice_fit.wav")
def m(t):
    d=0
    for a,b,z in cuts: d+=b-a-z if t>=b else max(0,t-a)
    return round((t-d)/T+L,3)
j=json.load(open('tts/words_raw.json'));j=j if isinstance(j,list) else j['words'];w=[]
for x in j:
    if x.get('type','word')!='word' or x['text'].startswith('['): continue
    q={'w':x['text'],'s':m(x['start']),'e':m(x['end'])}
    if q['w'].startswith('Вэ'): w[-1].update(w='QuicVPN.',e=q['e']);continue
    w.append(q)
for a,b in zip(w,w[1:]): a['e']=min(a['e'],b['s'])
json.dump(w,open('words.json','w'),ensure_ascii=False);print(' '.join(f"{x['w']}{x['s']:.2f}" for x in w),w[-1]['e'])
