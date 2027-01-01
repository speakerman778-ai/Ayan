"""Голос: python3 voice.py ВЫХОД.wav -> words.json (время готового ролика, уже с ускорением 6%). Режет по фразам и добавляет паузы между главами."""
import json,re,subprocess,sys,wave,difflib,numpy as np
R=48000;SP=1.06;TARGET=float(sys.argv[2])
G=re.split(r'^#(\d+)\n',open('text.txt').read(),flags=re.M)[1:];T={int(a):b.strip() for a,b in zip(G[::2],G[1::2])}
P=[(1,2,3),(4,5,6),(7,8,9),(10,11),(12,13,14)];nz=lambda w:re.sub(r'[^а-яa-z0-9]','',w.lower().replace('ё','е'))
S=[]
for i,p in enumerate(P):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'tts/{i}.mp3','-af',f'atempo={SP}','-f','f32le','-ac','1','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32);x=x*.11/np.sqrt(np.mean(x[np.abs(x)>.012]**2))
    A=[(w,a/SP,b/SP) for w,a,b in json.load(open(f'tts/{i}.w.json'))];st=[]
    for ch in p:
        for s in re.split(r'(?<=[.!?…»])\s+(?=[«А-ЯЁи\[])',re.sub(r'\s+',' ',T[ch])):
            s=re.sub(r'\[.*?\]','',s).strip()
            if s: st.append((ch,re.sub(r'\s+',' ',s)))
    W=[(k,w) for k,(c,s) in enumerate(st) for w in s.split()];sm=difflib.SequenceMatcher(None,[nz(w) for _,w in W],[nz(w) for w,_,_ in A],autojunk=False);tm=[None]*len(W)
    for a,b,n in sm.get_matching_blocks():
        for q in range(n): tm[a+q]=A[b+q][1:]
    q=0
    while q<len(W): # пропуски — равномерно по длине слова между соседями
        if tm[q] is None:
            e=q
            while e<len(W) and tm[e] is None: e+=1
            lo=tm[q-1][1] if q else 0;hi=tm[e][0] if e<len(W) else len(x)/R;ln=[len(W[z][1])+1 for z in range(q,e)];c=lo
            for z,l in zip(range(q,e),ln): d=(hi-lo)*l/sum(ln);tm[z]=(c,c+d*.95);c+=d
            q=e
        else: q+=1
    env=np.sqrt(np.convolve(x**2,np.ones(480)/480,'same'))
    cut=[0.0]
    for k in range(1,len(st)): # граница фраз — самое тихое место около стыка
        z=next(j for j,(a,_) in enumerate(W) if a==k);a,b=tm[z-1][0]+.12,tm[z][0]+.12;b=max(b,a+.05);f=env[int(a*R):int(b*R)];v=f.min()+.002;idx=np.where(f<=v)[0];best=idx[len(idx)//2];cut.append(a+best/R)
    cut.append(len(x)/R)
    for k,(c,s) in enumerate(st): S.append(dict(ch=c,t=s,x=x[int(cut[k]*R):int(cut[k+1]*R)],c=cut[k],w=[(w,*tm[z]) for z,(a,w) in enumerate(W) if a==k]))
tot=sum(len(s['x']) for s in S)/R;extra=TARGET-tot-3.2;joints=13;print('чистый голос',round(tot,1),'добавить пауз',round(extra,1))
g=max(.5,min(2.4,extra*.75/joints));small=max(0,(extra-g*joints)/(len(S)-14));out=[np.zeros(int(.25*R),np.float32)];t=.25;J=[]
for i,s in enumerate(S):
    J.append(dict(ch=s['ch'],t=s['t'],s=round(t+s['w'][0][1]-s['c'],3),e=round(t+s['w'][-1][2]-s['c'],3),a=round(t,3),w=[[w,round(t+a-s['c'],3),round(t+b-s['c'],3)] for w,a,b in s['w']]))
    out.append(s['x']);t+=len(s['x'])/R
    if i<len(S)-1: p=g if S[i+1]['ch']!=s['ch'] else small;out.append(np.zeros(int(p*R),np.float32));t+=p
out.append(np.zeros(int(3*R),np.float32));o=np.concatenate(out);D=len(o)/R
json.dump(dict(DUR=round(D,3),S=J),open('words.json','w'),ensure_ascii=False,indent=0);w=wave.open(sys.argv[1],'wb');w.setparams((1,2,R,0,'NONE',''));w.writeframes((np.clip(o,-1,1)*32767).astype('<i2').tobytes());print('пауза глав',round(g,2),'между фразами +',round(small,2),'длина',round(D,1),'фраз',len(J))
