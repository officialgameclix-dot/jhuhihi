import json,subprocess
SP=1.12
import sys
for s in json.load(open(sys.argv[1] if len(sys.argv)>1 else "shorts.json")):
    d=s["slug"]; al=json.load(open(f"{d}/align.json")); a=al["a"]; text=al["text"]
    ch=a["characters"]; st=a["character_start_times_seconds"]; en=a["character_end_times_seconds"]
    assert "".join(ch)==text
    # beat char ranges
    bounds=[];p=0
    for b in s["beats"]:
        bounds.append((p,p+len(b["say"]))); p+=len(b["say"])+1
    words=[];i=0
    while i<len(text):
        if text[i]==" ": i+=1; continue
        j=i
        while j<len(text) and text[j]!=" ": j+=1
        beat=next(k for k,(x,y) in enumerate(bounds) if x<=i<y)
        words.append({"w":text[i:j],"s":round(st[i]/SP,3),"e":round(en[j-1]/SP,3),"beat":beat}); i=j
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",f"{d}/vo.mp3","-filter:a",f"atempo={SP}","-ar","44100",f"{d}/vo_fast.wav"],check=True)
    dur=float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"{d}/vo_fast.wav"],capture_output=True,text=True).stdout)
    beats=[{**b,"start":min(w["s"] for w in words if w["beat"]==k)} for k,b in enumerate(s["beats"])]
    total=round(max(dur,words[-1]["e"])+1.0,2)
    json.dump({**s,"beats":beats,"words":words,"duration":total},open(f"{d}/timeline.json","w"),ensure_ascii=False)
    print(d,total,len(words))
