import json,base64,urllib.request,os,sys
V="TX3LPaxmHKxFdv7VOQHJ"  # Liam - energetic social media creator
import sys
SRC=sys.argv[1] if len(sys.argv)>1 else "shorts.json"
STAB=float(sys.argv[2]) if len(sys.argv)>2 else .35
STY=float(sys.argv[3]) if len(sys.argv)>3 else .45
for s in json.load(open(SRC)):
    out=f"{s['slug']}"; os.makedirs(out,exist_ok=True)
    if os.path.exists(f"{out}/align.json"): continue
    text=" ".join(b["say"] for b in s["beats"])
    body=json.dumps({"text":text,"model_id":"eleven_multilingual_v2","voice_settings":{"stability":STAB,"similarity_boost":0.8,"style":STY,"use_speaker_boost":True}}).encode()
    req=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V}/with-timestamps?output_format=mp3_44100_128",data=body,headers={"xi-api-key":"dummy","Content-Type":"application/json"})
    d=json.load(urllib.request.urlopen(req,timeout=180))
    open(f"{out}/vo.mp3","wb").write(base64.b64decode(d["audio_base64"]))
    json.dump({"text":text,"a":d["alignment"]},open(f"{out}/align.json","w"))
    print(out,d["alignment"]["character_end_times_seconds"][-1])
