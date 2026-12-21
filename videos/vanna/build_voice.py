"""Голос: режем паузы до 0.17 c, ускоряем 1.06x, пересчитываем тайминги слов -> src/words.json"""
import json, re, subprocess, numpy as np
SR=48000; KEEP=0.17; TEMPO=1.06; LEAD=0.05
sh=lambda c,**k: subprocess.run(c,shell=True,check=True,capture_output=True,**k)
raw=np.frombuffer(sh(f"ffmpeg -v error -i tts/voice.mp3 -f f32le -ac 1 -ar {SR} -").stdout,np.float32)
log=subprocess.run("ffmpeg -hide_banner -i tts/voice.mp3 -af silencedetect=n=-38dB:d=0.2 -f null -",shell=True,capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r"silence_start: ([\d.]+)",log)]
en=[float(x) for x in re.findall(r"silence_end: ([\d.]+)",log)]
cuts=[(s+KEEP/2,e-KEEP/2) for s,e in zip(st,en) if e-s>KEEP+.02]
out=[];p=0
for a,b in cuts:
    out.append(raw[int(p*SR):int(a*SR)]);p=b
out.append(raw[int(p*SR):])
f=int(.004*SR)
for x in out: x=x  # стыки приходятся на тишину
v=np.concatenate(out)
v.astype(np.float32).tofile('/tmp/v.f32')
sh(f"ffmpeg -v error -y -f f32le -ac 1 -ar {SR} -i /tmp/v.f32 -af atempo={TEMPO},adelay={int(LEAD*1000)},loudnorm=I=-16:TP=-1.5 -ar {SR} tts/voice_fit.wav")
def m(t):
    d=0
    for a,b in cuts:
        if t>=b: d+=b-a
        elif t>a: d+=t-a
    return round((t-d)/TEMPO+LEAD,3)
j=json.load(open('tts/words_raw.json')); j=j if isinstance(j,list) else j['words']
w=[{'w':x['text'],'s':m(x['start']),'e':m(x['end'])} for x in j if x.get('type')=='word' and not x['text'].startswith('[')]
json.dump(w,open('src/words.json','w'),ensure_ascii=False)
print(len(w),w[-1]); print(' '.join(f"{x['w']}{x['s']:.1f}" for x in w))
