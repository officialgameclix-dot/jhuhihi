#!/bin/sh
# render then finish each short; resumable (skips existing frames / finals)
cd "$(dirname "$0")/.."
PY=/tmp/claude-0/s/116584757517/scratchpad/bvenv/bin/python
for s in "$@"; do
  [ -f $s/out/final.mp4 ] && { echo "== $s already final"; continue; }
  find $s/frames -size 0 -delete 2>/dev/null
  echo "== $s $(date +%T)"
  $PY _kit/run.py -- $s full >> $s/render.log 2>&1
  echo "== $s rendered $(date +%T) frames=$(ls $s/frames | wc -l)"
  sh _kit/finish.sh $s >> $s/finish.log 2>&1 && echo "== $s finished $(date +%T)"
done
