"""Кадры Cycles -> свечение, цвет, субтитры, звук -> mp4.  python post.py ПАПКА_КАДРОВ ВЫХОД.mp4 | python post.py ПАПКА картинка.png номер_кадра"""
import sys, os, json, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
H=os.path.dirname(os.path.abspath(__file__)); FR,OUT=sys.argv[1:3]; W0=2.63; NF=170; SR=48000
WD=[w for w in json.load(open(H+'/../src/words.json')) if 2.6<w['s']<8.2]; F=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Black.otf',80)
GR=[];i=0
for n in (2,2,1,2,2,2,2): GR.append(WD[i:i+n]); i+=n
def smooth(a,b,x): k=np.clip((x-a)/(b-a),0,1); return k*k*(3-2*k)
CX=[0,.133,.225,.275,.31,.34,.376,.421,.492,.682,.75,.826,1]; CY=[0,.063,.123,.171,.213,.256,.305,.376,.535,.707,.778,.848,1]  # быстрый рендер -> тон Cycles
def fast(im):
    if not os.environ.get('FASTGL'): return im
    a=np.interp(np.asarray(im.convert('RGB'),np.float32)/255,CX,CY); l=(a@np.array([.25,.65,.1]))[...,None]; return Image.fromarray((np.clip(l+(a-l)*.86,0,1)*255+.5).astype('uint8'))
def grade(im):
    im=fast(im)
    a=np.asarray(im.convert('RGB').resize((1080,1920),Image.LANCZOS),np.float32)/255
    l=a@np.array([.25,.65,.1],np.float32); m=smooth(.80,.99,l)[...,None]*smooth(.0,.25,a[...,:1]-a[...,2:]+.12)
    g=np.zeros_like(a); sm=Image.fromarray((a*m*255).astype('uint8')).resize((270,480),Image.BOX)
    for r,k in ((4,.35),(14,.4),(40,.45)): g+=np.asarray(sm.filter(ImageFilter.GaussianBlur(r)).resize((1080,1920),Image.BICUBIC),np.float32)/255*k
    a=1-(1-a)*(1-np.clip(g*np.array([1,.8,.55],np.float32)*.8,0,1))
    a=np.clip((a-.035)/.945,0,1); s=a*a*(3-2*a); a=a*.68+s*.32; a=a**1.03      # контраст
    l=(a@np.array([.25,.65,.1],np.float32))[...,None]; a=l+(a-l)*1.08; a=a*np.array([1.02,1.0,.95],np.float32)
    b=Image.fromarray((np.clip(a,0,1)*255).astype('uint8')); return b.filter(ImageFilter.UnsharpMask(1.6,60,2))
def subs(im,f):
    t=f/30+W0; g=[x for x in GR if x[0]['s']-.03<=t]
    if not g: return im
    g=g[-1]
    if t>g[-1]['e']+.25: return im
    act=max((i for i,w in enumerate(g) if w['s']-.03<=t),default=0); ws=[w['w'].upper().strip('.,') for w in g]; sp=22; L=[F.getlength(w) for w in ws]; x=540-(sum(L)+sp*(len(L)-1))/2; i=GR.index(g); y=1660 if i==2 else 1555 if i<2 or i>4 else 300
    sh=Image.new('L',im.size,0); d=ImageDraw.Draw(sh); xx=x
    for w,l in zip(ws,L): d.text((xx,y+6),w,font=F,fill=210,anchor='lm',stroke_width=8,stroke_fill=210); xx+=l+sp
    im.paste((10,6,4),(0,0),sh.filter(ImageFilter.GaussianBlur(7))); d=ImageDraw.Draw(im)
    for k,(w,l) in enumerate(zip(ws,L)): d.text((x,y),w,font=F,fill='#FFD400' if k==act else '#ffffff',anchor='lm',stroke_width=6,stroke_fill='#0d0906'); x+=l+sp
    return im
