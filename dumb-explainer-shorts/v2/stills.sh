s=$1
T=$(python3 -c "
import json;t=json.load(open('$s/timeline.json'));b=[x['start'] for x in t['beats']]+[t['duration']];print(' '.join(str(round((b[i]+b[i+1])/2,2)) for i in range(len(b)-1)))")
node render.js $s stills $T 2>&1 | grep -E "PAGEERROR|CONSOLE" ; ffmpeg -loglevel error -y $(for x in $T; do echo -i $s/still_$x.png; done) -filter_complex "hstack=$(echo $T|wc -w),scale=-1:420" $s/sheet.png && rm -f $s/still_*.png
