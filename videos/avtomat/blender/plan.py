import json,math,sys,numpy as np
WH=sys.argv[1]; PX=WH=='h' and 'h' or 'p'
S=json.load(open('cams.json')); V=np.array
def basis(p,l): z=V(l)-V(p); z=z/np.linalg.norm(z); x=np.cross(z,[0,1,0]); x/=np.linalg.norm(x); return x,np.cross(x,z),z
def rays(c,m=1.07):
    x,y,z=basis(c['p'],c['l']); t=math.tan(math.radians(c['f'])/2)*m; d=math.dist(c['p'],c['l']); 
    return [V(c['p'])+(z+x*a*t*9/16+y*b*t)*k*d for a in(-1,0,1) for b in(-1,0,1) for k in(.8,1.5)]
SH=[]
for s in S:
    if s['o']['w']!=WH: continue
    if 'p' not in s['c'][1]: s['c']=[dict(p=[.12,2.2,-.70],l=[.2,1.86,-.32],f=46)]*3
    s['d']=max(1.2,math.dist(s['c'][1]['p'],s['c'][1]['l'])); s['night']=56<=s['i']<=65; SH.append(s)
def fit(P,L):
    x,y,z=basis(P['p'],P['l']); mx=my=0
    for s in L:
        for c in s['c']:
            for r in rays(c):
                v=r-V(P['p']); k=v@z
                if k<.15*np.linalg.norm(v): return None
                mx=max(mx,abs(v@x)/k); my=max(my,abs(v@y)/k)
    return mx,my
G=[]
for s in sorted(SH,key=lambda s:-s['d']):
    m=s['c'][1]; best=None
    for g in G:
        if g['night']!=s['night']: continue
        q=g['P']; off=math.dist(q['p'],m['p']); 
        if max(math.dist(q['p'],c['p']) for c in s['c'])>.20*s['d']+.12: continue
        f=fit(q,g['L']+[s]); f0=math.tan(math.radians(q['f'])/2)
        if f is None or f[1]>f0*1.45 or f[0]>f0*1.2: continue
        if best is None or off<best[0]: best=(off,g)
    if best: best[1]['L'].append(s)
    else: G.append(dict(P=m,L=[s],night=s['night']))
Q=[];tot=0
for i,g in enumerate(G):
    mx,my=fit(g['P'],g['L']); far=max(s['d'] for s in g['L']); den=max((1920/(2*math.tan(math.radians(s['c'][1]['f'])/2)))*(.92 if s['d']>3 else .66 if s['d']>2 else .5) for s in g['L']); w=int(2*mx*den/8)*8; h=int(2*my*den/8)*8; tot+=w*h
    Q.append(dict(n=f'{PX}{i:02d}',p=[round(x,3) for x in g['P']['p']],l=[round(x,3) for x in g['P']['l']],f=round(2*math.degrees(math.atan(my)),3),w=w,h=h,night=int(g['night']),s=[s['i'] for s in g['L']])); print(Q[-1]['n'],Q[-1]['f'],w,h,g['night'],Q[-1]['s'])
print(len(Q),'Mpx',tot/1e6); json.dump(Q,open('probes_'+WH+'.json','w'))
