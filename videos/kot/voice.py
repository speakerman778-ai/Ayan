"""Голос без вырезания пауз; правильные слова автора накладываются на времена распознавания -> words.json"""
import json,re,subprocess,difflib,sys
L=.05
subprocess.run(f"ffmpeg -v error -y -i tts/voice.mp3 -af adelay={int(L*1000)}:all=1,loudnorm=I=-16:TP=-1.5 -ar 48000 -ac 1 tts/voice_fit.wav",shell=True,check=True)
raw=json.load(open(sys.argv[1])); T=open('tts/text.txt').read(); T=re.sub(r'\[[^\]]*\]','',T); W=T.split()
fix={'к':None}; R=[]
for w,a,b in raw: R.append([w,a,b])
n=lambda s:re.sub(r'[^а-яa-z0-9]','',s.lower().replace('ё','е'))
A=[n(x) for x in W]; B=[n(x[0]) for x in R]; out=[None]*len(W)
for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,A,B,autojunk=False).get_opcodes():
    if i2==i1: continue
    if op=='equal':
        for k in range(i2-i1): out[i1+k]=(R[j1+k][1],R[j1+k][2])
    else:
        s=R[j1][1] if j2>j1 else R[j1-1][2]; e=R[j2-1][2] if j2>j1 else R[j1][1]; tot=sum(len(x) for x in A[i1:i2]); p=s
        print('замена',W[i1:i2],[r[0] for r in R[j1:j2]])
        for k in range(i1,i2): q=p+(e-s)*len(A[k])/tot; out[k]=(p,q); p=q
J=[{'w':w,'s':round(a+L,3),'e':round(b+L,3)} for w,(a,b) in zip(W,out)]
for a,b in zip(J,J[1:]): a['e']=min(a['e'],b['s'])
json.dump(J,open('words.json','w'),ensure_ascii=False); print(len(J),J[-1])
