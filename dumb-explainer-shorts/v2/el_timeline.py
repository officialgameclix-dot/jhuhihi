import json,sys,subprocess,urllib.request
SP=1.12
R=json.load(open(sys.argv[2]));S=json.load(open(sys.argv[1]))
assert R.get('all_completed'),R.get('status_counts')
media=R['media']
for s in S:
    full=' '.join(b['say'] for b in s['beats'])
    m=next(x for x in media if x['prompt'].strip()==full.strip())
    d=s['slug'];import os;os.makedirs(d,exist_ok=True)
    urllib.request.urlretrieve(m['url'],f"{d}/vo.mp3")
    ew=[w for w in m['words'] if w.get('type','word')=='word']
    sw=[(w,k) for k,b in enumerate(s['beats']) for w in b['say'].split()]
    if len(ew)!=len(sw): print('WARN count',d,len(ew),len(sw))
    words=[]
    for i,w in enumerate(ew):
        k=sw[min(len(sw)-1,round(i*len(sw)/len(ew)))][1] if len(ew)!=len(sw) else sw[i][1]
        words.append({"w":w['text'],"s":round(w['start']/SP,3),"e":round(w['end']/SP,3),"beat":k})
    json.dump({"text":full,"words_el":m['words']},open(f"{d}/align.json","w"))
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",f"{d}/vo.mp3","-filter:a",f"atempo={SP}","-ar","44100",f"{d}/vo_fast.wav"],check=True)
    dur=float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"{d}/vo_fast.wav"],capture_output=True,text=True).stdout)
    beats=[{**b,"start":min(w["s"] for w in words if w["beat"]==k)} for k,b in enumerate(s['beats'])]
    beats[0]['start']=0.0
    total=round(max(dur,words[-1]["e"])+1.0,2)
    json.dump({**s,"beats":beats,"words":words,"duration":total},open(f"{d}/timeline.json","w"),ensure_ascii=False)
    print(d,total,len(words))
