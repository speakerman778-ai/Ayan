"""Черновой тайминг слов по длине текста, пока нет озвучки -> words.json"""
import re,json
t=.05; w=[]
for p in open('script.txt').read().replace('Квик Вэ-Пэ-Эн','QuicVPN').split('\n\n'):
    for x in p.split():
        if x.startswith('['): t+=.35; continue
        n=len(re.sub(r'\W','',x)); d=.07+n*.054+(.35 if x.startswith('Quic') else 0); w.append(dict(w=x,s=round(t,3),e=round(t+d,3))); t+=d+(.20 if x[-1] in '.!?' else .10 if x[-1] in ',:' else 0)
    t+=.08
json.dump(w,open('words.json','w'),ensure_ascii=False); print(len(w),w[-1]['e'])