def audio(p):
    rng=np.random.default_rng(3); N=int(NF/30*SR); s=np.zeros(N); T=lambda d:np.arange(int(d*SR))/SR
    def put(x,t,g):
        i=int(t*SR); x=x[:max(0,N-i)]; s[i:i+len(x)]+=x*g
    def nz(d,lo,hi):
        x=rng.standard_normal(int(d*SR)); X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); x=np.fft.irfft(X/np.sqrt((1+(lo/np.maximum(f,1))**4)*(1+(f/hi)**4)),len(x)); return x/abs(x).max()
    def sw(a,b,d): t=T(d); return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/SR)
    def clunk(): t=T(.35); return .8*np.sin(2*np.pi*(150*np.exp(-t*18)+62)*t)*np.exp(-t*14)+.55*nz(.35,1800,9000)*np.exp(-t*70)+.35*(np.sin(2*np.pi*1870*t)+.6*np.sin(2*np.pi*2930*t))*np.exp(-t*24)
    # двор: листва и птицы
    t=T(NF/30); put(nz(NF/30,900,5200)*(.6+.4*np.sin(t*1.7)),0,.022)
    for x in (.25,.42,2.0,4.75,4.9,5.3): d=.1; put(sw(3300,4500,d)*np.hanning(int(d*SR)),x,.035)
    d=.85; put(nz(d,250,3500)*np.sin(np.pi*T(d)/d)**2,.05,.2)                          # въезд
    d=.65; put((sw(420,1700,d)+.5*sw(630,2550,d))*np.sin(np.pi*T(d)/d)**1.4*(.6+.4*np.sin(2*np.pi*28*T(d))),.72,.07)
    put(clunk(),46/30,.6); put(nz(.3,500,6000)*np.hanning(int(.3*SR)),1.85,.12)        # щелчок крепления, вайп
    put(clunk()[:int(.12*SR)],84/30,.35)
    a,b=86/30,99/30; d=b-a; t=T(d); put((nz(d,35,480)+.4*nz(d,900,3800))*np.minimum(1,t/.06)*(.75+.25*t/d),a,.5)
    t=T(1.); put(np.sin(2*np.pi*(95*np.exp(-t*7)+36)*t)*np.exp(-t*3.8)+.8*nz(1.,40,1800)*np.exp(-t*5),98/30,.7); put(nz(.3,1200,9000)*np.exp(-T(.3)*16),98/30,.35)
    d=1.25; t=T(d); put((nz(d,60,900)+.6*nz(d,900,5000))*np.exp(-np.maximum(0,t-.35)*3.2),99/30,.45); put(sw(420,1900,d)*np.exp(-t*3),99/30,.05)
    d=.6; put(nz(d,500,7000)*np.minimum(1,T(d)/.03)*np.exp(-T(d)*6),3.5,.2)
    for i in range(6): t=T(.1); put((np.sin(2*np.pi*(1500+i*230)*t)+.5*nz(.1,800,5000))*np.exp(-t*45),3.95+i*.085+rng.random()*.03,.07)
    put(np.concatenate([sw(900,1650,.09),sw(1500,1000,.11)])*np.hanning(int(.09*SR)+int(.11*SR)),5.36,.10) # утка
    t=T(.22); put(np.sin(2*np.pi*(190+240*np.exp(-t*40))*t)*np.exp(-t*20)+.3*nz(.22,600,3000)*np.exp(-t*60),156/30,.55) # яблоко по шапочке
    v=np.frombuffer(subprocess.run(f'ffmpeg -v error -ss {W0} -t {NF/30} -i {H}/../tts/voice_fit.wav -f f32le -ac 1 -ar {SR} -',shell=True,capture_output=True,check=True).stdout,np.float32); vo=np.zeros(N); vo[:len(v)]=v[:N]; vo[int(5.6*SR):]*=np.linspace(1,0,N-int(5.6*SR))
    e=np.repeat(np.clip(np.convolve(abs(vo[::48]),np.ones(180)/180,'same')/.05,0,1),48)[:N]; e=np.pad(e,(0,N-len(e)))
    o=vo+s*.62*(1-.4*e); o[-2400:]*=np.linspace(1,0,2400); o=np.tanh(o); (o/abs(o).max()*30000).astype('<i2').tofile(p+'.s16'); subprocess.run(f'ffmpeg -v error -y -f s16le -ar {SR} -ac 1 -i {p}.s16 -af loudnorm=I=-14.5:TP=-1.3:LRA=9 -ar {SR} -ac 2 {p}',shell=True,check=True); os.remove(p+'.s16')
if len(sys.argv)>3: f=int(sys.argv[3]); subs(grade(Image.open(f'{FR}/{f:04d}.'+('jpg' if os.environ.get('FASTGL') else 'png'))),f).save(OUT); sys.exit()
audio(OUT+'.wav'); p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 30 -i - -i {OUT}.wav -c:v libx264 -crf 15 -preset slow -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf scale=out_color_matrix=bt709 -c:a aac -b:a 256k -movflags +faststart {OUT}',shell=True,stdin=subprocess.PIPE)
for f in range(NF): p.stdin.write(subs(grade(Image.open(f'{FR}/{f:04d}.'+('jpg' if os.environ.get('FASTGL') else 'png'))),f).tobytes())
p.stdin.close(); p.wait(); os.remove(OUT+'.wav')
