"""Render a newly authored direction.py and plan.json in a separate episode directory."""
from pathlib import Path
import sys, os, json, math, argparse, subprocess, re, importlib.util
from bisect import bisect_right
from difflib import SequenceMatcher
from statistics import median
import numpy as np
from PIL import Image, ImageDraw

ROOT=Path(__file__).resolve().parent
def load(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))

def require(test,why):
    if not test:
        raise ValueError(why)

def fresh(path):
    if path.exists():
        raise FileExistsError(f"Choose a new output name: {path}")
    return path

def tokens(s):
    return re.findall(r"[\w]+",s.lower().replace("ё","е"))

def history(plan,archive):
    records=[load(ROOT.parent/"assets"/"canary.json")]
    if archive and not archive.is_file():
        print("REVIEW no series history found. Check the path if this is not the first run.")
    if archive and archive.is_file():
        records.extend(json.loads(x) for x in archive.read_text(encoding="utf-8-sig").splitlines() if x.strip())
    seq=tokens(plan["text"])
    duplicate=False
    for i,prev in enumerate(records):
        label=prev.get("title","Канарейка в шахте" if i==0 else str(i))
        prev_text=tokens(prev.get("text",""))
        if seq and seq==prev_text:
            print("DUPLICATE script:",label)
            duplicate=True
        phrase=SequenceMatcher(None,seq,prev_text,autojunk=False).find_longest_match()
        if phrase.size>=7:
            print("REVIEW",label,"phrase:", phrase.size, "words starting with", " ".join(seq[phrase.a:phrase.a+7]))
        a,b=plan.get("identity",{}),prev.get("identity",{})
        for key in sorted(a.keys() & b.keys()):
            if tokens(str(a[key]))==tokens(str(b[key])):
                print("REVIEW",label,"repeated field:",key,a[key])
        if plan.get("shots") and [s["start"] for s in plan["shots"]]==[s["start"] for s in prev.get("shots",[])]:
            print("REVIEW",label,"same edit points")
    print("Compared with",len(records),"records. Review the actual causal logic manually.")
    return duplicate

def inspect_script(p):
    for key in ("topic","mechanism","opening","ending","setting","sound"):
        value=p.get("identity",{}).get(key)
        require(isinstance(value,str) and value.strip(),"Write identity."+key)
    for key in ("title","text"):
        require(isinstance(p.get(key),str) and p[key].strip(),"Supply "+key)

def inspect(p,production=True):
    require(p["fps"]==30 and type(p["frames"]) is int,"Use integer frames at 30 fps")
    n=p["frames"]
    if production:
        require(1500<=n<=1800,"Expected 50 to 60 seconds")
        inspect_script(p)
    shots=p["shots"]
    require(shots and shots[0]["start"]==0 and shots[-1]["end"]==n,"Missing start or end")
    for i,s in enumerate(shots):
        a,b=s["start"],s["end"]
        require(type(a) is int and type(b) is int and 0<=a<b<=n and
                (i==0 or shots[i-1]["end"]==a),f"Gap / overlap at shot {i+1}")
        for k in ("scene","camera","action"):
            require(isinstance(s.get(k),str) and s[k].strip(),f"Missing {k} in shot {i+1}")
        require(type(s.get("blend",0)) is int and 0<=s.get("blend",0)<b-a,"Invalid blend")
    cc=p["captions"]
    require(cc and cc[0][0]==0,"First group should start at frame 0")
    for i,(a,text) in enumerate(cc):
        b=cc[i+1][0] if i+1<len(cc) else n
        require(type(a) is int and 0<=a<b<=n and text.strip() and "\n" not in text,"Caption ordering / text")
        if b-a<6 or b-a>30 or len(text.split())>3:
            print("REVIEW caption",a,text,"duration",b-a)
    require(" ".join(x[1] for x in cc).split()==p["text"].split(),"Caption text differs from narration")
    for a,name,gain,*args in p.get("cues",[]):
        require(type(a) is int and 0<=a<n and isinstance(name,str) and gain>=0,"Invalid cue")
    for a,kind,midi,dur,gain,pan in p.get("notes",[]):
        require(0<=a<n and kind in ("pad","pluck","wood","chime","bass") and
                0<midi<120 and dur>0 and gain>=0 and -1<=pan<=1,"Invalid note")
    print(n,"frames",round(n/30,3),"s",len(shots),"shots",len(cc),"groups",
          round(1800*len(p["text"].split())/n,1),"wpm",
          round(median((s["end"]-s["start"])/30 for s in shots),2),"median shot (s)")

def direction(project):
    src=project/"direction.py"
    if not src.is_file():
        raise FileNotFoundError("Write this episode's own direction.py. See references/production.md.")
    spec=importlib.util.spec_from_file_location("new_direction",src)
    module=importlib.util.module_from_spec(spec)
    sys.path.insert(1,str(project))
    spec.loader.exec_module(module)
    return module

