#!/bin/sh
# watch_finish.sh <chain_log> <short>...: wait until the render chain reports each Short done, then finish it
cd "$(dirname "$0")/.."; LOG=$1; shift
for s in "$@"; do
  until grep -q "== $s done" "$LOG"; do sleep 60; done
  nice -n 5 sh _kit/finish.sh $s
done
