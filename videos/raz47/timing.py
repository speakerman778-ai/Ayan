#!/usr/bin/env python3
"""Черновой тайминг «47 раз» (до озвучки): начала реплик по сценарию, длина по числу букв.
После озвучки align.py пишет тот же файл с настоящими словами."""
import json,re,sys
ST={1:2.0,2:6.4,3:8.4,4:11.6,5:17.0,6:21,7:25,8:27,9:29,10:36,11:41,12:48.4,13:51.4,14:57,15:66,16:69,17:71,18:74,19:77.4,20:90.3,21:93,22:97.5,23:104.6,24:107,25:109,26:118,27:122,28:123.6,29:127.8,30:130.4,31:138.8,32:144.6,33:151,34:153.8,35:158.6,36:178.6,37:200.0,38:204.8,39:211.4,40:215.6,41:220.8,42:227.0,43:229.8,44:233.0,45:189.6,46:192.4}
TOTAL=238.4
ORDER=[*range(1,37),45,46,*range(37,45)]   # 45–46: вставка QuicVPN, звучат между 36 и 37
def load():
    out=[]
    for i,l in enumerate(open(__file__.rsplit('/',1)[0]+'/tts/lines.txt'),1):
        s,t=l.rstrip('\n').split('|',1); t=re.sub(r'\[[^\]]*\]\s*','',t)
        out.append((i,'v' if 37<=i<=41 else s,t))
    return out
if __name__=='__main__':
    W=[];LN=[];end=0
    for i,s,t in sorted(load(),key=lambda l:ORDER.index(l[0])):
        a=max(ST[i],end+.2); ws=t.split(); q=a
        for w in ws:
            d=.09+.062*len(w); W.append([w,round(q,2),round(q+d,2),s,i-1]); q+=d+(.25 if w[-1] in '.?!…' else .12 if w[-1]==',' else .03)
        end=W[-1][2]; LN.append([i,s,t,W[-len(ws)][1],end])
    LN=[l[1:] for l in sorted(LN)]
    json.dump({'total':TOTAL,'lines':LN,'words':W},open(sys.argv[1],'w'),ensure_ascii=False,indent=0); print(len(W),end)