def renderer(project,p,w,h,ss):
    from stage import Engine, textimg
    for a,g in p["captions"]:
        textimg(g)
    e=Engine(w,h,ss)
    show=direction(project)
    worlds=show.setup(e)
    cuts=[s["start"] for s in p["shots"]]
    ct=[t for t,g in p["captions"]]
    def still(f,caption=True):
        sh=p["shots"][bisect_right(cuts,f)-1]
        length=sh["end"]-sh["start"]
        u=(f-sh["start"])/max(1,length-1)
        a,txt=p["captions"][bisect_right(ct,f)-1]
        pop=1+.052*math.exp(-(f-a)*22/30)
        pixels=show.draw(e,worlds,sh,f/30,u,txt if caption else None,pop)
        require(len(pixels)==w*h*3,"draw() must return RGB24 bytes")
        return Image.frombytes("RGB",(w,h),pixels)
    def frame(f):
        start=cuts[bisect_right(cuts,f)-1]
        blend=p["shots"][bisect_right(cuts,f)-1].get("blend",0)
        if start>0 and f-start<blend:
            v=(f-start+1)/(blend+1)
            image=Image.blend(still(start-1,False),still(f,False),v*v*(3-2*v))
            label=Image.fromarray(textimg(p["captions"][bisect_right(ct,f)-1][1]))
            label=label.resize((w,round(h*180/1920)),Image.Resampling.LANCZOS)
            image.paste(label,(0,round(.704*h-label.height/2)),label)
            return image
        return still(f)
    return frame

