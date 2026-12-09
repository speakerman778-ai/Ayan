import subprocess
FPS=30; BD=5.48
# content segments (original times), banner after each listed segment
import sys
SRC,OUTF=sys.argv[1],sys.argv[2]
segs=eval(sys.argv[3])
f=[]; parts=[]; nb=sum(b for *_,b in segs)
f.append(f"[1:v]colorkey=0x00ff00:0.32:0.08,scale=1000:-2,split={nb}"+''.join(f'[bk{i}]' for i in range(nb)))
f.append(f"[1:a]atrim=0:{BD},asetpts=PTS-STARTPTS,aresample=48000,asplit={nb}"+''.join(f'[ba{i}]' for i in range(nb)))
k=0
for i,(a,b,ban) in enumerate(segs):
    f.append(f"[0:v]trim=start={a}:end={b},setpts=PTS-STARTPTS[v{i}]")
    f.append(f"[0:a]atrim=start={a}:end={b},asetpts=PTS-STARTPTS,afade=t=in:d=0.12,afade=t=out:st={b-a-0.15:.3f}:d=0.15[a{i}]")
    parts.append((f'[v{i}]',f'[a{i}]'))
    if ban:
        n=round(b*FPS)
        f.append(f"[0:v]trim=start_frame={n-1}:end_frame={n},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration={BD}[fz{k}]")
        f.append(f"[fz{k}][bk{k}]overlay=40:(H-h)/2:eof_action=pass,trim=0:{BD},setpts=PTS-STARTPTS[bv{k}]")
        parts.append((f'[bv{k}]',f'[ba{k}]')); k+=1
f.append(''.join(v+a for v,a in parts)+f"concat=n={len(parts)}:v=1:a=1[v][a]")
subprocess.run(['ffmpeg','-v','error','-y','-i',SRC,'-i',__import__('os').path.join(__import__('os').path.dirname(__file__),'../ads/ares_banner.mp4'),'-filter_complex',';'.join(f),
 '-map','[v]','-map','[a]','-c:v','libx264','-crf','20','-preset','fast','-c:a','aac','-b:a','192k',OUTF],check=True)
