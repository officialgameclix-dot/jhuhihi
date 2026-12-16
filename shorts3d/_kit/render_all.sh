#!/bin/sh
# render every Short's frames in turn (resumable)
cd "$(dirname "$0")/.."
PY=/tmp/claude-0/s/116584757517/scratchpad/bvenv/bin/python
for s in "$@"; do
  echo "== $s $(date +%T)"
  $PY _kit/run.py -- $s full > $s/render.log 2>&1
  echo "== $s done $(date +%T) frames=$(ls $s/frames | wc -l)"
done
