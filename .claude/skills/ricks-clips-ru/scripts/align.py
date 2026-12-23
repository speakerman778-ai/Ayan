"""Turn edited Russian speech into reviewable, editable caption times. No network by default."""
from pathlib import Path
import argparse,json,re
from difflib import SequenceMatcher

def key(t):
    return "".join(re.findall(r"\w+", t.casefold().replace("ё","е")))

def group(script,words):
    groups=[s.strip() for s in script.replace("\n"," ").split("/") if s.strip()]
    reference=[key(x) for g in groups for x in g.split() if key(x)]
    rows=[row for row in words if key(row[0])]
    heard=[key(r[0]) for r in rows]
    if heard!=reference:
        for kind,i,j,a,b in SequenceMatcher(None,reference,heard,autojunk=False).get_opcodes():
            if kind!="equal":
                print("Check near",rows[min(a,len(rows)-1)][1] if rows else 0,
                      "script",reference[i:j],"recognizer",heard[a:b])
        raise ValueError("Listen to the mismatches. Fix the take or confirmed recognition errors, then rerun.")
    stamps=[];i=0
    for g in groups:
        n=len([x for x in g.split() if key(x)])
        if not n:raise ValueError("Attach punctuation to a word")
        frame=max(0,round(30*float(rows[i][1]))-1) if i else 0
        if stamps and frame<=stamps[-1][0]:
            raise ValueError("Overlapping caption starts. Recheck group "+g)
        stamps.append([frame,g])
        i+=n
    return {"text":" ".join(groups),"captions":stamps}

def transcribe(file,model_path,device):
    import soundfile as sf
    import soxr
    from faster_whisper import WhisperModel
    y,sr=sf.read(file,always_2d=True,dtype="float32")
    x=soxr.resample(y.mean(axis=1),sr,16000)
    model=WhisperModel(model_path,device=device,compute_type="float16" if device=="cuda" else "int8",
                       local_files_only=True)
    segs,_=model.transcribe(x,language="ru",word_timestamps=True,vad_filter=False,beam_size=4)
    return [[w.word.strip(),round(w.start,4),round(w.end,4)] for s in segs for w in s.words]

if __name__=="__main__":
    ap=argparse.ArgumentParser()
    ap.add_argument("project",type=Path)
    ap.add_argument("--model",default="small")
    ap.add_argument("--device",default="cpu",choices=["cpu","cuda"])
    a=ap.parse_args()
    words_path=a.project/"words.json"
    if words_path.is_file():
        rows=json.loads(words_path.read_text(encoding="utf-8-sig"))
    else:
        rows=transcribe(a.project/"voice.wav",a.model,a.device)
        with words_path.open("x",encoding="utf-8") as f:json.dump(rows,f,ensure_ascii=False,indent=2)
    result=group((a.project/"groups.txt").read_text(encoding="utf-8-sig"),rows)
    with (a.project/"captions.json").open("x",encoding="utf-8") as f:json.dump(result,f,ensure_ascii=False,indent=2)
    print(len(result["captions"]),"groups. Check sync against the edited voice by ear.")
