import json,sys
src=sys.argv[1];d=json.load(open(src));t=0;beats=[]
for b in d['beats']:
    n=len(b.get('text','').split())+len(b.get('big','').split())
    dur=b.get('dur') or max(4.5,round(n/2.7+2.2,2))
    beats.append({**b,'start':round(t,3),'dur':dur});t+=dur
json.dump({'slug':d['slug'],'title':d['title'],'beats':beats,'words':[],'duration':round(t,3)},open(src.replace('script.json','timeline.json'),'w'),indent=1)
print('duration',round(t,1),'beats',len(beats))
