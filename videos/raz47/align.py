#!/usr/bin/env python3
"""Готовые голоса -> тайминг фильма. Кладёшь файлы в tts/: narrator.*, yuna.*, yuki.*  и запускаешь
python3 align.py ../dvazhdy/src/series/love/raz47_words.json /tmp/voices.wav   затем sound.py words OUT.wav /tmp/voices.wav
Слова берутся из lines.txt, время — из faster_whisper; реплики ставятся не раньше времени сцены по сценарию."""
import json,re,sys,glob,os,subprocess,wave,difflib
import numpy as np
from timing import ST,ORDER,load
H=os.path.dirname(os.path.abspath(__file__)); SR=44100
nm=lambda w:re.sub(r'[^а-яё]','',w.lower()).replace('ё','е')
def pcm(p,sr=SR): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(sr),'-f','s16le','-'],capture_output=True,check=True).stdout,'<i2').astype(np.float32)/32768
from faster_whisper import WhisperModel
M=WhisperModel(os.environ.get('WM','small'),device='cpu',compute_type='int8')
lines=load(); clip={}; span={}
for who,sp in(('narrator','n'),('yuna','u'),('yuki','yv')):
    f=[x for x in glob.glob(f'{H}/tts/{who}.*')][0]; a=pcm(f)
    cf=f'/tmp/whisper_{who}_{os.path.getsize(f)}.json'
    if not os.path.exists(cf): seg,_=M.transcribe(pcm(f,16000),language='ru',word_timestamps=True,vad_filter=False,condition_on_previous_text=False); json.dump([(nm(w.word),float(w.start),float(w.end)) for s in seg for w in s.words if nm(w.word)],open(cf,'w'))
    hw=[tuple(x) for x in json.load(open(cf))]
    tw=[(nm(w),i,k) for i,s,t in lines if s in sp for k,w in enumerate(t.split()) if nm(w)]
    sm=difflib.SequenceMatcher(None,[x[0] for x in tw],[x[0] for x in hw],autojunk=False); at={}
    for tag,i1,i2,j1,j2 in sm.get_opcodes():
        if tag=='equal' or (tag=='replace' and i2-i1==j2-j1):
            for d in range(i2-i1): at[i1+d]=hw[j1+d][1:]
        elif tag=='replace':
            p,q=hw[j1][1],hw[j2-1][2]
            for d in range(i2-i1): at[i1+d]=(p+(q-p)*d/(i2-i1),p+(q-p)*(d+1)/(i2-i1))
    for i,s,t in lines:
        if s not in sp: continue
        ks=[(x,at.get(x)) for x,z in enumerate(tw) if z[1]==i]; ok=[v for _,v in ks if v]
        if not ok: print('!! реплика не найдена',i,t); continue
        if len(ok)<len(ks): print('! неполно',i,len(ok),'/',len(ks),t)
        s0,e0=ok[0][0],ok[-1][1]
        e=np.sqrt(np.convolve(a**2,np.ones(882)/882,'same'))[::441]; th=.012    # края по громкости
        j=int(s0*100); 
        while j>0 and e[max(0,j-12):j].max(initial=0)>th and s0-j/100<.35: j-=1
        k=int(e0*100)
        while k<len(e)-13 and e[k:k+12].max(initial=0)>th and k/100-e0<.7: k+=1
        c0,c1=max(0,j/100-.04),k/100+.06; ws=t.split(); T=[]; g=0
        for w in ws:
            if nm(w): T.append(ks[g][1]); g+=1
            else: T.append(None)
        x=0
        while x<len(T):   # не распознанные слова — поровну между соседями
            if T[x]: x+=1; continue
            y=x
            while y<len(T) and not T[y]: y+=1
            pv=T[x-1][1] if x else s0; nx=T[y][0] if y<len(T) else max(e0,c1); nx=max(nx,pv+.04)
            for z in range(x,y): T[z]=(pv+(nx-pv)*(z-x)/(y-x),pv+(nx-pv)*(z-x+1)/(y-x))
            x=y
        span[i]=(who,c0,c1)
        clip[i]=(s,t,a[int(c0*SR):int(c1*SR)].copy(),[(w,max(0,p-c0),max(.03,q-c0)) for w,(p,q) in zip(ws,T)])
# замены отдельных реплик: patch.json {номер: [файл, [начало, конец] на каждое слово]}
PF=f'{H}/tts/patch.json'
for i,v in (json.load(open(PF)).items() if os.path.exists(PF) else []):
    i=int(i); s,t=[(s,t) for n,s,t in lines if n==i][0]; a=pcm(f'{H}/tts/{v[0]}'); T=v[1:]; ws=t.split(); assert len(ws)==len(T),(i,len(ws),len(T))
    c0,c1=max(0,T[0][0]-.05),min(len(a)/SR,T[-1][1]+.12)
    clip[i]=(s,t,a[int(c0*SR):int(c1*SR)].copy(),[(w,p-c0,q-c0) for w,(p,q) in zip(ws,T)])
print('спаны',{i:(round(b,2),round(c,2)) for i,(w,b,c) in span.items() if w=='yuna'})
W=[];LN=[];end=0;out=np.zeros(int(SR*300),np.float32)
for i,s,t in sorted(lines,key=lambda l:ORDER.index(l[0])):
    if i not in clip: sys.exit('нет реплики %d'%i)
    _,_,x,ws=clip[i]; g=max(.08,np.sqrt(np.mean(x[np.abs(x)>.01]**2)) if (np.abs(x)>.01).any() else .08); x=x*min(4,{1:.24,10:.2}.get(i,.15)/g)
    if s=='v':   # динамик ноутбука
        X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); x=np.tanh(np.fft.irfft(X/(1+(420/np.maximum(f,1))**4)/(1+(f/3300)**6),len(x))*2.2)*.42
    f=min(len(x)//4,441); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    gap={23:2.9,29:1.4,35:2.0,40:1.2,41:1.4,42:1.5,43:1.6,33:3.6,36:15.4,45:10.2,46:1.5,37:5.4,32:3.2}.get(i,.22)
    a0=max(ST[i],end+gap); j=int(a0*SR); out[j:j+len(x)]+=x
    for w,p,q in ws: W.append([w,round(a0+p,2),round(a0+q,2),s,i-1])
    end=a0+len(x)/SR; LN.append([i,s,t,round(a0+ws[0][1],2),round(a0+ws[-1][2],2)])
    if a0-ST[i]>1: print('сдвиг',i,round(a0-ST[i],1))
LN=[l[1:] for l in sorted(LN)]; total=round(end+3.6,2); out=np.tanh(out[:int(total*SR)])
json.dump({'total':total,'lines':LN,'words':W},open(sys.argv[1],'w'),ensure_ascii=False,indent=0)
w=wave.open(sys.argv[2],'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes()); w.close(); print('итого',total)
