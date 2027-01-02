import json,re,sys,subprocess
M={'thousand':1e3,'million':1e6,'billion':1e9,'':1}
out=[]
for c in sys.argv[1:]:
    h=subprocess.run(["curl","-s","-A","Mozilla/5.0","-H","Accept-Language: en-US",f"https://www.youtube.com/@{c}/shorts"],capture_output=True,text=True).stdout
    n=0;seen=set()
    for t,v,u,vid in re.findall(r'"accessibilityText":"(.*?), ([\d.,]+) ?(thousand|million|billion|) views - play Short".*?"videoId":"([\w-]{11})"',h):
        if vid in seen: continue
        seen.add(vid); out.append({"channel":c,"title":json.loads('"'+t+'"'),"views":int(float(v.replace(',',''))*M[u]),"url":"https://youtube.com/shorts/"+vid,"duration":45}); n+=1
    print(c,n,file=sys.stderr)
json.dump(out,open("collected.json","w"))