def board(project,p,path,ss):
    w,h=180,320
    frame=renderer(project,p,w,h,ss)
    cols=3
    for page,start in enumerate(range(0,len(p["shots"]),12),1):
        group=p["shots"][start:start+12]
        board=Image.new("RGB",(cols*3*w,math.ceil(len(group)/cols)*(h+29)),"#171724")
        d=ImageDraw.Draw(board)
        for j,sh in enumerate(group):
            x=j%cols*w*3
            y=j//cols*(h+29)
            a,b=sh["start"],sh["end"]
            for k,f in enumerate([a,(a+b)//2,b-1]):
                board.paste(frame(f),(x+w*k,y))
            d.text((x+6,y+h+4),f"{start+j+1:02}     {a} / {(a+b)//2} / {b-1}     {a/30:.2f} s")
        out=fresh(path.with_name(path.name+f"-{page:02}.jpg"))
        board.save(out,quality=93)
        print(out.name)

def film(project,p,out,ss,draft):
    w,h=(360,640) if draft else (1080,1920)
    frame=renderer(project,p,w,h,ss)
    args=["ffmpeg","-v","error","-n","-f","rawvideo","-pix_fmt","rgb24","-s",f"{w}x{h}",
          "-r","30","-i","-","-vf","scale=in_range=pc:out_range=tv:out_color_matrix=bt709:flags=lanczos,format=yuv420p",
          "-c:v","libx264","-preset","fast","-crf","19" if draft else "15",
          "-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-movflags","+faststart",str(out)]
    with subprocess.Popen(args,stdin=subprocess.PIPE) as ff:
        try:
            for f in range(p["frames"]):
                ff.stdin.write(frame(f).tobytes())
                if f%90==0:print(f,p["frames"],flush=True)
        finally:
            ff.stdin.close()
        require(ff.wait()==0,"FFmpeg encoding failed")

def mix(project,p,out):
    import sound as s
    import soundfile as sf
    import soxr
    s.reset(p["frames"],p.get("seed",19))
    for f,kind,midi,frames,gain,pan in p.get("notes",[]):
        s.mus(f/30,s.note(midi,kind,frames/30),gain,pan)
    fx={"clank":s.clank,"clunk":s.clunk,"whoosh":s.whoosh,"sigh":lambda t,g:s.sigh(t,g=g),
        "squeak":lambda t,g:s.squeak(t,g=g),"foot":lambda t,g:s.foot(t,0,g),
        "ping":lambda t,g:s.sfx(t,s.note(77,"chime",.51),g)}
    for f,name,gain,*args in p.get("cues",[]):
        fx[name](f/30,gain,*args)
    if (project/"direction.py").is_file():
        show=direction(project)
        if hasattr(show,"audio"):show.audio(s,p)
    vox,sr=sf.read(project/"voice.wav",always_2d=True)
    vox=soxr.resample(vox.mean(axis=1),sr,s.S)
    require(0<=s.N-len(vox)<=s.S,"Use final voice.wav. Leave 0 to 1 second for the tail.")
    vox=s.band(vox,77,"highpass")
    vox+=.084*s.band(vox,3144,"highpass")+.092*s.band(vox,[174,490],"bandpass")
    vox=np.tanh(vox*.119/max(np.std(vox),1e-6))*1.28
    s.add(s.voice,0,vox,1.)
    side=np.clip(s.band(np.abs(s.voice[0]),8)*3.,0,.4)
    music=s.room(s.music,.145,200,6700,1.05)
    foley=s.room(s.foley,.128,180,5900,.73)
    for x,name in [(music,"music"),(foley,"foley")]:
        if np.std(x)<1e-6:print("REVIEW silent",name)
    y=s.voice+music*(1-side)*p.get("music_gain",.32)+foley*p.get("fx_gain",.62)
    y*=np.clip((s.N-np.arange(s.N))/(s.S*.09),0,1)
    y*=10**(p.get("gain_db",0)/20)
    subprocess.run(["ffmpeg","-n","-v","error","-f","f32le","-ar","48000","-ac","2","-i","-",
        "-af","alimiter=limit=0.76:attack=3:release=46:level=0:latency=1","-c:a","pcm_s24le",str(out)],
        input=y.T.astype("<f4").tobytes(),check=True)

def mux(project,out):
    subprocess.run(["ffmpeg","-n","-v","error","-i",str(project/"picture.mp4"),"-i",str(project/"mix.wav"),
        "-map","0:v:0","-map","1:a:0","-c:v","copy","-c:a","aac","-ar","48000","-b:a","256k",
        "-metadata:s:a:0","language=rus","-movflags","+faststart",str(out)],check=True)

def verify(path,p):
    report=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-of","json",str(path)]))
    v=next(s for s in report["streams"] if s["codec_type"]=="video")
    a=next(s for s in report["streams"] if s["codec_type"]=="audio")
    require([v[k] for k in ("width","height","codec_name","pix_fmt","r_frame_rate")]==
            [1080,1920,"h264","yuv420p","30/1"],"Check video format")
    require(a["codec_name"]=="aac" and int(a["sample_rate"])==48000 and a["channels"]==2,"Check audio")
    for s in (v,a):
        require(abs(float(s["duration"])-p["frames"]/30)<1/30,"Duration differs from plan")
    with subprocess.Popen(["ffmpeg","-v","error","-xerror","-i",str(path),"-vf","scale=144:256,format=gray",
                           "-fps_mode","passthrough","-f","rawvideo","-"],stdout=subprocess.PIPE) as ff:
        count=0;prev=None;flags=[];flat=[];width=144*256
        while True:
            buf=ff.stdout.read(width)
            if not buf:break
            require(len(buf)==width,"Incomplete frame")
            gray=np.frombuffer(buf,np.uint8).astype(float)
            if gray.std()<14 or gray.mean()<22:flags.append(count)
            if prev is not None and abs(gray-prev).mean()<.4:flat.append(count)
            count+=1
            prev=gray
        require(ff.wait()==0 and count==p["frames"],"Decode or frame count failed")
    print(count,"decoded. Inspect low contrast",flags,"and nearly identical",flat)
    proc=subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",str(path),"-vn","-af",
        "ebur128=peak=true:framelog=verbose","-f","null","-"],capture_output=True,text=True,errors="replace",check=True)
    print(proc.stderr.rsplit("Summary:",1)[-1].split("[out#")[0].strip())

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("action",choices=["story","check","board","draft","render","mix","mux","verify","record"])
    ap.add_argument("project",type=Path)
    ap.add_argument("--history",type=Path)
    ap.add_argument("--out",type=Path)
    ap.add_argument("--ss",type=float,default=1.35)
    args=ap.parse_args()
    project=args.project.resolve()
    p=load(project/"plan.json")
    action=args.action
    if action=="story":
        inspect_script(p)
        print(len(p["text"].split()),"words")
        require(not history(p,args.history),"Write an original script before production.")
        return
    inspect(p,action not in ("board","draft"))
    files={"board":"board","draft":"draft.mp4","render":"picture.mp4","mix":"mix.wav","mux":"final.mp4","verify":"final.mp4"}
    if action in ("check","render","record"):
        duplicate=history(p,args.history)
        if action in ("render","record"):
            require(not duplicate,"Write an original script before production.")
        if action=="record":
            require(args.history is not None,"Provide a project history location")
            verify(project/"final.mp4",p)
            row={key:p[key] for key in ("title","text","identity")}
            row["shots"]=[{"start":x["start"]} for x in p["shots"]]
            with args.history.open("a",encoding="utf-8") as f:f.write(json.dumps(row,ensure_ascii=False)+"\n")
        if action!="render":return
    out=args.out or project/files[action]
    if action=="verify":return verify(out,p)
    fresh(out)
    if action=="board":board(project,p,out,args.ss)
    if action in ("draft","render"):film(project,p,out,args.ss,action=="draft")
    if action=="mix":mix(project,p,out)
    if action=="mux":mux(project,out)
if __name__=="__main__":main()
